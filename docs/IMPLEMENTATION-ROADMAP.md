# Quranix v2.0.365 — Consolidated Pending Tasks

**Scope:** অডিও ও হাদিসের কাজ বাদ। PWA, UI, Android APK, Notification, Offline, Quran data integrity, Backup/Restore এবং Runtime verification অন্তর্ভুক্ত।

এই তালিকাটি বর্তমান `main` branch-এর source review করে আপডেট করা হয়েছে। Source-এ implementation পাওয়া গেলে সেটি implementation backlog থেকে বাদ দেওয়া হয়েছে; কিন্তু বাস্তব browser/device-এ চালিয়ে প্রমাণ না পাওয়া পর্যন্ত সংশ্লিষ্ট runtime verification আলাদা checklist-এ রাখা হয়েছে।

## Progress update — 2026-12-16

- **Task 01:** Git history থেকে original ২৭-entry corruption set পুনরুদ্ধার করা হয়েছে: pre-repair commit `a62d202`, repair commit `1d12946`। Parent বনাম repair snapshot diff-এ ঠিক ২৭টি Bengali ayah পরিবর্তন পাওয়া গেছে। Current `main`-এ ২৭টির সবগুলো corrected form-এ আছে; ২৩টি repair commit-এর সঙ্গে অপরিবর্তিত, ৪টি (22:3, 23:68, 28:46, 30:18) পরবর্তী wording/spacing refinement পেয়েছে। বিস্তারিত `docs/source/QURAN-DATA-PROVENANCE.md`-এ। তবে clean authoritative upstream snapshot ও redistribution rights নিশ্চিত না হওয়া পর্যন্ত full source-to-source comparison pending।
- **Task 02:** `docs/source/QURAN-DATA-PROVENANCE.md`-এ 2026-12-17-এ primary terms পুনরায় যাচাই করা হয়েছে। AlQuran Cloud terms (updated 2026-11-13) Arabic Quran text exact রেখে attribution-সহ use/store/show করতে দেয়, কিন্তু translations translator-এর copyright এবং specific use-case-এর written authorization দেয় না। Tanzil-এর current translation terms Bengali Muhiuddin Khan edition-কে non-commercial-only বলে এবং direct permission ছাড়া অন্য website-এ redistribution নিষিদ্ধ করে। তাই free app হলেও Bengali bundled redistribution এখনো uncleared; task open।
- **Task 03:** Reproducible generator এখনো তৈরি হয়নি। Source snapshots ও redistribution clearance নিশ্চিত না করে generator দিয়ে live API থেকে কুরআনের অনুবাদ পুনরায় bundle করা হবে না।
- **Task 04:** Structural validator আছে এবং আগের audit-এ 114 surah/6,236 aligned entries ও Arabic comparison-এ 0 mismatch নথিভুক্ত। Bengali authoritative snapshot comparison এখনো বাকি; task open।
- **Service Worker update guard:** manual PWA update download stream পড়ার সময় manifest-এর file size ছাড়ালেই reader cancel করে; readable stream না থাকলে identity response-এর `Content-Length` ঘোষিত size ছাড়ালে `arrayBuffer()` allocation-এর আগেই reject করে। Compressed response-এর header size decoded manifest size-এর সঙ্গে তুলনা করা হয় না (commits `04fa12a`, `dde0413`)। Interrupted/oversized download ও পুরোনো cache preservation runtime test pending।
- **Backup size consistency:** Local export ও Google Drive upload এখন 5 MiB importer limit ছাড়ালে আগে থেকেই reject করে; local import ও Cloud Restore malformed UTF-8 reject করে, Cloud download stream-এও একই size limit enforce হয় (commits `3fae0ce`, `3a70897`, `804be7e`, `d5a092b`)। Oversized/corrupt backup ও runtime failure-path test এখনো pending।
- **Phase 2 source audit:** Service Worker-এর streamed update download manifest size ছাড়ালেই cancel/reject করে; stream-unsupported fallback-এ identity Content-Length আগেই পরীক্ষা হয়, compressed length decoded size-এর সঙ্গে তুলনা হয় না। New-version cache staging ও failure cleanup source-এ আছে; real browser interruption/old-cache preservation এখনো runtime-only। Android bundle asset check CI-তে pass করেছে।
- **Phase 3 source audit:** Local/Cloud backup-এ 5 MiB cap, strict UTF-8 decode, malformed JSON/schema rejection, confirmation এবং localStorage write-failure rollback/read-back verification আছে। Android shared file-এ 100 MiB cap, shared text-এ UTF-8 byte-based 2 MB cap এবং partial-file cleanup আছে। Backup/restore round-trip ও injected quota/provider failures device/browser test pending।
- **Backup → notification integration fix (2026-12-17):** Source audit-এ দেখা যায় restore flow localStorage-এ prayerAlerts/reminders/location/timezone আপডেট করলেও native notification queue পরের app launch পর্যন্ত refresh করত না। `js/apps.js`-এ restore সফল হওয়ার পর prayer ও reminder scheduler দুটোই চালানো হয়; alert disabled হলে পুরোনো scheduled ID-ও cancel হয়। পরবর্তী audit-এ notification sync promise reject/false দিলে restore success toast-এ failure ঢাকা পড়ার ঝুঁকি পাওয়া যায়; এখন scheduler result পরীক্ষা করে native notification sync ব্যর্থ হলে আলাদা সতর্কতা দেখায়। Storage restore সফলই থাকে, notification failure আলাদাভাবে জানানো হয় (commits `c3e1bff`, `3616b9d`)।
- **Latest source CI (2026-12-17):** Android web-bundle workflow run `49964151035` for `3357b99` completed successfully; run `49964106649` for Service Worker change `f53c796` also passed. Separate manifest validator run `49964106693` failed only on known stale file/total byte sizes (`index.html`, `core.js`, `apps.js`, `manifest.json`, `quran-data.js`, `cloud-sync.js`, `library.css`); this is intentionally deferred to final Task 05–06. No APK build was run.
- **Theme startup storage guard (2026-12-17):** Display-mode initialization-এ theme key আছে কি না দেখতে সরাসরি `localStorage.getItem()` করা হচ্ছিল; browser storage access নিষিদ্ধ/ব্যর্থ হলে app startup-এর theme IIFE exception-এ থামতে পারত। এখন project-এর guarded `lsGet()` helper দিয়ে key presence check হয়, তাই storage unavailable হলেও theme initialization fail করে না (commit `3357b99`)। Storage-blocked browser behavior runtime acceptance-এ যাচাই বাকি।
- **Service Worker install-cache protection (2026-12-17):** আগের active-cache guard শুধু manual update message path-এ ছিল। একই `CACHE` নাম ভুল করে reuse হলে নতুন worker-এর `install` handler-এও existing active cache open করে install failure-এ unconditional `caches.delete(CACHE)` চলতে পারত। এখন install cleanup block-এ ঢোকার আগেই existing cache-এর updater marker পরীক্ষা হয়; active cache reuse ধরা পড়লে install abort হয় এবং পুরোনো offline cache অক্ষত থাকে (commit `22c2542`)। Browser install/update lifecycle test এখনো pending।
- **Library backup boundary (2026-12-17):** Source audit নিশ্চিত করেছে Library-র metadata, bookmark, note, progress ও collection localStorage-এ থাকে এবং JSON backup-এ যায়; মূল PDF/EPUB/TXT/MD/audio file blob আলাদা `quranix_library` IndexedDB store-এ থাকে, JSON backup-এ অন্তর্ভুক্ত নয়। তাই অন্য browser/device বা নতুন install-এ backup restore করলে Library item metadata ফিরতে পারে, কিন্তু মূল file blob না থাকলে item খুলতে ‘ফাইল ডেটা পাওয়া যায়নি’ দেখায়; মূল ফাইল পুনরায় import করতে হবে। এটিকে পূর্ণ file-content backup হিসেবে গণ্য করা যাবে না। Existing behavior-এর এই সীমা release notes/UI-তে স্পষ্ট করা এবং future backup design-এ সিদ্ধান্ত নেওয়া বাকি।
- **Backup typography validation CI (2026-12-17):** Code commit `8a7c7dc`-এর workflow run `49981868440` সফল: dependency audit, JS syntax, Quran/theme validation এবং Android web-bundle preparation/verification সব pass। APK build চালানো হয়নি; runtime restore test pending।
- **Backup typography schema validation (2026-12-17):** Restore parser-এ `qx_reading_typography` আগে শুধু object হলেই সরাসরি localStorage-এ লেখা হতো; arbitrary/out-of-range numeric values দিয়ে reading layout ভেঙে যাওয়ার সুযোগ ছিল। এখন parser typography object-টি strict numeric/range validation করে এবং UI slider-এর অনুমোদিত bounds (`arLh 1.6–3`, `bnLh 1.4–2.6`, `contentMax 600–960`, `paraGap 4–32`, `letterSp 0–2`) অনুযায়ী normalized পাঁচটি field ছাড়া অন্য কিছু persist করে না; malformed schema reject হয় (code commit `8a7c7dc`)। Static CI ও runtime restore round-trip validation pending।
- **Service Worker install ও update cache guard (2026-12-17):** আগের cache-name reuse protection install এবং manual update—দুই path-এই নিশ্চিত করা হয়েছে। Install-এর cleanup block-এ ঢোকার আগে একই `CACHE`-এ updater marker থাকলে worker abort করে; manual update-ও active cache শনাক্ত করলে abort করে এবং failure cleanup সেটি delete করে না (code commits `22c2542`, `f53c796`; roadmap update `eab8df4`)। `sw.js` lifecycle audit-এ cache cleanup, fallback lookup, lazy-asset migration এবং update staging পর্যালোচনা করা হয়েছে; আর কোনো নিশ্চিত source defect পাওয়া যায়নি। Browser-এর fresh install, interrupted update, offline cold-start ও old-cache preservation পরীক্ষা এখনো runtime pending। সর্বশেষ CI run `49964549869`-এ dependency audit, JS syntax, Quran/theme validators ও Android web-bundle checks pass; release metadata size validation stale byte-size-এর কারণে finalization পর্যন্ত deferred। APK build চালানো হয়নি।
- **Service Worker active-cache protection (2026-12-17):** Update failure cleanup আগে `CACHE` নামের cache-টি নিঃশর্তে delete করত। ভুলবশত release-এ cache version bump না হলে নতুন waiting worker-এর `CACHE` বর্তমান active cache-এর সঙ্গেই মিলে যেতে পারত; সে ক্ষেত্রে failed update offline app cache মুছে ফেলত। এখন update শুরুতেই existing target cache-এর manual-updater marker পরীক্ষা হয়; active cache শনাক্ত হলে update abort করে সেটি preserve করা হয়, এবং failure cleanup সেটি delete করে না (commit `f53c796`)। Browser-এ interrupted update ও offline recovery acceptance এখনো pending।
- **Backup reader-position preservation fix (2026-12-17):** `qxSafeParseBackup()`-এ `reading` key-এর জন্য compact `last` bookmark sanitizer ব্যবহারের কারণে restore-এর সময় `y` scroll offset ও `ayah` anchor বাদ যাচ্ছিল; invalid reading object আবার raw form-এ fallback হওয়ার ঝুঁকিও ছিল। `qxCleanReadingPosition()` যোগ করে valid surah/juz/mushaf position-এর `y` ও `ayah` preserve করা হয়েছে এবং malformed position reject করা হয় (commit `d5ad9b6`)। Runtime restore round-trip এখনো pending।
- **Latest CI (run `49962305022`, commit `c3e1bff`):** dependency audit, JS syntax, Quran/theme validators, Android web bundle preparation এবং generated bundle checks সব pass। Release metadata size validation এই workflow-তে ইচ্ছাকৃতভাবে চলে না; Task 05–07 finalization-এ একবার হবে।
- **Phase 4 source audit:** themes.json-এ 8 preset-এর home palette এক জায়গায়; css/settings.css-এ app-wide base tokens ও Light/Dark mode tokens আছে—দুটি আলাদা layer, একই preset definitions-এর duplicate নয়। 8 preset WCAG AA contrast check pass। Android JSON/file intent, allowlist, MIME fallback ও cache cleanup source-reviewed; native runtime pending।
- **Notification scheduling source fix (2026-12-17):** prayer alerts ও reminders-এর replacement schedule সফল হওয়ার আগে পুরোনো queued notification IDs cancel করা হতো; schedule ব্যর্থ হলে পুরোনো queue হারাতে পারত। `js/apps.js`-এ এখন নতুন schedule আগে, তারপর inactive/stale IDs cancel করা হয়; notifications off/empty হলে সব managed IDs cancel হয় (commit `0d28326`)। Android alarm delivery, permission denial এবং schedule failure runtime test pending।
- **Notification concurrency fix (2026-12-17):** prayer এবং reminder scheduler-এর একাধিক async call একসঙ্গে চললে পুরোনো invocation পরে stale-ID cleanup করে নতুন queue মুছে দিতে পারত। `js/apps.js`-এ prayer ও reminder-এর জন্য পৃথক promise queue যোগ করা হয়েছে; একই scheduler-এর প্রতিটি sync এখন আগেরটি শেষ হওয়ার পর latest in-memory settings পড়ে চলে। দুই ID range আলাদা থাকায় queue-ও আলাদা রাখা হয়েছে (commit `c379100`)। Device delivery ও rapid-settings-change runtime test pending।
- **CI workflow correction:** Commit 3b54378-এ intermediate Android web-bundle workflow থেকে release metadata check সরানো হয়েছে; পরে source audit-এ Android bundle-এর MP3 exclusion regex-এ অতিরিক্ত escape পাওয়া যায় এবং `b9f0142`-এ ঠিক করা হয়েছে। এখন regex `.mp3` suffix সঠিকভাবে শনাক্ত করে। validate-update-manifest.mjs এখন APK artifact label কেবল APK build/upload step উপস্থিত থাকলেই validate করে (e0e815d)। Run 49881867352-এ dependency audit, syntax, Quran/theme validators ও Android web bundle checks সব pass। Separate manifest validation run 49882181440 এখন কেবল ইচ্ছাকৃত stale file/total byte sizes-এর কারণে fail; finalization-এর আগে size refresh করা হবে না।
- **Task 05–06:** ইচ্ছাকৃতভাবে চালানো হয়নি। Source/asset কাজ শেষ হলে size update ও manifest validation একবারে হবে।
- **Task 07 validation progress:** CI run `49881867352`-এ `npm ci`, `npm audit --audit-level=high` (0 vulnerabilities), tracked JS syntax, Quran validator (114 surah / 6,236 aligned ayahs), theme contrast validator (8 presets, WCAG AA), Android web bundle preparation এবং bundle asset checks pass করেছে। Release metadata validation আলাদা workflow-তে থাকবে; APK artifact label check এখন APK build/upload step থাকলেই সক্রিয় হয়। Run `49882181440`-এ validator কেবল stale file/total byte sizes-এর কারণে fail করেছে—এটি Task 05–06 finalization পর্যন্ত ইচ্ছাকৃত। Native sync/APK build বাদ থাকবে; APK/device acceptance final phase-এ।
- **Task 07:** সর্বশেষ run `49874409760`-এ Quran/theme/syntax checks pass; full `npm test` শুধু update-manifest size mismatch-এর কারণে fail। Finalization পর্যন্ত এটি ইচ্ছাকৃতভাবে unresolved।

