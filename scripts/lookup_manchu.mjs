import { readFileSync, writeFileSync } from 'fs';

const API_BASE = 'https://www.dorontu.com/api/dictionary/search/v3/';

async function searchAPI(keyword, { page = 1, queryType = '汉满', matchType = '部分一致' } = {}) {
  const params = new URLSearchParams({ page: String(page), description: keyword, limit: '20', thesaurus: '现代新词,新满汉词典,古籍拾遗,御制增订清文鉴', queryType, matchType });
  const resp = await fetch(`${API_BASE}?${params}`, { signal: AbortSignal.timeout(15000) });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const data = await resp.json();
  if (data.code !== 0) throw new Error(`API ${data.code}: ${data.msg}`);
  return data.data;
}

async function searchAPIWithRetry(keyword, { page, maxRetries = 2 } = {}) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await searchAPI(keyword, { page });
    } catch (e) {
      if (attempt === maxRetries) throw e;
      await new Promise(r => setTimeout(r, 500));
    }
  }
}

async function searchAllPages(keyword, maxPages = 10) {
  const first = await searchAPIWithRetry(keyword, { page: 1 });
  if (!first.wordList || first.wordList.length === 0) return first;

  const allWords = [...first.wordList];
  const totalPages = Math.min(first.pageCount || 1, maxPages);

  if (totalPages > 1) {
    const tasks = [];
    for (let p = 2; p <= totalPages; p++) {
      tasks.push(searchAPIWithRetry(keyword, { page: p }).catch(() => null));
    }
    const results = await Promise.allSettled(tasks);
    for (const r of results) {
      if (r.status === 'fulfilled' && r.value?.wordList) {
        allWords.push(...r.value.wordList);
      }
    }
  }

  return { wordList: allWords, total: first.total, pageCount: totalPages };
}

function loadCache(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch { return {}; }
}

function saveCache(path, cache) {
  writeFileSync(path, JSON.stringify(cache, null, 2), 'utf8');
}

async function main() {
  const args = process.argv.slice(2);
  const keyword = args[0];
  const cachePath = args[1] || 'data/manchu_dict.json';

  if (!keyword) {
    console.error('Usage: node lookup_manchu.mjs <keyword> [cache_path]');
    process.exit(1);
  }

  const data = await searchAllPages(keyword);
  const { wordList, total, pageCount } = data;

  if (!wordList || wordList.length === 0) {
    console.log(JSON.stringify({ found: false, keyword, total: 0, results: [] }));
    return;
  }

  function standaloneMatch(s, kw) {
    if (!s) return false;
    const esc = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?:^|[，、；\s])${esc}(?=[，、；]|$)`).test(s);
  }

  function sourceRank(thesaurus) {
    if (thesaurus === '新满汉词典') return 3;
    if (thesaurus === '现代新词') return 2;
    return 1;
  }

  let best = wordList[0];
  let bestScore = -1;
  let bestTiebreak = 0;
  for (const w of wordList) {
    const ch = w.chinese || '';
    const manchu = (w.latinTranscription || '').trim();
    const isSingleWord = !manchu.includes(' ') && manchu.length > 0;
    const stripped = ch.replace(/^[〔〈（\[][^〕〉）\]]*[〕〉）\]\]]?\s*/, '');
    let score = 0;
    if (standaloneMatch(stripped, keyword)) score = 100;
    else if (standaloneMatch(ch, keyword)) score = 95;
    else if (stripped.startsWith(keyword)) score = 85;
    else if (isSingleWord && standaloneMatch(ch, keyword)) score = 65;
    else if (isSingleWord && (ch.includes(keyword) || stripped.includes(keyword)) && manchu.length <= 10) score = 50;
    else if (ch.includes(keyword)) score = 30;
    else if (isSingleWord && manchu.length <= 6) score = 15;
    const tiebreak = sourceRank(w.thesaurus) * 100 - manchu.length;
    if (score > bestScore || (score === bestScore && tiebreak > bestTiebreak)) {
      bestScore = score; bestTiebreak = tiebreak; best = w;
    }
  }

  const result = {
    found: true,
    keyword,
    total,
    pageCount,
    bestMatch: {
      manchu: best.latinTranscription,
      chinese: best.chinese,
      source: best.source,
      thesaurus: best.thesaurus
    },
    results: wordList.map(w => ({
      manchu: w.latinTranscription,
      chinese: w.chinese,
      source: w.source,
      thesaurus: w.thesaurus,
      example: w.exampleSentence,
      formation: w.formationIdea
    }))
  };

  // Show results on stdout
  console.log(JSON.stringify(result, null, 2));
}

main().catch(e => {
  console.error(JSON.stringify({ error: e.message }));
  process.exit(1);
});
