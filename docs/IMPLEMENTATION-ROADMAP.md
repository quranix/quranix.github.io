# Quranix — Implementation Roadmap & Structure Map

> **Purpose:** এই ডকুমেন্টে Quranix-এর UI/navigation/settings specification, feature architecture, source structure map এবং বর্তমান pending work checklist রাখা হয়েছে। Part A–C স্থায়ী specification/reference; Part D একমাত্র actionable pending list। Git commit history-ই source পরিবর্তনের ইতিহাস।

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

### 4.9 Wi-Fi-only PWA update policy

- Update checks, update downloads এবং Service Worker registration/update কেবল নির্ভরযোগ্যভাবে Wi-Fi বা wired Ethernet শনাক্ত হলে চালানোর নীতি; mobile/cellular, offline ও unknown connection type fail-closed থাকবে।
- Network Information API unsupported বা connection type unknown হলে fail-closed behavior ও পরিষ্কার user feedback প্রয়োজন।
- Browser/OS API সীমাবদ্ধতার কারণে সব device-এ Wi-Fi-only behavior guarantee করা যাবে না; supported browser/device matrix দিয়ে যাচাই করতে হবে।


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
- Hadith chapter data ও district images Android web bundle থেকে বাদ থাকে; Hadith-এর local package-store lookup/runtime fetch এবং district image network fallback যাচাই, offline availability সম্পর্কে UI wording বাস্তব behavior-এর সঙ্গে মিলিয়ে রাখা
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

`index.html` বর্তমানে scripts এই ক্রমে load করে:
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

Service Worker-এর core assets install-এর সময় প্রয়োজন; lazy assets প্রথম ব্যবহারে cache হয়। Full-surah audio আলাদা `quranix-full-surah-audio-v1` cache ব্যবহার করে। Hadith chapter files and district images are not in the current core/lazy lists. The Android preparation script excludes `data/hadith/` and `data/districts/`; test online fetch and downloaded-package behavior separately. Update `sw.js` only after all runtime source/assets are final.

### Tafsir-specific file path

- **Rendering / content flow:** `js/quran.js`-এ `[SHEET: Tafseer]` section এবং সংশ্লিষ্ট reader integration পর্যালোচনা করতে হবে।
- **Visual design:** `css/features.css`-এ Tafsir ও reader-সম্পর্কিত selectors দেখতে হবে।
- **Settings:** `js/apps.js`-এ Tafsir selection popup/preference flow এবং `js/quran.js`-এর reader integration মিলিয়ে দেখতে হবে।
- **Offline:** Tafsir data/package-এর প্রকৃত storage/cache flow যাচাই করে প্রয়োজন হলে `sw.js` strategy পর্যালোচনা করতে হবে.

বিস্তারিত বর্তমান file map এই README-র **Repository Structure & File Map** অংশে রাখা হয়েছে.

---
---

# Part C — Change Workflow

1. সংশ্লিষ্ট specification ও structure map দেখে scope নিশ্চিত করতে হবে।
2. বর্তমান source-কে source of truth ধরে inspect করতে হবে; এই document একা implementation প্রমাণ নয়।
3. HTML/DOM, JavaScript, CSS ও data dependency একসঙ্গে review করতে হবে।
4. Minimal scoped change করতে হবে; unrelated file বা feature edit নয়।
5. Static checks এবং প্রয়োজনীয় browser/device runtime tests আলাদা করে চালাতে হবে।
6. Git commit history source changes-এর ইতিহাস হিসেবে ব্যবহার করতে হবে; এই roadmap-এ completed task বা commit list রাখা হবে না।
7. সব source/data/style/asset change শেষ হলে Service Worker update ও release metadata শেষ ধাপে করতে হবে.

---

# Part D — Current Pending Work Checklist

> এই Part-ই Quranix-এর একমাত্র actionable pending list। Part A–C-এর specification/structure reference এবং Part D-এর verification checklist আলাদা উদ্দেশ্যে ব্যবহৃত হবে। কোনো item বাস্তবে সম্পন্ন ও নির্ধারিত verification পাস করলে তবেই checkbox চিহ্নিত/সরানো যাবে।

## Phase 0 — Findings Revalidation

