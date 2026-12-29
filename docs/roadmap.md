> \*\*ফাইল রক্ষণনীতি (অবশ্যপালনীয়):\*\* এখানে শুধু অসম্পূর্ণ কাজ ও বাকি পরীক্ষাগুলো থাকবে। কোনো কাজ/পরীক্ষা সম্পন্ন বা PASS হলে সঙ্গে সঙ্গে তালিকা থেকে বাদ দিতে হবে। সম্পন্ন কাজের ইতিহাস, PASS তালিকা, পুরোনো চেকলিস্ট বা অপ্রয়োজনীয় নোট রাখা যাবে না। ফাইলকে সংক্ষিপ্ত ও কার্যকর রাখতে হবে।

# Quranix v2.49.0 — Task list ও Checklist

**Scope:** অডিও ও হাদিসের feature কাজ বাদ (নিচের রিপো ও audit item ছাড়া)। PWA, UI, Android APK, Notification, Offline, Quran data integrity, Backup/Restore এবং Runtime verification অন্তর্ভুক্ত।

**Version rule:** Baseline `v2.49.0` (2026-12-29)। Main feature হলে FEATURE +1, PATCH অপরিবর্তিত; user-visible fix হলে PATCH +1, FEATURE অপরিবর্তিত; sub-feature/refactor হলে semantic version অপরিবর্তিত, শুধু `sw.js` cache revision `r` +1। তবে এমন বদল নিয়ে নতুন APK ছাড়তে হলে PATCH +1 (নাহলে অ্যাপ আপডেট দেখাবে না)। কোনো counter reset হবে না; historical PATCH `UNKNOWN`। Android `versionCode` = `MAJOR × 1,000,000 + FEATURE × 1,000 + PATCH` (যেমন `2.49.0` → `2049000`); আলাদা `+1` increment rule নেই।

এই ফাইলে দুটি আলাদা তালিকা, প্রতিটি ১ থেকে শুরু: **Task list** (বাকি implementation/decision-এর কাজ) ও **Checklist** (বাস্তব browser/device-এ বাকি পরীক্ষা)। Source-এ implementation সম্পূর্ণ হলে সেটি Task list-এ থাকবে না; কিন্তু বাস্তব browser/device-এ পরীক্ষা না হওয়া পর্যন্ত সংশ্লিষ্ট বিষয় Checklist-এ থাকবে। উৎস ও অনুমতির বিস্তারিত: `docs/CONTENT-PERMISSIONS.md`।

## Task list

### P0 — Release blockers

* \[ ] **1. বাংলা পাঠের mismatch:** ৫১টি (আগে সংশোধিত ২৭ + বাকি ২৪)। ২৭টি যাচাই, ২৪টি resolve। Clean authoritative source ও redistribution permission ছাড়া text বদল নয়; অনুমান বা `fawazahmed0/quran-api` mirror ভিত্তি নয়। `docs/source/QURAN-DATA-PROVENANCE.md` §10।
* \[ ] **2. অনুমতি:** আরবি ও বাংলার source/version, attribution ও provenance রাখা; বাংলা অনুবাদ bundled বিতরণের লিখিত অনুমতি, নইলে অনুমোদিত অনুবাদ।
* \[ ] **3. Quran data generation:** নির্দিষ্ট source snapshot → script → deterministic output ও validation (সূরা/আয়াত alignment, আরবি-বাংলা integrity, ৬,২৩৬ আয়াত)।
* \[ ] **4. বিভাগের ছবি:** `docs/AI-IMAGES.md`-এ tool, তারিখ, prompt, SHA-256; Meta AI/Gemini terms যাচাই; আটটি উৎস-ফাইল আলাদা রাখা; `npm test`; সিদ্ধান্ত: খুলনার গাছের ফাঁক স্বচ্ছ কি না, খুলনা/সিলেট/ময়মনসিংহের নতুন ছবি।

### P2 — সিদ্ধান্ত বা পরে

* \[ ] **23. Script `defer`:** `index.html`-এর ১৬টি external script-এ `defer` নেই। ৮টি inline script external script-এর global-এর ওপর নির্ভর করে, তাই `defer` দিলে load-ক্রম ভাঙতে পারে। প্রথম screen ধীর প্রমাণিত হলেই করুন; PWA ও APK-তে পরীক্ষা করে।
* \[ ] **24. CSS module split — remaining:** `features.css`-এর topic ও override pass-গুলো `src/`-এর বিষয়ভিত্তিক ফোল্ডারে আগের cascade position-এ সরানো হয়েছে (`docs/CSS-SECTION-MAP.md`)। এখন `features.css` ৭১৫ লাইন ও `base.css`-এর foundation অংশ প্রায় ৪৮৩ লাইন। Shared prayer-tools block `src/prayer-calendar/prayer-tools.css` এবং home/help/dropdown/popup surfaces `src/styles/base-surfaces.css`-এ আলাদা করা হয়েছে; load order মূল source order অনুসরণ করে। বাকি `features.css` ও base module-এ কেবল contiguous, topic-coherent block আলাদা করা যাবে, শুধু ফাইল ছোট করার জন্য নয়। প্রতিটি extraction-এর পরে CSS load order, static validation এবং browser/PWA/APK visual regression পরীক্ষা।

