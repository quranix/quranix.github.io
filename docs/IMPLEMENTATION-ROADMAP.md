# Quranix — Implementation Roadmap & Structure Map

> **Purpose:** এই ডকুমেন্টে Quranix-এর পরবর্তী UI, navigation, settings, PWA ও offline উন্নয়নের পরিকল্পনা এবং কোন অংশ কোথায় থাকবে তার কাঠামোগত মানচিত্র রাখা হয়েছে। এটি পরিকল্পনা; এখানে তালিকাভুক্ত কোনো কাজ সম্পন্ন হয়েছে—এমন দাবি নয়।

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
- Home, Prayer, Quran, Dua & Tasbih এবং More—এই পাঁচটি Footer navigation item-এর ভূমিকা ও page switching ঠিক করা।
- প্রতিটি page-এর active state, back navigation এবং পুনরায় page-এ ফিরলে state restore যাচাই।
- একই page-এ যাওয়ার duplicate navigation entry সরানো।
- Footer navigation ও More menu-র দায়িত্ব আলাদা রাখা।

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
| Home | Global Search এবং প্রয়োজনীয় Home shortcuts |
| Prayer | Location এবং Prayer Settings |
| Quran | Search এবং Reading Settings |
| Dua | Category browsing এবং Dua Search |
| Tasbih | Dhikr selection এবং counting sound/vibration settings |
| Hadith | Hadith Search এবং topic/category browsing |
| Ramadan | Ramadan Calendar এবং Suhoor/Iftar times |
| Tracker | Statistics এবং habit/task customization |
| Dictionary | Word Search এবং word-type selection |
| 99 Names | Name Search এবং meaning/explanation |

- Page বদলালে header controls-ও active page অনুযায়ী বদলাবে।
- কোনো control যে page-এ কার্যকর নয়, সেখানে সেটি দেখানো যাবে না।
- Search control-এর local/global behavior page-এর বিদ্যমান search capability অনুযায়ী নির্ধারিত হবে।

### 1.4 Navigation and page relationship
- Footer page, More page এবং sub-page-এর hierarchy নির্ধারণ।
- Popup, bottom sheet ও full-page navigation-এর সঠিক ব্যবহার নির্ধারণ।
- Direct link/shortcut থেকে page খুললেও সঠিক header ও back behavior নিশ্চিত করা।
- Navigation-এর accessibility, touch target ও responsive behavior যাচাই।

**Phase 1 completion condition:** সব page কোথায় থাকবে, কীভাবে খোলা হবে, কোন header control দেখাবে এবং More-এর item কীভাবে grouped হবে—এসব নির্দিষ্ট ও duplicate-free হতে হবে।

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

**Phase 2 completion condition:** প্রতিটি setting-এর একটিমাত্র নির্দিষ্ট অবস্থান, পরিষ্কার save/cancel behavior এবং duplicate-free settings architecture থাকতে হবে।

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
| Home | Global Search, Home shortcuts |
| Prayer | Location, Prayer Settings |
| Quran | Search, Reading Settings |
| Dua | Category browsing, Dua Search |
| Tasbih | Dhikr selection, sound/vibration |
| Hadith | Search, topic/category browsing |
| Ramadan | Calendar, Suhoor/Iftar times |
| Tracker | Statistics, habit/task customization |
| Dictionary | Word Search, word-type selection |
| 99 Names | Name Search, meaning/explanation |

## 4. Feature-to-file responsibility map

এই ম্যাপ সম্ভাব্য file ownership নির্দেশ করে; বাস্তব edit-এর আগে সংশ্লিষ্ট source ও function পুনরায় যাচাই করতে হবে।

| Layer / responsibility | Main files |
|---|---|
| App shell, page containers, header/footer markup | index.html |
| Common layout, modal, buttons, inputs | css/base.css |
| Fonts, icons ও theme variables | css/fonts-themes.css |
| Quran reader, ayah, Tafsir ও audio visual styles | css/txt-audio.css |
| Prayer, Dua, Tasbih, Hadith, Tracker ও tool styles | css/tools.css |
| Settings ও settings popup styles | css/settings.css |
| Quran core, data loading, offline content ও package logic | js/quran-core.js |
| Ayah cards, shared sheets, audio engine ও helpers | js/quran-cards.js |
| Quran tabs, reader shell ও Surah/Juz rendering | js/quran-pages.js |
| Main navigation, Prayer, Qibla, Dua ও Tasbih logic | js/app-core.js |
| Settings, preferences, Help, backup/restore ও More menu | js/app-settings.js |
| Tracker, Khatam, Hijri, Hifz, Tajweed, PWA ও other feature logic | js/app-features.js |
| Quran topic data | data/topics.js |
| Dictionary data | data/dictionary.js |
| Hadith data | data/hadith.js |
| Main Quran text/data | quran-data.js |
| PWA metadata | manifest.json |
| Offline asset cache and Service Worker lifecycle | sw.js |

### Tafsir-specific file path

- **Rendering / content flow:** প্রথমে js/quran-core.js, js/quran-cards.js এবং js/quran-pages.js-এ Tafsir-এর বর্তমান implementation খুঁজতে হবে।
- **Visual design:** css/txt-audio.css-এ সংশ্লিষ্ট Tafsir selector ও responsive rules পর্যালোচনা করতে হবে।
- **Settings:** Tafsir source/selection-এর preference flow js/app-settings.js ও Quran reader integration-এর সঙ্গে মিলিয়ে দেখতে হবে।
- **Offline:** Tafsir data/package cache-এর প্রকৃত flow যাচাই করে প্রয়োজন হলে Service Worker asset strategy পর্যালোচনা করতে হবে।

বিস্তারিত বর্তমান file/section index repository-র README.md-এর **Quranix — বিস্তারিত Feature & File Map** অংশে রাখা আছে। এই roadmap সেটির বিকল্প নয়।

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

**বর্তমান অবস্থা:** এই Roadmap নথিভুক্ত। Phase 1 implementation শুরু বা সম্পন্ন হয়েছে—এমন status এখানে দেওয়া হয়নি।
