## v2.0.353 (2026-12-15)

* Client-side update manifest version validator-এর regular expression escape ঠিক করা হয়েছে; এখন `v2.0.353`-এর মতো semantic version সঠিকভাবে গ্রহণ করে।
* Android build versionCode/versionName 353 / 2.0.353-এ সামঞ্জস্য করা হয়েছে।

## v2.0.352 (2026-12-15)

* Update popup দেখানোর আগেই `update.json`-এর manifest version, schema version, file path, duplicate entry, positive byte size এবং declared total size যাচাই করা হয়। Invalid manifest হলে update available হিসেবে দেখানো হবে না; Service Worker-এর preflight validation-ও বহাল।

## v2.0.351 (2026-12-15)

* Manual PWA update-এর সময় আগের cache থেকে কপি করা previously-cached lazy assets এখন `syncCachedLazyAssets()` দিয়ে ETag/Last-Modified conditional request-এ revalidate হয়। আগে cache না হওয়া lazy assets download হয় না; network failure হলে আগের cached copy থাকে।

## Repository tooling (2026-12-15)

* `npm run validate:update` যোগ করা হয়েছে। এটি `update.json`-এর schema, duplicate/unsafe/missing path, প্রকৃত file size, মোট byte size, Service Worker-এর সব `CORE_ASSETS` এবং app/cache/manifest version মিলিয়ে দেখে।
* GitHub Actions workflow এখন `main`-এ সংশ্লিষ্ট file পরিবর্তন এবং pull request-এ একই validation চালাবে।

## v2.0.350 (2026-12-15)

* Tracker iframe-এর `<base href="https://quranix.github.io/">` সরানো হয়েছে; relative font path এখন parent app origin অনুসরণ করবে, যাতে Capacitor/local bundle-এ remote GitHub Pages font request না হয়।
* `sw.js`-এর `LAZY_ASSETS` থেকে repository-তে অনুপস্থিত `mushaf-indopak-plain.svg.gz` reference সরানো হয়েছে; `prepare-android-web.mjs`-এর plain SVG fallback অপরিবর্তিত।
* Android APK build versionCode 350 ও versionName 2.0.350 করা হয়েছে।
* Root `.gitignore` যোগ করা হয়েছে—dependencies, generated `www`, Gradle/build output, IDE files, local signing artifacts ও environment files ignore হবে।

## v2.0.349 (2026-12-15)

* Word-by-Word dictionary-র পাঁচটি duplicate key সরানো হয়েছে। প্রতিটি duplicate-এর সর্বশেষ কার্যকর value রাখা হয়েছে, তাই বর্তমান lookup result বদলায়নি।

## v2.0.348 (2026-12-15)

* Tafsir-এর error handler থেকে undefined `ttsStopAll()` call সরানো হয়েছে; missing-data message দেখানোর সময় আর ReferenceError হবে না।
* Mushaf-এর page renderer-এর public restore API যোগ করা হয়েছে; history ও last-reading restore এখন nested/private `showPage()`-এর বদলে সেই API ব্যবহার করে।

## v2.0.347 (2026-12-15)

* Tirmidhi-র chapter 32, 35, 39 ও 43-এর file header-এ hadith count প্রকৃত JSON record count অনুযায়ী সংশোধন করা হয়েছে।
* PWA update manifest-এ সংশোধিত চারটি Hadith chapter file যুক্ত করা হয়েছে।

## v2.0.346 (2026-12-15)

* Bukhari-র ৯৮টি অধ্যায়ের `hadith_count` chapter file-এর প্রকৃত record count অনুযায়ী সংশোধন করা হয়েছে; মোট ৭,৫৮৯ অপরিবর্তিত।
* PWA update manifest-এ সংশোধিত Bukhari chapter metadata যুক্ত করা হয়েছে।

## v2.0.345 (2026-12-15)

