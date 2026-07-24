import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const taiqingDir = join(root, 'Taiqing gram');
const outputDir = join(taiqingDir, 'Möllendorff');

const files = ['gram2.xml', 'gram3.xml'];

// Taiqing → Möllendorff mapping (applied via string replace)
// Order matters: apply multi-char patterns first, then single-char
const replaceRules = [
  // No multi-char rules needed for these files
];

// For simple character replacement: which Taiqing chars map to what Möllendorff chars
// Only apply in Latin/Manchu context to avoid altering Chinese text
const charMap = {
  'v': 'ū',   // vowel /ʊ/ — in linguistics context also used as symbol
  'q': 'c',   // unvoiced affricate
  'x': 'š',   // voiceless palato-alveolar fricative
};

// Characters that never appear in Chinese text (safe for broader conversion)
// v, q, x don't appear in Chinese characters, but 'v' and 'x' can appear in
// English words. In these files the only English is "WATCH" and "PIAC" which
// don't contain v or x.

function isLatin(ch) {
  return /[a-zA-Z]/.test(ch);
}

function convert(text) {
  let result = '';
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    const code = ch.charCodeAt(0);

    // Chinese characters — skip
    if (code >= 0x4E00 && code <= 0x9FFF) {
      result += ch;
      i++;
      continue;
    }

    // Check character conversion
    if (charMap[ch]) {
      const prev = i > 0 ? text[i - 1] : ' ';
      const next = i < text.length - 1 ? text[i + 1] : ' ';
      const prevIsLatin = isLatin(prev);
      const nextIsLatin = isLatin(next);
      const prevIsPunct = /[、，。；：]/.test(prev);
      const nextIsPunct = /[、，。；：]/.test(next);

      // Convert if:
      // 1. Adjacent to Latin chars (inside a Manchu word), OR
      // 2. Adjacent to Chinese punctuation (used as a symbol in linguistics text)
      if (prevIsLatin || nextIsLatin || prevIsPunct || nextIsPunct) {
        result += charMap[ch];
        i++;
        continue;
      }
    }

    result += ch;
    i++;
  }
  return result;
}

// Create output directory
if (!existsSync(outputDir)) {
  mkdirSync(outputDir, { recursive: true });
}

// Also update header to note conversion was applied
for (const file of files) {
  let content = readFileSync(join(taiqingDir, file), 'utf-8');
  content = convert(content);
  // Update header
  content = content.replace('WATCH：本文件使用太清转写', 'WATCH：本文件已由太清转写转换为穆麟德转写');
  const outputPath = join(outputDir, file);
  writeFileSync(outputPath, content, 'utf-8');
  console.log(`✓ ${file} converted and saved`);
}

console.log('Done.');