## P0 — Release blockers

### 1. Quran data integrity ও provenance

- [ ] **01.** `quran-data.js`-এর পূর্বে চিহ্নিত ২৭টি নষ্ট অক্ষর মূল authoritative source-এর সঙ্গে মিলিয়ে শনাক্ত ও সংশোধন করা। হাতে অনুমান করে text replace নয়।
  - **Progress (2026-12-17):** Git history থেকে original ২৭-entry set পুনরুদ্ধার করা হয়েছে: pre-repair `a62d202`, repair commit `1d12946`। Parent বনাম repair snapshot-এ ঠিক ২৭টি Bengali ayah change পাওয়া যায়; current `main`-এ সব ২৭টি corrected form-এ আছে (২৩টি repair commit-এর সঙ্গে অপরিবর্তিত, ৪টিতে পরবর্তী wording/spacing refinement)। আগের ১৯-entry exact-match repair report আলাদা repair pass-এর; সেটিকে ২৭-entry historical repair-এর সঙ্গে গুলিয়ে ফেলা যাবে না। Structural check: 114 surah / 6,236 Arabic-Bengali ayah aligned; Arabic `quran-uthmani` comparison-এ 0 mismatch; known malformed marker scan-এ 0 remaining। Clean authoritative Bengali snapshot/source-version comparison এখনো বাকি, কারণ initial dataset commit-এ upstream snapshot/hash নেই।