* PWA ম্যানুয়াল আপডেটের manifest-এ সব core asset অন্তর্ভুক্ত করা হয়েছে, যাতে পুরোনো cache থেকে Tafsir, Cloud Sync, Quran data, font ও icon আটকে না থাকে।
* Service Worker এখন update manifest-এর core asset coverage যাচাই করে এবং ডাউনলোড করা প্রতিটি ফাইলের প্রকৃত byte size প্রত্যাশিত size-এর সঙ্গে মেলায়; mismatch হলে নতুন cache বাতিল করে।
* `update.json`-এর ফাইলভিত্তিক ও মোট byte size প্রকৃত repository size অনুযায়ী সংশোধন করা হয়েছে।

# পরিবর্তনের ইতিহাস

নতুন ভার্সন ওপরে।

## Google Cloud Sync — Setup ও বাস্তবায়ন নোট

### বর্তমান ব্যবস্থা

ওয়েবসাইট ও Android APK একই Google Cloud project ব্যবহার করে; তবে OAuth client registration আলাদা। দুই প্ল্যাটফর্মই সীমিত Google Drive `drive.appdata` scope ব্যবহার করে এবং Drive-এর গোপন `appDataFolder`-এ একই Quranix backup file রাখে।

- ওয়েবসাইটে Google Identity Services দিয়ে Google Account sign-in।
- Android-এ Java Credential Manager দিয়ে native sign-in।
- Google sign-in এবং Google Drive authorization আলাদা ধাপ; Drive access ব্যবহারকারী Cloud Backup চালালে চাওয়া হয়।
- Manual Cloud Backup upload ও Restore আছে।
- ঐচ্ছিক Auto Cloud Backup চালু থাকলে Quranix খোলা থাকা অবস্থায় local backup-data পরিবর্তন শনাক্ত করে debounce-এর পর একই Drive file আপডেট করে; offline থাকলে online ফিরে এলে retry করে।
- Local JSON Backup/Restore এবং offline ব্যবহার আগের মতোই থাকে।

Auto Backup background sync নয়: অ্যাপ পুরোপুরি বন্ধ থাকলে আপলোড চলে না। একাধিক ডিভাইসের পরিবর্তন merge বা conflict resolution-ও করে না।

### Google Cloud Console সেটআপ

1. Quranix-এর জন্য একটি Google Cloud project তৈরি বা নির্বাচন করুন।
2. **Google Drive API** enable করুন।
3. Google Auth Platform branding ও OAuth consent screen configure করুন।
4. **Web application** OAuth client তৈরি করুন:
   - Authorized JavaScript origin: `https://quranix.github.io`
   - Development origin কেবল বাস্তবে ব্যবহার করলে যোগ করুন।
5. **Android** OAuth client তৈরি করুন:
   - Package name: `com.dipu.quranix`
   - যে APK পরীক্ষা বা release হবে তার signing certificate SHA-1 fingerprint যোগ করুন।
6. Web application client ID (পাবলিক `.apps.googleusercontent.com` ID) দুই জায়গায় বসান:
   - `js/cloud-sync.js` → `GOOGLE-CLOUD-CONFIG` block → `webClientId`
   - `android/app/src/main/res/values/strings.xml` → `qx_google_web_client_id`
7. OAuth consent screen-এ `https://www.googleapis.com/auth/drive.appdata` scope configure করুন এবং Google-এর প্রযোজ্য নীতি অনুযায়ী app publish/verify করুন।

**OAuth client secret কখনো website, JavaScript, Android resources বা repository-তে রাখবেন না।** Web client ID পাবলিক; client secret নয়।

Android Credential Manager sign-in-এ Web client ID server client ID হিসেবে ব্যবহৃত হয়। Native app identity-এর জন্য Android package/SHA-1 OAuth client registration-ও প্রয়োজন।

### Storage ও Privacy

- Cloud data Google Drive-এর hidden application data folder-এ থাকে; ব্যবহারকারীর দৃশ্যমান My Drive ফাইলে নয়।
- Quranix `drive.appdata` চায়; Drive-এর সব ফাইল পড়ার access চায় না।
- Manual upload ও Restore ব্যবহারকারীর স্পষ্ট action। Auto upload-ও Cloud Backup controls থেকে ব্যবহারকারীকে চালু করতে হয়।
- Sign out বা offline থাকলেও local Quranix data পাওয়া যায়।
- Downloaded audio, translations, tafsir, hadith packages, service-worker cache এবং Android DownloadManager IDs এই JSON cloud backup-এর অন্তর্ভুক্ত নয়।

