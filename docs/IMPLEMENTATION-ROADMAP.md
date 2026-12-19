# Quranix v2.0.390 — Consolidated Pending Tasks

**Scope:** অডিও ও হাদিসের কাজ বাদ। PWA, UI, Android APK, Notification, Offline, Quran data integrity, Backup/Restore এবং Runtime verification অন্তর্ভুক্ত।

এই তালিকাটি বর্তমান `main` branch-এর source review করে আপডেট করা হয়েছে। Source-এ implementation পাওয়া গেলে সেটি implementation backlog থেকে বাদ দেওয়া হয়েছে; কিন্তু বাস্তব browser/device-এ চালিয়ে প্রমাণ না পাওয়া পর্যন্ত সংশ্লিষ্ট runtime verification আলাদা checklist-এ রাখা হয়েছে।

## Remaining implementation status — 2026-12-19

- **Quran data:** Git history থেকে আগের ২৭-entry corruption set শনাক্ত এবং বর্তমান main-এ সংশোধিত form যাচাই হয়েছে। কিন্তু clean authoritative Bengali source snapshot-এর সঙ্গে পূর্ণ comparison এখনো বাকি; তাই Task 01 সম্পূর্ণ নয়।
- **Translation provenance/license:** AlQuran Cloud ও Tanzil-এর terms পর্যালোচনায় Bengali Muhiuddin Khan translation-এর bundled redistribution permission নিশ্চিত হয়নি। লিখিত permission/provenance evidence এখনো বাকি (Task 02)।
- **Quran source comparison:** Fetch/compare scripts-এ raw snapshot hash/size verification আছে; dedicated CI workflow যোগ হয়েছে। Live upstream comparison চালানো হয়েছে, কিন্তু পাঠে mismatch থাকায় check fail করেছে। Raw Bengali translation snapshot public repo/artifact-এ রাখা হয়নি, কারণ redistribution permission নিশ্চিত নয় (Task 02–04).
- **Release metadata:** 2.0.390-এর update manifest validation run 181 এবং full `npm test` run 178—দুটিই pass করেছে। Android build run 346 pass করে `v2.0.390` release তৈরি করেছে; সর্বশেষ cache/icon correction-সহ run 353 এখনো চলছে (Task 07).
- **Library backup boundary:** JSON backup-এ Library metadata থাকে, কিন্তু IndexedDB-র original file blobs থাকে না। UI/documentation warning সম্পন্ন; separate file-archive workflow ভবিষ্যৎ কাজ (Task 16 implementation done; runtime R11 pending).
- **Runtime acceptance:** Source-level fixes/guards-এর বাস্তব browser/device verification এখনো হয়নি; নিচের R01–R12 এবং সংশ্লিষ্ট numbered acceptance tests pending.

## P0 — Release blockers

### 1. Quran data integrity ও provenance

- [ ] **01.** `quran-data.js`-এর পূর্বে চিহ্নিত ২৭টি নষ্ট অক্ষর মূল authoritative source-এর সঙ্গে মিলিয়ে শনাক্ত ও সংশোধন করা। হাতে অনুমান করে text replace নয়।
  - **Progress (2026-12-17):** Git history থেকে original ২৭-entry set পুনরুদ্ধার করা হয়েছে: pre-repair `a62d202`, repair commit `1d12946`। Parent বনাম repair snapshot-এ ঠিক ২৭টি Bengali ayah change পাওয়া যায়; current `main`-এ সব ২৭টি corrected form-এ আছে (২৩টি repair commit-এর সঙ্গে অপরিবর্তিত, ৪টিতে পরবর্তী wording/spacing refinement)। আগের ১৯-entry exact-match repair report আলাদা repair pass-এর; সেটিকে ২৭-entry historical repair-এর সঙ্গে গুলিয়ে ফেলা যাবে না। Structural check: 114 surah / 6,236 Arabic-Bengali ayah aligned; Arabic `quran-uthmani` comparison-এ 0 mismatch; known malformed marker scan-এ 0 remaining। Clean authoritative Bengali snapshot/source-version comparison এখনো বাকি, কারণ initial dataset commit-এ upstream snapshot/hash নেই।
