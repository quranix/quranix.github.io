# Quranix Hadith Data Audit & Source Evidence

> এই নথিতে ছয়টি হাদিস-গ্রন্থের data integrity audit, নির্দিষ্ট source evidence এবং unresolved record-সংক্রান্ত তথ্য রাখা হবে। Git commit history source পরিবর্তনের ইতিহাস হিসেবে ব্যবহৃত হবে; এখানে commit ID বা পরিবর্তনের log রাখা হবে না। সোর্স-নির্দিষ্ট প্রমাণ না থাকলে তা স্পষ্টভাবে **অজানা/নথিভুক্ত নয়** বলা হবে; সাধারণ collection-level source list-কে কোনো নির্দিষ্ট হাদিসের প্রমাণ হিসেবে দেখানো হবে না।

- **Repository:** https://github.com/quranix/quranix.github.io
- **Audit baseline started:** 2026-12-08
- **Coverage started:** Sahih Muslim এবং Sunan Abu Dawud
- **Scope:** ছয়টি collection-এর record-level data integrity, metadata consistency ও source provenance।

---

## 0. 2026-12-15 — ছয়টি collection-এর record-level baseline পুনঃযাচাই

এই তারিখে বর্তমান `main` branch-এর সব ৩৩৭টি `chapter-*.js` file-এর প্রতিটি record parse করে গণনা করা হয়েছে। Collection total `meta.json` এবং `chapters.json`—দুই জায়গার total-এর সঙ্গে মিলে।

Hadith chapter JS-এর মধ্যে শুধু Tirmidhi chapter 32, 35, 39 ও 43-এর header comment বদলেছে; record body বদলায়নি। তাই আগের within-chapter duplicate ও `chapter` বনাম `reference.chapter`/source-reference scan এখনও একই record dataset-এর ওপর প্রযোজ্য।

| Collection | Chapter files | Records | Arabic-empty | `text_schema_issues`-যুক্ত record |
|---|---:|---:|---:|---:|
| Abu Dawud | 43 | 5,274 | 0 | 0 |
| Bukhari | 98 | 7,589 | 9 | 62 |
| Ibn Majah | 38 | 4,343 | 5 | 10 |
| Sahih Muslim | 57 | 7,360 | 0 | 0 |
| Nasai | 52 | 5,765 | 86 | 112 |
| Tirmidhi | 49 | 3,998 | 74 | 129 |
| **মোট** | **337** | **34,329** | **174** | **313** |

- Tirmidhi-র Arabic-empty record ৭৪টি; পুরোনো নথির ৭৬টি সংখ্যা বর্তমান record-level parse-এ সমর্থিত নয়।
- পুরোনো audit-এ Bukhari schema-flagged record ৬৩ বলা হয়েছিল; বর্তমান count ৬২। ছয় collection মিলিয়ে ৩১৩টি flagged record; এটি flag থাকা record-এর সংখ্যা, প্রত্যেকটির text ভুল—এমন সিদ্ধান্ত নয়।
- সব ৩৩৭টি chapter file-এর parsed record count chapter metadata ও collection total-এর সঙ্গে মেলে। Tirmidhi-র chapter 32, 35, 39 ও 43-এর প্রথম-line comment ভুল ছিল; প্রকৃত count ২৫, ১০, ৩৩ ও ১৩৯ অনুযায়ী সংশোধন করা হয়েছে।
- Bukhari-র ৯৮টি `chapters.json` entry-তে `hadith_count` শূন্য ছিল; chapter file থেকে গণনা করে মোট ৭,৫৮৯ বসানো হয়েছে।
- এই baseline audit-এ Arabic, Bengali বা English hadith text, sanad, grading বা reference পরিবর্তন করা হয়নি। Arabic-empty/flagged record-গুলোর source verification ও correction এখনো বাকি।


---

## 1. Sahih Muslim (সহিহ মুসলিম)

### 1.1 অডিটের পরিধি ও প্রাথমিক ফল

- অধ্যায় ফাইল: `data/hadith/muslim/chapter-0.js` থেকে `chapter-56.js` — মোট ৫৭টি।
- রেকর্ড: মোট ৭,৩৬০টি।
- কাঠামোগত পরীক্ষায় JSON/JS data parse failure, ফাঁকা Arabic/Bengali/English text, একই chapter file-এর মধ্যে duplicate hadith number, অথবা `chapter` বনাম `reference.chapter` mismatch পাওয়া যায়নি।
- Chapter 0 হলো Muqaddimah/Introduction; এতে ১৪৮টি রেকর্ড। এটিকে ভুল অধ্যায় হিসেবে গণ্য করা হয়নি।
- ১৫টি অধ্যায়ে মোট ৩৫টি Bengali fallback/pending marker পাওয়া গেছে। এগুলোর অনুবাদ নির্ভরযোগ্য বাংলা মূল সোর্সে যাচাই না হওয়ায় কোনো হাদিসের বাংলা পাঠ পরিবর্তন করা হয়নি।

**অডিটের ভিত্তি/সোর্স**
- Quranix-এর নিজস্ব chapter data: https://github.com/quranix/quranix.github.io/tree/main/data/hadith/muslim
- Collection-level provenance report: [quranix-report-updated.txt](../source/quranix-report-updated.txt)। এতে Muslim-এর ৭,৩৬০ রেকর্ডের মধ্যে Bengali source breakdown হিসেবে original ৭,৩২৪, fallback from English ৩৫, auto-filled ১ উল্লেখ আছে।
- এই breakdown collection-level; প্রতিটি রেকর্ডের স্বতন্ত্র বাহ্যিক উৎস নির্দিষ্ট করে না।

### 1.2 পরিবর্তন M-01 — অধ্যায় তালিকা ও hadith_count পুনর্গঠন

- **তারিখ:** 2026-12-07
- **ফাইল:** `data/hadith/muslim/chapters.json`
- **সমস্যা:** ফাইলে chapter ID ০–৪৯ পর্যন্ত মোট ৫০টি entry ছিল, অথচ chapter-0 থেকে chapter-56 পর্যন্ত ৫৭টি chapter file ছিল। বিদ্যমান সব entry-র `hadith_count` ছিল ০।
- **করণীয়/পরিবর্তন:**
  - chapter ID ৫০–৫৬-এর সাতটি entry যোগ করা হয়।
  - ৫৭টি chapter-এর `hadith_count` সংশ্লিষ্ট chapter file-এ থাকা record গুনে বসানো হয়।
  - মোট count দাঁড়ায় ৭,৩৬০।
- **ব্যবহৃত সোর্স:** Quranix-এর ৫৭টি Muslim chapter file-ই count-এর প্রত্যক্ষ উৎস। Chapter title ও Bengali নামের ক্ষেত্রে একই ফাইলের বিদ্যমান metadata/chapters তালিকা ব্যবহার করা হয়েছে; বাইরের কোনো প্রকাশিত বই বা ওয়েবসাইট থেকে নতুন হাদিস-তথ্য নেওয়া হয়নি।
- **যাচাই:** পরবর্তী repository check-এ ID ০–৫৬ পর্যন্ত ৫৭টি entry, সব count ধনাত্মক এবং মোট ৭,৩৬০ নিশ্চিত করা হয়েছিল।

### 1.3 পরিবর্তন M-02 — meta.json-এর Bengali chapter names

- **তারিখ:** 2026-12-07
- **ফাইল:** `data/hadith/muslim/meta.json`
- **সমস্যা:** ৫৭টি entry-র `name_bn`-এ Bengali নামের বদলে English নাম ছিল।
- **করা পরিবর্তন:** `name_bn`-এর মান chapter ID অনুযায়ী `chapters.json`-এর Bengali `name_bn` থেকে কপি করা হয়। `generatedAt` 2026-12-08 করা হয়।
- **ব্যবহৃত সোর্স:** Quranix-এর নিজস্ব `data/hadith/muslim/chapters.json`; কোনো বাহ্যিক বাংলা অনুবাদ/প্রকাশনা ব্যবহার করা হয়নি।

**গুরুত্বপূর্ণ পুনঃযাচাই নোট (M-02):**
এই audit note প্রস্তুতের সময় বর্তমান `chapters.json` ও `meta.json` পাশাপাশি পরীক্ষা করে দেখা গেছে, দুই ফাইলের English chapter title-গুলোর ক্রম/বিষয় সব ID-তে এক নয়। উদাহরণ: `chapters.json`-এ ID 3 = “Prayers”, কিন্তু `meta.json`-এ ID 3 = “The Book of Menstruation”; ID 4-এও শিরোনাম ভিন্ন। ফলে শুধু ID মিলিয়ে Bengali নাম কপি করার পদ্ধতি chapter-title alignment প্রমাণ করে না এবং কিছু `name_bn` ভুল chapter-এর সঙ্গে যুক্ত হয়ে থাকতে পারে। M-02 সংশোধনের সময় এই অসঙ্গতি আলাদাভাবে যাচাই করা হয়নি; সঠিক mapping মূল source chapter numbering/title যাচাই করে নির্ধারণ করতে হবে। সঠিক mapping মূল source chapter numbering/title যাচাই করে আলাদাভাবে ঠিক করতে হবে।

### 1.4 পরিবর্তন M-03 — service worker cache version

- **তারিখ:** 2026-12-07
- **ফাইল:** `sw.js`
- **পরিবর্তন:** cache version `quranix-v2.0.225` থেকে `quranix-v2.0.226` করা হয়, যাতে Muslim metadata update-এর পর পুরোনো cache version আর ব্যবহার না হয়।
- **ব্যবহৃত সোর্স:** এটি hadith content source নয়; Quranix-এর নিজস্ব deployment/cache versioning।

### 1.5 অপরিবর্তিত/অমীমাংসিত বিষয়

নিচের রেকর্ডগুলোতে Bengali fallback/pending marker পাওয়া গিয়েছিল। নির্ভরযোগ্য Bengali source text শনাক্ত ও যাচাই না হওয়ায় এগুলোর Bengali text সম্পাদনা করা হয়নি।

| Chapter | Hadith number |
|---|---|
| 0 | 3, 4, 15 |
| 1 | 136, 157, 164, 166, 242, 295, 304, 316, 333, 362, 368, 376, 389, 397, 408, 455, 465 |
| 4 | 919 |
| 5 | 1454, 1455 |
| 6 | 1570 |
| 11 | 2197 |
| 12 | 2423, 2483 |
| 13 | 2571 |
| 14 | 2790 |
| 29 | 4421 |
| 32 | 4595 |
| 44 | 6399 |
| 45 | 6609 |
| 46 | 6747 |
| 52 | 7123 |

- **মোট:** ১৫টি chapter, ৩৫টি record।
- Hadith number-এর কিছু gap দেখা গেলেও authoritative source দিয়ে missing record প্রমাণিত না হওয়ায় কোনো record যোগ/বাদ দেওয়া হয়নি।
- Arabic, sanad বা Bengali translation অনুমান করে পরিবর্তন করা হয়নি।

---

## 2. Sunan Abu Dawud (সুনান আবু দাউদ)

### 2.1 অডিটের প্রেক্ষাপট

- Quranix report অনুযায়ী: ৪৩টি chapter file, chapter 1–43; মোট ৫,২৭৪টি hadith।
- Collection-level source report-এ মূল উৎস হিসেবে Sunnah.com, HadithBD এবং Islamic Foundation-এর mixed source উল্লেখ আছে।
- এই সাধারণ source statement থেকে কোনো নির্দিষ্ট hadith-এর সুনির্দিষ্ট উৎস নির্ধারণ করা যায় না।

