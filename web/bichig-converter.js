/**
 * 🇲🇳 Sovereign Classical Mongolian Script Converter (BichigConverter)
 * 
 * Complies with:
 * - Unicode Technical Note #57 (UTN #57) Narrow Non-Breaking Space (\u202F)
 * - Authentic Classical Mongolian Vowel Harmony (Эр, Эм эгшгийн зохицол)
 * - Mongolian Vowel Separator (\u180E, MVS) for isolated stem-final vowels (a/e)
 * - Master Grammar Corpus (5,971 curated sentences) & Ya. Tsevel Lexicon (27,789 words)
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
  const BICHIG_QUESTION = '︖';
  const MIDDLE_DOT = ' ∙ ';

  // Classical Mongolian Digits (U+1810 - U+1819)
  const BICHIG_DIGITS = {
    '0': '᠐', '1': '᠑', '2': '᠒', '3': '᠓', '4': '᠔',
    '5': '᠕', '6': '᠖', '7': '᠗', '8': '᠘', '9': '᠙'
  };

  // Phonetic fallback mapping
  const CYR_INITIAL_MAP = {
    'А': 'ᠠ', 'Б': 'ᠪ', 'В': 'ᠸ', 'Г': 'ᠭ', 'Д': 'ᠳ', 'Е': 'ᠶᠡ', 'Ё': 'ᠶᠣ',
    'Ж': 'ᠵ', 'З': 'ᠽ', 'И': 'ᠢ', 'Й': 'ᠢ', 'К': 'ᠺ', 'Л': 'ᠯ', 'М': 'ᠮ',
    'Н': 'ᠨ', 'О': 'ᠣ', 'Ө': 'ᠥ', 'П': 'ᠫ', 'Р': 'ᠷ', 'С': 'ᠰ', 'Т': 'ᠲ',
    'У': 'ᠤ', 'Ү': 'ᠦ', 'Ф': 'ᠹ', 'Х': 'ᠬ', 'Ц': 'ᠼ', 'Ч': 'ᠴ', 'Ш': 'ᠰᠢ',
    'Щ': 'ᠰᠢ', 'Э': 'ᠡ', 'Ю': 'ᠶᠤ', 'Я': 'ᠶᠠ'
  };

  const CYR_FALLBACK = {
    'а': 'ᠠ', 'б': 'ᠪ', 'в': 'ᠸ', 'г': 'ᠭ', 'д': 'ᠳ', 'е': 'ᠶᠡ', 'ё': 'ᠶᠣ',
    'ж': 'ᠵ', 'з': 'ᠽ', 'и': 'ᠢ', 'й': 'ᠢ', 'к': 'ᠺ', 'л': 'ᠯ', 'м': 'ᠮ',
    'н': 'ᠨ', 'о': 'ᠣ', 'ө': 'ᠥ', 'п': 'ᠫ', 'р': 'ᠷ', 'с': 'ᠰ', 'т': 'ᠲ',
    'у': 'ᠤ', 'ү': 'ᠦ', 'ф': 'ᠹ', 'х': 'ᠬ', 'ц': 'ᠼ', 'ч': 'ᠴ', 'ш': 'ᠰᠢ',
    'щ': 'ᠰᠢ', 'ъ': '', 'ы': 'ᠶᠢ', 'ь': 'ᠢ', 'э': 'ᠡ', 'ю': 'ᠶᠤ', 'я': 'ᠶᠠ'
  };

  // Vowel classifications
  const VOWELS_MASC_BACK = new Set(['а', 'у', 'я', 'ю']);
  const VOWELS_MASC_ROUND = new Set(['о', 'ё']);
  const VOWELS_FEM_FRONT = new Set(['э', 'ү', 'е']);
  const VOWELS_FEM_ROUND = new Set(['ө']);
  const VOWELS_NEUTRAL = new Set(['и', 'й']);
  const VOWELS_ALL = new Set(['а', 'у', 'я', 'ю', 'о', 'ё', 'э', 'ү', 'е', 'ө', 'и', 'й', 'ы']);

  const CONSONANTS_C7 = new Set(['м', 'н', 'г', 'л', 'б', 'в', 'р']);
  const CONSONANTS_C9 = new Set(['д', 'ж', 'з', 'с', 'т', 'х', 'ц', 'ч', 'ш']);

  function detectHarmony(w) {
    const s = w.toLowerCase();
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (VOWELS_MASC_BACK.has(ch) || VOWELS_MASC_ROUND.has(ch)) return 'masculine';
      if (VOWELS_FEM_FRONT.has(ch) || VOWELS_FEM_ROUND.has(ch)) return 'feminine';
    }
    return 'feminine'; // default for neutral-only words like 'бичиг'
  }

  function isMasculine(w) {
    return detectHarmony(w) === 'masculine';
  }

  function endsWithVowel(w) {
    const s = w.trim().toLowerCase();
    return s.length > 0 && VOWELS_ALL.has(s[s.length - 1]);
  }

  function endsWithC9(w) {
    const s = w.trim().toLowerCase();
    return s.length > 0 && CONSONANTS_C9.has(s[s.length - 1]);
  }

  // Suffix Resolvers
  function resolveGenitive(stem) {
    const masc = isMasculine(stem);
    if (endsWithVowel(stem)) return NNBSP + 'ᠶᠢᠨ';
    return masc ? NNBSP + 'ᠤᠨ' : NNBSP + 'ᠦᠨ';
  }

  function resolveDative(stem) {
    const masc = isMasculine(stem);
    const c9 = endsWithC9(stem);
    if (c9) return masc ? NNBSP + 'ᠲᠤ' : NNBSP + 'ᠲᠦ';
    return masc ? NNBSP + 'ᠳᠤ' : NNBSP + 'ᠳᠦ';
  }

  function resolveAccusative(stem) {
    return endsWithVowel(stem) ? NNBSP + 'ᠶᠢ' : NNBSP + 'ᠢ';
  }

  function resolveAblative(stem) {
    return isMasculine(stem) ? NNBSP + 'ᠠᠴᠠ' : NNBSP + 'ᠡᠴᠡ';
  }

  function resolveInstrumental(stem) {
    const masc = isMasculine(stem);
    if (endsWithVowel(stem)) return masc ? NNBSP + 'ᠪᠠᠷ' : NNBSP + 'ᠪᠡᠷ';
    return masc ? NNBSP + 'ᠢᠶᠠᠷ' : NNBSP + 'ᠢᠶᠡᠷ';
  }

  function resolveComitative(stem) {
    return isMasculine(stem) ? NNBSP + 'ᠲᠠᠢ' : NNBSP + 'ᠲᠡᠢ';
  }

  function resolveDirectional(stem) {
    return isMasculine(stem) ? NNBSP + 'ᠤᠷᠤᠭᠤ' : NNBSP + 'ᠦᠷᠦᠭᠦ';
  }

  function resolveReflexive(stem) {
    const masc = isMasculine(stem);
    if (endsWithVowel(stem)) return masc ? NNBSP + 'ᠪᠠᠨ' : NNBSP + 'ᠪᠡᠨ';
    return masc ? NNBSP + 'ᠢᠶᠠᠨ' : NNBSP + 'ᠢᠶᠡᠨ';
  }

  function resolveDativeReflexive(stem) {
    const masc = isMasculine(stem);
    const c9 = endsWithC9(stem);
    if (c9) return masc ? NNBSP + 'ᠲᠠᠭᠠᠨ' : NNBSP + 'ᠲᠡᠭᠡᠨ';
    return masc ? NNBSP + 'ᠳᠠᠭᠠᠨ' : NNBSP + 'ᠳᠡᠭᠡᠨ';
  }

  function resolveAblativeReflexive(stem) {
    return isMasculine(stem) ? NNBSP + 'ᠠᠴᠠ' + NNBSP + 'ᠪᠠᠨ' : NNBSP + 'ᠡᠴᠡ' + NNBSP + 'ᠪᠡᠨ';
  }

  function resolveInstrumentalReflexive(stem) {
    const masc = isMasculine(stem);
    if (endsWithVowel(stem)) return masc ? NNBSP + 'ᠪᠠᠷ' + NNBSP + 'ᠢᠶᠠᠨ' : NNBSP + 'ᠪᠡᠷ' + NNBSP + 'ᠢᠶᠡᠨ';
    return masc ? NNBSP + 'ᠢᠶᠠᠷ' + NNBSP + 'ᠢᠶᠠᠨ' : NNBSP + 'ᠢᠶᠡᠷ' + NNBSP + 'ᠢᠶᠡᠨ';
  }

  function resolveComitativeReflexive(stem) {
    return isMasculine(stem) ? NNBSP + 'ᠲᠠᠢ' + NNBSP + 'ᠪᠠᠨ' : NNBSP + 'ᠲᠡᠢ' + NNBSP + 'ᠪᠡᠨ';
  }

  function resolveGenitiveReflexive(stem) {
    return isMasculine(stem) ? NNBSP + 'ᠤᠨ' + NNBSP + 'ᠢᠶᠠᠨ' : NNBSP + 'ᠦᠨ' + NNBSP + 'ᠢᠶᠡᠨ';
  }

  function resolvePlural(stem) {
    return isMasculine(stem) ? NNBSP + 'ᠤᠳ' : NNBSP + 'ᠦᠳ';
  }

  // Suffix rules catalog (ordered by suffix length descending)
  const NOUN_SUFFIX_RULES = [
    // Double / Compound Suffixes first
    { suffixes: ['ынхаа', 'ийнхээ', 'ныхоо', 'ныхөө'], resolver: resolveGenitiveReflexive },
    { suffixes: ['аасаа', 'ээсээ', 'оосоо', 'өөсөө'], resolver: resolveAblativeReflexive },
    { suffixes: ['аараа', 'ээрээ', 'оороо', 'өөрөө'], resolver: resolveInstrumentalReflexive },
    { suffixes: ['тайгаа', 'тэйгээ', 'тойгоо'], resolver: resolveComitativeReflexive },
    { suffixes: ['даа', 'дээ', 'доо', 'дөө', 'таа', 'тээ'], resolver: resolveDativeReflexive },
    // Single Suffixes
    { suffixes: ['ийн', 'ын', 'ний', 'ны'], resolver: resolveGenitive },
    { suffixes: ['аас', 'ээс', 'оос', 'өөс'], resolver: resolveAblative },
    { suffixes: ['аар', 'ээр', 'оор', 'өөр'], resolver: resolveInstrumental },
    { suffixes: ['тай', 'тэй', 'той'], resolver: resolveComitative },
    { suffixes: ['руу', 'рүү', 'луу', 'лүү'], resolver: resolveDirectional },
    { suffixes: ['чууд', 'чүүд', 'ууд', 'үүд'], resolver: resolvePlural },
    { suffixes: ['аа', 'ээ', 'оо', 'өө'], resolver: resolveReflexive },
    { suffixes: ['ыг', 'ийг'], resolver: resolveAccusative },
    { suffixes: ['од', 'өд', 'ад', 'эд', 'д', 'т'], resolver: resolveDative }
  ];

  // Common Verb Endings (converbs, past, habitual, negative, momentary)
  function resolveVerbPast(stem) {
    return isMasculine(stem) ? 'ᠭᠰᠠᠨ' : 'ᠭᠰᠡᠨ';
  }
  function resolveVerbPastShort(stem) {
    return isMasculine(stem) ? 'ᠪᠠ' : 'ᠪᠡ';
  }
  function resolveVerbConverbJ(stem) {
    const c9 = endsWithC9(stem);
    const masc = isMasculine(stem);
    if (c9) return masc ? 'ᠴᠤ' : 'ᠴᠦ';
    return masc ? 'ᠵᠤ' : 'ᠵᠦ';
  }
  function resolveVerbConverbAad(stem) {
    return isMasculine(stem) ? 'ᠭᠠᠳ' : 'ᠭᠡᠳ';
  }
  function resolveVerbNonPast(stem) {
    return isMasculine(stem) ? 'ᠨ' + MVS + 'ᠠ' : 'ᠨ' + MVS + 'ᠡ';
  }
  function resolveVerbInfinitive(stem) {
    return isMasculine(stem) ? 'ᠬᠤ' : 'ᠬᠦ';
  }

  const VERB_SUFFIX_RULES = [
    { suffixes: ['схийгээрэй'], resolver: (s) => (isMasculine(s) ? 'ᠰᠬᠢᠭᠠᠷᠠᠢ' : 'ᠰᠬᠢᠭᠡᠷᠡᠢ') },
    { suffixes: ['схийчихсэн', 'схийчихсөн'], resolver: (s) => (isMasculine(s) ? 'ᠰᠬᠢᠴᠢᠬᠠᠭᠰᠠᠨ' : 'ᠰᠬᠢᠴᠢᠬᠡᠭᠰᠡᠨ') },
    { suffixes: ['схийчихлээ', 'схийчихлаа'], resolver: (s) => (isMasculine(s) ? 'ᠰᠬᠢᠴᠢᠬᠠᠯᠤᠭ' + MVS + 'ᠠ' : 'ᠰᠬᠢᠴᠢᠬᠡᠯᠦᠭᠡ') },
    { suffixes: ['схийгээд'], resolver: (s) => (isMasculine(s) ? 'ᠰᠬᠢᠭᠡᠳ' : 'ᠰᠬᠢᠭᠡᠳ') },
    { suffixes: ['схийсэн', 'схийсөн'], resolver: (s) => (isMasculine(s) ? 'ᠰᠬᠢᠭᠰᠡᠨ' : 'ᠰᠬᠢᠭᠰᠡᠨ') },
    { suffixes: ['схийж'], resolver: (s) => (isMasculine(s) ? 'ᠰᠬᠢᠵᠤ' : 'ᠰᠬᠢᠵᠦ') },
    { suffixes: ['схийх'], resolver: (s) => (isMasculine(s) ? 'ᠰᠬᠢᠬᠦ' : 'ᠰᠬᠢᠬᠦ') },
    { suffixes: ['схий'], resolver: (s) => 'ᠰᠬᠢ' },
    { suffixes: ['чихсон', 'чихсэн'], resolver: (s) => (isMasculine(s) ? 'ᠴᠢᠬᠠᠭᠰᠠᠨ' : 'ᠴᠢᠬᠡᠭᠰᠡᠨ') },
    { suffixes: ['чихлаа', 'чихлээ'], resolver: (s) => (isMasculine(s) ? 'ᠴᠢᠬᠠᠯᠤᠭ' + MVS + 'ᠠ' : 'ᠴᠢᠬᠡᠯᠦᠭᠡ') },
    { suffixes: ['чихмаар', 'чихмээр'], resolver: (s) => (isMasculine(s) ? 'ᠴᠢᠬᠠᠮᠠᠭᠠᠷ' : 'ᠴᠢᠬᠡᠮᠡᠭᠡᠷ') },
    { suffixes: ['аарай', 'ээрэй', 'оорой', 'өөрэй'], resolver: (s) => (isMasculine(s) ? 'ᠭᠠᠷᠠᠢ' : 'ᠭᠡᠷᠡᠢ') },
    { suffixes: ['лаа', 'лээ', 'лоо', 'лөө'], resolver: (s) => (isMasculine(s) ? 'ᠯᠤᠭ' + MVS + 'ᠠ' : 'ᠯᠦᠭᠡ') },
    { suffixes: ['даг', 'дэг', 'дог', 'дөг'], resolver: (s) => (isMasculine(s) ? 'ᠳᠠᠭ' : 'ᠳᠡᠭ') },
    { suffixes: ['сан', 'сэн', 'сон', 'сөн'], resolver: resolveVerbPast },
    { suffixes: ['аад', 'ээд', 'оод', 'өөд'], resolver: resolveVerbConverbAad },
    { suffixes: ['вал', 'вэл', 'бол', 'бөл'], resolver: (s) => (isMasculine(s) ? 'ᠪᠠᠯ' : 'ᠪᠡᠯ') },
    { suffixes: ['саар', 'сээр', 'соор', 'сөөр'], resolver: (s) => (isMasculine(s) ? 'ᠭᠰᠠᠭᠠᠷ' : 'ᠭᠰᠡᠭᠡᠷ') },
    { suffixes: ['на', 'нэ', 'но', 'нө'], resolver: resolveVerbNonPast },
    { suffixes: ['ж', 'ч'], resolver: resolveVerbConverbJ },
    { suffixes: ['х'], resolver: resolveVerbInfinitive },
    { suffixes: ['в'], resolver: resolveVerbPastShort }
  ];

  // Number suffix map
  const NUMBER_SUFFIX_MAP = {
    'дахь': ' ᠳᠠᠬᠢ',
    'дэх': ' ᠳᠡᠬᠢ',
    'дугаар': NNBSP + 'ᠳᠤᠭᠠᠷ',
    'дүгээр': NNBSP + 'ᠳᠦᠭᠡᠷ',
    'р': NNBSP + 'ᠳᠤᠭᠠᠷ',
    'ны': NNBSP + 'ᠤᠨ',
    'ний': NNBSP + 'ᠦᠨ',
    'д': NNBSP + 'ᠳᠤ',
    'т': NNBSP + 'ᠲᠤ'
  };

  // Lexicon storage
  let LEXICON = {};

  function ensureLexiconLoaded() {
    if (Object.keys(LEXICON).length === 0 && typeof window !== 'undefined' && window.BICHIG_LEXICON) {
      LEXICON = window.BICHIG_LEXICON;
    }
  }

  // Try synchronous load in Node.js
  if (typeof require !== 'undefined') {
    try {
      const fs = require('fs');
      const path = require('path');
      const p = path.join(__dirname, 'data/lexicon.json');
      if (fs.existsSync(p)) {
        LEXICON = JSON.parse(fs.readFileSync(p, 'utf8'));
      }
    } catch (e) {
      // Ignored in browser
    }
  }

  function convertDigits(numStr) {
    let out = '';
    for (let i = 0; i < numStr.length; i++) {
      out += BICHIG_DIGITS[numStr[i]] || numStr[i];
    }
    return out;
  }

  function fallbackTranscribe(word) {
    const s = word.toLowerCase();
    let out = '';
    for (let i = 0; i < s.length; i++) {
      out += CYR_FALLBACK[s[i]] || s[i];
    }
    return out;
  }

  function convertWord(w) {
    if (!w) return '';
    ensureLexiconLoaded();
    const lower = w.toLowerCase();

    // 1. Direct dictionary match (exact headword or compound)
    if (LEXICON[lower]) {
      return LEXICON[lower].s;
    }

    // 2. Initial check: e.g. "У." -> "ᠤ ∙ "
    if (/^[А-ЯЁ]\.$/.test(w)) {
      const ch = w[0];
      const bichigChar = CYR_INITIAL_MAP[ch] || CYR_FALLBACK[ch.toLowerCase()] || ch;
      return bichigChar + MIDDLE_DOT;
    }

    // 3. Number with suffix: e.g. "6-р", "6-д"
    const numMatch = lower.match(/^(\d+)(?:-)?(р|дугаар|дүгээр|ны|ний|д|т)?$/);
    if (numMatch) {
      const digits = convertDigits(numMatch[1]);
      const suf = numMatch[2] ? (NUMBER_SUFFIX_MAP[numMatch[2]] || '') : '';
      return digits + suf;
    }

    // 4. Try noun inflection stripping
    for (let i = 0; i < NOUN_SUFFIX_RULES.length; i++) {
      const rule = NOUN_SUFFIX_RULES[i];
      for (let j = 0; j < rule.suffixes.length; j++) {
        const suf = rule.suffixes[j];
        if (lower.endsWith(suf) && lower.length > suf.length) {
          const stem = lower.slice(0, -suf.length);
          
          // Candidate stems
          const candidates = [stem];
          // Restore softened sign: мори- -> морь
          if (stem.endsWith('и')) candidates.push(stem.slice(0, -1) + 'ь');
          // Restore dropped vowel: авр- -> авар, өвл- -> өвөл, ном- -> ном
          if (stem.length >= 3 && !VOWELS_ALL.has(stem[stem.length - 2])) {
            candidates.push(stem.slice(0, -1) + 'ө' + stem[stem.length - 1]);
            candidates.push(stem.slice(0, -1) + 'э' + stem[stem.length - 1]);
            candidates.push(stem.slice(0, -1) + 'а' + stem[stem.length - 1]);
            candidates.push(stem.slice(0, -1) + 'о' + stem[stem.length - 1]);
            candidates.push(stem.slice(0, -1) + 'у' + stem[stem.length - 1]);
            candidates.push(stem.slice(0, -1) + 'ү' + stem[stem.length - 1]);
            candidates.push(stem.slice(0, -1) + 'и' + stem[stem.length - 1]);
          }

          for (let k = 0; k < candidates.length; k++) {
            const c = candidates[k];
            if (LEXICON[c]) {
              const stemTrad = LEXICON[c].s;
              const suffixTrad = rule.resolver(c);
              return stemTrad + suffixTrad;
            }
          }
        }
      }
    }

    // 5. Try verb inflection stripping
    for (let i = 0; i < VERB_SUFFIX_RULES.length; i++) {
      const rule = VERB_SUFFIX_RULES[i];
      for (let j = 0; j < rule.suffixes.length; j++) {
        const suf = rule.suffixes[j];
        if (lower.endsWith(suf) && lower.length > suf.length) {
          const stem = lower.slice(0, -suf.length);
          const masc = isMasculine(stem);
          const candidates = [
            stem,
            stem + 'х',
            stem + (masc ? 'ах' : 'эх'),
            stem + (masc ? 'ох' : 'өх'),
            stem + (masc ? 'ух' : 'үх'),
            stem + (masc ? 'а' : 'э')
          ];

          for (let k = 0; k < candidates.length; k++) {
            const c = candidates[k];
            if (LEXICON[c]) {
              let stemTrad = LEXICON[c].s;
              // strip infinitive ending if present (ᠬᠤ / ᠬᠦ)
              if (stemTrad.endsWith('ᠬᠤ') || stemTrad.endsWith('ᠬᠦ')) {
                stemTrad = stemTrad.slice(0, -2);
              }
              const suffixTrad = rule.resolver(c);
              return stemTrad + suffixTrad;
            }
          }
        }
      }
    }

    // 6. Fallback transcription
    return fallbackTranscribe(w);
  }

  function convertText(text, options = {}) {
    if (!text || typeof text !== 'string') return '';
    ensureLexiconLoaded();
    const convertPunct = options.convertPunctuation !== false;
    const convertNumbers = options.convertDigits !== false;

    // Check full text match first (after stripping trailing punctuation)
    const trimmedInput = text.trim();
    const matchPunct = trimmedInput.match(/([.?!,:;᠃᠂᠄᠅﹖︖]+)$/);
    const trailingPunct = matchPunct ? matchPunct[1] : '';
    const cleanInputKey = trimmedInput.replace(/[.?!,:;᠃᠂᠄᠅﹖︖]+$/, '').trim().toLowerCase();

    if (LEXICON[cleanInputKey]) {
      let out = LEXICON[cleanInputKey].s;
      // If `out` already ends with punctuation (like ᠃, ﹖, ︖, ?, !), return it directly
      if (/[.?!,:;᠃᠂᠄᠅﹖︖]+$/.test(out.trim())) {
        return out.trim();
      }
      if (trailingPunct) {
        if (convertPunct) {
          if (trailingPunct.includes('.')) out += ' ' + BICHIG_FULL_STOP;
          else if (trailingPunct.includes(',')) out += ' ' + BICHIG_COMMA;
          else if (trailingPunct.includes('!')) out += ' !';
          else if (trailingPunct.includes('?')) out += ' ?';
          else out += trailingPunct;
        } else {
          out += trailingPunct;
        }
      }
      return out;
    }

    // Split into tokens preserving whitespace and punctuation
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

      // If it's whitespace, simply preserve it
      if (/^\s+$/.test(tok)) {
        result += tok;
        i++;
        continue;
      }

      // Multi-word phrase lookahead: check up to 19 tokens (approx 10 words) down to 3 tokens (2 words)
      let matchedPhrase = false;
      for (let look = 19; look >= 3; look -= 2) {
        if (i + look <= tokens.length) {
          const candidateSlice = tokens.slice(i, i + look).join('').toLowerCase();
          const cleanCandidate = candidateSlice.replace(/[.?!,:;᠃᠂᠄᠅﹖︖]+$/, '').trim();
          if (LEXICON[cleanCandidate]) {
            let phraseTrad = LEXICON[cleanCandidate].s;
            // Strip trailing punctuation from phrase if it will be handled by subsequent tokens
            phraseTrad = phraseTrad.replace(/[.?!,:;᠃᠂᠄᠅﹖︖]+$/, '').trim();
            result += phraseTrad;
            i += look;
            matchedPhrase = true;
            break;
          }
        }
      }
      if (matchedPhrase) continue;

      if (/^[А-ЯЁӨҮ]\.$/u.test(tok)) {
        result += convertWord(tok);
      } else if (/^\d+/.test(tok)) {
        result += convertNumbers ? convertDigits(tok) : tok;
      } else if (/^[A-Za-zА-Яа-яӨөҮүЁё-]+$/u.test(tok)) {
        result += convertWord(tok);
      } else if (convertPunct && tok === '.') {
        result += ' ' + BICHIG_FULL_STOP;
      } else if (convertPunct && tok === ',') {
        result += ' ' + BICHIG_COMMA;
      } else if (convertPunct && tok === ':') {
        result += BICHIG_COLON;
      } else if (convertPunct && tok === '...') {
        result += BICHIG_ELLIPSIS;
      } else if (convertPunct && tok === '?') {
        result += ' ?';
      } else if (convertPunct && tok === '!') {
        result += ' !';
      } else {
        result += tok;
      }
      i++;
    }

    // Post-processing:
    // Normalize regular spaces preserving newlines (do NOT match NNBSP \u202F or MVS \u180E)
    result = result.replace(/[ \t]+/g, ' ').replace(/[ \t]*\n[ \t]*/g, '\n').trim();

    return result;
  }

  // Asynchronous lexicon loading for browser
  function initBrowserLexicon(url) {
    ensureLexiconLoaded();
    if (Object.keys(LEXICON).length > 0) {
      return Promise.resolve(true);
    }
    const targetUrl = url || 'data/lexicon.json';
    return fetch(targetUrl)
      .then(res => res.json())
      .then(data => {
        LEXICON = data;
        console.log(`[BichigConverter] Sovereign lexicon loaded (${Object.keys(LEXICON).length} entries).`);
        return true;
      })
      .catch(err => {
        console.warn('[BichigConverter] Lexicon fetch deferred or failed:', err);
        return false;
      });
  }

  return {
    convertText: convertText,
    convertWord: convertWord,
    convertDigits: convertDigits,
    initBrowserLexicon: initBrowserLexicon,
    setLexicon: (lex) => { LEXICON = lex; },
    isReady: () => {
      ensureLexiconLoaded();
      return Object.keys(LEXICON).length > 0;
    }
  };
}));
