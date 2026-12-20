# Quranix v2.0.390 — Task list ও Checklist

**Scope:** অডিও ও হাদিসের কাজ বাদ। PWA, UI, Android APK, Notification, Offline, Quran data integrity, Backup/Restore এবং Runtime verification অন্তর্ভুক্ত।

এই ফাইলে দুটি আলাদা তালিকা, প্রতিটি ১ থেকে শুরু: **Task list** (করার কাজ) ও **Checklist** (বাস্তব browser/device-এ পরীক্ষা)। Source-এ implementation পাওয়া গেলে সেটি Task list থেকে বাদ; কিন্তু বাস্তব browser/device-এ চালিয়ে প্রমাণ না পাওয়া পর্যন্ত Checklist-এ থাকে। উৎস ও অনুমতির বিস্তারিত: `docs/CONTENT-PERMISSIONS.md`।

## Status — 2026-12-19

- **Quran data:** Git history থেকে আগের ২৭-entry corruption set শনাক্ত এবং বর্তমান main-এ সংশোধিত form যাচাই হয়েছে। কিন্তু clean authoritative Bengali source snapshot-এর সঙ্গে পূর্ণ comparison এখনো বাকি; তাই Task 1 সম্পূর্ণ নয়।
- **Translation provenance/license:** AlQuran Cloud ও Tanzil-এর terms পর্যালোচনায় Bengali Muhiuddin Khan translation-এর bundled redistribution permission নিশ্চিত হয়নি। লিখিত permission/provenance evidence এখনো বাকি (Task 2)।
- **Quran source comparison:** Fetch/compare scripts-এ raw snapshot hash/size verification আছে; dedicated CI workflow যোগ হয়েছে। Live upstream comparison চালানো হয়েছে, কিন্তু পাঠে mismatch থাকায় check fail করেছে। Raw Bengali translation snapshot public repo/artifact-এ রাখা হয়নি, কারণ redistribution permission নিশ্চিত নয় (Task 2–4)।
- **Release metadata:** 2.0.390-এর update manifest validation run 181 এবং full `npm test` run 178—দুটিই pass করেছে। Android build run 346 pass করে `v2.0.390` release তৈরি করেছে; সর্বশেষ cache/icon correction-সহ run 353 এখনো চলছে (Task 24)।
- **PC সাইডবার (2026-12-20):** ধাপ ২ ও ৩ source-এ যোগ হয়েছে (`css/features.css` `[SIDEBAR]`, `[SIDEBAR-WIDE]`); header-এর পড়ার প্রস্থ বাটন (`#widthToggle`) সরানো হয়েছে। বাস্তব পরীক্ষা Checklist 50-এ।
- **Breakpoint (2026-12-20):** `max-width` ৩৪০/৩৮০→৩৬০, ৪৮০/৫২০/৬০০→৫৯৯ এবং `min-width` ৪৮১/৫২০/৭০০→৬০০ করা হয়েছে; এখন শুধু ৩৬০, ৪২০, ৫৯৯ (max) ও ৬০০, ৯০০, ১২০০ (min)। নিয়ম README-র Maintenance Notes-এ। বাস্তব পরীক্ষা Checklist 14-এ।
- **Code review follow-up (2026-12-20):** পুরনো Task 16 (fetch timeout), 17 (prayer alert) ও 18 (docs পরিষ্কার) source-এ শেষ। বাস্তব পরীক্ষা Checklist 27, 30 ও 47-এ।
- **Code review (2026-12-20):** Config, JS, CSS, workflow ও docs পড়া হয়েছে; ফলাফল Task 13–22-এ। কোনো ফাইল বদলানো হয়নি।
- **Runtime acceptance:** 2026-12-19-এ সর্বশেষ Android APK (`v2.0.390`) বাস্তব ডিভাইসে smoke test করা হয়েছে: install/launch, version consistency, Quran Reader-এর মৌলিক ব্যবহার, Back/navigation, Home ও Quran Reader-এ Light/Dark theme, এবং airplane mode-এ app/Quran Reader/কয়েকটি section চালানো—সব pass। এই সীমিত ৬টি test সম্পন্ন; বিস্তৃত regression/edge-case checklist এখনো বাকি।

