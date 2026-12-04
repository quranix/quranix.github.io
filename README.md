# Quranix | বাংলা কুরআন

বাংলা কুরআন পড়া, শোনা ও আমল ট্র্যাক করার একটি ওয়েব অ্যাপ (PWA)। ফোনে ইনস্টল করা যায় এবং ইন্টারনেট ছাড়াও চলে।

## Development Plan

- [Implementation Roadmap & Structure Map](docs/IMPLEMENTATION-ROADMAP.md) — ছয়টি implementation phase, navigation/settings/page-header map এবং file responsibility map।

## প্রধান ফিচার

- কুরআন পড়া: সূরা, পারা, মাক্কী/মাদানী, সংরক্ষিত তালিকা
- বিষয়ভিত্তিক আয়াত ও শব্দার্থ (১৫০ শব্দ)
- শব্দে শব্দে, তাজউইদ, হিফজ মোড
- অডিও তেলাওয়াত ও অফলাইন অডিও
- ৯৯ নাম, হাদিস, দোয়া ও তাসবিহ
- নামাজের সময়, আজান অ্যালার্ট, কিবলা
- হিজরি ক্যালেন্ডার, খতম প্ল্যানার, ট্র্যাকার
- নোট, বুকমার্ক, ইমেজ কার্ড, ব্যাকআপ

## ডেটা ও কনটেন্টের সূত্র

