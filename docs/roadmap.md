# Quranix — Roadmap

**রিপো:** `quranix/quranix.github.io`  
**বেসলাইন:** `early` branch  
\*\*এটাই `docs/roadmap.md` এবং একমাত্র task list; UI কাজ, বিদ্যমান release task ও device checklist এখানেই আছে। একই কাজ অন্য section-এ আলাদা task হিসেবে ধরা যাবে না। কাজ শেষে লিস্ট থেকে নির্দিষ্ট আইটেম রিমুভ করে ফেলবে। এই ফাইল শুধু Pending task and checklist হিসেবে থাকবে।

**নম্বরের নিয়ম:** কাজ হলো `Task 1`–`Task 103`, পরীক্ষা হলো `Check 1`–`Check 31`। নম্বর স্থায়ী: কোনো item মুছলেও বাকিগুলোর নম্বর বদলাবে না, মোছা নম্বর আবার ব্যবহার হবে না। নতুন কাজ পরের নম্বর পাবে। Commit ও রিপোর্টে এই নম্বর লিখবে।

## ফাইল ধরে কাজের গ্রুপ

একটা group-এর task একসাথে করবে: ফাইল একবার বদলাবে, `sw.js`-এর `r` আর `update.json` শেষে একবার, commit ও push একবার। ফাইলের তালিকা আনুমানিক; কাজের সময় কোড দেখে মেলাবে।

|Group|Task|ফাইল|
|-|-|-|
|A. খতম ও ট্র্যাকার|1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19|khatam-planner.js, tracker.js, tracker.css, tracker-layout.css|
|B. লাইব্রেরি ও কিউবাজ|20, 23|my-space.js, library.css|
|G. অ্যাপ ও তথ্য|59, 60, 61, 62, 94|my-space.js, pwa.js, more-menu.js|
|I. সাধারণ|88, 89, 90, 91|dialogs.js, picker.js, app-search.js, navigation.js|
|J. ডেটা, audit ও রিলিজ (সবশেষে)|95, 96, 97, 98, 99, 100, 101, 102, 103|data, docs, update.json|

## কাজ শুরুর নিয়ম

1. বিদ্যমান localStorage/IndexedDB key, backup format, navigation/back behavior ও offline support অক্ষুণ্ণ রাখবে। Data migration লাগলে backward-compatible করবে।
2.Light/Dark/System, বাংলা/আরবি font, 320px থেকে desktop, PWA ও Android APK—সবখানে layout পরীক্ষা করবে।
2. কোনো item বাস্তবে ঠিক থাকলে সেটি আবার implement করবে না; শুধু সংশ্লিষ্ট test/checklist-এ evidence যোগ করবে।

## খতম প্ল্যান পেজ / Khatm Plan Page

* **Task 1** Week Day Chips Row-এর নিচে কোনো section থাকবে না। Chips Row-এর পর সরাসরি Ayat List শুরু হবে।

  * **বিস্তারিত:** খতম প্ল্যানের পড়ার পেজে উপরে ৭ দিনের chip-সারি আছে। তার ঠিক নিচ থেকে আয়াত শুরু হবে, মাঝে কোনো বার, লেখা বা বাটন থাকবে না।
* **Task 2** Chips Row আর Ayat List-এর মাঝের সব control সরবে: Sticky Sub-header Row (Back Button "ফিরে যান", Surah Name, Statistics Button "পরিসংখ্যান") আর Day Summary Section (Day/Date Text, Ayat Count/Percentage Text, Resume Button "যেখানে থেমেছিলেন", Complete Day Button "দিন সম্পন্ন")।

  * **বিস্তারিত:** ওই পেজ থেকে "ফিরে যান", সূরার নাম, "পরিসংখ্যান", দিন ও আয়াতের হিসাব, "যেখানে থেমেছিলেন" আর "দিন সম্পন্ন" সরাতে হবে। কাজগুলো মুছবে না; বাটনগুলো Task 3-এর জায়গায় যাবে।
