## \# Quranix — Roadmap

## 

## \*\*রিপো:\*\* `quranix/quranix.github.io`

## \*\*বেসলাইন:\*\* `early` branch

## \\\*\\\*এটাই `docs/roadmap.md` এবং একমাত্র task list; UI কাজ, বিদ্যমান release task ও device checklist এখানেই আছে। একই কাজ অন্য section-এ আলাদা task হিসেবে ধরা যাবে না। কাজ শেষে লিস্ট থেকে নির্দিষ্ট আইটেম রিমুভ করে ফেলবে। এই ফাইল শুধু Pending task and checklist হিসেবে থাকবে।

## 

## \*\*নম্বরের নিয়ম:\*\* কাজ হলো `Task 1`–`Task n`, পরীক্ষা হলো `Check 1`–`Check n`। নম্বর স্থায়ী: কোনো item মুছলেও বাকিগুলোর নম্বর বদলাবে না, মোছা নম্বর আবার ব্যবহার হবে না। নতুন কাজ পরের নম্বর পাবে। রিপোর্টে এই নম্বর লিখবে।

## 

## 

## |Group|Task|ফাইল|

## |-|-|-|

## |G5. পুরো অ্যাপ (একা)|99, 101|পুরো অ্যাপ|

## |G6. সবশেষে|102, 103|update.json, validation|

## |G3. রিলিজ ব্লকার|95, 96, 97, 98|Quran data, generation script, provenance docs, বিভাগের ছবি, AI-IMAGES.md, quranix-hadith ও quranix-audio repo|

## 

## \## কাজ শুরুর নিয়ম

## 

## 1\. বিদ্যমান localStorage/IndexedDB key, backup format, navigation/back behavior ও offline support অক্ষুণ্ণ রাখবে। Data migration লাগলে backward-compatible করবে।

## 2.Light/Dark/System, বাংলা/আরবি font, 320px থেকে desktop, PWA ও Android APK—সবখানে layout পরীক্ষা করবে।

## 2\. কোনো item বাস্তবে ঠিক থাকলে সেটি আবার implement করবে না; শুধু সংশ্লিষ্ট test/checklist-এ evidence যোগ করবে।

## 3\. - শুধু এই ব্লকের ফাইল বদলাবে। অন্য ফাইল লাগলে থামিয়ে জানাবে।

* ## sw.js আর update.json বদলাবে না

## 

## \## G5 — পুরো অ্যাপ (একা)

## 

## \* \\\[ ] \*\*Task 99\*\* \*\*CSS module split — remaining:\*\* `features.css` ও base module-এ কেবল contiguous, topic-coherent block আলাদা করা যাবে, শুধু ফাইল ছোট করার জন্য নয়। প্রতিটি extraction-এর পরে CSS load order, static validation এবং browser/PWA/APK visual regression পরীক্ষা। বর্তমান map: `docs/CSS-SECTION-MAP.md`।

## \* \\\[ ] \*\*Task 101\*\* \*\*বাকি audit:\*\* runtime console error (reader-সহ), PWA offline/update, storage recovery, audio/download, prayer/calendar, accessibility, responsive layout, performance, SEO, security, পূর্ণ Unicode ও browser compatibility।

## 

## \\---

## 

## \## G6 — সবশেষে

## 

## \*\*ফাইল:\*\* `update.json`, validation

## 

## \* \\\[ ] \*\*Task 102\*\* \\\*\\\*\\\*\\\* সব source, data, style ও asset change শেষ হলে একবারই `npm run update:sizes` চালিয়ে `update.json`-এর প্রকৃত Git blob byte size আপডেট করা।

## \* \\\[ ] \*\*Task 103\*\* \\\*\\\*\\\*\\\* Release-এর আগে full static validation: `npm test` এবং Android bundle validation workflow। কোনো source edit হলে metadata finalization সবশেষে আবার করতে হবে।

## 

## \\---

## 

## \## G3 — রিলিজ ব্লকার: Quran data, ছবি ও লাইসেন্স

## 

