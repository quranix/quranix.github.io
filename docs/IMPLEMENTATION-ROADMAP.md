# Quranix — Pending Tasks & Cross-check List

## Phase 1 — PWA Update & Cache Integrity

### 1.1 Wi-Fi-only update gate

**01.** [ ] Supported target browsers-এ Wi-Fi detection পরীক্ষা।
**02.** [ ] Network Information API unsupported/unknown হলে update check ও download fail-closed behavior এবং user-facing message পরীক্ষা।
**03.** [ ] Mobile data-তে প্রথমবার PWA খোলার সময় Service Worker registration হয় না; `online` event শুধু `update.json` পরীক্ষা করে। Wi-Fi ফেরার পরে page reload করে registration ও offline cache recovery পরীক্ষা।
**04.** [ ] Wi-Fi, Ethernet, mobile data, offline ও unknown connection type—পাঁচ অবস্থায় update check, download, registration এবং cache preservation পরীক্ষা; source gate Wi-Fi ও Ethernet গ্রহণ করে।
**05.** [ ] Browser/OS compatibility সীমাবদ্ধতা নথিভুক্ত করা; API support না থাকলে সর্বত্র Wi-Fi-only guarantee করা যাবে না।

### 1.2 Update regression

**06.** [ ] Fresh install থেকে update পরীক্ষা।
**07.** [ ] আগের version/cache থেকে current version-এ update পরীক্ষা।
**08.** [ ] Update চলাকালে network বিচ্ছিন্ন হলে recovery পরীক্ষা।
**09.** [ ] Update-এর পর Quran data, Tafsir, Hadith, Cloud Sync, font ও icon load পরীক্ষা।
**10.** [ ] Service Worker cache ও active controller version পরীক্ষা; শুধু `sw.js` cache key bump হলে, কিন্তু `index.html`/`update.json` version অপরিবর্তিত থাকলে waiting worker আটকে যায় কি না যাচাই।

## Phase 2 — Tafsir & Mushaf Runtime Regression

### 2.1 Tafsir

**11.** [ ] Loading, success, missing data, fetch failure ও error message flow পরীক্ষা।
**12.** [ ] Error handler-এর ভেতরে secondary error হয়ে UI আটকে যায় কি না পরীক্ষা।
**13.** [ ] Offline downloaded-package path পরীক্ষা।

### 2.2 Mushaf

**14.** [ ] Saved Mushaf page থেকে Resume পরীক্ষা।
**15.** [ ] Mushaf থেকে Back করলে আগের সঠিক page/position ফিরে আসে কি না পরীক্ষা।
**16.** [ ] Madani ও Indo-Pak—দুই layout-এ restore পরীক্ষা; backup-এ Mushaf layout plain string হিসেবে এবং page number সঠিকভাবে round-trip হয় কি না যাচাই।
**17.** [ ] Indo-Pak-এর 610-page boundary এবং Madina-এর 604-page boundary-তে saved page, backup restore ও Resume validation।
**18.** [ ] Quran surah/ayah resume flow regression পরীক্ষা।
**19.** [ ] Header/footer show-hide করলে page position অক্ষুণ্ণ থাকে কি না পরীক্ষা।

## Phase 3 — Hadith Data Integrity

### 3.1 Arabic-empty records

**20.** [ ] Hadith review-এর সংরক্ষিত scan summary অনুযায়ী Ibn Majah, chapter 9, hadith 1928 (local index 83)-এর Arabic text authoritative source দিয়ে যাচাই।
**21.** [ ] প্রতিটি record-এর নির্দিষ্ট authoritative Arabic source শনাক্ত করা।
**22.** [ ] Source পাওয়া গেলে Arabic text ও diacritics নির্ভুলভাবে মিলিয়ে দেখা।
**23.** [ ] নির্ভরযোগ্য source না পেলে record unresolved রাখা; অনুমান করে text যোগ নয়।
**24.** [ ] কোনো text সংশোধনের পরে record count, duplicate, chapter reference ও parse validation করা।

### 3.2 text_schema_issues

