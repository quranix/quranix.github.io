# Quranix — Project Rules & Architecture

> এই নথিতে Quranix-এর স্থায়ী project rules, architecture এবং development/build/validation reference থাকবে। Pending implementation ও verification checklist থাকবে `docs/roadmap.md`-এ। Source পরিবর্তনের ইতিহাস Git commit history-তে।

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
- একই logical task-এর সম্পর্কিত file changes batch করে একটি commit করতে হবে; unrelated কাজ আলাদা commit হবে।

## 2. Repository

- Repository: quranix/quranix.github.io
- Public site: https://quranix.github.io/
- Production branch: main
- Current source-এর সত্যতা নির্ধারণে GitHub-এর বর্তমান main এবং সংশ্লিষ্ট files inspect করতে হবে। পুরোনো release label বা কথোপকথনের snapshot source truth নয়।

## 7. Offline and storage architecture

- Core app shell ও প্রয়োজনীয় data offline-first হবে।
- Service Worker core assets install-এর সময় cache হয়; lazy assets প্রথম ব্যবহারে cache হয়।
- Full-surah audio আলাদা quranix-full-surah-audio-v1 cache ব্যবহার করে; audio files Android APK-তে bundle করা হয় না। User download আলাদাভাবে পরিচালিত হয়।
- Hadith chapter data data/hadith/<collection>/-এ; Android preparation bundle থেকে এই data বাদ দেয়। Offline use-এর জন্য existing package/download path পরীক্ষা করতে হবে।
- District images data/districts/-এ (৬৫টি); জেলা select করলে শুধু ওই জেলার একটি ছবি load করার চেষ্টা হয়। Offline বা load fail হলে pattern design থাকে এবং AI label দেখায় না; label শুধু সফল image load-এ আসে। বিভাগের fallback-এর ৮টি ছবি lazy cache ও Android bundle-এ থাকে; Android-এ বাকি জেলার ছবি `https://quranix.github.io/` URL দিয়ে online load হয়। Online district request Data Saver ও Download Manager-এর network preference মানে; Wi-Fi-only/approval-প্রয়োজন নেটে popup ছাড়া request skip হয়.
- Indo-Pak Mushaf data/font lazy assets।
- Madina Mushaf data/font user download করলে quranix-content IndexedDB store-এ রাখা হয়।
- Tafsir data flow: cache → local downloaded package → CDN fallback।
- Downloaded package-এ schema/size validation, progress/error handling এবং deletion/re-download path থাকতে হবে।
- Local data, IndexedDB failure, network failure ও offline fallback gracefully handle করতে হবে।

## 9. Release and validation principles

- manifest.json-এ কেবল বাস্তবে supported shortcut/file handler থাকবে।
- update.json-এ file path, actual byte size, total size ও release notes সঠিক থাকতে হবে।
- Service Worker core assets app startup dependency cover করবে; optional assets lazy থাকবে।
- সব runtime source ও asset change শেষ হওয়ার পরে SW cache/version update হবে।
- Browser, PWA, Android, offline, backup/restore ও permission behavior বাস্তব environment-এ পরীক্ষা করতে হবে।
- Documentation-only edit-এর জন্য Service Worker cache bump প্রয়োজন নেই।

## 10. Documentation ownership

- `document.md`: স্থায়ী project rules, architecture, development setup, build ও validation reference।
- `roadmap.md`: একমাত্র pending work checklist ও cross-check list।
- `qx-hadith-review.md`: Hadith audit evidence, source references ও record-level review summary।
- `source/`: source ও provenance reference; অস্থায়ী scan output repository-তে স্থায়ীভাবে রাখা হয় না।
- Git commit history: completed source changes-এর ইতিহাস; আলাদা duplicate changelog/task register নয়।

---

# Part B — Development & Release Reference

## Development implementation details

### Service Worker

Service Worker-এর release-specific cache key `sw.js`-এ নির্ধারিত। `CORE_ASSETS` install-এর সময় required asset হিসেবে cache হয়; `LAZY_ASSETS` প্রথম ব্যবহারে cache হতে পারে। পরবর্তী SW update-এ আগে cache হওয়া lazy asset-গুলোই conditional request দিয়ে revalidate হয়; আগে cache না হওয়া lazy asset জোর করে download হয় না।

