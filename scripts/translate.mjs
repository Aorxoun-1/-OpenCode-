import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

// Get input
const input = process.argv.slice(2).join(' ').trim();
if (!input) { console.log('Usage: node scripts/translate.mjs "中文句子"'); process.exit(1); }

// Remove prefix if present
const sentence = input.replace(/^(把下面的汉语翻译成满语[：:]|翻译[：:])/g, '').trim();

console.log(`输入：${sentence}\n`);

// Simple Chinese segmentation (character-based for now)
const chars = [...sentence].filter(c => /[\u4e00-\u9fff]/.test(c));

// Read dictionary
const dictPath = join(root, 'data', 'manchu_dict.json');
let dict = {};
if (existsSync(dictPath)) {
  dict = JSON.parse(readFileSync(dictPath, 'utf-8'));
}

// Look up each word
const words = [];
const missing = [];

for (const ch of chars) {
  if (dict[ch]) {
    words.push({ chinese: ch, manchu: dict[ch], source: 'cache' });
  } else {
    missing.push(ch);
  }
}

// Look up missing words via API
for (const m of missing) {
  try {
    const cmd = `node "${join(root, 'scripts', 'lookup_manchu.mjs')}" "${m}"`;
    const stdout = execSync(cmd, { encoding: 'utf-8', timeout: 10000 });
    const result = JSON.parse(stdout);
    if (result.found && result.bestMatch) {
      // Extract word stem (remove -mbi for verbs)
      let stem = result.bestMatch.manchu;
      words.push({ chinese: m, manchu: stem, source: 'api' });
    } else {
      words.push({ chinese: m, manchu: `??${m}??`, source: 'missing' });
    }
  } catch (e) {
    words.push({ chinese: m, manchu: `??${m}??`, source: 'error' });
  }
}

// Compose output
const wordList = words.map(w => `  ${w.chinese} → ${w.manchu}（${w.source}）`).join('\n');

console.log(`## Translation Results`);
console.log(``);
console.log(`Words found: ${words.filter(w => w.source !== 'missing' && w.source !== 'error').length}/${words.length}`);
console.log(``);
console.log(`Lookup details:`);
console.log(wordList);
console.log(``);
console.log(`Note: Full SOV sentence composition requires AI grammar application.`);
console.log(`The word stems above can be assembled using grammar/manchu_grammar.md rules.`);