- [ ] **02.** Arabic edition, বাংলা অনুবাদের নির্দিষ্ট উৎস/version, attribution, provenance এবং redistribution license-এর লিখিত প্রমাণ সংরক্ষণ করা। বর্তমান payload-এ মুহিউদ্দীন খান ও alquran.cloud attribution আছে; এটি একা edition/version ও redistribution permission প্রমাণ করে না।
- [ ] **03.** Quran data-এর reproducible generation workflow তৈরি/পুনরুদ্ধার করা: নির্দিষ্ট source snapshot, transformation script, deterministic output এবং source-to-output validation।
- [ ] **04.** Generation workflow থেকে তৈরি data-এর surah/ayah alignment, Arabic ও Bengali text integrity এবং মোট ৬,২৩৬ আয়াত যাচাই করা। Structural validator একা অনুবাদের পাঠ-শুদ্ধতা বা ২৭টি corruption যাচাই করে না।

### 2. Release metadata — একেবারে শেষে, একবার

- [ ] **05.** সব source, data, style ও asset change শেষ হলে একবারই `npm run update:sizes` চালিয়ে `update.json`-এর প্রকৃত Git blob byte size আপডেট করা—বিশেষত `js/core.js`, `js/apps.js`, `js/cloud-sync.js` এবং total size।
- [ ] **06.** এরপর `npm run validate:update` চালিয়ে manifest file size, total size, CORE_ASSETS coverage, path এবং HTML/SW/Android version alignment pass করানো।
- [ ] **07.** Release-এর আগে full static validation চালানো: `npm test` (Quran data, theme contrast ও update manifest validators) এবং Android bundle validation workflow। কোনো source edit হলে metadata finalization আবার একবার, সবশেষে করতে হবে।