Full-surah audio-এর cache app cache থেকে আলাদা (`quranix-full-surah-audio-v1`) এবং পুরোনো app cache cleanup-এ সংরক্ষিত থাকে।

Service Worker-এ cache-first fetch path আছে। Manual updater আলাদা `update.json` manifest ও user-triggered installation flow ব্যবহার করে। পুরোনো গাইডের “network-first 4000ms” বর্ণনা বর্তমান implementation-এর জন্য প্রযোজ্য নয়।

PWA update check, update download এবং নতুন Service Worker registration/update Wi-Fi detection gate-এর অধীন। এটি `navigator.connection.type === 'wifi'`-এর ওপর নির্ভরশীল; API unsupported/unknown হলে gate fail-closed করে। তাই কিছু browser-এ Wi-Fi থাকা সত্ত্বেও update/প্রথম registration নাও হতে পারে। এই detection-কে সব browser/OS-এ mobile data exclusion-এর নিশ্চয়তা হিসেবে ধরা যাবে না।

### Large and optional content

- Core Quran data ও app shell source repository-তে থাকে।
- Full-surah audio files APK bundle-এ থাকে না; Android bundle-এ audio manifest কপি হয়।
- Hadith chapter dataset Android web bundle থেকে বাদ দেওয়া হয়; Hadith-এর জন্য local package-store lookup এবং runtime fetch path আছে।
- Indo-Pak Mushaf data/font lazy assets হিসেবে ব্যবহৃত হয়।
- Madina Mushaf text/font online reading-এর জন্য fetch করা যায়; Download Manager দিয়ে ব্যবহারকারী download করলে data/font `quranix-content` IndexedDB-তে রাখা হয়।
- Tafsir text cache/package lookup-এর পর CDN fallback ব্যবহার করে; ayah group index `data/tafsir-groups.js` থেকে আসে।
- Library reader-এর CSS, প্রয়োজনীয় Arabic/Bengali fonts, PDF.js module/worker/WASM এবং EPUB reader module Service Worker core assets-এ থাকে, যাতে প্রথম cache হওয়ার পর offline reader চালু থাকে।

### Personal data and Cloud Sync

- Local personal data-র একাধিক অংশ localStorage-এ এবং downloaded content IndexedDB-তে থাকে।
- Local JSON Backup-এ Library-এর book list, bookmark, note, progress ও collection metadata থাকে; কিন্তু Library-তে যোগ করা মূল PDF/EPUB/TXT/Markdown/audio file blob export হয় না। অন্য device-এ JSON restore করলে প্রয়োজনীয় original file পুনরায় import করতে হবে। ভবিষ্যতের file-content backup আলাদা versioned archive হিসেবে design করতে হবে; export/import-এর আগে size/quota, schema migration ও partial-failure recovery নির্ধারণ করতে হবে।
- Local JSON Backup/Restore flow `src/library/backup-restore.js`-এ; import করার আগে target keys snapshot নেওয়া হয় এবং write failure হলে rollback চেষ্টা করা হয়। `qx_mushaf_layout` plain string হিসেবে সংরক্ষিত; backup import-এ JSON quote যোগ করা যাবে না। Mushaf page restore validation-এর upper bound 610; Madina dataset-এর বাস্তব page count 604।
- Google authentication ও Google Drive authorization আলাদা ধাপ।
- Drive scope: `drive.appdata`; access token `src/library/cloud-sync.js`-এ memory-তে থাকে, persistent local storage-এ নয়।
- Auto-backup preference key: `qx_cloud_auto_backup_v1`। Auto Backup ব্যবহারকারীর opt-in ছাড়া চালু করা যাবে না।
- Android OAuth/native authorization ও cloud backup runtime test আলাদাভাবে করতে হবে; source inspection একা end-to-end success প্রমাণ করে না।

## Native Android bridge