**01.** [x] Current source ও data integrity static review করে নতুন বা আগে থেকে অমীমাংসিত findings শনাক্ত করা; runtime-only checks সংশ্লিষ্ট phase-এ থাকবে।
**02.** [x] প্রতিটি unresolved finding-কে bug, data integrity, code quality, security/privacy অথবা runtime-only verification হিসেবে শ্রেণিবদ্ধ করা।
**03.** [x] পুরোনো বা অপ্রাসঙ্গিক finding pending list থেকে বাদ দেওয়া; stale documentation references সংশোধন করা হয়েছে।

## Phase 1 — PWA Update & Cache Integrity

### 1.1 Wi-Fi-only update gate

**04.** [ ] Supported target browsers-এ Wi-Fi detection পরীক্ষা।
**05.** [ ] Network Information API unsupported/unknown হলে update check ও download fail-closed behavior এবং user-facing message পরীক্ষা।
**06.** [ ] Mobile data-তে প্রথমবার PWA খোলার সময় Service Worker registration হয় না; `online` event শুধু `update.json` পরীক্ষা করে। Wi-Fi ফেরার পরে page reload করে registration ও offline cache recovery পরীক্ষা।
**07.** [ ] Wi-Fi, Ethernet, mobile data, offline ও unknown connection type—পাঁচ অবস্থায় update check, download, registration এবং cache preservation পরীক্ষা; source gate Wi-Fi ও Ethernet গ্রহণ করে।
**08.** [ ] Browser/OS compatibility সীমাবদ্ধতা নথিভুক্ত করা; API support না থাকলে সর্বত্র Wi-Fi-only guarantee করা যাবে না।

### 1.2 Update regression

**09.** [ ] Fresh install থেকে update পরীক্ষা।
**10.** [ ] আগের version/cache থেকে current version-এ update পরীক্ষা।
**11.** [ ] Update চলাকালে network বিচ্ছিন্ন হলে recovery পরীক্ষা।
**12.** [ ] Update-এর পর Quran data, Tafsir, Hadith, Cloud Sync, font ও icon load পরীক্ষা।
**13.** [ ] Service Worker cache ও active controller version পরীক্ষা; শুধু `sw.js` cache key bump হলে, কিন্তু `index.html`/`update.json` version অপরিবর্তিত থাকলে waiting worker আটকে যায় কি না যাচাই।

## Phase 2 — Tafsir & Mushaf Runtime Regression

### 2.1 Tafsir

**14.** [ ] Loading, success, missing data, fetch failure ও error message flow পরীক্ষা।
**15.** [ ] Error handler-এর ভেতরে secondary error হয়ে UI আটকে যায় কি না পরীক্ষা।
**16.** [ ] Offline downloaded-package path পরীক্ষা।

### 2.2 Mushaf

**17.** [ ] Saved Mushaf page থেকে Resume পরীক্ষা।
**18.** [ ] Mushaf থেকে Back করলে আগের সঠিক page/position ফিরে আসে কি না পরীক্ষা।
**19.** [ ] Madani ও Indo-Pak—দুই layout-এ restore পরীক্ষা; backup-এ Mushaf layout plain string হিসেবে এবং page number সঠিকভাবে round-trip হয় কি না যাচাই।
**20.** [ ] Indo-Pak-এর 610-page boundary এবং Madina-এর 604-page boundary-তে saved page, backup restore ও Resume validation।
**21.** [ ] Quran surah/ayah resume flow regression পরীক্ষা।
**22.** [ ] Header/footer show-hide করলে page position অক্ষুণ্ণ থাকে কি না পরীক্ষা।

## Phase 3 — Hadith Data Integrity

### 3.1 Arabic-empty records

**23.** [ ] Hadith review-এর সংরক্ষিত scan summary অনুযায়ী Ibn Majah, chapter 9, hadith 1928 (local index 83)-এর Arabic text authoritative source দিয়ে যাচাই।
**24.** [ ] প্রতিটি record-এর নির্দিষ্ট authoritative Arabic source শনাক্ত করা।
**25.** [ ] Source পাওয়া গেলে Arabic text ও diacritics নির্ভুলভাবে মিলিয়ে দেখা।
**26.** [ ] নির্ভরযোগ্য source না পেলে record unresolved রাখা; অনুমান করে text যোগ নয়।
**27.** [ ] কোনো text সংশোধনের পরে record count, duplicate, chapter reference ও parse validation করা।

### 3.2 text_schema_issues