## Task list

### P0 — Release blockers

- [ ] **1.** `quran-data.js`-এর পূর্বে চিহ্নিত ২৭টি নষ্ট অক্ষর মূল authoritative source-এর সঙ্গে মিলিয়ে শনাক্ত ও সংশোধন করা। হাতে অনুমান করে text replace নয়।
  - **Progress (2026-12-17):** Git history থেকে original ২৭-entry set পুনরুদ্ধার করা হয়েছে: pre-repair `a62d202`, repair commit `1d12946`। Parent বনাম repair snapshot-এ ঠিক ২৭টি Bengali ayah change পাওয়া যায়; current `main`-এ সব ২৭টি corrected form-এ আছে (২৩টি repair commit-এর সঙ্গে অপরিবর্তিত, ৪টিতে পরবর্তী wording/spacing refinement)। আগের ১৯-entry exact-match repair report আলাদা repair pass-এর; সেটিকে ২৭-entry historical repair-এর সঙ্গে গুলিয়ে ফেলা যাবে না। Structural check: 114 surah / 6,236 Arabic-Bengali ayah aligned; Arabic `quran-uthmani` comparison-এ 0 mismatch; known malformed marker scan-এ 0 remaining। Clean authoritative Bengali snapshot/source-version comparison এখনো বাকি, কারণ initial dataset commit-এ upstream snapshot/hash নেই।
- [ ] **2.** Arabic edition, বাংলা অনুবাদের নির্দিষ্ট উৎস/version, attribution, provenance এবং redistribution license-এর লিখিত প্রমাণ সংরক্ষণ করা। বর্তমান payload-এ মুহিউদ্দীন খান ও alquran.cloud attribution আছে; এটি একা edition/version ও redistribution permission প্রমাণ করে না। বাংলা অনুবাদ (মুহিউদ্দীন খান): Tanzil/উৎসের লিখিত redistribution অনুমতি নিন, নয়তো অনুমোদিত অনুবাদ দিয়ে বদলান।
- [ ] **3.** Quran data-এর reproducible generation workflow সম্পূর্ণ করা: নির্দিষ্ট source snapshot, transformation script, deterministic output এবং source-to-output validation।
  - **Progress (2026-12-19):** `scripts/fetch-quran-sources.mjs`-এ timeout, upstream schema/ayah checks, raw-byte SHA-256 manifest ও atomic writes যোগ হয়েছে। `scripts/compare-quran-sources.mjs` manifest/hash/byte count এবং 114/6,236 counts যাচাই করে। Dedicated CI workflow-ও যোগ হয়েছে। Live comparison-এ Arabic `quran-uthmani`: 6,235 exact, 1 whitespace-only (1:1), 0 text mismatch; Bengali `bn.bengali`: 6,185 exact, 51 text mismatch, 0 whitespace-only। NFC-only ও basmala-prefix classification—দুটিই 0। Source hashes: Arabic `0df03e1d6da4fc8138208fec1688f2b416f0dd4ebbd514179f3e5e0fbaf4195f`; Bengali `1f77ff20c1b1fcbef24fbab1265257fe34dc035934a876ccd11221272333218a`. Raw snapshots public repo/artifact-এ রাখা হয়নি।
