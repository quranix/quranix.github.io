# Quranix — Implementation Roadmap & Structure Map

> **Purpose:** এই ডকুমেন্টে Quranix-এর UI, navigation, settings, PWA ও offline কাজের পরিকল্পনা, source implementation status এবং কাঠামোগত মানচিত্র রাখা হয়েছে। `merged/source implemented` মানেই browser/device runtime validation সম্পন্ন—এমন নয়; প্রতিটি phase-এর status ও completion condition আলাদা করে পড়তে হবে।

## Project-wide rules

1. **Offline-first:** মূল ব্যবহারযোগ্যতা ইন্টারনেট ছাড়াই বজায় রাখতে হবে।
2. **Free:** ব্যবহারকারীর জন্য সব মূল ফিচার বিনামূল্যে থাকবে; hosting-ও বিনামূল্যে রাখার লক্ষ্য বজায় থাকবে।
3. **Existing source first:** কোনো ফিচার সম্পাদনার আগে বর্তমান source file, function, selector, event ও data flow পর্যালোচনা করতে হবে।
4. **No duplicate UI or logic:** একই setting, navigation entry, function বা CSS selector অপ্রয়োজনে একাধিক জায়গায় রাখা যাবে না।
5. **Mobile-first:** ফোনে ব্যবহারকে অগ্রাধিকার দিয়ে responsive layout তৈরি করতে হবে।
6. **Scoped changes:** নির্দিষ্ট কাজের বাইরে অপ্রয়োজনীয় redesign বা behavior change করা যাবে না।
7. **Service Worker last:** সব source, data, style ও asset পরিবর্তন শেষ হলে sw.js-এর cache/asset list সর্বশেষে হালনাগাদ করতে হবে।
8. **Validate honestly:** syntax/static checks এবং বাস্তব browser/device tests আলাদা করে নথিভুক্ত করতে হবে; যে পরীক্ষা হয়নি, সেটি হয়েছে বলা যাবে না।

---

# Part A — Implementation Phases

## Phase 1 — Navigation & Page Structure

### 1.1 Main navigation

Footer-এর পাঁচটি item এবং দায়িত্ব:
- **Home:** Dashboard, Global Search ও Grid Navigation-এর প্রবেশপথ।
- **Prayer:** নামাজের সময়, Qibla এবং সংশ্লিষ্ট prayer tools।
- **Quran:** Quran browsing, reading ও reader settings।
- **Dua & Tasbih:** Dua browsing/search এবং Tasbih counter—একটি shared Footer item-এর অধীনে।
- **More:** বাকি secondary feature, app tools ও data/settings management-এর প্রবেশপথ।

Navigation rules:
- Footer-এর এই পাঁচটি item-ই থাকবে; secondary feature-এর জন্য নতুন Footer item যোগ করা যাবে না।
- Footer page-এর active state current page/mode অনুযায়ী নির্ভুলভাবে দেখাতে হবে। More-এর child page খোলা থাকলে More active থাকবে।
- More child page বা sub-page থেকে Back করলে আগের যৌক্তিক page/context-এ ফিরতে হবে; সরাসরি Home-এ পাঠানো যাবে না, যদি না সেটিই প্রকৃত previous destination হয়।
- Main page-এ ফিরে এলে প্রাসঙ্গিক scroll, selected tab/filter এবং reader বা tool state অকারণে reset করা যাবে না। যে state ইচ্ছাকৃতভাবে reset হবে, তা feature-specific rule-এ নির্ধারণ করতে হবে।
- একই destination-এ যাওয়ার duplicate navigation entry বা conflicting route রাখা যাবে না।
- Footer navigation ও More menu-র দায়িত্ব আলাদা থাকবে।

### 1.2 More page grouping

**Islamic Knowledge**
- 99 Names
- Dictionary
- Zakat
- Hajj
- Books
- Ramadan
- Kalima

**Worship & Personal Tracking**
- Khatam
- Tracker
- Saved

**App & Data Management**
- Download Manager
- Backup & Restore
- Settings
- Quranix App / Install
- Share
- Donate
- Help

