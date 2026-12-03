# Quranix — সংক্ষিপ্ত Feature Map

এই ফাইলটি কোন ফাইলে কোন ধরনের কাজ থাকে, দ্রুত খুঁজে পাওয়ার জন্য। এটি বর্তমান `index.html`-এর asset loading এবং সংশ্লিষ্ট ফাইলের header/comment দেখে তৈরি।

## মূল কাঠামো

| ফাইল | দায়িত্ব / কী খুঁজবেন |
|---|---|
| `index.html` | অ্যাপের মূল HTML shell; CSS ও JavaScript ফাইলের লোডিং অর্ডার; মূল UI container। |
| `quran-data.js` | বিল্ট-ইন কুরআন ডেটা—আরবি আয়াত ও অন্তর্ভুক্ত বাংলা অনুবাদ। বড় ফাইল; প্রয়োজন ছাড়া সরাসরি সম্পাদনা নয়। |
| `manifest.json` | PWA নাম, আইকন, theme/background ও ইনস্টল-সংক্রান্ত metadata। |
| `sw.js` | Service Worker; offline cache ও app asset cache version। অন্য সব ফাইলের কাজ শেষ হলে এটি সর্বশেষে আপডেট করতে হবে। |

## CSS — ডিজাইন ও লেআউট

| ফাইল | দায়িত্ব / কী খুঁজবেন |
|---|---|
| `css/fonts-themes.css` | Font-face, ফন্টের সংজ্ঞা, theme/color variables এবং theme-ভিত্তিক মূল style। |
| `css/base.css` | সাধারণ layout, header/footer, navigation, button ও shared/base components। |
| `css/txt-audio.css` | কুরআন reader, আয়াত, সূরা ব্যানার, তাফসির, শব্দে-শব্দে অনুবাদ, তাজউইদ ও audio player-এর style। |
| `css/tools.css` | Home ও feature pages—নামাজ, হিজরি, তাসবিহ, কিবলা, যাকাত, tracker, ৯৯ নাম, দোয়া, হাদিস, topics, dictionary ইত্যাদির style। |
| `css/settings.css` | Settings panel, theme picker, dashboard editor, gestures, downloads/file manager, support/donate popup-এর style। |

## JavaScript — আচরণ ও ফিচার

| ফাইল | দায়িত্ব / কী খুঁজবেন |
|---|---|
| `js/quran-core.js` | কুরআন অংশের core constants, API/data loader, dialogs, offline audio/content database ও package manager। |
| `js/quran-cards.js` | আয়াত card, sheets/menus, audio engine এবং shared helper functions। |
| `js/quran-pages.js` | Tabs, router, page renderers, reader shell এবং Surah/Juz reader; **সূরা ব্যানারের DOM-ও এখানে তৈরি হয়**। |
| `js/app-core.js` | App-level core: navigation, dialogs, More page, saved page এবং prayer/qibla/dua/tasbih-সহ বিভিন্ন app page-এর মূল logic। |
| `js/app-settings.js` | App preferences, themes, back navigation, gestures, backup/restore, Help/Settings modal, More menu ও initialization। |
| `js/app-features.js` | Hifz mode, Khatam planner, ayah image card, tracker, Tajweed, word-by-word, Hijri calendar, PWA install এবং full-surah audio-সহ feature logic। |

## Data ও assets

| Path / ফাইল | দায়িত্ব |
|---|---|
| `data/topics.js` | বিষয়ভিত্তিক আয়াতের ডেটা। |
| `data/dictionary.js` | শব্দার্থ / অভিধানের ডেটা। |
| `data/district.js`, `data/district-images.js` | জেলা/এলাকা-সংক্রান্ত ডেটা ও ছবি-সংক্রান্ত mapping। |
| `data/hadith.js` | হাদিস-সংক্রান্ত ডেটা। |
| `fonts/` | অ্যাপের স্থানীয় font files; লাইসেন্স-সংক্রান্ত ফাইল থাকলে সংশ্লিষ্ট লাইসেন্সও পরীক্ষা করুন। |
| `icons/` | অ্যাপ ও UI-তে ব্যবহৃত icon assets। |

## দ্রুত খুঁজে পাওয়ার নিয়ম

- **সূরা ব্যানারের লেখা/DOM/কোন সূরায় বিসমিল্লাহ দেখাবে:** `js/quran-pages.js`
- **সূরা ব্যানারের অবস্থান, alignment, font ও responsive style:** `css/txt-audio.css`
- **আয়াত card বা audio player-এর logic:** `js/quran-cards.js`
- **হিফজ / তাজউইদ / শব্দে-শব্দে ফিচারের logic:** `js/app-features.js`
- **Settings বা Download Manager-এর logic:** `js/app-settings.js`
- **এসব অংশের visual style:** সংশ্লিষ্ট CSS ফাইল—বিশেষত `css/tools.css` ও `css/settings.css`
- **Offline cache বা asset list:** `sw.js`

## গুরুত্বপূর্ণ

- `index.html`-এ CSS ও JS-এর load order গুরুত্বপূর্ণ; নতুন ফাইল বা dependency যোগ করলে সেটি মিলিয়ে নিতে হবে।
- একই ফিচারের **logic** ও **design** আলাদা ফাইলে থাকতে পারে। পরিবর্তনের আগে দুদিকই খুঁজে দেখুন।
- CSS ফাইলের rule order গুরুত্বপূর্ণ হতে পারে; বিশেষ করে `tools.css` ও `settings.css`-এ অকারণে rule সাজানো বা সরানো যাবে না।
- কোনো পরিবর্তন শেষ হলে, প্রয়োজন হলে cache version বাড়িয়ে `sw.js` **সবশেষে** আপডেট করুন।
- এই mapping সংক্ষিপ্ত নির্দেশিকা; কোনো ফাইলের প্রতিটি function বা selector-এর পূর্ণ তালিকা নয়।