## \*\*ফাইল:\*\* Quran data, generation script, provenance docs, বিভাগের ছবি, `docs/AI-IMAGES.md`, `quranix-hadith` ও `quranix-audio` repo

## 

## \* \\\[ ] \*\*Task 95\*\* \*\*বাংলা পাঠের mismatch:\*\* অ্যাপে ৫১টি সংশোধিত রূপ আছে; যেগুলো স্বাধীনভাবে যাচাই হয়নি (যেমন 3:156, 6:99, 7:181, 11:79, 37:35) সেগুলো যাচাই। Clean authoritative source ও redistribution permission ছাড়া text বদল নয়; অনুমান বা `fawazahmed0/quran-api` mirror ভিত্তি নয়। `docs/source/QURAN-DATA-PROVENANCE.md` §10–11।

## \* \\\[ ] \*\*Task 96\*\* \*\*অনুমতি:\*\* আরবি ও বাংলার source/version, attribution ও provenance রাখা; বাংলা অনুবাদ bundled বিতরণের লিখিত অনুমতি, নইলে অনুমোদিত অনুবাদ।

## \* \\\[ ] \*\*Task 97\*\* \*\*বিভাগের ছবি:\*\* Meta AI terms-এ output ব্যবহারের শর্ত যাচাই (`docs/AI-IMAGES.md`); সিদ্ধান্ত: খুলনার গাছের ফাঁক স্বচ্ছ কি না, খুলনা/সিলেট/ময়মনসিংহের নতুন ছবি।

## \* \\\[ ] \*\*Task 98\*\* \*\*`quranix-hadith` ও `quranix-audio`:\*\* মূল উৎসের অনুমতি যাচাই করে license যোগ এবং README শেষবার দেখা। অডিওর মূল উৎস ও স্বত্বাধিকারী এখনো অজানা।

## 

## \\---

## 

## \## Existing device/browser Checklist — বাকি পরীক্ষা

## 

## \* \\\[ ] \*\*Check 1\*\* Home: touch drag reorder, auto-scroll, refresh-এর পর order, Dark mode handle।

## \* \\\[ ] \*\*Check 2\*\* Header/footer: সূরা/তাফসির/হাদিসে scroll hide, অন্য পেজে স্থির; Mushaf-এ Search/Play ও full-screen; PWA ও APK।

## 

## নিচেরগুলো verification checklist; এগুলোতে কোনো issue থাকলে সংশ্লিষ্ট G-group-এর implementation task-ও সম্পন্ন করতে হবে। শুধু checklist-এ থাকা fix-এর বিকল্প নয়।

## 

## \* \\\[ ] \*\*Check 3\*\* \*\*অ্যাপ সার্চ:\*\* নামাজ শিক্ষা, হিজরি, সেটিংস, লাইব্রেরি ফাইল, জেলা/উপজেলার result চাপলে সঠিক জায়গায় খোলে ও Back ঠিক থাকে; লোকেশন বদলের আগে জিজ্ঞেস করে; সাম্প্রতিক খোঁজে অর্ধেক শব্দ জমে না; PWA/APK।

## \* \\\[ ] \*\*Check 4\*\* \*\*Confirm box:\*\* সার্চ পপআপের উপরে আসে, বাটন এক সারিতে; PWA/APK।

## \* \\\[ ] \*\*Check 5\*\* \*\*Network:\*\* Wi-Fi/Ethernet-এ prompt ছাড়া download, Cellular/Unknown-এ Ask, Offline-এ stop; Network Information API unsupported হলে Unknown হিসেবে Ask।

## \* \\\[ ] \*\*Check 6\*\* \*\*Library/UI/theme:\*\* Font scaling, Arabic/Bengali wrapping, safe-area, clipping/overflow; 320, 360, 375, 390, 412, 430, 540, 600, 680, 768px-এ Home, prayer, popup, Library ও reader পরীক্ষা। Ramadan, grid menu, Library item এবং নামাজের tab 320–599px-এ real device-এ দেখুন।

## \* \\\[ ] \*\*Check 7\*\* \*\*Library backup boundary:\*\* Backup-এ metadata থাকে কিন্তু file blob থাকে না—UI-তে স্পষ্ট কি না; same browser restore-এ IndexedDB blob অক্ষত; new device-এ missing-file state ও re-import flow সঠিক।

