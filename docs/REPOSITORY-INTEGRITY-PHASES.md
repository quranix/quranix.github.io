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
- [ ] Wi-Fi, mobile data, offline ও unknown connection type—চার অবস্থায় update check, download, registration এবং cache preservation পরীক্ষা।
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
- [ ] Madani ও Indo-Pak—দুই layout-এ restore পরীক্ষা।
- [ ] Quran surah/ayah resume flow regression পরীক্ষা।
- [ ] Header/footer show-hide করলে page position অক্ষুণ্ণ থাকে কি না পরীক্ষা।

## Phase 3 — Hadith Data Integrity

### 3.1 Arabic-empty records

- [ ] প্রতিটি Arabic-empty record-এর collection, chapter, hadith number ও local index তালিকাভুক্ত করা।
- [ ] প্রতিটি record-এর নির্দিষ্ট authoritative Arabic source শনাক্ত করা।
- [ ] Source পাওয়া গেলে Arabic text ও diacritics নির্ভুলভাবে মিলিয়ে দেখা।
- [ ] নির্ভরযোগ্য source না পেলে record unresolved রাখা; অনুমান করে text যোগ নয়।
- [ ] কোনো text সংশোধনের পরে record count, duplicate, chapter reference ও parse validation করা।

### 3.2 text_schema_issues

- [ ] Flagged record-গুলোর পূর্ণ তালিকা তৈরি ও প্রতিটি flag-এর language, issue code এবং field পরীক্ষা।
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

- [ ] Android device-এ app data backup/restore behavior পরীক্ষা।
- [ ] OAuth/Cloud Backup-এর runtime behavior এবং token/permission handling পরীক্ষা।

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

## Final task — Asset size & manifest sync

> এই কাজটি অন্য সব source, data, style, asset ও runtime verification শেষ হওয়ার পরে করতে হবে।

- [ ] Release version/notes চূড়ান্ত হলে npm run update:sizes চালিয়ে update.json-এর সব asset byte size refresh।
- [ ] npm run validate:update pass নিশ্চিত করা।
- [ ] GitHub Actions validation result পরীক্ষা।
- [ ] Manifest-এর file count, paths, individual sizes ও total download size বর্তমান release-এর সঙ্গে মেলে কি না যাচাই।

---

**Deletion rule:** কোনো pending item বাকি থাকলে এই ফাইল থাকবে। সব item শেষ ও যাচাইকৃত হলে এই ফাইল repository থেকে delete করতে হবে।