# Quranix --- পুরোনো কথোপকথনের গুরুত্বপূর্ণ তথ্য

**ঐতিহাসিক কথোপকথনের তারিখ:** ৫ ডিসেম্বর ২০২৬\
**বর্তমান source sync:** ১৬ ডিসেম্বর ২০২৬\
**উদ্দেশ্য:** পুরোনো Quranix কথোপকথন থেকে গুরুত্বপূর্ণ সিদ্ধান্ত, নিয়ম, কাজের
ইতিহাস ও অসমাপ্ত কাজ এক জায়গায় রাখা।\
**নোট:** এটি কথোপকথন থেকে উদ্ধার করা সারাংশ; প্রতিটি item-এর বর্তমান
repository status আলাদাভাবে যাচাই করা হয়নি।

## ০.১ বর্তমান source snapshot — 2026-12-16

এই অংশটি বর্তমান `main` branch-এর code inspection থেকে তৈরি। নিচের পুরোনো কথোপকথন, branch/commit reference, task register ও phase status-গুলো ঐতিহাসিক নোট; এই snapshot-এর সঙ্গে বিরোধ হলে বর্তমান source এবং সংশ্লিষ্ট নতুন verification log-কে অগ্রাধিকার দিতে হবে।

### Release/source alignment
- `index.html`: `v2.0.353`
- `sw.js`: `quranix-v2.0.353`
- `update.json`: `v2.0.353`, 40-file manifest
- Android: `versionCode 353`, `versionName 2.0.353`
- সতর্কতা: version label v2.0.353 থাকলেও `main`-এ ওই release label-এর পরেও source commits হয়েছে। তাই এই version string-কে সব পরবর্তী source edit-এর deployed/released status হিসেবে ধরা যাবে না।
- 2026-12-16 comparison-এ `update.json`-এর byte sizes `js/core.js`, `js/apps.js` ও `js/cloud-sync.js`-এর বর্তমান source size থেকে পুরোনো পাওয়া গেছে। Release metadata/cache update এখনো করা হয়নি।

### বর্তমান JavaScript loading order
`index.html`-এ source order:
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

CSS order: `css/settings.css` → `css/features.css`।

### Current module ownership
- Quran reader: `js/quran.js`; Mushaf renderer: `js/mushaf.js`; Tafsir page: `js/tafsir.js`।
- Shared navigation/search, Profile ও detailed Stats: `js/core.js`।
- Tracker, app tools এবং Local Backup/Restore popup/import/export: `js/apps.js`।
- Google sign-in, Drive authorization ও Cloud Backup/Restore: `js/cloud-sync.js`।
- Download queue, offline packages ও IndexedDB content store: `js/download-manager.js`।
- Hadith catalog/loader: `data/hadith.js`; six collections-এর chapter data: `data/hadith/<collection>/`।

### Current offline/storage facts
- Service Worker: 27 core assets, 30 lazy assets; lazy asset প্রথম ব্যবহারে cache হতে পারে এবং পরবর্তী update-এ আগে cache হওয়া asset revalidate হয়।
- Full-surah audio cache আলাদা: `quranix-full-surah-audio-v1`; Android bundle-এ audio files নয়, manifest কপি হয়।
- Android preparation `data/hadith/` ও `data/districts/` বাদ দেয়।
- Indo-Pak Mushaf data/font lazy assets; Madina data/font user Download Manager দিয়ে download করলে `quranix-content` IndexedDB-তে রাখা হয়।
- Tafsir data flow: cache → local downloaded package → CDN fallback।
- Cloud authentication ও Drive authorization আলাদা; Drive access token `js/cloud-sync.js`-এর memory-তে থাকে। Auto-backup preference key `qx_cloud_auto_backup_v1`; auto-backup opt-in।

### 2026-12-16 Profile/Stats/Backup UI source updates
- `js/core.js`: Profile grouping, detailed Stats layout ও Quran progress bar।
- `js/apps.js`: Local Backup/Restore ও Cloud Backup section-এর popup layout।
- `js/cloud-sync.js`: Google Account, Drive permission, Auto Backup ও manual Cloud Backup/Restore controls।
- সংশ্লিষ্ট source commits: `13c6b75`, `448a3d0`, `2aaad70`, `9e8b06f`, `323df05`।
- JavaScript syntax checks pass করেছে; browser/mobile visual testing এবং local/cloud end-to-end Backup/Restore test এখনো সম্পন্ন বলে নথিভুক্ত নয়। এই UI edits-এর জন্য release version/cache bump হয়েছে—এমন দাবিও করা হচ্ছে না।

### Current Hadith metadata audit
2026-12-16-এর metadata recheck `docs/implementation/qx-hadith-review.md`-এর section 0.1-এ আছে। ছয় collection-এর chapter count, ID/title mapping ও total record count consistency pass করেছে। এটি source freshness বা প্রতিটি Arabic-empty/schema-flagged record-এর text verification নয়।

---
------------------------------------------------------------------------

## ১. স্থায়ী Development Rules

-   অ্যাপটি offline-first এবং ব্যবহারকারীদের জন্য বিনামূল্যে রাখতে হবে।
-   আগে source review, তারপর findings/task list, এরপর phase অনুযায়ী
    implementation।
-   অপ্রয়োজনীয় বা অনুরোধের বাইরে কোনো পরিবর্তন নয়।
-   স্পষ্ট অনুমতি ছাড়া commit, push, merge বা branch delete করা যাবে না।
-   ব্যবহারকারীর অনুমতি ছাড়া GPS, compass/sensor, microphone, camera,
    notifications, vibration, background activity, audio বা sync চালু করা
    যাবে না।
-   `!important` ব্যবহার নয়; নতুন duplicate CSS override নয়---প্রয়োজনে
    বিদ্যমান rule সম্পাদনা।
-   `[NAME] start/end` marker অক্ষুণ্ণ রাখতে হবে।
-   CSS rule order ও JavaScript load order অকারণে পরিবর্তন নয়।
-   Code minify করা যাবে না।
-   সব সংশ্লিষ্ট implementation/edit শেষ হওয়ার পরে `sw.js` cache update
    করতে হবে।
-   কোনো feature-এর permission বা execution behaviour গোপনে/স্বয়ংক্রিয়ভাবে
    চালু করা যাবে না।

## ২. Repository ও Branch History

-   Repository: `quranix/quranix.github.io`
-   Public site: https://quranix.github.io/
-   Production branch: `main`
-   আগে ব্যবহৃত branch: `codex/quranix-fix`; `codex/quranix-maintenance`
    নিয়ে কাজ না করার নির্দেশ ছিল।
-   পরবর্তী audit-এ branch listing-এ `main`,
    `docs/readme-current-structure`, `docs/readme-roadmap-sync` দেখা
    গিয়েছিল। বর্তমান branch list সময়ের সঙ্গে বদলাতে পারে।
-   PR #11: Navigation/shared list architecture --- merged।
-   PR #12: Settings architecture ও backup compatibility --- merged।
-   Audit snapshot-এ main HEAD:
    `2beb63ebce43be6f33ac700d92511f8f94679d61`। এটি ঐ সময়ের snapshot,
    বর্তমান HEAD ধরে নেওয়া যাবে না।
-   PR #11 ও #12-এ `sw.js` অপরিবর্তিত ছিল বলে audit record-এ উল্লেখ আছে।
-   কোনো নতুন repository operation করার আগে বর্তমান branch/commit state
    পুনরায় যাচাই করতে হবে।

## ৩. Navigation ও Header সিদ্ধান্ত