## \* \\\[ ] \*\*Check 8\*\* \*\*Accessibility:\*\* Keyboard navigation, focus order, screen-reader labels, visible focus, contrast, Light/Dark/System, font scaling; ছোট touch target, TalkBack, dialog focus এবং Android system font size পরীক্ষা।

## \* \\\[ ] \*\*Check 9\*\* \*\*Android SEND/VIEW:\*\* PDF/EPUB/TXT/MD ও shared text; cold start/already-running, URI permission, MIME/extension fallback, unsupported/oversized file ও cleanup।

## \* \\\[ ] \*\*Check 10\*\* \*\*Android launcher shortcuts:\*\* প্রতিটি action cold start/already-running অবস্থায় সঠিক destination-এ যায় কি না।

## \* \\\[ ] \*\*Check 11\*\* \*\*APK shortcuts:\*\* নতুন build-এ long-press করলে চারটি আলাদা icon ও `অডিও`, `তাসবিহ` নাম আসে কি না।

## \* \\\[ ] \*\*Check 12\*\* \*\*PWA shortcut:\*\* Installed PWA icon long-press করলে `অডিও` আসে ও audio page খোলে কি না।

## \* \\\[ ] \*\*Check 13\*\* \*\*Four hero pages:\*\* Quran, Hadith, Dua, Library—phone/desktop, Light/Dark এবং Continue button; PWA ও APK।

## \* \\\[ ] \*\*Check 14\*\* \*\*Notification:\*\* Foreground, background, force-stop, restart ও permission change-এর পর delivery; Exact-alarm access না থাকলে inexact fallback ও permission না থাকলে safe behavior।

## \* \\\[ ] \*\*Check 15\*\* \*\*Backup/Restore:\*\* Multi-key import-এর মাঝখানে storage failure rollback; invalid/oversized backup, malformed JSON, read/quota/write failure ও UI completion।

## \* \\\[ ] \*\*Check 16\*\* \*\*Offline Tracker:\*\* Assets/font loading, localStorage persistence, force-stop/restart এবং Android storage behavior।

## \* \\\[ ] \*\*Check 17\*\* \*\*Tafsir regression:\*\* Loading, success, missing data, fetch failure, retry, rapid surah switching, error recovery; slow network-এ timeout-এর পর retry।

## \* \\\[ ] \*\*Check 18\*\* \*\*Profile/Tracker:\*\* Profile-এ Backup \\\& Data এবং App আলাদা; sign-in card; desktop tracker bar alignment; PWA/APK।

## \* \\\[ ] \*\*Check 19\*\* \*\*EPUB ও আগে পড়া/শোনা:\*\* Import না করে Open, Keep, note prompt, reopen-এ chapter/time restore, Open with (cold start-সহ) থেকে Back-এ file manager, page ছাড়লে audio stop; PWA/APK।

## \* \\\[ ] \*\*Check 20\*\* \*\*Bottom nav/settings:\*\* Nav rounded corners, Light/Dark, center Quran button, Keep screen awake card; PWA/APK।

## \* \\\[ ] \*\*Check 21\*\* \*\*Highlights:\*\* Surah name, Arabic line, color dot/filter, surah order, delete popup, Back, Dark theme ও offline Arabic; PWA/APK।

## \* \\\[ ] \*\*Check 22\*\* \*\*Update/download network rules:\*\* Wi-Fi/mobile/unknown network-এর তিন setting; mobile-এ একবার permission; browser/PWA নিজে update হয়, কোনো update button বা popup নেই; APK button।

## \* \\\[ ] \*\*Check 23\*\* \*\*Desktop breadcrumb:\*\* Mouse PC-তে ≥900px-এ header breadcrumb আসে, touch tablet-এ আসে না—যাচাই।

## \* \\\[ ] \*\*Check 24\*\* \*\*Audio float:\*\* drag করা জায়গা page বদলে থাকে, app নতুন করে চালু করলে default; sheet খুললে নিচে থাকে; স্ক্রল চলাকালে গতি pill খোলা থাকে, বন্ধ করলে মিলিয়ে যায়; safe area/rotate; PWA ও APK।

