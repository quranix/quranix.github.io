# Quranix — Roadmap

**রিপো:** `quranix/quranix.github.io`  
**বেসলাইন:** `dev` branch  
**এটাই `docs/roadmap.md` এবং একমাত্র task list; UI কাজ, বিদ্যমান release task ও device checklist এখানেই আছে। একই কাজ অন্য section-এ আলাদা task হিসেবে ধরা যাবে না। কাজ শেষে লিস্ট থেকে নির্দিষ্ট আইটেম রিমুভ করে ফেলবে। এই ফাইল শুধু Pending task and checklist হিসেবে থাকবে।

## কাজ শুরুর নিয়ম

1. বিদ্যমান localStorage/IndexedDB key, backup format, navigation/back behavior ও offline support অক্ষুণ্ণ রাখবে। Data migration লাগলে backward-compatible করবে।
2.Light/Dark/System, বাংলা/আরবি font, 320px থেকে desktop, PWA ও Android APK—সবখানে layout পরীক্ষা করবে।
3. কোনো item বাস্তবে ঠিক থাকলে সেটি আবার implement করবে না; শুধু সংশ্লিষ্ট test/checklist-এ evidence যোগ করবে।

## বিদ্যমান কাজ—পুনরায় বানাবে না

- Khatam plan তৈরি, day status এবং progress হিসাব আছে; কিন্তু এটি এখন popup-ভিত্তিক এবং পূর্ণ reading-flow নেই।

---

## UI/UX ও feature কাজ

### UI-04 — App-wide search

**Source:** `src/ui/more-menu.js`, প্রয়োজনে সংশ্লিষ্ট feature data modules

- Global search-এ বাকি:
  - কুরআন: পারা ও তাফসির; বিষয়ের result চাপলে সঠিক বিষয় পেজে যাওয়া।
  - হাদিস: ৬টি বইয়ের অধ্যায় ও হাদিস (বই online, তাই আগে সিদ্ধান্ত)।
  - প্রবাসী দেশ/area (UI-09-এ তালিকা হওয়ার পর)।
- ব্যক্তিগত Tracker completion বা reading data search index-এ ঢোকাবে না।
- Search result category অনুযায়ী group হয়ে আসবে; result চাপলে সরাসরি সংশ্লিষ্ট জায়গায় যাবে।

**সম্পন্ন ধরা হবে যখন:** বাকি category থেকে test query পাওয়া যায় এবং result সঠিক destination-এ খোলে।

### UI-05 — Audio floating button ও auto-scroll

**Source:** `src/quran/tafsir.js`, `src/features/secondary.css`

- তাফসির পেজের auto-scroll বাটনে double arrow down-এর বদলে Material `play_arrow`/`pause` দেখাবে।

### UI-06 — Tracker

**Source:** `src/library/tracker.js`, `src/library/tracker.css`, `src/library/tracker-layout.css`

- বর্তমান ৩০ দিনের heat grid-কে চার row-তে balanced layout করো। Summary-তে একই ধরনের item একসঙ্গে group করো।
- ৩০ দিনের view-এর পাশে `বছর` tab যোগ করো; সেখানে ১২ মাসের vertical bar chart থাকবে।
- Quran reading, Khatam ও Hifz card-এর progress bar-এ প্রকৃত progress দেখাও। Khatam plan বিদ্যমান; Quran reading ও Hifz-এও plan যোগ করো। বর্তমানে Quran reading tile-এর progress আছে, Khatam/Hifz tile-এর bar placeholder/ghost।
- Tracker-এ `আজকের পড়া শুরু করুন` action থাকবে; label হবে `আজকের পড়া দেখুন`, action Khatam reading page খুলবে।
- Habit editor layout:
  - Name ও Track একই row-তে; আলাদা name label নয়, placeholder ব্যবহার করো।
  - Icon ও color picker একই row-তে থাকবে; default-এ collapsed, click করলে grid নিচে খুলবে, একটি খুললে অন্যটি বন্ধ এবং বাছাই করলেই grid বন্ধ হবে।
  - Icon/color grid সমান cell; selected হলে cell-এর size বদলাবে না।
  - Weekday chips icon/color row-এর নিচে এক সারিতে ৭টি সমান মাপের হবে; selected chip ভরা রঙে, বাকিগুলো খালি outline-এ থাকবে।
  - Suggestion area, repetition/interval এবং start/end date যেমন আছে তেমন থাকবে।
  - Save button-এর বামে Cancel ছোট outline, Save বড় filled button; শুধু তারিখের ঘরের ডানের calendar icon-এর color কালো নয়, হালকা/theme-aware হবে।
