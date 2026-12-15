# Quranix — Repository Integrity & Reliability Work Plan

> এই নথি সাময়িক কাজের তালিকা। প্রতিটি কাজ বাস্তবে সম্পন্ন ও যাচাই হলে সংশ্লিষ্ট item এই ফাইল থেকে **মুছে ফেলতে হবে**—completed section বা archive হিসেবে রেখে দেওয়া যাবে না। সব item মুছে গেলে পুরো ফাইলটি repository থেকে delete করতে হবে।
>
> **কাজের নিয়ম**
> - কাজের আগে বর্তমান `main` branch-এর code পুনরায় inspect করতে হবে।
> - আগে finding reproduce, তারপর minimal fix, তারপর সংশ্লিষ্ট regression test।
> - কোনো item শুধু code edit করলেই complete নয়; নির্ধারিত verification পাস করতে হবে।
> - অনিশ্চিত data অনুমান করে পূরণ করা যাবে না। নির্ভরযোগ্য source না পেলে unresolved রাখতে হবে।
> - একসঙ্গে unrelated কাজ নয়; CSS/JS load order, existing markers ও repository conventions অক্ষুণ্ণ রাখতে হবে।
> - সব code/data change শেষ হওয়ার পরেই প্রয়োজনীয় Service Worker cache/version update করতে হবে।
> - কাজ `main` branch-এ; নতুন branch নয়।
>
> **Baseline snapshot:** `v2.0.344` — 2026-12-15-এর বর্তমান `main` source review। সর্বশেষ HEAD `0c2cd4f`। `index.html` meta version, `sw.js` cache (`quranix-v2.0.344`) ও `update.json` version একই। ছয়টি Hadith collection-এর `meta.json` যোগফল ৩৪,৩২৯ record ও ৩৩৭ chapter; Git tree-তেও ৩৩৭টি `chapter-*.js` ফাইল পাওয়া গেছে। এই সংখ্যা metadata/tree ভিত্তিক; প্রতিটি chapter file-এর record count এখনো আলাদাভাবে গণনা হয়নি। `data/hadith/quranix-report-updated.json`-এর generated date 2026-05-13 এবং তার `totalChunks: 343` বর্তমান ৩৩৭ file-এর সঙ্গে মেলে না। পুরোনো audit-এর Arabic-empty ও schema-flag সংখ্যা এখনো পুনরায় গণনা করা হয়নি।

---

## Phase 0 — বর্তমান source-verified findings (2026-12-15)

নিচের বিষয়গুলো বর্তমান `main` source/tree থেকে পাওয়া; এগুলো এখনো fix করা হয়নি।

### PWA / Update
- `CORE_ASSETS`-এ ২৭টি entry, `update.json`-এ ২৪টি file। root `./` alias বাদে ১১টি core asset update manifest-এ নেই: `fonts/islamic-icons.ttf`, `fonts/hind-siliguri-400.woff`, `icons/icon-192x192.png`, `icons/favicon.ico`, `icons/apple-touch-icon.png`, `fonts/TiroBangla-Regular-bn.woff2`, `fonts/TiroBangla-Italic-bn.woff2`, `quran-data.js`, `data/tafsir-groups.js`, `js/tafsir.js`, `js/cloud-sync.js`।
- `update.json`-এর file size mismatch: `index.html` (+16,037 bytes), `js/core.js` (+11,750), `js/apps.js` (+5,638), `fonts/material-symbols-rounded-w300.woff2` (+592)। Manifest file-size sum 4,114,841 bytes; tree-র প্রকৃত sum 4,148,858 bytes। `size_bytes`-এ 4,120,540 লেখা।
- `LAZY_ASSETS`-এ `images/mushaf-indopak-plain.svg.gz` আছে, কিন্তু বর্তমান Git tree-তে ফাইলটি নেই।
- `sw.js` cache, `index.html` app version ও `update.json` version—তিনটিই `v2.0.344`।