> বর্তমান repository-তে থাকা বাস্তব item ও route যাচাই করে তবেই কোনো entry যোগ, বাদ বা স্থানান্তর করতে হবে।

### 1.3 Page-specific header structure

| Page | Header controls |
|---|---|
| Home | Global Search এবং Grid Navigation |
| Prayer | Location এবং Prayer/Asr Settings |
| Quran | Quran Search এবং Reading Settings |
| Dua | Category browsing এবং Dua Search |
| Tasbih | Dhikr selection এবং counting sound/vibration |
| Hadith | Hadith Search এবং topic/category browsing |
| Ramadan | Ramadan Calendar এবং Suhoor/Iftar times |
| Tracker | Statistics এবং habit/task customization |
| Dictionary | Word Search এবং word-type selection |
| More | Global Search এবং Grid Navigation; Home-এর মতো shared entry behavior |
| 99 Names | আলাদা dedicated Header control থাকবে না; page-এর ভেতরের search/filter থাকলে তা page-local থাকবে। |

- Page বদলালে header controls active page অনুযায়ী বদলাবে।
- কোনো control যে page-এ কার্যকর নয়, সেখানে সেটি দেখানো যাবে না।
- Prayer, Quran এবং Dua & Tasbih header-এ Dark Mode toggle বা Grid Navigation দেখানো যাবে না।
- Grid Navigation শুধু Home ও More-এ থাকবে।
- Search control-এর scope নির্দিষ্ট: Global Search শুধু Home ও More-এ; Quran, Dua, Hadith, Dictionary ইত্যাদির search সংশ্লিষ্ট page-এর মধ্যেই সীমাবদ্ধ থাকবে।
- 99 Names-এর জন্য আলাদা Header control/button থাকবে না।

### 1.4 Search architecture and Global Search layout

- **Global Search:** কেবল Home ও More থেকে খোলা যাবে; এটি app-wide content/feature search-এর entry point।
- **Page-specific Search:** Quran, Dua, Hadith, Dictionary এবং অন্য search-enabled page-এ search কেবল সেই page-এর content-এ কাজ করবে; Global Search-এর সঙ্গে scope বা result behavior মেশানো যাবে না।
- Global Search-এর layout **Qur’an Menu-এর layout অনুসরণ করবে**। অপ্রয়োজনীয় আলাদা visual structure তৈরি করা যাবে না; Global Search-এর নিজস্ব scope ও result behavior বজায় থাকবে।
- Global Search-এর result grouping, category labels, empty state, no-result state এবং result selection/navigation আলাদাভাবে নির্ধারণ করতে হবে।
- Global Search থেকে কোনো result খুললে সংশ্লিষ্ট destination page, header ও Back behavior সঠিকভাবে কাজ করতে হবে।

### 1.5 Popup, Bottom Sheet and Dropdown shared list architecture

- একটি shared list **Core** থাকবে; presentation form হবে দুইটি:
  - **Mobile/Tablet:** Bottom Sheet
  - **Desktop:** Dropdown
- Popover form ব্যবহার করা হবে না।
- Search field স্বয়ংক্রিয়ভাবে দেখাবে কেবল list item সংখ্যা ৭-এর বেশি হলে; threshold implementation-এ configurable রাখা যেতে পারে।
- Keyboard navigation, visible focus, ARIA semantics/labels এবং screen-reader support বজায় রাখতে হবে।
- বাংলা ও ইংরেজি digit—দুই ধরনের সংখ্যার input দিয়েই প্রাসঙ্গিক item match করতে হবে।
- Mobile/Tablet-এ keyboard খুললে Bottom Sheet যেন keyboard-এর আড়ালে না পড়ে; sheet-এর content ও active input ব্যবহারযোগ্য থাকতে হবে।
- একই list-এর filtering, selection ও keyboard behavior দুই presentation form-এ consistent থাকবে।

