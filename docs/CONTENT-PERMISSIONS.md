# Content sources and permissions

**Last checked:** 2026-12-19 (repo `main`; source/license evidence snapshot)

এই তালিকায় শুধু repo-র প্রমাণ থেকে যা জানা যায় তা আছে। এটি আইনি ছাড়পত্র নয়।

**Status:** ✅ repo-তে license/প্রমাণ আছে · ⚠️ প্রমাণ অসম্পূর্ণ · ❌ আটকে আছে

## A. Quran ও হাদিস

| Content | Where | Source | Distribution | Status | Next action |
|---|---|---|---|---|---|
| আরবি Quran text | `data/quran-data.js` | alquran.cloud; live `quran-uthmani` comparison-এ 6,235 exact + 1 whitespace-only | bundled | ⚠️ | original import-এর exact edition/source chain নিশ্চিত করা; Tanzil হলে link ও attribution app-এ দেখানো (hash: `QURAN-DATA-PROVENANCE.md`) |
| বাংলা অনুবাদ (মুহিউদ্দীন খান) | `data/quran-data.js` | original source chain অনিশ্চিত; live `bn.bengali` comparison-এ 51 ayah mismatch; Tanzil-এর official catalogue-এ Muhiuddin Khan edition `bn.bengali` নামে তালিকাভুক্ত | bundled (repo, PWA, APK) | ❌ | Tanzil official terms: translations non-commercial only; অন্য website-এ redistribution নিষিদ্ধ, যদি না Tanzil Project-এর direct permission থাকে; commercial use-এ translator/publisher permission-ও দরকার। Quranix-এর জন্য written permission সংগ্রহ করুন, না হলে অনুমোদিত বিকল্প নিন। |
| বাংলা অনুবাদ (ডঃ আবু বকর যাকারিয়া) | online fetch | QuranEnc | শুধু online, bundled নয় | ⚠️ | QuranEnc-এর শর্ত (সূত্রসহ, বদল ছাড়া) UI-তে মেনে চলছে কিনা দেখা |
| তাফসির (ইবনে কাসীর, আহসানুল বায়ান, আবু বকর যাকারিয়া) | `data/tafsir-groups.js` (index), text online | spa5k/tafsir_api v1.2.3 (MIT) | text online | ⚠️ | MIT শুধু ওই repo-র; মূল তাফসির প্রকাশকের অনুমতির প্রমাণ নেই |
| হাদিস (ছয় কিতাব, ৩৪,৩২৯টি) | `data/hadith/` | Sunnah.com, HadithBD, Islamic Foundation (মিশ্র) | repo-তে আছে, APK-তে নেই | ⚠️ | record-wise উৎস জানা নেই; প্রতিটি উৎসের শর্ত দেখা |
| Topics ও word roots | `data/topics-data.js`, `data/dictionary-data.js` | Quranic Arabic Corpus, Morphology v0.4 | bundled | ✅ | `Quranic-Arabic-Corpus-NOTICE.txt` (GPL v3 = root `LICENSE`); অ্যাপে উৎস ও link আছে |

## B. Mushaf ও font

| Content | Where | Source | Status | Proof |
|---|---|---|---|---|
| Mushaf text (Indo-Pak, Madinah) | `data/mushaf-*.json` | DigitalKhatt (MIT) | ✅ | `docs/licence/DigitalKhatt-MIT-LICENSE.txt` |
| DigitalKhatt fonts (২টি) | `assets/fonts/` | DigitalKhatt (OFL) | ✅ | `DigitalKhatt-*-OFL.txt` |
| Noto Naskh Arabic | `assets/fonts/` | Google Fonts (OFL) | ✅ | `OFL-NotoNaskhArabic.txt` |
| Scheherazade New | `assets/fonts/` | SIL (OFL) | ✅ | `OFL-Scheherazade-New.txt` |
| Tiro Bangla | `assets/fonts/` | OFL | ✅ | `OFL-Tiro-Bangla.txt` |
| NooreHuda | `assets/fonts/noorehuda.ttf` | Noor-e-Hidayat (ওয়েবসাইটে "free", acknowledgement চায়) | ⚠️ | `NooreHuda-source-notice.txt` (লিখিত license নয়) |
| Amiri Quran | `assets/fonts/` | Amiri Quran Project Authors (OFL 1.1) | ✅ | `OFL-Amiri-Quran.txt` |
| Hind Siliguri | `assets/fonts/` | Indian Type Foundry (OFL 1.1) | ✅ | `OFL.txt` (এটি Hind Siliguri-র) |
| Noto Serif Bengali | `assets/fonts/` | Noto Project Authors (OFL 1.1) | ✅ | `OFL-NotoSerifBengali.txt` |
| Kalpurush | `assets/fonts/kalpurush.ttf` (মূল, অপরিবর্তিত TTF) | Tanbin Islam Siyam, OmicronLab (OFL 1.1, Reserved Font Name "Kalpurush") | ✅ | `OFL-Kalpurush.txt` |
| Material Symbols | `assets/fonts/` | Google (Apache-2.0) | ✅ | `LICENSE-Apache-2.0.txt` |
| islamic-icons (পূর্ণ upstream font) | `assets/fonts/islamic-icons.ttf` | Ramazan Erbasaran (BSD-2-Clause), কিছু আইকন Nureddin Haji-র Islamicons (MIT) | ✅ | `IslamicIcons-BSD-2-Clause.txt`, `Islamicons-MIT.txt`; উৎস: erbasaran/flutter_islamic_icons |
| QuranixIcons | `assets/fonts/quranix-icons.woff2` | Quranix (GPL-3.0); হাদিস ও কদর যাচাই বাকি; বিসমিল্লাহসহ কিছু glyph অন্যের | ⚠️ | `QuranixIcons.txt` |