## \* \\\[ ] \*\*Check 25\*\* \*\*Islah ও নামাজ সেটিংস:\*\* তিন arc ও timer, তিন stat card, progress bar-এর margin; `উন্নত হিসাব সেটিংস`, করাচি info popup, DST selector; 320px, Light/Dark, PWA ও APK।

## \* \\\[ ] \*\*Check 26\*\* \*\*সার্চ:\*\* পারা, তাফসির (নাম ও আয়াত), বিষয়, প্রবাসী শহর/দেশ আর খতম প্ল্যানের result সঠিক পেজ খোলে ও Back ঠিক থাকে; PWA/APK।

## \* \\\[ ] \*\*Check 27\*\* \*\*প্রবাসী নামাজের সময়:\*\* device-এর timezone আলাদা হলে বিদেশি শহরের সময় ভুল আসে কি না।

## \* \\\[ ] \*\*Check 28\*\* \*\*Library reader:\*\* statistics card-এর number/label ফাঁক, reader search box-এর alignment, TOC indent ও chip, menu icon, আলাদা Bookmark/Note sheet; PWA/APK।

## \* \\\[ ] \*\*Check 29\*\* \*\*Tracker ও Font page:\*\* তিন tile-এর bar, কুরআন/হিফজ plan, `আজকের পড়া দেখুন`, ইসলাহ tab-এর পরিসংখ্যান; ফন্ট বদলালে preview ও save; 320px, Dark, PWA/APK।

## \* \\\[ ] \*\*Check 30\*\* \*\*অডিও প্লেয়ার ও অটো স্ক্রল:\*\* navy player, seek bar, equalizer, sleep timer dial ও tick শব্দ, চিকন speed pill সহজে চাপা যায় কি না; ছোট ও আড়াআড়ি screen, PWA/APK।

## \* \\\[ ] \*\*Check 31\*\* \*\*নির্দেশিকা ও সেটিংস:\*\* নির্দেশিকার বাটনের নাম ও পথ, অডিও/তাফসির/অনুবাদ dropdown, ফন্ট পেজের নমুনা লেখা scroll-এ আটকে থাকা; Light/Dark, PWA/APK।

## \* \\\[ ] \*\*Check 32\*\* \*\*ট্র্যাকার, লাইব্রেরি, শিট, সার্চ ও header:\*\* ট্র্যাকারের ক্রম, পড়া ও হিফজ প্ল্যান, পরিসংখ্যান, নতুন আমল ফর্ম, ইসলাহ; লাইব্রেরির icon; sheet handle; অ্যাপ সার্চ; হাদিস ও মুসহাফে টাচে header-footer; APK-তে “অ্যাপ খুলুন” নেই।

## 

## &#x20;--------- NEW ----------

## 

## 

## গ্রুপ A — কিউবুক ও রিডার (A1–A18)

## 

## ফাইল: src/study/doqx.js, src/library/library.js, src/library/library.css, src/navigation/navigation.js

## 

\[Library Reader Page]
A1. Reader page এর in-page search এ bug আছে কিনা check করে fix করতে হবে। "নিয়ম" লিখলে "পাওয়া যায়নি" দেখায়, অথচ একই page এর "ঠিক করা নিয়ম" heading এ শব্দটা আছে
A2. Previous/next arrow দুইটা search bar row এর ডান পাশে যাবে, left/right এর বদলে up/down arrow হবে। প্রথম অবস্থায় up arrow disabled থাকবে, পরের match এ গেলে active হবে
A3. Dropdown menu খোলা অবস্থায় পেছনের page scroll হলেও menu close হয় না
A4. 3dots theke Dropdown menu নিচের দিকে না খুলে উপরের দিক theke খোলে
A5. Dropdown menu তে "লেখার আকার" item এর বাম পাশে icon হবে
---

