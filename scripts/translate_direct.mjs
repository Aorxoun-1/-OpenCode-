import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

// === Step 1: Read arguments ===
const input = process.argv.slice(2).join(' ');
if (!input) {
  console.log('Usage: node scripts/translate_direct.mjs "中文句子"');
  process.exit(1);
}

// Remove the auto-added prefix if present
const sentence = input.replace(/^(翻译[：:]|把下面的汉语翻译成满语[：:])/g, '').trim();
console.log(`输入中文：${sentence}`);

// === Step 2: Split into words ===
// Simple Chinese word segmentation (just split by common delimiters)
const contentWords = [];
for (const ch of sentence) {
  // For now, treat each Chinese character as a potential word
  // This is naive but works for simple sentences
  if (/[\u4e00-\u9fff]/.test(ch)) {
    contentWords.push(ch);
  }
}

// === Step 3: Read dictionary cache ===
const dictPath = join(root, 'data', 'manchu_dict.json');
let dict = {};
if (existsSync(dictPath)) {
  dict = JSON.parse(readFileSync(dictPath, 'utf-8'));
}
console.log(`缓存词数：${Object.keys(dict).length}`);

// === Step 4: Look up words ===
const missingWords = [];
for (const word of contentWords) {
  if (!dict[word]) {
    missingWords.push(word);
  }
}
console.log(`缺词：${missingWords.join('、') || '无'}`);

// === Step 5: Output result ===
console.log('\n--- 翻译结果 ---');
console.log('（这是一个演示。翻译引擎正在建设中。）');
console.log(`收到句子：${sentence}`);
console.log(`识别到 ${contentWords.length} 个汉字，缓存命中 ${contentWords.length - missingWords.length} 个`);