* **Task 3** সরানো control-গুলো Footer-এ Grid Icon-এর পাশে বসবে setting icon hoye, App Search-এর জায়গায়। App Search ওই জায়গায় থাকবে না।

  * **বিস্তারিত:** শুধু খতমের পড়ার পেজে: নিচের footer-এ Grid icon-এর পাশে App Search-এর বদলে একটা Settings icon থাকবে। চাপলে শিট খুলবে, তাতে থাকবে "যেখানে থেমেছিলেন", "দিন সম্পন্ন", "পরিসংখ্যান" আর সেই দিনের হিসাব। অন্য পেজে App Search আগের মতো থাকবে।
* **Task 4** দ্রুত scroll করলেও app মনে করে পড়া হচ্ছে, সেটা আটকাতে হবে। Fast Scroll-এ Ayat read হিসেবে count হবে না।

  * **স্পষ্ট:** প্রতিটা আয়াত কমপক্ষে ৩ সেকেন্ড screen-এ থাকলে তবেই পড়া ধরা হবে।
  * **বিস্তারিত:** দ্রুত scroll করে নিচে গেলে পার হয়ে যাওয়া আয়াত পড়া ধরা হবে না। আয়াত টানা ৩ সেকেন্ড screen-এ থাকলে তবেই অগ্রগতিতে যোগ হবে।
* **Task 5** highlighted Ayat Card-এর border marker-কেই app-এর Ayat পড়া বোঝার ভিত্তি বানাতে হবে।

  * **রাখবে:** marker-এর এখনকার চেহারা অক্ষত থাকবে।
  * **বিস্তারিত:** যে আয়াতের চারপাশে রঙিন border দেখা যায়, অগ্রগতি সেই আয়াত ধরে হিসাব হবে।
* **Task 6** আজকের চিপ মাঝে স্ক্রল হইয়া মার্ক থাকবে

  * **বিস্তারিত:** পেজ খুললে chip-সারিতে "আজ" লেখা chip মাঝখানে থাকবে ও আলাদা চিহ্নিত থাকবে। এখন সেটা সারির ডান মাথায় পড়ে।
* **Task 7** tracker page er khatam pop up: "৩০ দিনের ছবি" section-এর দিনের ঘরগুলোর responsive হবে।

  * **বিস্তারিত:** ট্র্যাকার পেজ থেকে খতমের popup-এ "৩০ দিনের ছবি" অংশের ৩০টা ঘর ছোট-বড় সব screen-এ সমান মাপে বসবে, বাইরে বেরোবে না।

## ট্র্যাকার পেজ / Tracker Page

* **Task 8** এখন Group-এর order: উপরে "জিকির ও দোয়া" Group (সকালের জিকির, সন্ধ্যার জিকির), তার নিচে "কুরআন" Group, তার নিচে "আমল ও হ্যাবিট" Group। "কুরআন" Group সবার উপরে যাবে

  * **বিস্তারিত:** ট্র্যাকার পেজে দলগুলোর ক্রম হবে: কুরআন, তারপর জিকির ও দোয়া, তারপর আমল ও হ্যাবিট।
* **Task 9** "কুরআন" Group-এর ভিতরে উপরে তিনটা Card এক সারিতে: "কুরআন পড়া" (০/১০ আয়াত, Progress Bar), "খতম প্ল্যান" (৩০ দিনের প্ল্যান, Progress Bar), "হিফজ" (০টি আয়াত, Progress Bar)।

  * **বিস্তারিত:** কুরআন দলের শুরুতে "কুরআন পড়া", "খতম প্ল্যান", "হিফজ" card তিনটা এক সারিতে সমান মাপে থাকবে, প্রতিটাতে progress bar।
* **Task 10** ওই তিনটার নিচে আলাদা দুইটা Card আছে: "কুরআন পড়ার প্ল্যান" (প্ল্যান তৈরি করুন) আর "হিফজ প্ল্যান" (প্ল্যান তৈরি করুন)। এই আলাদা Card দুইটা থাকবে না।

  * **বিস্তারিত:** "কুরআন পড়ার প্ল্যান" আর "হিফজ প্ল্যান" নামের আলাদা card দুইটা সরবে।
* **Task 11** কুরআন পড়ার প্ল্যান উপরের "কুরআন পড়া" Card থেকেই করা যাবে।

  * **স্পষ্ট:** প্ল্যানে শুধু "দিনে কত আয়াত" ঘর থাকবে।
  * **বিস্তারিত:** "কুরআন পড়া" card চাপলে সেখান থেকেই প্ল্যান বানানো ও বদলানো যাবে। ঘর একটাই: দিনে কত আয়াত।