-   Main footer pages: Prayer/Namaz, Qur'an, Dua & Tasbih, More।
-   Home হলো landing page।
-   শুধু main pages-এর জন্য custom header controls।
-   Qur'an header: Search + Reading Settings।
-   Dua: category browsing + dua search।
-   Tasbih: dhikr selection + counting sound/vibration controls।
-   Hadith: hadith search + topic/category browsing।
-   Ramadan: calendar + Suhoor/Iftar times।
-   Tracker: statistics + habit/task customization।
-   Dictionary: word search + word type।
-   Home ও More: Global Search + grid navigation।
-   Global Search শুধু Home ও More থেকে; Qur'an Search page-specific।
-   Global Search-এর layout Qur'an Menu থেকে আলাদা হবে।
-   Prayer, Qur'an, Dua-Tasbih header-এ dark toggle বা grid menu থাকবে
    না।
-   Header dark toggle সরিয়ে Light/Dark/System theme control Settings-এ
    রাখতে হবে।
-   99 Names-এর জন্য আলাদা custom header control প্রয়োজন নেই।

## ৪. Settings Architecture

-   "Customization" নাম পরিবর্তন করে "Settings"।
-   Theme options: Light / Dark / System।
-   Font, Translation, Tafsir ও Audio controls popup/dedicated settings
    interface-এ থাকবে।
-   Popup-এ Cancel/Done থাকবে।
-   পুরোনো settings controls এবং dedicated settings page একই shared state
    ব্যবহার করবে।
-   এক জায়গায় পরিবর্তন করলে অন্য জায়গায়ও state synchronize হবে।
-   Cancel অসমাপ্ত পরিবর্তন বাতিল করবে; Done পরিবর্তন সংরক্ষণ করবে।
-   Grid navigation থেকে Audio/Translation/Tafsir/Font change entries
    সরাতে হবে।
-   Gestures section collapsible।
-   Hifz, Tajweed ও word-by-word controls শুধু Qur'an page-এ।
-   Tajweed hints on-demand, centered; "রঙের নির্দেশিকা" title/icon নয়।
-   Backup/Restore compatibility বজায় রাখতে হবে।

## ৫. Design System ও List Picker

-   `themes.json` হবে single theme source, default theme-সহ।
-   Shanti এবং আরও একটি theme সবসময় available; অন্য theme seasonal হতে
    পারে।
-   Theme 9 ও 10 বাদ দেওয়ার সিদ্ধান্ত ছিল।
-   CSS variables-কে design foundation করতে হবে; ad hoc hex overrides
    নয়।
-   Light theme hover যেন অতিরিক্ত dark/sticky না হয়।
-   Shanti popover surface ayah color-এর নিচে ঢাকা বা transparent হওয়া
    চলবে।
-   List Picker-এর একটি core এবং দুটি presentation:
    -   Mobile/Tablet: Bottom Sheet
    -   Desktop: Dropdown
-   Popover presentation বাদ।
-   List size ৭টির বেশি হলে Search দেখানো।
-   Keyboard navigation, ARIA, Bangla-English digit matching বজায় রাখা।
-   Keyboard খোলা থাকলে Bottom Sheet ঢেকে ফেলা যাবে না।

## ৬. Fonts ও Icon Assets

-   Default Bangla font: Noto Serif Bangla।
-   Default Arabic font: Scheherazade New।
-   Amiri font-ও থাকবে।
-   Tiro Bangla font যোগ করার সিদ্ধান্ত।
-   Tiro Bangla files হিসেবে `TiroBangla-Regular-bn.woff2`,
    `TiroBangla-Italic-bn.woff2` এবং license file উল্লেখ ছিল।
-   Latest `islamic-icons.ttf`-কে Bismillah ও Rehal-এর base asset হিসেবে
    ব্যবহার করতে হবে।
-   Icon কাজের জন্য TTF/WOFF2 asset অগ্রাধিকার; অনুপযুক্ত Material icon জোর
    করে ব্যবহার নয়।
-   ঐতিহাসিক icon font SHA: `f8fcc116b2b7d39c88d55cd17bf86c836afd56ce`।
-   ঐ font-এ ৫১ glyph / ৭৭ mapping-এর কথা audit record-এ ছিল।
-   Bismillah U+E860, Rehal U+E861, Qibla U+E854, Hijri U+E806, Qurbani
    U+E804 mapping উল্লেখ ছিল; mapping/visual verification প্রয়োজন।
-   Bismillah ও Surah banner কাজ এক পর্যায়ে hold-এ রাখা হয়েছিল। পরবর্তী
    অনুমোদন ছাড়া পুরোনো hold-কে implementation permission ধরা যাবে না।
-   Banner requirements: Surah 1 ও 9-এ Bismillah নয়; শুধু banner-এর ভিতরের
    Bismillah top margin সংশোধন; diagonal alignment; asset final হলে
    `.qx-sb-div` divider অপসারণ।

## ৭. Page-specific Requirements

### Qur'an

-   Search page-specific থাকবে।
-   Reading Settings-এ font, translation, tafsir ও audio Qari controls।
-   Hifz/Tajweed/word-by-word controls শুধু Qur'an page-এ।
-   Tajweed hints on-demand।

### Hadith

-   "QX সংকলন" → "QX হাদিস সংকলন"।
-   Kutubus Sittah title-এ "(আয়াত স্টাইল)" থাকবে না।
-   ছয়টি বই একই card style।
-   Tagline নয়।
-   Detail header-এ back button; অপ্রয়োজনীয় extra row নয়।
-   Number ও quick menu একই line-এ।
-   Arabic/Bangla/English content padding ঠিক রাখা।
-   Book/chapter labels italic।

### Download Manager

-   Main popup: grid + storage graph।
-   Folder contents-এ internal search/view controls নয়।
-   Non-downloaded items আলাদা; downloaded items full width।
-   Completed/Incomplete category শুধু All Files folder-এ।
-   "Offline reading" wording বাদ।
-   নির্দিষ্ট UI task ছাড়া logic, IndexedDB বা localStorage পরিবর্তন নয়।

### Prayer / Qibla

-   Dynamic Qibla compass।
-   Device light/dark synchronization।
-   Sensor/location permission স্পষ্টভাবে ব্যবহারকারীর সম্মতির ওপর নির্ভরশীল।

### Help / Donate

-   Help ও Donate আলাদা।
-   Donate-এ bKash/Rocket/Nagad/Upay copy + open action।
-   Help page-এ user guide।

### Tracker

-   Today's Goal: 5 / 10 / 20 / Custom।
-   চারটি Custom Habit suggestion-এর record আছে।
-   Tracker Ring-এ পাঁচটি category, single multicolor ring এবং clickable
    legend-এর record আছে।
-   এসবের browser/device visual validation আলাদাভাবে প্রয়োজন।

## ৮. PWA--Phone Integration Backlog

মোট ৬৩টি item, ৮টি category:

  Category                             Item range    Count
  ---------------------------------- ------------ --------
  Notifications & Reminders                  1--9        9
  Sensors & Hardware                       10--18        9
  Audio & Lock Screen                      19--25        7
  App Integration                          26--32        7
  Location & Time                          33--38        6
  Home Screen & App Experience             39--49       11
  Personalization & Habit Tracking         50--57        8
  Security & Device Integration            58--63        6
  **Total**                             **1--63**   **63**

উদ্ধার করা উদাহরণ: - Prayer-time ও Adhan notifications। - Qur'an, adhkar
ও dua reminders। - Tasbih-goal notifications। - Ramadan Suhoor/Iftar
notifications। - Custom reminders। - Notification থেকে সংশ্লিষ্ট app page
খোলা। - Dynamic Qibla। - Device theme synchronization।

