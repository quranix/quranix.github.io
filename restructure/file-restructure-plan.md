# Quranix: ফাইল গোছানোর পূর্ণ পরিকল্পনা

এই ফাইল পড়ে নতুন session থেকেও কাজ চালিয়ে যাওয়া যাবে। লাইন নম্বরগুলো repo commit `38fae36` (sw.js CACHE `quranix-v2.0.390-r26`) অনুযায়ী। repo বদলালে লাইন নম্বর সরে যেতে পারে, তাই সবসময় marker-এর নাম (`[NAME] start`) দেখে কাটবেন।

## ১. লক্ষ্য ও সিদ্ধান্ত (আপনার অনুমোদিত)

- এখন `js/` ও `css/` ফাইল বিষয় মিশিয়ে বড় (`core.js` ৪৪৭৮ লাইন, `features.css` ৬২৫৫ লাইন)। এক বিষয়ের কোড খুঁজতে অনেক ফাইলে ঘুরতে হয়।
- নতুন কাঠামো: সব `src/` ফোল্ডারের ভেতরে, ফোল্ডারের নাম বিষয়ের নামে, প্রতিটা ফোল্ডারে ওই বিষয়ের JS ও CSS একসাথে। যেমন `src/prayer-times/prayer-times.js` আর `src/prayer-times/prayer-times.css`।
- `src` বাছা হয়েছে যাতে repo-র মূল জায়গা পরিষ্কার থাকে। `audio`, `data`, `icons`, `images`, `libs`, `fonts`, `scripts`, `index.html`, `sw.js`, `manifest.json`, `update.json` আগের জায়গাতেই থাকবে।
- Google JS/CSS পথ দেখে ranking দেয় না, তাই লাভ হলো কোড খোঁজা ও পড়ার সুবিধা, SEO-তে সরাসরি নয়।
- ফাইল-পরিচিতি (file intro) শুধু README-তে। নতুন ফাইলের মাথায় কোনো header comment বসবে না।

## ২. বিষয়ের তালিকা (ফোল্ডারের নাম)

আপনার অনুমোদিত:

- কুরআন: `quran-reader`, `surah-audio`, `mushaf`, `tafsir`, `tajweed`, `word-by-word`, `ayah-cards`, `topics-dictionary`
- নামাজ ও সময়: `prayer-times` (হিসাব, alert, আযান, flip clock), `prayer-learn`, `qibla`, `reminders`, `hijri-calendar`
- আমল: `tasbih`, `dua`, `asma-ul-husna`, `tracker`, `hifz`, `khatam-planner`
- পাতা ও ব্যক্তিগত: `home`, `my-space`, `saved`, `search`, `backup-restore`
- অ্যাপের ভেতরের কাজ: `settings`, `themes`, `navigation` (back, deep link, shortcut, share), `gestures`, `permissions`, `pwa` (install, update, reset), `dialogs`
- বড় ফিচার: `doqx`, `library`, `downloads`, `cloud-sync`
- shared হিসেবে যোগ করা (অনুমোদিত): `utils`, `list-ui`

আমার যোগ করা, আপনার নিশ্চিত করা বাকি (না চাইলে বলবেন, অন্য নামে বা অন্য ফোল্ডারে ঢোকানো হবে):

- `picker` (সূরা/আয়াত বাছাইয়ের ব্যবস্থা, `core.js`-এর শুরুতে ৫৭০ লাইন)
- `accessibility` (কিবোর্ড সুবিধা, অ্যানিমেশন কম মোড)
- `ayah-audio` (আয়াত ধরে অডিও চালানো; `surah-audio` শুধু পুরো সূরার অডিও)
- `app-init` (অ্যাপ চালুর সময়কার কাজ, সবার শেষে লোড হবে)

## ৩. প্রতিটা মূল ফাইলের কাটার ছক

নিয়ম: marker-এর নাম থেকে ফোল্ডার ঠিক হবে। `-` মানে marker ছাড়া অংশ, সেখানে লাইন নম্বর ধরে কাটতে হবে। লাইন নম্বরের পাশে `?` থাকলে কাটার আগে নিজে পড়ে নিশ্চিত হবেন।

### js/core.js (৪৪৭৮ লাইন)

- ৫-৫৭৮ QX-PICKER-SYSTEM → `picker`
- ৫৮৭-৬৯১ CUSTOM-DIALOG → `dialogs`
- ৬৯৩-৭৯৪ NAV (setMode, showOther, qxPageTransition) → `navigation`
- ৭৯৬-৮৪৪ DATA: Ramadan, Kalima, QX_SECTIONS, qxRow → `home`
- ৮৪৫-১০৩০ PAGE-TOOLS (grid/list, card show/hide) → `home`
- ১০৩১-১১৪২ PAGE: Home Dashboard → `home`
- ১১৪৪-১২১২ PAGE: My Space → `my-space`
- ১২১৩-১৫১৫ MY-SPACE-DETAIL → `my-space`
- ১৫১৭-১৬৩৩ PAGE: Section (generic list pages, Ramadan calendar) → `home`
- ১৬৩৪-২০৫০ PAGE: Saved: `qxSheet` (১৬৩৮), `qxAskName` (১৬৪৭), `qxConfirm` (১৬৫৬) → `dialogs`; বাকি (`savedView`, `qxMoveItem`, `qxSavedHadithQuickMenu`, `renderSaved`) → `saved` (এই chunk-টা ১৬৩৪-১৬৬৩ ও ১৬৬৪-২০৫০ এ কাটতে হবে?)
- ২০৫২-২৩২২ PRAYER-CALC → `prayer-times`
- ২৩২৪-২৪৬২ PAGE: Qibla → `qibla`
- ২৪৬৪-২৫১৩ PAGE: Prayer Alerts → `prayer-times`
- ২৫১৫-২৭৭৭, ২৭৭৮-৩০১৬ REMINDERS, REMINDER-TIMELINE, REMINDER-NEXT, REMINDER-ROW → `reminders`
- ৩০১৯-৩২৪৫ DATA: Namaz-e-Nabvi → `prayer-learn`
- ৩২৪৭-৩৩৮৩ PAGE: Prayer Learn → `prayer-learn`
- ৩৩৮৬-৩৪৪০ PRAYER-FLIP-CLOCK → `prayer-times`
- ৩৪৪৩-৩৫৩৭ ALERT-SETTINGS → `prayer-times`
- ৩৫৩৯-৩৫৭২ PRAYER-BELL → `prayer-times`
- ৩৫৭৩-৩৯০৪ PAGE: Prayer → `prayer-times`
- ৩৯০৬-৪০৪৭ PAGE: Tasbih → `tasbih`
- ৪০৪৯-৪২৫৩ PAGE: Dua (+ DUAS data) → `dua`
- ৪২৫৯-৪২৯৭ SEARCH-HISTORY → `search`
- ৪৩০০-৪৩৪২ NAV-HISTORY → `navigation`
- ৪৩৪৫-৪৩৮০ READING-POSITION-SERVICE → `quran-reader`
- ৪৩৮৩-৪৪৪০ KEYBOARD-ACCESSIBILITY → `accessibility`
- ৪৪৪৩-৪৪৭৮ UNIFIED-SEARCH-ENHANCE → `search`