### সীমাবদ্ধতা ও ভবিষ্যৎ কাজ

Google Drive access token স্বল্পমেয়াদি। Cloud action শুরু হলে app Google authorization flow দিয়ে নতুন token চায়। Website browser token model ব্যবহার করে; server বা long-lived refresh-token store নেই।

বর্তমান Auto Backup একটি snapshot file আপডেট করে; এটি two-way sync protocol নয়। ভবিষ্যতে cross-device sync যোগ করার আগে versioned snapshot protocol, last-synced state ও conflict resolution দরকার। অন্য ডিভাইসের নতুন data নীরবে overwrite করা যাবে না।

---

## v2.0.344 (2026-12-15)

* ট্র্যাকার পেজে কুরআন পড়া, খতম প্ল্যান ও হিফজ এখন তিনটি আলাদা কার্ড; কুরআন পড়া কার্ডে আজকের পড়া আয়াতের প্রগ্রেস বার ও "কুরআন পড়ুন" বাটন।
* খতম প্ল্যান ও হিফজ কার্ড আপাতত সাধারণ আকারে আলাদা করা হয়েছে; দুটোর নতুন ডিজাইন পরের ধাপে আলাদাভাবে আসবে।
* সার্ভিস ওয়ার্কার ক্যাশ, অ্যাপ ও update.json-এর সংস্করণ মিলানো হয়েছে এবং ফাইলের সাইজ হালনাগাদ করা হয়েছে।

## v2.0.343 (2026-12-15)

* ট্র্যাকার পেজ গোছানো (ধাপ ৩): পুরনো ট্র্যাকার পেজের অব্যবহৃত কোড (পুরনো সারাংশ রিং, রিপোর্ট পপআপ, টিক ও সারির ফাংশন) এবং তার প্রায় ৬৭টি CSS রুল সরানো হয়েছে।
* নামাজের সময় ও আসমাউল হুসনা পেজের সাথে ভাগ করা স্টাইল (trk-head, trk-cat, trk-mini) অপরিবর্তিত রাখা হয়েছে।
* সার্ভিস ওয়ার্কার ক্যাশ, অ্যাপ ও update.json-এর সংস্করণ মিলানো হয়েছে এবং ফাইলের সাইজ হালনাগাদ করা হয়েছে।

## v2.0.342 (2026-12-15)

* ট্র্যাকার পরিসংখ্যান (ধাপ ২): আসল ডেটা থেকে তৈরি নতুন ভিউ — ৭ ও ৩০ দিনের গড়, সেরা নামাজ স্ট্রিক, ৭ দিনের বার, ৩০ দিনের হিটম্যাপ, নামাজ/জিকির/রোজার হিসাব ও প্রতিটি হ্যাবিটের স্ট্রিক।
* হোমের ট্র্যাকার কার্ড ও ট্র্যাকার পেজ এখন একই হিসাবে আজকের শতাংশ দেখায়; হোম কার্ডে "রমজান"-এর বদলে "রোজা" লেখা।
* ট্র্যাকারের "পরিসংখ্যান" বাটনের ভাঙা রিপোর্ট ঠিক করা হয়েছে (আগে মোট হ্যাবিট সবসময় ০ দেখাত)।
* সার্ভিস ওয়ার্কার ক্যাশ, অ্যাপ ও update.json-এর সংস্করণ মিলানো হয়েছে এবং ফাইলের সাইজ হালনাগাদ করা হয়েছে।

## v2.0.341 (2026-12-15)