- [ ] **02.** Arabic edition, বাংলা অনুবাদের নির্দিষ্ট উৎস/version, attribution, provenance এবং redistribution license-এর লিখিত প্রমাণ সংরক্ষণ করা। বর্তমান payload-এ মুহিউদ্দীন খান ও alquran.cloud attribution আছে; এটি একা edition/version ও redistribution permission প্রমাণ করে না।
- [ ] **03.** Quran data-এর reproducible generation workflow সম্পূর্ণ করা: নির্দিষ্ট source snapshot, transformation script, deterministic output এবং source-to-output validation।
  - **Progress (2026-12-19):** `scripts/fetch-quran-sources.mjs`-এ timeout, upstream schema/ayah checks, raw-byte SHA-256 manifest ও atomic writes যোগ হয়েছে। `scripts/compare-quran-sources.mjs` manifest/hash/byte count এবং 114/6,236 counts যাচাই করে। Dedicated CI workflow-ও যোগ হয়েছে। Live comparison-এ Arabic `quran-uthmani`: 6,235 exact, 1 whitespace-only (1:1), 0 text mismatch; Bengali `bn.bengali`: 6,185 exact, 51 text mismatch, 0 whitespace-only। NFC-only ও basmala-prefix classification—দুটিই 0। Source hashes: Arabic `0df03e1d6da4fc8138208fec1688f2b416f0dd4ebbd514179f3e5e0fbaf4195f`; Bengali `1f77ff20c1b1fcbef24fbab1265257fe34dc035934a876ccd11221272333218a`. Raw snapshots public repo/artifact-এ রাখা হয়নি।
- [ ] **04.** Generation workflow থেকে তৈরি data-এর surah/ayah alignment, Arabic ও Bengali text integrity এবং মোট ৬,২৩৬ আয়াত যাচাই করা। Structural validator একা অনুবাদের পাঠ-শুদ্ধতা বা ২৭টি corruption যাচাই করে না।
  - **Progress (2026-12-19):** Structural validator (`npm run validate:quran`) Android CI run 340-এ pass করেছে। Source comparison আলাদা CI job-এ চালানো হয়েছে; Arabic-এর 1:1 পার্থক্য whitespace-only হিসেবে চিহ্নিত, কিন্তু Bengali-তে 51টি text mismatch আছে। এই 51টির মধ্যে ঐতিহাসিক 27-entry repair set-এর সবগুলোই আছে; বাকি 24টি অতিরিক্ত ayah mismatch। Unicode diagnostics-এ upstream-এর কিছু অস্বাভাবিক non-Bengali code point-ও ধরা পড়েছে। Exact source/version/rights review ছাড়া `quran-data.js`-এ কোনো text পরিবর্তন করা হবে না।

### 2. Release metadata — একেবারে শেষে, একবার