### js/apps.js (৩৪৩৯ লাইন)

- ৮-৪৪, ১৯৮-২৬২ APP-PREFS (font, display mode, appPrefs, AR_FONTS/BN_FONTS) → `settings`
- ৪৫-১৯৭ THEMES → `themes`
- ২৬৫-৫০৪ BACK-NAVIGATION → `navigation`
- ৫০৬-৭৯৮ GESTURES → `gestures`
- ৭৯৯-১০০৯ POPUP-SWIPE-DISMISS → `gestures`
- ১০১৩-১০২৬ ANDROID-BACK (Capacitor) → `navigation`
- ১০২৭-১৩৯৪ UTILS (safeHtmlAllowIcons, qxNormTz, অনেক `qxClean*`) → `utils`? (বেশিরভাগই backup-এর পরিষ্কার করার কাজ; কাটার আগে দেখে ঠিক করবেন কোনটা `utils`, কোনটা `backup-restore`)
- ১৩৯৬-১৭৫১ PERMISSIONS → `permissions`
- ১৭৫২-১৮০২ REMINDER-STORE → `reminders`
- ১৮০৪-১৮৩২ APP-BADGE → `pwa`
- ১৮৩৪-২৪০১ BACKUP-RESTORE → `backup-restore`
- ২৪০৪-২৪৫৯ MODAL: Help → `settings`
- ২৪৬২-২৮৯৫ SETTINGS-POPUP, ২৮৯৬-৩০০২ MODAL: Settings → `settings`
- ৩০০৪-৩০২২ PRAYER-ALERT-CHECK (৫ সেকেন্ডের timer, `visibilitychange` সহ; এখানে আগের কাজে আমার বদল আছে) → `prayer-times`
- ৩০২৩-৩০৪৪ APP-INIT → `app-init`
- ৩০৪৫-৩০৮৮ PWA-SHORTCUTS, ৩১০৫-৩১৩০ SURAH-DEEP-LINK, ৩১৩২-৩১৭৯ PWA-SHARE-TARGET → `navigation`
- ৩১৮১-৩৪৩২ PWA-FILE-HANDLING → `pwa` (এখানে `QX_DOC_LOADER = { src: "js/doqx.js" }` (৩১৯৪) পথ বদলাতে হবে)

### js/features.js (৩২৫০ লাইন)

এই ফাইলে বেশিরভাগ কোড IIFE-র ভেতরে (top-level `function` নেই), তাই marker-এর শুরু ও শেষ লাইনেই কাটবেন।

- ৫-২৯ TRANSIENT-PANELS → `dialogs`
- ৩০-৫৭২ PWA: install + service worker → `pwa`
- ৫৭৬-৭১২ FULL-RESET (qxFullReset) → `pwa`
- ৭১৬-৭৪৪ KEYBOARD: Escape closes overlays → `accessibility`
- ৭৪৭-৭৫৮ READER-PROGRESS bar → `quran-reader`
- ৭৫৯-৭৯৯ QUICK-ACTIONS-BN → `home`
- ৮০১-১১৮৯ FULL-SURAH-AUDIO-PAGE, ১১৯১-১৫৯৮ FULL-SURAH-AUDIO-PLAYER → `surah-audio`
- ১৬০১-১৬২২ ONLINE-UPDATE-CHECK → `pwa`
- ১৬২৩-১৬৮৫ SURAH-NAMES-BN → `quran-reader`
- ১৬৮৮-২০৮৭ PAGE-HEADER-CONTROLS → `navigation` ? (পড়ে ঠিক করুন)
- ২০৮৮-২১১৪ READER-PLAYER-MINIMIZE-ON-EXIT → `ayah-audio`
- ২১১৮-২১৯২ HIFZ-MODE → `hifz`
- ২১৯৪-২২৯৮ TAJWEED → `tajweed`
- ২৩০০-২৪৩২ WORD-BY-WORD → `word-by-word`
- ২৪৩৪-২৫৮১ AYAH-IMAGE-CARD → `ayah-cards`
- ২৫৮৩-৩০১০ KHATAM-PLANNER → `khatam-planner`
- ৩০১২-৩২৪৭ HIJRI-CALENDAR → `hijri-calendar`

### js/quran.js (২০২৮ লাইন)