\[কিউবুক Page]
A6. Filter chip এ "PDF" আর "EPUB" যোগ হবে: সব, টেক্সট, PDF, EPUB
A7. File card এর তিন dot menu icon simple, আর উজ্জ্বল হবে, চারপাশে হালকা circular background, tap area কমপক্ষে 40px
A8. "পড়া চালিয়ে যান" card এর সাদা book placeholder theme এর সাথে মিলিয়ে গাঢ় fill হবে, নিচের file card এর icon এর মতোই style, শুধু size বড়
A9. সব file card এ metadata একই format আর একই order এ হবে: "মার্কডাউন · ৪৬.৩ KB · ২১% পড়া · ১ নোট"। যেটা নাই সেটা বাদ যাবে
A10. সংখ্যা ,file name আর "KB" English থাকবে
A11. Page এর spacing medium হবে, file কম থাকলেও নিচে বড় ফাঁকা জায়গা থাকবে না
A12. কিউবুক খোলা থাকলে footer এ "লাইব্রেরি" tab highlight হবে, icon filled আর লেখা উজ্জ্বল
A13. Bottom sheet এর option গুলা বড় button না হয়ে normal row হবে, বামে icon, লেখা বাম দিকে,
A14. Bottom sheet এ "মুছুন" লাল লেখা আর লাল icon এ হবে, tap করলে confirm dialog আসবে
A15. Bottom sheet এর menu file type অনুযায়ী বদলাবে। উপরে file এর নামের পাশে ছোট করে type আর size থাকবে, যেমন "মার্কডাউন · ৪৬.৩ KB"।

* সব file এ: নাম বদলান, ফোল্ডারে যোগ, শেয়ার করুন, তথ্য (size, যোগ করার তারিখ, শেষ পড়া), মুছুন।
* টেক্সট/মার্কডাউনে বাড়তি: নোট ও হাইলাইট, কপি করুন।
* PDF এ বাড়তি: বুকমার্ক, পৃষ্ঠা নম্বর ধরে যান।
* EPUB এ বাড়তি: অধ্যায় সূচি, বুকমার্ক।

\---

\[কিউবুক — Edit Page]
A16. Edit page থেকে file edit করে save করলে browser এ download হয়। Storage এ save হয়ে আগের file replace হয় না
---

\[ডকুমেন্ট রিডার — ফাইল সেভ]
A17. সম্পাদনার পর সেভ বাটনে চাপলে নিচে পুরো চওড়া লম্বা "ফাইল সেভ" layout আসে। বদলে app-এর design-এ ছোট sheet/dialog হবে, তাতে দুইটা option থাকবে: "সেভ" (আগের file replace) আর "নতুন নামে সেভ" (Save As)
A18. সেভ চাপার পর উপরে browser-এর native popup আসে ("Save changes to ...?")। এর জায়গায় site-এর design চাই। সীমা: file লেখার অনুমতির এই popup browser-এর, এর design বদলানো বা বাদ দেওয়া যায় না; app নিজের অংশটুকুই নিজের design-এ দেখাবে, আর অনুমতি আগে থেকে থাকলে popup আবার চাইবে না
---

```
---

## গ্রুপ B — অডিও প্লেয়ার ও Quranix অ্যাপ পেজ (B1–B22)

```text
গ্রুপ B — অডিও প্লেয়ার ও Quranix অ্যাপ পেজ

ফাইল: src/quran/full-player.js, src/quran/full-player.css, src/quran/ayah-audio.js, src/quran/ayah-audio.css, src/library/my-space.js, src/core/pwa.js, src/features/secondary.css

নিয়ম:
- শুধু এই ব্লকের ফাইল বদলাবে। অন্য ফাইল লাগলে থামিয়ে জানাবে।
- sw.js আর update.json বদলাবে না; তিন গ্রুপ merge হওয়ার পর একবারে।

