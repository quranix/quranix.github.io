# Quranix — Roadmap

**রিপো:** `quranix/quranix.github.io`  
**বেসলাইন:** `early` branch  
\*\*এটাই `docs/roadmap.md` এবং একমাত্র task list; UI কাজ, বিদ্যমান release task ও device checklist এখানেই আছে। একই কাজ অন্য section-এ আলাদা task হিসেবে ধরা যাবে না। কাজ শেষে লিস্ট থেকে নির্দিষ্ট আইটেম রিমুভ করে ফেলবে। এই ফাইল শুধু Pending task and checklist হিসেবে থাকবে।

**নম্বরের নিয়ম:** কাজ হলো `Task 1`–`Task 103`, পরীক্ষা হলো `Check 1`–`Check 29`। নম্বর স্থায়ী: কোনো item মুছলেও বাকিগুলোর নম্বর বদলাবে না, মোছা নম্বর আবার ব্যবহার হবে না। নতুন কাজ পরের নম্বর পাবে। Commit ও রিপোর্টে এই নম্বর লিখবে।

## ফাইল ধরে কাজের গ্রুপ

একটা group-এর task একসাথে করবে: ফাইল একবার বদলাবে, `sw.js`-এর `r` আর `update.json` শেষে একবার, commit ও push একবার। ফাইলের তালিকা আনুমানিক; কাজের সময় কোড দেখে মেলাবে।

| Group | Task | ফাইল |
|---|---|---|
| A. খতম ও ট্র্যাকার | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19 | khatam-planner.js, tracker.js, tracker.css, tracker-layout.css |
| B. লাইব্রেরি ও কিউবাজ | 20, 21, 22, 23, 24, 25, 29 | my-space.js, library.css |
| C. কিউবুক, রিডার ও এডিটর | 26, 27, 67, 68, 69, 70, 71, 72, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 86, 87 | library.js, doqx.js |
| D. নামাজ | 30, 31 | prayer-times.js, prayer-times.css |
| E. তাফসির | 33, 34, 35, 36, 37, 38 | tafsir.js, tafsir-pages.js |
| F. অডিও ও অটো স্ক্রল | 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53 | surah-audio.js, quran-reader.js, quran-reader.css |
| G. অ্যাপ ও তথ্য | 54, 55, 56, 57, 58, 59, 60, 61, 62, 94 | my-space.js, pwa.js, more-menu.js, error-log.js |
| H. নির্দেশিকা ও সেটিংস | 63, 64, 65, 66, 92, 93 | settings.js |
| I. সাধারণ | 88, 89, 90, 91 | dialogs.js, picker.js, app-search.js, navigation.js |
| J. ডেটা, audit ও রিলিজ (সবশেষে) | 95, 96, 97, 98, 99, 100, 101, 102, 103 | data, docs, update.json |

## কাজ শুরুর নিয়ম

1. বিদ্যমান localStorage/IndexedDB key, backup format, navigation/back behavior ও offline support অক্ষুণ্ণ রাখবে। Data migration লাগলে backward-compatible করবে।
2.Light/Dark/System, বাংলা/আরবি font, 320px থেকে desktop, PWA ও Android APK—সবখানে layout পরীক্ষা করবে।
2. কোনো item বাস্তবে ঠিক থাকলে সেটি আবার implement করবে না; শুধু সংশ্লিষ্ট test/checklist-এ evidence যোগ করবে।

## খতম প্ল্যান পেজ / Khatm Plan Page

- **Task 1** Week Day Chips Row-এর নিচে কোনো section থাকবে না। Chips Row-এর পর সরাসরি Ayat List শুরু হবে।
    - **বিস্তারিত:** খতম প্ল্যানের পড়ার পেজে উপরে ৭ দিনের chip-সারি আছে। তার ঠিক নিচ থেকে আয়াত শুরু হবে, মাঝে কোনো বার, লেখা বা বাটন থাকবে না।
- **Task 2** Chips Row আর Ayat List-এর মাঝের সব control সরবে: Sticky Sub-header Row (Back Button "ফিরে যান", Surah Name, Statistics Button "পরিসংখ্যান") আর Day Summary Section (Day/Date Text, Ayat Count/Percentage Text, Resume Button "যেখানে থেমেছিলেন", Complete Day Button "দিন সম্পন্ন")।
    - **বিস্তারিত:** ওই পেজ থেকে "ফিরে যান", সূরার নাম, "পরিসংখ্যান", দিন ও আয়াতের হিসাব, "যেখানে থেমেছিলেন" আর "দিন সম্পন্ন" সরাতে হবে। কাজগুলো মুছবে না; বাটনগুলো Task 3-এর জায়গায় যাবে।
- **Task 3** সরানো control-গুলো Footer-এ Grid Icon-এর পাশে বসবে setting icon hoye, App Search-এর জায়গায়। App Search ওই জায়গায় থাকবে না।
    - **বিস্তারিত:** শুধু খতমের পড়ার পেজে: নিচের footer-এ Grid icon-এর পাশে App Search-এর বদলে একটা Settings icon থাকবে। চাপলে শিট খুলবে, তাতে থাকবে "যেখানে থেমেছিলেন", "দিন সম্পন্ন", "পরিসংখ্যান" আর সেই দিনের হিসাব। অন্য পেজে App Search আগের মতো থাকবে।
- **Task 4** দ্রুত scroll করলেও app মনে করে পড়া হচ্ছে, সেটা আটকাতে হবে। Fast Scroll-এ Ayat read হিসেবে count হবে না।
    - **স্পষ্ট:** প্রতিটা আয়াত কমপক্ষে ৩ সেকেন্ড screen-এ থাকলে তবেই পড়া ধরা হবে।
    - **বিস্তারিত:** দ্রুত scroll করে নিচে গেলে পার হয়ে যাওয়া আয়াত পড়া ধরা হবে না। আয়াত টানা ৩ সেকেন্ড screen-এ থাকলে তবেই অগ্রগতিতে যোগ হবে।