**সতর্কতা:** মূল ৬৩টি item-এর exact wording উদ্ধার হয়নি। উপরোক্ত উদাহরণ পূর্ণ
তালিকা নয়; অনুপস্থিত item অনুমান করে পূরণ করা যাবে না।

## ৯. Phase / Implementation History

Consolidated roadmap-এর phase:

1.  Navigation ও shared list architecture।
2.  Settings architecture ও backup compatibility।
3.  Page UI / Tracker / visual components।
4.  PWA & Phone Integration।
5.  Offline, Data & Security।
6.  Final Audit / release readiness।

ঐতিহাসিক কথোপকথনে Dedicated Settings Pages-কে আলাদা Phase 4 এবং Service
Worker migration-কে Phase 5 বলার পুরোনো numbering-ও ছিল। সেটিকে
consolidated roadmap-এর phase numbering-এর সঙ্গে গুলিয়ে ফেলা যাবে না।

### Phase 1

-   PR #11 merged।
-   Navigation/shared list architecture।
-   More groups, Global Search layout separation, page-specific search,
    99 Names header controls removal, list picker architecture।
-   Device/browser interaction, back navigation/state restoration ও
    Donate action validation বাকি ছিল।

### Phase 2

-   PR #12 merged।
-   Settings architecture, font/translation/tafsir/audio popup,
    duplicate settings renderer removal, theme catalog cleanup,
    Backup/Restore compatibility।
-   Device/browser interaction এবং end-to-end backup/restore validation
    বাকি ছিল।

### Phase 3

১ ডিসেম্বরের historical record: - Today's Goal options। - Custom Habit
suggestions। - Tracker Ring UI। - ZIP, syntax ও HTML validation সম্পন্ন
হওয়ার রেকর্ড। - Browser runtime ও real-device visual testing নিশ্চিত নয়।

### Phase 4

৪ ডিসেম্বরের audit: - Dynamic Qibla, GPS/manual location, Surah Audio
Media Session, Manifest ও Service Worker-এর existing/partial
functionality চিহ্নিত। - Backup/Restore ও Local Preferences আংশিক। -
Prayer notification scheduler, push/background notification, Wake Lock,
permission handling, offline ও device compatibility validation-এ ঘাটতি
চিহ্নিত। - ঐ audit snapshot-এ Phase 4 implementation শুরু হয়নি বলে লেখা
ছিল।

### Phase 5

-   Service Worker cache/version migration।
-   Offline regression।
-   Data integrity ও security review।
-   Persistence এবং Backup/Restore validation।
-   `sw.js` update সব implementation edit শেষে।

### Phase 6

-   Accessibility।
-   Cross-browser compatibility।
-   Mobile/Tablet/Desktop validation।
-   Performance।
-   Offline এবং data-integrity regression।
-   Release readiness।

## ১০. Findings ও UI Detail Task Register

-   Findings #1--27-এর সম্পূর্ণ original wording উদ্ধার হয়নি।
-   পুরোনো status snapshots একে অপরের সঙ্গে পুরোপুরি মেলে না; তাই
    snapshot-গুলো আলাদা historical evidence হিসেবে রাখতে হবে।
-   এক snapshot-এ #1, #5, #11, #20 Fixed; #2--#4, #6--#10, #13, #16, #18
    Partial; #12 Missing info; #15 Draft; #17, #19, #23 Verification
    pending; #22 Mainly fixed; #14, #21, #24--#27 Pending/bug ছিল।
-   পরবর্তী Phase A update-এ #21, #23, #25, #27 Done বলা হয়েছিল এবং পাঁচটি
    CSS file edit হয়েছিল। বর্তমান repository-তে তা পুনরায় যাচাই করতে হবে।
-   UI Detail Task Register-এ ১৪টি UI task এবং Gesture Icon follow-up
    #15--#17 ছিল।
-   Register-এ Saved Card, Hadith quick actions, Bismillah,
    word-by-word, Hijri, Ayah action menu, bottom audio controls, Qur'an
    daily goal, Tracker suggestions, Donate/support spacing, Tracker
    visualization, Ayah image download, Floating audio, Header logo
    অন্তর্ভুক্ত।
-   Ayah image download ও Floating audio-এর source আগে থেকেই আছে বলে
    record-এ উল্লেখ; নতুন করে recreate করা যাবে না।
-   Gesture Icon tasks: renderer, mapping, visual validation।
-   Relevant docs:
    -   `docs/IMPLEMENTATION-ROADMAP.md`
    -   `docs/P1-P4-CHANGELOG-VERIFICATION.md`
    -   `docs/UI-DETAIL-TASK-REGISTER.md`
    -   `docs/GESTURE-ICON-FOLLOW-UP-TASKS.md`

## ১১. অন্যান্য ঐতিহাসিক তথ্য

-   Donate fix commit `c15eb63a` এবং `sw.js` cache update commit
    `f1b21619` historical record-এ আছে; visual/device testing pending
    ছিল।
-   `f1b21619436d2b0f8450bfd99ac080e2bc3c59ba` commit reference-ও পাওয়া
    গিয়েছিল।
-   Phase 1--3 এবং audio-related ZIP archive-এর নাম পুরোনো কথোপকথনে পাওয়া
    গেছে; ZIP-গুলোর পূর্ণ content এখানে যাচাই করা হয়নি।
-   `islami-icons-reviewed.zip`-এ ১১টি SVG-এর কাজ ছিল বলে record আছে।
-   ৫১৮টি SVG-এর ZIP তৈরি হয়েছিল---এমন নিশ্চিত প্রমাণ পাওয়া যায়নি।
-   `qxbkup/qxbkup` repository-তে backup/mirror করার অনুরোধ ছিল; backup
    সম্পন্ন হয়েছিল কি না নিশ্চিত নয়।
-   Core file review-তে `README.md`, `index.html`, `js/quran.js`,
    `js/apps.js`, `sw.js`, `manifest.json`, `themes.json`, `NOTICE.md`
    উল্লেখ ছিল; সব বড় data/audio/font file তখন পর্যালোচনা হয়নি।

## ১২. এখনো অসম্পূর্ণ / পুনরায় যাচাই প্রয়োজন

1.  PWA backlog-এর ৬৩টি item-এর exact original wording।
2.  Findings #1--27-এর original descriptions ও current status।
3.  Phase 3 browser/runtime ও real-device validation।
4.  Phase 4-এর পূর্ণ task-by-task implementation plan ও permission design।
5.  Phase 5 Service Worker migration history এবং offline regression।
6.  Phase 6 test results।
7.  UI Detail Task Register-এর বর্তমান visual verification।
8.  Backup/Restore end-to-end test।
9.  Current GitHub branch/commit state এবং পুরোনো ZIP/branch history
    reconciliation।
10. পুরোনো conversation-গুলোর সঠিক title/ID mapping---যাতে ভুল conversation
    delete না হয়।

------------------------------------------------------------------------

## ১৩. Conversation Cleanup-এর অবস্থা

-   পুরোনো কথোপকথনের গুরুত্বপূর্ণ বিষয়গুলো এই নথিতে একত্র করা হয়েছে।
-   কিছু কথোপকথনের exact title বা ID উদ্ধার হয়নি।
-   কোনো পুরোনো conversation এই প্রক্রিয়ায় delete বা archive করা হয়নি।
-   ChatGPT conversation history থেকে assistant নিজে সরাসরি conversation
    delete করতে পারে না।
-   এই Markdown নথি হলো সারাংশ; এটি নিজে থেকে GitHub repository-তে যোগ
    করা হয়নি।

**শেষ কথা:** যেসব তথ্য নিশ্চিতভাবে উদ্ধার হয়েছে সেগুলো রাখা হয়েছে; যেগুলোর
wording বা status অনিশ্চিত, সেগুলোকে স্পষ্টভাবে অসম্পূর্ণ হিসেবে চিহ্নিত করা
হয়েছে।