* **Task 12** হিফজ প্ল্যানও একই, উপরের "হিফজ" Card থেকেই করা যাবে।

  * **স্পষ্ট:** এটা মুখস্থের প্ল্যান। শুরুর সূরা-আয়াত ও দৈনিক নতুন আয়াত (ডিফল্ট ৩)। প্রতিদিন তিন ভাগ: সবক (নতুন, প্রতি আয়াত বারবার পড়ার counter), সাত সবক (শেষ ৭ দিনের পড়া), আমুখতা (পুরনো মুখস্থ, পালা করে)।
  * **বিস্তারিত:** "হিফজ" card চাপলে প্রথমবার প্ল্যান বানাবে, পরে আজকের সবক, সাত সবক ও আমুখতা দেখাবে। সাত সবক ও আমুখতায় "ভুল হয়েছে" চিহ্ন দেওয়া আয়াত পরদিন আবার আসবে। সবকের প্রতি আয়াতে ২০ বারের counter।
* **Task 13** Hero-তে Pattern যোগ হবে।

  * **স্পষ্ট:** ট্র্যাকার পেজের Hero-তে হালকা ইসলামি জ্যামিতিক নকশা, কম opacity-তে।
  * **বিস্তারিত:** ট্র্যাকার পেজের উপরের বড় card-এ (তারিখ ও শতাংশের রিং) হালকা নকশা বসবে; লেখা পরিষ্কার পড়া যাবে।

### ট্র্যাকার পরিসংখ্যান

* **Task 14** ৩০ দিনের day grid/chart: ৫ rows করে সুন্দরভাবে balanced layout করতে হবে।

  * **বিস্তারিত:** পরিসংখ্যান পেজের "৩০ দিন" tab-এ ঘরগুলো ৫ সারিতে, প্রতি সারিতে ৬টা করে।
* **Task 15** Add tracker pop এ  আইকনগুলোর পজিশন ঠিক করতে হবে, সমান গ্রিড, সিলেক্ট হইলেও বৃত্ত বড় হবে না

  * **বিস্তারিত:** "নতুন আমল" যোগ করার ফর্মে icon-গুলো সমান ঘরের grid-এ বসবে। বাছাই করা icon শুধু রং বা border দিয়ে বোঝা যাবে, মাপ বদলাবে না।
* **Task 16** নিচে সংরক্ষণ করুন  বাটনের বামে বাতিল বাটন , দুইটাই সমান সাইজ হবে।

  * **বিস্তারিত:** ওই ফর্মের নিচে বামে "বাতিল", ডানে "সংরক্ষণ করুন", দুইটা সমান চওড়া। বাতিল চাপলে কিছু সেভ না হয়ে ফর্ম বন্ধ হবে। কোডে দুই বাটন আগে থেকে আছে, তাই আগে ফোনে দেখে নিতে হবে।

### ইসলাহ

* **Task 17** রিংয় গুলো  নিচে খোলা তিনটা আর্ক, মাঝে টাইমার হবে। উপরের দিকে খোলা থাকবে না

  * **বিস্তারিত:** ইসলাহর timer ঘিরে তিনটা গোল আর্ক থাকবে, ফাঁকা অংশ থাকবে নিচের দিকে। কোডে আর্ক আগে থেকে আছে, তাই আগে ফোনে মিলিয়ে দেখতে হবে।
* **Task 18** নিচে তিনটা কার্ড পাশাপাশি: লক্ষ্য / সর্বোচ্চ / বর্তমান স্ট্রিক, আইকনসহ

  * **বিস্তারিত:** আর্কের নিচে এক সারিতে সমান মাপের তিনটা card: লক্ষ্য, সর্বোচ্চ streak, বর্তমান streak; প্রতিটাতে icon। কোডে card আছে, আগে মিলিয়ে দেখতে হবে।
* **Task 19** কার্ডের নিচে সরাসরি লক্ষ্য ঠিক করুন বাটন

  * **বিস্তারিত:** তিন card-এর ঠিক নিচে "লক্ষ্য ঠিক করুন" বাটন; চাপলে সরাসরি লক্ষ্য বাছাই খুলবে। কোডে বাটন আছে, আগে মিলিয়ে দেখতে হবে।