- **Task 5** highlighted Ayat Card-এর border marker-কেই app-এর Ayat পড়া বোঝার ভিত্তি বানাতে হবে।
    - **রাখবে:** marker-এর এখনকার চেহারা অক্ষত থাকবে।
    - **বিস্তারিত:** যে আয়াতের চারপাশে রঙিন border দেখা যায়, অগ্রগতি সেই আয়াত ধরে হিসাব হবে।
- **Task 6** আজকের চিপ মাঝে স্ক্রল হইয়া মার্ক থাকবে
    - **বিস্তারিত:** পেজ খুললে chip-সারিতে "আজ" লেখা chip মাঝখানে থাকবে ও আলাদা চিহ্নিত থাকবে। এখন সেটা সারির ডান মাথায় পড়ে।
- **Task 7** tracker page er khatam pop up: "৩০ দিনের ছবি" section-এর দিনের ঘরগুলোর responsive হবে।
    - **বিস্তারিত:** ট্র্যাকার পেজ থেকে খতমের popup-এ "৩০ দিনের ছবি" অংশের ৩০টা ঘর ছোট-বড় সব screen-এ সমান মাপে বসবে, বাইরে বেরোবে না।

## ট্র্যাকার পেজ / Tracker Page

- **Task 8** এখন Group-এর order: উপরে "জিকির ও দোয়া" Group (সকালের জিকির, সন্ধ্যার জিকির), তার নিচে "কুরআন" Group, তার নিচে "আমল ও হ্যাবিট" Group। "কুরআন" Group সবার উপরে যাবে
    - **বিস্তারিত:** ট্র্যাকার পেজে দলগুলোর ক্রম হবে: কুরআন, তারপর জিকির ও দোয়া, তারপর আমল ও হ্যাবিট।
- **Task 9** "কুরআন" Group-এর ভিতরে উপরে তিনটা Card এক সারিতে: "কুরআন পড়া" (০/১০ আয়াত, Progress Bar), "খতম প্ল্যান" (৩০ দিনের প্ল্যান, Progress Bar), "হিফজ" (০টি আয়াত, Progress Bar)।
    - **বিস্তারিত:** কুরআন দলের শুরুতে "কুরআন পড়া", "খতম প্ল্যান", "হিফজ" card তিনটা এক সারিতে সমান মাপে থাকবে, প্রতিটাতে progress bar।
- **Task 10** ওই তিনটার নিচে আলাদা দুইটা Card আছে: "কুরআন পড়ার প্ল্যান" (প্ল্যান তৈরি করুন) আর "হিফজ প্ল্যান" (প্ল্যান তৈরি করুন)। এই আলাদা Card দুইটা থাকবে না।
    - **বিস্তারিত:** "কুরআন পড়ার প্ল্যান" আর "হিফজ প্ল্যান" নামের আলাদা card দুইটা সরবে।
- **Task 11** কুরআন পড়ার প্ল্যান উপরের "কুরআন পড়া" Card থেকেই করা যাবে।
    - **স্পষ্ট:** প্ল্যানে শুধু "দিনে কত আয়াত" ঘর থাকবে।
    - **বিস্তারিত:** "কুরআন পড়া" card চাপলে সেখান থেকেই প্ল্যান বানানো ও বদলানো যাবে। ঘর একটাই: দিনে কত আয়াত।
- **Task 12** হিফজ প্ল্যানও একই, উপরের "হিফজ" Card থেকেই করা যাবে।
    - **স্পষ্ট:** এটা মুখস্থের প্ল্যান। শুরুর সূরা-আয়াত ও দৈনিক নতুন আয়াত (ডিফল্ট ৩)। প্রতিদিন তিন ভাগ: সবক (নতুন, প্রতি আয়াত বারবার পড়ার counter), সাত সবক (শেষ ৭ দিনের পড়া), আমুখতা (পুরনো মুখস্থ, পালা করে)।
    - **বিস্তারিত:** "হিফজ" card চাপলে প্রথমবার প্ল্যান বানাবে, পরে আজকের সবক, সাত সবক ও আমুখতা দেখাবে। সাত সবক ও আমুখতায় "ভুল হয়েছে" চিহ্ন দেওয়া আয়াত পরদিন আবার আসবে। সবকের প্রতি আয়াতে ২০ বারের counter।
- **Task 13** Hero-তে Pattern যোগ হবে।
    - **স্পষ্ট:** ট্র্যাকার পেজের Hero-তে হালকা ইসলামি জ্যামিতিক নকশা, কম opacity-তে।
    - **বিস্তারিত:** ট্র্যাকার পেজের উপরের বড় card-এ (তারিখ ও শতাংশের রিং) হালকা নকশা বসবে; লেখা পরিষ্কার পড়া যাবে।

### ট্র্যাকার পরিসংখ্যান

- **Task 14** ৩০ দিনের day grid/chart: ৫ rows করে সুন্দরভাবে balanced layout করতে হবে।
    - **বিস্তারিত:** পরিসংখ্যান পেজের "৩০ দিন" tab-এ ঘরগুলো ৫ সারিতে, প্রতি সারিতে ৬টা করে।
- **Task 15** Add tracker pop এ  আইকনগুলোর পজিশন ঠিক করতে হবে, সমান গ্রিড, সিলেক্ট হইলেও বৃত্ত বড় হবে না
    - **বিস্তারিত:** "নতুন আমল" যোগ করার ফর্মে icon-গুলো সমান ঘরের grid-এ বসবে। বাছাই করা icon শুধু রং বা border দিয়ে বোঝা যাবে, মাপ বদলাবে না।
