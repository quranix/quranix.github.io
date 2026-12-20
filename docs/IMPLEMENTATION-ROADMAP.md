> **ফাইল রক্ষণনীতি (অবশ্যপালনীয়):** এখানে শুধু অসম্পূর্ণ কাজ ও বাকি পরীক্ষাগুলো থাকবে। কোনো কাজ/পরীক্ষা সম্পন্ন বা PASS হলে সঙ্গে সঙ্গে তালিকা থেকে বাদ দিতে হবে। সম্পন্ন কাজের ইতিহাস, PASS তালিকা, পুরোনো চেকলিস্ট বা অপ্রয়োজনীয় নোট রাখা যাবে না। ফাইলকে সংক্ষিপ্ত ও কার্যকর রাখতে হবে।

# Quranix v2.0.390 — Task list ও Checklist

**Scope:** অডিও ও হাদিসের কাজ বাদ। PWA, UI, Android APK, Notification, Offline, Quran data integrity, Backup/Restore এবং Runtime verification অন্তর্ভুক্ত।

এই ফাইলে দুটি আলাদা তালিকা, প্রতিটি ১ থেকে শুরু: **Task list** (বাকি implementation/decision-এর কাজ) ও **Checklist** (বাস্তব browser/device-এ বাকি পরীক্ষা)। Source-এ implementation সম্পূর্ণ হলে সেটি Task list-এ থাকবে না; কিন্তু বাস্তব browser/device-এ পরীক্ষা না হওয়া পর্যন্ত সংশ্লিষ্ট বিষয় Checklist-এ থাকবে। উৎস ও অনুমতির বিস্তারিত: `docs/CONTENT-PERMISSIONS.md`।

## Task list

### P0 — Release blockers

- [ ] **1. Bengali Quran text mismatch:** `quran-data.js`-এর Bengali text-এ বর্তমান comparison-এ ৫১টি mismatch আছে—ঐতিহাসিক ২৭-entry set (আগে সংশোধিত) ও আরও ২৪টি। ২৭টি clean authoritative Bengali source snapshot-এর সঙ্গে মিলিয়ে যাচাই করা এবং বাকি ২৪টি resolve করা। হাতে অনুমান করে text পরিবর্তন নয়। `fawazahmed0/quran-api`-এর Muhiuddin Khan mirror নির্ভরযোগ্য correction authority নয়; clean direct source snapshot ও redistribution permission ছাড়া text পরিবর্তন বা mismatch resolve করা যাবে না। বিস্তারিত: `docs/source/QURAN-DATA-PROVENANCE.md` §10।
- [ ] **2. Translation provenance/license:** Arabic edition, বাংলা অনুবাদের নির্দিষ্ট উৎস/version, attribution, provenance এবং redistribution license-এর লিখিত প্রমাণ সংরক্ষণ করা। বর্তমান payload-এ মুহিউদ্দীন খান ও alquran.cloud attribution আছে; এটি একা edition/version ও redistribution permission প্রমাণ করে না। বাংলা অনুবাদের bundled redistribution permission লিখিতভাবে নিশ্চিত করুন, নয়তো অনুমোদিত অনুবাদ দিয়ে বদলান।
- [ ] **3. Reproducible Quran data generation:** নির্দিষ্ট source snapshot, transformation script, deterministic output এবং source-to-output validation-সহ workflow সম্পূর্ণ করা। Generation-এর output-এ surah/ayah alignment, Arabic ও Bengali text integrity এবং মোট ৬,২৩৬ আয়াত যাচাই করা।
- [ ] **4. জেলার ছবি (AI-generated, প্রায় ৮০% Meta AI, বাকি Gemini):** `docs/AI-IMAGES.md`-এ প্রতিটি ছবির tool, তারিখ ও prompt পূরণ; Meta AI ও Gemini-র বর্তমান terms দেখে লিংকসহ নথিভুক্ত করা। `getDistrictImage()` এখন কোথাও ডাকা হয় না।

### P1 — Release-এর আগে করা উচিত

- [ ] **5. Play Store:** AAB build, screenshot, data safety form; release keystore ও পুরনো keystore একাধিক জায়গায় backup।

### P1 — কোড রিভিউ