## লাইব্রেরি পেজ / Library Page

* **Task 20** বাকি সব Card-এর icon বদলাতে হবে: কিউবুক, কিউবাজ, পাঠের অগ্রগতি, খতম প্ল্যান, আমল ট্র্যাকার।

  * **রাখবে:** "সংরক্ষিত" Card-এর Bookmark Icon যেমন আছে তেমন থাকবে।
  * **বিস্তারিত:** লাইব্রেরি পেজের card-গুলোর বাম পাশের icon বদলাতে হবে। কোন card-এ কোনটা বসবে তা Task 21, Task 22, Task 23-এ আছে। শুধু icon বদলাবে, card-এর কাজ আগের মতো।
* **Task 23** বাকিগুলোর, মানে পাঠের অগ্রগতি, খতম প্ল্যানের icon ওদের নিজের নামেই Quranix icon.woff2 ফাইলে আছে, ওইখান থেকে নাম মিলাইয়া বসাতে হবে।

  * **বিস্তারিত:** font file: assets/fonts/quranix-icons.woff2। "পাঠের অগ্রগতি", "খতম প্ল্যান" আর "কিউবাজ" নামের সাথে মিল রেখে সেখান থেকে icon নিতে হবে। কোনো নামে icon না পেলে কাছাকাছি একটা প্রস্তাব করবে।

## অ্যাপ ও তথ্য পেজ / App Info Page

* **Task 59** "অ্যাপ আপডেট" Card-এর কাজ Card-এর উপরেই হবে। Update check বা result আলাদা Popup হিসেবে আসবে না।

  * **বিস্তারিত:** "অ্যাপ আপডেট" সারি শুধু Android APK-তে আছে। "দেখছি", "নতুন ভার্সন আছে" বা "সর্বশেষ ভার্সন" লেখা ওই card-এর ভিতরেই দেখাবে।
* **Task 60** "অ্যাপ আপডেট" Card-এর ডান পাশে Pill Button থাকবে, ওইটা দিয়ে update খোঁজা হবে। Card-এর আগের ডানদিকের Chevron Icon-এর জায়গায় এই Pill Button বসবে।

  * **বিস্তারিত:** pill বাটনে লেখা থাকবে "খুঁজুন"; নতুন ভার্সন পেলে "ডাউনলোড" হবে।
* **Task 61** "অ্যাপ আপডেট" Card-এর বাম পাশে চলমান Version-এর Tag থাকবে, যেমন "v2.51.3"।

  * **বিস্তারিত:** card-এর বামে এখন চালু থাকা ভার্সনটা ছোট tag-এ দেখাবে।
* **Task 62** Version Tag-এ পরপর ৭ বার click করলে Card-এর নিচে আলাদা Developer Card দেখা যাবে, যেখানে Early Access থাকবে। ৭ বার click-এর আগে Developer Card দেখা যাবে না।

  * **স্পষ্ট:** শুধু design বদলাবে, function নয়। ৭ বার click-এ কোনো popup আসবে না; Developer Card নিচে আলাদা item হিসেবে যোগ হবে।
  * **বিস্তারিত:** এখন ৭ বার চাপলে popup খোলে; সেটা বন্ধ হবে। একই পেজে আপডেট card-এর নিচে Developer card দেখাবে, তার Early Access ও Backup-এর কাজ আগের মতো। PWA-তে আপডেট card নেই, তাই সেখানে version লেখায় ৭ বার চাপলে লেখার নিচে card আসবে।

## সাধারণ: শিট / Common: Sheet

* **Task 88** Possible সব Bottom Sheet-এ Sheet Handle / Drag Handle যোগ হবে।

  * **বিস্তারিত:** নিচ থেকে ওঠা সব শিটের উপরে মাঝখানে ছোট দাগ থাকবে; ধরে নিচে টানলে শিট বন্ধ হবে।
* **Task 89** ছোট Dropdown Sheet-এ Sheet Handle আসবে না।

  * **বিস্তারিত:** দুই-চারটা বাছাইয়ের ছোট dropdown শিটে ওই দাগ থাকবে না।

## অ্যাপ সার্চ