- **Task 16** নিচে সংরক্ষণ করুন  বাটনের বামে বাতিল বাটন , দুইটাই সমান সাইজ হবে।
    - **বিস্তারিত:** ওই ফর্মের নিচে বামে "বাতিল", ডানে "সংরক্ষণ করুন", দুইটা সমান চওড়া। বাতিল চাপলে কিছু সেভ না হয়ে ফর্ম বন্ধ হবে। কোডে দুই বাটন আগে থেকে আছে, তাই আগে ফোনে দেখে নিতে হবে।

### ইসলাহ

- **Task 17** রিংয় গুলো  নিচে খোলা তিনটা আর্ক, মাঝে টাইমার হবে। উপরের দিকে খোলা থাকবে না
    - **বিস্তারিত:** ইসলাহর timer ঘিরে তিনটা গোল আর্ক থাকবে, ফাঁকা অংশ থাকবে নিচের দিকে। কোডে আর্ক আগে থেকে আছে, তাই আগে ফোনে মিলিয়ে দেখতে হবে।
- **Task 18** নিচে তিনটা কার্ড পাশাপাশি: লক্ষ্য / সর্বোচ্চ / বর্তমান স্ট্রিক, আইকনসহ
    - **বিস্তারিত:** আর্কের নিচে এক সারিতে সমান মাপের তিনটা card: লক্ষ্য, সর্বোচ্চ streak, বর্তমান streak; প্রতিটাতে icon। কোডে card আছে, আগে মিলিয়ে দেখতে হবে।
- **Task 19** কার্ডের নিচে সরাসরি লক্ষ্য ঠিক করুন বাটন
    - **বিস্তারিত:** তিন card-এর ঠিক নিচে "লক্ষ্য ঠিক করুন" বাটন; চাপলে সরাসরি লক্ষ্য বাছাই খুলবে। কোডে বাটন আছে, আগে মিলিয়ে দেখতে হবে।

## লাইব্রেরি পেজ / Library Page

- **Task 20** বাকি সব Card-এর icon বদলাতে হবে: কিউবুক, কিউবাজ, পাঠের অগ্রগতি, খতম প্ল্যান, আমল ট্র্যাকার।
    - **রাখবে:** "সংরক্ষিত" Card-এর Bookmark Icon যেমন আছে তেমন থাকবে।
    - **বিস্তারিত:** লাইব্রেরি পেজের card-গুলোর বাম পাশের icon বদলাতে হবে। কোন card-এ কোনটা বসবে তা Task 21, Task 22, Task 23-এ আছে। শুধু icon বদলাবে, card-এর কাজ আগের মতো।
- **Task 21** "কিউবুক" Card-এ ব্যবহার নির্দেশিকার icon বসবে।
    - **বিস্তারিত:** মেনুর "ব্যবহার নির্দেশিকা"-তে যে icon আছে, "কিউবুক" card-এও সেটা বসবে।
- **Task 22** "আমল ট্র্যাকার" Card-এ Quranix-এর stats icon বসবে।
    - **বিস্তারিত:** Quranix-এর নিজের icon font-এ যে stats (পরিসংখ্যান) icon আছে, সেটা "আমল ট্র্যাকার" card-এ বসবে।
- **Task 23** বাকিগুলোর, মানে পাঠের অগ্রগতি, খতম প্ল্যানের icon ওদের নিজের নামেই Quranix icon.woff2 ফাইলে আছে, ওইখান থেকে নাম মিলাইয়া বসাতে হবে।
    - **বিস্তারিত:** font file: assets/fonts/quranix-icons.woff2। "পাঠের অগ্রগতি", "খতম প্ল্যান" আর "কিউবাজ" নামের সাথে মিল রেখে সেখান থেকে icon নিতে হবে। কোনো নামে icon না পেলে কাছাকাছি একটা প্রস্তাব করবে।

### আমার সংরক্ষণ

- **Task 24** কিউবুক

    * ট্যাগ: PDF, লেখা
    - **বিস্তারিত:** লাইব্রেরি পেজের "আমার সংরক্ষণ" অংশে "কিউবুক" card-এর লেখার নিচে দুইটা ছোট tag থাকবে: PDF, লেখা।
- **Task 25** সংরক্ষিত

    * ট্যাগ:  মুখস্থ , হাইলাইট
    - **বিস্তারিত:** একই অংশে "সংরক্ষিত" card-এ tag থাকবে: মুখস্থ, হাইলাইট।

### লাইব্রেরির সমস্যা

- **Task 26** বই/file reader-এ search box চালু করলে search box বাম দিকে সরে থাকে, ঠিক alignment-এ বসে না। Search box-এর position/alignment fix করতে হবে।
    - **বিস্তারিত:** কিউবুকে কোনো ফাইল খুলে search চালু করলে search box পর্দার মাঝ বরাবর, দুই পাশে সমান ফাঁক রেখে বসবে।
- **Task 27** সূচি (TOC) list-এর alignment ঠিক নাই। Heading level অনুযায়ী indent/alignment consistent করতে হবে।
    - **বিস্তারিত:** কিউবুক reader-এর সূচি শিটে একই স্তরের heading একই জায়গা থেকে শুরু হবে, উপ-heading এক ধাপ করে ভিতরে যাবে। এটা রিডার পেজের সূচি task-এর সাথে একসাথে করবে।

## কিউবাজ পেজ / Qubaz Page

- **Task 29** ফোল্ডার নিচে আলাদা section হিসেবে থাকবে না। Header-এর নিচে তিনটা মিলে এক সারিতে Tab হবে: "নোট", "ফ্ল্যাশকার্ড", "ফোল্ডার"।
    - **বিস্তারিত:** header-এর নিচে এক সারিতে তিনটা সমান tab: নোট, ফ্ল্যাশকার্ড, ফোল্ডার। যে tab চাপা হবে শুধু তার জিনিস নিচে দেখাবে; "নতুন ফোল্ডার" বাটন ফোল্ডার tab-এ থাকবে।