- ১-১৩৩ (`toBn`, `qxEscapeHtml`, `QX_BN_SURAH`, `qxSurahBanglaName`) → `utils`
- ১৩৯-১৪৩ ASMA_DATA, `asmaToday`, `buildAsmaCard`; ১৪৪-২৩২ PAGE: Asma ul Husna; ২৩৩-২৪২ Asma Detail → `asma-ul-husna`
- ২৪৩-৩৩৬ CUSTOM-COPY + HADITH-TRANSLATION → `ayah-cards` ? (hadith অংশ আলাদা করা লাগতে পারে)
- ৩৪৬-৩৭৫ LOGO-TAP-HOME → `navigation`
- ৩৮০-৪২৭ SCROLL-LOCK-OVERLAYS → `dialogs`
- ৪৪১-৪৭৮ ICON-TOKENS (`qxIco`) → `utils`
- ৪৭৯-৫১৪ (`LOCAL`, `API`, `ayahNotes`, `ayahHighlights`, `saveAyahNote`) → `ayah-cards`
- ৫১৫-৫৬৭ SHEET: Ayah Note Editor → `ayah-cards`
- ৫৬৮-৫৯৬ (`todayStr`, `goalData`, `toggleReadAyah`) → `utils` (todayStr) ও `tracker` (goal)? (দুটো আলাদা করে কাটতে হবে)
- ৫৯৭-৬৬৪ CARD: Reading Goal → `tracker`
- ৬৬৫-৬৯৮ MENU: Quick Jump (৬৬৮) ও `DAILY_AYAHS`, `getTodayAyah` (৬৮০-৬৯১) → `quran-reader` ও `ayah-cards`
- ৬৯৯-৮০৬ CARD: Ayah of the Day → `ayah-cards`
- ৮০৭-১১৮৬ (RECITERS, audioObj, preload, audioBar…) → `ayah-audio`
- ১১৮৭-১৪০৫ READER-AUTO-SCROLL ও CONTROLS → `quran-reader`
- ১৪০৬-১৮০৪ (`playAyahAtIndex`, `stopAudio`, `qxHandleAudioEnded`) → `ayah-audio`
- ১৮০৫-১৯৪৩ AUDIO-PROGRESS-AND-BACKGROUND → `ayah-audio`
- ১৯৪৪-২০২৮ (`qxScrollBehavior`, `lsGet`, `lsSet`, `qxFetch`, `safeHtml`, `qxSourcesHtml`) → `utils`

### js/quran-reader.js (১৭৬৮ লাইন)

- ৩-১৭ TAFSIRS, TAFSIR_CDN… → `tafsir`
- ১৮-৮১ `shareTextOrCopy`, `copyText` → `utils`
- ৮২-১২৩ reader state (`app`, `controls`, `mode`, `surahs`…), `QX_QURAN_LIST_TABS` → `quran-reader`
- ১২৪-২২৭ `saved`, `savedToggle`, `qxSavedFromBackup` → `saved`
- ২২৮-৫১২ reading history, scroll save, `updateReaderProgress`, `getJSON`, `loadSurahAyahs`… → `quran-reader`
- ৫১৩-৫৬৭ TABS: Quran tab bar → `quran-reader`
- ৬০০-৬২৯ ROUTER: renderHome → `navigation`
- ৫৬৮-৫৯৯, ৬৩০-৭৫৭ QURAN-PAGES (list helpers: `qxListHeading`, `qxListGrid`, `qxSortDropdown`, `qxSearchBox`, ৬৪৭-৭৪১) → `list-ui`; বাকি → `quran-reader`
- ৭৫৮-১০৩৩ PAGE: Topics, Dictionary (tab/List/Detail), Topic Detail → `topics-dictionary`
- ১০৩৫-১১৫৮ PAGE: Quran Home → `quran-reader`
- ১১৫৯-১২৩১ PAGE: Tafsir → `tafsir`
- ১২৩২-১২৪৭ SHEET: Today → `home` ?
- ১২৪৮-১৪৫৫ `ayahCard`, `readerRenderToken` → `quran-reader`
- ১৪৫৬-১৬০৪ HEADER-STATE, READER: Reading Mode, WAKE-LOCK → `quran-reader`
- ১৬০৫-১৭২০ PAGE: Surah/Juz/Mushaf Reader → `quran-reader`
- ১৭২১-১৭৬৭ `qxP7DownloadHelpers` → `downloads`

### পুরো ফাইল একসাথে সরবে (ভাগ না করে)

- `js/error-log.js` → `src/error-log/error-log.js` (বা `utils`)
- `js/tafsir.js` (৪৭৮) → `src/tafsir/tafsir.js` (quran-reader.js-এর tafsir অংশ আলাদা ফাইল হিসেবে পাশে রাখুন, যেমন `tafsir-pages.js`)
- `js/mushaf.js` → `src/mushaf/mushaf.js` (নিজের CSS JS দিয়ে inject করে; মন্তব্যে `js/mushaf.js` পথ বদলাতে হবে)
- `js/cloud-sync.js` → `src/cloud-sync/cloud-sync.js` (৫৯৬ লাইনে বার্তায় `js/cloud-sync.js` পথ আছে, বদলাতে হবে)
- `js/download-manager.js` (২৬৮৬) → `src/downloads/downloads.js` (১৯৫ লাইনের মন্তব্যে পথ বদলাতে হবে)
- `js/library.js` (১৬০৬) → `src/library/library.js` (১-৬৪৬ LIBRARY; ৬৪৯-১৫৮৪ MORE-MENU + POPUPS হলো home-এর menu, search ও filter। এটা `home` বা `search`-এ যাবে কি না দেখে ঠিক করুন; ১৫৮৭- BARS-AUTO-HIDE → `navigation`)
- `js/tracker.js` (১০৩৭) → `src/tracker/tracker.js` (TRACKER-STORE ১-২৮৮, TRACKER-BACKUP ২৯০, TRACKER ৩০৬-৮৬২, ISLAH ৮৬৪-১০৩৬; ISLAH আলাদা ফোল্ডার হতে পারে)
- `js/doqx.js` (২২৩৮) → `src/doqx/doqx.js`। এটি lazy-load, একটাই IIFE। ভাগ করা যাবে না।

## ৪. সবচেয়ে বড় ঝুঁকি: লোডের ক্রম

