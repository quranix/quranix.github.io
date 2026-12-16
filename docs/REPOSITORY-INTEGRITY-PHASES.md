# Quranix — Pending Work List

> এই ফাইলেই Quranix-এর একমাত্র pending task list থাকবে। কোনো কাজ বাস্তবে সম্পন্ন ও নির্ধারিত verification পাস করলে সেটি এখান থেকে সরিয়ে ফেলতে হবে। Completed task, commit history বা পুরোনো status snapshot এখানে রাখা হবে না।
>
> **কাজের নিয়ম**
> - কাজের আগে main branch-এর বর্তমান source inspect করতে হবে।
> - আগে সমস্যা reproduce, তারপর minimal fix, তারপর regression test।
> - Code edit বা syntax check একাই completion নয়; সংশ্লিষ্ট runtime verification-ও পাস করতে হবে।
> - অনিশ্চিত data অনুমান করে পূরণ করা যাবে না।
> - Unrelated change নয়; existing markers, CSS/JS order ও repository conventions অক্ষুণ্ণ রাখতে হবে।
> - সব runtime source/data/asset change শেষ হওয়ার পরেই Service Worker cache/version update করতে হবে।
> - প্রতিটি আলাদা ফাইলের পরিবর্তন আলাদা commit-এ রাখতে হবে।

## Phase 0 — Findings Revalidation

- [ ] Current source, runtime ও data integrity review করে নতুন বা আগে থেকে অমীমাংসিত findings শনাক্ত করা।
- [ ] প্রতিটি unresolved finding-কে bug, data integrity, code quality, security/privacy অথবা runtime-only verification হিসেবে শ্রেণিবদ্ধ করা।
- [ ] পুরোনো বা অপ্রাসঙ্গিক finding pending list থেকে বাদ দেওয়া।

## Phase 1 — PWA Update & Cache Integrity

### 1.1 Wi-Fi-only update gate

- [ ] Supported target browsers-এ Wi-Fi detection পরীক্ষা।
- [ ] Network Information API unsupported/unknown হলে update check ও download fail-closed behavior এবং user-facing message পরীক্ষা।
- [ ] Mobile data-তে প্রথমবার PWA খোলার সময় Service Worker registration না হওয়ার প্রভাব এবং পরে Wi-Fi ফিরলে recovery পরীক্ষা।
- [ ] Wi-Fi, Ethernet, mobile data, offline ও unknown connection type—পাঁচ অবস্থায় update check, download, registration এবং cache preservation পরীক্ষা; source gate Wi-Fi ও Ethernet গ্রহণ করে।
- [ ] Browser/OS compatibility সীমাবদ্ধতা নথিভুক্ত করা; API support না থাকলে সর্বত্র Wi-Fi-only guarantee করা যাবে না।

### 1.2 Update regression

- [ ] Fresh install থেকে update পরীক্ষা।
- [ ] আগের version/cache থেকে current version-এ update পরীক্ষা।
- [ ] Update চলাকালে network বিচ্ছিন্ন হলে recovery পরীক্ষা।
- [ ] Update-এর পর Quran data, Tafsir, Hadith, Cloud Sync, font ও icon load পরীক্ষা।
- [ ] Service Worker cache ও active controller version পরীক্ষা।

## Phase 2 — Tafsir & Mushaf Runtime Regression

### 2.1 Tafsir

- [ ] Loading, success, missing data, fetch failure ও error message flow পরীক্ষা।
- [ ] Error handler-এর ভেতরে secondary error হয়ে UI আটকে যায় কি না পরীক্ষা।
- [ ] Offline downloaded-package path পরীক্ষা।

### 2.2 Mushaf

- [ ] Saved Mushaf page থেকে Resume পরীক্ষা।
- [ ] Mushaf থেকে Back করলে আগের সঠিক page/position ফিরে আসে কি না পরীক্ষা।
- [ ] Madani ও Indo-Pak—দুই layout-এ restore পরীক্ষা; backup-এ Mushaf layout plain string হিসেবে এবং page number সঠিকভাবে round-trip হয় কি না যাচাই।
- [ ] Indo-Pak-এর 610-page boundary এবং Madina-এর 604-page boundary-তে saved page, backup restore ও Resume validation।
- [ ] Quran surah/ayah resume flow regression পরীক্ষা।
- [ ] Header/footer show-hide করলে page position অক্ষুণ্ণ থাকে কি না পরীক্ষা।

## Phase 3 — Hadith Data Integrity

### 3.1 Arabic-empty records

- [ ] `hadith-arabic-empty-records.tsv`-এর প্রতিটি row-এর collection, chapter, hadith number ও local index ধরে authoritative Arabic source যাচাই।
- [ ] প্রতিটি record-এর নির্দিষ্ট authoritative Arabic source শনাক্ত করা।
- [ ] Source পাওয়া গেলে Arabic text ও diacritics নির্ভুলভাবে মিলিয়ে দেখা।
- [ ] নির্ভরযোগ্য source না পেলে record unresolved রাখা; অনুমান করে text যোগ নয়।
- [ ] কোনো text সংশোধনের পরে record count, duplicate, chapter reference ও parse validation করা।