## নামাজ পেজ: সময় ট্যাব / Namaz Page: Time Tab

- **Task 30** Prayer Time List Row-এর Notification Icon-গুলো গরীব লাগতাছে, বদলাতে হবে।
    - **স্পষ্ট:** চালু থাকলে ভরাট ঘণ্টা, বন্ধ থাকলে কাটা দাগওয়ালা হালকা ঘণ্টা, ছোট গোল button-এর ভিতরে।
    - **বিস্তারিত:** নামাজ পেজের "সময়" ট্যাবে প্রতি ওয়াক্তের সারির notification বাটন। চালু আর বন্ধ এক নজরে আলাদা বোঝা যাবে; চাপলে কাজ আগের মতোই হবে।
- **Task 31** সূর্যোদয় Row-এর chip/card আর icon অন্যগুলোর সমান size হবে।
    - **বিস্তারিত:** ওয়াক্তের তালিকায় সূর্যোদয়ের সারি, icon আর chip অন্য সারিগুলোর সমান উচ্চতা ও মাপের হবে।

## তাফসির পেজ / Tafsir Page

- **Task 33** Header-এর নিচে আলাদা সাদা Pill-এ Surah ও Ayat Range আছে, যেমন "আল-ওয়াকিয়া · আয়াত ১-১২" আর ডানে ছোট Dropdown Triangle Icon। এই আলাদা Pill-টা ওই জায়গা থেকে সরবে।
    - **রাখবে:** Header-এর মাঝখানের তাফসির নামের Pill Dropdown অক্ষত থাকবে।
    - **বিস্তারিত:** তাফসির পেজের header-এর ঠিক নিচে সূরা ও আয়াতের সীমা দেখানো যে আলাদা pill আছে, সেটা সরবে। সেটা যাবে card-এর ভিতরে (Task 35)।
- **Task 34** Tafsir Card-এর ভিতরে উপরে বামে হালকা নীল Pill-এ আবার তাফসিরের নাম আছে, যেমন "তাফসির ইবনে কাসীর", ডানে Copy Icon ও Share Icon-এর গোল button। ভিতরের এই তাফসির নামের Pill-টা বাদ যাবে।
    - **বিস্তারিত:** তাফসির card-এর ভিতরের তাফসিরের নামের pill সরবে, কারণ নামটা header-এ আছে। Copy ও Share বাটন থাকবে।
- **Task 35** ভিতরের তাফসির নামের Pill-এর জায়গায় Surah ও Ayat Range-এর Pill বসবে, যেমন "আল-ওয়াকিয়া · আয়াত ১-১২"।
    - **বিস্তারিত:** সরানো নামের pill-এর জায়গায় সূরা ও আয়াতের pill বসবে। এখন চাপলে যে বাছাই খোলে, নতুন জায়গাতেও তাই খুলবে।
- **Task 36** এই Pill-টা Card-এর ভিতরে মানানসই size-এ থাকবে, Copy ও Share button-এর সাথে এক লাইনে বসবে, বেশি বড় বা বেশি মটি হবে না, লেখা এক লাইনেই থাকবে।
    - **বিস্তারিত:** ছোট screen-এও pill, Copy আর Share এক সারিতে থাকবে, লেখা দুই লাইনে ভাঙবে না।

### তাফসির সেটিংস

- **Task 37** পাঠ এর মতো অন্য ট্যাগ গুলো বাদ যাবে।
    - **বিস্তারিত:** তাফসির সেটিংস শিটে উপরে "পাঠ" ও এ রকম অন্য যে ট্যাগ বা tab আছে, সেগুলো থাকবে না। সব সেটিং এক তালিকায় দেখাবে।
- **Task 38** সেটিংসে থাকবে: পাঠের আকার, আরামদায়ক লাইন, আরবি দেখাও, অনুবাদ দেখাও পছন্দ মনে রাখো, স্ক্রিন জাগ্রত রাখুন। ফন্ট নির্বাচন বাদ যাবে।
    - **বিস্তারিত:** শিটে থাকবে: পাঠের আকার, আরামদায়ক লাইন, আরবি দেখাও, অনুবাদ দেখাও, পছন্দ মনে রাখো, স্ক্রিন জাগ্রত রাখুন। ফন্ট বাছাইয়ের অংশ থাকবে না।

## অডিও প্লেয়ার / Audio Player

- **Task 39** পুরো Player Page dark navy background, উপরে হালকা নীলচে gradient, নিচের দিকে আরও গাঢ়।
    - **স্পষ্ট:** Page-এ খিলান/মেহরাব আকৃতির outline দাগ থাকবে না; Ring-ই মূল থাকবে।
    - **বিস্তারিত:** সূরা অডিওর পুরো পর্দার player পেজ (Task 39 থেকে Task 46 এই পেজের)। Light ও Dark দুই mode-এই পেজটা গাঢ় নীল থাকবে।
- **Task 40** Header-এ বামে ছোট গোল semi-transparent button-এ Chevron Down Icon, ডানে একই রকম গোল button-এ Moon Icon।
    - **বিস্তারিত:** Chevron চাপলে player পেজ বন্ধ হয়ে আগের পেজে ফিরবে, audio চলতে থাকবে। Moon চাপলে sleep timer শিট (Task 47) খুলবে।
