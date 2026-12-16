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

## Network & Browser Compatibility

Quranix-এর default network policy Wi-Fi-only এবং unknown network-এ fail-closed। তবে browser থেকে Wi-Fi/Ethernet শনাক্ত করার জন্য ব্যবহৃত Network Information API সর্বত্র সমর্থিত নয়; MDN এটিকে limited-availability API হিসেবে চিহ্নিত করেছে। তাই সব browser/OS-এ Wi-Fi-only আচরণ নিশ্চিত করা সম্ভব নয়।

- `navigator.connection` / Network Information API না থাকলে বা `type` অজানা হলে default Wi-Fi mode-এ নতুন Service Worker registration, update check ও download অনুমোদিত হয় না। এতে কিছু browser-এ PWA offline cache প্রথমবার তৈরি নাও হতে পারে এবং update/download বন্ধ থাকতে পারে।
- API যেখানে আছে, সেখানেও browser/OS-এর দেওয়া connection type-ই ব্যবহার করা হয়; এটি hardware-level বা সর্বাবস্থায় নির্ভুল Wi-Fi শনাক্তকরণের নিশ্চয়তা নয়।
- `navigator.onLine === false` হলে download offline হিসেবে block হয়। কিন্তু `true` মানেই Internet reachable—এমন নিশ্চয়তা নেই; এটি browser/OS-এর network heuristic।
- Download Settings-এ ব্যবহারকারী স্পষ্টভাবে Mobile Data বা Ask Every Time নির্বাচন করলে সেই অনুমোদিত download path আলাদা। Default setting Wi-Fi-only-ই থাকে।
- Supported browser/version-এর নির্দিষ্ট তালিকা এখনো স্থির করা হয়নি; তাই কোনো browser-কে Wi-Fi detection-compatible বলে guarantee করা হচ্ছে না। বাস্তব device/browser acceptance test ছাড়া compatibility pass ঘোষণা করা যাবে না।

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
| `android/` | Capacitor-এর Android প্রজেক্ট (Gradle) |

### `css/`

| Path | ভূমিকা |
|---|---|
| `css/settings.css` | Core layer: font, theme variable, base style, reader ও audio player, custom picker |
| `css/features.css` | Feature layer: tools page, settings panel, theme picker, dashboard editor, download ও support |

### `js/`

| Path | ভূমিকা |
|---|---|
| `js/quran.js` | Quran UI layer: home, সূরা/পারা তালিকা, reader, ayah card, audio, ৯৯ নাম, নোট, বুকমার্ক, topics ও dictionary |
| `js/download-manager.js` | Download Manager-এর UI ও logic |
| `js/core.js` | Core UI: picker, navigation, dialog, grid/More menu, search ও app mode |
| `js/tracker.js` | Tracker-এর সবকিছু: data store (`window.qxTrackerStore`, `localStorage["quranix_tracker"]`, schema v2), UI, home card, পরিসংখ্যান, Iron Will ও backup validator |
| `js/apps.js` | Settings, backup/restore, PWA, নামাজ, দোয়া, তাসবিহ, রমজান ও অন্যান্য feature page |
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

`index.html`-এ JavaScript-এর ক্রম:

1. `quran-data.js`
2. `data/topics-dictionary.js`
3. `data/district.js`
4. `js/quran.js`
5. `js/tafsir.js`
6. `js/download-manager.js`
7. `data/hadith.js`
8. `js/tracker.js`
9. `js/core.js`
10. `js/apps.js`
11. `js/cloud-sync.js`
12. `js/mushaf.js`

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
9. সব পরিবর্তন শেষ হলে `sw.js`-এর cache ভার্সন বাড়ান এবং asset list মেলান।

**ডেটা ফাইলের জন্য**

* `data/topics-dictionary.js`: `QX_TOPICS` ও `QX_DICT150`-এর নাম বদলাবেন না; নতুন topic বা শব্দ শুধু শেষে যোগ করুন (ক্রমই serial)।
* `data/district.js`: জেলার নানান বানান তিন জায়গায় (`BD_DISTRICTS`, `BD_THANAS`, `BD_DISTRICT_IMAGES`) হুবহু এক হতে হবে।
* `quran-data.js`: হাতে এডিট করবেন না।

## Maintenance Notes

* **`css/settings.css`:** `:root` block তিনটা ([FONTS-THEMES]-এ ১, [BASE]-এ ২) ইচ্ছা করেই আলাদা; মাঝখানে `[data-theme]` rule আছে, তাই ক্রম বদলাবেন না। Font-এর `url()` `../fonts/...` ধরে, তাই ফাইল `css/` ফোল্ডারেই থাকতে হবে। Fallback আছে কিন্তু CSS-এ সংজ্ঞা নেই এমন variable: `--qx-muted-color`, `--qx-soft-bg`, `--qx-light-mint-2`, `--qx-top-bar`। Settings panel-এর CSS `css/features.css`-এর `[SETTINGS]` অংশে, এই ফাইলে নয়।
* **`css/features.css`:** `[TOOLS]` তারপর `[SETTINGS]`, এই ক্রম বদলাবেন না। `css/settings.css`-এও আছে এমন ৮টা selector এখানে পরে লোড হয় বলে এই ফাইলের rule জেতে: `.audio-bar .audio-bottom`, `.audio-top-actions button`, `.hadith-item .ar`, `.qx-fa-controls .qx-fa-main-play`, `.qx-fa-row.current`, `.qx-full-audio-page .qx-fa-controls`, `.qx-loc-search input`, `.qx-sec-page .surah-list-heading`। `.hero` দুইবার আছে; মাঝে landscape `@media` থাকায় একসাথে করলে cascade বদলে যায়। সমান specificity-র rule-এর ক্রম বদলাবেন না। `sw.js`-এর `CORE_ASSETS`-এ দুই CSS ফাইলই থাকতে হবে।
* **`js/apps.js`:** `DOMContentLoaded` হ্যান্ডলার এখানে; `js/core.js`-এর পরে লোড হয়, আর এর পরে শুধু `js/mushaf.js` লোড হয়। কিছু block ফাইল লোড হওয়ামাত্র চলে; তাদের ক্রম বদলাবেন না।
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
