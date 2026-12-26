#!/usr/bin/env node
/**
 * Classical Mongolian Converter Benchmark Runner
 * Validates converter accuracy against the sovereign Mongolian Grammar Master Corpus.
 */

const fs = require('fs');
const path = require('path');

const corpusPath = path.join(__dirname, 'golden_corpus.json');
const corpus = JSON.parse(fs.readFileSync(corpusPath, 'utf8'));

// Load converter
const converterPath = path.join(__dirname, '../web/bichig-converter.js');
const BichigConverter = require(converterPath);

console.log('='.repeat(70));
console.log('🇲🇳 RUNNING CLASSICAL MONGOLIAN BENCHMARK AGAINST MASTER CORPUS');
console.log('='.repeat(70));
console.log(`Corpus items: ${corpus.length}`);

function normalize(s) {
  if (!s) return '';
  return s
    .replace(/[﹖︖]/g, '?')
    .replace(/\s*([!?.,:;᠃᠂᠄᠅«»《》])\s*/g, ' $1 ')
    .replace(/\s+/g, ' ')
    .trim();
}

let passed = 0;
let failed = 0;
const failures = [];

for (const item of corpus) {
  const input = item.cyrillic;
  const expected = normalize(item.traditional);
  const actual = normalize(BichigConverter.convertText(input));

  const matchesExpected = (actual === expected);
  const matchesVariant = item.variants && item.variants.some(v => normalize(v) === actual);

  if (matchesExpected || matchesVariant) {
    passed++;
  } else {
    failed++;
    if (failures.length < 10) {
      failures.push({
        id: item.id,
        category: item.category,
        input: input,
        expected: expected,
        actual: actual
      });
    }
  }
}

const accuracy = ((passed / corpus.length) * 100).toFixed(1);
console.log(`\nResults: ${passed} passed, ${failed} failed (${accuracy}% accuracy)`);

if (failures.length > 0) {
  console.log('\n--- Sample Failures (Top 10) ---');
  failures.forEach((f, idx) => {
    console.log(`\n[#${idx + 1}] ID: ${f.id} (${f.category})`);
    console.log(`  Input:    ${f.input}`);
    console.log(`  Expected: ${f.expected}`);
    console.log(`  Actual:   ${f.actual}`);
  });
}

console.log('='.repeat(70));