- Completion celebration কেবল incomplete → complete transition-এ হবে। Page reopen/refresh-এ আগের completed state দেখে আবার celebration দেখাবে না; user uncheck করে পুনরায় complete করলে আবার দেখাবে।
- Tracker statistics bottom sheet নয়, আলাদা page হবে; Tracker header/footer থাকবে। পুরোনো `হ্যাবিট` tab-এর নাম/structure বদলে `ইসলাহ` হবে এবং Islah summary/পরিসংখ্যান সেখানেই থাকবে।

### UI-07 — Khatam Plan reading page

- খতম পড়ার পেজে scroll করলে header/footer hide হবে (এখন শুধু সূরা, তাফসির ও হাদিস পড়ায় হয়)।
**Source:** `src/library/khatam-planner.js`, `src/library/tracker.js`, `src/navigation/navigation.js`, Quran reader integration

- বর্তমান popup-ভিত্তিক Plan view-কে পূর্ণ page করো; Library বা Tracker থেকে খুললেও একই page ও Back behavior থাকবে।
- ৩০ দিনের overview responsive day-chip grid হবে; প্রতিটি chip-এ বার, তারিখ ও ring/status থাকবে। Status: পূর্ণ, আংশিক, মিস, আসছে—রঙে আলাদা হবে। আজকের chip স্বয়ংক্রিয়ভাবে মাঝখানে এনে highlight করবে।
- Day chip চাপলে সেই দিনের ayah list দেখাবে। Ayah list default-এ expanded থাকবে; বন্ধ accordion নয়।
- দিনের নির্ধারিত অংশের শুরু ও শেষ ayah-এ দাগ ও লেখাসহ marker থাকবে; প্রতি সূরায় marker repeat করবে না। এক দিনে একাধিক ছোট সূরা থাকলে reading flow continuous হবে; সূরা বদলালে ছোট surah banner দেখাবে।
- Scroll position অনুযায়ী sticky header-এ বর্তমান সূরার নাম বদলাবে। Header-এর Statistics button আগের মতো sheet খুলবে।
- Surah list-এ পাঠিয়ে দেবে না; নির্ধারিত আয়াত Khatam page থেকেই Quran reader-এ open/continue হবে।
- আগাম পড়া অনুমোদিত। আগাম পড়া সংশ্লিষ্ট দিনের progress ও Tracker-এ যোগ হবে; day assignment/date list বদলাবে না।
- পিছিয়ে থাকা দিনের অংশ আজকের list-এ সরিয়ে আনবে না। ওই দিনের ring খালি/status নির্দিষ্ট তারিখের হিসাবেই থাকবে।
- User হাতে day complete tick দিতে পারবে। Manual tick ও automatic reading progress একে অন্যের সঙ্গে conflict করবে না।
- Read progress সর্বোচ্চ অগ্রসর অবস্থান পর্যন্ত থাকবে; পিছনে scroll করলে ring কমবে না। Audio চললে highlighted ayah current; audio ছাড়া auto-scroll, tap বা হাতে scroll করলে viewport-এর মাঝের ayah current। দিনের শেষ ayah viewport-এর মাঝখানে এলে day complete হবে।
- User explicit tick না দিলেও app reading position/progress ধরে রাখবে।

**সম্পন্ন ধরা হবে যখন:** day plan fixed থাকে, আগাম/পিছিয়ে পড়ার হিসাব সঠিক, progress reload-এ থাকে, এবং reading page থেকে day/ayah navigation নির্ভরযোগ্য।

### UI-08 — Islah

**Source:** `src/library/tracker.js`, `src/library/tracker.css`

