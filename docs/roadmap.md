> **ফাইল রক্ষণনীতি (অবশ্যপালনীয়):** এখানে শুধু অসম্পূর্ণ কাজ ও বাকি পরীক্ষাগুলো থাকবে। কোনো কাজ/পরীক্ষা সম্পন্ন বা PASS হলে সঙ্গে সঙ্গে তালিকা থেকে বাদ দিতে হবে। সম্পন্ন কাজের ইতিহাস, PASS তালিকা, পুরোনো চেকলিস্ট বা অপ্রয়োজনীয় নোট রাখা যাবে না। ফাইলকে সংক্ষিপ্ত ও কার্যকর রাখতে হবে।

# Quranix v2.0.390 — Task list ও Checklist

**Scope:** অডিও ও হাদিসের কাজ বাদ। PWA, UI, Android APK, Notification, Offline, Quran data integrity, Backup/Restore এবং Runtime verification অন্তর্ভুক্ত।

এই ফাইলে দুটি আলাদা তালিকা, প্রতিটি ১ থেকে শুরু: **Task list** (বাকি implementation/decision-এর কাজ) ও **Checklist** (বাস্তব browser/device-এ বাকি পরীক্ষা)। Source-এ implementation সম্পূর্ণ হলে সেটি Task list-এ থাকবে না; কিন্তু বাস্তব browser/device-এ পরীক্ষা না হওয়া পর্যন্ত সংশ্লিষ্ট বিষয় Checklist-এ থাকবে। উৎস ও অনুমতির বিস্তারিত: `docs/CONTENT-PERMISSIONS.md`।

## Task list

### P0 — Release blockers

