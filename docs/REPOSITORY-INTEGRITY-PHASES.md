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
> **Baseline snapshot:** `v2.0.353` — 2026-12-15। `index.html`, `sw.js`, `update.json` ও Android Gradle version একই release line-এ (Android versionCode 353)। ছয়টি Hadith collection-এর ৩৩৭টি chapter file record-level parse হয়েছে: মোট ৩৪,৩২৯ record; collection totals `meta.json` ও `chapters.json`-এর সঙ্গে মেলে। Arabic-empty ১৭৪টি, schema-flagged ৩১৩টি। PWA manifest-এ ৪০টি file; core coverage, path existence ও byte-size integrity pass। Git tree 821,033,124 bytes (783 MiB); GitHub Pages 1 GB published-site limit-এর নিচে।

---

## Phase 0 — বর্তমান source-verified baseline ও resolved findings (2026-12-15)

এখানে বর্তমান `main`-এ যাচাইকৃত অবস্থা, সংশোধিত finding এবং এখনো খোলা ঝুঁকি আলাদা করে রাখা হয়েছে।

### PWA / Update
- PWA updater fix commits `72b9307`, `abbf3b2`, `a8e0abd` ও `97b7ce4`-এ `CORE_ASSETS`-এর ২৬টি বাস্তব asset manifest-এ রাখা হয়েছে; এখন ৪০টি file আছে। সর্বশেষ manifest size sum 8,975,774 bytes।
- Manual updater manifest-এর core asset coverage, duplicate path, scope/path ও total size preflight-এ যাচাই করে; downloaded file-এর byte count না মিললে update reject করে। Client-side validator ও `npm run validate:update` schema/path/duplicate/file-size/total-size/version/core-asset coverage পরীক্ষা করে; GitHub Actions run `49609092494` সফল।
- `LAZY_ASSETS`-এ থাকা অনুপস্থিত `images/mushaf-indopak-plain.svg.gz` reference সরানো হয়েছে; plain SVG repository-তে আছে এবং Android preparation script compressed file না পেলে plain SVG রাখে। Manual update-এ আগে cache হওয়া lazy assets ETag/Last-Modified দিয়ে revalidate হয়।
- `sw.js` cache, `index.html` app version ও `update.json` version—তিনটিই `v2.0.353`; Android Gradle versionCode/versionName-ও 353 / 2.0.353।

### Tafsir / Mushaf / Hadith
- Tafsir-এর `say()` error handler থেকে undefined `ttsStopAll()` call সরানো হয়েছে; commit v2.0.348। Runtime loading/error-flow test এখনো বাকি।
- Mushaf-এর nested `showPage()`-এর জন্য `window.qxShowMushafPage` public API যোগ করা হয়েছে এবং `js/core.js`-এর চারটি restore call নতুন API-তে নেওয়া হয়েছে; commit v2.0.348। Runtime resume/back test এখনো বাকি।
- `QX_HADITH`-এর repository-wide definition/source পাওয়া যায়নি; `data/hadith.js`-এর দুই ব্যবহারই `typeof` guard-এ আছে। অতিরিক্ত title/topic না দেখালেও ReferenceError হয় না; metadata source না পাওয়া পর্যন্ত fallback-ই রাখা হয়েছে।
- Bukhari-র ৯৮টি chapter file record-level parse করে গোনা হয়েছে: মোট ৭,৫৮৯; প্রতিটি file header-এর count মিলে। `chapters.json`-এর সব `hadith_count` শূন্য ছিল—সেগুলো সংশোধন করে ৯৮টি count-এর যোগফল ৭,৫৮৯ করা হয়েছে (commit `1f0084d`); PWA manifest-এ ফাইলটি যোগ করা হয়েছে।
- ছয়টি collection-এর ৩৩৭টি chapter file-এর record-level count যোগফল ৩৪,৩২৯; প্রতিটি collection-এর যোগফল `meta.json` ও `chapters.json` total-এর সঙ্গে মেলে। Tirmidhi-র চারটি ভুল file-header count (chapter 32, 35, 39, 43) প্রকৃত count অনুযায়ী সংশোধন করা হয়েছে (v2.0.347)।
- Arabic-empty record: Bukhari ৯, Abu Dawud ০, Ibn Majah ৫, Muslim ০, Nasai ৮৬, Tirmidhi ৭৪—মোট ১৭৪। পুরোনো Tirmidhi ৭৬ বনাম ৭৪ অসঙ্গতি মিটেছে: বর্তমান count ৭৪।
- `text_schema_issues`-যুক্ত record: Bukhari ৬২, Abu Dawud ০, Ibn Majah ১০, Muslim ০, Nasai ১১২, Tirmidhi ১২৯—মোট ৩১৩। পুরোনো audit-এর Bukhari ৬৩/মোট ৩১৪ বর্তমান record-level count-এ ১ বেশি ছিল।
- তিনটি metadata file-এর `generatedAt` পুরোনো: Ibn Majah, Muslim ও Nasai—2026-05-13। Report-এর record-level counts 2026-12-15-এ আপডেট হয়েছে; source/license ও integration-এর কিছু অংশ historical snapshot হিসেবে রয়ে গেছে।