* ট্র্যাকার পেজ নতুন করে সাজানো (ধাপ ১): উপরে সারাংশ কার্ড, ১৪ দিনের দিন-বাছাই স্ট্রিপ, এবং নামাজ, জিকির, রোজা ও হ্যাবিটের কমপ্যাক্ট চেকলিস্ট।
* এখন আগের যেকোনো দিনে (গত ১৪ দিন) টিক দেওয়া বা বদলানো যায়; নামাজের স্ট্রিক দেখানো হয়।
* কুরআন ও হিফজ কার্ডে আজকের পড়া ও মুখস্থ আয়াতের সংখ্যা এবং কুরআন/খতম প্ল্যানের বাটন একত্র করা হয়েছে।
* ট্র্যাকারের সংরক্ষিত ডেটার গঠন আগের মতোই আছে, তাই পুরনো ডেটা ও ব্যাকআপ অক্ষত।
* সার্ভিস ওয়ার্কার ক্যাশ, অ্যাপ ও update.json-এর সংস্করণ মিলানো হয়েছে এবং ফাইলের সাইজ হালনাগাদ করা হয়েছে।

## v2.0.340 (2026-12-15)

* হোম পেজের উপরে নতুন হিরো কার্ড: আজকের হিজরি তারিখ ও পড়া চালিয়ে যাওয়ার বাটন (সূরা, পারা ও মুসহাফ)।
* হোমে নামাজ, কুরআন ও দোয়া ও তাসবিহ কার্ড ডিফল্টভাবে লুকানো; কুরআন, হাদিস ও রমজান কার্ডে আলাদা আইকন।
* সংগ্রহ পেজে সংখ্যার চিপ এবং নতুন গ্রুপ: আমার পড়া, অধ্যয়ন ও আমল, অ্যাপ ও ডেটা; ডাউনলোড ও ব্যাকআপ ডিফল্টভাবে লুকানো; ফুটারের সংগ্রহ আইকন বদলানো হয়েছে।
* সার্চ ইতিহাস সংগ্রহ থেকে সরিয়ে সার্চ বক্সে সাম্প্রতিক ও প্রিয় খোঁজ হিসেবে দেখানো হচ্ছে; টাইপ থামার পর খোঁজ সংরক্ষিত হয়।
* গ্লোবাল সার্চের নাম বদলে "অ্যাপ সার্চ" করা হয়েছে; আইকন manage_search।
* নামাজের সময় পেজ নতুন করে সাজানো হয়েছে: হিরোর নিচে আজকের ৬টি সময়ের তালিকা, লোকেশন ও হিসাবের সেটিংস ভাঁজ করা কার্ডে; ছবিওয়ালা কার্ড বাদ দেওয়ায় এখন পুরোপুরি অফলাইনে চলে।
* নামাজ পেজের ট্যাব (শিক্ষা, সময়, কিবলা) ছোট ও এক লাইনের আইকন-সহ ডিজাইনে বদলানো হয়েছে; দোয়া ও তাসবিহ ট্যাবও একই স্টাইলে।
* সার্ভিস ওয়ার্কার ক্যাশ, অ্যাপ ও update.json-এর সংস্করণ মিলানো হয়েছে এবং ফাইলের সাইজ হালনাগাদ করা হয়েছে।

## v2.0.336 (2026-12-14)

* আয়াতের ... মেনুর "তাফসির দেখুন" এখন পপআপের বদলে সরাসরি তাফসির পেজে খোলে; পুরনো তাফসির পপআপের কোড ও CSS সরানো হয়েছে।

## v2.0.330 (2026-12-14)

* আপাতত হোমপেজের মেনু থেকে ম্যানুয়াল Check Update অপশন লুকানো হয়েছে; আপডেটার কোড ও update.json অক্ষত রাখা হয়েছে।

## v2.0.323 (2026-12-14)

* কুরআন মেনুর আইকন চাপলে আর বদলায় না; My Space-এর নাম "সংগ্রহ" ও আইকন বদলানো হয়েছে।
* আইকন ঠিক ও বদল: শামায়েল, হাদিস গ্রেড, দোয়া ও তাসবিহ, ৯৯ নাম, নামাজ শিক্ষা, গ্লোবাল সার্চ, ফ্ল্যাশকার্ড ও ব্যবহার নির্দেশিকা।
* হোম পেজ ও কুরআন ট্যাবে মুসহাফ পাঠ যোগ করা হয়েছে।

## v2.0.322 (2026-12-14)

* সাধারণ অটো স্ক্রল ও অডিও-ফলো স্ক্রলকে পরস্পর-বিরোধী করা হয়েছে; পাঠক পেজ ছাড়লে খোলা আয়াতের অডিও প্লেয়ার Floating Button-এ যায়, অডিও বন্ধ হয় না।