------------------------------------------------------------------------

# সংযুক্ত GitHub `docs/` নথি

> Source: `quranix/quranix.github.io`, branch `main`; retrieved
> 2026-12-05. নিচে docs directory-তে থাকা তিনটি Markdown file-এর সম্পূর্ণ
> content যুক্ত করা হয়েছে। Original wording ও status অপরিবর্তিত রাখা হয়েছে।

------------------------------------------------------------------------

# Appendix A --- `docs/IMPLEMENTATION-ROADMAP.md`

# Quranix --- Implementation Roadmap & Structure Map

> **Purpose:** এই ডকুমেন্টে Quranix-এর পরবর্তী UI, navigation, settings,
> PWA ও offline উন্নয়নের পরিকল্পনা এবং কোন অংশ কোথায় থাকবে তার কাঠামোগত
> মানচিত্র রাখা হয়েছে। এটি পরিকল্পনা; এখানে তালিকাভুক্ত কোনো কাজ সম্পন্ন
> হয়েছে---এমন দাবি নয়।

## Project-wide rules

1.  **Offline-first:** মূল ব্যবহারযোগ্যতা ইন্টারনেট ছাড়াই বজায় রাখতে হবে।
2.  **Free:** ব্যবহারকারীর জন্য সব মূল ফিচার বিনামূল্যে থাকবে; hosting-ও
    বিনামূল্যে রাখার লক্ষ্য বজায় থাকবে।
3.  **Existing source first:** কোনো ফিচার সম্পাদনার আগে বর্তমান source
    file, function, selector, event ও data flow পর্যালোচনা করতে হবে।
4.  **No duplicate UI or logic:** একই setting, navigation entry,
    function বা CSS selector অপ্রয়োজনে একাধিক জায়গায় রাখা যাবে না।
5.  **Mobile-first:** ফোনে ব্যবহারকে অগ্রাধিকার দিয়ে responsive layout
    তৈরি করতে হবে।
6.  **Scoped changes:** নির্দিষ্ট কাজের বাইরে অপ্রয়োজনীয় redesign বা
    behavior change করা যাবে না।
7.  **Service Worker last:** সব source, data, style ও asset পরিবর্তন শেষ
    হলে sw.js-এর cache/asset list সর্বশেষে হালনাগাদ করতে হবে।
8.  **Validate honestly:** syntax/static checks এবং বাস্তব browser/device
    tests আলাদা করে নথিভুক্ত করতে হবে; যে পরীক্ষা হয়নি, সেটি হয়েছে বলা যাবে
    না।

------------------------------------------------------------------------

# Part A --- Implementation Phases

## Phase 1 --- Navigation & Page Structure

### 1.1 Main navigation

Footer-এর পাঁচটি item এবং দায়িত্ব: - **Home:** Dashboard, Global Search ও
Grid Navigation-এর প্রবেশপথ। - **Prayer:** নামাজের সময়, Qibla এবং সংশ্লিষ্ট
prayer tools। - **Quran:** Quran browsing, reading ও reader settings। -
**Dua & Tasbih:** Dua browsing/search এবং Tasbih counter---একটি shared
Footer item-এর অধীনে। - **More:** বাকি secondary feature, app tools ও
data/settings management-এর প্রবেশপথ।

Navigation rules: - Footer-এর এই পাঁচটি item-ই থাকবে; secondary
feature-এর জন্য নতুন Footer item যোগ করা যাবে না। - Footer page-এর active
state current page/mode অনুযায়ী নির্ভুলভাবে দেখাতে হবে। More-এর child page
খোলা থাকলে More active থাকবে। - More child page বা sub-page থেকে Back
করলে আগের যৌক্তিক page/context-এ ফিরতে হবে; সরাসরি Home-এ পাঠানো যাবে না,
যদি না সেটিই প্রকৃত previous destination হয়। - Main page-এ ফিরে এলে
প্রাসঙ্গিক scroll, selected tab/filter এবং reader বা tool state অকারণে
reset করা যাবে না। যে state ইচ্ছাকৃতভাবে reset হবে, তা feature-specific
rule-এ নির্ধারণ করতে হবে। - একই destination-এ যাওয়ার duplicate navigation
entry বা conflicting route রাখা যাবে না। - Footer navigation ও More
menu-র দায়িত্ব আলাদা থাকবে।

### 1.2 More page grouping

**Islamic Knowledge** - 99 Names - Dictionary - Zakat - Hajj - Books -
Ramadan - Kalima

**Worship & Personal Tracking** - Khatam - Tracker - Saved

**App & Data Management** - Download Manager - Backup & Restore -
Settings - Quranix App / Install - Share - Donate - Help

> বর্তমান repository-তে থাকা বাস্তব item ও route যাচাই করে তবেই কোনো entry
> যোগ, বাদ বা স্থানান্তর করতে হবে।

### 1.3 Page-specific header structure

  -----------------------------------------------------------------------
  Page                                Header controls
  ----------------------------------- -----------------------------------
  Home                                Global Search এবং Grid Navigation

  Prayer                              Location এবং Prayer/Asr Settings

  Quran                               Quran Search এবং Reading Settings

  Dua                                 Category browsing এবং Dua Search

  Tasbih                              Dhikr selection এবং counting
                                      sound/vibration

  Hadith                              Hadith Search এবং topic/category
                                      browsing

  Ramadan                             Ramadan Calendar এবং Suhoor/Iftar
                                      times

  Tracker                             Statistics এবং habit/task
                                      customization

  Dictionary                          Word Search এবং word-type selection

  More                                Global Search এবং Grid Navigation;
                                      Home-এর মতো shared entry behavior

  99 Names                            আলাদা dedicated Header control
                                      থাকবে না; page-এর ভেতরের
                                      search/filter থাকলে তা page-local
                                      থাকবে।
  -----------------------------------------------------------------------

-   Page বদলালে header controls active page অনুযায়ী বদলাবে।
-   কোনো control যে page-এ কার্যকর নয়, সেখানে সেটি দেখানো যাবে না।
-   Prayer, Quran এবং Dua & Tasbih header-এ Dark Mode toggle বা Grid
    Navigation দেখানো যাবে না।
-   Grid Navigation শুধু Home ও More-এ থাকবে।
-   Search control-এর scope নির্দিষ্ট: Global Search শুধু Home ও More-এ;
    Quran, Dua, Hadith, Dictionary ইত্যাদির search সংশ্লিষ্ট page-এর মধ্যেই
    সীমাবদ্ধ থাকবে।
-   99 Names-এর জন্য আলাদা Header control/button থাকবে না।

### 1.4 Search architecture and Global Search layout

-   **Global Search:** কেবল Home ও More থেকে খোলা যাবে; এটি app-wide
    content/feature search-এর entry point।
-   **Page-specific Search:** Quran, Dua, Hadith, Dictionary এবং অন্য
    search-enabled page-এ search কেবল সেই page-এর content-এ কাজ করবে;
    Global Search-এর সঙ্গে scope বা result behavior মেশানো যাবে না।
-   Global Search-এর জন্য স্বতন্ত্র layout ও visual structure তৈরি করতে হবে।
    এটি **Qur'an Menu-এর layout থেকে আলাদা** হবে; Qur'an Menu-এর layout
    সরাসরি reuse করা যাবে না।
-   Global Search-এর result grouping, category labels, empty state,
    no-result state এবং result selection/navigation আলাদাভাবে নির্ধারণ
    করতে হবে।
-   Global Search থেকে কোনো result খুললে সংশ্লিষ্ট destination page, header
    ও Back behavior সঠিকভাবে কাজ করতে হবে।

