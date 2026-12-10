# Reading App Improvements — File-wise Implementation Plan

> Scope: পরিকল্পনা ও কাজের তালিকা। এটি runtime code নয়। বিদ্যমান ফাইলেই কাজ হবে; প্রয়োজন প্রমাণিত না হলে নতুন JS/CSS ফাইল তৈরি করা হবে না। একই ফিচারের দায়িত্ব একাধিক ফাইলে পুনরাবৃত্তি করা যাবে না।

## 1. `js/quran.js` — Quran Reader

**বর্তমান ভিত্তি:** কুরআন পাঠ, আয়াত প্রদর্শন, অনুবাদ/শব্দার্থ/তাফসির সংযোগ, বুকমার্ক/নোট, অডিও ও অটোস্ক্রল-সংক্রান্ত কাজ।

**উন্নয়ন/নতুন কাজ**
- Reading Mode: Normal, Focus, Mushaf ও Study; মোড বদলালে পাঠের অবস্থান অক্ষুণ্ণ রাখা।
- Focus/Zen: পাঠের সময় অপ্রয়োজনীয় নিয়ন্ত্রণ লুকানো; সহজে ফিরিয়ে আনা।
- Reading typography: আরবি ও অনুবাদের আলাদা font size, line-height, spacing ও content width।
- Highlight: আয়াত বা সমর্থিত টেক্সট অংশে রঙিন মার্ক; মার্কের সঙ্গে ঐচ্ছিক নোট।
- Bookmark: একাধিক বুকমার্ক, নাম/রং, নির্দিষ্ট আয়াতে ফিরে যাওয়া।
- Reading history ও last position: সূরা/আয়াত/মুসহাফ পৃষ্ঠা অনুযায়ী পুনরায় শুরু।
- ~~Mushaf pagination: পৃষ্ঠা ধরে পড়া ও দ্রুত পৃষ্ঠা পরিবর্তন; বিদ্যমান Mushaf data ব্যবহার।~~ (বিদ্যমান ১৫-লাইন ডেটা দিয়ে পৃষ্ঠা নেভিগেশন চালু)
- Audio: playback speed, নির্দিষ্ট আয়াত-রেঞ্জ repeat, repeat count, queue/resume এবং অডিও-আয়াত sync।
- হিফজে সহায়ক repeat workflow; আলাদা অডিও ইঞ্জিন নয়, বিদ্যমান প্লেয়ার সম্প্রসারণ।

## 2. `js/core.js` — Shared Navigation, Search ও App Services

**বর্তমান ভিত্তি:** গ্লোবাল নেভিগেশন/সার্চ, সাধারণ অ্যাপ-স্তরের আচরণ এবং PWA-সংযুক্ত কিছু পরিষেবা।

**উন্নয়ন/নতুন কাজ**
- Unified search: বাংলা/আরবি/ইংরেজি; কুরআন, হাদিস, দোয়া ও ডিকশনারি ফল আলাদা গ্রুপে।
- Search history, recent/favorite query এবং ফলাফলে প্রসঙ্গসহ আগের/পরের আয়াত।
- Reading navigation history: একাধিক পূর্ববর্তী পাঠ-অবস্থানে ফিরে যাওয়া।
- Shared reading-position ও progress service; পেজভেদে আলাদা UI নয়, একই সংরক্ষণ নিয়ম।
- Keyboard/accessibility navigation এবং reduced-motion পছন্দের shared support।
- ~~Tap to Toggle Controls (মুসহাফ): পৃষ্ঠায় ট্যাপ করে নিয়ন্ত্রণ লুকানো/দেখানো।~~
- Tap to Toggle Controls (অন্যান্য পেজ): একই shared আচরণ পরে যুক্ত করতে হবে।

## 3. `js/apps.js` — My Space, Study, Progress ও Personal Data

**বর্তমান ভিত্তি:** অ্যাপের বিভিন্ন অতিরিক্ত পেজ/টুল, ট্র্যাকার এবং ব্যক্তিগত ডেটা/ব্যাকআপ-সংক্রান্ত কার্যক্রম।

**উন্নয়ন/নতুন কাজ**
- My Space: Bookmarks, Highlights, Notes, Favorites, Reading History ও Study Collections-এর একক প্রবেশদ্বার।
- Study Collections: ব্যবহারকারীর তৈরি বিষয়ভিত্তিক সংগ্রহে আয়াত/হাদিস/দোয়া/নোট যোগ।
- Reading progress: দৈনিক/সাপ্তাহিক পাঠ, সূরা/পারা অগ্রগতি ও ধারাবাহিকতার সারাংশ।
- Reading plan: দৈনিক/সাপ্তাহিক লক্ষ্য ও অগ্রগতি।
- Flashcards ও spaced revision: আরবি শব্দ, আয়াত/অর্থ এবং হিফজ পুনরালোচনা।
- ব্যক্তিগত ডেটার backup/restore-এ নতুন data type যুক্ত করা; schema/version validation বজায় রাখা।
- ডেটা সংরক্ষণ IndexedDB-তে নেওয়ার প্রয়োজন হলে একবারে পরিকল্পিত migration; বিদ্যমান localStorage key ভেঙে না ফেলা।

## 4. `css/features.css` — Reading ও Feature UI