- **Task 41** Header-এর নিচে মাঝখানে তিন লাইন text: প্রথম লাইনে সাদা Bangla text-এ Surah Name ও Ayat Number, যেমন "আলে ইমরান, আয়াত ৩"। দ্বিতীয় লাইনে বড় সোনালি Arabic calligraphy-তে Surah Name, যেমন "سُورَةُ آلِ عِمْرَانَ"। তৃতীয় লাইনে ছোট হালকা ধূসর Bangla text-এ Qari Name, যেমন "সৌদ আশ-শুরাইম"।
    - **বিস্তারিত:** যে আয়াত বাজছে তার সাথে আয়াত নম্বর নিজে বদলাবে; সূরা বা qari বদলালে বাকি দুই লাইনও বদলাবে।
- **Task 42** Text block-এর নিচে page-এর মাঝখানে বড় গোল Ring: পাতলা সোনালি double border, বাইরের দিকে হালকা সোনালি glow, ভিতরে গাঢ় navy fill, Ring-এর ঠিক মাঝখানে বড় সোনালি Arabic text "القرآن"।
    - **বিস্তারিত:** Ring ছোট screen-এও পুরো দেখা যাবে, নিচের seek bar ও বাটন ঢাকবে না।
- **Task 43** মাঝের Ring-এর বাইরে চারপাশ ঘিরে Equalizer Bar থাকবে, Ring-এর গা থেকে বাইরের দিকে ছোট ছোট bar উঠানামা করবে। Equalizer-এর opacity কম থাকবে, যাতে Ring আর ভিতরের text-ই প্রধান থাকে।
    - **স্পষ্ট:** Equalizer audio-র সাথে sync করে নড়বে।
    - **বিস্তারিত:** audio চললে bar-গুলো শব্দের ওঠানামার সাথে নড়বে, থামালে স্থির হবে।
- **Task 44** Ring-এর নিচে Seek Bar: পাতলা horizontal line, বাম দিকের played অংশ সোনালি, বাকিটা হালকা ধূসর, played অংশের শেষে ছোট সোনালি গোল thumb। Seek Bar-এর নিচে বামে current time, ডানে total time, ছোট হালকা ধূসর text-এ, যেমন "০:০১" ও "০:১২"।
    - **বিস্তারিত:** thumb টেনে বা line-এ চাপ দিয়ে audio আগে-পিছে নেওয়া যাবে।
- **Task 45** সবার নিচে Control Row, মাঝখানে সবচেয়ে বড় Play/Pause Button, তার দুই পাশে Previous ও Next Button, সবার বামে Repeat Icon, সবার ডানে Playback Speed Text, যেমন "১×"। Repeat, Previous, Next, Speed সব ছোট সাদা icon/text, কোনো background ছাড়া।
    - **বিস্তারিত:** প্রতিটা বাটনের এখনকার কাজ অক্ষত থাকবে, শুধু সাজ আর জায়গা বদলাবে।
- **Task 46** Play/Pause Button গোল, ভিতরে নীলচে fill, চারপাশে পাতলা সোনালি border ও হালকা glow, মাঝখানে বড় সাদা Pause Icon (চললে) / Play Icon (থামলে)। Button-এর Ring-এর বাইরে চারপাশে ছোট ছোট কাটা দাগ (Tick Marks) থাকবে, ঘড়ির dial-এর দাগের মতো।
    - **বিস্তারিত:** Tick Marks শুধু সাজের জন্য; Play/Pause-এর কাজ আগের মতো।
- **Task 47** Sleep Timer Bottom Sheet: গাঢ় navy sheet, উপরে বামে সাদা text "স্লিপ টাইমার", ডানে ছোট গোল semi-transparent button-এ Close Icon "×"।
    - **বিস্তারিত:** Moon icon চাপলে নিচ থেকে এই শিট উঠবে (Task 47 থেকে Task 52 এই শিটের)। × বা বাইরে চাপলে বন্ধ হবে।
- **Task 48** Sleep Timer Sheet-এর মাঝখানে বড় গোল Timer Ring: পাতলা ধূসর track, তার উপর সোনালি progress arc, arc-এর শেষে বড় সাদা গোল thumb যেটা ধরে ঘুরানো যায়। Ring-এর বাইরে চারপাশে ছোট ছোট কাটা দাগ (Tick Marks) থাকবে, ঘড়ির dial-এর দাগের মতো, প্রতি ৫ দাগে একটা লম্বা দাগ।
    - **বিস্তারিত:** আঙুল বা mouse দিয়ে সাদা thumb ঘুরিয়ে সময় ঠিক করা যাবে।
- **Task 49** Timer Ring-এর মাঝখানে বড় সাদা সংখ্যায় minute, যেমন "৩০", তার নিচে ছোট হালকা text "মিনিট"।
    - **বিস্তারিত:** thumb ঘোরানোর সাথে সাথে মাঝের সংখ্যা বদলাবে।
- **Task 50** Timer Ring ঘুরানোর সময় প্রতি কাটা দাগ পার হইলে ছোট Tick Sound বাজবে।
    - **বিস্তারিত:** এক দাগ থেকে পরের দাগে গেলে একবার ছোট শব্দ; না ঘোরালে কোনো শব্দ নয়।
- **Task 51** Timer Ring-এর নিচে ছোট হালকা text "গোল রেখা ঘুরিয়ে সময় ঠিক করুন"।
    - **বিস্তারিত:** এটা শুধু নির্দেশনার লেখা, চাপলে কিছু হবে না।
- **Task 52** Sheet-এর সবার নিচে পাশাপাশি দুইটা pill button: বামে outline button "সূরা শেষে বন্ধ", ডানে সোনালি fill button গাঢ় text-এ "চালু করুন"।
    - **বিস্তারিত:** "সূরা শেষে বন্ধ" চাপলে চলমান সূরা শেষ হলে audio থামবে। "চালু করুন" চাপলে বাছাই করা মিনিটের timer শুরু হবে। দুইটাতেই শিট বন্ধ হবে।

