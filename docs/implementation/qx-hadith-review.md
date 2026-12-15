# Quranix Hadith Review & Change Log

> এই নথিতে ছয়টি হাদিস-গ্রন্থের অধ্যায়ভিত্তিক অডিট ও পরিবর্তনের রেকর্ড রাখা হবে। প্রতিটি পরিবর্তনে ব্যবহৃত সোর্স, পরিবর্তনের পরিধি, যাচাইয়ের অবস্থা এবং Git commit উল্লেখ করতে হবে। সোর্স-নির্দিষ্ট প্রমাণ না থাকলে তা স্পষ্টভাবে **অজানা/নথিভুক্ত নয়** বলা হবে; সাধারণ collection-level source list-কে কোনো নির্দিষ্ট হাদিসের প্রমাণ হিসেবে দেখানো হবে না।

- **Repository:** https://github.com/quranix/quranix.github.io
- **Log created:** 2026-12-08
- **Coverage started:** Sahih Muslim এবং Sunan Abu Dawud
- **Status:** প্রাথমিক রেকর্ড; নিচে উল্লেখিত অমীমাংসিত বিষয়গুলো পরবর্তী যাচাইয়ের অপেক্ষায়।

---

## 0. 2026-12-15 — ছয়টি collection-এর record-level baseline পুনঃযাচাই

এই তারিখে বর্তমান `main` branch-এর সব ৩৩৭টি `chapter-*.js` file-এর প্রতিটি record parse করে গণনা করা হয়েছে। Collection total `meta.json` এবং `chapters.json`—দুই জায়গার total-এর সঙ্গে মিলে।

2026-12-09-এর audit commit `bc929d9` থেকে বর্তমান `main` পর্যন্ত compare-এ Hadith chapter JS-এর মধ্যে শুধু Tirmidhi chapter 32, 35, 39 ও 43-এর header comment বদলেছে; record body বদলায়নি। তাই আগের within-chapter duplicate ও `chapter` বনাম `reference.chapter`/source-reference scan এখনও একই record dataset-এর ওপর প্রযোজ্য।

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

