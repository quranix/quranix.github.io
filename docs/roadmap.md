# Quranix — Roadmap

**রিপো:** `quranix/quranix.github.io`

**বেসলাইন:** `early` branch

**এটাই `docs/roadmap.md` এবং একমাত্র task list; UI কাজ, বিদ্যমান release task ও device checklist এখানেই আছে। একই কাজ অন্য section-এ আলাদা task হিসেবে ধরা যাবে না। কাজ শেষে লিস্ট থেকে নির্দিষ্ট আইটেম রিমুভ করে ফেলবে। এই ফাইল শুধু Pending task and checklist হিসেবে থাকবে।

**নম্বরের নিয়ম:** কাজ হলো `Task 1`–`Task n`, পরীক্ষা হলো `Check 1`–`Check n`। নম্বর স্থায়ী: কোনো item মুছলেও বাকিগুলোর নম্বর বদলাবে না, মোছা নম্বর আবার ব্যবহার হবে না। নতুন কাজ পরের নম্বর পাবে। রিপোর্টে এই নম্বর লিখবে।

| Group | Task | ফাইল |
| --- | --- | --- |
| NEW. পরের plan | 104–110 | সংশ্লিষ্ট ফাইল |
| G5. পুরো অ্যাপ (একা) | 99, 101 | পুরো অ্যাপ |
| G6. সবশেষে | 102, 103 | update.json, validation |
| G3. রিলিজ ব্লকার | 95, 96, 97, 98 | Quran data, generation script, provenance docs, বিভাগের ছবি, AI-IMAGES.md, quranix-hadith ও quranix-audio repo |

## কাজ শুরুর নিয়ম

1. বিদ্যমান localStorage/IndexedDB key, backup format, navigation/back behavior ও offline support অক্ষুণ্ণ রাখবে। Data migration লাগলে backward-compatible করবে।

2. Light/Dark/System, বাংলা/আরবি font, 320px থেকে desktop, PWA ও Android APK—সবখানে layout পরীক্ষা করবে।

3. কোনো item বাস্তবে ঠিক থাকলে সেটি আবার implement করবে না; শুধু সংশ্লিষ্ট test/checklist-এ evidence যোগ করবে।

4. শুধু এই ব্লকের ফাইল বদলাবে। অন্য ফাইল লাগলে থামিয়ে জানাবে।
   - `sw.js` আর `update.json` বদলাবে না।

5. পরের সব plan আগে এই `docs/roadmap.md` file-এ note করতে হবে; plan lock না হলে কাজ শুরু হবে না।


## --------- NEW ----------

পরের সব plan এখানে note হবে। প্রতিটি group: read-only verify, plan lock, edit, test, আলাদা confirm-এ commit/push।

- [ ] **Task 104** **P2 Accessibility A1a — focus ও label:** `.qx-fa-search`, `.qx-fa-progress input`, `#qxAutoScrollToggle`, tfp scroll tools button ও picker panel-এ visible focus; Mushaf select ও Doqx editor-এর focus indicator শক্ত করা; logo-তে `aria-label="হোমে যান"`; khatam dot-এ `aria-label`; cache revision ও `update.json` size update; `npm test` ও keyboard Tab check। Task 101 ও Check 8-এর implementation detail, আলাদা duplicate check নয়।

- [ ] **Task 105** **P2 Accessibility A1b — font ও touch target:** অর্থবহ `9px` লেখা 10/11px; `34px` touch target 38/40px; mobile layout manual check।

- [ ] **Task 106** **P2 Cleanup:** priority list অনুযায়ী group ধরে verify, plan lock, edit ও test।

- [ ] **Task 107** **P3 Refactor:** priority list অনুযায়ী group ধরে verify, plan lock, edit ও test।

- [ ] **Task 108** **Early bot debounce সিদ্ধান্ত:** `early.json` bot update-এ delay/debounce লাগবে কি না; লাগলে ৩ নাকি ৫ মিনিট।