- [ ] **05.** সব source, data, style ও asset change শেষ হলে একবারই `npm run update:sizes` চালিয়ে `update.json`-এর প্রকৃত Git blob byte size আপডেট করা—বিশেষত `js/core.js`, `js/apps.js`, `js/cloud-sync.js` এবং total size।
- [x] **06.** 2.0.389-এর `npm run validate:update` ও repository consistency validation CI run 171-এ pass করেছে।
- [ ] **07.** Release-এর আগে full static validation চালানো: `npm test` (Quran data, theme contrast ও update manifest validators) এবং Android bundle validation workflow। কোনো source edit হলে metadata finalization আবার একবার, সবশেষে করতে হবে।
  - **Progress (2026-12-19):** `npm test` CI run 178-এ pass করেছে। Android web bundle/APK run 350-এর ফল অপেক্ষমাণ; সেটি pass না হওয়া পর্যন্ত Task 07 খোলা থাকবে।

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
- [x] **16.** Library Backup UI ও documentation-এ স্পষ্টভাবে জানানো যে JSON backup-এ Library metadata/bookmark/note/progress/collection থাকে, কিন্তু IndexedDB-তে থাকা মূল PDF/EPUB/TXT/MD/audio file blob থাকে না; restore-এর পর অনুপস্থিত মূল ফাইল পুনরায় import করতে হবে। Future file-content backup design (size limit, export/import, quota, migration) আলাদা করে নির্ধারণ করা।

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
- [ ] **47.** ছোট automated repository consistency checker তৈরি করা: `index.html`-এর JavaScript/CSS loading order প্রত্যাশিত ক্রমের সঙ্গে মেলে কি না, `sw.js`-এর asset list-এর প্রতিটি path repo-তে আছে কি না, এবং `update.json`/`sw.js`-এর version ও cache-version সম্পর্ক নির্ধারিত নিয়মে মেলে কি না যাচাই। ব্যর্থ হলে path/কারণসহ non-zero exit code দিতে হবে; বিদ্যমান validator-এর কাজ duplicate করা যাবে না।
- [x] **48.** Network policy-এর user-facing message ও documentation এক করা: Wi-Fi/Ethernet-এ Ask prompt ছাড়াই চলবে; Cellular ও Unknown-এ অনুমতি চাইবে; অনুমতি না দিলে download কেন থেমেছে তা স্পষ্টভাবে দেখাবে। `README.md`-এর পুরোনো Wi-Fi-only/fail-closed বর্ণনাও বাস্তব policy অনুযায়ী সংশোধন করতে হবে।
- [x] **49.** `css/settings.css` ও `css/features.css`-এর duplicate selector inventory তৈরি করা; selector, দুই ফাইলের অবস্থান, specificity, cascade/override ঝুঁকি ও phased cleanup plan `docs/CSS-DUPLICATION-AUDIT.md`-এ নথিভুক্ত। CSS cleanup এখনো করা হয়নি; একবারে mass-merge নয়, প্রতিটি phase-এর পর visual/regression test করতে হবে।
- [x] **50.** Phase 1 CSS cleanup: 12টি base-conflict selector review করে `settings.css` থেকে কেবল পরের `features.css` rule দিয়ে superseded declaration সরানো; formatting অক্ষত রাখা, `sw.js` cache bump এবং audit note আপডেট। Browser visual regression এখনো pending।


- **Task 48 implementation (2026-12-18):** Download Manager-এ Ask decline করলে কারণসহ toast, Ask mode-এ চলমান download-এর network Unknown হলে pause এবং Unknown-network-specific prompt title/message যোগ হয়েছে। README-তে Download Manager policy ও Service Worker/app-update policy আলাদা করে লেখা হয়েছে। R01/R12 runtime acceptance এখনো pending।


- **Task 49 audit (2026-12-18):** `settings.css` ও `features.css`-এ 99টি exact shared selector পাওয়া গেছে; 55টিতে অন্তত একটি differing property, এর মধ্যে 12টিতে দুই ফাইলের base rule-এ differing value আছে। 44টি complementary/same-value overlap। Detailed line inventory ও cleanup phases `docs/CSS-DUPLICATION-AUDIT.md`-এ। কোনো CSS rule পরিবর্তন/মোছা হয়নি।

## Separate Runtime Verification Checklist

নিচেরগুলো নতুন implementation task নয়। সংশ্লিষ্ট source path/logic বর্তমান repo-তে আছে; বাস্তব browser/device-এ regression evidence এখনো প্রয়োজন।

- [ ] **R01. Network behavior:** Wi-Fi/Ethernet-এ prompt ছাড়া download, Cellular/Unknown-এ Ask, Offline-এ stop; Network Information API unsupported হলে Unknown হিসেবে Ask।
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
- [ ] **R12. Network policy messaging:** Cellular/Unknown-এ Ask prompt-এর ভাষা ও কারণ স্পষ্ট কি না; decline করলে download বন্ধ থাকে এবং user-কে কারণ জানায় কি না; Wi-Fi/Ethernet-এ অপ্রয়োজনীয় prompt আসে কি না।