- [ ] **1. Bengali Quran text mismatch:** `quran-data.js`-এর Bengali text-এ বর্তমান comparison-এ ৫১টি mismatch আছে—ঐতিহাসিক ২৭-entry set (আগে সংশোধিত) ও আরও ২৪টি। ২৭টি clean authoritative Bengali source snapshot-এর সঙ্গে মিলিয়ে যাচাই করা এবং বাকি ২৪টি resolve করা। হাতে অনুমান করে text পরিবর্তন নয়। `fawazahmed0/quran-api`-এর Muhiuddin Khan mirror নির্ভরযোগ্য correction authority নয়; clean direct source snapshot ও redistribution permission ছাড়া text পরিবর্তন বা mismatch resolve করা যাবে না। বিস্তারিত: `docs/source/QURAN-DATA-PROVENANCE.md` §10।
- [ ] **2. Translation provenance/license:** Arabic edition, বাংলা অনুবাদের নির্দিষ্ট উৎস/version, attribution, provenance এবং redistribution license-এর লিখিত প্রমাণ সংরক্ষণ করা। বর্তমান payload-এ মুহিউদ্দীন খান ও alquran.cloud attribution আছে; এটি একা edition/version ও redistribution permission প্রমাণ করে না। বাংলা অনুবাদের bundled redistribution permission লিখিতভাবে নিশ্চিত করুন, নয়তো অনুমোদিত অনুবাদ দিয়ে বদলান।
- [ ] **3. Reproducible Quran data generation:** নির্দিষ্ট source snapshot, transformation script, deterministic output এবং source-to-output validation-সহ workflow সম্পূর্ণ করা। Generation-এর output-এ surah/ayah alignment, Arabic ও Bengali text integrity এবং মোট ৬,২৩৬ আয়াত যাচাই করা।
- [ ] **4. বিভাগের ছবি (AI-generated, প্রায় ৮০% Meta AI, বাকি Gemini):** ৬৫টি জেলার ছবির বদলে ৮ বিভাগের ৮টি ছবি, অ্যাপের ভেতরে (offline)। কাজ ছোট ব্লকে:
  - [x] **ব্লক ১ — ছবি:** ৮টি ছবি ৬৪০px webp, মোট প্রায় ৩২৬ KB, `images/divisions/`-এ (`dhaka`, `chattogram`, `rajshahi`, `khulna`, `barishal`, `sylhet`, `rangpur`, `mymensingh`)। ঢাকা, চট্টগ্রাম ও বরিশাল নতুন ছবি; বাকি পাঁচটি আগের ৬৫-এর মধ্য থেকে। ব্রাশ-কিনারার ছবি (চাঁপাইনবাবগঞ্জ, দিনাজপুর) বাদ। খুলনার বাইরের সাদা ব্যাকগ্রাউন্ড স্বচ্ছ করা হয়েছে; গাছের ফাঁকের সাদা অংশ রয়ে গেছে (চাইলে স্বচ্ছ করা যায়)।
  - [x] **ব্লক ২ — `data/district.js`:** ম্যাপ `BD_DIVISION_IMAGES` (৮টি), ফাংশন `getDivisionImage(name)`, পথ আপেক্ষিক। পুরনো `BD_DISTRICT_IMAGES`, `BD_DEFAULT_DISTRICT_IMAGE`, `getDistrictImage()` বাদ।
  - [ ] **ব্লক ৩ — হিরোতে ছবি:** `renderPrayer()`-এর হিরোতে `getDivisionImage(loc.div)` (বিভাগ না মিললে ছবি ছাড়া, এখনকার রঙ-প্যাটার্ন থাকবে)। নামাজের রঙের আবরণের নিচে ছবি; আয়তক্ষেত্রের ছবি (ঢাকা, চট্টগ্রাম, বরিশাল) ও স্বচ্ছ cutout (বাকি পাঁচটি) যেন পাশাপাশি অসমান না দেখায়, সেজন্য CSS mask বা একই বসানোর নিয়ম। হিরোর কাঠামো, কাউন্টডাউন ও টিক-শব্দ অপরিবর্তিত। বাংলা লেবেল "AI দিয়ে তৈরি" পড়ার মতো আকারে, `.hero-ai`-এর জায়গায় নতুন class। আগে ডেমো দেখে নেওয়া।
  - [ ] **ব্লক ৪ — `sw.js`, `update.json`, CACHE:** `images/divisions/`-এর ৮টি ফাইল `sw.js`-এর precache তালিকায় ও `update.json`-এর `files`-এ যোগ; `data/district.js`-এর নতুন bytes মেলানো; `size_bytes` = সব ফাইলের bytes-এর যোগফল; CACHE-এর `-r` suffix সবশেষে একবারই বাড়ানো। Android বান্ডিলে `images/` আপনা থেকেই যায়; `verify-android-web-bundle.yml`-এর `data/districts` নিষেধ-পরীক্ষা ভাঙবে না। `scripts/`-এর কোনো টেস্ট `BD_DISTRICT_IMAGES` বা `data/districts/` খুঁজলে সেটাও ঠিক করা (`scripts/` sparse-clone-এ নেই, লাগলে যোগ করতে হবে)।
  - [ ] **ব্লক ৫ — ডকুমেন্ট ও মোছা:** `docs/AI-IMAGES.md`-এর ৬৫ সারির খালি টেবিল বদলে ৮ সারি (মালিকের রেকর্ড-নথির ভিত্তিতে; নথিতে ভাঙা `【entity-…】` চিহ্ন সাধারণ লেখায় ঠিক করে)। প্রতি ছবির tool (Meta AI/Gemini), তারিখ ও prompt মালিক পূরণ করবেন, prompt না থাকলে ফাঁকা। commit hash ও SHA-256 ছবি ঢোকানোর পর বসবে। Meta AI ও Gemini-র বর্তমান terms লিংক ও তারিখসহ নথিভুক্ত। `docs/AI-IMAGES.md:7`-এর "getDistrictImage কোথাও ডাকা হয় না" লাইন ভুল ছিল; হিরোতে ছবি ফেরার পর নতুন বাক্যে বদলানো। `README.md`-এর `data/district.js` সারি ও লাইন ১৯১ (তিন ম্যাপের নিয়ম), `docs/document.md` (`data/districts/` উল্লেখ), `docs/CONTENT-PERMISSIONS.md`-এর জেলার ছবির সারি ও রোডম্যাপের এই আইটেম ঠিক করা। শেষে `data/districts/`-এর পুরনো ৫৭টি ছবি মোছা (git ইতিহাসে থাকবে); আটটি নতুন ছবির উৎস-ফাইল আলাদা রাখা।
  - মালিকের সিদ্ধান্ত বাকি: খুলনার ছবির গাছের ফাঁকের সাদা অংশ স্বচ্ছ হবে কি না; খুলনা, সিলেট ও ময়মনসিংহের জন্য নতুন ছবি বানানো হবে, না আগেরগুলোই থাকবে।

### P1 — Release-এর আগে করা উচিত