### 1.6 Navigation and page relationship
- Footer page, More page এবং sub-page-এর hierarchy নির্ধারণ।
- Direct link/shortcut থেকে page খুললেও সঠিক header ও Back behavior নিশ্চিত করা।
- Navigation-এর accessibility, touch target ও responsive behavior যাচাই।
- Active state ও state restore-এর নিয়ম সব route/mode-এর জন্য consistent রাখতে হবে।

**Phase 1 decision status:** Footer-এর পাঁচটি item ও দায়িত্ব, More-এর তিনটি group ও item placement, page header controls, search scope, navigation hierarchy, Back/active/state-restore rules এবং shared list architecture-এর সিদ্ধান্ত চূড়ান্ত।

**Phase 1 implementation status:** Phase 1-এর source implementation PR #11-এর মাধ্যমে `main`-এ squash-merge হয়েছে (merge commit: `ff020ebb617f9fc2d8597bae284517017604cfd1`)। পরবর্তী merged updates-এ 99 Names-এর dedicated header controls সরানো এবং icon mapping সংশোধন করা হয়েছে। Global Search-এর layout Qur’an Menu-এর layout অনুসরণ করবে—এটাই বর্তমান সিদ্ধান্ত। Browser/device testing এবং Back Navigation/state-restore regression সম্পন্ন না হওয়া পর্যন্ত Phase 1-কে fully validated বলা যাবে না।

---

## Phase 2 — Settings Architecture

### 2.1 Main Settings
- Light / Dark / System display mode
- Theme ও color customization
- Gesture settings
- Animation settings

### 2.2 More menu থেকে পৃথক settings popup

নিচের প্রতিটি item আলাদা popup খুলবে:
- Font Settings
- Translation Settings
- Tafsir Settings
- Audio Settings

প্রতিটি popup-এ প্রয়োজন অনুযায়ী **Cancel** ও **Done** action থাকবে। Main Settings-এ একই setting-এর duplicate accordion/section রাখা যাবে না।

### 2.3 Page-specific settings
- **Quran:** Reading Settings—reader-এর প্রয়োজনীয় control; Font, Translation, Tafsir ও Audio-এর পৃথক settings-এর duplicate নয়।
- **Prayer:** calculation method, madhhab/Asr method, location ও prayer-time preferences।
- **Tasbih:** selected dhikr, target/goal, counting sound ও vibration।
- **Tracker:** habit/task, goal ও dashboard customization।

### 2.4 Settings behavior
- পুরোনো saved preference ও backup compatibility বজায় রাখা।
- Cancel করলে unsaved change বাতিল; Done করলে change সংরক্ষণ।
- popup reopen করলে saved value সঠিকভাবে দেখানো।
- একই preference একাধিক জায়গা থেকে বদলালে একটিই source of truth ব্যবহার।
- Quran Reading Settings হবে Font, Audio ও Tafsir-এর dedicated settings popup-এ যাওয়ার entry point; একই preference-এর দ্বিতীয় editable control থাকবে না।
- Backup/Restore-এ display mode, theme preset, gesture configuration, Tracker card goal/color, Tasbih sound/vibration এবং সমর্থিত সব Translation edition সংরক্ষণ ও পুনরুদ্ধার করতে হবে। পুরোনো backup-এ নতুন field না থাকলেও restore ব্যর্থ হওয়া যাবে না।
- সরিয়ে দেওয়া theme ID-সহ পুরোনো local preference বা backup restore হলে valid fallback theme প্রয়োগ করতে হবে।

**Phase 2 implementation status:** Settings Architecture-এর source implementation PR #12-এর মাধ্যমে `main`-এ merge হয়েছে (merge commit: `2b02ab5c0e3163a36970b342fc0b126ac12fda4e`)। `sw.js` অপরিবর্তিত। Browser/device interaction এবং end-to-end Backup/Restore পরীক্ষা এখনো বাকি; তাই implementation merged হলেও পূর্ণ validation সম্পন্ন নয়।

**Phase 2 completion condition:** প্রতিটি setting-এর একটিমাত্র নির্দিষ্ট অবস্থান, পরিষ্কার save/cancel behavior, backward-compatible backup/restore এবং duplicate-free settings architecture থাকতে হবে।

