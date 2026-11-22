#!/usr/bin/env python3
"""
Compiles the sovereign Mongolian Lexicon from:
1. mongolian_grammar_master.csv & mongolian_grammar_master_gold_pairs.txt (5,970 verified grammatical pairs & compounds)
2. bichig_mapping.json (27,789 verified Tsevel headwords)
Preserves authentic Unicode characters:
- \u202F (Narrow No-Break Space, NNBSP) for case endings and enclitics
- \u180E (Mongolian Vowel Separator, MVS) for isolated stem-final vowels (a/e)
Outputs a clean, authoritative lexicon.json for BichigConverter.
"""

import csv
import json
import re
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
GRAMMAR_CSV = Path("/home/bachka/repos-privat/tsengel-de/language-dev/mongolian-ai-language-platform/data/gold_standards/mongolian_grammar_corpus/mongolian_grammar_master.csv")
GOLD_PAIRS = Path("/home/bachka/repos-privat/tsengel-de/language-dev/mongolian-ai-language-platform/data/gold_standards/mongolian_grammar_corpus/mongolian_grammar_master_gold_pairs.txt")
BICHIG_MAPPING = Path("/home/bachka/repos-privat/tsengel-de/language-dev/apple-dictionary-mongolian/data/bichig_mapping.json")
OUT_JSON = BASE_DIR / "web" / "data" / "lexicon.json"
OUT_JS = BASE_DIR / "web" / "data" / "lexicon.js"

OUT_JSON.parent.mkdir(parents=True, exist_ok=True)

lexicon = {}

def clean_term(s: str) -> str:
    """Strip leading/trailing whitespace and punctuation."""
    return s.strip().rstrip(" .?!,:;᠃᠂᠄᠅﹖︖")

# 1. Base Headwords from bichig_mapping.json (27,789 words)
print("1. Loading bichig_mapping.json...")
with open(BICHIG_MAPPING, "r", encoding="utf-8") as f:
    bm = json.load(f)
    for cyr, data in bm.items():
        w = clean_term(cyr).lower()
        if isinstance(data, dict):
            trad = clean_term(data.get("s", ""))
            galig = clean_term(data.get("g", ""))
        else:
            trad = clean_term(str(data))
            galig = ""
        if w and trad and len(trad) >= len(w) // 2: # filter out 1-char truncated corruptions
            lexicon[w] = {"s": trad, "g": galig}

print(f"Loaded {len(lexicon)} words from bichig_mapping.")

