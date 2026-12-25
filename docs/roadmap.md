> \*\*ফাইল রক্ষণনীতি (অবশ্যপালনীয়):\*\* এখানে শুধু অসম্পূর্ণ কাজ ও বাকি পরীক্ষাগুলো থাকবে। কোনো কাজ/পরীক্ষা সম্পন্ন বা PASS হলে সঙ্গে সঙ্গে তালিকা থেকে বাদ দিতে হবে। সম্পন্ন কাজের ইতিহাস, PASS তালিকা, পুরোনো চেকলিস্ট বা অপ্রয়োজনীয় নোট রাখা যাবে না। ফাইলকে সংক্ষিপ্ত ও কার্যকর রাখতে হবে।

# Quranix v2.0.390 — Task list ও Checklist

**Scope:** অডিও ও হাদিসের কাজ বাদ। PWA, UI, Android APK, Notification, Offline, Quran data integrity, Backup/Restore এবং Runtime verification অন্তর্ভুক্ত।

এই ফাইলে দুটি আলাদা তালিকা, প্রতিটি ১ থেকে শুরু: **Task list** (বাকি implementation/decision-এর কাজ) ও **Checklist** (বাস্তব browser/device-এ বাকি পরীক্ষা)। Source-এ implementation সম্পূর্ণ হলে সেটি Task list-এ থাকবে না; কিন্তু বাস্তব browser/device-এ পরীক্ষা না হওয়া পর্যন্ত সংশ্লিষ্ট বিষয় Checklist-এ থাকবে। উৎস ও অনুমতির বিস্তারিত: `docs/CONTENT-PERMISSIONS.md`।

## Task list

### P0 — Release blockers

* \[ ] **1. বাংলা পাঠের mismatch:** ৫১টি (আগে সংশোধিত ২৭ + বাকি ২৪)। ২৭টি যাচাই, ২৪টি resolve। Clean authoritative source ও redistribution permission ছাড়া text বদল নয়; অনুমান বা `fawazahmed0/quran-api` mirror ভিত্তি নয়। `docs/source/QURAN-DATA-PROVENANCE.md` §10।
* \[ ] **2. অনুমতি:** আরবি ও বাংলার source/version, attribution ও provenance রাখা; বাংলা অনুবাদ bundled বিতরণের লিখিত অনুমতি, নইলে অনুমোদিত অনুবাদ।
* \[ ] **3. Quran data generation:** নির্দিষ্ট source snapshot → script → deterministic output ও validation (সূরা/আয়াত alignment, আরবি-বাংলা integrity, ৬,২৩৬ আয়াত)।
* \[ ] **4. বিভাগের ছবি:** `docs/AI-IMAGES.md`-এ tool, তারিখ, prompt, SHA-256; Meta AI/Gemini terms যাচাই; আটটি উৎস-ফাইল আলাদা রাখা; `npm test`; সিদ্ধান্ত: খুলনার গাছের ফাঁক স্বচ্ছ কি না, খুলনা/সিলেট/ময়মনসিংহের নতুন ছবি।

### P1 — UI সমস্যা (live check থেকে)

কাজের আগে সংশ্লিষ্ট code পড়ুন। "live-এ দেখুন" চিহ্নিতগুলো code থেকে নিশ্চিত হওয়া যায়নি; আগে দেখে নিন, ঠিক থাকলে বাদ দিন। PWA ও APK দুটোতেই।

* \[ ] **11. Mushaf ও আরও page responsive:** live-এ দেখুন। Mushaf (পাতা, header, নিচের control/progress bar, picker; সব layout: ইন্দোপাক ৬৫ লাইন ও অন্য); প্রোফাইল; হাদিস, ট্র্যাকার, রমজান ও ৯৯ নাম; grid menu-র বাংলা কুরআন, হিজরি ক্যালেন্ডার ও ডাউনলোড ম্যানেজার; লাইব্রেরি page-এর সব item; নামাজ "সময়" ও "অ্যালার্ট" tab-এর mobile (৩২০–৫৯৯px)। কিছু Checklist ৩৩ ও ৩৮-এর আওতায় আছে। হাদিসের কাজ scope-এর বাইরে, শুধু layout।
* \[ ] **16. নিচের nav (mobile/tablet) ও আইকন (বাকি অংশ):**

  * "দোয়া ও তাসবিহ" আইকন active হলে fill হয় না; `islamic-icons.ttf`-এ filled glyph লাগবে। PC rail/sidebar ও নামাজের আইকনও দেখুন।