আজ একই ফাইলের ভেতরে `function` পরে লেখা থাকলেও আগে থেকে ডাকা যায় (hoisting)। ভাগ করলে দেরিতে লোড হওয়া ফাইলের function আগের ফাইল থেকে load-এর সময় ডাকলে `ReferenceError` হবে। তাই:

1. যেসব কোড লোডের সময়ই চলে (শেষে `();`, `setInterval`, `addEventListener`, `init()`), সেগুলো যে function ডাকে তা আগে লোড হতে হবে।
2. লোডের ক্রম: `error-log`, `utils`, `picker`, `dialogs`, `navigation`, `list-ui`, `accessibility`, `settings`, `themes`, `gestures`, `permissions`, তারপর কুরআন, নামাজ ও সময়, আমল, পাতা, বড় ফিচার, আর সবশেষে `app-init`।
3. `app-init` (আগের `APP-INIT`) সবার শেষে। এতে আগের চেয়ে বেশি কিছু আগে থেকে সংজ্ঞায়িত থাকবে, তাই নিরাপদ।
4. পুরনো function বদলে দেওয়া কোড (monkey patch) আছে কি না খুঁজবেন: `grep -nE "const _?orig|= window\.[A-Za-z_]+;|\.bind\(" js/*.js`। যে ফাইল অন্যের function মুড়ে দেয়, সে সেই function-এর পরে লোড হবে।
5. `DOMContentLoaded`/`readyState` ব্যবহারের জায়গা: `core.js:4436, 4476`, `features.js:795, 1683`, `apps.js:195`। এগুলো ক্রম বদলে আচরণ বদলাবে না, কিন্তু ঠিকমতো চলছে কি না পরীক্ষায় দেখবেন।

## ৫. এক phase-এ কী কী হবে

### Phase ১: JS ভাগ (কোড হুবহু, শুধু জায়গা বদল)

1. sparse clone (নিচে ৯ নম্বর), baseline পরীক্ষা চালান (৭ নম্বর)।
2. কাটার tool (Python) লিখুন: প্রতিটা source ফাইল থেকে ছকের লাইন-সীমা ধরে slice, নতুন ফাইলে একই ক্রমে append। কোনো header বসাবেন না। কোড এক অক্ষরও বদলাবে না।
3. প্রতিটা নতুন ফাইলে `node --check`। কাটার সীমা ভুল হলে এখানেই ধরা পড়বে।
4. মিলিয়ে দেখুন: পুরনো সব ফাইলের লাইনের multiset = নতুন সব ফাইলের লাইনের multiset (এতে প্রমাণ হয় কিছু হারায়নি)।
5. `index.html`-এর script তালিকা নতুন ক্রমে সাজান (১৩টা `<script src="js/...">` লাইন, ৩৪৮-৩৬৩ এর আশপাশে)। বাকি inline script আগের জায়গাতেই।
6. পথ বদল (নিচে ৮ নম্বর)।
7. smoke test চালিয়ে আগের সাথে মেলান। `npm test` চালান (scripts ও package.json sparse-checkout-এ যোগ করে)।
8. পুরনো `js/*.js` মুছুন (doqx সহ)।

### Phase ২: CSS ভাগ, একই ক্রমে

- `css/settings.css` (৫৩৭৯ লাইন, ৪১ marker), `css/features.css` (৬২৫৫, ১৩ marker), `css/library.css` (১১৫) → একই বিষয়ের ফোল্ডারে `<বিষয়>.css`।
- ক্রম একই রাখলে cascade বদলায় না। `index.html` এখন `settings.css`, তারপর `features.css`, তারপর `library.css` লোড করে; নতুন `<link>`-এর ক্রম এই ক্রমই মানবে (settings থেকে আসা সব আগে, features থেকে আসা সব পরে)।
- বিষয়-ধরে ভাগ করতে গিয়ে যে সারি আলাদা ফাইলে পড়বে ও ক্রম বদলাবে, সেখানে `docs/CSS-DUPLICATION-AUDIT.md` দেখে মিলিয়ে নিন। একই selector আগে ও পরে দুই জায়গায় থাকলে পরেরটা জেতে।

### Phase ৩: CSS-এর একই বিষয়ের ছড়ানো অংশ একসাথে করা (কঠিন, সতর্ক)

- যেখানে একই selector দুই ফাইলে আছে (৯৯টা, audit অনুযায়ী) সেগুলো মিলিয়ে একটা করা, পুরনো rule বদলে (`!important` নয়)।
- প্রতিটা বদলের আগে-পরে headless ছবি তুলে মেলান (৭ নম্বরের script বাড়িয়ে)।

### Phase ৪: README ও শেষ

- README-তে "কোন বিষয় = কোন ফোল্ডার" map যোগ করুন (ফাইল-intro শুধু এখানে)। README-এ পুরনো পথের ৪৩টা উল্লেখ আছে, সব বদলান।
- `docs/roadmap.md`, `docs/document.md`, `docs/source/quranix-report-updated.txt`-এর পুরনো পথ ঠিক করুন।
- সবার শেষে `sw.js`-এর CACHE শুধু `r`-এর সংখ্যা ১ বাড়ান (`-r26` থেকে `-r27`), app version ছোঁবেন না।
- `update.json`: নতুন ফাইলগুলোর `url`/`bytes` যোগ, পুরনো `js/` ও `css/` এন্ট্রি বাদ, `size_bytes` মেলান। `node scripts/update-sizes.mjs` আছে, চালিয়ে দেখুন কী বদলায়, আর শুধু দরকারি অংশ রাখুন।

## ৬. যেসব জায়গায় পথ বদলাতে হবে (পরীক্ষিত তালিকা)

