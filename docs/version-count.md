# Quranix Version Counter Audit — Expanded Inventory

**Audit date:** 2026-12-29  
**Repository:** `quranix/quranix.github.io`  
**Audited ref:** `main` at `d8700869dd33dede86d9d92d6ccbfab1fafe01f2`  
**Baseline app version:** `v2.49.0`; Service Worker cache: `quranix-v2.49.0-r1`.

## Audit scope and limitation

Re-audited the full tracked source tree, HTML menu/navigation, feature modules, settings, Library/My Space renderers, Android native plugins and the current roadmap. Live site access was attempted at `https://quranix.github.io/`, but the site could not be retrieved by the available browser/web access. Therefore the inventory is grounded in the current `main` source and menu wiring; live runtime visibility/behavior is not claimed as tested.

**Counting rule:** Main feature = a distinct user goal/capability. Sub-feature = a named workflow, content mode or tool inside a main feature. Buttons, individual controls, variants and preferences are listed for completeness but are not promoted to main features. Similar functionality is grouped once to avoid duplicate counting.

**Also counted as main features:** a capability with its own workflow counts even when it builds on other features: theme personalization (#41), app settings and accessibility (#42), PWA install and app update (#43), Android native integration (#44) and Mushaf audio sync (#46). The individual options and steps inside them are not counted again.

## Phase 1–2: Full menu/page/tool/settings/Library inventory

The sub-feature column lists the user-visible workflows and supported content/tools evidenced by the code. Settings and variations are visible here but are not independently counted as main features.

| # | Main feature | Where in app | Source evidence | Sub-features / tools / content |
|---:|---|---|---|---|
| 1 | **কুরআন পাঠ ও ব্রাউজিং** | হোম/কুরআন; সূরা তালিকা ও পাঠক | `src/quran/quran-reader.js`; `index.html` | সূরা/পারা/আয়াত ব্রাউজ; সূরা নাম দিয়ে খোঁজা; সূরা-আয়াত Quick Jump; শেষ পড়া থেকে Resume; পড়ার অগ্রগতি বার; বাংলা অনুবাদ নির্বাচন (২টি); ইংরেজি অনুবাদ নির্বাচন (৪টি); আয়াত কপি/শেয়ার; আয়াতের ব্যক্তিগত অ্যাকশন; অটো স্ক্রল |
| 2 | **ডিজিটাল মুসহাফ** | কুরআন পাঠক → মুসহাফ | `src/quran/mushaf.js`; `data/mushaf-*.json` | ইন্দোপাক ও মদিনা সংস্করণ; ১৫-লাইন পৃষ্ঠা; পৃষ্ঠা-আগে/পরে; পৃষ্ঠা নম্বর দিয়ে যাওয়া; সূরা/আয়াত পিকার; পৃষ্ঠা ও সূরা তথ্য; পৃষ্ঠা Header/Footer bar; বড়-লেখা/ফ্রেমবিহীন পাঠ; আয়াত অডিওর সঙ্গে ব্যবহার |
| 3 | **কুরআন সার্চ** | হেডার সার্চ/কুরআন সার্চ | `src/ui/more-menu.js`; `src/ui/search.js` | শব্দ দিয়ে খোঁজা; সূরা-আয়াত নম্বর দিয়ে খোঁজা; বাংলা/আরবি/ইংরেজি সংখ্যা normalize; সার্চ ইতিহাস; ফলাফলে সরাসরি যাওয়া |
| 4 | **তাফসির** | আয়াত → তাফসির | `src/quran/tafsir.js`; `src/quran/tafsir-pages.js` | ইবনে কাসীর; আহসানুল বায়ান; আবু বকর যাকারিয়া; আগের/পরের অংশ; আরবি দেখানো/লুকানো; অনুবাদ দেখানো/লুকানো; লেখা ছোট-বড়; আরামদায়ক লাইন; পছন্দ মনে রাখা; তাফসির অটো-স্ক্রল |
| 5 | **শব্দে-শব্দে অর্থ** | কুরআন পাঠক → শব্দার্থ | `src/quran/word-by-word.js` | শব্দভিত্তিক অনুবাদ; শব্দ নির্বাচন/হাইলাইট; পাঠের মধ্যে শব্দার্থ দেখা |
| 6 | **তাজভিদ কালার** | কুরআন পাঠক → তাজভিদ | `src/quran/tajweed.js` | তাজভিদ রঙ চালু/বন্ধ; গুন্নাহ; ক্বলক্বলাহ; ইখফা; ইদগাম; ইকলাব; মাদ; রঙের লেজেন্ড |
| 7 | **হিফজ/মুখস্থ সহায়তা** | কুরআন পাঠক → হিফজ মোড | `src/quran/hifz.js` | হিফজ মোড চালু/বন্ধ; অনুবাদ/পাঠ আড়াল-প্রকাশ; আয়াত মুখস্থ চিহ্নিত; মুখস্থ অগ্রগতি; সংরক্ষিত মুখস্থ অবস্থা |
| 8 | **বিষয়ভিত্তিক কুরআন অধ্যয়ন** | কুরআন → বিষয় | `src/quran/topics.js`; `data/topics-data.js` | বিষয় খোঁজা; আরবি ধাতু/নম্বর দিয়ে খোঁজা; বিষয় সাজানো (নম্বর/সংখ্যা/জোড়া/বাংলা/গুরুত্ব); সংশ্লিষ্ট আয়াত তালিকা; আয়াত থেকে পাঠকে যাওয়া |
| 9 | **আরবি-বাংলা অভিধান** | কুরআন → শব্দার্থ/Dictionary | `src/quran/dictionary.js`; `data/dictionary-data.js` | বাংলা অর্থ দিয়ে খোঁজা; আরবি শব্দ দিয়ে খোঁজা; শব্দের ধরন; ধাতু; কুরআনে ব্যবহারের সংখ্যা; উদাহরণ আয়াত; আয়াতের বিস্তারিত |
| 10 | **আয়াত অডিও** | আয়াতের Play বোতাম/অডিও বার | `src/quran/ayah-audio.js`; `src/quran/full-player.js` | ৫ জন ক্বারী; Play/Pause; আগের/পরের আয়াত; আয়াত পুনরাবৃত্তি; প্লেব্যাক গতি; নির্দিষ্ট আয়াত-রেঞ্জ রিপিট; স্লিপ টাইমার; ফুল প্লেয়ার; মিনি প্লেয়ার; ফ্লোটিং প্লেয়ার |
| 11 | **সম্পূর্ণ সূরা অডিও** | মেনু → বাংলা কুরআন/ফুল অডিও | `src/quran/surah-audio.js`; `audio/surah-audio-manifest.json` | ১১৪ সূরার তালিকা; জনপ্রিয় সূরা; সম্প্রতি শোনা; আগের/পরের সূরা; ১০ সেকেন্ড পেছনে/সামনে; গতি; রিপিট; স্লিপ টাইমার; আগের অবস্থান থেকে চালানো; Media Session কন্ট্রোল |
| 12 | **অডিও ডাউনলোড ও অফলাইন শোনা** | সূরা পাঠক → ডাউনলোড; Download Manager | `src/library/downloads.js`; `android/.../QuranixAudioDownloadsPlugin.java` | সূরা অডিও ডাউনলোড; ডাউনলোডের অগ্রগতি; pause/cancel/retry; ফাইলের আকার/manifest যাচাই; সংরক্ষিত অডিও থেকে প্লে; অসম্পূর্ণ ফাইল বাতিল |
| 13 | **হাদিস অধ্যয়ন** | প্রধান নেভিগেশন/সার্চ → হাদিস | `src/study/hadith.js`; `data/hadith-data.js` | বুখারি/অন্যান্য বই ও অধ্যায়; ৪০ হাদিস; হাদিসে কুদসি; ছোট হাদিস; মাসনুন দোয়া; শামায়েল; আজকের হাদিস; হাদিস সার্চ/ফিল্টার; সংরক্ষণ/শেয়ার/কপি; মুখস্থ চিহ্ন; তাজভিদ কালার |
| 14 | **দোয়া ও যিকর** | প্রধান নেভিগেশন → দোয়া ও তাসবিহ | `src/prayer-calendar/dua.js` | ঘুম/জাগরণ; খাবার; ঘর/মসজিদ; ইস্তিগফার/যিকর; কুরআনের দোয়া; বিভাগ; দোয়া সার্চ; সূত্র/রেফারেন্স; কপি/শেয়ার/সংরক্ষণ |
| 15 | **আসমাউল হুসনা** | মেনু/দোয়া-অধ্যয়ন → ৯৯ নাম | `src/quran/asma-ul-husna.js` | আল্লাহর নাম ও অর্থ; নামের ব্যাখ্যা; কুরআনের রেফারেন্স; পছন্দের নাম সংরক্ষণ |
| 16 | **নামাজের সময়** | প্রধান নেভিগেশন → নামাজ → সময় | `src/prayer-calendar/prayer-times.js`; `data/district.js` | ফজর/সূর্যোদয়/যোহর/আসর/মাগরিব/এশা; পরবর্তী ওয়াক্ত কাউন্টডাউন; GPS লোকেশন; বিভাগ-জেলা-থানা নির্বাচন; ম্যানুয়াল স্থান/অক্ষাংশ-দ্রাঘিমাংশ; হিসাব পদ্ধতি; টাইমজোন; DST; কাউন্টডাউন টিক শব্দ |
| 17 | **কিবলা কম্পাস** | নামাজ → কিবলা | `src/prayer-calendar/qibla.js` | কিবলার দিক/ডিগ্রি; কাবার দূরত্ব; কম্পাস সেন্সর; সেন্সর অনুমতি; GPS অবস্থান |
| 18 | **নামাজ শিক্ষা** | নামাজ → শিক্ষা | `src/prayer-calendar/prayer-learn.js`; `data/prayer-learn-data.js` | অধ্যায়ভিত্তিক পাঠ; ধাপে ধাপে নির্দেশনা; পূর্ববর্তী/পরবর্তী অধ্যায়; বর্ণনার সূত্র; হাদিসের গ্রেড/মান |
| 19 | **নামাজের অ্যালার্ট** | নামাজ → অ্যালার্ট | `src/prayer-calendar/prayer-times.js`; `src/core/permissions.js` | প্রতি ওয়াক্তের আলাদা অ্যালার্ট; সব অ্যালার্ট চালু/বন্ধ; নোটিফিকেশন অনুমতি; শব্দ/নীরবতা; Android exact-alarm scheduling; পরবর্তী ৩০ দিনের সময়সূচি |
| 20 | **দৈনিক রিমাইন্ডার** | নামাজ/রিমাইন্ডার টুল | `src/prayer-calendar/reminders.js`; `src/core/permissions.js` | সেহরি; ইফতার; কুরআন তিলাওয়াত; দোয়া; যিকর/তাসবিহ; সময়/আগাম নোটিফিকেশন; custom reminder; notification status |
| 21 | **হিজরি ক্যালেন্ডার** | মেনু → হিজরি ক্যালেন্ডার | `src/prayer-calendar/hijri-calendar.js`; `data/hijri-events-data.js` | হিজরি তারিখ; ১২ মাস; ইসলামি দিবস/ইভেন্ট; ইভেন্টের বিস্তারিত; কুরআন-হাদিসভিত্তিক তথ্য/নোট |
| 22 | **ডিজিটাল তাসবিহ** | নামাজ/দোয়া ও তাসবিহ → তাসবিহ | `src/prayer-calendar/tasbih.js` | সুবহানাল্লাহ; আলহামদুলিল্লাহ; আল্লাহু আকবার; নিজের যিকর; লক্ষ্য/চক্র; অসীম গণনা; রিসেট; কম্পন/শব্দ প্রতিক্রিয়া |
| 23 | **আমল ট্র্যাকার** | লাইব্রেরি/ট্র্যাকার | `src/library/tracker.js` | নামাজ; কুরআন; যিকর; রোজা; সকাল/সন্ধ্যার আমল; কাস্টম অভ্যাস যোগ; দৈনিক লক্ষ্য; সাপ্তাহিক/মাসিক হিসাব ও ট্র্যাকার পরিসংখ্যান; অভ্যাসের ধারাবাহিকতা; অগ্রগতির চার্ট; ট্র্যাকার সেটিংস; উদ্‌যাপন; হ্যাপটিক/কম্পন; সপ্তাহ শুরুর দিন নির্বাচন; হোম কার্ডের লক্ষ্য |
| 24 | **খতম প্ল্যানার** | লাইব্রেরি → খতম প্ল্যান | `src/library/khatam-planner.js` | ৩০ দিনের প্ল্যান; রমজানের প্ল্যান; ১ বছরের প্ল্যান; দৈনিক আয়াত লক্ষ্য; বাকি/মিস হওয়া দিন; সময়মতো/পিছিয়ে/সম্পন্ন অবস্থা |
| 25 | **বুকমার্ক ও সংরক্ষিত আইটেম** | লাইব্রেরি → সংরক্ষিত | `src/library/saved.js`; `src/library/my-space.js` | কুরআন বুকমার্ক; হাদিস বুকমার্ক; দোয়া সংরক্ষণ; ফোল্ডার; নতুন ফোল্ডার; রং/লেবেল; মুখস্থ মার্ক; বিস্তারিত/শেয়ার/কপি |
| 26 | **আয়াতের ব্যক্তিগত নোট** | আয়াতের অ্যাকশন; লাইব্রেরি → নোট | `src/quran/ayah-cards.js`; `src/library/my-space.js` | নোট লেখা; সম্পাদনা; সংরক্ষণ; মুছে ফেলা; নোট তালিকা; আয়াতে ফিরে যাওয়া |
| 27 | **আয়াত হাইলাইট** | আয়াতের লং-প্রেস; লাইব্রেরি → হাইলাইট | `src/quran/ayah-cards.js`; `src/library/my-space.js` | হলুদ/সবুজ/নীল/গোলাপি রং; রং দিয়ে ফিল্টার; হাইলাইট তালিকা; আয়াতে ফিরে যাওয়া; মুছে ফেলা |
| 28 | **পাঠের ইতিহাস** | লাইব্রেরি → পাঠের ইতিহাস | `src/library/my-space.js`; `src/navigation/navigation.js` | সূরা ইতিহাস; পারা ইতিহাস; মুসহাফ পৃষ্ঠা ইতিহাস; সাম্প্রতিক পাঠ; নির্দিষ্ট অবস্থানে ফিরে যাওয়া; ইতিহাস মুছে ফেলা |
| 29 | **পাঠের অগ্রগতি ও পরিসংখ্যান** | লাইব্রেরি → অগ্রগতি | `src/library/my-space.js`; `src/library/tracker.js` | পড়া সূরার সংখ্যা; মোট অগ্রগতি শতাংশ; শেষ পড়া অবস্থান; Resume |
| 30 | **স্টাডি কালেকশন** | লাইব্রেরি → স্টাডি কালেকশন | `src/library/my-space.js` | নতুন কালেকশন; নাম দেওয়া; আয়াত যোগ; আয়াত বাদ; কালেকশন মুছে ফেলা; কালেকশন থেকে আয়াত খোলা |
| 31 | **ফ্ল্যাশকার্ড ও রিভিশন** | লাইব্রেরি → ফ্ল্যাশকার্ড | `src/library/my-space.js` | আয়াত থেকে কার্ড তৈরি; পুনরাবৃত্ত কার্ড আটকানো; due review; আজকের রিভিশন সেশন; spaced repetition/interval; উত্তর-পরবর্তী পর্যালোচনা |
| 32 | **ব্যক্তিগত লাইব্রেরি ও ফাইল ম্যানেজমেন্ট** | প্রধান নেভিগেশন → লাইব্রেরি; My Space → বই ও ফাইল | `src/library/library.js`; `src/library/my-space.js` | PDF; EPUB; TXT; Markdown; Audio; ফাইল যোগ/খোলা; ফোল্ডার/কালেকশন; সাম্প্রতিক ফাইল; ফাইলের অগ্রগতি; ফাইল সংরক্ষণ; My Space প্রোফাইল এন্ট্রি |
| 33 | **ডকুমেন্ট রিডার ও টেক্সট এডিটর** | লাইব্রেরি থেকে ফাইল খোলা | `src/study/doqx.js` | PDF পৃষ্ঠা/জুম/সার্চ; EPUB পাঠ; TXT/Markdown পাঠ; Markdown/Text সম্পাদনা; undo/redo; find/replace; ফন্ট সাইজ; টেক্সট নোট; ফাইল শেয়ার/সেভ; লাইব্রেরি অডিও রিডার |
| 34 | **ডাউনলোড ম্যানেজার** | মেনু → ডাউনলোড ম্যানেজার | `src/library/downloads.js` | কুরআন অনুবাদ প্যাকেজ; তাফসির প্যাকেজ; অডিও প্যাকেজ; মুসহাফ প্যাকেজ; ডাউনলোড তালিকা/স্ট্যাটাস; pause/cancel/retry; নেটওয়ার্কভিত্তিক Ask/Auto আচরণ; সংরক্ষিত প্যাকেজ ম্যানেজ |
| 35 | **অফলাইন অ্যাপ ও কনটেন্ট ক্যাশ** | ইনস্টল করা PWA/APK; Offline badge | `sw.js`; `src/core/pwa.js`; `src/library/downloads.js` | অফলাইন app shell; cache version/status; offline indicator; সংরক্ষিত কনটেন্টে প্রবেশ; নেটওয়ার্ক ফিরে এলে update/sync; offline fallback |
| 36 | **লোকাল ব্যাকআপ ও রিস্টোর** | লাইব্রেরি/সেটিংস → ব্যাকআপ ও ডেটা | `src/library/backup-restore.js` | JSON backup export; backup import/restore; restore-এর আগের snapshot; validation; restore rollback; backup date/summary; file download/save |
| 37 | **Google Drive Cloud Sync** | সেটিংস/প্রোফাইল → Cloud Sync | `src/library/cloud-sync.js`; `Android GoogleAuth plugin` | Google sign-in; Drive appDataFolder backup; cloud restore; auto backup; account identity validation; sync status/error handling |
| 38 | **অ্যাপ-জুড়ে সার্চ** | হেডার সার্চ/মেনু → সার্চ | `src/ui/more-menu.js`; `src/ui/search.js` | কুরআন; দোয়া; হাদিস; শব্দার্থ; অন্যান্য app content; সার্চ ফলাফল গ্রুপ; সাম্প্রতিক সার্চ; কীবোর্ড নেভিগেশন |
| 39 | **হোম ড্যাশবোর্ড** | হোম পেজ | `src/home/home.js`; `src/features/app-components.css` | আজকের আয়াত; আজকের হাদিস; দ্রুত অ্যাকশন; নামাজ/দোয়া/লাইব্রেরি/ট্র্যাকার শর্টকাট; বিষয়ভিত্তিক কার্ড/বিভাগ; হিরো কার্ড; ভিজ্যুয়াল প্যাটার্ন |
| 40 | **হোম ড্যাশবোর্ড সাজানো** | হোমে long-press/ড্যাশবোর্ড edit | `src/home/home.js`; `src/home/dashboard-editor.css` | কার্ড/সেকশন দেখানো-লুকানো; ড্র্যাগে ক্রম বদল; ডিফল্টে reset; হোম ও My Space layout preference |
| 41 | **থিম ও ভিজ্যুয়াল পার্সোনালাইজেশন** | সেটিংস → Theme | `src/settings/settings.js`; `src/settings/themes.js` | Light/Dark/System; seasonal/Ramadan/Eid themes; theme image/color; home theme; theme preview/apply; theme expiration/fallback |
| 42 | **অ্যাপ সেটিংস ও অ্যাক্সেসিবিলিটি** | মেনু → সেটিংস; কুরআন সেটিংস | `src/settings/settings.js`; `src/ui/accessibility.js`; `src/styles/base-components.css` | আরবি ফন্ট নির্বাচন; বাংলা ফন্ট নির্বাচন; আরবি/বাংলা লেখা ছোট-বড়; ছোট/মাঝারি/বড় অ্যাপ ভিউ সাইজ; অনুবাদ নির্বাচন; তাফসির নির্বাচন; ভাষা; high contrast; reduced motion; screen-awake preference; ব্যবহার নির্দেশিকা; জেসচার কন্ট্রোল; কাস্টম আইকন ফন্ট |
| 43 | **PWA ইনস্টল ও অ্যাপ আপডেট** | মেনু → Quranix অ্যাপ/আপডেট চেক | `manifest.json`; `sw.js`; `src/core/pwa.js`; `update.json` | Add to Home Screen; standalone install; app open; update check; নতুন cache/app version; install guidance; update prompt |
| 44 | **Android Native Integration** | Android APK; launcher shortcuts; native share/open | `android/app/src/main/java/com/dipu/quranix/`; `AndroidManifest.xml`; `src/core/pwa.js` | Google sign-in; audio download/save; file save/share; SEND/VIEW file intents; PWA File Handler / Open with; local notifications; exact alarms; launcher shortcuts; native update flow |
| 45 | **আয়াতের ছবি তৈরি (ছবি বানাও)** | কুরআন/হাদিসের আয়াতের তিন-ডট অ্যাকশন → ছবি বানাও | `src/quran/ayah-cards.js`; `src/quran/quran-reader.js`; `src/study/hadith.js` | থিম নির্বাচন; ১:১/৪:৫/৯:১৬ অনুপাত; অনুবাদ/রেফারেন্স দেখানো-লুকানো; Canvas প্রিভিউ; ছবি ডাউনলোড/শেয়ার |
| 46 | **মুসহাফ অডিও সিঙ্ক** | ডিজিটাল মুসহাফ + আয়াত অডিও প্লে | `src/quran/mushaf.js`; `src/quran/ayah-audio.js` | চলতি আয়াত অনুসরণ ও হাইলাইট; আয়াতের পৃষ্ঠা বদলালে স্বয়ংক্রিয় পৃষ্ঠা পরিবর্তন; সফট স্লাইড/ফেড ট্রানজিশন; আয়াতে লং-প্রেস করে সেখান থেকে প্লে; পৃষ্ঠার শুরু থেকে অডিও চালানো |
| 47 | **ইসলাহ — ক্লিন-ডে স্ট্রিক** | লাইব্রেরি → ট্র্যাকার → ইসলাহ | `src/library/tracker.js`; `src/styles/tokens.css`; `src/features/secondary.css` | লাইভ দিন-ঘণ্টা-মিনিট-সেকেন্ড টাইমার; লক্ষ্য নির্ধারণ; রিসেট/ল্যাপস রেকর্ড; ক্যালেন্ডারভিত্তিক ইতিহাস; দীর্ঘতম স্ট্রিক; সাপ্তাহিক/মাসিক/ত্রৈমাসিক/ছয় মাস/বার্ষিক রিপোর্ট |
| 48 | **রমজান গাইড** | More/Global Search → রমজান; Ramadan calendar header action | `src/home/home.js` (`QX_SECTIONS.ramadan`, `RAMADAN_ARTICLE`, `qxBuildRamadanCalendar`, `renderSection`); `src/navigation/navigation.js` | রমজান পরিচিতি; কুরআন/হাদিস উদ্ধৃতি ও আমলভিত্তিক কনটেন্ট; রমজান ক্যালেন্ডার; লোকেশনভিত্তিক সেহরি-ইফতারের সময় |
| 49 | **কালিমা অধ্যয়ন** | More/Global Search → কালিমা | `src/home/home.js` (`QX_SECTIONS.kalima`, `KALIMA_DATA`, `renderSection`); `src/navigation/navigation.js` | কালিমার তালিকা; আরবি ও বাংলা অর্থ; সূত্রসহ বিস্তারিত খোলা/বন্ধ |

## Counts

- **Main features: 49.** (আগের ৪৪ + ৩টি অনুরোধকৃত + পূর্ণ route audit-এ পাওয়া আরও ২টি)
- **Sub-features: 345 listed items** (টেবিলের ৪৯টি সারির semicolon-delimited inventory entry; version FEATURE count নয়)।
- Main feature total is deduplicated by distinct user goal/workflow. Islah is separate from Amal Tracker because its clean-day timer, lapse history, goal and reports form a different user workflow. Mushaf audio sync is separately counted because playback-follow, automatic page turns and animated transitions create a distinct synchronized reading mode.
- Ramadan Guide and Kalima Study are also counted: both have populated, navigable routes and dedicated content in src/home/home.js. Hajj, Zakat and Books routes currently render empty placeholders, so they are not counted.

## Main navigation and menu coverage

### Bottom/primary navigation
- **হোম** — `data-m="home"`
- **নামাজ** — `data-m="prayer"`; sub-tabs: সময়, কিবলা, অ্যালার্ট, শিক্ষা
- **কুরআন** — `data-m="quran"`; browse tabs and Quran reader
- **দোয়া ও তাসবিহ** — `data-m="dua"`; Dua and Tasbih
- **লাইব্রেরি** — `data-m="more"`; My Space hub and saved/file/study tools
- Desktop-only **Quranix অ্যাপ** — `data-m="appinfo"`
- App update shortcut — `navUpdate`

### More menu (`index.html`, `src/ui/more-menu.js`)
- বাংলা কুরআন / Full Surah Audio
- হিজরি ক্যালেন্ডার
- ডাউনলোড ম্যানেজার
- Quranix অ্যাপ (PWA install/open; About, Sources, Error Log, Privacy)
- আপডেট চেক
- অ্যাপ শেয়ার
- সহযোগিতা/Donate
- ব্যবহার নির্দেশিকা
- সেটিংস

### Additional popup/tool routes wired in `src/ui/more-menu.js`
- Search; Filter; Translation selector; Reciter selector; Tafsir selector; Font selector; Source/attribution; Khatam planner; Download manager; About; Hadith; PWA/install; App update; Hijri; Word-by-word toggle; Tajweed toggle; Asma-ul-Husna; Tracker.
- Header Quran settings opens Quran-specific preferences.
- Reader controls include Quick Jump, Auto Scroll, Focus Mode and Home shortcut.
- Prayer page includes time, Qibla, alert and learning views.
- My Space pages include Files, Saved, Highlights, Notes, Study Collections, Reading History, Progress, Flashcards, Tracker and Khatam.
- Tracker-এর ভেতরে পৃথক **Islah** workflow: live clean-day timer, goal, history ও report.
- QX_SECTIONS route-এ populated **Ramadan** ও **Kalima** pages আছে; Hajj, Zakat ও Books route বর্তমানে empty placeholder।

## Phase 2: Items deliberately not counted as main features

| Item | Why not a separate main feature |
|---|---|
| Surah/Juz/Ayah navigation, quick jump, resume | Navigation/workflows inside Quran reading |
| Translation editions/languages and Tafsir editions | Content/provider choices inside reading and Tafsir |
| Tajweed rule colors and legend | Display layer of Tajweed |
| Hifz hide/reveal, memorized marker | Modes/actions inside Hifz |
| Audio reciters, speed, repeat, range repeat, sleep timer, mini/full player | Controls/options of the relevant audio feature |
| Audio download progress, retry, pause/cancel | Controls of audio download |
| Hadith books/collections (Nawawi 40, Qudsi, short, Masnun, Shamail) | Content collections inside Hadith |
| Dua categories and individual duas; Hijri months/events | Content entries inside their parent capability |
| Prayer calculation method, city, GPS/manual coordinates, timezone, DST | Configuration of Prayer Times |
| Individual prayer bells and reminder presets | Settings/targets inside Prayer Alerts and Daily Reminders |
| Tasbih phrase choices, target, cycle, vibration | Options of Tasbih |
| Tracker habit types, colors, weekly/monthly views | Sub-options of Tracker |
| Khatam durations and daily targets | Plan templates/options |
| Bookmark folders, colors and labels | Organization options inside Saved Items |
| Four highlight colors and filters | Options inside Highlights |
| File formats (PDF/EPUB/TXT/MD/Audio) | Supported formats of Library/Document Reader |
| Search scopes, filters, history, keyboard navigation | Search modes and controls |
| Individual theme presets, font families, UI density, contrast, language, reduced motion | Options inside #41 and #42; not counted one by one |
| Individual PWA install instructions, update prompt, cache revision | Steps inside #43; not counted one by one |
| About, source/attribution, privacy, help, error log, share and donate | Informational/support/app-management destinations, not study/product capabilities |
| UI components (dialogs, picker, gestures, swipe, back navigation) | Shared interaction infrastructure; not independent end-user capabilities |
| Permission prompts (GPS, notification, motion, file) | Access prerequisites for parent features |

## Hidden/previously missed features confirmed

The earlier 33-feature report undercounted the app. The expanded 44-feature report also missed the items below. This audit explicitly adds or separately identifies:
- Reading History and Reading Progress/Statistics.
- Study Collections and Ayah Flashcards/Spaced Revision.
- Notes and Highlights as distinct user goals from Bookmarks.
- Full Surah Audio as distinct from Ayah Audio; offline Audio Downloads as a distinct workflow.
- Prayer Alerts as distinct from Daily Reminders; Prayer Learning as its own tool.
- Qibla, Asma-ul-Husna, Dua, Tasbih, Khatam Planner and Tracker.
- App-wide search distinct from Quran-specific search.
- Document Reader/Editor distinct from Library file organization.
- Offline app shell/cache distinct from downloaded content packages.
- Home dashboard customization, Cloud Sync and Android native integration.
- Ayah Image Card/ছবি বানাও, Mushaf audio-follow + fade page-turn sync এবং Tracker-এর আলাদা Islah clean-day streak workflow.
- Populated Ramadan Guide ও Kalima Study routes.

## Split/merge decisions — directional operations

**একই data boundary ও একই user goal হলে forward/reverse action একটিই main feature:**
- Local Backup + Restore = **১টি** main feature (#36); JSON export/import, validation ও rollback sub-features.
- Cloud Backup + Restore/Sync = **১টি** main feature (#37); sign-in, upload/download, restore ও auto-sync sub-features.
- Import/Export, Hide/Show এবং Download/Upload—কোনোটির দিকভেদে আলাদা main count হবে না; এগুলো parent workflow-এর sub-feature/control.
- Audio Downloads (#12) এবং Download Manager (#34) আলাদা থাকবে: একটি audio playback-এর offline file workflow, অন্যটি Quran/tafsir/Mushaf content package পরিচালনা করে। এটি direction-based split নয়, scope/workflow-based distinction.
- Notes/Highlights/History/Progress আলাদা থাকবে কেবল তাদের পৃথক user goal ও পৃথক data view থাকার কারণে; একই feature-এর toggle বা reverse action আলাদা হবে না.

## Added or newly identified in this audit

1. ছবি বানাও / Ayah Image Card — src/quran/ayah-cards.js, src/quran/quran-reader.js, src/study/hadith.js.
2. Mushaf Audio Sync — src/quran/mushaf.js, src/quran/ayah-audio.js.
3. Islah clean-day timer — src/library/tracker.js; Amal Tracker থেকে পৃথক UI/workflow.
4. Ramadan Guide — src/home/home.js (QX_SECTIONS.ramadan, RAMADAN_ARTICLE, qxBuildRamadanCalendar).
5. Kalima Study — src/home/home.js (QX_SECTIONS.kalima, KALIMA_DATA).

## Phase 3: Patch counter

## Version history

প্রতিবার version বাড়লে নিচে একটি নতুন সারি যোগ হবে। পুরনো সারি বদলানো বা মোছা হবে না। FEATURE বাড়লে PATCH আগের সংখ্যাই থাকে, PATCH বাড়লে FEATURE আগের সংখ্যাই থাকে।

| Date | Version | ধরন | কী বদলেছে | FEATURE | PATCH |
|---|---|---|---|---:|---:|
| 2026-12-29 | `v2.49.0` | Baseline | অডিট থেকে শুরু; আগের PATCH history **UNKNOWN** | 49 | 0 |
| 2026-12-30 | `v2.50.0` | Feature | Early Access (PWA) | 50 | 0 |

- Main feature যোগ হলে: **FEATURE +1**, PATCH অপরিবর্তিত।
- User-visible fix/correction হলে: **PATCH +1**, FEATURE অপরিবর্তিত।
- Sub-feature বা refactor হলে: semantic version অপরিবর্তিত; শুধু Service Worker cache revision `r +1`।
- APK release ব্যতিক্রম: শুধু sub-feature/refactor নিয়ে নতুন APK ছাড়তে হলে **PATCH +1**, কারণ `versionCode`-এ `r` ধরা হয় না।
- Counter কখনো reset হবে না। এই baseline থেকে নতুন PATCH গণনা শুরু; historical PATCH শূন্য বলে দাবি করা হচ্ছে না।
- Android `versionCode`: `MAJOR × 1,000,000 + FEATURE × 1,000 + PATCH`; যেমন `2.49.0` → `2049000`। এটি semantic version থেকে নির্ণীত—আলাদা `+1` increment rule নয়।


**Historical patch count: UNKNOWN.** Commit count, cache revision, PR count বা build সংখ্যা দিয়ে historical PATCH তৈরি/অনুমান করা হয়নি। এই audit baseline গ্রহণের পর নতুন PATCH counter `0` থেকে শুরু হবে; এটি historical patch total নয়।

The roadmap is a remaining-work checklist and intentionally removes completed work; it is not a cumulative patch ledger. The visible PR/commit/release records do not provide a complete, deduplicated record of every historical user-visible fix, especially after history rewriting. A PR may contain several fixes or mixed feature/maintenance work. Therefore historical patch total remains UNKNOWN; it is not inferred from commits, PRs or cache revisions. The new baseline starts its forward PATCH counter at `0`.

**Confidence:** High that the available records cannot establish a complete cumulative patch count; low confidence in any partial numeric estimate, so none is presented.

## Phase 4: Version proposal

- MAJOR: `2` (fixed by project direction).
- FEATURE: `49` (expanded, deduplicated main-feature inventory).
- PATCH: `0` from the new baseline onward; historical cumulative PATCH remains `UNKNOWN`.
- **Proposed baseline:** `v2.49.0` — starts the new patch counter at zero; does not claim historical patch count was zero.

Do not derive FEATURE/PATCH from previous version components, commit count, PR count or cache revision. Never reset counters.

## Doubt / decisions requiring product-owner confirmation

1. **Mushaf editions:** counted as one feature; confirm whether different Mushaf editions are content options (current assumption) or separately versioned capabilities.
2. **Audio downloads vs Download Manager:** counted separately because one is the audio offline workflow and the other manages multiple content package types; confirm if product policy prefers one combined Downloads capability.
3. **Offline app vs offline content packages:** counted separately because the app shell and user-downloaded Quran/audio/tafsir packages have different workflows.
4. **Notes and Highlights:** counted separately from Bookmarks because they store different user-created data and have separate pages/actions.
5. **Reading History vs Progress:** counted separately because History reopens past locations while Progress aggregates completion/statistics.
6. **Prayer Alerts vs Daily Reminders:** counted separately because prayer-specific per-salah alerts and user reminder schedules have different setup/scheduling behavior.
7. **Global Search vs Quran Search:** counted separately because global search spans Hadith/Dua/dictionary and app content, while Quran search has Quran-specific word and verse-number modes.
8. **Library vs Document Reader/Editor:** counted separately because Library organizes files, while the reader/editor opens and modifies supported content.
9. **PWA/offline vs Android integration:** counted as distinct platform capabilities (decided: the baseline stays at 49).
10. **Live site:** source confirms menu/module wiring, but live runtime visibility could not be checked in this environment.
11. **Empty More routes:** Hajj, Zakat and Books are wired routes but currently show an empty placeholder; excluded from FEATURE until real content/workflow exists.
12. **Custom icon:** custom icon font/rendering is evidenced; no separate user-selectable custom app-icon picker was found, so it remains a presentation sub-feature only.

## Roadmap version-rule note

> **Version format: `vMAJOR.FEATURE.PATCH`.** MAJOR is the product generation. FEATURE is the cumulative number of distinct user-facing capabilities, each counted once. Sub-features, buttons, tabs, content variants, editions, individual settings, individual themes and controls are documented but do not increment FEATURE independently. PATCH is the cumulative number of documented user-visible fixes/corrections, including content/data corrections; never infer it from commits, PRs or cache/build revisions. Refactors, internal code, hosting/cache/build changes and asset optimization without a user-visible fix change neither counter, except that shipping such a change as a new APK increments PATCH. Never reset counters. If historical PATCH evidence is incomplete, report **UNKNOWN**, not a guessed number.