## v2.0.321 (2026-12-14)

* কুরআন পাঠের ফুটার থেকে সেটিংস সরিয়ে হেডারে নেওয়া হয়েছে; সাধারণ অটো স্ক্রলের সক্রিয় অবস্থার অপ্রয়োজনীয় A-চিহ্ন সরানো হয়েছে।

## v2.0.320 (2026-12-14)

* পূর্ণ সূরা অডিওর Play বাটন সব সময় শুরু থেকে চালায়; কার্ডে আগের অবস্থান থেকে Resume এবং Refresh-এর সময় Playback Session সংরক্ষণ উন্নত করা হয়েছে।

## v2.0.319 (2026-12-14)

* আয়াত ডাবল-ট্যাপে সংরক্ষণ, পূর্ণ সূরা অডিও পেজে নিচের শ্যাডো এবং মোবাইল অডিও প্লেয়ারের উচ্চতা সামান্য বাড়ানো হয়েছে।

## v2.0.316 (2026-12-13)

* সহিহ মুসলিমের অধ্যায় তালিকা ও নাম ঠিক করা হয়েছে; যেসব হাদিস অধ্যায় খুলছিল না সেগুলো ঠিক করা হয়েছে।
* Android APK-তে ১১৪টি পূর্ণ সূরার অডিও Download/Quranix ফোল্ডারে ডাউনলোড করা যাবে; Download Manager-এ প্রতিটি সূরার অগ্রগতি, বাতিল ও মুছে ফেলার ব্যবস্থা যোগ হয়েছে।
* PWA-তে অডিও Cache Storage-এ অফলাইনের জন্য সংরক্ষিত হবে; ডাউনলোড করা সূরা সূরার তালিকা থেকেই চালানো যাবে এবং পাশে Downloaded আইকন দেখা যাবে।
* ১১৪টি পূর্ণ সূরার অডিও Download/Quranix ফোল্ডারে ডাউনলোড করা যাবে; Download Manager-এ প্রতিটি সূরার অগ্রগতি, বাতিল ও মুছে ফেলার ব্যবস্থা যোগ হয়েছে।
* ডাউনলোড করা সূরা সূরার তালিকা থেকেই অফলাইনে চালানো যাবে এবং পাশে Downloaded আইকন দেখা যাবে।

## v2.0.315 (2026-12-13)

* PDF viewer-এর লাইব্রেরি path ঠিক করা হয়েছে; PDF.js ও WASM ফাইল PWA-তে প্রথম ব্যবহারের পর অফলাইনে এবং Android bundle-এ পাওয়া যাবে।

## v2.0.314 (2026-12-13)

* PDF দেখার ফাইলগুলো প্রথমবার খোলার পর অফলাইনেও কাজ করবে।

## v2.0.313 (2026-12-13)

* কীবোর্ডে / চাপলে সার্চ খোলার শর্টকাট আবার কাজ করবে।
* ঈদুল আজহা থিম এখন লাল, আর ডিফল্ট থিমের রং একটু গাঢ় করে লেখা আরও স্পষ্ট করা হয়েছে।
* পুরোনো ব্রাউজারেও ইন্দোপাক মুসহাফ খুলবে।
* লোডিং স্ক্রিন কখনো ৬ সেকেন্ডের বেশি আটকে থাকবে না, আর EPUB খোলা না গেলে স্পষ্ট বার্তা দেখাবে।
* অফলাইনে প্রথমবারেই আইকন ও ফন্ট ঠিকমতো দেখানোর জন্য প্রয়োজনীয় ফাইল আগে থেকে সংরক্ষণ হবে।

## v2.0.311 (2026-12-13)

* আইকনগুলো আগের চেয়ে একটু মোটা ও স্পষ্ট করা হয়েছে।
* মুসহাফ পেজের উন্নয়ন করা হয়েছে।
* হাদিস সংকলন হালনাগাদ করা হয়েছে।

## v2.0.309 (2026-12-13)