**25.** [ ] পুরোনো TSV inventory-এর 314 flagged row এবং পরবর্তী source baseline-এর 313 flagged record-এর ১টি পার্থক্য reconcile করে Bukhari-র অতিরিক্ত record শনাক্ত; এরপর প্রয়োজনমতো নতুন row-level scan তৈরি করে language, issue code, text field ও classification যাচাই। সংরক্ষিত summary একা row-level review-এর জন্য যথেষ্ট নয়।
**26.** [ ] False positive ও প্রকৃত missing/invalid text আলাদা করা।
**27.** [ ] Text ঠিক না করে flag সরানো যাবে না।
**28.** [ ] পরিবর্তনের পরে flagged count ও data integrity পুনরায় যাচাই।

### 3.3 Collection consistency

**29.** [ ] ছয়টি collection-এর chapter count, record count, duplicate ও reference consistency পুনরায় যাচাই।
**30.** [ ] Metadata consistency-কে source freshness বা hadith text verification হিসেবে গণ্য না করা।

## Phase 4 — Dictionary & Code Quality Regression

**31.** [ ] Word-by-Word lookup, diacritics stripping ও prefix fallback regression test।
**32.** [ ] Dictionary পরিবর্তনে unrelated translation entry হারায়নি তা পরীক্ষা।
**33.** [ ] Mode switch, Surah open, Juz open ও prayer alert behavior regression test।
**34.** [ ] সংশ্লিষ্ট feature-এ variable scope/redeclaration regression test।

## Phase 5 — Android, Offline Assets & Repository Hygiene

### 5.1 Tracker

**35.** [ ] Android offline অবস্থায় Tracker font ও assets load হয় কি না পরীক্ষা।
**36.** [ ] Tracker localStorage/data bridge ও existing functionality Android runtime-এ পরীক্ষা।

### 5.2 Android backup

**37.** [ ] Android device-এ app data backup/restore behavior পরীক্ষা; Mushaf layout/page-সহ local backup round-trip যাচাই।
**38.** [ ] Invalid/oversized backup, read failure ও storage write failure-এ Restore failure callback, rollback এবং UI completion পরীক্ষা।
**39.** [ ] OAuth/Cloud Backup-এর runtime behavior এবং token/permission handling পরীক্ষা; Cloud Restore failure হলে pending UI promise আটকে থাকে কি না যাচাই।

### 5.3 Mushaf assets

**40.** [ ] Mushaf SVG reference ও Android-generated plain SVG fallback runtime regression পরীক্ষা।

### 5.4 Repository assets

**41.** [ ] Existing audio বা Hadith data user approval ছাড়া remove/compress নয়।
**42.** [ ] বড় asset যোগের আগে repository এবং published-site size limit বিবেচনা।

## Phase 6 — Full Regression & Release Verification

### 6.1 Static checks

**43.** [ ] JavaScript-generated/dynamic asset references resolve হয় কি না পরীক্ষা।

### 6.2 Browser/PWA

**44.** [ ] Desktop browser startup, navigation ও console errors পরীক্ষা।
**45.** [ ] Mobile browser responsive layout ও navigation পরীক্ষা।
**46.** [ ] Tafsir success, loading, missing-data ও network-error states পরীক্ষা।
**47.** [ ] Mushaf Resume/Back ও page-position restoration পরীক্ষা।
**48.** [ ] Hadith search, chapter navigation ও detail display পরীক্ষা।
**49.** [ ] Word-by-Word dictionary regression পরীক্ষা।
**50.** [ ] Online-to-offline transition ও offline cold start পরীক্ষা।
**51.** [ ] পুরোনো installed PWA থেকে update পরীক্ষা।
**52.** [ ] Update failure/retry/recovery পরীক্ষা।

### 6.3 Android

**53.** [ ] npm run prepare:android চালিয়ে generated bundle যাচাই।
**54.** [ ] npx cap sync android যাচাই।
**55.** [ ] Android Studio থেকে APK build।
**56.** [ ] Tracker assets offline পরীক্ষা।
**57.** [ ] Mushaf, Tafsir, Hadith ও audio runtime পরীক্ষা।
**58.** [ ] Android backup/restore পরীক্ষা।
**59.** [ ] Debug/Release build-এ OAuth ও Cloud Backup regression পরীক্ষা।