- [ ] **5. Play Store:** AAB build, screenshot, data safety form; release keystore ও পুরনো keystore একাধিক জায়গায় backup।

### P1 — UI সমস্যা (live check থেকে)

- [ ] **6. Settings grid nav menu:** "সমস্যার লগ" ও "গোপনীয়তা নীতি" item দুটি grid nav menu থেকে সরিয়ে "Quranix app" item-এর ভেতরে নিন। Menu-র পথ, back ও Android-এ খোলার আচরণ অপরিবর্তিত রাখুন (PWA ও APK)।
- [ ] **7. Mushaf — সূরার নাম:** পাতার উপরের সূরা-নাম banner-এ (যেমন "سُورَةُ النَّبَإِ") নাম ও SVG frame-এর কিনারার মধ্যে padding কম; নামটি frame-এর গায়ে লেগে আছে। Padding বাড়ান; সব সূরা-নামে (লম্বা নাম সহ) ও সব পাতার layout-এ (ইন্দোপাক ৬৫ লাইন ও অন্য layout) যাচাই করুন।
- [ ] **8. Mushaf — নিচের divider:** পাতার নিচে, পাতা ও নিচের chevron/progress bar-এর মাঝে আলাদা রঙের strip বা divider দেখা যায়। সরান; সরানোর পর পাতার নিচের কিনারা ও নিচের control পরিষ্কার দেখায় কি না যাচাই করুন (ছোট ফোন ও PC)। কোন strip, তা কাজের আগে screenshot-এ চিহ্নিত অংশ দেখে মিলিয়ে নিন।
- [ ] **9. Home card "কুরআন পড়া শুরু করুন":** card-এ ডানে বড় play button আছে, অথচ লেখা ও hint ("সূরা, পারা বা মুসহাফ থেকে শুরু করুন") পড়ার; play আইকন অডিও চালানোর মনে হয়। Button ও hint-কে একই অর্থে মেলান: আইকন বদলে পড়ার আইকন করা, নয়তো card-এ "পড়ুন" ও "শুনুন" আলাদা করা। সিদ্ধান্ত বাকি। একই card থেকে হিজরি তারিখ সরিয়ে গ্রেগরিয়ান তারিখ ও সময় দেখান (যেমন "সোমবার, ২১ ডিসেম্বর ২০২৬ · ০৩:৫৮ PM"); সময় প্রতি মিনিটে বদলাবে, শুধু Home দেখা অবস্থায় ও অ্যাপ সক্রিয় থাকলে (`document.hidden` guard)। বাংলা না ইংরেজি অক্ষর ও অঙ্ক, ১২ না ২৪ ঘণ্টা, সিদ্ধান্ত বাকি।
- [ ] **10. Icon fill:** outline icon-গুলো hover (শুধু মাউসওয়ালা PC, `@media (hover:hover)`) ও active অবস্থায় fill হবে: নিচের bar ও PC rail-এর item, header button ও অন্য icon button। `material-symbols-rounded-w300.woff2`-এ `FILL` axis আছে কি না আগে যাচাই করুন; থাকলে `font-variation-settings: "FILL" 1`। না থাকলে font বদলাতে হবে। `fonts/islamic-icons.ttf`-এর নিজস্ব icon-এ (নামাজ, দোয়া) filled রূপ আলাদা glyph হিসেবে লাগবে। শুধু রঙ বদল নয়, আকৃতি fill। Light/Dark/System theme, PWA ও APK-তে দেখুন।
- [ ] **11. Tafsir page — মূল তাফসিরে পৌঁছানো:** এখন তাফসির লেখা পর্যন্ত যেতে ৪টি অংশ পেরোতে হয়: তাফসির select, সূরা/অংশ select, আয়াত শিরোনাম, আর আরবি ও অনুবাদের card। পড়ার সময় সরাসরি তাফসির পাওয়ার জন্য: (ক) সূরা ও আয়াত picker Mushaf-এর footer picker-এর মতো করা; (খ) তাফসির select main header-এ রাখা, যাতে পড়তে পড়তে উপরে scroll করলে header এসে তাফসিরও বদলানো যায়; (গ) আরবি অংশে hide/show button; hide করলে আরবি ও অনুবাদ card লুকিয়ে সরাসরি তাফসির। (ঘ) Header-এর slider icon-এ আলাদা Tafsir setting: আরবি দেখাও, অনুবাদ দেখাও, আর পছন্দ মনে রাখো (আলাদা আলাদা switch)। তাই hide মনে থাকা ও অনুবাদ লুকানোর সিদ্ধান্ত user-এর হাতে; ডিফল্ট সবার আগে ঠিক করুন। Header-এর select-এর জায়গা ছোট ফোন ও PC rail (পাতার চওড়া কলাম) দুই ক্ষেত্রেই মেলান; PWA ও APK-তে দেখুন।
- [ ] **12. Dua ও Tasbih page — search ও category:** Header-এ search ও category (আকৃতির) icon আছে, তবু tab-এর নিচে একই search box ও category chip আবার দেখানো হচ্ছে। নিচের search box ও chip সারি সরান; কাজ শুধু header-এর icon দিয়ে হবে। সরানোর আগে header icon দুটি Dua ও Tasbih দুই tab-এই কাজ করে কি না, আর mobile-এও দেখা যায় কি না যাচাই করুন; না হলে আগে সেটা ঠিক করুন। একই page-এ বাঁ ও ডানের ফাঁক মেলে না: header ও tab ~২০৮–১২৮০px-এ, কিন্তু নিচের panel তার চেয়ে চওড়া (~১৫১–১৩৩৬px)। বাঁ-ডান কিনারা header ও tab-এর সাথে এক সারিতে আনুন, PC-র সব width ও mobile-এ সমানভাবে নামুক (Task 14-এর Inner page audit-এও পড়ে)।
- [ ] **13. PC-তে inner page-এর back ও title:** "সংগ্রহ"-এর মতো inner page-এ গোল back button ও ছোট title mobile-এর ধাঁচে PC-তে মানায় না: back button ও title দুটোর কোনোটিই PC-র page-এর সাথে মেলে না (user-এর নিশ্চিতকরণ)। কোন অংশ ঠিক কেন বেমানান (জায়গা, মাপ না আকৃতি), কাজের আগে PC screenshot দেখে ঠিক করুন। PC-তে বাঁ rail আছে ও browser-এর নিজস্ব back আছে। প্রস্তাব: rail-এর tab থেকে খোলা page-এ (সংগ্রহ, দোয়া ও তাসবিহ ইত্যাদি) PC-তে back button লুকিয়ে title-কে page heading হিসেবে column-এর বাঁ কিনারায় রাখা; গভীর page-এ (Settings-এর ভেতরের page, reader) back থাকবে। সিদ্ধান্ত বাকি: কোন page-এ back থাকবে। Mobile ও APK-র back অপরিবর্তিত; PWA-তে PC browser-এর back-ও যাচাই।