- Progress bar-এ পরিষ্কার দিন, পদস্খলন, বাকি দিন—তিন অংশ থাকবে। উপরে label ও দিনসংখ্যা; নিচে প্রতিটি রঙের legend ও দিনসংখ্যা। Data না থাকলেও zero label/legend দেখা যাবে।
- Percentage secondary; day count হবে primary metric।
- Goal area-তে ring নয়, তিনটি open arc থাকবে: outer red = সর্বোচ্চ, middle teal = লক্ষ্য, inner green = current streak; মাঝখানে live timer।
- নিচে পাশাপাশি তিন card: লক্ষ্য, সর্বোচ্চ, বর্তমান স্ট্রিক—প্রতিটিতে দিনসংখ্যা ও percentage, icon-সহ।
- Quick goal chips থাকবে না; cards-এর নিচে সরাসরি `লক্ষ্য ঠিক করুন` button।
- Header, chart ও cards একই horizontal margin অনুসরণ করবে।

### UI-09 — Prayer settings

**Source:** `src/prayer-calendar/prayer-times.js`, `data/district.js`

- Madhhab/Asr method selector-কে Location group থেকে সরিয়ে `উন্নত হিসাব সেটিংস` group-এ নাও।
- Location selector-এ Bangladesh division ও general location duplicate হবে না। General list-এ Bangladesh division থাকবে না; সেখানে প্রয়োজনীয় overseas country/area থাকবে। Bangladesh division selector-এ কেবল বাংলাদেশের বিভাগ থাকবে; জেলা/উপজেলা flow অক্ষুণ্ণ থাকবে।
- `উন্নত হিসাব সেটিংস` Location-এর ভিতরের collapsible subsection নয়; Location-এর সমান্তরালে আলাদা group হবে।
- লম্বা calculation note page-এ সরাসরি থাকবে না। Karachi calculation method-এর বাম পাশে Info button দাও; click করলে floating popup-এ এই text দেখাবে:
  > নামাজের সময় করাচি পদ্ধতিতে (ইসলামিক সায়েন্সেস বিশ্ববিদ্যালয়) হিসাব করা হয়। ইন্টারনেট ছাড়াই ডিভাইসেই এই হিসাব সম্পন্ন হয়। স্থানীয় মসজিদের সময়সূচির সঙ্গে কয়েক মিনিটের পার্থক্য হতে পারে। জামাতের সময়ের ক্ষেত্রে মসজিদের সূচিই অনুসরণ করুন।
- যেসব location/timezone-এ DST প্রযোজ্য নয়, সেখানে DST selector disabled থাকবে। বর্তমান generic DST help text সরাও।
- DST support নির্ধারণে browser timezone-এর নির্ভরযোগ্য তথ্য ব্যবহার করো; country নাম দেখে অনুমান কোরো না। Manual location-এর ক্ষেত্রে selector-এর আচরণ স্পষ্ট রাখো।


### UI-10 — Library information architecture

**Source:** `src/library/my-space.js`, `src/library/library.js`, `src/library/saved.js`, `src/library/library.css`

Library landing page-এ মোট ৬টি card থাকবে—৩টি `আমার সংরক্ষণ`, ৩টি `অধ্যয়ন ও আমল`; empty placeholder card থাকবে না।

- **আমার সংরক্ষণ**
  1. `কিউবুক`: PDF, EPUB, লেখা। Card title `বই ও ফাইল` নয়; এখানে audio collection item দেখাবে না।
  2. `সংরক্ষিত`: পুরোনো `বুকমার্ক ও সংরক্ষিত` নাম থাকবে না; tabs—বুকমার্ক / পড়া / মুখস্থ / হাইলাইট।
  3. `কিউবাজ`: পুরোনো `আমার ফোল্ডার` নাম থাকবে না; user-created collection/folder; ভিতরে tabs—নোট / ফ্ল্যাশকার্ড। Flashcard-এ user সূরা/আয়াত বেছে নেবে; app review box ও revision date পরিচালনা করবে। এটি Hifz completion marker থেকে আলাদা revision system।
- **অধ্যয়ন ও আমল**
  1. `পাঠের অগ্রগতি`: header-এ [অগ্রগতি] [ইতিহাস]; history-এর আলাদা card নয়।
  2. `খতম প্ল্যান`।
  3. `আমল ট্র্যাকার`।

বিদ্যমান Library storage ও reader API বদলানোর আগে migration impact পরীক্ষা করবে। পুরোনো saved data হারানো বা duplicate record তৈরি করা যাবে না।

### UI-11 — Library reader polish

**Source:** `src/library/library.js`, document reader integration `src/study/doqx.js` (যদি বর্তমান tree-তে থাকে), Library CSS