### Apps / Android / Repository
- `js/apps.js`-এর Word-by-Word dictionary-তে পাঁচটি duplicate key ছিল; প্রতিটির সর্বশেষ কার্যকর value রেখে duplicate সরানো হয়েছে (v2.0.349)।
- `setMode`, `openSurah`, `openJuz`, `triggerPrayerAlert`-এর wrapper assignment আছে; source review-এ এগুলো navigation/history ও app-badge behavior-এর intentional wrapper, immediate scope bug পাওয়া যায়নি।
- Tracker iframe-এর `qxTrackerSource` থেকে hard-coded GitHub Pages `<base>` সরানো হয়েছে; relative font path এখন parent app origin অনুসরণ করে।
- Android manifest-এ `android:allowBackup="true"`।
- Root `.gitignore` যোগ হয়েছে; `node_modules`, generated `www`, Gradle/build output, IDE files, local signing artifacts ও `.env` ignore করে।
- Git tree-র মোট tracked file size 821,033,124 bytes (783 MiB); `audio/` 679,611,525 bytes; `data/` 130,013,120 bytes। GitHub API repository size 736,894 KB। GitHub Pages published-site maximum 1 GB; বর্তমান tree-তে প্রায় 241 MiB theoretical headroom আছে।

---

## Phase 0 — Findings Revalidation & Baseline

- [ ] `docs/documentation/QURANIX-MASTER-DOCUMENT.md`-এর অসমাপ্ত checklist এবং 2026-12-09-এর `docs/implementation/reading-app-improvements.md` ও সংশ্লিষ্ট commit checklist-এর সঙ্গে বর্তমান findings মিলিয়ে দেখা; পুরোনো checklist-এর প্রতিটি item বর্তমান code-এ verify করা।
- [ ] প্রতিটি finding-কে Confirmed Bug, Data Integrity, Code Quality, Security/Privacy অথবা Runtime-only Verification হিসেবে শ্রেণিবদ্ধ করা।

## Phase 1 — PWA Update & Cache Integrity

### 1.1 Update manifest বনাম Service Worker asset inventory


### 1.2 File size ও manifest validation


### 1.3 Update regression

- [ ] Fresh install থেকে update test।
- [ ] আগের একাধিক version/cache থেকে সরাসরি বর্তমান version-এ update test।
- [ ] Wi-Fi/online অবস্থায় update ও offline অবস্থায় graceful fallback test।
- [ ] Update চলাকালে network বিচ্ছিন্ন হলে recovery test।
- [ ] Update-এর পর Tafsir, Cloud Sync, Quran data, font ও icon load test।
- [ ] Service Worker cache ও active controller version বাস্তবে পরীক্ষা।

## Phase 2 — Tafsir & Mushaf Functional Bugs

### 2.1 Tafsir: undefined `ttsStopAll()`

- [ ] Tafsir loading state, missing data, fetch failure ও error message flow পরীক্ষা।
- [ ] Error handler-এর ভেতরে আবার error ছুড়ে UI আটকে যাচ্ছে কি না পরীক্ষা।

### 2.2 Mushaf: Resume/Back page restoration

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