- **অফলাইন অনুবাদ:** মুহিউদ্দীন খান, সূত্র [alquran.cloud](https://alquran.cloud)। এটি `quran-data.js`-এ বিল্ট-ইন, ইন্টারনেট ছাড়াই চলে।
- **অনলাইন অনুবাদ:** ডঃ আবু বকর মুহাম্মাদ যাকারিয়া, সূত্র [QuranEnc](https://quranenc.com)। ইন্টারনেট থেকে আসে; একবার লোড হলে ডিভাইসে ক্যাশ থাকে। QuranEnc-এর শর্ত মেনে অনুবাদে কোনো বদল ছাড়া সূত্রসহ দেখানো হয়।
- **শব্দার্থ ও বিষয়ভিত্তিক আয়াতের ধাতু (Root) ও শব্দের সংখ্যা:** [Quranic Arabic Corpus](https://corpus.quran.com) (Morphology v0.4)। ব্যবহারের শর্ত corpus.quran.com-এ দেখুন।
- **ফন্ট:** প্রতিটি ফন্টের নিজস্ব লাইসেন্স আছে; `fonts/licenses/` ফোল্ডারে দেখুন।

---

# Quranix — বিস্তারিত Feature & File Map

এই ডকুমেন্টে কোন ফাইলে কী ধরনের HTML, CSS, JavaScript, data ও offline/PWA কাজ থাকে তা সাজানো হয়েছে। কোনো ফিচার পরিবর্তনের আগে এই ম্যাপ থেকে সম্ভাব্য ফাইল চিহ্নিত করে সংশ্লিষ্ট function, selector ও section marker খুঁজে নিতে হবে।

> **মনে রাখুন:** একই ফিচারের logic, markup ও design একাধিক ফাইলে থাকতে পারে। এই ম্যাপ ফাইল খুঁজে পেতে সাহায্য করে; পরিবর্তনের আগে বর্তমান source code যাচাই করা বাধ্যতামূলক।

---

## ১. অ্যাপের মূল ফাইল

| ফাইল | কী থাকে | কখন দেখবেন |
|---|---|---|
| `index.html` | HTML shell, head metadata, মূল app containers, header/footer/navigation markup, CSS link এবং JavaScript script loading order। ফাইলে `[NAME] start/end` marker-ও আছে। | নতুন UI container, meta/PWA link, CSS/JS load বা markup structure নিয়ে কাজ হলে। |
| `quran-data.js` | মূল কুরআন dataset; আরবি আয়াত ও অন্তর্ভুক্ত অনুবাদ-সংক্রান্ত data। | built-in Quran text/data যাচাই বা সংশোধনের প্রয়োজন হলে। বড় data file—অপ্রয়োজনে সম্পাদনা নয়। |
| `manifest.json` | PWA app name, short name, description, start URL, scope, display mode, orientation, theme/background color এবং app icons। | Install identity, app icon বা PWA metadata বদলালে। |
| `themes.json` | সব built-in, seasonal ও online theme-এর একক data source; theme ID, নাম, tag, season/type এবং color palette। | Theme picker, seasonal visibility, saved theme ও fallback পরিবর্তন হলে। |
| `sw.js` | Service Worker; core asset list, optional asset list, offline cache, cache cleanup, full-surah audio cache এবং fetch/install/activate lifecycle। | Offline/cache সমস্যা বা নতুন asset cache-এ অন্তর্ভুক্ত করতে হলে। **সব কাজ শেষে এটিই সর্বশেষে আপডেট করতে হবে।** |

## ২. HTML ও Asset Loading Order

`index.html`-এ CSS ও JavaScript-এর ক্রম গুরুত্বপূর্ণ। বর্তমান CSS link order:

1. `css/fonts-themes.css`
2. `css/base.css`
3. `css/txt-audio.css`
4. `css/tools.css`
5. `css/settings.css`

বর্তমান JavaScript loading order:

1. `quran-data.js`
2. `data/topics.js`
3. `data/dictionary.js`
4. `data/district.js`
5. `data/district-images.js`
6. `js/quran-core.js`
7. `js/quran-cards.js`
8. `js/quran-pages.js`
9. `data/hadith.js`
10. `js/app-core.js`
11. `js/app-settings.js`
12. `js/app-features.js`

**সতর্কতা:** script order পরিবর্তন করা যাবে না—এক ফাইলের function/variable পরের ফাইল ব্যবহার করতে পারে। নতুন dependency যোগ করলে আগে load dependency যাচাই করতে হবে।

---

## ৩. CSS — কোন ফাইলে কী ধরনের ডিজাইন

| ফাইল | দায়িত্ব ও প্রধান ক্ষেত্র |
|---|---|
| `css/fonts-themes.css` | স্থানীয় font-face declaration; বাংলা ও আরবি font family; Material Symbols/Islamic icon font; theme variables, color palette ও theme-level base styling। |
| `css/base.css` | সাধারণ app shell ও shared components: body/header, top bar, সাধারণ typography, modal/dialog, button, input, toast, common layout এবং base utility styles। |
| `css/txt-audio.css` | Quran reader-এর visual layer: reader progress, ayah card, Arabic/Bengali text, ayah number/meta, Surah banner, tafsir, word-by-word, Tajweed এবং audio player। |
| `css/tools.css` | Home ও tools/features-এর visual layer: prayer, qibla, tasbih, dua, Hijri, zakat, tracker, Asma-ul-Husna, hadith, topics, dictionary, shared tool UI ও সংশ্লিষ্ট responsive rules। |
| `css/settings.css` | Settings ও customization UI: theme picker, dashboard/home customization, gestures/settings controls, download/file manager, support/donate এবং settings-related popup styles। |

### CSS পরিবর্তনের নিয়ম

- কোনো selector আগে থেকেই থাকলে সেটির existing rule-ই সম্পাদনা করবেন; একই selector-এর duplicate override যোগ করবেন না।
- `!important` যোগ করবেন না।
- পুরোনো rule রেখে নিচে নতুন override জমাবেন না।
- CSS-এর rule order গুরুত্বপূর্ণ—বিশেষ করে `tools.css` ও `settings.css`; অকারণে rule sort বা স্থানান্তর নয়।
- Responsive সমস্যা হলে সংশ্লিষ্ট component-এর মূল rule এবং তার media query—দুটিই পরীক্ষা করুন।
- Font বা theme variable বদলালে `fonts-themes.css` এবং component-specific CSS—দুটির সম্পর্ক যাচাই করুন।

---

## ৪. JavaScript — মূল দায়িত্ব ও Section Index

### Quran engine ও reader

| ফাইল | দায়িত্ব | গুরুত্বপূর্ণ section / কী খুঁজবেন |
|---|---|---|
| `js/quran-core.js` | Quran core constants, API/data loading, dialogs, offline audio/content database এবং package/download manager। | Asma/Hadith data ও pages, ayah note editor, reading goal, quick jump, tafsir sheet, Quran tabs/router, topics/dictionary, Quran home, reader shell, Surah Reader, Juz Reader। |
| `js/quran-cards.js` | Reusable card, sheet, menu, audio engine ও helper functions; Quran core-এর data/DB ব্যবহার করে। | Asma/Hadith cards, ayah card, offline collection cards, note/sheet UI, audio controls/engine, shared helper যেমন formatting ও cache helpers। |
| `js/quran-pages.js` | Quran tab bar, navigation state restore, page renderers, reader shell এবং Surah/Juz reader rendering। | Tabs, router, home/reader page rendering, Surah/Juz reader। **সূরা ব্যানারের DOM ও content structure এখানেই তৈরি হয়।** |

### App shell, tools ও settings

| ফাইল | দায়িত্ব | গুরুত্বপূর্ণ section / কী খুঁজবেন |
|---|---|---|
| `js/app-core.js` | App-level shared logic ও প্রধান tools/pages। | Custom dialog, navigation/mode switch, section data, grid/list ও card show/hide sheet, More page, generic section page, Saved page, prayer calculation/times/alerts, Qibla, Namaz learning, Prayer page, Tasbih, Dua। |
| `js/app-settings.js` | User preferences, navigation restore, gestures, backup/restore, Help/Settings, app initialization ও More menu। | App preferences/theme/font size, back navigation, swipe/pull/long-press, Android back, data utilities, backup/restore/reset, Help modal, Settings modal, prayer alert timer, app init, More menu/popups, bars auto-hide। |
| `js/app-features.js` | আলাদা feature behavior ও feature-specific interactions। | Hifz mode, Khatam planner, ayah image maker/card, tracker, Tajweed, word-by-word, Hijri calendar, PWA install, full-surah audio page/player, background sync, quick actions এবং Surah names BN। |

### JavaScript পরিবর্তনের নিয়ম

- ফাইলের শুরুতে থাকা `WHAT IT IS`, `LOADS AFTER/BEFORE` এবং `SECTION INDEX` comment আগে পড়ুন।
- `[NAME: ...] start` ও `[NAME: ...] end` marker অক্ষত রাখুন।
- একই function-এর দ্বিতীয় copy তৈরি করবেন না; function যেখানে আছে সেখানেই পরিবর্তন করুন।
- shared/global function বা `window.*` নাম বদলানোর আগে অন্য JS ফাইলে তার ব্যবহার খুঁজুন।
- ফাইলের top-level code load হওয়ার সঙ্গে সঙ্গে execute হতে পারে; section-এর order অকারণে সরাবেন না।
- function-এর logic বদলালে তার সংশ্লিষ্ট HTML/DOM ও CSS-ও পরীক্ষা করুন।

---

## ৫. Data files

| ফাইল | দায়িত্ব |
|---|---|
| `data/topics.js` | বিষয়ভিত্তিক Quran ayah/topic data। |
| `data/dictionary.js` | শব্দার্থ/অভিধান data। |
| `data/district.js` | জেলা/অঞ্চল-সংক্রান্ত data। |
| `data/district-images.js` | জেলা/অঞ্চল-সংক্রান্ত image mapping/data। |
| `data/hadith.js` | Hadith-related data। |
| `quran-data.js` | মূল Quran text/translation dataset; root-এ রাখা। |

বড় data list সাধারণত আলাদা `data/` ফাইলে রাখা উচিত; feature logic-এর JS ফাইলে অপ্রয়োজনে data list ঢোকাবেন না।

---

## ৬. Fonts, icons ও media assets

| Path | কী থাকে / ব্যবহার |
|---|---|
| `fonts/` | বাংলা/আরবি font files, Material Symbols ও Islamic icon font। Font family declaration থাকে `css/fonts-themes.css`-এ। |
| `icons/` | Favicon, app icons, Apple touch icon এবং PWA maskable icons। |
| `audio/` | Audio-related files/manifest; বর্তমান Service Worker-এ `audio/surah-audio-manifest.json` core asset হিসেবে আছে। |
| `images/` বা অন্যান্য asset folder | কোনো asset যোগ/পরিবর্তনের আগে repository-তে প্রকৃত path ও reference খুঁজে নিন; অনুমান করে path তৈরি করবেন না। |

কোনো font/icon বদলালে font file, CSS declaration, ব্যবহৃত class/glyph এবং `sw.js`-এর asset list—সব মিলিয়ে পরীক্ষা করুন।

---

## ৭. Feature → কোন ফাইলগুলো দেখবেন

| Feature / কাজ | Logic / markup | Design / asset | অতিরিক্ত |
|---|---|---|---|
| সূরা ব্যানার | `js/quran-pages.js` | `css/txt-audio.css` | বিসমিল্লাহ দেখানো/না দেখানোর condition-ও JS-এ। |
| আয়াত card ও আয়াতের action | `js/quran-cards.js`, প্রয়োজনে `js/quran-core.js` | `css/txt-audio.css` | সংশ্লিষ্ট event ও reader state যাচাই। |
| Quran tabs, Surah/Juz reader | `js/quran-pages.js` | `css/txt-audio.css` | navigation state-এর জন্য `js/app-settings.js`-ও লাগতে পারে। |
| Tafsir / translation selection ও offline content | `js/quran-core.js`, `js/quran-cards.js` | `css/txt-audio.css` | package data/cache এবং reader action একসঙ্গে পরীক্ষা। |
| Audio player / full-surah audio | `js/quran-cards.js`, `js/app-features.js` | `css/txt-audio.css`, প্রয়োজনে `css/tools.css` | `audio/surah-audio-manifest.json`, offline audio cache ও `sw.js`। |
| Hifz mode | `js/app-features.js` | `css/txt-audio.css` | আয়াত DOM/class ও translation visibility পরীক্ষা। |
| Tajweed color/legend | `js/app-features.js` | `css/txt-audio.css` | রং, নাম ও legend interaction একই feature-এর অংশ। |
| Word-by-word | `js/app-features.js`, প্রয়োজনে Quran reader/card files | `css/txt-audio.css` | word-level DOM, translation এবং hide/show interaction পরীক্ষা। |
| Ayah image maker | `js/app-features.js` | `css/tools.css` বা সংশ্লিষ্ট component style | logo/watermark asset path ও image export logic যাচাই। |
| Prayer times / Qibla / Namaz learning | `js/app-core.js` | `css/tools.css` | settings/permission/preferences থাকলে `js/app-settings.js`। |
| Dua / Tasbih | `js/app-core.js` | `css/tools.css` | navigation ও feature controls-এর shared behavior পরীক্ষা। |
| Hijri calendar | `js/app-features.js` | `css/tools.css` | date calculation/data source যাচাই। |
| Tracker / Khatam planner | `js/app-features.js` | `css/tools.css` | local persistence ও progress state পরীক্ষা। |
| Asma-ul-Husna | `js/quran-core.js`, `js/quran-cards.js` | `css/tools.css` | data ও detail renderer দুটোই দেখুন। |
| Hadith | `data/hadith.js`, `js/quran-core.js`, `js/quran-cards.js` | `css/tools.css` | offline collection/download থাকলে core ও SW-ও দেখুন। |
| Topics / Dictionary | `data/topics.js`, `data/dictionary.js`, `js/quran-core.js` | `css/tools.css` | list, detail ও search behavior যাচাই। |
| More menu / Grid navigation | `js/app-settings.js`, প্রয়োজনে `js/app-core.js` | `css/base.css`, `css/tools.css`, `css/settings.css` | popup container `index.html`-এ আছে কি না দেখুন। |
| Settings / Themes / Gestures | `js/app-settings.js`, `themes.json` | `css/settings.css`, `css/fonts-themes.css` | stored preference, theme data, seasonal visibility ও fallback পরীক্ষা। |
| Download Manager / offline packages | `js/quran-core.js`, `js/app-settings.js` | `css/settings.css` | Download Home-এ folder Grid ও browser storage usage bar; All Files-এ সম্পন্ন/অসম্পূর্ণ ভাগ; folder অনুযায়ী package list; retry, read ও delete action। Package persistence ও offline cache আলাদাভাবে যাচাই। |
| Help / Donate / Support popup | `js/app-settings.js` | `css/settings.css` | popup markup/labels ও external link behavior পরীক্ষা। |
| PWA install prompt | `js/app-features.js`, `js/app-settings.js` | প্রয়োজনে `css/base.css` | `manifest.json`, install event এবং `sw.js` একসঙ্গে দেখুন। |
| App navigation / back / auto-hide bars | `js/app-settings.js`, `js/app-core.js` | `css/base.css` | history, mode state ও scroll behavior পরীক্ষা। |

---

## ৮. Offline, PWA ও Cache

- `manifest.json` PWA identity ও install metadata নির্ধারণ করে।
- `sw.js`-এর `CORE_ASSETS`-এ offline app-এর প্রয়োজনীয় মূল ফাইলের তালিকা থাকে।
- `OPTIONAL_ASSETS`-এ font/icon-এর মতো ঐচ্ছিক asset থাকতে পারে।
- বড় audio package-এর cache policy সাধারণ app shell cache থেকে আলাদা হতে পারে; সংশ্লিষ্ট audio cache constant ও logic পরীক্ষা করুন।
- নতুন local JS/CSS/data/font/icon asset যোগ করলে Service Worker-এর asset list-এ সেটি প্রয়োজন কি না যাচাই করুন।
- **কাজের ক্রম:** আগে সব source/data/asset পরিবর্তন → তারপর `sw.js`-এর cache version ও asset list প্রয়োজনমতো আপডেট → শেষে offline cache যাচাই।
- শুধু version বাড়ালেই নতুন asset offline-এ পাওয়া যাবে—এমন নয়; asset list ও fetch/cache logic-ও মিলতে হবে।

---

## ৯. দ্রুত ফাইল খোঁজার Index

- **সূরা ব্যানারের HTML/DOM:** `js/quran-pages.js`
- **সূরা ব্যানারের CSS:** `css/txt-audio.css`
- **Hifz / Tajweed / Word-by-Word / Ayah image maker:** `js/app-features.js`
- **Reader / Ayah / Arabic-Bengali text / Tafsir / Audio-এর CSS:** `css/txt-audio.css`
- **Quran core / API / offline content / package manager:** `js/quran-core.js`
- **Ayah card / shared sheet / audio engine:** `js/quran-cards.js`
- **Prayer / Qibla / Dua / Tasbih:** `js/app-core.js`
- **Settings / Help / Donate / More menu / gestures / backup:** `js/app-settings.js`
- **Home/tools page styling:** `css/tools.css`
- **Settings/download popup styling:** `css/settings.css`
- **Font / theme variables / icon font:** `css/fonts-themes.css`
- **Common header / modal / shared UI:** `css/base.css`
- **PWA metadata:** `manifest.json`
- **Offline cache / asset list:** `sw.js`

## ১০. পরিবর্তনের আগে ও পরে Checklist

### পরিবর্তনের আগে
- [ ] Feature-এর function/section marker খুঁজে নিন।
- [ ] সংশ্লিষ্ট HTML/DOM, JS logic ও CSS—তিনটি দিক পরীক্ষা করুন।
- [ ] একই function, selector, event listener বা class অন্য ফাইলে ব্যবহৃত হচ্ছে কি না খুঁজুন।
- [ ] Load order, localStorage/IndexedDB state এবং offline dependency বুঝে নিন।
- [ ] ব্যবহারকারীর নির্দিষ্ট নির্দেশের বাইরে UI বা behavior পরিবর্তন করবেন না।

### পরিবর্তনের পরে
- [ ] পরিবর্তিত function/selector-এর duplicate তৈরি হয়নি।
- [ ] Desktop ও mobile layout পরীক্ষা হয়েছে।
- [ ] সংশ্লিষ্ট interaction click, close, reopen এবং state restore-এ কাজ করে।
- [ ] Console-এ নতুন error নেই।
- [ ] Online এবং offline—দুই অবস্থায় প্রয়োজনীয় feature পরীক্ষা হয়েছে।
- [ ] সব source edit শেষ হওয়ার পরেই `sw.js` update হয়েছে।
- [ ] Documentation-এ কোনো feature/file responsibility বদলালে এই ম্যাপও হালনাগাদ হয়েছে।

---

**নোট:** এই ম্যাপ source file-এর দায়িত্ব ও section index ধরে তৈরি। এটি প্রতিটি function, selector বা প্রতিটি UI element-এর exhaustive inventory নয়। কোনো কাজের ক্ষেত্রে সর্বশেষ repository source-ই চূড়ান্ত reference।