- [ ] **4.** Generation workflow থেকে তৈরি data-এর surah/ayah alignment, Arabic ও Bengali text integrity এবং মোট ৬,২৩৬ আয়াত যাচাই করা। Structural validator একা অনুবাদের পাঠ-শুদ্ধতা বা ২৭টি corruption যাচাই করে না।
  - **Progress (2026-12-19):** Structural validator (`npm run validate:quran`) Android CI run 340-এ pass করেছে। Source comparison আলাদা CI job-এ চালানো হয়েছে; Arabic-এর 1:1 পার্থক্য whitespace-only হিসেবে চিহ্নিত, কিন্তু Bengali-তে 51টি text mismatch আছে। এই 51টির মধ্যে ঐতিহাসিক 27-entry repair set-এর সবগুলোই আছে; বাকি 24টি অতিরিক্ত ayah mismatch। Unicode diagnostics-এ upstream-এর কিছু অস্বাভাবিক non-Bengali code point-ও ধরা পড়েছে। Exact source/version/rights review ছাড়া `quran-data.js`-এ কোনো text পরিবর্তন করা হবে না।
  - **Bengali Quran text audit (2026-12-19):** 24টি অতিরিক্ত mismatch `fawazahmed0/quran-api`-এর Muhiuddin Khan mirror-এর সঙ্গে তুলনা করা হয়েছে; ০/২৪ byte-exact, কিন্তু mirror-এ নিজস্ব malformed character sequence থাকায় এটি নির্ভরযোগ্য correction authority নয় এবং Tanzil-এরই derivative। `quran-data.js` অপরিবর্তিত। বিস্তারিত `docs/source/QURAN-DATA-PROVENANCE.md` §10। Clean direct source snapshot ও redistribution permission ছাড়া এই mismatch-গুলো resolve/close করা যাবে না।
- [ ] **5. বাংলা পূর্ণ সূরা অডিও (১১৪টি mp3):** রেকর্ডিংয়ের উৎস অজানা (ID3-তে কিছু নেই)। উৎস খুঁজে অনুমতি নিন; না পেলে সরান বা বদলান। অ্যাপ `audio/` থেকে download করে, তাই সরালে download feature-ও বদলাতে হবে।
- [ ] **6. Privacy policy:** `privacy.html` root-এ আছে ও email বসানো। বাকি: location ও data-সংক্রান্ত বাক্য নিজে পড়ে যাচাই করা এবং Settings link-এর Android/PWA navigation test (Checklist 51)।

### P1 — Release-এর আগে করা উচিত

- [ ] **7. হাদিস ও তাফসির:** মূল প্রকাশকের শর্ত দেখা; হাদিসের record-wise উৎস লিখে রাখা।
- [ ] **8. Font license (বাকি):** `kalpurush.woff2` মূল ফাইল থেকে বদলানো (subset/edit) হলে OFL-এর Reserved Font Name শর্ত (নাম "Kalpurush") যাচাই করা।
  - **Progress (2026-12-20):** `docs/licence/OFL-Kalpurush.txt` official `potasiyam/Kalpurush`-এর `LICENSE`-এর সঙ্গে byte-identical। `fonts/kalpurush.woff2` (freebanglafont.com থেকে) official `release/Kalpurush0.258ship.ttf`-এর সঙ্গে মিলিয়ে দেখা হয়েছে: ২১০টি common codepoint-এর outline ও width হুবহু এক, name table-এর copyright/license/নাম এক; পার্থক্য শুধু version (0.256 বনাম 0.258) ও তিনটি বাড়তি glyph (˜, €, ™)। বাকি (ঐচ্ছিক): OFL-এর সংজ্ঞায় format পরিবর্তনও "Modified Version", তাই TTF→woff2-এর জন্য OmicronLab-এর লিখিত সম্মতি নিতে পারেন (siyam@omicronlab.com); official README Latin glyph Gentium থেকে বলেছে, Gentium-এর OFL নোটিশ যোগ করা যায়।
- [ ] **9. জেলার ছবি (AI-generated, ~৮০% Meta AI, বাকি Gemini):** `docs/AI-IMAGES.md`-এ প্রতিটি ছবির tool, তারিখ ও prompt ভরা; Meta AI ও Gemini-র বর্তমান terms দেখে লিংকসহ লেখা। `getDistrictImage()` এখন কোথাও ডাকা হয় না, তাই UI-তে ছবি দেখানো শুরু হলে "AI দিয়ে তৈরি" উল্লেখ বসানো।

