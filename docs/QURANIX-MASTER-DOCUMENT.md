# Quranix — Project Rules & Architecture

> এই নথিতে Quranix-এর স্থায়ী project rules, architecture এবং development/build/validation reference থাকবে। Pending implementation ও verification checklist থাকবে `docs/IMPLEMENTATION-ROADMAP.md`-এর Part D-তে। Source পরিবর্তনের ইতিহাস Git commit history-তে।

## 1. Project principles

- Quranix offline-first হবে; মূল ব্যবহারযোগ্যতা offline-এ বজায় রাখতে হবে।
- Core features ব্যবহারকারীদের জন্য বিনামূল্যে থাকবে; hosting-ও বিনামূল্যে রাখার লক্ষ্য।
- Mobile-first, responsive ও accessible interface অগ্রাধিকার পাবে।
- Existing source, data flow, selectors, events ও dependencies না দেখে edit নয়।
- Unrequested redesign বা unrelated code change নয়।
- একই feature, setting, route, function বা CSS selector duplicate করা যাবে না।
- !important নয়; duplicate override block নয়; বিদ্যমান rule প্রয়োজনমতো edit করতে হবে।
- [NAME] markers, CSS order ও JavaScript load order অকারণে বদলানো যাবে না।
- Code minify করা যাবে না।
- Permission বা background activity ব্যবহারকারীর স্পষ্ট অনুমতি ছাড়া চালু করা যাবে না।
- Source/data/style/asset change শেষ হওয়ার পরে Service Worker cache/version update করতে হবে।
- Static/syntax check ও বাস্তব browser/device runtime test আলাদা; test না হলে pass দাবি করা যাবে না।
- পৃথক ফাইলের পরিবর্তন পৃথক commit-এ রাখতে হবে।

## 2. Repository

- Repository: quranix/quranix.github.io
- Public site: https://quranix.github.io/
- Production branch: main
- Current source-এর সত্যতা নির্ধারণে GitHub-এর বর্তমান main এবং সংশ্লিষ্ট files inspect করতে হবে। পুরোনো release label বা কথোপকথনের snapshot source truth নয়।

## 3. Navigation architecture

Main navigation-এর পাঁচটি destination:
- **Home:** Dashboard, Global Search ও Grid Navigation।
- **Prayer:** Prayer times, Qibla ও prayer tools।
- **Quran:** Quran browsing, reading ও reader settings।
- **Dua & Tasbih:** Dua browsing/search এবং Tasbih counter।
- **More:** Secondary features, app tools এবং data/settings management।

More page grouping:
- **Islamic Knowledge:** 99 Names, Dictionary, Zakat, Hajj, Books, Ramadan, Kalima।
- **Worship & Personal Tracking:** Khatam, Tracker, Saved।
- **App & Data Management:** Download Manager, Backup & Restore, Settings, Quranix App/Install, Share, Donate, Help।

Navigation behavior:
- Footer-এর পাঁচটি destination-ই থাকবে; secondary feature-এর জন্য নতুন Footer item নয়।
- More-এর child page খোলা থাকলে More active থাকবে।
- Back করলে আগের যৌক্তিক page/context-এ ফিরতে হবে।
- Scroll, selected tab/filter, reader position বা tool state অকারণে reset করা যাবে না।
- Duplicate navigation entry বা conflicting route নয়।

## 4. Header and search ownership

- Home ও More: Global Search এবং Grid Navigation।
- Prayer: Location ও Prayer/Asr Settings।
- Quran: Quran Search ও Reading Settings।
- Dua: Category browsing ও Dua Search।
- Tasbih: Dhikr selection এবং counting sound/vibration।
- Hadith: Page-local Search ও topic/category browsing।
- Ramadan: Calendar এবং Suhoor/Iftar times।
- Tracker: Statistics ও habit/task customization।
- Dictionary: Page-local Word Search ও word-type selection।
- 99 Names: আলাদা dedicated Header control নয়।

Global Search কেবল Home ও More থেকে খোলা হবে। Quran, Dua, Hadith, Dictionary ইত্যাদির search সংশ্লিষ্ট page-এর content-এ সীমাবদ্ধ থাকবে। Global Search-এর layout Qur’an Menu-এর layout অনুসরণ করবে। Prayer, Quran ও Dua/Tasbih header-এ Dark Mode toggle বা Grid Navigation থাকবে না।

## 5. Settings architecture