### 3.3 `QX_HADITH` metadata — যাচাই সম্পন্ন

- Repository-wide search ও বর্তমান tree inspection-এ কোনো global `QX_HADITH` declaration বা source file পাওয়া যায়নি।
- `data/hadith.js`-এর দুই use site `typeof QX_HADITH !== 'undefined'` guard-এ; missing global-এর কারণে runtime ReferenceError হয় না।
- `extra` না থাকলে card title/topic section তৈরি হয় না—এটি safe fallback। Source evidence ছাড়া metadata তৈরি করা হবে না।
- **ফলাফল:** কোনো code change প্রয়োজন নেই; metadata source অনুপস্থিত থাকাই সীমাবদ্ধতা, confirmed crash নয়।

### 3.4 Chapter metadata consistency

- ছয়টি collection-এর `meta.json` ও `chapters.json`-এর chapter সংখ্যা, ID, English/Bengali title এবং record-count sum 2026-12-16-এ পুনরায় তুলনা করা হয়েছে; সবগুলো মিলে। `generatedAt` source-generation date হওয়ায় ঐতিহাসিক তারিখ হিসেবে রাখা হয়েছে; audit date দিয়ে বদলানো হয়নি। বিস্তারিত `docs/implementation/qx-hadith-review.md`-এর 0.1 অংশে।

### 3.5 Hadith audit documentation

- [ ] `docs/implementation/qx-hadith-review.md`-এ প্রতিটি পরিবর্তনের date, exact record, file, before/after, source URL/page, verification status ও commit যোগ করা।
- [ ] Collection-level provenance-কে record-level citation হিসেবে উপস্থাপন না করা।
- [ ] Unresolved record ও verified correction স্পষ্টভাবে পৃথক রাখা।
- [ ] সব ছয়টি collection-এর chapter count, record count, duplicate ও reference consistency পুনরায় যাচাই।

## Phase 4 — Apps.js Dictionary & Code Quality

### 4.1 Word-by-Word dictionary duplicate keys

- [ ] সংশ্লিষ্ট শব্দের lookup, diacritics stripping ও prefix fallback regression test।
- [ ] Dictionary change-এ unrelated translation entry হারায়নি তা যাচাই।

### 4.2 Function reassignment wrappers — source review complete

- `setMode`-এর wrapper in-app navigation state/history update করে তারপর original `setMode` call করে।
- `openSurah` ও `openJuz` wrapper reader history state push করে, তারপর `js/quran.js`-এর async original function call করে; original function-এ `this` dependency দেখা যায়নি।
- `triggerPrayerAlert` wrapper original alert call-এর return value বজায় রেখে hidden app-এর badge দেখায়।
- এগুলো deliberate feature wrappers; source inspection-এ এখনই refactor করার মতো scope/closure defect পাওয়া যায়নি। Runtime regression test এখনো বাকি।

- [ ] Mode switch, Surah open, Juz open ও prayer alert regression test।

### 4.3 Variable scope/redeclaration — source review complete

- `data`, `low`, `start`, `end`, `k` একাধিক জায়গায় পাওয়া গেছে, কিন্তু relevant uses পৃথক function scope-এ; একই function-এ থাকা `var k` reuse-ও sequential loop accumulator হিসেবে ব্যবহৃত।
- `parseEpub()`-এ `data` এক function scope-এ পুনর্ব্যবহৃত হলেও image entry iteration শেষ হওয়ার পরে spine entry পড়ার সময় নতুন value assign হয়; inspected flow-এ accidental overwrite পাওয়া যায়নি।
- `getFs` identifier বর্তমান `js/apps.js` বা `js/core.js`-এ পাওয়া যায়নি।
- **ফলাফল:** কোনো variable rename/refactor প্রয়োজন প্রমাণিত হয়নি; code unchanged। Runtime feature regression test এখনো বাকি।

- [ ] সংশ্লিষ্ট feature regression test।

## Phase 5 — Android, Offline Assets & Repository Hygiene

### 5.1 Tracker iframe offline asset resolution