## অটো স্ক্রল / Auto Scroll

- **Task 53** অটো স্ক্রলের Pill-টা (Chevron Up, Minus, Speed, Plus) বেশি মটি, মানে height বেশি আর ভিতরে ফাঁকা জায়গা বেশি। Pill-এর height কমাইয়া medium size-এর চিকন pill বানাতে হবে, icon/text-গুলো কাছাকাছি বসবে।
    - **বিস্তারিত:** আয়াত পড়ার পেজে অটো স্ক্রল চালু করলে নিচে যে pill আসে সেটা। শুধু মাপ ও ফাঁক বদলাবে; বাটন আঙুলে সহজে চাপা যাবে।

## অ্যাপ ও তথ্য পেজ / App Info Page

- **Task 54** গোপনীয়তা নীতি কিউপেইজে (Qupage) খুলতে হবে, app-এর ভিতরের page design-এ।
    - **রাখবে:** এখন plain HTML file-এর মতো খোলে, app-এর design থাকে না।
    - **স্পষ্ট:** Qupage মানে app বা site-এর ভিতরে যেমন পেজ খোলে, সেই রকম পেজ; আলাদা HTML file খোলার মতো নয়।
    - **বিস্তারিত:** "Quranix অ্যাপ" পেজের "গোপনীয়তা নীতি" সারি চাপলে app-এর header ও design সহ ভিতরের পেজ খুলবে, Back চাপলে ফিরবে। লেখা privacy.html-এরটাই থাকবে; বাইরের link-এর জন্য ওই file মুছবে না।
- **Task 55** "উৎস ও তথ্যসূত্র" Row-ও কিউপেইজে (Qupage) খুলবে, app-এর ভিতরের page design-এ।
    - **স্পষ্ট:** Task 54-এর মতো app-এর ভিতরের পেজ।
    - **বিস্তারিত:** এখন popup-এ খোলে। Task 54-এর মতো পুরো পেজ হিসেবে খুলবে, লেখা একই থাকবে।
- **Task 56** "সমস্যার লগ" Card-এ click করলে ফাইল তৈরি হতেই থাকে, একটার পর একটা ১, ২, ৩ কইরা বাড়ে। এইটা বন্ধ করতে হবে।
    - **বিস্তারিত:** "সমস্যার লগ" সারি বারবার চাপলে বা ফাইল তৈরি চলাকালে একই লগের অনেক কপি যেন না হয়।
- **Task 57** একবার click-এ একটাই লগ ফাইল তৈরি হবে। ফাইল তৈরি হওয়ার সময় Card আবার click করা যাবে না।
    - **বিস্তারিত:** চাপার পর কাজ শেষ না হওয়া পর্যন্ত সারিটা নিষ্ক্রিয় দেখাবে।
- **Task 58** লগ ফাইল তৈরি হইলে একবার Share Prompt আসবে, যাতে ফাইলটা সরাসরি পাঠানো যায়। Cancel করলে prompt বন্ধ, আবার নিজে নিজে আসবে না।
    - **বিস্তারিত:** ফাইল সেভ হওয়ার পর ফোনের share তালিকা একবার খুলবে। যেখানে share করা যায় না (কিছু PC browser), সেখানে শুধু download হবে।
- **Task 59** "অ্যাপ আপডেট" Card-এর কাজ Card-এর উপরেই হবে। Update check বা result আলাদা Popup হিসেবে আসবে না।
    - **বিস্তারিত:** "অ্যাপ আপডেট" সারি শুধু Android APK-তে আছে। "দেখছি", "নতুন ভার্সন আছে" বা "সর্বশেষ ভার্সন" লেখা ওই card-এর ভিতরেই দেখাবে।
- **Task 60** "অ্যাপ আপডেট" Card-এর ডান পাশে Pill Button থাকবে, ওইটা দিয়ে update খোঁজা হবে। Card-এর আগের ডানদিকের Chevron Icon-এর জায়গায় এই Pill Button বসবে।
    - **বিস্তারিত:** pill বাটনে লেখা থাকবে "খুঁজুন"; নতুন ভার্সন পেলে "ডাউনলোড" হবে।
- **Task 61** "অ্যাপ আপডেট" Card-এর বাম পাশে চলমান Version-এর Tag থাকবে, যেমন "v2.51.3"।
    - **বিস্তারিত:** card-এর বামে এখন চালু থাকা ভার্সনটা ছোট tag-এ দেখাবে।
- **Task 62** Version Tag-এ পরপর ৭ বার click করলে Card-এর নিচে আলাদা Developer Card দেখা যাবে, যেখানে Early Access থাকবে। ৭ বার click-এর আগে Developer Card দেখা যাবে না।
    - **স্পষ্ট:** শুধু design বদলাবে, function নয়। ৭ বার click-এ কোনো popup আসবে না; Developer Card নিচে আলাদা item হিসেবে যোগ হবে।
    - **বিস্তারিত:** এখন ৭ বার চাপলে popup খোলে; সেটা বন্ধ হবে। একই পেজে আপডেট card-এর নিচে Developer card দেখাবে, তার Early Access ও Backup-এর কাজ আগের মতো। PWA-তে আপডেট card নেই, তাই সেখানে version লেখায় ৭ বার চাপলে লেখার নিচে card আসবে।

## ব্যবহার নির্দেশিকা পেজ / User Guide Page

- **Task 63** Heading ও Text দুইটাই medium size হবে, বড়ও না ছোটও না।
    - **বিস্তারিত:** মেনুর "ব্যবহার নির্দেশিকা" পেজ। শিরোনাম ও লেখা মাঝারি মাপের, মোবাইলে আরামে পড়া যাবে।