\\\\\\\[আয়াতভিত্তিক Audio Player]
B1. বর্তমান play/pause button এর design change করতে হবে। নতুন design এমন হবে: মাঝখানে বড় circular button, ভেতরে theme color এর soft gradient fill, button এর বাইরে সামান্য gap রেখে পাতলা gold ring, ring এর চারপাশে soft gold glow। Play অবস্থায় মাঝখানে সাদা filled play triangle, pause অবস্থায় সাদা filled দুইটা rounded vertical bar থাকবে। Outline icon ব্যবহার করা যাবে না
B2. Speed button এ "১.২৫×" লেখা circular button এর ভেতরে fit হয় না, ডান পাশ দিয়ে বাইরে বের হয়ে যায়
B3. Sleep timer button এর বর্তমান moon icon change করতে হবে
B4. Header এর বাম পাশের down arrow button এ click করলে mini player আসবে না, floating button আসবে

\\\\\\\[Quranix অ্যাপ Page]
B5. Version redundant: উপরের card এ v2.51.3, Developer card এ "চলছে: v2.54.0 · Early" — দুই জায়গায় version দেখায়
B6. Developer heading এবং তার নিচের "চলছে: v2.54.0 · Early" tag, দুইটাই বাদ যাবে
B7. Early Access toggle এর position ঠিক করতে হবে
B8. লেখায় contradiction: "চলছে: v2.54.0" আবার নিচে "v2.54.0 তৈরি · পরের বার খুললে চালু হবে"
B9. Status line চাপা: "✓ এই ডিভাইসে ইনস্টলড   অফলাইন সক্রিয়   v2.51.3" — মাঝখানে separator নাই
B10. Download button গুলায় icon নাই, সবগুলার width আলাদা, "অফলাইন প্যাক" একা পরের row তে ঝুলে আছে
B11. "ব্যবহার করুন ।" — দাঁড়ির আগে space, শেষ লাইনে শুধু এইটুকু পড়ে আছে
B12. "Backup নামান" আর "লুকাও" button দুইটা ডান দিকে চেপে আছে, বাম পাশটা পুরা খালি
B13. ভাষা মিশ্র: "Early Access", "Backup নামান" — বাকি page এর সাথে মেলে না
B14. "Quranix সম্পর্কে", "সমস্যার লগ", "গোপনীয়তা নীতি" — তিনটাতেই একই ⓘ icon, শুধু "উৎস ও তথ্যসূত্র" তে বইয়ের icon
B15. "সমস্যার লগ" সাধারণ user এর জন্য অস্পষ্ট, subtitle "রিপোর্টের জন্য ত্রুটির ফাইল নিন" তথ্য ও সহায়তা section এর বাকিগুলার সাথে মেলে না
B16. শেষ লাইন "Quranix সম্পূর্ণ ফ্রি ও ওপেন সোর্স (GPL-3.0) ।" card এর বাইরে একা ঝুলে আছে, দাঁড়ির আগে space, নিচে footer পর্যন্ত বড় ফাঁকা জায়গা
B17. Scroll করলে উপরের card header এর নিচে অর্ধেক ঢাকা পড়ে, fade বা separator নাই
B18. তথ্য ও সহায়তার card গুলা বেশি লম্বা, ভেতরে ফাঁকা জায়গা বেশি, icon আর লেখা মাঝখানে ভাসে
B19. উপরের মেইন card শুধু "অ্যাপ খুলুন" button টা থাকবে না: উপরে মাঝখানে বড় heading "অফলাইনে পড়ুন", তার নিচে এক লাইনে subtitle "মোবাইল বা ডেস্কটপে Quranix ইনস্টল করে অফলাইনে ব্যবহার করুন।"
B20. Subtitle এর নিচে পাশাপাশি ৩টা phone mockup থাকবে: বামে সবুজ "কুরআন ও মুসহাফ", মাঝখানে বড় করে গাঢ় নীল "অডিও প্লেয়ার", ডানে বেগুনি "অফলাইন ডাউনলোড"। মাঝেরটা দুই পাশের চেয়ে বড় আর সামনে থাকবে
B21. Mockup এর নিচে বাম দিকে "ডাউনলোড:" label, তার নিচে এক row তে icon সহ ৪টা chip: "Android APK", "iOS / PWA", "Desktop App", "অফলাইন প্যাক"
B22. Card এর একদম নিচে divider line এর পরে status row: বামে "✓ এই ডিভাইসে ইনস্টলড · ⚡ অফলাইন সক্রিয়", ডান দিকে version
```

\---

## \---

## গ্রুপ C — জেনারেল (shared ফাইল, Google, Windows, উৎস ও গোপনীয়তা, রমজান) (C1–C19)

```text
গ্রুপ C — জেনারেল (shared ফাইল, Google, Windows, উৎস ও গোপনীয়তা, রমজান)