### 3.2 text_schema_issues

- [ ] `hadith-schema-flagged-records.tsv`-এর প্রতিটি row-এর language, issue code, text field এবং classification পরীক্ষা।
- [ ] False positive ও প্রকৃত missing/invalid text আলাদা করা।
- [ ] Text ঠিক না করে flag সরানো যাবে না।
- [ ] পরিবর্তনের পরে flagged count ও data integrity পুনরায় যাচাই।

### 3.3 Collection consistency

- [ ] ছয়টি collection-এর chapter count, record count, duplicate ও reference consistency পুনরায় যাচাই।
- [ ] Metadata consistency-কে source freshness বা hadith text verification হিসেবে গণ্য না করা।

## Phase 4 — Dictionary & Code Quality Regression

- [ ] Word-by-Word lookup, diacritics stripping ও prefix fallback regression test।
- [ ] Dictionary পরিবর্তনে unrelated translation entry হারায়নি তা পরীক্ষা।
- [ ] Mode switch, Surah open, Juz open ও prayer alert behavior regression test।
- [ ] সংশ্লিষ্ট feature-এ variable scope/redeclaration regression test।

## Phase 5 — Android, Offline Assets & Repository Hygiene

### 5.1 Tracker

- [ ] Android offline অবস্থায় Tracker font ও assets load হয় কি না পরীক্ষা।
- [ ] Tracker localStorage/data bridge ও existing functionality Android runtime-এ পরীক্ষা।

### 5.2 Android backup

- [ ] Android device-এ app data backup/restore behavior পরীক্ষা; Mushaf layout/page-সহ local backup round-trip যাচাই।
- [ ] Invalid/oversized backup, read failure ও storage write failure-এ Restore failure callback, rollback এবং UI completion পরীক্ষা।
- [ ] OAuth/Cloud Backup-এর runtime behavior এবং token/permission handling পরীক্ষা; Cloud Restore failure হলে pending UI promise আটকে থাকে কি না যাচাই।

### 5.3 Mushaf assets

- [ ] Mushaf SVG reference ও Android-generated plain SVG fallback runtime regression পরীক্ষা।

### 5.4 Repository assets

- [ ] Existing audio বা Hadith data user approval ছাড়া remove/compress নয়।
- [ ] বড় asset যোগের আগে repository এবং published-site size limit বিবেচনা।

## Phase 6 — Full Regression & Release Verification

### 6.1 Static checks

- [ ] JavaScript-generated/dynamic asset references resolve হয় কি না পরীক্ষা।

### 6.2 Browser/PWA

- [ ] Desktop browser startup, navigation ও console errors পরীক্ষা।
- [ ] Mobile browser responsive layout ও navigation পরীক্ষা।
- [ ] Tafsir success, loading, missing-data ও network-error states পরীক্ষা।
- [ ] Mushaf Resume/Back ও page-position restoration পরীক্ষা।
- [ ] Hadith search, chapter navigation ও detail display পরীক্ষা।
- [ ] Word-by-Word dictionary regression পরীক্ষা।
- [ ] Online-to-offline transition ও offline cold start পরীক্ষা।
- [ ] পুরোনো installed PWA থেকে update পরীক্ষা।
- [ ] Update failure/retry/recovery পরীক্ষা।

### 6.3 Android

- [ ] npm run prepare:android চালিয়ে generated bundle যাচাই।
- [ ] npx cap sync android যাচাই।
- [ ] Android Studio থেকে APK build।
- [ ] Tracker assets offline পরীক্ষা।
- [ ] Mushaf, Tafsir, Hadith ও audio runtime পরীক্ষা।
- [ ] Android backup/restore পরীক্ষা।
- [ ] Debug/Release build-এ OAuth ও Cloud Backup regression পরীক্ষা।

### 6.4 Final release

- [ ] Fresh install ও existing PWA update—দুই পথেই smoke test।
- [ ] Static, Browser, PWA ও Android verification আলাদাভাবে নিশ্চিত।
- [ ] সব pending task শেষ ও যাচাইকৃত হলে এই pending-list file delete করা।

## Reading App — Source Ownership & Improvement Backlog

### Source ownership reference

| Area | Source |
|---|---|
| Quran reader, ayah rendering, navigation/audio integration | `js/quran.js` |
| Mushaf renderer, page navigation, frames/fonts | `js/mushaf.js` |
| Tafsir page, group loading and text rendering | `js/tafsir.js` |
| Shared navigation, Profile, detailed Stats and reading-position services | `js/core.js` |
| Local Backup/Restore and import/export | `js/apps.js` |
| Google sign-in, Drive authorization and Cloud Backup/Restore | `js/cloud-sync.js` |
| Download queue, offline package storage and IndexedDB access | `js/download-manager.js` |
| Feature presentation | `css/features.css` |
| Theme, typography, shared controls and base styles | `css/settings.css` |
| Quran source data | `quran-data.js` |
| Topics and dictionary | `data/topics-dictionary.js` |
| Mushaf text pages | `data/mushaf-indopak-15.json`, `data/mushaf-madina-15.json` |
| Tafsir group index | `data/tafsir-groups.js` |
| PWA offline/update behavior | `sw.js`, `update.json`, `manifest.json` |