- **Task 64** সাধারণ বর্ণনা লেখা যাবে না, মানে feature নিয়া গদ্য বর্ণনা না।
    - **বিস্তারিত:** লম্বা অনুচ্ছেদ থাকবে না; ছোট ছোট লাইনে কোথায় কী।
- **Task 65** কোথায় কী আছে specific ভাবে সাজাইয়া দিতে হবে: কোন page-এ, কোন জায়গায়, কোন button/card/tab-এ কী পাওয়া যাবে, ওইভাবে।
    - **বিস্তারিত:** ধরন: পেজের নাম → জায়গা → বাটন বা tab → কী হয়। যেমন: নামাজ → সময় → ঘণ্টা icon → ওয়াক্তের নোটিফিকেশন চালু বা বন্ধ।
- **Task 66** যেই feature বা setting-গুলো advanced level-এর, ওইগুলো আলাদা কইরা focus কইরা বর্ণনা করতে হবে, সাধারণগুলার ভিড়ে হারাইয়া যাবে না।
    - **বিস্তারিত:** শেষে "অ্যাডভান্সড" নামে আলাদা অংশ থাকবে। সাধারণ user-এর যা সহজে চোখে পড়ে না (যেমন উন্নত হিসাব সেটিংস, Backup) সেগুলো সেখানে যাবে।

## কিউবুক পেজ / Qubook Page

- **Task 67** Qubook Page-এ File Manager টানার ব্যবস্থা করতে হবে।
    - **স্পষ্ট:** App support করে এমন file-এর জন্য file picker।
    - **বিস্তারিত:** লাইব্রেরির কিউবুক পেজে "ফাইল যোগ" ধরনের বাটন থাকবে। চাপলে ফোনের file picker খুলবে, যেখানে শুধু PDF, EPUB, TXT, MD বাছা যাবে।
- **Task 68** Supported file-গুলো app-এর ভিতরেই দেখা যাবে।
    - **বিস্তারিত:** বাছাই করা ফাইল কিউবুকের তালিকায় যোগ হবে, চাপলে app-এর নিজের reader-এ খুলবে।
- **Task 69** File দেখতে/খুলতে আলাদা করে phone-এর File Manager খুলতে হবে না।
    - **বিস্তারিত:** একবার যোগ করা ফাইল পরে তালিকা থেকেই খুলবে, আবার বাছতে হবে না।
- **Task 70** বিদ্যমান design অক্ষত রেখেই করতে হবে।
    - **বিস্তারিত:** কিউবুক পেজের এখনকার সাজ, রং ও card বদলাবে না; শুধু ফাইল যোগের সুবিধা জুড়বে।

## কিউবুক / রিডার পেজ: সূচি / Qubook Reader Page: TOC

- **Task 71** Sheet-এর ভিতরে TOC Item List-এর item-গুলোর position ঠিক নাই। Heading Level অনুযায়ী indent/alignment consistent না, item-গুলো একেকটা একেক জায়গায় বসে।
    - **বিস্তারিত:** কিউবুকে ফাইল পড়ার সময় সূচি বাটনে যে শিট খোলে। একই স্তরের heading এক লাইনে, উপ-heading সমান ধাপে ভিতরে থাকবে; লম্বা নাম পরের লাইনে গেলেও লেখার শুরু বরাবর থাকবে।
- **Task 72** TOC Item Row-গুলো medium size হবে।
    - **বিস্তারিত:** সূচির সারি খুব মোটা বা চিকন হবে না, আঙুলে সহজে চাপা যাবে।

## কিউবুক / রিডার পেজ: বুকমার্ক / Qubook Reader Page: Bookmark

- **Task 75** Bookmark List Row-এর Delete Button-এ "মুছুন" text-এর আগে delete icon আসবে।
    - **বিস্তারিত:** বুকমার্ক তালিকার প্রতি সারির মুছার বাটনে icon, তার পরে "মুছুন"।
- **Task 76** Bookmark List Row-গুলো medium size হবে।
    - **বিস্তারিত:** সারিগুলো মাঝারি উচ্চতার হবে, এক পর্দায় কয়েকটা দেখা যাবে।
- **Task 77** Bookmark List Row-তে Date Text সামান্য দূরে সরবে, Position Percentage Text-এর সাথে gap বাড়বে।
    - **বিস্তারিত:** সারির তারিখ আর শতাংশ গায়ে গায়ে লেগে থাকবে না।

## কিউবুক / রিডার পেজ / Qubook Reader Page

- **Task 78** প্রতি পিডিএফ এর page-এর মাঝে Color Divider থাকবে, যাতে পৃষ্ঠা শেষ বোঝা যায়।
    - **স্পষ্ট:** যেখানে page ভাগ নেই (যেমন TXT/EPUB), সেখানে A4 size ধরে page গণনা।
    - **বিস্তারিত:** উপর-নিচে পড়ার সময় দুই page-এর মাঝে রঙিন ফিতা দেখা যাবে, Light ও Dark দুই mode-এ।
- **Task 79** Horizontal View আর Vertical View যোগ হবে।
    - **স্পষ্ট:** শুধু PDF-এ।
    - **বিস্তারিত:** reader-এর উপরের মেনুতে বাছাই থাকবে: উপর-নিচে scroll, বা পাশে swipe করে এক page করে। বাছাই মনে থাকবে।
- **Task 80** Overflow Menu Dropdown-এর Font Size Row-তে আকার বাড়ানো/কমানোর icon "A-" / "A+" থাকবে।
    - **বিস্তারিত:** reader-এর তিন-ডট মেনুতে লেখার আকারের সারিতে ছোট করতে "A-", বড় করতে "A+"।
- **Task 81** Font Size Row-এর বাম পাশে নাম থাকবে।
    - **বিস্তারিত:** সারির বামে "লেখার আকার", ডানে দুই বাটন।