- Reading Mode/Focus Mode-এর layout ও responsive আচরণ।
- Highlight color, note indicator, bookmark state ও study collection UI।
- Reader, audio controls এবং progress component-এর mobile/tablet/desktop layout।
- বিদ্যমান CSS rule সম্পাদনা; অকারণে override বা duplicate rule নয়।

## 5. `css/settings.css` — Reading Preferences

- আলাদা Arabic/translation typography controls।
- Reading width, line-height, paragraph spacing ও focus preference।
- Audio preferences ও reading preferences-এর পৃথক grouping।
- Light/Dark/System theme-এর সঙ্গে contrast ও accessibility settings সামঞ্জস্য।

## 6. `index.html` — App Shell ও Page Structure

- Home-এ Continue Reading, সাম্প্রতিক পাঠ ও সংক্ষিপ্ত progress summary; ব্যবহারকারী চাইলে কার্ড লুকাতে/সাজাতে পারবেন।
- My Space এবং Reader/Library-তে প্রবেশের প্রয়োজনীয় markup।
- Header/Footer-এ একই action পুনরাবৃত্তি নয়; page-specific দায়িত্ব বজায় রাখা।
- EPUB বা অন্য নতুন reader যোগের আগে UI entry point ও file-import flow নির্ধারণ।

## 7. `data/` — Content ও Reference Data

- Study/Flashcard-এর জন্য প্রয়োজনীয় শব্দার্থ বা রেফারেন্স ডেটা যাচাই করে পুনর্ব্যবহার।
- Cross-reference ও topic link কেবল যাচাইকৃত রেফারেন্স থেকে।
- নতুন data file কেবল বিদ্যমান data structure-এ রাখা সম্ভব না হলে; একই তথ্য JS ও JSON-এ নকল নয়।
- তাফসির/হাদিসের মূল ডেটা অপ্রয়োজনে UI implementation-এর মধ্যে রাখা যাবে না।

## 8. `manifest.json` — Install Experience

- প্রয়োজন প্রমাণিত হলে Library/Continue Reading-এর app shortcut।
- File handling কেবল বাস্তবায়িত ও পরীক্ষিত file type-এর জন্য।
- অপ্রয়োজনীয় screenshot, shortcut বা capability ঘোষণা নয়।

## 9. `sw.js` — Offline ও Cache

**সবশেষে পরিবর্তন করতে হবে।**
- নতুন runtime asset/data যোগ হলে তবেই cache list/version আপডেট।
- Offline reading, update lifecycle ও stale cache আচরণ পরীক্ষা।
- কাজের মাঝখানে বা প্রতিটি ছোট পরিবর্তনে cache version বদলানো যাবে না।

## 10. Reader Library — ভবিষ্যৎ সম্প্রসারণ

- বিদ্যমান Document Viewer/Simple Editor-এ PDF, TXT ও MD পড়ার অভিজ্ঞতা সম্পূর্ণ করা।
- EPUB Reader ও Audio Book পরবর্তী পর্যায়; আগে file import, progress, bookmark ও offline behavior-এর নকশা স্থির করা।
- Document-specific bookmark/note একই Personal Data model ব্যবহার করবে।
- নতুন `js/library-reader.js` বা আলাদা reader module এখনই তৈরি নয়; `js/apps.js`/বর্তমান viewer-এর দায়িত্ব ও আকার দেখে প্রয়োজন হলে পরে সিদ্ধান্ত।

## Implementation Order

1. Reader foundation: reading modes, typography, bookmark/highlight/note, history।
2. Audio ও Mushaf navigation উন্নয়ন।
3. Shared search/navigation এবং My Space।
4. Reading progress, plan, collections ও revision tools।
5. Document Library/EPUB এবং accessibility polish।
6. সবশেষে `manifest.json` ও `sw.js` যাচাই/আপডেট।

## Acceptance Checks

- Offline অবস্থায় মূল পাঠ ও সংরক্ষিত ব্যক্তিগত ডেটা ব্যবহারযোগ্য।
- Reload/পেজ বদলের পর পাঠের অবস্থান ও user data অক্ষুণ্ণ।
- Backup/restore-এ নতুন data type সঠিকভাবে round-trip করে।
- একই action Header/Footer বা একাধিক manager-এ duplicate নয়।
- Mobile, tablet ও desktop-এ keyboard/screen-reader সহ ব্যবহারযোগ্য।
- Cache কেবল প্রয়োজনীয় asset-এর জন্য আপডেট; অপ্রাসঙ্গিক runtime file পরিবর্তন নয়।

## Status

**সম্পন্ন (কোডে যুক্ত; ব্রাউজার যাচাই বাকি):**
- ~~মুসহাফে ট্যাপ করে কন্ট্রোল লুকানো/দেখানো।~~
- ~~মুসহাফ পৃষ্ঠা ভিউপোর্টের উপলভ্য জায়গায় অনুপাত বজায় রেখে ফিট করা।~~
- ~~মুসহাফ খোলা থাকলে মূল অ্যাপের হেডার ও ফুটার লুকানো।~~
- ~~মুসহাফ লাইনের উল্লম্ব ক্লিপিং কমাতে line-height ও overflow সমন্বয়।~~

**পরিকল্পিত:** বাকি প্রস্তাবগুলো বাস্তবায়ন ও যাচাই না হওয়া পর্যন্ত অসম্পন্ন থাকবে।