- Grid sheet-এর horizontal alignment ঠিক করো; left clipping বা পাশের page দেখা যাবে না।
- Statistics card-এ number, label ও sub-value-র মধ্যে যথেষ্ট gap থাকবে; `0মোট বই0 B` ধরনের concatenated text/overlap হবে না।
- Reader search box সঠিক horizontal alignment-এ থাকবে।
- TOC indentation heading level অনুযায়ী consistent হবে।
- Reader menu item (সম্পাদনা, শেয়ার, লাইব্রেরি খুলুন)-এ icon থাকবে।
- TOC item-এর border বাদ দিয়ে subtle color-chip/active-state style দাও।
- Bookmark ও Note আলাদা sheet হবে: Bookmark button-এ শুধু bookmark, Note button-এ শুধু note; এক sheet-এ দুই ধরনের list মেশাবে না।
- একই file position-এ duplicate bookmark আটকাও; position normalize করে tolerance-based duplicate check করো।
- Dark mode-এ code/text block-এর background ও foreground theme token ব্যবহার করবে; light background + light text হবে না।

### UI-12 — Settings

**Source:** `src/settings/settings.js`, `src/settings/settings-panel.css`, `index.html`

- Quranix ও Shanti theme card-এর width/left-right alignment Display mode buttons-এর outer edge-এর সঙ্গে মিলবে; gap-ও সমান হবে।
- বর্তমানে settings item একেকটা একেকভাবে খোলে। Audio, Tafsir, Translation, Appearance, Gesture/Animation—সব settings item একই ধরনের bottom sheet খুলবে। Font customization হবে আলাদা full page।
- সব sheet-এর style Translation sheet-এর মতো হবে: header-এ title + top-right X; selected option border/check; বাকি option simple divider row। Bottom Close button নয়; height content অনুযায়ী, নিচে খালি জায়গা থাকবে না।
- Translation card-এ inline dropdown থাকবে না; card tap করলে standard sheet খুলবে।
- Settings list-এর সব item-এ একই right chevron `>` থাকবে, কারো `⌄` থাকবে না। Card-এর ভিতরে আলাদা dropdown/control কিছু থাকবে না। Card-এর নিচে selected value ছোট subtitle হিসেবে দেখাবে, যেমন তেলাওয়াতকারীর নাম, অনুবাদের নাম বা থিমের নাম।
- Font customization page-এ Back + `ফন্ট কাস্টমাইজেশন` title থাকবে; sample text sticky থাকবে এবং font change করলে live update হবে। পরিবর্তন সঙ্গে সঙ্গে save হবে; Cancel/Done buttons থাকবে না।

### UI-13 — Menu ও Quranix app page

**Source:** `src/ui/more-menu.js`, `src/navigation/navigation.js`, `index.html`, সংশ্লিষ্ট app-info/donation modules

- Ramadan menu icon-কে অন্য menu icon-এর visual weight-এর সঙ্গে সামঞ্জস্যপূর্ণ করো।
- `Quranix অ্যাপ` popup-কে full page করো। বিদ্যমান itemগুলো page-এ থাকবে: অফলাইনে পড়ুন, অ্যাপ খুলুন, Quranix সম্পর্কে, উৎস ও তথ্যসূত্র, সমস্যার লগ, গোপনীয়তা নীতি। Small screen-এ list, large screen-এ grid।
- APK build-এ `অ্যাপ খুলুন` item hide; web build-এ থাকবে।
- `আপডেট চেক` menu থেকে সরিয়ে Quranix app page-এ রাখো।
- `সহযোগিতা করুন` popup-কে full page করো; bKash, Nagad, Rocket, Upay একই row-তে থাকবে (ছোট screen-এ overflow নয়)

---

## Existing repository task list — অপরিবর্তিত

### P0 — Release blockers