### Tafsir / Mushaf / Hadith
- `js/tafsir.js`-এ `ttsStopAll()`-এর একটি call আছে; ওই ফাইলে definition নেই।
- `js/mushaf.js`-এ `showPage()` IIFE-র ভিতরে declared, কিন্তু `window.showPage` বা `window.qxShowMushafPage` export নেই। `js/core.js`-এ চারটি জায়গায় global `showPage` দিয়ে Mushaf restore করার চেষ্টা আছে।
- `data/hadith.js` ফাইলটি আছে; এতে `QX_HADITH`-এর guarded references আছে, কিন্তু declaration/assignment পাওয়া যায়নি। `index.html`-এর script order-এ আলাদা QX_HADITH data script-ও নেই।
- `data/hadith/bukhari/chapters.json`-এ ৯৮টি entry-র সব `hadith_count` শূন্য; `meta.json.totalHadith` ৭,৫৮৯।
- অন্য পাঁচটি collection-এর `chapters.json` count sum তাদের meta total-এর সঙ্গে মেলে। তবে chapter JS file থেকে actual record count এখনো independently গণনা হয়নি।
- তিনটি metadata file-এর `generatedAt` পুরোনো: Ibn Majah, Muslim ও Nasai—2026-05-13। `quranix-report-updated.json`-ও 2026-05-13; সেখানে `totalChunks: 343`, কিন্তু বর্তমান tree-তে chapter JS file ৩৩৭টি।

### Apps / Android / Repository
- `js/apps.js`-এর Word-by-Word dictionary object-এ পাঁচটি duplicate key: `الذين`, `شر`, `ما`, `الناس`, `كان`।
- `setMode`, `openSurah`, `openJuz`, `triggerPrayerAlert` declaration-এর পরে wrapper assignment দিয়ে পুনরায় assign করা হয়েছে।
- Tracker iframe-এর embedded `qxTrackerSource`-এ production base URL `https://quranix.github.io/` আছে।
- Android manifest-এ `android:allowBackup="true"`।
- Root-এ `.gitignore` নেই।
- Git tree-র মোট tracked file size 821,022,809 bytes; `audio/` 679,611,525 bytes; `data/` 130,012,520 bytes। এগুলো Git tree size, Git history/clone size নয়।

---

## Phase 0 — Findings Revalidation & Baseline

- [ ] ছয়টি collection-এর প্রতিটি `chapter-*.js` থেকে actual record count গণনা করে `meta.json` ও `chapters.json`-এর সঙ্গে মেলানো; বর্তমানে metadata total ৩৪,৩২৯ এবং chapter file ৩৩৭টি—এটি per-record count দিয়ে এখনো প্রমাণিত নয়।
- [ ] Arabic-empty record-এর সংখ্যা collection ও chapter অনুযায়ী পুনরায় গণনা; পুরোনো audit-এর বুখারি ৯, তিরমিযি ৭৪, নাসাঈ ৮৬, ইবনে মাজাহ ৫—মোট ১৭৪—বর্তমান data-তে সত্য কি না যাচাই।
- [ ] `text_schema_issues`-এর বর্তমান flagged record সংখ্যা collection অনুযায়ী পুনরায় গণনা; পুরোনো সংখ্যা তিরমিযি ১২৯, নাসাঈ ১১২, বুখারি ৬৩, ইবনে মাজাহ ১০—মোট ৩১৪—মিলিয়ে দেখা।
- [ ] Tirmidhi Arabic-empty সংখ্যা নিয়ে পুরোনো নথির ৭৬ বনাম পরবর্তী audit-এর ৭৪—কোনটি সঠিক তা record-level হিসাব দিয়ে মীমাংসা।
- [ ] `docs/implementation/qx-hadith-review.md`-এর unresolved বিষয় ও বর্তমান Hadith data মিলিয়ে দেখা; বিশেষত 2026-12-08 Tirmidhi audit-এর ৭৬টি Arabic-empty বনাম পরবর্তী রিপোর্টের ৭৪টি—record-level পুনর্গণনা।
- [ ] `docs/documentation/QURANIX-MASTER-DOCUMENT.md`-এর অসমাপ্ত checklist এবং 2026-12-09-এর `docs/implementation/reading-app-improvements.md` ও সংশ্লিষ্ট commit checklist-এর সঙ্গে বর্তমান findings মিলিয়ে দেখা; পুরোনো checklist-এর প্রতিটি item বর্তমান code-এ verify করা।
- [ ] প্রতিটি finding-কে Confirmed Bug, Data Integrity, Code Quality, Security/Privacy অথবা Runtime-only Verification হিসেবে শ্রেণিবদ্ধ করা।

## Phase 1 — PWA Update & Cache Integrity

### 1.1 Update manifest বনাম Service Worker asset inventory