**কঠোর নিয়ম:** Task 05-এর আগে byte size ম্যানুয়ালি বা আলাদা করে হিসাব/পরিবর্তন করা যাবে না। Task 05 ও 06 পরপর একবারই হবে, যদি না পরে source/asset পরিবর্তন বাধ্যতামূলক হয়।

## P1 — PWA, UI ও Offline acceptance

### 3. Service Worker ও update lifecycle

- [ ] **08.** Update prompt না চেপে PWA বন্ধ/পুনরায় খুললে পুরোনো offline cache অক্ষত থাকে কি না বাস্তব browser-এ পরীক্ষা।
- [ ] **09.** Update install interrupted, network বিচ্ছিন্ন, 404/5xx, timeout বা quota failure হলে পুরোনো app usable থাকে কি না; retry-তে recovery ও partial cache cleanup পরীক্ষা।
- [ ] **10.** Fresh install, existing PWA update, পুরোনো version থেকে নতুন version, offline cold-start এবং controller/cache version transition পরীক্ষা।
- [ ] **11.** Core/lazy asset cache, downloaded package preservation এবং obsolete cache cleanup পরীক্ষা।
- [ ] **12.** Wi-Fi, Ethernet, mobile data, offline ও unknown network state-এ registration, update check, download pause/resume এবং cache preservation পরীক্ষা।

