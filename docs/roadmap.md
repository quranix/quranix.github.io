> **ফাইল রক্ষণনীতি (অবশ্যপালনীয়):** এখানে শুধু অসম্পূর্ণ কাজ ও বাকি পরীক্ষাগুলো থাকবে। কোনো কাজ/পরীক্ষা সম্পন্ন বা PASS হলে সঙ্গে সঙ্গে তালিকা থেকে বাদ দিতে হবে। সম্পন্ন কাজের ইতিহাস, PASS তালিকা, পুরোনো চেকলিস্ট বা অপ্রয়োজনীয় নোট রাখা যাবে না। ফাইলকে সংক্ষিপ্ত ও কার্যকর রাখতে হবে।

# Quranix v2.0.390 — Task list ও Checklist

**Scope:** অডিও ও হাদিসের কাজ বাদ। PWA, UI, Android APK, Notification, Offline, Quran data integrity, Backup/Restore এবং Runtime verification অন্তর্ভুক্ত।

এই ফাইলে দুটি আলাদা তালিকা, প্রতিটি ১ থেকে শুরু: **Task list** (বাকি implementation/decision-এর কাজ) ও **Checklist** (বাস্তব browser/device-এ বাকি পরীক্ষা)। Source-এ implementation সম্পূর্ণ হলে সেটি Task list-এ থাকবে না; কিন্তু বাস্তব browser/device-এ পরীক্ষা না হওয়া পর্যন্ত সংশ্লিষ্ট বিষয় Checklist-এ থাকবে। উৎস ও অনুমতির বিস্তারিত: `docs/CONTENT-PERMISSIONS.md`।

## Task list

### P0 — Release blockers

- [ ] **1. Bengali Quran text mismatch:** `data/quran-data.js`-এর Bengali text-এ বর্তমান comparison-এ ৫১টি mismatch আছে—ঐতিহাসিক ২৭-entry set (আগে সংশোধিত) ও আরও ২৪টি। ২৭টি clean authoritative Bengali source snapshot-এর সঙ্গে মিলিয়ে যাচাই করা এবং বাকি ২৪টি resolve করা। হাতে অনুমান করে text পরিবর্তন নয়। `fawazahmed0/quran-api`-এর Muhiuddin Khan mirror নির্ভরযোগ্য correction authority নয়; clean direct source snapshot ও redistribution permission ছাড়া text পরিবর্তন বা mismatch resolve করা যাবে না। বিস্তারিত: `docs/source/QURAN-DATA-PROVENANCE.md` §10।
- [ ] **2. Translation provenance/license:** Arabic edition, বাংলা অনুবাদের নির্দিষ্ট উৎস/version, attribution, provenance এবং redistribution license-এর লিখিত প্রমাণ সংরক্ষণ করা। বর্তমান payload-এ মুহিউদ্দীন খান ও alquran.cloud attribution আছে; এটি একা edition/version ও redistribution permission প্রমাণ করে না। বাংলা অনুবাদের bundled redistribution permission লিখিতভাবে নিশ্চিত করুন, নয়তো অনুমোদিত অনুবাদ দিয়ে বদলান।
- [ ] **3. Reproducible Quran data generation:** নির্দিষ্ট source snapshot, transformation script, deterministic output এবং source-to-output validation-সহ workflow সম্পূর্ণ করা। Generation-এর output-এ surah/ayah alignment, Arabic ও Bengali text integrity এবং মোট ৬,২৩৬ আয়াত যাচাই করা।
- [ ] **4. বিভাগের ছবির বাকি কাজ:**
  - `docs/AI-IMAGES.md`-এ প্রতি ছবির tool, তারিখ, prompt ও SHA-256 পূরণ; Meta AI ও Gemini-র প্রযোজ্য terms যাচাই।
  - পুরনো `data/districts/` (৬৫টি ছবি) মোছা; আটটি নতুন ছবির উৎস-ফাইল আলাদা রাখা।
  - মোছার পর `npm test` চালানো; `scripts/`-এ `data/districts/` বা `BD_DISTRICT_IMAGES`-এর উল্লেখ থাকলে ঠিক করা।
  - মালিকের সিদ্ধান্ত: খুলনার ছবির গাছের ফাঁকের সাদা অংশ স্বচ্ছ হবে কি না; খুলনা, সিলেট ও ময়মনসিংহের নতুন ছবি হবে কি না।