- **Pending task/test consolidation (2026-12-17):** Library JSON backup-এর সীমাবদ্ধতা এখন শুধু progress note নয়, implementation task **16** এবং runtime test **R11** হিসেবেও অন্তর্ভুক্ত। Task 16-এ UI/documentation warning ও future file-blob backup design decision আছে; R11-এ same-device restore, cross-device metadata-only restore, missing-file state এবং re-import behavior যাচাই করতে হবে।


- **Task 50 Phase 1 cleanup (2026-12-18):** 12টি base-conflict selector-এর superseded declaration `settings.css` থেকে সরানো হয়েছে; `features.css`-এর winning declarations অপরিবর্তিত। `sw.js` cache `quranix-v2.0.386-r3` করা হয়েছে। CSS formatting/minification করা হয়নি। Visual/browser regression এখনো pending.


- **Task 50 Phase 2 declaration review (2026-12-18):** 44টি complementary/same-value overlap property-level review করা হয়েছে। তিনটি নিশ্চিত base-context redundancy শুধু settings.css থেকে সরানো হয়েছে: .qx-vw-grid .qx-row-go-এর duplicate display:none, checkbox selector-এর duplicate চারটি sizing declaration, এবং full-audio progress selector-এর duplicate flex declaration (time selector অক্ষত)। features.css-এর winning rules রাখা হয়েছে। Cache quranix-v2.0.386-r4; formatting অপরিবর্তিত, minification হয়নি। Browser visual regression এখনো pending.

- **Task 16 implementation (2026-12-19):** Backup UI ও Restore confirmation-এ Library metadata বনাম original file blob-এর পার্থক্য এবং অন্য device-এ re-import প্রয়োজন—দুটিই স্পষ্ট করা হয়েছে। README ও master document-এ একই সীমা নথিভুক্ত। Future file-content backup-এর সিদ্ধান্ত: বর্তমান ৫ MB JSON backup অপরিবর্তিত থাকবে; file blob-এর জন্য আলাদা versioned archive workflow বিবেচ্য, যেখানে export/import size ও storage quota check, schema migration এবং partial-import recovery আবশ্যক। Archive workflow এখনো implementation নয়। Runtime R11 acceptance pending.


## Public release readiness — 2026-12-19

নিচের কাজগুলো অ্যাপ public করার আগের তালিকা। ID `PR-` দিয়ে, যাতে উপরের Task নম্বরের সঙ্গে না মেশে। উৎস ও অনুমতির বিস্তারিত: `docs/source/CONTENT-PERMISSIONS.md`।

### P0 — Public করার আগে বাধ্যতামূলক

- [ ] **PR-1. বাংলা অনুবাদ (মুহিউদ্দীন খান):** Tanzil/উৎসের লিখিত redistribution অনুমতি নিন, নয়তো অনুমোদিত অনুবাদ দিয়ে বদলান (Task 02-এর অংশ)।
- [ ] **PR-2. বাংলা পূর্ণ সূরা অডিও (১১৪টি mp3):** রেকর্ডিংয়ের উৎস অজানা (ID3-তে কিছু নেই)। উৎস খুঁজে অনুমতি নিন; না পেলে সরান বা বদলান। অ্যাপ `audio/` থেকে download করে, তাই সরালে download feature-ও বদলাতে হবে।
- [ ] **PR-3. Privacy policy:** `privacy.html` root-এ তুলুন (`https://quranix.github.io/privacy.html`), email বসান, location ও data-সংক্রান্ত বাক্য নিজে যাচাই করুন।
- [x] **PR-4. Settings-এ Privacy Policy link:** Settings-এ Privacy Policy row যোগ হয়েছে; policy page-এ অ্যাপে ফেরার link-ও আছে। Android/PWA runtime navigation test বাকি (PR-5).

### P1 — Release-এর আগে করা উচিত