### P1 — PC ও Mobile responsive

- [ ] **14. Inner page audit:** শুধু প্রধান ৫ tab ও Quran reader PC (১০২৪–১৯২০px) ও mobile (৩২০–৫৯৯px)-এ দেখা হয়েছে। Settings, Library reader, Mushaf, Tafsir, Tracker ও Hifz এখনো দেখা বাকি; overflow ও header/fixed bar-এর অবস্থান যাচাই।
- [ ] **15. Phase 2 — Quran-এ সূরা list panel:** শুধু মাউসওয়ালা PC ও ≥১২০০px (নতুন breakpoint নয়)। Panel ~২৬০–২৮০px, reader fluid, সর্বোচ্চ ~৭৬০px। এখন reader `#app`-এর content বদলায়; তাই render, Back, audio bar ও APK-র প্রভাব আগে যাচাই করুন। আগে `initQuickJump()`-কে PC-তে surah drawer হিসেবে দেখানোর বিকল্পও বিবেচ্য। ১২০০px-এর নিচে panel নয়।
- [ ] **16. Profile page:** (ক) PC ও mobile-এ responsive করুন; header, কার্ড ও নিচের অংশের বাঁ-ডান কিনারা মেলান, overflow যেন না থাকে। (খ) "Backup & Restore" আলাদা section-এ রাখুন; এখন "ব্যাকআপ ও ডেটা" heading-এর নিচে Backup & Restore আর "Quranix সম্পর্কে" একসাথে আছে, দুটো আলাদা করুন। Task 6 (সমস্যার লগ ও গোপনীয়তা নীতি "Quranix app"-এর ভেতরে) ও Task 14-এর সঙ্গে মিলিয়ে করুন। PWA ও APK-তে দেখুন।
- [ ] **17. নামাজ page — "সময়" ও "অ্যালার্ট" tab:** PC-তে header, tab bar ও hero card ~২১৭–১২৯০px-এ, কিন্তু নিচের সাদা panel (~১৬০–১৩৪৫px) চওড়া; বাঁ-ডান কিনারা মেলে না (Task 12-এর একই ধরন)। দুই tab ও mobile (৩২০–৫৯৯px) দেখে মেলান। অ্যালার্ট tab-এর screenshot এখনো বাকি।
- [ ] **18. আরও যেসব page responsive নয়:** Home থেকে খোলা হাদিস, ট্র্যাকার, রমজান ও ৯৯ নাম (আসমা); grid nav menu থেকে বাংলা কুরআন, হিজরি ক্যালেন্ডার ও ডাউনলোড ম্যানেজার; সংগ্রহ page-এর সব item। কোন অংশ ভাঙা, কাজের আগে PC ও mobile দেখে ঠিক করুন (Task 14-এর Inner page audit-এর সঙ্গে মেলে)। হাদিসের কাজ scope-এর বাইরে, এখানে শুধু layout/responsive।
- [ ] **19. PC সাইডবার — অ্যাপ আপডেট:** PC-তে অ্যাপ আপডেটের অবস্থা/বোতাম সাইডবারের footer-এ থাকবে। ৮৮px rail ও ২২০px sidebar দুই অবস্থায় মাপে মেলান (rail-এ শুধু আইকন/badge)। বর্তমানে আপডেট কোথায় দেখায় ও কীভাবে চলে, কাজের আগে code পড়ে দেখুন; PWA ও APK-র আচরণ আলাদা হতে পারে, দুটোই ভাবুন। Task 28-এর সাইডবার checklist-এর সঙ্গে মেলে।