---

## Phase 3 — Page UI & Design

### 3.1 Shared design system
- Common typography, font scale ও text hierarchy
- Color, theme, spacing, radius ও card style
- Button, input, tab, modal, bottom sheet ও toast consistency
- Mobile-first responsive layout
- Loading, empty, error ও disabled states

### 3.2 Page-by-page UI
- Home Dashboard ও shortcut layout
- Prayer page, prayer-time cards ও sub-tabs
- Quran Home, reader ও reading controls
- Dua category, search, detail ও reading layout
- Tasbih counter, dhikr selector ও counting feedback
- Hadith collection, topic, search ও detail layout
- 99 Names search, filter, card ও detail
- Tracker dashboard, statistics ও customization
- Dictionary search, word-type filter ও result layout
- Ramadan calendar এবং Suhoor/Iftar display
- More page grouping ও App Management layout

### 3.3 Tafsir UI — Dedicated redesign
তাফসির পড়ার মূল interface আলাদাভাবে review ও redesign করতে হবে:
- Ayah reference, Surah name ও Ayah number-এর hierarchy
- Arabic ayah, Bengali translation এবং Tafsir text-এর স্পষ্ট visual distinction
- Tafsir title, author/source ও reference presentation
- Typography, line-height, paragraph spacing ও reading width
- Long tafsir content-এর readable layout
- Ayah-to-ayah navigation এবং previous/next interaction
- Tafsir open/close বা sheet/page behavior
- Mobile responsive layout ও touch interaction
- Dark/light theme contrast এবং offline content display

### 3.4 Popup and interaction design
- কোন কাজ popup, bottom sheet নাকি full page হবে তা নির্ধারণ।
- Popup-এর close, cancel, done ও back behavior একরকম রাখা।
- অতিরিক্ত nested popup এড়িয়ে চলা।
- Keyboard, screen size ও touch interaction বিবেচনা করা।

**Phase 3 completion condition:** সব প্রধান page-এর UI consistent, readable, responsive এবং সংশ্লিষ্ট page-এর কাজের উপযোগী হতে হবে; Tafsir UI-র জন্য আলাদা review সম্পন্ন হতে হবে।

---

## Phase 4 — PWA & Phone Integration

### 4.1 Notifications & Reminders
- Prayer alerts ও user-configurable reminders
- Permission request ও permission-denied fallback
- Notification settings ও delivery behavior

### 4.2 Sensors & Hardware
- Qibla orientation sensor
- Device capability detection
- Unsupported sensor-এর fallback
- প্রয়োজনমতো Wake Lock

### 4.3 Audio & Lock Screen
- Quran audio playback controls
- Background playback capability যেখানে browser/OS সমর্থন করে
- Media Session ও lock-screen controls
- Audio focus ও playback state handling

### 4.4 App Integration
- Share integration
- Install prompt ও app shortcuts
- Supported browser/OS integration
- App-level navigation ও external link handling

### 4.5 Location & Time
- Prayer location selection
- Location permission ও manual location fallback
- Local time, timezone ও date handling
- Ramadan/Suhoor/Iftar time display

### 4.6 Home Screen & App Experience
- Installability, standalone display ও app icons
- Splash/launch experience
- Pull-to-refresh behavior
- Offline Mode
- Background Sync
- Direct shortcuts ও app navigation

### 4.7 Personalization & Habits
- User preferences
- Tracker/habit reminders
- Personalized dashboard/shortcuts
- Local progress persistence

### 4.8 Security & Device Integration
- Permission management
- Local data handling
- Backup/restore safety
- Device/browser compatibility

