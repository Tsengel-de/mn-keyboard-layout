# 📌 Classical Mongolian Script Converter: Testing & Go-Live Reminder

> **Deadline / Target Date**: End of December 2026  
> **Goal**: Reach ≥ 90–95% real-world accuracy on sentences, loanwords, and discourse particles before deploying to production.

---

## 📂 Exact Project Paths & Environment

| Parameter | Exact Value |
| :--- | :--- |
| **Repository Path** | `/home/bachka/repos-privat/tsengel-de/language-dev/mn-keyboard-layout` |
| **Active Feature Branch** | `feature/sentence-text-converter` |
| **Baseline Stable Tag** | `v1.0-word-converter-stable` (Commit `0efe84a`) |
| **Converter Core Logic** | `web/bichig-converter.js` |
| **Web Testing Interface** | `web/index.html` |
| **Master Benchmark Suite** | `tests/run_benchmark.js` (362 tests, 100% pass) |
| **Sentence Test Suite** | `tests/run_sentence_tests.js` (7 discourse tests, 100% pass) |

---

## 🚀 Quick Start: How to Run & Test Locally

### 1. Run Automated Test Suites (Terminal)
```bash
cd /home/bachka/repos-privat/tsengel-de/language-dev/mn-keyboard-layout
node tests/run_benchmark.js
node tests/run_sentence_tests.js
```

### 2. Start Local Visual Web App (Browser)
```bash
cd /home/bachka/repos-privat/tsengel-de/language-dev/mn-keyboard-layout
python3 -m http.server 8085 --directory web
```
- Open in your browser: **[http://localhost:8085](http://localhost:8085)**
- Scroll down to: **"✍️ Бичих ба Турших талбар (Live Workspace)"**
- Click the blue button: **`📜 Монгол бичиг рүү хөрвүүлэх`**
- When done, press `Ctrl + C` in the terminal to stop the server.

---

## 🎯 What to Test (Real-World Test Cases)
1. **News & Long Articles**: Copy 1-2 paragraphs from [gogo.mn](https://gogo.mn) or [ikon.mn](https://ikon.mn) and check vertical script readability.
2. **Technical Terms & Loanwords**: Words with suffixes like `чатботтой`, `серверээс`, `смартфоноор`, `дизайнеруудад`.
3. **Dialogue & Quotes**: Direct speech with colons and quotation marks (`Тэрээр: “...” гэж хэлэв`).
4. **Questions & Enclitics**: `явсан уу?`, `ирсэн үү?`, `би ч бас`, `тийм ээ`, `шүү дээ`.

---

## 🏁 Go-Live Checklist (Late December)
- [ ] Confirm real-world tests look natural and readable.
- [ ] Merge `feature/sentence-text-converter` into `main`.
- [ ] Deploy to production with:
  ```bash
  bash /home/bachka/repos-privat/tsengel-de/language-dev/mn-keyboard-layout/scripts/deploy_production.sh
  ```