### 1.5 Popup, Bottom Sheet and Dropdown shared list architecture

-   একটি shared list **Core** থাকবে; presentation form হবে দুইটি:
    -   **Mobile/Tablet:** Bottom Sheet
    -   **Desktop:** Dropdown
-   Popover form ব্যবহার করা হবে না।
-   Search field স্বয়ংক্রিয়ভাবে দেখাবে কেবল list item সংখ্যা ৭-এর বেশি হলে;
    threshold implementation-এ configurable রাখা যেতে পারে।
-   Keyboard navigation, visible focus, ARIA semantics/labels এবং
    screen-reader support বজায় রাখতে হবে।
-   বাংলা ও ইংরেজি digit---দুই ধরনের সংখ্যার input দিয়েই প্রাসঙ্গিক item
    match করতে হবে।
-   Mobile/Tablet-এ keyboard খুললে Bottom Sheet যেন keyboard-এর আড়ালে না
    পড়ে; sheet-এর content ও active input ব্যবহারযোগ্য থাকতে হবে।
-   একই list-এর filtering, selection ও keyboard behavior দুই presentation
    form-এ consistent থাকবে।

### 1.6 Navigation and page relationship

-   Footer page, More page এবং sub-page-এর hierarchy নির্ধারণ।
-   Direct link/shortcut থেকে page খুললেও সঠিক header ও Back behavior
    নিশ্চিত করা।
-   Navigation-এর accessibility, touch target ও responsive behavior
    যাচাই।
-   Active state ও state restore-এর নিয়ম সব route/mode-এর জন্য consistent
    রাখতে হবে।

**Phase 1 decision status:** Footer-এর পাঁচটি item ও দায়িত্ব, More-এর
তিনটি group ও item placement, page header controls, search scope,
navigation hierarchy, Back/active/state-restore rules এবং shared list
architecture-এর সিদ্ধান্ত চূড়ান্ত।

**Phase 1 implementation status:** Phase 1-এর source implementation
`codex/quranix-phase1` branch-এ সম্পন্ন করে PR #11-এর মাধ্যমে `main`-এ
squash-merge করা হয়েছে (merge commit:
`ff020ebb617f9fc2d8597bae284517017604cfd1`)। `sw.js` অপরিবর্তিত রাখা
হয়েছে। বাস্তব browser/device testing এবং Back Navigation/state-restore
regression এখনো সম্পূর্ণ নয়; তাই merge-কে পূর্ণ validation হিসেবে গণ্য করা
যাবে না।

------------------------------------------------------------------------

## Phase 2 --- Settings Architecture

### 2.1 Main Settings

-   Light / Dark / System display mode
-   Theme ও color customization
-   Gesture settings
-   Animation settings

### 2.2 More menu থেকে পৃথক settings popup

নিচের প্রতিটি item আলাদা popup খুলবে: - Font Settings - Translation
Settings - Tafsir Settings - Audio Settings

প্রতিটি popup-এ প্রয়োজন অনুযায়ী **Cancel** ও **Done** action থাকবে। Main
Settings-এ একই setting-এর duplicate accordion/section রাখা যাবে না।

### 2.3 Page-specific settings

-   **Quran:** Reading Settings---reader-এর প্রয়োজনীয় control; Font,
    Translation, Tafsir ও Audio-এর পৃথক settings-এর duplicate নয়।
-   **Prayer:** calculation method, madhhab/Asr method, location ও
    prayer-time preferences।
-   **Tasbih:** selected dhikr, target/goal, counting sound ও vibration।
-   **Tracker:** habit/task, goal ও dashboard customization।

### 2.4 Settings behavior

-   পুরোনো saved preference ও backup compatibility বজায় রাখা।
-   Cancel করলে unsaved change বাতিল; Done করলে change সংরক্ষণ।
-   popup reopen করলে saved value সঠিকভাবে দেখানো।
-   একই preference একাধিক জায়গা থেকে বদলালে একটিই source of truth
    ব্যবহার।
-   Quran Reading Settings হবে Font, Audio ও Tafsir-এর dedicated
    settings popup-এ যাওয়ার entry point; একই preference-এর দ্বিতীয়
    editable control থাকবে না।
-   Backup/Restore-এ display mode, theme preset, gesture configuration,
    Tracker card goal/color, Tasbih sound/vibration এবং সমর্থিত সব
    Translation edition সংরক্ষণ ও পুনরুদ্ধার করতে হবে। পুরোনো backup-এ নতুন
    field না থাকলেও restore ব্যর্থ হওয়া যাবে না।
-   সরিয়ে দেওয়া theme ID-সহ পুরোনো local preference বা backup restore হলে
    valid fallback theme প্রয়োগ করতে হবে।

**Phase 2 implementation status:** Settings Architecture-এর source
implementation PR #12-এর মাধ্যমে `main`-এ merge হয়েছে (merge commit:
`2b02ab5c0e3163a36970b342fc0b126ac12fda4e`)। `sw.js` অপরিবর্তিত।
Browser/device interaction এবং end-to-end Backup/Restore পরীক্ষা এখনো
বাকি; তাই implementation merged হলেও পূর্ণ validation সম্পন্ন নয়।

**Phase 2 completion condition:** প্রতিটি setting-এর একটিমাত্র নির্দিষ্ট
অবস্থান, পরিষ্কার save/cancel behavior, backward-compatible backup/restore
এবং duplicate-free settings architecture থাকতে হবে।

------------------------------------------------------------------------

## Phase 3 --- Page UI & Design

### 3.1 Shared design system

-   Common typography, font scale ও text hierarchy
-   Color, theme, spacing, radius ও card style
-   Button, input, tab, modal, bottom sheet ও toast consistency
-   Mobile-first responsive layout
-   Loading, empty, error ও disabled states

### 3.2 Page-by-page UI

-   Home Dashboard ও shortcut layout
-   Prayer page, prayer-time cards ও sub-tabs
-   Quran Home, reader ও reading controls
-   Dua category, search, detail ও reading layout
-   Tasbih counter, dhikr selector ও counting feedback
-   Hadith collection, topic, search ও detail layout
-   99 Names search, filter, card ও detail
-   Tracker dashboard, statistics ও customization
-   Dictionary search, word-type filter ও result layout
-   Ramadan calendar এবং Suhoor/Iftar display
-   More page grouping ও App Management layout

### 3.3 Tafsir UI --- Dedicated redesign

তাফসির পড়ার মূল interface আলাদাভাবে review ও redesign করতে হবে: - Ayah
reference, Surah name ও Ayah number-এর hierarchy - Arabic ayah, Bengali
translation এবং Tafsir text-এর স্পষ্ট visual distinction - Tafsir title,
author/source ও reference presentation - Typography, line-height,
paragraph spacing ও reading width - Long tafsir content-এর readable
layout - Ayah-to-ayah navigation এবং previous/next interaction - Tafsir
open/close বা sheet/page behavior - Mobile responsive layout ও touch
interaction - Dark/light theme contrast এবং offline content display

### 3.4 Popup and interaction design

-   কোন কাজ popup, bottom sheet নাকি full page হবে তা নির্ধারণ।
-   Popup-এর close, cancel, done ও back behavior একরকম রাখা।
-   অতিরিক্ত nested popup এড়িয়ে চলা।
-   Keyboard, screen size ও touch interaction বিবেচনা করা।

**Phase 3 completion condition:** সব প্রধান page-এর UI consistent,
readable, responsive এবং সংশ্লিষ্ট page-এর কাজের উপযোগী হতে হবে; Tafsir
UI-র জন্য আলাদা review সম্পন্ন হতে হবে।

------------------------------------------------------------------------

