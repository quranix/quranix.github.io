# Quranix — Pending Tasks & Cross-check

## Pending Tasks

**26.** [x] ২৩৭টি chapter file-এর ৩১৩টি flagged record language, issue code, actual text field ও provenance অনুযায়ী triage; placeholder/fallback/auto-filled record-কে false positive না ধরে প্রকৃত missing source text থেকে পৃথক করা। Source-based correction ও final integrity scan Task #27-এ সম্পন্ন; বিস্তারিত `docs/qx-hadith-review.md` §4.4 ও §4.80।
**27.** [x] ছয়টি হাদিস সংকলনের flagged text source-based triage ও প্রয়োজনীয় correction সম্পন্ন; শুধু flag সরিয়ে দেওয়া বা অনুমানভিত্তিক text যোগ করা হয়নি। Phase 1–6-এর ৩৩৭টি chapter file ও ৩৪,৩২৯টি record final integrity scan-এ যাচাই: parse error, blank Arabic/Bengali/English, schema flag, within-chapter duplicate এবং chapter/reference mismatch—সব শূন্য। Tirmidhi Phase 6-এর ৪৯টি ফাইল/৩,৯৯৮টি record-এর final scan-ও pass করেছে। এটি text/structure integrity audit; অনুবাদের প্রতিটি শব্দ, sanad বা grading-এর স্বতন্ত্র authentication নয়। বিস্তারিত `docs/qx-hadith-review.md` §4.80।
**65.** [x] Accessibility audit-এর code-level ঘাটতি সংশোধন: custom picker-এর Arrow-key double handling ও mobile focus trap ঠিক; Tab cycle এখন শুধু বাস্তব tabbable control ধরে এবং desktop dropdown-এ focus trap করে না; picker result count/no-result screen reader live announcement; keyboard shortcuts form controls/buttons-এর keypress দখল করে না; reduced-motion preference change listener-এ পুরোনো browser fallback। Browser/assistive-technology runtime verification এখনো হয়নি—Cross-check #71-এ বাস্তব viewport ও keyboard-focus পরীক্ষা বাকি।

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
**71.** [ ] Runtime accessibility acceptance — source-level fixes complete; browser runtime verification pending.
  - [ ] 320px, 360px, 375px ও tablet viewport-এ reader এবং feature pages পরীক্ষা; horizontal overflow/overlap নেই নিশ্চিত করা।
  - [ ] দীর্ঘ বাংলা label, Arabic text, picker heading/description ও mixed RTL/LTR content wrapping পরীক্ষা।
  - [ ] Keyboard-only: Tab/Shift+Tab focus order, visible focus, picker open/close, Arrow Up/Down, Enter, Escape এবং focus restoration পরীক্ষা।
  - [ ] Screen reader: picker label, selected option, result count/no-result live announcement এবং dialog/sheet navigation পরীক্ষা।
  - [x] Source review: picker search ARIA initialization-order bug সংশোধন; search field visible focus ring; দীর্ঘ picker heading/description wrapping; global focus-visible ও Mushaf control focus styling যাচাই।
  - [x] Isolated Chromium fixture (320/360/375/768px): long Bangla/Arabic + unbroken token wrapping, no horizontal overflow, search/option keyboard focus visibility, Tab order ও RTL direction pass; এটি production page-এর পূর্ণ runtime acceptance নয়।
  - [ ] বাস্তব browser + NVDA/VoiceOver/TalkBack-এ acceptance evidence নথিভুক্ত।
  - **Blocker:** এই কাজের session-এ connected browser extension/originating browser context পাওয়া যায়নি; তাই live viewport, keyboard-only ও screen-reader ফলাফল অনুমান করে pass mark করা হয়নি।
**72.** [ ] Light/Dark/System theme contrast এবং user font scaling-এর runtime পরীক্ষা।
  - [x] Source-level WCAG contrast calculation: light primary/meta 14.16:1 / 7.81:1; dark primary/meta 15.75:1 / 7.85:1; high-contrast light 21:1 / 12.63:1; high-contrast dark 17.17:1 / 13.63:1 — সবই normal text-এর 4.5:1 threshold-এর ওপরে।
  - [x] themes.json-এর ৮টি home preset-এ text/background ও accent/card contrast পরীক্ষা; text contrast 7.77:1–16.47:1 এবং accent contrast 4.68:1–9.03:1 — sampled foreground/background pair pass।
  - [x] Source review: System theme media-query change listener, saved Light/Dark/System restore, high-contrast toggle এবং Small/Medium/Lite UI scale (1.04/1.12/1.20) ও Bengali font-size preference wiring পাওয়া গেছে।
  - [ ] Browser runtime-এ Light/Dark/System switch, high-contrast rendering এবং settings/reader/feature pages-এ font scaling ও clipping পরীক্ষা।
  - **সীমাবদ্ধতা:** এটি token/preset-এর static contrast audit; সব UI component-এর rendered contrast, image theme, focus/disabled states এবং বাস্তব font scaling layout acceptance নয়।