### 4. Library, responsive UI ও theme

- [ ] **13.** EPUB navigation, typography, scrolling, search, resume/progress এবং responsive layout পরীক্ষা।
- [ ] **14.** Library UI ও reader mobile/tablet/desktop-এ Light/Dark/System theme-এ পরীক্ষা।
- [ ] **15.** Font scaling, Arabic/Bengali wrapping, safe-area এবং ছোট/বড় viewport-এ clipping/overflow পরীক্ষা।
- [ ] **16.** Library Backup UI ও documentation-এ স্পষ্টভাবে জানানো যে JSON backup-এ Library metadata/bookmark/note/progress/collection থাকে, কিন্তু IndexedDB-তে থাকা মূল PDF/EPUB/TXT/MD/audio file blob থাকে না; restore-এর পর অনুপস্থিত মূল ফাইল পুনরায় import করতে হবে। Future file-content backup design (size limit, export/import, quota, migration) আলাদা করে নির্ধারণ করা।

## P1 — Android ও Native acceptance

### 5. Native backup file import/export

- [ ] **17.** Native backup export → share/save → app restart/নতুন install → import → supported data equality round-trip পরীক্ষা; permission, cancellation, invalid file ও read/write failure-ও অন্তর্ভুক্ত।

### 6. APK build ও device verification

