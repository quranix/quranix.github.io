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
- সর্বশেষ source/manifest comparison (2026-12-16, PWA gate commit `d4ff122`-সহ): `js/core.js` 252,565 bytes ও `js/cloud-sync.js` 23,822 bytes-এর manifest size মিলে গেছে; `js/apps.js` actual 511,119 bytes, manifest-এ 510,250 bytes—এই entry mismatch। `npm run update:sizes` ও `npm run validate:update` আবার চালানো বাকি।

### Wi-Fi-only PWA update gate — 2026-12-16
- `js/apps.js` commit `d4ff122` update check/download এবং Service Worker registration/update-কে `navigator.connection.type === 'wifi'`-এর gate-এ রেখেছে। API unsupported/unknown হলে fail-closed হয়; তাই কিছু browser-এ Wi-Fi থাকা সত্ত্বেও update বা প্রথম Service Worker registration বন্ধ থাকতে পারে।
- Wi-Fi/mobile data/offline/unknown connection type-এ বাস্তব browser/device regression এখনো হয়নি। এই browser API-নির্ভর implementation-কে সব device-এ mobile data exclusion-এর নিশ্চয়তা বলা যাবে না।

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

# Appendix A --- Current Implementation Roadmap

The active implementation plan and feature-to-file structure map are maintained in
[../IMPLEMENTATION-ROADMAP.md](../IMPLEMENTATION-ROADMAP.md).

The older inline copy has been removed to avoid maintaining two competing versions.
Historical decisions and conversation notes remain in the main sections of this
Master Document; current implementation status belongs in the linked roadmap.

---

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