- `index.html`: ১৩টা `js/` উল্লেখ (script tag) ও CSS `<link>`
- `sw.js`: ১৩টা `js/` উল্লেখ; `CORE_ASSETS` তালিকা (লাইন ৩৪-৭৮)
- `update.json`: ১৩টা `js/` উল্লেখ (`files` array)
- `.github/workflows/verify-android-web-bundle.yml`: `js/**` ও `css/**` trigger (`src/**` যোগ), ১০৮-১০৯ লাইনে `download-manager.js` এর পথ, ১৪১-১৪২ লাইনের ফাইল তালিকা, ১৬৫-১৭০ লাইনের `download-manager.js` পথ ও script ক্রম পরীক্ষা (`html.indexOf('js/download-manager.js') < html.indexOf('js/apps.js')`; এর অর্থ আবার ভেবে নতুন পথ দিয়ে লিখতে হবে)
- `.github/workflows/build-stable-android-draft.yml`: ৪১ লাইন
- `scripts/prepare-android-web.mjs`: `folders` তালিকায় `'css'`, `'js'` বাদ দিয়ে `'src'` যোগ (লাইন ১৭-২৫)
- `scripts/validate-repository-consistency.mjs`: ১২-৩৩ লাইনের প্রত্যাশিত ফাইল তালিকা
- `scripts/validate-update-manifest.mjs`, `scripts/update-sizes.mjs`: `CORE_ASSETS` ও `js/`/`css/` ধরন পড়ছে কি না দেখুন
- `js/apps.js:3194` `QX_DOC_LOADER.src`, `js/mushaf.js:7`, `js/cloud-sync.js:596`, `js/core.js:2119, 2517` ইত্যাদি মন্তব্যের পথ
- `css/features.css:4914`, `css/settings.css:5350` মন্তব্যের পথ
- Android-এর `android/app/src/main/assets/public` repo-তে নেই (build-এর সময় তৈরি হয়), তাই সেখানে হাত দিতে হবে না।

## ৭. পরীক্ষার ব্যবস্থা (headless Chromium, playwright আছে)

প্রতিটা ধাপের পরে চালান। ফল তুলনা করুন: `globals` তালিকা সমান থাকতে হবে, নতুন `pageerror` থাকতে পারবে না।

baseline (r26): window-এ ৭৭৫টা global, JS error নেই (শুধু অডিও/ছবির `404`, `ERR_NAME_NOT_RESOLVED` network বার্তা)। probe `toBn`, `showToast`, `setMode`, `showOther`, `calcDay`, `qxCheckReminders`, `openSurah`, `qxSheet`, `lsGet` সব `function`।

```python
import sys,json,subprocess,time
from playwright.sync_api import sync_playwright
root,out=sys.argv[1],sys.argv[2]
srv=subprocess.Popen(['python3','-m','http.server','8765','-d',root],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
res={}
try:
  with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':420,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.on('console',lambda m:errs.append('C:'+m.text[:200]) if m.type=='error' else None)
    pg.goto('http://localhost:8765/index.html',wait_until='load');pg.wait_for_timeout(3500)
    res['errors']=sorted(set(errs))
    res['globals']=pg.evaluate("Object.keys(window).sort().map(k=>k+':'+typeof window[k])")
    pg.screenshot(path=out+'.png');b.close()
finally:srv.terminate()
json.dump(res,open(out+'.json','w'),ensure_ascii=False)
```

নতুন কাঠামোয় এর পাশে বাড়তি পরীক্ষা: মূল পাতাগুলো খোলা (`setMode` দিয়ে প্রতিটা mode, সেটিংস, নামাজ, তাসবিহ, দুআ) আর প্রতিবার `pageerror` না থাকা।
শুধু `const/let` দিয়ে লেখা top-level নাম `window`-এ আসে না, তাই সেগুলো load-error না আসা দিয়ে ধরতে হয়।

## ৮. প্রকল্পের নিয়ম (সব সময় মানতে হবে)

- বাংলা অক্ষরে উত্তর, স্বাভাবিকভাবে কথা (robotic নয়), "আপনি" বলে সম্বোধন।
- বড় কাজ phase করে। কোনো command ২ মিনিটের বেশি চলতে দেবেন না, আটকালে থামিয়ে জানাবেন। একটা বার্তায় বেশি command চালাবেন না।
- PWA ও APK দুটোর কথা ভাববেন।
- `!important` নয়, পুরনো rule বদলান। মন্তব্য ইংরেজি ও ছোট।
- সব শেষে একবারই `sw.js` CACHE-এর `r` সংখ্যা ১ বাড়ান। app version ছোঁবেন না। `update.json`-এ শুধু বদলানো ফাইলের bytes ও `size_bytes` মেলান।
- শুধু বদলানো ফাইল দেবেন (অনেক ফাইল হলে zip, তার ভেতরে repo-র পথ ঠিক রেখে)। পুরনো duplicate chat-এ দেবেন না। কোডের বদল হলে পুরো ফাইল।
- demo চাইলে PNG ছবি।

## ৯. clone ও সরঞ্জাম

```bash
git clone -q --depth 1 --filter=blob:none --no-checkout https://github.com/quranix/quranix.github.io.git q
cd q
git sparse-checkout set --no-cone '/js/' '/css/' '/android/' '/docs/' '/.github/' '/index.html' '/sw.js' '/update.json' '/README.md' '/themes.json' '/manifest.json' '/privacy.html' '/fonts/islamic-icons.ttf' '/fonts/material-symbols-rounded-w300.woff2'
git sparse-checkout add '/scripts/' '/package.json' '/capacitor.config.json' '/data/*.js' '/data/*.json' '/quran-data.js'
git checkout -q
```

- `audio`, `icons`, `images`, `libs` নামাবেন না। smoke test-এ ছবি/অডিওর 404 স্বাভাবিক।
- `data/*.js` ও `quran-data.js` লাগে, নইলে অ্যাপ খুলবে না।
- দুটো command-এর মাঝে ২ মিনিটের বেশি সময় লাগলে থামাবেন।

## ১০. সম্ভাব্য সমস্যা ও করণীয়