### P2 — পরে

- [ ] **10. `js/apps.js` ভাগ করা:** ৮০০০+ লাইন; feature ধরে phase করে আলাদা ফাইলে (script order, `sw.js` precache, `update.json`, README, Android bundle একসঙ্গে মিলিয়ে)।
  - **Progress (2026-12-19):** `js/apps.js` তিন ভাগে ভাগ করা হয়েছে: `apps.js` (Settings, backup, prayer), `js/library.js` (Library ও search/popup সহায়ক), `js/features.js` (PWA, audio, page header, Hifz, Tajweed, Word-by-word, Ayah card, Khatam, Hijri); code অপরিবর্তিত। CACHE `-r7`; Checklist-এর runtime test বাকি।
- [ ] **11. Audio hosting:** `audio/` প্রায় ৬৪৯ MB। GitHub Pages-এর সাইট-আকার ও bandwidth সীমা (নথি দেখে যাচাই করুন) ব্যবহারকারী বাড়লে সমস্যা হতে পারে; আলাদা hosting বিবেচনা করুন।
- [ ] **12. Play Store:** AAB build, screenshot, data safety form; release keystore ও পুরনো keystore একাধিক জায়গায় backup।

### P1 — কোড রিভিউ, করার কাজ (২০২৬-১২-২০)

- [ ] **13. `js/mushaf.js` লাইন ৬–১১:** CSS ছয় স্তরে জমানো, ২৪টি selector একাধিকবার; পরের স্তর আগেরটা ঢেকে দেয়। পুরনো rule বদলে একবারই লিখুন এবং `css/`-এ সরান (`doqx.js` ও `download-manager.js`-ও JS থেকে CSS ঢোকায়)।
- [ ] **14. `MainActivity.java`:** শেয়ার করা ফাইল (১০০ MB পর্যন্ত) মূল থ্রেডে copy হয়, ANR-এর ঝুঁকি; background থ্রেডে নিন। একই package-এর তিনটি অপ্রয়োজনীয় import বাদ দিন।
  - **Progress (2026-12-20):** শেয়ার করা ফাইলের copy এখন background executor-এ (শেষে `runOnUiThread`), তিনটি অপ্রয়োজনীয় import বাদ। বাস্তব পরীক্ষা: PDF/EPUB/বড় ফাইল share করে app-এ খোলা, app freeze বা ANR হয় না।
- [ ] **15. `js/cloud-sync.js:277` ও `:312`:** প্রতি ১৫ সেকেন্ডে পুরো backup বানিয়ে parse ও stringify করে তুলনা হয়। শুধু text তুলনা করুন, parse বাদ।
  - **Progress (2026-12-20):** auto-backup signature এখন backup text থেকে সরাসরি কাটা হয় (`"data"` key থেকে শেষ পর্যন্ত), প্রতি ১৫ সেকেন্ডে parse ও দ্বিতীয় stringify নেই; upload-ও একই `signatureFromText` ব্যবহার করে। বাস্তব পরীক্ষা: Google Drive auto-backup চালু করে data বদলালে একবারই upload হয়, বদল না থাকলে হয় না।
### P2 — কোড রিভিউ, সিদ্ধান্ত বা পরে