ফাইল: index.html, manifest.json, privacy.html, assets/, src/settings/settings.js, src/settings/settings-panel.css, src/core/utils.js, src/home/home.js, src/prayer-calendar/prayer-times.js, src/navigation/page-header-controls.js, src/ui/dialogs.js, src/ui/gestures.js, src/features/app-components.css, src/styles/

নিয়ম:
- শুধু এই ব্লকের ফাইল বদলাবে। অন্য ফাইল লাগলে থামিয়ে জানাবে।
- sw.js আর update.json বদলাবে না; তিন গ্রুপ merge হওয়ার পর একবারে।

\\\\\\\[Google Search Result]
C1. Site name "GitHub" দেখায়, "Quranix" দেখায় না
C2. Favicon এ generic globe icon দেখায়, Quranix logo দেখায় না

\\\\\\\[Google Linked Apps]
C3. Quranix এর icon আসে না, generic icon দেখায়

\\\\\\\[Windows File Handler]
C4. Quranix কে default reader set করলেও .md file এ Quranix icon আসে না, blank file icon দেখায়

\\\\\\\[উৎস ও তথ্যসূত্র Page + গোপনীয়তা নীতি Page]
C5. দুই page এরই ভেতরের section heading গুলো বড় করতে হবে, এখন body text এর চেয়ে ছোট দেখায়
C6. দুই page এরই header এ heading গুলোর সূচি add করতে হবে। সূচির item এ click করা যাবে, click করলে page ওই heading এর জায়গায় scroll হয়ে যাবে

\\\\\\\[কিউবুক Page]
C7. Header এর পরিসংখ্যান button এর icon বদলে চেনা যায় এমন statistics icon হবে, label লাগবে না
C8. Bottom sheet এর drag handle একটাই পাতলা হবে, মাঝখানে, double layer বাদ

\\\\\\\[রমজান Page — রমজান ক্যালেন্ডার Sheet]
C9. selected Timezone and location miliye সময়ে হিসাব হবে
C10. Drag handle double layer, একটাই পাতলা handle হবে মাঝখানে
C11. Title এর নিচে divider এর আগে বড় ফাঁকা জায়গা, বাদ যাবে
C12. Heading duplicate: sheet এর title "রমজান ক্যালেন্ডার", card এর heading "রমজানের ক্যালেন্ডার"। Card এর heading বাদ যাবে
C13. Subtitle হবে "রমজান ২০২n" format এ, যেমন "রমজান ২০২৭"। "চাঁদ দেখা সাপেক্ষে" অংশ বাদ। আলাদা line এ বাম দিকে থাকবে
C14. "সময় গণনার স্থান: ঢাকা" অংশ পুরা বাদ। তার বদলে location icon সহ select করা location এর নাম থাকবে, ওইটাই location পরিবর্তন এর button হবে
C15. AM/PM English এ আছে। Bangla তে হবে: "সেহরি শেষ ভোর ৫:১৯", "ইফতার সন্ধ্যা ৫:৫০"
C16. Row গুলা medium size হবে। তারিখ বামে, সেহরি মাঝখানে, ইফতার ডানে, সমান gap এ column সোজা থাকবে
C17. রোজার নম্বর ১, ২, ৩ ছোট আর muted, তারিখ থেকে দূরে। তারিখের পাশে বড় আর উজ্জ্বল হবে, যেমন "১ · মঙ্গল ৯ ফেব"
C18. ডান পাশে মোটা scrollbar দেখা যায়। পাতলা হবে, scroll করার সময়ই শুধু দেখা যাবে
C19. Close X button বড়, title এর line এ align হয় নাই। ছোট হবে, title এর মাঝ বরাবর থাকবে
---