## Phase 4 --- PWA & Phone Integration

### 4.1 Notifications & Reminders

-   Prayer alerts ও user-configurable reminders
-   Permission request ও permission-denied fallback
-   Notification settings ও delivery behavior

### 4.2 Sensors & Hardware

-   Qibla orientation sensor
-   Device capability detection
-   Unsupported sensor-এর fallback
-   প্রয়োজনমতো Wake Lock

### 4.3 Audio & Lock Screen

-   Quran audio playback controls
-   Background playback capability যেখানে browser/OS সমর্থন করে
-   Media Session ও lock-screen controls
-   Audio focus ও playback state handling

### 4.4 App Integration

-   Share integration
-   Install prompt ও app shortcuts
-   Supported browser/OS integration
-   App-level navigation ও external link handling

### 4.5 Location & Time

-   Prayer location selection
-   Location permission ও manual location fallback
-   Local time, timezone ও date handling
-   Ramadan/Suhoor/Iftar time display

### 4.6 Home Screen & App Experience

-   Installability, standalone display ও app icons
-   Splash/launch experience
-   Pull-to-refresh behavior
-   Offline Mode
-   Background Sync
-   Direct shortcuts ও app navigation

### 4.7 Personalization & Habits

-   User preferences
-   Tracker/habit reminders
-   Personalized dashboard/shortcuts
-   Local progress persistence

### 4.8 Security & Device Integration

-   Permission management
-   Local data handling
-   Backup/restore safety
-   Device/browser compatibility

**Phase 4 completion condition:** supported device/browser-এ integration
নির্ভরযোগ্যভাবে কাজ করবে; unsupported feature-এর graceful fallback থাকবে।

------------------------------------------------------------------------

## Phase 5 --- Offline, Data & Security

-   Offline-first behavior audit
-   Service Worker core/optional asset strategy
-   Asset caching ও cache invalidation
-   Background Sync behavior ও failure recovery
-   Download Manager ও offline package integrity
-   Offline Quran, translation, tafsir ও প্রয়োজনীয় content access
-   Backup & Restore validation
-   Imported data schema ও nested data validation
-   Local storage/IndexedDB failure handling
-   Permission ও sensitive local data handling
-   Broken/missing asset এবং network failure fallback
-   Free hosting ও free user access constraints বজায় রাখা

**Phase 5 completion condition:** প্রয়োজনীয় core feature offline-এ কাজ
করবে, download/backup data integrity বজায় থাকবে এবং network/storage
failure-এ app অকারণে ভেঙে পড়বে না।

------------------------------------------------------------------------

## Phase 6 --- Final Audit & Release Readiness

-   সব Footer page ও More page navigation audit
-   সব page-specific header control audit
-   Main Settings ও পৃথক settings popup audit
-   Duplicate feature, setting, route ও event listener audit
-   Tafsirসহ সব reader UI audit
-   Mobile, tablet ও desktop responsive audit
-   Light, Dark ও System theme audit
-   Keyboard, touch ও accessibility review
-   PWA install, notification, sensor ও audio compatibility audit
-   Online/offline behavior test
-   Download Manager এবং Backup/Restore test
-   Console error, failed request ও performance audit
-   Changed asset Service Worker cache list-এ আছে কি না যাচাই
-   সব source edit শেষ হওয়ার পর sw.js cache version সর্বশেষে update
-   Final repository diff ও documentation review

**Phase 6 completion condition:** checklist-এ প্রতিটি item-এর status
evidence-সহ নথিভুক্ত হবে; অসম্পূর্ণ বা device-dependent item স্পষ্টভাবে চিহ্নিত
থাকবে।

------------------------------------------------------------------------

# Part B --- Structure Map

## 1. App navigation map