* **Task 90** অ্যাপ সার্চ পুরো অ্যাপনির্ভর করতে হবে , নিচের আইটেম গুলো এড করতে হবে যদি না থাকে।

  * কুরআন:  বিষয়, শব্দার্থ, তাফসির
  * দোয়া ও তাসবিহ: দোয়া, তাসবিহ
  * লাইব্রেরি: বই
  * ফিচার:  হিজরি ক্যালেন্ডার, সেটিংসের পেজ
  * **বিস্তারিত:** header-এর সার্চ থেকে তালিকার সব জিনিস খুঁজে পাওয়া যাবে; ফল চাপলে সেই পেজে যাবে। কিছু হয়তো আগে থেকেই আছে, তাই আগে খুঁজে দেখে শুধু যা নেই তা যোগ করতে হবে।

## হেডার ও ফুটার

* **Task 91** স্ক্রলে হেডার-ফুটার হাইড/শো অডিট
* হাইড/শো হবে: হাদিস, মুসহাফ পেইজে টাচ করলে হেডার-ফুটার হাইড শো হবে।

  * **বিস্তারিত:** হাদিস ও মুসহাফ পড়ার পেজে একবার ছুঁলে header-footer লুকাবে, আবার ছুঁলে আসবে। বাটন বা link ছুঁলে লুকাবে না। সূরা ও তাফসিরে scroll-এ লুকানো আগের মতো; অন্য পেজে সব সময় দেখাবে।

## Quranix অ্যাপ

* **Task 94** APK ভার্সনে "অ্যাপ খুলুন" আইটেম বাদ

  * **বিস্তারিত:** Android app-এর ভিতরে "Quranix অ্যাপ" পেজে "অ্যাপ খুলুন" বাটন দেখাবে না; PWA ও browser-এ আগের মতো। কোডে লুকানোর ব্যবস্থা আছে মনে হয়, তাই আগে ফোনে দেখে নিতে হবে।









## G3 — Quran data

**ফাইল:** Quran data, generation script, provenance docs

* \[ ] **Task 95** **বাংলা পাঠের mismatch:** অ্যাপে ৫১টি সংশোধিত রূপ আছে; যেগুলো স্বাধীনভাবে যাচাই হয়নি (যেমন 3:156, 6:99, 7:181, 11:79, 37:35) সেগুলো যাচাই। Clean authoritative source ও redistribution permission ছাড়া text বদল নয়; অনুমান বা `fawazahmed0/quran-api` mirror ভিত্তি নয়। `docs/source/QURAN-DATA-PROVENANCE.md` §10–11।
* \[ ] **Task 96** **অনুমতি:** আরবি ও বাংলার source/version, attribution ও provenance রাখা; বাংলা অনুবাদ bundled বিতরণের লিখিত অনুমতি, নইলে অনুমোদিত অনুবাদ।

\---

## G4 — ছবি ও লাইসেন্স

**ফাইল:** বিভাগের ছবি, `docs/AI-IMAGES.md`, `quranix-hadith` ও `quranix-audio` repo

* \[ ] **Task 97** **বিভাগের ছবি:** Meta AI terms-এ output ব্যবহারের শর্ত যাচাই (`docs/AI-IMAGES.md`); সিদ্ধান্ত: খুলনার গাছের ফাঁক স্বচ্ছ কি না, খুলনা/সিলেট/ময়মনসিংহের নতুন ছবি।
* \[ ] **Task 98** **`quranix-hadith` ও `quranix-audio`:** মূল উৎসের অনুমতি যাচাই করে license যোগ এবং README শেষবার দেখা। অডিওর মূল উৎস ও স্বত্বাধিকারী এখনো অজানা।

\---

## G5 — পুরো অ্যাপ (একা)

* \[ ] **Task 99** **CSS module split — remaining:** `features.css` ও base module-এ কেবল contiguous, topic-coherent block আলাদা করা যাবে, শুধু ফাইল ছোট করার জন্য নয়। প্রতিটি extraction-এর পরে CSS load order, static validation এবং browser/PWA/APK visual regression পরীক্ষা। বর্তমান map: `docs/CSS-SECTION-MAP.md`।
* \[ ] **Task 100** **সার্চ ফাইলের নাম (পরে):** পুরো অ্যাপ সার্চ `src/ui/more-menu.js`-এ মেশানো; কাজ অনুযায়ী আলাদা ফাইলে (যেমন `app-search.js`) নেওয়া। `index.html` ও `sw.js`-ও বদলাতে হবে।
* \[ ] **Task 101** **বাকি audit:** runtime console error (reader-সহ), PWA offline/update, storage recovery, audio/download, prayer/calendar, accessibility, responsive layout, performance, SEO, security, পূর্ণ Unicode ও browser compatibility।