* \[ ] **65. চার পাতায় হিরো (পরে, অন্য কাজের পর):** কুরআন, হাদিস, দোয়া, লাইব্রেরি। প্রস্তাব: ছোট হিরো, শুধু রঙ ও আইকন, ছবি ছাড়া (এখনো অনুমোদন হয়নি)। ধাপ: ১) নকশা ও PNG ডেমো; ২) কুরআন — শেষ পড়া থেকে শুরু; ৩) হাদিস — শেষ পড়া বই/হাদিসে ফেরা; ৪) দোয়া — সময় অনুযায়ী দোয়া; ৫) লাইব্রেরি — সেভ করা জিনিসের হিসাব; ৬) ফোন/বড় পর্দা, Light/Dark যাচাই ও ভার্সন একবার। আগে দেখে নিতে হবে পাতায় একই বোতাম আছে কি না। PWA ও APK দুটোতেই।

### বানান, রিপো ও audit

* \[ ] **69. বানান ও unicode typo:** composed `আয়াত` ১৭, `সহীহ` ৭, `বুখারী` ৬, `তিরমিযী` ৩, `তাফসীর` ১ (মোট ৩৪)। Fix তৈরি, push/PR/merge ও live cache `r101` যাচাই বাকি। `tafsir.js`-এর regex এবং `prayer-learn.js`-এর grade তালিকার `সহীহ` বদলাবে না।
* \[ ] **70. বাকি composed `য়` normalize (সিদ্ধান্ত):** করলে আলাদা mechanical commit; search input ও source text-এর normalization-ও যাচাই।
* \[ ] **71. `quranix-hadith` ও `quranix-audio`:** license যোগ (আগে মূল উৎসের অনুমতি যাচাই) এবং README শেষবার দেখা।
* \[ ] **72. Merged `fix/hadith-trailing-comma` branch:** delete করা হবে কিনা সিদ্ধান্ত। `quranix-update` branch delete করা যাবে না।
* \[ ] **73. বাকি audit (ক্রমানুসারে):** runtime console error (আংশিক; reader বাকি), PWA offline ও update flow, storage recovery, audio/download, prayer/calendar, accessibility, responsive layout, performance, SEO, security-র বাকি অংশ, পূর্ণ unicode, browser compatibility।

### সবশেষে — Release metadata

* \[ ] **26.** সব source, data, style ও asset change শেষ হলে একবারই `npm run update:sizes` চালিয়ে `update.json`-এর প্রকৃত Git blob byte size আপডেট করা।
* \[ ] **27.** Release-এর আগে full static validation চালানো: `npm test` এবং Android bundle validation workflow। কোনো source edit হলে metadata finalization সবশেষে আবার করতে হবে।

## Checklist

নিচেরগুলো নতুন implementation task নয়। সংশ্লিষ্ট source path/logic বর্তমান repo-তে আছে; বাস্তব browser/device-এ regression evidence এখনো প্রয়োজন।

### Network

* \[ ] **2. Network behavior:** Wi-Fi/Ethernet-এ prompt ছাড়া download, Cellular/Unknown-এ Ask, Offline-এ stop; Network Information API unsupported হলে Unknown হিসেবে Ask।

### Library, UI ও theme

* \[ ] **4.** Font scaling, Arabic/Bengali wrapping, safe-area এবং ছোট/বড় viewport-এ clipping/overflow পরীক্ষা। Breakpoint গোছানোর পর ৩২০, ৩৬০, ৩৭৫, ৩৯০, ৪১২, ৪৩০, ৫৪০, ৬০০, ৬৮০ ও ৭৬৮px-এ বিশেষ করে Home quick button, নামাজের সারি, popup box, Library ও reader পরীক্ষা। রমজান, grid menu-র বাংলা কুরআন, লাইব্রেরির item ও নামাজের "সময়"/"রিমাইন্ডার" tab ৩২০–৫৯৯px-এ real device-এ দেখুন।
* \[ ] **5. Library backup boundary:** backup-এ Library metadata থাকে কিন্তু file blob থাকে না—এটি UI-তে দৃশ্যমান কি না; একই browser-এ restore-এর পর IndexedDB blob অক্ষত থাকে কি না; নতুন browser/device-এ metadata-only restore হলে missing-file state ও re-import flow সঠিকভাবে দেখায় কি না।

### Accessibility