- Source review: `index.html`-এর Tracker `iframe.srcdoc`-এ কোনো `<base href>` নেই; Tracker document-এর relative URL embedding app document-এর base URL অনুসরণ করে।
- Tracker srcdoc-এ একমাত্র external asset reference `fonts/hind-siliguri-400.woff`; ফাইলটি repository-তে আছে। `scripts/prepare-android-web.mjs` Android bundle-এ সম্পূর্ণ `fonts/` folder কপি করে।
- `capacitor.config.json`-এ `webDir: "www"`; preparation script `www/` তৈরি করে। Source-level path review-এ Tracker font-এর missing asset বা hard-coded web-host dependency পাওয়া যায়নি।
- `srcdoc` same-origin context-এ চলে; Tracker-এর localStorage এবং parent-window bridge source-এ ব্যবহৃত আছে।
- **সীমাবদ্ধতা:** Android APK-তে airplane-mode runtime test করা হয়নি; তাই offline rendering ও data persistence-কে এখনো runtime-verified বলা যাচ্ছে না।

- [ ] Android offline অবস্থায় Tracker font ও assets load হয় কি না runtime পরীক্ষা।
- [ ] Tracker-এর localStorage/data bridge ও existing functionality Android runtime-এ পরীক্ষা।

### 5.2 Android Auto Backup privacy

- `android/app/src/main/AndroidManifest.xml`-এ `android:allowBackup="true"`; `fullBackupContent` ও `dataExtractionRules` নেই। `android/variables.gradle`-এ `targetSdkVersion = 37`।
- `android/app/src/main/res/xml/`-এ `backup_rules.xml` ও `data_extraction_rules.xml` নেই। Android-এর default Auto Backup policy তাই কার্যকর; cloud backup/device transfer-এর জন্য app-নির্দিষ্ট include/exclude policy নেই।
- `MainActivity.resolveDriveAuthorization()` access token Capacitor response-এ JS-এ ফেরত দেয়। `js/cloud-sync.js`-এ `driveToken` কেবল in-memory variable; `localStorage`/IndexedDB/file-এ token লেখার code পাওয়া যায়নি।
- Native Google account sign-in `QuranixGoogleAuthPlugin`-এ AndroidX Credential Manager দিয়ে হয়; plugin code credential/token নিজে স্থায়ীভাবে সংরক্ষণ করে না। Credential state Google/Android credential service পরিচালনা করে।
- `js/cloud-sync.js`-এ `qx_cloud_auto_backup_v1` নামে localStorage key-তে শুধু auto-backup on/off preference রাখা হয়; এটি OAuth token নয়।
- WebView `localStorage`/IndexedDB এবং app-এর user data Android Auto Backup-এ বাস্তবে কীভাবে অন্তর্ভুক্ত হচ্ছে, তা device restore test ছাড়া নিশ্চিত নয়।
- **সিদ্ধান্ত:** `allowBackup` এখনই বন্ধ করা বা blanket exclusion যোগ করা হবে না। Token persistence পাওয়া যায়নি বলে token-নির্দিষ্ট exclusion-এরও প্রমাণিত প্রয়োজন নেই; কিন্তু user data restore অক্ষত রাখার নীতি নির্ধারণ ও device test ছাড়া backup policy পরিবর্তন ঝুঁকিপূর্ণ।

### 5.3 Asset cleanup

- [ ] Mushaf SVG duplicate/asset reference regression check।

### 5.4 Repository size & ignore rules

- বর্তমান tree 783 MiB; GitHub Pages-এর published-site maximum 1 GB ও source repository recommended limit 1 GB। Audio প্রায় 680 MB; বর্তমান অবস্থায় limit-এর নিচে, কিন্তু নতুন বড় audio/data যোগের আগে size monitor করতে হবে।
- [ ] কোনো existing audio বা Hadith data user approval ছাড়া সরানো/কমপ্রেস নয়।

## Phase 6 — Full Regression & Release Verification

### 6.1 Static checks

- [ ] সব `js/*.js`, `data/*.js` ও `sw.js` syntax check।
- [ ] `index.html`-এর static HTML asset references এবং linked CSS `url()` paths resolve হয়েছে; JavaScript-generated/dynamic asset references এখনো যাচাই করতে হবে।
- [ ] Hadith six collections-এর parse, record count, duplicate ও reference consistency check।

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