**74.** [x] বিদ্যমান Quran, topics, dictionary, Mushaf ও Tafsir data store পুনর্ব্যবহার; duplicate data store তৈরি হয়নি নিশ্চিত করা।
  - [x] `index.html`-এ `quran-data.js` একবার load; `js/quran.js`-এর reader, Juz ও dictionary example একই `window.QURAN` ব্যবহার করে—আলাদা Quran text store নেই।
  - [x] `data/topics-dictionary.js` একবার load; `QX_TOPICS` ও `QX_DICT150`-এর data সেখানেই, `js/quran.js` শুধু UI/lookup logic চালায়। Dictionary example-এ পূর্ণ Arabic/Bangla ayah কপি না করে `window.QURAN`-এর reference ব্যবহার করা হয়।
  - [x] Mushaf-এর দুই layout-এর page text তাদের নিজস্ব Indo-Pak/Madina JSON-এ; shared ayah-based metadata এক `data/mushaf-meta.json`-এ। এগুলো আলাদা layout source, duplicate canonical Quran store নয়; loader প্রয়োজনমতো fetch করে।
  - [x] Tafsir-এর ayah-group index `data/tafsir-groups.js`-এ একবার lazy-load হয়; এতে tafsir text নেই। Tafsir text cache/offline package/CDN path দিয়ে আসে—আলাদা bundled tafsir text copy পাওয়া যায়নি।
  - [x] Repository tree, HTML script loading এবং সংশ্লিষ্ট consumer code source-audit-এ duplicate data bundle বা duplicate store পাওয়া যায়নি। Runtime/network trace এই source audit-এর অংশ নয়।
**75.** [ ] Android bundle exclusion ও online/offline behavior runtime-এ পরীক্ষা: Hadith remote fetch, audio manifest/download এবং Mushaf downloaded package।
  - [x] Source audit: `prepare-android-web.mjs` প্রয়োজনীয় web assets কপি করে; `data/hadith/` ও `data/districts/` বাদ দেয়; audio থেকে শুধু manifest কপি করে, MP3 নয়।
  - [x] Source audit: Hadith loader package store-এ local chapter না পেলে relative `data/hadith/<collection>/chapter-N.js` fetch করে। Android bundle-এ chapter files বাদ থাকায় package download ছাড়া offline Hadith chapter guaranteed নয়।
  - [x] Source audit: audio manifest bundle-এ থাকে; audio MP3 bundle-এ নেই। Audio download IndexedDB/Cache Storage বা native download plugin path-এ হয়; manifest থাকা মানে audio offline-ready নয়।
  - [x] Source audit: Indo-Pak page JSON bundle-এ থাকে; Madina page data `quranixPackageStore.getMushafData("madina15")` থেকে আসে। Shared metadata ও SVG frame assets bundle-এ কপি হয়।
  - [ ] `npm run prepare:android` চালিয়ে generated `www/`-তে Hadith/district exclusion, manifest presence, MP3 absence এবং Mushaf asset inclusion বাস্তবে inspect।
  - [ ] Android runtime-এ package ছাড়া/সহ Hadith online-offline fetch; audio manifest ও download/cache/native playback; downloaded Madina Mushaf এবং Indo-Pak rendering যাচাই।
  - **সীমাবদ্ধতা:** source audit runtime acceptance নয়; Android build/device execution এখনো হয়নি।
**76.** [ ] `manifest.json`-এ শুধু বাস্তবে supported shortcuts/file handlers আছে কি না যাচাই।
**77.** [ ] Service Worker cache behavior runtime-এ পরীক্ষা: startup core assets precache, lazy asset প্রথম ব্যবহারে cache এবং পরবর্তী update-এ cached lazy asset revalidation।
**78.** [ ] Local Backup export/import round-trip, failed Restore rollback, explicit Drive authorization, opt-in Auto Backup এবং Mushaf/Tafsir offline paths-এর acceptance verification।
**79.** [x] Release version/notes চূড়ান্ত হলে `npm run update:sizes` চালিয়ে `update.json`-এর সব asset byte size refresh। (Git canonical blob sizes দিয়ে refresh; local npm script run হয়নি.)
**80.** [x] `npm run validate:update` pass নিশ্চিত করা। (v2.0.356 release commit-এর GitHub Actions run 49730026956 — success.)
**81.** [x] GitHub Actions validation result পরীক্ষা। (v2.0.356-এর Validate update manifest workflow completed successfully.)
**82.** [x] Manifest-এর file count, paths, individual sizes ও total download size বর্তমান release-এর সঙ্গে মেলে কি না যাচাই। (৪০টি path, ২৬টি core asset, individual byte size ও total size যাচাই।)
**83.** [ ] Quran data-এর reproducible source ও generation workflow পুনরুদ্ধার।
  - [x] Audit complete: root-এর `quran-data.js`-এ DO NOT EDIT BY HAND নির্দেশ আছে; কিন্তু repository tree-তে Quran source input বা generator script নেই, `package.json`-এ generation command নেই, এবং একমাত্র CI workflow update manifest validation করে।
  - [x] Git history-তে বর্তমান `quran-data.js` restore commit-এ নতুন file হিসেবে যোগ হয়েছে; একই commit-এ source/generator যোগ হয়নি।
  - [ ] নির্ভরযোগ্য মূল Arabic ও মুহিউদ্দীন খান বাংলা অনুবাদের উৎস/লাইসেন্স ও exact source snapshot শনাক্ত করে versioned source format স্থাপন।
  - [ ] deterministic generator + validation command তৈরি; 114 surah, ayah count, Arabic/Bengali alignment এবং metadata যাচাই।
  - [ ] generator output বর্তমান `quran-data.js`-এর সঙ্গে byte-for-byte বা documented semantic comparison করে তবেই workflow merge; মূল bundle হাতে edit নয়।