* \[ ] **10.** Accessibility, keyboard navigation, focus order, screen-reader labels, visible focus, contrast, Light/Dark/System এবং font scaling পরীক্ষা। `src/settings/settings.css`/`src/features/features.css` CSS cleanup-এর পর visual regression-ও এখানে।
* \[ ] **11. Accessibility Phase B:** ছোট touch target-গুলো ৪৪px করা হয়েছে (Library, toolbar, audio bar, জেলার sheet, Tafsir scroll tool, tracker color, তালিকার sort button)। ছোট ফোনে Library reader-এর toolbar ও audio bar-এর উপরের সারি, tracker-এর রং বাছাই, Home-এর section heading-এর সারি চোখে যাচাই করুন। এরপর TalkBack দিয়ে প্রধান পাতা, dialog-এর focus ও Android-এর system font size বাড়িয়ে layout পরীক্ষা।

### Android

* \[ ] **12.** Android SEND/VIEW intent end-to-end পরীক্ষা: PDF/EPUB/TXT/MD file ও shared text, cold start/already-running app, URI permission, MIME/extension fallback, unsupported/oversized file ও cleanup।
* \[ ] **13.** Android launcher long-press shortcuts-এর প্রতিটি action cold start ও already-running অবস্থায় সঠিক destination-এ যায় কি না পরীক্ষা।

* \[ ] **66. APK শর্টকাটের আইকন:** নতুন build-এ আইকন চেপে ধরলে চারটি আলাদা আইকন ও "অডিও", "তাসবিহ" নাম আসে কি না।
* \[ ] **67. PWA শর্টকাট:** install করা PWA-র আইকন চেপে ধরলে "অডিও" আসে ও অডিও পেজ খোলে কি না।

### Notification

* \[ ] **17.** App foreground, background, force-stop/বন্ধ, device restart ও permission পরিবর্তনের পর notification delivery পরীক্ষা।
* \[ ] **18.** Exact-alarm access না থাকলে inexact fallback, ব্যবহারকারী-নির্ভর Settings request এবং permission না থাকলে নিরাপদ আচরণ পরীক্ষা।

### Backup, Restore ও Cloud Sync

* \[ ] **22.** Multi-key import-এর মাঝখানে storage write failure ঘটিয়ে rollback; partial data থেকে recovery পরীক্ষা।
* \[ ] **23.** Invalid/oversized backup, malformed JSON, read failure, storage quota/write failure এবং callback/UI completion পরীক্ষা।

### Offline assets

* \[ ] **27. Tracker:** offline assets/font loading, localStorage persistence, force-stop/restart এবং Android storage behavior পরীক্ষা।

### Feature regression

* \[ ] **29. Tafsir:** loading, success, missing data, fetch failure, retry, rapid surah switching এবং error-handler recovery; ধীর নেটে ১৫ সেকেন্ডের timeout-এর পর retry।

### সবশেষে — real device

* \[ ] **38. প্রোফাইল ও ট্র্যাকার:** প্রোফাইলে "ব্যাকআপ ও ডেটা" আর "অ্যাপ" আলাদা অংশ, sign-in অবস্থায় কার্ড; PC-তে ট্র্যাকারের নিচের bar column-এর সাথে মেলে কি না। PWA ও APK-তে।
* \[ ] **48. EPUB ও অডিও আগে পড়া/শোনা:** জমা না হয়ে খোলা, "রাখুন", note-এ রাখার প্রশ্ন, আবার খুললে আগের অধ্যায়/সময়, Open with (cold start-সহ) থেকে Back-এ ফাইল ম্যানেজার, পাতা ছাড়লে অডিও থামা। PWA ও APK দুটোতেই।
* \[ ] **52. নিচের nav ও সেটিংস:** nav-এর গোল কোণ (Light/Dark, মাঝের কুরআন বোতাম), "স্ক্রিন জাগ্রত রাখুন" card। PWA ও APK দুটোতেই।
* \[ ] **59. হাইলাইট তালিকা:** সূরার নাম, আরবি লাইন, রং-বিন্দু, রং দিয়ে ছাঁকা, সূরার ক্রম, মোছার popup, Back, Dark theme ও offline-এ আরবি আসা। PWA ও APK দুটোতেই।
* \[ ] **আপডেট ও download network নিয়ম:** Wi-Fi/মোবাইল/অজানা নেটে তিন setting; মোবাইলে একবার অনুমতি; ব্রাউজার ও PWA নিজে আপডেট; "না" বললে আপডেট বোতাম; APK বোতাম। ব্রাউজার, PWA ও APK-তে দেখুন।

* \[ ] **68. Desktop breadcrumb:** মাউসওয়ালা PC-তে ≥৯০০px-এ header-এ breadcrumb আসে, touch tablet-এ আসে না কি না।