### P1 — PC ও Mobile responsive

- [ ] **5. Phase 2 — Quran-এ সূরা list panel:** শুধু মাউসওয়ালা PC ও ≥১২০০px (নতুন breakpoint নয়)। Panel ~২৬০–২৮০px, reader fluid, সর্বোচ্চ ~৭৬০px। এখন reader `#app`-এর content বদলায়; তাই render, Back, audio bar ও APK-র প্রভাব আগে যাচাই করুন। আগে `initQuickJump()`-কে PC-তে surah drawer হিসেবে দেখানোর বিকল্পও বিবেচ্য। ১২০০px-এর নিচে panel নয়।
- [ ] **6. Reader UI ("Open with", আগে এটা):** Phase ১ সম্পন্ন: বাইরে থেকে ফাইল এলে সরাসরি reader, ×/Back-এ ফাইল ম্যানেজারে ফেরা, Android-এ আসল নাম। বাকি: Phase ২ উপরে-নিচে বার ও পাতায় চাপলে লুকানো, Phase ৩ ⋮ মেনু (শেয়ার, রাতের রং ইত্যাদি), Phase ৪ EPUB ও অডিও। মূল বর্ণনা: মূল ব্যবহার file manager থেকে সরাসরি ফাইল খোলা; home/library পাতা নয়, সোজা reader। অনুমোদিত mockup (`reader-openwith-design.png`): উপরে বন্ধ, নাম ও পাতা নম্বর, সার্চ, ⋮; নিচে সূচি, বুকমার্ক, নোট, রাখুন; পাতায় চাপ দিলে দুই বারই লুকাবে; ⋮-এ শেয়ার, সম্পাদনা, লেখার আকার, রাতের রং, পূর্ণ পর্দা, লাইব্রেরি খুলুন। ×/Back-এ file manager-এ ফেরা (APK; PWA-তে browser-এর সীমা যাচাই)। শেয়ার, রাতের রং ও সূচি আছে কি না আগে `src/study/document-reader/doqx.js`-এ দেখুন। PWA ও APK দুটোতেই।
- [ ] **7. লাইব্রেরি Phase 2:** EPUB ও অডিওতেও আগে পড়া/শোনা, পরে "রাখুন"।

### P2 — সিদ্ধান্ত বা পরে

- [ ] **8. Script `defer`:** `index.html`-এর ১৬টি external script-এ `defer` নেই। ৮টি inline script external script-এর global-এর ওপর নির্ভর করে, তাই `defer` দিলে load-ক্রম ভাঙতে পারে। প্রথম screen ধীর প্রমাণিত হলেই করুন; PWA ও APK-তে পরীক্ষা করে।

- [ ] **9. CSS module split — remaining:** `features.css`-এর topic ও override pass-গুলো `src/`-এর বিষয়ভিত্তিক ফোল্ডারে আগের cascade position-এ সরানো হয়েছে (`docs/CSS-SECTION-MAP.md`)। এখন `features.css` ৭১৫ লাইন ও `base.css`-এর foundation অংশ প্রায় ৪৮৩ লাইন। Shared prayer-tools block `src/prayer-calendar/prayer-tools/prayer-tools.css` এবং home/help/dropdown/popup surfaces `src/styles/base-surfaces.css`-এ আলাদা করা হয়েছে; load order মূল source order অনুসরণ করে। বাকি `features.css` ও base module-এ কেবল contiguous, topic-coherent block আলাদা করা যাবে, শুধু ফাইল ছোট করার জন্য নয়। প্রতিটি extraction-এর পরে CSS load order, static validation এবং browser/PWA/APK visual regression পরীক্ষা।

### সবশেষে — Release metadata