- [ ] **Task 109** **Priority list সংরক্ষণ সিদ্ধান্ত:** আলাদা priority list md repo-র docs-এ বসবে কি না; roadmap-ই একমাত্র task list থাকবে কি না।

- [ ] **Task 110** **Saved Hind font migration সিদ্ধান্ত:** saved Hind থাকবে এবং saved Tiro হলে Noto Serif হবে ধরে patch করা হয়েছে; final সিদ্ধান্ত যাচাই বাকি।

## G5 — পুরো অ্যাপ (একা)

- [ ] **Task 99** **CSS module split — remaining:** `features.css` ও base module-এ কেবল contiguous, topic-coherent block আলাদা করা যাবে, শুধু ফাইল ছোট করার জন্য নয়। প্রতিটি extraction-এর পরে CSS load order, static validation এবং browser/PWA/APK visual regression পরীক্ষা। বর্তমান map: `docs/CSS-SECTION-MAP.md`।

- [ ] **Task 101** **বাকি audit:** runtime console error (reader-সহ), PWA offline/update, storage recovery, audio/download, prayer/calendar, accessibility, responsive layout, performance, SEO, security, পূর্ণ Unicode ও browser compatibility।

---

## G6 — সবশেষে

**ফাইল:** `update.json`, validation

- [ ] **Task 102**  সব source, data, style ও asset change শেষ হলে একবারই `npm run update:sizes` চালিয়ে `update.json`-এর প্রকৃত Git blob byte size আপডেট করা।

- [ ] **Task 103**  Release-এর আগে full static validation: `npm test` এবং Android bundle validation workflow। কোনো source edit হলে metadata finalization সবশেষে আবার করতে হবে।

---

## G3 — রিলিজ ব্লকার: Quran data, ছবি ও লাইসেন্স

**ফাইল:** Quran data, generation script, provenance docs, বিভাগের ছবি, `docs/AI-IMAGES.md`, `quranix-hadith` ও `quranix-audio` repo

- [ ] **Task 95** **বাংলা পাঠের mismatch:** অ্যাপে ৫১টি সংশোধিত রূপ আছে; যেগুলো স্বাধীনভাবে যাচাই হয়নি (যেমন 3:156, 6:99, 7:181, 11:79, 37:35) সেগুলো যাচাই। Clean authoritative source ও redistribution permission ছাড়া text বদল নয়; অনুমান বা `fawazahmed0/quran-api` mirror ভিত্তি নয়। `docs/source/QURAN-DATA-PROVENANCE.md` §10–11।

- [ ] **Task 96** **অনুমতি:** আরবি ও বাংলার source/version, attribution ও provenance রাখা; বাংলা অনুবাদ bundled বিতরণের লিখিত অনুমতি, নইলে অনুমোদিত অনুবাদ।

- [ ] **Task 97** **বিভাগের ছবি:** Meta AI terms-এ output ব্যবহারের শর্ত যাচাই (`docs/AI-IMAGES.md`); সিদ্ধান্ত: খুলনার গাছের ফাঁক স্বচ্ছ কি না, খুলনা/সিলেট/ময়মনসিংহের নতুন ছবি।

- [ ] **Task 98** **`quranix-hadith` ও `quranix-audio`:** মূল উৎসের অনুমতি যাচাই করে license যোগ এবং README শেষবার দেখা। অডিওর মূল উৎস ও স্বত্বাধিকারী এখনো অজানা।

---

## Existing device/browser Checklist — বাকি পরীক্ষা

- [ ] **Check 1** Home: touch drag reorder, auto-scroll, refresh-এর পর order, Dark mode handle।

- [ ] **Check 2** Header/footer: সূরা/তাফসির/হাদিসে scroll hide, অন্য পেজে স্থির; Mushaf-এ Search/Play ও full-screen; PWA ও APK।

নিচেরগুলো verification checklist; এগুলোতে কোনো issue থাকলে সংশ্লিষ্ট G-group-এর implementation task-ও সম্পন্ন করতে হবে। শুধু checklist-এ থাকা fix-এর বিকল্প নয়।