- [ ] **16. Online/offline সিদ্ধান্ত:** তাফসির (jsdelivr, raw.githubusercontent), বাংলা অনুবাদ (quranenc.com, api.quran.com) ও `quran.js:476` (api.alquran.cloud) ইন্টারনেট থেকে আসে। নিয়ম হলো শুধু ১১৪ সূরা অডিও, ৬ হাদিস বই, মাদানি মুসহাফ ও ৬৪ জেলার ছবি online; এগুলো ইচ্ছাকৃত online, নাকি offline করতে হবে ঠিক করুন; কোনটি cache হয়ে অফলাইনে চলে তা যাচাই করুন।
- [ ] **17. Android manifest:** `allowBackup="true"` রাখবেন কি না (Google backup-এ লোকাল নোট ও প্রোফাইল যায়) ঠিক করুন। `SCHEDULE_EXACT_ALARM`-এ `maxSdkVersion="32"` দিলে `USE_EXACT_ALARM`-এর সঙ্গে ঠিকঠাক মেলে।
- [ ] **18. `index.html` inline কোড:** "DONATE-POPUP" (লাইন ৩৮৪–৬৪৫, ~১১.৬ KB) `js/`-এ সরান (`sw.js` তালিকা, `update.json`, Android bundle মিলিয়ে) এবং লাইন ১৮৪-এর inline `onclick` `addEventListener` করুন। এরপর CSP বিবেচনা করুন।
- [ ] **19. Script `defer`:** `index.html`-এর ১৬টি script-এর একটিতেও `defer` নেই। দিলে প্রথম screen দ্রুত আসে, কিন্তু load-ক্রমের ওপর অনেক কিছু নির্ভর করে; PWA ও APK-তে ভালো করে পরীক্ষা করে করুন।
- [ ] **20. Timer:** `apps.js:3043` (৫ সেকেন্ড) ও `core.js:2685` (২০ সেকেন্ড) অ্যাপ পেছনে থাকলে এড়িয়ে যান (`document.hidden`); APK-তে native notification আগেই schedule করা আছে।
  - **Progress (2026-12-20):** `checkPrayerAlerts` (`apps.js`) ও `qxCheckReminders` (`core.js`) APK-তে app hidden থাকলে `qxNativeBackground()` দিয়ে এড়িয়ে যায়। PWA-তে আগের মতোই চলে, কারণ সেখানে native schedule নেই। বাস্তব পরীক্ষা: APK background-এ নামাজ/reminder native notification আসে, app খুললে দ্বিতীয়বার আসে না; PWA-তে আগের মতো।
- [ ] **21. Escape function:** `apps.js` (`qxEscapeHtml`), `features.js` (`esc` দুবার) ও `library.js` (`escHtml`)-এ আলাদা কপি; একটি রাখুন।
  - **Progress (2026-12-20):** একটাই `qxEscapeHtml` (`apps.js`; `& < > " '` escape, null → খালি)। `features.js`-এর দুটি `esc` ও `library.js`-এর `escHtml` বাদ, call বদলানো হয়েছে। `library.js`-এর `mdToHtml`-এর ভেতরের স্থানীয় `esc` ও লাইন ৫৫৩-এর snippet escape বাকি। বাস্তব পরীক্ষা: Tajweed, Word-by-word, Library search highlight ও snippet ঠিক দেখায়।
- [ ] **22. অব্যবহৃত CSS:** `features.css`-এ ১১৭টি ও `settings.css`-এ ৫৮টি class JS/HTML-এ হুবহু পাওয়া যায়নি। কিছু class JS-এ জোড়া লাগিয়ে বা `data/`-এ ব্যবহৃত হতে পারে, তাই যাচাই ছাড়া মুছবেন না। `css/surah.css` app-এ link করা নেই; README-র `surah/` বর্ণনার সঙ্গে মিলিয়ে নিশ্চিত করুন।

### সবশেষে — release metadata, একবার

- [ ] **23.** সব source, data, style ও asset change শেষ হলে একবারই `npm run update:sizes` চালিয়ে `update.json`-এর প্রকৃত Git blob byte size আপডেট করা—বিশেষত `js/core.js`, `js/apps.js`, `js/cloud-sync.js` এবং total size।
- [ ] **24.** Release-এর আগে full static validation চালানো: `npm test` (Quran data, theme contrast ও update manifest validators) এবং Android bundle validation workflow। কোনো source edit হলে metadata finalization আবার একবার, সবশেষে করতে হবে।
  - **Progress (2026-12-19):** `npm test` CI run 178-এ pass করেছে। Android web bundle/APK run 350-এর ফল অপেক্ষমাণ; সেটি pass না হওয়া পর্যন্ত Task 24 খোলা থাকবে।