**28.** [ ] পুরোনো TSV inventory-এর 314 flagged row এবং পরবর্তী source baseline-এর 313 flagged record-এর ১টি পার্থক্য reconcile করে Bukhari-র অতিরিক্ত record শনাক্ত; এরপর প্রয়োজনমতো নতুন row-level scan তৈরি করে language, issue code, text field ও classification যাচাই। সংরক্ষিত summary একা row-level review-এর জন্য যথেষ্ট নয়।
**29.** [ ] False positive ও প্রকৃত missing/invalid text আলাদা করা।
**30.** [ ] Text ঠিক না করে flag সরানো যাবে না।
**31.** [ ] পরিবর্তনের পরে flagged count ও data integrity পুনরায় যাচাই।

### 3.3 Collection consistency

**32.** [ ] ছয়টি collection-এর chapter count, record count, duplicate ও reference consistency পুনরায় যাচাই।
**33.** [ ] Metadata consistency-কে source freshness বা hadith text verification হিসেবে গণ্য না করা।

## Phase 4 — Dictionary & Code Quality Regression

**34.** [ ] Word-by-Word lookup, diacritics stripping ও prefix fallback regression test।
**35.** [ ] Dictionary পরিবর্তনে unrelated translation entry হারায়নি তা পরীক্ষা।
**36.** [ ] Mode switch, Surah open, Juz open ও prayer alert behavior regression test।
**37.** [ ] সংশ্লিষ্ট feature-এ variable scope/redeclaration regression test।

## Phase 5 — Android, Offline Assets & Repository Hygiene

### 5.1 Tracker

**38.** [ ] Android offline অবস্থায় Tracker font ও assets load হয় কি না পরীক্ষা।
**39.** [ ] Tracker localStorage/data bridge ও existing functionality Android runtime-এ পরীক্ষা।

### 5.2 Android backup

**40.** [ ] Android device-এ app data backup/restore behavior পরীক্ষা; Mushaf layout/page-সহ local backup round-trip যাচাই।
**41.** [ ] Invalid/oversized backup, read failure ও storage write failure-এ Restore failure callback, rollback এবং UI completion পরীক্ষা।
**42.** [ ] OAuth/Cloud Backup-এর runtime behavior এবং token/permission handling পরীক্ষা; Cloud Restore failure হলে pending UI promise আটকে থাকে কি না যাচাই।

### 5.3 Mushaf assets

**43.** [ ] Mushaf SVG reference ও Android-generated plain SVG fallback runtime regression পরীক্ষা।

### 5.4 Repository assets

**44.** [ ] Existing audio বা Hadith data user approval ছাড়া remove/compress নয়।
**45.** [ ] বড় asset যোগের আগে repository এবং published-site size limit বিবেচনা।

## Phase 6 — Full Regression & Release Verification

### 6.1 Static checks

**46.** [ ] JavaScript-generated/dynamic asset references resolve হয় কি না পরীক্ষা।

### 6.2 Browser/PWA

**47.** [ ] Desktop browser startup, navigation ও console errors পরীক্ষা।
**48.** [ ] Mobile browser responsive layout ও navigation পরীক্ষা।
**49.** [ ] Tafsir success, loading, missing-data ও network-error states পরীক্ষা।
**50.** [ ] Mushaf Resume/Back ও page-position restoration পরীক্ষা।
**51.** [ ] Hadith search, chapter navigation ও detail display পরীক্ষা।
**52.** [ ] Word-by-Word dictionary regression পরীক্ষা।
**53.** [ ] Online-to-offline transition ও offline cold start পরীক্ষা।
**54.** [ ] পুরোনো installed PWA থেকে update পরীক্ষা।
**55.** [ ] Update failure/retry/recovery পরীক্ষা।

### 6.3 Android

**56.** [ ] npm run prepare:android চালিয়ে generated bundle যাচাই।
**57.** [ ] npx cap sync android যাচাই।
**58.** [ ] Android Studio থেকে APK build।
**59.** [ ] Tracker assets offline পরীক্ষা।
**60.** [ ] Mushaf, Tafsir, Hadith ও audio runtime পরীক্ষা।
**61.** [ ] Android backup/restore পরীক্ষা।
**62.** [ ] Debug/Release build-এ OAuth ও Cloud Backup regression পরীক্ষা।

### 6.4 Final release

**63.** [ ] Fresh install ও existing PWA update—দুই পথেই smoke test।
**64.** [ ] Static, Browser, PWA ও Android verification আলাদাভাবে নিশ্চিত।
**65.** [ ] সব pending task শেষ ও যাচাইকৃত হলে এই pending-list file delete করা।

