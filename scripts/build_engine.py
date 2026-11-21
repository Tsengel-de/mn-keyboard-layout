#!/usr/bin/env python3
"""
Compiles the sovereign Mongolian Lexicon from:
1. mongolian_grammar_master.csv & mongolian_grammar_master_gold_pairs.txt (5,970 verified grammatical pairs & compounds)
2. bichig_mapping.json (27,789 verified Tsevel headwords)
Extracts multi-word terms, grammatical units, and individual parallel word pairs.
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

OUT_JSON.parent.mkdir(parents=True, exist_ok=True)

lexicon = {}

def clean_term(s: str) -> str:
    return s.strip().rstrip(" .?!,:;᠃᠂᠄᠅")

# 1. Base Headwords from bichig_mapping.json (27,789 words)
print("1. Loading bichig_mapping.json...")
with open(BICHIG_MAPPING, "r", encoding="utf-8") as f:
    bm = json.load(f)
    for cyr, data in bm.items():
        w = clean_term(cyr).lower()
        trad = clean_term(data.get("s", ""))
        galig = clean_term(data.get("g", ""))
        if w and trad and len(trad) >= len(w) // 2: # filter out truncated 1-char corruptions like парк -> ᠫ
            lexicon[w] = {"s": trad, "g": galig}

print(f"Loaded {len(lexicon)} words from bichig_mapping.")

# 2. Master Gold Pairs & Grammar Corpus (PRIORITY: Overwrites bichig_mapping with author's scanned book)
print("2. Parsing Grammar Corpus entries (Authoritative book precedence)...")
added_corpus = 0
with open(GRAMMAR_CSV, "r", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    for row in reader:
        cyr = clean_term(row.get("cyrillic", ""))
        trad = clean_term(row.get("traditional_script", "")).replace("\u180e", "\u202f")
        galig = clean_term(row.get("romanization", ""))
        if not cyr or not trad:
            continue
        
        # Whole phrase/word entry - OVERWRITES bichig_mapping
        k = cyr.lower()
        lexicon[k] = {"s": trad, "g": galig}
        added_corpus += 1
            
        # Single-word parallel extraction if word counts match
        c_words = cyr.split()
        t_words = [w for w in trad.split() if w not in ("᠃", "᠂", "᠄", "∙")]
        if len(c_words) == len(t_words) and len(c_words) > 1:
            for cw, tw in zip(c_words, t_words):
                cw_clean = clean_term(cw).lower()
                tw_clean = clean_term(tw)
                if cw_clean and tw_clean and len(cw_clean) > 2:
                    lexicon[cw_clean] = {"s": tw_clean, "g": ""}
                    added_corpus += 1

print(f"Added/Updated {added_corpus} entries from Grammar Corpus.")

# 3. Add high-value sovereign named entities & historical roots
SOVEREIGN_OVERRIDES = {
    "миний": {"s": "ᠮᠢᠨᠦ", "g": "minü"},
    "чиний": {"s": "ᠴᠢᠨᠦ", "g": "činü"},
    "түүний": {"s": "ᠲᠡᠭᠦᠨ\u202Fᠦ", "g": "tegün-ü"},
    "бидний": {"s": "ᠪᠢᠳᠡᠨ\u202Fᠦ", "g": "biden-ü"},
    "тэдний": {"s": "ᠲᠡᠳᠡᠨ\u202Fᠦ", "g": "teden-ü"},
    "таны": {"s": "ᠲᠠᠨ\u202Fᠤ", "g": "tan-u"},
    "таных": {"s": "ᠲᠠᠨ\u202Fᠤᠬᠢ", "g": "tan-uqi"},
    "явъя": {"s": "ᠶᠠᠪᠤᠶ\u202Fᠠ", "g": "yabuya"},
    "өвөл": {"s": "ᠡᠪᠦᠯ", "g": "ebül"},
    "юм": {"s": "ᠶᠤᠮ", "g": "yum"},
    "гэрийн": {"s": "ᠭᠡᠷ\u202Fᠦᠨ", "g": "ger-ün"},
    "гэрт": {"s": "ᠭᠡᠷ\u202Fᠲᠦ", "g": "ger-tü"},
    "гэрээс": {"s": "ᠭᠡᠷ\u202Fᠡᠴᠡ", "g": "ger-eče"},
    "гэрээр": {"s": "ᠭᠡᠷ\u202Fᠢᠶᠡᠷ", "g": "ger-iyer"},
    "гэртээ": {"s": "ᠭᠡᠷ\u202Fᠲᠡᠭᠡᠨ", "g": "ger-tegen"},
    "гэртээ": {"s": "ᠭᠡᠷ\u202Fᠲᠡᠭᠡᠨ", "g": "ger-tegen"},
    "монгол": {"s": "ᠮᠣᠩᠭᠣᠯ", "g": "mongɣol"},
    "монгол улс": {"s": "ᠮᠣᠩᠭᠣᠯ ᠤᠯᠤᠰ", "g": "mongɣol ulus"},
    "монгол улсын": {"s": "ᠮᠣᠩᠭᠣᠯ ᠤᠯᠤᠰ\u202Fᠤᠨ", "g": "mongɣol ulus-un"},
    "монголын": {"s": "ᠮᠣᠩᠭᠣᠯ\u202Fᠤᠨ", "g": "mongɣol-un"},
    "монголд": {"s": "ᠮᠣᠩᠭᠣᠯ\u202Fᠳᠤ", "g": "mongɣol-du"},
    "монголоос": {"s": "ᠮᠣᠩᠭᠣᠯ\u202Fᠠᠴᠠ", "g": "mongɣol-ača"},
    "монголоор": {"s": "ᠮᠣᠩᠭᠣᠯ\u202Fᠢᠶᠠᠷ", "g": "mongɣol-iyar"},
    "монголтой": {"s": "ᠮᠣᠩᠭᠣᠯ\u202Fᠲᠠᠢ", "g": "mongɣol-tai"},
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
    "ерөнхийлөгч": {"s": "ᠶᠡᠷᠦᠩᠬᠡᠶᠢᠯᠡᠭᠴᠢ", "g": "yerüngkeyilegči"},
    "ерөнхийлөгчийн": {"s": "ᠶᠡᠷᠦᠩᠬᠡᠶᠢᠯᠡᠭᠴᠢ\u202Fᠶᠢᠨ", "g": "yerüngkeyilegči-yin"},
    "ерөнхийлөгчөөр": {"s": "ᠶᠡᠷᠦᠩᠬᠡᠶᠢᠯᠡᠭᠴᠢ\u202Fᠪᠡᠷ", "g": "yerüngkeyilegči-ber"},
    "зургаа дахь": {"s": "ᠵᠢᠷᠭᠤᠭᠠᠨ ᠳᠠᠬᠢ", "g": "jirɣuɣan daki"},
    "зургаадахь": {"s": "ᠵᠢᠷᠭᠤᠭᠠᠨ ᠳᠠᠬᠢ", "g": "jirɣuɣan daki"},
    "зургаа": {"s": "ᠵᠢᠷᠭᠤᠭ᠎ᠠ", "g": "jirɣuɣ-a"},
    "зургаан": {"s": "ᠵᠢᠷᠭᠤᠭᠠᠨ", "g": "jirɣuɣan"},
    "ёслол": {"s": "ᠶᠣᠰᠣᠯᠠᠯ", "g": "yosulal"},
    "өнөөдөр": {"s": "ᠥᠨᠥᠳᠦᠷ", "g": "önödür"},
    "хүндэтгэн": {"s": "ᠬᠦᠨᠳᠦᠳᠬᠡᠨ", "g": "kündüdkün"},
    "үдэх": {"s": "ᠦᠳᠡᠬᠦ", "g": "üdekü"},
    "боллоо": {"s": "ᠪᠣᠯᠪᠠ", "g": "bolba"},
    "чөлөөлөгдсөн": {"s": "ᠴᠢᠯᠦᠭᠡᠯᠡᠭᠳᠡᠭᠰᠡᠨ", "g": "čilügelegdegdsen"},
    "тэрбээр": {"s": "ᠲᠡᠷᠡᠪᠡᠷ", "g": "tereber"},
    "бүрэн эрх": {"s": "ᠪᠦᠷᠢᠨ ᠡᠷᠬᠡ", "g": "bürin erke"},
    "бүрэн эрхийн": {"s": "ᠪᠦᠷᠢᠨ ᠡᠷᠬᠡ\u202Fᠶᠢᠨ", "g": "bürin erke-yin"},
    "хугацаагаа": {"s": "ᠬᠤᠭᠤᠴᠠᠭ᠎ᠠ\u202Fᠪᠠᠨ", "g": "quɣučaɣ-a-ban"},
    "өмнө": {"s": "ᠡᠮᠦᠨ᠎ᠡ", "g": "emün-e"},
    "дуусгахаас": {"s": "ᠳᠠᠭᠤᠰᠬᠠᠬᠤ\u202Fᠠᠴᠠ", "g": "daɣusqaqu-ača"},
    "гаруй": {"s": "ᠭᠠᠷᠤᠢ", "g": "ɣarui"},
    "ажилласны": {"s": "ᠠᠵᠢᠯᠯᠠᠭᠰᠠᠨ\u202Fᠤ", "g": "aǰillaɣsan-u"},
    "эцэст": {"s": "ᠡᠴᠦᠰ\u202Fᠲᠦ", "g": "ečüs-tü"},
    "хүсэлтээр": {"s": "ᠬᦦᠰᠡᠯᠲᠡ\u202Fᠪᠡᠷ", "g": "küselte-ber"},
    "албан тушаалаас": {"s": "ᠠᠯᠪᠠᠨ ᠲᠤᠰᠢᠶᠠᠯ\u202Fᠠᠴᠠ", "g": "alban tušiyal-ača"}
}

for k, v in SOVEREIGN_OVERRIDES.items():
    lexicon[k] = v
print(f"Total unified lexicon: {len(lexicon)} entries.")

with open(OUT_JSON, "w", encoding="utf-8") as f:
    json.dump(lexicon, f, ensure_ascii=False, separators=(",", ":"))

print(f"Saved to {OUT_JSON} ({OUT_JSON.stat().st_size / 1024 / 1024:.2f} MB)")