# 2. Master Gold Pairs & Grammar Corpus (PRIORITY: Overwrites bichig_mapping with author's scanned book)
print("2. Parsing Grammar Corpus entries (Authoritative book precedence)...")
added_corpus = 0
with open(GRAMMAR_CSV, "r", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    for row in reader:
        cyr_raw = row.get("cyrillic", "").strip()
        trad_raw = row.get("traditional_script", "").strip()
        galig = clean_term(row.get("romanization", ""))
        if not cyr_raw or not trad_raw:
            continue
        
        # Store clean term (without trailing punctuation)
        c_clean = clean_term(cyr_raw).lower()
        t_clean = clean_term(trad_raw)
        if c_clean and t_clean:
            # Prefer full traditional_script with author's exact punctuation
            lexicon[c_clean] = {"s": trad_raw, "g": galig}
            added_corpus += 1
            
        # Also index single word pairs from short aligned phrases (<= 3 words with equal counts)
        c_words = c_clean.split()
        t_words = t_clean.split()
        if len(c_words) == len(t_words) and len(c_words) in (1, 2, 3):
            for cw, tw in zip(c_words, t_words):
                if len(cw) >= 2 and len(tw) >= 2 and cw not in lexicon:
                    lexicon[cw] = {"s": tw, "g": ""}

print(f"Added/Updated {added_corpus} entries from Grammar Corpus.")

# 3. Parse gold pairs text file for any extra entries
if GOLD_PAIRS.exists():
    with open(GOLD_PAIRS, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            parts = [p.strip() for p in line.split("||")]
            if len(parts) >= 3:
                trad = parts[0]
                galig = parts[1]
                cyr = parts[2]
                c_clean = clean_term(cyr).lower()
                t_clean = clean_term(trad)
                if c_clean and t_clean:
                    lexicon[c_clean] = {"s": trad, "g": galig}

# 4. Add high-value sovereign named entities & historical roots
SOVEREIGN_OVERRIDES = {
    "миний": {"s": "ᠮᠢᠨᠦ", "g": "minü"},
    "чиний": {"s": "ᠴᠢᠨᠦ", "g": "činü"},
    "түүний": {"s": "ᠲᠡᠭᠦᠨ\u202Fᠦ", "g": "tegün-ü"},
    "бидний": {"s": "ᠪᠢᠳᠡᠨ\u202Fᠦ", "g": "biden-ü"},
    "тэдний": {"s": "ᠲᠡᠳᠡᠨ\u202Fᠦ", "g": "teden-ü"},
    "таны": {"s": "ᠲᠠᠨ\u202Fᠤ", "g": "tan-u"},
    "таных": {"s": "ᠲᠠᠨ\u202Fᠤᠬᠢ", "g": "tan-uqi"},
    "бид": {"s": "ᠪᠢᠳᠡ", "g": "bide"},
    "бидэнд": {"s": "ᠪᠢᠳᠡᠨ\u202Fᠳᠦ", "g": "biden-dü"},
    "биднийг": {"s": "ᠪᠢᠳᠡᠨ\u202Fᠢ", "g": "biden-i"},
    "биднээс": {"s": "ᠪᠢᠳᠡᠨ\u202Fᠡᠴᠡ", "g": "biden-eče"},
    "биднээр": {"s": "ᠪᠢᠳᠡᠨ\u202Fᠢᠶᠡᠷ", "g": "biden-iyer"},
    "тэд": {"s": "ᠲᠡᠳᠡ", "g": "tede"},
    "тэдэнд": {"s": "ᠲᠡᠳᠡᠨ\u202Fᠳᠦ", "g": "teden-dü"},
    "тэднийг": {"s": "ᠲᠡᠳᠡᠨ\u202Fᠢ", "g": "teden-i"},
    "тэднээс": {"s": "ᠲᠡᠳᠡᠨ\u202Fᠡᠴᠡ", "g": "teden-eče"},
    "тэднээр": {"s": "ᠲᠡᠳᠡᠨ\u202Fᠢᠶᠡᠷ", "g": "teden-iyer"},
    "нь": {"s": "ᠨᠢ", "g": "ni"},
    "л": {"s": "ᠯᠡ", "g": "le"},
    "лээ": {"s": "ᠯᠡᠭᠡ", "g": "lege"},
    "лаа": {"s": "ᠯᠤᠭ\u180Eᠠ", "g": "luɣ-a"},
    "лоо": {"s": "ᠯᠤᠭ\u180Eᠠ", "g": "luɣ-a"},
    "лөө": {"s": "ᠯᠦᠭᠡ", "g": "lüge"},
    "дээ": {"s": "ᠳᠡᠭᠡ", "g": "dege"},
    "даа": {"s": "ᠳᠠᠭ\u180Eᠠ", "g": "daɣ-a"},
    "доо": {"s": "ᠳᠠᠭ\u180Eᠠ", "g": "daɣ-a"},
    "дөө": {"s": "ᠳᠡᠭᠡ", "g": "dege"},
    "шүү": {"s": "ᠰᠢᠦ", "g": "siü"},
    "шүү дээ": {"s": "ᠰᠢᠦ ᠳᠡᠭᠡ", "g": "siü dege"},
    "л дээ": {"s": "ᠯᠡ ᠳᠡᠭᠡ", "g": "le dege"},
    "болов уу": {"s": "ᠪᠣᠯᠪᠠ ᠤᠤ", "g": "bolba uu"},
    "явъя": {"s": "ᠶᠠᠪᠤᠶ\u180Eᠠ", "g": "yabuya"},
    "өвөл": {"s": "ᠡᠪᠦᠯ", "g": "ebül"},
    "юм": {"s": "ᠶᠤᠮ", "g": "yum"},
    "юмыг": {"s": "ᠶᠠᠭᠤᠮ\u180Eᠠ\u202Fᠶᠢ", "g": "yaɣum-a-yi"},
    "юмын": {"s": "ᠶᠠᠭᠤᠮ\u180Eᠠ\u202Fᠶᠢᠨ", "g": "yaɣum-a-yin"},
    "юмд": {"s": "ᠶᠠᠭᠤᠮ\u180Eᠠ\u202Fᠳᠤ", "g": "yaɣum-a-du"},
    "фото": {"s": "ᠹᠣᠲᠣ", "g": "foto"},
    "болсон": {"s": "ᠪᠣᠯᠤᠭᠰᠠᠨ", "g": "boluɣsan"},
    "болно": {"s": "ᠪᠣᠯᠤᠨ\u180Eᠠ", "g": "bolun-a"},
    "болж": {"s": "ᠪᠣᠯᠵᠤ", "g": "bolju"},
    "болов": {"s": "ᠪᠣᠯᠪᠠ", "g": "bolba"},
    "боллоо": {"s": "ᠪᠣᠯᠪᠠ", "g": "bolba"},
    "хийсэн": {"s": "ᠬᠢᠭᠰᠡᠨ", "g": "kigsen"},
    "хийх": {"s": "ᠬᠢᠬᠦ", "g": "kikü"},
    "хийж": {"s": "ᠬᠢᠵᠦ", "g": "kijü"},
    "хийнэ": {"s": "ᠬᠢᠨ\u180Eᠡ", "g": "kin-e"},
    "хийгээд": {"s": "ᠬᠢᠭᠡᠳ", "g": "kiged"},
    "ирнэ": {"s": "ᠢᠷᠡᠨ\u180Eᠡ", "g": "iren-e"},
    "ирсэн": {"s": "ᠢᠷᠡᠭᠰᠡᠨ", "g": "iregsen"},
    "ирдэг": {"s": "ᠢᠷᠡᠳᠡᠭ", "g": "iredeg"},
    "ирж": {"s": "ᠢᠷᠡᠵᠦ", "g": "irejü"},
    "ирээд": {"s": "ᠢᠷᠡᠭᠡᠳ", "g": "ireged"},
    "ирлээ": {"s": "ᠢᠷᠡᠯᠦᠭᠡ", "g": "irelüge"},
    "байна": {"s": "ᠪᠠᠶᠢᠨ\u180Eᠠ", "g": "bayin-a"},
    "байсан": {"s": "ᠪᠠᠶᠢᠭᠰᠠᠨ", "g": "bayiɣsan"},
    "байдаг": {"s": "ᠪᠠᠶᠢᠳᠠᠭ", "g": "bayidaɣ"},
    "байж": {"s": "ᠪᠠᠶᠢᠵᠤ", "g": "bayiju"},
    "байгаа": {"s": "ᠪᠠᠶᠢᠭ\u180Eᠠ", "g": "bayiɣ-a"},
    "байлаа": {"s": "ᠪᠠᠶᠢᠯᠤᠭ\u180Eᠠ", "g": "bayiluɣ-a"},
    "байсхийгээд": {"s": "ᠪᠠᠶᠢᠰᠬᠢᠭᠡᠳ", "g": "bayiskiged"},
    "бодосхий": {"s": "ᠪᠣᠳᠤᠰᠬᠢ", "g": "boduski"},
    "гүйсхийгээрэй": {"s": "ᠭᠦᠶᠢᠰᠬᠢᠭᠡᠷᠡᠢ", "g": "güyiskigerei"},
    "зовосхийж": {"s": "ᠵᠣᠪᠠᠰᠬᠢᠵᠤ", "g": "jovasqiju"},
    "харсхийсэн": {"s": "ᠬᠠᠷᠠᠰᠬᠢᠭᠰᠡᠨ", "g": "qarasqigsan"},
    "унтсхийгээд": {"s": "ᠤᠨᠲᠠᠰᠬᠢᠭᠡᠳ", "g": "untasqiged"},
    "ингэсхийгээд": {"s": "ᠢᠩᠭᠢᠰᠬᠢᠭᠡᠳ", "g": "inggiskiged"},
    "тэгэсхийгээд": {"s": "ᠲᠡᠭᠡᠰᠬᠢᠭᠡᠳ", "g": "tegeskiged"},
    "тэгэсхийж": {"s": "ᠲᠡᠭᠡᠰᠬᠢᠵᠦ", "g": "tegeskijü"},
    "хоцорлоо": {"s": "ᠬᠣᠴᠣᠷᠯᠤᠭ\u180Eᠠ", "g": "qočorluɣ-a"},
    "хичээлдээ": {"s": "ᠬᠢᠴᠢᠶᠡᠯ\u202Fᠳᠡᠭᠡᠨ", "g": "kičiyel-degen"},
    "явчихсан": {"s": "ᠶᠠᠪᠤᠴᠢᠬᠠᠭᠰᠠᠨ", "g": "yabučiqaɣsan"},
    "ах": {"s": "ᠠᠬ\u180Eᠠ", "g": "aqa"},
    "лам": {"s": "ᠯᠠᠮ\u180Eᠠ", "g": "lam-a"},
    "халх": {"s": "ᠬᠠᠯᠬ\u180Eᠠ", "g": "qalq-a"},
    "хашаа": {"s": "ᠬᠠᠰᠢᠶ\u180Eᠠ", "g": "qasiy-a"},
    "нэр": {"s": "ᠨᠡᠷ\u180Eᠡ", "g": "ner-e"},
    "нэр үг": {"s": "ᠨᠡᠷ\u180Eᠡ ᠦᠭᠡ", "g": "ner-e üge"},
    "хэлшинжлэл": {"s": "ᠬᠡᠯᠡ ᠰᠢᠨᠵᠢᠯᠡᠯ", "g": "kele sinjilel"},
    "судалгаа": {"s": "ᠰᠤᠳᠤᠯᠭ\u180Eᠠ", "g": "sudulɣ-a"},
    "тогтолцоо": {"s": "ᠲᠣᠭᠲᠠᠯᠴᠠᠭ\u180Eᠠ", "g": "toɣtalčaɣ-a"},
    "бүтэц": {"s": "ᠪᠦᠲᠦᠴᠡ", "g": "bütüče"},
    "хэлшинжлэлийн": {"s": "ᠬᠡᠯᠡ ᠰᠢᠨᠵᠢᠯᠡᠯ\u202Fᠦᠨ", "g": "kele sinjilel-ün"},
    "хэл шинжлэлийн": {"s": "ᠬᠡᠯᠡ ᠰᠢᠨᠵᠢᠯᠡᠯ\u202Fᠦᠨ", "g": "kele sinjilel-ün"},
    "хэлшинжлэлийн судалгаа": {"s": "ᠬᠡᠯᠡ ᠰᠢᠨᠵᠢᠯᠡᠯ\u202Fᠦᠨ ᠰᠤᠳᠤᠯᠭ\u180Eᠠ", "g": "kele sinjilel-ün sudulɣ-a"},
    "гэрийн": {"s": "ᠭᠡᠷ\u202Fᠦᠨ", "g": "ger-ün"},
    "гэрт": {"s": "ᠭᠡᠷ\u202Fᠲᠦ", "g": "ger-tü"},
    "гэрээс": {"s": "ᠭᠡᠷ\u202Fᠡᠴᠡ", "g": "ger-eče"},
    "гэрээр": {"s": "ᠭᠡᠷ\u202Fᠢᠶᠡᠷ", "g": "ger-iyer"},
    "гэртээ": {"s": "ᠭᠡᠷ\u202Fᠲᠡᠭᠡᠨ", "g": "ger-tegen"},
    "гэрийнхээ": {"s": "ᠭᠡᠷ\u202Fᠦᠨ\u202Fᠢᠶᠡᠨ", "g": "ger-ün-iyen"},
    "монгол": {"s": "ᠮᠣᠩᠭᠤᠯ", "g": "mongɣul"},
    "монгол улс": {"s": "ᠮᠣᠩᠭᠤᠯ ᠤᠯᠤᠰ", "g": "mongɣul ulus"},
    "монгол улсын": {"s": "ᠮᠣᠩᠭᠤᠯ ᠤᠯᠤᠰ\u202Fᠤᠨ", "g": "mongɣul ulus-un"},
    "монголын": {"s": "ᠮᠣᠩᠭᠤᠯ\u202Fᠤᠨ", "g": "mongɣul-un"},
    "монголд": {"s": "ᠮᠣᠩᠭᠤᠯ\u202Fᠳᠤ", "g": "mongɣul-du"},
    "монголоос": {"s": "ᠮᠣᠩᠭᠤᠯ\u202Fᠠᠴᠠ", "g": "mongɣul-ača"},
    "монголоор": {"s": "ᠮᠣᠩᠭᠤᠯ\u202Fᠢᠶᠠᠷ", "g": "mongɣul-iyar"},
    "монголтой": {"s": "ᠮᠣᠩᠭᠤᠯ\u202Fᠲᠠᠢ", "g": "mongɣul-tai"},
    "өөрийн": {"s": "ᠥᠪᠡᠷ\u202Fᠦᠨ", "g": "öber-ün"},
    "өөрөө": {"s": "ᠥᠪᠡᠷ\u202Fᠢᠶᠡᠨ", "g": "öber-iyen"},
    "улсын": {"s": "ᠤᠯᠤᠰ\u202Fᠤᠨ", "g": "ulus-un"},
    "хүрэлсүх": {"s": "ᠬᠦᠷᠡᠯᠰᠦᠬᠡ", "g": "kürelsüke"},
    "хүрэлсүхийг": {"s": "ᠬᠦᠷᠡᠯᠰᠦᠬᠡ\u202Fᠶᠢ", "g": "kürelsüke-yi"},
    "сүхбаатар": {"s": "ᠰᠦᠬᠡᠪᠠᠭᠠᠲᠤᠷ", "g": "sükebaɣatur"},
    "сүхбаатарын": {"s": "ᠰᠦᠬᠡᠪᠠᠭᠠᠲᠤᠷ\u202Fᠤᠨ", "g": "sükebaɣatur-un"},
    "улаанбаатар": {"s": "ᠤᠯᠠᠭᠠᠨᠪᠠᠭᠠᠲᠤᠷ", "g": "ulaɣanbaɣatur"},
    "улаанбаатарын": {"s": "ᠤᠯᠠᠭᠠᠨᠪᠠᠭᠠᠲᠤᠷ\u202Fᠤᠨ", "g": "ulaɣanbaɣatur-un"},
    "очирбат": {"s": "ᠣᠴᠢᠷᠪᠠᠲᠤ", "g": "očirbatu"},
    "ерөнхийлөгч": {"s": "ᠶᠡᠷᠦᠩᠬᠡᠢᠯᠡᠭ\u180Bᠴᠢ", "g": "yerüngqeileγči"},
    "ерөнхийлөгчийн": {"s": "ᠶᠡᠷᠦᠩᠬᠡᠢᠯᠡᠭ\u180Bᠴᠢ\u202Fᠶᠢᠨ", "g": "yerüngqeileγči-yin"},
    "ерөнхийлөгчөөр": {"s": "ᠶᠡᠷᠦᠩᠬᠡᠢᠯᠡᠭ\u180Bᠴᠢ\u202Fᠪᠡᠷ", "g": "yerüngqeileγči-ber"},
    "зургаа дахь": {"s": "ᠵᠢᠷᠭᠤᠭᠠᠨ ᠳᠠᠬᠢ", "g": "jirɣuɣan daki"},
    "зургаадахь": {"s": "ᠵᠢᠷᠭᠤᠭᠠᠨ ᠳᠠᠬᠢ", "g": "jirɣuɣan daki"},
    "нэг": {"s": "ᠨᠢᠭᠡ", "g": "nige"},
    "нэгэн": {"s": "ᠨᠢᠭᠡᠨ", "g": "nigen"},
    "хоёр": {"s": "ᠬᠣᠶᠠᠷ", "g": "qoyar"},
    "гурав": {"s": "ᠭᠤᠷᠪᠠ", "g": "ɣurba"},
    "гурван": {"s": "ᠭᠤᠷᠪᠠᠨ", "g": "ɣurban"},
    "дөрөв": {"s": "ᠳᠥᠷᠪᠡ", "g": "dörbe"},
    "дөрвөн": {"s": "ᠳᠥᠷᠪᠡᠨ", "g": "dörben"},
    "тав": {"s": "ᠲᠠᠪᠤ", "g": "tabu"},
    "таван": {"s": "ᠲᠠᠪᠤᠨ", "g": "tabun"},
    "зургаа": {"s": "ᠵᠢᠷᠭᠤᠭ\u180Eᠠ", "g": "jirɣuɣ-a"},
    "зургаан": {"s": "ᠵᠢᠷᠭᠤᠭᠠᠨ", "g": "jirɣuɣan"},
    "долоо": {"s": "ᠳᠣᠯᠤᠭ\u180Eᠠ", "g": "doluɣ-a"},
    "долоон": {"s": "ᠳᠣᠯᠤᠭᠠᠨ", "g": "doluɣan"},
    "найм": {"s": "ᠨᠠᠶᠢᠮᠠ", "g": "nayima"},
    "найман": {"s": "ᠨᠠᠶᠢᠮᠠᠨ", "g": "nayiman"},
    "ес": {"s": "ᠶᠢᠰᠦ", "g": "yisü"},
    "есөн": {"s": "ᠶᠢᠰᠦᠨ", "g": "yisün"},
    "арав": {"s": "ᠠᠷᠪᠠ", "g": "arba"},
    "арван": {"s": "ᠠᠷᠪᠠᠨ", "g": "arban"},
    "хорь": {"s": "ᠬᠣᠷᠢ", "g": "qori"},
    "хорин": {"s": "ᠬᠣᠷᠢᠨ", "g": "qorin"},
    "гуч": {"s": "ᠭᠤᠴᠢ", "g": "ɣuči"},
    "гучин": {"s": "ᠭᠤᠴᠢᠨ", "g": "ɣučin"},
    "дөч": {"s": "ᠳᠥᠴᠢ", "g": "döči"},
    "дөчин": {"s": "ᠳᠥᠴᠢᠨ", "g": "döčin"},
    "тавь": {"s": "ᠲᠠᠪᠢ", "g": "tabi"},
    "тавин": {"s": "ᠲᠠᠪᠢᠨ", "g": "tabin"},
    "жар": {"s": "ᠵᠢᠷᠠ", "g": "jira"},
    "жаран": {"s": "ᠵᠢᠷᠠᠨ", "g": "jiran"},
    "дал": {"s": "ᠳᠠᠯᠠ", "g": "dala"},
    "далан": {"s": "ᠳᠠᠯᠠᠨ", "g": "dalan"},
    "ная": {"s": "ᠨᠠᠶᠠ", "g": "naya"},
    "наян": {"s": "ᠨᠠᠶᠠᠨ", "g": "nayan"},
    "ер": {"s": "ᠶᠡᠷᠡ", "g": "yere"},
    "ерэн": {"s": "ᠶᠡᠷᠡᠨ", "g": "yeren"},
    "зуу": {"s": "ᠵᠠᠭᠤ", "g": "jaɣu"},
    "зуун": {"s": "ᠵᠠᠭᠤᠨ", "g": "jaɣun"},
    "мянга": {"s": "ᠮᠢᠩᠭ\u180Eᠠ", "g": "mingɣ-a"},
    "мянган": {"s": "ᠮᠢᠩᠭᠠᠨ", "g": "mingɣan"},
    "сая": {"s": "ᠰᠠᠶᠠ", "g": "saya"},
    "тэрбум": {"s": "ᠲᠡᠷᠪᠤᠮ", "g": "terbum"},
    "ёслол": {"s": "ᠶᠣᠰᠤᠯᠠᠯ", "g": "yosulal"},
    "өнөөдөр": {"s": "ᠥᠨᠦᠳᠦᠷ", "g": "önüdür"},
    "хүндэтгэн": {"s": "ᠬᠦᠨᠳᠦᠳᠬᠡᠨ", "g": "kündüdkün"},
    "үдэх": {"s": "ᠦᠳᠡᠬᠦ", "g": "üdekü"},
    "чөлөөлөгдсөн": {"s": "ᠴᠢᠯᠦᠭᠡᠯᠡᠭᠳᠡᠭᠰᠡᠨ", "g": "čilügelegdegdsen"},
    "тэрбээр": {"s": "ᠲᠡᠷᠡᠪᠡᠷ", "g": "tereber"},
    "хоцорлоо": {"s": "ᠬᠣᠴᠤᠷᠯᠤᠭ\u180Eᠠ", "g": "qočurluɣ-a"},
    "бүрэн эрх": {"s": "ᠪᠦᠷᠢᠨ ᠡᠷᠬᠡ", "g": "bürin erke"},
    "бүрэн эрхийн": {"s": "ᠪᠦᠷᠢᠨ ᠡᠷᠬᠡ\u202Fᠶᠢᠨ", "g": "bürin erke-yin"},
    "хугацаагаа": {"s": "ᠬᠤᠭᠤᠴᠠᠭ\u180Eᠠ\u202Fᠪᠠᠨ", "g": "quɣučaɣ-a-ban"},
    "өмнө": {"s": "ᠡᠮᠦᠨ\u180Eᠡ", "g": "emün-e"},
    "дуусгахаас": {"s": "ᠳᠠᠭᠤᠰᠬᠠᠬᠤ\u202Fᠠᠴᠠ", "g": "daɣusqaqu-ača"},
    "гаруй": {"s": "ᠭᠠᠷᠤᠢ", "g": "ɣarui"},
    "ажилласны": {"s": "ᠠᠵᠢᠯᠯᠠᠭᠰᠠᠨ\u202Fᠤ", "g": "aǰillaɣsan-u"},
    "эцэст": {"s": "ᠡᠴᠦᠰ\u202Fᠲᠦ", "g": "ečüs-tü"},
    "хүсэлтээр": {"s": "ᠬᠦᠰᠡᠯᠲᠡ\u202Fᠪᠡᠷ", "g": "küselte-ber"},
    "албан тушаалаас": {"s": "ᠠᠯᠪᠠᠨ ᠲᠤᠰᠢᠶᠠᠯ\u202Fᠠᠴᠠ", "g": "alban tušiyal-ača"},
    "жил": {"s": "ᠵᠢᠯ", "g": "jil"},
    "жилийн": {"s": "ᠵᠢᠯ\u202Fᠦᠨ", "g": "jil-ün"},
    "жилд": {"s": "ᠵᠢᠯ\u202Fᠳᠦ", "g": "jil-dü"},
    "жилээр": {"s": "ᠵᠢᠯ\u202Fᠢᠶᠡᠷ", "g": "jil-iyer"},
    "эхлээд": {"s": "ᠡᠬᠢᠯᠡᠭᠡᠳ", "g": "ekileged"},
    "эхэлсэн": {"s": "ᠡᠬᠢᠯᠡᠭᠰᠡᠨ", "g": "ekilegsen"},
    "эхлэх": {"s": "ᠡᠬᠢᠯᠡᠬᠦ", "g": "ekilekü"},
    "дууссан": {"s": "ᠳᠠᠭᠤᠰᠤᠭᠰᠠᠨ", "g": "daɣusuɣsan"},
    "дуусах": {"s": "ᠳᠠᠭᠤᠰᠬᠤ", "g": "daɣusqu"},
    "уулзалт": {"s": "ᠠᠭᠤᠯᠵᠠᠯᠲᠠ", "g": "aɣuljalta"},
    "уулзалтын": {"s": "ᠠᠭᠤᠯᠵᠠᠯᠲᠠ\u202Fᠶᠢᠨ", "g": "aɣuljalta-yin"},
    "ажил": {"s": "ᠠᠵᠢᠯ", "g": "ajil"},
    "ажлыг": {"s": "ᠠᠵᠢᠯ\u202Fᠢ", "g": "ajil-i"},
    "ажлын": {"s": "ᠠᠵᠢᠯ\u202Fᠤᠨ", "g": "ajil-un"},
    "ажилд": {"s": "ᠠᠵᠢᠯ\u202Fᠳᠤ", "g": "ajil-du"}
}

for k, v in SOVEREIGN_OVERRIDES.items():
    lexicon[k] = v

print(f"Total unified lexicon: {len(lexicon)} entries.")

with open(OUT_JSON, "w", encoding="utf-8") as f:
    json.dump(lexicon, f, ensure_ascii=False, separators=(",", ":"))
print(f"Saved to {OUT_JSON} ({OUT_JSON.stat().st_size / 1024 / 1024:.2f} MB)")

with open(OUT_JS, "w", encoding="utf-8") as f:
    f.write("window.BICHIG_LEXICON = ")
    json.dump(lexicon, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")
print(f"Saved to {OUT_JS} ({OUT_JS.stat().st_size / 1024 / 1024:.2f} MB)")