### P2 — সিদ্ধান্ত বা পরে

- [ ] **20. Script `defer`:** `index.html`-এর ১৬টি external script-এ `defer` নেই। ৮টি inline script external script-এর global-এর ওপর নির্ভর করে, তাই `defer` দিলে load-ক্রম ভাঙতে পারে। প্রথম screen ধীর প্রমাণিত হলেই করুন; PWA ও APK-তে পরীক্ষা করে।
- [ ] **21. Timer:** `apps.js:3034` (`checkPrayerAlerts`, ৫ সেকেন্ড) ও `core.js:2584` (`qxCheckReminders`, ২০ সেকেন্ড)-এ `document.hidden` guard নেই; background tab ও WebView-এ timer ধীর বা বন্ধ হতে পারে। PWA-তে অ্যাপ পেছনে থাকলে alert ও reminder সময়মতো আসে কি না পরীক্ষা করে সিদ্ধান্ত নিন। APK-তে native notification আগেই schedule করা আছে।
- [ ] **22. Escape function:** `apps.js:1028` (`qxEscapeHtml`), `features.js:2178` ও `:2309` (`esc`), `library.js:852` (`escHtml`)-এ আলাদা কপি। কপিগুলোর আচরণ এক নয় (null-handling ও quote escape); সবার আগে load হওয়া file-এ একটি shared function রেখে null ও quote আচরণ মিলিয়ে বদলান।
- [ ] **23. অব্যবহৃত CSS:** সব layout কাজ শেষে করুন, এর আগে নয়, কারণ class বদলায়। আগের ১১৭ ও ৫৮ গণনা পুরনো, আবার চালিয়ে নিন। কিছু class JS-এ জোড়া লাগিয়ে বা `data/`-এ ব্যবহৃত হতে পারে, তাই যাচাই ছাড়া মুছবেন না। `docs/CSS-DUPLICATION-AUDIT.md`-ও দেখুন।

### সবশেষে — Release metadata

- [ ] **24.** সব source, data, style ও asset change শেষ হলে একবারই `npm run update:sizes` চালিয়ে `update.json`-এর প্রকৃত Git blob byte size আপডেট করা—বিশেষত `js/core.js`, `js/apps.js`, `js/cloud-sync.js` এবং total size। এর আগে byte size ম্যানুয়ালি বা আলাদা করে হিসাব/পরিবর্তন করা যাবে না।
- [ ] **25.** Release-এর আগে full static validation চালানো: `npm test` (Quran data, theme contrast ও update manifest validators) এবং Android bundle validation workflow। কোনো source edit হলে metadata finalization আবার একবার, সবশেষে করতে হবে।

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
