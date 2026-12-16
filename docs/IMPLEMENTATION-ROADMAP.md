# Quranix — Pending Tasks & Cross-check

## Pending Tasks

**26.** [x] ২৩৭টি chapter file-এর ৩১৩টি flagged record language, issue code, actual text field ও provenance অনুযায়ী triage; placeholder/fallback/auto-filled record-কে false positive না ধরে প্রকৃত missing source text থেকে পৃথক করা। (বিস্তারিত `docs/qx-hadith-review.md` §4.4; source-level verification #27-এ বাকি।)
**27.** [ ] যাচাইয়ে প্রকৃত ভুল পাওয়া গেলে authoritative source অনুসারে text সংশোধন; শুধু flag সরিয়ে দেওয়া যাবে না। Bukhari 402.2, 5710–5711 ও 6174-এর fallback/ভুল translation সংশোধিত এবং 6074-এর grouped matn provenance যাচাই; Bukhari 3906-সহ পূর্বে শনাক্ত সব flagged fallback/secondary-chain record সংশোধিত; chapter-by-chapter scan-এ Bukhari-তে আর কোনো অবশিষ্ট text flag পাওয়া যায়নি। Nasai-তে 125, 260, 352, 353, 384.2, 434.2, 796, 1057, 1234, 1294, 1368, 1369, 1372, 1752, 2203, 2246, 2295, 2821.2, 3170, 3533, 3533.2, 3533.3, 3558, 3559, 3560, 3722.2, 3998, 4357, 4536 ও 5564.2 সংশোধিত; Nasai-এর chapter-by-chapter flagged-record scan-এ আর কোনো অবশিষ্ট flag নেই; final integrity scan এখনো বাকি। Ibn Majah-এর ৯টি flagged record-ও সংশোধিত; chapter-by-chapter scan-এ আর কোনো অবশিষ্ট flag পাওয়া যায়নি। Phase 1/6 Abu Dawud (৪৩ ফাইল, ৫,২৭৪ record), Phase 2/6 Bukhari (৯৮ ফাইল, ৭,৫৮৯ record), Phase 3/6 Sahih Muslim (৫৭ ফাইল, ৭,৩৬০ record), Phase 4/6 Sunan an-Nasa'i (৫২ ফাইল, ৫,৭৬৫ record) এবং Phase 5/6 Sunan Ibn Majah (৩৮ ফাইল, ৪,৩৪৩ record) scan-এ pass করেছে। Phase 6/6 Jami' at-Tirmidhi-এর ৪৯টি ফাইল ও ৩,৯৯৮ record parse এবং metadata count-এ মিলে যায়। source-verified correction-এর পর ৭২টি Arabic-empty record ও ১২৭টি schema-flag এখনো বাকি; তাই শেষ Phase এখনো fail এবং source-based remediation চলমান (বিস্তারিত `docs/qx-hadith-review.md` §4.29–4.34)। (বিস্তারিত `docs/qx-hadith-review.md` §4.9–4.25)।
**65.** [ ] Accessibility audit-এ পাওয়া keyboard navigation, screen-reader ও reduced-motion ঘাটতি সংশোধন।

**62.** [ ] সব Pending Task শেষ ও Cross-check সম্পন্ন হওয়ার পর এই pending-list file delete করা।
## Cross-check List

**01.** [ ] Supported target browsers-এ Wi-Fi detection পরীক্ষা।
**02.** [ ] Network Information API unsupported/unknown হলে update check ও download fail-closed behavior এবং user-facing message পরীক্ষা।
**03.** [ ] Mobile data-তে প্রথমবার PWA খোলার সময় Service Worker registration হয় না; `online` event শুধু `update.json` পরীক্ষা করে। Wi-Fi ফেরার পরে reload করে registration ও offline cache recovery পরীক্ষা।
**04.** [ ] Wi-Fi, Ethernet, mobile data, offline ও unknown connection type—পাঁচ অবস্থায় update check, download, registration এবং cache preservation পরীক্ষা।
**05.** [ ] Browser/OS compatibility সীমাবদ্ধতা নথিভুক্ত; API support না থাকলে সর্বত্র Wi-Fi-only guarantee করা যাবে না।
**06.** [ ] Fresh install থেকে update পরীক্ষা।
**07.** [ ] আগের version/cache থেকে current version-এ update পরীক্ষা।
**08.** [ ] Update চলাকালে network বিচ্ছিন্ন হলে recovery পরীক্ষা।
**09.** [ ] Update-এর পর Quran data, Tafsir, Hadith, Cloud Sync, font ও icon load পরীক্ষা।
**10.** [ ] Service Worker cache ও active controller version পরীক্ষা; শুধু `sw.js` cache key bump হলে waiting worker আটকে যায় কি না যাচাই।
**11.** [ ] Tafsir loading, success, missing data, fetch failure ও error message flow পরীক্ষা।
**12.** [ ] Tafsir error handler-এর ভেতরে secondary error হয়ে UI আটকে যায় কি না পরীক্ষা।
**13.** [ ] Offline downloaded-package path পরীক্ষা।
**14.** [ ] Saved Mushaf page থেকে Resume পরীক্ষা।
**15.** [ ] Mushaf থেকে Back করলে আগের সঠিক page/position ফিরে আসে কি না পরীক্ষা।
**16.** [ ] Madani ও Indo-Pak—দুই layout-এ restore; backup-এ Mushaf layout plain string ও page number সঠিকভাবে round-trip হয় কি না যাচাই।
**17.** [ ] Indo-Pak-এর 610-page ও Madina-এর 604-page boundary-তে saved page, backup restore ও Resume validation।
**18.** [ ] Quran surah/ayah resume flow regression পরীক্ষা।
**19.** [ ] Header/footer show-hide করলে page position অক্ষুণ্ণ থাকে কি না পরীক্ষা।
**20.** [x] Ibn Majah, chapter 9, hadith 1928 (local index 83)-এর Arabic text authoritative source দিয়ে যাচাই। (Arabic source verified and record corrected.)
**21.** [ ] প্রতিটি Arabic-empty record-এর নির্দিষ্ট authoritative Arabic source শনাক্ত।
**22.** [ ] Source পাওয়া গেলে Arabic text ও diacritics নির্ভুলভাবে মিলিয়ে দেখা।
**23.** [ ] নির্ভরযোগ্য source না পেলে record unresolved রাখা; অনুমান করে text যোগ নয়।
**24.** [ ] Arabic text সংশোধনের পরে record count, duplicate, chapter reference ও parse validation।
**28.** [ ] Hadith পরিবর্তনের পরে flagged count ও data integrity পুনরায় যাচাই।
**29.** [ ] ছয়টি collection-এর chapter count, record count, duplicate ও reference consistency পুনরায় যাচাই।
**30.** [ ] Metadata consistency-কে source freshness বা hadith text verification হিসেবে গণ্য না করা।
**31.** [ ] Word-by-Word lookup, diacritics stripping ও prefix fallback regression test।
**32.** [ ] Dictionary পরিবর্তনে unrelated translation entry হারায়নি তা পরীক্ষা।
**33.** [ ] Mode switch, Surah open, Juz open ও prayer alert behavior regression test।
**34.** [ ] সংশ্লিষ্ট feature-এ variable scope/redeclaration regression test।
**35.** [ ] Android offline অবস্থায় Tracker font ও assets load হয় কি না পরীক্ষা।
**36.** [ ] Tracker localStorage/data bridge ও existing functionality Android runtime-এ পরীক্ষা।
**37.** [ ] Android device-এ app data backup/restore; Mushaf layout/page-সহ local backup round-trip যাচাই।
**38.** [ ] Invalid/oversized backup, read failure ও storage write failure-এ Restore failure callback, rollback ও UI completion পরীক্ষা।
**39.** [ ] OAuth/Cloud Backup runtime behavior ও token/permission handling পরীক্ষা; Cloud Restore failure হলে pending UI promise আটকে থাকে কি না যাচাই।
**40.** [ ] Mushaf SVG reference ও Android-generated plain SVG fallback runtime regression পরীক্ষা।
**41.** [ ] Audio বা Hadith data user approval ছাড়া remove/compress করা হয়নি—পরিবর্তন review-এ নিশ্চিত করা।
**42.** [ ] বড় asset যোগের আগে repository এবং published-site size limit বিবেচনা করা হয়েছে কি না যাচাই।
**43.** [ ] JavaScript-generated/dynamic asset references resolve হয় কি না পরীক্ষা।
**44.** [ ] Desktop browser startup, navigation ও console errors পরীক্ষা।
**45.** [ ] Mobile browser responsive layout ও navigation পরীক্ষা।
**46.** [ ] Tafsir success, loading, missing-data ও network-error states পরীক্ষা।
**47.** [ ] Mushaf Resume/Back ও page-position restoration পরীক্ষা।
**48.** [ ] Hadith search, chapter navigation ও detail display পরীক্ষা।
**49.** [ ] Word-by-Word dictionary regression পরীক্ষা।
**50.** [ ] Online-to-offline transition ও offline cold start পরীক্ষা।
**51.** [ ] পুরোনো installed PWA থেকে update পরীক্ষা।
**52.** [ ] Update failure/retry/recovery পরীক্ষা।
**53.** [ ] `npm run prepare:android` চালিয়ে generated bundle যাচাই।
**54.** [ ] `npx cap sync android` যাচাই।
**55.** [ ] Android Studio থেকে APK build।
**56.** [ ] Tracker assets offline পরীক্ষা।
**57.** [ ] Mushaf, Tafsir, Hadith ও audio runtime পরীক্ষা।
**58.** [ ] Android backup/restore পরীক্ষা।
**59.** [ ] Debug/Release build-এ OAuth ও Cloud Backup regression পরীক্ষা।
**60.** [ ] Fresh install ও existing PWA update—দুই পথেই smoke test।
**61.** [ ] Static, Browser, PWA ও Android verification আলাদাভাবে নিশ্চিত।
**66.** [ ] Stats-এর প্রতিটি label কী গণনা করে যাচাই; surah-level history থেকে reading time বা ayah total অনুমান করা যাবে না।
**67.** [ ] Backup export/import schema compatibility ও round-trip যাচাই।
**68.** [ ] Restore-এর আগে কোন data overwrite হবে তা স্পষ্ট এবং বর্তমান data backup-এর সতর্কতা নিশ্চিত।
**69.** [ ] Multi-key import-এ storage write failure simulate করে বিদ্যমান rollback logic runtime-এ যাচাই।
**70.** [ ] Signed-out, signed-in, Drive permission denied/expired, offline, quota/error ও account-switch অবস্থায় backup/restore পরীক্ষা।
**71.** [ ] দীর্ঘ বাংলা label, Arabic text, ছোট viewport overflow এবং keyboard focus—reader ও feature page-গুলোতে পরীক্ষা।
**72.** [ ] Light/Dark/System theme contrast এবং user font scaling পরীক্ষা।
**73.** [ ] Generated `quran-data.js` হাতে edit না করে source/generation workflow অক্ষুণ্ণ আছে কি না যাচাই।
**74.** [ ] বিদ্যমান Quran, topics, dictionary, Mushaf ও Tafsir data store পুনর্ব্যবহার; duplicate data store তৈরি হয়নি নিশ্চিত করা।
**75.** [ ] Android bundle exclusion ও online/offline behavior runtime-এ পরীক্ষা: Hadith remote fetch, audio manifest/download এবং Mushaf downloaded package।
**76.** [ ] `manifest.json`-এ শুধু বাস্তবে supported shortcuts/file handlers আছে কি না যাচাই।
**77.** [ ] Service Worker cache behavior runtime-এ পরীক্ষা: startup core assets precache, lazy asset প্রথম ব্যবহারে cache এবং পরবর্তী update-এ cached lazy asset revalidation।
**78.** [ ] Local Backup export/import round-trip, failed Restore rollback, explicit Drive authorization, opt-in Auto Backup এবং Mushaf/Tafsir offline paths-এর acceptance verification।
**79.** [x] Release version/notes চূড়ান্ত হলে `npm run update:sizes` চালিয়ে `update.json`-এর সব asset byte size refresh। (Git canonical blob sizes দিয়ে refresh; local npm script run হয়নি.)
**80.** [x] `npm run validate:update` pass নিশ্চিত করা। (v2.0.356 release commit-এর GitHub Actions run 49730026956 — success.)
**81.** [x] GitHub Actions validation result পরীক্ষা। (v2.0.356-এর Validate update manifest workflow completed successfully.)
**82.** [x] Manifest-এর file count, paths, individual sizes ও total download size বর্তমান release-এর সঙ্গে মেলে কি না যাচাই। (৪০টি path, ২৬টি core asset, individual byte size ও total size যাচাই।)
