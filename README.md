# Quranix | বাংলা কুরআন

বাংলা কুরআন পড়া, শোনা ও আমল ট্র্যাক করার একটি web app (PWA)। প্রকল্পের লক্ষ্য offline-first ব্যবহার, বিনামূল্যে মূল ফিচার এবং বিনামূল্যের hosting বজায় রাখা।

Live: <https://quranix.github.io/>

## Features

* কুরআন পড়া, সূরা/পারা browsing ও reader, মুসহাফ (Indo-Pak ও Madina, ১৫ লাইন)
* অনুবাদ, তাফসির, শব্দে-শব্দে, তাজউইদ ও হিফজ-সংক্রান্ত সুবিধা
* অডিও তেলাওয়াত ও offline audio
* দোয়া, তাসবিহ, হাদিস ও ৯৯ নাম
* নামাজের সময়, কিবলা ও নামাজ শিক্ষা
* হিজরি/রমজান, খতম ও Tracker
* Dictionary, Topics, Download Manager ও Backup/Restore
* Google Account sign-in ও ঐচ্ছিক Cloud Backup/Restore; Google Drive-এর সীমিত `drive.appdata` scope ব্যবহার করে

## Backup & Restore সীমাবদ্ধতা

Local JSON Backup-এ Library-এর বইয়ের তালিকা, বুকমার্ক, নোট, পড়ার অগ্রগতি ও Collection-এর metadata থাকে; কিন্তু Library-তে যোগ করা মূল PDF/EPUB/TXT/Markdown/audio ফাইল বা IndexedDB-তে থাকা file blob থাকে না। তাই অন্য ডিভাইসে এই JSON Restore করলে বইয়ের metadata ফিরলেও মূল ফাইলগুলো আবার Import করতে হবে। একইভাবে Download Manager-এর অডিও, অনুবাদ, তাফসির ও হাদিস প্যাকেজ JSON backup-এর অংশ নয়; প্রয়োজন হলে সেগুলো পুনরায় download করতে হবে।

ভবিষ্যতে Library file backup আলাদা, versioned archive হিসেবে বিবেচনা করা হবে—JSON backup-এর ৫ MB সীমার মধ্যে file blob ঢোকানো হবে না। Archive export/import-এর আগে মোট size ও storage quota যাচাই, schema/version migration এবং import failure হলে partial restore ঠেকানোর ব্যবস্থা নির্ধারণ করতে হবে। এটি বর্তমান feature নয়।

## Network & Browser Compatibility

### Download Manager

Download Manager-এর default network policy **Ask**:

- **Wi-Fi/Ethernet:** কোনো prompt ছাড়াই download হবে।
- **Cellular/Mobile Data:** download শুরুর আগে অনুমতি চাইবে।
- **Unknown network:** network type শনাক্ত না হলে সম্ভাব্য mobile-data খরচের সতর্কতা দিয়ে অনুমতি চাইবে।
- **Offline:** download শুরু হবে না।
- **Wi-Fi-only setting:** শুধু নিশ্চিত Wi-Fi/Ethernet-এ download হবে; Cellular ও Unknown network-এ হবে না।
- **Mobile Data setting:** যেকোনো connected network-এ download হবে।

Browser-এর Network Information API সর্বত্র সমর্থিত নয়। তাই কিছু browser/OS-এ Wi-Fi-ও Unknown হিসেবে শনাক্ত হতে পারে; সে ক্ষেত্রে Ask mode অনুমতি চাইবে। এটি Download Manager-এর নীতি—Service Worker registration-এর শর্ত নয়।

### Service Worker ও app update

- Secure context-এ browser Service Worker সমর্থন করলে registration-এর জন্য Wi-Fi শনাক্ত হওয়া বাধ্যতামূলক নয়।
- App update check-এ পরিচিত Cellular connection শনাক্ত হলে update check থামে এবং Wi-Fi ব্যবহারের বার্তা দেখায়।
- Network type Unknown হলে বর্তমান update checker সেটিকে Cellular হিসেবে ধরে না; ফলে update check চলতে পারে। এটি Download Manager-এর Unknown-network Ask আচরণ থেকে আলাদা।
- `navigator.onLine === false` হলে browser offline হিসেবে চিহ্নিত করে; `true` মানেই Internet reachable—এমন নিশ্চয়তা নয়।