- Display mode: Light / Dark / System।
- Theme ও color customization, gesture এবং animation settings Main Settings-এর অধীনে।
- Font, Translation, Tafsir ও Audio-এর dedicated settings popup থাকবে।
- Popup-এ প্রয়োজন অনুযায়ী Cancel ও Done action থাকবে।
- Quran Reading Settings হবে reader-specific entry point; Font/Translation/Tafsir/Audio-এর duplicate editable control নয়।
- Prayer, Tasbih ও Tracker-এর settings সংশ্লিষ্ট page-এর দায়িত্বে থাকবে।
- একই preference-এর একটিই source of truth থাকতে হবে।
- Backup/Restore পুরোনো schema support করবে; নতুন field অনুপস্থিত থাকলে পুরোনো backup restore ব্যর্থ করা যাবে না।
- Auto Backup opt-in থাকবে; Google sign-in ও Drive authorization আলাদা ধাপ।

## 6. Shared list and popup behavior

- Shared list core থাকবে; Mobile/Tablet-এ Bottom Sheet এবং Desktop-এ Dropdown।
- Popover ব্যবহার নয়।
- List item ৭টির বেশি হলে search field দেখানো হবে।
- Keyboard navigation, visible focus, ARIA semantics/labels ও screen-reader support থাকতে হবে।
- বাংলা ও ইংরেজি digit—দুই ধরনের সংখ্যার input match করতে হবে।
- Mobile keyboard খোলা থাকলে Bottom Sheet ও active input ব্যবহারযোগ্য থাকতে হবে।

## 7. Offline and storage architecture

- Core app shell ও প্রয়োজনীয় data offline-first হবে।
- Service Worker core assets install-এর সময় cache হয়; lazy assets প্রথম ব্যবহারে cache হয়।
- Full-surah audio আলাদা quranix-full-surah-audio-v1 cache ব্যবহার করে; audio files Android APK-তে bundle করা হয় না। User download আলাদাভাবে পরিচালিত হয়।
- Hadith chapter data data/hadith/<collection>/-এ; Android preparation bundle থেকে এই data বাদ দেয়। Offline use-এর জন্য existing package/download path পরীক্ষা করতে হবে।
- District images data/districts/-এ; Android preparation bundle থেকে বাদ দেয়।
- Indo-Pak Mushaf data/font lazy assets।
- Madina Mushaf data/font user download করলে quranix-content IndexedDB store-এ রাখা হয়।
- Tafsir data flow: cache → local downloaded package → CDN fallback।
- Downloaded package-এ schema/size validation, progress/error handling এবং deletion/re-download path থাকতে হবে।
- Local data, IndexedDB failure, network failure ও offline fallback gracefully handle করতে হবে।

## 8. Source ownership map

| Responsibility | Source |
|---|---|
| App shell, header/footer markup, script loading | index.html |
| Shared theme, typography, base controls | css/settings.css |
| Feature/page presentation | css/features.css |
| Quran reader, ayah UI, reader navigation/audio integration | js/quran.js |
| Mushaf renderer, page navigation, frames/fonts | js/mushaf.js |
| Tafsir page and text rendering | js/tafsir.js |
| Shared navigation/search, Profile and Stats | js/core.js |
| Tracker, app tools, local Backup/Restore | js/apps.js |
| Google sign-in, Drive authorization, Cloud Backup/Restore | js/cloud-sync.js |
| Download queue, offline packages, IndexedDB content store | js/download-manager.js |
| Quran source data | quran-data.js |
| Topics and dictionary | data/topics-dictionary.js |
| Hadith catalog/loader | data/hadith.js |
| Hadith collection chapters and metadata | data/hadith/<collection>/ |
| Tafsir group index | data/tafsir-groups.js |
| Mushaf page data | data/mushaf-indopak-15.json, data/mushaf-madina-15.json |
| PWA metadata and offline cache | manifest.json, update.json, sw.js |
| Themes and local font/icon assets | themes.json, fonts/ |

### CSS loading order

1. css/settings.css
2. css/features.css

### JavaScript loading order

বর্তমান index.html-এ script dependency order:
1. quran-data.js
2. data/topics-dictionary.js
3. data/district.js
4. js/quran.js
5. js/tafsir.js
6. js/download-manager.js
7. data/hadith.js
8. js/core.js
9. js/apps.js
10. js/cloud-sync.js
11. js/mushaf.js

কোনো script move করার আগে current index.html ও dependency inspect করতে হবে।

## 9. Release and validation principles

- manifest.json-এ কেবল বাস্তবে supported shortcut/file handler থাকবে।
- update.json-এ file path, actual byte size, total size ও release notes সঠিক থাকতে হবে।
- Service Worker core assets app startup dependency cover করবে; optional assets lazy থাকবে।
- সব runtime source ও asset change শেষ হওয়ার পরে SW cache/version update হবে।
- Browser, PWA, Android, offline, backup/restore ও permission behavior বাস্তব environment-এ পরীক্ষা করতে হবে।
- Documentation-only edit-এর জন্য Service Worker cache bump প্রয়োজন নেই।