- [ ] `sw.js`-এর `CORE_ASSETS`, `LAZY_ASSETS` এবং `update.json`-এর `files` তালিকার পার্থক্য নির্ণয়।
- [ ] `index.html`-এ লোড হওয়া এবং runtime-এ প্রয়োজনীয় সব core JS/data asset updater-এর আওতায় আছে কি না যাচাই; বিশেষভাবে `js/tafsir.js`, `js/cloud-sync.js`, `data/tafsir-groups.js`, `quran-data.js`।
- [ ] Font ও icon asset—বিশেষভাবে `islamic-icons.ttf`, `hind-siliguri-400.woff`, `TiroBangla-*`, `icons/*)—এর update strategy যাচাই।
- [ ] শুধু `update.json`-এ নতুন file যোগ করাই যথেষ্ট কি না তা updater-এর বাস্তব cache-copy/download logic দিয়ে যাচাই।
- [ ] একাধিক version পিছিয়ে থাকা installed PWA যেন বর্তমান core asset inventory থেকে সঠিক asset পায়—এমন update reconciliation strategy বাস্তবায়ন।
- [ ] `CORE_ASSETS`-এর বর্তমান asset list update-এর সময় revalidate/replace হয় কি না নিশ্চিত করা।
- [ ] পূর্বে cache হওয়া `LAZY_ASSETS`-এর update/refresh policy নির্ধারণ ও বাস্তবায়ন।
- [ ] অপ্রয়োজনীয় বড় file পুনরায় download কমাতে উপযুক্ত HTTP validator (ETag/Last-Modified) ব্যবহার করা যায় কি না যাচাই; ব্যবহার করলে conditional request ও fallback পরীক্ষা।
- [ ] Update-এর সময় download ব্যর্থ হলে আগের কার্যকর cache অক্ষত রাখা।
- [ ] Update অসম্পূর্ণ হলে নতুন cache আংশিকভাবে active না হওয়া নিশ্চিত করা।
- [ ] Update সফল হওয়ার পর নতুন cache-ই active হচ্ছে—এটি যাচাই।
- [ ] Update-এর পর app reload/activation flow ও user feedback যাচাই।

### 1.2 File size ও manifest validation

- [ ] `update.json`-এর প্রতিটি `size_bytes` বাস্তব repository file-এর byte size-এর সঙ্গে মেলানো।
- [ ] পুরোনো audit-এ উল্লেখিত size mismatch পুনরায় যাচাই: `index.html` (36,843 বনাম 52,880), `js/core.js` (239,956 বনাম 251,706), `js/apps.js` (502,855 বনাম 508,493)।
- [ ] Font ও অন্যান্য asset-এর size mismatch-ও যাচাই ও সংশোধন।
- [ ] Progress bar-এর মোট size ও per-file progress বাস্তব downloaded byte অনুযায়ী হিসাব হচ্ছে কি না পরীক্ষা।
- [ ] Downloaded file-এর byte count প্রত্যাশিত size-এর সঙ্গে না মিললে update reject করা।
- [ ] `update.json` JSON schema, duplicate path, missing path ও invalid size-এর automated validation যোগ/চালু করা।

### 1.3 Update regression

- [ ] Fresh install থেকে update test।
- [ ] আগের একাধিক version/cache থেকে সরাসরি বর্তমান version-এ update test।
- [ ] Wi-Fi/online অবস্থায় update ও offline অবস্থায় graceful fallback test।
- [ ] Update চলাকালে network বিচ্ছিন্ন হলে recovery test।
- [ ] Update-এর পর Tafsir, Cloud Sync, Quran data, font ও icon load test।
- [ ] Service Worker cache ও active controller version বাস্তবে পরীক্ষা।

## Phase 2 — Tafsir & Mushaf Functional Bugs

### 2.1 Tafsir: undefined `ttsStopAll()`

- [ ] বর্তমান `js/tafsir.js`-এ `ttsStopAll()` call এবং পুরো repository-তে তার definition/export পুনরায় যাচাই।
- [ ] Tafsir initialization-এ `say()` call-এর আগে undefined function call হচ্ছে কি না পরীক্ষা।
- [ ] অপ্রাসঙ্গিক TTS call সরানো অথবা প্রকৃত TTS feature থাকলে তার valid implementation নিশ্চিত করা; শুধু guard দিয়ে প্রকৃত bug আড়াল নয়।
- [ ] Tafsir loading state, missing data, fetch failure ও error message flow পরীক্ষা।
- [ ] Error handler-এর ভেতরে আবার error ছুড়ে UI আটকে যাচ্ছে কি না পরীক্ষা।

### 2.2 Mushaf: Resume/Back page restoration

- [ ] `js/core.js`-এর চারটি `showPage()`-নির্ভর Mushaf restore call বর্তমান code-এ পুনরায় যাচাই।
- [ ] `js/mushaf.js`-এর IIFE-র ভেতরের `showPage()` বাইরে থেকে সত্যিই inaccessible কি না নিশ্চিত করা।
- [ ] প্রয়োজন হলে conflict এড়াতে নির্দিষ্ট public API (যেমন `window.qxShowMushafPage`) export করা; generic global `showPage` export নয়।
- [ ] `qxOpenMushaf` ও নতুন public page API-র parameter/initialization contract নির্ধারণ।
- [ ] Saved Mushaf page থেকে Resume কাজ করে কি না পরীক্ষা।
- [ ] Mushaf থেকে Back করলে আগের সঠিক page/position ফিরে আসে কি না পরীক্ষা।
- [ ] Madani ও Indo-Pak Mushaf—দুই layout-এ restore পরীক্ষা।
- [ ] Quran surah/ayah resume flow অপরিবর্তিত আছে কি না regression test।
- [ ] `js/quran.js`-এ `t:"m"` route/restore handling আছে কি না যাচাই এবং duplicate/conflicting navigation এড়ানো।

## Phase 3 — Hadith Data Integrity

### 3.1 Arabic-empty records

- [ ] Phase 0-তে পাওয়া প্রতিটি Arabic-empty record-এর collection, chapter file, hadith number ও local index তালিকাভুক্ত করা।
- [ ] প্রতিটি record-এর authoritative Arabic source শনাক্ত; collection-level source list-কে নির্দিষ্ট hadith-এর প্রমাণ হিসেবে ব্যবহার নয়।
- [ ] Arabic text পাওয়া গেলে মূল source-এর সঙ্গে হরকত/চিহ্নসহ যথাসম্ভব নির্ভুল মিলিয়ে নেওয়া।
- [ ] Source-এ text অনুপস্থিত/অপ্রাপ্য হলে অনুমান করে Arabic যোগ না করা; unresolved হিসেবে নথিভুক্ত করা।
- [ ] Arabic text যোগ/সংশোধনের পর record count, duplicate, chapter reference ও JSON/JS parse পুনরায় পরীক্ষা।

### 3.2 `text_schema_issues` flags

- [ ] বর্তমান flagged record-গুলোর পূর্ণ তালিকা collection/chapter/hadith number অনুযায়ী তৈরি।
- [ ] প্রতিটি flag-এর language, issue code ও সংশ্লিষ্ট field আলাদাভাবে পরীক্ষা।
- [ ] False-positive flag এবং প্রকৃত missing/invalid text আলাদা করা।
- [ ] সংশ্লিষ্ট text সত্যিই ঠিক না করে flag সরানো যাবে না।
- [ ] Resolved flag কেবল evidence ও field validation-এর পরে সরানো।
- [ ] Arabic, Bengali, English, sanad, grade ও reference—কোন field পরিবর্তিত হয়েছে তা প্রতিটি পরিবর্তনে নথিভুক্ত।
- [ ] পরিবর্তনের পরে flagged count ও data integrity পুনরায় গণনা।

### 3.3 `QX_HADITH` metadata

- [ ] `data/hadith.js` ফাইলটি repository-তে আছে; এতে `QX_HADITH`-এর guarded use আছে, কিন্তু এই ফাইলে কোনো declaration/assignment নেই—এটি বর্তমান source inspection-এ পাওয়া গেছে।
- [ ] Repository-wide search ও script-load order/history দিয়ে global definition সত্যিই অনুপস্থিত কি না চূড়ান্তভাবে নিশ্চিত করা।
- [ ] প্রয়োজনীয় hadith extra title/topic metadata-র প্রকৃত source খুঁজে বের করা।
- [ ] Source পাওয়া গেলে বর্তমান data architecture-এ metadata যুক্ত করা।
- [ ] Source না পাওয়া গেলে fabricated title/topic না দেখিয়ে safe fallback রাখা।
- [ ] Hadith page-এ title/topic display ও missing metadata fallback পরীক্ষা।

### 3.4 Chapter metadata consistency

- [ ] বর্তমান `data/hadith/bukhari/chapters.json`-এ ৯৮টি chapter entry-র `hadith_count` শূন্য; অথচ `meta.json.totalHadith` ৭,৫৮৯। প্রতিটি Bukhari chapter file থেকে count গণনা করে সঠিক chapter count বসানো এবং মোট ৭,৫৮৯-এর সঙ্গে মিলানো।
- [ ] অন্য পাঁচটি collection-এর `chapters.json` count sum তাদের `meta.json.totalHadith`-এর সঙ্গে মেলে—এটি chapter-file record count দিয়ে পুনরায় যাচাই।
- [ ] `meta.json.generatedAt` তারিখগুলোর freshness যাচাই; Ibn Majah, Muslim ও Nasai-র metadata এখনো 2026-05-13 দেখায়।
- [ ] `data/hadith/quranix-report-updated.json` ও `docs/source/quranix-report-updated.txt`-এর 2026-05-13 পুরোনো chunk/record/language সংখ্যা বর্তমান repository-র সঙ্গে মিলিয়ে হালনাগাদ করা।

### 3.5 Hadith audit documentation

- [ ] `docs/implementation/qx-hadith-review.md`-এ প্রতিটি পরিবর্তনের date, exact record, file, before/after, source URL/page, verification status ও commit যোগ করা।
- [ ] Collection-level provenance-কে record-level citation হিসেবে উপস্থাপন না করা।
- [ ] Unresolved record ও verified correction স্পষ্টভাবে পৃথক রাখা।
- [ ] সব ছয়টি collection-এর chapter count, record count, duplicate ও reference consistency পুনরায় যাচাই।

## Phase 4 — Apps.js Dictionary & Code Quality

### 4.1 Word-by-Word dictionary duplicate keys

- [ ] `js/apps.js`-এর Word-by-Word `DICT` object-এর duplicate Arabic key পুনরায় শনাক্ত।
- [ ] পুরোনো audit-এ উল্লিখিত `ما`, `كان`, `شر`, `الناس`, `الذين` key-এর সব occurrence ও value যাচাই।
- [ ] Duplicate key merge করার আগে প্রতিটি অর্থের সঠিকতা যাচাই; ভিন্ন context-এর অর্থ অকারণে বাদ নয়।
- [ ] Duplicate-free dictionary তৈরি।
- [ ] সংশ্লিষ্ট শব্দের lookup, diacritics stripping ও prefix fallback regression test।
- [ ] Dictionary change-এ unrelated translation entry হারায়নি তা যাচাই।

### 4.2 Function reassignment wrappers

- [ ] `setMode`, `openSurah`, `openJuz`, `triggerPrayerAlert` declaration ও পরবর্তী wrapper assignment-এর বর্তমান ব্যবহার যাচাই।
- [ ] প্রতিটি wrapper-এর original function, call order, closure ও this/context dependency বোঝা।
- [ ] Minimal safe refactor; behavior change ছাড়া অপ্রয়োজনীয় architecture rewrite নয়।
- [ ] Mode switch, Surah open, Juz open ও prayer alert regression test।

### 4.3 Variable scope/redeclaration

- [ ] `data`, `getFs`, `low`, `start`, `end`, `k`-এর reported redeclaration বর্তমান code-এ পুনরায় যাচাই।
- [ ] প্রকৃত shadowing, accidental overwrite বা scope collision শনাক্ত।
- [ ] কেবল বাস্তব ঝুঁকি থাকলে variable scope/name সংশোধন।
- [ ] সংশ্লিষ্ট feature regression test।

## Phase 5 — Android, Offline Assets & Repository Hygiene

### 5.1 Tracker iframe base URL

- [ ] `index.html`-এর embedded `qxTrackerSource`-এ `<base href="https://quranix.github.io/">` বর্তমানেও আছে কি না যাচাই।
- [ ] Tracker-এর relative font, CSS, JS ও image URL inventory তৈরি।
- [ ] Web ও Capacitor Android উভয় environment-এ asset path resolution ঠিক করা।
- [ ] Android offline অবস্থায় Tracker font ও assets load হয় কি না পরীক্ষা।
- [ ] Tracker-এর localStorage/data bridge ও existing functionality অক্ষত রাখা।

### 5.2 Android Auto Backup privacy

- [ ] `AndroidManifest.xml`-এ `android:allowBackup="true"` বর্তমানেও আছে কি না যাচাই।
- [ ] Android Auto Backup-এ কোন app data/preferences অন্তর্ভুক্ত হয় তা নির্ণয়।
- [ ] Tracker data, bookmarks/saves, local preferences ও cloud-sync state-এর backup প্রয়োজনীয়তা নির্ধারণ।
- [ ] OAuth token, authorization state বা sensitive credential backup হওয়া ঠেকাতে উপযুক্ত exclusion rule পরীক্ষা।
- [ ] Backup policy বদলালে data loss/restore impact যাচাই।
- [ ] User data backup অকারণে বন্ধ না করা; evidence অনুযায়ী minimal policy নির্ধারণ।

### 5.3 Asset cleanup

- [ ] `sw.js`-এর `LAZY_ASSETS`-এ `images/mushaf-indopak-plain.svg.gz` reference বর্তমানেও আছে কি না যাচাই।
- [ ] File web repository-তে অনুপস্থিত, কিন্তু Android preparation script generated asset তৈরি করে কি না যাচাই।
- [ ] Web runtime-এ dead reference হলে শুধু web lazy list থেকে সরানো।
- [ ] `scripts/prepare-android-web.mjs`-এর generated asset behavior অক্ষত রাখা।
- [ ] Mushaf SVG duplicate/asset reference regression check।

### 5.4 Repository size & ignore rules

- [ ] Repository-তে `.gitignore` অনুপস্থিত কি না যাচাই।
- [ ] Build output, IDE metadata, OS temporary files ও local secrets-এর জন্য প্রয়োজনীয় ignore rules নির্ধারণ।
- [ ] Existing tracked files ভুল করে untrack/delete না করা।
- [ ] Audio/data size ও GitHub Pages deployment limit-এর বর্তমান অবস্থা যাচাই।
- [ ] কোনো existing audio বা Hadith data user approval ছাড়া সরানো/কমপ্রেস নয়।

## Phase 6 — Full Regression & Release Verification

### 6.1 Static checks

- [ ] সব `js/*.js`, `data/*.js` ও `sw.js` syntax check।
- [ ] `index.html`-এর সব local asset reference resolve হয় কি না যাচাই।
- [ ] CSS/font/icon asset path ও case-sensitivity check।
- [ ] `update.json` schema, path existence ও byte-size integrity check।
- [ ] Hadith six collections-এর parse, record count, duplicate ও reference consistency check।
- [ ] Audio manifest-এর ১১৪টি row/file mapping পুনরায় যাচাই।

### 6.2 Browser/PWA runtime

- [ ] Desktop browser-এ app startup, navigation ও console error check।
- [ ] Mobile browser-এ responsive layout ও navigation check।
- [ ] Tafsir success, loading, missing-data ও network-error states test।
- [ ] Mushaf Resume/Back এবং page-position restoration test।
- [ ] Hadith search, chapter navigation ও detail display test।
- [ ] Word-by-Word dictionary regression test।
- [ ] Online থেকে offline transition ও offline cold start test।
- [ ] পুরোনো installed PWA থেকে বর্তমান version-এ update test।
- [ ] Update failure/rollback/retry test।

### 6.3 Android runtime

- [ ] `npm run prepare:android` সফলভাবে চালানো।
- [ ] `npx cap sync android` দিয়ে web asset sync যাচাই।
- [ ] Android Studio থেকে APK build।
- [ ] APK-তে Tracker font/assets offline test।
- [ ] Mushaf, Tafsir, Hadith ও audio feature runtime test।
- [ ] Android backup/restore policy যাচাই।
- [ ] Debug/Release build-এ OAuth ও Cloud Backup regression test।

### 6.4 Final release integrity

- [ ] App version, `sw.js` cache version ও `update.json` version সামঞ্জস্য।
- [ ] সব পরিবর্তিত asset update manifest-এ সঠিকভাবে অন্তর্ভুক্ত।
- [ ] Release-এর পরে fresh install ও existing PWA update—দুই পথেই smoke test।
- [ ] Static, Browser, PWA ও Android verification result আলাদাভাবে নিশ্চিত।
- [ ] সব Phase-এর সব item সম্পন্ন ও যাচাইকৃত হওয়ার পরে এই tracking file delete করা।

---

## Completion & deletion rule

এই ফাইলের কোনো কাজ complete হিসেবে গণ্য হবে কেবল তখনই, যখন:
1. সংশ্লিষ্ট code/data change সম্পন্ন;
2. নির্ধারিত verification পাস;
3. প্রয়োজনীয় documentation/change log update সম্পন্ন;
4. কাজের item এই ফাইল থেকে মুছে ফেলা হয়েছে।

**শেষ item-টিও মুছে গেলে `docs/REPOSITORY-INTEGRITY-PHASES.md` delete করতে হবে।** অসম্পূর্ণ item থাকলে ফাইল delete করা যাবে না।