* \[ ] **17. দোয়া page (বাকি অংশ):**

  * নিচের অনুবাদ-সারির শব্দ-ক্রম ও [১] [২] নম্বর উল্টো দেখায়। ঠিক কী ভুল user-কে আগে জিজ্ঞেস; কুরআন text বদলাবে না।
* \[ ] **28. টানতে গিয়ে পাতা refresh:** Bottom sheet নিচে টানার সময় পাতা refresh হওয়ার সমস্যা দেখা গেছে। নিচের ৩২ নম্বরের scroll lock ও containment ঠিক করার পর আবার পরীক্ষা।
* \[ ] **32. Overlay scroll leak (source audit, runtime পরীক্ষা হয়নি):** পেছনের পাতা scroll আটকানো। `!important` ছাড়া; PWA ও APK দুটোতেই।

  * Lock নেই (উচ্চ): `src/ui/dialogs.js`-এর `overlaySelector`-এ `.qx-custom-copy-overlay` (আয়াত ও হাদিসের custom copy), `.qx-lib-col-modal-overlay` ও full audio player `.qfp` নেই। Player-এর নিচের bar-only রূপে (`.qfp-solo`) lock লাগবে কি না আলাদা দেখতে হবে।
  * Lock নেই (মাঝারি): `.hijri-info-overlay.open`; picker (`.qx-picker-overlay`)-এ শুধু `overscroll-behavior:none`।
  * Containment নেই: `.sheet-box` (qxSheet, বিভাগ/ফিল্টার, আজকের sheet), `.qfp`, `.qfp-sheet`, `.qx-mushaf-sheet`, `.qx-doc-scroll` ও Document viewer-এর অন্য scroll অংশ, হাদিস search-এর `#hsOut` (শুধু layout/scroll)।
  * যাচাই: Download manager শুধু `body` `overflow:hidden` দেয়, mobile Safari/WebView-এ যথেষ্ট কি না; তার confirm popup; `.ww-sheet` (audit-এ ছিল না)।

### P1 — PC ও Mobile responsive

* \[ ] **22. Phase 2 — Quran-এ সূরা list panel:** শুধু মাউসওয়ালা PC ও ≥১২০০px (নতুন breakpoint নয়)। Panel \~২৬০–২৮০px, reader fluid, সর্বোচ্চ \~৭৬০px। এখন reader `#app`-এর content বদলায়; তাই render, Back, audio bar ও APK-র প্রভাব আগে যাচাই করুন। আগে `initQuickJump()`-কে PC-তে surah drawer হিসেবে দেখানোর বিকল্পও বিবেচ্য। ১২০০px-এর নিচে panel নয়।

### P2 — সিদ্ধান্ত বা পরে

* \[ ] **23. Script `defer`:** `index.html`-এর ১৬টি external script-এ `defer` নেই। ৮টি inline script external script-এর global-এর ওপর নির্ভর করে, তাই `defer` দিলে load-ক্রম ভাঙতে পারে। প্রথম screen ধীর প্রমাণিত হলেই করুন; PWA ও APK-তে পরীক্ষা করে।
* \[ ] **24. CSS module split — remaining:** `features.css`-এর topic ও override pass-গুলো `src/`-এর বিষয়ভিত্তিক ফোল্ডারে আগের cascade position-এ সরানো হয়েছে (`docs/CSS-SECTION-MAP.md`)। এখন `features.css` ৭১৫ লাইন ও `base.css`-এর foundation অংশ প্রায় ৪৮৩ লাইন। Shared prayer-tools block `src/prayer-calendar/prayer-tools.css` এবং home/help/dropdown/popup surfaces `src/styles/base-surfaces.css`-এ আলাদা করা হয়েছে; load order মূল source order অনুসরণ করে। বাকি `features.css` ও base module-এ কেবল contiguous, topic-coherent block আলাদা করা যাবে, শুধু ফাইল ছোট করার জন্য নয়। প্রতিটি extraction-এর পরে CSS load order, static validation এবং browser/PWA/APK visual regression পরীক্ষা।

### সবশেষে — Release metadata