**অডিট/সোর্স ফাইল**
- [Abu Dawud data directory](https://github.com/quranix/quranix.github.io/tree/main/data/hadith/abudawud)
- [Collection-level provenance report](../source/quranix-report-updated.txt)

### 2.2 পরিবর্তন A-01 — Hadith 4552-এর false-positive text schema flag অপসারণ

- **তারিখ:** 2026-12-07
- **ফাইল:** `data/hadith/abudawud/chapter-41.js`
- **রেকর্ড:** Abu Dawud 4552; chapter 41-এর local hadith index 59।
- **আগের অবস্থা:** `text_schema_issues`-এ `TEXT_EMPTY`, language `ben`, section `41` flag ছিল।
- **যাচাই করা অবস্থা:** একই record-এ Bengali `bn` field-এ পূর্ণ পাঠ আগে থেকেই ছিল; Arabic ও English field-ও উপস্থিত ছিল।
- **করা পরিবর্তন:** `text_schema_issues`-কে `[]` করা হয়েছে। Arabic, Bengali, English text, sanad, reference বা grading পরিবর্তন করা হয়নি।
- **ব্যবহৃত সোর্স:** Quranix-এর নিজস্ব `chapter-41.js` record-এর field inspection। এই নির্দিষ্ট flag অপসারণের জন্য কোনো বাহ্যিক হাদিস-ওয়েবসাইট/মুদ্রিত সংস্করণের এই audit record-এ বাহ্যিক citation উল্লেখ করা হয়নি। অতএব বাহ্যিক source verification **নথিভুক্ত নয়**।

### 2.3 পূর্ববর্তী অডিটে চিহ্নিত, কিন্তু পরিবর্তন করা হয়নি

পূর্ববর্তী Chapter 1 review note-এ:
- Hadith 285-এর Bengali text 284 থেকে auto-filled হওয়ার সন্দেহ/চিহ্ন ছিল।
- Hadith 300-এ Bengali translation pending marker এবং English text-সংক্রান্ত marker ছিল।
- এগুলোকে সংশোধিত বলে গণ্য করা যাবে না; নির্ভরযোগ্য Bengali source দিয়ে যাচাই ও সংশোধনের প্রমাণ এই audit note-এ নেই।

### 2.4 পরিবর্তনের সীমা

A-01 কেবল schema issue metadata পরিষ্কার করেছে। Hadith 4552-এর Bengali অনুবাদকে নতুন করে যাচাই বা সংশোধন করা হয়েছে—এমন দাবি করা হচ্ছে না। Abu Dawud-এর অন্য কোনো chapter/hadith text change এই নথিতে অন্তর্ভুক্ত করা হয়নি, কারণ A-01 ছাড়া অন্য text correction এই audit scope-এ যাচাই করা হয়নি।

---

## 3. পরবর্তী গ্রন্থগুলোর জন্য বাধ্যতামূলক রেকর্ড ফরম্যাট

প্রতিটি বইয়ের প্রতিটি পরিবর্তনের ক্ষেত্রে লিখতে হবে:

1. তারিখ ও collection/chapter/hadith reference।
2. পরিবর্তিত repository file path।
3. সমস্যার সুনির্দিষ্ট বর্ণনা।
4. পরিবর্তনের আগে ও পরে কী ছিল।
5. ব্যবহৃত source-এর নাম, নির্দিষ্ট URL/পৃষ্ঠা/হাদিস নম্বর।
6. সোর্সটি প্রত্যক্ষ, সহায়ক, নাকি কেবল Quranix-এর internal data—তা স্পষ্ট করা।
7. Arabic, sanad, translation, grading, reference ও metadata—কোন কোন অংশ বদলেছে/বদলায়নি।
8. যাচাইয়ের অবস্থা: verified / partially verified / unresolved।
9. পরিবর্তনের পরে যাচাইয়ের ফল ও সীমাবদ্ধতা।
10. প্রাসঙ্গিক source reference ও verification status।

**নীতি:** কোনো নির্দিষ্ট পরিবর্তনের নির্ভরযোগ্য সোর্স শনাক্ত করা না গেলে “সোর্স অজানা/নথিভুক্ত নয়” লিখতে হবে। অনুমান করে source link, উদ্ধৃতি বা verification status তৈরি করা যাবে না।


---

## 3. Jami` at-Tirmidhi (জামে' আত-তিরমিযি)

### 3.1 অডিটের পরিধি — 2026-12-08

- অধ্যায় ফাইল: `data/hadith/tirmidhi/chapter-1.js` থেকে `chapter-49.js` — মোট ৪৯টি।
- সব ৪৯টি ফাইল parse করে record count যোগফল: ৩,৯৯৮।
- প্রথম কাঠামোগত scan-এ ৩১টি chapter-এ ১২৯টি record-এ non-empty `text_schema_issues` পাওয়া গেছে। এটি issue-flagged record-এর সংখ্যা; প্রতিটি flag-ই প্রকৃত পাঠ-সমস্যা—এমন সিদ্ধান্ত নয়। দ্বিতীয় ধাপে প্রতিটি record আলাদা করে যাচাই করতে হবে।
- একই chapter file-এ duplicate `hadithnumber` এবং `chapter` বনাম `reference.chapter` mismatch-এর সাধারণ scan-এ সমস্যা পাওয়া যায়নি। তবে ভুল chapter-এ থাকা record শনাক্ত করতে কেবল এই internal field যথেষ্ট নয়; Sunnah.com-এর in-book reference-এর সঙ্গে মিলানো হয়েছে।
- ৭৬টি আরবি-শূন্য record-এর প্রাথমিক হিসাব; দ্বিতীয় ধাপে source-level যাচাই করতে হবে। **এই প্রাথমিক সংখ্যা 2026-12-15-এর record-level re-scan-এ সংশোধিত: বর্তমান count ৭৪টি।**
- এই পর্যায়ে Arabic, Bengali বা English মূল পাঠ/সনদ/গ্রেডিং সম্পাদনা করা হয়নি।

**প্রত্যক্ষ chapter-title ও in-book reference source**
- Sunnah.com, Jami` at-Tirmidhi collection index: https://sunnah.com/tirmidhi
- Hadith 2298: https://sunnah.com/tirmidhi:2298 — Book 35, Hadith 4।
- Hadith 2795: https://sunnah.com/tirmidhi:2795 — Book 43, Hadith 68।
- Hadith 3723: https://sunnah.com/tirmidhi:3723 — Book 47, Hadith 325।
- Sunnah.com-এর collection index-এ ৪৯টি book title এবং global hadith-number range তালিকাভুক্ত। নির্দিষ্ট record-এর chapter assignment যাচাইয়ে পৃথক hadith page-এর “In-book reference” ব্যবহার করা হয়েছে।

### 3.2 T-01 — দুটি ভুল chapter assignment সংশোধন

দুটি স্থানান্তরিত record-এর Arabic/Bengali/English পাঠ, grading, sanad-সংক্রান্ত text ও অন্যান্য content অপরিবর্তিত রাখা হয়েছে। শুধু record-এর chapter path, `chapter` এবং `reference.chapter`/ `reference.hadith` ঠিক করা হয়েছে। Hadith 3723-এর অবস্থান অপরিবর্তিত।

| Hadith | প্রাথমিক অবস্থান | যাচাইকৃত চূড়ান্ত অবস্থান |
|---|---|---|
| 2298 | `chapter-32.js`, Book 32 / Hadith 14 | `chapter-35.js`, Book 35 / Hadith 4 |
| 2795 | `chapter-39.js`, Book 39 / Hadith 19 | `chapter-43.js`, Book 43 / Hadith 68 |
| 3723 | `chapter-47.js`, Book 47 / Hadith 325 | `chapter-47.js`, Book 47 / Hadith 325 — অপরিবর্তিত |

- 2298-এর জন্য Sunnah.com page-এ Book 35 / Hadith 4; 2795-এর জন্য Book 43 / Hadith 68; 3723-এর জন্য Book 47 / Hadith 325 স্পষ্টভাবে দেখানো আছে।
- **গুরুত্বপূর্ণ:** Hadith 3723-এর Sunnah.com in-book reference হলো Book 47 / Hadith 325; তাই এটি `chapter-49.js`-এ সরানোর সিদ্ধান্ত ভুল হতো। প্রাথমিক অডিটের সেই অনুমান বাতিল করা হলো। এই record-এর সঠিক ফাইল `chapter-47.js`-ই; এটি সরানো হয়নি।
- Hadith 2298 ও 2795-এর স্থানান্তর Sunnah.com-এর নির্দিষ্ট record page দ্বারা সমর্থিত। 3723-এর জন্য কোনো স্থানান্তর হয়নি।
- পরিবর্তনের পরে যাচাই: 2298 `chapter-35.js`-এ `reference.chapter=35, reference.hadith=4`; 2795 `chapter-43.js`-এ `reference.chapter=43, reference.hadith=68`; 3723 আগের মতো `chapter-47.js`-এ `reference.chapter=47, reference.hadith=325`।
- Chapter record count: 32 = 25, 35 = 10, 39 = 33, 43 = 139, 47 = 424, 49 = 351। মোট collection count অপরিবর্তিত ৩,৯৯৮।

### 3.3 T-02 — chapters.json ও meta.json পুনর্গঠন

- **সমস্যা:** `chapters.json`-এ ৪৯টি entry থাকলেও প্রতিটি `hadith_count` ছিল ০। ID 15–49-এর title mapping Sunnah.com-এর book sequence-এর সঙ্গে মিলছিল না। `meta.json`-এ ৪৯টি `name_en` ও `name_bn`-ই generic “Book N” placeholder ছিল।
- **করা পরিবর্তন:**
  - Sunnah.com collection index-এর book sequence অনুসারে ID 15–49-এর English ও Bengali chapter title সংশোধন।
  - ৪৯টি chapter-এর count সংশ্লিষ্ট chapter file-এ থাকা record গুনে বসানো।
  - `meta.json`-এর ৪৯টি নাম `chapters.json`-এর সঙ্গে সামঞ্জস্যপূর্ণ করা।
  - `meta.json.totalHadith` = ৩,৯৯৮ এবং `generatedAt` = 2026-12-08।
- **যাচাই:** ৪৯টি entry, কোনো zero count নেই, chapter count-এর যোগফল ৩,৯৯৮; `meta.json`-এ কোনো “Book N” placeholder নেই।
- **সীমা:** Bengali chapter title-গুলো English title-এর অর্থানুগ নামকরণ; এগুলো কোনো প্রকাশিত বাংলা অনুবাদ থেকে উদ্ধৃত নয়।
- `chapters.json`: 
- `meta.json`: 

### 3.4 T-03 — Service worker cache

- **ফাইল:** `sw.js`
- **পরিবর্তন:** cache version `quranix-v2.0.226` থেকে `quranix-v2.0.227`।
- **কারণ:** Tirmidhi chapter data ও metadata update-এর পর পুরোনো cached content invalid করা।

### 3.5 বর্তমান unresolved data scope

Tirmidhi collection-এ ১২৯টি issue-flagged record, ৭৪টি Arabic-empty record এবং Bengali fallback/pending ও auto-filled provenance marker-যুক্ত record রয়েছে। এগুলো পৃথক data-quality signal; কোনো একটি signal-কে একা পাঠ ভুল হওয়ার প্রমাণ ধরা যাবে না। নির্দিষ্ট record-এর Arabic, sanad, Bengali/English translation বা grading সংশোধিত বলে দাবি করার আগে authoritative record-level source প্রয়োজন। Pending verification-এর কাজের তালিকা একমাত্র docs/IMPLEMENTATION-ROADMAP.md-এর Part D-এ থাকবে.

### 3.6 প্রাথমিক অডিটে সংশোধনযোগ্য ভুল নোট

- আগের প্রাথমিক বার্তায় বলা হয়েছিল 2298 → Chapter 35, 2795 → Chapter 43, 3723 → Chapter 49। তৃতীয় সিদ্ধান্তটি ভুল; Sunnah.com-এর নির্দিষ্ট page-এ 3723 = Book 47 / Hadith 325। তাই 3723 স্থানান্তর করা হয়নি।
- আগের প্রাথমিক বার্তায় chapter title mismatch-এর সীমা/ক্রম যথাযথভাবে নির্দিষ্ট করা হয়নি। সংশোধিত title mapping এখন collection index-এর সঙ্গে মিলিয়ে করা হয়েছে।
- আগের প্রাথমিক বার্তায় ১০২টি schema issue বলা হয়েছিল; পূর্ণ chapter scan-এ ১২৯টি issue-flagged record পাওয়া গেছে। ১০২ সংখ্যাটি বাতিল।
- এই section-এর record count ও file state 2026-12-08-এর main branch যাচাইয়ের ভিত্তিতে লেখা।



### 3.7 Hadith 3723-এর যাচাইকৃত চূড়ান্ত অবস্থান

- **কারণ:** Sunnah.com-এর নির্দিষ্ট Hadith 3723 page-এ In-book reference = Book 47 / Hadith 325। তাই `chapter-49.js` / Book 49 / Hadith 120-এ স্থানান্তরটি ভুল ছিল।
- **করা correction:** রেকর্ডটি `chapter-49.js` থেকে `chapter-47.js`-এ ফিরিয়ে আনা হয়েছে; `chapter=47` এবং `reference={chapter:47, hadith:325}` পুনঃস্থাপন।
- **চূড়ান্ত count:** Chapter 47 = 424; Chapter 49 = 351; collection total = 3,998।
- **Source evidence:** https://sunnah.com/tirmidhi:3723 — In-book reference: Book 47 / Hadith 325.


### 3.8 দ্বিতীয় ধাপ — পাঠ-সমস্যার record-level তালিকা (প্রাথমিক scan)

- **Scan date:** 2026-12-08
- **Scope:** ৪৯টি chapter file; issue metadata, blank Arabic field এবং `bn_source`/`en_source` provenance marker।
- **ফল:** ৩১টি chapter-এ ১২৯টি issue-flagged record; ৭৬টি record-এ Arabic field ফাঁকা; ৩৬টি record-এ Bengali source marker “Fallback from EN / BN translation pending”।
- “Auto-filled” provenance marker-যুক্ত record-গুলোর ক্ষেত্রেও পাঠ সত্যিই একই হাদিসের কি না তা source-level যাচাই বাকি। শুধু marker দেখে text মুছে ফেলা বা duplicate ধরে বাদ দেওয়া হয়নি।
- **গুরুত্বপূর্ণ:** issue-flag count, blank Arabic count এবং fallback translation count আলাদা পরিমাপ; এগুলো যোগ করে মোট সমস্যা গণনা করা যাবে না।

| Chapter | Issue-flagged hadith numbers |
|---:|---|
| 2 | 182, 391, 391.2, 405 |
| 3 | 455, 457, 458 |
| 4 | 529 |
| 9 | 815.2, 824, 893, 924, 945 |
| 10 | 971 |
| 11 | 1114.2 |
| 13 | 1185, 1185.2 |
| 14 | 1205, 1208, 1209, 1219, 1225, 1255, 1258, 1301, 1317 |
| 15 | 1322, 1365 |
| 16 | 1395, 1420 |
| 17 | 1424, 1424.2, 1425.2, 1433.2, 1433.3, 1438, 1455 |
| 18 | 1465, 1471, 1477, 1480, 1484, 1491, 1492 |
| 19 | 1497, 1498, 1500, 1515, 1522 |
| 20 | 1526, 1537 |
| 21 | 1553, 1554, 1558, 1560, 1561, 1561.2, 1562, 1565, 1579, 1599, 1617, 1618 |
| 22 | 1637 |
| 23 | 1705, 1709, 1711 |
| 24 | 1756, 1757, 1767, 1770, 1781 |
| 25 | 1794, 1820, 1825, 1851, 1858 |
| 26 | 1884, 1884.2 |
| 27 | 1904, 1904.2, 1904.3 |
| 28 | 2048, 2065, 2089 |
| 31 | 2129 |
| 35 | 2302.2 |
| 36 | 2350, 2392 |
| 37 | 2522 |
| 43 | 2741.2, 2741.3, 2743, 2743.2, 2743.3, 2743.4, 2780.2, 2783.2, 2787.2, 2811, 2811.2, 2846.2, 2855.2, 2856.2 |
| 44 | 2868.2 |
| 47 | 2953, 2953.2, 3011.2, 3015.2, 3367, 3368 |
| 48 | 3604, 3604.02, 3604.03, 3604.04, 3604.05, 3604.06, 3604.07, 3604.08, 3604.09, 3604.1 |
| 49 | 3717, 3729, 3730, 3758, 3759, 3799, 3875, 3949 |

**Unresolved audit inventory:** উপরের তালিকায় issue-flagged record-এর hadith number সংরক্ষিত আছে। Arabic-empty field, Bengali fallback/pending marker, auto-filled translation এবং schema flag আলাদা data-quality শ্রেণি। কোনো অনুবাদ বা আরবি পাঠকে নির্দিষ্ট authoritative source ছাড়া সংশোধিত বলে গণ্য করা যাবে না। এই record-গুলোর করণীয় pending list-এ থাকবে.


## 0.1 2026-12-16 — Chapter metadata freshness recheck

বর্তমান `main` branch-এর ছয়টি collection-এর `meta.json` ও `chapters.json` পুনরায় তুলনা করা হয়েছে। সব collection-এ chapter entry সংখ্যা, ID, English/Bengali title এবং chapter `hadith_count`-এর যোগফল `meta.json.totalHadith`-এর সঙ্গে মিলে। কোনো metadata-name mismatch পাওয়া যায়নি।

| Collection | `generatedAt` | Chapters | Records | Count/title consistency |
|---|---|---:|---:|---|
| Abu Dawud | 2026-12-01 | 43 | 5,274 | Pass |
| Bukhari | 2026-12-01 | 98 | 7,589 | Pass |
| Ibn Majah | 2026-05-13 | 38 | 4,343 | Pass |
| Sahih Muslim | 2026-05-13 | 57 | 7,360 | Pass |
| Nasai | 2026-05-13 | 52 | 5,765 | Pass |
| Tirmidhi | 2026-12-08 | 49 | 3,998 | Pass |

`generatedAt`-কে source metadata তৈরির তারিখ হিসেবে অক্ষুণ্ণ রাখা হয়েছে; 2026-12-16-এর audit date দিয়ে এটি প্রতিস্থাপন করা হয়নি, কারণ বর্তমান যাচাই metadata-র মূল source regeneration নয়। এই audit কেবল বর্তমান repository-র chapter mapping ও count consistency নিশ্চিত করে; মূল source-এর সর্বশেষ সংস্করণে content freshness নিশ্চিত করে না।


## 0.2 — Consolidated record-level scan findings

দুটি machine-generated scan inventory-এর গুরুত্বপূর্ণ ফল নিচে সংরক্ষণ করা হলো। Raw TSV ফাইলগুলো review summary-তে প্রয়োজনীয় তথ্য স্থানান্তরের পর repository থেকে সরানো হয়েছে। এই scan-গুলো record শনাক্ত ও manual review queue তৈরির সহায়ক; authoritative source verification বা text correction-এর প্রমাণ নয়।

**Arabic-empty inventory — 174 records**
- Bukhari: 9
- Ibn Majah: 5
- Nasai: 86
- Tirmidhi: 74

**Schema-flagged inventory — 314 records**
- Bukhari: 63
- Ibn Majah: 10
- Nasai: 112
- Tirmidhi: 129

পুরোনো scan-এর heuristic class breakdown (`MIXED` 173, `LIKELY_FALSE_POSITIVE(text present)` 140, `REAL_MISSING` 1) চূড়ান্ত classification হিসেবে গ্রহণযোগ্য নয়। ওই heuristic non-empty placeholder/fallback text-কে প্রকৃত পাঠ হিসেবে ধরে ফেলতে পারে; তাই 140-কে false positive বলা প্রত্যাহার করা হলো।

**2026-12-16 source-field triage**
- বর্তমান main branch-এর Bukhari, Ibn Majah, Nasai ও Tirmidhi-র ২৩৭টি chapter file parse করে সব `text_schema_issues` record পুনরায় দেখা হয়েছে। মোট ৩১৩টি flagged record পাওয়া গেছে; report-এর aggregate total-এর সঙ্গে মিলে।
- সব flagged record-এ `TEXT_EMPTY` issue আছে। Flag-এর language field-কে actual `ar`/`bn`/`en` value এবং সংশ্লিষ্ট `*_source` provenance marker থেকে আলাদা করে পড়তে হবে।
- ১৭৩টি record-এর Arabic field ফাঁকা: Bukhari ৯, Ibn Majah ৪, Nasai ৮৬, Tirmidhi ৭৪।
- Nasai chapter 0-তে hadith 3857–3938 পর্যন্ত ৮২টি ধারাবাহিক record-এ Arabic ফাঁকা; Bengali ও English field-এ যথাক্রমে `[অনুবাদ পাওয়া যায়নি - রেফারেন্স দেখুন]` এবং `[Translation not available - see Arabic and reference]` placeholder আছে; উভয় source marker-এ `Missing - Needs manual fill`। এগুলো প্রকৃত missing-text record, false positive নয়।
- ওই ৮২টি record-এর Sunnah.com source sequence হলো [Sunan an-Nasa'i, Book 35b](https://sunnah.com/nasai/35b)। বর্তমান local record-এ `reference.chapter=0`, `reference.hadith=0` এবং `source_sections`-এ section `0`; তাই source text বসানোর আগে Book 35b mapping ও chapter model ঠিক করতে হবে।
- বাকি Arabic-empty record এবং Bengali/English fallback/auto-filled record-গুলো source provenance অনুযায়ী unresolved রাখা হয়েছে। `Fallback from EN`, `Auto-filled from previous hadith` বা placeholder থাকা মানে original source language অনুপস্থিত; শুধু display field non-empty দেখে issue flag সরানো যাবে না।
- এই triage কোনো hadith matn, translation, sanad, grading বা reference পরিবর্তন করেনি। ৩১৩টি record-এর source-level text verification ও correction পরের task-এ থাকবে।

**Scan-count reconciliation note**

এই consolidated TSV inventory-তে schema-flagged row ছিল 314টি (Bukhari 63, Ibn Majah 10, Nasai 112, Tirmidhi 129)। একই repository-র পরবর্তী 2026-12-15 record-level source baseline-এ `text_schema_issues`-যুক্ত record 313টি (Bukhari 62, Ibn Majah 10, Nasai 112, Tirmidhi 129) পাওয়া গেছে। দুই ফলের মধ্যে ১টি record-এর পার্থক্য এখনো reconcile করা হয়নি। তাই 314 ও 313-কে একই scan-এর সমতুল্য সংখ্যা বলা যাবে না; নতুন row-level scan করে Bukhari-র ১টি record শনাক্ত ও পার্থক্যের কারণ যাচাই করতে হবে।

**ব্যাখ্যার সীমা ও পরবর্তী যাচাই**
- 174 Arabic-empty row এবং 314 schema-flagged row আলাদা scan; একই record দুই scan-এ থাকতে পারে। যোগ করে unique issue count বলা যাবে না।
- `LIKELY_FALSE_POSITIVE` মানে schema flag থাকা সত্ত্বেও অন্তত সংশ্লিষ্ট text field-এ content পাওয়া গেছে; পুরো record source-verified—এমন নয়।
- `MIXED` শ্রেণিতে এক বা একাধিক language field empty হতে পারে; প্রতিটি language আলাদা করে যাচাই করতে হবে।
- Record শনাক্তের key: collection, chapter, hadith number ও local index। Text, sanad, grading বা reference কেবল authoritative record-level source মিলিয়ে পরিবর্তন করা যাবে।
- ভবিষ্যৎ scan-এ scan date, script/criteria ও row count নথিভুক্ত করতে হবে; নতুন ফল পুরোনো audit evidence-এর অর্থ নষ্ট করে overwrite করা যাবে না।

Record-level verification ও প্রয়োজনীয় correction-এর pending কাজ `docs/IMPLEMENTATION-ROADMAP.md`-এর Part D-তে থাকবে।


---

## 4. 2026-12-16 — Schema-count reconciliation and Ibn Majah 1928 Arabic restoration

### 4.1 — Bukhari schema-flag count recheck

- পুরোনো schema-flagged TSV-তে Bukhari-র ৬৩টি row ছিল; key (chapter, hadith number, local index) ধরে সব ৬৩টি row বর্তমান data/hadith/bukhari/chapter-*.js-এ পুনরায় পরীক্ষা করা হয়েছে।
- ৬৩টি row-ই বর্তমান source file-এ একই record এবং non-empty text_schema_issues হিসেবে পাওয়া গেছে; duplicate key বা পুরোনো row হারিয়ে যাওয়ার প্রমাণ পাওয়া যায়নি।
- ফলে 2026-12-15 report-এর Bukhari count ৬২ undercount ছিল; সঠিক pre-correction count ৬৩।

### 4.2 — Ibn Majah 1928

- **Record:** Ibn Majah, chapter 9, hadith 1928, local index 83 / in-book Hadith 84।
- **আগের অবস্থা:** Arabic field empty; Bengali ও English field present; text_schema_issues-এ TEXT_EMPTY / ara ছিল। পুরোনো TSV classification ছিল REAL_MISSING।
- **Source verification:** Sunnah.com, [Sunan Ibn Majah 1928](https://sunnah.com/ibnmajah:1928), Book 9, Hadith 84। Source-এর Arabic matn ও sanad বর্তমান record-এর Bengali/English অর্থ এবং in-book reference-এর সঙ্গে মিলে।
- **করা পরিবর্তন:** Arabic field source text দিয়ে পূরণ; সংশ্লিষ্ট TEXT_EMPTY flag সরানো। Bengali, English, sanad, grading, chapter ও reference অপরিবর্তিত।
- **Verification status:** Arabic text source-verified; এই record-এর grading বা translation নতুন করে যাচাই করা হয়নি।

### 4.3 — Updated counts after correction

| Collection | Arabic-empty | Schema-flagged |
|---|---:|---:|
| Bukhari | 9 | 63 |
| Ibn Majah | 4 | 9 |
| Nasai | 86 | 112 |
| Tirmidhi | 74 | 129 |
| **Total** | **173** | **313** |

- পুরোনো TSV-এর schema-flagged total ৩১৪ ছিল; তার একমাত্র REAL_MISSING row (Ibn Majah 1928) সংশোধনের পর current total ৩১৩।
- 2026-12-15 report-এ Bukhari ৬২ / Ibn Majah ১০ distribution ভুল ছিল; current corrected distribution Bukhari ৬৩ / Ibn Majah ৯। Aggregate ৩১৩ এখন correction-এর পরে, আগের ভুল distribution-এর কারণে নয়।
- পুরোনো TSV-এর class breakdown থেকে ১টি REAL_MISSING row বাদ গেছে; অবশিষ্ট ১৭৩টি MIXED এবং ১৪০টি LIKELY_FALSE_POSITIVE(text present) এখনও row-level review চায়। Flagged records-এর পূর্ণ language-wise review শেষ হয়নি।


### 4.4 — 2026-12-16 flagged-record source-field triage

- সব ২৩৭টি সংশ্লিষ্ট chapter file থেকে ৩১৩টি flagged record শনাক্ত ও field-presence/provenance অনুযায়ী triage করা হয়েছে। Aggregate count report-এর সঙ্গে মিলে।
- পুরোনো `LIKELY_FALSE_POSITIVE(text present)` শ্রেণি প্রত্যাহার: non-empty field fallback, auto-fill বা placeholder হতে পারে; এটি source text উপস্থিত থাকার প্রমাণ নয়।
- Nasai 3857–3938-এর ৮২টি record Chapter 36 (`The Book of Agriculture`)-এ স্থানান্তরিত; chapter-0 mapping আর প্রযোজ্য নয়।
- মোট Arabic-empty 173; উপরোক্ত 82 বাদে আরও 91টি Arabic-empty record আলাদা source verification চায়।
- অন্য flagged record-এ fallback/auto-filled text থাকলেও original source language অনুপস্থিত থাকতে পারে। তাই `text_schema_issues` flag রাখা হয়েছে; কোনো flag কেবল non-empty display text দেখে সরানো হয়নি।
- **সীমা:** এই triage metadata ও text-field status যাচাই; ৩১৩টি record-এর প্রতিটি matn/translation authoritative source-এর সঙ্গে মিলিয়ে দেখা সম্পন্ন হয়নি। সেই কাজ Pending Task #27-এ থাকবে।

### 4.5 — Nasai 3857–3938: Arabic ও Bengali text restoration

- **Coverage:** Chapter 36 (`The Book of Agriculture` / Sunnah.com Book 35b), ৮২টি record; hadith number 3857–3938।
- **Source:** [Kafelanetwork Hadith API — Al-Nasai Chapter 34](https://github.com/kafelanetwork/hadith-api/blob/main/Al-Nasai/Chapter/34.json)। API-র chapter label স্থানীয় chapter numbering থেকে আলাদা; তাই `hadith_id` দিয়ে record matching করা হয়েছে, chapter label দিয়ে নয়। সব ৮২টি ID স্থানীয় `hadithnumber`-এর সঙ্গে এক-একভাবে মিলে।
- **করা পরিবর্তন:** ৮২টি record-এর Arabic (`ar`) ও Bengali (`bn`) field পূরণ; `ar_source` ও `bn_source` provenance যোগ; Bengali `TEXT_EMPTY` issue সরানো।
- **অপরিবর্তিত:** Hadith number, Arabic number, internal chapter/reference, grades এবং অন্যান্য metadata অপরিবর্তিত। Source API-র grade label স্থানীয় grading-এর সঙ্গে একরকম নয়; তাই grading import করা হয়নি।
- **এখনো বাকি:** ৮২টির মধ্যে ৭টি English text আগে থেকেই Sunnah.com source থেকে পাওয়া ছিল; বাকি ৭৫টির English translation অনুপস্থিত। Placeholder-কে অনুবাদ হিসেবে দেখানো হয়নি; `eng` issue রাখা হয়েছে।
- **Validation:** Source record ৮২; unique ID ৮২; missing/extra ID শূন্য; Arabic empty শূন্য; Bengali empty শূন্য; remaining issues: eng=75.

## 4. Phase 1/6 — Sunan Abu Dawud (2026-12-16)

- **Scope:** ৪৩টি chapter file, ৫,২৭৪টি record; current report-এর collection-level integrity figures পুনঃপরীক্ষা।
- **Baseline:** Arabic-empty ০; text_schema_issues-যুক্ত record ০। Hadith 4552-এর false-positive flag আগে থেকেই অপসারিত ছিল; record text অপরিবর্তিত।
- **Hadith 285:** Arabic ও Bengali পাঠ HadithBD-এর Islamic Foundation edition-এর নির্দিষ্ট record-এর সঙ্গে মিলিয়ে দেখা হয়েছে। bn_source-এ নির্দিষ্ট source reference যোগ করা হয়েছে। Bengali text পরিবর্তন করা হয়নি। Source: https://www.hadithbd.com/hadith/link/?id=16708
- **Hadith 300:** সংক্ষিপ্ত Bengali matn ও পরবর্তী Abu Dawud commentary HadithBD-এর Al-Albani Academy record-এর সঙ্গে মিলিয়ে দেখা হয়েছে। bn_source-এ নির্দিষ্ট source reference যোগ করা হয়েছে। Bengali text পরিবর্তন করা হয়নি। Source: https://www.hadithbd.com/hadith/abu-dawud/300
- **Hadith 285-এর grading:** Quranix-এ একাধিক grader-এর ভিন্ন/স্বতন্ত্র মূল্যায়ন রাখা হয়েছে; HadithBD page-এর grade এককভাবে বসিয়ে অন্য grading মুছে ফেলা হয়নি।
- **যাচাইয়ের সীমা:** এই phase-এ collection-wide blank/flag scan এবং audit note-এ আগে চিহ্নিত দুই record-এর source-level review হয়েছে। ৫,২৭৪টি record-এর প্রতিটি শব্দের অনুবাদ/সনদ আলাদা করে সম্পূর্ণ proofread করা হয়নি; তাই সেটিকে দাবি করা হচ্ছে না।
- **ফল:** Abu Dawud-এর identified data-quality issue-গুলোর মধ্যে 285 ও 300-এর Bengali source provenance নথিভুক্ত; কোনো hadith text, sanad, grade বা reference পরিবর্তন করা হয়নি।


## 4.6 — Bukhari: source-verified corrections (2026-12-16)

- **Scope:** Chapter 0-এর চারটি Arabic-empty record source-checked; hadith 5710, 5711, 5774 ও 6174।
- **5710 ও 5711:** HadithBD Tawheed Publication-এর নির্দিষ্ট record-এ 5709–5711 একই মূল বর্ণনার অন্তর্ভুক্ত বলে Arabic matn মিলিয়ে ar পূরণ; ar_source যোগ। Bengali/English text ও তাদের provenance/flags অপরিবর্তিত, কারণ পৃথক record-এ পূর্ণ অনুবাদ-সামঞ্জস্য নিশ্চিত করা হয়নি।
- **5774:** HadithBD-এর নির্দিষ্ট 5774 page-এ Arabic, Bengali ও English পাঠ মিলিয়ে দেখা হয়। আগের Bengali/English field-এ 5773-এর দীর্ঘ বর্ণনা auto-filled ছিল; তা 5774-এর স্বতন্ত্র “রোগাক্রান্ত উটকে সুস্থ উটের সঙ্গে মেশানো নয়” বর্ণনা দিয়ে প্রতিস্থাপন করা হয়েছে। তিন ভাষার source marker যোগ এবং এই record-এর schema issue সরানো হয়েছে।
- **6174:** Dar al-Hadith-এর নির্দিষ্ট 6174 record-এর সঙ্গে Arabic matn মিলিয়ে ar পূরণ ও ar_source যোগ। Bengali field অপরিবর্তিত; English field auto-filled/combined হওয়ায় তার eng flag রাখা হয়েছে।
- **পরিবর্তিত:** কেবল hadith 5710, 5711, 5774 ও 6174-এর text/provenance/issue metadata। Chapter/reference mapping, record count, grades ও sanad metadata অপরিবর্তিত।
- **Sources:** https://www.hadithbd.com/hadith/bukhari/5710 ; https://www.hadithbd.com/hadith/bukhari/5774 ; https://daralhadith.net/hadiths/bukhari/6174
- **Post-correction count:** Bukhari Arabic-empty ৯ → ৫; schema-flagged ৬৩ → ৬২। ছয় collection মিলিয়ে Arabic-empty ১৭৩ → ১৬৯ এবং schema-flagged ৩১৩ → ৩১২।
- **সীমা:** এটি Bukhari collection-এর পূর্ণ word-by-word verification নয়। বাকি পাঁচটি Arabic-empty record এবং বাকি ৬২টি flagged record-এর source verification বাকি; তাই Phase 2 সম্পূর্ণ ঘোষণা করা হয়নি।


## 4.7 — Bukhari: remaining Arabic gaps and mismatched translations (2026-12-16)

- Source matching was done by matn, not blindly by local hadithnumber. Quranix's local IDs differ from the reference numbering on some external editions; each source was matched against the existing Bengali/English matn before restoration.
- 5712 (chapter 76): Arabic restored from Dar al-Hadith 5712; English field previously contained the unrelated truffles narration (Bukhari 5708), so replaced with the medicine narration matching the Bengali matn. Arabic/English source markers added.
- 5775 (chapter 76): Arabic restored from Sunnah.com 5772; existing Bengali and English both match the Ibn Umar narration about omens in three things. Their existing flags retained for separate review.
- 6074 (chapter 0): Arabic restored from Maktabah As-Sunnah 6075; existing Bengali/English are the Aisha–Ibn al-Zubayr vow narration. Their existing flags retained.
- 6075 (chapter 78): Arabic restored from Sunnah.com 6072; existing Bengali/English are the Anas narration about a Medinan slave-woman taking the Prophet's hand. Their existing flags retained.
- 6175 (chapter 78): Arabic restored from Islamic Urdu Books 6175; English previously contained the unrelated Ibn Abbas “Ad-Dukh” exchange, so replaced with the Dajjal-sermon text matching the Bengali matn. Arabic/English source markers added.
- 6174 (chapter 0): Previous Arabic restoration is confirmed against Dar al-Hadith 6174; it is the Ibn Umar/Ubayy ibn Ka'b garden narration. Its English issue remains because the field combines more than one narration.
- Sources: https://daralhadith.net/hadiths/bukhari/5712 ; https://sunnah.com/bukhari/76/86 ; https://hadith.maktabahmorba.com/Sahih-Bukhari/hadith/6075 ; https://sunnah.com/bukhari/78/102 ; https://en.islamicurdubooks.com/hadith/hadith-.php?bookid=1&hadith_number=6175 ; https://daralhadith.net/hadiths/bukhari/6174
- Result: Bukhari Arabic-empty ৫ → ০. Two records (5712, 6175) also had unrelated English text corrected and their eng issue removed. Three other records retain their Bengali/English flags; they were not cleared just because Arabic was restored.
- Scope limitation: This is source-level correction of the five remaining Arabic-empty records plus two obvious English mismatches. It is not a complete word-by-word review of all 7,589 Bukhari records or all remaining flagged translations.


## 4.8 — Bukhari: Bengali fallback translations replaced (2026-12-16)

- A fresh raw scan of all 98 chapter files found 61 records with non-empty `text_schema_issues`; this differs by one from the previous report snapshot (60), so the old count was stale.
- Hadith 183 (chapter 4): the Bengali field was not an empty string; it contained an English fallback prefixed `[BN অনুবাদ প্রক্রিয়াধীন]`. Replaced it with the Bengali translation published for Sahih al-Bukhari 183 by HadithBD. Removed the `TEXT_EMPTY` Bengali flag and replaced fallback provenance with the exact Bengali source.
- Hadith 221 (chapter 4): verified the concise Bengali “অনুরূপ হাদীস” wording against HadithBD 221 and its underlying Arabic matn; replaced stale auto-fill provenance with the exact source and removed the Bengali `TEXT_EMPTY` flag. The concise wording is intentional because the source itself refers back to hadith 219.
- Sources: https://www.hadithbd.com/hadith/bukhari/183 ; https://www.hadithbd.com/hadith/bukhari/221
- Result: Bukhari schema-flagged records 61 → 59; six-collection total 310 → 309. Other flagged records remain open; no claim of full translation verification.


## 4.9 — Bukhari 402.2: secondary-chain Bengali fallback corrected (2026-12-16)

- **Record:** Chapter 8, hadith 402.2 (reference Book 8, Hadith 54).
- **Problem:** The Bengali field duplicated the preceding hadith's full matn and carried `bn_source: Auto-filled from previous hadith #402`. This record's Arabic is a secondary isnad ending `بِهَذَا` (“with this / likewise”); it does not introduce a new matn.
- **Source check:** HadithBD's Sahih al-Bukhari 402 page presents the secondary chain with the same narration; independent indexed translation at Kuran-index explicitly renders the variant as “Narrated Anas: as above.” Sources: https://www.hadithbd.com/hadith/bukhari/402 ; https://www.kuran-index.com/en/hadith/bukhari/402
- **Correction:** Bengali text changed to `অনুরূপ।`; provenance now identifies the HadithBD record and its secondary-chain context. Removed the Bengali `TEXT_EMPTY` flag. Arabic, English, sanad, grading, chapter/reference and hadith numbering were not changed.
- **Result:** Bukhari schema-flagged records 59 → 58; six-collection total 309 → 308. This is a record-level source correction, not completion of Bukhari's remaining flagged translations.


## 4.10 — Bukhari 5710–5711: repeated-matn fallback verified (2026-12-16)

- **Records:** Chapter 0, hadith 5710 and 5711.
- **Problem:** Both records carried Bengali/English text auto-filled from earlier records, including an unrelated continuation about forced medicine in the mouth. Their Arabic matn is the concise report that Abu Bakr kissed the Prophet ﷺ after his death.
- **Source check:** HadithBD's Tawheed Publication entries 5710 and 5711 present the same Bengali and English matn for the grouped narration 5709–5711. The Arabic matn in both Quranix records matches that report. Source: https://www.hadithbd.com/hadith/bukhari/5710 and https://www.hadithbd.com/hadith/bukhari/5711
- **Correction:** Replaced both fallback Bengali/English fields with the source-matched text; updated bn_source/en_source; removed the four stale TEXT_EMPTY language flags across the two records. Arabic, sanad, grades, numbering and references were not changed.
- **Result:** Bukhari schema-flagged records 58 → 56; six-collection total 308 → 306. Other flags remain open; this is not completion of Bukhari Phase 2.


## 4.11 — Bukhari 6074: grouped Bengali/English matn provenance verified (2026-12-16)

- **Record:** Chapter 0, hadith 6074.
- **Problem:** Bengali and English fields were auto-filled from the preceding record, so their provenance was not reliable even though the displayed matn appeared to match.
- **Source check:** HadithBD's Tawheed Publication entry 6074 explicitly groups the narration as 6073–6074–6075 and provides the same Bengali and English matn found in Quranix 6074. Source: https://www.hadithbd.com/hadith/bukhari/6074
- **Correction:** Kept the matching Bengali/English wording, replaced both auto-fill provenance markers with the exact grouped source, and removed the two stale TEXT_EMPTY flags. Arabic, sanad, grades, numbering and references were not changed.
- **Result:** Bukhari schema-flagged records 56 → 55; six-collection total 306 → 305. Other flagged records remain open.


## 4.12 — Bukhari 6174: unrelated English fallback replaced (2026-12-16)

- **Record:** Chapter 0, hadith 6174.
- **Problem:** The English field began with the separate Ibn Sayyad encounter narration from hadith 6173 and appended the later garden episode; its provenance explicitly said it was auto-filled from 6173. This did not match the concise Arabic matn and Bengali translation in record 6174.
- **Source check:** HadithBD's Tawheed Publication entry 6174 gives the same garden episode as the Arabic and Bengali text: the Prophet ﷺ and Ubayy ibn Ka'b visit Ibn Sayyad's garden; Ibn Sayyad's mother calls out, causing him to stop murmuring. Source: https://www.hadithbd.com/hadith/bukhari/6174
- **Correction:** Replaced the unrelated/combined English fallback with an English rendering of the source-matched 6174 matn; updated en_source and removed the stale English TEXT_EMPTY issue. Arabic and Bengali, sanad, grades, numbering and references were not changed.
- **Result:** Bukhari schema-flagged records 55 → 54; six-collection total 305 → 304 (subject to a fresh full-repository scan).


## 4.13 — Bukhari Chapter 10: three Bengali fallback/provenance corrections (2026-12-16)

- **Records:** Chapter 10, hadith 690.2, 774.2 and 875.
- **690.2:** The Arabic is a secondary chain report ending `نَحْوَهُ بِهَذَا` (“similarly, with this wording”). The Bengali field had duplicated the preceding full hadith and its provenance explicitly said it was auto-filled from 690. Replaced it with the concise Bengali cross-reference `অনুরূপ বর্ণনা।`, matching the secondary-chain structure shown on HadithBD 690. Source: https://www.hadithbd.com/hadith/bukhari/690
- **774.2:** The Arabic matn is the Anas report about an Ansari imam at Quba who regularly recited Surah al-Ikhlas and the Prophet ﷺ telling him that his love of the surah would admit him to Paradise. The Bengali field was an English fallback, not a Bengali translation. Replaced it with a Bengali translation checked against the Arabic and the matching English narration (Sunnah.com Bukhari 774b); the similar Anas report is also found in Jami' at-Tirmidhi 2901. Source: https://sunnah.com/bukhari:774b
- **875:** The Bengali field was an English fallback. Replaced it with the Bengali rendering published for the matching Arabic matn in HadithBD's Tawheed Publication entry 875. Source: https://www.hadithbd.com/hadith/bukhari/875
- **Validation:** All three records retain their Arabic, English, sanad/grade metadata, numbering and references. Updated `bn_source` for each and removed only the corresponding stale Bengali `TEXT_EMPTY` issue. Chapter 10 flagged records 3 → 0.
- **Scope:** This corrects these three records only; other chapters still require source-level review.


## 4.14 — Bukhari Chapters 19, 21, 22, 23 and 30: seven Bengali fallback/secondary-chain fixes (2026-12-16)

- **1132.2 (Chapter 19):** The Arabic is the additional report from al-Ash'ath that the Prophet ﷺ would rise for prayer on hearing a cock crow. Replaced the English fallback in Bengali with the matching Bengali rendering from HadithBD 1132. Source: https://www.hadithbd.com/hadith/bukhari/1132
- **1199.2 (Chapter 21):** The Arabic is a secondary chain from ‘Abdullah ending with `نَحْوَهُ` (“similarly”). The Bengali field had been auto-filled with the full preceding narration. Replaced it with `অনুরূপ বর্ণনা।`, matching the secondary-report structure on HadithBD 1199. Source: https://www.hadithbd.com/hadith/bukhari/1199
- **1228.2 (Chapter 22):** Replaced the English fallback with the Bengali rendering of Salama ibn ‘Alqama's question to Muhammad ibn Sirin about tashahhud after the prostrations of forgetfulness; source-checked against HadithBD 1228. Source: https://www.hadithbd.com/hadith/bukhari/1228
- **1246 (Chapter 23):** Replaced the English fallback with the Bengali translation of the report about Zayd, Ja'far and ‘Abdullah ibn Rawahah being martyred while carrying the flag, and Khalid ibn al-Walid subsequently leading to victory. Source: https://www.hadithbd.com/hadith/bukhari/1246
- **1390.2 and 1390.3 (Chapter 23):** Replaced English fallbacks with the two source-matched Bengali reports: Sufyan al-Tammar's description of the Prophet's grave, and ‘Urwa's clarification that the foot exposed during repairs was ‘Umar's, not the Prophet's. Both are separately represented in HadithBD 1390. Source: https://www.hadithbd.com/hadith/bukhari/1390
- **1956 (Chapter 30):** Replaced the English fallback with the Bengali translation of the travel/fasting report about preparing sawiq after sunset and the onset of night. Source: https://www.hadithbd.com/hadith/bukhari/1956
- **Validation:** Updated Bengali provenance on all seven records and removed only their stale Bengali `TEXT_EMPTY` issues. Arabic, English, sanad, grades, numbering and references were not changed. Across the five scanned chapters, these seven flagged records are now cleared.


## 4.15 — Bukhari Chapters 34, 35 and 45: six Bengali fallback/secondary-chain fixes (2026-12-16)

- **2126 (Chapter 34):** Replaced the English fallback with the Bengali translation published for the matching Arabic matn in HadithBD 2126: food bought for resale must first be fully taken into possession. Source: https://www.hadithbd.com/hadith/bukhari/2126
- **2214.2 (Chapter 34):** The Arabic is a set of variant-chain notes on the preceding Shuf'ah report, not a second full matn. Replaced the auto-filled full Bengali text with a concise rendering of the variants attributed to Mussaddad, Hisham, ‘Abd al-Razzaq and ‘Abd al-Rahman ibn Ishaq. Source: https://www.hadithbd.com/hadith/bukhari/2214
- **2239.2 (Chapter 35):** Replaced the duplicated full Bengali matn with the secondary-chain note that Ibn Abi Najih's version mentions a known measure and weight. Source: https://www.hadithbd.com/hadith/bukhari/2239
- **2240.2 (Chapter 35):** Replaced the duplicated full Bengali matn with the variant wording: advance payment should be for a known measure and a known term. Source: https://www.hadithbd.com/hadith/bukhari/2239
- **2245 (Chapter 35):** Replaced the auto-filled full text with the specific variant-chain notes: wheat and barley; an additional mention of oil; and another version mentioning wheat, barley and dried grapes. Source: https://www.hadithbd.com/hadith/bukhari/2245
- **2437.2 (Chapter 45):** Replaced the English fallback with the Bengali rendering of Salama's additional report: on meeting Suwaid ibn Ghafala later in Mecca, he could not recall whether the lost-property announcement period was one year or three. Source: https://www.hadithbd.com/hadith/bukhari/2437
- **Validation:** Updated `bn_source` on all six records and removed only their stale Bengali `TEXT_EMPTY` issues. Arabic, English, sanad, grades, numbering and references were not changed.


## 4.16 — Bukhari 2828: Bengali fallback replaced (2026-12-16)

- **Record:** Chapter 56, hadith 2828.
- **Problem:** Bengali field was an English fallback prefixed `[BN অনুবাদ প্রক্রিয়াধীন]`.
- **Source check and correction:** Replaced it with the Bengali text published for the matching Arabic matn in HadithBD's Tawheed Publication entry 2828: Anas reports that Abu Talha did not fast during the Prophet's lifetime because of jihad, but after the Prophet's death he was not seen leaving fast except on Eid al-Fitr and Eid al-Adha. Source: https://www.hadithbd.com/hadith/bukhari/2828
- **Validation:** Updated `bn_source` and removed only the stale Bengali `TEXT_EMPTY` issue. Arabic, English, sanad, grades, numbering and references were not changed.


## 4.17 — Bukhari Chapters 61–63: seven Bengali fallback/variant-chain corrections (2026-12-16)

- **3562 (Chapter 61):** Replaced the English fallback with the Bengali rendering of Abu Sa'id al-Khudri's report that the Prophet ﷺ was more modest than a veiled virgin. Source: https://www.hadithbd.com/hadith/bukhari/3562
- **3562.2 (Chapter 61):** The Arabic is a second route of the same report with an additional clause that the Prophet's dislike of something could be seen on his face. Replaced an unrelated auto-filled Bengali report with this concise variant translation. Source: https://www.hadithbd.com/hadith/bukhari/3562
- **3756 (Chapter 62):** Replaced the English fallback with the Bengali translation of Ibn ‘Abbas's report that the Prophet ﷺ embraced him and prayed that Allah teach him wisdom. Source: https://www.hadithbd.com/hadith/bukhari/3756
- **3756.2 (Chapter 62):** Replaced unrelated auto-filled Bengali text with the variant wording “teach him the Book,” the parallel route through Khalid, and al-Bukhari's gloss explaining “wisdom.” Source: https://www.hadithbd.com/hadith/bukhari/3756
- **3820 (Chapter 63):** Replaced the English fallback with the Bengali rendering of Gabriel's message to Khadijah (ra), including the greeting from her Lord and the glad tidings of a house in Paradise. Source: https://www.hadithbd.com/hadith/bukhari/3820
- **3840 (Chapter 63):** Replaced the English fallback with the Bengali translation of Ibn ‘Abbas's brief report quoting his father in the pre-Islamic period. Source: https://www.hadithbd.com/hadith/bukhari/3840
- **3846 (Chapter 63):** Replaced the English fallback with the Bengali translation of ‘Aishah's report about the Battle of Bu‘ath preceding the Prophet's migration to Madinah and its role in the Ansar's acceptance of Islam. Source: https://www.hadithbd.com/hadith/bukhari/3846
- **Validation:** Updated `bn_source` on all seven records and removed only their stale Bengali `TEXT_EMPTY` issues. Arabic, English, sanad, grades, numbering and references were not changed.


## 4.18 — Bukhari Chapters 77, 78 and 87: five Bengali fallback/secondary-chain corrections (2026-12-16)

- **5944 (Chapter 77):** Replaced the English fallback with the Bengali translation of Abu Hurairah's report that the evil eye is real and tattooing is prohibited. Source: https://www.hadithbd.com/hadith/bukhari/5944
- **5944.2 (Chapter 77):** The Arabic is a second report from ‘Abdullah through Umm Ya‘qub, not the previous chapter hadith that had been auto-filled into Bengali. Replaced it with a concise translation of Sufyan's source note. Source: https://www.hadithbd.com/hadith/bukhari/5944
- **6150 (Chapter 78):** Replaced the English fallback with the Bengali translation of ‘Aishah's report about Hassan ibn Thabit asking permission to respond to the pagans in verse, followed by Hisham ibn ‘Urwah's note. Matched to HadithBD Islamic Foundation 5719 (international number 6150). Source: https://www.hadithbd.com/hadith/bukhari-ifa/5719
- **6895.2 (Chapter 87):** Replaced the auto-filled Bengali text with Ibn ‘Abbas's short secondary report: he heard the Prophet ﷺ say the same as the preceding report about the blood-money equality of the little finger and thumb. Source: https://www.hadithbd.com/hadith/bukhari/6895
- **6908.2 (Chapter 87):** Replaced unrelated auto-filled Bengali text with ‘Urwah's report that al-Mughirah ibn Shu‘bah related ‘Umar's consultation with the Companions about a woman's miscarriage. Source: https://www.hadithbd.com/hadith/bukhari/6908
- **Validation:** Updated `bn_source` and removed only the stale Bengali `TEXT_EMPTY` issues on these five records. Arabic, English, sanad, grades, numbering and references were not changed.


## 4.19 — Bukhari 7050: Bengali fallback replaced (2026-12-16)

- **Record:** Chapter 92, hadith 7050.
- **Problem:** Bengali field was an English fallback prefixed `[BN অনুবাদ প্রক্রিয়াধীন]`.
- **Source check and correction:** Replaced it with the Bengali rendering of the matching Arabic matn published by HadithBD's Tawheed Publication entry 7050. The text includes Sahl ibn Sa'd's report about the Prophet ﷺ preceding the Ummah at the Hawd and Abu Sa'id's additional wording about people who changed matters after him. Source: https://www.hadithbd.com/hadith/bukhari/7050
- **Validation:** Updated `bn_source` and removed only the stale Bengali `TEXT_EMPTY` issue. Arabic, English, sanad, grades, numbering and references were not changed.


## 4.20 — Bukhari Chapters 61, 63, 64, 76 and 78: seven Bengali/provenance corrections (2026-12-16)

- **3595.2 (Chapter 61):** Replaced the duplicated full Bengali narration with the specific secondary-chain note: Muhill ibn Khalifah heard ‘Adi ibn Hatim directly; the remaining matn is as above. Source: https://www.hadithbd.com/hadith/bukhari/3595
- **3828 (Chapter 63):** Replaced the English fallback with a Bengali translation of Asma bint Abi Bakr's report about Zayd ibn ‘Amr ibn Nufayl refusing Quraysh's religion and taking responsibility for girls whom their fathers intended to kill. Matn cross-checked against Sunnah.com 3828. Source: https://sunnah.com/bukhari/63/53
- **4472 and 4473 (Chapter 64):** Replaced English fallbacks with the source-matched Bengali reports: al-Bara' participated in fifteen campaigns with the Prophet ﷺ; Buraidah participated in sixteen. Sources: https://www.hadithbd.com/hadith/bukhari/4472 and https://www.hadithbd.com/hadith/bukhari/4473
- **5775 (Chapter 76):** Arabic, Bengali and English matn describe Ibn ‘Umar's report that there is no contagion or tiyarah, and that the adverse omen is mentioned in three things: horse, woman and house. Text was retained in corrected Bengali wording; `bn_source` and `en_source` were changed from auto-filled #5772 markers to explicit source references at Sunnah.com Bukhari 76/86. Source: https://sunnah.com/bukhari/76/86
- **6075 (Chapter 78):** Arabic, Bengali and English matn describe Anas's report about a Madinan slave woman taking the Prophet ﷺ by the hand. Text was retained in source-matched Bengali wording; `bn_source` and `en_source` now identify the matching Sunnah.com passage (Bukhari 78/102, source numbering 6072), rather than the unrelated auto-fill marker. Source: https://sunnah.com/bukhari/78/102
- **Validation:** Updated provenance and cleared only the relevant stale flags. For 5775 and 6075, both Bengali and English provenance flags were cleared after matn-level matching; no text fields in English were changed. For 3595.2, 3828, 4472 and 4473 only Bengali flags were removed. Arabic, sanad, grades, numbering and references were not changed.


## 4.21 — Bukhari Chapters 63–64: five Bengali fallback/secondary-chain corrections (2026-12-16)

- **3913 (Chapter 63):** Replaced the English fallback with the Bengali text for Khabbab's short report that they migrated with the Messenger of Allah ﷺ. Source: https://www.hadithbd.com/hadith/bukhari/3913
- **3955 (Chapter 64):** Replaced the English fallback with the source-matched Bengali report that al-Bara' and Ibn ‘Umar were considered too young to participate in Badr. Source: https://www.hadithbd.com/hadith/bukhari/3955
- **3963.2 (Chapter 64):** Replaced the duplicated full Bengali report with the concise secondary-chain note that Ibn al-Muthanna narrated a similar report from Anas through Mu‘adh ibn Mu‘adh. Source: https://www.hadithbd.com/hadith/bukhari/3963
- **3994 (Chapter 64):** Replaced the English fallback with the Bengali rendering of the additional chain note: Mu‘adh ibn Rifa‘ah says the questioner was an angel, and the report identifies him as Jibril. Source: https://www.hadithbd.com/hadith/bukhari-ifa/3704 (Islamic Foundation 3704; international 3994)
- **4202 (Chapter 64):** Replaced the English fallback with a Bengali summary translation of Sahl ibn Sa‘d's report about a combatant whose apparent conduct led others to praise him, but who later took his own life; the Prophet ﷺ explained that outward appearances do not determine a person's final outcome. The translation avoids unnecessary procedural detail. Source: https://www.hadithbd.com/hadith/bukhari/4202
- **Validation:** Updated `bn_source` on all five records and removed only their stale Bengali `TEXT_EMPTY` issues. Arabic, English, sanad, grades, numbering and references were not changed.


## 4.22 — Bukhari Chapters 65, 66, 68 and 71: nine Bengali fallback/variant-chain corrections (2026-12-16)

- **4485 (Chapter 65):** Replaced the English fallback with the Bengali translation of Abu Hurairah's report about Ahl al-Kitab reciting the Torah in Hebrew and explaining it in Arabic, and the instruction not to affirm or deny their claims without evidence. Source: https://www.hadithbd.com/hadith/bukhari/4485
- **4931.2 (Chapter 65):** Replaced the English fallback with the Bengali translation of ‘Abdullah's cave report: Surat al-Mursalat was revealed, a snake appeared, and it escaped before the Companions could catch it. Source: https://www.hadithbd.com/hadith/bukhari/4931
- **5032.2 (Chapter 66):** Replaced duplicated full Bengali matn with the chain-variant notes through Jarir, Bishr and Ibn Jurayj, retaining the statement that the additional routes report the same narration. Source: https://www.hadithbd.com/hadith/bukhari/5032
- **5037.2 (Chapter 66):** Replaced the English fallback with the Bengali rendering of Hisham's additional wording about omitted verses and the corroborating routes through ‘Ali ibn Mushir and ‘Abdah. Source: https://www.hadithbd.com/hadith/bukhari/5037
- **5051.2 (Chapter 66):** Replaced the English fallback with the Bengali rendering of Abu Mas‘ud's report that reciting the last two verses of Surat al-Baqarah at night is sufficient. Source: https://www.hadithbd.com/hadith/bukhari/5051
- **5257 (Chapter 68):** Replaced the duplicated full Bengali matn with the concise variant-chain note from ‘Abdullah ibn Muhammad, corresponding to the preceding report about Umaima bint Sharahil. Source: https://www.hadithbd.com/hadith/bukhari/5257
- **5334 (Chapter 68):** Replaced the English fallback with the Bengali translation of Zainab bint Abi Salama's report about Umm Habiba's mourning after Abu Sufyan's death and the four-month-and-ten-day mourning period for a husband. Source: https://www.hadithbd.com/hadith/bukhari/5334
- **5470.2 (Chapter 71):** Replaced the duplicated full Bengali text with the concise secondary-chain note that Ibn al-Muthanna narrated the same report from Anas through Ibn ‘Awn. Source: https://www.hadithbd.com/hadith/bukhari/5470
- **5471 (Chapter 71):** Replaced the English fallback with a Bengali rendering of Salman ibn ‘Amir's report about ‘aqiqah and the related transmission variants. Source: https://www.hadithbd.com/hadith/bukhari/5471
- **Validation:** Updated `bn_source` on all nine records and removed only their stale Bengali `TEXT_EMPTY` issues. Arabic, English, sanad, grades, numbering and references were not changed.


## 4.23 — Bukhari Chapters 65 and 70: two additional Bengali fallback corrections (2026-12-16)

- **4945.2 (Chapter 65):** Replaced the English fallback with a Bengali rendering of the additional chain: Abu ‘Abd al-Rahman al-Sulami narrates from ‘Ali (ra) that they were sitting with the Prophet ﷺ, who then mentioned the preceding report. Source: https://www.hadithbd.com/hadith/bukhari/4945
- **5441.2 (Chapter 70):** Replaced the English fallback with a Bengali translation of Abu Hurairah's report that the Prophet ﷺ distributed dates among them; his share was five, four good and one dry/hard hashafa, which proved hardest for his teeth. Matn cross-checked against Sunnah.com Bukhari 5441b. Source: https://sunnah.com/bukhari:5441b
- **Validation:** Updated `bn_source` and removed only the stale Bengali `TEXT_EMPTY` issue on both records. Arabic, English, sanad, grades, numbering and references were not changed.


## 4.24 — Bukhari 3906: long Bengali fallback replaced (2026-12-16)

- **Record:** Chapter 63, hadith 3906.
- **Problem:** The Bengali field was a pending-translation fallback, while the English field contained the long report of Suraqa ibn Ju‘shum followed by ‘Urwah's account of the Prophet's arrival in Madinah.
- **Correction:** Replaced the fallback with a Bengali translation of the complete Arabic matn, covering Suraqa's encounter, the security document, the meeting with al-Zubayr's caravan, the welcome at Madinah, the stay at Banu ‘Amr ibn ‘Awf, the establishment of Quba mosque and the purchase/building of the Prophet's Mosque site. Translation was cross-checked against HadithBD and Sunnah.com. Sources: https://www.hadithbd.com/hadith/bukhari/3906 ; https://sunnah.com/bukhari/63/131
- **Validation:** Updated `bn_source` and removed the stale Bengali `TEXT_EMPTY` issue. Arabic, English, sanad, grades, numbering and references were not changed.
- **Phase note:** The chapter-by-chapter flagged-record scan and corrections across Bukhari are now complete; a final full-repository integrity scan is still required before marking the entire six-collection review complete.


## 4.25 — Nasai Chapters 1, 3, 4, 10, 12 and 13: ten Bengali/source corrections (2026-12-16)

- **125 (Chapter 1):** The record had an empty Arabic field and an English text auto-filled from #124. Replaced Arabic and English with the matching report about wiping over socks and shoes, including Abu ‘Abd al-Rahman's note that the stronger report from al-Mughirah concerns wiping over khuffs; removed the unrelated first report that had been concatenated into Bengali. Sources: https://www.hadithbd.com/hadith/nasai/125
- **260 (Chapter 1):** Replaced the English fallback with the Bengali translation of Ibn ‘Umar's report: ‘Umar asked about sleeping while junub, and the Prophet ﷺ instructed him to perform wudu, wash and then sleep. Source: https://www.hadithbd.com/hadith/nasai/260
- **352 and 353 (Chapter 3):** Replaced English fallbacks with Bengali translations of ‘Aishah's report about Umm Habibah asking about bleeding and being told to wait for her usual menstrual period, then perform ghusl. The two local records retain their chain distinction. Source: https://www.hadithbd.com/hadith/nasai/352
- **384.2 (Chapter 3):** Replaced a duplicated full Bengali matn with the secondary-chain note that Abu Mu‘awiyah narrated a similar report through al-A‘mash. Source: https://www.hadithbd.com/hadith/nasai/384
- **434.2 (Chapter 4):** Replaced the English fallback with a Bengali translation of Tariq ibn Shihab's report about two different cases of janabah, one involving no prayer and another involving tayammum and prayer; the Prophet ﷺ affirmed both. Source: https://www.hadithbd.com/hadith/nasai/434
- **796 (Chapter 10):** Replaced a duplicated full Bengali matn with the secondary-chain note from Abu Nadrah, corresponding to the preceding report from Abu Sa‘id. Source: https://www.hadithbd.com/hadith/nasai/796
- **1057 (Chapter 12):** Replaced the English fallback with the Bengali translation of Salim's report from his father about raising the hands at the opening of prayer and after ruku‘, but not between the prostrations. Source: https://www.hadithbd.com/hadith/nasai/1057
- **1234 (Chapter 13):** Replaced a duplicated full Bengali matn with the concise variant-chain note: ‘Amr ibn Sawad narrated a similar report from Abu Hurairah from the Messenger of Allah ﷺ. Source: https://www.hadithbd.com/hadith/nasai/1234
- **1294 (Chapter 13):** Replaced the English fallback with the Bengali translation of the report on sending salah upon the Prophet ﷺ, including the chain-specific wording and al-Nasa'i's note that part of the narration may have been omitted in one transmission. Source: https://www.hadithbd.com/hadith/nasai/1294
- **Validation:** Updated provenance on all ten records; restored Arabic and English for #125; removed only the corresponding stale `TEXT_EMPTY` flags. Grades and references were not changed.


## 4.26 — Nasai Chapters 20, 22, 24, 25 and 27: twelve Bengali fallback corrections (2026-12-16)

- **1752 (Chapter 20):** Replaced the English fallback with the Bengali translation of the Witr recitation and post-salam tasbih report, including al-Nasa'i's narrator-preference note and the variant wording from Jarir ibn Hazim. Source: https://www.hadithbd.com/hadith/nasai/1752
- **2203 (Chapter 22):** Replaced the English fallback with the Bengali translation of Abu Hurairah's report that fasting Ramadan with faith and seeking reward expiates previous sins. Source: https://www.hadithbd.com/hadith/nasai/2203
- **2246 (Chapter 22):** Replaced the English fallback with the Bengali translation of Abu Hurairah's report about fasting one day in Allah's cause and the distance from the Fire. Source: https://www.hadithbd.com/hadith/nasai/2246
- **2295 (Chapter 22):** Replaced duplicated full Bengali text with the concise note that Sulaiman ibn Yasar transmits Hamzah ibn ‘Amr's similar report in mursal form. Source: https://www.hadithbd.com/hadith/nasai/2295
- **2821.2 (Chapter 24):** Replaced the English fallback with the Bengali translation of Ibn ‘Abbas reminding Zayd ibn Arqam about the game meat offered to the Prophet ﷺ while he was in ihram and refused. Source: https://www.hadithbd.com/hadith/nasai/2821
- **3170 (Chapter 25):** Replaced the English fallback with the Bengali translation of ‘Uthman's report that a day in Allah's cause is better than a thousand days elsewhere. Source: https://www.hadithbd.com/hadith/nasai/3170
- **3533, 3533.2 and 3533.3 (Chapter 27):** Replaced English fallbacks with Bengali translations of the three reports narrated by Zainab bint Abi Salama: Umm Habibah's report after Abu Sufyan's death; Zainab bint Jahsh's report after her brother's death; and Umm Salamah's report about a widow's mourning and pre-Islamic practices. Sources: https://www.hadithbd.com/hadith/nasai/3533
- **3558, 3559 and 3560 (Chapter 27):** Replaced English fallbacks with Bengali translations of the three distinct reports about Ibn ‘Umar divorcing his wife during menstruation, the instruction to take her back, and the report that the Prophet ﷺ divorced Hafsah and then took her back. Sources: https://www.hadithbd.com/hadith/nasai/3558 ; https://www.hadithbd.com/hadith/nasai/3559 ; https://www.hadithbd.com/hadith/nasai/3560
- **Validation:** Updated `bn_source` on all twelve records and removed only their stale Bengali `TEXT_EMPTY` issues. Arabic, English, sanad, grades and references were not changed.


## 4.27 — Nasai Chapters 14, 34, 38, 43, 45 and 52: eight Arabic/Bengali/English corrections (2026-12-16)

- **1368 (Chapter 14):** Restored the missing Arabic matn and replaced the auto-filled English text with the report from Abu Hurairah and Hudhaifah about the divinely appointed day of Friday, the preceding communities' days, and the Ummah's position on the Day of Resurrection. Updated Bengali to match the complete Arabic matn. Source: https://www.hadithbd.com/hadith/nasai/1368
- **1369 (Chapter 14):** Restored the missing Arabic and replaced the unrelated English fallback with Abu al-Ja‘d's report that neglecting three Friday prayers results in a seal upon the heart. Bengali was aligned to the matn. Source: https://www.hadithbd.com/hadith/nasai/1369
- **1372 (Chapter 14):** Restored the missing Arabic and replaced the English fallback with Samurah ibn Jundub's report about charity for missing Friday prayer without a valid excuse. Bengali was aligned to the matn. Source: https://www.hadithbd.com/hadith/nasai/1372
- **3722.2 (Chapter 34):** The Arabic is the same matn as #3722 with a different chain. Replaced the auto-filled Bengali source marker with a chain-specific translation and source provenance; the inheritance ruling itself was not changed. Source: https://www.hadithbd.com/hadith/nasai/3722
- **3998 (Chapter 38):** Replaced the English fallback with the Bengali translation of Jundab's report about a slain person questioning his killer on the Day of Resurrection and the warning against killing for another person's power. Source: https://www.hadithbd.com/hadith/nasai/3998
- **4357 (Chapter 43):** Replaced the English fallback with the Bengali translation of Abu Ya‘fur's report that ‘Abdullah ibn Abi Awfa fought six campaigns with the Prophet ﷺ and they ate locusts. Source: https://www.hadithbd.com/hadith/nasai/4357
- **4536 (Chapter 45):** Replaced the English fallback with the Bengali translation of Zayd ibn Thabit's report that the Prophet ﷺ permitted ‘araya transactions. Source: https://www.hadithbd.com/hadith/nasai/4536
- **5564.2 (Chapter 52):** Replaced the English fallback with Qatadah's short report that Anas instructed people to trim the unsuitable portion from partially ripe dates. Source: https://www.hadithbd.com/hadith/nasai/5564
- **Validation:** Restored Arabic and English on 1368, 1369 and 1372; updated Bengali text/provenance on the other five; removed only the corresponding stale `TEXT_EMPTY` flags. Grades and references were not changed.


## 4.28 — Ibn Majah: nine flagged records corrected (2026-12-16)

- **20 and 32 (Chapter 0):** Replaced English fallbacks with Bengali translations of ‘Ali's instruction to regard the Prophet ﷺ as the best, most rightly guided and most God-fearing, and Anas's warning against deliberately attributing lies to the Prophet. Sources: https://www.hadithbd.com/hadith/ibn-majah/20 and https://www.hadithbd.com/hadith/ibn-majah/32
- **1929 (Chapter 9):** Restored the missing Arabic matn and replaced the English fallback with the Bengali translation of Abu Hurairah's report prohibiting marrying a woman together with her paternal or maternal aunt. Source: https://www.hadithbd.com/hadith/ibn-majah/1929
- **1955 (Chapter 9):** Restored the missing Arabic matn and corrected the unrelated English fallback. The existing Bengali was retained as it matched ‘Amr ibn Shu‘ayb's report about gifts/dowry given before and after the marriage contract; English and provenance were updated. Source: https://www.hadithbd.com/hadith/ibn-majah/1955
- **2179 (Chapter 12):** Replaced the English fallback with the Bengali translation of Ibn ‘Umar's report forbidding intercepting traders before they reach the market. Source: https://www.hadithbd.com/hadith/ibn-majah/2179
- **2490 (Chapter 16):** Restored the missing Arabic for both chains and replaced the unrelated English fallback with the report about selling a house/property and reinvesting its price in similar property to avoid loss of blessing. Source: https://www.hadithbd.com/hadith/ibn-majah/2490
- **2497 (Chapter 17):** Restored Arabic and English for the Sharid ibn Suwaid report about a neighbor's right to nearby property. Important numbering note: the matching source is Sunan Ibn Majah **2496** (Book 17, Hadith 5), not HadithBD's unrelated #2497 entry; the local record is therefore linked to the verified #2496 source. Source: https://sunnah.com/ibnmajah:2496
- **3930.2 (Chapter 36):** Replaced the English fallback with the Bengali translation of ‘Imran ibn Husain's additional report that the earth cast out a man and the Prophet ﷺ explained the sanctity of the declaration of faith. Source: https://www.hadithbd.com/hadith/ibn-majah/3930
- **4089.2 (Chapter 36):** Replaced the duplicated full Bengali matn with the additional chain's distinct wording: eighty banners, each with twelve thousand troops. Source: https://www.hadithbd.com/hadith/ibn-majah/4089
- **Validation:** Restored Arabic and English where missing, updated Bengali text/provenance on all nine records, and removed only their corresponding stale `TEXT_EMPTY` issues. The chapter-by-chapter scan found no other flagged records in Ibn Majah.


## 4.29 — Phase 1/6: Abu Dawud final chapter-file integrity scan (2026-12-16)

- **Scope:** All 43 files, `data/hadith/abudawud/chapter-1.js` through `chapter-43.js`; every file was fetched and its exported `hadiths` array parsed as JSON.
- **Record count:** 5,274 parsed records; this matches both `meta.json` (`totalHadith: 5274`) and the 43-entry `chapters.json` total (5,274).
- **Field checks:** Arabic-empty 0; Bengali-empty 0; English-empty 0; records with non-empty `text_schema_issues` 0.
- **Structural checks:** Duplicate `hadithnumber` within the same chapter file 0; mismatch between `reference.chapter` and record `chapter` 0; parse errors 0.
- **Result:** Abu Dawud Phase 1 final chapter-file scan passes these checks. This does not claim word-by-word translation, sanad or grading verification, and it does not replace cross-collection duplicate/reference checks. The six-collection final integrity task remains open until the other five collections receive the same scan.


## 4.30 — Phase 2/6: Bukhari final chapter-file integrity scan (2026-12-16)

- **Scope:** All 98 files, `data/hadith/bukhari/chapter-0.js` through `chapter-97.js`; every exported `hadiths` array was fetched and parsed.
- **Coverage:** 98/98 chapter files parsed successfully; no malformed chapter-array/JSON payload was encountered.
- **Field checks:** Arabic-empty 0; Bengali-empty 0; English-empty 0; records with non-empty `text_schema_issues` 0.
- **Structural checks:** Duplicate `hadithnumber` within the same chapter file 0; mismatch between `reference.chapter` and record `chapter` 0.
- **Metadata cross-check:** 98 chapter files and 7,589 records agree with `meta.json` and the sum of `chapters.json` chapter counts.
- **Result:** Bukhari Phase 2 final chapter-file integrity scan passes these checks. This is a structural/text-field integrity scan, not a word-by-word translation, sanad or grading authentication. Cross-collection duplicate/reference checks and the remaining four collection scans are still required.


## 4.31 — Phase 3/6: Sahih Muslim final chapter-file integrity scan (2026-12-16)

- **Scope:** All 57 files, `data/hadith/muslim/chapter-0.js` through `chapter-56.js`; every exported `hadiths` array was fetched and parsed.
- **Coverage:** 57/57 chapter files parsed successfully; no malformed chapter-array/JSON payload was encountered.
- **Record count:** 7,360 parsed records; this matches `meta.json` (`totalHadith: 7360`) and the sum of the 57 `chapters.json` chapter counts (7,360).
- **Field checks:** Arabic-empty 0; Bengali-empty 0; English-empty 0; records with non-empty `text_schema_issues` 0.
- **Structural checks:** Duplicate `hadithnumber` within the same chapter file 0; mismatch between `reference.chapter` and record `chapter` 0; record `chapter` mismatch against its file's chapter number 0.
- **Result:** Sahih Muslim Phase 3 final chapter-file integrity scan passes these checks. This is a structural/text-field integrity scan, not a word-by-word translation, sanad or grading authentication. Nasai, Ibn Majah and Tirmidhi scans remain open.


## 4.32 — Phase 4/6: Sunan an-Nasa'i final chapter-file integrity scan (2026-12-16)

- **Scope:** All 52 files, `data/hadith/nasai/chapter-1.js` through `chapter-52.js`; every exported `hadiths` array was fetched and parsed.
- **Coverage:** 52/52 chapter files parsed successfully; no malformed chapter-array/JSON payload was encountered.
- **Record count:** 5,765 parsed records; this matches `meta.json` (`totalHadith: 5765`) and the sum of the 52 `chapters.json` chapter counts (5,765).
- **Field checks:** Arabic-empty 0; Bengali-empty 0; English-empty 0; records with non-empty `text_schema_issues` 0.
- **Structural checks:** Duplicate `hadithnumber` within the same chapter file 0; mismatch between `reference.chapter` and record `chapter` 0; record `chapter` mismatch against its file's chapter number 0.
- **Result:** Sunan an-Nasa'i Phase 4 final chapter-file integrity scan passes these checks. This is a structural/text-field integrity scan, not a word-by-word translation, sanad or grading authentication. Ibn Majah and Tirmidhi scans remain open.


## 4.33 — Phase 5/6: Sunan Ibn Majah final chapter-file integrity scan (2026-12-16)

- **Scope:** All 38 files, `data/hadith/ibnmajah/chapter-0.js` through `chapter-37.js`; every exported `hadiths` array was fetched and parsed.
- **Coverage:** 38/38 chapter files parsed successfully; no malformed chapter-array/JSON payload was encountered.
- **Record count:** 4,343 parsed records; this matches `meta.json` (`totalHadith: 4343`) and the sum of the 38 `chapters.json` chapter counts (4,343).
- **Field checks:** Arabic-empty 0; Bengali-empty 0; English-empty 0; records with non-empty `text_schema_issues` 0.
- **Structural checks:** Duplicate `hadithnumber` within the same chapter file 0; mismatch between `reference.chapter` and record `chapter` 0; record `chapter` mismatch against its file's chapter number 0.
- **Result:** Sunan Ibn Majah Phase 5 final chapter-file integrity scan passes these checks. This is a structural/text-field integrity scan, not a word-by-word translation, sanad or grading authentication. Jami' at-Tirmidhi scan remains open.


## 4.34 — Phase 6/6: Jami' at-Tirmidhi final chapter-file integrity scan — remediation required (2026-12-16)

- **Scope:** All 49 files, `data/hadith/tirmidhi/chapter-1.js` through `chapter-49.js`; every exported `hadiths` array was fetched and parsed.
- **Coverage/count:** 49/49 chapter files parsed; 3,998 parsed records, matching `meta.json` (`totalHadith: 3998`) and the sum of `chapters.json` chapter counts (3,998).
- **Field checks:** Arabic-empty 74; Bengali-empty literal/blank field 0; English-empty literal/blank field 0. The zero Bengali/English blank-field counts do not mean complete translations: pending-translation placeholders occur and are caught by schema flags.
- **Schema:** 129 records have non-empty `text_schema_issues`; the scan includes `TEXT_EMPTY` issues for Arabic and/or Bengali/English language fields. The flagged records are not cleared by this scan and require source-based triage.
- **Structural checks:** Duplicate `hadithnumber` within the same chapter file 0; mismatch between `reference.chapter` and record `chapter` 0; record `chapter` mismatch against its file's chapter number 0; parse errors 0.
- **Result:** Phase 6 scan is executed but **does not pass** due to 74 Arabic-empty records and 129 schema-flagged records. Do not remove flags or insert guessed text. Resolve each against authoritative source material, distinguish unavailable source text from missing translations, then rerun the full scan. Therefore, the six-collection integrity programme is not complete.


## 4.35 — Tirmidhi 1208 and 1209: restore distinct source texts (2026-12-16)

- **Problem found:** In `data/hadith/tirmidhi/chapter-14.js`, records 1208 and 1209 had empty Arabic fields and Bengali/English text auto-filled from the preceding hadith chain. Their local in-book references were Book 14 / Hadith 5 and Book 14 / Hadith 7, but the reused text did not match the corresponding Sunnah.com records.
- **Source verification:** [Jami' at-Tirmidhi 1208](https://sunnah.com/tirmidhi:1208), Book 14 / Hadith 5; [Jami' at-Tirmidhi 1209](https://sunnah.com/tirmidhi:1209), Book 14 / Hadith 7. Both source pages provide the matching Arabic matn, chain and explanatory note.
- **Changes:** Restored the Arabic text for each distinct report; replaced the copied Bengali and English text with separate translations based on the source-verified Arabic; recorded the source provenance; removed only the stale `TEXT_EMPTY` entries for `ara`, `ben` and `eng` on these two records. Grades, references, hadith numbers and other metadata were retained.
- **Post-change validation:** Chapter 14 still has 117 records; JSON parsing passes; no within-chapter duplicate hadith number, record/file chapter mismatch or `reference.chapter` mismatch. Chapter 14 Arabic-empty count fell from 8 to 6 and schema-flagged count from 9 to 7.
- **Collection-level effect:** Tirmidhi Arabic-empty 74 → 72; schema-flagged records 129 → 127. Across all six collections, Arabic-empty 164 → 162 and schema-flagged 309 → 307. The remaining Tirmidhi records are still unresolved; this does not complete the six-collection remediation.


## 4.36 — Tirmidhi 391: restore correct report instead of auto-filled duplicate (2026-12-16)

- **Problem found:** Local Tirmidhi 391 had empty Arabic and its Bengali/English fields were auto-filled from hadith 390. Sunnah.com identifies 391 as a different report: Abdullah bin Buhainah's narration about the two prostrations for the missed sitting in Zuhr prayer.
- **Source:** [Sunnah.com Jami' at-Tirmidhi 391](https://sunnah.com/tirmidhi:391), Book 2 / Hadith 243. The source page's Arabic matn, narrator and in-book reference match the local record's reference.
- **Changes:** Restored the Arabic matn and supplied distinct Bengali/English renderings from the verified Arabic; updated source provenance and removed only the stale `ara` and `ben` `TEXT_EMPTY` entries. Grade metadata and reference were retained.
- **Validation:** Chapter 2 remains 304 records; parsing passes; no within-chapter duplicate number. Post-change chapter 2 Arabic-empty = 1; schema-flagged = 3; duplicate numbers = 0.
- **Collection-level effect:** Tirmidhi Arabic-empty 72 → 71; schema-flagged 127 → 126. Six-collection totals: Arabic-empty 162 → 161; schema-flagged 307 → 306.


## 4.37 — Tirmidhi 1205: restore source-verified Arabic and English (2026-12-16)

- **Problem:** Arabic was empty and the English field was a pending placeholder/fallback, while the Bengali field was present.
- **Source:** [Sunnah.com Jami' at-Tirmidhi 1205](https://sunnah.com/tirmidhi:1205), Book 14 / Hadith 1. The Arabic chain and matn match the local record's narrator and in-book reference.
- **Changes:** Restored the Arabic text and prepared an English rendering from the verified Arabic. The existing Bengali translation, grades, hadith number and reference were left unchanged. Source provenance was recorded and only the stale `ara` and `eng` schema issues were removed.
- **Validation:** Chapter 14 remains 117 records; JSON parse and chapter/reference checks remain valid. Tirmidhi Arabic-empty 71 → 70; schema-flagged 126 → 125. Six-collection totals: Arabic-empty 161 → 160; schema-flagged 306 → 305.




## 4.38 — Tirmidhi 1225: restore source-verified Arabic and correct copied English (2026-12-16)

- **Problem:** Arabic was empty; the English field was auto-filled from hadith 1224, although the local Bengali text and reference identify a different report.
- **Source:** [Sunnah.com Jami' at-Tirmidhi 1225](https://sunnah.com/tirmidhi:1225), Book 14 / Hadith 24. Its narrator, matn and in-book reference match the local record.
- **Changes:** Restored the Arabic matn and replaced the copied English text with a distinct rendering from the verified Arabic. The existing Bengali translation, grades, hadith number and reference were retained. Source provenance was recorded and only stale `ara` and `eng` schema issues were removed.
- **Validation:** Chapter 14 remains 117 records; JSON parse and chapter/reference checks remain valid. Tirmidhi Arabic-empty 70 → 69; schema-flagged 125 → 124. Six-collection totals: Arabic-empty 160 → 159; schema-flagged 305 → 304.


## 4.39 — Tirmidhi 1255: restore source-verified Arabic and correct copied English (2026-12-16)

- **Problem:** Arabic was empty and English had been auto-filled from hadith 1254, but the local Bengali text and reference identify the necklace report narrated by Fadalah bin 'Ubaid.
- **Source:** [Sunnah.com Jami' at-Tirmidhi 1255](https://sunnah.com/tirmidhi:1255), Book 14 / Hadith 55. The narrator, Arabic matn and in-book reference match the local record.
- **Changes:** Restored the Arabic matn and replaced the copied English with a distinct rendering from the verified Arabic. Bengali, grades, numbering and reference were retained; source provenance was recorded and stale `ara`/ `eng` flags removed.
- **Validation:** Chapter 14 remains 117 records; JSON parse and chapter/reference checks remain valid. Tirmidhi Arabic-empty 69 → 68; schema-flagged 124 → 123. Six-collection totals: Arabic-empty 159 → 158; schema-flagged 304 → 303.


## 4.40 — Tirmidhi 1258: replace auto-filled text with the distinct sourced report (2026-12-16)

- **Problem:** The local Arabic field was empty, while Bengali and English were auto-filled from hadith 1257. Sunnah.com 1258 is a different report narrated by 'Urwah Al-Bariqi about buying two sheep with one dinar.
- **Source:** [Sunnah.com Jami' at-Tirmidhi 1258](https://sunnah.com/tirmidhi:1258), Book 14 / Hadith 59. Narrator, matn and reference match the local record.
- **Changes:** Restored the Arabic text and replaced both copied translations with separate Bengali and English renderings from the verified Arabic. Updated source provenance and removed only this record's stale `ara`, `ben`, and `eng` flags. Grade metadata and reference were retained.
- **Validation:** Chapter 14 remains 117 records; JSON parse and chapter/reference checks remain valid. Tirmidhi Arabic-empty 68 → 67; schema-flagged 123 → 122. Six-collection totals: Arabic-empty 158 → 157; schema-flagged 303 → 302.


## 4.41 — Tirmidhi 1317: replace auto-filled text with the correct sourced narration (2026-12-16)

- **Problem:** Arabic was empty and Bengali/English had been auto-filled from hadith 1316. The record's reference identifies a distinct Abu Hurairah report about a creditor demanding repayment.
- **Source:** [Sunnah.com Jami' at-Tirmidhi 1317](https://sunnah.com/tirmidhi:1317), Book 14 / Hadith 120. The Arabic chain, matn and in-book reference match the local record.
- **Changes:** Restored the Arabic matn and replaced both auto-filled translations with separate Bengali and English renderings from the verified Arabic. Source provenance was recorded; grades and reference were retained; stale `ara`, `ben` and `eng` flags were removed.
- **Validation:** Chapter 14 remains 117 records; JSON parse and chapter/reference checks remain valid. Tirmidhi Arabic-empty 67 → 66; schema-flagged 122 → 121. Six-collection totals: Arabic-empty 157 → 156; schema-flagged 302 → 301.


## 4.42 — Tirmidhi 1322: restore missing source text (2026-12-16)

- **Problem:** All three language fields were placeholders and their source markers said `Missing - Needs manual fill`.
- **Source:** [Sunnah.com Jami' at-Tirmidhi 1322](https://sunnah.com/tirmidhi:1322), Book 15 / Hadith 1. The source page provides the Arabic matn, narrator and explanatory note; the in-book reference matches the local record.
- **Changes:** Restored the Arabic text and prepared Bengali/English renderings from it, including Abu 'Eisa's note that the report is Gharib and its chain is disconnected in his view. Grades, numbering and reference were retained. Source provenance was recorded and the three `TEXT_EMPTY` issues were removed.
- **Validation:** Chapter 15 remains 64 records; JSON parse and chapter/reference checks remain valid. Tirmidhi Arabic-empty 66 → 65; schema-flagged 121 → 120. Six-collection totals: Arabic-empty 156 → 155; schema-flagged 301 → 300.


## 4.43 — Tirmidhi 1365: restore the missing Samurah report text (2026-12-16)

- **Problem:** Arabic was empty and English had been auto-filled from the preceding hadith 1364. The existing Bengali text identifies the distinct Samurah report about a person who owns a close relative whom marriage to him is forbidden.
- **Source:** [Sunnah.com Jami' at-Tirmidhi 1365](https://sunnah.com/tirmidhi/15), Book 15 / Hadith 45 and its alternate chain. The source lists the two Samurah chains and the same matn.
- **Changes:** Restored both source-listed Arabic chains and replaced the copied English with a rendering of the correct report and At-Tirmidhi's chain note. Existing Bengali text, grade, number and reference were retained; source provenance was recorded and stale `ara`/ `eng` flags removed.
- **Validation:** Chapter 15 remains 64 records; JSON parse and chapter/reference checks remain valid. Tirmidhi Arabic-empty 65 → 64; schema-flagged 120 → 119. Six-collection totals: Arabic-empty 155 → 154; schema-flagged 300 → 299.


## 4.44 — Tirmidhi 1301: restore the missing Al-'Araya report (2026-12-16)

- **Problem:** Arabic, Bengali and English were all blank/placeholders or auto-filled from hadith 1300; this report has a distinct Abu Hurairah matn about the sale of Al-'Araya below five Wasq.
- **Source:** [Sunnah.com Jami' at-Tirmidhi 1301](https://sunnah.com/tirmidhi:1301), Book 14 / Hadith 103. Narrator, matn and in-book reference match the local record.
- **Changes:** Restored Arabic and prepared Bengali/English renderings from the verified source. Source provenance was recorded; grades and reference retained; stale `ara`, `ben`, and `eng` flags removed.
- **Validation:** Chapter 14 remains 117 records; JSON parse and chapter/reference checks remain valid. Tirmidhi Arabic-empty 64 → 63; schema-flagged 119 → 118. Six-collection totals: Arabic-empty 154 → 153; schema-flagged 299 → 298.


## 4.45 — Tirmidhi 1219: complete the pending Bengali translation (2026-12-16)

- **Problem:** The Arabic and English were present, but the Bengali field contained an explicit translation-pending marker and a `TEXT_EMPTY` schema flag.
- **Source:** [Sunnah.com Jami' at-Tirmidhi 1219](https://sunnah.com/tirmidhi/14/18), Book 14 / Hadith 18. The Arabic, English and reference were checked against the source.
- **Changes:** Added the Bengali translation, including the report and At-Tirmidhi's note about the differing juristic views on selling a Mudabbar. Arabic, English, grades and reference were retained; the source marker was updated and only the stale Bengali flag removed.
- **Validation:** Chapter 14 now has 117 records and zero Arabic-empty records or schema flags. Tirmidhi schema-flagged count 118 → 117; Arabic-empty remains 63. Six-collection totals: Arabic-empty 153; schema-flagged 297.


## 4.46 — Tirmidhi 182 and 405: complete two pending Bengali translations (2026-12-16)

- **Problem:** Both records had complete Arabic text but Bengali fields were explicit translation-pending fallbacks from English.
- **Sources:** Sunnah.com Jami' at-Tirmidhi 182 (Book 2 / Hadith 34) and 405 (Book 2 / Hadith 258); local Arabic and reference fields were retained.
- **Changes:** Added Bengali translations from the source Arabic, including the commentary and juristic notes carried in each record. Arabic, English, grades and references were unchanged; source provenance was updated and only the stale Bengali flags removed.
- **Validation:** Chapter 2 remains 304 records. Its remaining flagged items are 391.2 only; chapter/file and reference checks remain unchanged. Tirmidhi schema-flagged 117 → 115; Arabic-empty remains 63. Six-collection totals: Arabic-empty 153; schema-flagged 295.


## 4.47 — Tirmidhi chapter 9: complete four pending Bengali translations (2026-12-16)

- **Records:** 815.2, 824, 893 and 924; each had a source Arabic text and an English fallback, but the Bengali field was marked translation-pending.
- **Changes:** Added Bengali translations from the Arabic, preserving the chain details and At-Tirmidhi's commentary/fiqh notes where present. Arabic, English, grades and references were not changed; source provenance was recorded and only the four stale Bengali flags were removed.
- **Validation:** Chapter 9 remains 157 records. Only hadith 945 remains flagged in this chapter. Tirmidhi schema-flagged 115 → 111; Arabic-empty remains 63. Six-collection totals: Arabic-empty 153; schema-flagged 291.


## 4.48 — Tirmidhi 945: restore the distinct Aishah narration (2026-12-16)

- **Problem:** Arabic was empty and Bengali/English were auto-filled from hadith 944, which is a different report narrated by Ibn 'Umar.
- **Source:** [Sunnah.com Jami' at-Tirmidhi 945](https://sunnah.com/tirmidhi:945), Book 9 / Hadith 138. It identifies Aishah's report about the menstruating woman performing all Hajj rites except Tawaf.
- **Changes:** Restored Arabic and replaced the copied Bengali/English with distinct renderings of Aishah's report and Abu 'Eisa's explanatory note. Source provenance was recorded; grades and reference retained; stale `ara`, `ben`, `eng` flags removed.
- **Validation:** Chapter 9 now has zero Arabic-empty records and zero schema flags. Tirmidhi Arabic-empty 63 → 62; schema-flagged 111 → 110. Six-collection totals: Arabic-empty 152; schema-flagged 290.


## 4.49 — Tirmidhi 458: restore the Umm Salamah Witr report (2026-12-16)

- **Problem:** Arabic, Bengali and English were auto-filled from hadith 456, but this record is the separate Umm Salamah report about the Prophet's Witr prayer changing from thirteen to seven rak'ahs in later life.
- **Source:** [Sunnah.com Jami' at-Tirmidhi 457–458](https://sunnah.com/tirmidhi/3/6), Book 3 / Hadith 6. The source reference and matn match local record 458.
- **Changes:** Restored Arabic and prepared distinct Bengali/English renderings, including the source's explanation of how the thirteen-rak'ah report is understood. Source provenance was recorded and stale `ara`, `ben`, `eng` flags removed.
- **Validation:** Chapter 3 remains 36 records; two other flagged records (455 and 457) remain unresolved and were not guessed. Tirmidhi Arabic-empty 62 → 61; schema-flagged 110 → 107. Six-collection totals: Arabic-empty 151; schema-flagged 287.


## 4.50 — Tirmidhi 2129: restore the distinct Aishah/Mujazziz report (2026-12-16)

- **Problem:** Arabic, Bengali and English were auto-filled from hadith 2128, which is Abu Hurairah's report about a child and resemblance; this record is a different Aishah narration about Mujazziz identifying the resemblance between Zaid and Usamah.
- **Source:** [Sunnah.com Jami' at-Tirmidhi 2129](https://sunnah.com/tirmidhi:2129), Book 31 / Hadith 5.
- **Changes:** Restored the Arabic matn and replaced both copied translations with distinct renderings of the correct report. Source provenance was recorded; grades and reference retained; stale `ara`, `ben`, `eng` flags removed.
- **Validation:** Chapter 31 remains 8 records; Tirmidhi Arabic-empty 61 → 60; schema-flagged 107 → 106. Six-collection totals: Arabic-empty 150; schema-flagged 286.


## 4.51 — Tirmidhi 2392: restore the distinct Al-Miqdam report (2026-12-16)

- **Problem:** Arabic, Bengali and English were auto-filled from hadith 2391, but this record is a separate Al-Miqdam narration about expressing love for one's brother.
- **Source:** [Sunnah.com Jami' at-Tirmidhi 2392](https://sunnah.com/tirmidhi:2392), Book 36 / Hadith 89.
- **Changes:** Restored Arabic and prepared distinct Bengali/English renderings, including Abu 'Eisa's grading and the narrator's kunya. Source provenance was recorded; grade and reference retained; stale `ara`, `ben`, `eng` flags removed.
- **Validation:** Chapter 36 remains 111 records; Tirmidhi Arabic-empty 60 → 59; schema-flagged 106 → 105. Six-collection totals: Arabic-empty 149; schema-flagged 285.


## 4.52 — Tirmidhi 2522: complete Bengali translation (2026-12-16)

- **Problem:** Arabic and English were present, but Bengali had a translation-pending fallback.
- **Source:** [Sunnah.com Jami' at-Tirmidhi 2522](https://sunnah.com/tirmidhi:2522), Book 37 / Hadith 108. The Bengali rendering follows the Arabic wording; the Arabic says `حُلَل` (garments), so the translation uses “পোশাক” rather than copying the English page's “bracelets” wording.
- **Changes:** Added Bengali from the source Arabic and updated provenance; Arabic, English, grade and reference retained; removed the stale Bengali flag.
- **Validation:** Chapter 37 remains 108 records. Tirmidhi Arabic-empty remains 59; schema-flagged 105 → 104. Six-collection totals: Arabic-empty 149; schema-flagged 284.


## 4.53 — Tirmidhi 2302.2 and 2350: complete two Bengali translations (2026-12-16)

- **2302.2:** The Arabic is an alternate chain and explanatory note to 2302; the previous Bengali field was auto-filled from the main narration. Replaced it with a translation of the alternate chain and commentary, retaining the Arabic and English fields.
- **2350:** Arabic was present but Bengali was marked translation-pending. Added Bengali from the Arabic, including the second-chain note, Abu 'Eisa's grading and the narrator identification.
- **Validation:** Chapter 35 and 36 record counts unchanged; both records now have no schema flags. Tirmidhi Arabic-empty remains 59; schema-flagged 104 → 102. Six-collection totals: Arabic-empty 149; schema-flagged 282.


## 4.54 — Tirmidhi 391.2: restore the alternate chain and commentary (2026-12-16)

- **Problem:** Arabic and Bengali were auto-filled from preceding records 390/391, and English was also inherited from the wrong narration. The local reference points to Book 2 / Hadith 244.
- **Source:** [Sunnah.com Jami' at-Tirmidhi 391](https://sunnah.com/tirmidhi/2/244), Book 2 / Hadith 244. This is the separate chain from Abu Hurairah and As-Sa'ib Al-Qari, followed by Abu 'Eisa's commentary on the timing of the prostrations of forgetfulness.
- **Changes:** Restored the Arabic chain and commentary; replaced both inherited translations with distinct Bengali/English renderings; recorded source provenance and removed the stale language flags.
- **Validation:** Chapter 2 remains 304 records; its only remaining flagged record is resolved, leaving zero schema flags in the chapter. Tirmidhi Arabic-empty 59 → 58; schema-flagged 102 → 100. Six-collection totals: Arabic-empty 148; schema-flagged 280.


## 4.55 — Tirmidhi 2868.2: validate inherited Bengali for an alternate chain (2026-12-16)

- **Problem:** The Bengali field was inherited from 2868 and flagged as auto-filled, while the Arabic gives an alternate chain ending with “similar to it”.
- **Changes:** Retained the same-matn Bengali translation because the Arabic explicitly says the alternate chain carries the same report; clarified the final sentence to identify the Qutaybah → Bakr bin Mudar → Ibn al-Had chain and updated provenance. Removed only the stale Bengali flag.
- **Validation:** Chapter 44 remains 17 records; Tirmidhi Arabic-empty remains 58; schema-flagged 100 → 99. Six-collection totals: Arabic-empty 148; schema-flagged 279.


## 4.56 — Tirmidhi 2953: complete the pending Bengali translation (2026-12-16)

- Added Bengali from the Arabic for Abu Hurairah's report on reciting Umm al-Qur'an in prayer and the hadith qudsi explaining Al-Fatihah's division between Allah and the worshipper; retained the commentary on alternate routes. Removed only the Bengali fallback flag.

## 4.57 — Tirmidhi 3011.2: restore the alternate chain (2026-12-16)

- **Source:** [Sunnah.com Tirmidhi 3011 / 3283](https://sunnah.com/tirmidhi/47/63), Book 47 / Hadith 63.
- Restored the separate Abu 'Ubaidah → Ibn Mas'ud chain and its addition about conveying greetings to the Prophet; replaced inherited Bengali/English from 3011 and removed the three stale language flags.

## 4.58 — Tirmidhi 3367 and 3368: restore two distinct reports (2026-12-16)

- **Sources:** [Tirmidhi 3367, Book 47 / Hadith 419](https://sunnah.com/tirmidhi/47/419) and [Tirmidhi 3367, Book 47 / Hadith 420](https://sunnah.com/tirmidhi/47/420).
- Restored 3367 as the Uqbah bin Amir report about Surat Al-Falaq and An-Nas; restored 3368 as the Abu Hurairah report about Adam, Dawud and the lifespan he gave away. Both records had been auto-filled from 3366. Replaced Arabic/Bengali/English and cleared their stale flags.

## 4.59 — Tirmidhi 3015.2: restore the alternate chain (2026-12-16)

- **Source:** [Sunnah.com Tirmidhi 3015 / 3288](https://sunnah.com/tirmidhi/47/67), Book 47 / Hadith 67.
- Restored the Fadl bin As-Sabbah → Sufyan → Ibn al-Munkadir → Jabir chain, retaining the same-matn Bengali explanation and clarifying the alternate-chain note. Removed the stale language flags.

- **Cumulative validation:** Tirmidhi Arabic-empty 58 → 54; schema-flagged 99 → 86. Six-collection totals: Arabic-empty 144; schema-flagged 266. Chapter 47 still has 2953.2 unresolved; chapter 3 has 455 and 457 unresolved. No uncertain duplicate or numbering was guessed.


## 4.60 — Tirmidhi chapter 48: complete ten Bengali translations (2026-12-16)

- **Records:** 3604 and variants 3604.02–3604.1 (ten records total).
- **Changes:** Added Bengali translations from each record's Arabic for the supplications seeking refuge, evening protection, gratitude, answered prayer, asking Allah for needs, good opinion of Allah, and related narrations. Preserved each record's own chain and grading note; no Arabic, English, grade or reference fields were altered. Removed the ten stale Bengali fallback flags.
- **Validation:** Chapter 48 remains 244 records and now has zero schema flags. Tirmidhi Arabic-empty remains 54; schema-flagged 86 → 76. Six-collection totals: Arabic-empty 144; schema-flagged 256.


## 4.61 — Tirmidhi 3717, 3758, 3759 and 3799: restore four distinct source records (2026-12-16)

- **Sources:** [3717, Book 49 / Hadith 113](https://sunnah.com/tirmidhi/49/113); [3758, Book 49 / Hadith 155](https://sunnah.com/tirmidhi/49/155); [3759, Book 49 / Hadith 157](https://sunnah.com/tirmidhi/49/157); [3799, Book 49 / Hadith 198](https://sunnah.com/tirmidhi:3799).
- **Changes:** Restored the distinct Arabic/English text for 3717 (Ansar recognizing hypocrisy by hatred of Ali), 3758 (Al-'Abbas' complaint and the Prophet's response), 3759 (Ibn 'Abbas' report that Al-'Abbas is from the Prophet and he is from Al-'Abbas), and 3799 (Aishah's report about Ammar choosing the more rightly guided of two matters). Existing Bengali where present was retained.
- **Validation:** The four records now have no schema flags; Tirmidhi Arabic-empty 54 → 50 and schema-flagged 76 → 65.

## 4.62 — Tirmidhi chapter 49: complete four Bengali translations (2026-12-16)

- **Records:** 3729, 3730, 3875 and 3949. Added Bengali from their Arabic matn and commentary, retaining the individual chains and grades. Removed the four stale Bengali fallback flags.
- **Validation:** Chapter 49 now has zero Arabic-empty records and zero schema flags. Tirmidhi schema-flagged 65 → 61. Six-collection totals: Arabic-empty 140; schema-flagged 241.


## 4.63 — Tirmidhi 455 and 457: restore the Abu Hurairah Witr report (2026-12-16)

- **Problem:** Both records had empty Arabic fields and Bengali/English text inherited from the preceding Ali narration (Tirmidhi 454); their three `TEXT_EMPTY` flags were stale consequences of the missing Arabic and fallback translations.
- **Sources:** [HadithBD Sunan at-Tirmidhi 455](https://www.hadithbd.com/hadith/tirmidhi/455), which provides the full Arabic, Bengali text and commentary; [Sunnah.com Jami` at-Tirmidhi 457](https://sunnah.com/tirmidhi:457), Book 3 / Hadith 4, which independently confirms the Arabic matn, Abu Hurairah narration and commentary. The two numbering systems identify the same in-book report.
- **Changes:** Restored the full Arabic matn and commentary for both local records; replaced the copied Ali narration with a source-based Bengali translation and English rendering. Kept each local hadith number, reference, grades and chapter metadata unchanged; recorded source provenance and cleared only the three stale language flags on each record.
- **Validation:** Chapter 3 remains 36 records. Records 455 and 457 now have non-empty Arabic/Bengali/English fields and zero schema flags. Tirmidhi Arabic-empty 50 → 48; schema-flagged 61 → 59. Six-collection totals: Arabic-empty 138; schema-flagged 239. This is a source-text repair, not a claim that the two local IDs are separate matn variants.


## 4.64 — Tirmidhi 2953.2: complete the alternate-chain Bengali translation (2026-12-16)

- **Problem:** Arabic and English were present, but Bengali contained a translation-pending placeholder and a `TEXT_EMPTY` flag.
- **Source:** [Sunnah.com Jami` at-Tirmidhi 2953b](https://sunnah.com/tirmidhi/47/5), Book 47 / Hadith 5. The Arabic chain, ‘Adi ibn Hatim narrative and Abu ‘Eisa commentary match the local record.
- **Changes:** Added a full Bengali translation from the Arabic, preserving the alternate-chain status, the narrative details, the charity exhortation and the source commentary. Arabic, English, grades and references were retained; source provenance was recorded and the stale Bengali flag removed.
- **Validation:** Chapter 47 record count unchanged; record 2953.2 now has no schema flags. Tirmidhi schema-flagged 59 → 58; Arabic-empty remains 48. Six-collection totals: Arabic-empty 138; schema-flagged 238.


## 4.65 — Tirmidhi 529: replace inherited Bengali with the alternate-chain note (2026-12-16)

- **Problem:** The Arabic and English correctly identified an alternate route for the preceding Al-Bara report, but the Bengali field had been copied from the main narration and carried a stale `TEXT_EMPTY` flag.
- **Sources:** [Sunnah.com Jami` at-Tirmidhi 529](https://sunnah.com/tirmidhi/4/42) and [HadithBD Tirmidhi 529](https://www.hadithbd.com/hadith/tirmidhi/529). Both confirm the Hushaym → Yazid ibn Abi Ziyad route and Abu ‘Eisa’s narrator comparison.
- **Changes:** Replaced the inherited full matn with a chain-specific Bengali rendering of the alternate route and the source commentary. Arabic, English, grades and references were retained; provenance was recorded and the stale Bengali flag removed.
- **Validation:** Chapter 4 remains 42 records; record 529 now has no schema flags. Tirmidhi schema-flagged 58 → 57; Arabic-empty remains 48. Six-collection totals: Arabic-empty 138; schema-flagged 237.


## 4.66 — Tirmidhi 971, 1114.2, 1185 and 1185.2: complete four Bengali translations (2026-12-16)

- **971:** Replaced the unrelated inherited Khabab narration with the correct alternate Anas route and Abu ‘Eisa’s Hasan Sahih grading. Source: [Sunnah.com Tirmidhi 971](https://sunnah.com/tirmidhi:971).
- **1114.2:** Translated the Abu al-‘Ajfa → ‘Umar report on avoiding excessive dowries, including Abu ‘Eisa’s narrator identification and the explanation that one uqiyah equals forty dirhams. Source: [Sunnah.com Tirmidhi 1114b](https://sunnah.com/tirmidhi:1114b); cross-checked against Hadith Explorer 1114.2.
- **1185 and 1185.2:** Added separate Bengali translations for the Rubayyi‘ bint Mu‘awwidh report and the Ibn ‘Abbas report about the wife of Thabit ibn Qays. Preserved the source’s distinction between the one-menstruation report and the juristic disagreement over the waiting period after khul‘. Sources: [Tirmidhi 1185](https://sunnah.com/tirmidhi:1185) and [Tirmidhi 1185b](https://sunnah.com/tirmidhi:1185b).
- **Validation:** Chapters 10, 11 and 13 retain their record counts; all four records now have non-empty Bengali text and zero schema flags. Tirmidhi schema-flagged 57 → 53; Arabic-empty remains 48. Six-collection totals: Arabic-empty 138; schema-flagged 233.


## 4.67 — Tirmidhi 1395 and 1420: restore distinct Arabic and translations (2026-12-16)

- **1395 problem:** Arabic was empty and English had been copied from an unrelated Anas narration, while Bengali already matched the Abdullah ibn ‘Amr report.
- **1395 source/change:** [Sunnah.com Tirmidhi 1395](https://sunnah.com/tirmidhi/16/10), Book 16 / Hadith 10. Restored the source Arabic chain and matn and corrected English to the report that the loss of the world is less significant to Allah than killing a Muslim.
- **1420 problem:** Arabic was empty; English was truncated; Bengali had been inherited from 1419 rather than translated for this separate chain.
- **1420 source/change:** [Sunnah.com Tirmidhi 1420](https://sunnah.com/tirmidhi/16/36), Book 16 / Hadith 36. Restored the distinct Harun ibn Ishaq → Muhammad ibn ‘Abd al-Wahhab → Sufyan chain and its matn; corrected English and prepared a chain-specific Bengali translation including Abu ‘Eisa’s grading.
- **Validation:** Chapter 16 record count unchanged. Both records now have complete Arabic, Bengali and English fields with no schema flags. Tirmidhi Arabic-empty 48 → 46; schema-flagged 53 → 48. Six-collection totals: Arabic-empty 136; schema-flagged 228.


## 4.68 — Tirmidhi 1424, 1424.2, 1438 and 1455: source-text repairs (2026-12-16)

- **1424 and 1424.2:** Replaced pending/inherited Bengali with separate translations of ‘Aishah’s report on averting legal penalties and the Waki‘ alternate route, including the source’s distinction between the raised (marfu‘) and non-raised narration. Source: [Sunnah.com Tirmidhi 1424](https://sunnah.com/tirmidhi/17/2); cross-checked with HadithBD.
- **1438:** Restored the missing Arabic chain and matn, and corrected the unrelated English fallback. Source: [Sunnah.com Tirmidhi 1438](https://sunnah.com/tirmidhi/17/20).
- **1455:** Replaced the pending Bengali translation with a rendering of Ibn ‘Abbas’s report about the ruling concerning intercourse with an animal and Abu ‘Eisa’s source note. Source: [Sunnah.com Tirmidhi 1455](https://sunnah.com/tirmidhi:1455).
- **Validation:** Chapter 17 record count unchanged. These four records now have non-empty Arabic/Bengali/English fields and zero schema flags. Tirmidhi Arabic-empty 46 → 45; schema-flagged 48 → 43. Six-collection totals: Arabic-empty 135; schema-flagged 223.


## 4.69 — Tirmidhi 1425.2, 1433.2, 1433.3, 1904.2, 1904.3, 2048 and 2065: complete Bengali translations (2026-12-16)

- **1425.2:** Translated the Asbat ibn Muhammad → al-A'mash alternate route and its note that this version appears more correct than the preceding route. Source: [Sunnah.com Tirmidhi 1425](https://sunnah.com/tirmidhi/17).
- **1433.2 and 1433.3:** Replaced inherited full-report Bengali text with chain-specific translations. The 1433.2 entry now identifies the Malik route from Abu Hurairah and Zayd ibn Khalid; 1433.3 includes the Layth route and Abu 'Eisa's extended clarification distinguishing the two reports and correcting Ibn 'Uyaynah's conflation. Source: [Sunnah.com Tirmidhi 1433](https://sunnah.com/tirmidhi/17).
- **1904.2 and 1904.3:** Added separate translations for the Ibn 'Umar route about being dutiful to one's maternal aunt, and the Abu Bakr ibn Hafs route that omits Ibn 'Umar from the chain. Preserved Abu 'Eisa's preference for the latter chain. Sources: [Sunnah.com Tirmidhi 1904b](https://sunnah.com/tirmidhi/27/9) and [Tirmidhi 1904c](https://sunnah.com/tirmidhi:1904c).
- **2048 and 2065:** Translated the Ibn 'Abbas report on treatments and ithmid kohl, and the Abu Khizamah report on ruqyah, medicine and divine decree, including the source's chain variants and grading. Sources: [Sunnah.com Tirmidhi 2048](https://sunnah.com/tirmidhi:2048) and [Tirmidhi 2065](https://sunnah.com/tirmidhi:2065).
- **Validation:** Chapters 17, 27 and 28 record counts unchanged. All seven repaired Bengali fields are non-empty and their stale Bengali TEXT_EMPTY flags were removed. Tirmidhi schema-flagged records: 43 → 36; Arabic-empty remains 45. Six-collection schema-flagged total: 223 → 216; Arabic-empty remains 135.


## 4.70 — Tirmidhi 1794, 1820, 1825, 1851 and 1858: restore Arabic and correct inherited translations (2026-12-16)

- **1794:** Restored the Arabic chain/matn for 'Ali's report prohibiting temporary marriage and domesticated donkey meat during Khaybar; replaced the unrelated English fallback. Existing Bengali was retained after source comparison. Source: [Sunnah.com Tirmidhi 1794](https://sunnah.com/tirmidhi:1794).
- **1820:** Restored the Abu Hurairah Arabic matn about food for two being sufficient for three and food for three for four; corrected English that had been inherited from 1819. Source: [Sunnah.com Tirmidhi 1820](https://sunnah.com/tirmidhi/25/34).
- **1825:** Restored Ibn 'Abbas's Arabic matn prohibiting Al-Mujath-thamah, the milk of Al-Jallalah and drinking directly from a water-skin; corrected the unrelated Ibn 'Umar English fallback. Source: [Sunnah.com Tirmidhi 1825](https://sunnah.com/tirmidhi:1825).
- **1851:** Restored the Arabic and replaced the unrelated gourd-eating Bengali/English fallback with the report about eating olives and using their oil, retaining Abu 'Eisa's note on the variation in 'Abdur-Razzaq's transmission. Source: [Sunnah.com Tirmidhi 1851](https://sunnah.com/tirmidhi:1851).
- **1858:** Restored the Arabic and replaced inherited Umar ibn Abi Salamah eating-etiquette text with the report from 'Aishah on saying Bismillah before eating and what to say if one forgets. Source: [Sunnah.com Tirmidhi 1858](https://sunnah.com/tirmidhi/25/75).
- **Validation:** Chapter 25 record count unchanged; all five repaired records now have Arabic, Bengali and English text and zero schema flags. Tirmidhi Arabic-empty 45 → 40; schema-flagged 36 → 31. Six-collection totals: Arabic-empty 135 → 130; schema-flagged 216 → 211.


## 4.71 — Tirmidhi 1884 and 1884.2: restore the Anas report and its alternate chain (2026-12-16)

- **Problem:** Both local records had empty Arabic and Bengali/English text copied from the preceding 'Amr ibn Shu'aib report (Tirmidhi 1883).
- **Changes:** Restored the correct Anas ibn Malik report that the Prophet ﷺ breathed into the drinking vessel three times, including the statement that this was more wholesome and thirst-quenching. For 1884.2, restored the distinct 'Azrah ibn Thabit → Thumamah → Anas route and its Hasan Sahih note.
- **Sources:** [Sunnah.com Tirmidhi 1884](https://sunnah.com/tirmidhi/26/24) and [Tirmidhi 1884b](https://sunnah.com/tirmidhi/26/25).
- **Validation:** Chapter 26 record count unchanged; both records now have Arabic, Bengali and English text and zero schema flags. Tirmidhi Arabic-empty 40 → 38; schema-flagged 31 → 29. Six-collection totals: Arabic-empty 130 → 128; schema-flagged 211 → 209.


## 4.72 — Tirmidhi chapter 43: complete thirteen Bengali translations (2026-12-16)

- **Records repaired:** 2741.2, 2741.3, 2743, 2743.2, 2743.3, 2743.4, 2780.2, 2783.2, 2811, 2811.2, 2846.2, 2855.2 and 2856.2.
- **Changes:** Replaced inherited/pending Bengali with translations of each record's own chain and commentary. Preserved the differences between the Abu Ayyub and 'Ali routes in the sneezing reports; the different Iyas bin Salamah chains; the Usamah-only route; the alternate Ibn 'Umar chain; the Al-Bara red-garment route; and the alternate Aishah chains. Arabic and English were retained where already present.
- **Sources:** [Sunnah.com Tirmidhi chapter 43](https://sunnah.com/tirmidhi/43), including the individual records 2741b/c, 2743b/d, 2780, 2783, 2811b, 2846b, 2855 and 2856b.
- **Validation:** Chapter 43 record count unchanged. Thirteen Bengali TEXT_EMPTY flags cleared. Two chapter-43 records still have Arabic gaps (2787.2 and 2855.2); 2787.2 also needs Bengali verification. Tirmidhi schema-flagged 29 → 16; Arabic-empty remains 38. Six-collection schema-flagged 209 → 196; Arabic-empty remains 128.


## 4.73 — Tirmidhi 2089: restore the separate Al-Hasan mawquf chain (2026-12-16)

- **Problem:** Local record 2089 had empty Arabic and its English repeated the full Abu Hurairah narration from record 2088, while its Bengali correctly represented only the second, mawquf statement from Al-Hasan.
- **Changes:** Restored the second chain: Ishaq ibn Mansur → 'Abdur-Rahman ibn Mahdi → Sufyan Ath-Thawri → Hisham ibn Hassan → Al-Hasan. Corrected English to the statement that they hoped a night's fever would atone for shortcomings caused by sins. Retained the existing Bengali after checking it against this chain.
- **Source:** [Sunnah.com Jami` at-Tirmidhi 2088](https://sunnah.com/tirmidhi/28/54), which contains both the Abu Hurairah report and the separate Al-Hasan statement.
- **Validation:** Chapter 28 count unchanged; record 2089 now has all three language fields and zero schema flags. Tirmidhi Arabic-empty 38 → 37; schema-flagged 16 → 15. Six-collection totals: Arabic-empty 128 → 127; schema-flagged 196 → 195.


## 4.74 — Tirmidhi 2787.2 and 2855.2: restore the remaining chapter-43 Arabic chains (2026-12-16)

- **2787.2:** Restored the alternate Ali ibn Hujr → Isma'il ibn Ibrahim → al-Jurayri → Abu Nadrah → al-Tufawi → Abu Hurairah chain and Abu 'Eisa's note that al-Tufawi is otherwise unknown and the Isma'il route is fuller/longer. Existing Bengali was retained after cross-checking it against this alternate chain. Source: [Tuḥfat al-Aḥwadhī on Tirmidhi 2787](https://hadithunlocked.com/sharh/tirmidhi-mubarakfuri/tirmidhi%3A2787).
- **2855.2:** Restored the Muhammad ibn Bashshar → Yahya ibn Sa'id → Sufyan → al-A'mash → Shaqiq ibn Salamah → 'Abdullah ibn Mas'ud alternate chain. Its Bengali translation had already been completed in section 4.72. Source: [Sunnah.com Tirmidhi 2855](https://sunnah.com/tirmidhi/43/130), cross-checked with the alternate-chain text reproduced in secondary hadith references.
- **Validation:** Chapter 43 now has zero Arabic-empty records and zero schema flags. Tirmidhi Arabic-empty 37 → 35; schema-flagged 15 → 12. Six-collection totals: Arabic-empty 127 → 125; schema-flagged 195 → 192.


## 4.75 — Corrected full Tirmidhi schema audit (2026-12-16)

- A fresh chapter-file scan across all 49 Tirmidhi files found **35 Arabic-empty records and 36 schema-flagged records**. Chapters 1–16 and 33–49 are clear; the remaining flags are concentrated in chapters 18–24 (35 records) plus Tirmidhi 1904 in chapter 27 (one Bengali flag).
- This corrects an undercount in the preceding report snapshot, which had treated chapters 18–24 as clear. The chapter-level scan is now the authoritative count; no hadith text was changed as part of this recount.
- Six-collection totals after correction: Arabic-empty 125; schema-flagged 216. Tirmidhi: Arabic-empty 35; schema-flagged 36.


## 4.76 — Tirmidhi chapters 18–19: correct twelve mismatched records (2026-12-16)

- **Chapter 18:** Repaired 1465, 1471, 1477, 1480, 1484, 1491 and 1492. Several records had Bengali/English text copied from unrelated narrations as well as missing Arabic. Correct reports now cover the oath involving al-Lat/al-'Uzza and gambling, the Prophet's three-day stay after victory, prohibition of predatory animals, cutting from a living animal, warning household snakes, prohibition of separating mother and child, and the Badr captives' ransom decision.
- **Chapter 19:** Repaired 1497, 1498, 1500, 1515 and 1522. Replaced inherited ram-description text with the correct al-Bara route; restored 'Ali's report on defective ears in sacrificial animals; corrected the Uqbah bin 'Amir young-goat report; replaced the unrelated newborn Adhan text with Salman bin 'Amir's 'Aqiqah report; and corrected the English fallback for Samurah's seventh-day 'Aqiqah narration.
- **Chapter 27:** Also completed the Bengali translation of 1904 (the maternal aunt is equivalent to the mother).
- **Validation:** Chapters 18 and 19 now have zero schema flags. Tirmidhi Arabic-empty 35 → 23; schema-flagged 36 → 23. Six-collection totals: Arabic-empty 125 → 113; schema-flagged 216 → 203.
- **Sources:** [Tirmidhi chapter 18](https://sunnah.com/tirmidhi/18), [Tirmidhi chapter 19](https://sunnah.com/tirmidhi/19), and the individual source entries 1496–1498, 1500, 1515 and 1522.


## 4.77 — Tirmidhi chapters 20 and 22: restore three missing Arabic texts (2026-12-16)

- **1526:** Restored the Aishah report: whoever vows to obey Allah should obey Him, and whoever vows to disobey Him must not do so. Corrected the English fallback that repeated the preceding hadith; retained the Bengali translation after verification against the alternate chain and Abu 'Eisa's note.
- **1537:** Restored the Anas report about an elderly man who vowed to walk, and corrected English that had described a woman walking to the Ka'bah. The Prophet ﷺ ordered the man to ride.
- **1637:** Restored the report that Allah admits three people to Paradise through one arrow—the maker, shooter and supplier—and the accompanying exhortation to practice archery and horsemanship. Replaced both Bengali and English text inherited from the preceding horse report.
- **Validation:** Chapters 20 and 22 now have zero schema flags. Tirmidhi Arabic-empty 23 → 20; schema-flagged 23 → 20. Six-collection totals: Arabic-empty 113 → 110; schema-flagged 203 → 200.
- **Sources:** [Tirmidhi 1526](https://sunnah.com/tirmidhi/20/3), [1537](https://sunnah.com/tirmidhi/20/15), [1637](https://sunnah.com/tirmidhi/22).


## 4.78 — Tirmidhi chapter 21: restore ten reports and correct two remaining translations (2026-12-16)

- **Arabic restored:** 1553 (Ibn 'Umar and the Banu Nadir palm trees), 1554 (two shares for the horse and one for the rider), 1558 ('Aishah's report about seeking aid at Badr), 1560 (Abu Musa's share at Khaibar), 1561 ('Ubadah's nafl shares), 1565 (Qabisah bin Hulb and Christian food), 1579 (a woman's pledge of protection), 1599 (the Khumus instruction to the 'Abdul-Qais delegation), 1617 (the Prophet's instructions to army commanders), and 1618 (refraining from attack when the Adhan is heard).
- **Translation corrections:** Replaced inherited English in 1554, 1558, 1560, 1561, 1565, 1579, 1599, 1617 and 1618; corrected Bengali for 1554 and 1560. Record 1562's Abu Qatadah report was restored in Arabic and its English corrected. Record 1561.2's existing Bengali was checked and its English fallback corrected; its Arabic chain remains unresolved.
- **Validation:** Chapter 21 has one remaining schema flag and one Arabic-empty record: 1561.2. Tirmidhi Arabic-empty 20 → 9; schema-flagged 20 → 9. Six-collection totals: Arabic-empty 110 → 99; schema-flagged 200 → 189.
- **Sources:** [Tirmidhi chapter 21](https://sunnah.com/tirmidhi/21), including 1554, 1558, 1561, 1562, 1565, 1579, 1599, 1617 and 1618.


## 4.79 — Tirmidhi chapters 23–24 and final chapter-21 record: clear all remaining text gaps (2026-12-16)

- **Chapter 23:** Restored and corrected 1705 (Ibn 'Umar's shepherd/responsibility report, replacing the unrelated Al-Bara report), 1709 (the Abu Yahya–Mujahid route prohibiting animal fights, without Ibn 'Abbas in this chain), and 1711 (Ibn 'Umar's age at military review, fourteen then fifteen).
- **Chapter 24:** Restored and corrected 1756 (combing every other day), 1757 (Ithmid kohl), 1767 (the supplication when wearing a new garment), 1770 ('Urfajah's gold replacement nose), and 1781 (Umm Hani's report that the Prophet ﷺ entered Makkah with four braids; replaced the unrelated Aishah text copied from 1780).
- **Chapter 21:** Restored the distinct 1561.2 entry (Ibn 'Abbas's report about Dhul-Fiqar, with the commentary on nafl and khumus). Also verified the existing Bengali for 1553 against the Ibn 'Umar palm-tree report and cleared its stale Bengali flag.
- **Validation:** Fresh scan of all 49 Tirmidhi chapter files: 3,998 records; **0 Arabic-empty and 0 schema-flagged records**. Chapters 1–16: 1,426 records clear; 17–32: 743 clear; 33–49: 1,829 clear. Tirmidhi's previous 9 Arabic gaps and 9 flags have been cleared. Six-collection totals now stand at Arabic-empty 90 and schema-flagged 179.
- **Sources:** [Tirmidhi chapter 23](https://sunnah.com/tirmidhi/23), [chapter 24](https://sunnah.com/tirmidhi/24), [1705](https://sunnah.com/tirmidhi/23/36), [1709](https://sunnah.com/tirmidhi/23/41), [1711](https://sunnah.com/tirmidhi/23/44), [1756](https://sunnah.com/tirmidhi/24/37), [1757](https://sunnah.com/tirmidhi/24/39), [1767](https://sunnah.com/tirmidhi/24/50), [1770](https://sunnah.com/tirmidhi/24/54), [1781](https://sunnah.com/tirmidhi/24/69), and [1561, Book 21 Hadith 19](https://sunnah.com/tirmidhi/21/19).


## 4.80 — Phase 6 final pass and six-collection integrity closeout (2026-12-16)

- **Final Phase 6 result:** After the source-verified repairs documented in §4.35–4.79, a fresh scan of all 49 Jami' at-Tirmidhi chapter files confirms 3,998/3,998 records parsed, Arabic-empty 0, Bengali-empty 0, English-empty 0 and schema-flagged records 0. The 4.34 scan was an earlier pre-remediation snapshot and is superseded by this final result.
- **Six-collection result:** Abu Dawud 5,274/43 files; Bukhari 7,589/98; Sahih Muslim 7,360/57; Sunan an-Nasa'i 5,765/52; Sunan Ibn Majah 4,343/38; Jami' at-Tirmidhi 3,998/49. Total: 34,329 records across 337 chapter files. All six phase-level final integrity scans pass with zero parse errors, blank Arabic/Bengali/English fields, schema flags, within-chapter duplicate hadith numbers, or chapter/reference consistency mismatches.
- **Scope limitation:** This closeout verifies repository structure and text-field integrity. It does not claim word-by-word authentication of every translation, sanad or grading; those require separate source-critical review.
