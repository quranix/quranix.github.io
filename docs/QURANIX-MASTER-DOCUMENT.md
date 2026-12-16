# Quranix — Project Rules & Architecture

> এই নথিতে শুধু স্থায়ী project rules, architecture ও গুরুত্বপূর্ণ technical constraints থাকবে। Conversation history, completed task, commit references, release snapshots এবং pending checklist এখানে রাখা হবে। Source পরিবর্তনের ইতিহাস Git commit history-তে; pending task-এর একমাত্র তালিকা docs/REPOSITORY-INTEGRITY-PHASES.md।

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

- REPOSITORY-INTEGRITY-PHASES.md: একমাত্র pending task list।
- IMPLEMENTATION-ROADMAP.md: UI/navigation/settings specification এবং implementation structure map।
- REPOSITORY-INTEGRITY-PHASES.md-এর `Reading App — Source Ownership & Improvement Backlog` অংশ: Quran reader, Mushaf, Tafsir ও reading experience-এর pending improvement requirements।
- DEVELOPMENT Guide.md: development setup, scripts, build ও validation instructions।
- docs/ root: project rules, pending list, roadmap, development guide ও technical audit evidence।
- source/: প্রয়োজনীয় source/provenance references।
- Git commit history: completed source changes-এর ইতিহাস। আলাদা Changelog বা duplicate completed-task register নয়।