## Quran reader improvements

**66.** [ ] Normal, Focus ও Study reading mode-এর প্রয়োজন/বর্তমান architecture যাচাই; mode switch-এ exact reading position অক্ষুণ্ণ রাখার design নির্ধারণ।
**67.** [ ] Arabic ও translation-এর font size, line-height, paragraph spacing এবং content width আলাদাভাবে নিয়ন্ত্রণের feasibility যাচাই।
**68.** [ ] Highlight ও note management উন্নয়ন এবং saved ayah-তে সরাসরি navigation-এর প্রয়োজন যাচাই।
**69.** [ ] Reading history filter ও resume/continue-reading flow পর্যালোচনা।
**70.** [ ] Audio range repeat, repeat count, queue/resume ও ayah synchronization বর্তমান player-এ duplicate audio engine ছাড়া বাস্তবায়নযোগ্য কি না যাচাই।
**71.** [ ] Keyboard navigation, screen-reader ও reduced-motion accessibility পরীক্ষা এবং প্রয়োজনীয় ঘাটতি সংশোধন।

### Personal data, Profile, Stats and backup

**72.** [ ] Local data, account status ও cloud action-এর UI/logic separation পর্যালোচনা।
**73.** [ ] Stats-এর প্রতিটি label কী গণনা করে তা যাচাই; surah-level history থেকে reading time বা ayah total অনুমান করা যাবে না।
**74.** [ ] Backup export/import schema compatibility ও round-trip যাচাই।
**75.** [ ] Restore-এর আগে কোন data overwrite হবে তা স্পষ্ট করা এবং বর্তমান data backup-এর সতর্কতা নিশ্চিত করা।
**76.** [ ] Multi-key import ব্যর্থ হলে partial state না রেখে rollback/error handling যাচাই।
**77.** [ ] Cloud sign-in ও Drive authorization আলাদা রাখা এবং Auto Backup opt-in নিশ্চিত করা।
**78.** [ ] Signed-out, signed-in, Drive permission denied/expired, offline, quota/error ও account-switch অবস্থায় backup/restore পরীক্ষা।

### Responsive UI, data and offline safeguards

**79.** [ ] দীর্ঘ বাংলা label, Arabic text, ছোট viewport overflow এবং keyboard focus—reader ও feature page-গুলোতে পরীক্ষা।
**80.** [ ] Light/Dark/System theme contrast এবং user font scaling পরীক্ষা।
**81.** [ ] Generated `quran-data.js` হাতে edit না করে source/generation workflow অক্ষুণ্ণ রাখা।
**82.** [ ] বিদ্যমান Quran, topics, dictionary, Mushaf ও Tafsir data store পুনর্ব্যবহার; duplicate data store তৈরি না করা।
**83.** [ ] Hadith data-এর Android exclusion ও runtime fetch path, audio manifest/download flow এবং Mushaf lazy/downloaded package behavior offline/online-এ যাচাই।
**84.** [ ] নতুন data package প্রয়োজন হলে schema/size validation, progress/error handling এবং delete/re-download path নির্ধারণ ও পরীক্ষা।
**85.** [ ] `manifest.json`-এ শুধু বাস্তবে supported shortcuts/file handlers রাখা হয়েছে কি না যাচাই।
**86.** [ ] `sw.js`-এর core asset list startup dependencies পূরণ করে এবং lazy assets lazy-ই থাকে কি না যাচাই।
**87.** [ ] Local Backup export/import round-trip, failed Restore rollback, explicit Drive authorization, opt-in Auto Backup এবং Mushaf/Tafsir offline paths-এর acceptance verification সম্পন্ন করা।


## Final task — Asset size & manifest sync

> এই কাজটি অন্য সব source, data, style, asset ও runtime verification শেষ হওয়ার পরে করতে হবে।

**88.** [ ] Release version/notes চূড়ান্ত হলে npm run update:sizes চালিয়ে update.json-এর সব asset byte size refresh।
**89.** [ ] npm run validate:update pass নিশ্চিত করা।
**90.** [ ] GitHub Actions validation result পরীক্ষা।
**91.** [ ] Manifest-এর file count, paths, individual sizes ও total download size বর্তমান release-এর সঙ্গে মেলে কি না যাচাই।

---