``` text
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

  -----------------------------------------------------------------------
  Setting                             Single intended location
  ----------------------------------- -----------------------------------
  Display mode: Light / Dark / System Main Settings

  Theme / Color                       Main Settings

  Gesture / Animation                 Main Settings

  Font customization                  More → Font Settings popup

  Translation selection               More → Translation Settings popup

  Tafsir selection                    More → Tafsir Settings popup

  Audio / Reciter preferences         More → Audio Settings popup

  Quran reader controls               Quran header → Reading Settings

  Prayer calculation / location       Prayer header → Prayer Settings
  preferences                         

  Tasbih sound / vibration            Tasbih header controls

  Tracker habits / goals / dashboard  Tracker header controls
  -----------------------------------------------------------------------

**Rule:** একই preference-এর জন্য একাধিক independent setting store বা
duplicate UI তৈরি করা যাবে না।

## 3. Page header map

  -----------------------------------------------------------------------
  Page                                Header responsibility
  ----------------------------------- -----------------------------------
  Home                                Global Search, Grid Navigation

  Prayer                              Location, Prayer/Asr Settings

  Quran                               Quran Search, Reading Settings

  Dua                                 Category browsing, Dua Search

  Tasbih                              Dhikr selection, sound/vibration

  Hadith                              Page-local Search, topic/category
                                      browsing

  Ramadan                             Calendar, Suhoor/Iftar times

  Tracker                             Statistics, habit/task
                                      customization

  Dictionary                          Page-local Word Search, word-type
                                      selection

  More                                Global Search, Grid Navigation

  99 Names                            No dedicated Header controls; any
                                      search/filter remains page-local
  -----------------------------------------------------------------------

**Search layout rule:** Global Search-এর নিজস্ব layout থাকবে এবং সেটি
Qur'an Menu-এর layout থেকে আলাদা হবে। Global Search কেবল Home ও More-এ
থাকবে; অন্য page-এর search page-local।

## 4. Feature-to-file responsibility map

এই ম্যাপ সম্ভাব্য file ownership নির্দেশ করে; বাস্তব edit-এর আগে সংশ্লিষ্ট
source ও function পুনরায় যাচাই করতে হবে।

  -----------------------------------------------------------------------
  Layer / responsibility              Main files
  ----------------------------------- -----------------------------------
  App shell, page containers,         index.html
  header/footer markup                

  Common layout, modal, buttons,      css/base.css
  inputs                              

  Fonts, icons ও theme variables      css/fonts-themes.css

  Quran reader, ayah, Tafsir ও audio  css/txt-audio.css
  visual styles                       

  Prayer, Dua, Tasbih, Hadith,        css/tools.css
  Tracker ও tool styles               

  Settings ও settings popup styles    css/settings.css

  Quran core, data loading, offline   js/quran-core.js
  content ও package logic             

  Ayah cards, shared sheets, audio    js/quran-cards.js
  engine ও helpers                    

  Quran tabs, reader shell ও          js/quran-pages.js
  Surah/Juz rendering                 

  Main navigation, Prayer, Qibla, Dua js/app-core.js
  ও Tasbih logic                      

  Settings, preferences, Help,        js/app-settings.js
  backup/restore ও More menu          

  Tracker, Khatam, Hijri, Hifz,       js/app-features.js
  Tajweed, PWA ও other feature logic  

  Quran topic data                    data/topics.js

  Dictionary data                     data/dictionary.js

  Hadith data                         data/hadith.js

  Main Quran text/data                quran-data.js

  PWA metadata                        manifest.json

  Offline asset cache and Service     sw.js
  Worker lifecycle                    
  -----------------------------------------------------------------------

### Tafsir-specific file path

-   **Rendering / content flow:** প্রথমে js/quran-core.js,
    js/quran-cards.js এবং js/quran-pages.js-এ Tafsir-এর বর্তমান
    implementation খুঁজতে হবে।
-   **Visual design:** css/txt-audio.css-এ সংশ্লিষ্ট Tafsir selector ও
    responsive rules পর্যালোচনা করতে হবে।
-   **Settings:** Tafsir source/selection-এর preference flow
    js/app-settings.js ও Quran reader integration-এর সঙ্গে মিলিয়ে দেখতে
    হবে।
-   **Offline:** Tafsir data/package cache-এর প্রকৃত flow যাচাই করে প্রয়োজন
    হলে Service Worker asset strategy পর্যালোচনা করতে হবে।

বিস্তারিত বর্তমান file/section index repository-র README.md-এর **Quranix
--- বিস্তারিত Feature & File Map** অংশে রাখা আছে। এই roadmap সেটির বিকল্প
নয়।

------------------------------------------------------------------------

# Part C --- Implementation Workflow

প্রতিটি Phase-এর কাজের সময়:

1.  সংশ্লিষ্ট phase-এর checklist ও structure map দেখে scope নিশ্চিত করতে
    হবে।
2.  repository-র বর্তমান source file পড়তে হবে; পুরোনো ধারণা বা এই document
    একা source of truth নয়।
3.  সংশ্লিষ্ট HTML/DOM, JavaScript logic, CSS এবং data dependency একসঙ্গে
    review করতে হবে।
4.  ছোট ও scoped edit করতে হবে; unrelated file বা feature পরিবর্তন করা
    যাবে না।
5.  Syntax/static checks চালাতে হবে এবং সম্ভব হলে browser/device behavior
    পরীক্ষা করতে হবে।
6.  কী পরিবর্তন হয়েছে, কোন file বদলেছে, কী test হয়েছে এবং কী test
    হয়নি---তা নথিভুক্ত করতে হবে।
7.  Phase-এর কাজ শেষ না হলে পরের Phase-এ যাওয়া যাবে না।
8.  সব source ও asset change শেষ হলে sw.js সর্বশেষে update করতে হবে।

## Status convention

-   [ ] Not started
-   \[\~\] In progress
-   [x] Completed and validated
-   \[!\] Needs review / blocked

**ঐতিহাসিক status snapshot (2026-12-05; বর্তমান status নয়):**

### Phase 1 --- Navigation & Page Structure

-   Implementation merged into `main` through [PR
    #11](https://github.com/quranix/quranix.github.io/pull/11).
-   Merge commit: `ff020ebb617f9fc2d8597bae284517017604cfd1`.
-   Implemented: More page grouping and placement, More child-page
    Footer active state, removal of dedicated 99 Names header controls,
    separate Global Search layout and Home/More-only scope, and shared
    responsive list picker.
-   **Pending validation:** browser/device interaction tests, Back
    Navigation and state-restore regression audit, and Donate action.
    The current Donate entry still reports that the feature is
    unavailable.
-   Phase 1 implementation is merged, but it is not marked fully
    validated until the pending tests are completed.

### Phase 2 --- Settings Architecture

-   Implementation merged into `main` through [PR
    #12](https://github.com/quranix/quranix.github.io/pull/12).
-   Merge commit: `2b02ab5c0e3163a36970b342fc0b126ac12fda4e`.
-   Implemented: single-owner Quran Reading Settings links, dedicated
    Font/Translation/Tafsir/Audio settings popups, removal of the
    obsolete duplicate settings renderer, theme catalog cleanup, and
    Backup/Restore compatibility updates for editions, theme, gestures,
    Tracker configuration, and Tasbih sound/vibration.
-   **Pending validation:** browser/device interaction and end-to-end
    Backup/Restore tests. The merge is not marked fully validated until
    these tests are completed.
-   `sw.js` remains unchanged. Its cache/asset update is reserved until
    all planned source edits are complete.

------------------------------------------------------------------------

# Appendix B --- `docs/P1-P4-CHANGELOG-VERIFICATION.md`

# P1--P4 Change Log: Repository Verification

**Repository:** quranix/quranix.github.io\
**Branch checked:** `main`\
**Checked on:** 2026-12-05\
**Purpose:** Compare the previously recorded P1--P4 change-log tasks
against the current source files. This document records only the
verification gaps and items that still need review; it does not change
application code.

## 1. Source files reviewed

-   `index.html`
-   `js/apps.js`
-   `js/core.js`
-   `js/quran.js`
-   `css/features.css`
-   `css/settings.css`

## 2. Items found in the repository

### P1 --- UI improvements

-   **Saved Card alignment:** A `[PHASE1-FIXES]` CSS section exists in
    `css/features.css` and sets the saved ayah number row to remain on
    one line with aligned content.
-   **Hadith memorize action:** `js/quran.js` contains the Hadith detail
    memorize button and toggles the `psychology` icon between filled and
    unfilled states with the Bengali label "মুখস্থ".
-   **Bismillah handling:** `js/quran.js` contains Bismillah-prefix
    detection/removal for the first ayah of Surahs other than 1 and 9.
    This confirms the text-handling rule, not the visual banner order or
    spacing.
-   **Word-by-word mode:** The feature and its hint bar exist in
    `js/apps.js` and `index.html`; the requested left/right navigation
    split was not confirmed by the source sections reviewed.

### P2 --- UI and navigation improvements

-   **Hijri icon state styling:** Hijri-specific icon selectors and
    exclusions exist in `css/features.css`. The exact requested
    active/fill behavior still needs visual verification.
-   **Audio bar:** The player markup and styling exist in `index.html`
    and `css/settings.css`. The requested reduced control gaps need
    visual comparison at mobile and desktop sizes.
-   **Three-dot menu:** Menu buttons and menu behavior exist in
    `js/quran.js`; the specific border removal and spacing change were
    not conclusively verified from the reviewed source.

### P3 --- Dashboard and Habit Tracker

-   **Today's reading goal:** `js/quran.js` contains a separate "আজকের
    লক্ষ্য" card and preset values 5, 10, and 20, with custom numeric
    input.
-   **Custom habits:** `js/apps.js` contains four built-in suggestions:
    পানি খাওয়া, ব্যায়াম, সকালের দোয়া, and কুরআন পড়া; it also supports
    user-defined habits.
-   **Multi-category tracker ring:** `js/apps.js` builds a multi-arc
    summary ring and clickable category legend. The original category
    colors are present in the tracker data.
-   **Cooperation/Donate pill removal:** The Donate feature remains
    available in the More menu and its popup is present. Whether the
    specific old home/dashboard pill has been removed needs a visual
    comparison; it is not treated as confirmed from the existence of the
    Donate page alone.

### P4 --- Settings improvements

-   **Font settings:** Implemented as a dedicated settings popup
    renderer in `js/apps.js`, with app size, Arabic/Bengali font and
    font-size controls.
-   **Translation/Tafsir/Audio settings:** Separate popup modes exist
    for translation, tafsir, and reciter selection.
-   **Cancel/Done behavior:** The popup uses a draft object. Cancel
    closes without applying the draft; Done writes the selected values
    to the app preferences/settings.
-   **Existing Settings entry points:** The Settings panel and Quran
    Reading Settings include links to the dedicated popup controls.
-   **Presentation difference:** These are popup/sheet-style settings
    views, not independent navigable full pages. If "separate page" in
    the P4 requirement means a full page with its own route/view, that
    part remains incomplete.

## 3. Serial list --- incomplete or not yet verified

The following work should be completed in order. "Not verified" means
the source review alone did not prove the visual/behavioral requirement;
it is not a claim that the feature is broken.

1.  **P1 --- Saved Card visual check:** Compare label, Surah/Ayah
    number, and Quick Menu alignment at mobile, tablet, and desktop
    widths.
2.  **P1 --- Hadith popup visual check:** Verify icon fill, label, Save
    star, and action-button single-row layout on narrow screens.
3.  **P1 --- Surah/Bismillah banner check:** Verify banner order,
    centering, top spacing, text sizing, and the no-Bismillah rule for
    Surah 1 and 9.
4.  **P1 --- Word-by-word navigation:** Verify the requested left/right
    navigation controls. If absent, implement them without changing the
    existing word selection or reading behavior.
5.  **P2 --- Hijri icon state:** Verify default, active, hover, focus,
    and pressed states against the intended icon design.
6.  **P2 --- Three-dot menu styling:** Verify the border is removed and
    spacing is correct in both Quran ayah cards and other relevant
    menus.
7.  **P2 --- Audio control spacing:** Verify the reduced gaps in the
    bottom audio bar at mobile, tablet, and desktop sizes.
8.  **P3 --- Today's goal presentation:** Confirm the goal box is
    visually separate and that 5/10/20/Custom options behave correctly;
    test saved goal persistence.
9.  **P3 --- Custom Habit suggestions:** Verify all four suggestions,
    duplicate prevention, custom entry, deletion, and persistence.
10. **P3 --- Tracker ring and reports:** Verify all five category arcs,
    preserved colors, legend values, and category report navigation.
11. **P3 --- Donate pill removal:** Inspect the Home/dashboard UI and
    confirm only the intended old pill is removed; do not remove the
    More-menu Donate feature.
12. **P4 --- Separate settings presentation:** Decide whether
    popup-based settings satisfy the requirement. If full pages are
    required, convert the existing popup views into dedicated page views
    while retaining the current entry points.
13. **P4 --- Shared settings state:** Test that changes made from each
    old and new entry point remain synchronized after reopening the
    settings.
14. **P4 --- Cancel/Done regression:** Confirm Cancel discards every
    unsaved field and Done persists all fields, including after
    navigating between settings sections.
15. **P1--P4 --- Regression pass:** Test offline behavior, existing user
    preferences, local data, and backup/restore compatibility after any
    implementation changes.

## 4. Scope and safety notes

-   No application source code was changed during this verification.
-   This commit adds documentation only.
-   No Service Worker cache version change is included because no
    runtime asset was changed.
-   Do not mark a visual item as complete based only on a matching CSS
    selector or JavaScript string; attach browser/device test evidence
    before changing its status to validated.

------------------------------------------------------------------------

# Appendix C --- `docs/UI-DETAIL-TASK-REGISTER.md`

# Quranix --- UI Detail Task Register

> Repository review: 2026-12-05\
> Scope: recent UI-fix tasks discussed separately from the main
> implementation roadmap. This register records only concrete tasks and
> the current evidence found in `main`. A feature's existence does not
> mean its requested visual behavior has been validated.

## Status key

-   [x] Existing in source --- no duplicate implementation should be
    added; verify visually if needed.
-   \[\~\] Partial / review required --- related code exists, but the
    requested behavior or presentation is not fully established.
-   [ ] Pending --- requested implementation is not confirmed in the
    current source.
-   \[!\] Validation required --- source exists, but browser/device
    behavior has not been tested.

## Serial task list

1.  \[\~\] **Saved-card layout:** review the saved Ayah and Hadith card
    header/action alignment. The `.qx-saved` and
    `.qx-saved-hadith-actions` structures/styles already exist in
    `js/core.js` and `css/features.css`; only make scoped layout
    corrections if the requested no-wrap/inline arrangement is still
    absent.
2.  \[\~\] **Hadith quick actions:** the memorized-state toggle and
    quick-menu exist in `js/core.js`. Review the requested visible
    action arrangement (memorize + save/star + remaining actions) and
    labels; do not recreate the memorization logic.
3.  [ ] **Surah title and Bismillah layout:** verify the Surah
    Arabic/Bengali title, divider and Bismillah order/spacing. Preserve
    the rule that Surah 1 and 9 do not display Bismillah.
4.  [ ] **Word-by-word alignment:** review the word-by-word row
    alignment and spacing in the current reader; adjust only its
    existing rule.
5.  [ ] **Hijri event icon fill:** apply the approved filled icon
    treatment only to Hijri New Year and Eid al-Adha event icons, plus
    the Hijri menu icon. Reuse the existing Islamic icon font/mapping;
    do not introduce substitute glyphs.
6.  [ ] **Ayah action menu:** remove the outer border and tune
    padding/vertical spacing while preserving the existing actions and
    interaction.
7.  [ ] **Bottom audio controls:** reduce only the excessive gap between
    controls; do not change play-button size, color or progress
    behavior.
8.  \[\~\] **Qur'an daily goal card:** `buildGoalCard()` already
    contains the "আজকের লক্ষ্য" heading and ৫/১০/২০ suggestions. Review
    the requested separate compact goal box and custom-value flow;
    retain existing validation and saved goal data.
9.  \[\~\] **Tracker habit suggestions:** suggestion-row CSS
    (`.trk-habit-suggestions`) exists in `css/features.css`, but the
    corresponding rendered suggestion UI was not located in the source
    search. Verify the JavaScript/render path before treating this as
    implemented.
10. [ ] **Donate/support spacing:** review the support/donate section
    and remove the unnecessary optional pill/tighten spacing only where
    the current markup confirms it is present.
11. [ ] **Tracker summary visualization:** review the current Tracker
    rendering. Target design is one circular ring composed of five
    category arcs, with a legend below and total count/percentage in the
    center. Preserve the existing category data and color palette; do
    not replace Tracker data/storage logic.
12. [x] **Ayah image download:** `openAyahCard` is already referenced by
    the Ayah action flow. Do not add a duplicate download action; verify
    the existing PNG export path if changes are requested.
13. [x] **Floating audio control:** `#audioFloat` markup and
    `.audio-float` / `.audio-float.with-nav` styles already exist. Do
    not add a second floating control.