Full script loading order and offline details: `docs/DEVELOPMENT Guide.md`. এই তালিকা implementation reference; source path পরিবর্তিত হলে বাস্তব source দেখে update করতে হবে।

### Quran reader improvements

- [ ] Normal, Focus ও Study reading mode-এর প্রয়োজন/বর্তমান architecture যাচাই; mode switch-এ exact reading position অক্ষুণ্ণ রাখার design নির্ধারণ।
- [ ] Arabic ও translation-এর font size, line-height, paragraph spacing এবং content width আলাদাভাবে নিয়ন্ত্রণের feasibility যাচাই।
- [ ] Highlight ও note management উন্নয়ন এবং saved ayah-তে সরাসরি navigation-এর প্রয়োজন যাচাই।
- [ ] Reading history filter ও resume/continue-reading flow পর্যালোচনা।
- [ ] Audio range repeat, repeat count, queue/resume ও ayah synchronization বর্তমান player-এ duplicate audio engine ছাড়া বাস্তবায়নযোগ্য কি না যাচাই।
- [ ] Keyboard navigation, screen-reader ও reduced-motion accessibility পরীক্ষা এবং প্রয়োজনীয় ঘাটতি সংশোধন।

### Personal data, Profile, Stats and backup

- [ ] Local data, account status ও cloud action-এর UI/logic separation পর্যালোচনা।
- [ ] Stats-এর প্রতিটি label কী গণনা করে তা যাচাই; surah-level history থেকে reading time বা ayah total অনুমান করা যাবে না।
- [ ] Backup export/import schema compatibility ও round-trip যাচাই।
- [ ] Restore-এর আগে কোন data overwrite হবে তা স্পষ্ট করা এবং বর্তমান data backup-এর সতর্কতা নিশ্চিত করা।
- [ ] Multi-key import ব্যর্থ হলে partial state না রেখে rollback/error handling যাচাই।
- [ ] Cloud sign-in ও Drive authorization আলাদা রাখা এবং Auto Backup opt-in নিশ্চিত করা।
- [ ] Signed-out, signed-in, Drive permission denied/expired, offline, quota/error ও account-switch অবস্থায় backup/restore পরীক্ষা।

### Responsive UI, data and offline safeguards

- [ ] দীর্ঘ বাংলা label, Arabic text, ছোট viewport overflow এবং keyboard focus—reader ও feature page-গুলোতে পরীক্ষা।
- [ ] Light/Dark/System theme contrast এবং user font scaling পরীক্ষা।
- [ ] Generated `quran-data.js` হাতে edit না করে source/generation workflow অক্ষুণ্ণ রাখা।
- [ ] বিদ্যমান Quran, topics, dictionary, Mushaf ও Tafsir data store পুনর্ব্যবহার; duplicate data store তৈরি না করা।
- [ ] Hadith data-এর Android exclusion ও runtime fetch path, audio manifest/download flow এবং Mushaf lazy/downloaded package behavior offline/online-এ যাচাই।
- [ ] নতুন data package প্রয়োজন হলে schema/size validation, progress/error handling এবং delete/re-download path নির্ধারণ ও পরীক্ষা।
- [ ] `manifest.json`-এ শুধু বাস্তবে supported shortcuts/file handlers রাখা হয়েছে কি না যাচাই।
- [ ] `sw.js`-এর core asset list startup dependencies পূরণ করে এবং lazy assets lazy-ই থাকে কি না যাচাই।
- [ ] Local Backup export/import round-trip, failed Restore rollback, explicit Drive authorization, opt-in Auto Backup এবং Mushaf/Tafsir offline paths-এর acceptance verification সম্পন্ন করা।


## Final task — Asset size & manifest sync

> এই কাজটি অন্য সব source, data, style, asset ও runtime verification শেষ হওয়ার পরে করতে হবে।

- [ ] Release version/notes চূড়ান্ত হলে npm run update:sizes চালিয়ে update.json-এর সব asset byte size refresh।
- [ ] npm run validate:update pass নিশ্চিত করা।
- [ ] GitHub Actions validation result পরীক্ষা।
- [ ] Manifest-এর file count, paths, individual sizes ও total download size বর্তমান release-এর সঙ্গে মেলে কি না যাচাই।

---

**Deletion rule:** কোনো pending item বাকি থাকলে এই ফাইল থাকবে। সব item শেষ ও যাচাইকৃত হলে এই ফাইল repository থেকে delete করতে হবে।