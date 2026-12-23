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

* \[ ] **7. PC সাইডবার footer — version tag:** `#navUpdate` ("অ্যাপ আপডেট") item-এর সঙ্গে version tag দিন (৮৮px rail-এ লুকানো বা ছোট, ২২০px sidebar-এ দৃশ্যমান)। Version কোথা থেকে নেবেন code দেখে ঠিক করুন; app version নিজে বদলানো যাবে না।
* \[ ] **8. নামাজ "শিক্ষা" tab:**

  * Grid view ও List view-এর জন্য দুটি আলাদা, দৃশ্যমান বোতাম (live-এ দেখুন: একটিই দেখা যেত, বাঁয়ে ফাঁকা)। Outline আইকন, active-টি fill।
  * বইয়ের ভূমিকা (`prayer-learn.js`): নিচের "মূল গ্রন্থ: …" লাইন সরান, ভূমিকা আরও professional ভাষায় লিখুন, OCR-সংক্রান্ত সব তথ্য বাদ দিন। লেখক ও গ্রন্থের নাম ভূমিকার ভেতরে বা উপরের chip-এ থাকুক (attribution যেন না হারায়; `docs/CONTENT-PERMISSIONS.md`)।
  * অধ্যায় ১৬ ("তথ্যসূত্র ও উৎস"): উর্দু OCR পাঠ, `Untitled 1.txt`, Verification-Report ও OCR-বিকৃতির কথা সরিয়ে professional ভাষায় আবার লিখুন; মূল গ্রন্থ ও লেখকের নাম attribution হিসেবে থাকবে; "মুদ্রিত মূল গ্রন্থ দেখুন" ধরনের একটি ছোট বাক্য থাকবে। শিরোনাম ও নিচের আরবি আয়াত-লাইন বাঁ-দিকে align (আরবির `direction` বদলাবে না, শুধু `text-align`)। বাকি অধ্যায়ের শিরোনাম-লাইন দেখে মেলান।
* \[ ] **9. নামাজ "সময়" tab:**

  * অবস্থান ও হিসাব অংশ ("আজকের নামাজের সময়" তালিকার নিচে) redesign: এখন অনেকগুলো পূর্ণ-চওড়া select ওপর-নিচে, ভেতরে আরেকটি card, ইংরেজি-বাংলা মেশানো label ("Calculation Method", "Timezone") ও লম্বা ইটালিক নোট। প্রস্তাব: অবস্থান ও মাযহাব একসাথে; হিসাব পদ্ধতি, সময় অঞ্চল ও ডে-লাইট সেভিংস "উন্নত" অংশে (ডিফল্ট বন্ধ); label বাংলায় ও এক ধাঁচে; নোট ছোট; কাউন্টডাউনের টিক শব্দ একই সারির toggle। কাজ, id ও সংরক্ষিত পছন্দ অপরিবর্তিত। নকশা আগে demo দেখে নিন।
  * হিরোর ছবি PC-তে fit হয় না: `.hero.has-pic::before`-এ `contain` থাকায় চওড়া হিরোতে ছবি মাঝখানে আয়তক্ষেত্রে বসে, দুই পাশে শুধু gradient। Mobile-এ ভালো; Mobile অপরিবর্তিত রেখে PC-তে ছবি পুরো হিরো জুড়ে (`cover`) বা দুই পাশে মিলিয়ে যাওয়া করুন। ছবির বিষয় কেটে না যায়, কাউন্টডাউন ও লেখা পড়ার মতো থাকে; ৩২০–১৯২০px, আয়তক্ষেত্র ও cutout দুই ধরনের ছবিতে।
  * Header-এর slider (সেটিং) menu "সময়" tab-এ যাবে, "অ্যালার্ট" tab-এ থাকবে না। সেটি ঠিক কী খোলে ও কোন tab-এ এখন দেখা যায়, code দেখে মিলিয়ে নিন; সংশয় থাকলে user-কে জিজ্ঞেস।
  * PC-তে header, tab bar ও hero card-এর চেয়ে নিচের সাদা panel চওড়া ছিল (বাঁ-ডান কিনারা অমিল); live-এ দেখুন, থাকলে মেলান।