প্রযুক্তিগত সীমাবদ্ধতা: [MDN — Network Information API](https://developer.mozilla.org/en-US/docs/Web/API/Network_Information_API), [MDN — Navigator.connection](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/connection), [MDN — Navigator.onLine](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine)।

## File Map

### Root

| Path | ভূমিকা |
|---|---|
| `index.html` | App shell: page markup, head metadata, boot scripts, CSS link ও script loading order |
| `sw.js` | Service Worker: core ও lazy asset cache, পুরোনো cache পরিষ্কার, offline fetch |
| `manifest.json` | PWA নাম, display সেটিংস ও install metadata |
| `themes.json` | Built-in ও seasonal theme catalog |
| `update.json` | Manual update-এর তথ্য: ভার্সন, পরিবর্তনের তালিকা ও ফাইলের আকার |
| `quran-data.js` | আরবি কুরআন ও বাংলা অনুবাদের মূল ডেটা (একটাই লাইনে, হাতে এডিট করা হয় না) |
| `package.json`, `package-lock.json` | Capacitor (Android) বিল্ডের dependency; `npm run prepare:android` চালালে `www/` বান্ডিল তৈরি হয় |
| `capacitor.config.json` | Capacitor-এর app id (`com.dipu.quranix`) ও web ফোল্ডার (`www`) |

### `scripts/` ও `android/`

| Path | ভূমিকা |
|---|---|
| `scripts/prepare-android-web.mjs` | Android-এর জন্য `www/` বান্ডিল বানায়: `index.html`, `quran-data.js`, `manifest.json`, `sw.js`, `themes.json` এবং `css`, `js`, `data`, `fonts`, `icons`, `images`, `libs` কপি করে। `data/hadith/` ও `data/districts/` বাদ দেয়; `audio/` থেকে শুধু `surah-audio-manifest.json` কপি হয়, অডিও ফাইল নয়। আরও,  IndoPak `.svg.gz` ফ্রেম `.svg` করে খুলে দেয় |
| `scripts/generate-surah-pages.mjs` | সূরার static SEO পেজ (`surah/`) ও `sitemap.xml` বানায়; বাংলা নাম ও পরিচিতি `scripts/surah-intros.json` থেকে নেয়; চালানো: `node scripts/generate-surah-pages.mjs` (শুধু কয়েকটি: `--only=1,2`) |
| `surah/` | জেনারেটরে তৈরি public সূরা পেজ ও `surah.css`; হাতে বদলাবেন না, JSON বদলে আবার জেনারেট করুন; অ্যাপ বা APK-র অংশ নয় |
| `android/` | Capacitor-এর Android প্রজেক্ট (Gradle) |

### `css/`

| Path | ভূমিকা |
|---|---|
| `css/settings.css` | Core layer: font, theme variable, base style, reader ও audio player, custom picker |
| `css/features.css` | Feature layer: tools page, settings panel, theme picker, dashboard editor, download ও support |
| `css/library.css` | Library layer: Library page, file list, reader ও collection-এর style |

### `js/`

| Path | ভূমিকা |
|---|---|
| `js/quran.js` | Quran UI-র প্রথম অংশ: সূরার নাম, ৯৯ নাম, copy/hadith অনুবাদ, নোট/highlight, audio player, auto-scroll |
| `js/quran-reader.js` | Quran UI-র দ্বিতীয় অংশ (`js/quran.js`-এর ঠিক পরে লোড): tafsir, সূরা/পারা তালিকা ও tab, dictionary, reader render, header ও Quran page |
| `js/download-manager.js` | Download Manager-এর UI ও logic |
| `js/error-log.js` | স্থানীয় ত্রুটি লগ; Settings থেকে ফাইল হিসেবে সংরক্ষণ |
| `js/core.js` | Core UI: picker, navigation, dialog, grid/More menu, search ও app mode |
| `js/tracker.js` | Tracker-এর সবকিছু: data store (`window.qxTrackerStore`, `localStorage["quranix_tracker"]`, schema v2), UI, home card, পরিসংখ্যান, Iron Will ও backup validator |
| `js/apps.js` | Settings, backup/restore, PWA, নামাজ, দোয়া, তাসবিহ, রমজান ও অন্যান্য feature page |
| `js/library.js` | Library (IndexedDB, metadata, reader, note, collection) ও search/popup সহায়ক |
| `js/features.js` | PWA, Full-surah audio, Page header, Hifz, Tajweed, Word-by-word, Ayah image card, Khatam planner ও Hijri calendar |
| `js/cloud-sync.js` | Google Account sign-in, Google Drive authorization, manual ও optional automatic Cloud Backup/Restore; `GOOGLE-CLOUD-CONFIG` block-এ public Web OAuth client ID থাকে |
| `js/tafsir.js` | Tafsir page: আলাদা পেজ, group loading ও text rendering |
| `js/mushaf.js` | Mushaf reader: আলাদা renderer ও নিজস্ব style |
| `js/doqx.js` | Document viewer (PDF, TXT, Markdown) ও TXT/Markdown editor; `index.html`-এ নেই, `js/apps.js` দরকারমতো লোড করে |

### `data/`

| Path | ভূমিকা |
|---|---|
| `data/topics-dictionary.js` | বিষয়ভিত্তিক আয়াত (`QX_TOPICS`) ও ১৫০ শব্দের অভিধান (`QX_DICT150`) |
| `data/district.js` | বিভাগ, জেলা, থানা/উপজেলা, স্থানাঙ্ক ও জেলার ছবির তালিকা |
| `data/hadith.js` | ছোট হাদিস সংকলন, হাদিস পেজ ও কুতুবুস সিত্তাহর chunk loader |
| `data/hadith/` | ছয় গ্রন্থের হাদিসের chunk ফাইল (প্রতি গ্রন্থের আলাদা ফোল্ডার) |
| `data/tafsir-groups.js` | তাফসিরের আয়াত-গুচ্ছের সূচি (তাফসিরের লেখা নেই, শুধু কোন আয়াত একসাথে) |
| `data/mushaf-*.json` | মুসহাফের পেজ-লাইন ডেটা ও meta |
| `data/districts/` | জেলার WebP ছবি; কোন জেলার কোন ছবি তা `data/district.js`-এ ঠিক করা; ব্রাউজারে প্রয়োজনমতো lazy-load হয়, Android bundle-এ থাকে না |

### Assets ও docs

| Path | ভূমিকা |
|---|---|
| `audio/` | সূরা অডিও ও `surah-audio-manifest.json` (`sw.js`-এর core asset) |
| `images/` | মুসহাফের পেজ-ফ্রেম ও অলংকরণ (SVG) |
| `libs/` | PDF.js (offline); `js/doqx.js` প্রথমবার PDF খোলার সময় `import()` করে। প্রতিটি অংশের license ফাইল সাথেই আছে |
| `fonts/` | Font ও icon-font ফাইল |
| `icons/` | Favicon ও PWA icon |
| `docs/` | প্রকল্পের নথি, মুসহাফের উৎস ও font license (`docs/licence/`); স্থায়ী নিয়ম, architecture ও development/build নির্দেশিকা `QURANIX-MASTER-DOCUMENT.md`, implementation roadmap ও একমাত্র pending checklist `IMPLEMENTATION-ROADMAP.md` |

## Loading Order

`index.html`-এ CSS-এর ক্রম:

1. `css/settings.css`
2. `css/features.css`
3. `css/library.css`

`index.html`-এ JavaScript-এর ক্রম:

1. `quran-data.js`
2. `data/topics-dictionary.js`
3. `data/district.js`
4. `js/error-log.js`
5. `js/quran.js`
6. `js/quran-reader.js`
7. `js/tafsir.js`
8. `js/download-manager.js`
9. `data/hadith.js`
10. `js/tracker.js`
11. `js/core.js`
12. `js/apps.js`
13. `js/library.js`
14. `js/features.js`
15. `js/cloud-sync.js`
16. `js/mushaf.js`

`js/doqx.js` এই তালিকায় নেই। PDF, TXT বা MD ফাইল খোলার সময় `js/apps.js` (`qxLoadDocs`) এটি লোড করে।

## Data & Content Sources

* **Offline translation:** মুহিউদ্দীন খান, সূত্র alquran.cloud; `quran-data.js`-এ বিল্ট-ইন।
* **Online translation:** ডঃ আবু বকর মুহাম্মাদ যাকারিয়া; QuranEnc থেকে আসে। QuranEnc-এর শর্ত অনুযায়ী সূত্রসহ, কোনো বদল ছাড়া দেখাতে হবে।
* **Topics ও word roots:** Quranic Arabic Corpus (Morphology v0.4)।
* **Mushaf text:** DigitalKhatt; বিস্তারিত `docs/source/MUSHAF-SOURCES.md`-এ।
* **Fonts:** প্রতিটি font-এর license `docs/licence/`-এ রাখা আছে।

## Icon Fonts

* **Material Symbols** (`fonts/material-symbols-rounded*.woff2`): এই তালিকা শুধু রেফারেন্স, কোনো icon লোড করে না। ব্যবহৃত: `add`, `article`, `bedtime`, `calendar_month`, `center_focus_strong`, `chevron_left`, `chevron_right`, `close`, `dashboard_2_edit`, `download`, `explore`, `folder_open`, `format_list_bulleted`, `fullscreen_exit`, `headphones`, `home`, `keyboard_arrow_down`, `menu_book`, `pause`, `play_arrow`, `refresh`, `remove`, `repeat`, `repeat_one`, `search`, `settings`, `share`, `skip_next`, `skip_previous`, `smartphone`, `text_fields`, `tune`, `volume_up`, `volunteer_activism`। নতুন icon ব্যবহারে এলে এই তালিকা হালনাগাদ করুন।
* **Islamic Icons** (`fonts/islamic-icons.ttf`): আলাদা icon font; এর `data-i` কোড Material Symbols-এর নাম নয়।

## Version Management

- `sw.js`-এর `CACHE` constant-এ semantic app version ও cache revision একসঙ্গে থাকে: `quranix-vMAJOR.MINOR.PATCH-rN`।
- Cache করা file বদলালে app version একই রেখে শুধু revision এক ধাপ বাড়ান: `v2.0.390-r8` → `v2.0.390-r9`।
- নতুন app version হলে cache revision অবশ্যই `r1` থেকে শুরু হবে: `v2.0.390-r9` → `v2.0.391-r1`।
- Browser/PWA update popup শুধু app version বাড়লে দেখাবে; শুধু cache revision বাড়লে popup দেখাবে না।
- Android APK update শুধু app version / `versionCode` পরিবর্তন হলে দেখাবে; cache revision Android version-এ যাবে না।
- Android Gradle-এর `versionName` ও integer `versionCode` শুধু semantic app version থেকে তৈরি হবে।
- `update.json`-এর `app_version`-এ শুধু `MAJOR.MINOR.PATCH` থাকবে; cache revision থাকবে না। Validation এটি `sw.js`-এর app version-এর সঙ্গে মিলিয়ে দেখে।
- Workflow artifact name ও release tag-এ version আলাদাভাবে hardcode করবেন না; build/release metadata থেকে derive করতে হবে।

## Edit Rules

**সব ফাইলের জন্য**

1. Code পড়ার মতো ফরম্যাটে রাখুন; minify করবেন না।
2. কোনো rule বা function বদলাতে হলে যেখানে আছে সেখানেই বদলান। পুরোনোটা রেখে একই নামে নতুন যোগ করবেন না।
3. CSS-এ `!important` ব্যবহার করবেন না। সব CSS variable-এর নাম `--qx-` দিয়ে শুরু হবে।
4. `[NAME] start/end` marker, block-এর ক্রম এবং CSS/JavaScript-এর লোড-ক্রম বদলাবেন না। নতুন block যোগ করলে marker দিন। কোন ফাইলে কোন কোন block আছে, তা দেখতে `] start` সার্চ করুন।
5. কোনো function বা `window.*` নাম বদলানোর আগে সব JS ফাইলে (বিশেষ করে `js/apps.js`-এ) খুঁজে দেখুন। বড় ডেটা তালিকা `data/` ফোল্ডারে রাখুন।
6. ফাইলের নামের বড়-ছোট হাতের অক্ষর হুবহু মেলাতে হবে (GitHub Pages case-sensitive)।
7. Feature-এর বাইরের কোড বদলাবেন না। Notification, location বা sensor user-এর স্পষ্ট অনুমতি ছাড়া চালু করা যাবে না।
8. কুরআন ও হাদিসের কনটেন্ট উৎস উল্লেখসহ হতে হবে। উৎস দেখানো যায় না এমন কিছু যোগ করবেন না।
9. Release-এর আগে Version Management section-এর app-version/cache-revision নিয়ম অনুসরণ করুন; `update.json`-এর file size ও asset list validator দিয়ে যাচাই করুন।

**ডেটা ফাইলের জন্য**

* `data/topics-dictionary.js`: `QX_TOPICS` ও `QX_DICT150`-এর নাম বদলাবেন না; নতুন topic বা শব্দ শুধু শেষে যোগ করুন (ক্রমই serial)।
* `data/district.js`: জেলার নানান বানান তিন জায়গায় (`BD_DISTRICTS`, `BD_THANAS`, `BD_DISTRICT_IMAGES`) হুবহু এক হতে হবে।
* `quran-data.js`: হাতে এডিট করবেন না।

## Maintenance Notes

* **`css/settings.css`:** `:root` block তিনটা ([FONTS-THEMES]-এ ১, [BASE]-এ ২) ইচ্ছা করেই আলাদা; মাঝখানে `[data-theme]` rule আছে, তাই ক্রম বদলাবেন না। Font-এর `url()` `../fonts/...` ধরে, তাই ফাইল `css/` ফোল্ডারেই থাকতে হবে। Fallback আছে কিন্তু CSS-এ সংজ্ঞা নেই এমন variable: `--qx-muted-color`, `--qx-soft-bg`, `--qx-light-mint-2`, `--qx-top-bar`। Settings panel-এর CSS `css/features.css`-এর `[SETTINGS]` অংশে, এই ফাইলে নয়।
* **`css/features.css`:** `[TOOLS]` তারপর `[SETTINGS]`, এই ক্রম বদলাবেন না। কিছু selector `css/settings.css`-এও আছে; এই ফাইল পরে লোড হয় বলে সমান specificity-তে এখানকার rule জেতে, তাই বদলানোর আগে দুই ফাইলেই খুঁজুন। `.hero` দুইবার আছে; মাঝে landscape `@media` থাকায় একসাথে করলে cascade বদলে যায়। সমান specificity-র rule-এর ক্রম বদলাবেন না। `sw.js`-এর `CORE_ASSETS`-এ দুই CSS ফাইলই থাকতে হবে।
* **Breakpoint:** শুধু এই মান চলবে: `max-width` ৩৬০, ৪২০, ৫৯৯; `min-width` ৬০০, ৯০০ ও ১২০০ (মাউসওয়ালা PC সাইডবার); `max-height` ৪৮০ (landscape)। `js/core.js`-এর `(max-width: 899px)` CSS-এর `min-width:900px`-এর সঙ্গে মেলে। নতুন মান যোগ করবেন না, এগুলোর একটা বেছে নিন।
* **`js/apps.js`:** `DOMContentLoaded` হ্যান্ডলার এখানে; `js/core.js`-এর পরে লোড হয়, আর এর পরে `js/library.js`, `js/features.js`, `js/cloud-sync.js` ও `js/mushaf.js` লোড হয়। কিছু block ফাইল লোড হওয়ামাত্র চলে; তাদের ক্রম বদলাবেন না।
* **`js/download-manager.js` ও `js/mushaf.js`:** দুটো ফাইলই নিজের CSS JS থেকে `<style>` হিসেবে বসায়, `css/` ফোল্ডারে নয়। `js/mushaf.js`-এর CSS-এ একই selector একাধিকবার আছে (পরের ব্লক আগেরটাকে override করে); এই ফাইলে নতুন rule যোগ না করে আগের rule edit করুন।
* **`js/doqx.js`:** শুধু `window.QXDoc` প্রকাশ করে: `open({ file, handle, kind, library })`, `kinds`, `hasUnsaved()`, `version`; বাকি সব একটা IIFE-র ভেতরে। CSS শুধু `[DOQX-STYLES]`-এ থাকে, `<head>`-এ একবার বসে, `!important` নয়। Markdown শুধু DOM node ও `textContent` দিয়ে বানানো হয়; এই ফাইলে `innerHTML` ব্যবহার করবেন না। অফলাইনে প্রথমবার PDF খুলতে হলে `libs/`-এর ফাইলগুলো `sw.js`-এর asset তালিকায় থাকতে হবে।
* **`data/hadith.js`:** ছোট সংকলনের package key: `nawawi`, `qudsi`, `short`, `masnun`, `shamail`। এর অনুবাদ-সেটিং function (`qxOpenHadithDisplaySettings`, `qxApplyHadithDisplay`) থাকে `js/quran.js`-এর `[CUSTOM-COPY + HADITH-TRANSLATION]` block-এ।
* **`data/topics-dictionary.js`:** `QX_TOPICS`-এর ক্রমই serial; `QX_DICT150`-এর প্রতি সারিতে ৮টা আইটেম।
* **`data/tafsir-groups.js`:** `"a-b"` = a থেকে b একটাই গুচ্ছ, `"a~b"` = প্রতিটা আয়াত আলাদা অংশ, `"a"` = একটা আয়াত। উৎস: spa5k/tafsir_api v1.2.3।

## Validation

* Syntax/static check এবং বাস্তব browser/device test আলাদা করে report করুন; যে পরীক্ষা হয়নি, তা হয়েছে বলা যাবে না।
* Browser DevTools-এর Console ও Network panel-এ missing asset, failed request ও JavaScript error দেখুন।
* Offline যাচাইয়ে Service Worker install/activation হয়েছে কি না এবং cache থেকে app আবার load হচ্ছে কি না দেখুন।

## License

GPL-3.0; বিস্তারিত `LICENSE` ফাইলে।