- [ ] **10. CSS duplication audit — final pass:** ৪৩টি loaded stylesheet-এর remaining selector candidate-গুলো enclosing `@media`/`@supports` context, specificity এবং source order ধরে pairwise যাচাই করা; কেবল context-সহ একই কাজ করা redundant declaration প্রমাণিত হলে consolidate করা। আগের ৩টি intentional override ও base/shared-ui/reader layer-গুলোর override অক্ষত রাখতে হবে। Repo-র `surah/surah.css` runtime ২৬টির বাইরে।
- [ ] **11.** সব source, data, style ও asset change শেষ হলে একবারই `npm run update:sizes` চালিয়ে `update.json`-এর প্রকৃত Git blob byte size আপডেট করা।
- [ ] **12. Release-এর আগে full static validation চালানো: `npm test` এবং Android bundle validation workflow। কোনো source edit হলে metadata finalization সবশেষে আবার করতে হবে।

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
- [ ] **6. Quranix অ্যাপ popup:** Settings থেকে সরানো "সমস্যার লগ" ও "গোপনীয়তা নীতি" বোতাম কাজ করে কি না; privacy page থেকে back (PWA ও APK)।
- [ ] **7. Mushaf:** লম্বা ও ছোট সূরা-নাম frame-এর ভেতরে থাকে কি না (সব layout, প্রথম দুই পাতা সহ); পাতার নিচে বাড়তি strip নেই (ছোট ফোন ও PC)।
- [ ] **8. Home card:** শেষ পড়া/শোনা অনুযায়ী লেখা ও আইকন; আয়াত ও পূর্ণ সূরা audio resume; তারিখ-সময় প্রতি মিনিটে বদলায় (PWA ও APK)।
- [ ] **9. Icon fill:** hover (PC) ও active-এ fill, তারা ও টিক চিহ্ন, Grid/List বোতাম outline; Light/Dark theme ও APK।

### Accessibility

- [ ] **10.** Accessibility, keyboard navigation, focus order, screen-reader labels, visible focus, contrast, Light/Dark/System এবং font scaling পরীক্ষা। `src/settings/settings.css`/`src/features/features.css` CSS cleanup-এর পর visual regression-ও এখানে।
- [ ] **11. Accessibility Phase B:** ছোট touch target-গুলো ৪৪px করা হয়েছে (Library, toolbar, audio bar, জেলার sheet, Tafsir scroll tool, tracker color, তালিকার sort button)। ছোট ফোনে Library reader-এর toolbar ও audio bar-এর উপরের সারি, tracker-এর রং বাছাই, Home-এর section heading-এর সারি চোখে যাচাই করুন। এরপর TalkBack দিয়ে প্রধান পাতা, dialog-এর focus ও Android-এর system font size বাড়িয়ে layout পরীক্ষা।

### Android

- [ ] **12.** Android SEND/VIEW intent end-to-end পরীক্ষা: PDF/EPUB/TXT/MD file ও shared text, cold start/already-running app, URI permission, MIME/extension fallback, unsupported/oversized file ও cleanup।
- [ ] **13.** Android launcher long-press shortcuts-এর প্রতিটি action cold start ও already-running অবস্থায় সঠিক destination-এ যায় কি না পরীক্ষা।
- [ ] **14.** Location permission granted/denied/permanently denied, approximate/precise location এবং GPS fallback Android device-এ পরীক্ষা।

### Notification

- [ ] **15.** Android 13+ notification permission, notification channel এবং Android Alarms & reminders/exact-alarm access granted/denied অবস্থায় পরীক্ষা।
- [ ] **16. Prayer alert:** permission denied/granted, sound mode, time/location/timezone ও prayer-time পরিবর্তন এবং duplicate suppression পরীক্ষা।
- [ ] **17.** App foreground, background, force-stop/বন্ধ, device restart ও permission পরিবর্তনের পর notification delivery পরীক্ষা।
- [ ] **18.** Exact-alarm access না থাকলে inexact fallback, ব্যবহারকারী-নির্ভর Settings request এবং permission না থাকলে নিরাপদ আচরণ পরীক্ষা।

### Backup, Restore ও Cloud Sync