- Native plugin dependency: `@capacitor/app`, `@capacitor/geolocation`, `@capacitor/local-notifications`, `@capacitor/filesystem` ও `@capacitor/share`।
- Native calls `Capacitor` platform/plugin availability guard দিয়ে করা হয়; browser/PWA-তে web API বা existing fallback থাকে।
- Geolocation foreground-only এবং user-triggered; background location permission নেই।
- Prayer/reminder notification local device-এ schedule হয়। Notification ও Android exact-alarm permission user action-এর সময় request হয়; exact-alarm access না থাকলে inexact schedule ব্যবহার হয়।
- Android launcher long-press shortcuts: Resume, Prayer, Qibla ও Tasbih; `quranix://app/?action=...` route allowlist দিয়ে dispatch হয়।
- Public সূরা পেজ (`surah/N-slug.html`, যেমন `surah/1-al-fatihah.html`; slug `data/surah-intros.json`-এ থাকে এবং প্রকাশের পর বদলানো যাবে না) থেকে `./?surah=N` (ঐচ্ছিক `&ayah=M`) দিয়ে অ্যাপে সূরা খোলে; শুধু সূরা ১–১১৪ ও আয়াত ১–২৮৬ পূর্ণসংখ্যা গ্রহণযোগ্য, URL থেকে param মুছে যায়।
- Android `VIEW`/`SEND` intents এবং PWA `launchQueue`/file handlers external documents reader-এ পাঠায়। Temporary incoming/shared files app cache-এ থাকে এবং পরবর্তী launch-এ ২৪ ঘণ্টার বেশি পুরোনো copies পরিষ্কার হয়।
- Local backup ও ayah image native Share sheet-এ file attachment হিসেবে পাঠানো হয়; web fallback অক্ষুণ্ণ থাকে।

## Android bundle

`scripts/prepare-android-web.mjs`:
1. `www/` output তৈরি করে প্রয়োজনীয় root files ও asset folders কপি করে।
2. Audio থেকে শুধু `surah-audio-manifest.json` কপি করে; audio files নয়।
3. `data/hadith/` Android web bundle থেকে বাদ দেয়।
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

Source বা asset file পরিবর্তনের পরে, release metadata চূড়ান্ত করার একদম শেষ ধাপে `npm run update:sizes` চালিয়ে manifest size refresh করতে হবে; এরপর `npm run validate:update` চালিয়ে schema, path, byte size, total size ও version alignment যাচাই করতে হবে। Pending কাজের ক্রম docs/roadmap.md-এ রাখা হয়।

এটি static validation; Service Worker install, update interruption, browser offline behavior বা Android runtime test-এর বিকল্প নয়।

## Development workflow rules

1. কাজের আগে বর্তমান `main` branch-এর সব সংশ্লিষ্ট source, dependency ও documentation audit করুন; edit-এর আগে সম্পূর্ণ scope ও implementation plan নির্ধারণ করুন।
2. নির্দিষ্ট কাজের বাইরে unrelated feature বা behavior বদলাবেন না।
3. CSS-এ `!important` নয়; duplicate override block যোগ না করে existing rule edit করুন।
4. বিদ্যমান `[NAME] start/end` markers অক্ষুণ্ণ রাখুন।
5. CSS rule order ও JavaScript script load order অকারণে বদলাবেন না।
6. Code minify করবেন না; formatting ও readability বজায় রাখুন।
7. নতুন runtime asset হলে `index.html`/loader dependency, `sw.js` এবং Android preparation impact একসঙ্গে যাচাই করুন।
8. সব source/data/style change শেষ হলে প্রয়োজন অনুযায়ী Service Worker cache/version সর্বশেষে update করুন।
9. Backup schema ও পুরোনো user data compatibility না ভেঙে data change করুন।
10. Permission, sensor, notification, background activity, audio বা sync ব্যবহারকারীর স্পষ্ট সম্মতি ছাড়া চালু করবেন না।
11. একই logical task-এর সম্পর্কিত file changes এক batch-এ implement ও verify করে একটি commit করুন; unrelated changes এক commit-এ মেশাবেন না।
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