* \[ ] **25. CSS duplication audit — final pass:** ৪৩টি loaded stylesheet-এর remaining selector candidate-গুলো enclosing `@media`/`@supports` context, specificity এবং source order ধরে pairwise যাচাই করা; কেবল context-সহ একই কাজ করা redundant declaration প্রমাণিত হলে consolidate করা। আগের ৩টি intentional override ও base/shared-ui/reader layer-গুলোর override অক্ষত রাখতে হবে। Repo-র `surah/surah.css` runtime ৪৩টির বাইরে।
* \[ ] **26.** সব source, data, style ও asset change শেষ হলে একবারই `npm run update:sizes` চালিয়ে `update.json`-এর প্রকৃত Git blob byte size আপডেট করা।
* \[ ] **27.** Release-এর আগে full static validation চালানো: `npm test` এবং Android bundle validation workflow। কোনো source edit হলে metadata finalization সবশেষে আবার করতে হবে।

## Checklist

নিচেরগুলো নতুন implementation task নয়। সংশ্লিষ্ট source path/logic বর্তমান repo-তে আছে; বাস্তব browser/device-এ regression evidence এখনো প্রয়োজন।

### Browser ও PWA smoke

* \[ ] **1.** Desktop browser startup, navigation ও console error smoke test; বিশেষ করে `toBn is not defined` আর না আসে এবং Manifest-এর `share\_target` enctype warning না থাকে।

### Network

* \[ ] **2. Network behavior:** Wi-Fi/Ethernet-এ prompt ছাড়া download, Cellular/Unknown-এ Ask, Offline-এ stop; Network Information API unsupported হলে Unknown হিসেবে Ask।

### Library, UI ও theme

* \[ ] **3.** Library UI ও reader mobile/tablet/desktop-এ Light/Dark/System theme-এ পরীক্ষা।
* \[ ] **4.** Font scaling, Arabic/Bengali wrapping, safe-area এবং ছোট/বড় viewport-এ clipping/overflow পরীক্ষা। Breakpoint গোছানোর পর ৩২০, ৩৬০, ৩৭৫, ৩৯০, ৪১২, ৪৩০, ৫৪০, ৬০০, ৬৮০ ও ৭৬৮px-এ বিশেষ করে Home quick button, নামাজের সারি, popup box, Library ও reader পরীক্ষা।
* \[ ] **5. Library backup boundary:** backup-এ Library metadata থাকে কিন্তু file blob থাকে না—এটি UI-তে দৃশ্যমান কি না; একই browser-এ restore-এর পর IndexedDB blob অক্ষত থাকে কি না; নতুন browser/device-এ metadata-only restore হলে missing-file state ও re-import flow সঠিকভাবে দেখায় কি না।
* \[ ] **6. Quranix অ্যাপ popup:** Settings থেকে সরানো "সমস্যার লগ" ও "গোপনীয়তা নীতি" বোতাম কাজ করে কি না; privacy page থেকে back (PWA ও APK)।
* \[ ] **7. Mushaf:** লম্বা ও ছোট সূরা-নাম frame-এর ভেতরে থাকে কি না (সব layout, প্রথম দুই পাতা সহ); পাতার নিচে বাড়তি strip নেই (ছোট ফোন ও PC)।
* \[ ] **8. Home card:** শেষ পড়া/শোনা অনুযায়ী লেখা ও আইকন; আয়াত ও পূর্ণ সূরা audio resume; তারিখ-সময় প্রতি মিনিটে বদলায় (PWA ও APK)।
* \[ ] **9. Icon fill:** hover (PC) ও active-এ fill, তারা ও টিক চিহ্ন, Grid/List বোতাম outline; Light/Dark theme ও APK।

### Accessibility

* \[ ] **10.** Accessibility, keyboard navigation, focus order, screen-reader labels, visible focus, contrast, Light/Dark/System এবং font scaling পরীক্ষা। `src/settings/settings.css`/`src/features/features.css` CSS cleanup-এর পর visual regression-ও এখানে।
* \[ ] **11. Accessibility Phase B:** ছোট touch target-গুলো ৪৪px করা হয়েছে (Library, toolbar, audio bar, জেলার sheet, Tafsir scroll tool, tracker color, তালিকার sort button)। ছোট ফোনে Library reader-এর toolbar ও audio bar-এর উপরের সারি, tracker-এর রং বাছাই, Home-এর section heading-এর সারি চোখে যাচাই করুন। এরপর TalkBack দিয়ে প্রধান পাতা, dialog-এর focus ও Android-এর system font size বাড়িয়ে layout পরীক্ষা।