- [ ] **19.** Native backup export → share/save → app restart/নতুন install → import → supported data equality round-trip পরীক্ষা; schema compatibility, permission, cancellation, invalid file ও read/write failure-ও অন্তর্ভুক্ত।
- [ ] **20.** পুরোনো backup version থেকে restore ও migration পরীক্ষা।
- [ ] **21.** Restore-এর আগে overwrite scope, existing data preservation এবং user warning যাচাই।
- [ ] **22.** Multi-key import-এর মাঝখানে storage write failure ঘটিয়ে rollback; partial data থেকে recovery পরীক্ষা।
- [ ] **23.** Invalid/oversized backup, malformed JSON, read failure, storage quota/write failure এবং callback/UI completion পরীক্ষা।
- [ ] **24.** Google Drive authorization, permission denied/expired/revoked, account switching/mismatch, upload, restore failure, Cloud Restore pending-state recovery, sign-out ও offline behavior regression পরীক্ষা।

### Offline assets

- [ ] **25.** PDF.js viewer, worker এবং প্রয়োজনীয় WASM offline load ও dynamic asset path resolve পরীক্ষা।
- [ ] **26.** EPUB reader-এর runtime dependencies/assets offline load এবং imported local EPUB পুনরায় খোলা যায় কি না পরীক্ষা।
- [ ] **27. Tracker:** offline assets/font loading, localStorage persistence, force-stop/restart এবং Android storage behavior পরীক্ষা।
- [ ] **28. Dynamic assets:** PDF, Mushaf SVG/data/font, EPUB dependency এবং Tafsir asset URL—PWA/Android-এ 404 ছাড়া resolve হয় কি না পরীক্ষা।

### Feature regression

- [ ] **29. Tafsir:** loading, success, missing data, fetch failure, retry, rapid surah switching এবং error-handler recovery; ধীর নেটে ১৫ সেকেন্ডের timeout-এর পর retry।
- [ ] **30. Mushaf Resume/Back:** saved page/layout restore, Quran reader context restore, page boundary ও scroll-position preservation।
- [ ] **31. Word-by-Word:** diacritics/wasla/prefix normalization, dictionary fallback, cache hit/miss, missing word ও navigation regression।

### সবশেষে — real device

