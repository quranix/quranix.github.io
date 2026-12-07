# Quranix Hadith Review & Change Log

> এই নথিতে ছয়টি হাদিস-গ্রন্থের অধ্যায়ভিত্তিক অডিট ও পরিবর্তনের রেকর্ড রাখা হবে। প্রতিটি পরিবর্তনে ব্যবহৃত সোর্স, পরিবর্তনের পরিধি, যাচাইয়ের অবস্থা এবং Git commit উল্লেখ করতে হবে। সোর্স-নির্দিষ্ট প্রমাণ না থাকলে তা স্পষ্টভাবে **অজানা/নথিভুক্ত নয়** বলা হবে; সাধারণ collection-level source list-কে কোনো নির্দিষ্ট হাদিসের প্রমাণ হিসেবে দেখানো হবে না।

- **Repository:** https://github.com/quranix/quranix.github.io
- **Log created:** 2026-12-08
- **Coverage started:** Sahih Muslim এবং Sunan Abu Dawud
- **Status:** প্রাথমিক রেকর্ড; নিচে উল্লেখিত অমীমাংসিত বিষয়গুলো পরবর্তী যাচাইয়ের অপেক্ষায়।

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
- Collection-level provenance report: [quranix-report-updated.txt](./quranix-report-updated.txt)। এতে Muslim-এর ৭,৩৬০ রেকর্ডের মধ্যে Bengali source breakdown হিসেবে original ৭,৩২৪, fallback from English ৩৫, auto-filled ১ উল্লেখ আছে।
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
- [Collection-level provenance report](./quranix-report-updated.txt)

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