### Android

* \[ ] **12.** Android SEND/VIEW intent end-to-end পরীক্ষা: PDF/EPUB/TXT/MD file ও shared text, cold start/already-running app, URI permission, MIME/extension fallback, unsupported/oversized file ও cleanup।
* \[ ] **13.** Android launcher long-press shortcuts-এর প্রতিটি action cold start ও already-running অবস্থায় সঠিক destination-এ যায় কি না পরীক্ষা।
* \[ ] **14.** Location permission granted/denied/permanently denied, approximate/precise location এবং GPS fallback Android device-এ পরীক্ষা।

### Notification

* \[ ] **15.** Android 13+ notification permission, notification channel এবং Android Alarms \& reminders/exact-alarm access granted/denied অবস্থায় পরীক্ষা।
* \[ ] **16. Prayer alert:** permission denied/granted, sound mode, time/location/timezone ও prayer-time পরিবর্তন এবং duplicate suppression পরীক্ষা।
* \[ ] **17.** App foreground, background, force-stop/বন্ধ, device restart ও permission পরিবর্তনের পর notification delivery পরীক্ষা।
* \[ ] **18.** Exact-alarm access না থাকলে inexact fallback, ব্যবহারকারী-নির্ভর Settings request এবং permission না থাকলে নিরাপদ আচরণ পরীক্ষা।

### Backup, Restore ও Cloud Sync

* \[ ] **19.** Native backup export → share/save → app restart/নতুন install → import → supported data equality round-trip পরীক্ষা; schema compatibility, permission, cancellation, invalid file ও read/write failure-ও অন্তর্ভুক্ত।
* \[ ] **20.** পুরোনো backup version থেকে restore ও migration পরীক্ষা।
* \[ ] **21.** Restore-এর আগে overwrite scope, existing data preservation এবং user warning যাচাই।
* \[ ] **22.** Multi-key import-এর মাঝখানে storage write failure ঘটিয়ে rollback; partial data থেকে recovery পরীক্ষা।
* \[ ] **23.** Invalid/oversized backup, malformed JSON, read failure, storage quota/write failure এবং callback/UI completion পরীক্ষা।
* \[ ] **24.** Google Drive authorization, permission denied/expired/revoked, account switching/mismatch, upload, restore failure, Cloud Restore pending-state recovery, sign-out ও offline behavior regression পরীক্ষা।

### Offline assets

* \[ ] **25.** PDF.js viewer, worker এবং প্রয়োজনীয় WASM offline load ও dynamic asset path resolve পরীক্ষা।
* \[ ] **26.** EPUB reader-এর runtime dependencies/assets offline load এবং imported local EPUB পুনরায় খোলা যায় কি না পরীক্ষা।
* \[ ] **27. Tracker:** offline assets/font loading, localStorage persistence, force-stop/restart এবং Android storage behavior পরীক্ষা।
* \[ ] **28. Dynamic assets:** PDF, Mushaf SVG/data/font, EPUB dependency এবং Tafsir asset URL—PWA/Android-এ 404 ছাড়া resolve হয় কি না পরীক্ষা।

### Feature regression

* \[ ] **29. Tafsir:** loading, success, missing data, fetch failure, retry, rapid surah switching এবং error-handler recovery; ধীর নেটে ১৫ সেকেন্ডের timeout-এর পর retry।
* \[ ] **30. Mushaf Resume/Back:** saved page/layout restore, Quran reader context restore, page boundary ও scroll-position preservation।
* \[ ] **31. Word-by-Word:** diacritics/wasla/prefix normalization, dictionary fallback, cache hit/miss, missing word ও navigation regression।

### সবশেষে — real device