* \[ ] **10. নামাজ "অ্যালার্ট" tab:** উপরের "আজান অ্যালার্ট" hero ও "কোন ওয়াক্তে অ্যালার্ট" card (সময় ট্যাবে ওয়াক্ত বদলান বোতামসহ; `renderAlertsView`) পুরোপুরি সরান। tab-টি শুধু "রিমাইন্ডার" অংশ (আজকের সময়রেখা ও প্রতি ওয়াক্তের reminder; `reminders.js`) দিয়ে বদলান। সরানোর আগে দেখুন আজান অ্যালার্টের চালু/বন্ধ ও ওয়াক্ত বাছাই অন্য কোথাও আছে কি না; না থাকলে সেটিং হারাবে, সংশয়ে user-কে জিজ্ঞেস। প্রতি ওয়াক্তের নিচে একই লেখা ("ফজরের ৩০ মিনিট আগে") chip ও select হয়ে দুবার দেখা যেত (live-এ দেখুন); একটিতে নামান।
* \[ ] **11. Mushaf ও আরও page responsive:** live-এ দেখুন। Mushaf (পাতা, header, নিচের control/progress bar, picker; সব layout: ইন্দোপাক ৬৫ লাইন ও অন্য); প্রোফাইল; হাদিস, ট্র্যাকার, রমজান ও ৯৯ নাম; grid menu-র বাংলা কুরআন, হিজরি ক্যালেন্ডার ও ডাউনলোড ম্যানেজার; সংগ্রহ page-এর সব item; নামাজ "সময়" ও "অ্যালার্ট" tab-এর mobile (৩২০–৫৯৯px)। কিছু Checklist ৩৩ ও ৩৮-এর আওতায় আছে। হাদিসের কাজ scope-এর বাইরে, শুধু layout।
* \[ ] **12. কুরআন Home (সূরা, শব্দার্থ, বিষয়):**

  * Header-এর নিচের tab (সূরা, শব্দার্থ, বিষয়, পারা, মুসহাফ, তাফসির) এখন আলাদা pill chip; হাদিস page-এর মতো ধূসর track-এ segmented করুন। ছয়টি tab ছোট ফোনে ধরে কি না দেখুন।
  * "শব্দার্থ" ও "বিষয়" tab: উপরের search box, ফিল্টার ও Grid/List বোতাম বড়; সূরা tab-এর সারির মাপে ছোট করুন। নিচের card-এর padding কম (আইকন ও আরবি লেখা কিনারা ঘেঁষা); বাড়ান।
  * Header-এর grid menu-র উপরের তিন item ("তাজভিদ কালার", "শব্দে শব্দে", "হিফজ") menu থেকে সরিয়ে সূরা তালিকার উপরে, "N টি সূরা" লেখা ও Grid/List বোতামের মাঝের ফাঁকা জায়গায় তিনটি ছোট toggle হিসেবে বসান (active দেখা যাবে)। ছোট ফোনে একসারিতে না ধরলে শুধু আইকন। সারি শুধু "সূরা" tab-এ। Menu-র বাকি item, toggle-এর কাজ ও সংরক্ষিত অবস্থা অপরিবর্তিত।
* \[ ] **13. কুরআন সেটিংস ও ফন্ট:**

  * অনুবাদ, তাফসির বা ফন্ট বাছতে ৩ ধাপ (সেটিং sheet → item-এর sheet → picker)। কমান। সিদ্ধান্ত বাকি: item-এ চাপলে সরাসরি picker (২ ধাপ), নাকি সেটিং sheet-এই inline বাছাই (১ ধাপ)। অফলাইন package ডাউনলোড ও সংরক্ষিত পছন্দ অপরিবর্তিত; Back ও Android back যাচাই। "স্ক্রিন জাগ্রত রাখুন" সারির card-ধাঁচ ওপরের তিন item-এর সঙ্গে মেলে না (border/কোণা আলাদা, ওপরের card-এর নিচের কিনারা কাটা); মেলান।
  * "ফন্ট কাস্টমাইজেশন" sheet আরও user-friendly: নমুনা আরবি ও বাংলা slider-এর মাঝখানে, তাই বাংলা slider টানলে নমুনা দেখা যায় না; "অ্যাপের সাইজ"-এ ইংরেজি "Small"; আকার "px"-এ; section-এর card-ধাঁচ অমিল। প্রস্তাব: নমুনা উপরে স্থির, আরবি ও বাংলা আলাদা লাইনে ও সঙ্গে সঙ্গে বদলায়; "ছোট, মাঝারি, বড়" বাংলায়; আকার ধাপে বা px ছোট করে; "ডিফল্টে ফেরান"; নিচের বাতিল/সম্পন্ন স্থির; এক ধাঁচের card। নকশা আগে demo দেখুন; সংরক্ষিত মান ও ফন্ট-প্রয়োগ অপরিবর্তিত।