- [ ] **6. `js/mushaf.js` লাইন ৬–১১:** CSS ছয় স্তরে জমানো, ২৪টি selector একাধিকবার; পরের স্তর আগেরটা ঢেকে দেয়। পুরনো rule বদলে একবারই লিখুন এবং `css/`-এ সরান (`doqx.js` ও `download-manager.js`-ও JS থেকে CSS ঢোকায়)।
- [ ] **7. `MainActivity.java`:** আসল Android source `android/app/src/main/java/com/dipu/quranix/MainActivity.java`-তে shared file copy background thread-এ নিন এবং একই package-এর তিনটি অপ্রয়োজনীয় import বাদ দিন। Root-এর `MainActivity.java`-তে পরিবর্তন থাকলেও Android source-এ কাজটি এখনো বাকি।
- [ ] **8. `js/cloud-sync.js:277` ও `:312`:** প্রতি ১৫ সেকেন্ডে পুরো backup বানিয়ে parse ও stringify করে তুলনা হয়। শুধু text তুলনা করুন, parse বাদ।

### P1 — PC ও Mobile responsive (পরের কাজ)

- [ ] **9. Home tile grid:** wide column-এ (`qx-wide`, ≥৯০০px) Home-এর tile (দ্রুত প্রবেশ, আরও ব্যবহার করুন) বাঁয়ে জমে ডানে ফাঁকা থাকে। Grid নিয়ম ঠিক করে ছড়িয়ে দিন (CSS)।
- [ ] **10. বাকি grid page:** নামাজের অধ্যায় তালিকা ও Library তালিকা wide হবে কি না ঠিক করুন; হলে `js/core.js`-এর `showOther()`-এ `qx-wide`-এর শর্তে যোগ করুন (এখন শুধু "হোম" ও "সংগ্রহ")।
- [ ] **11. Surah card:** ৪ কলামে (≥১১০০px) কিছু card-এ "আয়াত" chip নিচের লাইনে নামে। `css/features.css`-এর `[PAGE-WIDTH]` block-এর `minmax(240px…)` ঠিক করে দেখুন; বাড়ালে ১৪৪০px-এ ৩ কলামে ফিরবে।
- [ ] **12. Sidebar-এ logo:** `#nav` JS দিয়ে বানানো; শুধু মাউসওয়ালা PC-তে (≥৯০০px) rail-এর উপরে logo/নাম। ফোন ও tablet-এর নিচের bar অপরিবর্তিত।
- [ ] **13. Inner page audit:** শুধু প্রধান ৫ tab ও Quran reader PC (১০২৪–১৯২০px) ও mobile (৩২০–৫৯৯px)-এ দেখা হয়েছে। Settings, Library reader, Mushaf, Tafsir, Tracker ও Hifz এখনো দেখা বাকি; overflow ও header/fixed bar-এর অবস্থান যাচাই।
- [ ] **14. Phase 2 — Quran-এ সূরা list panel:** শুধু মাউসওয়ালা PC ও ≥১২০০px (নতুন breakpoint নয়)। Panel ~২৬০–২৮০px, reader fluid, সর্বোচ্চ ~৭৬০px। এখন reader `#app`-এর content বদলায়; তাই render, Back, audio bar ও APK-র প্রভাব আগে যাচাই করুন। আগে `initQuickJump()`-কে PC-তে surah drawer হিসেবে দেখানোর বিকল্পও বিবেচ্য। ১২০০px-এর নিচে panel নয়।

### P2 — সিদ্ধান্ত বা পরে

- [ ] **15. Script `defer`:** `index.html`-এর ১৬টি external script-এর একটিতেও `defer` নেই। দিলে প্রথম screen দ্রুত আসে, কিন্তু load-ক্রমের ওপর অনেক কিছু নির্ভর করে; PWA ও APK-তে ভালো করে পরীক্ষা করে সিদ্ধান্ত নিন।
- [ ] **16. Timer:** `apps.js:3043` (৫ সেকেন্ড) ও `core.js:2685` (২০ সেকেন্ড) অ্যাপ পেছনে থাকলে এড়িয়ে যায় (`document.hidden`); APK-তে native notification আগেই schedule করা আছে। আচরণটি ঠিক আছে কি না যাচাই করে প্রয়োজনীয় পরিবর্তন করুন।
- [ ] **17. Escape function:** `apps.js` (`qxEscapeHtml`), `features.js` (`esc` দুবার) ও `library.js` (`escHtml`)-এ আলাদা কপি; একটি shared implementation রাখুন।
- [ ] **18. অব্যবহৃত CSS:** `features.css`-এ ১১৭টি ও `settings.css`-এ ৫৮টি class JS/HTML-এ হুবহু পাওয়া যায়নি। কিছু class JS-এ জোড়া লাগিয়ে বা `data/`-এ ব্যবহৃত হতে পারে, তাই যাচাই ছাড়া মুছবেন না।