* \[ ] **32. PC সাইডবার:** সূরা পড়ার পাতায় সাইডবার থাকে ও সেখান থেকে অন্য পাতায় গিয়ে Back ঠিক চলে কি না। মাউসওয়ালা PC-তে ≥৯০০px-এ ৮৮px rail ও ≥১২০০px-এ ২২০px (নামসহ) sidebar; audio bar, `.audio-float`, reader-এর নিচের controls, `.reader-progress`, Tracker bar, `.ww-sheet`, toast, `#dlBar`, `#hifzBar`, পূর্ণ-স্ক্রিন audio page ও popup বাঁয়ে ঢুকে না পড়ে ঠিক বসে কি না। Tablet ও phone-এ নিচের bar অপরিবর্তিত। সাইডবারের নিচের অ্যাপ আপডেট বোতাম, badge ও popup-ও দেখা। সংগ্রহ, নামাজ, দোয়া পাতায় back লুকানো ও title-এর অবস্থান; গভীর পাতা থেকে ফেরা। PWA ও APK দুটোতেই পরীক্ষা।
* \[ ] **33. PC page width:** মাউসওয়ালা PC-তে Quran list ৪ কলাম, reader ও তাফসির \~৭৬০px, বাকি সব পাতা পর্দা জুড়ে (সর্বোচ্চ \~১৬০০px) এবং ৯৯ নাম, শব্দার্থ, হাদিস সংকলন, রমজান ও ট্র্যাকারের কার্ড বহু কলামে কি না; header ও fixed bar column-এর সাথে মেলে কি না। PWA ও APK দুটোতেই।
* \[ ] **34. Mobile/tablet regression:** ৩২০–৫৯৯px-এ সূরা তালিকার count/toggle সারি (`.surah-list-heading`-এর `max-width` সরানোর পর) ও header ঠিক আছে কি না; touch tablet-এ (≥৯০০px) নিচের nav ও header অপরিবর্তিত।
* \[ ] **35. দোয়া ও নামাজ পাতা:** header-এর search icon-এ দোয়ার সার্চ বক্স খোলে ও আবার চাপলে বন্ধ হয় কি না, বিভাগ icon-এ বাছাই হয় কি না, PC-তে পাতার পেছনে আলাদা প্যানেল নেই কি না, নামাজের কাউন্টডাউন app পেছন থেকে ফিরলে ঠিক চলে কি না। PWA ও APK দুটোতেই।
* \[ ] **36. তাফসিরে আরবি ও অনুবাদ:** লুকান/দেখান বোতাম ও সেটিংসের তিনটি switch কাজ করে কি না; "মনে রাখো" চালু ও বন্ধ অবস্থায় app নতুন করে খুলে দেখা। PWA ও APK দুটোতেই।
* \[ ] **37. তাফসিরের বাছাই:** header-এর তাফসির বাছাই, সূরা-আয়াত picker, আগের/পরের অংশ, নিচে scroll করলে header লুকানো ও উপরে scroll করলে ফেরা, পাতা ছাড়লে header আগের মতো হওয়া। ছোট ফোন, PC, PWA ও APK-তে।
* \[ ] **38. প্রোফাইল ও ট্র্যাকার:** প্রোফাইলে "ব্যাকআপ ও ডেটা" আর "অ্যাপ" আলাদা অংশ, sign-in অবস্থায় কার্ড; PC-তে ট্র্যাকারের নিচের bar column-এর সাথে মেলে কি না। PWA ও APK-তে।
* \[ ] **39. হিরোর বিভাগের ছবি:** ৮ বিভাগে সঠিক ছবি আসে কি না, বিভাগ অজানা হলে শুধু রঙ থাকে কি না, আয়তক্ষেত্র ও cutout ছবি সমান দেখায় কি না, লেখা ও "AI দিয়ে তৈরি ছবি" লেবেল পড়া যায় কি না, offline-এ দেখা। PWA ও APK দুটোতেই।
* \[ ] **40. পেছনে থাকা অ্যাপের alert:** PWA পেছনে রেখে নামাজের alert ও reminder সময়মতো আসে কি না; না এলে ৫ মিনিটের মধ্যে ফিরলে একবারই আসে কি না।
* \[ ] **41. CSS পরিষ্কারের পরে:** হোম, সেটিংস, নামাজ, ডাউনলোড, ৯৯ নাম ও ট্র্যাকার পাতা আগের মতো দেখায় কি না। PWA ও APK দুটোতেই।
* \[ ] **42. ফাইল গোছানোর পরে:** ফোনে সব icon ও বাংলা-আরবি font ঠিক আসে কি না, offline-এ খোলে কি না; নতুন APK build করে install করে দেখা।
* \[ ] **43. লাইব্রেরির নতুন পাতা:** মোবাইলে header-এর search ও পরিসংখ্যান, সাজানো, ⋮ মেনু (খুলুন, ফোল্ডার, মুছুন), Dark theme, এবং দোয়া, হাদিস ও শব্দার্থে header search নিজ নিজ বক্স খোলে কি না। PWA ও APK দুটোতেই।
* \[ ] **44. আগে পড়া, পরে রাখা:** PDF/TXT/MD খুললে জমা হয় না; "রাখুন", bookmark ও note-এ রাখার প্রশ্ন, আবার খুললে আগের জায়গা, বাইরে থেকে খোলা ফাইল। PWA ও APK দুটোতেই।
* \[ ] **45. বাইরে থেকে ফাইল খোলা:** Android file manager থেকে PDF/TXT/MD/অডিও খুললে হোম ছাড়াই reader আসে, উপরে আসল নাম (বাংলা নামসহ) দেখায়, × ও Back-এ ফাইল ম্যানেজারে ফেরে; অ্যাপ আগে থেকে চালু থাকলেও একই। দ্বিতীয় ফাইল খুললে প্রথমটা বদলায়, অ্যাপ বের হয় না। PWA-তে installed window-এ × চাপলে window বন্ধ হয় কি না (না হলে হোমে থাকবে)। EPUB এখনো আগের মতো (Phase ৪)।
* \[ ] **46. Reader-এর বার (PDF/TXT/MD):** উপরে-নিচের বার, ⋮ মেনু (পাতা, zoom, লেখার আকার, সম্পাদনা, কপি, পূর্ণ পর্দা), পাতায় চাপলে লুকানো ও ফেরা, সম্পাদনা থেকে পড়ায় ফেরা, Dark theme। PWA ও APK দুটোতেই।
* \[ ] **47. সূচি, শেয়ার, রাতের রং:** outline-সহ PDF ও heading-সহ MD-তে সূচি; APK-তে বাংলা নামের ও বড় ফাইল শেয়ার (PWA-তেও); রাতের রং মনে থাকে কি না; "লাইব্রেরি খুলুন" অ্যাপে থাকে কি না ও তারপর Back। PWA ও APK দুটোতেই।
* \[ ] **48. EPUB ও অডিও আগে পড়া/শোনা:** জমা না হয়ে খোলা, "রাখুন", note-এ রাখার প্রশ্ন, আবার খুললে আগের অধ্যায়/সময়, Open with (cold start-সহ) থেকে Back-এ ফাইল ম্যানেজার, পাতা ছাড়লে অডিও থামা। PWA ও APK দুটোতেই।
* \[ ] **49. নতুন UI বদল:** নামাজ শিক্ষা (Grid/List, ভূমিকা, তথ্যসূত্র), সময় tab-এর "উন্নত" অংশ ও অ্যালার্ট সেটিং, PC hero ছবি, বাংলা অঙ্কের ফন্ট (offline-সহ), খোলা দোয়া কার্ড, হাদিস card, কুরআন tab, ট্র্যাকার sheet ও ৭ দিনের সারি (পুরোনো তারিখ বাছাইসহ), ইসলাহ পাতার মাঝখানে বসা ও রিসেট বোতাম, ফুল অডিও প্লেয়ারের লম্বা কার্ড ও স্লিপ টাইমার, লাইব্রেরির popup ও হাইলাইট card। PWA ও APK দুটোতেই।
* \[ ] **50. কুরআন Home:** সূরা tab-এর তাজভিদ, শব্দে শব্দে ও হিফজ toggle কাজ করে ও অবস্থা মনে রাখে কি না; শব্দার্থ ও বিষয় card-এর padding; ছোট ফোনে ছয়টি tab ধরে কি না। PWA ও APK দুটোতেই।
* \[ ] **51. মুসহাফ ও তাফসির header:** গোল বোতাম ও dropdown, সূরা-আয়াত picker–অলংকরণ–দেখান/লুকান সারি, কপি/শেয়ার, টীকা-badge (আরামদায়ক লাইনসহ); Dark theme। PWA ও APK দুটোতেই।
* \[ ] **52. নিচের nav ও সেটিংস:** nav-এর গোল কোণ (Light/Dark, মাঝের কুরআন বোতাম), "স্ক্রিন জাগ্রত রাখুন" card। PWA ও APK দুটোতেই।
* \[ ] **53. Bottom sheet swipe:** লেখা শীর্ষে থাকলে নিচে টানলে বন্ধ, scroll করা থাকলে নয়; slider, সাজানোর তালিকা, × ও Android back অপরিবর্তিত। ফোনে PWA ও APK। মুসহাফের settings sheet-এও ভেতর থেকে টানা (slider-এ নয়)।
* \[ ] **54. লাইব্রেরি popup:** ফাইল ও ফোল্ডার মোছা, অস্থায়ী ফাইলে note/bookmark-এর "রাখবেন?" popup (রাখা ও বাতিল), reader-এর উপরে popup দেখা যায় কি না। PWA ও APK দুটোতেই।
* \[ ] **55. সংরক্ষিত পাতার সাজানো:** ক্যাটাগরি ও ফোল্ডারের ভেতরে header-এর সাজানো বোতাম আসে ও তিনটি ক্রম কাজ করে; পড়া, মুখস্থ ও ফোল্ডার তালিকায় বোতাম নেই; শিরোনাম ও কার্ডের ফাঁক ঠিক আছে কি না। PWA ও APK দুটোতেই।
* \[ ] **56. শব্দার্থ ও বিষয়ের toolbar:** সাজানো ও Grid/List বোতাম একই মাপের, আইকন মাঝখানে; ৩২০ ও ৩৬০px-এ search-সহ সারিতে ধরে; নিচের সতর্কবার্তা ও উৎস-লাইন ঠিক; Light/Dark। PWA ও APK দুটোতেই।
* \[ ] **57. মুসহাফ:** footer-এ wheel বা টানলে পেছনের পাতা scroll হয় না, বন্ধ করলে আগের জায়গায় ফেরে; "বড় লেখা" ও "প্রস্থ অনুযায়ী"-তে পৃষ্ঠার scroll চলে; সেটিংসে রাত্রি মোড ও উজ্জ্বলতা নেই; picker ও ডাউনলোডে নতুন নাম। মোবাইলে "বড় লেখা" বা "প্রস্থ অনুযায়ী"-তে header-footer লুকালে পৃষ্ঠা মাঝখানে থাকে, লম্বা হলে উপর থেকে scroll হয়। PWA ও APK দুটোতেই। খাড়া ফোনে "পৃষ্ঠা ফিট" row লুকানো থাকে, PC ও কাত করা ফোনে দেখায়।
* \[ ] **58. আয়াত কার্ডের শিরোনাম:** মোবাইলে পিল লেখার মাপে বাঁয়ে বসে ও বোতাম ডানে থাকে কি না (দোয়ার সূরা তালিকা, আয়াতুল কুরসী, Quran reader, হাইলাইট অবস্থা, ৩২০px)। PWA ও APK দুটোতেই।
* \[ ] **59. হাইলাইট তালিকা:** সূরার নাম, আরবি লাইন, রং-বিন্দু, রং দিয়ে ছাঁকা, সূরার ক্রম, মোছার popup, Back, Dark theme ও offline-এ আরবি আসা। PWA ও APK দুটোতেই।
* \[ ] **60. হাইলাইট restore:** চার রঙের হাইলাইট backup নিয়ে restore (ফাইল ও Google Drive) করলে রংসহ ফেরে কি না। PWA ও APK দুটোতেই।
* \[ ] **61. ফ্ল্যাশকার্ড:** picker দিয়ে যোগ, আরবি ও অর্থ দেখানো, ভুলে যাওয়া কার্ড শেষে একবার ফেরা, আয়াত খুলে Back করলে session চলা, পরের রিভিশনের তারিখ, মোছার popup, offline ও Dark theme। PWA ও APK দুটোতেই।
* \[ ] **62. Overlay scroll:** প্রতিটি popup ও sheet-এর ভেতরে উপর-নিচের শেষ সীমায় টানলে ও mouse wheel ঘোরালে পেছনের পাতা নড়ে বা refresh হয় কি না, বন্ধ করলে আগের scroll জায়গা থাকে কি না। Android touch, desktop, PWA ও APK।
* \[ ] **আপডেট ও download network নিয়ম:** Wi-Fi/মোবাইল/অজানা নেটে তিন setting; মোবাইলে একবার অনুমতি; ব্রাউজার ও PWA নিজে আপডেট; "না" বললে আপডেট বোতাম; APK বোতাম। ব্রাউজার, PWA ও APK-তে দেখুন।