**Data correction commits**
- Bukhari chapter counts: [1f0084d](https://github.com/quranix/quranix.github.io/commit/1f0084deb4f965e71dbb8ba8d5c10723db4492f0)
- Tirmidhi chapter 32: [9bb849a](https://github.com/quranix/quranix.github.io/commit/9bb849ae0b0b02c24bc7c54fa0efdd4bb02545ff)
- Tirmidhi chapter 35: [cfe053a](https://github.com/quranix/quranix.github.io/commit/cfe053ab098bf04ff52bd4accd262882e43281ad)
- Tirmidhi chapter 39: [5d07db7](https://github.com/quranix/quranix.github.io/commit/5d07db750dabd9dc2b84f409d629f6a7594d37c6)
- Tirmidhi chapter 43: [d1a4130](https://github.com/quranix/quranix.github.io/commit/d1a4130e04cda59a3bced4e554161e4811609b9f)

**Audit reports refreshed**
- [JSON report](https://github.com/quranix/quranix.github.io/commit/8009629f3f0e4a7de08836bd4fd560ec2e02b481)
- [Text report](https://github.com/quranix/quranix.github.io/commit/e617ea144e152b30e354a40dec64e728f6bc097e)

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
- **Commit:** [970ef7d — Fix Sahih Muslim chapter metadata and hadith counts](https://github.com/quranix/quranix.github.io/commit/970ef7dec5bb6ec8ebd870fd8cbe09193d7ed81d)

### 1.3 পরিবর্তন M-02 — meta.json-এর Bengali chapter names

- **তারিখ:** 2026-12-07
- **ফাইল:** `data/hadith/muslim/meta.json`
- **সমস্যা:** ৫৭টি entry-র `name_bn`-এ Bengali নামের বদলে English নাম ছিল।
- **করা পরিবর্তন:** `name_bn`-এর মান chapter ID অনুযায়ী `chapters.json`-এর Bengali `name_bn` থেকে কপি করা হয়। `generatedAt` 2026-12-08 করা হয়।
- **ব্যবহৃত সোর্স:** Quranix-এর নিজস্ব `data/hadith/muslim/chapters.json`; কোনো বাহ্যিক বাংলা অনুবাদ/প্রকাশনা ব্যবহার করা হয়নি।
- **Commit:** [50a1746 — Align Sahih Muslim metadata Bengali chapter names](https://github.com/quranix/quranix.github.io/commit/50a1746c55f38a473ff39120ce074e66fa56fd74)

**গুরুত্বপূর্ণ পুনঃযাচাই নোট (M-02):**
এই লগ প্রস্তুতের সময় বর্তমান `chapters.json` ও `meta.json` পাশাপাশি পরীক্ষা করে দেখা গেছে, দুই ফাইলের English chapter title-গুলোর ক্রম/বিষয় সব ID-তে এক নয়। উদাহরণ: `chapters.json`-এ ID 3 = “Prayers”, কিন্তু `meta.json`-এ ID 3 = “The Book of Menstruation”; ID 4-এও শিরোনাম ভিন্ন। ফলে শুধু ID মিলিয়ে Bengali নাম কপি করার পদ্ধতি chapter-title alignment প্রমাণ করে না এবং কিছু `name_bn` ভুল chapter-এর সঙ্গে যুক্ত হয়ে থাকতে পারে। M-02 commit-টি ইতিহাস হিসেবে রাখা হলো; এই অসঙ্গতি এই লগ-লেখার কাজে সংশোধন করা হয়নি। সঠিক mapping মূল source chapter numbering/title যাচাই করে আলাদাভাবে ঠিক করতে হবে।

### 1.4 পরিবর্তন M-03 — service worker cache version

- **তারিখ:** 2026-12-07
- **ফাইল:** `sw.js`
- **পরিবর্তন:** cache version `quranix-v2.0.225` থেকে `quranix-v2.0.226` করা হয়, যাতে Muslim metadata update-এর পর পুরোনো cache version আর ব্যবহার না হয়।
- **ব্যবহৃত সোর্স:** এটি hadith content source নয়; Quranix-এর নিজস্ব deployment/cache versioning।
- **Commit:** [dd89713 — Bump cache for Sahih Muslim metadata fixes](https://github.com/quranix/quranix.github.io/commit/dd897131b3e0fe81ac9dfbc753f0ab5400851d71)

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
- **ব্যবহৃত সোর্স:** Quranix-এর নিজস্ব `chapter-41.js` record-এর field inspection। এই নির্দিষ্ট flag অপসারণের জন্য কোনো বাহ্যিক হাদিস-ওয়েবসাইট/মুদ্রিত সংস্করণের citation commit-এ উল্লেখ নেই। অতএব বাহ্যিক source verification **নথিভুক্ত নয়**।
- **Commit:** [86b95fa — Clear resolved source flags for Abu Dawud 4552](https://github.com/quranix/quranix.github.io/commit/86b95fae534ec04b76bcba75ac3475f0ed291929)

### 2.3 পূর্ববর্তী অডিটে চিহ্নিত, কিন্তু পরিবর্তন করা হয়নি

পূর্ববর্তী Chapter 1 review note-এ:
- Hadith 285-এর Bengali text 284 থেকে auto-filled হওয়ার সন্দেহ/চিহ্ন ছিল।
- Hadith 300-এ Bengali translation pending marker এবং English text-সংক্রান্ত marker ছিল।
- এগুলোকে সংশোধিত বলে গণ্য করা যাবে না; নির্ভরযোগ্য Bengali source দিয়ে যাচাই ও সংশোধনের প্রমাণ এই change log-এ নেই।

### 2.4 পরিবর্তনের সীমা

A-01 কেবল schema issue metadata পরিষ্কার করেছে। Hadith 4552-এর Bengali অনুবাদকে নতুন করে যাচাই বা সংশোধন করা হয়েছে—এমন দাবি করা হচ্ছে না। Abu Dawud-এর অন্য কোনো chapter/hadith text change এই নথিতে অন্তর্ভুক্ত করা হয়নি, কারণ এখানে যাচাই করা commit history-তে A-01 ছাড়া অন্য text correction-এর প্রমাণ পাওয়া যায়নি।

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
9. সংশ্লিষ্ট commit URL।
10. post-change verification ফলাফল।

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

**Commits**
- `chapter-32.js`: https://github.com/quranix/quranix.github.io/commit/086d89939fd0601d48719da4d9f3acbd71b4598a
- `chapter-35.js`: https://github.com/quranix/quranix.github.io/commit/ab32890e22b0dd6dba19116811574be066272d09
- `chapter-39.js`: https://github.com/quranix/quranix.github.io/commit/c8f34c47a5a3072f520f403f773f617d0e6d4e05
- `chapter-43.js`: https://github.com/quranix/quranix.github.io/commit/209f054f40df7843a97403bd8d686ff5f72856ce
- `chapter-47.js`: https://github.com/quranix/quranix.github.io/commit/de841bb9f4dd343124e43c3d85b85391f632aac8
- `chapter-49.js`: https://github.com/quranix/quranix.github.io/commit/4b39630e9e823b4959872defe98bb5b843ba09ae

### 3.3 T-02 — chapters.json ও meta.json পুনর্গঠন

- **সমস্যা:** `chapters.json`-এ ৪৯টি entry থাকলেও প্রতিটি `hadith_count` ছিল ০। ID 15–49-এর title mapping Sunnah.com-এর book sequence-এর সঙ্গে মিলছিল না। `meta.json`-এ ৪৯টি `name_en` ও `name_bn`-ই generic “Book N” placeholder ছিল।
- **করা পরিবর্তন:**
  - Sunnah.com collection index-এর book sequence অনুসারে ID 15–49-এর English ও Bengali chapter title সংশোধন।
  - ৪৯টি chapter-এর count সংশ্লিষ্ট chapter file-এ থাকা record গুনে বসানো।
  - `meta.json`-এর ৪৯টি নাম `chapters.json`-এর সঙ্গে সামঞ্জস্যপূর্ণ করা।
  - `meta.json.totalHadith` = ৩,৯৯৮ এবং `generatedAt` = 2026-12-08।
- **যাচাই:** ৪৯টি entry, কোনো zero count নেই, chapter count-এর যোগফল ৩,৯৯৮; `meta.json`-এ কোনো “Book N” placeholder নেই।
- **সীমা:** Bengali chapter title-গুলো English title-এর অর্থানুগ নামকরণ; এগুলো কোনো প্রকাশিত বাংলা অনুবাদ থেকে উদ্ধৃত নয়।
- `chapters.json`: https://github.com/quranix/quranix.github.io/commit/b163aed490e76853810da20792ea8c31df116b24
- `meta.json`: https://github.com/quranix/quranix.github.io/commit/d696f24d9439d5ebf8baee81159ce1e5f7b50367

### 3.4 T-03 — Service worker cache

- **ফাইল:** `sw.js`
- **পরিবর্তন:** cache version `quranix-v2.0.226` থেকে `quranix-v2.0.227`।
- **কারণ:** Tirmidhi chapter data ও metadata update-এর পর পুরোনো cached content invalid করা।
- **Commit:** https://github.com/quranix/quranix.github.io/commit/070e0201db21fe161d70b488408cd810a20f4857

### 3.5 দ্বিতীয় ধাপের জন্য অমীমাংসিত বিষয়

- ১২৯টি issue-flagged record-এর প্রতিটি flag যাচাই; false-positive হলে শুধু প্রমাণসহ flag সংশোধন।
- ফাঁকা Arabic text, Bengali fallback/pending এবং auto-filled translation আলাদা করে record-level source verification।
- 2298 ও 2795-এর chapter move-এর পরে source/destination file-এ local numbering sequence ও chapter totals পুনরায় যাচাই।
- Hadith 3723-এর final অবস্থান `chapter-47.js`, Book 47 / Hadith 325; সাময়িক ভুল স্থানান্তরটি সংশোধন করা হয়েছে।
- কোনো Arabic, sanad, translation বা grading নির্ভরযোগ্য নির্দিষ্ট source ছাড়া পরিবর্তন করা হবে না।

### 3.6 প্রাথমিক অডিটে সংশোধনযোগ্য ভুল নোট

- আগের প্রাথমিক বার্তায় বলা হয়েছিল 2298 → Chapter 35, 2795 → Chapter 43, 3723 → Chapter 49। তৃতীয় সিদ্ধান্তটি ভুল; Sunnah.com-এর নির্দিষ্ট page-এ 3723 = Book 47 / Hadith 325। তাই 3723 স্থানান্তর করা হয়নি।
- আগের প্রাথমিক বার্তায় chapter title mismatch-এর সীমা/ক্রম যথাযথভাবে নির্দিষ্ট করা হয়নি। সংশোধিত title mapping এখন collection index-এর সঙ্গে মিলিয়ে করা হয়েছে।
- আগের প্রাথমিক বার্তায় ১০২টি schema issue বলা হয়েছিল; পূর্ণ chapter scan-এ ১২৯টি issue-flagged record পাওয়া গেছে। ১০২ সংখ্যাটি বাতিল।
- এই section-এর record count ও file state 2026-12-08-এর main branch যাচাইয়ের ভিত্তিতে লেখা।



### 3.7 T-01 follow-up — Hadith 3723-এর ভুল সাময়িক স্থানান্তর ফিরিয়ে দেওয়া

- **কারণ:** Sunnah.com-এর নির্দিষ্ট Hadith 3723 page-এ In-book reference = Book 47 / Hadith 325। তাই `chapter-49.js` / Book 49 / Hadith 120-এ স্থানান্তরটি ভুল ছিল।
- **করা correction:** রেকর্ডটি `chapter-49.js` থেকে `chapter-47.js`-এ ফিরিয়ে আনা হয়েছে; `chapter=47` এবং `reference={chapter:47, hadith:325}` পুনঃস্থাপন।
- **চূড়ান্ত count:** Chapter 47 = 424; Chapter 49 = 351; collection total = 3,998।
- **সংশোধনী commits:**
  - `chapter-47.js`: https://github.com/quranix/quranix.github.io/commit/07446b28cce3764c27a99e50153c87fa4ec6c857
  - `chapter-49.js`: https://github.com/quranix/quranix.github.io/commit/ae3a8cdcb57045e5701ab8b8eed68c1056434aa8
  - `chapters.json`: https://github.com/quranix/quranix.github.io/commit/737f2a3dd5b3b102aada9d2390df3ee883a305fb
  - `sw.js`: https://github.com/quranix/quranix.github.io/commit/9cc0e5842b97b2d92af558ea7f4be76437cab242
- **Cache version:** `quranix-v2.0.228`।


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

**পরবর্তী যাচাইয়ের অগ্রাধিকার**
1. ফাঁকা Arabic field-গুলোর নির্দিষ্ট হাদিস-উৎস থেকে মূল আরবি উদ্ধার।
2. Bengali fallback record-এ বাংলা পাঠ আসলে ইংরেজির অনুবাদ/placeholder কি না যাচাই।
3. Auto-filled Bengali/English record-এ sanad ও matn আলাদা কি না মিলিয়ে দেখা; একই matn হলেও sanad আলাদা হলে পূর্ণ record duplicate নয়।
4. `text_schema_issues`-এর false positive হলে field পরীক্ষা করে শুধু flag ঠিক করা; প্রকৃত missing text হলে source না পাওয়া পর্যন্ত unresolved রাখা।

**এই পর্যায়ে দ্বিতীয় ধাপের content correction commit করা হয়নি।** উপরের তালিকা audit inventory; কোনো অনুবাদ বা আরবি পাঠকে সংশোধিত বলে গণ্য করা যাবে না।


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