**কঠোর নিয়ম:** Task 23-এর আগে byte size ম্যানুয়ালি বা আলাদা করে হিসাব/পরিবর্তন করা যাবে না। Task 23-এর পরপর `npm run validate:update` একবারই হবে, যদি না পরে source/asset পরিবর্তন বাধ্যতামূলক হয়।

- [ ] **25.** সব implementation ও verification pass হওয়ার পর এই roadmap থেকে সম্পন্ন task সরিয়ে শুধু বাস্তবে বাকি task রাখা; সব task শেষ হলে roadmap file সরানো/আর্কাইভ করা।

## Checklist

নিচেরগুলো নতুন implementation task নয়। সংশ্লিষ্ট source path/logic বর্তমান repo-তে আছে; বাস্তব browser/device-এ regression evidence এখনো প্রয়োজন।

### Browser ও PWA smoke

- [ ] **1.** Desktop browser startup, navigation ও console error smoke test।
- [ ] **2.** Mobile browser responsive layout, navigation, safe-area ও keyboard behavior পরীক্ষা।
- [ ] **3.** PWA fresh install, update prompt, interrupted update ও offline restart acceptance।

### Service Worker ও update

- [ ] **4.** Update prompt না চেপে PWA বন্ধ/পুনরায় খুললে পুরোনো offline cache অক্ষত থাকে কি না বাস্তব browser-এ পরীক্ষা।
- [ ] **5.** Update install interrupted, network বিচ্ছিন্ন, 404/5xx, timeout বা quota failure হলে পুরোনো app usable থাকে কি না; retry-তে recovery ও partial cache cleanup পরীক্ষা।
- [ ] **6.** Fresh install, existing PWA update, পুরোনো version থেকে নতুন version, offline cold-start এবং controller/cache version transition পরীক্ষা।
- [ ] **7.** Core/lazy asset cache, downloaded package preservation এবং obsolete cache cleanup পরীক্ষা।
- [ ] **8. Service Worker:** update flow, interrupted update recovery, old cache preservation, fresh install ও offline cold-start।

### Network

- [ ] **9.** Wi-Fi, Ethernet, mobile data, offline ও unknown network state-এ registration, update check, download pause/resume এবং cache preservation পরীক্ষা।
- [ ] **10. Network behavior:** Wi-Fi/Ethernet-এ prompt ছাড়া download, Cellular/Unknown-এ Ask, Offline-এ stop; Network Information API unsupported হলে Unknown হিসেবে Ask।
- [ ] **11. Network policy messaging:** Cellular/Unknown-এ Ask prompt-এর ভাষা ও কারণ স্পষ্ট কি না; decline করলে download বন্ধ থাকে এবং user-কে কারণ জানায় কি না; Wi-Fi/Ethernet-এ অপ্রয়োজনীয় prompt আসে কি না।

### Library, UI ও theme

- [ ] **12.** EPUB navigation, typography, scrolling, search, resume/progress এবং responsive layout পরীক্ষা।
- [ ] **13.** Library UI ও reader mobile/tablet/desktop-এ Light/Dark/System theme-এ পরীক্ষা।
- [ ] **14.** Font scaling, Arabic/Bengali wrapping, safe-area এবং ছোট/বড় viewport-এ clipping/overflow পরীক্ষা Breakpoint গোছানোর পর ৩২০, ৩৬০, ৩৭৫, ৩৯০, ৪১২, ৪৩০, ৫৪০, ৬০০, ৬৮০ ও ৭৬৮px-এ বিশেষ করে Home কুইক বাটন, নামাজ সারি, popup box, Library ও reader পরীক্ষা।
- [ ] **15.** Light/Dark/System theme, contrast এবং user font scaling acceptance।
- [ ] **16. Library backup boundary:** backup-এ Library metadata থাকে কিন্তু file blob থাকে না—এটি UI-তে দৃশ্যমান কি না; একই browser-এ restore-এর পর IndexedDB blob অক্ষত থাকে কি না; নতুন browser/device-এ metadata-only restore হলে missing-file state ও re-import flow সঠিকভাবে দেখায় কি না।