* \[ ] **14. হাদিস page:**

  * Header-এ search-এর ডানের আকৃতির আইকন (△○□) সরান; ব্যাজ আইকন থাকবে।
  * "কুতুবুস সিত্তাহ" বা "QX সংকলন" tab active থাকলে নিচের tagline ("কুতুবুস সিত্তাহ · ৬টি হাদিসগ্রন্থ") থাকবে না; শুধু "সব" tab-এ।
  * ছয় হাদিসগ্রন্থের card-এ আইকন বাঁয়ে, ডানে দুই লাইন (ওপরে নাম, নিচে "N অধ্যায়")। ২ কলামে লম্বা নাম (যেমন "জামে আত-তিরমিজি") ধরে কি না দেখুন।
* \[ ] **15. মুসহাফ ও তাফসির header:**

  * মুসহাফ পড়ার header: ডানের-বাঁয়ের আইকন (×, সেটিং) background ছাড়া, ফাঁকা লাগে; বাকি header বোতামের মতো background দিন। মাঝের dropdown ("ইন্দোপাক · ৬৫ লাইন ⌄") আরও সুন্দর করুন।
  * তাফসির page: (ক) উপরের তাফসির select মুসহাফের dropdown-এর ধাঁচে। (খ) নিচের সারিতে সূরা-আয়াত picker ও "আরবি ও অনুবাদ দেখান" বোতাম দুই পাশে, মাঝখানে অলংকরণ আইকন (সংশয়: "art" বলতে অলংকরণ আইকন ধরা হয়েছে, নিশ্চিত করুন)। (গ) কপি ও শেয়ার বোতামের মাপ ও background ঠিক করুন। (ঘ) লেখার শুরুর "১" টীকা-badge-এর অবস্থান লাইনের সঙ্গে মেলে না; ঠিক করুন।
* \[ ] **16. নিচের nav (mobile/tablet) ও আইকন:**

  * উপরের দুই কোণ bottom sheet-এর মতো হালকা গোল (radius); মাঝের উঁচু কুরআন বোতাম, safe-area, shadow ও Dark theme অপরিবর্তিত।
  * "সংগ্রহ"-এর নাম বদলে "লাইব্রেরি"। নিচের nav, PC সাইডবার (rail ও ২২০px sidebar), page-এর title, aria-label/title, popup ও docs/README-র উল্লেখ একসাথে মেলান।
  * "দোয়া ও তাসবিহ" আইকন active হলে fill হয় না। `islamic-icons.ttf`-এ filled রূপের আলাদা glyph লাগবে; PC rail ও sidebar-এও মেলান। নামাজের আইকন একই ধরনের কি না দেখুন।
* \[ ] **17. দোয়া page:**

  * "দোয়া" tab-এ item-গুলো collapsible (accordion); খুলে দিন: লেখা ও বোতাম (কপি, শেয়ার ইত্যাদি) সবসময় দৃশ্যমান, collapse নয়। দোয়া বেশি হলে page লম্বা হবে, তাই বিভাগের heading ("ঘুম ও জাগরণ · ২") স্পষ্ট ও header-এর search/বিভাগ আইকনের কাজ ঠিক রাখুন; "খোলা" অবস্থা মনে রাখার লজিক থাকলে সরান।
  * সূরা অংশ ("সূরা ফাতিহা" card খুললে): আয়াতের শিরোনাম ("সূরা ফাতিহা · আয়াত ১") মাঝখানে বসে, বাকি লেখা ও বোতামের সারিতে মেলে না; মেলান। নিচের অনুবাদ-সারি ("রহমান, রহীম \[১] আল্লাহ্‌র নামে \[২]") শব্দ-ক্রম ও \[১] \[২] টীকা-নম্বর উল্টো/এলোমেলো দেখায় (আয়াতের অনুবাদ নয়, শব্দার্থ-সারির ক্রম হতে পারে); code দেখে কোনটা কী ঠিক করে সঠিক ক্রমে দেখান। ঠিক কী ভুল (নম্বর, ক্রম, alignment) user নিশ্চিত করেননি; আগে জিজ্ঞেস করুন। কুরআন text বদলানো যাবে না (Task ১–৩), শুধু দেখানোর ধরন।