- [ ] **32. PC সাইডবার:** সূরা পড়ার পাতায় সাইডবার থাকে ও সেখান থেকে অন্য পাতায় গিয়ে Back ঠিক চলে কি না। মাউসওয়ালা PC-তে ≥৯০০px-এ ৮৮px rail ও ≥১২০০px-এ ২২০px (নামসহ) sidebar; audio bar, `.audio-float`, reader-এর নিচের controls, `.reader-progress`, Tracker bar, `.ww-sheet`, toast, `#dlBar`, `#hifzBar`, পূর্ণ-স্ক্রিন audio page ও popup বাঁয়ে ঢুকে না পড়ে ঠিক বসে কি না। Tablet ও phone-এ নিচের bar অপরিবর্তিত। সাইডবারের নিচের অ্যাপ আপডেট বোতাম, badge ও popup-ও দেখা। সংগ্রহ, নামাজ, দোয়া পাতায় back লুকানো ও title-এর অবস্থান; গভীর পাতা থেকে ফেরা। PWA ও APK দুটোতেই পরীক্ষা।
- [ ] **33. PC page width:** মাউসওয়ালা PC-তে Quran list ৪ কলাম, reader ও তাফসির ~৭৬০px, বাকি সব পাতা পর্দা জুড়ে (সর্বোচ্চ ~১৬০০px) এবং ৯৯ নাম, শব্দার্থ, হাদিস সংকলন, রমজান ও ট্র্যাকারের কার্ড বহু কলামে কি না; header ও fixed bar column-এর সাথে মেলে কি না। PWA ও APK দুটোতেই।
- [ ] **34. Mobile/tablet regression:** ৩২০–৫৯৯px-এ সূরা তালিকার count/toggle সারি (`.surah-list-heading`-এর `max-width` সরানোর পর) ও header ঠিক আছে কি না; touch tablet-এ (≥৯০০px) নিচের nav ও header অপরিবর্তিত।
- [ ] **35. দোয়া ও নামাজ পাতা:** header-এর search icon-এ দোয়ার সার্চ বক্স খোলে ও আবার চাপলে বন্ধ হয় কি না, বিভাগ icon-এ বাছাই হয় কি না, PC-তে পাতার পেছনে আলাদা প্যানেল নেই কি না, নামাজের কাউন্টডাউন app পেছন থেকে ফিরলে ঠিক চলে কি না। PWA ও APK দুটোতেই।
- [ ] **36. তাফসিরে আরবি ও অনুবাদ:** লুকান/দেখান বোতাম ও সেটিংসের তিনটি switch কাজ করে কি না; "মনে রাখো" চালু ও বন্ধ অবস্থায় app নতুন করে খুলে দেখা। PWA ও APK দুটোতেই।
- [ ] **37. তাফসিরের বাছাই:** header-এর তাফসির বাছাই, সূরা-আয়াত picker, আগের/পরের অংশ, নিচে scroll করলে header লুকানো ও উপরে scroll করলে ফেরা, পাতা ছাড়লে header আগের মতো হওয়া। ছোট ফোন, PC, PWA ও APK-তে।
- [ ] **38. প্রোফাইল ও ট্র্যাকার:** প্রোফাইলে "ব্যাকআপ ও ডেটা" আর "অ্যাপ" আলাদা অংশ, sign-in অবস্থায় কার্ড; PC-তে ট্র্যাকারের নিচের bar column-এর সাথে মেলে কি না। PWA ও APK-তে।
- [ ] **39. হিরোর বিভাগের ছবি:** ৮ বিভাগে সঠিক ছবি আসে কি না, বিভাগ অজানা হলে শুধু রঙ থাকে কি না, আয়তক্ষেত্র ও cutout ছবি সমান দেখায় কি না, লেখা ও "AI দিয়ে তৈরি ছবি" লেবেল পড়া যায় কি না, offline-এ দেখা। PWA ও APK দুটোতেই।
- [ ] **40. পেছনে থাকা অ্যাপের alert:** PWA পেছনে রেখে নামাজের alert ও reminder সময়মতো আসে কি না; না এলে ৫ মিনিটের মধ্যে ফিরলে একবারই আসে কি না।
- [ ] **41. CSS পরিষ্কারের পরে:** হোম, সেটিংস, নামাজ, ডাউনলোড, ৯৯ নাম ও ট্র্যাকার পাতা আগের মতো দেখায় কি না। PWA ও APK দুটোতেই।
- [ ] **42. ফাইল গোছানোর পরে:** ফোনে সব icon ও বাংলা-আরবি font ঠিক আসে কি না, offline-এ খোলে কি না; নতুন APK build করে install করে দেখা।
- [ ] **43. লাইব্রেরির নতুন পাতা:** মোবাইলে header-এর search ও পরিসংখ্যান, সাজানো, ⋮ মেনু (খুলুন, ফোল্ডার, মুছুন), Dark theme, এবং দোয়া, হাদিস ও শব্দার্থে header search নিজ নিজ বক্স খোলে কি না। PWA ও APK দুটোতেই।
- [ ] **44. আগে পড়া, পরে রাখা:** PDF/TXT/MD খুললে জমা হয় না; "রাখুন", bookmark ও note-এ রাখার প্রশ্ন, আবার খুললে আগের জায়গা, বাইরে থেকে খোলা ফাইল। PWA ও APK দুটোতেই।
- [ ] **45. বাইরে থেকে ফাইল খোলা:** Android file manager থেকে PDF/TXT/MD/অডিও খুললে হোম ছাড়াই reader আসে, উপরে আসল নাম (বাংলা নামসহ) দেখায়, × ও Back-এ ফাইল ম্যানেজারে ফেরে; অ্যাপ আগে থেকে চালু থাকলেও একই। দ্বিতীয় ফাইল খুললে প্রথমটা বদলায়, অ্যাপ বের হয় না। PWA-তে installed window-এ × চাপলে window বন্ধ হয় কি না (না হলে হোমে থাকবে)। EPUB এখনো আগের মতো (Phase ৪)।