### 4.9 Wi-Fi-only PWA update gate
- `js/apps.js`-এ update check/download এবং Service Worker registration/update flow-তে Wi-Fi gate যোগ হয়েছে; commit `d4ff122` (`Restrict PWA updates to Wi-Fi`, 2026-12-16)।
- Detection বর্তমানে `navigator.connection.type === 'wifi'`-এর ওপর নির্ভরশীল। API unsupported বা connection type অজানা হলে gate fail-closed করে; ফলে কিছু browser-এ Wi-Fi থাকা সত্ত্বেও update ও প্রথম Service Worker registration বন্ধ থাকতে পারে।
- **Runtime validation pending:** target browser/device-এ Wi-Fi, mobile data, offline ও unknown connection type পরীক্ষা; mobile data-তে প্রথমবার install/launch এবং পরে Wi-Fi-তে recovery-ও যাচাই করতে হবে। Browser/OS API নির্ভরযোগ্য connection type না দিলে সব device-এ Wi-Fi-only behavior guarantee করা যাবে না।

**Phase 4 completion condition:** supported device/browser-এ integration নির্ভরযোগ্যভাবে কাজ করবে; unsupported feature-এর graceful fallback থাকবে।

---

## Phase 5 — Offline, Data & Security

- Offline-first behavior audit
- Service Worker core/optional asset strategy
- Asset caching ও cache invalidation
- Background Sync behavior ও failure recovery
- Download Manager ও offline package integrity
- Offline Quran, translation, tafsir ও প্রয়োজনীয় content access
- Backup & Restore validation
- Hadith chapter files (`data/hadith/<book>/chapter-N.js`, `meta.json`, `chapters.json`) and district images (`data/districts/*.webp`): decide the offline strategy (for example a Download Manager package) and align the Hadith screen wording about offline use
- Imported data schema ও nested data validation
- Local storage/IndexedDB failure handling
- Permission ও sensitive local data handling
- Broken/missing asset এবং network failure fallback
- Free hosting ও free user access constraints বজায় রাখা

**Phase 5 completion condition:** প্রয়োজনীয় core feature offline-এ কাজ করবে, download/backup data integrity বজায় থাকবে এবং network/storage failure-এ app অকারণে ভেঙে পড়বে না।

---

## Phase 6 — Final Audit & Release Readiness

- সব Footer page ও More page navigation audit
- সব page-specific header control audit
- Main Settings ও পৃথক settings popup audit
- Duplicate feature, setting, route ও event listener audit
- CSS override stacking and marker consistency audit (see Known open items)
- Tafsirসহ সব reader UI audit
- Mobile, tablet ও desktop responsive audit
- Light, Dark ও System theme audit
- Keyboard, touch ও accessibility review
- PWA install, notification, sensor ও audio compatibility audit
- Online/offline behavior test
- Download Manager এবং Backup/Restore test
- Console error, failed request ও performance audit
- Changed asset Service Worker cache list-এ আছে কি না যাচাই
- সব source edit শেষ হওয়ার পর sw.js cache version সর্বশেষে update
- Final repository diff ও documentation review

**Phase 6 completion condition:** checklist-এ প্রতিটি item-এর status evidence-সহ নথিভুক্ত হবে; অসম্পূর্ণ বা device-dependent item স্পষ্টভাবে চিহ্নিত থাকবে।

---

# Part B — Structure Map

## 1. App navigation map

```text
Quranix App
├── Home
│   ├── Dashboard
│   ├── Global Search
│   └── Shortcuts
├── Prayer
│   ├── Prayer Times
│   ├── Qibla
│   ├── Prayer Learning
│   └── Prayer Settings
├── Quran
│   ├── Quran Home
│   ├── Surah / Juz Reader
│   ├── Ayah Actions
│   ├── Tafsir & Translation View
│   └── Reading Settings
├── Dua & Tasbih
│   ├── Dua
│   │   ├── Categories
│   │   ├── Search
│   │   └── Dua Details
│   └── Tasbih
│       ├── Dhikr Selection
│       ├── Counter
│       └── Sound / Vibration
└── More
    ├── Islamic Knowledge
    │   ├── 99 Names
    │   ├── Dictionary
    │   ├── Zakat
    │   ├── Hajj
    │   ├── Books
    │   ├── Ramadan
    │   └── Kalima
    ├── Worship & Personal Tracking
    │   ├── Khatam
    │   ├── Tracker
    │   └── Saved
    └── App & Data Management
        ├── Download Manager
        ├── Backup & Restore
        ├── Settings
        ├── Font Settings
        ├── Translation Settings
        ├── Tafsir Settings
        ├── Audio Settings
        ├── Install / Quranix App
        ├── Share
        ├── Donate
        └── Help
```