* \[ ] **18. বাংলা অঙ্কের ফন্ট:** Hind Siliguri-তে বাংলা "১" দেখতে "৬"-এর মতো (user নিশ্চিত করেছে)। যেমন "আয়াত ১" পড়া যায় "আয়াত ৬", "১১৪টি সূরা" দেখায় "৬৬৪"-এর মতো, তাফসিরের "১" badge, সূরার ক্রমিক নম্বর। বাংলা অঙ্কের জন্য আলাদা, স্পষ্ট ফন্ট (`unicode-range` U+09E6–U+09EF) বা glyph বদল; কোন ফন্ট, demo দেখে ঠিক। ফন্ট-ফাইল যোগ হলে `sw.js` precache, `update.json` bytes, offline ও APK বান্ডিল যাচাই।
* \[ ] **19. লাইব্রেরি page:**

  * ফ্ল্যাশকার্ড: Browser-এর native popup ("আজ কোনো কার্ড নেই") সরিয়ে অ্যাপের নিজস্ব popup বা toast; অ্যাপে আর কোথাও `alert`/`confirm`/`prompt` আছে কি না grep করে সব বদলান। ফ্ল্যাশকার্ড user-friendly: উপরের সারাংশ লেখা ইংরেজি-বাংলা মেশানো ও একটির ওপর আরেকটি চাপা মনে হয় (live-এ দেখুন), "সূরা:আয়াত যেমন 112:1" হাতে টাইপ করতে হয়, কার্ডে "22:77", "Box 1" ইংরেজি অঙ্ক, "মুছুন" বড় বোতাম। প্রস্তাব: সব label ও অঙ্ক বাংলায়; সূরা-আয়াত picker; কার্ডে আয়াতের নাম ও শুরুর আরবি লাইন; "আজকের রিভিশন শুরু" স্পষ্ট ও "আজ কোনো কার্ড নেই"-তে সুন্দর empty state (পরের রিভিশন কবে); Box-পদ্ধতির এক লাইনের ব্যাখ্যা; রিভিশনে "মনে ছিল/ভুলেছি" বোতাম। নকশা আগে demo দেখুন; সংরক্ষিত কার্ড ও Backup-এর ডেটা-গঠন অপরিবর্তিত (Restore ভাঙা যাবে না)।
  * "ক্যাটাগরি" tab: প্রতিটি বিভাগে ("কুরআন · ১", "হাদিস · ২") আলাদা search box ও sort select ("নতুন আগে") বারবার আছে; একটিই থাকবে (পাতার উপরে, সব বিভাগের জন্য)। ডানের sort select ডানের কিনারা ঘেঁষে/বাইরে যায়, বাকি card-এর সঙ্গে মেলে না (live-এ দেখুন)। "পড়া", "আমার ফোল্ডার" ও "মুখস্থ" tab-এও একই সারি আছে কি না দেখুন।
  * হাইলাইট page: card-এ শুধু "1:1", "2:1" (সূরার নাম বা আয়াতের লেখা নেই), "রঙ: #FFEB3B" (hex, রং-নমুনা নেই), বড় "মুছুন" বোতাম card-এর অর্ধেক জায়গা নেয়, দুই card-এর আইকন আলাদা (ভরাট ও outline)। user শুধু ছবি দিয়েছেন; নির্দিষ্ট সমস্যা থাকলে জিজ্ঞেস করুন। প্রস্তাব: "সূরা আল-ফাতিহা · আয়াত ১"; আয়াতের অংশ সেই রঙে; রং-বিন্দু; "মুছুন" ছোট আইকন বা ⋮ menu-তে ও মোছার আগে অ্যাপের নিজস্ব popup; card চাপলে আয়াতে যাওয়া; সূরা অনুযায়ী সাজানো ও রং দিয়ে ছাঁকা। ডেটা-গঠন অপরিবর্তিত।