\---

## G6 — সবশেষে

**ফাইল:** `update.json`, validation

* \[ ] **Task 102** \*\*\*\* সব source, data, style ও asset change শেষ হলে একবারই `npm run update:sizes` চালিয়ে `update.json`-এর প্রকৃত Git blob byte size আপডেট করা।
* \[ ] **Task 103** \*\*\*\* Release-এর আগে full static validation: `npm test` এবং Android bundle validation workflow। কোনো source edit হলে metadata finalization সবশেষে আবার করতে হবে।

\---

## Existing device/browser Checklist — বাকি পরীক্ষা

* \[ ] **Check 1** Home: touch drag reorder, auto-scroll, refresh-এর পর order, Dark mode handle।
* \[ ] **Check 2** Header/footer: সূরা/তাফসির/হাদিসে scroll hide, অন্য পেজে স্থির; Mushaf-এ Search/Play ও full-screen; PWA ও APK।

নিচেরগুলো verification checklist; এগুলোতে কোনো issue থাকলে সংশ্লিষ্ট G-group-এর implementation task-ও সম্পন্ন করতে হবে। শুধু checklist-এ থাকা fix-এর বিকল্প নয়।

* \[ ] **Check 3** **অ্যাপ সার্চ:** নামাজ শিক্ষা, হিজরি, সেটিংস, লাইব্রেরি ফাইল, জেলা/উপজেলার result চাপলে সঠিক জায়গায় খোলে ও Back ঠিক থাকে; লোকেশন বদলের আগে জিজ্ঞেস করে; সাম্প্রতিক খোঁজে অর্ধেক শব্দ জমে না; PWA/APK।
* \[ ] **Check 4** **Confirm box:** সার্চ পপআপের উপরে আসে, বাটন এক সারিতে; PWA/APK।
* \[ ] **Check 5** **Network:** Wi-Fi/Ethernet-এ prompt ছাড়া download, Cellular/Unknown-এ Ask, Offline-এ stop; Network Information API unsupported হলে Unknown হিসেবে Ask।
* \[ ] **Check 6** **Library/UI/theme:** Font scaling, Arabic/Bengali wrapping, safe-area, clipping/overflow; 320, 360, 375, 390, 412, 430, 540, 600, 680, 768px-এ Home, prayer, popup, Library ও reader পরীক্ষা। Ramadan, grid menu, Library item এবং নামাজের tab 320–599px-এ real device-এ দেখুন।
* \[ ] **Check 7** **Library backup boundary:** Backup-এ metadata থাকে কিন্তু file blob থাকে না—UI-তে স্পষ্ট কি না; same browser restore-এ IndexedDB blob অক্ষত; new device-এ missing-file state ও re-import flow সঠিক।
* \[ ] **Check 8** **Accessibility:** Keyboard navigation, focus order, screen-reader labels, visible focus, contrast, Light/Dark/System, font scaling; ছোট touch target, TalkBack, dialog focus এবং Android system font size পরীক্ষা।
* \[ ] **Check 9** **Android SEND/VIEW:** PDF/EPUB/TXT/MD ও shared text; cold start/already-running, URI permission, MIME/extension fallback, unsupported/oversized file ও cleanup।
* \[ ] **Check 10** **Android launcher shortcuts:** প্রতিটি action cold start/already-running অবস্থায় সঠিক destination-এ যায় কি না।
* \[ ] **Check 11** **APK shortcuts:** নতুন build-এ long-press করলে চারটি আলাদা icon ও `অডিও`, `তাসবিহ` নাম আসে কি না।
* \[ ] **Check 12** **PWA shortcut:** Installed PWA icon long-press করলে `অডিও` আসে ও audio page খোলে কি না।
* \[ ] **Check 13** **Four hero pages:** Quran, Hadith, Dua, Library—phone/desktop, Light/Dark এবং Continue button; PWA ও APK।
* \[ ] **Check 14** **Notification:** Foreground, background, force-stop, restart ও permission change-এর পর delivery; Exact-alarm access না থাকলে inexact fallback ও permission না থাকলে safe behavior।
* \[ ] **Check 15** **Backup/Restore:** Multi-key import-এর মাঝখানে storage failure rollback; invalid/oversized backup, malformed JSON, read/quota/write failure ও UI completion।
* \[ ] **Check 16** **Offline Tracker:** Assets/font loading, localStorage persistence, force-stop/restart এবং Android storage behavior।
* \[ ] **Check 17** **Tafsir regression:** Loading, success, missing data, fetch failure, retry, rapid surah switching, error recovery; slow network-এ timeout-এর পর retry।
* \[ ] **Check 18** **Profile/Tracker:** Profile-এ Backup \& Data এবং App আলাদা; sign-in card; desktop tracker bar alignment; PWA/APK।
* \[ ] **Check 19** **EPUB ও আগে পড়া/শোনা:** Import না করে Open, Keep, note prompt, reopen-এ chapter/time restore, Open with (cold start-সহ) থেকে Back-এ file manager, page ছাড়লে audio stop; PWA/APK।
* \[ ] **Check 20** **Bottom nav/settings:** Nav rounded corners, Light/Dark, center Quran button, Keep screen awake card; PWA/APK।
* \[ ] **Check 21** **Highlights:** Surah name, Arabic line, color dot/filter, surah order, delete popup, Back, Dark theme ও offline Arabic; PWA/APK।
* \[ ] **Check 22** **Update/download network rules:** Wi-Fi/mobile/unknown network-এর তিন setting; mobile-এ একবার permission; browser/PWA নিজে update হয়, কোনো update button বা popup নেই; APK button।
* \[ ] **Check 23** **Desktop breadcrumb:** Mouse PC-তে ≥900px-এ header breadcrumb আসে, touch tablet-এ আসে না—যাচাই।