- [ ] **18.** Android debug APK install/launch এবং release build/package verification করা। Clean dependency install, Android web bundle preparation, Capacitor sync ও debug APK build CI run `49879776756`-এ সফল হয়েছে; device installation/launch এবং release package verification এখনো বাকি।
- [ ] **19.** Android Back behavior: Quran reader, Mushaf, Library, Dialog ও Home navigation; modal close, previous screen restore এবং double-back exit পরীক্ষা।
- [ ] **20.** Android SEND/VIEW intent end-to-end পরীক্ষা: PDF/EPUB/TXT/MD file ও shared text, cold start/already-running app, URI permission, MIME/extension fallback, unsupported/oversized file ও cleanup।
- [ ] **21.** Android launcher long-press shortcuts-এর প্রতিটি action cold start ও already-running অবস্থায় সঠিক destination-এ যায় কি না পরীক্ষা।
- [ ] **22.** Location permission granted/denied/permanently denied, approximate/precise location এবং GPS fallback Android device-এ পরীক্ষা।

## P1 — Native Notification

### 7. Prayer alert ও reminder

- [ ] **23.** Android 13+ notification permission, notification channel এবং Android Alarms & reminders/exact-alarm access granted/denied অবস্থায় পরীক্ষা।
- [ ] **24.** Prayer alert ও reminder schedule, cancel, reschedule, time/location/timezone পরিবর্তন এবং duplicate suppression পরীক্ষা।
- [ ] **25.** App foreground, background, force-stop/বন্ধ, device restart ও permission পরিবর্তনের পর notification delivery পরীক্ষা।
- [ ] **26.** Exact-alarm access না থাকলে inexact fallback, ব্যবহারকারী-নির্ভর Settings request এবং permission না থাকলে নিরাপদ আচরণ পরীক্ষা।

## P1 — Offline assets ও data safety

### 8. Offline acceptance

- [ ] **27.** Fresh install ও airplane-mode cold start-এ প্রয়োজনীয় fonts এবং Bengali/Arabic fallback render পরীক্ষা।
- [ ] **28.** IndoPak Mushaf data, metadata, SVG/frame ও font offline-এ load; দুই Mushaf layout-এর প্রয়োজনীয় asset availability পরীক্ষা।
- [ ] **29.** PDF.js viewer, worker এবং প্রয়োজনীয় WASM offline load ও dynamic asset path resolve পরীক্ষা।
- [ ] **30.** EPUB reader-এর runtime dependencies/assets offline load এবং imported local EPUB পুনরায় খোলা যায় কি না পরীক্ষা।
- [ ] **31.** PWA ও Android APK—দুই পরিবেশে offline asset loading, missing/corrupt asset fallback এবং app restart persistence পরীক্ষা।

### 9. Backup, Restore ও Cloud Sync

- [ ] **32.** Backup export/import schema compatibility এবং supported key-গুলোর round-trip equality পরীক্ষা।
- [ ] **33.** পুরোনো backup version থেকে restore ও migration পরীক্ষা।
- [ ] **34.** Restore-এর আগে overwrite scope, existing data preservation এবং user warning যাচাই।
- [ ] **35.** Multi-key import-এর মাঝখানে storage write failure ঘটিয়ে rollback; partial data থেকে recovery পরীক্ষা।
- [ ] **36.** Invalid/oversized backup, malformed JSON, read failure, storage quota/write failure এবং callback/UI completion পরীক্ষা।
- [ ] **37.** Google Drive authorization, permission denied/expired/revoked, account switching/mismatch, upload, restore failure, sign-out ও offline behavior regression পরীক্ষা।

## P2 — Final verification ও release

### 10. Browser, PWA ও Android test

- [ ] **38.** Desktop browser startup, navigation ও console error smoke test।
- [ ] **39.** Mobile browser responsive layout, navigation, safe-area ও keyboard behavior পরীক্ষা।
- [ ] **40.** PWA fresh install, update prompt, interrupted update ও offline restart acceptance।
- [ ] **41.** Android debug APK clean build, installation, launch এবং native plugin integration acceptance।
- [ ] **42.** Offline, backup/restore, data persistence ও app restart regression test।
- [ ] **43.** Accessibility, keyboard navigation, focus order, screen-reader labels ও visible focus পরীক্ষা।
- [ ] **44.** Light/Dark/System theme, contrast এবং user font scaling acceptance।
- [ ] **45.** Release version alignment: `update.json`, `index.html`, `sw.js`, Android `versionName/versionCode` ও APK artifact label।
- [ ] **46.** সব implementation ও verification pass হওয়ার পর এই roadmap থেকে সম্পন্ন task সরিয়ে শুধু বাস্তবে বাকি task রাখা; সব task শেষ হলে roadmap file সরানো/আর্কাইভ করা।