- [ ] **Check 3** **অ্যাপ সার্চ:** নামাজ শিক্ষা, হিজরি, সেটিংস, লাইব্রেরি ফাইল, জেলা/উপজেলার result চাপলে সঠিক জায়গায় খোলে ও Back ঠিক থাকে; লোকেশন বদলের আগে জিজ্ঞেস করে; সাম্প্রতিক খোঁজে অর্ধেক শব্দ জমে না; PWA/APK।

- [ ] **Check 4** **Confirm box:** সার্চ পপআপের উপরে আসে, বাটন এক সারিতে; PWA/APK।

- [ ] **Check 5** **Network:** Wi-Fi/Ethernet-এ prompt ছাড়া download, Cellular/Unknown-এ Ask, Offline-এ stop; Network Information API unsupported হলে Unknown হিসেবে Ask।

- [ ] **Check 6** **Library/UI/theme:** Font scaling, Arabic/Bengali wrapping, safe-area, clipping/overflow; 320, 360, 375, 390, 412, 430, 540, 600, 680, 768px-এ Home, prayer, popup, Library ও reader পরীক্ষা। Ramadan, grid menu, Library item এবং নামাজের tab 320–599px-এ real device-এ দেখুন।

- [ ] **Check 7** **Library backup boundary:** Backup-এ metadata থাকে কিন্তু file blob থাকে না—UI-তে স্পষ্ট কি না; same browser restore-এ IndexedDB blob অক্ষত; new device-এ missing-file state ও re-import flow সঠিক।

- [ ] **Check 8** **Accessibility:** Keyboard navigation, focus order, screen-reader labels, visible focus, contrast, Light/Dark/System, font scaling; ছোট touch target, TalkBack, dialog focus এবং Android system font size পরীক্ষা।

- [ ] **Check 9** **Android SEND/VIEW:** PDF/EPUB/TXT/MD ও shared text; cold start/already-running, URI permission, MIME/extension fallback, unsupported/oversized file ও cleanup।

- [ ] **Check 10** **Android launcher shortcuts:** প্রতিটি action cold start/already-running অবস্থায় সঠিক destination-এ যায় কি না।

- [ ] **Check 11** **APK shortcuts:** নতুন build-এ long-press করলে চারটি আলাদা icon ও `অডিও`, `তাসবিহ` নাম আসে কি না।

- [ ] **Check 12** **PWA shortcut:** Installed PWA icon long-press করলে `অডিও` আসে ও audio page খোলে কি না।

- [ ] **Check 13** **Four hero pages:** Quran, Hadith, Dua, Library—phone/desktop, Light/Dark এবং Continue button; PWA ও APK।

- [ ] **Check 14** **Notification:** Foreground, background, force-stop, restart ও permission change-এর পর delivery; Exact-alarm access না থাকলে inexact fallback ও permission না থাকলে safe behavior।

- [ ] **Check 15** **Backup/Restore:** Multi-key import-এর মাঝখানে storage failure rollback; invalid/oversized backup, malformed JSON, read/quota/write failure ও UI completion।

- [ ] **Check 16** **Offline Tracker:** Assets/font loading, localStorage persistence, force-stop/restart এবং Android storage behavior।

- [ ] **Check 17** **Tafsir regression:** Loading, success, missing data, fetch failure, retry, rapid surah switching, error recovery; slow network-এ timeout-এর পর retry।

- [ ] **Check 18** **Profile/Tracker:** Profile-এ Backup & Data এবং App আলাদা; sign-in card; desktop tracker bar alignment; PWA/APK।

- [ ] **Check 19** **EPUB ও আগে পড়া/শোনা:** Import না করে Open, Keep, note prompt, reopen-এ chapter/time restore, Open with (cold start-সহ) থেকে Back-এ file manager, page ছাড়লে audio stop; PWA/APK।