- `showToast` এর সংজ্ঞা `cloud-sync.js:41`-এ পাওয়া গেছে, যা অস্বাভাবিক। আসল সংজ্ঞা কোথায় (index.html-এর inline script?) আগে দেখুন। এটা `utils`-এ যাওয়া উচিত।
- কোনো chunk কাটতে গিয়ে `node --check` fail করলে সীমা ভুল (ফাংশনের মাঝখানে কেটেছে)। marker-এর শুরু/শেষ লাইনে ফিরে আসুন।
- একটা ফাইলে দুই বিষয় মিশে থাকলে (যেমন ১৬৩৪-২০৫০ Saved ও `qxSheet`) লাইন ধরে দুই টুকরো করুন, কিন্তু আগের ক্রম বজায় রেখে লোডের ক্রম ঠিক করুন।
- shared কিছু নিয়ে সন্দেহ হলে `grep -w` দিয়ে কতগুলো ফাইল ডাকে দেখুন। ২টার বেশি বিষয় ডাকলে `utils`, `dialogs` বা `list-ui`-এ নিন।

## ১১. কাজের অগ্রগতি

- [x] বিশ্লেষণ, বিষয়ের তালিকা ও কাটার ছক
- [x] baseline smoke test (r26): ৭৭৫ global, JS error নেই
- [x] Phase ১ (JS): সব `js/*.js` ভাগ হয়ে `src/<বিষয়>/<বিষয়>.js` হয়েছে (৪২ বিষয়, `tafsir`-এ দুই ফাইল: `tafsir-pages.js`, `tafsir.js`; `doqx` lazy)। কোড হুবহু, শুধু জায়গা বদল। `library.js`-এর MORE-MENU অংশ একটাই IIFE (৯৩৬ লাইন, closure ভাগ করে), তাই ভাগ না করে নতুন ফোল্ডার `more-menu`-এ গেছে।
- [x] পরীক্ষা (r27): ৮৪৪ global, প্রতিটা function-এর source হুবহু মেলে (hash), data-object মেলে, ১৫টা mode ও ২টা সূরা খুলে পাঠ্যের দৈর্ঘ্য আগের সমান, JS error নেই।
- [x] পথ বদল: `index.html`, `sw.js` (`CORE_ASSETS`), `update.json`, ৪টা workflow, `prepare-android-web.mjs`, `validate-repository-consistency.mjs`, `QX_DOC_LOADER`, মন্তব্য।
- [ ] পুরনো `js/` মোছা (`git rm -r js`)
- [ ] Phase ২, ৩, ৪

## ১১ক. Phase ১-এর শিক্ষা (পরের কাজে মানবেন)

- লোডের ক্রম হাতে ঠিক না করে লেখার ক্রম থেকে বের করা হয়েছে: যে নাম একাধিক বিষয়ে লেখা হয় (function সংজ্ঞা, উপরের স্তরের assignment, `window.x = function`), পরের লেখক পরে লোড হবে। function সংজ্ঞা hoisting-এর কারণে ফাইলের শুরুতে ধরা হয়। শুধু `window.flag = false` ধরনের runtime লেখা গোনা হয় না।
- load-এর সময় অন্য বিষয়ের `const/let` লাগলে ক্রম বদলাতে হয়েছে: `navigation` আগে `gestures` (`qxNav`), `quran-reader`-এর `backBtn`।
- যাচাইয়ের সবচেয়ে কাজের উপায়: browser-এ প্রতিটা global function-এর `toString()`-এর hash আগে ও পরে তুলনা। ভুল ক্রমে wrapper-এর ওপর মূল function বসে গেলে error আসে না, কিন্তু এই hash ধরে ফেলে।
- `data/hadith.js` আগের জায়গাতেই: `downloads`-এর পরে, `tracker`-এর আগে।
- লোডের ক্রম: error-log, utils, picker, dialogs, list-ui, accessibility, themes, permissions, quran-reader, navigation, settings, gestures, tafsir, downloads, tracker, asma-ul-husna, ayah-audio, ayah-cards, tajweed, word-by-word, hifz, topics-dictionary, surah-audio, mushaf, prayer-times, prayer-learn, qibla, reminders, hijri-calendar, tasbih, dua, khatam-planner, home, my-space, saved, search, backup-restore, pwa, library, more-menu, cloud-sync, app-init।

## ১২. কাটার tool (এই chat-এর ফাইলগুলো)

- `split.py <js ফাইল> <ক্রম-সংখ্যা> <spec.json>`: marker অনুযায়ী ফাইল কেটে `parts/<বিষয়>/<ক্রম>-<ফাইল>.js` বানায়। ক্রম-সংখ্যা মূল লোডের ক্রম (quran=01, quran-reader=02, tafsir=03, download-manager=04, tracker=05, core=06, apps=07, library=08, features=09, cloud-sync=10, mushaf=11)। জোড়ার সময় একই বিষয়ের টুকরো এই সংখ্যার ক্রমে জুড়বে।
- spec: `map` (marker-নামের শুরু → বিষয়), `first` (ফাইলের শুরুর লাইনের বিষয়), `override` (`[শুরু, শেষ, বিষয়]` লাইন ধরে জোর করে), `unclosed` (যে marker-এর `end` নেই, যেমন `apps.js`-এর PERMISSIONS)।
- tool নিজে block comment-এর মাঝে কাটে না। string-এর ভেতরের `/*` ধরে না।
- প্রতিটা ফাইলের পরে মিলান: পুরনো ফাইলের লাইনের multiset = সব টুকরোর multiset, আর প্রতিটা টুকরোয় `node --check`।
- `apps.js`-এর UTILS অংশ (১০২৭-১৩৯৪, ৩৬৮ লাইন) এখন পুরোটা `utils`-এ গেছে। ভেতরে `qxClean*`, `QX_BACKUP_*` (১০৩৫ থেকে) backup-restore-এর কাজ, এগুলো `backup-restore`-এ নেওয়া উচিত। `safeHtmlAllowIcons` (১০২৮) ও `qxNormTz` (১০৪১) `utils`-এ থাকবে। `override` দিয়ে লাইন ধরে ঠিক করুন।
- `core.js`-এ `qxSheet`/`qxAskName`/`qxConfirm` (১৬৩৮-১৬৬৩) `dialogs`-এ গেছে (override)।

