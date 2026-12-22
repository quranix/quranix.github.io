# Quranix | বাংলা কুরআন

বাংলা কুরআন পড়া, শোনা ও আমল ট্র্যাক করার একটি web app (PWA)। প্রকল্পের লক্ষ্য offline-first ব্যবহার, বিনামূল্যে মূল ফিচার এবং বিনামূল্যের hosting বজায় রাখা।

Live: <https://quranix.github.io/>

## Features

* কুরআন পড়া, সূরা/পারা browsing ও reader, মুসহাফ (Indo-Pak ও Madina, ১৫ লাইন)
* অনুবাদ, তাফসির, শব্দে-শব্দে, তাজউইদ ও হিফজ-সংক্রান্ত সুবিধা
* অডিও তেলাওয়াত ও offline audio
* দোয়া, তাসবিহ, হাদিস ও ৯৯ নাম
* নামাজের সময়, কিবলা ও নামাজ শিক্ষা
* হিজরি/রমজান, খতম ও Tracker
* Dictionary, Topics, Download Manager ও Backup/Restore
* Google Account sign-in ও ঐচ্ছিক Cloud Backup/Restore; Google Drive-এর সীমিত `drive.appdata` scope ব্যবহার করে

## Backup & Restore সীমাবদ্ধতা

Local JSON Backup-এ Library-এর বইয়ের তালিকা, বুকমার্ক, নোট, পড়ার অগ্রগতি ও Collection-এর metadata থাকে; কিন্তু Library-তে যোগ করা মূল PDF/EPUB/TXT/Markdown/audio ফাইল বা IndexedDB-তে থাকা file blob থাকে না। তাই অন্য ডিভাইসে এই JSON Restore করলে বইয়ের metadata ফিরলেও মূল ফাইলগুলো আবার Import করতে হবে। একইভাবে Download Manager-এর অডিও, অনুবাদ, তাফসির ও হাদিস প্যাকেজ JSON backup-এর অংশ নয়; প্রয়োজন হলে সেগুলো পুনরায় download করতে হবে।

ভবিষ্যতে Library file backup আলাদা, versioned archive হিসেবে বিবেচনা করা হবে—JSON backup-এর ৫ MB সীমার মধ্যে file blob ঢোকানো হবে না। Archive export/import-এর আগে মোট size ও storage quota যাচাই, schema/version migration এবং import failure হলে partial restore ঠেকানোর ব্যবস্থা নির্ধারণ করতে হবে। এটি বর্তমান feature নয়।

## Network & Browser Compatibility

### Download Manager

Download Manager-এর default network policy **Ask**:

- **Wi-Fi/Ethernet:** কোনো prompt ছাড়াই download হবে।
- **Cellular/Mobile Data:** download শুরুর আগে অনুমতি চাইবে।
- **Unknown network:** network type শনাক্ত না হলে সম্ভাব্য mobile-data খরচের সতর্কতা দিয়ে অনুমতি চাইবে।
- **Offline:** download শুরু হবে না।
- **Wi-Fi-only setting:** শুধু নিশ্চিত Wi-Fi/Ethernet-এ download হবে; Cellular ও Unknown network-এ হবে না।
- **Mobile Data setting:** যেকোনো connected network-এ download হবে।

Browser-এর Network Information API সর্বত্র সমর্থিত নয়। তাই কিছু browser/OS-এ Wi-Fi-ও Unknown হিসেবে শনাক্ত হতে পারে; সে ক্ষেত্রে Ask mode অনুমতি চাইবে। এটি Download Manager-এর নীতি—Service Worker registration-এর শর্ত নয়।

### Service Worker ও app update

- Secure context-এ browser Service Worker সমর্থন করলে registration-এর জন্য Wi-Fi শনাক্ত হওয়া বাধ্যতামূলক নয়।
- App update check-এ পরিচিত Cellular connection শনাক্ত হলে update check থামে এবং Wi-Fi ব্যবহারের বার্তা দেখায়।
- Network type Unknown হলে বর্তমান update checker সেটিকে Cellular হিসেবে ধরে না; ফলে update check চলতে পারে। এটি Download Manager-এর Unknown-network Ask আচরণ থেকে আলাদা।
- `navigator.onLine === false` হলে browser offline হিসেবে চিহ্নিত করে; `true` মানেই Internet reachable—এমন নিশ্চয়তা নয়।

