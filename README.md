# Quranix | বাংলা কুরআন

বাংলা কুরআন পড়া, শোনা ও আমল ট্র্যাক করার একটি web app / PWA। প্রকল্পের লক্ষ্য offline-first ব্যবহার, বিনামূল্যে মূল ফিচার এবং বিনামূল্যের hosting বজায় রাখা.

## Development plan

* [Implementation Roadmap \& Structure Map](docs/IMPLEMENTATION-ROADMAP.md)

## প্রধান ফিচার

* কুরআন পড়া, সূরা/পারা browsing ও reader
* অনুবাদ, তাফসির, শব্দে-শব্দে, তাজউইদ ও হিফজ-সংক্রান্ত সুবিধা
* অডিও তেলাওয়াত ও offline audio
* দোয়া, তাসবিহ, হাদিস ও ৯৯ নাম
* নামাজের সময়, কিবলা ও নামাজ শিক্ষা
* হিজরি/রমজান, খতম ও Tracker
* Dictionary, Topics, Download Manager ও Backup/Restore

## Repository Structure \& File Map

|Path|দায়িত্ব|
|-|-|
|`index.html`|App shell, page containers, header/footer, CSS links ও script loading order|
|`css/settings.css`|Settings, theme selection, settings popup ও সংশ্লিষ্ট styles|
|`css/features.css`|Quran reader, tools, page components ও responsive feature styles|
|`js/quran.js`|Merged Quran UI layer: reader, Surah/Juz, ayah cards, audio UI, topics, dictionary, Hadith views, notes/bookmarks ও 99 Names cards|
|`js/core.js`|Shared picker, navigation, dialogs, grid/More menu ও core app behavior|
|`js/apps.js`|Settings, backup/restore, Help/Donate, Prayer, Dua, Tasbih, Ramadan, Tracker, PWA ও অন্যান্য app features|
|`quran-data.js`|Main Quran text/data|
|`data/topics-dictionary.js`|Topics এবং 150-word dictionary data|
|`data/district.js`|District/upazila data, coordinates ও district image mapping|
|`data/hadith.js`|Hadith local chunk loader ও copy/share behavior|
|`data/hadith/`|Hadith books/chapter datasets|
|`data/districts/`|জেলার ছবি; কোন জেলার কোন ছবি তা `data/district.js`-এ নির্ধারিত|
|`audio/surah-audio-manifest.json`|পূর্ণ সূরা অডিওর manifest; `sw.js`-এর core asset|
|`themes.json`|Built-in ও seasonal theme catalog|
|`manifest.json`|PWA name, display settings ও install metadata|
|`sw.js`|Service Worker, core/optional asset cache, cache cleanup ও offline fetch behavior|
|`fonts/`, `icons/`|Font, icon-font, favicon ও PWA icon assets|
|`demos/qx-tafsir-ui/`|Tafsir UI demo; main app integration নয়|

### CSS loading order

`index.html`-এ বর্তমানে:

1. `css/settings.css`
2. `css/features.css`

### JavaScript loading order declared in index.html

1. `quran-data.js`
2. `data/topics-dictionary.js`
3. `data/district.js`
4. `js/quran.js`
5. `data/hadith.js`
6. `js/core.js`
7. `js/apps.js`



## Data \& content sources

* **Offline translation:** মুহিউদ্দীন খান; `quran-data.js`-এ bundled।
* **Online translation:** ডঃ আবু বকর মুহাম্মাদ যাকারিয়া; QuranEnc থেকে আসে। QuranEnc-এর terms অনুযায়ী source attribution বজায় রাখতে হবে।
* **Topics ও word roots:** Quranic Arabic Corpus (Morphology v0.4)।
* **Fonts:** প্রতিটি font-এর license `docs/licence/third-party/fonts/`-এ রাখা আছে।

## Development rules

* কোনো পরিবর্তনের আগে বর্তমান source, function, selector, event ও data dependency যাচাই করুন।
* Existing function বা CSS selector-এর duplicate তৈরি করবেন না।
* CSS-এ `!important` বা নতুন override স্তূপ করবেন না; existing rule সম্পাদনা করুন।
* `\[NAME] start/end` marker, CSS rule order ও JavaScript load order অকারণে পরিবর্তন করবেন না।
* Feature-এর বাইরে unrelated code পরিবর্তন করবেন না।
* সব source, data, style ও asset পরিবর্তন শেষ হওয়ার পরেই `sw.js`-এর asset list/cache version update করুন।
* Syntax/static checks এবং বাস্তব browser/device tests আলাদা করে report করুন; যে পরীক্ষা হয়নি, সেটি হয়েছে বলা যাবে না।
* Notification, location, sensor বা device integration user-এর স্পষ্ট permission ছাড়া চালু করা যাবে না।

## Local validation

Browser DevTools-এর Console ও Network panel-এ missing asset, failed request এবং JavaScript error পরীক্ষা করুন। Offline validation করতে Service Worker install/activation এবং cache থেকে app পুনরায় load হচ্ছে কি না যাচাই করুন।