## 2. Settings ownership map

| Setting | Single intended location |
|---|---|
| Display mode: Light / Dark / System | Main Settings |
| Theme / Color | Main Settings |
| Gesture / Animation | Main Settings |
| Font customization | More → Font Settings popup |
| Translation selection | More → Translation Settings popup |
| Tafsir selection | More → Tafsir Settings popup |
| Audio / Reciter preferences | More → Audio Settings popup |
| Quran reader controls | Quran header → Reading Settings |
| Prayer calculation / location preferences | Prayer header → Prayer Settings |
| Tasbih sound / vibration | Tasbih header controls |
| Tracker habits / goals / dashboard | Tracker header controls |

**Rule:** একই preference-এর জন্য একাধিক independent setting store বা duplicate UI তৈরি করা যাবে না।

## 3. Page header map

| Page | Header responsibility |
|---|---|
| Home | Global Search, Grid Navigation |
| Prayer | Location, Prayer/Asr Settings |
| Quran | Quran Search, Reading Settings |
| Dua | Category browsing, Dua Search |
| Tasbih | Dhikr selection, sound/vibration |
| Hadith | Page-local Search, topic/category browsing |
| Ramadan | Calendar, Suhoor/Iftar times |
| Tracker | Statistics, habit/task customization |
| Dictionary | Page-local Word Search, word-type selection |
| More | Global Search, Grid Navigation |
| 99 Names | No dedicated Header controls; any search/filter remains page-local |

**Search layout rule:** Global Search-এর layout Qur’an Menu-এর layout অনুসরণ করবে। Global Search কেবল Home ও More-এ থাকবে; অন্য page-এর search page-local।

## 4. Feature-to-file responsibility map

নিচের তালিকা বর্তমান repository-র বাস্তব file structure ও `index.html`-এর load order অনুযায়ী। কোনো নির্দিষ্ট কাজের আগে সংশ্লিষ্ট function, selector ও data dependency source-এ পুনরায় যাচাই করতে হবে.

| Layer / responsibility | Current files |
|---|---|
| App shell, page containers, header/footer markup, CSS ও script loading | `index.html` |
| Settings, theme, shared preferences ও settings popup styles | `css/settings.css` |
| Quran reader এবং অন্যান্য feature/page styles | `css/features.css` |
| Quran reader, ayah UI, reader search/audio integration | `js/quran.js` |
| Tafsir page, group loading ও text rendering | `js/tafsir.js`, `data/tafsir-groups.js` |
| Download queue, offline packages ও IndexedDB content store | `js/download-manager.js` |
| Shared navigation/search, Profile ও detailed Stats | `js/core.js` |
| Tracker, app tools এবং local Backup/Restore UI ও logic | `js/apps.js` |
| Google sign-in, Drive authorization ও Cloud Backup/Restore | `js/cloud-sync.js` |
| Mushaf renderer, page navigation ও frame/font handling | `js/mushaf.js` |
| Quran text ও surah data | `quran-data.js` |
| Topics ও 150-word dictionary data | `data/topics-dictionary.js` |
| Bangladesh district/location metadata | `data/district.js`; district images: `data/districts/` |
| Hadith catalog/loader | `data/hadith.js` |
| Six Hadith collections and chapter metadata | `data/hadith/<collection>/` |
| Mushaf page data | `data/mushaf-indopak-15.json`, `data/mushaf-madina-15.json`, `data/mushaf-meta.json` |
| Theme catalog | `themes.json` |
| PWA metadata and icons | `manifest.json`, `icons/` |
| Offline cache, assets and Service Worker lifecycle | `sw.js` |
| Font and icon assets | `fonts/`

### Current CSS loading order

