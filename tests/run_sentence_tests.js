#!/usr/bin/env node
/**
 * Classical Mongolian Sentence & Paragraph Test Suite
 * Tests full running sentences, questions, dialogue quotes, modern terms, and punctuation.
 */

const BichigConverter = require('../web/bichig-converter.js');

const SENTENCE_TESTS = [
  {
    title: 'Daily conversation with interrogative particle "үү"',
    cyrillic: 'Та энэ чатботтой ярилцаж үзсэн үү?',
    expectedContains: ['ᠴᠠᠲᠤᠪᠣᠲᠤ ᠲᠠᠶᠢ', 'ᠦᠵᠡᠭᠰᠡᠨ ᠦᠦ﹖']
  },
  {
    title: 'Direct speech quote with colon and traditional quotation brackets',
    cyrillic: 'Тэрээр: “Бид амжилтад хүрнэ” гэж хэлэв.',
    expectedContains: ['ᠲᠡᠷᠡ ᠪᠡᠷ᠄', '《ᠪᠢᠳᠡ ᠠᠮᠵᠢᠯᠲᠠ ᠳᠤ ᠬᠦᠷᠦᠨ᠎ᠡ》', 'ᠭᠡᠵᠦ ᠬᠡᠯᠡᠪᠡ᠃']
  },
  {
    title: 'Modern technical sentence with server and loanword suffixes',
    cyrillic: 'Бид шинэ загварыг сервер дээр амжилттай туршлаа.',
    expectedContains: ['ᠰᠢᠨ᠎ᠡ', 'ᠰᠡᠷᠸᠡᠷ', 'ᠳᠡᠭᠡᠷ᠎ᠡ']
  },
  {
    title: 'Sentence with emphatic particle "ч" and enclitic "нь"',
    cyrillic: 'Монгол бичгээр зөв бичих нь маш чухал ач холбогдолтой.',
    expectedContains: ['ᠮᠣᠩᠭᠤᠯ ᠪᠢᠴᠢᠭ ᠢᠶᠠᠷ', 'ᠵᠥᠪ ᠪᠢᠴᠢᠬᠦ ᠨᠢ', 'ᠠᠴᠢ ᠬᠣᠯᠪᠤᠭᠳᠠᠯ ᠲᠠᠶᠢ᠃']
  },
  {
    title: 'Question with "уу" and masculine harmony',
    cyrillic: 'Та өчигдөр тийшээ явсан уу?',
    expectedContains: ['ᠶᠠᠪᠤᠭᠰᠠᠨ ᠤᠤ﹖']
  },
  {
    title: 'Dialogue confirmation with "тийм ээ" and "тийм дээ"',
    cyrillic: 'Тийм ээ, бидний төлөвлөгөө сайн болсон шүү дээ.',
    expectedContains: ['ᠲᠡᠶᠢᠮᠦ ᠡ᠋', 'ᠰᠢᠦ ᠳᠡᠭᠡ']
  },
  {
    title: 'Paragraph with numbers and dates',
    cyrillic: '1939 оны зун Халхын голд тулалдаан болов.',
    expectedContains: ['1939 ᠣᠨ ᠤ', 'ᠬᠠᠯᠬ᠎ᠠ ᠶᠢᠨ', 'ᠭᠣᠤᠯ ᠳᠤ']
  }
];

console.log('='.repeat(70));
console.log('🇲🇳 RUNNING SENTENCE & ADVANCED DISCOURSE TEST SUITE');
console.log('='.repeat(70));

let passed = 0;
let failed = 0;

for (const t of SENTENCE_TESTS) {
  const actual = BichigConverter.convertText(t.cyrillic);
  const ok = t.expectedContains.every(sub => actual.includes(sub));
  if (ok) {
    passed++;
    console.log(`✅ [PASS] ${t.title}`);
  } else {
    failed++;
    console.log(`❌ [FAIL] ${t.title}`);
    console.log(`  Input:    ${t.cyrillic}`);
    console.log(`  Actual:   ${actual}`);
    console.log(`  Missing:  ${t.expectedContains.filter(sub => !actual.includes(sub)).join(', ')}`);
  }
}

console.log('='.repeat(70));
console.log(`Sentence Tests: ${passed}/${SENTENCE_TESTS.length} passed.`);
if (failed > 0) process.exit(1);