### সবশেষে — Release metadata

- [ ] **19.** সব source, data, style ও asset change শেষ হলে একবারই `npm run update:sizes` চালিয়ে `update.json`-এর প্রকৃত Git blob byte size আপডেট করা—বিশেষত `js/core.js`, `js/apps.js`, `js/cloud-sync.js` এবং total size। এর আগে byte size ম্যানুয়ালি বা আলাদা করে হিসাব/পরিবর্তন করা যাবে না।
- [ ] **20.** Release-এর আগে full static validation চালানো: `npm test` (Quran data, theme contrast ও update manifest validators) এবং Android bundle validation workflow। কোনো source edit হলে metadata finalization আবার একবার, সবশেষে করতে হবে।

## Checklist

নিচেরগুলো নতুন implementation task নয়। সংশ্লিষ্ট source path/logic বর্তমান repo-তে আছে; বাস্তব browser/device-এ regression evidence এখনো প্রয়োজন।

### Browser ও PWA smoke

- [ ] **1.** Desktop browser startup, navigation ও console error smoke test; বিশেষ করে `toBn is not defined` আর না আসে এবং Manifest-এর `share_target` enctype warning না থাকে।

### Network

- [ ] **2. Network behavior:** Wi-Fi/Ethernet-এ prompt ছাড়া download, Cellular/Unknown-এ Ask, Offline-এ stop; Network Information API unsupported হলে Unknown হিসেবে Ask।

### Library, UI ও theme

- [ ] **3.** Library UI ও reader mobile/tablet/desktop-এ Light/Dark/System theme-এ পরীক্ষা।
- [ ] **4.** Font scaling, Arabic/Bengali wrapping, safe-area এবং ছোট/বড় viewport-এ clipping/overflow পরীক্ষা। Breakpoint গোছানোর পর ৩২০, ৩৬০, ৩৭৫, ৩৯০, ৪১২, ৪৩০, ৫৪০, ৬০০, ৬৮০ ও ৭৬৮px-এ বিশেষ করে Home quick button, নামাজের সারি, popup box, Library ও reader পরীক্ষা।
- [ ] **5. Library backup boundary:** backup-এ Library metadata থাকে কিন্তু file blob থাকে না—এটি UI-তে দৃশ্যমান কি না; একই browser-এ restore-এর পর IndexedDB blob অক্ষত থাকে কি না; নতুন browser/device-এ metadata-only restore হলে missing-file state ও re-import flow সঠিকভাবে দেখায় কি না।

### Accessibility

- [ ] **6.** Accessibility, keyboard navigation, focus order, screen-reader labels, visible focus, contrast, Light/Dark/System এবং font scaling পরীক্ষা। `settings.css`/`features.css` CSS cleanup-এর পর visual regression-ও এখানে।
- [ ] **7. Accessibility Phase B:** ছোট touch target-গুলো ৪৪px করা হয়েছে (Library, toolbar, audio bar, জেলার sheet, Tafsir scroll tool, tracker color, তালিকার sort button)। ছোট ফোনে Library reader-এর toolbar ও audio bar-এর উপরের সারি, tracker-এর রং বাছাই, Home-এর section heading-এর সারি চোখে যাচাই করুন। এরপর TalkBack দিয়ে প্রধান পাতা, dialog-এর focus ও Android-এর system font size বাড়িয়ে layout পরীক্ষা।

### Android

- [ ] **8.** Android SEND/VIEW intent end-to-end পরীক্ষা: PDF/EPUB/TXT/MD file ও shared text, cold start/already-running app, URI permission, MIME/extension fallback, unsupported/oversized file ও cleanup।
- [ ] **9.** Android launcher long-press shortcuts-এর প্রতিটি action cold start ও already-running অবস্থায় সঠিক destination-এ যায় কি না পরীক্ষা।
- [ ] **10.** Location permission granted/denied/permanently denied, approximate/precise location এবং GPS fallback Android device-এ পরীক্ষা।

### Notification