14. \[!\] **Header logo visibility on inside pages:** inspect the
    existing page-specific logo rule and verify it in browser widths; do
    not add a duplicate hide rule if the current rule already works.

## Implementation notes

-   Items marked \[x\] are already represented in the current source and
    should not be reimplemented.
-   Items marked \[\~\] need a focused source review before editing.
-   Items marked \[ \] remain pending until the relevant current
    HTML/JS/CSS has been inspected and the change is implemented.
-   Item \[!\] is a validation task, not permission to alter the
    implementation pre-emptively.
-   The generated Phase 1/2/3 ZIPs from the separate working session are
    not evidence of changes merged into this repository. Repository
    status must be determined from the current branch source and commit
    history.
-   Do not add `!important`; preserve existing section markers, CSS rule
    order and JavaScript load order.
-   Do not update `sw.js` until all source, style, data and asset
    changes are complete.
-   No application code, runtime behavior, or Service Worker cache was
    changed by adding this task register.

15. [ ] **Gesture icon renderer:** In `js/apps.js`, `qxSetIco(name)`
    currently writes the literal placeholder `{{name}}` for every
    non-SVG icon instead of rendering a Material Symbols ligature.
    Replace this placeholder with the existing local Material Symbols
    icon element/font path; do not add another icon source or duplicate
    renderer. Keep the existing animation SVG behavior.
16. [ ] **Gesture icon mapping:** Verify the approved icon names for
    Swipe, Double Tap, Long Press, Pull to Refresh, and Home Long Press
    against the local `material-symbols-rounded.woff2` font. Use the
    intended glyphs (not alphabetic placeholders); keep all gesture icon
    definitions together in `js/apps.js`.
17. \[!\] **Gesture icon visual validation:** Recheck the Settings →
    Gestures & Animation rows on mobile, tablet, and desktop. Confirm
    that no letters/placeholders (such as the S/A/P/P appearance in the
    reported screenshot) are visible, each icon matches its label, and
    the animation icon remains intact. Record browser/device validation
    separately from source implementation.