- [ ] **1. বাংলা পাঠের mismatch:** অ্যাপে ৫১টি সংশোধিত রূপ আছে; যেগুলো স্বাধীনভাবে যাচাই হয়নি (যেমন 3:156, 6:99, 7:181, 11:79, 37:35) সেগুলো যাচাই। Clean authoritative source ও redistribution permission ছাড়া text বদল নয়; অনুমান বা `fawazahmed0/quran-api` mirror ভিত্তি নয়। `docs/source/QURAN-DATA-PROVENANCE.md` §10–11।
- [ ] **2. অনুমতি:** আরবি ও বাংলার source/version, attribution ও provenance রাখা; বাংলা অনুবাদ bundled বিতরণের লিখিত অনুমতি, নইলে অনুমোদিত অনুবাদ।
- [ ] **3. Quran data generation:** নির্দিষ্ট source snapshot → script → deterministic output ও validation (সূরা/আয়াত alignment, আরবি-বাংলা integrity, ৬,২৩৬ আয়াত)।
- [ ] **4. বিভাগের ছবি:** Meta AI terms-এ output ব্যবহারের শর্ত যাচাই (`docs/AI-IMAGES.md`); সিদ্ধান্ত: খুলনার গাছের ফাঁক স্বচ্ছ কি না, খুলনা/সিলেট/ময়মনসিংহের নতুন ছবি।

### P2 — সিদ্ধান্ত বা পরে

- [ ] **5. Script `defer`:** `index.html`-এর ৫৬টি external script-এ `defer` নেই। inline script-গুলো (৯টি) external script-এর global-এর ওপর নির্ভর করে, তাই `defer` দিলে load-ক্রম ভাঙতে পারে। প্রথম screen ধীর প্রমাণিত হলেই করুন; PWA ও APK-তে পরীক্ষা করে।
- [ ] **6. CSS module split — remaining:** `features.css` ও base module-এ কেবল contiguous, topic-coherent block আলাদা করা যাবে, শুধু ফাইল ছোট করার জন্য নয়। প্রতিটি extraction-এর পরে CSS load order, static validation এবং browser/PWA/APK visual regression পরীক্ষা। বর্তমান map: `docs/CSS-SECTION-MAP.md`।

- [ ] **7. সার্চ ফাইলের নাম (পরে):** পুরো অ্যাপ সার্চ `src/ui/more-menu.js`-এ মেশানো; কাজ অনুযায়ী আলাদা ফাইলে (যেমন `app-search.js`) নেওয়া। `index.html` ও `sw.js`-ও বদলাতে হবে।

### বানান, রিপো ও audit

- [ ] **8. বানান fix যাচাই:** `#78`-এর ঠিক করা বানান live অ্যাপে যাচাই।
- [ ] **9. বাকি composed `য়` normalize (সিদ্ধান্ত):** করলে আলাদা mechanical commit; search input ও source text-এর normalization-ও যাচাই।
- [ ] **10. `quranix-hadith` ও `quranix-audio`:** মূল উৎসের অনুমতি যাচাই করে license যোগ এবং README শেষবার দেখা। অডিওর মূল উৎস ও স্বত্বাধিকারী এখনো অজানা।
- [ ] **11. বাকি audit:** runtime console error (reader-সহ), PWA offline/update, storage recovery, audio/download, prayer/calendar, accessibility, responsive layout, performance, SEO, security, পূর্ণ Unicode ও browser compatibility।

### সবশেষে — Release metadata

- [ ] **12.** সব source, data, style ও asset change শেষ হলে একবারই `npm run update:sizes` চালিয়ে `update.json`-এর প্রকৃত Git blob byte size আপডেট করা।
- [ ] **13.** Release-এর আগে full static validation: `npm test` এবং Android bundle validation workflow। কোনো source edit হলে metadata finalization সবশেষে আবার করতে হবে।

## Existing device/browser Checklist — বাকি পরীক্ষা

- [ 1 ] Home: touch drag reorder, auto-scroll, refresh-এর পর order, Dark mode handle।
- [ 2 ] Header/footer: সূরা/তাফসির/হাদিসে scroll hide, অন্য পেজে স্থির; Mushaf-এ Search/Play ও full-screen; PWA ও APK।

নিচেরগুলো নতুন implementation task নয়; বাস্তব browser/device-এ পরীক্ষা করতে হবে।