## Separate Runtime Verification Checklist

নিচেরগুলো নতুন implementation task নয়। সংশ্লিষ্ট source path/logic বর্তমান repo-তে আছে; বাস্তব browser/device-এ regression evidence এখনো প্রয়োজন।

- [ ] **R01. Network behavior:** Wi-Fi/Ethernet/Mobile Data/Offline/Unknown state; Network Information API unsupported হলে fail-closed behavior।
- [ ] **R02. Service Worker:** update flow, interrupted update recovery, old cache preservation, fresh install ও offline cold-start।
- [ ] **R03. Tafsir:** loading, success, missing data, fetch failure, retry, rapid surah switching এবং error-handler recovery।
- [ ] **R04. Mushaf Resume/Back:** saved page/layout restore, Quran reader context restore, page boundary ও scroll-position preservation।
- [ ] **R05. Word-by-Word:** diacritics/wasla/prefix normalization, dictionary fallback, cache hit/miss, missing word ও navigation regression।
- [ ] **R06. Prayer alert:** permission denied/granted, sound mode, foreground/background, duplicate suppression ও prayer-time change।
- [ ] **R07. Tracker:** offline assets/font loading, localStorage persistence, force-stop/restart এবং Android storage behavior।
- [ ] **R08. Dynamic assets:** PDF, Mushaf SVG/data/font, EPUB dependency এবং Tafsir asset URL—PWA/Android-এ 404 ছাড়া resolve হয় কি না।
- [ ] **R09. Backup/Cloud Sync:** local backup round-trip, rollback/failure recovery, OAuth permission, account switch ও Cloud Restore pending-state recovery।
- [ ] **R10. Accessibility/theme:** keyboard/focus, contrast, Light/Dark/System এবং font scaling।
- [ ] **R11. Library backup boundary:** backup-এ Library metadata থাকে কিন্তু file blob থাকে না—এটি UI-তে দৃশ্যমান কি না; একই browser-এ restore-এর পর IndexedDB blob অক্ষত থাকে কি না; নতুন browser/device-এ metadata-only restore হলে missing-file state ও re-import flow সঠিকভাবে দেখায় কি না।



- **Pending task/test consolidation (2026-12-17):** Library JSON backup-এর সীমাবদ্ধতা এখন শুধু progress note নয়, implementation task **16** এবং runtime test **R11** হিসেবেও অন্তর্ভুক্ত। Task 16-এ UI/documentation warning ও future file-blob backup design decision আছে; R11-এ same-device restore, cross-device metadata-only restore, missing-file state এবং re-import behavior যাচাই করতে হবে।

## Source review — ইতিমধ্যে implementation পাওয়া গেছে

নিচের কাজগুলো implementation backlog থেকে বাদ দেওয়া হয়েছে; এগুলোকে নতুন করে implement করার task হিসেবে পুনরায় যোগ করা যাবে না। সংশ্লিষ্ট runtime acceptance উপরের checklist-এ আছে।

- `index.html`-এ `viewport-fit=cover`।
- Library `qx-lib-` page/EPUB/audio reader CSS।
- Location permission declarations ও native Geolocation helper/fallback।
- Capacitor App/Filesystem/Share/Geolocation/Local Notifications dependencies।
- Android Back handler wiring।
- Android SEND/VIEW intent filters এবং `MainActivity.onNewIntent` file/text handoff।
- PDF/EPUB/TXT/MD local file open routing ও validation/fallback।
- Android launcher shortcuts resources ও manifest metadata।
- Prayer alert/reminder native scheduling code, notification permission/channel এবং exact-alarm check/request logic।
- Core offline asset list-এ fonts, IndoPak Mushaf data/frame এবং PDF.js worker/WASM entries।
- Native backup export ও ayah-image share code path।
- Quran structural validator, update-manifest validator, theme validator এবং final byte-size update script।

**Review limitation:** Source inspection দিয়ে build success, browser/device behavior, exact notification delivery, offline cold-start বা data correctness-এর runtime proof দাবি করা হয়নি। Historical ২৭-entry repair set Git parent/repair diff থেকে পুনরুদ্ধার এবং current main-এ corrected form হিসেবে যাচাই হয়েছে; তবে সম্পূর্ণ Bengali translation-এর clean authoritative snapshot comparison ও redistribution rights এখনো pending।
