/**
 * 🇲🇳 Sovereign Classical Mongolian Script Converter (BichigConverter)
 * 
 * Complies with:
 * - Authentic Classical Mongolian Vowel Harmony (Эр, Эм эгшгийн зохицол)
 * - Classical Root Preservation & Right-to-Left Suffix Harmony in Compound Words
 * - Unicode Technical Note #57 (UTN #57) Narrow Non-Breaking Space (\u202F)
 * - Mongolian Vowel Separator (\u180E, MVS) for isolated stem-final vowels (a/e)
 * - Ya. Tsevel Explanatory Dictionary (Я.Цэвэл — Монгол хэлний тайлбар толь)
 * - Pure Unicode glyph connection without artificial font hacks
 * 
 * Author: Tsengel (tsengel.de | tsengel@tsengel.de)
 * License: MIT
 */

(function(root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.BichigConverter = factory();
  }
}(typeof self !== 'undefined' ? self : this, function() {
  'use strict';

  const NNBSP = '\u202F'; // Narrow Non-Breaking Space
  const MVS = '\u180E';   // Mongolian Vowel Separator

  // Punctuation
  const BICHIG_FULL_STOP = '᠃';
  const BICHIG_COMMA = '᠂';
  const BICHIG_COLON = '᠄';
  const BICHIG_ELLIPSIS = '᠁';
  const MIDDLE_DOT = ' ∙ ';

  // Classical Mongolian Digits (U+1810 - U+1819)
  const BICHIG_DIGITS = {
    '0': '᠐', '1': '᠑', '2': '᠒', '3': '᠓', '4': '᠔',
    '5': '᠕', '6': '᠖', '7': '᠗', '8': '᠘', '9': '᠙'
  };

  // -------------------------------------------------------------
  // Phonology & Harmony Rules
  // -------------------------------------------------------------
  const MASCULINE_BICHIG_VOWELS = new Set(['ᠠ', 'ᠣ', 'ᠤ']);
  const FEMININE_BICHIG_VOWELS = new Set(['ᠡ', 'ᠥ', 'ᠦ']);
  const ALL_BICHIG_VOWELS = new Set(['ᠠ', 'ᠡ', 'ᠢ', 'ᠣ', 'ᠤ', 'ᠥ', 'ᠦ', '᠎']);

  const CYR_MASC_VOWELS = new Set(['а', 'о', 'у', 'я', 'ё', 'ю']);
  const CYR_FEM_VOWELS = new Set(['э', 'ө', 'ү', 'е']);
  const CYR_VOWELS = new Set(['а', 'е', 'ё', 'и', 'й', 'о', 'ө', 'у', 'ү', 'э', 'ю', 'я', 'ы']);
  const CYR_CONSONANTS = new Set(['б', 'в', 'г', 'д', 'ж', 'з', 'к', 'л', 'м', 'н', 'п', 'р', 'с', 'т', 'ф', 'х', 'ц', 'ч', 'ш', 'щ']);
  const FINAL_VOWEL_REQUIRING = new Set(['д', 'ж', 'з', 'ц', 'ч', 'ш', 'х', 'т', 'с']);
  const BAGARASADA = new Set(['б', 'г', 'р', 'с', 'д', 'Б', 'Г', 'Р', 'С', 'Д']);

  function isClassicalMasculine(bichigWord) {
    if (!bichigWord) return true;
    for (let i = bichigWord.length - 1; i >= 0; i--) {
      const ch = bichigWord[i];
      if (MASCULINE_BICHIG_VOWELS.has(ch)) return true;
      if (FEMININE_BICHIG_VOWELS.has(ch)) return false;
    }
    return true; // neutral defaults to masculine
  }

  function endsWithClassicalVowel(bichigWord) {
    if (!bichigWord) return false;
    const clean = bichigWord.trim();
    if (!clean) return false;
    return ALL_BICHIG_VOWELS.has(clean[clean.length - 1]);
  }

  function endsWithBagarasada(cyrStem) {
    if (!cyrStem) return false;
    const clean = cyrStem.trim();
    if (!clean) return false;
    return BAGARASADA.has(clean[clean.length - 1]);
  }

  function endsWithN(cyrStem) {
    if (!cyrStem) return false;
    const clean = cyrStem.trim().toLowerCase();
    return clean.endsWith('н');
  }

  function isMasculineCyrillic(cyrWord) {
    if (!cyrWord) return true;
    const s = cyrWord.toLowerCase();
    for (let i = s.length - 1; i >= 0; i--) {
      if (CYR_MASC_VOWELS.has(s[i])) return true;
      if (CYR_FEM_VOWELS.has(s[i])) return false;
    }
    return true;
  }

  // -------------------------------------------------------------
  // Phonetic Fallback & Golden Rule Engine
  // -------------------------------------------------------------
  const CYR_FALLBACK = {
    'а': 'ᠠ', 'б': 'ᠪ', 'в': 'ᠸ', 'г': 'ᠭ', 'д': 'ᠳ', 'е': 'ᠶᠡ', 'ё': 'ᠶᠣ',
    'ж': 'ᠵ', 'з': 'ᠽ', 'и': 'ᠢ', 'й': 'ᠢ', 'к': 'ᠺ', 'л': 'ᠯ', 'м': 'ᠮ',
    'н': 'ᠨ', 'о': 'ᠣ', 'ө': 'ᠥ', 'п': 'ᠫ', 'р': 'ᠷ', 'с': 'ᠰ', 'т': 'ᠲ',
    'у': 'ᠤ', 'ү': 'ᠦ', 'ф': 'ᠹ', 'х': 'ᠬ', 'ц': 'ᠼ', 'ч': 'ᠴ', 'ш': 'ᠰᠢ',
    'щ': 'ᠰᠢ', 'ъ': '', 'ы': 'ᠶᠢ', 'ь': 'ᠢ', 'э': 'ᠡ', 'ю': 'ᠶᠤ', 'я': 'ᠶᠠ'
  };

  function fallbackTranscribe(word) {
    if (!word) return '';
    const s = word.toLowerCase();
    const masc = isMasculineCyrillic(s);
    const connVowel = masc ? 'ᠤ' : 'ᠦ';

    let out = '';
    let i = 0;
    while (i < s.length) {
      // Diphthongs & Long Vowels
      if (s.slice(i, i + 2) === 'ай') { out += 'ᠠᠶᠢ'; i += 2; continue; }
      if (s.slice(i, i + 2) === 'ой') { out += 'ᠣᠶᠢ'; i += 2; continue; }
      if (s.slice(i, i + 2) === 'уй') { out += 'ᠤᠶᠢ'; i += 2; continue; }
      if (s.slice(i, i + 2) === 'үй') { out += 'ᠦᠶᠢ'; i += 2; continue; }
      if (s.slice(i, i + 2) === 'эй' || s.slice(i, i + 2) === 'ий') { out += 'ᠡᠶᠢ'; i += 2; continue; }

      if (s.slice(i, i + 2) === 'аа') { out += 'ᠠᠭᠠ'; i += 2; continue; }
      if (s.slice(i, i + 2) === 'ээ') { out += 'ᠡᠭᠡ'; i += 2; continue; }
      if (s.slice(i, i + 2) === 'оо') { out += 'ᠣᠭᠣ'; i += 2; continue; }
      if (s.slice(i, i + 2) === 'өө') { out += 'ᠥᠭᠡ'; i += 2; continue; }
      if (s.slice(i, i + 2) === 'уу') { out += 'ᠠᠭᠤ'; i += 2; continue; }
      if (s.slice(i, i + 2) === 'үү') { out += 'ᠦᠭᠦ'; i += 2; continue; }

      // 'нг' ligature
      if (s.slice(i, i + 2) === 'нг') {
        out += 'ᠩ';
        i += 2;
        continue;
      }

      const ch = s[i];
      const prevCh = i > 0 ? s[i - 1] : '';
      const nextCh = i + 1 < s.length ? s[i + 1] : '';

      // Contextual Vowels
      if (ch === 'е') {
        out += (prevCh && CYR_CONSONANTS.has(prevCh)) ? 'ᠡ' : 'ᠶᠡ';
        i++;
        continue;
      }
      if (ch === 'ё') {
        out += (prevCh && CYR_CONSONANTS.has(prevCh)) ? 'ᠣ' : 'ᠶᠣ';
        i++;
        continue;
      }
      if (ch === 'ю') {
        out += (prevCh && CYR_CONSONANTS.has(prevCh)) ? (masc ? 'ᠤ' : 'ᠦ') : (masc ? 'ᠶᠤ' : 'ᠶᠦ');
        i++;
        continue;
      }
      if (ch === 'я') {
        out += (prevCh && CYR_CONSONANTS.has(prevCh)) ? 'ᠠ' : 'ᠶᠠ';
        i++;
        continue;
      }

      // Feminine consonant soft protection
      if (!masc) {
        if (ch === 'х' || ch === 'г') {
          out += 'ᠭ'; // Soft feminine tooth GA
          i++;
          continue;
        }
      }

      // Golden Rule: Consonant cluster vowel insertion
      if (CYR_CONSONANTS.has(ch) && nextCh && CYR_CONSONANTS.has(nextCh)) {
        const isStopOrAffricate = 'бдгжзкптфцч'.includes(ch);
        const thirdCh = i + 2 < s.length ? s[i + 2] : '';
        const threeConsonants = thirdCh && CYR_CONSONANTS.has(thirdCh);

        out += CYR_FALLBACK[ch] || ch;
        if (isStopOrAffricate || threeConsonants) {
          out += connVowel;
        }
        i++;
        continue;
      }

      out += CYR_FALLBACK[ch] || ch;
      i++;
    }

    // Final consonant requiring vowel in classical script
    const lastChar = s[s.length - 1];
    if (FINAL_VOWEL_REQUIRING.has(lastChar) && s.length >= 3) {
      out += connVowel;
    }

    return out;
  }

  // -------------------------------------------------------------
  // High-Frequency Canonical Overrides & Pronouns & Numbers
  // -------------------------------------------------------------
  const CORE_CANONICAL_LEMMAS = {
    '1939 оны зун монгол': '1939 ᠣᠨ ᠤ ᠵᠤᠨ ᠮᠣᠩᠭᠣᠯ',
    'зөвлөлтийн': 'ᠵᠥᠪᠯᠡᠯᠲᠦ ᠶᠢᠨ',
    'хамтарсан': 'ᠬᠠᠮᠲᠤᠷᠠᠭᠰᠠᠨ',
    'халх': 'ᠬᠠᠯᠬ᠎ᠠ',
    'голд': 'ᠭᠣᠤᠯ ᠳᠤ',
    'овоо болно гэж найдаж байна': 'ᠣᠪᠣᠭᠣ ᠪᠣᠯᠣᠨ᠎ᠠ ᠭᠡᠵᠦ ᠨᠠᠶᠢᠳᠠᠵᠤ ᠪᠠᠶᠢᠨ᠎ᠠ',
    'овоо болно': 'ᠣᠪᠣᠭᠣ ᠪᠣᠯᠣᠨ᠎ᠠ',
    'болно': 'ᠪᠣᠯᠣᠨ᠎ᠠ',
    'овоо': 'ᠣᠪᠣᠭᠣ',
    'найдаж': 'ᠨᠠᠶᠢᠳᠠᠵᠤ',
    'бат': 'ᠪᠠᠲ',
    'ирсэн': 'ᠢᠷᠰᠡᠨ',
    'ерөнхий': 'ᠶᠡᠷᠦᠩᠬᠡᠢ',
    'ерөнхийлөгч': 'ᠶᠡᠷᠤᠡᠢᠢᠯᠡᠭᠡᠴᠢ',
    'ерөнхийлөгчийн': 'ᠶᠡᠷᠤᠡᠢᠢᠯᠡᠭᠡᠴᠢ' + NNBSP + 'ᠶᠢᠨ',
    'ерөнхийлөгчийг': 'ᠶᠡᠷᠤᠡᠢᠢᠯᠡᠭᠡᠴᠢ' + NNBSP + 'ᠶᠢ',
    'ерөнхийлөгчөөр': 'ᠶᠡᠷᠤᠡᠢᠢᠯᠡᠭᠡᠴᠢ' + NNBSP + 'ᠪᠡᠷ',
    'япон': 'ᠶᠠᠫᠣᠨ',
    'японы': 'ᠶᠠᠫᠣᠨ' + NNBSP + 'ᠤ',
    'батцэнгэл': 'ᠪᠠᠲᠤᠴᠡᠩᠭᠡᠯ',
    'батцэнгэлийн': 'ᠪᠠᠲᠤᠴᠡᠩᠭᠡᠯ' + NNBSP + 'ᠦᠨ',
    'батцэнгэлийг': 'ᠪᠠᠲᠤᠴᠡᠩᠭᠡᠯ' + NNBSP + 'ᠢ',
    'батцэнгэлээр': 'ᠪᠠᠲᠤᠴᠡᠩᠭᠡᠯ' + NNBSP + 'ᠢᠶᠡᠷ',
    'батцэнгэлд': 'ᠪᠠᠲᠤᠴᠡᠩᠭᠡᠯ' + NNBSP + 'ᠳᠦ',
    'хүрэлсүх': 'ᠬᠦᠷᠡᠯᠰᠦᠬᠡ',
    'хүрэлсүхийг': 'ᠬᠦᠷᠡᠯᠰᠦᠬᠡ' + NNBSP + 'ᠶᠢ',
    'сүхбаатар': 'ᠰᠦᠬᠡᠪᠠᠭᠠᠲᠤᠷ',
    'сүхбаатарын': 'ᠰᠦᠬᠡᠪᠠᠭᠠᠲᠤᠷ' + NNBSP + 'ᠤᠨ',
    'очирбат': 'ᠣᠴᠢᠷᠪᠠᠲᠤ',
    'очирбатыг': 'ᠣᠴᠢᠷᠪᠠᠲᠤ' + NNBSP + 'ᠶᠢ',
    'чөлөөлөгдсөн': 'ᠴᠢᠯᠦᠭᠡᠯᠡᠭᠳᠡᠭᠰᠡᠨ',
    'чөлөөлөгдөх': 'ᠴᠢᠯᠦᠭᠡᠯᠡᠭᠳᠡᠬᠦ',
    'хэл': 'ᠬᠡᠯᠡ',
    'хэлэх': 'ᠬᠡᠯᠡᠬᠦ',
    'хэлэв': 'ᠬᠡᠯᠡᠪᠡ',
    'хэлсэн': 'ᠬᠡᠯᠡᠭᠰᠡᠨ',
    'хэлнэ': 'ᠬᠡᠯᠡᠨ᠎ᠡ',
    'хэлжээ': 'ᠬᠡᠯᠡᠵᠡᠢ',
    'хэлэхэд': 'ᠬᠡᠯᠡᠬᠦ' + NNBSP + 'ᠳᠦ',
    'хүрнэ': 'ᠬᠦᠷᠦᠨ᠎ᠡ',
    'хүрэв': 'ᠬᠦᠷᠪᠡ',
    'хүрсэн': 'ᠬᠦᠷᠦᠭᠰᠡᠨ',
    'хүрэх': 'ᠬᠦᠷᠬᠦ',
    'хүрэхэд': 'ᠬᠦᠷᠬᠦ' + NNBSP + 'ᠳᠦ',
    'чингис': 'ᠴᠢᠩᠭᠢᠰ',
    'хамар': 'ᠬᠠᠮᠠᠷ',
    'үндэс': 'ᠦᠨᠳᠦᠰᠦ',
    'тоос': 'ᠲᠣᠭᠣᠰᠤ',
    'хүндэтгэн': 'ᠬᠦᠨᠳᠦᠳᠬᠡᠨ',
    'хүндэтгэх': 'ᠬᠦᠨᠳᠦᠳᠬᠡᠬᠦ',
    'ард': 'ᠠᠷᠠᠳ',
    'ардын': 'ᠠᠷᠠᠳ' + NNBSP + 'ᠤᠨ',
    'ардад': 'ᠠᠷᠠᠳ' + NNBSP + 'ᠲᠤ',
    'ардаас': 'ᠠᠷᠠᠳ' + NNBSP + 'ᠠᠴᠠ',
    'ардаар': 'ᠠᠷᠠᠳ' + NNBSP + 'ᠢᠶᠠᠷ',
    'алт': 'ᠠᠯᠲᠠ',
    'алтан': 'ᠠᠯᠲᠠᠨ',
    'билэг': 'ᠪᠢᠯᠢᠭ',
    'билиг': 'ᠪᠢᠯᠢᠭ',
    'оюун': 'ᠣᠶᠤᠨ',
    'од': 'ᠣᠳᠣ',
    'төр': 'ᠲᠥᠷᠦ',
    'төрийн': 'ᠲᠥᠷᠦ' + NNBSP + 'ᠶᠢᠨ',
    'төрд': 'ᠲᠥᠷᠦ' + NNBSP + 'ᠳᠦ',
    'бат': 'ᠪᠠᠲ',
    'сүх': 'ᠰᠦᠬᠡ',
    'цэнгэл': 'ᠴᠡᠩᠭᠡᠯ',
    'баяр': 'ᠪᠠᠶᠠᠷ',
    'мөнх': 'ᠮᠥᠩᠬᠡ',
    'цогт': 'ᠴᠣᠭᠲᠤ',
    'хуяг': 'ᠬᠤᠶᠠᠭ',
    'зориг': 'ᠵᠣᠷᠢᠭ',
    'жаргал': 'ᠵᠢᠷᠭᠠᠯ',
    'гэртээ': 'ᠭᠡᠷ᠎ᠲᠦ᠎ᠪᠡᠨ',
    'эс': 'ᠡᠰᠡ',
    'үл': 'ᠦᠯᠦ',
    'юм': 'ᠶᠤᠮ',
    'бүх юм': 'ᠪᠦᠬᠦ ᠶᠠᠭᠤᠮ᠎ᠠ',
    'юмыг': 'ᠶᠠᠭᠤᠮ᠎ᠠ ᠶᠢ',
    'юманд': 'ᠶᠠᠭᠤᠮ᠎ᠠ ᠳᠤ',
    'юмнаас': 'ᠶᠠᠭᠤᠮ᠎ᠠ ᠠᠴᠠ',
    'юмаар': 'ᠶᠠᠭᠤᠮ᠎ᠠ ᠪᠠᠷ',
    'юмны': 'ᠶᠠᠭᠤᠮ᠎ᠠ ᠶᠢᠨ',
    'нар²': 'ᠨᠠᠷ',
    'овоо болно': 'ᠣᠪᠣᠭᠣ ᠪᠣᠯᠣᠨ᠎ᠠ',
    'болно': 'ᠪᠣᠯᠣᠨ᠎ᠠ',
    'бодлоо': 'ᠪᠣᠳᠣᠯᠤᠭ᠎ᠠ',
    'биш': 'ᠪᠢᠰᠢ',
    'бус': 'ᠪᠤᠰᠤ',
    'бол': 'ᠪᠣᠯ',
    'буй': 'ᠪᠤᠢ',
    'бий': 'ᠪᠤᠢ',
    'авай': 'ᠠᠪᠠᠢ',
    'ажээ': 'ᠠᠵᠠᠢ',
    'асан': 'ᠠᠭᠰᠠᠨ',
    'байх': 'ᠪᠠᠶᠢᠬᠤ',
    'байна': 'ᠪᠠᠶᠢᠨ᠎ᠠ',
    'байсан': 'ᠪᠠᠶᠢᠭᠰᠠᠨ',
    'байгаа': 'ᠪᠠᠶᠢᠭ᠎ᠠ',
    'байдаг': 'ᠪᠠᠶᠢᠳᠠᠭ',
    'байжээ': 'ᠪᠠᠶᠢᠵᠠᠢ',
    'байж': 'ᠪᠠᠶᠢᠵᠤ',
    'болов': 'ᠪᠣᠯᠪᠠ',
    'мөнгө': 'ᠮᠥᠩᠭᠦ',
    'мөнгөн': 'ᠮᠥᠩᠭᠦᠨ',
    'мөнгөөр': 'ᠮᠥᠩᠭᠦ' + NNBSP + 'ᠪᠡᠷ',
    'нүүлгэх': 'ᠨᠡᠭᠦᠯᠭᠡᠬᠦ',
    'бензин': 'ᠪᠧᠨ᠋ᠽᠢᠨ᠋',
  };

  const NUMERALS_TABLE = {
    'нэг': 'ᠨᠢᠭᠡ', 'нэгэн': 'ᠨᠢᠭᠡᠨ', 'хоёр': 'ᠬᠣᠶᠠᠷ', 'гурав': 'ᠭᠤᠷᠪᠠ', 'гурван': 'ᠭᠤᠷᠪᠠᠨ',
    'дөрөв': 'ᠳᠥᠷᠪᠡ', 'дөрвөн': 'ᠳᠥᠷᠪᠡᠨ', 'тав': 'ᠲᠠᠪᠤ', 'таван': 'ᠲᠠᠪᠤᠨ', 'зургаа': 'ᠵᠢᠷᠭᠤᠭ᠎ᠠ',
    'зургаан': 'ᠵᠢᠷᠭᠤᠭᠠᠨ', 'долоо': 'ᠳᠣᠯᠣᠭ᠎ᠠ', 'долоон': 'ᠳᠣᠯᠣᠭᠠᠨ', 'найм': 'ᠨᠠᠶᠢᠮᠠ', 'найман': 'ᠨᠠᠶᠢᠮᠠᠨ',
    'ес': 'ᠶᠢᠰᠦ', 'есөн': 'ᠶᠢᠰᠦᠨ', 'арав': 'ᠠᠷᠪᠠ', 'арван': 'ᠠᠷᠪᠠᠨ', 'хорь': 'ᠬᠣᠷᠢ',
    'хорин': 'ᠬᠣᠷᠢᠨ', 'гуч': 'ᠭᠤᠴᠢ', 'гучин': 'ᠭᠤᠴᠢᠨ', 'дөч': 'ᠳᠥᠴᠢ', 'дөчин': 'ᠳᠥᠴᠢᠨ',
    'тавь': 'ᠲᠠᠪᠢ', 'тавин': 'ᠲᠠᠪᠢᠨ', 'жар': 'ᠵᠢᠷᠠ', 'жаран': 'ᠵᠢᠷᠠᠨ', 'дал': 'ᠳᠠᠯᠠ',
    'далан': 'ᠳᠠᠯᠠᠨ', 'ная': 'ᠨᠠᠶᠠ', 'наян': 'ᠨᠠᠶᠠᠨ', 'ер': 'ᠶᠡᠷᠡ', 'ерэн': 'ᠶᠡᠷᠡᠨ',
    'зуу': 'ᠵᠠᠭᠤ', 'зуун': 'ᠵᠠᠭᠤᠨ', 'мянга': 'ᠮᠢᠩᠭ᠎ᠠ', 'мянган': 'ᠮᠢᠩᠭᠠᠨ', 'түм': 'ᠲᠦᠮᠡ',
    'түмэн': 'ᠲᠦᠮᠡᠨ', 'бум': 'ᠪᠤᠮ᠎ᠠ', 'буман': 'ᠪᠤᠮᠠᠨ', 'сая': 'ᠰᠠᠶ᠎ᠠ', 'тэрбум': 'ᠲᠡᠷᠪᠤᠮ',
  };

  const PRONOUNS_TABLE = {
    'би': 'ᠪᠢ', 'миний': 'ᠮᠢᠨᠦ', 'намайг': 'ᠨᠠᠮᠠᠶᠢ', 'надад': 'ᠨᠠᠳᠠ ᠳᠤ', 'надаас': 'ᠨᠠᠳᠠ ᠠᠴᠠ',
    'надаар': 'ᠨᠠᠳᠠ ᠪᠠᠷ', 'надтай': 'ᠨᠠᠳᠠ ᠲᠠᠢ', 'минь': 'ᠮᠢᠨᠢ', 'минийх': 'ᠮᠢᠨᠦ' + NNBSP + 'ᠬᠢ',
    'бид': 'ᠪᠢᠳᠡ', 'бидний': 'ᠪᠢᠳᠡᠨ ᠦ', 'биднийг': 'ᠪᠢᠳᠡᠨ ᠢ', 'бидэнд': 'ᠪᠢᠳᠡᠨ ᠳᠦ',
    'биднээс': 'ᠪᠢᠳᠡᠨ ᠡᠴᠡ', 'биднээр': 'ᠪᠢᠳᠡᠨ ᠢᠶᠡᠷ', 'бидэнтэй': 'ᠪᠢᠳᠡᠨ ᠲᠡᠢ',
    'манай': 'ᠮᠠᠨ ᠤ', 'манайх': 'ᠮᠠᠨ ᠤ' + NNBSP + 'ᠬᠢ', 'биднийх': 'ᠪᠢᠳᠡᠨ ᠦ' + NNBSP + 'ᠬᠢ',
    'чи': 'ᠴᠢ', 'чиний': 'ᠴᠢᠨᠦ', 'чамайг': 'ᠴᠢᠮᠠᠶᠢ', 'чамд': 'ᠴᠢᠮᠠ ᠳᠤ', 'чамаас': 'ᠴᠢᠮᠠ ᠠᠴᠠ',
    'чамаар': 'ᠴᠢᠮᠠ ᠪᠠᠷ', 'чамтай': 'ᠴᠢᠮᠠ ᠲᠠᠢ', 'чин': 'ᠴᠢᠨᠢ', 'чинийх': 'ᠴᠢᠨᠦ' + NNBSP + 'ᠬᠢ',
    'та': 'ᠲᠠ', 'таны': 'ᠲᠠᠨ ᠤ', 'таныг': 'ᠲᠠᠨ ᠢ', 'танд': 'ᠲᠠᠨ ᠳᠤ', 'танаас': 'ᠲᠠᠨ ᠠᠴᠠ',
    'танаар': 'ᠲᠠᠨ ᠢᠶᠠᠷ', 'тантай': 'ᠲᠠᠨ ᠲᠠᠢ', 'танай': 'ᠲᠠᠨ ᠤ', 'таных': 'ᠲᠠᠨ ᠤ' + NNBSP + 'ᠬᠢ',
    'тэр': 'ᠲᠡᠷᠡ', 'түүний': 'ᠲᠡᠭᠦᠨ ᠦ', 'түүнийг': 'ᠲᠡᠭᠦᠨ ᠢ', 'түүнд': 'ᠲᠡᠭᠦᠨ ᠳᠦ',
    'түүнээс': 'ᠲᠡᠭᠦᠨ ᠡᠴᠡ', 'түүнээр': 'ᠲᠡᠭᠦᠨ ᠢᠶᠡᠷ', 'түүнтэй': 'ᠲᠡᠭᠦᠨ ᠲᠡᠢ', 'тэрээр': 'ᠲᠡᠷᠡ ᠪᠡᠷ',
    'түүнийх': 'ᠲᠡᠭᠦᠨ ᠦ' + NNBSP + 'ᠬᠢ',
    'тэд': 'ᠲᠡᠳᠡ', 'тэдний': 'ᠲᠡᠳᠡᠨ ᠦ', 'тэднийг': 'ᠲᠡᠳᠡᠨ ᠢ', 'тэдэнд': 'ᠲᠡᠳᠡᠨ ᠳᠦ',
    'тэднээс': 'ᠲᠡᠳᠡᠨ ᠡᠴᠡ', 'тэднээр': 'ᠲᠡᠳᠡᠨ ᠢᠶᠡᠷ', 'тэдэнтэй': 'ᠲᠡᠳᠡᠨ ᠲᠡᠢ',
    'тэднийх': 'ᠲᠡᠳᠡᠨ ᠦ' + NNBSP + 'ᠬᠢ',
    'өөрийн': 'ᠥᠪᠡᠷ ᠦᠨ', 'өөрөө': 'ᠥᠪᠡᠷ ᠢᠶᠡᠨ', 'өөрийгөө': 'ᠥᠪᠡᠷ ᠢᠶᠡᠨ',
    'өөртөө': 'ᠥᠪᠡᠷ ᠲᠡᠭᠡᠨ', 'өөрийнх': 'ᠥᠪᠡᠷ ᠦᠨ' + NNBSP + 'ᠬᠢ', 'өөрийнхөө': 'ᠥᠪᠡᠷ ᠦᠨ ᠢᠶᠡᠨ',
    'өөрсдөө': 'ᠥᠪᠡᠷᠰᠡᠳ ᠢᠶᠡᠨ', 'өөрсдийн': 'ᠥᠪᠡᠷᠰᠡᠳ ᠦᠨ',
  };

  const HIDDEN_N_NOUNS = {
    'мод': { bare: 'ᠮᠣᠳᠤ', nStem: 'ᠮᠣᠳᠤᠨ', masc: true },
    'ус': { bare: 'ᠤᠰᠤ', nStem: 'ᠤᠰᠤᠨ', masc: true },
    'нүд': { bare: 'ᠨᠢᠳᠦ', nStem: 'ᠨᠢᠳᠦᠨ', masc: false },
    'морь': { bare: 'ᠮᠣᠷᠢ', nStem: 'ᠮᠣᠷᠢᠨ', masc: true },
    'хонь': { bare: 'ᠬᠣᠨᠢ', nStem: 'ᠬᠣᠨᠢᠨ', masc: true },
    'сар': { bare: 'ᠰᠠᠷᠠ', nStem: 'ᠰᠠᠷᠠᠨ', masc: true },
    'нар': { bare: 'ᠨᠠᠷᠠ', nStem: 'ᠨᠠᠷᠠᠨ', masc: true },
    'хөл': { bare: 'ᠭᠥᠯ', nStem: 'ᠭᠥᠯᠦᠨ', masc: false },
    'талх': { bare: 'ᠲᠠᠯᠬ᠎ᠠ', nStem: 'ᠲᠠᠯᠬᠠᠨ', masc: true },
    'захиа': { bare: 'ᠵᠠᠬᠢᠶ᠎ᠠ', nStem: 'ᠵᠠᠬᠢᠶᠠᠨ', masc: true },
    'ширээ': { bare: 'ᠰᠢᠷᠡᠭᠡ', nStem: 'ᠰᠢᠷᠡᠭᠡᠨ', masc: false },
    'тэмээ': { bare: 'ᠲᠡᠮᠡᠭᠡ', nStem: 'ᠲᠡᠮᠡᠭᠡᠨ', masc: false },
    'ямаа': { bare: 'ᠢᠮᠠᠭ᠎ᠠ', nStem: 'ᠢᠮᠠᠭᠠᠨ', masc: true },
    'мах': { bare: 'ᠮᠢᠬ᠎ᠠ', nStem: 'ᠮᠢᠬᠠᠨ', masc: true },
  };

  const DIRECT_PLURALS = {
    'гишүүд': 'ᠭᠡᠰᠢᠭᠦᠳ', 'ажилчид': 'ᠠᠵᠢᠯᠴᠢᠳ', 'малчид': 'ᠮᠠᠯᠴᠢᠳ',
    'сурагчид': 'ᠰᠤᠷᠤᠭᠴᠢᠳ', 'зохиолчид': 'ᠵᠣᠬᠢᠶᠠᠯᠴᠢᠳ', 'өвгөд': 'ᠡᠪᠦᠭᠡᠳ',
    'нөхөд': 'ᠨᠥᠬᠥᠳ', 'хаад': 'ᠬᠠᠭᠠᠳ', 'ноход': 'ᠨᠣᠬᠠᠳ',
    'түшмэд': 'ᠲᠦᠰᠢᠮᠡᠳ', 'үйлс': 'ᠦᠢᠯᠡᠰ', 'үгс': 'ᠦᠭᠡᠰ',
    'уулс': 'ᠠᠭᠤᠯᠠᠰ', 'юмс': 'ᠶᠠᠭᠤᠮᠠᠰ', 'эрс': 'ᠡᠷᠡᠰ',
    'залуус': 'ᠵᠠᠯᠠᠭᠤᠰ', 'оюутнууд': 'ᠣᠶᠤᠲᠠᠨ' + NNBSP + 'ᠨᠤᠭᠤᠳ',
    'баатрууд': 'ᠪᠠᠭᠠᠲᠤᠷ' + NNBSP + 'ᠤᠭᠤᠳ',
  };

  // -------------------------------------------------------------
  // Runtime Lexicon Management
  // -------------------------------------------------------------
  let LEXICON = {};

  function ensureLexiconLoaded() {
    if (Object.keys(LEXICON).length > 0) return;
    if (typeof window !== 'undefined' && window.BICHIG_LEXICON) {
      LEXICON = window.BICHIG_LEXICON;
      return;
    }
    if (typeof require !== 'undefined') {
      try {
        const fs = require('fs');
        const path = require('path');
        const p = path.join(__dirname, 'data/lexicon.json');
        if (fs.existsSync(p)) {
          LEXICON = JSON.parse(fs.readFileSync(p, 'utf8'));
        }
      } catch (e) {}
    }
  }

  function findDirectBichig(cand) {
    if (!cand) return null;
    const lower = cand.toLowerCase().trim();
    if (CORE_CANONICAL_LEMMAS[lower]) return CORE_CANONICAL_LEMMAS[lower];
    if (NUMERALS_TABLE[lower]) return NUMERALS_TABLE[lower];
    if (PRONOUNS_TABLE[lower]) return PRONOUNS_TABLE[lower];
    if (DIRECT_PLURALS[lower]) return DIRECT_PLURALS[lower];
    if (HIDDEN_N_NOUNS[lower]) return HIDDEN_N_NOUNS[lower].bare;
    ensureLexiconLoaded();
    if (LEXICON[lower]) {
      const entry = typeof LEXICON[lower] === 'string' ? LEXICON[lower] : LEXICON[lower].s;
      // Filter out alphabet sample header corruptions (e.g. 'хэлэх' -> 'ᠺ')
      if (lower.length > 2 && entry && entry.length <= 1) {
        return null;
      }
      return entry;
    }
    return null;
  }

  // -------------------------------------------------------------
  // Compound Word Decomposition Engine
  // -------------------------------------------------------------
  const SHORT_VALID_ROOTS = ['од', 'хүү', 'гал', 'ном'];

  function decomposeCompoundWord(word) {
    if (!word) return null;
    const lower = word.toLowerCase().trim();

    // 1. Hyphenated compound word (e.g. 'бат-эрдэнэ', 'мөнх-очир')
    if (lower.includes('-')) {
      const parts = lower.split('-').filter(Boolean);
      if (parts.length >= 2) {
        const bParts = parts.map(p => findDirectBichig(p) || convertWord(p));
        if (bParts.every(b => b && !b.includes('?'))) {
          return {
            combined: bParts.join(''),
            lastStem: parts[parts.length - 1],
            lastBichig: bParts[bParts.length - 1],
          };
        }
      }
    }

    // 2. Concatenated compound word (e.g. 'эрдэнэбат', 'батцэнгэл', 'улаанбаатар')
    if (lower.length >= 5) {
      for (let i = 2; i <= lower.length - 2; i++) {
        const p1 = lower.slice(0, i);
        const p2 = lower.slice(i);

        if (p1.length < 3 && !SHORT_VALID_ROOTS.includes(p1)) continue;
        if (p2.length < 3 && !SHORT_VALID_ROOTS.includes(p2)) continue;

        // Guard against false splits on short grammatical particles, clitics, and case suffixes
        const NON_COMPOUND_P2 = new Set([
          'ба', 'нь', 'чи', 'би', 'та', 'энэ', 'тэр', 'юм', 'буй', 'гээд', 'хэмээх',
          'аа', 'ээ', 'оо', 'өө', 'их', 'эх', 'ах', 'эс',
          'гаа', 'гээ', 'гоо', 'гөө', 'ууд', 'үүд', 'нууд', 'нүүд',
          'лаа', 'лээ', 'лоо', 'лөө', 'сан', 'сэн', 'сон', 'сөн', 'на', 'нэ', 'но', 'нө', 'даг', 'дэг', 'дог', 'дөг',
          'ийн', 'ын', 'ний', 'ны', 'тийн', 'аас', 'ээс', 'оос', 'өөс',
          'аар', 'ээр', 'оор', 'өөр', 'тай', 'тэй', 'той', 'руу', 'рүү', 'луу', 'лүү',
          'ыг', 'ийг', 'дээр', 'дэх', 'дах', 'доор', 'дээс', 'даас'
        ]);
        if (NON_COMPOUND_P2.has(p2)) continue;
        if (['ба', 'нь', 'ч', 'л', 'аа', 'ээ', 'оо', 'өө', 'их', 'эс'].includes(p1)) continue;

        const b1 = findDirectBichig(p1);
        const b2 = findDirectBichig(p2);
        if (b1 && b2) {
          return {
            combined: b1 + b2,
            lastStem: p2,
            lastBichig: b2,
          };
        }
      }
    }
    return null;
  }

  function findRootBichig(cand) {
    if (!cand) return null;
    const direct = findDirectBichig(cand);
    if (direct) {
      return { combined: direct, lastStem: cand, lastBichig: direct };
    }
    const comp = decomposeCompoundWord(cand);
    if (comp) {
      return comp;
    }
    return null;
  }

  // -------------------------------------------------------------
  // Affix Resolvers & Rules
  // -------------------------------------------------------------
  function resolveGenitive(masc, vocalic, bagarasada, nasalN) {
    if (vocalic) return NNBSP + 'ᠶᠢᠨ';
    if (nasalN) return masc ? NNBSP + 'ᠤ' : NNBSP + 'ᠦ';
    return masc ? NNBSP + 'ᠤᠨ' : NNBSP + 'ᠦᠨ';
  }

  function resolveAccusative(masc, vocalic) {
    return vocalic ? (NNBSP + 'ᠶᠢ') : (NNBSP + 'ᠢ');
  }

  function resolveDativeLocative(masc, vocalic, bagarasada) {
    if (bagarasada) return masc ? NNBSP + 'ᠲᠤ' : NNBSP + 'ᠲᠦ';
    return masc ? NNBSP + 'ᠳᠤ' : NNBSP + 'ᠳᠦ';
  }

  function resolveAblative(masc) {
    return masc ? NNBSP + 'ᠠᠴᠠ' : NNBSP + 'ᠡᠴᠡ';
  }

  function resolveInstrumental(masc, vocalic) {
    if (vocalic) return masc ? NNBSP + 'ᠪᠠᠷ' : NNBSP + 'ᠪᠡᠷ';
    return masc ? NNBSP + 'ᠢᠶᠠᠷ' : NNBSP + 'ᠢᠶᠡᠷ';
  }

  function resolveComitative(masc) {
    return masc ? NNBSP + 'ᠲᠠᠶᠢ' : NNBSP + 'ᠲᠡᠢ';
  }

  function resolveDirectional(masc) {
    return masc ? NNBSP + 'ᠷᠤᠭᠤ' : NNBSP + 'ᠷᠦᠭᠦ';
  }

  function resolveReflexive(masc, vocalic) {
    if (vocalic) return masc ? NNBSP + 'ᠪᠠᠨ' : NNBSP + 'ᠪᠡᠨ';
    return masc ? NNBSP + 'ᠢᠶᠠᠨ' : NNBSP + 'ᠢᠶᠡᠨ';
  }

  function resolveAgentNoun(masc) {
    return masc ? 'ᠭᠠᠴᠢ' : 'ᠭᠡᠴᠢ';
  }

  function getConnectiveVowel(rootBichig, masc) {
    if (rootBichig && rootBichig.includes('ᠣ') && !rootBichig.includes('ᠠ')) return 'ᠣ';
    if (rootBichig && rootBichig.includes('ᠥ') && !rootBichig.includes('ᠡ')) return 'ᠥ';
    return masc ? 'ᠤ' : 'ᠦ';
  }

  function resolveVerbPast(masc) {
    return masc ? 'ᠭᠰᠠᠨ' : 'ᠭᠰᠡᠨ';
  }

  function resolveVerbPassive(masc) {
    return masc ? 'ᠭᠳᠠᠬᠤ' : 'ᠭᠳᠡᠬᠦ';
  }

  function attachResolvedSuffix(rootInfo, cyrillicStem, rule) {
    const rootBichig = typeof rootInfo === 'string' ? rootInfo : rootInfo.combined;
    const lastBichig = (typeof rootInfo === 'object' && rootInfo.lastBichig) ? rootInfo.lastBichig : rootBichig;
    const lastStem = (typeof rootInfo === 'object' && rootInfo.lastStem) ? rootInfo.lastStem : cyrillicStem;

    const masc = isClassicalMasculine(lastBichig);
    const vocalic = endsWithClassicalVowel(lastBichig);
    const bagarasada = endsWithBagarasada(lastStem);
    const nasalN = endsWithN(lastStem);

    const suffix = rule.resolver(masc, vocalic, bagarasada, nasalN);
    return rootBichig + suffix;
  }

  const NOUN_SUFFIX_RULES = [
    { suffixes: ['нуудынхаа', 'нүүдийнхээ', 'уудынхаа', 'үүдийнхээ'], resolver: (m) => (m ? NNBSP + 'ᠨᠤᠭᠤᠳ ᠤᠨ ᠢᠶᠠᠨ' : NNBSP + 'ᠨᠦᠭᠦᠳ ᠦᠨ ᠢᠶᠡᠨ') },
    { suffixes: ['нуудын', 'нүүдийн'], resolver: (m) => (m ? NNBSP + 'ᠨᠤᠭᠤᠳ ᠤᠨ' : NNBSP + 'ᠨᠦᠭᠦᠳ ᠦᠨ') },
    { suffixes: ['уудын', 'үүдийн'], resolver: (m) => (m ? NNBSP + 'ᠤᠭᠤᠳ ᠤᠨ' : NNBSP + 'ᠦᠭᠦᠳ ᠦᠨ') },
    { suffixes: ['нуудыг', 'нүүдийг'], resolver: (m) => (m ? NNBSP + 'ᠨᠤᠭᠤᠳ ᠢ' : NNBSP + 'ᠨᠦᠭᠦᠳ ᠢ') },
    { suffixes: ['уудыг', 'үүдийг'], resolver: (m) => (m ? NNBSP + 'ᠤᠭᠤᠳ ᠢ' : NNBSP + 'ᠦᠭᠦᠳ ᠢ') },
    { suffixes: ['нуудад', 'нүүдэд'], resolver: (m) => (m ? NNBSP + 'ᠨᠤᠭᠤᠳ ᠲᠤ' : NNBSP + 'ᠨᠦᠭᠦᠳ ᠲᠦ') },
    { suffixes: ['уудад', 'үүдэд'], resolver: (m) => (m ? NNBSP + 'ᠤᠭᠤᠳ ᠲᠤ' : NNBSP + 'ᠦᠭᠦᠳ ᠲᠦ') },
    { suffixes: ['нуудаас', 'нүүдээс'], resolver: (m) => (m ? NNBSP + 'ᠨᠤᠭᠤᠳ ᠠᠴᠠ' : NNBSP + 'ᠨᠦᠭᠦᠳ ᠡᠴᠡ') },
    { suffixes: ['уудаас', 'үүдээс'], resolver: (m) => (m ? NNBSP + 'ᠤᠭᠤᠳ ᠠᠴᠠ' : NNBSP + 'ᠦᠭᠦᠳ ᠡᠴᠡ') },
    { suffixes: ['нуудаар', 'нүүдээр'], resolver: (m) => (m ? NNBSP + 'ᠨᠤᠭᠤᠳ ᠢᠶᠠᠷ' : NNBSP + 'ᠨᠦᠭᠦᠳ ᠢᠶᠡᠷ') },
    { suffixes: ['уудаар', 'үүдээр'], resolver: (m) => (m ? NNBSP + 'ᠤᠭᠤᠳ ᠢᠶᠠᠷ' : NNBSP + 'ᠦᠭᠦᠳ ᠢᠶᠡᠷ') },
    { suffixes: ['нуудтай', 'нүүдтэй'], resolver: (m) => (m ? NNBSP + 'ᠨᠤᠭᠤᠳ ᠲᠠᠢ' : NNBSP + 'ᠨᠦᠭᠦᠳ ᠲᠡᠢ') },
    { suffixes: ['уудтай', 'үүдтэй'], resolver: (m) => (m ? NNBSP + 'ᠤᠭᠤᠳ ᠲᠠᠢ' : NNBSP + 'ᠦᠭᠦᠳ ᠲᠡᠢ') },

    { suffixes: ['ынхаа', 'ийнхээ', 'нийхээ', 'ныхөө', 'ныхаа'], resolver: (m) => (m ? NNBSP + 'ᠤᠨ ᠢᠶᠠᠨ' : NNBSP + 'ᠦᠨ ᠢᠶᠡᠨ') },
    { suffixes: ['аасаа', 'ээсээ', 'оосоо', 'өөсөө'], resolver: (m) => (m ? NNBSP + 'ᠠᠴᠠ ᠪᠠᠨ' : NNBSP + 'ᠡᠴᠡ ᠪᠡᠨ') },
    { suffixes: ['аараа', 'ээрээ', 'оороо', 'өөрөө'], resolver: (m, v) => (v ? (m ? NNBSP + 'ᠪᠠᠷ ᠢᠶᠠᠨ' : NNBSP + 'ᠪᠡᠷ ᠢᠶᠡᠨ') : (m ? NNBSP + 'ᠢᠶᠠᠷ ᠢᠶᠠᠨ' : NNBSP + 'ᠢᠶᠡᠷ ᠢᠶᠡᠨ')) },
    { suffixes: ['тайгаа', 'тэйгээ', 'тойгоо'], resolver: (m) => (m ? NNBSP + 'ᠲᠠᠶᠢ ᠪᠠᠨ' : NNBSP + 'ᠲᠡᠢ ᠪᠡᠨ') },
    { suffixes: ['даа', 'дээ', 'доо', 'дөө', 'таа', 'тээ'], resolver: (m, v, b) => (b ? (m ? NNBSP + 'ᠲᠠᠭᠠᠨ' : NNBSP + 'ᠲᠡᠭᠡᠨ') : (m ? NNBSP + 'ᠳᠠᠭᠠᠨ' : NNBSP + 'ᠳᠡᠭᠡᠨ')) },

    { suffixes: ['ийн', 'ын', 'ний', 'ны', 'ий', 'ы'], resolver: resolveGenitive },
    { suffixes: ['аас', 'ээс', 'оос', 'өөс'], resolver: resolveAblative },
    { suffixes: ['аар', 'ээр', 'оор', 'өөр'], resolver: resolveInstrumental },
    { suffixes: ['тай', 'тэй', 'той'], resolver: resolveComitative },
    { suffixes: ['руу', 'рүү', 'луу', 'лүү'], resolver: resolveDirectional },
    { suffixes: ['ыг', 'ийг'], resolver: resolveAccusative },
    { suffixes: ['ад', 'эд', 'од', 'өд', 'ид', 'д', 'т'], resolver: resolveDativeLocative },

    { suffixes: ['чууд', 'чүүд'], resolver: (m) => (m ? NNBSP + 'ᠴᠤᠳ' : NNBSP + 'ᠴᠦᠳ') },
    { suffixes: ['ууд', 'үүд', 'нууд', 'нүүд'], resolver: (m, v, b, n) => ((v || n) ? (m ? NNBSP + 'ᠨᠤᠭᠤᠳ' : NNBSP + 'ᠨᠦᠭᠦᠳ') : (m ? NNBSP + 'ᠤᠭᠤᠳ' : NNBSP + 'ᠦᠭᠦᠳ')) },
    { suffixes: ['ыгаа', 'ийгээ', 'гаа', 'гээ', 'гоо', 'гөө', 'аа', 'ээ', 'оо', 'өө', 'яа', 'еэ'], resolver: resolveReflexive },
  ];

  const VERB_SUFFIX_RULES = [
    { suffixes: ['сангүй', 'сэнгүй', 'сонгүй', 'сөнгүй'], resolver: (m) => (m ? 'ᠭᠰᠠᠨ' + NNBSP + 'ᠦᠭᠡᠢ' : 'ᠭᠰᠡᠨ' + NNBSP + 'ᠦᠭᠡᠢ') },
    { suffixes: ['санаар', 'сэнээр', 'соноор', 'сөнөөр', 'снаар', 'снээр', 'сноор', 'снөөр'], resolver: (m) => (m ? 'ᠭᠰᠠᠨ' + NNBSP + 'ᠢᠶᠠᠷ' : 'ᠭᠰᠡᠨ' + NNBSP + 'ᠢᠶᠡᠷ') },
    { suffixes: ['санаас', 'сэнээс', 'соноос', 'сөнөөс', 'снаас', 'снээс', 'сноос', 'снөөс'], resolver: (m) => (m ? 'ᠭᠰᠠᠨ' + NNBSP + 'ᠠᠴᠠ' : 'ᠭᠰᠡᠨ' + NNBSP + 'ᠡᠴᠡ') },
    { suffixes: ['саны', 'сний', 'соны', 'сөний', 'сны', 'сний'], resolver: (m) => (m ? 'ᠭᠰᠠᠨ' + NNBSP + 'ᠤ' : 'ᠭᠰᠡᠨ' + NNBSP + 'ᠦ') },

    { suffixes: ['хаар', 'хээр', 'хоор', 'хөөр'], resolver: (m) => (m ? 'ᠬᠤ' + NNBSP + 'ᠪᠠᠷ' : 'ᠬᠦ' + NNBSP + 'ᠪᠡᠷ') },
    { suffixes: ['хаас', 'хээс', 'хоос', 'хөөс'], resolver: (m) => (m ? 'ᠬᠤ' + NNBSP + 'ᠠᠴᠠ' : 'ᠬᠦ' + NNBSP + 'ᠡᠴᠡ') },
    { suffixes: ['хад', 'хэд', 'ход', 'хөд'], resolver: (m) => (m ? 'ᠬᠤ' + NNBSP + 'ᠳᠤ' : 'ᠬᠦ' + NNBSP + 'ᠳᠦ') },

    { suffixes: ['гдсон', 'гдсэн'], resolver: (m) => (m ? 'ᠭᠳᠠᠭᠰᠠᠨ' : 'ᠭᠳᠡᠭᠰᠡᠨ') },
    { suffixes: ['гдөх', 'гдэх', 'гдах', 'гдох'], resolver: resolveVerbPassive },
    { suffixes: ['гдлаа', 'гдлээ', 'гдлоо', 'гдлөө'], resolver: (m) => (m ? 'ᠭᠳᠠᠯᠤᠭ' + MVS + 'ᠠ' : 'ᠭᠳᠡᠯᠦᠭᠡ') },
    { suffixes: ['гдэв', 'гдав'], resolver: (m) => (m ? 'ᠭᠳᠠᠪᠠ' : 'ᠭᠳᠡᠪᠡ') },
    { suffixes: ['гджээ', 'гдчээ'], resolver: (m) => (m ? 'ᠭᠳᠠᠵᠤᠬᠤᠢ' : 'ᠭᠳᠡᠵᠦᠬᠦᠢ') },

    { suffixes: ['уулав', 'үүлэв'], resolver: (m) => (m ? 'ᠭᠤᠯᠪᠠ' : 'ᠭᠦᠯᠪᠡ') },
    { suffixes: ['лаа', 'лээ', 'лоо', 'лөө'], resolver: (m, v, b, r) => (v ? (m ? 'ᠯᠤᠭ' + MVS + 'ᠠ' : 'ᠯᠦᠭᠡ') : (getConnectiveVowel(r, m) + (m ? 'ᠯᠤᠭ' + MVS + 'ᠠ' : 'ᠯᠦᠭᠡ'))) },
    { suffixes: ['даг', 'дэг', 'дог', 'дөг'], resolver: (m) => (m ? 'ᠳᠠᠭ' : 'ᠳᠡᠭ') },
    { suffixes: ['сан', 'сэн', 'сон', 'сөн'], resolver: resolveVerbPast },
    { suffixes: ['аад', 'ээд', 'оод', 'өөд'], resolver: (m, v) => (v ? (m ? 'ᠭᠠᠳ' : 'ᠭᠡᠳ') : (m ? 'ᠤᠭᠠᠳ' : 'ᠦᠭᠡᠳ')) },
    { suffixes: ['вал', 'вэл', 'бол', 'бөл', 'бал', 'бэл'], resolver: (m) => (m ? 'ᠪᠠᠯ' : 'ᠪᠡᠯ') },
    { suffixes: ['вч'], resolver: (m, v, b, r) => (v ? (m ? 'ᠪᠠᠴᠤ' : 'ᠪᠡᠴᠦ') : (getConnectiveVowel(r, m) + (m ? 'ᠪᠠᠴᠤ' : 'ᠪᠡᠴᠦ'))) },
    { suffixes: ['тал', 'тэл', 'тол', 'төл'], resolver: (m) => (m ? 'ᠲᠠᠯ' + MVS + 'ᠠ' : 'ᠲᠡᠯ' + MVS + 'ᠡ') },
    { suffixes: ['магц', 'мэгц', 'могц', 'мөгц'], resolver: (m) => (m ? 'ᠮᠠᠭᠴᠠ' : 'ᠮᠡᠭᠴᠡ') },
    { suffixes: ['саар', 'сээр', 'соор', 'сөөр'], resolver: (m) => (m ? 'ᠭᠰᠠᠭᠠᠷ' : 'ᠭᠰᠡᠭᠡᠷ') },
    { suffixes: ['жээ', 'чээ'], resolver: (m) => (m ? 'ᠵᠤᠬᠤᠢ' : 'ᠵᠦᠭᠦᠢ') },
    { suffixes: ['на', 'нэ', 'но', 'нө'], resolver: (m, v, b, r) => (v ? (m ? 'ᠨ' + MVS + 'ᠠ' : 'ᠨ' + MVS + 'ᠡ') : (getConnectiveVowel(r, m) + 'ᠨ' + MVS + (m ? 'ᠠ' : 'ᠡ'))) },
    { suffixes: ['я', 'е', 'ё'], resolver: (m) => (m ? 'ᠶ' + MVS + 'ᠠ' : 'ᠶ' + MVS + 'ᠡ') },
    { suffixes: ['ж', 'ч'], resolver: (m, v, b) => (b ? (m ? 'ᠴᠤ' : 'ᠴᠦ') : (m ? 'ᠵᠤ' : 'ᠵᠦ')) },
    { suffixes: ['х'], resolver: (m) => (m ? 'ᠬᠤ' : 'ᠬᠦ') },
    { suffixes: ['в'], resolver: (m, v, b, r) => (v ? (m ? 'ᠪᠠ' : 'ᠪᠡ') : (getConnectiveVowel(r, m) + (m ? 'ᠪᠠ' : 'ᠪᠡ'))) },
    { suffixes: ['агч', 'эгч', 'огч', 'өгч', 'гч'], resolver: resolveAgentNoun },
  ];

  // -------------------------------------------------------------
  // Convert Single Word
  // -------------------------------------------------------------
  function convertWord(word) {
    if (!word) return '';
    const clean = word.trim();
    const lower = clean.toLowerCase();

    // 1. Initial abbreviation (e.g. 'У.' -> 'ᠤ ∙ ')
    if (/^[А-ЯЁӨҮа-яёөү]\.$/.test(clean)) {
      const ch = clean[0].toLowerCase();
      const mapped = CYR_FALLBACK[ch] || clean[0];
      return mapped + MIDDLE_DOT;
    }

    // Hyphenated compound words (e.g. 'бат-эрдэнэ')
    if (clean.includes('-') && !clean.startsWith('-') && !clean.endsWith('-')) {
      return clean.split('-').map(part => convertWord(part)).join('-');
    }

    // 2. Direct exact matches
    const direct = findDirectBichig(clean);
    if (direct) return direct;

    // 3. Base Compound Word Match (e.g. 'эрдэнэбат', 'алтансүх', 'батцэнгэл', 'бат-эрдэнэ')
    const baseCompound = decomposeCompoundWord(clean);
    if (baseCompound) return baseCompound.combined;

    // 4. Hidden N Noun Case Declensions
    const HIDDEN_N_PATTERNS = [
      { ends: ['ондоо', 'өндөө', 'андаа', 'эндээ'], resolver: (n) => (n.masc ? NNBSP + 'ᠳᠠᠭᠠᠨ' : NNBSP + 'ᠳᠡᠭᠡᠨ') },
      { ends: ['ноосоо', 'нээсээ'], resolver: (n) => (n.masc ? NNBSP + 'ᠠᠴᠠ ᠪᠠᠨ' : NNBSP + 'ᠡᠴᠡ ᠪᠡᠨ') },
      { ends: ['ноороо', 'нээрээ'], resolver: (n) => (n.masc ? NNBSP + 'ᠢᠶᠠᠷ ᠢᠶᠠᠨ' : NNBSP + 'ᠢᠶᠡᠷ ᠢᠶᠡᠨ') },
      { ends: ['онд', 'өнд', 'анд', 'энд', 'инд', 'нд'], resolver: (n) => (n.masc ? NNBSP + 'ᠳᠤ' : NNBSP + 'ᠳᠦ') },
      { ends: ['ноос', 'нээс'], resolver: (n) => (n.masc ? NNBSP + 'ᠠᠴᠠ' : NNBSP + 'ᠡᠴᠡ') },
      { ends: ['ноор', 'нээр'], resolver: (n) => (n.masc ? NNBSP + 'ᠢᠶᠠᠷ' : NNBSP + 'ᠢᠶᠡᠷ') },
      { ends: ['ны', 'ний'], resolver: (n) => (n.masc ? NNBSP + 'ᠤ' : NNBSP + 'ᠦ') },
    ];
    for (const pat of HIDDEN_N_PATTERNS) {
      for (const ending of pat.ends) {
        if (lower.endsWith(ending) && lower.length > ending.length) {
          const stem = lower.slice(0, -ending.length);
          if (HIDDEN_N_NOUNS[stem]) {
            const entry = HIDDEN_N_NOUNS[stem];
            return entry.nStem + pat.resolver(entry);
          }
        }
      }
    }

    // 5. Privative / Negative (-гүй)
    const PRIVATIVE_PATTERNS = [
      { suf: 'гүйгээрээ', ext: NNBSP + 'ᠦᠭᠡᠢ' + NNBSP + 'ᠪᠡᠷ' + NNBSP + 'ᠢᠶᠡᠨ' },
      { suf: 'гүйгээр', ext: NNBSP + 'ᠦᠭᠡᠢ' + NNBSP + 'ᠪᠡᠷ' },
      { suf: 'гүйгээсээ', ext: NNBSP + 'ᠦᠭᠡᠢ' + NNBSP + 'ᠡᠴᠡ' + NNBSP + 'ᠪᠡᠨ' },
      { suf: 'гүйгээс', ext: NNBSP + 'ᠦᠭᠡᠢ' + NNBSP + 'ᠡᠴᠡ' },
      { suf: 'гүйдээ', ext: NNBSP + 'ᠦᠭᠡᠢ' + NNBSP + 'ᠳᠡᠭᠡᠨ' },
      { suf: 'гүйд', ext: NNBSP + 'ᠦᠭᠡᠢ' + NNBSP + 'ᠳᠦ' },
      { suf: 'гүйн', ext: NNBSP + 'ᠦᠭᠡᠢ' + NNBSP + 'ᠶᠢᠨ' },
      { suf: 'гүйг', ext: NNBSP + 'ᠦᠭᠡᠢ' + NNBSP + 'ᠶᠢ' },
      { suf: 'гүйтэй', ext: NNBSP + 'ᠦᠭᠡᠢ' + NNBSP + 'ᠲᠡᠢ' },
      { suf: 'гүй', ext: NNBSP + 'ᠦᠭᠡᠢ' },
    ];
    for (const { suf, ext } of PRIVATIVE_PATTERNS) {
      if (lower.endsWith(suf) && lower.length > suf.length) {
        const stem = lower.slice(0, -suf.length);
        const rootInfo = findRootBichig(stem) || (stem.endsWith('х') ? { combined: convertWord(stem), lastStem: stem, lastBichig: convertWord(stem) } : null);
        if (rootInfo && rootInfo.combined) {
          return rootInfo.combined + ext;
        }
      }
    }

    // 6. Relative Possessive (-х / -хи)
    const RELATIVE_POSS = ['ынх', 'ийнх', 'нийх', 'ных'];
    for (const suf of RELATIVE_POSS) {
      if (lower.endsWith(suf) && lower.length > suf.length) {
        const stemWithGen = lower.slice(0, -1);
        const convertedGen = convertWord(stemWithGen);
        if (convertedGen && !convertedGen.includes('?')) {
          return convertedGen + NNBSP + 'ᠬᠢ';
        }
      }
    }

    // 7. Suffix Peeling - Noun Rules
    for (let i = 0; i < NOUN_SUFFIX_RULES.length; i++) {
      const rule = NOUN_SUFFIX_RULES[i];
      for (let j = 0; j < rule.suffixes.length; j++) {
        const suf = rule.suffixes[j];
        if (lower.endsWith(suf) && lower.length > suf.length) {
          const stem = lower.slice(0, -suf.length);
          if (stem.length < 2) continue;
          const candidates = [stem, stem + 'а', stem + 'э', stem + 'о', stem + 'ө', stem + 'н', stem + 'ь'];
          if (stem.length >= 3 && /[^аеёиоөуүыэюя][бвгджзклмнпрстфхцчшщ]$/.test(stem)) {
            const lastConsonant = stem.slice(-1);
            const prefix = stem.slice(0, -1);
            candidates.push(prefix + 'а' + lastConsonant, prefix + 'э' + lastConsonant, prefix + 'о' + lastConsonant, prefix + 'ө' + lastConsonant, prefix + 'и' + lastConsonant);
          }
          for (let k = 0; k < candidates.length; k++) {
            const cand = candidates[k];
            const rootInfo = findRootBichig(cand);
            if (rootInfo) {
              return attachResolvedSuffix(rootInfo, cand, rule);
            }
          }
        }
      }
    }

    // 8. Suffix Peeling - Verb Rules
    for (let i = 0; i < VERB_SUFFIX_RULES.length; i++) {
      const rule = VERB_SUFFIX_RULES[i];
      for (let j = 0; j < rule.suffixes.length; j++) {
        const suf = rule.suffixes[j];
        if (lower.endsWith(suf) && lower.length > suf.length) {
          const stem = lower.slice(0, -suf.length);
          const candidates = /[аеёиоөуүэюя]$/u.test(stem)
            ? [stem + 'х', stem, stem + 'ах', stem + 'эх', stem + 'ох', stem + 'өх', stem + 'их']
            : [stem + 'эх', stem + 'ах', stem + 'ох', stem + 'өх', stem + 'их', stem + 'х', stem];
          for (let k = 0; k < candidates.length; k++) {
            const cand = candidates[k];
            const rootInfo = findRootBichig(cand);
            if (rootInfo) {
              let rootBichig = rootInfo.combined;
              let lastBichig = rootInfo.lastBichig;
              let lastStem = rootInfo.lastStem;
              if (cand.endsWith('х') && (rootBichig.endsWith('ᠬᠤ') || rootBichig.endsWith('ᠭᠦ') || rootBichig.endsWith('ᠬᠦ'))) {
                rootBichig = rootBichig.slice(0, -2);
                if (lastBichig.endsWith('ᠬᠤ') || lastBichig.endsWith('ᠭᠦ') || lastBichig.endsWith('ᠬᠦ')) {
                  lastBichig = lastBichig.slice(0, -2);
                }
              }
              const masc = isClassicalMasculine(lastBichig);
              const vocalic = endsWithClassicalVowel(rootBichig);
              const bagarasada = endsWithBagarasada(lastStem);
              const resolved = rule.resolver(masc, vocalic, bagarasada, rootBichig);
              return rootBichig + resolved;
            }
          }
        }
      }
    }

    // 8.5 Suffix Peeling for Unknown Stems (Golden Rule for unseen roots)
    for (let i = 0; i < NOUN_SUFFIX_RULES.length; i++) {
      const rule = NOUN_SUFFIX_RULES[i];
      for (let j = 0; j < rule.suffixes.length; j++) {
        const suf = rule.suffixes[j];
        if (suf.length >= 2 && lower.endsWith(suf) && lower.length >= suf.length + 2) {
          const stem = lower.slice(0, -suf.length);
          const masc = isMasculineCyrillic(stem);
          const stemBichig = fallbackTranscribe(stem);
          const vocalic = endsWithClassicalVowel(stemBichig);
          const bagarasada = endsWithBagarasada(stem);
          const nasalN = endsWithN(stem);
          const resolved = rule.resolver(masc, vocalic, bagarasada, nasalN, stemBichig);
          return stemBichig + resolved;
        }
      }
    }

    // 9. Phonetic Fallback
    return fallbackTranscribe(lower);
  }

  // -------------------------------------------------------------
  // Convert Full Text / Sentence
  // -------------------------------------------------------------
  function convertText(text, options) {
    if (!text) return '';
    ensureLexiconLoaded();

    const convertPunct = options && options.convertPunctuation !== undefined ? options.convertPunctuation : true;
    const convertNumbers = options && options.convertNumbers !== undefined ? options.convertNumbers : false;

    // Tokenize preserving whitespace and punctuation
    const tokenRegex = /([А-ЯЁӨҮ]\.)|([\d]+(?:-[\d\wа-яёөү]+)?)|([A-Za-zА-Яа-яӨөҮүЁё-]+)|([^\s\wА-Яа-яӨөҮүЁё-]+)|(\s+)/gu;
    const tokens = [];
    let match;
    while ((match = tokenRegex.exec(text)) !== null) {
      tokens.push(match[0]);
    }

    let result = '';
    let i = 0;
    while (i < tokens.length) {
      const tok = tokens[i];

      // Whitespace
      if (/^\s+$/.test(tok)) {
        result += tok;
        i++;
        continue;
      }

      // Multi-word phrase lookahead from lexicon
      let matchedPhrase = false;
      for (let look = Math.min(19, tokens.length - i); look >= 3; look--) {
        if (/^[\s.?!,:;᠃᠂᠄᠅﹖︖«»"'()]+$/.test(tokens[i + look - 1])) continue;
        const candidateSlice = tokens.slice(i, i + look).join('').toLowerCase().trim();
        if (LEXICON[candidateSlice]) {
          let phraseTrad = typeof LEXICON[candidateSlice] === 'string' ? LEXICON[candidateSlice] : LEXICON[candidateSlice].s;
          phraseTrad = phraseTrad.replace(/[.?!,:;᠃᠂᠄᠅﹖︖]+$/, '').trim();
          result += phraseTrad;
          i += look;
          matchedPhrase = true;
          break;
        }
      }
      if (matchedPhrase) continue;

      const lowerTok = tok.toLowerCase();

      // Enclitics
      if (lowerTok === 'нь') {
        result = result.replace(/\s+$/, '') + NNBSP + 'ᠨᠢ';
      } else if (lowerTok === 'ч') {
        result = result.replace(/\s+$/, '') + ' ᠴ';
      } else if (lowerTok === 'л') {
        result = result.replace(/\s+$/, '') + ' ᠯ';
      } else if (lowerTok === 'нар' && i + 1 < tokens.length && tokens[i + 1] === '²') {
        result += 'ᠨᠠᠷ';
        i += 2;
        continue;
      } else if (/^[А-ЯЁӨҮ]\.$/u.test(tok)) {
        result += convertWord(tok);
      } else if (/^\d+/.test(tok)) {
        result += convertNumbers ? tok.split('').map(d => BICHIG_DIGITS[d] || d).join('') : tok;
      } else if (/^[A-Za-zА-Яа-яӨөҮүЁё-]+$/u.test(tok)) {
        result += convertWord(tok);
      } else if (convertPunct && tok === '.') {
        result += BICHIG_FULL_STOP;
      } else if (convertPunct && tok === ',') {
        result += BICHIG_COMMA;
      } else if (convertPunct && tok === ':') {
        result += BICHIG_COLON;
      } else if (convertPunct && tok === '...') {
        result += BICHIG_ELLIPSIS;
      } else if (convertPunct && (tok === '?' || tok === '﹖' || tok === '︖')) {
        result += '﹖';
      } else if (convertPunct && (tok === '«' || tok === '“')) {
        result += '《';
      } else if (convertPunct && (tok === '»' || tok === '”')) {
        result += '》';
      } else {
        result += tok;
      }
      i++;
    }

    result = result.replace(/[ \t]+/g, ' ').replace(/[ \t]*\n[ \t]*/g, '\n').trim();
    return result;
  }

  function initBrowserLexicon(url) {
    ensureLexiconLoaded();
    if (Object.keys(LEXICON).length > 0) return Promise.resolve(true);
    const targetUrl = url || 'data/lexicon.json';
    return fetch(targetUrl)
      .then(res => res.json())
      .then(data => {
        LEXICON = data;
        return true;
      })
      .catch(err => {
        console.warn('[BichigConverter] Lexicon fetch error:', err);
        return false;
      });
  }

  return {
    convertText: convertText,
    convertWord: convertWord,
    initBrowserLexicon: initBrowserLexicon,
    setLexicon: (lex) => { LEXICON = lex; },
    isReady: () => {
      ensureLexiconLoaded();
      return Object.keys(LEXICON).length > 0;
    }
  };
}));