- [ 3 ] **অ্যাপ সার্চ:** নামাজ শিক্ষা, হিজরি, সেটিংস, লাইব্রেরি ফাইল, জেলা/উপজেলার result চাপলে সঠিক জায়গায় খোলে ও Back ঠিক থাকে; লোকেশন বদলের আগে জিজ্ঞেস করে; সাম্প্রতিক খোঁজে অর্ধেক শব্দ জমে না; PWA/APK।
- [ 4 ] **Confirm box:** সার্চ পপআপের উপরে আসে, বাটন এক সারিতে; PWA/APK।
- [ 5 ] **Network:** Wi-Fi/Ethernet-এ prompt ছাড়া download, Cellular/Unknown-এ Ask, Offline-এ stop; Network Information API unsupported হলে Unknown হিসেবে Ask।
- [ 6 ] **Library/UI/theme:** Font scaling, Arabic/Bengali wrapping, safe-area, clipping/overflow; 320, 360, 375, 390, 412, 430, 540, 600, 680, 768px-এ Home, prayer, popup, Library ও reader পরীক্ষা। Ramadan, grid menu, Library item এবং নামাজের tab 320–599px-এ real device-এ দেখুন।
- [ 7 ] **Library backup boundary:** Backup-এ metadata থাকে কিন্তু file blob থাকে না—UI-তে স্পষ্ট কি না; same browser restore-এ IndexedDB blob অক্ষত; new device-এ missing-file state ও re-import flow সঠিক।
- [ 8 ] **Accessibility:** Keyboard navigation, focus order, screen-reader labels, visible focus, contrast, Light/Dark/System, font scaling; ছোট touch target, TalkBack, dialog focus এবং Android system font size পরীক্ষা।
- [ 9 ] **Android SEND/VIEW:** PDF/EPUB/TXT/MD ও shared text; cold start/already-running, URI permission, MIME/extension fallback, unsupported/oversized file ও cleanup।
- [ 10 ] **Android launcher shortcuts:** প্রতিটি action cold start/already-running অবস্থায় সঠিক destination-এ যায় কি না।
- [ 11 ] **APK shortcuts:** নতুন build-এ long-press করলে চারটি আলাদা icon ও `অডিও`, `তাসবিহ` নাম আসে কি না।
- [ 12 ] **PWA shortcut:** Installed PWA icon long-press করলে `অডিও` আসে ও audio page খোলে কি না।
- [ 13 ] **Four hero pages:** Quran, Hadith, Dua, Library—phone/desktop, Light/Dark এবং Continue button; PWA ও APK।
- [ 14 ] **Notification:** Foreground, background, force-stop, restart ও permission change-এর পর delivery; Exact-alarm access না থাকলে inexact fallback ও permission না থাকলে safe behavior।
- [ 15 ] **Backup/Restore:** Multi-key import-এর মাঝখানে storage failure rollback; invalid/oversized backup, malformed JSON, read/quota/write failure ও UI completion।
- [ 16 ] **Offline Tracker:** Assets/font loading, localStorage persistence, force-stop/restart এবং Android storage behavior।
- [ 17 ] **Tafsir regression:** Loading, success, missing data, fetch failure, retry, rapid surah switching, error recovery; slow network-এ timeout-এর পর retry।
- [ 18] **Profile/Tracker:** Profile-এ Backup & Data এবং App আলাদা; sign-in card; desktop tracker bar alignment; PWA/APK।
- [ 19] **EPUB ও আগে পড়া/শোনা:** Import না করে Open, Keep, note prompt, reopen-এ chapter/time restore, Open with (cold start-সহ) থেকে Back-এ file manager, page ছাড়লে audio stop; PWA/APK।
- [ 20] **Bottom nav/settings:** Nav rounded corners, Light/Dark, center Quran button, Keep screen awake card; PWA/APK।
- [ 21] **Highlights:** Surah name, Arabic line, color dot/filter, surah order, delete popup, Back, Dark theme ও offline Arabic; PWA/APK।
- [ 22 ] **Update/download network rules:** Wi-Fi/mobile/unknown network-এর তিন setting; mobile-এ একবার permission; browser/PWA auto update; No বললে update button; APK button।
- [ 23 ] **Desktop breadcrumb:** Mouse PC-তে ≥900px-এ header breadcrumb আসে, touch tablet-এ আসে না—যাচাই।

---

**Editor delivery rule:** প্রতিটি UI-xx task শেষ হলে changed files, behavior change, data migration impact এবং test result সংক্ষেপে জানাবে। Browser/device test না করলে PASS লিখবে না।
- [ 24 ] **Audio float:** drag করা জায়গা page বদলে থাকে, app নতুন করে চালু করলে default; sheet খুললে নিচে থাকে; স্ক্রল চলাকালে গতি pill খোলা থাকে, বন্ধ করলে মিলিয়ে যায়; safe area/rotate; PWA ও APK।