## 10. Documentation ownership

- `QURANIX-MASTER-DOCUMENT.md`: স্থায়ী project rules, architecture, development setup, build ও validation reference।
- `IMPLEMENTATION-ROADMAP.md`: UI/navigation/settings specification, implementation structure map এবং একমাত্র pending work checklist (Part D)।
- `qx-hadith-review.md`: Hadith audit evidence, source references ও record-level review summary।
- `source/`: source/provenance references এবং machine-generated audit inventories (`hadith-*.tsv`)।
- Git commit history: completed source changes-এর ইতিহাস; আলাদা duplicate changelog/task register নয়।

---

# Part B — Development & Release Reference

## Development implementation details

### Service Worker

বর্তমান source:
- Cache: `quranix-v2.0.353`
- Core assets: 27; install-এর সময় required assets যাচাই ও cache হয়।
- Lazy assets: 30; প্রথম ব্যবহারে cache হতে পারে। পরবর্তী SW update-এ আগে cache হওয়া lazy asset-গুলোই conditional request দিয়ে revalidate হয়; আগে cache না হওয়া lazy asset জোর করে download হয় না।
- Full-surah audio cache: `quranix-full-surah-audio-v1`; এটি app cache থেকে আলাদা এবং পুরোনো app cache cleanup-এ সংরক্ষিত থাকে।

Service Worker-এ cache-first fetch path আছে। Manual updater আলাদা `update.json` manifest ও user-triggered installation flow ব্যবহার করে। পুরোনো গাইডের “network-first 4000ms” বর্ণনা বর্তমান implementation-এর জন্য প্রযোজ্য নয়।

PWA update check, update download এবং নতুন Service Worker registration/update Wi-Fi detection gate-এর অধীন। এটি `navigator.connection.type === 'wifi'`-এর ওপর নির্ভরশীল; API unsupported/unknown হলে gate fail-closed করে। তাই কিছু browser-এ Wi-Fi থাকা সত্ত্বেও update/প্রথম registration নাও হতে পারে। এই detection-কে সব browser/OS-এ mobile data exclusion-এর নিশ্চয়তা হিসেবে ধরা যাবে না।

### Large and optional content

- Core Quran data ও app shell source repository-তে থাকে।
- Full-surah audio files APK bundle-এ থাকে না; Android bundle-এ audio manifest কপি হয়।
- Hadith chapter dataset ও district image directory Android web bundle থেকে বাদ দেওয়া হয়; Hadith-এর জন্য local package-store lookup এবং runtime fetch path আছে।
- Indo-Pak Mushaf data/font lazy assets হিসেবে ব্যবহৃত হয়।
- Madina Mushaf text/font online reading-এর জন্য fetch করা যায়; Download Manager দিয়ে ব্যবহারকারী download করলে data/font `quranix-content` IndexedDB-তে রাখা হয়।
- Tafsir text cache/package lookup-এর পর CDN fallback ব্যবহার করে; ayah group index `data/tafsir-groups.js` থেকে আসে।

### Personal data and Cloud Sync

- Local personal data-র একাধিক অংশ localStorage-এ এবং downloaded content IndexedDB-তে থাকে।
- Local JSON Backup/Restore flow `js/apps.js`-এ; import করার আগে target keys snapshot নেওয়া হয় এবং write failure হলে rollback চেষ্টা করা হয়। `qx_mushaf_layout` plain string হিসেবে সংরক্ষিত; backup import-এ JSON quote যোগ করা যাবে না। Mushaf page restore validation-এর upper bound 610; Madina dataset-এর বাস্তব page count 604।
- Google authentication ও Google Drive authorization আলাদা ধাপ।
- Drive scope: `drive.appdata`; access token `js/cloud-sync.js`-এ memory-তে থাকে, persistent local storage-এ নয়।
- Auto-backup preference key: `qx_cloud_auto_backup_v1`। Auto Backup ব্যবহারকারীর opt-in ছাড়া চালু করা যাবে না।
- Android OAuth/native authorization ও cloud backup runtime test আলাদাভাবে করতে হবে; source inspection একা end-to-end success প্রমাণ করে না।

## Android bundle

`scripts/prepare-android-web.mjs`:
1. `www/` output তৈরি করে প্রয়োজনীয় root files ও asset folders কপি করে।
2. Audio থেকে শুধু `surah-audio-manifest.json` কপি করে; audio files নয়।
3. `data/hadith/` এবং `data/districts/` Android web bundle থেকে বাদ দেয়।
4. Compressed Indo-Pak SVG source থাকলে plain SVG তৈরি করে compressed copy সরায়; compressed source না থাকলে আগে থেকে থাকা plain SVG রাখে।