প্রযুক্তিগত সীমাবদ্ধতা: [MDN — Network Information API](https://developer.mozilla.org/en-US/docs/Web/API/Network_Information_API), [MDN — Navigator.connection](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/connection), [MDN — Navigator.onLine](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine)।

## File Map

### Root

| Path | ভূমিকা |
|---|---|
| `index.html` | App shell: page markup, head metadata, boot scripts, CSS link ও script loading order |
| `sw.js` | Service Worker: core ও lazy asset cache, পুরোনো cache পরিষ্কার, offline fetch |
| `manifest.json` | PWA নাম, display সেটিংস ও install metadata |
| `themes.json` | Built-in ও seasonal theme catalog |
| `update.json` | Manual update-এর তথ্য: ভার্সন, পরিবর্তনের তালিকা ও ফাইলের আকার |
| `quran-data.js` | আরবি কুরআন ও বাংলা অনুবাদের মূল ডেটা (একটাই লাইনে, হাতে এডিট করা হয় না) |
| `package.json`, `package-lock.json` | Capacitor (Android) বিল্ডের dependency; `npm run prepare:android` চালালে `www/` বান্ডিল তৈরি হয় |
| `capacitor.config.json` | Capacitor-এর app id (`com.dipu.quranix`) ও web ফোল্ডার (`www`) |

### `scripts/` ও `android/`

| Path | ভূমিকা |
|---|---|
| `scripts/prepare-android-web.mjs` | Android-এর জন্য `www/` বান্ডিল বানায়: `index.html`, `quran-data.js`, `manifest.json`, `sw.js`, `themes.json` এবং `src`, `data`, `fonts`, `icons`, `images`, `libs` কপি করে। `data/hadith/` বাদ দেয়; `audio/` থেকে শুধু `surah-audio-manifest.json` কপি হয়, অডিও ফাইল নয়। আরও,  IndoPak `.svg.gz` ফ্রেম `.svg` করে খুলে দেয় |
| `scripts/generate-surah-pages.mjs` | সূরার static SEO পেজ (`surah/`) ও `sitemap.xml` বানায়; বাংলা নাম ও পরিচিতি `scripts/surah-intros.json` থেকে নেয়; চালানো: `node scripts/generate-surah-pages.mjs` (শুধু কয়েকটি: `--only=1,2`) |
| `surah/` | জেনারেটরে তৈরি public সূরা পেজ ও `surah.css`; হাতে বদলাবেন না, JSON বদলে আবার জেনারেট করুন; অ্যাপ বা APK-র অংশ নয় |
| `android/` | Capacitor-এর Android প্রজেক্ট (Gradle) |

### `src/`: কোন বিষয় কোন ফোল্ডারে

প্রতিটা বিষয়ের JS (ও থাকলে CSS) `src/<বিষয়>/<বিষয়>.js`-এ থাকে।

| ফোল্ডার | কী আছে |
|---|---|
| `quran-reader` | সূরা/পারা তালিকা ও tab, reader, auto-scroll, পড়ার অবস্থান, সূরার বাংলা নাম; CSS: reader, banner, audio player |
| `ayah-audio` | আয়াত ধরে অডিও ও background playback; CSS: `ayah-audio.css` (audio bar) |
| `surah-audio` | পুরো সূরার অডিও পেজ ও player |
| `mushaf` | Mushaf reader ও তার নিজস্ব style |
| `tafsir` | `tafsir-pages.js` (reader-এর tafsir পেজ) ও `tafsir.js` (আলাদা Tafsir পেজ) |
| `tajweed`, `word-by-word`, `hifz` | তাজউইদ, শব্দে-শব্দে, হিফজ mode |
| `ayah-cards` | আজকের আয়াত, নোট/highlight, কপি, আয়াতের ছবি, হাদিস অনুবাদ সেটিং |
| `topics-dictionary` | বিষয় ও শব্দার্থ পেজ |
| `prayer-times` | নামাজের হিসাব, পেজ, alert, আযান, flip clock; CSS: `prayer-times.css`, `prayer-times-early-pass.css` |
| `prayer-learn`, `qibla`, `reminders`, `hijri-calendar` | নামাজ শিক্ষা, কিবলা, reminder, হিজরি ক্যালেন্ডার; CSS: `hijri-calendar.css`, `hijri-calendar-early-pass.css`, `reminders.css` |
| `tasbih`, `dua`, `asma-ul-husna` | তাসবিহ, দোয়া, ৯৯ নাম; CSS: `tasbih.css`, `dua.css` ও ৯৯ নামের styles feature overrides-এ |
| `tracker`, `khatam-planner` | Tracker (data store `localStorage["quranix_tracker"]`, schema v2) ও খতম পরিকল্পনা; CSS: `tracker.css`, `tracker-early-pass.css` |
| `home`, `my-space`, `saved`, `search` | হোম, আমার পাতা, সংগ্রহ, search; CSS: `dashboard-editor.css`, `home-early-pass.css`, `home-late-pass.css` (home) |
| `more-menu` | More/grid menu ও popup |
| `library` | Library (IndexedDB, reader, note, collection); CSS আলাদা |
| `doqx` | Document viewer ও TXT/Markdown editor; দরকার হলে লোড হয় |
| `downloads` | Download Manager; CSS: `downloads.css` |
| `cloud-sync` | Google sign-in ও Cloud Backup/Restore; `GOOGLE-CLOUD-CONFIG` block-এ public Web OAuth client ID |
| `backup-restore` | Local JSON backup/restore |
| `settings`, `themes`, `gestures`, `permissions` | Settings, theme, gesture, অনুমতি; CSS: `settings-panel.css`, `settings-early-pass.css` ও `settings.css`; gestures: `gestures-early-pass.css` |
| `navigation`, `dialogs`, `picker`, `list-ui`, `accessibility` | পেজ বদল ও back, popup/sheet, সূরা-আয়াত picker, তালিকার উপাদান, keyboard সুবিধা |
| `pwa` | Install, update, reset, file handling |
| `utils`, `error-log`, `app-init` | সবার কাজের ছোট function, ত্রুটি লগ, চালুর কাজ (সবার শেষে) |
| `styles` | `tokens.css`: font ও theme variable; `base.css`, `base-search.css`, `base-components.css`, `base-responsive.css`: ক্রমানুসারে base UI ও search/components/responsive layers |
| `features` | `shared-ui.css`, `icon-map.css`, `features.css`, `features-shared-second-pass.css`, `features-tail-overrides.css`, `features-asma-dua-pass.css`, `features-hadith-settings-pass.css`, `features-shared-final.css`, `features-topic-overrides.css`, `features-final-overrides.css (ক্রম অপরিবর্তিত cross-feature cascade layers), `secondary.css` |
| `topics-dictionary` | Hadith/topics/dictionary styles: `topics-dictionary.css`, `topics-dictionary-early-pass.css` |
| `settings` | Settings panel-specific feature block: `settings-panel.css` |
| `support` | Support/donate styles: `support.css` |

### `data/`

| Path | ভূমিকা |
|---|---|
| `data/topics-dictionary.js` | বিষয়ভিত্তিক আয়াত (`QX_TOPICS`) ও ১৫০ শব্দের অভিধান (`QX_DICT150`) |
| `data/district.js` | বিভাগ, জেলা, থানা/উপজেলা, স্থানাঙ্ক ও ৮ বিভাগের ছবির তালিকা |
| `src/study/hadith/hadith.js` | ছোট হাদিস সংকলন, হাদিস পেজ ও কুতুবুস সিত্তাহর chunk loader |
| `data/hadith/` | ছয় গ্রন্থের হাদিসের chunk ফাইল (প্রতি গ্রন্থের আলাদা ফোল্ডার) |
| `data/tafsir-groups.js` | তাফসিরের আয়াত-গুচ্ছের সূচি (তাফসিরের লেখা নেই, শুধু কোন আয়াত একসাথে) |
| `data/mushaf-*.json` | মুসহাফের পেজ-লাইন ডেটা ও meta |
| `images/divisions/` | ৮ বিভাগের AI-সৃষ্ট WebP ছবি; কোন বিভাগের কোন ছবি তা `data/district.js`-এ ঠিক করা; প্রথম ব্যবহারে cache হয়, Android bundle-এ থাকে |

### Assets ও docs

| Path | ভূমিকা |
|---|---|
| `audio/` | সূরা অডিও ও `surah-audio-manifest.json` (`sw.js`-এর core asset) |
| `images/` | মুসহাফের পেজ-ফ্রেম ও অলংকরণ (SVG) |
| `libs/` | PDF.js (offline); `src/study/document-reader/doqx.js` প্রথমবার PDF খোলার সময় `import()` করে। প্রতিটি অংশের license ফাইল সাথেই আছে |
| `fonts/` | Font ও icon-font ফাইল |
| `icons/` | Favicon ও PWA icon |
| `docs/` | প্রকল্পের নথি, মুসহাফের উৎস ও font license (`docs/licence/`); স্থায়ী নিয়ম, architecture ও development/build নির্দেশিকা `document.md`, implementation roadmap ও একমাত্র pending checklist `roadmap.md` |

## Loading Order

`index.html`-এ CSS-এর ক্রম:

1. `src/styles/tokens.css`
2. `src/styles/base.css`
3. `src/styles/base-search.css`
4. `src/styles/base-components.css`
5. `src/styles/base-responsive.css`
6. `src/quran/quran-reader/quran-reader.css`
7. `src/ui/picker.css`
8. `src/features/shared-ui.css`
9. `src/features/icon-map.css`
10. `src/prayer-calendar/prayer-times/prayer-times.css`
11. `src/prayer-calendar/hijri-calendar/hijri-calendar.css`
12. `src/prayer-calendar/tasbih/tasbih.css`
13. `src/library/tracker/tracker.css`
14. `src/prayer-calendar/dua/dua.css`
15. `src/quran/topics-dictionary/topics-dictionary.css`
16. `src/settings/settings-panel.css`
17. `src/home/dashboard-editor.css`
18. `src/library/downloads/downloads.css`
19. `src/ui/support.css`
20. `src/features/features.css`
21. `src/home/home-early-pass.css`
22. `src/prayer-calendar/prayer-times/prayer-times-early-pass.css`
23. `src/prayer-calendar/hijri-calendar/hijri-calendar-early-pass.css`
24. `src/library/tracker/tracker-early-pass.css`
25. `src/quran/topics-dictionary/topics-dictionary-early-pass.css`
26. `src/settings/settings-early-pass.css`
27. `src/home/dashboard-editor-early-pass.css`
28. `src/styles/legacy/features-shared-second-pass.css`
29. `src/quran/ayah-audio/ayah-audio.css`
30. `src/home/home-late-pass.css`
31. `src/styles/legacy/features-tail-overrides.css`
32. `src/styles/legacy/features-asma-dua-pass.css`
33. `src/styles/legacy/features-hadith-settings-pass.css`
34. `src/styles/legacy/features-shared-final.css`
35. `src/styles/legacy/features-topic-overrides.css`
36. `src/styles/legacy/features-final-overrides.css`
37. `src/prayer-calendar/reminders/reminders.css`
38. `src/settings/settings.css`
39. `src/features/secondary.css`
40. `src/library/library.css`

`index.html`-এ JavaScript-এর ক্রম:

1. `quran-data.js`
2. `data/topics-dictionary.js`
3. `data/district.js`
4. `src/core/error-log.js`
5. `src/core/utils.js`
6. `src/ui/picker.js`
7. `src/ui/dialogs.js`
8. `src/ui/list-ui.js`
9. `src/ui/accessibility.js`
10. `src/settings/themes.js`
11. `src/core/permissions.js`
12. `src/quran/quran-reader/quran-reader.js`
13. `src/navigation/navigation.js`
14. `src/settings/settings.js`
15. `src/ui/gestures.js`
16. `src/quran/tafsir/tafsir-pages.js`
17. `src/quran/tafsir/tafsir.js`
18. `src/library/downloads/downloads.js`
19. `src/study/hadith/hadith.js`
20. `src/library/tracker/tracker.js`
21. `src/quran/asma-ul-husna/asma-ul-husna.js`
22. `src/quran/ayah-audio/ayah-audio.js`
23. `src/quran/ayah-cards/ayah-cards.js`
24. `src/quran/tajweed/tajweed.js`
25. `src/quran/word-by-word/word-by-word.js`
26. `src/quran/hifz/hifz.js`
27. `src/quran/topics-dictionary/topics-dictionary.js`
28. `src/quran/surah-audio/surah-audio.js`
29. `src/quran/mushaf/mushaf.js`
30. `src/prayer-calendar/prayer-times/prayer-times.js`
31. `src/prayer-calendar/prayer-learn/prayer-learn.js`
32. `src/prayer-calendar/qibla/qibla.js`
33. `src/prayer-calendar/reminders/reminders.js`
34. `src/prayer-calendar/hijri-calendar/hijri-calendar.js`
35. `src/prayer-calendar/tasbih/tasbih.js`
36. `src/prayer-calendar/dua/dua.js`
37. `src/library/khatam-planner/khatam-planner.js`
38. `src/home/home.js`
39. `src/library/my-space/my-space.js`
40. `src/library/saved/saved.js`
41. `src/ui/search.js`
42. `src/library/backup-restore/backup-restore.js`
43. `src/core/pwa.js`
44. `src/library/library.js`
45. `src/ui/more-menu.js`
46. `src/library/cloud-sync/cloud-sync.js`
47. `src/core/app-init.js`

`src/study/document-reader/doqx.js` এই তালিকায় নেই। PDF, TXT বা MD ফাইল খোলার সময় `src/core/pwa.js` (`qxLoadDocs`) এটি লোড করে।

## Data & Content Sources

* **Offline translation:** মুহিউদ্দীন খান, সূত্র alquran.cloud; `quran-data.js`-এ বিল্ট-ইন।
* **Online translation:** ডঃ আবু বকর মুহাম্মাদ যাকারিয়া; QuranEnc থেকে আসে। QuranEnc-এর শর্ত অনুযায়ী সূত্রসহ, কোনো বদল ছাড়া দেখাতে হবে।
* **Topics ও word roots:** Quranic Arabic Corpus (Morphology v0.4)।
* **Mushaf text:** DigitalKhatt; বিস্তারিত `docs/source/MUSHAF-SOURCES.md`-এ।
* **Fonts:** প্রতিটি font-এর license `docs/licence/`-এ রাখা আছে।

## Icon Fonts

* **Material Symbols** (`fonts/material-symbols-rounded*.woff2`): এই তালিকা শুধু রেফারেন্স, কোনো icon লোড করে না। ব্যবহৃত: `add`, `article`, `bedtime`, `calendar_month`, `center_focus_strong`, `chevron_left`, `chevron_right`, `close`, `dashboard_2_edit`, `download`, `explore`, `folder_open`, `format_list_bulleted`, `fullscreen_exit`, `headphones`, `home`, `keyboard_arrow_down`, `menu_book`, `pause`, `play_arrow`, `refresh`, `remove`, `repeat`, `repeat_one`, `search`, `settings`, `share`, `skip_next`, `skip_previous`, `smartphone`, `text_fields`, `tune`, `volume_up`, `volunteer_activism`। নতুন icon ব্যবহারে এলে এই তালিকা হালনাগাদ করুন।
* **Islamic Icons** (`fonts/islamic-icons.ttf`): আলাদা icon font; এর `data-i` কোড Material Symbols-এর নাম নয়।

## Version Management

- `sw.js`-এর `CACHE` constant-এ semantic app version ও cache revision একসঙ্গে থাকে: `quranix-vMAJOR.MINOR.PATCH-rN`।
- Cache করা file বদলালে app version একই রেখে শুধু revision এক ধাপ বাড়ান: `v2.0.390-r8` → `v2.0.390-r9`।
- নতুন app version হলে cache revision অবশ্যই `r1` থেকে শুরু হবে: `v2.0.390-r9` → `v2.0.391-r1`।
- Browser/PWA update popup শুধু app version বাড়লে দেখাবে; শুধু cache revision বাড়লে popup দেখাবে না।
- Android APK update শুধু app version / `versionCode` পরিবর্তন হলে দেখাবে; cache revision Android version-এ যাবে না।
- Android Gradle-এর `versionName` ও integer `versionCode` শুধু semantic app version থেকে তৈরি হবে।
- `update.json`-এর `app_version`-এ শুধু `MAJOR.MINOR.PATCH` থাকবে; cache revision থাকবে না। Validation এটি `sw.js`-এর app version-এর সঙ্গে মিলিয়ে দেখে।
- Workflow artifact name ও release tag-এ version আলাদাভাবে hardcode করবেন না; build/release metadata থেকে derive করতে হবে।

## Edit Rules

**সব ফাইলের জন্য**

1. Code পড়ার মতো ফরম্যাটে রাখুন; minify করবেন না।
2. কোনো rule বা function বদলাতে হলে যেখানে আছে সেখানেই বদলান। পুরোনোটা রেখে একই নামে নতুন যোগ করবেন না।
3. CSS-এ `!important` ব্যবহার করবেন না। সব CSS variable-এর নাম `--qx-` দিয়ে শুরু হবে।
4. `[NAME] start/end` marker, block-এর ক্রম এবং CSS/JavaScript-এর লোড-ক্রম বদলাবেন না। নতুন block যোগ করলে marker দিন। কোন ফাইলে কোন কোন block আছে, তা দেখতে `] start` সার্চ করুন।
5. কোনো function বা `window.*` নাম বদলানোর আগে সব JS ফাইলে (বিশেষ করে `src/` জুড়ে) খুঁজে দেখুন। বড় ডেটা তালিকা `data/` ফোল্ডারে রাখুন।
6. ফাইলের নামের বড়-ছোট হাতের অক্ষর হুবহু মেলাতে হবে (GitHub Pages case-sensitive)।
7. Feature-এর বাইরের কোড বদলাবেন না। Notification, location বা sensor user-এর স্পষ্ট অনুমতি ছাড়া চালু করা যাবে না।
8. কুরআন ও হাদিসের কনটেন্ট উৎস উল্লেখসহ হতে হবে। উৎস দেখানো যায় না এমন কিছু যোগ করবেন না।
9. Release-এর আগে Version Management section-এর app-version/cache-revision নিয়ম অনুসরণ করুন; `update.json`-এর file size ও asset list validator দিয়ে যাচাই করুন।

**ডেটা ফাইলের জন্য**

* `data/topics-dictionary.js`: `QX_TOPICS` ও `QX_DICT150`-এর নাম বদলাবেন না; নতুন topic বা শব্দ শুধু শেষে যোগ করুন (ক্রমই serial)।
* `data/district.js`: জেলার নাম `BD_DISTRICTS` ও `BD_THANAS`-এ হুবহু এক হতে হবে; `BD_DIVISION_IMAGES`-এর key হবে `BD_DISTRICTS`-এর বিভাগের নাম।
* `quran-data.js`: হাতে এডিট করবেন না।

## Maintenance Notes

* **লোডের ক্রম:** কিছু block ফাইল লোড হওয়ামাত্র চলে, আর কিছু ফাইল আগের ফাইলের function মুড়ে দেয়। নতুন ফাইল যোগ করলে `index.html`, `sw.js`-এর `CORE_ASSETS`, `update.json` ও `scripts/validate-repository-consistency.mjs`-এর তালিকায় যোগ করুন।
* **CSS path:** `url()` ধরা হয় CSS ফাইলের নিজের ফোল্ডার থেকে। `src/<বিষয়>/` থেকে font-এর পথ `../../fonts/...`; `npm test` ভাঙা path ধরে।
* **`src/styles/base.css`:** `:root` block তিনটা ইচ্ছা করেই আলাদা; মাঝখানে `[data-theme]` rule আছে, তাই ক্রম বদলাবেন না। Fallback আছে কিন্তু CSS-এ সংজ্ঞা নেই এমন variable: `--qx-muted-color`, `--qx-soft-bg`, `--qx-light-mint-2`, `--qx-top-bar`।
* **CSS cascade:** Settings panel-এর CSS `src/settings/settings.css`-এ। কিছু selector একাধিক ফাইলে আছে; সমান specificity-তে পরে লোড হওয়া ফাইল জেতে, তাই বদলানোর আগে সব CSS ফাইলে খুঁজুন। `src/features/features.css` ও পরের দুই override layer-এ `.hero`-সহ repeated selector আছে; মাঝে landscape `@media` থাকায় একসাথে করলে cascade বদলে যায়।
* **Breakpoint:** শুধু এই মান চলবে: `max-width` ৩৬০, ৪২০, ৫৯৯; `min-width` ৬০০, ৯০০ ও ১২০০ (মাউসওয়ালা PC সাইডবার); `max-height` ৪৮০ (landscape)। `src/ui/picker.js`-এর `(max-width: 899px)` CSS-এর `min-width:900px`-এর সঙ্গে মেলে। নতুন মান যোগ করবেন না, এগুলোর একটা বেছে নিন।
* **`src/library/downloads/downloads.js` ও `src/quran/mushaf/mushaf.js`:** দুটো ফাইলই নিজের CSS JS থেকে `<style>` হিসেবে বসায়। `mushaf.js`-এর CSS-এ একই selector একাধিকবার আছে (পরের ব্লক আগেরটাকে override করে); নতুন rule যোগ না করে আগের rule edit করুন।
* **`src/study/document-reader/doqx.js`:** শুধু `window.QXDoc` প্রকাশ করে: `open({ file, handle, kind, library })`, `kinds`, `hasUnsaved()`, `version`; বাকি সব একটা IIFE-র ভেতরে। CSS শুধু `[DOQX-STYLES]`-এ থাকে, `<head>`-এ একবার বসে, `!important` নয়। Markdown শুধু DOM node ও `textContent` দিয়ে বানানো হয়; এই ফাইলে `innerHTML` ব্যবহার করবেন না। অফলাইনে প্রথমবার PDF খুলতে হলে `libs/`-এর ফাইলগুলো `sw.js`-এর asset তালিকায় থাকতে হবে।
* **`src/study/hadith/hadith.js`:** ছোট সংকলনের package key: `nawawi`, `qudsi`, `short`, `masnun`, `shamail`। এর অনুবাদ-সেটিং function (`qxOpenHadithDisplaySettings`, `qxApplyHadithDisplay`) থাকে `src/quran/ayah-cards/ayah-cards.js`-এ।
* **`data/topics-dictionary.js`:** `QX_TOPICS`-এর ক্রমই serial; `QX_DICT150`-এর প্রতি সারিতে ৮টা আইটেম।
* **`data/tafsir-groups.js`:** `"a-b"` = a থেকে b একটাই গুচ্ছ, `"a~b"` = প্রতিটা আয়াত আলাদা অংশ, `"a"` = একটা আয়াত। উৎস: spa5k/tafsir_api v1.2.3।

## Validation

* Syntax/static check এবং বাস্তব browser/device test আলাদা করে report করুন; যে পরীক্ষা হয়নি, তা হয়েছে বলা যাবে না।
* Browser DevTools-এর Console ও Network panel-এ missing asset, failed request ও JavaScript error দেখুন।
* Offline যাচাইয়ে Service Worker install/activation হয়েছে কি না এবং cache থেকে app আবার load হচ্ছে কি না দেখুন।

## License

GPL-3.0; বিস্তারিত `LICENSE` ফাইলে।