* \[ ] **Check 24** **Audio float:** drag করা জায়গা page বদলে থাকে, app নতুন করে চালু করলে default; sheet খুললে নিচে থাকে; স্ক্রল চলাকালে গতি pill খোলা থাকে, বন্ধ করলে মিলিয়ে যায়; safe area/rotate; PWA ও APK।
* \[ ] **Check 25** **Islah ও নামাজ সেটিংস:** তিন arc ও timer, তিন stat card, progress bar-এর margin; `উন্নত হিসাব সেটিংস`, করাচি info popup, DST selector; 320px, Light/Dark, PWA ও APK।
* \[ ] **Check 26** **সার্চ:** পারা, তাফসির (নাম ও আয়াত), বিষয়, প্রবাসী শহর/দেশ আর খতম প্ল্যানের result সঠিক পেজ খোলে ও Back ঠিক থাকে; PWA/APK।
* \[ ] **Check 27** **প্রবাসী নামাজের সময়:** device-এর timezone আলাদা হলে বিদেশি শহরের সময় ভুল আসে কি না।
* \[ ] **Check 28** **Library reader:** statistics card-এর number/label ফাঁক, reader search box-এর alignment, TOC indent ও chip, menu icon, আলাদা Bookmark/Note sheet; PWA/APK।
* \[ ] **Check 29** **Tracker ও Font page:** তিন tile-এর bar, কুরআন/হিফজ plan, `আজকের পড়া দেখুন`, ইসলাহ tab-এর পরিসংখ্যান; ফন্ট বদলালে preview ও save; 320px, Dark, PWA/APK।
* \[ ] **Check 30** **অডিও প্লেয়ার ও অটো স্ক্রল:** navy player, seek bar, equalizer, sleep timer dial ও tick শব্দ, চিকন speed pill সহজে চাপা যায় কি না; ছোট ও আড়াআড়ি screen, PWA/APK।
* \[ ] **Check 31** **নির্দেশিকা ও সেটিংস:** নির্দেশিকার বাটনের নাম ও পথ, অডিও/তাফসির/অনুবাদ dropdown, ফন্ট পেজের নমুনা লেখা scroll-এ আটকে থাকা; Light/Dark, PWA/APK।