Commands:
```bash
npm run prepare:android
npx cap sync android
```

Android build-এর version values `android/app/build.gradle`-এ। Release করার আগে versionCode/versionName, `index.html`, `sw.js` ও `update.json`-এর version alignment যাচাই করতে হবে।

## Update manifest validation

```bash
npm run validate:update
```

Validator `update.json`-এর schema, duplicate/unsafe/missing path, actual file size, declared total size, Service Worker core asset coverage এবং app/cache/manifest version alignment পরীক্ষা করে। সংশ্লিষ্ট GitHub Actions workflow-ও validation চালায়।

Source বা asset file পরিবর্তনের পরে, release metadata চূড়ান্ত করার একদম শেষ ধাপে `npm run update:sizes` চালিয়ে manifest size refresh করতে হবে; এরপর `npm run validate:update` চালিয়ে schema, path, byte size, total size ও version alignment যাচাই করতে হবে। Pending কাজের ক্রম docs/IMPLEMENTATION-ROADMAP.md-এ রাখা হয়।

এটি static validation; Service Worker install, update interruption, browser offline behavior বা Android runtime test-এর বিকল্প নয়।

## Development workflow rules

1. কাজের আগে বর্তমান `main` branch-এর সংশ্লিষ্ট source ও dependency পড়ুন।
2. নির্দিষ্ট কাজের বাইরে unrelated feature বা behavior বদলাবেন না।
3. CSS-এ `!important` নয়; duplicate override block যোগ না করে existing rule edit করুন।
4. বিদ্যমান `[NAME] start/end` markers অক্ষুণ্ণ রাখুন।
5. CSS rule order ও JavaScript script load order অকারণে বদলাবেন না।
6. Code minify করবেন না; formatting ও readability বজায় রাখুন।
7. নতুন runtime asset হলে `index.html`/loader dependency, `sw.js` এবং Android preparation impact একসঙ্গে যাচাই করুন।
8. সব source/data/style change শেষ হলে প্রয়োজন অনুযায়ী Service Worker cache/version সর্বশেষে update করুন।
9. Backup schema ও পুরোনো user data compatibility না ভেঙে data change করুন।
10. Permission, sensor, notification, background activity, audio বা sync ব্যবহারকারীর স্পষ্ট সম্মতি ছাড়া চালু করবেন না।
11. এক ফাইলে এক কমিট রাখুন; কাজ `main` branch-এ করুন।
12. Syntax/static check এবং browser/PWA/Android runtime test আলাদা করে report করুন। যে test হয়নি, সেটি pass বলা যাবে না।

## Validation checklist

### Static
- `node --check <file.js>` — সংশ্লিষ্ট JavaScript files।
- `npm run validate:update` — update manifest ও core asset consistency।
- `npm run prepare:android` — Android web bundle preparation।
- Dynamic asset path, CSS/JS references, duplicate HTML IDs ও script order যাচাই।

### Browser/PWA
- Desktop ও mobile browser startup/navigation।
- Console ও Network panel-এ JavaScript error, missing asset ও failed request।
- Fresh install, existing PWA update, offline transition এবং offline cold start।
- Manual update success/failure/retry ও old-cache recovery।
- Backup/Restore round-trip এবং Cloud Sync authorization/restore।

### Android
- `npx cap sync android` ও APK build।
- Offline core reading, Tracker assets, Mushaf, Tafsir, Hadith package, audio।
- Local backup/restore, OAuth, Drive authorization ও cloud backup/restore।
- Debug এবং Release build আলাদাভাবে পরীক্ষা।

---

## Dated source snapshot — 2026-12-16

| File/area | Repository snapshot |
|---|---:|
| `index.html` | 52,838 bytes |
| `quran-data.js` | 3,537,966 bytes |
| `css/settings.css` | 129,444 bytes |
| `css/features.css` | 174,232 bytes |
| `js/quran.js` | 204,947 bytes |
| `js/tafsir.js` | 23,078 bytes |
| `js/download-manager.js` | 117,656 bytes |
| `js/core.js` | 252,701 bytes |
| `js/apps.js` | 512,114 bytes |
| `js/cloud-sync.js` | 23,984 bytes |
| `js/mushaf.js` | 70,424 bytes |
| `sw.js` | 14,794 bytes |

These byte counts are Git tree sizes at the 2026-12-16 source recheck. They are not runtime download sizes or permanent specifications. The app/Android version remains 2.0.353 while the Service Worker cache key is 2.0.354; this cache-key increment is not an app release. `update.json` asset-size synchronization remains the final pending task and must not be inferred from this documentation snapshot.