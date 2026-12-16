# Quranix | বাংলা কুরআন — Development Guide

![Version](https://img.shields.io/badge/index.html-v46-teal)
![PWA](https://img.shields.io/badge/PWA-offline--ready-green)
![License](https://img.shields.io/badge/code-GPL--3.0-blue)

> এই গাইড ডেভেলপারদের জন্য। ব্যবহারকারীর জন্য [README.md](README.md) দেখুন।  
> **Last Scan:** index.html v46, quran-data 3.37MB, 50 IDs, 76 CSS vars (পুরনো গাইডের স্ক্যান থেকে)  
> ⚠️ **নোট:** সাইজ, লাইন, ফাংশন সংখ্যা ওই স্ক্যানের সময়ের। কোড বদলালে এগুলো পুরনো হতে পারে। ⚠️ চিহ্নিত জায়গা যাচাই করে নিন।

---

## 📑 Table of Contents
1. [Project Snapshot](#-project-snapshot)
2. [File Size & Responsibility](#-file-size--responsibility)
3. [Dependency Graph](#-dependency-graph)
4. [Script Load Order](#-script-load-order)
5. [Offline Cache (sw.js)](#-offline-cache-swjs)
6. [HTML IDs - 50 Unique](#-html-ids---50-unique)
7. [CSS Design Tokens - 76 Vars](#-css-design-tokens---76-vars)
8. [Data Files Deep Dive](#-data-files-deep-dive)
9. [Dictionary: নতুন শব্দ যোগ](#-dictionary-নতুন-শব্দ-যোগ)
10. [Licensing Matrix](#-licensing-matrix)
11. [Edit Rules (from index.html)](#-edit-rules-from-indexhtml)
12. [File Change Report Template](#-file-change-report-template)
13. [Local Run & Add New File](#-local-run--add-new-file)
14. [Preservation Checklist](#-preservation-checklist)

---

## 📸 Project Snapshot

| Metric | Value (v46 স্ক্যান) | Source |
| :--- | :--- | :--- |
| **Core Version** | index.html v46 | `index.html:3` |
| **SW Cache** | ⚠️ স্ক্যানে `quranix-v23`, সর্বশেষ commit-এ `quranix-v2.0.0` | `sw.js` |
| **Total Files Scanned** | 14 files, ~4.2 MB | `ls -l` |
| **Biggest File** | `quran-data.js` 3.37 MB, **1 line** | `wc -l` = 1 |
| **JS Logic** | `quran.js` 2778 lines / 143 func, `apps.js` 4092 lines / 202 func | parser |
| **Data** | 114 surahs meta, 101 topics (10578 ayahs), 150 words | `QX_TOPICS`, `QX_DICT150` |
| **UI IDs** | 50 unique `id=""` | `index.html` regex |
| **CSS Vars** | 76 `--qx-*` | `index.html` regex |
| **Fonts** | 11 fonts (Hind 300-700, Noto Naskh, Amiri, Kalpurush, Noto Serif BN, MS, Islamic) | `@font-face` |
| **Theme** | `#0F766E` teal, `#4CC79B` green (dark) | `manifest.json` + `:root` |
| **Translation** | Offline: মুহিউদ্দীন খান (alquran.cloud), Online: যাকারিয়া (QuranEnc) | `README.md`, `quran-data.js` |

---

## 📦 File Size & Responsibility

### Graph: Where the bytes go

```mermaid
pie showData
    title File Size Distribution (v46 scan)
    "quran-data.js (3.37 MB)" : 85
    "apps.js (276 KB)" : 6
    "quran.js (221 KB)" : 5
    "index.html (140 KB)" : 3
    "topics.js + others" : 1
```

### Table: File-by-File Responsibility

| File | Size | Lines | Responsibility | When to Edit |
| :--- | :--- | :--- | :--- | :--- |
| **`index.html`** | 140.3 KB | 5327 | Markup + All CSS (inside `<style>`), PWA meta, preload fonts, 50 IDs, 76 CSS vars, NO JS logic | মাঝে মাঝে — ID add হলে, CSS var বদলালে |
| **`quran-data.js`** | **3.37 MB** | **1 line** | `window.QURAN = {info, meta[114], ar[114], bn[114], juz}`. Arabic + Bangla, DO NOT EDIT BY HAND | সাধারণত না — script দিয়ে fix |
| **`js/quran.js`** | 221 KB | 2778 | মূল কাঠামো + কুরআন অংশ, 143 func, surah list, reader, search | সবসময় |
| **`js/apps.js`** | 276 KB | 4092 | নামাজ, তাসবিহ, সেটিংস, হিফজ, তাজউইদ, PWA install, audio, download, backup | সবসময় |
| **`data/topics.js`** | 105 KB | - | `QX_TOPICS` — 101 topics, 10578 ayah pairs (root + count from corpus.quran.com) | সাধারণত না |
| **`data/dictionary.js`** | বেড়েছে (⚠️ নতুন মাপ নিন) | - | `QX_DICT150` + `QX_DICT150_CATS` + `QX_DICT150_PRON_NOTE` — 150 words, **৮ ঘরের সারি** (উচ্চারণ ও উদাহরণসহ), rank = position | নতুন শব্দ যোগ করলে — **শেষে** যোগ |
| **`data/district.js`** | 28 KB | - | বিভাগ, জেলা, থানা/উপজেলা — prayer time location | সাধারণত না |
| **`sw.js`** | 4 KB | - | Service Worker, `CACHE` ভার্সন, `ASSETS` লিস্ট, 4000ms network-first, offline cache | নতুন ফাইল যোগ করলে — ASSETS + CACHE bump |
| **`manifest.json`** | 0.7 KB | - | PWA install info, theme `#0F766E`, 4 icons (192, 512, maskable) | rarely |
| **`fonts/`** | ~2 MB | - | 11 fonts + `fonts/licenses/` (লাইসেন্স ফাইল) | never |
| **`icons/`** | ~500 KB | - | favicon, apple-touch, 192/512, maskable 192/512, 512 logo | rarely |
| **`LICENSE` / `NOTICE.md`** | 11 KB | - | LICENSE: GNU GPL v3 (অফিসিয়াল, অপরিবর্তিত)। NOTICE: অতিরিক্ত শর্ত, ব্যবহারের অনুরোধ। ⚠️ আগের স্ক্যানে LICENSE-কে Apache 2.0 পাওয়া গিয়েছিল, যাচাই করুন | docs |

> **Chart: JS Function Density**

```mermaid
xychart-beta
    title "Function Count per JS File"
    x-axis [quran.js, apps.js]
    y-axis "functions" 0 --> 220
    bar [143, 202]
```

---

## 🔗 Dependency Graph

```mermaid
graph TD
    A[index.html<br/>50 IDs, 76 CSS vars] --> B(quran-data.js<br/>window.QURAN)
    B --> C(data/topics.js<br/>QX_TOPICS)
    C --> D(data/dictionary.js<br/>QX_DICT150)
    D --> E(data/district.js<br/>BD districts)
    E --> F(js/quran.js<br/>core)
    F --> G(js/apps.js<br/>apps<br/>init at end)
    G --> H[App Ready]
    A --> I[sw.js<br/>offline assets]
    A --> J[manifest.json<br/>theme #0F766E]
    A --> K[fonts/ 11 files]
    A --> L[icons/ 6 files]

    style B fill:#0F766E,stroke:#fff,color:#fff
    style F fill:#4CC79B,stroke:#000
    style G fill:#1F2A44,stroke:#fff,color:#fff
```

**Why this order matters:** স্ক্রিপ্টের ক্রম বদলালে অ্যাপ চালু হবে না। `apps.js` অবশ্যই সবার শেষে, কারণ এতে init কোড আছে।

---

## ⏩ Script Load Order

```mermaid
sequenceDiagram
    participant HTML as index.html
    participant QD as quran-data.js (3.37MB)
    participant TP as topics.js
    participant DC as dictionary.js
    participant DS as district.js
    participant QJ as quran.js (core)
    participant AJ as apps.js (init)
    HTML->>QD: 1. window.QURAN = {meta, ar, bn, juz}
    QD->>TP: 2. QX_TOPICS
    TP->>DC: 3. QX_DICT150
    DC->>DS: 4. districts
    DS->>QJ: 5. core logic
    QJ->>AJ: 6. apps + init → App Ready
```

**Real code from index.html:**
```html
<script src="quran-data.js"></script>
<script src="data/topics.js"></script>
<script src="data/dictionary.js"></script>
<script src="data/district.js"></script>
<script src="js/quran.js"></script>
<script src="js/apps.js"></script>
```

---

## 📴 Offline Cache (sw.js)

**Version:** `CACHE` নাম `sw.js`-এর ভেতরে। ⚠️ স্ক্যানে ছিল `quranix-v23`, সর্বশেষ commit-এ `quranix-v2.0.0`। এক ফরম্যাটে রাখুন এবং নতুন ফাইল যোগ করলে ভার্সন বাড়ান।

**Strategy:** Network-first 4000ms, fallback to cache. `ASSETS`-এর পাথ ভুল হলে এরর আসে না, শুধু ওই ফাইল অফলাইনে পাওয়া যায় না।

**ASSETS (v46 স্ক্যানের তালিকা, 27 files):**
```
index.html, manifest.json, quran-data.js,
data/topics.js, data/dictionary.js, data/district.js,
js/quran.js, js/apps.js,
fonts/hind-siliguri-300.woff ... 700.woff (5 files),
fonts/noto-naskh-arabic.woff,
fonts/amiri-quran.woff2,
fonts/kalpurush.woff2,
fonts/noto-serif-bengali-400.woff2, 700.woff2,
fonts/material-symbols-rounded.woff2,
fonts/islamic-icons.ttf (45KB),
icons/favicon.ico, apple-touch-icon.png, icon-192x192.png, icon-512x512.png,
icon-maskable-192x192.png, icon-maskable-512x512.png
```

```mermaid
flowchart LR
    User --> SW[sw.js]
    SW -->|network 4000ms| Net[(Network)]
    Net -->|ok| Cache[(Cache Update)]
    Net -->|fail| Cache
    Cache --> App[index.html + JS + fonts]
```

**Add new file rule:**
1. Add path to `ASSETS` in `sw.js`
2. Bump `CACHE` version

---

## 🆔 HTML IDs - 50 Unique (Column Layout)

IDs extracted from `index.html` (v46 স্ক্যান):

| Column 1 | Column 2 | Column 3 |
| :--- | :--- | :--- |
| `app` | `audioAuto` | `audioBar` |
| `audioClose` | `audioCurrentTime` | `audioDuration` |
| `audioNext` | `audioPlayPause` | `audioPrev` |
| `audioReciterLabel` | `audioSeek` | `audioSpeed` |
| `audioStatus` | `audioTitle` | `back` |
| `controls` | `dlBar` | `dlBtn` |
| `dlManageBtn` | `dlSub` | `dlTitle` |
| `gDlMini` | `gHijriMini` | `gPwaMini` |
| `gQuick` | `gridDropdown` | `gridMenu` |
| `gridPopupBox` | `gridPopupOverlay` | `headerSearchBtn` |
| `hifzBar` | `hifzProgress` | `jumpAyah` |
| `jumpGo` | `jumpSurah` | `nav` |
| `navHome` | `q` | `quickJumpBox` |
| `readerProgress` | `readerProgressFill` | `tabs` |
| `tajweedLegend` | `tajweedLegendClose` | `themeToggle` |
| `title` | `transSel` | `widthToggle` |
| `wwBar` | `wwBarClose` | — |

**Most used in JS:** `q` (search), `app`, `title`, `back`, `audioBar`, `nav`, `gridPopupOverlay`

**Download manager related:** `dlBar`, `dlBtn`, `dlManageBtn`, `dlSub`, `dlTitle`, `gDlMini`

---

## 🎨 CSS Design Tokens - 76 Vars

Grouped by role (from `:root`):

**Palette (Raw):**
`--qx-c-white #ffffff`, `--qx-c-offwhite #f5f5f5`, `--qx-c-ink #2b2b2b`, `--qx-c-navy #1f2a44`, `--qx-c-teal #0F766E`, `--qx-c-green #4CC79B`, `--qx-c-night #0a1625`

**Roles (Light/Dark auto):**
`--qx-bg`, `--qx-outer-bg`, `--qx-card-bg`, `--qx-text-color`, `--qx-meta-color`, `--qx-main-color` (teal→green in dark), `--qx-border`, `--qx-tile-bg`, `--qx-hover`, `--qx-shadow`

**Typography:**
`--qx-font-arabic: "Amiri Quran","Noto Naskh Arabic"`, `--qx-font: "Hind Siliguri","Noto Serif Bengali","Kalpurush"`, `--qx-fs-ar: 30px`, `--qx-fs-bn: 16px`, `--qx-scale: 1`

**Layout:**
`--qx-content-max: 720px`, `--qx-gutter: 14px`, `--qx-radius: 8px`, `--qx-pad: 20px * scale`, `--qx-z-header: 50`, `--qx-z-modal: 100`, `--qx-z-toast: 10100`

**Tajweed Colors:**
`--qx-tj-ghunnah #e67e22`, `--qx-tj-qalqalah #2563eb`, `--qx-tj-ikhfa success`, `--qx-tj-idgham #9333ea`, `--qx-tj-iqlab #db2777`, `--qx-tj-madd danger`, `--qx-tj-lam #0891b2`

---

## 📚 Data Files Deep Dive

### `quran-data.js` — 1 line, ~3.5 MB
```js
// DO NOT EDIT BY HAND — 3.5 MB on ONE line, editors can freeze. Use script.
window.QURAN = {
  info: "অনুবাদ: মুহিউদ্দীন খান · সূত্র: alquran.cloud",
  meta: [ {n:1, name:"سُورَةُ ٱلْفَاتِحَةِ", en:"Al-Faatiha", tr:"The Opening", type:"Meccan", count:7}, ... 114 ],
  ar: [ [ayah1, ayah2...], ... 114 surahs ],
  bn: [ [translation...], ... ],
  juz: [ {surah, ayah} ... 30 ]
}
```
**Meccan/Medinan split:** 86 Meccan, 28 Medinan (from meta scan)

### `topics.js` — 101 topics
`QX_TOPICS = [{id, bn, en, ayahs: [[s,a],...]}, ...]` — total 10578 ayah references (⚠️ কাঠামো v46 স্ক্যান অনুযায়ী)

### `dictionary.js` — 150 words
`QX_DICT150` (৮ ঘরের সারি), `QX_DICT150_CATS` (ক্যাটাগরি), `QX_DICT150_PRON_NOTE` (উচ্চারণের ঘোষণা)। বিস্তারিত পরের সেকশনে।

### `district.js`
`BD divisions → districts → thanas` — for prayer time location picker.

---

## 📖 Dictionary: নতুন শব্দ যোগ

ফাইল: `data/dictionary.js`

- নতুন শব্দ সবসময় তালিকার **শেষে** যোগ করুন। শব্দের নম্বর (rank) তালিকার অবস্থান থেকে আসে, মাঝে ঢোকালে সব নম্বর সরে যায়।
- নতুন ক্যাটাগরি লাগলে `QX_DICT150_CATS`-এর শেষে যোগ করুন।
- প্রতিটা সারিতে ৮টা ঘর: ক্যাটাগরি, আরবি শব্দ, বাংলা অর্থ, ধাতু, count, approx, **উচ্চারণ (৭ম)**, **উদাহরণ (৮ম)**। সব সারির দৈর্ঘ্য সমান রাখুন, কিছু না থাকলে `""` বা `[]` দিন।
- ৪র্থ ঘর আরবি ধাতু। এটা ডিটেইল পেজ ও সার্চে ব্যবহার হয়, অন্য কিছু বসাবেন না।
- ৮ম ঘরের প্রতিটা উদাহরণ `["সূরা:আয়াত", শব্দের অবস্থান, "corpus-এ লেখা শব্দ"]`। আয়াতের আরবি ও অনুবাদ অ্যাপ নিজেই আনে, এই ফাইলে থাকে না।
- উচ্চারণ Quranix-এর নিজস্ব বানানরীতিতে লেখা খসড়া, কারো হুবহু অনুকরণ নয়। তাই ফাইলের `QX_DICT150_PRON_NOTE`-এর ঘোষণা তালিকার নিচে ও প্রতিটা শব্দের পেজে দেখানো হয়।

---

## ⚖️ Licensing Matrix

| Component | License | File | Status |
| :--- | :--- | :--- | :--- |
| **App Code** | GNU GPL v3 (README ও GitHub-এ তাই) | `LICENSE` | ⚠️ আগের স্ক্যানে `LICENSE.txt`-কে Apache 2.0 পাওয়া গিয়েছিল। ফাইল খুলে যাচাই করুন |
| **Hind Siliguri** | SIL OFL 1.1, Indian Type Foundry 2015 | `OFL.txt`, `fonts/hind-*.woff` | ✅ |
| **Noto Naskh Arabic** | SIL OFL 1.1, Noto Project 2022 | `OFL-NotoNaskhArabic.txt` | ✅ |
| **Quran Arabic Text** | NOT under GPL — own terms | `quran-data.js` `ar` | Tanzil / alquran.cloud |
| **Bangla Translation** | Offline: Muhiuddin Khan (alquran.cloud), Online: Zakariya (QuranEnc) | `quran-data.js` `bn` + online fetch | QuranEnc terms — সূত্রসহ, অপরিবর্তিত |
| **Roots & Counts** | Quranic Arabic Corpus Morphology v0.4 | `topics.js`, `dictionary.js` | corpus.quran.com terms |
| **NOTICE.md** | Extra conditions: modified version চিহ্নিত করা, "Quranix" নাম ব্যবহার না করা | `NOTICE.md` | ✅ must keep |

```mermaid
graph LR
    A[Quranix App] --> B[Code: GPL v3]
    A --> C[Fonts: OFL 1.1]
    A --> D[Quran Text: Tanzil + alquran.cloud]
    A --> E[Translation: Muhiuddin Khan + Zakariya]
    A --> F[Corpus: Quranic Arabic Corpus]
```

---

## 📝 Edit Rules (from index.html)

> **QX FILE EDIT RULES — index.html হেডার কমেন্ট:**

1. **NO OVERRIDE RULE** — Do not add duplicate rules that override previous ones. Edit existing rule directly.
2. **NO !important** — Never use !important in any CSS.
3. **NO KEEPING OLD RULE + ADDING NEW RULE** — When changing a rule, replace old rule, do not keep old and add new.
4. **DO NOT MINIFY OR MAKE UNREADABLE** — Keep code formatted, readable, with line breaks.

**Plus:**
- Script order must stay: `quran-data.js → topics → dictionary → district → quran.js → apps.js`
- `apps.js` last — has init code
- New file → add to `sw.js` ASSETS + bump CACHE
- Dictionary new word → **END of list only**, else rank shifts
- Dictionary সব সারির দৈর্ঘ্য সমান (৮ ঘর)

---

## 📋 File Change Report Template

Use this when you change any file:

| Field | Example |
| :--- | :--- |
| **File Changed** | `js/quran.js` |
| **What Changed** | Added `jumpAyah` validation, 2 lines |
| **Why** | Fix: jump to ayah > count crashes |
| **Version Bump** | `sw.js` `CACHE` বাড়ানো হয়েছে (logic change) |
| **Preserved** | Design, data structure, IDs, CSS vars, script order |
| **Tests** | 1. `python3 -m http.server 8000` → open `localhost:8000` 2. Search `q=2:255` 3. Jump surah 2 ayah 255 4. Offline test (airplane mode) 5. PWA install test |
| **License Impact** | None — code change under same license |

---

## 💻 Local Run & Add New File

**Run locally (sw.js needs http, not file://):**
```bash
python3 -m http.server 8000
# open http://localhost:8000
```

**Add new feature file `js/myFeature.js`:**
1. Create file
2. Add `<script src="js/myFeature.js"></script>` in `index.html` BEFORE `apps.js`
3. Add `"js/myFeature.js"` to `ASSETS` in `sw.js`
4. Bump `CACHE` in `sw.js`
5. Test offline

---

## ✅ Preservation Checklist

- [ ] No design override, no !important
- [ ] Keep readable formatting
- [ ] Keep IDs and CSS vars (JS নির্ভর করে)
- [ ] Keep script order
- [ ] Keep `quran-data.js` 1-line, don't open in editor
- [ ] Dictionary: add at end only, সব সারি ৮ ঘর
- [ ] Keep fonts and icons
- [ ] Update `sw.js` ASSETS + CACHE if new file
- [ ] LICENSE ফাইল GPL v3 কিনা যাচাই (README ও GitHub-এর সাথে মিল)
- [ ] `sw.js` CACHE নামের ফরম্যাট ঠিক করা

---

> **Next:** `LICENSE` ফাইল যাচাই করুন, `sw.js` CACHE নামের ফরম্যাট ঠিক করুন, আর সংখ্যাগুলো (সাইজ, লাইন, ফাংশন, ID, CSS var) নতুন করে স্ক্যান করে আপডেট করুন।