### Accessibility

- [ ] **17.** Accessibility, keyboard navigation, focus order, screen-reader labels ও visible focus পরীক্ষা।
- [ ] **18. Accessibility Phase B (বাকি পরীক্ষা):** ছোট touch target-গুলো ৪৪px করা হয়েছে (Library, টুলবার, অডিও বার, জেলার শিট, তাফসির স্ক্রল টুল, ট্র্যাকার রং, তালিকার sort বাটন)। এখন চোখে যাচাই: ছোট ফোনে Library রিডারের টুলবার ও অডিও বারের উপরের সারি, ট্র্যাকারের রং বাছাই, হোমের সেকশন শিরোনামের সারি। এরপর TalkBack দিয়ে প্রধান পাতা, ডায়ালগের focus ও Android-এর system font size বাড়িয়ে layout পরীক্ষা।
- [ ] **19. Accessibility/theme:** keyboard/focus, contrast, Light/Dark/System এবং font scaling। `settings.css`/`features.css` CSS cleanup-এর পর visual regression-ও এখানে।

### Android

- [ ] **20.** Android debug APK install/launch এবং release build/package verification করা। Clean dependency install, Android web bundle preparation, Capacitor sync ও debug APK build CI run `49879776756`-এ সফল হয়েছে; device installation/launch এবং release package verification এখনো বাকি।
- [ ] **21.** Android debug APK clean build, installation, launch এবং native plugin integration acceptance।
- [ ] **22.** Android Back behavior-এর বাকি regression: Mushaf, Library, Dialog navigation; modal close, previous screen restore এবং double-back exit পরীক্ষা। Quran Reader থেকে Back ও Home navigation smoke test pass করেছে।
- [ ] **23.** Android SEND/VIEW intent end-to-end পরীক্ষা: PDF/EPUB/TXT/MD file ও shared text, cold start/already-running app, URI permission, MIME/extension fallback, unsupported/oversized file ও cleanup।
- [ ] **24.** Android launcher long-press shortcuts-এর প্রতিটি action cold start ও already-running অবস্থায় সঠিক destination-এ যায় কি না পরীক্ষা।
- [ ] **25.** Location permission granted/denied/permanently denied, approximate/precise location এবং GPS fallback Android device-এ পরীক্ষা।

### Notification

- [ ] **26.** Android 13+ notification permission, notification channel এবং Android Alarms & reminders/exact-alarm access granted/denied অবস্থায় পরীক্ষা।
- [ ] **27.** Prayer alert ও reminder schedule, cancel, reschedule, time/location/timezone পরিবর্তন এবং duplicate suppression পরীক্ষা।
- [ ] **28.** App foreground, background, force-stop/বন্ধ, device restart ও permission পরিবর্তনের পর notification delivery পরীক্ষা।
- [ ] **29.** Exact-alarm access না থাকলে inexact fallback, ব্যবহারকারী-নির্ভর Settings request এবং permission না থাকলে নিরাপদ আচরণ পরীক্ষা।
- [ ] **30. Prayer alert:** permission denied/granted, sound mode, foreground/background, duplicate suppression ও prayer-time change।

### Backup, Restore ও Cloud Sync