- **Task 82** Reader-এ Highlighter যোগ হবে, লেখা select কইরা highlight করা যাবে।
    - **স্পষ্ট:** PDF-এ; color picker সহ সব এক row-তে থাকবে।
    - **বিস্তারিত:** PDF-এ লেখা select করলে নিচে এক সারিতে কয়েকটা রং ও color picker আসবে। রং চাপলে highlight হবে ও ফাইল আবার খুললেও থাকবে। ছবি থেকে scan করা PDF-এ লেখা select হয় না, সেখানে এটা কাজ করবে না।

## কিউবুক / এডিটর পেজ / Qubook Editor Page

- **Task 83** Header-এর Save Button "সেভ" icon সহ থাকবে। এডিট করা ফাইল সেভ করতে গেলে ব্রাউজারের নেটিভ পপআপ আসে। এপ এর ডিজাইন দিতে হবে।
    - **বিস্তারিত:** কিউবুকের লেখা সম্পাদনার পেজ। "সেভ" চাপলে browser-এর নিজের dialog-এর বদলে app-এর design-এর শিট আসবে। কিছু ফোন বা browser ফাইল সেভের নিজের window দেখাতে বাধ্য করে, সেটা বদলানো যায় না।
- **Task 84** Editor চালু করলে Editor Text Area-র চারপাশে Border Box থাকবে না।
    - **বিস্তারিত:** লেখার ঘর পুরো পেজের অংশ মনে হবে, চারপাশে দাগ থাকবে না।
- **Task 86** Editor Toolbar-এর button-গুলো mobile-এ শুধু icon হবে, text label থাকবে না।
    - **বিস্তারিত:** ছোট screen-এ toolbar-এ শুধু icon, যাতে সব বাটন ধরে।
- **Task 87** PC / বড় screen-এ Editor Toolbar-এর button-গুলোতে icon ও নাম দুইটাই থাকবে।
    - **বিস্তারিত:** বড় screen-এ প্রতি বাটনে icon-এর পাশে নাম।

## সাধারণ: শিট / Common: Sheet

- **Task 88** Possible সব Bottom Sheet-এ Sheet Handle / Drag Handle যোগ হবে।
    - **বিস্তারিত:** নিচ থেকে ওঠা সব শিটের উপরে মাঝখানে ছোট দাগ থাকবে; ধরে নিচে টানলে শিট বন্ধ হবে।
- **Task 89** ছোট Dropdown Sheet-এ Sheet Handle আসবে না।
    - **বিস্তারিত:** দুই-চারটা বাছাইয়ের ছোট dropdown শিটে ওই দাগ থাকবে না।

## অ্যাপ সার্চ

- **Task 90** অ্যাপ সার্চ পুরো অ্যাপনির্ভর করতে হবে , নিচের আইটেম গুলো এড করতে হবে যদি না থাকে।

    * কুরআন:  বিষয়, শব্দার্থ, তাফসির
    * দোয়া ও তাসবিহ: দোয়া, তাসবিহ
    * লাইব্রেরি: বই
    * ফিচার:  হিজরি ক্যালেন্ডার, সেটিংসের পেজ
    - **বিস্তারিত:** header-এর সার্চ থেকে তালিকার সব জিনিস খুঁজে পাওয়া যাবে; ফল চাপলে সেই পেজে যাবে। কিছু হয়তো আগে থেকেই আছে, তাই আগে খুঁজে দেখে শুধু যা নেই তা যোগ করতে হবে।

## হেডার ও ফুটার

- **Task 91** স্ক্রলে হেডার-ফুটার হাইড/শো অডিট
* হাইড/শো হবে: হাদিস, মুসহাফ পেইজে টাচ করলে হেডার-ফুটার হাইড শো হবে।
    - **বিস্তারিত:** হাদিস ও মুসহাফ পড়ার পেজে একবার ছুঁলে header-footer লুকাবে, আবার ছুঁলে আসবে। বাটন বা link ছুঁলে লুকাবে না। সূরা ও তাফসিরে scroll-এ লুকানো আগের মতো; অন্য পেজে সব সময় দেখাবে।

## সেটিংস

- **Task 92** অডিও, তাফসির, অনুবাদের কার্ডে ড্রপডাউন থাকবে,
    - **বিস্তারিত:** সেটিংস পেজের অডিও, তাফসির ও অনুবাদ card-এ এখনকার বাছাইটা দেখাবে, চাপলে card থেকেই dropdown খুলে বদলানো যাবে।
- **Task 93** ফন্ট কাস্টমাইজেশন - নমুনা লেখা সেন্টার এলাইন থাকবে, স্ক্রল করলেও দেখা যাবে
    - **বিস্তারিত:** ফন্টের সেটিং পেজে নমুনা লেখা মাঝ বরাবর থাকবে ও উপরে আটকে থাকবে, নিচের অংশ scroll করলেও দেখা যাবে।

## Quranix অ্যাপ

- **Task 94** APK ভার্সনে "অ্যাপ খুলুন" আইটেম বাদ
    - **বিস্তারিত:** Android app-এর ভিতরে "Quranix অ্যাপ" পেজে "অ্যাপ খুলুন" বাটন দেখাবে না; PWA ও browser-এ আগের মতো। কোডে লুকানোর ব্যবস্থা আছে মনে হয়, তাই আগে ফোনে দেখে নিতে হবে।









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

* \[ ] **Task 102** **** সব source, data, style ও asset change শেষ হলে একবারই `npm run update:sizes` চালিয়ে `update.json`-এর প্রকৃত Git blob byte size আপডেট করা।
* \[ ] **Task 103** **** Release-এর আগে full static validation: `npm test` এবং Android bundle validation workflow। কোনো source edit হলে metadata finalization সবশেষে আবার করতে হবে।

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