- [ ] **11.** Android 13+ notification permission, notification channel এবং Android Alarms & reminders/exact-alarm access granted/denied অবস্থায় পরীক্ষা।
- [ ] **12. Prayer alert:** permission denied/granted, sound mode, time/location/timezone ও prayer-time পরিবর্তন এবং duplicate suppression পরীক্ষা।
- [ ] **13.** App foreground, background, force-stop/বন্ধ, device restart ও permission পরিবর্তনের পর notification delivery পরীক্ষা।
- [ ] **14.** Exact-alarm access না থাকলে inexact fallback, ব্যবহারকারী-নির্ভর Settings request এবং permission না থাকলে নিরাপদ আচরণ পরীক্ষা।

### Backup, Restore ও Cloud Sync

- [ ] **15.** Native backup export → share/save → app restart/নতুন install → import → supported data equality round-trip পরীক্ষা; schema compatibility, permission, cancellation, invalid file ও read/write failure-ও অন্তর্ভুক্ত।
- [ ] **16.** পুরোনো backup version থেকে restore ও migration পরীক্ষা।
- [ ] **17.** Restore-এর আগে overwrite scope, existing data preservation এবং user warning যাচাই।
- [ ] **18.** Multi-key import-এর মাঝখানে storage write failure ঘটিয়ে rollback; partial data থেকে recovery পরীক্ষা।
- [ ] **19.** Invalid/oversized backup, malformed JSON, read failure, storage quota/write failure এবং callback/UI completion পরীক্ষা।
- [ ] **20.** Google Drive authorization, permission denied/expired/revoked, account switching/mismatch, upload, restore failure, Cloud Restore pending-state recovery, sign-out ও offline behavior regression পরীক্ষা।

### Offline assets

- [ ] **21.** PDF.js viewer, worker এবং প্রয়োজনীয় WASM offline load ও dynamic asset path resolve পরীক্ষা।
- [ ] **22.** EPUB reader-এর runtime dependencies/assets offline load এবং imported local EPUB পুনরায় খোলা যায় কি না পরীক্ষা।
- [ ] **23. Tracker:** offline assets/font loading, localStorage persistence, force-stop/restart এবং Android storage behavior পরীক্ষা।
- [ ] **24. Dynamic assets:** PDF, Mushaf SVG/data/font, EPUB dependency এবং Tafsir asset URL—PWA/Android-এ 404 ছাড়া resolve হয় কি না পরীক্ষা।

### Feature regression

- [ ] **25. Tafsir:** loading, success, missing data, fetch failure, retry, rapid surah switching এবং error-handler recovery; ধীর নেটে ১৫ সেকেন্ডের timeout-এর পর retry।
- [ ] **26. Mushaf Resume/Back:** saved page/layout restore, Quran reader context restore, page boundary ও scroll-position preservation।
- [ ] **27. Word-by-Word:** diacritics/wasla/prefix normalization, dictionary fallback, cache hit/miss, missing word ও navigation regression।

### সবশেষে — real device

- [ ] **28. PC সাইডবার:** মাউসওয়ালা PC-তে ≥৯০০px-এ ৮৮px rail ও ≥১২০০px-এ ২২০px (নামসহ) sidebar; audio bar, `.audio-float`, reader-এর নিচের controls, `.reader-progress`, Tracker bar, `.ww-sheet`, toast, `#dlBar`, `#hifzBar`, পূর্ণ-স্ক্রিন audio page ও popup বাঁয়ে ঢুকে না পড়ে ঠিক বসে কি না। Tablet ও phone-এ নিচের bar অপরিবর্তিত। PWA ও APK দুটোতেই পরীক্ষা।
- [ ] **29. PC page width:** মাউসওয়ালা PC-তে Quran list ৪ কলাম, reader ~৭৬০px এবং Home ও সংগ্রহ wide কি না; header ও tab chip column-এর সঙ্গে মেলে কি না; audio চালিয়ে `.audio-bar`, `.reader-progress`, `.trk2-bar`, `#hifzBar` ও `#dlBar` column-এর ভেতরে বসে কি না; Quran sidebar আইকন `.on` অবস্থায় দেখা যায় কি না। PWA ও APK দুটোতেই।
- [ ] **30. Mobile/tablet regression:** ৩২০–৫৯৯px-এ সূরা তালিকার count/toggle সারি (`.surah-list-heading`-এর `max-width` সরানোর পর) ও header ঠিক আছে কি না; touch tablet-এ (≥৯০০px) নিচের nav ও header অপরিবর্তিত।