## C. Audio ও ছবি

| Content | Where | Source | Distribution | Status | Next action |
|---|---|---|---|---|---|
| আয়াত তেলাওয়াত | runtime | everyayah.com | online stream/download | ⚠️ | শর্ত ও reciter-wise credit দেখা |
| বাংলা পূর্ণ সূরা অডিও (১১৪টি mp3, ~649 MB) | `audio/` | **অজানা।** মালিকের ফোন/storage থেকে এসেছে; ফাইলের ID3-তে artist, album, copyright কিছু নেই, শুধু একটি সাধারণ cover image (২০১৯) | repo-তে আছে (repo public হলে প্রকাশ্য), APK-তে নেই, app থেকে download হয় | ❌ | উৎস খুঁজে বের করা (নিচে দেখুন); না পেলে প্রকাশের আগে সরানো বা বদলানো |
| জেলা ও বিভাগের ছবি (৬৫টি webp, AI-generated) | `data/districts/` | মোটামুটি ৮০% Meta AI, বাকি Gemini; প্রম্পট Meta AI লিখে দিয়েছে (মালিকের বক্তব্য) | repo-তে ৬৫টিই আছে; বিভাগের fallback ও Android bundle/lazy cache-এ ৮টি, অন্য জেলার ছবি select করলে শুধু নির্বাচিত ছবিটি online load হয়; Android-এ bundled 8টির বাইরে public site URL ব্যবহৃত হয় | ⚠ | offline বা load fail হলে pattern থাকে, AI label থাকে না; label শুধু সফল load-এ; প্রতি ফাইলের tool, তারিখ ও prompt সংরক্ষণ করা হয়নি, chat মুছে ফেলা হয়েছে; AI terms যাচাই বাকি (`docs/AI-IMAGES.md`) |

## প্রথমে কোনটা

1. **বাংলা অনুবাদ (❌):** অনুমতি নিন বা বদলান। এটি public করার আগে ঠিক না করলে সবচেয়ে ঝুঁকিপূর্ণ।
2. **বাংলা অডিও (❌):** উৎস অজানা থাকলে অনুমতির প্রশ্নই ওঠে না। উৎস খুঁজুন; না পেলে প্রকাশের আগে সরান বা অনুমোদিত অডিও দিয়ে বদলান।
3. **বিভাগের ছবি:** AI tool-এর terms দেখা ও কোন ছবি কোন tool-এর তা লিখে রাখা (তুলনামূলক কম ঝুঁকি)।
4. **হাদিস ও তাফসির:** মূল প্রকাশকের শর্ত দেখুন।
5. **Font ও Corpus license:** ফাইল যোগ করা সহজ কাজ, তাড়াহুড়া নেই।

কোনো সারি ✅ করার আগে অনুমতির লেখা, link, তারিখ ও (ডেটার ক্ষেত্রে) upstream file-এর hash `docs/source/`-এ রাখুন।

বিস্তারিত: `source/QURAN-DATA-PROVENANCE.md`, `source/MUSHAF-SOURCES.md`, `source/quranix-report-updated.txt`।


## D. Tanzil-এর official Bengali translation terms — 2026-12-19

Tanzil-এর official Translations Repository-তে Bengali **মুহিউদ্দীন খান / Muhiuddin Khan** তালিকাভুক্ত; edition ID হলো `bn.bengali`। Official terms অনুযায়ী:

- অনুবাদগুলো non-commercial purpose-এ ব্যবহারের জন্য।
- Commercial use হলে translator বা publisher-এর প্রয়োজনীয় permission নিতে হবে।
- Tanzil-এর তালিকাভুক্ত অনুবাদ অন্য website-এ redistribute করা যাবে না, যদি না Tanzil Project সরাসরি অনুমতি দেয়।
- তিনটির বেশি অনুবাদ ব্যবহার করলে Tanzil translation repository-তে link দিতে হবে।

Sources: https://tanzil.net/trans/ (Muhiuddin Khan row and Terms of Use); https://tanzil.net/trans/log/bn.bengali (edition changelog); https://tanzil.net/docs/Translations_Resources (source collection overview).

**Quranix decision:** current bundled translation remains blocked for public redistribution until direct written permission is obtained from Tanzil Project and any necessary translator/publisher rights holder. A local/CI-only copy for internal comparison does not grant distribution rights. The `fawazahmed0/quran-api` mirror is derivative and not an independent verification source. No Quran text was changed in this audit.