* \[ ] **20. ট্র্যাকার ও ইসলাহ — তারিখের সারি:** ৯টি চাকতি-কার্ড (মঙ্গল ১৫ … আজ ২৩) আড়াআড়ি scroll করে দেখতে হয়; ডানের "আজ" কার্ড কাটা পড়ে। Compact করুন যাতে scroll না লাগে ("আজ" সবসময় পুরো দৃশ্যমান ও চিহ্নিত); তারিখ চাপলে সেই দিন, header-এর ক্যালেন্ডার আইকনের কাজ অপরিবর্তিত। Touch target ৪৪px-এর নিচে নয়, তাই কার্ডের উচ্চতা ও ফাঁক কমান। "ইসলাহ" page-এও একই সমস্যা; একই উপাদান হলে একবারে ঠিক। ৩২০–৭৬৮px ও PC।
* \[ ] **21. সাধারণ — Bottom sheet ও Back:**

  * সব bottom sheet: ভেতরের লেখা scroll করার মতো বড় না হলে (বা scroll শীর্ষে থাকলে) নিচে swipe করলেই sheet নেমে বন্ধ হবে। Handle থাকবে, কিন্তু শুধু handle ধরে টানতে হবে না। ভেতরের scroll যেন sheet-নামানোর সঙ্গে না জড়ায় (`overscroll-behavior`, touch event); slider ও input টানলে ভুলে না নামে; × বোতাম, Android back ও Escape অপরিবর্তিত; PC-তে প্রভাব নেই। Shared sheet-কোড থাকলে একবারে, নইলে সব sheet-এর তালিকা করে মেলান।
  * পুরো সাইটে কিছু page-এ এখনো back button নেই। কোন কোন page, code ও live দেখে পুরো তালিকা বানিয়ে একই ধাঁচে back যোগ করুন। PC-তে rail-এর tab থেকে খোলা page-এ back লুকানোর পুরনো প্রস্তাব বিবেচ্য; mobile ও APK-র Android back অপরিবর্তিত; PWA-তে browser-এর back-ও যাচাই। কোন page-এ back থাকবে না, সিদ্ধান্ত বাকি।

### P1 — PC ও Mobile responsive

* \[ ] **22. Phase 2 — Quran-এ সূরা list panel:** শুধু মাউসওয়ালা PC ও ≥১২০০px (নতুন breakpoint নয়)। Panel \~২৬০–২৮০px, reader fluid, সর্বোচ্চ \~৭৬০px। এখন reader `#app`-এর content বদলায়; তাই render, Back, audio bar ও APK-র প্রভাব আগে যাচাই করুন। আগে `initQuickJump()`-কে PC-তে surah drawer হিসেবে দেখানোর বিকল্পও বিবেচ্য। ১২০০px-এর নিচে panel নয়।

### P2 — সিদ্ধান্ত বা পরে

* \[ ] **23. Script `defer`:** `index.html`-এর ১৬টি external script-এ `defer` নেই। ৮টি inline script external script-এর global-এর ওপর নির্ভর করে, তাই `defer` দিলে load-ক্রম ভাঙতে পারে। প্রথম screen ধীর প্রমাণিত হলেই করুন; PWA ও APK-তে পরীক্ষা করে।
* \[ ] **24. CSS module split — remaining:** `features.css`-এর topic ও override pass-গুলো `src/`-এর বিষয়ভিত্তিক ফোল্ডারে আগের cascade position-এ সরানো হয়েছে (`docs/CSS-SECTION-MAP.md`)। এখন `features.css` ৭১৫ লাইন ও `base.css`-এর foundation অংশ প্রায় ৪৮৩ লাইন। Shared prayer-tools block `src/prayer-calendar/prayer-tools/prayer-tools.css` এবং home/help/dropdown/popup surfaces `src/styles/base-surfaces.css`-এ আলাদা করা হয়েছে; load order মূল source order অনুসরণ করে। বাকি `features.css` ও base module-এ কেবল contiguous, topic-coherent block আলাদা করা যাবে, শুধু ফাইল ছোট করার জন্য নয়। প্রতিটি extraction-এর পরে CSS load order, static validation এবং browser/PWA/APK visual regression পরীক্ষা।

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