- [ ] **Check 20** **Bottom nav/settings:** Nav rounded corners, Light/Dark, center Quran button, Keep screen awake card; PWA/APK।

- [ ] **Check 21** **Highlights:** Surah name, Arabic line, color dot/filter, surah order, delete popup, Back, Dark theme ও offline Arabic; PWA/APK।

- [ ] **Check 22** **Update/download network rules:** Wi-Fi/mobile/unknown network-এর তিন setting; mobile-এ একবার permission; browser/PWA নিজে update হয়, কোনো update button বা popup নেই; APK button।

- [ ] **Check 23** **Desktop breadcrumb:** Mouse PC-তে ≥900px-এ header breadcrumb আসে, touch tablet-এ আসে না—যাচাই।

- [ ] **Check 24** **Audio float:** drag করা জায়গা page বদলে থাকে, app নতুন করে চালু করলে default; sheet খুললে নিচে থাকে; স্ক্রল চলাকালে গতি pill খোলা থাকে, বন্ধ করলে মিলিয়ে যায়; safe area/rotate; PWA ও APK।

- [ ] **Check 25** **Islah ও নামাজ সেটিংস:** তিন arc ও timer, তিন stat card, progress bar-এর margin; `উন্নত হিসাব সেটিংস`, করাচি info popup, DST selector; 320px, Light/Dark, PWA ও APK।

- [ ] **Check 26** **সার্চ:** পারা, তাফসির (নাম ও আয়াত), বিষয়, প্রবাসী শহর/দেশ আর খতম প্ল্যানের result সঠিক পেজ খোলে ও Back ঠিক থাকে; PWA/APK।

- [ ] **Check 27** **প্রবাসী নামাজের সময়:** device-এর timezone আলাদা হলে বিদেশি শহরের সময় ভুল আসে কি না।

- [ ] **Check 28** **Library reader:** statistics card-এর number/label ফাঁক, reader search box-এর alignment, TOC indent ও chip, menu icon, আলাদা Bookmark/Note sheet; PWA/APK।

- [ ] **Check 29** **Tracker ও Font page:** তিন tile-এর bar, কুরআন/হিফজ plan, `আজকের পড়া দেখুন`, ইসলাহ tab-এর পরিসংখ্যান; ফন্ট বদলালে preview ও save; 320px, Dark, PWA/APK।

- [ ] **Check 30** **অডিও প্লেয়ার ও অটো স্ক্রল:** navy player, seek bar, equalizer, sleep timer dial ও tick শব্দ, চিকন speed pill সহজে চাপা যায় কি না; ছোট ও আড়াআড়ি screen, PWA/APK।

- [ ] **Check 31** **নির্দেশিকা ও সেটিংস:** নির্দেশিকার বাটনের নাম ও পথ, অডিও/তাফসির/অনুবাদ dropdown, ফন্ট পেজের নমুনা লেখা scroll-এ আটকে থাকা; Light/Dark, PWA/APK।

- [ ] **Check 32** **ট্র্যাকার, লাইব্রেরি, শিট, সার্চ ও header:** ট্র্যাকারের ক্রম, পড়া ও হিফজ প্ল্যান, পরিসংখ্যান, নতুন আমল ফর্ম, ইসলাহ; লাইব্রেরির icon; sheet handle; অ্যাপ সার্চ; হাদিস ও মুসহাফে টাচে header-footer; APK-তে “অ্যাপ খুলুন” নেই।

- [ ] **Check 33** **অডিও প্লেয়ার ও অ্যাপ পেজ:** বড় প্লেয়ারের play/pause বাটন, speed লেখা, বালুঘড়ি, down arrow-তে floating button (পরের আয়াতেও থাকে); অ্যাপ পেজের mockup, chip, ভার্সন লাইন, "নতুন ভার্সন (পরীক্ষা চলছে)" card, তথ্য ও সহায়তা list, header-এর নিচের fade; 320px, Light/Dark, PWA ও APK।