- [ ] **31.** Native backup export → share/save → app restart/নতুন install → import → supported data equality round-trip পরীক্ষা; permission, cancellation, invalid file ও read/write failure-ও অন্তর্ভুক্ত।
- [ ] **32.** Backup export/import schema compatibility এবং supported key-গুলোর round-trip equality পরীক্ষা।
- [ ] **33.** পুরোনো backup version থেকে restore ও migration পরীক্ষা।
- [ ] **34.** Restore-এর আগে overwrite scope, existing data preservation এবং user warning যাচাই।
- [ ] **35.** Multi-key import-এর মাঝখানে storage write failure ঘটিয়ে rollback; partial data থেকে recovery পরীক্ষা।
- [ ] **36.** Invalid/oversized backup, malformed JSON, read failure, storage quota/write failure এবং callback/UI completion পরীক্ষা।
- [ ] **37.** Google Drive authorization, permission denied/expired/revoked, account switching/mismatch, upload, restore failure, sign-out ও offline behavior regression পরীক্ষা।
- [ ] **38. Backup/Cloud Sync:** local backup round-trip, rollback/failure recovery, OAuth permission, account switch ও Cloud Restore pending-state recovery।

### Offline assets

- [ ] **39.** Fresh install ও airplane-mode cold start-এ প্রয়োজনীয় fonts এবং Bengali/Arabic fallback render পরীক্ষা।
- [ ] **40.** IndoPak Mushaf data, metadata, SVG/frame ও font offline-এ load; দুই Mushaf layout-এর প্রয়োজনীয় asset availability পরীক্ষা।
- [ ] **41.** PDF.js viewer, worker এবং প্রয়োজনীয় WASM offline load ও dynamic asset path resolve পরীক্ষা।
- [ ] **42.** EPUB reader-এর runtime dependencies/assets offline load এবং imported local EPUB পুনরায় খোলা যায় কি না পরীক্ষা।
- [ ] **43.** PWA ও Android APK—দুই পরিবেশে offline asset loading, missing/corrupt asset fallback এবং app restart persistence পরীক্ষা।
- [ ] **44. Tracker:** offline assets/font loading, localStorage persistence, force-stop/restart এবং Android storage behavior।
- [ ] **45. Dynamic assets:** PDF, Mushaf SVG/data/font, EPUB dependency এবং Tafsir asset URL—PWA/Android-এ 404 ছাড়া resolve হয় কি না।
- [ ] **46.** Offline, backup/restore, data persistence ও app restart regression test।

### Feature regression

- [ ] **47. Tafsir:** loading, success, missing data, fetch failure, retry, rapid surah switching এবং error-handler recovery; ধীর নেটে ১৫ সেকেন্ডের timeout-এর পর retry।
- [ ] **48. Mushaf Resume/Back:** saved page/layout restore, Quran reader context restore, page boundary ও scroll-position preservation।
- [ ] **49. Word-by-Word:** diacritics/wasla/prefix normalization, dictionary fallback, cache hit/miss, missing word ও navigation regression।

### সবশেষে — real device

- [ ] **50. PC সাইডবার:** মাউসওয়ালা PC-তে ≥৯০০px-এ ৮৮px রেল ও ≥১২০০px-এ ২২০px (নামসহ) সাইডবার; অডিও বার, `.audio-float`, reader-এর নিচের controls, `.reader-progress`, Tracker বার, `.ww-sheet`, toast, `#dlBar`, `#hifzBar`, পূর্ণ-স্ক্রিন অডিও পেজ ও popup বাঁয়ে ঢুকে না পড়ে ঠিক বসে কি না। ট্যাবলেট ও ফোনে নিচের বার অপরিবর্তিত। PWA ও APK দুটোতেই।
- [ ] **51. Real device test:** (১) install, uninstall ছাড়া update, backup restore; (২) ছোট ও বড় সূরা download ও offline চালানো; (৩) download-এর মাঝে back, notification, app বন্ধ করে খোলা; (৪) নামাজের notification ও exact alarm, location না দিলে আচরণ; (৫) Settings → "সমস্যার লগ"; (৬) back button, rotate, dark/light; (৭) update check popup; (৮) Google sign-in, cloud backup ও restore। Android 8 ও নতুন Android দুটোতেই।