### 6.4 Final release

**60.** [ ] Fresh install ও existing PWA update—দুই পথেই smoke test।
**61.** [ ] Static, Browser, PWA ও Android verification আলাদাভাবে নিশ্চিত।
**62.** [ ] সব pending task শেষ ও যাচাইকৃত হলে এই pending-list file delete করা।

## Quran reader improvements

**63.** [ ] Reading history-তে filter প্রয়োজন কি না নির্ধারণ; প্রয়োজন হলে filter যোগ ও পরীক্ষা। Resume/continue-reading flow source-এ ইতিমধ্যে আছে।
**64.** [ ] Audio range repeat ও repeat-count engine (`qxSetAudioRange`) আছে, কিন্তু বর্তমানে এর কোনো UI/call-site নেই। ব্যবহারযোগ্য control যোগ করা এবং queue/resume ও ayah synchronization একই audio engine-এ পরীক্ষা।
**65.** [ ] Keyboard navigation, screen-reader ও reduced-motion accessibility পরীক্ষা এবং প্রয়োজনীয় ঘাটতি সংশোধন।

### Personal data, Profile, Stats and backup

**66.** [ ] Stats-এর প্রতিটি label কী গণনা করে তা যাচাই; surah-level history থেকে reading time বা ayah total অনুমান করা যাবে না।
**67.** [ ] Backup export/import schema compatibility ও round-trip যাচাই।
**68.** [ ] Restore-এর আগে কোন data overwrite হবে তা স্পষ্ট করা এবং বর্তমান data backup-এর সতর্কতা নিশ্চিত করা।
**69.** [ ] Multi-key import-এ storage write failure simulate করে বিদ্যমান rollback logic-এর runtime verification।
**70.** [ ] Signed-out, signed-in, Drive permission denied/expired, offline, quota/error ও account-switch অবস্থায় backup/restore পরীক্ষা।

### Responsive UI, data and offline safeguards

**71.** [ ] দীর্ঘ বাংলা label, Arabic text, ছোট viewport overflow এবং keyboard focus—reader ও feature page-গুলোতে পরীক্ষা।
**72.** [ ] Light/Dark/System theme contrast এবং user font scaling পরীক্ষা।
**73.** [ ] Generated `quran-data.js` হাতে edit না করে source/generation workflow অক্ষুণ্ণ রাখা।
**74.** [ ] বিদ্যমান Quran, topics, dictionary, Mushaf ও Tafsir data store পুনর্ব্যবহার; duplicate data store তৈরি না করা।
**75.** [ ] Runtime-এ Android bundle exclusion ও online/offline behavior পরীক্ষা: Hadith remote fetch, audio manifest/download এবং Mushaf downloaded package।
**76.** [ ] `manifest.json`-এ শুধু বাস্তবে supported shortcuts/file handlers রাখা হয়েছে কি না যাচাই।
**77.** [ ] Runtime-এ Service Worker cache behavior পরীক্ষা: startup core assets precache, lazy asset প্রথম ব্যবহারে cache এবং পরবর্তী update-এ cached lazy asset revalidation।
**78.** [ ] Local Backup export/import round-trip, failed Restore rollback, explicit Drive authorization, opt-in Auto Backup এবং Mushaf/Tafsir offline paths-এর acceptance verification সম্পন্ন করা।

## Final task — Asset size & manifest sync

> এই কাজটি অন্য সব source, data, style, asset ও runtime verification শেষ হওয়ার পরে করতে হবে।

**79.** [ ] Release version/notes চূড়ান্ত হলে npm run update:sizes চালিয়ে update.json-এর সব asset byte size refresh।
**80.** [ ] npm run validate:update pass নিশ্চিত করা।
**81.** [ ] GitHub Actions validation result পরীক্ষা।
**82.** [ ] Manifest-এর file count, paths, individual sizes ও total download size বর্তমান release-এর সঙ্গে মেলে কি না যাচাই।

---