## ১৩. `quran.js` ও `quran-reader.js` নিয়ে নোট

- `quran-reader.js`-এ `showToast` ও `item` (সূরার সারি) আসল সংজ্ঞা পাওয়া গেছে ১১৮৬-১২৩০ লাইনে; দুটোই এখন `utils`-এ গেছে। `list-ui` পেয়েছে ৬৩০-৭৫৭ (তালিকার view, heading, grid, sort, search)।
- `quran.js`-এ `lsGet`, `lsSet`, `qxFetch`, `safeHtml` (১৯৪৪-২০২৮), `toBn`, `qxEscapeHtml` (১-১৩৩), `todayStr` (৫৬৮-৫৭৩) `utils`-এ। রিডিং গোল (৫৭৪-৬৬৪) `tracker`-এ। আয়াত ধরে অডিও (৮০৭-১১৮৬, ১৪০৬-১৯৪৩) `ayah-audio`-এ।
- সিদ্ধান্ত বাকি: `quran.js`-এর হাদিস অনুবাদ অংশ (`qxApplyHadithDisplay` ইত্যাদি, ৩১৭-৩৩৬) এখন `ayah-cards`-এ। চাইলে আলাদা `hadith` ফোল্ডারে নেওয়া যায়।


---

## ১০. Split-tool audit corrections (2026-12-22)

এই অংশটি split চালানোর আগে বাধ্যতামূলক। Source JS-এ marker comment-এর কিছু অসঙ্গতি আছে; restructure branch-এ spec দিয়ে সেগুলো স্পষ্টভাবে সামলানো হয়েছে। Source JS এখনো পরিবর্তন করা হয়নি।

- `split.py` এখন শুধু comment-line marker পড়ে; marker-এর নাম না মিললে, unmatched end থাকলে, unclosed marker থাকলে বা mapping না থাকলে থেমে যায়।
- `close_before`, `ignore_events`, `end_aliases`, `external_ends` ও `close_at_eof` দিয়ে ব্যতিক্রমগুলো spec-এ স্পষ্টভাবে লেখা যায়। নীরবে ভুল marker pop করা যাবে না।
- End-marker-এর লাইনটি যে section শেষ করছে, সেই section-এরই অংশ হিসেবে গণ্য হবে।
- Override range ও destination যাচাই হবে। Manifest-এ source line range এবং output file/line count থাকবে। Output লেখার পর পুনরায় পড়ে যাচাই হবে এবং সব source line ঠিক একবার output inventory-তে আছে কি না পরীক্ষা হবে।
- Block comment-এর মাঝখানে split boundary পড়লে comment-টি পরের section-এর সঙ্গে রাখা হবে।

### Source marker repairs captured in specs

- `core.js`: line 1519-এর duplicate `PAGE: Section` start marker উপেক্ষা করা হয়েছে; line 1517-এর আগে `PAGE: My Space` scope বন্ধ করা হয়েছে।
- `apps.js`: `APP-SETTINGS` wrapper line 8-এর আগে বন্ধ; `PERMISSIONS` section line 1752-এর আগে বন্ধ; PWA file-handling end-marker-এর সংক্ষিপ্ত নাম start-marker-এর সঙ্গে alias করা হয়েছে।
- `quran.js`: `QURAN-CARDS` section এই source file-এর শেষে বন্ধ করা হয়েছে।
- `quran-reader.js`: `QURAN-CARDS` end-marker আগের source file থেকে আসা external marker হিসেবে ধরা হয়েছে।
- `apps.json`: `qxClean*` backup sanitizers line 1035-1385 `backup-restore`-এ; `safeHtmlAllowIcons`, `qxNormTz` ও `getLocalISO` `utils`-এ।
- `library.json`, `tracker.json` যোগ হয়েছে। Library-র MORE-MENU block-এ search/filter/settings popup একসাথে আছে; IIFE scope না দেখে এটিকে আরও ভাগ করা যাবে না। ISLAH আপাতত tracker-এর সঙ্গে থাকবে।

### Split চালানোর আগে বাকি বাধ্যতামূলক যাচাই

1. এই branch-এর spec ও script দিয়ে পাঁচটি source split dry-run করে সব marker validation pass করাতে হবে।
2. `library.js` ও `tracker.js`-এর split dry-run করতে হবে।
3. Generated JS-এর প্রতিটি file-এ `node --check` চালাতে হবে।
4. Source/output line inventory-এর পাশাপাশি source order ও chunk order মিলিয়ে দেখতে হবে; শুধু line multiset equality যথেষ্ট নয়।
5. `apps.js`-এর backup helper dependency এবং `library.js`-এর IIFE scope যাচাই না করে generated output live script list-এ যোগ করা যাবে না।

এই audit-fix branch-এ কেবল `restructure/`-এর পরিকল্পনা, splitter ও spec ফাইল বদলানো হয়েছে। Live source, `index.html`, `sw.js`, `update.json`, Android build file বা CSS পরিবর্তন করা হয়নি।


### Follow-up validation (2026-12-22)

- Seven-source marker/destination dry-run was repeated against baseline `38fae36`; all seven passed after the quran-reader spec correction.
- `quran-reader.json` now explicitly allows the override-only destinations `utils`, `saved`, `list-ui`, and `downloads` through `extra_targets`. Without this, the strict splitter correctly rejected the spec.
- Source-order inventory was checked in the dry-run: each planned output receives source lines in their original relative order. This is a planner-level check, not a substitute for running the actual Python splitter and checking generated files.
- Scope spot-check: `library.js` has separate IIFEs for LIBRARY, MORE-MENU, and BARS-AUTO-HIDE, so its three destinations do not divide one shared IIFE. `tracker.js` remains wholly assigned to tracker.
- Still not verified in this environment: actual `split.py` execution, generated-file `node --check`, cross-file global/lexical dependencies, and browser smoke tests. Do not wire generated files into the live app until those checks pass.


