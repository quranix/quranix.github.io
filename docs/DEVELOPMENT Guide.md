# Quranix — Development Guide

> **Source of truth:** বর্তমান `main` branch-এর source code। এই গাইডের snapshot 2026-12-16 তারিখে repository থেকে তৈরি।
>
> **App version:** `v2.0.353` · **Service Worker cache:** `quranix-v2.0.354` · **Android:** `versionCode 353`, `versionName 2.0.353`।
>
> Version label একই থাকলেও পরবর্তী source commit-এ code বদলাতে পারে। তাই শুধু version string দেখে file content বা runtime behavior নিশ্চিত করা যাবে না।

## 1. Project snapshot

Quranix একটি offline-first Bengali Quran web app/PWA এবং Capacitor Android wrapper। মূল লক্ষ্য: ব্যবহারকারীর জন্য বিনামূল্যের ব্যবহার, offline-capable core features এবং বিনামূল্যের hosting বজায় রাখা।

| বিষয় | বর্তমান source snapshot |
|---|---|
| Production repository | `quranix/quranix.github.io` |
| Production branch | `main` |
| Live site | https://quranix.github.io/ |
| App version in `index.html` | `v2.0.353` |
| Service Worker cache | `quranix-v2.0.354` |
| Android app ID | `com.dipu.quranix` |
| Android web directory | `www` |
| ID attributes in `index.html` source scan | 63 unique strings; scan-এ duplicate পাওয়া যায়নি (embedded Tracker HTML-সহ) |
| CSS custom properties | 123 unique `--qx-*` variables |
| Service Worker assets | 27 core + 30 lazy |

Counts and file sizes are a dated scan, not permanent constants. Re-scan after source changes.

## 2. Repository structure

### Root files

| Path | দায়িত্ব |
|---|---|
| `index.html` | App shell, metadata, base markup, CSS/JS loading order এবং কিছু embedded UI/Tracker source |
| `quran-data.js` | Arabic Quran text, Bengali translation ও surah metadata; generated large data file, হাতে edit নয় |
| `sw.js` | Service Worker cache, install/update lifecycle, offline fetch ও notification click handling |
| `manifest.json` | PWA install metadata, icons, shortcuts, share target ও file handlers |
| `themes.json` | Built-in ও seasonal theme catalog |
| `update.json` | Manual updater-এর file manifest, expected byte size ও release notes |
| `CHANGELOG.md` | Release history |
| `hadith-arabic-empty-records.tsv` | Automated scan inventory of records with empty Arabic text fields; manual source verification remains pending |
| `hadith-schema-flagged-records.tsv` | Automated scan inventory of schema-flagged Hadith records; flags require record-level review |
| `package.json` / `package-lock.json` | Capacitor ও project scripts |
| `capacitor.config.json` | Android app ID/name ও `www` web directory |

### CSS

| File | দায়িত্ব |
|---|---|
| `css/settings.css` | Fonts, theme variables, base styles, shared reader/audio/picker foundations |
| `css/features.css` | Feature pages, dialogs, Tracker/My Space, Hadith, Mushaf ও অন্যান্য component styling |

বর্তমান CSS load order:
1. `css/settings.css`
2. `css/features.css`

### JavaScript load order

`index.html`-এর বর্তমান script order—এটি dependency order; অকারণে বদলানো যাবে না:

1. `quran-data.js`
2. `data/topics-dictionary.js`
3. `data/district.js`
4. `js/quran.js`
5. `js/tafsir.js`
6. `js/download-manager.js`
7. `data/hadith.js`
8. `js/core.js`
9. `js/apps.js`
10. `js/cloud-sync.js`
11. `js/mushaf.js`

| File | দায়িত্ব |
|---|---|
| `js/quran.js` | Quran reader, ayah rendering, search/reading integrations, audio-related reader behavior |
| `js/tafsir.js` | Dedicated Tafsir page, group loading, text rendering ও offline/package lookup |
| `js/download-manager.js` | Audio/content download queue, progress, IndexedDB package store ও downloaded content |
| `js/core.js` | Shared navigation, search, page services, My Space Profile ও detailed Stats |
| `js/apps.js` | Tracker ও app tools, Backup/Restore popup, local backup import/export এবং অন্যান্য app features |
| `js/cloud-sync.js` | Google sign-in, Drive authorization, cloud backup/restore ও optional auto-backup UI |
| `js/mushaf.js` | Indo-Pak/Madina Mushaf renderer, page navigation ও frame/font presentation |
| `data/hadith.js` | Six-book Hadith catalog/loader ও local chapter integration |

### Data and content

| Path | দায়িত্ব |
|---|---|
| `data/topics-dictionary.js` | Quran topics ও 150-word dictionary data |
| `data/district.js` | Bangladesh division/district/upazila/location data |
| `data/districts/` | District/place WebP images |
| `data/hadith.js` | Hadith UI catalog/loader |
| `data/hadith/<collection>/` | Six collections-এর chapter JS, `meta.json`, `chapters.json` |
| `data/mushaf-indopak-15.json` | 15-line Indo-Pak page data |
| `data/mushaf-madina-15.json` | 15-line Madina page data |
| `data/mushaf-meta.json` | Mushaf metadata |
| `data/tafsir-groups.js` | Tafsir ayah-group index; Tafsir module প্রয়োজনমতো load করে |

## 3. Offline and storage model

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

## 4. Android bundle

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

## 5. Update manifest validation

```bash
npm run validate:update
```

Validator `update.json`-এর schema, duplicate/unsafe/missing path, actual file size, declared total size, Service Worker core asset coverage এবং app/cache/manifest version alignment পরীক্ষা করে। সংশ্লিষ্ট GitHub Actions workflow-ও validation চালায়।

Source বা asset file পরিবর্তনের পরে, release metadata চূড়ান্ত করার একদম শেষ ধাপে `npm run update:sizes` চালিয়ে manifest size refresh করতে হবে; এরপর `npm run validate:update` চালিয়ে schema, path, byte size, total size ও version alignment যাচাই করতে হবে। Pending কাজের ক্রম docs/REPOSITORY-INTEGRITY-PHASES.md-এ রাখা হয়।

এটি static validation; Service Worker install, update interruption, browser offline behavior বা Android runtime test-এর বিকল্প নয়।

## 6. Development rules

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

## 7. Validation checklist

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

## 8. Snapshot figures (2026-12-16)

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