- [ ] **PR-5. Real device test:** (১) install, uninstall ছাড়া update, backup restore; (২) ছোট ও বড় সূরা download ও offline চালানো; (৩) download-এর মাঝে back, notification, app বন্ধ করে খোলা; (৪) নামাজের notification ও exact alarm, location না দিলে আচরণ; (৫) Settings → "সমস্যার লগ"; (৬) back button, rotate, dark/light; (৭) update check popup; (৮) Google sign-in, cloud backup ও restore। Android 8 ও নতুন Android দুটোতেই।
- [ ] **PR-6. Accessibility Phase B:** touch target ছোট selector-গুলো in-place বড় করা এবং কয়েকটি screen-এ চোখে যাচাই। তালিকা: `.fsz button` (28px), `.trk2-colors button` (32), `.home-customize-btn` (32), `.qx-saved-hadith-actions>.more-btn` (34), `.qx-tfp-scroll-tools button` (34), `.qx-lib-tbtn` (33×34), `.qx-lib-search-nav`/`.qx-lib-search-close` (34), `.qx-lib-toc-close` (34), `.qx-lib-col-modal-close` (36), `.audio-top-actions button` (36–38), `.qx-topic-sort button` (36), `.qx-ios-btn` (36×32), `.qx-district-sheet-close` (38)। এরপর TalkBack দিয়ে প্রধান পাতা, ডায়ালগের focus ও Android-এর system font size বাড়িয়ে layout পরীক্ষা।
- [ ] **PR-7. হাদিস ও তাফসির:** মূল প্রকাশকের শর্ত দেখা; হাদিসের record-wise উৎস লিখে রাখা।
- [ ] **PR-8. Font ও corpus license ফাইল:** Kalpurush, Hind Siliguri, Amiri Quran, Noto Serif Bengali, Material Symbols, islamic-icons এবং Quranic Arabic Corpus-এর license `docs/licence/`-এ যোগ ও কোনটা কোন font-এর তা চিহ্নিত করা।
- [ ] **PR-9. জেলার ছবি (AI-generated):** Meta AI ও Gemini-র বর্তমান terms দেখা; কোন ছবি কোন tool-এর, তারিখ ও prompt লিখে রাখা; অ্যাপে "AI দিয়ে তৈরি" উল্লেখ।

### P2 — পরে

- [ ] **PR-10. `js/apps.js` ভাগ করা:** ৮০০০+ লাইন; feature ধরে phase করে আলাদা ফাইলে (script order, `sw.js` precache, `update.json`, README, Android bundle একসঙ্গে মিলিয়ে)।
- [ ] **PR-11. Audio hosting:** `audio/` প্রায় ৬৪৯ MB। GitHub Pages-এর সাইট-আকার ও bandwidth সীমা (নথি দেখে যাচাই করুন) ব্যবহারকারী বাড়লে সমস্যা হতে পারে; আলাদা hosting বিবেচনা করুন।
- [ ] **PR-12. Play Store:** AAB build, screenshot, data safety form; release keystore ও পুরনো keystore একাধিক জায়গায় backup।

### সম্পন্ন (রেকর্ড)

- Release signing key CI-তে চালু; GitHub Release tag এখন APK-র নাম থেকে নেওয়া হয়।
- Android সূরা audio download bug (`expectedBytes`) ঠিক হয়েছে।
- Content source table: `docs/source/CONTENT-PERMISSIONS.md`।
- Local error log (`js/error-log.js`) ও Settings-এ "সমস্যার লগ"।
- Accessibility Phase A: toast screen reader-এ announce হয়, ৭টি icon-only button-এ নাম যোগ।


- **Bengali Quran text audit (2026-12-19):** 24টি অতিরিক্ত mismatch `fawazahmed0/quran-api`-এর Muhiuddin Khan mirror-এর সঙ্গে তুলনা করা হয়েছে; ০/২৪ byte-exact, কিন্তু mirror-এ নিজস্ব malformed character sequence থাকায় এটি নির্ভরযোগ্য correction authority নয় এবং Tanzil-এরই derivative। `quran-data.js` অপরিবর্তিত। বিস্তারিত `docs/source/QURAN-DATA-PROVENANCE.md` §10। Clean direct source snapshot ও redistribution permission ছাড়া এই mismatch-গুলো resolve/close করা যাবে না।