`index.html` currently loads:
1. `css/settings.css`
2. `css/features.css`

### Current JavaScript loading order in index.html

`index.html` source snapshot (app version `v2.0.353`) loads scripts in this exact order:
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

এই list বর্তমান `index.html` থেকে নেওয়া; এটি পুরোনো v2.0.217 snapshot-কে supersede করে। Script order dependency-sensitive।

### Service Worker asset rule

`sw.js` currently declares 27 `CORE_ASSETS` and 30 `LAZY_ASSETS`; core assets are required during install, while lazy assets are cached on first use and only previously cached copies are revalidated during later SW updates. Current cache is `quranix-v2.0.353`; full-surah audio uses the separate `quranix-full-surah-audio-v1` cache, which old-app-cache cleanup preserves. Hadith chapter files and district images are not in the current core/lazy lists. The Android preparation script excludes `data/hadith/` and `data/districts/`; test online fetch and downloaded-package behavior separately. Update `sw.js` only after all runtime source/assets are final.

### Tafsir-specific file path

- **Rendering / content flow:** `js/quran.js`-এ `[SHEET: Tafseer]` section এবং সংশ্লিষ্ট reader integration পর্যালোচনা করতে হবে।
- **Visual design:** `css/features.css`-এ Tafsir ও reader-সম্পর্কিত selectors দেখতে হবে।
- **Settings:** `js/apps.js`-এ Tafsir selection popup/preference flow এবং `js/quran.js`-এর reader integration মিলিয়ে দেখতে হবে।
- **Offline:** Tafsir data/package-এর প্রকৃত storage/cache flow যাচাই করে প্রয়োজন হলে `sw.js` strategy পর্যালোচনা করতে হবে.

বিস্তারিত বর্তমান file map এই README-র **Repository Structure & File Map** অংশে রাখা হয়েছে.

---
---

# Part C — Implementation Workflow

প্রতিটি Phase-এর কাজের সময়:

1. সংশ্লিষ্ট phase-এর checklist ও structure map দেখে scope নিশ্চিত করতে হবে।
2. repository-র বর্তমান source file পড়তে হবে; পুরোনো ধারণা বা এই document একা source of truth নয়।
3. সংশ্লিষ্ট HTML/DOM, JavaScript logic, CSS এবং data dependency একসঙ্গে review করতে হবে।
4. ছোট ও scoped edit করতে হবে; unrelated file বা feature পরিবর্তন করা যাবে না।
5. Syntax/static checks চালাতে হবে এবং সম্ভব হলে browser/device behavior পরীক্ষা করতে হবে।
6. কী পরিবর্তন হয়েছে, কোন file বদলেছে, কী test হয়েছে এবং কী test হয়নি—তা নথিভুক্ত করতে হবে।
7. Phase-এর কাজ শেষ না হলে পরের Phase-এ যাওয়া যাবে না।
8. সব source ও asset change শেষ হলে sw.js সর্বশেষে update করতে হবে।

## Status convention

- [ ] Not started
- [~] In progress
- [x] Completed and validated
- [!] Needs review / blocked

**Source sync status (2026-12-16):** `index.html`, `sw.js`, `update.json` ও Android Gradle source-এ release label `v2.0.353` / versionCode 353। Current branch source-এ এই release label-এর পরে আরও code commits আছে; তাই এই version label-কে ওই পরবর্তী code edits-এর release/deployment proof ধরা যাবে না।