* আজকের হাদিস এখন সব সংকলন থেকে পালা করে আসবে।
* নববী সংকলনের পুনরাবৃত্ত হাদিস সরানো হয়েছে।
* কুদসি, মাসনুন ও শামায়েল সংকলন হালনাগাদ করা হয়েছে।

## v2.0.308 (2026-12-12)

* পপআপের হ্যান্ডলারের অদৃশ্য টাচ এরিয়া ৬৪×৪৮ CSS px করা হয়েছে।
* হেডারের বাটন, ইনপুট ও লিংক বাদে পুরো হেডারের ফাঁকা অংশ ওপর-নিচে টেনে পপআপ বন্ধ করা যাবে।
* ডান-বাম ড্র্যাগ বন্ধ রাখা হয়েছে।

## v2.0.307 (2026-12-12)

* সব পপআপে ডান-বাম হ্যান্ডলার সরিয়ে ওপর/নিচের মাঝখানে একরূপ হ্যান্ডলার করা হয়েছে।
* নিচে বন্ধ, বাতিল বা সম্পন্ন করার নিয়ন্ত্রণ থাকলে নিচের হ্যান্ডলার দেখানো হবে না।
* Bottom Sheet, Picker ও জেলা নির্বাচনের প্যানেলে একই swipe-to-dismiss নিয়ম প্রয়োগ করা হয়েছে।

## v2.0.306 (2026-12-12)

* অ্যাপের ভেতরের পেজ থেকে ব্যাক করলে আগের স্ক্রিনে ফিরবে।
* হোম পেজে প্রথম ব্যাকে সতর্কবার্তা এবং ২ সেকেন্ডের মধ্যে দ্বিতীয় ব্যাকে Android অ্যাপ বন্ধ হবে।
* ব্যাক নেভিগেশনে ব্রাউজার হিস্ট্রি ও অ্যাপের নিজস্ব পেজ-হিস্ট্রি সমন্বয় করা হয়েছে।

## v2.0.305 (2026-12-12)

* এপ আপডেট আইকন ও মেনুর অবস্থান ঠিক করা হয়েছে; মেনুতে শুধু ভার্সন দেখাবে।
* আপডেটের পরিমাণ MB-তে বিস্তারিত আপডেট পপআপে দেখা যাবে।
* ব্যবহার নির্দেশিকার আইকন Material Symbols ফন্ট থেকে নেওয়া হয়েছে এবং ২০০ weight-এ দেখাবে।

## v2.0.304 (2026-12-12)

* আপডেট মেনু শুধু ইনস্টল করা PWA-তে দেখা যাবে; সাধারণ ব্রাউজার ও Android WebView-তে দেখাবে না।

## v2.0.303 (2026-12-12)

* সাধারণ ব্রাউজারে নতুন সংস্করণ স্বয়ংক্রিয়ভাবে ইনস্টল হবে; শুধু ম্যানিফেস্টে থাকা পরিবর্তিত ফাইল ডাউনলোড হবে।
* ইনস্টল করা PWA-তে আপডেট আগের মতো ব্যবহারকারীর অনুমতি নিয়ে হবে।
* সাধারণ ব্রাউজারে এপ আপডেট মেনু লুকানো থাকবে।

## v2.0.302 (2026-12-12)

* রিফ্রেশ ও ইন্টারনেট ফিরে এলে শুধু update.json পরীক্ষা হয়; সার্ভিস ওয়ার্কার স্ক্রিপ্ট নিজে থেকে পরীক্ষা করা হয় না।
* সার্ভিস ওয়ার্কার ও অ্যাপ ফাইল ডাউনলোড শুরু হয় কেবল ‘এখনই আপডেট করুন’ চাপলে।

## v2.0.301 (2026-12-12)

* সাধারণ রিফ্রেশে সার্ভিস ওয়ার্কার স্ক্রিপ্টের জোরপূর্বক আপডেট পরীক্ষা বন্ধ; শুধু update.json পরীক্ষা হয়।
* আপডেট বাটনে চাপলেই সার্ভিস ওয়ার্কার স্ক্রিপ্ট ও নির্দিষ্ট অ্যাপ ফাইল ডাউনলোড হয়।