---

# বর্তমান বাস্তব অবস্থা — 2026-12-22 (এই অংশই authoritative)

আগের অংশের baseline line number, pending checklist এবং dry-run warning বর্তমান repo-র অবস্থা বোঝায় না। নিচের status বর্তমান `main` branch-এর বাস্তব file tree দেখে লেখা। পুরোনো অংশটি historical planning/audit record হিসেবে রাখা হয়েছে।

## বাস্তবায়নের অবস্থা

- [x] **Phase 1 — JS restructure:** সম্পন্ন। পুরোনো root `js/` directory আর নেই; JS এখন `src/<topic>/<topic>.js`-এ। ৪৭টি topic JS file রয়েছে। `tafsir-pages.js` ও lazy-loaded `doqx.js` আলাদা রাখা হয়েছে।
- [x] **Phase 2 — CSS split:** সম্পন্ন। CSS এখন topic অনুযায়ী `src/`-এ: `styles/base.css`, `quran-reader/quran-reader.css`, `picker/picker.css`, `features/features.css`, `features/secondary.css`, `settings/settings.css`, `library/library.css`। পুরোনো root `css/` directory নেই।
- [ ] **Phase 3 — CSS consolidation:** এখনো করা হয়নি। একই selector-এর duplicate rule audit করে cascade না বদলে consolidate করতে হবে।
- [ ] **Phase 4 — Documentation cleanup/final audit:** README ও docs-এ পুরোনো path reference খুঁজে ঠিক করা, final validation এবং cache revision review বাকি।

## বর্তমান src tree

বর্তমানে `src/`-এ ৫১টি file: ৪৪টি topic JavaScript file এবং ৭টি CSS file। Topic directory-গুলোর মধ্যে রয়েছে `accessibility`, `app-init`, `asma-ul-husna`, `ayah-audio`, `ayah-cards`, `backup-restore`, `cloud-sync`, `dialogs`, `doqx`, `downloads`, `dua`, `error-log`, `features`, `gestures`, `hifz`, `hijri-calendar`, `home`, `khatam-planner`, `library`, `list-ui`, `more-menu`, `mushaf`, `my-space`, `navigation`, `permissions`, `picker`, `prayer-learn`, `prayer-times`, `pwa`, `qibla`, `quran-reader`, `reminders`, `saved`, `search`, `settings`, `surah-audio`, `tafsir`, `tajweed`, `tasbih`, `themes`, `topics-dictionary`, `tracker`, `utils`, `word-by-word`।

## Restructure support files

- `apps.json`, `core.json`, `features.json`, `library.json`, `quran-reader.json`, `quran.json`, `tracker.json`, `split.py` এবং `smoke.py` হলো split/audit-এর supporting artifacts; এগুলো live runtime asset নয়।
- এই folder-এর spec-গুলো original JS split করার সময়কার planning record। Live `src/` tree-কে এগুলো দিয়ে আবার generate বা overwrite করা যাবে না। নতুন split দরকার হলে আগে বর্তমান source-এর সঙ্গে spec মিলিয়ে নিতে হবে।
- পুরোনো line number ও baseline commit কেবল historical reference; বর্তমান source-এ line-number ধরে edit করা যাবে না। Marker ও actual file content দেখে কাজ করতে হবে।

## পরবর্তী কাজের সঠিক ক্রম

1. Phase 3-এর CSS duplication audit পুনরায় বর্তমান `src/**/*.css`-এর ওপর চালানো।
2. CSS consolidate করার আগে/পরে cascade ও page appearance যাচাই করা; `!important` যোগ না করা।
3. README, docs, workflow ও script-এ পুরোনো `js/`/ `css/` path reference আছে কি না audit করে প্রয়োজনীয়গুলো update করা।
4. `npm test`, Android web-bundle validation এবং browser smoke test চালিয়ে ফল নথিভুক্ত করা।
5. সবশেষে প্রয়োজন হলে service-worker cache revision ও update manifest size মিলিয়ে দেখা; app version অকারণে পরিবর্তন নয়।


---

## Support-file cleanup (2026-12-22)

বর্তমান restructuring সম্পন্ন হওয়ায় নিচের temporary planning artifacts সরানো হয়েছে। এগুলো runtime dependency ছিল না এবং বর্তমান source tree তৈরির পর আর execution বা maintenance workflow-তে ব্যবহৃত হচ্ছে না।

- সরানো হয়েছে: `apps.json`, `core.json`, `features.json`, `library.json`, `quran-reader.json`, `quran.json`, `tracker.json` — এগুলো পুরোনো JS source-এর marker-to-topic mapping ও line override spec। প্রয়োজনীয় সিদ্ধান্ত, exception এবং ফলাফল এই plan-এর আগের audit/history অংশে রাখা আছে।
- সরানো হয়েছে: `split.py` — এককালীন source splitter; পুরোনো root `js/` inputs আর নেই, তাই বর্তমান `src/`-এ এটি পুনরায় চালানো নিরাপদ বা প্রাসঙ্গিক নয়।
- সরানো হয়েছে: `smoke.py` — restructuring-এর সময়কার Playwright smoke helper; বর্তমান app validation-এর authoritative test command নয়। ভবিষ্যৎ smoke test বর্তমান app structure ও test scripts অনুযায়ী করতে হবে।
- সরানো হয়েছে: `Files not included.txt` — zip-এ অনুপস্থিত একটি temporary output-এর উল্লেখমাত্র; কোনো project source বা সিদ্ধান্ত নয়।

**এখন `restructure/`-এ কেবল এই plan-টাই রাখা হয়েছে।** এটি historical planning record এবং current-state reference; এর পুরোনো line numbers বা split instructions দিয়ে live source regenerate/edit করা যাবে না।