### Phase 1 — Navigation & Page Structure
- Implementation merged into `main` through [PR #11](https://github.com/quranix/quranix.github.io/pull/11), merge commit `ff020ebb617f9fc2d8597bae284517017604cfd1`।
- More grouping, page-specific header/search scope, 99 Names header cleanup এবং shared responsive picker source-এ রয়েছে।
- **Runtime validation still open:** browser/device interaction, Back Navigation ও state restoration regression।
- Donate popup source `index.html`-এ আছে; wallet-copy action owner-এর manual confirmation পেয়েছিল। পূর্ণ device test আলাদা।

### Phase 2 — Settings Architecture
- Implementation merged through [PR #12](https://github.com/quranix/quranix.github.io/pull/12), merge commit `2b02ab5c0e3163a36970b342fc0b126ac12fda4e`।
- Dedicated Font/Translation/Tafsir/Audio settings flow, single-owner Quran Reading Settings, theme catalog cleanup এবং backup compatibility code source-এ আছে।
- **Runtime validation still open:** settings save/cancel/reopen এবং local/cloud Backup/Restore end-to-end test।

### Phase 3 — Page UI & Design
- Tafsir dedicated page ও reader integration বর্তমান `js/tafsir.js` / `js/quran.js` / `css/features.css` source-এ রয়েছে; visual/offline runtime test এখনও প্রয়োজন।
- Profile, detailed Stats ও Backup/Restore UI-তে source changes করা হয়েছে:
  - `js/core.js`: Profile grouping, Stats cards/chart ও Quran progress bar।
  - `js/apps.js`: Local Backup/Restore এবং Cloud Sync sections-এর popup layout।
  - `js/cloud-sync.js`: Google Account, Drive permission, auto-backup ও manual action layout।
- এই UI changes-এর পর JavaScript syntax checks pass করেছে; **browser/mobile visual test ও end-to-end interaction test এখনও করা হয়নি**। এগুলো release version/cache bump হয়েছে—এমন দাবি করা হচ্ছে না।
- Phase 3-এর বাকি page-by-page design ও responsive validation পরিকল্পিত।

### Phase 4 — PWA & Phone Integration
- এই Phase মূলত roadmap/backlog। Notification, sensor, background behavior, Wake Lock ও device-specific integration প্রতিটি feature-এর জন্য permission, support detection এবং fallback review ছাড়া complete ধরা যাবে না।
- বর্তমান source-এ PWA manifest, Service Worker update system, notification-click handling, app shortcuts/file handlers ও কিছু audio/device integration আছে; পূর্ণ device coverage যাচাই বাকি।

### Phase 5 — Offline, Data & Security
- Current offline architecture ও Android asset exclusions উপরের Service Worker/Android sections-এ নথিভুক্ত।
- Hadith collection dataset: ৬টি collection, ৩৩৭টি chapter file, ৩৪,৩২৯ records; 2026-12-16 metadata consistency audit pass করেছে। Record-content freshness বা প্রতিটি flagged/Arabic-empty text source verification সম্পন্ন—এমন দাবি নয়; বিস্তারিত `docs/implementation/qx-hadith-review.md`।
- Tracker iframe-এর Android offline asset resolution, Hadith package/offline behavior, district-image offline policy এবং Mushaf/Tafsir runtime behavior যাচাই বাকি।

### Phase 6 — Final Audit & Release Readiness
- Static source checks, browser/PWA tests, Android build/runtime tests এবং release-manifest checks আলাদা evidence হিসেবে রাখতে হবে।
- Current open checklist: `docs/REPOSITORY-INTEGRITY-PHASES.md`। ওই file-এর deletion rule অক্ষুণ্ণ থাকবে; unresolved test থাকলে file delete করা যাবে না।

### Known validation gaps
- JavaScript syntax/static validation runtime correctness প্রমাণ করে না।
- 2026-12-16 source/tree comparison-এ `update.json`-এর byte size `js/core.js`, `js/apps.js` ও `js/cloud-sync.js`-এর বর্তমান size-এর সঙ্গে মেলেনি; release preparation-এ manifest refresh ও `npm run validate:update` পুনরায় চালাতে হবে।
- Browser desktop/mobile, PWA install/update/offline, Android debug/release, OAuth/Drive এবং local/cloud Backup/Restore-এর বাস্তব পরীক্ষা সম্পন্ন না হওয়া পর্যন্ত এগুলো open থাকবে।
- পুরোনো v2.0.217 status, CSS override counts এবং marker counts বর্তমান scan নয়; নতুন scan ছাড়া এগুলোকে current finding হিসেবে ব্যবহার করা যাবে না।
