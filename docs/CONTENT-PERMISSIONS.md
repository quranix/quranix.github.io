# Content sources and permissions

**Last checked:** 2026-12-19 (repo `main`, v2.0.390)

এই তালিকায় শুধু repo-র প্রমাণ থেকে যা জানা যায় তা আছে। এটি আইনি ছাড়পত্র নয়।

**Status:** ✅ repo-তে license/প্রমাণ আছে · ⚠️ প্রমাণ অসম্পূর্ণ · ❌ আটকে আছে

## A. Quran ও হাদিস

| Content | Where | Source | Distribution | Status | Next action |
|---|---|---|---|---|---|
| আরবি Quran text | `quran-data.js` | alquran.cloud; live `quran-uthmani` comparison-এ 6,235 exact + 1 whitespace-only | bundled | ⚠️ | original import-এর exact edition/source chain নিশ্চিত করা; Tanzil হলে link ও attribution app-এ দেখানো (hash: `QURAN-DATA-PROVENANCE.md`) |
| বাংলা অনুবাদ (মুহিউদ্দীন খান) | `quran-data.js` | original source chain অনিশ্চিত; live `bn.bengali` comparison-এ 51 ayah mismatch ও অস্বাভাবিক Unicode code point | bundled (repo, PWA, APK) | ❌ | exact edition/source নিশ্চিত করুন; Tanzil-এর terms অনুযায়ী redistribution-এ লিখিত অনুমতি লাগে; অনুমতি নিন, নয়তো অনুবাদ বদলান |
| বাংলা অনুবাদ (ডঃ আবু বকর যাকারিয়া) | online fetch | QuranEnc | শুধু online, bundled নয় | ⚠️ | QuranEnc-এর শর্ত (সূত্রসহ, বদল ছাড়া) UI-তে মেনে চলছে কিনা দেখা |
| তাফসির (ইবনে কাসীর, আহসানুল বায়ান, আবু বকর যাকারিয়া) | `data/tafsir-groups.js` (index), text online | spa5k/tafsir_api v1.2.3 (MIT) | text online | ⚠️ | MIT শুধু ওই repo-র; মূল তাফসির প্রকাশকের অনুমতির প্রমাণ নেই |
| হাদিস (ছয় কিতাব, ৩৪,৩২৯টি) | `data/hadith/` | Sunnah.com, HadithBD, Islamic Foundation (মিশ্র) | repo-তে আছে, APK-তে নেই | ⚠️ | record-wise উৎস জানা নেই; প্রতিটি উৎসের শর্ত দেখা |
| Topics ও word roots | `data/topics-dictionary.js` | Quranic Arabic Corpus, Morphology v0.4 | bundled | ⚠️ | `docs/licence/`-এ license text নেই; corpus.quran.com-এর license যোগ করা |

## B. Mushaf ও font

| Content | Where | Source | Status | Proof |
|---|---|---|---|---|
| Mushaf text (Indo-Pak, Madinah) | `data/mushaf-*.json` | DigitalKhatt (MIT) | ✅ | `docs/licence/DigitalKhatt-MIT-LICENSE.txt` |
| DigitalKhatt fonts (২টি) | `fonts/` | DigitalKhatt (OFL) | ✅ | `DigitalKhatt-*-OFL.txt` |
| Noto Naskh Arabic | `fonts/` | Google Fonts (OFL) | ✅ | `OFL-NotoNaskhArabic.txt` |
| Scheherazade New | `fonts/` | SIL (OFL) | ✅ | `OFL-Scheherazade-New.txt` |
| Tiro Bangla | `fonts/` | OFL | ✅ | `OFL-Tiro-Bangla.txt` |
| NooreHuda | `fonts/noorehuda.ttf` | Noor-e-Hidayat (ওয়েবসাইটে "free", acknowledgement চায়) | ⚠️ | `NooreHuda-source-notice.txt` (লিখিত license নয়) |
| Amiri Quran | `fonts/` | — | ⚠️ | নির্দিষ্ট license ফাইল চিহ্নিত নেই (`OFL.txt` কি এটির, দেখুন) |
| Hind Siliguri, Noto Serif Bengali | `fonts/` | — | ⚠️ | নির্দিষ্ট license ফাইল চিহ্নিত নেই |
| Kalpurush | `fonts/kalpurush.woff2` | — | ⚠️ | license ফাইল নেই; উৎস ও শর্ত যাচাই করুন |
| Material Symbols, islamic-icons | `fonts/` | — | ⚠️ | Apache-2.0 ফাইল আছে, কোনটার জন্য তা চিহ্নিত নেই |

## C. Audio ও ছবি

| Content | Where | Source | Distribution | Status | Next action |
|---|---|---|---|---|---|
| আয়াত তেলাওয়াত | runtime | everyayah.com | online stream/download | ⚠️ | শর্ত ও reciter-wise credit দেখা |
| বাংলা পূর্ণ সূরা অডিও (১১৪টি mp3, ~649 MB) | `audio/` | **অজানা।** মালিকের ফোন/storage থেকে এসেছে; ফাইলের ID3-তে artist, album, copyright কিছু নেই, শুধু একটি সাধারণ cover image (২০১৯) | repo-তে আছে (repo public হলে প্রকাশ্য), APK-তে নেই, app থেকে download হয় | ❌ | উৎস খুঁজে বের করা (নিচে দেখুন); না পেলে প্রকাশের আগে সরানো বা বদলানো |
| জেলার ছবি (৬৫টি webp, AI-generated) | `data/districts/` | Meta AI ও Gemini দিয়ে তৈরি (মালিকের বক্তব্য) | repo-তে আছে, APK-তে নেই | ⚠️ | কোন ছবি কোন tool-এর, তারিখ ও prompt লিখে রাখা; দুই tool-এর বর্তমান terms-এ output ব্যবহারের শর্ত দেখা; app-এ "AI-generated" লেখা |

## প্রথমে কোনটা

1. **বাংলা অনুবাদ (❌):** অনুমতি নিন বা বদলান। এটি public করার আগে ঠিক না করলে সবচেয়ে ঝুঁকিপূর্ণ।
2. **বাংলা অডিও (❌):** উৎস অজানা থাকলে অনুমতির প্রশ্নই ওঠে না। উৎস খুঁজুন; না পেলে প্রকাশের আগে সরান বা অনুমোদিত অডিও দিয়ে বদলান।
3. **জেলার ছবি:** AI tool-এর terms দেখা ও কোন ছবি কোন tool-এর তা লিখে রাখা (তুলনামূলক কম ঝুঁকি)।
4. **হাদিস ও তাফসির:** মূল প্রকাশকের শর্ত দেখুন।
5. **Font ও Corpus license:** ফাইল যোগ করা সহজ কাজ, তাড়াহুড়া নেই।

কোনো সারি ✅ করার আগে অনুমতির লেখা, link, তারিখ ও (ডেটার ক্ষেত্রে) upstream file-এর hash `docs/source/`-এ রাখুন।

বিস্তারিত: `QURAN-DATA-PROVENANCE.md`, `MUSHAF-SOURCES.md`, `quranix-report-updated.txt`।
