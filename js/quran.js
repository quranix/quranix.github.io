/**
 * ===========================================================================
 * Quranix | বাংলা কুরআন - Quran Layer
 * ===========================================================================
 * @file         quran.js
 * @project      Quranix PWA
 * @description  Merged Quran reader layer: cards + pages
 *
 * WHAT IT IS:
 *   Main Quran UI layer. Home screen, surah list, reader, audio, offline audio,
 *   99 names, notes, bookmarks, topics & dictionary screens.
 *   (Hadith code lives in hadith.js; only the shared translation/copy sheet stays here.)
 *   Contains buildAsmaCard, ayahCard, renderHome, openSurah, openJuz etc.
 *   Pure global scope, no module export. Used by apps.js.
 *
 * MERGED FROM (old file names; line counts are not kept here because they go stale):
 *   1. quran-cards.js  | buildAsmaCard, asmaToday, ayahCard
 *   2. quran-pages.js  | renderHome, qxListView, openSurah, openJuz
 *
 * LOAD ORDER:
 *   MUST: cards -> pages. pages uses functions from cards.
 *   Full app order: quran-data.js, data/topics-dictionary.js, data/district.js,
 *                   js/quran.js, data/hadith.js, js/core.js, js/apps.js
 *   LOADS AFTER: quran-data.js, data/topics-dictionary.js, data/district.js
 *   LOADS BEFORE: hadith.js, core.js, apps.js (apps.js uses many names from this file)
 *
 * EDIT RULES:
 *   1. Keep the code formatted and readable. Do not minify.
 *   2. Change a function where it is. Do not keep old and add new with same name.
 *   3. Before you rename a function or window.* name, search js/apps.js too.
 *   4. Put big new data lists in data/ folder, not here.
 *   5. After any change, raise CACHE number in sw.js (v2.0.210 -> v2.0.211).
 *
 * SECTION INDEX (search: "[NAME] start"):
 *   [CARD: Asma of the Day] | [PAGE: Asma ul Husna] | [PAGE: Asma Detail]
 *   [CUSTOM-COPY + HADITH-TRANSLATION]  (Hadith sections are now in hadith.js)
 *   [SHEET: Ayah Note Editor] | [CARD: Reading Goal] | [MENU: Quick Jump]
 *   [CARD: Ayah of the Day] | [SHEET: Tafseer] | [TABS: Quran tab bar]
 *   [ROUTER: renderHome] | [PAGE: Topics] | [PAGE: Dictionary] | [PAGE: Dictionary List/Detail]
 *   [PAGE: Topic Detail] | [PAGE: Quran Home] | [SHEET: Today]
 *   [READER: Reading Mode] | [PAGE: Reader shell] | [WAKE-LOCK] | [PAGE: Surah Reader] | [PAGE: Juz Reader]
 *   [DOWNLOAD-MANAGER: IndexedDB, package store, audio/content downloads, popup]
 *
 * CONSEQUENCE:
 *   No duplicate function names (verified). cards defines buildAsmaCard used by pages' renderHome.
 *   If reversed, renderHome will be undefined. Size: 3379 lines, ~233KB.
 *
 * @version      v2.0.220-merged (tafsir restored + gap updates)
 * ===========================================================================
 */

/* ===========================================================================
 * [QURAN-CARDS] start
 * File: js/quran-cards.js | 2359 lines
 * =========================================================================== */

/* js/quran-cards.js - PART 2/3 of original quran.js
   WHAT IT IS: Cards, Sheets, Menus, Audio Engine, Helpers (ayahCard, toBn, lsGet, cache, etc)
   ORIGINAL: js/quran.js (lines 1273-3354)
   LOADS AFTER: js/quran-core.js
   LOADS BEFORE: js/quran-pages.js, js/apps.js
   DEPENDS ON: window.SURAH_META, quran-data.js, offline DBs from core
*/


/* ===== ৯৯ নাম ===== */

var ASMA_DATA=[["الله", "আল্লাহ", "একমাত্র উপাস্য", "১:১", "সব নামের মূল। সূরা ফাতিহায় আল্লাহ নাম দিয়েই শুরু।"], ["الرَّحْمَنُ", "আর-রহমান", "পরম করুণাময়", "৫৫:১", "যাঁর দয়া সব সৃষ্টিকে ঘিরে আছে। সূরা আর-রহমানের শুরু।"], ["الرَّحِيمُ", "আর-রহিম", "অতি দয়ালু", "১:১", "মুমিনদের প্রতি বিশেষ দয়ালু। ফাতিহার প্রতিটি রাকাতে পড়ি।"], ["الْمَلِكُ", "আল-মালিক", "সার্বভৌম অধিপতি", "৫৯:২৩", "সব রাজত্বের মালিক একমাত্র তিনি।"], ["الْقُدُّوسُ", "আল-কুদ্দুস", "পরম পবিত্র", "৫৯:২৩", "সব দোষ-ত্রুটি থেকে পবিত্র।"], ["السَّلَامُ", "আস-সালাম", "শান্তির উৎস", "৫৯:২৩", "যাঁর থেকে সব শান্তি ও নিরাপত্তা আসে।"], ["الْمُؤْمِنُ", "আল-মুমিন", "নিরাপত্তাদানকারী", "৫৯:২৩", "বান্দাকে ভয় থেকে নিরাপত্তা দেন।"], ["الْمُهَيْمِنُ", "আল-মুহাইমিন", "সবকিছুর তত্ত্বাবধায়ক", "৫৯:২৩", "সবকিছু দেখেন, রক্ষা করেন, নিয়ন্ত্রণ করেন।"], ["الْعَزِيزُ", "আল-আজিজ", "পরাক্রমশালী", "৫৯:২৩", "যাঁকে কেউ পরাজিত করতে পারে না।"], ["الْجَبَّارُ", "আল-জাব্বার", "প্রতাপশালী", "৫৯:২৩", "অহংকারীদের দমনকারী, ভাঙা হৃদয় জোড়া লাগান।"], ["الْمُتَكَبِّرُ", "আল-মুতাকাব্বির", "মহিমান্বিত", "৫৯:২৩", "বড়ত্ব শুধু তাঁরই শোভা পায়।"], ["الْخَالِقُ", "আল-খালিক", "সৃষ্টিকর্তা", "৫৯:২৪", "সবকিছু শূন্য থেকে সৃষ্টি করেছেন।"], ["الْبَارِئُ", "আল-বারি", "নিখুঁত সৃষ্টিকারী", "৫৯:২৪", "কোনো নমুনা ছাড়াই সৃষ্টি করেন।"], ["الْمُصَوِّرُ", "আল-মুসাওয়ির", "আকৃতিদানকারী", "৫৯:২৪", "প্রত্যেককে আলাদা আকৃতি দিয়েছেন।"], ["الْغَفَّارُ", "আল-গাফফার", "বারবার ক্ষমাকারী", "৩৮:৬৬", "যতবারই ফিরে আসো, ক্ষমা করেন।"], ["الْقَهَّارُ", "আল-কাহহার", "সবার উপর বিজয়ী", "৩৮:৬৫", "সবকিছু তাঁর ক্ষমতার অধীন।"], ["الْوَهَّابُ", "আল-ওয়াহহাব", "অফুরন্ত দানকারী", "৩:৮", "চাওয়া ছাড়াও দান করেন, বিনিময় চান না।"], ["الرَّزَّاقُ", "আর-রজ্জাক", "রিজিকদাতা", "৫১:৫৮", "সবার রিজিক তাঁর হাতে।"], ["الْفَتَّاحُ", "আল-ফাত্তাহ", "বিজয় ও সমাধানদানকারী", "৩৪:২৬", "বন্ধ দরজা খুলে দেন, ফয়সালা করেন।"], ["الْعَلِيمُ", "আল-আলিম", "সর্বজ্ঞ", "২:২৯", "প্রকাশ্য-গোপন সব জানেন।"], ["الْقَابِضُ", "আল-কাবিদ", "সংকোচনকারী", "২:২৪৫", "রিজিক ও জীবন সংকুচিত করেন হিকমত অনুযায়ী।"], ["الْبَاسِطُ", "আল-বাসিত", "প্রসারিতকারী", "২:২৪৫", "রিজিক ও বরকত প্রশস্ত করেন।"], ["الْخَافِضُ", "আল-খাফিদ", "নতকারী", "৫৬:৩", "অহংকারীকে নত করেন।"], ["الرَّافِعُ", "আর-রাফি", "উন্নতকারী", "৫৮:১১", "বিনয়ীদের মর্যাদা বাড়িয়ে দেন।"], ["الْمُعِزُّ", "আল-মুইজ্জ", "সম্মানদানকারী", "৩:২৬", "যাকে চান সম্মান দেন।"], ["الْمُذِلُّ", "আল-মুযিল্ল", "অপমানকারী", "৩:২৬", "যাকে চান অপমান করেন — সবই ন্যায়।"], ["السَّمِيعُ", "আস-সামি", "সর্বশ্রোতা", "২:১২৭", "ফিসফিস দোয়াও শোনেন।"], ["الْبَصِيرُ", "আল-বাসির", "সর্বদ্রষ্টা", "২:১১০", "চোখের পলকও তাঁর অগোচর নয়।"], ["الْحَكَمُ", "আল-হাকাম", "ন্যায়বিচারক", "২২:৬৯", "কিয়ামতে চূড়ান্ত ফয়সালা করবেন।"], ["الْعَدْلُ", "আল-আদল", "পরম ন্যায়পরায়ণ", "৬:১১৫", "তাঁর বিচারে বিন্দুমাত্র জুলুম নেই।"], ["اللَّطِيفُ", "আল-লতিফ", "সূক্ষ্মদর্শী, কোমল", "২২:৬৩", "সূক্ষ্ম উপায়ে বান্দার উপকার করেন।"], ["الْخَبِيرُ", "আল-খাবির", "সব খবর রাখেন", "৬:১৮", "ভেতরের খবরও জানেন।"], ["الْحَلِيمُ", "আল-হালিম", "পরম সহনশীল", "২:২২৫", "পাপের পরও সাথে সাথে শাস্তি দেন না।"], ["الْعَظِيمُ", "আল-আজিম", "মহান", "২:২৫৫", "আয়াতুল কুরসিতে এই নাম এসেছে।"], ["الْغَفُورُ", "আল-গাফুর", "ক্ষমাশীল", "২:১৭৩", "তওবা করলেই ক্ষমা করেন।"], ["الشَّكُورُ", "আশ-শাকুর", "কৃতজ্ঞতা গ্রহণকারী", "৩৫:৩০", "ছোট আমলকেও বড় প্রতিদান দেন।"], ["الْعَلِيُّ", "আল-আলিয়্য", "সুমহান", "৪:৩৪", "সবার ঊর্ধ্বে, সবচেয়ে উঁচু।"], ["الْكَبِيرُ", "আল-কাবির", "সুমহান, বড়", "২২:৬২", "তাঁর চেয়ে বড় কেউ নেই।"], ["الْحَفِيظُ", "আল-হাফিজ", "রক্ষাকারী", "১১:৫৭", "বান্দাকে সব বিপদ থেকে রক্ষা করেন।"], ["الْمُقِيتُ", "আল-মুকিত", "সবার খাদ্য ও শক্তিদাতা", "৪:৮৫", "সবার প্রয়োজন মেটান।"], ["الْحَسِيبُ", "আল-হাসিব", "হিসাব গ্রহণকারী", "৪:৬", "প্রতিটি কাজের হিসাব নেবেন।"], ["الْجَلِيلُ", "আল-জালিল", "মহিমান্বিত", "৫৫:২৭", "মর্যাদা ও মহিমার অধিকারী।"], ["الْكَرِيمُ", "আল-কারিম", "পরম দয়ালু, সম্মানিত", "২৭:৪০", "দানেও সম্মানিত, ক্ষমায়ও।"], ["الرَّقِيبُ", "আর-রকিব", "পর্যবেক্ষণকারী", "৪:১", "সবসময় তোমাকে দেখছেন।"], ["الْمُجِيبُ", "আল-মুজিব", "দোয়া কবুলকারী", "১১:৬১", "ডাকলেই সাড়া দেন।"], ["الْوَاسِعُ", "আল-ওয়াসি", "সবকিছু পরিবেষ্টনকারী", "২:১১৫", "তাঁর দয়া ও জ্ঞান সীমাহীন।"], ["الْحَكِيمُ", "আল-হাকিম", "প্রজ্ঞাময়", "৩১:২৭", "প্রতিটি সিদ্ধান্তে হিকমত আছে।"], ["الْوَدُودُ", "আল-ওয়াদুদ", "অতি স্নেহময়", "১১:৯০", "বান্দাকে গভীরভাবে ভালোবাসেন।"], ["الْمَجِيدُ", "আল-মাজিদ", "মহা সম্মানিত", "১১:৭৩", "সম্মান ও মর্যাদায় পরিপূর্ণ।"], ["الْبَاعِثُ", "আল-বায়িস", "পুনরুত্থানকারী", "২২:৭", "মৃতদের আবার জীবিত করবেন।"], ["الشَّهِيدُ", "আশ-শাহিদ", "সাক্ষী", "৪:৭৯", "সবকিছুর সাক্ষী তিনি।"], ["الْحَقُّ", "আল-হাক্ক", "চিরন্তন সত্য", "২২:৬", "তিনিই একমাত্র সত্য।"], ["الْوَكِيلُ", "আল-ওয়াকিল", "কর্মবিধায়ক", "৩:১৭৩", "তাঁর উপর ভরসা করাই যথেষ্ট।"], ["الْقَوِيُّ", "আল-কাওয়িয়্য", "মহাশক্তিশালী", "১১:৬৬", "তাঁর শক্তির কোনো সীমা নেই।"], ["الْمَتِينُ", "আল-মাতিন", "সুদৃঢ়", "৫১:৫৮", "তাঁর শক্তি কখনো কমে না।"], ["الْوَلِيُّ", "আল-ওয়ালিয়্য", "অভিভাবক, বন্ধু", "২:২৫৭", "মুমিনদের অভিভাবক তিনি।"], ["الْحَمِيدُ", "আল-হামিদ", "প্রশংসিত", "১১:৭৩", "সব প্রশংসা তাঁরই।"], ["الْمُحْصِي", "আল-মুহসি", "সবকিছু গণনাকারী", "৭৮:২৯", "কিছুই তাঁর গণনার বাইরে নয়।"], ["الْمُبْدِئُ", "আল-মুবদি", "প্রথম সৃষ্টিকারী", "৩০:২৭", "সৃষ্টির শুরু তাঁর হাতে।"], ["الْمُعِيدُ", "আল-মুয়িদ", "পুনরায় সৃষ্টিকারী", "৩০:২৭", "আবার ফিরিয়ে আনবেন।"], ["الْمُحْيِي", "আল-মুহয়ি", "জীবনদানকারী", "৩০:৫০", "মৃত জমিনকেও জীবিত করেন।"], ["الْمُمِيتُ", "আল-মুমিত", "মৃত্যুদানকারী", "৩:১৫৬", "জীবন-মৃত্যু তাঁর হাতে।"], ["الْحَيُّ", "আল-হায়্য", "চিরঞ্জীব", "২:২৫৫", "আয়াতুল কুরসির নাম — কখনো মরেন না।"], ["الْقَيُّومُ", "আল-কাইয়্যুম", "সবকিছুর ধারক", "২:২৫৫", "সবকিছু তাঁর উপর নির্ভরশীল।"], ["الْوَاجِدُ", "আল-ওয়াজিদ", "সবকিছু পাওয়া যায় যাঁর কাছে", "৩৮:৩৭", "কোনো কিছুর অভাব নেই তাঁর।"], ["الْمَاجِدُ", "আল-মাজিদ", "মহা মর্যাদাবান", "৮৫:১৫", "আরশের মালিক, মর্যাদাবান।"], ["الْوَاحِدُ", "আল-ওয়াহিদ", "একক", "১৩:১৬", "তিনি এক, তাঁর কোনো শরিক নেই।"], ["الصَّمَدُ", "আস-সামাদ", "অমুখাপেক্ষী", "১১২:২", "সবাই তাঁর মুখাপেক্ষী, তিনি কারো নন।"], ["الْقَادِرُ", "আল-কাদির", "সর্বশক্তিমান", "৬:৬৫", "সবকিছু করতে সক্ষম।"], ["الْمُقْتَدِرُ", "আল-মুকতাদির", "পূর্ণ ক্ষমতাবান", "৫৪:৫৫", "তাঁর ক্ষমতা পরিপূর্ণ।"], ["الْمُقَدِّمُ", "আল-মুকাদ্দিম", "অগ্রবর্তীকারী", "১৬:৬১", "যাকে চান আগে আনেন।"], ["الْمُؤَخِّرُ", "আল-মুআখখির", "পশ্চাৎবর্তীকারী", "৭১:৪", "যাকে চান পিছিয়ে দেন।"], ["الْأَوَّلُ", "আল-আউয়াল", "প্রথম", "৫৭:৩", "সবকিছুর আগে ছিলেন।"], ["الْآخِرُ", "আল-আখির", "শেষ", "৫৭:৩", "সবকিছুর পরেও থাকবেন।"], ["الظَّاهِرُ", "আজ-জাহির", "প্রকাশ্য", "৫৭:৩", "নিদর্শনে প্রকাশ্য।"], ["الْبَاطِنُ", "আল-বাতিন", "গোপন", "৫৭:৩", "গোপন রহস্য জানেন।"], ["الْوَالِي", "আল-ওয়ালি", "পরিচালক", "১৩:১১", "সবকিছুর পরিচালনা করেন।"], ["الْمُتَعَالِي", "আল-মুতাআলি", "সবার ঊর্ধ্বে", "১৩:৯", "সব ত্রুটির ঊর্ধ্বে।"], ["الْبَرُّ", "আল-বার্র", "পরম কল্যাণকারী", "৫২:২৮", "বান্দার প্রতি দয়ায় ভরা।"], ["التَّوَّابُ", "আত-তাওয়াব", "তওবা কবুলকারী", "২:৩৭", "বারবার তওবা কবুল করেন।"], ["الْمُنْتَقِمُ", "আল-মুনতাকিম", "প্রতিশোধ গ্রহণকারী", "৩২:২২", "জালিমদের শাস্তি দেন।"], ["الْعَفُوُّ", "আল-আফুও", "ক্ষমাকারী, মুছে দেন", "৪:৯৯", "পাপ পুরো মুছে দেন।"], ["الرَّؤُوفُ", "আর-রাউফ", "পরম স্নেহশীল", "৯:১১৭", "বান্দার প্রতি দয়ায় ভরা।"], ["مَالِكُ الْمُلْكِ", "মালিকুল মুলক", "রাজত্বের মালিক", "৩:২৬", "রাজত্ব দেন, কেড়ে নেন।"], ["ذُو الْجَلَالِ وَالْإِكْرَامِ", "যুল-জালালি ওয়াল-ইকরাম", "মহিমা ও সম্মানের অধিকারী", "৫৫:২৭", "সূরা আর-রহমানে বারবার এসেছে।"], ["الْمُقْسِطُ", "আল-মুকসিত", "ন্যায় প্রতিষ্ঠাকারী", "৭:২৯", "সবাইকে ন্যায় দেন।"], ["الْجَامِعُ", "আল-জামি", "একত্রকারী", "৩:৯", "কিয়ামতে সবাইকে জমা করবেন।"], ["الْغَنِيُّ", "আল-গানিয়্য", "অমুখাপেক্ষী", "৩৫:১৫", "তাঁর কিছুই লাগে না।"], ["الْمُغْنِي", "আল-মুগনি", "অভাব দূরকারী", "৯৩:৮", "অভাবীকে ধনী করেন।"], ["الْمَانِعُ", "আল-মানি", "বাধাদানকারী", "৬৭:২১", "যা দিতে চান না, কেউ দিতে পারে না।"], ["الضَّارُّ", "আদ-দার্র", "ক্ষতির মালিক", "৬:১৭", "ক্ষতিও তাঁর হুকুমে হয়।"], ["النَّافِعُ", "আন-নাফি", "উপকারকারী", "৬:১৭", "উপকারও তাঁর হাতেই।"], ["النُّورُ", "আন-নূর", "আলো", "২৪:৩৫", "আসমান-জমিনের আলো। সূরা নূর।"], ["الْهَادِي", "আল-হাদি", "পথপ্রদর্শক", "২৫:৩১", "সঠিক পথ দেখান।"], ["الْبَدِيعُ", "আল-বাদি", "অতুলনীয় স্রষ্টা", "২:১১৭", "যেমন আগে কেউ বানায়নি।"], ["الْبَاقِي", "আল-বাকি", "চিরস্থায়ী", "৫৫:২৭", "সব ধ্বংস হবে, তিনি থাকবেন।"], ["الْوَارِثُ", "আল-ওয়ারিস", "উত্তরাধিকারী", "১৫:২৩", "সবকিছুর শেষ মালিক।"], ["الرَّشِيدُ", "আর-রশিদ", "সঠিক পথ দেখানেওয়ালা", "১১:৮৭", "ভুল পথে যেতে দেন না।"], ["الصَّبُورُ", "আস-সাবুর", "পরম ধৈর্যশীল", "২:১৫৩", "বান্দার ভুলেও সাথে সাথে ধরেন না।"]];
function asmaToday(){var d=new Date();return ASMA_DATA[(d.getDate()-1)%99];}
// [CARD: Asma of the Day] start
function buildAsmaCard(){var t=asmaToday();var idx=ASMA_DATA.indexOf(t);var box=document.createElement('div');box.className='khatam-card';box.innerHTML='<div class="khatam-row"><b>{{i_asma}} আজকের নাম</b><span>'+(typeof toBn==='function'?toBn(idx+1):idx+1)+' / ৯৯</span></div><div style="text-align:center"><div style="font-family:var(--qx-font-arabic);font-size:30px;color:var(--qx-main-color)">'+t[0]+'</div><b>'+t[1]+' — '+t[2]+'</b><div class="trk-mini">'+t[4]+'</div></div><div class="khatam-row"><span style="color:var(--qx-main-color);font-weight:700">৯৯ নাম দেখো {{chevron_right}}</span><span>সূরা '+t[3]+'</span></div>';box.onclick=function(){if(typeof setMode==='function')setMode('asma');};return box;}
// [CARD: Asma of the Day] end
// [PAGE: Asma ul Husna] start
function renderAsma(){
  if(typeof showOther==='function') showOther('{{i_asma}} আসমাউল হুসনা');
  const appEl=document.getElementById('app');
  var favs={};try{favs=JSON.parse(localStorage.getItem('quranix_asma_fav')||'{}');}catch(e){}
  var counts={};try{counts=JSON.parse(localStorage.getItem('quranix_asma_count')||'{}');}catch(e){}

  var search=document.createElement('input');
  search.type='search';
  search.className='qx-page-header-search';
  search.placeholder='৯৯ নাম, অর্থ বা ব্যাখ্যা খুঁজুন…';
  search.setAttribute('aria-label','আল্লাহর নাম, অর্থ বা ব্যাখ্যা খুঁজুন');

  var activeField='all';
  var categoryButtons=[];
  var categoryNav=document.createElement('div');
  categoryNav.className='qx-page-header-categories';
  categoryNav.setAttribute('aria-label','কোন তথ্যের মধ্যে খুঁজবেন');
  function addField(key,label){
    var button=document.createElement('button');
    button.type='button';
    button.className='qx-page-category'+(key===activeField?' on':'');
    button.textContent=label;
    button.setAttribute('aria-pressed',key===activeField?'true':'false');
    button.onclick=function(){
      activeField=key;
      categoryButtons.forEach(function(entry){
        var on=entry.key===key;
        entry.button.classList.toggle('on',on);
        entry.button.setAttribute('aria-pressed',on?'true':'false');
      });
      draw(search.value);
    };
    categoryNav.appendChild(button);
    categoryButtons.push({key:key,button:button});
  }
  addField('all','সব');
  addField('name','নাম');
  addField('meaning','অর্থ');
  addField('explanation','ব্যাখ্যা');

  var t=asmaToday();
  var top=document.createElement('div');
  top.className='asma-top';
  top.innerHTML='<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><small>{{i_asma}} আজকের নাম · '+(ASMA_DATA.indexOf(t)+1)+' / ৯৯</small><span class="asma-arrow ms">chevron_right</span></div><div class="ar">'+t[0]+'</div><b>'+t[1]+' — '+t[2]+'</b><div><small>রেফারেন্স: সূরা '+t[3]+' · '+t[4]+'</small></div>';
  top.onclick=function(){openAsmaDetail(ASMA_DATA.indexOf(t));};
  appEl.appendChild(top);

  var info=document.createElement('div');
  info.className='trk-mini';
  info.style.textAlign='center';
  info.textContent='৯৯টি নাম মুখস্থ করো, প্রতিটা নামে ট্যাপ করে অর্থ + কুরআনের রেফারেন্স দেখো। {{star:f}} প্রিয় করো, {{i_tasbih}} জিকির করো।';
  appEl.appendChild(info);

  // Search and filters stay within the page content; 99 Names has no dedicated header bar.
  var toolbar=document.createElement('div');
  toolbar.className='trk-cat';
  toolbar.appendChild(search);
  toolbar.appendChild(categoryNav);
  appEl.appendChild(toolbar);

  var grid=document.createElement('div');
  grid.className='asma-grid';
  appEl.appendChild(grid);

  function draw(filter){
    grid.innerHTML='';
    var term=String(filter||'').trim().toLocaleLowerCase();
    ASMA_DATA.forEach(function(item,i){
      var nameText=(item[1]+' '+item[0]).toLocaleLowerCase();
      var meaningText=String(item[2]||'').toLocaleLowerCase();
      var explanationText=String(item[4]||'').toLocaleLowerCase();
      var hay=activeField==='name'?nameText:
        activeField==='meaning'?meaningText:
        activeField==='explanation'?explanationText:
        nameText+' '+meaningText+' '+explanationText;
      if(term&&hay.indexOf(term)<0)return;
      var card=document.createElement('div');
      card.className='asma-card'+(favs[i]?' fav':'');
      card.innerHTML='<div class="ar">'+item[0]+'</div><b>'+(typeof toBn==='function'?toBn(i+1):i+1)+'. '+item[1]+'</b><small>'+item[2]+'</small><div class="trk-mini">সূরা '+item[3]+(counts[i]?' · {{i_tasbih}} '+counts[i]+' বার':'')+'</div>';
      card.onclick=function(){openAsmaDetail(i);};
      grid.appendChild(card);
    });
    if(!grid.children.length)grid.textContent='এই অনুসন্ধানে কোনো নাম পাওয়া যায়নি।';
  }
  search.oninput=function(){draw(search.value);};
  draw('');
}
// [PAGE: Asma ul Husna] end
// [PAGE: Asma Detail] start
function openAsmaDetail(idx){var item=ASMA_DATA[idx];var favs={};try{favs=JSON.parse(localStorage.getItem('quranix_asma_fav')||'{}');}catch(e){}var counts={};try{counts=JSON.parse(localStorage.getItem('quranix_asma_count')||'{}');}catch(e){}var ov=document.createElement('div');ov.className='ac-ov';ov.style.zIndex='130';var box=document.createElement('div');box.className='ac-box';box.innerHTML='<div class="ac-head"><span>'+(typeof toBn==='function'?toBn(idx+1):idx+1)+' / ৯৯ — '+item[1]+'</span><button id="asmaX">{{close}}</button></div><div class="qx-asma-hero"><div class="qx-asma-bn"><b>'+item[1]+'</b><span>'+item[2]+'</span></div><div class="qx-asma-div" aria-hidden="true"></div><div class="qx-asma-ar" lang="ar" dir="rtl">'+item[0]+'</div></div><div class="trk-cat" style="margin:12px 0 0"><b>{{menu_book}} সংক্ষিপ্ত পরিচয়</b><div style="margin-top:6px;line-height:1.7">'+item[4]+'</div><div class="trk-mini" style="margin-top:8px">{{auto_stories}} কুরআন রেফারেন্স: <b>সূরা '+item[3]+'</b> — এই নামটি এই সূরায় এসেছে।</div></div><div class="ac-row"><button class="ac-btn ghost" id="asmaFav">'+(favs[idx]?'{{star:f}} প্রিয় থেকে সরাও':'{{star}} প্রিয় করো')+'</button><button class="ac-btn" id="asmaTasbih">{{i_tasbih}} জিকির +১ (<span id="asmaCnt">'+(counts[idx]||0)+'</span>)</button></div><div class="ac-row"><button class="ac-btn ghost" id="asmaPrev">{{chevron_left}} আগের নাম</button><button class="ac-btn ghost" id="asmaNext">পরের নাম {{chevron_right}}</button></div><div class="ac-row"><button class="ac-btn" id="asmaShare">{{share}} এই নাম শেয়ার করো</button></div>';ov.appendChild(box);document.body.appendChild(ov);var close=function(){ov.remove();if(typeof mode!=='undefined'&&mode==='asma')renderAsma();};box.querySelector('#asmaX').onclick=close;ov.onclick=function(e){if(e.target===ov)close();};box.querySelector('#asmaFav').onclick=function(){if(favs[idx])delete favs[idx];else favs[idx]=1;localStorage.setItem('quranix_asma_fav',JSON.stringify(favs));this.textContent=favs[idx]?'{{star:f}} প্রিয় থেকে সরাও':'{{star}} প্রিয় করো';};box.querySelector('#asmaTasbih').onclick=function(){counts[idx]=(counts[idx]||0)+1;localStorage.setItem('quranix_asma_count',JSON.stringify(counts));box.querySelector('#asmaCnt').textContent=counts[idx];};box.querySelector('#asmaPrev').onclick=function(){ov.remove();openAsmaDetail((idx+98)%99);};box.querySelector('#asmaNext').onclick=function(){ov.remove();openAsmaDetail((idx+1)%99);};box.querySelector('#asmaShare').onclick=async function(){var text=''+item[1]+' — '+item[2]+'\n'+item[4]+'\nরেফারেন্স: সূরা '+item[3]+'\n— Quranix · আসমাউল হুসনা';await shareTextOrCopy(text,item[1],'শেয়ার করা যায়নি, টেক্সট কপি করা হয়েছে!');};}
// [PAGE: Asma Detail] end
window.renderAsma=renderAsma;window.buildAsmaCard=buildAsmaCard;window.openAsmaDetail=openAsmaDetail;


/* ===== হাদিস =====
   হাদিসের কোড (HADITH_DATA, কার্ড, পেজ, বুকমার্ক, পড়া-ট্র্যাকার) hadith.js-এ সরানো হয়েছে।
   অনুবাদ সেটিংস ও কাস্টম কপি sheet নিচের [CUSTOM-COPY + HADITH-TRANSLATION] ব্লকে (আয়াত কার্ডও ব্যবহার করে) আছে। */

// [CUSTOM-COPY + HADITH-TRANSLATION] start
window.qxCustomCopySheet = function(data, mode, onDone){
  data = data || {};
  mode = mode || "copy";
  var visibility = mode === "visibility";
  var key = visibility ? "qx_hadith_display_opts" : "qx_custom_copy_opts";
  var defaults = visibility ? {ar:true,bn:true,en:true} : {title:true,ar:true,bn:true,en:false,ref:true};
  var opts = Object.assign({}, defaults);
  try{
    var saved = JSON.parse(localStorage.getItem(key) || "null");
    if(saved && typeof saved === "object") Object.keys(defaults).forEach(function(k){ if(typeof saved[k] === "boolean") opts[k] = saved[k]; });
  }catch(e){}
  if(visibility && !opts.ar && !opts.bn && !opts.en) opts.bn = true;
  var old = document.getElementById("qxCustomCopySheet"); if(old) old.remove();
  var ov = document.createElement("div"); ov.id = "qxCustomCopySheet"; ov.className = "qx-custom-copy-overlay";
  var box = document.createElement("div"); box.className = "qx-custom-copy-box";
  box.onclick = function(e){ e.stopPropagation(); };
  var title = document.createElement("div"); title.className = "qx-custom-copy-title";
  title.textContent = visibility ? "অনুবাদ নির্বাচন" : "কাস্টম কপি";
  box.appendChild(title);
  var fields = visibility
    ? [["ar","আরবি"],["bn","বাংলা"],["en","ইংরেজি"]]
    : [["title",data.titleLabel || "শিরোনাম (নাম ও নম্বর)"],["ar","আরবি"],["bn","বাংলা অনুবাদ"],["en","ইংরেজি অনুবাদ"],["ref","সূত্র"]];
  fields.forEach(function(field){
    var k = field[0];
    var row = document.createElement("label"); row.className = "qx-custom-copy-row";
    var cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = !!opts[k];
    cb.onchange = function(){
      opts[k] = cb.checked;
      if(visibility && !opts.ar && !opts.bn && !opts.en){ cb.checked = true; opts[k] = true; if(typeof showToast === "function") showToast("অন্তত একটি ভাষা চালু রাখতে হবে"); }
      if(!visibility){ try{ localStorage.setItem(key, JSON.stringify(opts)); }catch(e){} }
    };
    var span = document.createElement("span"); span.textContent = field[1];
    row.appendChild(cb); row.appendChild(span); box.appendChild(row);
  });
  var actions = document.createElement("div"); actions.className = "qx-custom-copy-actions";
  function makeButton(label, fn, primary){
    var b = document.createElement("button"); b.type = "button"; b.className = "qx-custom-copy-action" + (primary ? " primary" : ""); b.textContent = label; b.onclick = fn; return b;
  }
  function close(){ ov.remove(); }
  if(visibility){
    actions.appendChild(makeButton("বাতিল", close, false));
    actions.appendChild(makeButton("সম্পন্ন", function(){
      if(!opts.ar && !opts.bn && !opts.en){ opts.bn = true; }
      try{ localStorage.setItem(key, JSON.stringify(opts)); }catch(e){}
      if(typeof onDone === "function") onDone(opts);
      close();
    }, true));
  }else{
    function buildText(){
      var parts = [];
      if(opts.title && data.label) parts.push("["+data.label+"]");
      if(opts.ar && data.ar) parts.push(data.ar);
      if(opts.bn && data.bn) parts.push(data.bn);
      if(opts.en && data.en) parts.push(data.en);
      var text = parts.join("\n\n");
      if(opts.ref && data.refText) text += (text ? "\n" : "") + "— " + data.refText + " — Quranix";
      return text;
    }
    actions.appendChild(makeButton("কপি", function(){
      var text = buildText();
      if(typeof copyText === "function") copyText(text, "কপি করা হয়েছে");
      else if(navigator.clipboard) navigator.clipboard.writeText(text);
      close();
    }, true));
    actions.appendChild(makeButton("শেয়ার", async function(){
      var text = buildText(); close();
      if(typeof shareTextOrCopy === "function") await shareTextOrCopy(text, data.label || "Quranix", "শেয়ার করা যায়নি, টেক্সট কপি করা হয়েছে");
      else if(navigator.share){ try{ await navigator.share({title:data.label || "Quranix",text:text}); }catch(e){} }
    }, false));
  }
  box.appendChild(actions); ov.appendChild(box);
  ov.onclick = close; document.body.appendChild(ov);
};
window.qxApplyHadithDisplay = function(card, opts){
  if(!card) return;
  opts = opts || {ar:true,bn:true,en:true};
  ["ar","bn","en"].forEach(function(k){
    var el = card.querySelector("." + k);
    if(el) el.hidden = opts[k] === false;
  });
};
window.qxHadithDisplayOpts = function(){
  var opts = {ar:true,bn:true,en:true};
  try{ var saved=JSON.parse(localStorage.getItem("qx_hadith_display_opts")||"null"); if(saved && typeof saved==="object") Object.keys(opts).forEach(function(k){ if(typeof saved[k]==="boolean") opts[k]=saved[k]; }); }catch(e){}
  if(!opts.ar && !opts.bn && !opts.en) opts.bn=true;
  return opts;
};
window.qxOpenHadithDisplaySettings = function(){
  window.qxCustomCopySheet({}, "visibility", function(opts){
    document.querySelectorAll(".hadith-local,.hadith-card").forEach(function(card){ window.qxApplyHadithDisplay(card,opts); });
  });
};
// [CUSTOM-COPY + HADITH-TRANSLATION] end




/* [THEME-RESTORE] moved to the document head for first-paint theme consistency. */




/* [LOGO-TAP-HOME] start */
// Logo + "Quranix" title tap -> the independent Home Dashboard.
(function(){
  function goHome(){
    try{
      if(qEl) qEl.value='';
      if(typeof setMode==='function') setMode('home');
      else if(typeof renderHome==='function'){ mode='home'; renderHome(); }
    }catch(e){}
    window.scrollTo(0,0);
  }
  window.goHome=goHome;
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('.app-logo,#title');
    if(!t) return;
    goHome();
  });
  document.addEventListener('keydown',function(e){
    if(e.key!=='Enter'&&e.key!==' ') return;
    var t=e.target.closest&&e.target.closest('.app-logo,#title');
    if(!t) return;
    e.preventDefault(); goHome();
  });
  // label row sticks right under the header: keep its offset equal to the real header height
  var hd=document.querySelector('header');
  function setHdr(){ if(hd) document.documentElement.style.setProperty('--qx-hdr-h',hd.offsetHeight+'px'); }
  setHdr(); window.addEventListener('resize',setHdr);
  if(window.ResizeObserver && hd) new ResizeObserver(setHdr).observe(hd);
})();
/* [LOGO-TAP-HOME] end */




/* [SCROLL-LOCK-OVERLAYS] start */
// Keep the page behind dialogs and sheets from scrolling (including on mobile Safari).
(function(){
  var body = document.body;
  var root = document.documentElement;
  var locked = false;
  var savedScrollY = 0;
  var savedStyles = null;
  var overlaySelector = ".modal-overlay, .ac-ov, .sheet-ov, #gridPopupOverlay.open";

  function syncScrollLock(){
    var shouldLock = !!document.querySelector(overlaySelector);
    if (shouldLock && !locked) {
      locked = true;
      savedScrollY = window.scrollY || window.pageYOffset || 0;
      savedStyles = {
        position: body.style.position,
        top: body.style.top,
        left: body.style.left,
        right: body.style.right,
        width: body.style.width
      };
      root.classList.add("qx-modal-open");
      body.classList.add("qx-modal-open");
      body.style.position = "fixed";
      body.style.top = (-savedScrollY) + "px";
      body.style.left = "0";
      body.style.right = "0";
      body.style.width = "100%";
    } else if (!shouldLock && locked) {
      locked = false;
      root.classList.remove("qx-modal-open");
      body.classList.remove("qx-modal-open");
      body.style.position = savedStyles.position;
      body.style.top = savedStyles.top;
      body.style.left = savedStyles.left;
      body.style.right = savedStyles.right;
      body.style.width = savedStyles.width;
      window.scrollTo(0, savedScrollY);
      savedStyles = null;
    }
  }

  var observer = new MutationObserver(syncScrollLock);
  observer.observe(body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  syncScrollLock();
})();
/* [SCROLL-LOCK-OVERLAYS] end */




/* আইকন সাহায্যকারী: i_ দিয়ে শুরু নাম = ইসলামিক আইকন ফন্ট (fonts/islamic-icons.ttf), বাকিগুলো Material */
function qxTopicSortOnly(){
  // Phase 3: sort শুধু topic + dictionary tab-এ
  try{
    const active = document.querySelector('.tab-btn.on')?.dataset?.tab || window.tab;
    const sortEl = document.querySelector('.qx-topic-sort');
    if(sortEl) sortEl.style.display = (active==='topic'||active==='dictionary') ? 'flex' : 'none';
  }catch(e){}
}
function qxIco(name, filled){
  name = String(name);
  if(name.indexOf('i_') === 0) return '<span class="ms qi' + (filled ? ' f' : '') + '" data-i="' + name.slice(2) + '" aria-hidden="true" data-nosnippet></span>';
  return '<span class="ms' + (filled ? ' f' : '') + '" aria-hidden="true" data-nosnippet>' + name + '</span>';
}
/* [ICON-TOKENS] start */
/* {{icon}} / {{icon:f}} tokens in any text become Material icon spans (also for dynamically added text) */
(function(){
  var RX=/\{\{([a-z_0-9]+)(:f)?\}\}/g, SKIP={OPTION:1,TITLE:1,TEXTAREA:1}, NOCONV={SCRIPT:1,STYLE:1};
  function conv(n){
    var s=n.nodeValue; if(!s||s.indexOf('{{')<0) return;
    var p=n.parentNode; if(!p||NOCONV[p.nodeName]) return;
    if(SKIP[p.nodeName]){ n.nodeValue=s.replace(RX,'').replace(/^\s+/,''); return; }
    var f=document.createDocumentFragment(), last=0, m; RX.lastIndex=0;
    while((m=RX.exec(s))){
      if(m.index>last) f.appendChild(document.createTextNode(s.slice(last,m.index)));
      var i=document.createElement('span'); i.className='ms'+(m[1].indexOf('i_')===0?' qi':'')+(m[2]?' f':''); i.setAttribute('aria-hidden','true'); i.setAttribute('data-nosnippet',''); if(m[1].indexOf('i_')===0) i.setAttribute('data-i',m[1].slice(2)); else i.textContent=m[1]; f.appendChild(i);
      last=RX.lastIndex;
    }
    if(last<s.length) f.appendChild(document.createTextNode(s.slice(last)));
    p.replaceChild(f,n);
  }
  function walk(r){
    if(r.nodeType===3){ conv(r); return; }
    if(r.nodeType!==1||r.nodeName==='SCRIPT'||r.nodeName==='STYLE') return;
    var w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT,null), a=[], x;
    while((x=w.nextNode())) if(x.nodeValue.indexOf('{{')>=0) a.push(x);
    a.forEach(conv);
  }
  walk(document.body);
  new MutationObserver(function(ms){
    ms.forEach(function(m){
      if(m.type==='characterData') conv(m.target);
      else m.addedNodes.forEach(walk);
    });
  }).observe(document.body,{childList:true,subtree:true,characterData:true});
})();
/* [ICON-TOKENS] end */




const LOCAL = window.QURAN || null;
const API = "https://api.alquran.cloud/v1";

/* Speed control removed: playback remains at normal speed. */

/* --- ব্যক্তিগত আয়াত নোট (Personal Notes) --- */
let ayahNotes = lsGet("notes", {});
var ayahHighlights = lsGet("highlights", {}) || {};
function qxSaveHighlights(){ lsSet("highlights", ayahHighlights); }
function qxIsHighlighted(k){ return !!ayahHighlights[k]; }
function qxHighlightColor(k){
  var value=ayahHighlights[k];
  return value === "green" || value === "blue" || value === "pink" ? value : (value ? "yellow" : "");
}
function qxCycleHighlight(k){
  var colors=["yellow","green","blue","pink"];
  var current=qxHighlightColor(k);
  if(!current) ayahHighlights[k]="yellow";
  else if(current==="pink") delete ayahHighlights[k];
  else ayahHighlights[k]=colors[colors.indexOf(current)+1];
  qxSaveHighlights();
  return qxHighlightColor(k);
}
function qxToggleHighlight(k){ if(ayahHighlights[k]) delete ayahHighlights[k]; else ayahHighlights[k]="yellow"; qxSaveHighlights(); return !!ayahHighlights[k]; }

function saveAyahNote(k, text){
  const trimmed = text.trim();
  if (trimmed) ayahNotes[k] = trimmed;
  else delete ayahNotes[k];
  lsSet("notes", ayahNotes);
}

// [SHEET: Ayah Note Editor] start
function openNoteEditor(surahNo, ayahNo, label, onSaved){
  const k = surahNo + ":" + ayahNo;
  const previousFocus = document.activeElement;
  const overlay = document.createElement("div"); overlay.className = "modal-overlay";
  const content = document.createElement("div"); content.className = "modal-content"; content.setAttribute("role", "dialog"); content.setAttribute("aria-modal", "true"); content.setAttribute("aria-labelledby", "personalNoteDialogTitle"); content.tabIndex = -1;

  const header = document.createElement("div"); header.className = "modal-header";
  const h3 = document.createElement("h3"); h3.id = "personalNoteDialogTitle"; h3.textContent = "ব্যক্তিগত নোট · " + label;
  const close = document.createElement("button"); close.className = "close-btn"; close.textContent = "{{close}}";
  const dismissTafsir = () => { overlay.remove(); document.removeEventListener("keydown", onTafsirKeydown); if (previousFocus && previousFocus.isConnected) previousFocus.focus(); };
  const onTafsirKeydown = (e) => { if (e.key === "Escape") { e.preventDefault(); dismissTafsir(); } };
  close.setAttribute("aria-label", "নোট সম্পাদক বন্ধ করুন"); close.onclick = dismissTafsir;
  header.appendChild(close);
  content.appendChild(header);

  const ta = document.createElement("textarea");
  ta.rows = 5;
  ta.placeholder = "এই আয়াত সম্পর্কে আপনার নোট বা শিক্ষা লিখে রাখুন...";
  ta.style.cssText = "width:100%;padding:10px;border-radius:var(--qx-radius-lg);border:1px solid var(--qx-border);background:var(--qx-bg);color:var(--qx-text-color);font:inherit;resize:vertical;";
  ta.value = ayahNotes[k] || "";
  content.appendChild(ta);

  const row = document.createElement("div");
  row.style.cssText = "display:flex;gap:8px;margin-top:12px;justify-content:flex-end;";
  if (ayahNotes[k]) {
    const delBtn = document.createElement("button");
    delBtn.textContent = "মুছুন";
    delBtn.style.color = "#d9534f";
    delBtn.onclick = () => {
      saveAyahNote(k, "");
      overlay.remove();
      if (onSaved) onSaved("");
    };
    row.appendChild(delBtn);
  }
  const saveBtn = document.createElement("button");
  saveBtn.textContent = "সংরক্ষণ করুন";
  saveBtn.style.cssText = "background:var(--qx-main-color);color:var(--qx-on-main);border-color:var(--qx-main-color);font-weight:600;";
  saveBtn.onclick = () => {
    saveAyahNote(k, ta.value);
    overlay.remove();
    if (onSaved) onSaved(ta.value.trim());
  };
  row.appendChild(saveBtn);
  content.appendChild(row);

  overlay.appendChild(content);
  overlay.onclick = (e) => { if (e.target === overlay) dismissTafsir(); };
  document.body.appendChild(overlay); document.addEventListener("keydown", onTafsirKeydown); close.focus();
  setTimeout(() => ta.focus(), 50);
}
// [SHEET: Ayah Note Editor] end

/* --- দৈনিক পড়ার লক্ষ্য ও অগ্রগতি (Reading Goal & Progress) --- */
function todayStr(){
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
}
let goalData = lsGet("goal", { target: 10, date: todayStr(), readKeys: [] });
if (goalData.date !== todayStr()) {
  goalData = { target: goalData.target || 10, date: todayStr(), readKeys: [] };
  lsSet("goal", goalData);
}

function toggleReadAyah(k){
  if (goalData.date !== todayStr()) {
    goalData = { target: goalData.target || 10, date: todayStr(), readKeys: [] };
  }
  const idx = goalData.readKeys.indexOf(k);
  let marked = false;
  if (idx >= 0) {
    goalData.readKeys.splice(idx, 1);
  } else {
    goalData.readKeys.push(k);
    marked = true;
  }
  lsSet("goal", goalData);
  try { if (window.qxKhatamOnRead) window.qxKhatamOnRead(k, marked); } catch(e) {}
  return marked;
}

// [CARD: Reading Goal] start
function buildGoalCard(){
  if (goalData.date !== todayStr()) {
    goalData = { target: goalData.target || 10, date: todayStr(), readKeys: [] };
    lsSet("goal", goalData);
  }
  const count = goalData.readKeys.length;
  const target = goalData.target || 10;
  const pct = Math.min(100, Math.round((count / target) * 100));

  const box = document.createElement("div");
  box.className = "goal-bar qx-goal-v2";

  const title = document.createElement("div");
  title.className = "qx-goal-title";
  title.textContent = "আজকের লক্ষ্য";
  title.style.cssText = "font-weight:700;font-size:var(--qx-fs-md);margin-bottom:8px;";

  const top = document.createElement("div");
  top.className = "goal-top";
  const left = document.createElement("span");
  left.innerHTML = `<b>${toBn(count)} / ${toBn(target)}</b> আয়াত (${toBn(pct)}%)`;

  const editBtn = document.createElement("button");
  editBtn.textContent = "লক্ষ্য পরিবর্তন";
  editBtn.className = "qx-goal-edit-btn";
  editBtn.style.cssText = "padding:6px 12px;font-size:var(--qx-fs-xs);border-radius:999px;border:1px solid var(--qx-border);background:var(--qx-card-bg);cursor:pointer;white-space:nowrap;transform:translateY(-6px);";

  const openGoalOptions = () => {
    window.qxShowPrompt(
      "প্রতিদিন কয়টি আয়াত পড়বেন? বেছে নিন বা নিজের সংখ্যা লিখুন (১–৬২৩৬)।",
      String(target),
      function(val){
        if (val === null) return;
        const raw = String(val).trim().replace(/[০-৯]/g, d => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
        const num = /^\d+$/.test(raw) ? parseInt(raw, 10) : NaN;
        if (!Number.isInteger(num) || num < 1 || num > 6236) {
          showToast("১ থেকে ৬২৩৬ এর মধ্যে সংখ্যা দিন");
          return;
        }
        goalData.target = num;
        lsSet("goal", goalData);
        box.replaceWith(buildGoalCard());
      },
      { title: "লক্ষ্য পরিবর্তন", okLabel: "সংরক্ষণ", suggestions: [
        { v: "5", t: "৫ আয়াত" }, { v: "10", t: "১০ আয়াত" }, { v: "20", t: "২০ আয়াত" }
      ] }
    );
  };

  editBtn.onclick = openGoalOptions;

  top.appendChild(left);
  top.appendChild(editBtn);

  const track = document.createElement("div");
  track.className = "goal-track";
  const fill = document.createElement("div");
  fill.className = "goal-fill";
  fill.style.width = pct + "%";
  track.appendChild(fill);

  box.appendChild(title);
  box.appendChild(top);
  box.appendChild(track);
  return box;
}
// [CARD: Reading Goal] end

/* --- দ্রুত সূরা ও আয়াত নেভিগেশন (Quick Jump) --- */
// [MENU: Quick Jump (surah/ayah)] start
function initQuickJump(){
  const sSel = document.getElementById("jumpSurah");
  const aInp = document.getElementById("jumpAyah");
  const goBtn = document.getElementById("jumpGo");
  if (!sSel || !aInp || !goBtn) return;
  sSel.innerHTML = "";
  let ayahList = document.getElementById("jumpAyahSuggestions");
  if (!ayahList) {
    ayahList = document.createElement("datalist");
    ayahList.id = "jumpAyahSuggestions";
    document.body.appendChild(ayahList);
  }
  aInp.setAttribute("list", "jumpAyahSuggestions");
  aInp.setAttribute("autocomplete", "off");
  aInp.setAttribute("inputmode", "numeric");
  aInp.placeholder = "আয়াত নং (তালিকা থেকে বাছুন)";
  const refreshAyahSuggestions = () => {
    const selected = surahs.find(x => x.number === +sSel.value);
    const count = selected ? selected.numberOfAyahs : 286;
    aInp.max = count;
    ayahList.innerHTML = "";
    for (let n = 1; n <= count; n++) {
      const option = document.createElement("option");
      option.value = String(n);
      option.label = `আয়াত ${toBn(n)}`;
      ayahList.appendChild(option);
    }
  };
  surahs.forEach(s => {
    const opt = document.createElement("option");
    opt.value = s.number;
    opt.textContent = `${toBn(s.number)}. ${s.englishName} (${toBn(s.numberOfAyahs)})`;
    sSel.appendChild(opt);
  });
  sSel.onchange = () => {
    refreshAyahSuggestions();
    aInp.value = "";
  };
  const doJump = () => {
    const sn = +sSel.value || 1;
    const s = surahs.find(x => x.number === sn);
    const maxA = s ? s.numberOfAyahs : 286;
    let an = parseInt(aInp.value, 10) || 1;
    if (an < 1) an = 1;
    if (an > maxA) {
      showToast(`এই সূরায় মোট আয়াত ${toBn(maxA)}টি`);
      an = maxA;
    }
    openSurah(sn, 0, an);
  };
  refreshAyahSuggestions();
  goBtn.onclick = doJump;
  aInp.onkeydown = (e) => { if (e.key === "Enter") doJump(); };
}
// [MENU: Quick Jump (surah/ayah)] end


/* --- আজকের বিশেষ আয়াত (Ayah of the Day) --- */
const DAILY_AYAHS = [
  { s: 94, a: 5, name: "Al-Inshirah" }, { s: 2, a: 286, name: "Al-Baqarah" },
  { s: 2, a: 152, name: "Al-Baqarah" }, { s: 65, a: 3, name: "At-Talaq" },
  { s: 3, a: 139, name: "Ali 'Imran" }, { s: 13, a: 28, name: "Ar-Ra'd" },
  { s: 39, a: 53, name: "Az-Zumar" }, { s: 2, a: 186, name: "Al-Baqarah" },
  { s: 16, a: 97, name: "An-Nahl" }, { s: 29, a: 69, name: "Al-'Ankabut" },
  { s: 8, a: 46, name: "Al-Anfal" }, { s: 40, a: 60, name: "Ghafir" },
  { s: 3, a: 173, name: "Ali 'Imran" }, { s: 55, a: 13, name: "Ar-Rahman" }
];

let aotdOffset = 0;
function getTodayAyah(){
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now - start) / 86400000);
  const idx = (dayOfYear + aotdOffset) % DAILY_AYAHS.length;
  return DAILY_AYAHS[idx];
}

// [CARD: Ayah of the Day] start
function buildAotdCard(){
  const base = getTodayAyah();
  // আরবি ও অনুবাদ সরাসরি অ্যাপের লাইসেন্স-যাচাইযোগ্য লোকাল ডেটা থেকে (হাতে লেখা নয়)
  const item = LOCAL && LOCAL.ar[base.s-1] ? { ...base, ar: LOCAL.ar[base.s-1][base.a-1] || "", bn: (LOCAL.bn[base.s-1] || [])[base.a-1] || "" } : null;
  if (!item || !item.ar) return document.createElement("div");
  const sObj = surahs.find(x => x.number === item.s);
  const sName = sObj ? sObj.englishName : item.name;
  const label = `${sName} · আয়াত ${toBn(item.a)}`;

  const card = document.createElement("div");
  card.className = "aotd-card";

  const head = document.createElement("div");
  head.className = "aotd-head";
  const badge = document.createElement("span");
  badge.className = "aotd-badge";
  badge.textContent = "{{stars}} আজকের বিশেষ আয়াত";
  const ref = document.createElement("span");
  ref.className = "aotd-ref";
  ref.textContent = label;
  head.appendChild(badge);
  head.appendChild(ref);

  const ar = document.createElement("div");
  ar.className = "aotd-ar";
  ar.textContent = item.ar;

  const bn = document.createElement("div");
  bn.className = "aotd-bn";
  bn.textContent = item.bn;

  const foot = document.createElement("div");
  foot.className = "aotd-foot";

  const openBtn = document.createElement("button");
  openBtn.className = "aotd-link";
  openBtn.textContent = "সূরায় পড়ুন {{chevron_right}}";
  openBtn.onclick = () => openSurah(item.s);

  const acts = document.createElement("div");
  acts.className = "ayah-actions";

  const playBtn = document.createElement("button");
  playBtn.className = "icon-btn";
  playBtn.title = "তেলাওয়াত শুনুন";
  playBtn.textContent = "{{volume_up}}";
  playBtn.onclick = () => {
    const aObj = { s: { number: item.s, englishName: sName }, no: item.a, ar: item.ar, bn: item.bn };
    playAyahFromList([aObj], item.s, item.a);
  };

  const favoriteBtn = document.createElement("button");
  favoriteBtn.type = "button";
  favoriteBtn.className = "icon-btn";
  favoriteBtn.title = "ফেভারিটে যোগ করুন";
  favoriteBtn.setAttribute("aria-label", "ফেভারিটে যোগ করুন");
  const favoriteKey = item.s + ":" + item.a;
  const syncFavoriteButton = () => {
    const isFavorite = savedHas("quran", favoriteKey);
    favoriteBtn.textContent = isFavorite ? "{{star:f}}" : "{{star}}";
    favoriteBtn.title = isFavorite ? "ফেভারিট থেকে সরান" : "ফেভারিটে যোগ করুন";
    favoriteBtn.setAttribute("aria-label", favoriteBtn.title);
    favoriteBtn.setAttribute("aria-pressed", String(isFavorite));
  };
  syncFavoriteButton();
  favoriteBtn.onclick = () => {
    const on = savedToggle("quran", favoriteKey);
    syncFavoriteButton();
    qxClickFx(favoriteBtn);
  };

  const copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.setAttribute("aria-label", "আয়াত কপি করুন");
  copyBtn.className = "icon-btn";
  copyBtn.title = "কপি করুন";
  copyBtn.textContent = "{{content_copy}}";
  copyBtn.onclick = () => {
    const text = `[${label}]\n${item.ar}\n\n${item.bn}\n— Quranix`;
    copyText(text, "আয়াত কপি হয়েছে!");
  };

  const nextBtn = document.createElement("button");
  nextBtn.className = "icon-btn";
  nextBtn.title = "অন্য আয়াত দেখুন";
  nextBtn.textContent = "{{refresh}}";
  nextBtn.onclick = () => {
    aotdOffset = (aotdOffset + 1) % DAILY_AYAHS.length;
    const fresh = buildAotdCard();
    card.replaceWith(fresh);
  };

  acts.appendChild(playBtn);
  acts.appendChild(favoriteBtn);
  acts.appendChild(copyBtn);
  acts.appendChild(nextBtn);

  foot.appendChild(openBtn);
  foot.appendChild(acts);

  card.appendChild(head);
  card.appendChild(ar);
  card.appendChild(bn);
  card.appendChild(foot);
  return card;
}
// [CARD: Ayah of the Day] end


/* --- অডিও তেলাওয়াত ও প্লেয়ার --- */
const RECITERS = [
  ["Saood_ash-Shuraym_128kbps", "সৌদ আশ-শুরাইম"],
  ["Alafasy_128kbps", "মিশারি রশিদ আল-আফাসি"],
  ["Abdul_Basit_Murattal_192kbps", "আব্দুল বাসিত (মুরাত্তাল)"],
  ["Abdurrahmaan_As-Sudais_192kbps", "আব্দুর রহমান আস-সুদাইস"],
  ["MaherAlMuaiqly128kbps", "মাহের আল-মুআইকলি"]
];
let currentReciter = lsGet("reciter", "Saood_ash-Shuraym_128kbps");
if (!RECITERS.some(r => r[0] === currentReciter)) currentReciter = RECITERS[0][0];
let autoPlayNext = lsGet("autoPlayNext", true);
let currentPlaylist = [];
let currentPlayIdx = -1;
let audioObj = new Audio();
let _nextAudioObj = new Audio();
let _nextPreloadedIdx = -1;
let _crossfadeTimer = null;
let _crossfadeRaf = null;

// --- P11: blob revoke + room-tone + real 300ms crossfade ---
function qxIsBlobUrl(u){ return typeof u === 'string' && u.indexOf('blob:') === 0; }
function qxRevokeBlobUrl(u){ if(qxIsBlobUrl(u)){ try{ URL.revokeObjectURL(u); }catch(e){} } }
function qxSafeRevokeAudioSrc(aud){
  try{
    const s = aud && aud.src ? aud.src : '';
    if(qxIsBlobUrl(s)) qxRevokeBlobUrl(s);
  }catch(e){}
}

// Room-tone (Decision 3): very low pink noise to avoid dead silence between ayahs
let qxRoomCtx = null;
let qxRoomGain = null;
function qxEnsureRoomTone(){
  try{
    if(qxRoomCtx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return;
    const ctx = new AC();
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);
    const len = ctx.sampleRate * 1;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for(let i=0;i<len;i++){ ch[i] = (Math.random()*2-1) * 0.006; }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(gain);
    src.start(0);
    qxRoomCtx = ctx;
    qxRoomGain = gain;
  }catch(e){}
}
function qxRoomToneFade(to, durMs){
  try{
    qxEnsureRoomTone();
    if(!qxRoomCtx || !qxRoomGain) return;
    if(qxRoomCtx.state === 'suspended') qxRoomCtx.resume().catch(()=>{});
    const g = qxRoomGain.gain;
    const now = qxRoomCtx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(to, now + durMs/1000);
  }catch(e){}
}

let _qxPreloadToken = 0;
function qxPreloadNextAyah(){
  try{
    if(!autoPlayNext && qxAudioRepeatMode !== 1) return;
    const nextIdx = currentPlayIdx + 1;
    if(nextIdx < 0 || nextIdx >= currentPlaylist.length) return;
    if(_nextPreloadedIdx === nextIdx && _nextAudioObj.src) return;
    const nextItem = currentPlaylist[nextIdx];
    if(!nextItem) return;
    const rec = qxAudioDb.reciterNow();
    const remote = qxAudioDb.urlFor(rec, nextItem.s.number, nextItem.no);
    const token = ++_qxPreloadToken;
    const apply = (src) => {
      if(token !== _qxPreloadToken){ if(qxIsBlobUrl(src)) qxRevokeBlobUrl(src); return; }
      qxSafeRevokeAudioSrc(_nextAudioObj);
      _nextAudioObj.src = src;
      _nextAudioObj.preload = 'auto';
      _nextAudioObj.volume = 1;
      try{ _nextAudioObj.load(); }catch(e){}
      _nextPreloadedIdx = nextIdx;
    };
    qxAudioDb.get(qxAudioDb.keyFor(rec, nextItem.s.number, nextItem.no)).then(blob => {
      if(blob){ apply(URL.createObjectURL(blob)); return; }
      // অনলাইনে: পরের আয়াত পুরোটা আগেই নামিয়ে রাখি, যাতে আয়াত বদলের সময় নেটওয়ার্কের অপেক্ষা না থাকে
      return fetch(remote)
        .then(r => { if(!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); })
        .then(blob2 => apply(URL.createObjectURL(blob2)))
        .catch(() => apply(remote));
    }).catch(()=>{});
  }catch(e){}
}

/* ---------- গ্যাপলেস আয়াত বদল ----------
   আগে: আয়াত শেষ হলে ("ended") পরের আয়াত ভলিউম ০ থেকে ৩০০ms ধরে ধীরে ধীরে জোরালো হতো। ফলে
   পরের আয়াতের শুরুর শব্দ চাপা পড়ত, আর "ended" ইভেন্ট + play() শুরুর বিলম্বে ফাঁকও থাকত।
   এখন: আয়াত শেষ হওয়ার ঠিক আগে (প্লে চালু হতে যত সময় লাগে ততটুকু আগে, নিজে মেপে নেয়) পরের আয়াত
   পুরো ভলিউমে চালু হয়। আগের আয়াতের ভলিউম/অবস্থান কিছুই বদলানো হয় না — সে নিজে শেষ পর্যন্ত বাজে,
   তাই কোনো আয়াতের শেষ বা শুরু কাটা পড়ে না। */
let qxHandoffLeadMs = 60;
let _qxHandoffTimer = null;
function qxClearHandoffTimer(){ if(_qxHandoffTimer){ clearTimeout(_qxHandoffTimer); _qxHandoffTimer = null; } }

function qxNextPlayableIdx(){
  if(qxAudioRepeatMode === 2) return -1;
  if(!autoPlayNext && qxAudioRepeatMode !== 1) return -1;
  const n = currentPlayIdx + 1;
  return n < currentPlaylist.length ? n : -1;
}

function qxAnnounceAyah(idx){
  currentPlayIdx = idx;
  if(typeof window.qxActivateAyahMediaSession === 'function') window.qxActivateAyahMediaSession();
  const ni = currentPlaylist[idx];
  if(ni){
    audioTitle.textContent = ni.s.englishName + ' · আয়াত ' + toBn(ni.no);
    highlightPlayingCard(ni.s.number, ni.no);
  }
}

function qxStartPreloadedNext(nextIdx, isEarly){
  try{
    if(_nextPreloadedIdx !== nextIdx || !_nextAudioObj.src) return false;
    const newAud = _nextAudioObj;
    if(isEarly && newAud.readyState < 2) return false;   // প্রস্তুত না থাকলে আগে বদল নয়; "ended" পথ আছে
    const oldAud = audioObj;
    newAud.playbackRate = qxAudioSpeed;
    newAud.volume = 1;
    try{ newAud.currentTime = 0; }catch(e){}
    const t0 = performance.now();
    const onPlaying = () => {
      newAud.removeEventListener('playing', onPlaying);
      const dt = performance.now() - t0;
      qxHandoffLeadMs = Math.max(15, Math.min(140, qxHandoffLeadMs * 0.6 + dt * 0.4));
    };
    newAud.addEventListener('playing', onPlaying);
    newAud.play().catch(()=>{});
    // ভূমিকা বদল: নতুনটা মূল, পুরোনোটা ধারক। পুরোনোর বাকি অংশ নিজে বাজতে দেওয়া হয়।
    audioObj = newAud;
    _nextAudioObj = oldAud;
    _nextPreloadedIdx = -1;
    qxClearHandoffTimer();
    qxAnnounceAyah(nextIdx);
    let released = false;
    const release = () => {
      if(released) return;
      released = true;
      oldAud.removeEventListener('ended', release);
      if(_nextAudioObj !== oldAud) return;
      try{ oldAud.pause(); }catch(e){}
      qxSafeRevokeAudioSrc(oldAud);
      try{ oldAud.removeAttribute('src'); oldAud.load(); }catch(e){}
      oldAud.volume = 1;
      qxPreloadNextAyah();
    };
    if(isEarly && !oldAud.paused && !oldAud.ended){
      oldAud.addEventListener('ended', release);
      setTimeout(release, 2500);
    } else {
      release();
    }
    qxRebindAudioEvents();
    return true;
  }catch(e){}
  return false;
}

function qxMaybeScheduleHandoff(){
  try{
    qxClearHandoffTimer();
    const a = audioObj;
    if(!a || a.paused || a.ended || !Number.isFinite(a.duration) || a.duration <= 0) return;
    const nextIdx = qxNextPlayableIdx();
    if(nextIdx < 0 || _nextPreloadedIdx !== nextIdx) return;
    const remainingMs = (a.duration - a.currentTime) * 1000 / (a.playbackRate || 1);
    if(remainingMs > 1500) return;   // এখনো দূরে; পরের timeupdate এ আবার দেখা হবে
    const delay = Math.max(0, remainingMs - qxHandoffLeadMs);
    _qxHandoffTimer = setTimeout(() => {
      _qxHandoffTimer = null;
      if(audioObj !== a || a.paused || a.ended) return;
      const leftMs = (a.duration - a.currentTime) * 1000;
      if(leftMs > qxHandoffLeadMs + 120){ qxMaybeScheduleHandoff(); return; }   // বাফারিং/সিকের কারণে পিছিয়ে গেছে
      const ni = qxNextPlayableIdx();
      if(ni >= 0) qxStartPreloadedNext(ni, true);
    }, delay);
  }catch(e){}
}

let _qxAudioEventsBound = false;
function qxRebindAudioEvents(){
  if(_qxAudioEventsBound) return;
  _qxAudioEventsBound = true;
  // This will be called after swap to ensure both audios have listeners via global handlers
  try{
    // timeupdate, playing etc are bound to audioObj variable dynamically via wrapper below
  }catch(e){}
}

// Phase 2 — Hide / Float button
function qxInitAudioHide(){
  const hideBtn = document.getElementById('audioHide');
  const floatWrap = document.getElementById('audioFloat');
  const floatBtn = document.getElementById('audioFloatBtn');
  const miniControls = document.getElementById('audioMiniControls');
  const miniPrev = document.getElementById('audioMiniPrev');
  const miniPlayPause = document.getElementById('audioMiniPlayPause');
  const miniNext = document.getElementById('audioMiniNext');
  const miniCollapse = document.getElementById('audioMiniCollapse');
  const syncMiniPlay = () => {
    if(!miniPlayPause) return;
    const icon = miniPlayPause.querySelector('.ms');
    const playing = audioObj && !audioObj.paused && !audioObj.ended;
    if(icon) icon.textContent = playing ? 'pause' : 'play_arrow';
    miniPlayPause.setAttribute('aria-label', playing ? 'অডিও বিরতি দাও' : 'অডিও চালাও');
  };
  if(hideBtn && floatWrap){
    hideBtn.onclick = () => {
      audioBar.style.display = 'none';
      document.documentElement.classList.remove('qx-audio-open');
      document.body.classList.remove('qx-audio-open');
      floatWrap.dataset.player = 'ayah';
      if(miniControls) miniControls.hidden = false;
      if(floatBtn) floatBtn.hidden = true;
      window.qxShowSharedAudioFloat('ayah');
      syncMiniPlay();
      updateAudioBarPos();
    };
  }
  if(floatBtn && floatWrap){
    floatBtn.onclick = () => {
      const player = floatWrap.dataset.player || 'ayah';
      if(player === 'full'){
        const state = typeof window.qxGetFullSurahAudioState === 'function' ? window.qxGetFullSurahAudioState() : null;
        if(state && state.number && typeof window.qxOpenFullSurahAudioPage === 'function'){
          window.qxOpenFullSurahAudioPage(state.number);
        }
        return;
      }
      qxAudioBarShow();
    };
  }
  if(miniPrev) miniPrev.onclick = () => document.getElementById('audioPrev')?.click();
  if(miniNext) miniNext.onclick = () => document.getElementById('audioNext')?.click();
  if(miniPlayPause) miniPlayPause.onclick = () => document.getElementById('audioPlayPause')?.click();
  if(miniCollapse) miniCollapse.onclick = () => {
    if(miniControls) miniControls.hidden = true;
    if(floatBtn) floatBtn.hidden = false;
  };
  if(audioObj){
    audioObj.addEventListener('play', syncMiniPlay);
    audioObj.addEventListener('pause', syncMiniPlay);
    audioObj.addEventListener('ended', syncMiniPlay);
  }
}

const audioBar = document.getElementById("audioBar");
const audioTitle = document.getElementById("audioTitle");
const audioReciterLabel = document.getElementById("audioReciterLabel");
const audioPlayPause = document.getElementById("audioPlayPause");
const audioRepeatBtn = document.getElementById('audioRepeat');
const audioSleepTimerBtn = document.getElementById('audioSleepTimer');
const audioSpeedBtn = document.getElementById('audioSpeed');
let qxAudioRepeatMode = 0; // 0=off, 1=playlist repeat, 2=current ayah repeat
let qxAudioSleepTimerId = null;
/* [AUDIO: playback speed + range + queue/resume] */
const QX_AUDIO_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
let qxAudioSpeed = (()=>{ try{ const v=Number(JSON.parse(localStorage.getItem("qx_audio_speed"))); return QX_AUDIO_SPEEDS.includes(v)?v:1; }catch(e){ return 1; } })();
function qxSaveAudioSpeed(){ try{ localStorage.setItem("qx_audio_speed", JSON.stringify(qxAudioSpeed)); }catch(e){} }
function qxApplyAudioSpeed(){ try{ if(typeof audioObj!=="undefined" && audioObj) audioObj.playbackRate = qxAudioSpeed; if(typeof _nextAudioObj!=="undefined" && _nextAudioObj) _nextAudioObj.playbackRate = qxAudioSpeed; }catch(e){} }
function qxUpdateSpeedBtn(){ if(!audioSpeedBtn) return; const txt = (qxAudioSpeed===1?"1":String(qxAudioSpeed))+"×"; const bnTxt = txt.replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[d]).replace(".","."); audioSpeedBtn.setAttribute("data-speed", String(qxAudioSpeed)); audioSpeedBtn.setAttribute("aria-label", "গতি: "+txt); audioSpeedBtn.title = "গতি: "+txt; const lb = audioSpeedBtn.querySelector(".qx-speed-label"); if(lb) lb.textContent = bnTxt; }
function qxSetAudioSpeed(v){ const nv = QX_AUDIO_SPEEDS.includes(v)?v:1; qxAudioSpeed = nv; qxSaveAudioSpeed(); qxApplyAudioSpeed(); qxUpdateSpeedBtn(); }
try{ qxUpdateSpeedBtn(); qxApplyAudioSpeed(); }catch(e){}
let qxAudioRange = (()=>{ try{ const r=JSON.parse(localStorage.getItem("qx_audio_range")||"null"); if(r && typeof r.start==="number" && typeof r.end==="number") return r; }catch(e){} return null; })();
let qxAudioRangeLoopCount = 0;
function qxSaveAudioRange(){ try{ localStorage.setItem("qx_audio_range", JSON.stringify(qxAudioRange||null)); }catch(e){} }
function qxClearAudioRange(){ qxAudioRange=null; qxAudioRangeLoopCount=0; qxSaveAudioRange(); }
function qxSetAudioRange(startIdx, endIdx, repeatCount){
  if(!Array.isArray(currentPlaylist) || !currentPlaylist.length) return false;
  const s = Math.max(0, Math.min(startIdx, currentPlaylist.length-1));
  const e = Math.max(0, Math.min(endIdx, currentPlaylist.length-1));
  const lo = Math.min(s,e), hi = Math.max(s,e);
  const rc = Math.max(1, Math.min(Number(repeatCount)||1, 99));
  qxAudioRange = {start: lo, end: hi, repeat: rc};
  qxAudioRangeLoopCount = 0;
  qxSaveAudioRange();
  return true;
}
let qxLastAudio = (()=>{ try{ return JSON.parse(localStorage.getItem("qx_last_audio")||"null"); }catch(e){ return null; } })();
function qxSaveLastAudio(surahNo, ayahNo, idx){
  try{
    qxLastAudio = {s:surahNo, a:ayahNo, idx:idx, at:Date.now()};
    localStorage.setItem("qx_last_audio", JSON.stringify(qxLastAudio));
  }catch(e){}
}
function qxGetLastAudio(){ return qxLastAudio; }
function qxResumeLastAudio(){
  try{
    const la = qxGetLastAudio();
    if(!la || !la.s || !la.a) return false;
    if(typeof openSurah === 'function'){
      openSurah(la.s, 0, la.a);
      setTimeout(()=>{ try{ if(Array.isArray(currentPlaylist) && currentPlaylist.length){ const idx = currentPlaylist.findIndex(x=>x.s.number===la.s && x.no===la.a); if(idx>=0) playAyahAtIndex(idx); } }catch(e){} }, 600);
      return true;
    }
  }catch(e){}
  return false;
}
/* Mushaf page map cache for audio->page sync */
let qxMushafPageMap = null;
async function qxLoadMushafPageMap(){
  if(qxMushafPageMap) return qxMushafPageMap;
  try{
    const res = await fetch("./data/mushaf-indopak-15.json");
    if(!res.ok) return null;
    const pages = await res.json();
    const map = {}; // "s:a" -> pageNo
    pages.forEach(p=>{
      if(!p || !Array.isArray(p.ayahs)) return;
      p.ayahs.forEach(a=>{
        if(a && a.surah && a.ayah) map[`${a.surah}:${a.ayah}`] = p.page;
      });
    });
    qxMushafPageMap = map;
    return map;
  }catch(e){ return null; }
}
function qxMushafPageForAyah(surahNo, ayahNo){
  if(qxMushafPageMap && qxMushafPageMap[`${surahNo}:${ayahNo}`]) return qxMushafPageMap[`${surahNo}:${ayahNo}`];
  return null;
}
window.qxSetAudioRange = qxSetAudioRange;
window.qxClearAudioRange = qxClearAudioRange;
window.qxSetAudioSpeed = qxSetAudioSpeed;
window.qxGetLastAudio = qxGetLastAudio;
window.qxResumeLastAudio = qxResumeLastAudio;
window.qxLoadMushafPageMap = qxLoadMushafPageMap;
window.qxMushafPageForAyah = qxMushafPageForAyah;
try{ qxLoadMushafPageMap(); }catch(e){}

function pad3(n){ return String(n).padStart(3, "0"); }
function getReciterName(id){ const f = RECITERS.find(r => r[0] === id); return f ? f[1] : RECITERS[0][1]; }

function updateAudioBarPos(){
  const navVisible = navEl && navEl.style.display !== "none";
  audioBar.classList.toggle("with-nav", navVisible);
  const floatEl = document.getElementById("audioFloat");
  if (floatEl) floatEl.classList.toggle("with-nav", navVisible);
}

/* দুই অডিও প্লেয়ারের জন্য একই Floating Button ও একই visibility rule */
window.qxShowSharedAudioFloat = function(player){
  const floatEl = document.getElementById('audioFloat');
  if(!floatEl) return;
  if(window.qxFullAudioPageOpen || document.querySelector('.qx-full-audio-page')){
    floatEl.style.display = 'none';
    return;
  }
  if(player) floatEl.dataset.player = player;
  const miniControls = document.getElementById('audioMiniControls');
  const floatButton = document.getElementById('audioFloatBtn');
  if(player === 'full'){
    if(miniControls) miniControls.hidden = true;
    if(floatButton) floatButton.hidden = false;
  }
  floatEl.style.display = 'block';
  updateAudioBarPos();
};
window.qxHideSharedAudioFloat = function(player){
  const floatEl = document.getElementById('audioFloat');
  if(!floatEl) return;
  if(!player || !floatEl.dataset.player || floatEl.dataset.player === player) floatEl.style.display = 'none';
};

/* প্লেয়ার বার দেখানো: একই Floating Button লুকায় */
function qxAudioBarShow(){
  const floatEl = document.getElementById("audioFloat");
  if (floatEl) floatEl.style.display = "none";
  if (floatEl) floatEl.dataset.player = 'ayah';
  audioBar.style.display = "block";
  document.documentElement.classList.add('qx-audio-open');
  document.body.classList.add('qx-audio-open');
  updateAudioBarPos();
}

let qxReaderUserScrolled = false;
let qxReaderSessionAutoScroll = true;

/* [READER-AUTO-SCROLL] start
 * Independent from audio-follow scrolling. Manual user input pauses it.
 */
const QX_AUTO_SCROLL_SPEEDS = [18, 24, 30, 36, 48]; // ০.৭৫×, ১×, ১.২৫×, ১.৫০×, ২×
let qxAutoScrollEnabled = false;
let qxAutoScrollSpeed = 24;
let qxAutoScrollFrame = 0;
let qxAutoScrollLastTime = 0;
let qxAutoScrollRestoreY = null;
let qxAutoScrollRepeatEnabled = false;
let qxAutoScrollRepeatCard = null;

function qxNormalizeAutoScrollSpeed(value) {
  const n = Number(value) || 24;
  return QX_AUTO_SCROLL_SPEEDS.reduce((best, speed) =>
    Math.abs(speed - n) < Math.abs(best - n) ? speed : best, QX_AUTO_SCROLL_SPEEDS[0]);
}

try {
  const saved = JSON.parse(localStorage.getItem("qx_reader_auto_scroll") || "{}");
  qxAutoScrollEnabled = saved.enabled === true;
  qxAutoScrollSpeed = qxNormalizeAutoScrollSpeed(saved.speed);
} catch (e) {}

function qxSaveAutoScroll() {
  try {
    localStorage.setItem("qx_reader_auto_scroll", JSON.stringify({
      enabled: qxAutoScrollEnabled,
      speed: qxAutoScrollSpeed
    }));
  } catch (e) {}
}

function qxStopAutoScrollFrame() {
  if (qxAutoScrollFrame) cancelAnimationFrame(qxAutoScrollFrame);
  qxAutoScrollFrame = 0;
  qxAutoScrollLastTime = 0;
}

function qxAutoScrollTick(timestamp) {
  qxAutoScrollFrame = 0;
  if (!qxAutoScrollEnabled || !reading || document.hidden || document.body.classList.contains("qx-mushaf-open")) {
    qxAutoScrollLastTime = 0;
    return;
  }

  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  if (window.scrollY >= maxScroll - 1) {
    qxAutoScrollLastTime = 0;
    return;
  }

  if (!qxAutoScrollLastTime) qxAutoScrollLastTime = timestamp;
  const delta = Math.min(50, timestamp - qxAutoScrollLastTime);
  qxAutoScrollLastTime = timestamp;
  if (qxAutoScrollRepeatEnabled && qxAutoScrollRepeatCard) {
    const repeatRect = qxAutoScrollRepeatCard.getBoundingClientRect();
    if (repeatRect.bottom <= 1) {
      window.scrollBy(0, repeatRect.top);
      qxAutoScrollLastTime = timestamp;
      qxAutoScrollFrame = requestAnimationFrame(qxAutoScrollTick);
      return;
    }
  }

  window.scrollBy(0, qxAutoScrollSpeed * delta / 1000);
  qxAutoScrollFrame = requestAnimationFrame(qxAutoScrollTick);
}

function qxStartAutoScroll() {
  if (!qxAutoScrollEnabled || !reading || document.hidden || document.body.classList.contains("qx-mushaf-open") || qxAutoScrollFrame) return;
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  if (window.scrollY >= maxScroll - 1) return;
  qxAutoScrollLastTime = 0;
  qxAutoScrollFrame = requestAnimationFrame(qxAutoScrollTick);
}

function qxStopAutoScrollByUser() {
  if (!qxAutoScrollEnabled) return;
  qxAutoScrollEnabled = false;
  qxStopAutoScrollFrame();
  qxSaveAutoScroll();
  // ব্যবহারকারী নিজে স্ক্রল করলে ফোকাস মোডও বন্ধ হবে, যাতে Header ও Footer আবার দেখা যায়।
  document.body.classList.remove("qx-reader-focus");
  document.dispatchEvent(new CustomEvent("qx-auto-scroll-change"));
}

window.qxAutoScroll = {
  enabled: () => qxAutoScrollEnabled,
  speed: () => qxAutoScrollSpeed,
  setEnabled(value) {
    const nextEnabled = value === true;
    if (nextEnabled && !qxAutoScrollEnabled) qxAutoScrollRestoreY = window.scrollY;
    qxAutoScrollEnabled = nextEnabled;
    qxStopAutoScrollFrame();
    qxSaveAutoScroll();
    qxStartAutoScroll();
    document.dispatchEvent(new CustomEvent("qx-auto-scroll-change"));
  },
  setSpeed(value) {
    qxAutoScrollSpeed = qxNormalizeAutoScrollSpeed(value);
    qxSaveAutoScroll();
    document.dispatchEvent(new CustomEvent("qx-auto-scroll-change"));
  }
};

document.addEventListener("visibilitychange", () => {
  if (document.hidden) qxStopAutoScrollFrame();
  else qxStartAutoScroll();
});
window.addEventListener("scroll", () => {
  if (qxAutoScrollEnabled && !qxAutoScrollFrame && reading) qxStartAutoScroll();
}, { passive: true });
/* [READER-AUTO-SCROLL] end */
/* [READER-AUTO-SCROLL-CONTROLS] start
 * Persistent Quran footer + collapsible floating manual auto-scroll controls.
 */
(function(){
  const bar = document.getElementById("quranFeatureControls");
  if (!bar) return;
  const toggle = document.getElementById("qxAutoScrollToggle");
  const focus = document.getElementById("qxReaderFocus");
  const home = document.getElementById("qxReaderHome");
  const floatBar = document.getElementById("qxAutoScrollFloat");
  const floatToggle = document.getElementById("qxAutoScrollFloatToggle");
  const collapse = document.getElementById("qxAutoScrollCollapse");
  const speedGroup = floatBar && floatBar.querySelector(".qx-auto-scroll-speed");
  const slower = document.getElementById("qxAutoScrollSlower");
  const faster = document.getElementById("qxAutoScrollFaster");
  const speedValue = document.getElementById("qxAutoScrollValue");
  if (!toggle || !focus || !home || !floatBar || !floatToggle || !collapse || !speedGroup || !slower || !faster || !speedValue) return;

  const speeds = [18, 24, 30, 36, 48];
  const bn = value => String(value).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]);
  const factor = () => (window.qxAutoScroll.speed() / 24).toFixed(2).replace(/\.00$/, "");
  let floatCollapsed = false;
  function sync(){
    const enabled = window.qxAutoScroll.enabled();
    const speed = window.qxAutoScroll.speed();
    const index = speeds.indexOf(speed);
    const focused = document.body.classList.contains("qx-reader-focus");
    const mainIcon = toggle.querySelector(".ms");
    const floatIcon = floatToggle.querySelector(".ms");
    if (mainIcon) mainIcon.textContent = enabled ? "autorenew" : "play_arrow";
    if (floatIcon) floatIcon.textContent = enabled ? "pause" : "play_arrow";
    toggle.setAttribute("aria-label", enabled ? "অটো স্ক্রল কন্ট্রোল দেখান" : "অটো স্ক্রল চালু করুন");
    toggle.setAttribute("title", enabled ? "কন্ট্রোল দেখান" : "অটো স্ক্রল");
    toggle.setAttribute("aria-pressed", enabled ? "true" : "false");
    floatToggle.setAttribute("aria-label", enabled ? "অটো স্ক্রল পজ করুন" : "অটো স্ক্রল চালু করুন");
    floatToggle.setAttribute("title", enabled ? "পজ" : "চালু");
    focus.setAttribute("aria-pressed", focused ? "true" : "false");
    focus.setAttribute("aria-label", focused ? "ফোকাস মোড বন্ধ করুন" : "ফোকাস মোড চালু করুন");
    focus.setAttribute("title", focused ? "ফোকাস বন্ধ" : "ফোকাস");
    const focusIcon = focus.querySelector(".ms");
    if(focusIcon) focusIcon.textContent = focused ? "fullscreen_exit" : "target";
    const focusText = focus.querySelector("span:not(.ms)");
    if(focusText) focusText.textContent = focused ? "ফোকাস বন্ধ" : "ফোকাস";
    speedValue.textContent = bn(factor()) + "×";
    slower.disabled = index <= 0;
    faster.disabled = index >= speeds.length - 1;
    floatBar.hidden = !enabled || floatCollapsed;
    bar.classList.toggle("is-panel-open", !floatBar.hidden);
    bar.classList.toggle("is-scrolling", enabled);
    document.body.classList.toggle("qx-manual-auto-scroll-on", enabled);
  }
  toggle.addEventListener("click", function(){
    if(window.qxAutoScroll.enabled()){
      floatCollapsed = false;
      sync();
    } else {
      floatCollapsed = false;
      window.qxAutoScroll.setEnabled(true);
    }
  });
  floatToggle.addEventListener("click", function(){
    window.qxAutoScroll.setEnabled(!window.qxAutoScroll.enabled());
    if(!window.qxAutoScroll.enabled()) floatCollapsed = false;
    sync();
  });
  collapse.addEventListener("click", function(){
    floatCollapsed = true;
    sync();
  });
  focus.addEventListener("click", function(){
    document.body.classList.toggle("qx-reader-focus");
    sync();
  });
  home.addEventListener("click", function(){
    const navHome = document.getElementById("navHome");
    if(navHome) navHome.click();
  });
  slower.addEventListener("click", function(){
    const index = speeds.indexOf(window.qxAutoScroll.speed());
    if(index > 0) window.qxAutoScroll.setSpeed(speeds[index - 1]);
  });
  faster.addEventListener("click", function(){
    const index = speeds.indexOf(window.qxAutoScroll.speed());
    if(index < speeds.length - 1) window.qxAutoScroll.setSpeed(speeds[index + 1]);
  });
  const readerSettings = document.getElementById("qxReaderSettings");
  const readerTop = document.getElementById("qxReaderTop");
  if(readerSettings) readerSettings.addEventListener("click", function(){
    if(typeof window.qxOpenSettingsPopup === "function") window.qxOpenSettingsPopup("quran");
  });
  if(readerTop) readerTop.addEventListener("click", function(){
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  document.addEventListener("qx-auto-scroll-change", sync);
  sync();
})();
 /* [READER-AUTO-SCROLL-CONTROLS] end */
function qxAyahIsInViewport(card, margin){
  if(!card) return false;
  const r = card.getBoundingClientRect();
  const pad = Math.max(0, Number(margin) || 0);
  return r.bottom >= pad && r.top <= window.innerHeight - pad;
}
function highlightPlayingCard(surahNo, ayahNo, forceScroll){
  document.querySelectorAll(".ayah.playing").forEach(el => el.classList.remove("playing"));
  const card = document.querySelector(`.ayah[data-key="${surahNo}:${ayahNo}"]`);
  if (card) {
    card.classList.add("playing");
    // Follow playback only when the user has not taken control of scrolling.
    if(forceScroll){
      card.scrollIntoView({ behavior: "auto", block: "center" });
    } else if(qxReaderSessionAutoScroll && !qxReaderUserScrolled){
      const hdr = document.querySelector("header");
      const barShown = audioBar && audioBar.style.display !== "none";
      const top = (hdr ? hdr.offsetHeight : 62) + 8;
      const bottom = window.innerHeight - (barShown ? audioBar.offsetHeight : 0) - 8;
      const r = card.getBoundingClientRect();
      const avail = bottom - top;
      const tooTall = r.height > avail;
      const visible = tooTall ? (r.top >= top && r.top <= bottom - 40) : (r.top >= top && r.bottom <= bottom);
      if(!visible){
        let target = window.scrollY + r.top - top;
        if(!tooTall) target -= (avail - r.height) / 2;
        window.scrollTo({ top: Math.max(0, target), behavior: qxScrollBehavior() });
      }
    }
  }
  // Mushaf pagination connection: if mushaf overlay open, show page containing this ayah
  try{
    const mushafOpen = document.body.classList.contains("qx-mushaf-open") || document.querySelector(".qx-mushaf-page");
    if(mushafOpen){
      const pNo = qxMushafPageForAyah(surahNo, ayahNo);
      if(pNo && typeof window.qxMushafCurrentPage!=="undefined" && window.qxMushafCurrentPage !== pNo){
        // do not auto-jump if user is manually scrolling mushaf; just update indicator
        const ind = document.getElementById("qxMushafAudioIndicator");
        if(ind){ ind.textContent = `পৃষ্ঠা ${pNo} · ${surahNo}:${ayahNo} বাজছে`; ind.dataset.page = pNo; }
      }
    }
    // always dispatch event for any listener (reader + mushaf)
    document.dispatchEvent(new CustomEvent("qx-audio-ayah", {detail:{s:surahNo, a:ayahNo}}));
  }catch(e){}
}

function playAyahAtIndex(idx){
  if (typeof window.qxStopFullSurahAudio === "function") {
    window.qxStopFullSurahAudio();
  }
  if (idx < 0 || idx >= currentPlaylist.length) {
    stopAudio();
    return;
  }
  currentPlayIdx = idx;
  if(typeof window.qxActivateAyahMediaSession === 'function') window.qxActivateAyahMediaSession();
  const item = currentPlaylist[idx];
  const rec = qxAudioDb.reciterNow();
  // P11: try offline blob first, revoke old blob url
  qxSafeRevokeAudioSrc(audioObj);
  const remoteUrl = `https://everyayah.com/data/${currentReciter}/${pad3(item.s.number)}${pad3(item.no)}.mp3`;
  // Async offline check
  qxAudioDb.get(qxAudioDb.keyFor(rec, item.s.number, item.no)).then(blob => {
    if(blob){
      audioObj.src = URL.createObjectURL(blob);
    } else {
      audioObj.src = remoteUrl;
    }
    audioObj.playbackRate = qxAudioSpeed;
    audioObj.volume = 1;
    audioTitle.textContent = `${item.s.englishName} · আয়াত ${toBn(item.no)}`;
    audioReciterLabel.textContent = getReciterName(currentReciter);
    qxAudioBarShow();
    highlightPlayingCard(item.s.number, item.no);
    try{ qxSaveLastAudio(item.s.number, item.no, idx); }catch(e){}
    // Ensure room tone ctx resumed on user gesture
    qxEnsureRoomTone();
    if(qxRoomCtx && qxRoomCtx.state === 'suspended') qxRoomCtx.resume().catch(()=>{});
    audioObj.play().then(() => {
      audioPlayPause.textContent = "{{pause}}";
      audioPlayPause.setAttribute("aria-label", "অডিও বিরতি দাও");
      qxPreloadNextAyah();
    }).catch(() => {
      showToast("অডিও লোড করা যায়নি। ইন্টারনেট সংযোগ চেক করুন।");
      audioPlayPause.textContent = "{{play_arrow}}";
      audioPlayPause.setAttribute("aria-label", "আবার চালাও");
    });
  }).catch(()=>{
    audioObj.src = remoteUrl;
    audioObj.playbackRate = qxAudioSpeed;
    audioObj.volume = 1;
    audioTitle.textContent = `${item.s.englishName} · আয়াত ${toBn(item.no)}`;
    audioReciterLabel.textContent = getReciterName(currentReciter);
    qxAudioBarShow();
    highlightPlayingCard(item.s.number, item.no);
    qxEnsureRoomTone();
    audioObj.play().then(() => {
      audioPlayPause.textContent = "{{pause}}";
      audioPlayPause.setAttribute("aria-label", "অডিও বিরতি দাও");
      qxPreloadNextAyah();
    }).catch(() => {
      showToast("অডিও লোড করা যায়নি। ইন্টারনেট সংযোগ চেক করুন।");
      audioPlayPause.textContent = "{{play_arrow}}";
      audioPlayPause.setAttribute("aria-label", "আবার চালাও");
    });
  });
}

function playAyahFromList(list, targetSurah, targetAyah){
  currentPlaylist = list;
  const idx = list.findIndex(x => x.s.number === targetSurah && x.no === targetAyah);
  if (idx >= 0) playAyahAtIndex(idx);
}

function stopAudio(){
  try{ audioObj.pause(); }catch(e){}
  qxSafeRevokeAudioSrc(audioObj);
  // Also revoke next preloaded if blob
  qxSafeRevokeAudioSrc(_nextAudioObj);
  if(_crossfadeRaf){ try{ cancelAnimationFrame(_crossfadeRaf); }catch(e){} _crossfadeRaf=null; }
  try{ audioObj.src = ""; }catch(e){}
  try{ _nextAudioObj.src = ""; }catch(e){}
  _nextPreloadedIdx = -1;
  audioBar.style.display = "none";
  if(qxAudioSleepTimerId){ clearTimeout(qxAudioSleepTimerId); qxAudioSleepTimerId=null; }
  if(audioSleepTimerBtn){ audioSleepTimerBtn.classList.remove('on'); audioSleepTimerBtn.setAttribute('aria-label','স্লিপ টাইমার'); }
  document.documentElement.classList.remove('qx-audio-open');
  document.body.classList.remove('qx-audio-open');
  window.qxHideSharedAudioFloat('ayah');
  currentPlayIdx = -1;
  qxRoomToneFade(0, 150);
  const statusEl = document.getElementById('audioStatus');
  if(statusEl) statusEl.textContent = '';
  document.querySelectorAll(".ayah.playing").forEach(el => el.classList.remove("playing"));
  try{
    if('mediaSession' in navigator){
      navigator.mediaSession.playbackState = 'none';
      navigator.mediaSession.metadata = null;
    }
  }catch(e){}
}

audioPlayPause.onclick = () => {
  if (!audioObj.src) return;
  if (audioObj.paused) {
    audioObj.play().then(() => audioPlayPause.textContent = "{{pause}}").catch(() => {});
  } else {
    audioObj.pause();
    audioPlayPause.textContent = "{{play_arrow}}";
  }
};
document.getElementById("audioPrev").onclick = () => {
  if (currentPlayIdx > 0) playAyahAtIndex(currentPlayIdx - 1);
};
document.getElementById("audioNext").onclick = () => {
  if (currentPlayIdx + 1 < currentPlaylist.length) playAyahAtIndex(currentPlayIdx + 1);
};
if(audioRepeatBtn){
  const repeatLabels = ['পুনরাবৃত্তি বন্ধ', 'সব আয়াত পুনরাবৃত্তি', 'বর্তমান আয়াত পুনরাবৃত্তি'];
  const repeatIcons = ['repeat', 'repeat', 'repeat_one'];
  function qxUpdateRepeatButton(){
    audioRepeatBtn.classList.toggle('on', qxAudioRepeatMode !== 0);
    audioRepeatBtn.dataset.repeatMode = String(qxAudioRepeatMode);
    audioRepeatBtn.setAttribute('aria-pressed', qxAudioRepeatMode !== 0 ? 'true' : 'false');
    audioRepeatBtn.setAttribute('aria-label', repeatLabels[qxAudioRepeatMode]);
    const icon = audioRepeatBtn.querySelector('.ms');
    if(icon) icon.textContent = repeatIcons[qxAudioRepeatMode];
    audioRepeatBtn.title = repeatLabels[qxAudioRepeatMode];
  }
  qxUpdateRepeatButton();
  audioRepeatBtn.onclick = () => {
    qxAudioRepeatMode = (qxAudioRepeatMode + 1) % 3;
    qxUpdateRepeatButton();
    qxClickFx(audioRepeatBtn);
  };
}
if(audioSpeedBtn){
  audioSpeedBtn.onclick = () => {
    const idx = QX_AUDIO_SPEEDS.indexOf(qxAudioSpeed);
    const nxt = QX_AUDIO_SPEEDS[(idx+1)%QX_AUDIO_SPEEDS.length];
    qxSetAudioSpeed(nxt);
    qxClickFx(audioSpeedBtn);
    if(window.showToast){ window.showToast("গতি: "+(nxt===1?"১":nxt)+"×"); }
  };
  let _spLongPress = 0;
  audioSpeedBtn.addEventListener('contextmenu', e=> e.preventDefault());
  audioSpeedBtn.addEventListener('touchstart', ()=>{ _spLongPress = Date.now(); }, {passive:true});
  audioSpeedBtn.addEventListener('touchend', async ()=>{
    if(Date.now()-_spLongPress < 500) return;
    if(typeof window.qxPromptAsync !== 'function') return;
    const v = await window.qxPromptAsync('গতি বেছে নিন: 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2', String(qxAudioSpeed), {title:'অডিও গতি', suggestions: QX_AUDIO_SPEEDS.map(x=>({v:String(x), t:x+"×"}))});
    if(v===null) return;
    const num = Number(String(v).trim());
    if(QX_AUDIO_SPEEDS.includes(num)) qxSetAudioSpeed(num);
  });
}
if(audioSleepTimerBtn){
  audioSleepTimerBtn.onclick = async () => {
    if(typeof window.qxPromptAsync !== 'function') return;
    const value = await window.qxPromptAsync('অডিও বন্ধ হওয়ার সময় বেছে নিন বা লিখুন (১–১৮০ মিনিট)। টাইমার বাতিল করতে ০ দিন।', '15', { title: 'স্লিপ টাইমার', suggestions: [{ v: '15', t: '১৫ মিনিট' }, { v: '30', t: '৩০ মিনিট' }, { v: '45', t: '৪৫ মিনিট' }, { v: '60', t: '৬০ মিনিট' }] });
    if(value === null) return;
    const minutes = Number.parseInt(String(value).trim(), 10);
    if(!Number.isInteger(minutes) || minutes < 0 || minutes > 180){
      showToast('১ থেকে ১৮০ মিনিটের মধ্যে সময় দিন, অথবা ০ লিখুন');
      return;
    }
    if(qxAudioSleepTimerId){ clearTimeout(qxAudioSleepTimerId); qxAudioSleepTimerId = null; }
    if(minutes === 0){
      audioSleepTimerBtn.classList.remove('on');
      audioSleepTimerBtn.setAttribute('aria-label', 'স্লিপ টাইমার');
      return;
    }
    audioSleepTimerBtn.classList.add('on');
    audioSleepTimerBtn.setAttribute('aria-label', minutes + ' মিনিট পরে অডিও বন্ধ হবে');
    qxAudioSleepTimerId = window.setTimeout(() => {
      try{ audioObj.pause(); }catch(e){}
      audioPlayPause.textContent = '{{play_arrow}}';
      audioPlayPause.setAttribute('aria-label', 'আবার চালাও');
      const statusEl = document.getElementById('audioStatus');
      if(statusEl) statusEl.textContent = '';
      audioSleepTimerBtn.classList.remove('on');
      audioSleepTimerBtn.setAttribute('aria-label', 'স্লিপ টাইমার');
      qxAudioSleepTimerId = null;
    }, minutes * 60 * 1000);
    qxClickFx(audioSleepTimerBtn);
  };
}
document.getElementById("audioClose").onclick = stopAudio;
try{ qxInitAudioHide(); }catch(e){}
/* দুটো অডিও এলিমেন্টেই (আসল ও প্রিলোড/ক্রসফেড) "ended" শোনা হয়: swap-এর পর নতুন মূল এলিমেন্টেও অটো-প্লে চলে */
function qxHandleAudioEnded(){
  // [AUDIO: range repeat]
  if(typeof qxAudioRange!=="undefined" && qxAudioRange && currentPlayIdx >= 0){
    const {start, end, repeat} = qxAudioRange;
    if(currentPlayIdx >= start && currentPlayIdx <= end){
      if(currentPlayIdx < end){
        const nxt = currentPlayIdx + 1;
        if(!qxStartPreloadedNext(nxt, false)) playAyahAtIndex(nxt);
        return;
      } else {
        qxAudioRangeLoopCount++;
        if(qxAudioRangeLoopCount < repeat){
          if(!qxStartPreloadedNext(start, false)) playAyahAtIndex(start);
          return;
        } else {
          qxClearAudioRange();
        }
      }
    } else {
      qxClearAudioRange();
    }
  }
  if(qxAudioRepeatMode === 2 && currentPlayIdx >= 0 && currentPlayIdx < currentPlaylist.length){
    // একই আয়াত আবার: নতুন করে লোড না করে শুরুতে ফিরে চালাই, তাই ফাঁক প্রায় নেই
    try{
      audioObj.currentTime = 0;
      audioObj.play().catch(() => playAyahAtIndex(currentPlayIdx));
    }catch(e){ playAyahAtIndex(currentPlayIdx); }
    return;
  }
  const hasNext = currentPlayIdx + 1 < currentPlaylist.length;
  if (qxAudioRepeatMode === 1 && currentPlaylist.length > 0) {
    const nextIndex = hasNext ? currentPlayIdx + 1 : 0;
    if(!qxStartPreloadedNext(nextIndex, false)) playAyahAtIndex(nextIndex);
    return;
  }
  if (autoPlayNext && hasNext) {
    // আগে-থেকে-প্রস্তুত পরের আয়াত থাকলে সঙ্গে সঙ্গে (ফেড ছাড়া) চালাই, নইলে স্বাভাবিক পথে
    if(!qxStartPreloadedNext(currentPlayIdx + 1, false)) playAyahAtIndex(currentPlayIdx + 1);
  } else {
    audioPlayPause.textContent = "{{play_arrow}}";
  }
}
[audioObj, _nextAudioObj].forEach(aud => aud.addEventListener("ended", () => { if (aud === audioObj) qxHandleAudioEnded(); }));
/* আয়াত শেষ হওয়ার ঠিক আগের মুহূর্ত ধরে পরের আয়াত শুরু করার সময় নির্ধারণ */
[audioObj, _nextAudioObj].forEach(aud => {
  aud.addEventListener("timeupdate", () => { if (aud === audioObj) qxMaybeScheduleHandoff(); });
  aud.addEventListener("playing", () => { if (aud === audioObj) qxMaybeScheduleHandoff(); });
  ["pause", "seeking", "emptied", "waiting"].forEach(ev => aud.addEventListener(ev, () => { if (aud === audioObj) qxClearHandoffTimer(); }));
});

/* Keep every ayah card's play/pause quick button in step with the audio element */
function qxSyncPlayButtons(){
  const cur = currentPlayIdx >= 0 ? currentPlaylist[currentPlayIdx] : null;
  const playing = !!cur && !audioObj.paused && !audioObj.ended;
  document.querySelectorAll(".ayah-play-btn").forEach(b => {
    const mine = !!cur && Number(b.dataset.s) === cur.s.number && Number(b.dataset.a) === cur.no;
    const want = mine && playing ? "pause" : "play_arrow";
    if (b.dataset.state !== want) {
      b.dataset.state = want;
      b.textContent = "{{" + want + "}}";
      b.title = want === "pause" ? "বিরতি দিন" : "তেলাওয়াত শুনুন";
      b.setAttribute("aria-label", b.title);
    }
    b.classList.toggle("on", mine);
  });
}
[audioObj, _nextAudioObj].forEach(aud => ["play", "playing", "pause", "ended", "emptied", "error"].forEach(ev => aud.addEventListener(ev, qxSyncPlayButtons)));

/* [AUDIO-PROGRESS-AND-BACKGROUND] start */
/* progress, network, lock-screen, background check, blob revoke, pause check */
(function(){
  const seek=document.getElementById('audioSeek');
  const curEl=document.getElementById('audioCurrentTime');
  const durEl=document.getElementById('audioDuration');
  const status=document.getElementById('audioStatus');
  const fillEl=document.getElementById('audioProgressFill');
  if(!seek||!curEl||!durEl||!status) return;
  const getMain = ()=> audioObj;
  const bnTime=function(s){
    if(!Number.isFinite(s)||s<0) s=0;
    const m=Math.floor(s/60), sec=Math.floor(s%60);
    return toBn(m)+':'+toBn(String(sec).padStart(2,'0'));
  };
  const updateProgress=function(){
    const aud = getMain();
    const d=aud.duration, t=aud.currentTime||0;
    curEl.textContent=bnTime(t);
    if(Number.isFinite(d)&&d>0){
      durEl.textContent=bnTime(d);
      if(document.activeElement!==seek) seek.value=String(Math.round(t/d*1000));
      seek.disabled=false;
    }else{durEl.textContent='০:০০';seek.value='0';seek.disabled=true;}
    if(fillEl) fillEl.style.width=(Number(seek.value)/10)+'%';
  };
  seek.addEventListener('input',function(){
    const aud = getMain();
    if(Number.isFinite(aud.duration)&&aud.duration>0){
      aud.currentTime=(Number(seek.value)/1000)*aud.duration;
      updateProgress();
    }
  });
  function bindAud(aud){
    if(!aud || aud._qxP4Bound) return;
    aud._qxP4Bound = true;
    aud.addEventListener('timeupdate',function(){ if(aud===getMain()) updateProgress(); });
    aud.addEventListener('durationchange',function(){ if(aud===getMain()) updateProgress(); });
    aud.addEventListener('loadedmetadata',function(){
      if(aud!==getMain()) return;
      updateProgress();
      status.textContent='';
      // MediaMetadata
      try{
        const item=currentPlaylist[currentPlayIdx];
        if(item && 'mediaSession' in navigator && 'MediaMetadata' in window){
          navigator.mediaSession.metadata=new MediaMetadata({title:'আয়াত '+toBn(item.no),artist:getReciterName(currentReciter),album:item.s.englishName+' · Quranix'});
        }
      }catch(e){}
    });
    aud.addEventListener('waiting',function(){ if(aud===getMain()) status.textContent='অডিও লোড হচ্ছে…'; });
    aud.addEventListener('playing',function(){
      if(aud!==getMain()) return;
      status.textContent='';
      try{ if('mediaSession' in navigator) navigator.mediaSession.playbackState='playing'; }catch(e){}
      audioPlayPause.textContent='{{pause}}';
      // P11: background check - ensure room tone off when playing
      qxRoomToneFade(0, 150);
    });
    aud.addEventListener('pause',function(){
      if(aud!==getMain()) return;
      try{ if('mediaSession' in navigator && aud.src) navigator.mediaSession.playbackState='paused'; }catch(e){}
      // বিরতির সময় স্ট্যাটাস লাইন খালি থাকে।
      if(aud.src && !aud.ended){
        status.textContent='';
      }
    });
    aud.addEventListener('error',function(){
      if(aud!==getMain() || !aud.src) return;
      status.textContent=navigator.onLine?'অডিও পাওয়া যাচ্ছে না — আবার চেষ্টা করো':'ইন্টারনেট সংযোগ নেই';
      audioPlayPause.textContent='{{play_arrow}}';
    });
    aud.addEventListener('emptied',function(){
      if(aud!==getMain()) return;
      seek.value='0';seek.disabled=true;curEl.textContent='০:০০';durEl.textContent='০:০০';status.textContent='';
      if(fillEl) fillEl.style.width='0%';
      // P11: revoke blob on emptied to prevent leak
      qxSafeRevokeAudioSrc(aud);
    });
    aud.addEventListener('timeupdate',function(){
      if(aud!==getMain()) return;
      if('mediaSession' in navigator && navigator.mediaSession.setPositionState && Number.isFinite(aud.duration) && aud.duration>0){
        try{navigator.mediaSession.setPositionState({duration:aud.duration,playbackRate:aud.playbackRate,position:Math.min(aud.currentTime,aud.duration)});}catch(e){}
      }
    });
  }
  bindAud(audioObj);
  bindAud(_nextAudioObj);
  // Re-bind after swap
  const origRebind = window.qxRebindAudioEvents;
  window.qxRebindAudioEvents = function(){
    try{ if(origRebind) origRebind(); }catch(e){}
    bindAud(audioObj);
    bindAud(_nextAudioObj);
  };
  window.addEventListener('online',function(){if(status.textContent==='ইন্টারনেট সংযোগ নেই')status.textContent='সংযোগ ফিরে এসেছে';});
  window.addEventListener('offline',function(){const aud=getMain(); if(aud.paused)status.textContent='অফলাইন — সংরক্ষিত অডিও থাকলে চালানো যাবে';});
  // P11: background check - audio should continue in background, do NOT pause on visibilitychange
  document.addEventListener('visibilitychange',function(){
    // Explicitly do nothing - let audio continue
    // If browser pauses, try resume if was playing
    if(document.visibilityState === 'visible'){
      // No auto-resume, just ensure status correct
    }
  });
  function activateAyahMediaSession(){
    if(!('mediaSession' in navigator)) return;
    const session = navigator.mediaSession;
    const action = function(name, handler){ try{ session.setActionHandler(name, handler); }catch(e){} };
    const item = currentPlaylist[currentPlayIdx];
    try{
      if(item && 'MediaMetadata' in window){
        session.metadata = new MediaMetadata({
          title: 'আয়াত ' + toBn(item.no),
          artist: getReciterName(currentReciter),
          album: item.s.englishName + ' · Quranix'
        });
      }
      session.playbackState = getMain().paused ? 'paused' : 'playing';
    }catch(e){}
    action('play', function(){ getMain().play().catch(function(){}); });
    action('pause', function(){ getMain().pause(); });
    action('previoustrack', function(){ if(currentPlayIdx > 0) playAyahAtIndex(currentPlayIdx - 1); });
    action('nexttrack', function(){ if(currentPlayIdx + 1 < currentPlaylist.length) playAyahAtIndex(currentPlayIdx + 1); });
    action('seekto', function(details){
      try{
        const aud = getMain();
        if(details.fastSeek && 'fastSeek' in aud) aud.fastSeek(details.seekTime);
        else aud.currentTime = details.seekTime;
      }catch(e){}
    });
    action('seekbackward', function(details){ try{ getMain().currentTime = Math.max(0, getMain().currentTime - (details.seekOffset || 10)); }catch(e){} });
    action('seekforward', function(details){ try{ const aud=getMain(); aud.currentTime = Math.min(aud.duration || Infinity, aud.currentTime + (details.seekOffset || 10)); }catch(e){} });
  }
  window.qxActivateAyahMediaSession = activateAyahMediaSession;
  activateAyahMediaSession();
  updateProgress();
})();
/* [AUDIO-PROGRESS-AND-BACKGROUND] end */


/* স্ক্রল স্মুথ হবে কি না: সিস্টেম সেটিং বা অ্যাপের "অ্যানিমেশন কম" চালু থাকলে স্মুথ নয় */
function qxScrollBehavior(){
  const rm = document.documentElement.hasAttribute("data-reduced-motion") || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return rm ? "auto" : "smooth";
}
function lsGet(k,d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } }
function lsSet(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }

/* P9 v2.0.32 — F-05: তাফসির HTML allowlist sanitizer (লাইব্রেরি ছাড়া, অফলাইনে চলে)
   শুধু নিচের ট্যাগ থাকে, কোনো attribute থাকে না। বিপজ্জনক ট্যাগ লেখাসহ বাদ যায়,
   অন্য অচেনা ট্যাগ খুলে ভেতরের লেখা রাখা হয়। */
const QX_SAFE_TAGS = new Set(["p","br","b","strong","i","em","u","ul","ol","li","blockquote","span","div","sub","sup","small","h1","h2","h3","h4","h5","h6"]);
const QX_DROP_TAGS = new Set(["script","style","iframe","object","embed","link","meta","form","input","button","textarea","select","svg","math","template","noscript","title"]);
function safeHtml(html){
  const doc = new DOMParser().parseFromString(String(html == null ? "" : html), "text/html");
  const out = document.createElement("div");
  (function walk(src, dst){
    src.childNodes.forEach(n => {
      if (n.nodeType === 3) { dst.appendChild(document.createTextNode(n.nodeValue)); return; }
      if (n.nodeType !== 1) return;
      const t = n.tagName.toLowerCase();
      if (QX_DROP_TAGS.has(t)) return;
      if (QX_SAFE_TAGS.has(t)) { const e = document.createElement(t); walk(n, e); dst.appendChild(e); }
      else walk(n, dst);
    });
  })(doc.body, out);
  return out.innerHTML;
}

/* Sources & references: one list used by the settings sheet and the menu popup. */
window.qxSourcesHtml = function(){
  const A = (u, t) => '<a href="' + u + '" target="_blank" rel="noopener">' + (t || u.replace(/^https:\/\//, '')) + '</a>';
  const SECTIONS = [
    ['কুরআনের পাঠ ও অনুবাদ', [
      'আরবি পাঠ: Tanzil Project, AlQuran Cloud-এর মাধ্যমে · ' + A('https://tanzil.net') + ' · ' + A('https://alquran.cloud') + ' · অ্যাপের সাথে অফলাইন',
      'বাংলা অনুবাদ (মাওলানা মুহিউদ্দীন খান): AlQuran Cloud সংস্করণ bn.bengali · অ্যাপের সাথে অফলাইন',
      'বাংলা অনুবাদ (ড. আবু বকর মুহাম্মাদ যাকারিয়া): প্রকাশক King Fahd Glorious Quran Printing Complex, উৎস ' + A('https://quranenc.com') + ' · সংস্করণ V1.1.1 · ডাউনলোড করে অফলাইনে ব্যবহার করা যায়',
      'ইংরেজি অনুবাদ (Saheeh International, Yusuf Ali, Muhammad Asad): AlQuran Cloud API · ' + A('https://alquran.cloud') + ' · অনলাইন সংস্করণ',
      'ইংরেজি অনুবাদ (Marmaduke Pickthall, 1930): en.pickthall · AlQuran Cloud API · ডাউনলোড করে অ্যাপের স্টোরেজে অফলাইনে রাখা যায়; মূল ১৯৩০ সংস্করণ পাবলিক ডোমেইন হিসেবে নথিভুক্ত ' + A('https://en.wikisource.org/wiki/The_Meaning_of_the_Glorious_Koran'),
      'শব্দে শব্দে অর্থ ও উচ্চারণ: Quran.com API v4 · ' + A('https://quran.com') + ' · ইন্টারনেট প্রয়োজন'
    ]],
    ['তাফসির', [
      'তাফসির ইবনে কাসীর (বাংলা): তাওহীদ পাবলিকেশন্স · Quran.com রিসোর্স ১৬৪ · ডিফল্ট তাফসির; ইন্টারনেট পেলে নিজে থেকে ডাউনলোড হয়ে অফলাইনে থাকে',
      'ডেটা-উৎস: spa5k/tafsir_api (MIT লাইসেন্স) · ' + A('https://github.com/spa5k/tafsir_api')
    ]],
    ['হাদিস', [
      'ছয় হাদিসগ্রন্থের বাংলা ও আরবি ডেটা: KafelaNetwork Hadith API (কমিউনিটি GitHub ডেটাসেট, অফিসিয়াল প্রকাশকের API নয়) · ' + A('https://github.com/kafelanetwork/hadith-api'),
      'অ্যাপে বিল্ট-ইন হাদিস, ৯৯ নাম ও দোয়া: প্রতিটির সাথে দেওয়া রেফারেন্স মূল গ্রন্থে মিলিয়ে নিন'
    ]],
    ['বিষয়ভিত্তিক আয়াত ও শব্দার্থ', [
      'ধাতু (Root), শব্দের সংখ্যা ও আয়াতের তালিকা: Quranic Arabic Corpus (Morphology v0.4) · ' + A('https://corpus.quran.com') + ' · ধাতু ধরে গণনা, তাই সংখ্যা চূড়ান্ত হিসাব নয়'
    ]],
    ['অডিও তিলাওয়াত', [
      'EveryAyah.com থেকে (অনলাইন, অথবা ডাউনলোড করে অফলাইন) · ' + A('https://everyayah.com'),
      'কারি: সৌদ আশ-শুরাইম (ডিফল্ট), মিশারি আল-আফাসি, আব্দুল বাসিত (মুরাত্তাল), আব্দুর রহমান আস-সুদাইস, মাহের আল-মুআইকলি',
      'প্রতিটি কারির সম্পূর্ণ অডিও ডাউনলোড ম্যানেজার থেকে আলাদাভাবে ডাউনলোড করা যায়'
        ]],
    ['ডাউনলোড করা ডেটা', [
      'ডাউনলোড করা অনুবাদ, তাফসির, হাদিস ও অডিও শুধু এই ডিভাইসের অ্যাপ/ব্রাউজার স্টোরেজে থাকে। ডাউনলোড ম্যানেজার থেকে যেকোনো সময় মুছে ফেলা যায়।'
    ]],
    ['নামাজের সময়ের এলাকা', [
      'উপজেলার আনুমানিক স্থানাঙ্ক: nuhil/bangladesh-geocode (MIT লাইসেন্স) · ' + A('https://github.com/nuhil/bangladesh-geocode') + ' · অ্যাপের সাথে অফলাইন'
    ]],
    ['ফন্ট ও আইকন', [
      'Hind Siliguri (Indian Type Foundry, SIL Open Font License 1.1) — অ্যাপের সাথেই সংরক্ষিত, অফলাইনে চলে',
      'Noto Naskh Arabic (The Noto Project Authors, SIL Open Font License 1.1) — আরবি ডিফল্ট ফন্ট, অ্যাপের সাথে সংরক্ষিত',
      'Material Symbols Rounded (Google)'
    ]]
  ];
  return SECTIONS.map(s => '<div class="src-sec"><b>' + s[0] + '</b>' + s[1].map(x => '<div class="src-item">• ' + x + '</div>').join('') + '</div>').join('') +
    '<div class="src-note">তৃতীয় পক্ষের ডেটাসেটে ভুল বা অসম্পূর্ণতা থাকতে পারে। ধর্মীয় সিদ্ধান্তের আগে মূল গ্রন্থ বা যোগ্য আলেমের কাছে যাচাই করুন।</div>';
};
// Slugs come from the spa5k/tafsir_api edition list (ids are Quran.com resource ids).
// First item is the default tafsir; its package is installed offline automatically.
const TAFSIRS = [
  [164,"তাফসির ইবনে কাসীর","bn-tafseer-ibn-e-kaseer"],
  [32,"তাফসির আহসানুল বায়ান","bn-tafsir-ahsanul-bayaan"],
  [33,"তাফসির আবু বকর মুহাম্মাদ যাকারিয়া","bn-tafsir-abu-bakr-zakaria"]
];
const TAFSIR_CDN = "https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@v1.2.3/tafsir/";
// Fallback when the pinned release does not contain an edition.
/* NOTE: ফলব্যাক ref-ও কমিট হ্যাশে পিন করা আছে। */
const TAFSIR_CDN_FALLBACK_REF = "311a038";
const TAFSIR_CDN_MAIN = "https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@" + TAFSIR_CDN_FALLBACK_REF + "/tafsir/";
const TAFSIR_RAW_CDN = "https://raw.githubusercontent.com/spa5k/tafsir_api/v1.2.3/tafsir/";
function getTafsirSlug(id){ const item=TAFSIRS.find(t=>Number(t[0])===Number(id)); return item?item[2]:""; }
let tafsirId = lsGet("tafsirId", 164);
/* সরানো তাফসিরের (যেমন ফাতহুল মাজীদ, ৩৮১) পুরনো সেভ করা আইডি থাকলে ডিফল্টে ফেরে */
if (!TAFSIRS.some(t => Number(t[0]) === Number(tafsirId))) { tafsirId = 164; lsSet("tafsirId", 164); }
async function shareTextOrCopy(text, title, copyMessage){
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title: title || "Quranix", text: text });
      return true;
    } catch (error) {
      // A user-cancelled share is not a failure; do not unexpectedly copy instead.
      if (error && error.name === "AbortError") return false;
      if (typeof copyText === "function") {
        return await copyText(text, copyMessage || "শেয়ার করা যায়নি, টেক্সট কপি করা হয়েছে!");
      }
      return false;
    }
  }
  if (typeof copyText === "function") {
    return await copyText(text, copyMessage || "শেয়ার সমর্থিত নয়, টেক্সট কপি করা হয়েছে!");
  }
  return false;
}

async function copyText(text, okMsg){
  const notify = function(message){
    if (typeof showToast === "function") showToast(message);
  };
  const done = function(){ if (okMsg !== false) notify(okMsg || "কপি হয়েছে!"); return true; };
  const manualCopy = function(){
    try {
      window.qxShowAlert("স্বয়ংক্রিয়ভাবে কপি করা যায়নি। নিচের লেখাটি ম্যানুয়ালি কপি করুন:\n\n"+String(text).slice(0,500), function(){
        notify("টেক্সটটি নির্বাচন করে কপি করুন।");
      });
      return true;
    } catch(e) {}
    notify("কপি করা যায়নি।");
    return false;
  };
  const legacyCopy = function(){
    let field = null;
    try {
      field = document.createElement("textarea");
      field.value = String(text);
      field.setAttribute("readonly", "");
      field.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;opacity:0;";
      document.body.appendChild(field);
      field.focus();
      field.select();
      field.setSelectionRange(0, field.value.length);
      if (document.execCommand("copy")) return done();
    } catch(e) {
      // Continue to the visible manual-copy fallback.
    } finally {
      if (field && field.parentNode) field.parentNode.removeChild(field);
    }
    return manualCopy();
  };
  if (navigator.clipboard && window.isSecureContext && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(String(text));
      return done();
    } catch(e) {
      return legacyCopy();
    }
  }
  return legacyCopy();
}
/* আয়াতের তাফসির-পপআপে লেখা ছোট ছোট ব্লকে বসায় (লেখা বদলায় না; text node দিয়ে, innerHTML নয়) */
function qxRenderTafsirBlocks(el, raw){
  const src = String(raw == null ? "" : raw).replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n");
  const plain = new DOMParser().parseFromString(src, "text/html").body.textContent || "";
  el.replaceChildren();
  qxTfpBlocks(plain, 320, 220).forEach(b => {
    if (b.type === "heading") { const h = document.createElement("h4"); h.className = "qx-tfp-h"; h.textContent = b.text; el.appendChild(h); }
    else if (b.type === "note") {
      const n = document.createElement("div"); n.className = "qx-tfp-note qx-tafsir-block";
      const no = document.createElement("span"); no.className = "qx-tfp-note-no"; no.textContent = b.no;
      const tx = document.createElement("span"); tx.className = "qx-tfp-note-tx"; qxTfpFill(tx, b.text);
      n.appendChild(no); n.appendChild(tx); el.appendChild(n);
    } else { const p = document.createElement("p"); p.className = "qx-tafsir-block"; qxTfpFill(p, b.text); el.appendChild(p); }
  });
}
// [SHEET: Tafseer] start - Phase 3.3 Dedicated redesign
async function openTafseer(surahNo, ayahNo, label){
  const tfEntry = TAFSIRS.find(t => t[0] === tafsirId) || TAFSIRS[0];
  const tfName = tfEntry ? tfEntry[1] : "তাফসির";
  const previousFocus = document.activeElement;
  const overlay = document.createElement("div"); overlay.className = "modal-overlay qx-tafsir-overlay";
  const content = document.createElement("div"); content.className = "modal-content qx-tafsir-modal"; content.setAttribute("role", "dialog"); content.setAttribute("aria-modal", "true"); content.setAttribute("aria-labelledby", "tafseerDialogTitle"); content.tabIndex = -1;
  
  // Header with hierarchy: Surah + Ayah + Tafsir title
  const header = document.createElement("div"); header.className = "modal-header qx-tafsir-header";
  const headerMeta = document.createElement("div"); headerMeta.className = "qx-tafsir-header-meta";
  const h3 = document.createElement("h3"); h3.id = "tafseerDialogTitle"; h3.className = "qx-tafsir-title";
  // Try to get Surah name from QURAN_DATA if available
  let surahName = "";
  try {
    if(typeof QURAN_DATA !== 'undefined' && QURAN_DATA[surahNo-1]) {
      surahName = QURAN_DATA[surahNo-1].name || QURAN_DATA[surahNo-1].bnName || "";
    }
  } catch(e) {}
  const surahLabel = surahName ? surahName + " · " : "";
  h3.textContent = surahLabel + label;
  const sub = document.createElement("small"); sub.className = "qx-tafsir-subtitle"; sub.textContent = tfName;
  headerMeta.appendChild(h3); headerMeta.appendChild(sub);
  const close = document.createElement("button"); close.className = "close-btn"; close.textContent = "{{close}}";
  const dismissTafsir = () => { overlay.remove(); document.removeEventListener("keydown", onTafsirKeydown); if (previousFocus && previousFocus.isConnected) previousFocus.focus(); };
  const onTafsirKeydown = (e) => { if (e.key === "Escape") { e.preventDefault(); dismissTafsir(); } };
  close.setAttribute("aria-label", "তাফসির বন্ধ করুন"); close.onclick = dismissTafsir;
  header.appendChild(headerMeta); header.appendChild(close);
  content.appendChild(header);
  
  // Body with distinct sections: Arabic, Bengali, Tafsir
  const body = document.createElement("div"); body.className = "tafseer-body qx-tafsir-body" + (Number(tafsirId) === 164 ? " tafseer-ibn-kathir" : "");
  
  // Try to get Arabic and Bengali from current ayah if available
  let arText = "", bnText = "";
  try {
    const curAyah = document.querySelector('.ayah[data-surah="'+surahNo+'"][data-ayah="'+ayahNo+'"]');
    if(curAyah){
      const arEl = curAyah.querySelector('.ar'); if(arEl) arText = arEl.textContent.trim();
      const bnEl = curAyah.querySelector('.bn'); if(bnEl) bnText = bnEl.textContent.trim();
    }
  } catch(e) {}
  
  const arDiv = document.createElement("div"); arDiv.className = "qx-tafsir-ar"; if(arText) arDiv.textContent = arText; else arDiv.style.display = "none";
  const bnDiv = document.createElement("div"); bnDiv.className = "qx-tafsir-bn"; if(bnText) bnDiv.textContent = bnText; else bnDiv.style.display = "none";
  const tafsirContent = document.createElement("div"); tafsirContent.className = "qx-tafsir-content"; tafsirContent.textContent = "তাফসির লোড হচ্ছে…";
  
  body.appendChild(arDiv); body.appendChild(bnDiv); body.appendChild(tafsirContent);
  
  // Navigation: prev/next ayah
  const nav = document.createElement("div"); nav.className = "qx-tafsir-nav";
  const prevBtn = document.createElement("button"); prevBtn.className = "qx-btn ghost"; prevBtn.innerHTML = "{{chevron_left}} পূর্ববর্তী";
  const nextBtn = document.createElement("button"); nextBtn.className = "qx-btn ghost"; nextBtn.innerHTML = "পরবর্তী {{chevron_right}}";
  prevBtn.onclick = () => { if(ayahNo > 1){ dismissTafsir(); openTafseer(surahNo, ayahNo-1, "আয়াত " + (ayahNo-1)); } };
  nextBtn.onclick = () => { dismissTafsir(); openTafseer(surahNo, ayahNo+1, "আয়াত " + (ayahNo+1)); };
  if(ayahNo <= 1) prevBtn.disabled = true;
  const pageBtn = document.createElement("button"); pageBtn.className = "qx-btn qx-tafsir-pagebtn"; pageBtn.textContent = "তাফসির পেজে দেখুন";
  pageBtn.onclick = () => { dismissTafsir(); qxTfpOpenAt(surahNo, ayahNo); };
  nav.appendChild(prevBtn); nav.appendChild(nextBtn); nav.appendChild(pageBtn);

  content.appendChild(body);
  content.appendChild(nav);
  overlay.appendChild(content);
  overlay.onclick = (e) => { if (e.target === overlay) dismissTafsir(); };
  document.body.appendChild(overlay); document.addEventListener("keydown", onTafsirKeydown); close.focus();

  try {
    const cacheKey = `tafseer:${tafsirId}:${surahNo}:${ayahNo}`;
    const cached = cacheGet(cacheKey);
    if (cached) {
      qxRenderTafsirBlocks(tafsirContent, cached);
      return;
    }
    if (window.quranixPackageStore) {
      const offlineTafsir = await window.quranixPackageStore.getTafsir(tafsirId, surahNo, ayahNo);
      if (offlineTafsir) {
        qxRenderTafsirBlocks(tafsirContent, offlineTafsir);
        return;
      }
    }
    const tafsirSlug = getTafsirSlug(tafsirId);
    if (!tafsirSlug) throw new Error("Unknown tafsir edition");
    let r = await fetch(`${TAFSIR_CDN}${tafsirSlug}/${surahNo}/${ayahNo}.json`);
    if (r.status === 404) {
      try { const r2 = await fetch(`${TAFSIR_CDN_MAIN}${tafsirSlug}/${surahNo}/${ayahNo}.json`); if (r2.ok) r = r2; } catch(e) {}
    }
    if (r.status === 404) {
      tafsirContent.textContent = "এই আয়াতের জন্য নির্বাচিত তাফসিরে আলাদা ব্যাখ্যা নেই।";
      return;
    }
    if (!r.ok) throw new Error("Tafsir API HTTP " + r.status);
    const j = await r.json();
    if (j && j.text) {
      cacheSet(cacheKey, j.text);
      qxRenderTafsirBlocks(tafsirContent, j.text);
    } else {
      tafsirContent.textContent = "এই আয়াতের তাফসির পাওয়া যায়নি।";
    }
  } catch(e) {
    tafsirContent.textContent = "তাফসির লোড করা যায়নি। ইন্টারনেট সংযোগ চেক করুন।";
  }
}
// [SHEET: Tafseer] end

let currentEdition = lsGet("edition", "bn.bengali");
document.getElementById("transSel").value = currentEdition;
document.getElementById("transSel").onchange = (e) => {
  currentEdition = e.target.value;
  lsSet("edition", currentEdition);
  if (reading) {
    if (reading.t === "s") openSurah(reading.n, window.scrollY);
    else if (reading.t === "j") openJuz(reading.n, window.scrollY);
  }
};

const app = document.getElementById("app");
const titleEl = document.getElementById("title");
const backBtn = document.getElementById("back");
const controls = document.getElementById("controls");
const qEl = document.getElementById("q");
const tabsEl = document.getElementById("tabs");
const navEl = document.getElementById("nav");
let mode = "quran";
let tmr = null;
function stopTimer(){ if (tmr) { clearInterval(tmr); tmr = null; } }

let surahs = [];
let tab = "all";
let fs = 30;
try { fs = parseInt(localStorage.getItem("fs")) || 30; } catch(e){}
document.documentElement.style.setProperty("--qx-fs-ar", fs + "px");

const TABS = [["all","সূরা"],["dict","শব্দার্থ"],["topic","বিষয়"],["juz","পারা"]];

/* [QURAN-LIST-TABS] start
   কুরআন তালিকার অভ্যন্তরীণ নেভিগেশন: সূরা, পারা, মাক্কী ও মাদানী।
   মূল কুরআন হোমে সরাসরি তালিকা দেখায়; আলাদা category-tile landing page নেই। */
const QX_QURAN_LIST_TABS = ["all", "juz", "Meccan", "Medinan"];
/* [QURAN-LIST-TABS] end */

function toBn(n){ return String(n).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]); }

/* --- সংরক্ষিত: বুকমার্ক ও ফেভারিট একটাই ফিচার ---
   items: {c:"quran|hadith|dua", id, f:ফোল্ডার id বা null, ts, snap}, folders: {id, name} */
let saved = lsGet("saved", null);
if (!saved || !Array.isArray(saved.items) || !Array.isArray(saved.folders)) {
  saved = { items: [], folders: [] };
  lsGet("bm", []).forEach(k => saved.items.push({ c: "quran", id: k, f: null, ts: Date.now() }));
  lsSet("saved", saved);
}
function qxSaveStore(){ lsSet("saved", saved); }
function savedFind(c, id){ return saved.items.find(x => x.c === c && x.id === id); }
function savedHas(c, id){ return !!savedFind(c, id); }
function savedToggle(c, id, snap){
  const i = saved.items.findIndex(x => x.c === c && x.id === id);
  if (i >= 0) saved.items.splice(i, 1); else saved.items.push({ c: c, id: id, f: null, ts: Date.now(), snap: snap || null, label: null, color: null });
  qxSaveStore();
  return i < 0;
}
function qxSavedFromBackup(d){
  if (!d || typeof d !== "object" || Array.isArray(d)) return null;

  if (d.saved !== undefined) {
    const raw = d.saved;
    if (!raw || typeof raw !== "object" || Array.isArray(raw) ||
        !Array.isArray(raw.items) || !Array.isArray(raw.folders) ||
        raw.items.length > 10000 || raw.folders.length > 500) return null;

    const folders = [];
    const folderIds = new Set();
    for (const folder of raw.folders) {
      if (!folder || typeof folder !== "object" || Array.isArray(folder) ||
          typeof folder.id !== "string" || !/^[A-Za-z0-9_-]{1,80}$/.test(folder.id) ||
          typeof folder.name !== "string" || !folder.name.trim() || folder.name.trim().length > 80 ||
          folderIds.has(folder.id)) return null;
      folderIds.add(folder.id);
      folders.push({ id: folder.id, name: folder.name.trim() });
    }

    const items = [];
    for (const item of raw.items) {
      if (!item || typeof item !== "object" || Array.isArray(item) ||
          !["quran", "hadith", "dua"].includes(item.c) ||
          typeof item.id !== "string" || !item.id.trim() || item.id.length > 160 ||
          /[\u0000-\u001f\u007f]/.test(item.id)) return null;

      if (item.c === "quran") {
        const parts = item.id.split(":");
        const surah = Number(parts[0]), ayah = Number(parts[1]);
        if (parts.length !== 2 || !Number.isInteger(surah) || surah < 1 || surah > 114 ||
            !Number.isInteger(ayah) || ayah < 1 || ayah > 286) return null;
      }

      const cleanItem = {
        c: item.c,
        id: item.id.trim(),
        f: typeof item.f === "string" && folderIds.has(item.f) ? item.f : null,
        ts: Number.isFinite(item.ts) ? item.ts : Date.now(),
        label: typeof item.label === "string" ? item.label.trim().slice(0, 80) : null,
        color: ["yellow", "green", "blue", "pink", "purple"].includes(item.color) ? item.color : null
      };

      if (item.snap && typeof item.snap === "object" && !Array.isArray(item.snap)) {
        const snap = {};
        const stringLimits = {
          title: 500, ar: 20000, bn: 20000, en: 4000,
          ref: 4000, src: 4000, book: 200
        };
        Object.keys(stringLimits).forEach(function(key) {
          if (typeof item.snap[key] === "string") {
            snap[key] = item.snap[key].slice(0, stringLimits[key]);
          }
        });
        ["chapter", "hid"].forEach(function(key) {
          const value = item.snap[key];
          if (Number.isFinite(value) || (typeof value === "string" && value.length <= 80)) {
            snap[key] = value;
          }
        });
        cleanItem.snap = snap;
      } else {
        cleanItem.snap = null;
      }
      items.push(cleanItem);
    }
    return { items: items, folders: folders };
  }

  if (d.bm !== undefined) {
    if (!Array.isArray(d.bm) || d.bm.length > 10000 ||
        d.bm.some(function(key) {
          if (typeof key !== "string") return true;
          const parts = key.split(":");
          const surah = Number(parts[0]), ayah = Number(parts[1]);
          return parts.length !== 2 || !Number.isInteger(surah) || surah < 1 || surah > 114 ||
            !Number.isInteger(ayah) || ayah < 1 || ayah > 286;
        })) return null;
    return {
      items: d.bm.map(k => ({ c: "quran", id: k, f: null, ts: Date.now(), snap: null })),
      folders: []
    };
  }
  return null;
}
let last = lsGet("last", null);
let reading = null;
/* [READER: Reading history & last position] */
let qxReadingHistory = lsGet("readingHistory", []);
function qxSaveHistory(){ try{ lsSet("readingHistory", qxReadingHistory); }catch(e){} }
function qxPushHistory(entry){
  if(!entry || !entry.t || !entry.n) return;
  // dedup same surah/juz/mushaf page
  const key = entry.t+":"+entry.n+(entry.ayah?":"+entry.ayah:"");
  qxReadingHistory = qxReadingHistory.filter(x=>{
    const k = x.t+":"+x.n+(x.ayah?":"+x.ayah:"");
    return k!==key;
  });
  qxReadingHistory.unshift({t:entry.t,n:entry.n,y:entry.y||0,ayah:entry.ayah||null,m:entry.m||null,at:entry.at||Date.now()});
  if(qxReadingHistory.length>20) qxReadingHistory.length=20;
  qxSaveHistory();
}
function qxGetReadingHistory(){ return qxReadingHistory.slice(); }
const bmKey = a => a.s.number + ":" + a.no;
function saveScroll(){ if (reading && last) { last.y = window.scrollY; lsSet("last", last); } }
function restoreReaderScroll(y, renderToken){
  const target = Math.max(0, Number(y) || 0);
  if (!target) return;
  // A delayed restore must never scroll a newer reader opened in the meantime.
  const apply = () => {
    if (renderToken !== readerRenderToken || !reading) return;
    window.scrollTo({ top: target, left: 0, behavior: "instant" });
  };
  requestAnimationFrame(() => requestAnimationFrame(apply));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => requestAnimationFrame(apply)).catch(() => {});
  }
}
let scrollSaveTimer = 0;
function qxMarkReaderUserScroll(){ if(reading && !document.body.classList.contains("qx-mushaf-open")){ qxReaderUserScrolled = true; qxStopAutoScrollByUser(); } }
window.addEventListener("wheel", qxMarkReaderUserScroll, { passive:true });
window.addEventListener("pointerdown", event => {
  if(!reading || !qxAutoScrollEnabled || document.body.classList.contains("qx-mushaf-open")) return;
  const onScrollbarEdge = event.clientX <= 16 || window.innerWidth - event.clientX <= 16;
  if(onScrollbarEdge && (event.target === document.documentElement || event.target === document.body)){
    qxMarkReaderUserScroll();
  }
}, true);
let qxTouchY0 = null;
window.addEventListener("touchstart", e => { const t = e.touches && e.touches[0]; qxTouchY0 = t ? t.clientY : null; }, { passive:true });
// শুধু আসল টানা (drag) ব্যবহারকারীর স্ক্রল ধরা হয়; বাটনে ট্যাপ বা প্লেয়ার বারে স্পর্শ নয়
window.addEventListener("touchmove", e => {
  if(!reading || qxTouchY0 === null || document.body.classList.contains("qx-mushaf-open")) return;
  const t = e.touches && e.touches[0];
  if(!t) return;
  if(e.target && e.target.closest && e.target.closest("#audioBar, #audioFloat, input[type='range']")) return;
  if(Math.abs(t.clientY - qxTouchY0) > 10){ qxReaderUserScrolled = true; qxStopAutoScrollByUser(); }
}, { passive:true });
// প্লে / আগের / পরের বা আয়াতের ▷ বাটনে চাপলে অটো স্ক্রল আবার চালু
document.addEventListener("click", e => {
  const el = e.target && e.target.closest ? e.target.closest("#audioPlayPause, #audioPrev, #audioNext, .ayah-play-btn") : null;
  if(el){ qxReaderUserScrolled = false; qxReaderSessionAutoScroll = true; }
}, true);
window.addEventListener("keydown", event => {
  if(reading && !document.body.classList.contains("qx-mushaf-open") && ["ArrowDown","ArrowUp","PageDown","PageUp","Home","End"," "].includes(event.key) && !/^(INPUT|TEXTAREA|SELECT)$/.test(event.target && event.target.tagName || "")) qxMarkReaderUserScroll();
});
function updateReaderProgress(){
  const bar = document.getElementById("readerProgress");
  const fill = document.getElementById("readerProgressFill");
  if (!bar || !fill || !reading) return;
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const value = Math.max(0, Math.min(100, Math.round((window.scrollY / max) * 100)));
  fill.style.width = value + "%";
  bar.setAttribute("aria-valuenow", String(value));
}
window.addEventListener("scroll", () => {
  if (!reading) return;
  updateReaderProgress();
  clearTimeout(scrollSaveTimer);
  scrollSaveTimer = setTimeout(saveScroll, 350);
}, { passive: true });
window.addEventListener("resize", updateReaderProgress, { passive: true });
document.addEventListener("visibilitychange", () => { if (document.hidden) saveScroll(); });
window.addEventListener("pagehide", saveScroll);

// Reader keyboard navigation: Alt + Up/Down moves between the rendered ayahs.
document.addEventListener("keydown", event => {
  if (!reading || document.body.classList.contains("qx-mushaf-open") || !event.altKey || !["ArrowUp", "ArrowDown"].includes(event.key)) return;
  const target = event.target;
  if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(target.tagName))) return;
  const cards = Array.from(document.querySelectorAll("#app .ayah[data-key]"));
  if (!cards.length) return;
  let current = target && target.closest ? target.closest(".ayah[data-key]") : null;
  if (!current) {
    const y = window.innerHeight * 0.45;
    current = cards.reduce((best, card) => {
      const distance = Math.abs(card.getBoundingClientRect().top - y);
      return !best || distance < best.distance ? { card, distance } : best;
    }, null).card;
  }
  const index = cards.indexOf(current);
  const next = cards[index + (event.key === "ArrowDown" ? 1 : -1)];
  if (!next) return;
  event.preventDefault();
  next.scrollIntoView({ behavior: qxScrollBehavior(), block: "center" });
  next.focus({ preventScroll: true });
  saveScroll();
});

function cacheGet(k){ try { const v = localStorage.getItem("c:"+k); return v ? JSON.parse(v) : null; } catch(e){ return null; } }
function cacheSet(k,v){ try { localStorage.setItem("c:"+k, JSON.stringify(v)); } catch(e){} }

async function getJSON(path){
  const cached = cacheGet(path);
  if (cached) return cached;
  const r = await fetch(API + path);
  if (!r.ok) throw new Error("HTTP " + r.status);
  const j = await r.json();
  if (!j || j.code !== 200) throw new Error("API error");
  cacheSet(path, j.data);
  return j.data;
}

async function loadSurahList(){
  if (LOCAL) return LOCAL.meta.map(m => ({number:m.n,name:m.name,englishName:m.en,englishNameTranslation:m.tr,revelationType:m.type,numberOfAyahs:m.count}));
  return getJSON("/surah");
}

async function getZakariaSurahTranslation(surahNo){
  const cacheKey = `quranenc_zakaria:${surahNo}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;
  const r = await fetch(`https://quranenc.com/api/v1/translation/sura/bengali_zakaria/${surahNo}`);
  if (!r.ok) throw new Error("QuranEnc HTTP " + r.status);
  const j = await r.json();
  const rows = Array.isArray(j) ? j : (Array.isArray(j.result) ? j.result : (Array.isArray(j.translations) ? j.translations : []));
  if (!rows.length) throw new Error("QuranEnc অনুবাদের ডেটা পাওয়া যায়নি");
  const cleaned = rows.slice().sort((a,b)=>Number(a.aya||a.ayah||0)-Number(b.aya||b.ayah||0)).map(row => String(row.translation || row.text || "").replace(/<sup[^>]*>.*?<\/sup>/gi, "").replace(/<[^>]+>/g, "").trim());
  if (cleaned.some(text => !text)) throw new Error("QuranEnc অনুবাদে খালি আয়াত রয়েছে");
  cacheSet(cacheKey, cleaned);
  return cleaned;
}

async function getQuranComTrans(endpoint, resourceId){
  const cacheKey = `qcom_tr:${resourceId}:${endpoint}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;
  const r = await fetch(`https://api.quran.com/api/v4/quran/translations/${resourceId}?${endpoint}`);
  if (!r.ok) throw new Error("HTTP " + r.status);
  const j = await r.json();
  if (!j || !j.translations) throw new Error("API error");
  const cleaned = j.translations.map(t => (t.text || "").replace(/<sup[^>]*>.*?<\/sup>/gi, "").replace(/<[^>]+>/g, "").trim());
  cacheSet(cacheKey, cleaned);
  return cleaned;
}

async function loadSurahAyahs(n){
  if (window.quranixPackageStore) {
    try {
      const offlineChapter = await window.quranixPackageStore.getTranslation(currentEdition, n);
      if (offlineChapter && offlineChapter.length) {
        const meta = (LOCAL && LOCAL.meta[n-1]) || (surahs.find(x => x.number === n) || {});
        const chapterInfo = {number:n, name:meta.name || "", englishName:meta.en || meta.englishName || "সূরা " + n};
        return offlineChapter.map(row => ({s:chapterInfo, no:row.no, ar:row.ar, bn:row.bn || ""}));
      }
    } catch(e) {}
  }
  if (LOCAL && currentEdition === "bn.bengali") {
    const m = LOCAL.meta[n-1], s = {number:n,name:m.name,englishName:m.en};
    return LOCAL.ar[n-1].map((t,i) => ({s,no:i+1,ar:t,bn:LOCAL.bn[n-1][i] || ""}));
  }
  if (currentEdition === "bn.zakaria") {
    const trList = await getZakariaSurahTranslation(n);
    if (LOCAL) {
      const m = LOCAL.meta[n-1], s = {number:n,name:m.name,englishName:m.en};
      return LOCAL.ar[n-1].map((t,i) => ({s,no:i+1,ar:t,bn:trList[i] || ""}));
    }
    const d = await getJSON("/surah/" + n + "/quran-uthmani");
    const s = {number:n,name:d.name,englishName:d.englishName};
    return d.ayahs.map((a,i) => ({s,no:a.numberInSurah,ar:a.text,bn:trList[i] || ""}));
  }
  const d = await getJSON("/surah/" + n + "/editions/quran-uthmani," + currentEdition);
  const s = {number:n,name:d[0].name,englishName:d[0].englishName};
  return d[0].ayahs.map((a,i) => ({s,no:a.numberInSurah,ar:a.text,bn:d[1].ayahs[i] ? d[1].ayahs[i].text : ""}));
}

async function loadJuzAyahs(j){
  if (window.quranixPackageStore && LOCAL && currentEdition !== "bn.bengali" && currentEdition !== "bn.zakaria") {
    const neededSurahs = Array.from(new Set(LOCAL.juz.reduce((out, arr, si) => {
      if (arr.some(jj => jj === j)) out.push(si + 1);
      return out;
    }, [])));
    const offlineTranslations = {};
    let allOffline = neededSurahs.length > 0;
    for (const surahNo of neededSurahs) {
      const rows = await window.quranixPackageStore.getTranslation(currentEdition, surahNo);
      if (!Array.isArray(rows) || !rows.length) { allOffline = false; break; }
      offlineTranslations[surahNo] = rows;
    }
    if (allOffline) {
      const out = [];
      LOCAL.juz.forEach((arr, si) => arr.forEach((jj, i) => {
        if (jj !== j) return;
        const meta = LOCAL.meta[si], row = offlineTranslations[si + 1][i];
        out.push({s:{number:si+1,name:meta.name,englishName:meta.en},no:i+1,ar:LOCAL.ar[si][i],bn:row && row.bn ? row.bn : ""});
      }));
      if (out.length) return out;
    }
  }
  if (LOCAL && currentEdition === "bn.bengali") {
    const out = [];
    LOCAL.juz.forEach((arr, si) => arr.forEach((jj, i) => {
      if (jj === j) { const m = LOCAL.meta[si]; out.push({s:{number:si+1,name:m.name,englishName:m.en},no:i+1,ar:LOCAL.ar[si][i],bn:LOCAL.bn[si][i] || ""}); }
    }));
    return out;
  }
  if (currentEdition === "bn.zakaria") {
    if (LOCAL) {
      const translations = {};
      for (let si=0;si<LOCAL.juz.length;si++) {
        if (LOCAL.juz[si].some(jj => jj === j)) translations[si+1] = await getZakariaSurahTranslation(si+1);
      }
      const out = [];
      LOCAL.juz.forEach((arr, si) => arr.forEach((jj, i) => {
        if (jj === j) { const m=LOCAL.meta[si]; out.push({s:{number:si+1,name:m.name,englishName:m.en},no:i+1,ar:LOCAL.ar[si][i],bn:translations[si+1][i]||""}); }
      }));
      return out;
    }
    const d = await getJSON("/juz/" + j + "/quran-uthmani");
    const translations = {};
    const surahNumbers = Array.from(new Set(d.ayahs.map(a=>a.surah.number)));
    for (const sn of surahNumbers) translations[sn] = await getZakariaSurahTranslation(sn);
    return d.ayahs.map(a => ({s:{number:a.surah.number,name:a.surah.name,englishName:a.surah.englishName},no:a.numberInSurah,ar:a.text,bn:translations[a.surah.number][a.numberInSurah-1]||""}));
  }
  const d = await getJSON("/juz/" + j + "/editions/quran-uthmani," + currentEdition);
  return d[0].ayahs.map((a,i) => ({s:{number:a.surah.number,name:a.surah.name,englishName:a.surah.englishName},no:a.numberInSurah,ar:a.text,bn:d[1].ayahs[i] ? d[1].ayahs[i].text : ""}));
}

async function loadBismillah(){
  if (LOCAL) return LOCAL.ar[0][0];
  const d = await getJSON("/surah/1/quran-uthmani");
  return d.ayahs[0].text;
}
function cleanText(a){ return stripBismillah(a.ar, a.s.number, a.no); }

function msg(t){ app.innerHTML = ""; const d = document.createElement("div"); d.className = "msg"; d.setAttribute("role", /লোড করা যায়নি|ব্যর্থ|সমস্যা/i.test(String(t)) ? "alert" : "status"); d.setAttribute("aria-live", /লোড করা যায়নি|ব্যর্থ|সমস্যা/i.test(String(t)) ? "assertive" : "polite"); d.setAttribute("aria-atomic", "true"); d.textContent = t; app.appendChild(d); }

function stripBismillah(text, surahNo, ayahNo){
  if (!text || ayahNo !== 1 || surahNo === 1 || surahNo === 9) return text;
  // Never cut by word count. Compare a normalized copy (no harakat/tatweel, alef variants -> alef)
  // and cut the original text only when the real Bismillah prefix is found.
  const src = String(text);
  const target = "بسماللهالرحمنالرحيم";
  const mapped = { "\u0671":"\u0627", "\u0622":"\u0627", "\u0623":"\u0627", "\u0625":"\u0627" };
  let norm = "";
  const ends = [];
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    const code = ch.charCodeAt(0);
    const isMark = (code >= 0x064B && code <= 0x065F) || code === 0x0670 || code === 0x0640 ||
                   (code >= 0x06D6 && code <= 0x06ED) || code === 0x200C || code === 0x200D;
    const isSpace = /\s/.test(ch);
    if (isMark || isSpace) {
      if (ends.length) ends[ends.length - 1] = i + 1;
      continue;
    }
    if (norm.length >= target.length) break; // prefix complete, marks already consumed
    norm += (mapped[ch] || ch);
    ends.push(i + 1);
  }
  if (norm !== target) return text; // no Bismillah prefix: keep Quran text untouched
  const rest = src.slice(ends[target.length - 1]).trim();
  return rest.length > 0 ? rest : text;
}

/* [QURAN-CARDS] end */


/* ===========================================================================
 * [QURAN-PAGES] start
 * File: js/quran-pages.js | 1020 lines
 * =========================================================================== */

/* js/quran-pages.js - PART 3/3 of original quran.js
   WHAT IT IS: Tabs, Router, All Page Renderers, Reader Shell, Surah/Juz Reader
   ORIGINAL: js/quran.js (lines 3355-end)
   LOADS AFTER: js/quran-cards.js
   LOADS BEFORE: js/apps.js
   DEPENDS ON: core + cards (ayahCard, renderTabs, etc)
*/
// [TABS: Quran tab bar] start
function renderTabs(){
  const selectedTab = TABS.some(([key]) => key === tab) ? tab : "all";
  tabsEl.setAttribute("role", "tablist");
  tabsEl.setAttribute("aria-label", "কুরআন ব্রাউজের ধরন");
  tabsEl.innerHTML = "";
  TABS.forEach(([k,label]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", k === selectedTab ? "true" : "false");
    b.setAttribute("tabindex", k === selectedTab ? "0" : "-1");
    b.setAttribute("aria-controls", "app");
    b.textContent = label;
    if (k === selectedTab) b.className = "on";
    b.onclick = () => { tab = k; qEl.value = ""; renderTabs(); renderHome(); };
    b.onkeydown = (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" && event.key !== "Home" && event.key !== "End") return;
      event.preventDefault();
      const current = TABS.findIndex(([key]) => key === selectedTab);
      const next = event.key === "Home" ? 0 : event.key === "End" ? TABS.length - 1 : (current + (event.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length;
      const nextTab = TABS[next][0];
      tab = nextTab;
      qEl.value = "";
      renderTabs();
      renderHome();
      const nextButton = tabsEl.querySelectorAll('[role="tab"]')[next];
      if (nextButton) nextButton.focus();
    };
    tabsEl.appendChild(b);
  });
  const mushafWrap = document.createElement("span");
  mushafWrap.setAttribute("role", "presentation");
  mushafWrap.style.display = "inline-flex";
  const mushafBtn = document.createElement("button");
  mushafBtn.type = "button";
  mushafBtn.className = "qx-mushaf-tab-action";
  mushafBtn.setAttribute("aria-label", "মুসহাফ পাঠ খুলুন");
  mushafBtn.title = "মুসহাফ পাঠ";
  mushafBtn.textContent = "মুসহাফ পাঠ";
  mushafBtn.onclick = () => { if (typeof window.qxOpenMushaf === "function") window.qxOpenMushaf(); };
  mushafWrap.appendChild(mushafBtn);
  tabsEl.appendChild(mushafWrap);
}
// [TABS: Quran tab bar] end

/* রিফ্রেশে বর্তমান মোড ও ট্যাব ধরে রাখা ("qxNav" কী-তে সেভ) */
var QX_NAV_MODES = ["home","quran","prayer","tasbih","dua","tracker","asma","hijri","hadith","more","saved","dict"];
function qxSaveNav(){ lsSet("qxNav", { mode: mode, tab: tab }); }
function qxRestoreNav(){
  const sv = lsGet("qxNav", null);
  if (!sv || typeof sv !== "object") return;
  if (QX_NAV_MODES.indexOf(sv.mode) !== -1 || (typeof QX_SECTIONS !== "undefined" && QX_SECTIONS[sv.mode])) mode = sv.mode;
  if (sv.tab === "home" || sv.tab === "qmenu" || sv.tab === "tafsir") tab = "all";
  else if (TABS.some(([k]) => k === sv.tab)) tab = sv.tab;
}
/* রিফ্রেশে বর্তমান মোড ও ট্যাব মনে রাখা (কী: quranix_view — রিসেটে নিজে মুছে যায়) */
function qxSaveView(){
  try { lsSet("quranix_view", { mode: mode, tab: tab === "bm" ? "all" : tab }); } catch(e){}
}
function qxRestoreView(){
  try {
    var v = lsGet("quranix_view", null); if (!v) return;
    var okModes = ["home","quran","prayer","tasbih","dua","tracker","asma","hijri","hadith","more","saved","dict"];
    var legacyHomeTab = v.tab === "home" || v.tab === "qmenu" || v.tab === "tafsir";
    var okTab = legacyHomeTab || TABS.some(function(t){ return t[0] === v.tab && t[0] !== "bm"; });
    var okMode = okModes.indexOf(v.mode) >= 0 || !!QX_SECTIONS[v.mode];
    if (okTab) tab = legacyHomeTab ? "all" : v.tab;
    if (okMode && v.mode !== "quran") {
      mode = v.mode;
      document.querySelectorAll("#nav button").forEach(function(b){
        b.classList.toggle("on", b.dataset.m === mode || (mode === "tasbih" && b.dataset.m === "dua") || ((mode === "tracker" || mode === "saved" || mode === "dict" || mode === "hadith" || mode === "asma") && b.dataset.m === "more"));
      });
      qxNav.pushMode();
    }
  } catch(e){}
}
// [ROUTER: renderHome (mode -> page)] start
function renderHome(){
  const leavingFullAudioPage = !!document.querySelector(".qx-full-audio-page");
  if(leavingFullAudioPage){
    window.qxFullAudioPageOpen = false;
    setTimeout(function(){
      const state = typeof window.qxGetFullSurahAudioState === "function" ? window.qxGetFullSurahAudioState() : null;
      if(state && state.number && typeof window.qxShowSharedAudioFloat === "function") window.qxShowSharedAudioFloat("full");
    }, 0);
  }
  qxSaveView();
  stopTimer();
  qxSaveNav();

  if (mode === "home") return renderHomeDashboard();
  if (mode === "prayer") return renderPrayer();
  if (mode === "tasbih") return renderTasbih();
  if (mode === "dua") return renderDua();
  if (mode === "tracker") return renderTracker();
  if (mode === "asma") return renderAsma();
  if (mode === "hijri") return renderHijri();
  if (mode === "hadith") return renderHadith();
  if (mode === "more") return renderMySpace();
  if (mode === "saved") return renderSaved();
  if (mode === "dict") return renderDictPage();
  if (mode === "library") return (typeof window.renderLibrary === "function" ? window.renderLibrary() : renderHomeDashboard());
  if (QX_SECTIONS[mode]) return renderSection(mode);
  renderQuranHome();
}
// [ROUTER: renderHome (mode -> page)] end

/* ===== কুরআন তালিকার গ্রিড / লিস্ট ভিউ (সব ট্যাবে) =====
   পছন্দ localStorage-এ "qxListView" নামে সেভ থাকে: "grid" বা "list". */
function qxListView(){ return lsGet("qxListView", "grid") === "list" ? "list" : "grid"; }
function qxApplyListView(view){
  lsSet("qxListView", view);
  document.querySelectorAll(".surah-grid").forEach(g => g.classList.toggle("is-list", view === "list"));
  // Single toggle (dark/light pattern): button always shows the NEXT view icon — grid shown => list icon, list shown => grid icon
  document.querySelectorAll(".qx-view-btn").forEach(b => {
    const next = view === "grid" ? "list" : "grid";
    b.dataset.view = next;
    b.textContent = next === "grid" ? "{{grid_view}}" : "{{list_alt}}";
    b.setAttribute("aria-label", next === "grid" ? "গ্রিড ভিউ" : "লিস্ট ভিউ");
    b.setAttribute("aria-pressed", view === "list" ? "true" : "false");
    b.classList.toggle("on", true);
  });
}
function qxListHeading(countText){
  const heading = document.createElement("div");
  heading.className = "surah-list-heading";
  const count = document.createElement("span");
  count.textContent = countText;
  const toggle = document.createElement("div");
  toggle.className = "qx-view-toggle";
  const view = qxListView();
  // Single button (dark/light pattern): shows NEXT view icon
  const next = view === "grid" ? "list" : "grid";
  const b = document.createElement("button");
  b.type = "button";
  b.className = "qx-view-btn on";
  b.dataset.view = next;
  b.setAttribute("aria-label", next === "grid" ? "গ্রিড ভিউ" : "লিস্ট ভিউ");
  b.setAttribute("aria-pressed", view === "list" ? "true" : "false");
  b.textContent = next === "grid" ? "{{grid_view}}" : "{{list_alt}}";
  b.onclick = () => qxApplyListView(b.dataset.view);
  toggle.appendChild(b);
  heading.append(count, toggle);
  return heading;
}
function qxListGrid(){
  const grid = document.createElement("div");
  grid.className = "surah-grid" + (qxListView() === "list" ? " is-list" : "");
  return grid;
}
function qxAddGridTag(card, label){
  if (!card || card.querySelector(".qx-grid-tag")) return card;
  const tag = document.createElement("span");
  tag.className = "qx-grid-tag";
  tag.textContent = label;
  tag.setAttribute("aria-hidden", "true");
  card.appendChild(tag);
  return card;
}
/* Sort — বিষয়ভিত্তিক ট্যাবে সাজানো। গ্রিড / লিস্ট — ২ ভিউতেই একই Sort কাজ করে।
   কালার: ফাইলের নিজের ভেরিয়েবল — var(--qx-card-bg), var(--qx-border), var(--qx-meta-color), var(--qx-text-color), var(--qx-main-color) / var(--qx-on-main)। নতুন হার্ডকোড কালার নাই।
   Grid/List বাটন: .qx-view-btn-এর পুরান রুলই ব্যবহার হয় (off = card-bg + meta, on = main-color + on-main)।
   count = শব্দের সংখ্যা বেশি থেকে কম | pair = জোড়া পাশাপাশি | bn = বাংলা অভিধান ক্রম | imp = কুরআনে গুরুত্ব (কত আয়াতে আছে, তারপর সংখ্যা) */
let qxTopicSort = "count";
let qxTopicQ = "";
const QX_PAIR_GROUPS = [[1,6,24],[7,8,48],[9,10,17],[11,12],[13,14],[15,16,31],[18,19],[20,21],[22,23],[25,26],[27,28],[29,30],[32,33],[34,35],[36,37],[38,39],[40,41],[42,43],[44,45],[46,47],[49,50],[51,52],[53,54],[55,56],[57,58],[59,60],[61,62],[63,64],[65,66],[67,68],[69,70],[71,72],[73,74],[75,76],[77,78],[79,80],[81,82],[83,84],[85,86],[87,88],[89,90],[91,92],[93,94],[95,96],[97,98]];
function qxTopicPairGroup(serial){
  for (const g of QX_PAIR_GROUPS) if (g.includes(serial)) return Math.min(...g);
  return serial;
}
function qxSortTopics(list){
  const withSerial = list.map((t, idx) => ({ t, serial: idx + 1 }));
  if (qxTopicSort === "pair"){
    withSerial.sort((a, b) => (qxTopicPairGroup(a.serial) - qxTopicPairGroup(b.serial)) || (b.t.count - a.t.count));
  } else if (qxTopicSort === "bn"){
    withSerial.sort((a, b) => a.t.bn.localeCompare(b.t.bn, "bn"));
  } else if (qxTopicSort === "imp"){
    withSerial.sort((a, b) => (b.t.ayahs.length - a.t.ayahs.length) || (b.t.count - a.t.count));
  } else if (qxTopicSort === "num"){
    /* নম্বর ক্রম: তালিকার নিজের ক্রমিক নম্বর (১, ২, ৩…) — সাজানো ছাড়াই */
  } else {
    withSerial.sort((a, b) => b.t.count - a.t.count);
  }
  return withSerial;
}
/* ===== সবার জন্য এক সর্ট ড্রপডাউন ও এক সার্চ বক্স (বিষয়ভিত্তিক ট্যাব + শব্দার্থ ট্যাব) =====
   qxSortDropdown(opts, current, onPick, ariaLabel): opts = [[মান, লেবেল], ...]; ছোট আইকন বাটন + মেনু। নেটিভ <select> মোবাইলে ক্লিক না খাওয়ার কারণে বাদ।
   qxSearchBox(value, placeholder, ariaLabel, onInput): .qx-search বক্স; ইনপুট নতুন করে বানানো হয় না, শুধু onInput-এ তালিকা ছেঁকে দেখানো হয়। */
const QX_SORT_ICON = "sort"; // Material icon name of the sort button. If this icon is missing from the icon font, change only this name.
function qxSortDropdown(opts, current, onPick, ariaLabel){
  const currentLabel = (opts.find(([v]) => v === current) || opts[0])[1];
  // Wrapper + button look comes from .qx-topic-sort in index.html (icon button, .on = menu open).
  // margin-left:auto pushes [sort][grid/list] to the right end of the heading row.
  const sortWrap = document.createElement("div");
  sortWrap.className = "qx-topic-sort";
  sortWrap.style.cssText = "position:relative;margin-left:auto;";
  const sortBtn = document.createElement("button");
  sortBtn.type = "button";
  sortBtn.setAttribute("aria-label", ariaLabel + ": " + currentLabel);
  sortBtn.setAttribute("aria-haspopup", "menu");
  sortBtn.setAttribute("aria-expanded", "false");
  sortBtn.textContent = "{{" + QX_SORT_ICON + "}}";
  const sortMenu = document.createElement("div");
  sortMenu.setAttribute("role", "menu");
  sortMenu.setAttribute("aria-label", ariaLabel);
  sortMenu.className = "qx-sort-menu";
  sortMenu.style.cssText = "display:none;position:absolute;top:calc(100% + 8px);z-index:var(--qx-z-dropdown);min-width:210px;max-width:calc(100vw - 28px);max-height:min(60vh,340px);overflow-y:auto;box-sizing:border-box;padding:6px;border:1px solid var(--qx-border);border-radius:18px;background:var(--qx-card-bg);color:var(--qx-text-color);box-shadow:0 12px 32px rgba(0,0,0,.22);";
  // Menu rows are divs (not buttons) so the icon-button rules of .qx-topic-sort do not apply to them.
  opts.forEach(([v, label], i) => {
    const isOn = v === current;
    const o = document.createElement("div");
    o.setAttribute("role", "menuitemradio");
    o.setAttribute("aria-checked", isOn ? "true" : "false");
    o.tabIndex = 0;
    o.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;box-sizing:border-box;padding:0 14px;border-radius:12px;font-size:var(--qx-fs-sm);cursor:pointer;font-weight:" + (isOn ? "700" : "400") + ";background:" + (isOn ? "var(--qx-main-soft)" : "transparent") + ";color:" + (isOn ? "var(--qx-main-color)" : "var(--qx-text-color)") + ";";
    const oLabel = document.createElement("span"); oLabel.textContent = label; o.appendChild(oLabel);
    if (isOn) { const oTick = document.createElement("span"); oTick.textContent = "✓"; oTick.setAttribute("aria-hidden", "true"); o.appendChild(oTick); }
    const pick = (ev) => { ev.stopPropagation(); closeSortMenu(); onPick(v); };
    o.onclick = pick;
    o.onkeydown = (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(ev); } };
    sortMenu.appendChild(o);
  });
  const onDocClick = (ev) => { if (!sortWrap.contains(ev.target)) closeSortMenu(); };
  const onDocKey = (ev) => { if (ev.key === "Escape") { closeSortMenu(); sortBtn.focus(); } };
  function closeSortMenu(){
    sortMenu.style.display = "none";
    sortBtn.classList.remove("on");
    sortBtn.setAttribute("aria-expanded", "false");
    document.removeEventListener("click", onDocClick);
    document.removeEventListener("keydown", onDocKey);
  }
  function openSortMenu(){
    sortMenu.style.display = "block";
    // keep the menu fully inside the screen: right edge on the button, clamped to 8px from both screen sides
    const wr = sortWrap.getBoundingClientRect();
    const mw = sortMenu.offsetWidth;
    const left = Math.min(Math.max(wr.right - mw, 8), window.innerWidth - 8 - mw);
    sortMenu.style.left = (left - wr.left) + "px";
    sortBtn.classList.add("on");
    sortBtn.setAttribute("aria-expanded", "true");
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onDocKey);
  }
  sortBtn.onclick = (ev) => { ev.stopPropagation(); if (sortMenu.style.display === "block") closeSortMenu(); else openSortMenu(); };
  sortWrap.append(sortBtn, sortMenu);
  return sortWrap;
}
function qxSearchBox(value, placeholder, ariaLabel, onInput){
  const box = document.createElement("div");
  box.className = "qx-search";
  box.style.cssText = "width:100%;margin:0 0 10px 0;";
  const ic = document.createElement("span");
  ic.className = "qx-search-ic";
  ic.textContent = "{{search}}";
  const input = document.createElement("input");
  input.type = "search";
  input.autocomplete = "off";
  input.value = value;
  input.placeholder = placeholder;
  input.setAttribute("aria-label", ariaLabel);
  input.oninput = () => onInput(input.value);
  box.append(ic, input);
  return box;
}
// [PAGE: Topics] start
function renderTopics(){
  app.innerHTML = "";
  // Guard against an identical topic record being included twice in the data source.
  // Different Bengali labels sharing a root are kept as separate topics.
  const uniqueTopics = QX_TOPICS.filter((t, i, all) =>
    all.findIndex(x => x.bn === t.bn && x.ar === t.ar) === i
  );
  const sorted = qxSortTopics(uniqueTopics);
  const topicHead = document.createElement("div");
  topicHead.className = "bn";
  topicHead.style.cssText = "opacity:.7;font-size:11px;font-style:italic;margin:2px 0 8px;text-align:center;";
  topicHead.textContent = "*প্রতিটা শব্দের সংখ্যা চূড়ান্ত হিসাব নয়।";
  app.appendChild(topicHead);
  // Sort — Grid/List-এর একই লাইনে, কাস্টম ড্রপডাউন (বাটন + মেনু)। নেটিভ <select> মোবাইলে ক্লিক না খাওয়ার কারণে বাদ দেওয়া।
  const topicHeading = qxListHeading(toBn(uniqueTopics.length) + "টি বিষয়");
  const sortOpts = [["num","নম্বর ক্রম"],["count","সংখ্যা অনুযায়ী"],["pair","জোড়া অনুযায়ী"],["bn","বাংলা বর্ণক্রম"],["imp","গুরুত্ব অনুযায়ী"]];
  const sortWrap = qxSortDropdown(sortOpts, qxTopicSort, v => { qxTopicSort = v; renderTopics(); }, "বিষয় সাজানো");
  // heading: [count] ........ [sort আইকন] [single view toggle] — sort ও toggle ডানে
  const toggleEl = topicHeading.querySelector(".qx-view-toggle");
  topicHeading.insertBefore(sortWrap, toggleEl);
  app.appendChild(topicHeading);
  // সার্চ বার: ইনপুট নতুন করে বানানো হয় না (বাংলা কিবোর্ডে টাইপ নষ্ট হয় না), শুধু তালিকা ছেঁকে দেখায়
  const qxTopicFilterApply = () => {
    const norm = (x) => String(x || "").replace(/[০-৯]/g, c => "০১২৩৪৫৬৭৮৯".indexOf(c)).replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/\s+/g, "").toLowerCase();
    const q = norm(qxTopicQ);
    let shown = 0;
    Array.from(grid.children).forEach((el, i) => {
      const row = sorted[i]; if (!row) return;
      const hit = !q || String(row.serial) === q || norm(row.t.bn).includes(q) || norm(row.t.ar).includes(q);
      el.style.display = hit ? "" : "none";
      if (hit) shown++;
    });
    topicEmpty.style.display = shown ? "none" : "";
  };
  const topicSearch = qxSearchBox(qxTopicQ, "বিষয় খুঁজুন…", "বিষয়ের নাম, আরবি ধাতু বা নম্বর লিখে বিষয়ভিত্তিক আয়াতে খুঁজুন", v => { qxTopicQ = v; qxTopicFilterApply(); });
  topicSearch.style.cssText = "flex:1 1 90px;min-width:90px;margin:0 8px;";
  topicHeading.insertBefore(topicSearch, sortWrap);
  if (!QX_TOPICS.length) return msg("এখনো কোনো বিষয় যোগ হয়নি");
  const grid = qxListGrid();
  sorted.forEach(({ t, serial }) => {
    const topicItem = item(toBn(serial), t.bn, toBn(t.count) + " বার", t.ar, () => renderTopicDetail(t));
    topicItem.classList.add("surah-item");
    const arabic = topicItem.querySelector(".ar-name");
    if (arabic) { arabic.setAttribute("lang", "ar"); arabic.setAttribute("dir", "rtl"); }
    grid.appendChild(topicItem);
  });
  app.appendChild(grid);
  const topicEmpty = document.createElement("div");
  topicEmpty.className = "msg";
  topicEmpty.textContent = "কিছু পাওয়া যায়নি";
  topicEmpty.style.display = "none";
  app.appendChild(topicEmpty);
  qxTopicFilterApply();
  const topicFoot = document.createElement("div");
  topicFoot.className = "bn";
  topicFoot.style.cssText = "opacity:.7;font-size:11px;font-style:italic;margin:12px 0 0;text-align:center;";
  topicFoot.textContent = "উৎস: Quranic Arabic Corpus (corpus.quran.com) v0.4 | শব্দের ধাতু/Root ধরে গণনা";
  app.appendChild(topicFoot);
}
// [PAGE: Topics] end

let qxDictQ = "", qxDictFilter = "all";

/* ===== ১৫০ শব্দের অভিধান (শব্দার্থ ট্যাব ও "আরও" পেজ) =====
   ডেটা (QX_DICT150, QX_DICT150_CATS, QX_DICT150_SOURCE, QX_DICT150_MEANING_SRC) এখন data/topics-dictionary.js-এ। নিচে শুধু UI কোড। */

let qxDict150Q = "", qxDict150Cat = 0;

function qxDict150Norm(s){
  return String(s || "").replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[آأإٱ]/g, "ا").toLowerCase();
}
function qxDict150CountText(d){
  return (d[5] ? "≈" : "") + toBn(d[4]) + " বার";
}

/* "আরও" পেজ থেকে খোলা অভিধান পেজ (mode = "dict") */
// [PAGE: Dictionary (Home navigation wrapper)] start
function renderDictPage(){
  showOther("{{dictionary}} শব্দার্থ");
  renderDict();
}
// [PAGE: Dictionary (Home navigation wrapper)] end

// [PAGE: Dictionary (tab)] start
function renderDict(){
  app.innerHTML = "";
  const head = document.createElement("div");
  head.className = "bn";
  head.style.cssText = "opacity:.7;font-size:11px;font-style:italic;margin:2px 0 8px;text-align:center;";
  head.textContent = "*প্রতিটা শব্দের সংখ্যা চূড়ান্ত হিসাব নয়।";
  app.appendChild(head);
  // ক্যাটাগরি চিপ এখন সর্ট ড্রপডাউনে — বিষয়ভিত্তিক ট্যাবের মতোই [সংখ্যা] [ড্রপডাউন] [গ্রিড/লিস্ট]
  const dictHeading = qxListHeading(toBn(QX_DICT150.length) + "টি শব্দ");
  const catOpts = [[0, "সব"]].concat(QX_DICT150_CATS.slice(1).map((n, i) => [i + 1, n]));
  const dictSort = qxSortDropdown(catOpts, qxDict150Cat, v => { qxDict150Cat = v; renderDict(); }, "শব্দের ধরন");
  dictHeading.insertBefore(dictSort, dictHeading.querySelector(".qx-view-toggle"));
  /* ছোট সার্চ বক্স এখন একই হেডিং রোতে (গ্রিড/লিস্ট টগলের বামে); নিচের ফুল-চওড়া বক্স নেই */
  const dictSearch = qxSearchBox(qxDict150Q, "খুঁজুন…", "বাংলা অর্থ, আরবি শব্দ বা নম্বর (১–" + toBn(QX_DICT150.length) + ") লিখে শব্দার্থে খোঁজো", v => { qxDict150Q = v; renderDict150List(); });
  dictSearch.style.cssText = "flex:1 1 90px;min-width:90px;margin:0 8px;";
  dictHeading.insertBefore(dictSearch, dictSort);
  app.appendChild(dictHeading);
  const wrap = document.createElement("div"); wrap.id = "qx-dict150-list"; app.appendChild(wrap);
  renderDict150List();
  const pnote = document.createElement("div"); pnote.className = "bn qx-dict-note"; pnote.textContent = QX_DICT150_PRON_NOTE;
  app.appendChild(pnote);
  const foot = document.createElement("div");
  foot.className = "bn";
  foot.style.cssText = "opacity:.7;font-size:11px;font-style:italic;margin:12px 0 0;text-align:center;";
  foot.textContent = "উৎস: " + QX_DICT150_SOURCE + (QX_DICT150_MEANING_SRC ? " | বাংলা অর্থ: " + QX_DICT150_MEANING_SRC : "");
  app.appendChild(foot);
}
// [PAGE: Dictionary (tab)] end

function qxDict150Plain(s){
  return String(s || "").replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "").replace(/[آأإٱ]/g, "ا");
}
function qxDict150PronNorm(s){
  return String(s || "").replace(/[\s\-\u2010-\u2015]/g, "").toLowerCase();
}

// [PAGE: Dictionary List] start
function renderDict150List(){
  const wrap = document.getElementById("qx-dict150-list"); if (!wrap) return;
  const qRaw = qxDict150Q.trim();
  const qBn = qRaw.replace(/[০-৯]/g, ch => "০১২৩৪৫৬৭৮৯".indexOf(ch));
  const qAr = qxDict150Norm(qRaw);
  const qPron = qxDict150PronNorm(qRaw);
  let list = QX_DICT150.map((d, i) => ({ d, rank: i + 1 }));
  if (qxDict150Cat) list = list.filter(x => x.d[0] === qxDict150Cat);
  if (qRaw) {
    if (/^\d+$/.test(qBn)) {
      const n = +qBn;
      list = list.filter(x => x.rank === n);
    } else {
      const ql = qRaw.toLowerCase();
      list = list.filter(x => x.d[2].toLowerCase().includes(ql)
        || qxDict150Norm(x.d[1]).includes(qAr)
        || (x.d[3] && qxDict150Norm(x.d[3]).includes(qAr))
        || (qPron && x.d[6] && qxDict150PronNorm(x.d[6]).includes(qPron)));
    }
  }
  wrap.innerHTML = "";
  const grid = qxListGrid();
  list.forEach(({ d, rank }) => {
    const sub = (d[6] ? "উচ্চারণ : " + d[6] + " · " : "") + QX_DICT150_CATS[d[0]] + " · " + qxDict150CountText(d);
    const it = item(toBn(rank), d[2], sub, d[1], () => renderDict150Detail(d, rank));
    it.classList.add("surah-item");
    const arabic = it.querySelector(".ar-name");
    if (arabic) { arabic.setAttribute("lang", "ar"); arabic.setAttribute("dir", "rtl"); }
    grid.appendChild(it);
  });
  wrap.appendChild(grid);
  if (!list.length) wrap.appendChild(msg("কিছু পাওয়া যায়নি"));
}
// [PAGE: Dictionary List] end

/* উদাহরণ: আয়াতের আরবি ও অনুবাদ অ্যাপের নিজের ডেটা (window.QURAN) থেকে আসে; ডেটা ফাইলে শুধু রেফারেন্স, শব্দের ক্রম ও শব্দটা থাকে */
function qxDict150AyahData(ref){
  const p = String(ref).split(":"), s = +p[0], a = +p[1];
  const ok = s > 0 && a > 0 && LOCAL && LOCAL.ar && LOCAL.ar[s - 1] && LOCAL.ar[s - 1][a - 1];
  if (!ok) return { s, a, ar: "", bn: "" };
  return { s, a, ar: LOCAL.ar[s - 1][a - 1], bn: (LOCAL.bn && LOCAL.bn[s - 1] && LOCAL.bn[s - 1][a - 1]) || "" };
}
function qxDict150AyahNode(ex){
  const ref = ex[0], pos = ex[1], word = ex[2];
  const x = qxDict150AyahData(ref);
  const card = document.createElement("div"); card.className = "ayah qx-sec-card qx-dict-ex-card";
  const nm = (window.QX_BN_SURAH && window.QX_BN_SURAH[x.s - 1]) || ("সূরা " + toBn(x.s));
  const link = document.createElement("button"); link.type = "button"; link.className = "qx-dict-ref";
  link.style.paddingLeft = "8px"; /* লাইন বাম কিনারা ছুঁয়ে থাকবে না */
  link.textContent = nm + " · আয়াত " + toBn(x.a) + " {{chevron_right}}";
  link.onclick = () => openSurah(x.s, 0, x.a);
  card.appendChild(link);
  if (x.ar) {
    const ar = document.createElement("div"); ar.className = "ar";
    ar.setAttribute("lang", "ar"); ar.setAttribute("dir", "rtl");
    const tokens = x.ar.split(/\s+/).filter(Boolean);
    /* কিছু সূরার ১ম আয়াতের আগে বিসমিল্লাহ থাকলে সেটা শব্দ গণনায় ধরা হয় না */
    let skip = 0;
    if (x.a === 1 && x.s !== 1 && x.s !== 9 && tokens.slice(0, 4).map(qxDict150Plain).join(" ") === "بسم الله الرحمن الرحيم") skip = 4;
    const target = qxDict150Plain(word);
    let n = 0;
    tokens.forEach((t, i) => {
      const plain = qxDict150Plain(t);
      if (i >= skip && plain !== "") n++;
      if (i >= skip && plain !== "" && n === pos && plain === target) {
        const hl = document.createElement("span"); hl.className = "qx-dict-hl"; hl.textContent = t;
        ar.appendChild(hl);
      } else {
        ar.appendChild(document.createTextNode(t));
      }
      ar.appendChild(document.createTextNode(" "));
    });
    card.appendChild(ar);
  }
  if (x.bn) {
    const bn = document.createElement("div"); bn.className = "bn"; bn.textContent = x.bn;
    card.appendChild(bn);
  }
  return card;
}

// [PAGE: Dictionary Detail] start
function renderDict150Detail(d, rank){
  qxNav.pushMode(); showOther(d[2]);
  const card = document.createElement("div"); card.className = "ayah qx-sec-card qx-dict-detail";
  /* একই রোতে: আরবি ডানে, #নম্বর ট্যাগ বামে */
  const arRow = document.createElement("div");
  arRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:10px;direction:ltr;";
  const numTag = document.createElement("span");
  numTag.style.cssText = "flex:none;font-size:12px;font-weight:700;padding:2px 8px;border:1px solid var(--qx-border);border-radius:999px;color:var(--qx-meta-color);";
  numTag.textContent = "#" + toBn(rank);
  const arabic = document.createElement("div"); arabic.className = "ar";
  arabic.style.cssText = "flex:1;min-width:0;text-align:right;";
  arabic.setAttribute("lang", "ar"); arabic.setAttribute("dir", "rtl"); arabic.textContent = d[1];
  arRow.append(numTag, arabic);
  const info = document.createElement("div"); info.className = "bn";
  const b = document.createElement("b"); b.textContent = "শব্দার্থ : " + d[2];
  info.appendChild(b);
  if (d[6]) {
    const pr = document.createElement("div"); pr.className = "qx-dict-line"; pr.textContent = "উচ্চারণ : " + d[6];
    info.appendChild(pr);
  }
  /* ধাতু না থাকলে কিছু লেখা হয় না, কিন্তু লাইনের জায়গা ফাঁকা থাকে (\u00A0) */
  const root = document.createElement("div"); root.className = "bn qx-dict-line";
  root.textContent = d[3] ? "ধাতু: " + d[3].split("").join(" ") : "\u00A0";
  const meta = document.createElement("div"); meta.className = "bn qx-dict-line";
  meta.textContent = QX_DICT150_CATS[d[0]] + " · কুরআনে " + qxDict150CountText(d) + " এসেছে";
  card.append(arRow, info, root, meta); app.appendChild(card);
  const note = document.createElement("div"); note.className = "bn qx-dict-note"; note.textContent = QX_DICT150_PRON_NOTE;
  app.appendChild(note);
  if (d[7] && d[7].length) {
    const title = document.createElement("div"); title.className = "bn qx-dict-ex-title";
    title.textContent = "উদাহরণ (" + toBn(d[7].length) + "টি আয়াত)";
    app.appendChild(title);
    d[7].forEach(ex => app.appendChild(qxDict150AyahNode(ex)));
  }
}
// [PAGE: Dictionary Detail] end


// [PAGE: Topic Detail] start
function renderTopicDetail(t){
  window.qxTopicOpen = t;
  qxNav.pushMode();
  showOther(t.bn);
  const back = document.createElement("button");
  back.type = "button";
  back.className = "qx-back-link";
  back.textContent = "{{chevron_left}} সব বিষয়";
  back.onclick = () => { if (qxNav.modePushed) history.back(); else { window.qxTopicOpen = null; renderHome(); } };
  app.appendChild(back);
  const card = document.createElement("div");
  card.className = "ayah qx-sec-card";
  const arabic = document.createElement("div");
  arabic.className = "ar";
  arabic.setAttribute("lang", "ar");
  arabic.setAttribute("dir", "rtl");
  arabic.textContent = t.ar;
  const info = document.createElement("div");
  info.className = "bn";
  info.textContent = toBn(t.count) + " বার এসেছে · " + toBn(t.ayahs.length) + "টি আয়াতের তালিকা";
  card.append(arabic, info);
  app.appendChild(card);
  const grid = qxListGrid();
  t.ayahs.forEach(([sn, an]) => {
    const name = (window.QX_BN_SURAH && window.QX_BN_SURAH[sn - 1]) || ("সূরা " + toBn(sn));
    const ayahItem = item(toBn(an), name + " · আয়াত " + toBn(an), "সূরা " + toBn(sn) + ":" + toBn(an), "", () => openSurah(sn, 0, an));
    ayahItem.classList.add("surah-item");
    qxAddGridTag(ayahItem, "আয়াত");
    grid.appendChild(ayahItem);
  });
  app.appendChild(grid);
}
// [PAGE: Topic Detail] end

// [PAGE: Quran Home] start
function renderQuranHome(){
  if(typeof window.qxInvalidateReaderRender === "function") window.qxInvalidateReaderRender();
  window.qxTopicOpen = null;
  document.body.classList.remove("inside-page");
  titleEl.textContent = tab === "all" ? "Quranix" : "আল-কুরআন";
  const featureControls = document.getElementById("quranFeatureControls");
  if (featureControls) featureControls.style.display = "none";
  navEl.style.display = "flex";
  updateAudioBarPos();
  document.body.classList.remove("reader-active");
  qxSyncHeader();
  /* Search controls must stay hidden on the page and appear only from the header search button. */
  controls.style.display = controls.classList.contains("open") ? "flex" : "none";
  qEl.style.display = (tab === "juz" || tab === "topic" || tab === "dict" || tab === "bm") ? "none" : "block";
  app.innerHTML = "";
  qxPageTransition();
  if (tab === "bm") { tab = "all"; return setMode("saved"); }
  const qVal = qEl.value.trim();
  /* home top boxes are built by buildHero() (4 square tiles) */
  if (last && tab !== "juz" && tab !== "all") {
    const sn = last.t === "s" ? surahs.find(x => x.number === last.n) : null;
    let nm = "";
    if(last.t === "s") nm = sn ? sn.englishName : "সূরা " + last.n;
    else if(last.t === "j") nm = "পারা " + toBn(last.n);
    else if(last.t === "m") nm = "মুসহাফ পৃষ্ঠা " + toBn(last.n);
    else nm = "পারা " + toBn(last.n);
    if(last.ayah) nm += " · আয়াত " + toBn(last.ayah);
    const r = document.createElement("div"); r.className = "resume"; r.textContent = "শেষ পড়া: " + nm + " — চালিয়ে যান";
    r.onclick = () => {
      if(last.t === "s") openSurah(last.n, last.y, last.ayah||0);
      else if(last.t === "m"){
        try{ localStorage.setItem("qx_mushaf_page", String(last.n)); }catch(e){}
        if(last.m) try{ localStorage.setItem("qx_mushaf_layout", last.m); }catch(e){}
        if(typeof window.qxOpenMushaf === "function") window.qxOpenMushaf();
      } else openJuz(last.n, last.y);
    };
    app.appendChild(r);
  }
  if (tab === "juz") {
    app.appendChild(qxListHeading(toBn(30) + "টি পারা"));
    const juzGrid = qxListGrid();
    const juzData = window.QURAN && Array.isArray(window.QURAN.juz) ? window.QURAN.juz : [];
    const juzBounds = Array.from({length:31}, () => ({start:null,end:null}));
    juzData.forEach((surahJuz, surahIndex) => {
      if (!Array.isArray(surahJuz)) return;
      surahJuz.forEach((juzNo, ayahIndex) => {
        const no = Number(juzNo);
        if (no < 1 || no > 30) return;
        const point = {surah:surahIndex + 1, ayah:ayahIndex + 1};
        if (!juzBounds[no].start) juzBounds[no].start = point;
        juzBounds[no].end = point;
      });
    });
    const juzPointLabel = point => {
      if (!point) return "";
      const surah = surahs[point.surah - 1];
      const rawName = window.QX_BN_SURAH && window.QX_BN_SURAH[point.surah - 1]
        ? window.QX_BN_SURAH[point.surah - 1]
        : (surah ? surah.englishName : toBn(point.surah));
      const name = String(rawName).replace(/^আল[-–]\s*/, "");
      return "[সূরা " + name + " • " + toBn(point.ayah) + "]";
    };
    for (let i = 1; i <= 30; i++) {
      const bounds = juzBounds[i];
      const range = bounds.start && bounds.end
        ? juzPointLabel(bounds.start) + " – " + juzPointLabel(bounds.end)
        : "পারা " + toBn(i);
      const juzItem = item(i, "পারা " + toBn(i), range, "", () => openJuz(i));
      juzItem.classList.add("surah-item", "qx-juz-item");
      juzItem.setAttribute("aria-label", "পারা " + toBn(i) + "। " + range);
      juzGrid.appendChild(juzItem);
    }
    app.appendChild(juzGrid);
    return;
  }
  if (tab === "topic") return renderTopics();
  if (tab === "dict") return renderDict();
  const q = qEl.value.trim().toLowerCase();
  let list = surahs.filter(s => tab === "all" || s.revelationType === tab);
  if (q) list = list.filter(s => String(s.number) === q || s.englishName.toLowerCase().includes(q) || s.englishNameTranslation.toLowerCase().includes(q) || s.name.includes(q));
  if (!list.length) return msg("কিছু পাওয়া যায়নি");

  app.appendChild(qxListHeading(toBn(list.length) + "টি সূরা"));

  const surahGrid = qxListGrid();
  list.forEach(s => {
    const type = s.revelationType === "Meccan" ? "মাক্কী" : "মাদানী";
    const surahItem = item(s.number, s.englishName, s.englishNameTranslation, s.name, () => openSurah(s.number));
    surahItem.classList.add("surah-item");
    // Task 07: remove the Surah-specific grid label; retain the revelation and ayah metadata.
    surahItem.setAttribute("role", "button");
    surahItem.setAttribute("tabindex", "0");
    surahItem.setAttribute("aria-label", "সূরা " + toBn(s.number) + ": " + s.englishName + ", " + s.englishNameTranslation + ", " + type + ", আয়াত " + toBn(s.numberOfAyahs));
    const number = surahItem.querySelector(".num");
    if (number) number.textContent = toBn(s.number);
    const meta = document.createElement("div");
    meta.className = "surah-meta";
    const meaning = document.createElement("span");
    meaning.className = "surah-meaning";
    meaning.textContent = s.englishNameTranslation;
    const revelation = document.createElement("span");
    revelation.className = "surah-revelation";
    revelation.textContent = type;
    const ayahs = document.createElement("span");
    ayahs.className = "surah-ayah-count";
    ayahs.textContent = toBn(s.numberOfAyahs) + " আয়াত";
    meta.append(meaning, revelation, ayahs);
    const oldSmall = surahItem.querySelector(".mid small");
    if (oldSmall) oldSmall.replaceWith(meta);
    const arabic = surahItem.querySelector(".ar-name");
    if (arabic) { arabic.setAttribute("lang", "ar"); arabic.setAttribute("dir", "rtl"); arabic.setAttribute("aria-hidden", "true"); }
    surahItem.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openSurah(s.number);
      }
    });
    surahGrid.appendChild(surahItem);
  });
  app.appendChild(surahGrid);
}
// [PAGE: Quran Home] end




// [PAGE: Tafsir] start
/* তাফসির পেজ (ধাপ ২)। তাফসির আয়াতের গুচ্ছ ধরে লেখা হয়, তাই এখানে একটা "অংশ" = আয়াতের গুচ্ছ + তার একটাই তাফসির।
   গুচ্ছের সূচি data/tafsir-groups.js থেকে (শুধু আয়াতের পরিসর, কোনো লেখা নেই)।
   তাফসিরের লেখা আগের মতোই: ক্যাশ → অফলাইন প্যাকেজ → CDN। লেখা সবসময় textContent / text node দিয়ে বসে, innerHTML দিয়ে নয়। */
const QX_TFP_GROUPS_SRC = "data/tafsir-groups.js";
let qxTfp = lsGet("tfpPos", { s: 1, a: 1 });
if (!qxTfp || !Number(qxTfp.s)) qxTfp = { s: 1, a: 1 };
let qxTfpFont = Math.min(26, Math.max(14, Number(lsGet("tfpFont", 17)) || 17));
let qxTfpRoomy = !!lsGet("tfpRoomy", false);
let qxTfpGroupsPromise = null;
const qxTfpAyahCache = {};

function qxTfpLoadGroups(){
  if (window.QX_TAFSIR_GROUPS) return Promise.resolve(window.QX_TAFSIR_GROUPS);
  if (qxTfpGroupsPromise) return qxTfpGroupsPromise;
  qxTfpGroupsPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = QX_TFP_GROUPS_SRC;
    s.onload = () => window.QX_TAFSIR_GROUPS ? resolve(window.QX_TAFSIR_GROUPS) : (qxTfpGroupsPromise = null, reject(new Error("empty")));
    s.onerror = () => { qxTfpGroupsPromise = null; reject(new Error("load")); };
    document.head.appendChild(s);
  });
  return qxTfpGroupsPromise;
}

/* "1~5,6-7,8" → [[1,1],[2,2],[3,3],[4,4],[5,5],[6,7],[8,8]] */
function qxTfpParse(enc){
  const out = [];
  String(enc || "").split(",").forEach(t => {
    if (!t) return;
    if (t.indexOf("-") > 0) { const p = t.split("-").map(Number); out.push([p[0], p[1]]); }
    else if (t.indexOf("~") > 0) { const p = t.split("~").map(Number); for (let k = p[0]; k <= p[1]; k++) out.push([k, k]); }
    else { const n = Number(t); out.push([n, n]); }
  });
  return out;
}
function qxTfpRange(g){ return g[0] === g[1] ? "আয়াত " + toBn(g[0]) : "আয়াত " + toBn(g[0]) + "–" + toBn(g[1]); }

function qxTfpAyahs(surah){
  const k = currentEdition + ":" + surah;
  if (!qxTfpAyahCache[k]) qxTfpAyahCache[k] = loadSurahAyahs(surah).catch(e => { delete qxTfpAyahCache[k]; throw e; });
  return qxTfpAyahCache[k];
}

async function qxTfpFetchText(id, surah, ayah){
  const cacheKey = `tafseer:${id}:${surah}:${ayah}`;
  const cached = cacheGet(cacheKey);
  if (cached) return String(cached);
  if (window.quranixPackageStore) {
    try { const off = await window.quranixPackageStore.getTafsir(id, surah, ayah); if (off) return String(off); } catch(e) {}
  }
  const slug = getTafsirSlug(id);
  if (!slug) throw new Error("Unknown tafsir edition");
  let r = await fetch(`${TAFSIR_CDN}${slug}/${surah}/${ayah}.json`);
  if (r.status === 404) {
    try { const r2 = await fetch(`${TAFSIR_CDN_MAIN}${slug}/${surah}/${ayah}.json`); if (r2.ok) r = r2; } catch(e) {}
  }
  if (r.status === 404) return "";
  if (!r.ok) throw new Error("Tafsir API HTTP " + r.status);
  const j = await r.json();
  if (j && j.text) { cacheSet(cacheKey, j.text); return String(j.text); }
  return "";
}

/* লম্বা একটানা লেখা বাক্যের শেষে (।) ভেঙে পড়ার উপযোগী অনুচ্ছেদে ভাগ করে; লেখা বদলায় না। মিলে না গেলে ভাগ না করেই ফেরত। */
function qxTfpSplitLong(p, limit, chunk){
  limit = limit || 700; chunk = chunk || 380;
  if (p.length < limit) return [p];
  const sentences = p.match(/[^।]+(?:।+["”’')\]]*|$)/g);
  if (!sentences) return [p];
  const out = []; let cur = "";
  sentences.forEach(s => { cur += s; if (cur.length >= chunk) { out.push(cur.trim()); cur = ""; } });
  if (cur.trim()) out.push(cur.trim());
  return out.join("").replace(/\s+/g, "") === p.replace(/\s+/g, "") ? out : [p];
}

/* প্লেইন টেক্সট → শিরোনাম / অনুচ্ছেদ / টীকা ([১] দিয়ে শুরু)। */
function qxTfpBlocks(text, limit, chunk){
  const out = [];
  let t = String(text || "").replace(/\r/g, "");
  const hm = t.match(/^\s*([০-৯]+(?:\s*[-–]\s*[০-৯]+)?\s*নং আ(?:\u09DF|\u09AF\u09BC)াতের তাফসীর)/);   /* য় দুই রকম কোডে লেখা থাকতে পারে */
  if (hm) { out.push({ type: "heading", text: hm[1].trim() }); t = t.slice(hm[0].length); }
  t.split(/\n+/).map(s => s.trim()).filter(Boolean).forEach(part => {
    const fn = part.match(/^\[([০-৯0-9]+)\]\s*([\s\S]*)$/);
    if (fn) { out.push({ type: "note", no: fn[1], text: fn[2] }); return; }
    qxTfpSplitLong(part, limit, chunk).forEach(x => out.push({ type: "p", text: x }));
  });
  return out;
}

/* টেক্সটের ভিতরের [১] চিহ্ন ছোট সুপারস্ক্রিপ্ট হয়ে বসে; বাকি লেখা text node। */
function qxTfpFill(el, text){
  String(text).split(/(\[[০-৯0-9]+\])/).forEach(part => {
    if (!part) return;
    if (/^\[[০-৯0-9]+\]$/.test(part)) { const s = document.createElement("sup"); s.className = "qx-tfp-mark"; s.textContent = part.slice(1, -1); el.appendChild(s); }
    else el.appendChild(document.createTextNode(part));
  });
}

/* আয়াতের শিট বা অন্য কোথাও থেকে তাফসির পেজে নির্দিষ্ট আয়াতে যাওয়া। */
function qxTfpOpenAt(s, a){
  qxTfp = { s: Number(s) || 1, a: Number(a) || 1 };
  lsSet("tfpPos", qxTfp);
  reading = null;
  tab = "tafsir";
  if (typeof renderTabs === "function") renderTabs();
  setMode("quran");
}

/* পাঠের আকার ও লাইন-ব্যবধান: হেডার বারের সেটিংস বাটন থেকে শিটে খোলে (পেজে আর আলাদা সেকশন নেই)। */
function qxTfpApplyFont(root, v){
  qxTfpFont = Math.min(26, Math.max(14, v));
  if (root) root.style.setProperty("--qx-tfp-size", qxTfpFont + "px");
  lsSet("tfpFont", qxTfpFont);
}
function qxTfpApplyRoomy(root, on){
  qxTfpRoomy = !!on;
  if (root) root.classList.toggle("is-roomy", qxTfpRoomy);
  lsSet("tfpRoomy", qxTfpRoomy);
}
window.qxTfpOpenSettings = function(){
  const root = document.querySelector("#app .qx-tfp");
  if (!root || typeof window.qxSheet !== "function") return false;
  window.qxSheet("তাফসির পাঠের সেটিংস", function(box){
    const row = document.createElement("div");
    row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 4px;font-size:var(--qx-fs-md);";
    const label = document.createElement("span"); label.textContent = "পাঠের আকার";
    const ctl = document.createElement("div"); ctl.style.cssText = "display:flex;align-items:center;gap:8px;";
    const down = document.createElement("button"); down.type = "button"; down.className = "qx-btn ghost"; down.textContent = "A−"; down.setAttribute("aria-label", "লেখা ছোট করুন");
    const val = document.createElement("span"); val.style.cssText = "min-width:2.4em;text-align:center;"; val.textContent = toBn(qxTfpFont);
    const up = document.createElement("button"); up.type = "button"; up.className = "qx-btn ghost"; up.textContent = "A+"; up.setAttribute("aria-label", "লেখা বড় করুন");
    down.onclick = () => { qxTfpApplyFont(root, qxTfpFont - 1); val.textContent = toBn(qxTfpFont); };
    up.onclick = () => { qxTfpApplyFont(root, qxTfpFont + 1); val.textContent = toBn(qxTfpFont); };
    ctl.append(down, val, up); row.append(label, ctl); box.appendChild(row);

    const rl = document.createElement("label");
    rl.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 4px;font-size:var(--qx-fs-md);";
    const rt = document.createElement("span"); rt.textContent = "আরামদায়ক লাইন";
    const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = qxTfpRoomy;
    cb.style.cssText = "width:20px;height:20px;accent-color:var(--qx-main-color);";
    cb.onchange = () => qxTfpApplyRoomy(root, cb.checked);
    rl.append(rt, cb); box.appendChild(rl);
  });
  return true;
};

function renderTafsirPage(){
  const root = document.createElement("div");
  root.className = "qx-tfp" + (qxTfpRoomy ? " is-roomy" : "");
  root.style.setProperty("--qx-tfp-size", qxTfpFont + "px");
  root.innerHTML =
    '<div class="qx-tfp-bar">' +
      '<label class="qx-tfp-field qx-tfp-field-wide"><span>তাফসির</span><select data-r="book"></select></label>' +
      '<label class="qx-tfp-field"><span>সূরা</span><select data-r="surah"></select></label>' +
      '<label class="qx-tfp-field"><span>অংশ</span><select data-r="part"></select></label>' +
    '</div>' +
    '<div class="qx-tfp-head"><span class="qx-tfp-orn" aria-hidden="true">۞</span><span data-r="meta"></span></div>' +
    '<div class="qx-tfp-verses" data-r="verses"></div>' +
    '<section class="qx-tfp-panel"><div class="qx-tfp-panel-head"><h3>ব্যাখ্যা</h3><span class="qx-tfp-chip" data-r="chip"></span></div><div class="qx-tfp-copy" data-r="copy" aria-live="polite"></div><div class="qx-tfp-foot"><button type="button" class="qx-btn ghost" data-r="copybtn">কপি</button><button type="button" class="qx-btn ghost" data-r="sharebtn">শেয়ার</button></div></section>' +
    '<div class="qx-tfp-nav"><button type="button" class="qx-btn ghost" data-r="prev">{{chevron_left}} আগের অংশ</button><button type="button" class="qx-btn ghost" data-r="next">পরের অংশ {{chevron_right}}</button></div>' +
    '<p class="qx-tfp-credit" data-r="credit"></p>';
  app.appendChild(root);

  const $ = n => root.querySelector('[data-r="' + n + '"]');
  const bookSel = $("book"), surahSel = $("surah"), partSel = $("part"), metaEl = $("meta"), versesEl = $("verses"), copyEl = $("copy"), chipEl = $("chip");
  const prevBtn = $("prev"), nextBtn = $("next");
  let groups = null, slug = "", avail = [], list = [], idx = 0, seq = 0, rawText = "";

  const bookName = () => { const t = TAFSIRS.find(x => Number(x[0]) === Number(tafsirId)); return t ? t[1] : "তাফসির"; };
  const surahName = n => (window.QX_BN_SURAH && window.QX_BN_SURAH[n - 1]) || ("সূরা " + n);   /* নামের তালিকা apps.js থেকে আসে */
  TAFSIRS.forEach(t => bookSel.add(new Option(t[1], t[0])));
  bookSel.value = String(tafsirId);
  $("credit").textContent = "তাফসিরের লেখা: spa5k/tafsir_api (MIT)।";

  function say(msg){ versesEl.replaceChildren(); copyEl.textContent = msg; rawText = ""; }

  function buildSurahOptions(){
    slug = getTafsirSlug(tafsirId);
    const map = (groups && groups[slug]) || {};
    avail = Object.keys(map).map(Number).sort((a, b) => a - b);
    surahSel.replaceChildren();
    avail.forEach(n => surahSel.add(new Option(toBn(n) + ". " + surahName(n), n)));
  }
  function buildPartOptions(){
    partSel.replaceChildren();
    list.forEach((g, i) => partSel.add(new Option(qxTfpRange(g), i)));
  }
  function setSurah(n){ qxTfp.s = n; list = qxTfpParse(groups[slug][n]); buildPartOptions(); }
  function locate(a){
    let i = list.findIndex(g => a >= g[0] && a <= g[1]);
    if (i < 0) { i = list.findIndex(g => g[0] >= a); if (i < 0) i = list.length - 1; }
    return i;
  }
  function goTo(surah, ayah){
    if (!avail.length) { say("এই তাফসিরের ডেটা পাওয়া যায়নি।"); return; }
    if (avail.indexOf(surah) < 0) { surah = avail.find(n => n >= surah) || avail[avail.length - 1]; ayah = 1; }
    setSurah(surah);
    idx = locate(ayah);
    show();
  }

  async function showVerses(g, my){
    let rows = null;
    try { rows = await qxTfpAyahs(qxTfp.s); } catch(e) { rows = null; }
    if (my !== seq || !root.isConnected) return;
    versesEl.replaceChildren();
    if (!rows) return;
    const total = g[1] - g[0] + 1, LIMIT = 3;
    const extra = [];
    for (let n = g[0]; n <= g[1]; n++) {
      const row = (rows[n - 1] && rows[n - 1].no === n) ? rows[n - 1] : rows.find(r => r.no === n);
      if (!row) continue;
      const box = document.createElement("div"); box.className = "qx-tfp-ayah";
      if (total > 1) { const no = document.createElement("span"); no.className = "qx-tfp-no"; no.textContent = toBn(n); box.appendChild(no); }
      const ar = document.createElement("div"); ar.className = "qx-tfp-ar"; ar.lang = "ar"; ar.dir = "rtl"; ar.textContent = row.ar || ""; box.appendChild(ar);
      if (row.bn) { const bn = document.createElement("p"); bn.className = "qx-tfp-bn"; bn.textContent = row.bn; box.appendChild(bn); }
      if (total > LIMIT && n - g[0] >= LIMIT) { box.hidden = true; extra.push(box); }
      versesEl.appendChild(box);
    }
    if (extra.length) {
      const more = document.createElement("button"); more.type = "button"; more.className = "qx-tfp-more";
      let open = false;
      const label = () => open ? "আয়াতগুলো গুটিয়ে নিন" : "আরও " + toBn(extra.length) + "টি আয়াত দেখুন";
      more.textContent = label();
      more.setAttribute("aria-expanded", "false");
      more.onclick = () => { open = !open; extra.forEach(b => { b.hidden = !open; }); more.textContent = label(); more.setAttribute("aria-expanded", String(open)); };
      versesEl.appendChild(more);
    }
  }

  async function showText(g, my){
    chipEl.textContent = bookName();
    copyEl.textContent = "তাফসির লোড হচ্ছে…";
    rawText = "";
    let text = "";
    try { text = await qxTfpFetchText(tafsirId, qxTfp.s, g[0]); }
    catch(e) { if (my === seq) copyEl.textContent = "তাফসির লোড করা যায়নি। ইন্টারনেট সংযোগ চেক করুন।"; return; }
    if (my !== seq || !root.isConnected) return;
    if (!text.trim()) { copyEl.textContent = "এই অংশের জন্য নির্বাচিত তাফসিরে ব্যাখ্যা নেই।"; return; }
    rawText = text;
    copyEl.replaceChildren();
    qxTfpBlocks(text).forEach(b => {
      if (b.type === "heading") { const h = document.createElement("h4"); h.className = "qx-tfp-h"; h.textContent = b.text; copyEl.appendChild(h); }
      else if (b.type === "note") {
        const n = document.createElement("div"); n.className = "qx-tfp-note";
        const no = document.createElement("span"); no.className = "qx-tfp-note-no"; no.textContent = b.no;
        const tx = document.createElement("span"); tx.className = "qx-tfp-note-tx"; qxTfpFill(tx, b.text);
        n.appendChild(no); n.appendChild(tx); copyEl.appendChild(n);
      } else { const p = document.createElement("p"); qxTfpFill(p, b.text); copyEl.appendChild(p); }
    });
  }

  function show(){
    const my = ++seq;
    const g = list[idx];
    qxTfp = { s: qxTfp.s, a: g[0] };
    lsSet("tfpPos", qxTfp);
    surahSel.value = String(qxTfp.s);
    partSel.value = String(idx);
    metaEl.textContent = "সূরা " + surahName(qxTfp.s) + " · " + qxTfpRange(g);
    const si = avail.indexOf(qxTfp.s);
    prevBtn.disabled = idx === 0 && si <= 0;
    nextBtn.disabled = idx === list.length - 1 && si >= avail.length - 1;
    versesEl.replaceChildren();
    showVerses(g, my);
    showText(g, my);
  }

  prevBtn.onclick = () => {
    if (idx > 0) { idx--; show(); }
    else { const si = avail.indexOf(qxTfp.s) - 1; if (si < 0) return; setSurah(avail[si]); idx = list.length - 1; show(); }
    window.scrollTo(0, 0);
  };
  nextBtn.onclick = () => {
    if (idx < list.length - 1) { idx++; show(); }
    else { const si = avail.indexOf(qxTfp.s) + 1; if (si >= avail.length) return; setSurah(avail[si]); idx = 0; show(); }
    window.scrollTo(0, 0);
  };
  partSel.onchange = () => { idx = Number(partSel.value) || 0; show(); };
  surahSel.onchange = () => goTo(Number(surahSel.value), 1);
  bookSel.onchange = () => {
    tafsirId = Number(bookSel.value); lsSet("tafsirId", tafsirId);
    const keep = { s: qxTfp.s, a: qxTfp.a };
    buildSurahOptions();
    goTo(keep.s, keep.a);
  };
  const composed = () => metaEl.textContent + " — " + bookName() + "\n\n" + rawText;
  $("copybtn").onclick = () => { if (rawText && typeof copyText === "function") copyText(composed(), "তাফসির কপি করা হয়েছে"); };
  $("sharebtn").onclick = () => { if (rawText) shareTextOrCopy(composed(), "Quranix — তাফসির", "তাফসির কপি করা হয়েছে"); };

  say("তাফসির লোড হচ্ছে…");
  qxTfpLoadGroups().then(g => {
    if (!root.isConnected) return;
    groups = g;
    buildSurahOptions();
    goTo(Number(qxTfp.s) || 1, Number(qxTfp.a) || 1);
  }).catch(() => { if (root.isConnected) say("তাফসিরের সূচি লোড করা যায়নি। ইন্টারনেট সংযোগ চেক করুন।"); });
}
// [PAGE: Tafsir] end

function item(n, name, sub, arName, onClick){
  const d = document.createElement("div"); d.className = "item";
  const num = document.createElement("div"); num.className = "num"; num.textContent = n;
  const mid = document.createElement("div"); mid.className = "mid";
  const b = document.createElement("b"); b.textContent = name;
  const sm = document.createElement("small"); sm.textContent = sub;
  mid.appendChild(b); mid.appendChild(sm);
  d.appendChild(num); d.appendChild(mid);
  if (arName) { const a = document.createElement("div"); a.className = "ar-name"; a.textContent = arName; d.appendChild(a); }
  d.onclick = onClick;
  return d;
}

// ক্লিকের ছোট pop অ্যানিমেশন (toast-এর বদলে); prefers-reduced-motion চালু থাকলে কিছু করে না
function qxClickFx(el){
  try{
    if(!el || typeof el.animate !== "function") return;
    if(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate([{transform:"scale(1)"},{transform:"scale(1.3)"},{transform:"scale(1)"}], {duration:260, easing:"ease-out"});
  }catch(e){}
}
function showToast(msg){
  const t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2000);
}

document.addEventListener("click", () => document.querySelectorAll(".ayah-menu.open").forEach(m => { m.classList.remove("open", "open-up", "align-left"); const trigger=m.parentElement && m.parentElement.querySelector(".more-btn"); if(trigger) trigger.setAttribute("aria-expanded", "false"); }));
// [SHEET: Today] start
function openTodaySheet(){
  const ov = document.createElement("div"); ov.className = "sheet-ov";
  const box = document.createElement("div"); box.className = "sheet-box";
  const head = document.createElement("div"); head.className = "sheet-head";
  const t = document.createElement("span"); t.textContent = "আজকের আয়াত";
  const x = document.createElement("button"); x.textContent = "{{close}}";
  const close = (refresh) => { ov.remove(); if (refresh && mode === "quran") renderHome(); };
  x.onclick = () => close(true);
  ov.onclick = (e) => { if (e.target === ov) close(true); };
  head.appendChild(t); head.appendChild(x);
  box.appendChild(head); box.appendChild(buildAotdCard()); box.appendChild(buildGoalCard());
  box.addEventListener("click", (e) => { if (e.target.closest(".aotd-link")) close(false); });
  ov.appendChild(box); document.body.appendChild(ov);
}
// [SHEET: Today] end
function ayahCard(label, ar, bn, a, removable){
  const d = document.createElement("div"); d.className = "ayah";
  d.tabIndex = -1;
  d.setAttribute("aria-label", label + "। আয়াতের বিষয়বস্তু");
  if (a) d.dataset.key = bmKey(a);
  const no = document.createElement("div"); no.className = "no";
  const l = document.createElement("span"); l.className = "ayah-number"; l.textContent = label; no.appendChild(l);

  const actions = document.createElement("div");
  actions.className = "ayah-actions";
  const menuItems = [];
  // Dropdown order = how often people need it (lower rank first). Items added elsewhere (hifz) default to rank 50.
  const addMenu = (rank, lbl, fn, cond) => { const it = [lbl, fn, cond]; it.rank = rank; menuItems.push(it); };
  // Saved (star) button: created below inside `if (a)`; the menu item uses it, so it lives here.
  let st = null;

  const openCustomCopy = () => {
    const surahBnName = a && window.QX_BN_SURAH && window.QX_BN_SURAH[a.s.number - 1] ? window.QX_BN_SURAH[a.s.number - 1] : (a && a.s.englishName) || "";
    const ayahTitle = a ? "সূরা " + surahBnName + " · আয়াত " + toBn(a.no) : label;
    window.qxCustomCopySheet({label:ayahTitle,titleLabel:"শিরোনাম (সূরা ও আয়াত)",ar:ar,bn:bn,en:(a && (a.en || a.english)) || "",refText:"আল-কুরআন"},"copy");
  };
  const copyBtn = document.createElement("button");
  copyBtn.className = "icon-btn";
  copyBtn.title = "কপি করুন";
  copyBtn.setAttribute("aria-label", "আয়াত কপি করুন");
  copyBtn.textContent = "{{content_copy}}";
  copyBtn.onclick = () => {
    const text = `[${label}]\n${ar}\n\n${bn}\n— Quranix`;
    copyText(text, "আয়াত কপি হয়েছে!");
  };
  addMenu(15, () => "{{content_copy}} কপি করুন", () => copyBtn.onclick());
  const shareBtn = document.createElement("button");
  shareBtn.type = "button";
  shareBtn.setAttribute("aria-label", "আয়াত শেয়ার করুন");
  shareBtn.className = "icon-btn";
  shareBtn.title = "আয়াত শেয়ার করুন";
  shareBtn.textContent = "{{share}}";
  shareBtn.onclick = async () => {
    const text = `[${label}]\n${ar}\n\n${bn}\n— Quranix`;
    await shareTextOrCopy(text, label, "শেয়ার করা যায়নি, টেক্সট কপি করা হয়েছে!");
  };
  addMenu(10, () => "{{share}} শেয়ার করুন", () => shareBtn.onclick());
  addMenu(20, () => "{{image}} ছবি বানাও", () => { if(window.openAyahCard) window.openAyahCard(label, ar, bn); });
  addMenu(40, () => "{{content_copy}} কাস্টম কপি", openCustomCopy);

  if (a) {
    const playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.setAttribute("aria-label", "এই আয়াতের তেলাওয়াত শুনুন");
    playBtn.className = "icon-btn ayah-play-btn";
    playBtn.dataset.s = a.s.number; playBtn.dataset.a = a.no;
    const cur0 = currentPlayIdx >= 0 ? currentPlaylist[currentPlayIdx] : null;
    const mine0 = !!cur0 && cur0.s.number === a.s.number && cur0.no === a.no;
    const playing0 = mine0 && !audioObj.paused;
    playBtn.dataset.state = playing0 ? "pause" : "play_arrow";
    playBtn.title = playing0 ? "বিরতি দিন" : "তেলাওয়াত শুনুন";
    playBtn.setAttribute("aria-label", playBtn.title);
    playBtn.classList.toggle("on", mine0);
    playBtn.textContent = playing0 ? "{{pause}}" : "{{play_arrow}}";
    playBtn.onclick = () => {
      const cur = currentPlayIdx >= 0 ? currentPlaylist[currentPlayIdx] : null;
      if (cur && cur.s.number === a.s.number && cur.no === a.no && audioObj.src) {
        // Same ayah: toggle pause / resume instead of restarting
        if (audioObj.paused) audioObj.play().catch(() => {}); else audioObj.pause();
        return;
      }
      const list = window._activeAyahList && window._activeAyahList.length ? window._activeAyahList : [a];
      playAyahFromList(list, a.s.number, a.no);
    };

    const tafseerBtn = document.createElement("button");
    tafseerBtn.type = "button";
    tafseerBtn.setAttribute("aria-label", "তাফসির দেখুন");
    tafseerBtn.className = "icon-btn";
    tafseerBtn.title = "তাফসির দেখুন";
    tafseerBtn.textContent = "{{menu_book}}";
    tafseerBtn.onclick = () => {
      openTafseer(a.s.number, a.no, label);
    };
    addMenu(25, () => "{{menu_book}} তাফসির দেখুন", () => tafseerBtn.onclick());

    const k = bmKey(a);
    const highlightColor = qxHighlightColor(k);
    if (highlightColor) {
      d.classList.add("qx-highlight");
      d.dataset.highlightColor = highlightColor;
    }
    const isRead = goalData.readKeys.includes(k);
    if (isRead) d.classList.add("read-done");

    const readBtn = document.createElement("button");
    readBtn.type = "button";
    readBtn.setAttribute("aria-label", "পড়া হয়েছে");
    readBtn.className = "icon-btn";
    readBtn.title = "পড়া হয়েছে";
    readBtn.textContent = isRead ? "{{check_circle:f}}" : "{{radio_button_unchecked}}";
    readBtn.onclick = () => {
      const nowRead = toggleReadAyah(k);
      readBtn.textContent = nowRead ? "{{check_circle:f}}" : "{{radio_button_unchecked}}";
      d.classList.toggle("read-done", nowRead);
      qxClickFx(readBtn);
    };
    addMenu(50, () => (goalData.readKeys.includes(k) ? "{{check_circle:f}} পড়া হয়েছে" : "{{radio_button_unchecked}} পড়া হয়েছে"), () => readBtn.onclick());
    const noteBtn = document.createElement("button");
    noteBtn.className = "icon-btn";
    noteBtn.title = "ব্যক্তিগত নোট লিখুন";
    noteBtn.textContent = ayahNotes[k] ? "{{edit_note}}" : "{{edit}}";
            st = document.createElement("button"); st.type = "button"; st.setAttribute("aria-label", "সংরক্ষিত আয়াত"); st.className = "star";
    st.textContent = savedHas("quran", k) ? "{{star:f}}" : "{{star}}";
    st.onclick = () => { const on = savedToggle("quran", k); st.textContent = on ? "{{star:f}}" : "{{star}}"; if (removable && !on) d.remove(); };
  const hifzOn = () => document.body.classList.contains("hifz-on") && !!d._hifz;
        const renderNoteEl = (txt) => {
      const oldBox = d.querySelector(".note-box");
      if (oldBox) oldBox.remove();
      noteBtn.textContent = txt ? "{{edit_note}}" : "{{edit}}";
      if (txt) {
        const nb = document.createElement("div");
        nb.className = "note-box";
        const nh = document.createElement("div");
        nh.className = "note-box-head";
        nh.textContent = "{{push_pin}} ব্যক্তিগত নোট";
        const nt = document.createElement("div");
        nt.textContent = txt;
        nb.appendChild(nh);
        nb.appendChild(nt);
        nb.onclick = () => openNoteEditor(a.s.number, a.no, label, renderNoteEl);
        d.appendChild(nb);
      }
    };
    noteBtn.onclick = () => openNoteEditor(a.s.number, a.no, label, renderNoteEl);
    addMenu(60, () => (ayahNotes[k] ? "{{edit_note}} নোট সম্পাদনা" : "{{edit}} ব্যক্তিগত নোট লিখুন"), () => noteBtn.onclick());
    const highlightNames = {yellow:"হলুদ",green:"সবুজ",blue:"নীল",pink:"গোলাপি"};
    const updateHighlightUi = (color) => {
      d.classList.toggle("qx-highlight", !!color);
      if (color) d.dataset.highlightColor = color;
      else delete d.dataset.highlightColor;
    };
    addMenu(55, () => {
      const color = qxHighlightColor(k);
      return color ? "{{palette}} হাইলাইট · "+highlightNames[color]+" (রং বদলান)" : "{{bookmark_added}} হাইলাইট করুন";
    }, () => {
      const color = qxCycleHighlight(k);
      updateHighlightUi(color);
    });
    if (ayahNotes[k]) setTimeout(() => renderNoteEl(ayahNotes[k]), 0);
    // Keep only audio and save visible; all other actions stay in the three-dot menu.
    actions.appendChild(playBtn); actions.appendChild(st);
  }
  if (a && window.qxHifzMenuItems) window.qxHifzMenuItems(d, menuItems);
  menuItems.sort((x, y) => (x.rank == null ? 50 : x.rank) - (y.rank == null ? 50 : y.rank));
  if (menuItems.length) {
    const more = document.createElement("button"); more.type = "button"; more.setAttribute("aria-label", "আয়াতের আরও বিকল্প"); more.setAttribute("aria-haspopup", "menu"); more.setAttribute("aria-expanded", "false"); more.className = "more-btn"; more.title = "আরও"; more.textContent = "{{more_horiz}}";
    const menu = document.createElement("div"); menu.className = "ayah-menu"; menu.setAttribute("role", "menu");
    const closeMenu = (restoreFocus) => { menu.classList.remove("open", "open-up", "align-left"); menu.style.maxHeight = ""; more.setAttribute("aria-expanded", "false"); if (restoreFocus) more.focus(); };
    more.onclick = (e) => {
      e.stopPropagation();
      const wasOpen = menu.classList.contains("open");
      document.querySelectorAll(".ayah-menu.open").forEach(m => { m.classList.remove("open", "open-up", "align-left"); const trigger=m.parentElement && m.parentElement.querySelector(".more-btn"); if(trigger) trigger.setAttribute("aria-expanded", "false"); });
      if (wasOpen) return;
      menu.style.maxHeight = "";
      menu.innerHTML = "";
      menuItems.filter(m => !m[2] || m[2]()).forEach(([lbl, fn]) => {
        const it = document.createElement("button"); it.type = "button"; it.setAttribute("role", "menuitem"); it.textContent = lbl();
        it.onclick = (ev) => { ev.stopPropagation(); closeMenu(false); fn(); };
        menu.appendChild(it);
      });
      menu.classList.add("open"); more.setAttribute("aria-expanded", "true");
      const rect = more.getBoundingClientRect();
      if (rect.right > window.innerWidth - 12) menu.classList.add("align-left");

      // Keep an upward-opening menu below the surah banner instead of covering it.
      const banner = app.querySelector(".qx-surah-banner");
      const bannerRect = banner ? banner.getBoundingClientRect() : null;
      const safeTop = bannerRect && bannerRect.bottom > 0 ? bannerRect.bottom + 6 : 12;
      const spaceAbove = Math.max(0, rect.top - safeTop);
      const spaceBelow = Math.max(0, window.innerHeight - rect.bottom - 12);
      const naturalHeight = Math.min(menu.scrollHeight, 420, window.innerHeight * 0.6);

      if (spaceBelow < naturalHeight && spaceAbove > spaceBelow) {
        menu.classList.add("open-up");
        menu.style.maxHeight = Math.min(naturalHeight, spaceAbove) + "px";
      } else if (spaceBelow < naturalHeight) {
        menu.style.maxHeight = spaceBelow + "px";
      }
      const first=menu.querySelector("button"); if(first) first.focus();
    };
    more.addEventListener("keydown", (e) => { if(e.key === "ArrowDown" && !menu.classList.contains("open")){ e.preventDefault(); more.click(); } });
    menu.addEventListener("keydown", (e) => {
      const items=Array.from(menu.querySelectorAll("button[role=menuitem]")); const i=items.indexOf(document.activeElement);
      if(e.key === "Escape"){ e.preventDefault(); closeMenu(true); }
      else if(e.key === "ArrowDown" || e.key === "ArrowUp"){ e.preventDefault(); if(items.length) items[(i + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length].focus(); }
      else if(e.key === "Home" || e.key === "End"){ e.preventDefault(); if(items.length) items[e.key === "Home" ? 0 : items.length-1].focus(); }
    });
    actions.appendChild(more); actions.appendChild(menu);
  }
  no.appendChild(actions);

  const ar_ = document.createElement("div"); ar_.className = "ar"; ar_.dataset.raw = ar; if(a){ ar_.dataset.surah = a.s.number; ar_.dataset.ayah = a.no; } if(window.renderAyahArabic){ ar_.innerHTML = window.renderAyahArabic(ar, a?a.s.number:0, a?a.no:0); } else { ar_.textContent = ar; }
  const b = document.createElement("div"); b.className = "bn"; b.textContent = bn;
  d.appendChild(no); d.appendChild(ar_); d.appendChild(b);
  // Ayah-card click no longer opens Tafsir; Tafsir remains available in the ... menu.
  return d;
}

// Prevent slower previous reader requests from replacing the page the user opened most recently.
let readerRenderToken = 0;
window.qxInvalidateReaderRender = function(){
  qxStopAutoScrollFrame();
  saveScroll();
  readerRenderToken++;
  reading = null;
  qxReaderUserScrolled = false;
  qxReaderSessionAutoScroll = false;
};

// [HEADER-STATE] start
/* হোম পেজে লোগো। অন্য সব মেনু ও পেজে লোগোর জায়গায় ব্যাক বাটন বসে এবং শিরোনামে শুধু মূল আইটেমের নাম থাকে।
   হোম = কুরআন মোডের 'home' ট্যাব, রিডার ও ভিতরের পেজ বাদে। বডিতে qx-hdr-inner ক্লাস থাকলে লোগো লুকায়। */
/* হোম ও My Space পেজে হেডারের সার্চ বাটনে গ্লোব (public), বাকি পেজে আগের search আইকন। */
function qxSetHeaderSearchIcon(btn, isGlobal){
  const ms = btn.querySelector(".ms");
  if (ms) ms.textContent = isGlobal ? "public" : "search";
  const label = isGlobal ? "গ্লোবাল সার্চ" : "কুরআন সার্চ";
  btn.setAttribute("aria-label", label);
  btn.title = label;
}
function qxSyncHeader(){
  const body = document.body;
  const isQuranLanding = mode === "quran" && TABS.some(([key]) => key === tab) && !body.classList.contains("reader-active") && !body.classList.contains("inside-page");
  const isHomeDashboard = mode === "home";
  const isMainLanding = isQuranLanding || isHomeDashboard;
  body.classList.toggle("qx-hdr-inner", !isMainLanding);
  backBtn.style.display = isMainLanding ? "none" : "inline-flex";
  if (tabsEl) tabsEl.style.display = isQuranLanding ? "" : "none";
  /* কুরআন পেজে কুরআন সার্চ; Home ও My Space-এ গ্লোবাল সার্চ। */
  const searchButton = document.getElementById("headerSearchBtn");
  if (searchButton) qxSetHeaderSearchIcon(searchButton, mode === "home" || mode === "more");
}
// [HEADER-STATE] end

// [READER: Reading Mode] start
// Reading Mode: normal / focus / study / mushaf. Mode change keeps scroll position.
// Stored in quranix_reading_mode. Mushaf reuses existing qxOpenMushaf, no new mushaf built.
(function(){
  "use strict";
  var KEY = "quranix_reading_mode";
  var MODES = ["normal","focus","study","mushaf"];
  function getMode(){
    try { var v = localStorage.getItem(KEY); if (MODES.indexOf(v) >= 0) return v; } catch(e){}
    return "normal";
  }
  function applyMode(mode){
    document.body.classList.remove("qx-mode-normal","qx-mode-focus","qx-mode-study","qx-mode-mushaf");
    document.body.classList.add("qx-mode-" + mode);
    document.body.classList.toggle("qx-reader-focus", mode === "focus");
    document.body.setAttribute("data-reading-mode", mode);
  }
  function setMode(mode){
    if (MODES.indexOf(mode) < 0) return getMode();
    var y = window.scrollY || document.documentElement.scrollTop || 0;
    try { localStorage.setItem(KEY, mode); } catch(e){}
    if (mode === "mushaf"){
      applyMode(mode);
      if (typeof window.qxOpenMushaf === "function") window.qxOpenMushaf();
      return mode;
    }
    applyMode(mode);
    requestAnimationFrame(function(){ window.scrollTo(0, y); });
    return mode;
  }
  applyMode(getMode());
  window.qxGetReadingMode = getMode;
  window.qxSetReadingMode = setMode;
  window.qxApplyReadingMode = function(){ applyMode(getMode()); };
})();
// [READER: Reading Mode] end

// [PAGE: Reader shell] start
function showReader(title){
  document.body.classList.add("reader-active");
  const featureControls = document.getElementById("quranFeatureControls");
  if (featureControls) featureControls.style.display = "flex";
  titleEl.textContent = "আল-কুরআন";
  navEl.style.display = "none";
  updateAudioBarPos();
  qxSyncHeader();
  controls.style.display = "none";
  qEl.style.display = "none";
  window.scrollTo(0,0);
}
// [PAGE: Reader shell] end

// [WAKE-LOCK: optional keep-screen-awake while reading] start
/* কুরআন ও হাদিস পড়ার পেজে স্ক্রিন জাগিয়ে রাখার ঐচ্ছিক সুবিধা (Screen Wake Lock API)।
   - ডিফল্টে বন্ধ; কুরআন সেটিংসের সুইচ চালু করলে তবেই কাজ করে ("quranix_wakelock" কী)। কোনো permission লাগে না।
   - লক শুধু তখনই ধরা থাকে যখন: সুইচ চালু + অ্যাপ দেখা যাচ্ছে + কুরআন/হাদিস পড়ার পেজ (reader-active) খোলা।
   - পেজ ছাড়লে, সুইচ বন্ধ করলে বা অ্যাপ লুকালে লক ছেড়ে দেওয়া হয়। ব্রাউজার লুকানো অবস্থায় নিজেও ছেড়ে দেয়,
     তাই অ্যাপে ফিরলে (এবং এখনো পড়ার পেজে থাকলে) আবার নেওয়া হয়।
   - ব্যাটারি সেভার ইত্যাদিতে ব্রাউজার লক দিতে অস্বীকার করলে চুপচাপ ব্যর্থ হয়; পরের পেজ/ভিউ বদলে আবার চেষ্টা হয়।
   - ব্রাউজার সাপোর্ট না করলে (বা HTTPS না থাকলে) supported() false; সুইচ দেখানো হয় কিন্তু disabled থাকে (apps.js-এ)।
   - হাদিস রিডারে যোগ করা হয়েছে: wanted() এ hadith মোড অন্তর্ভুক্ত। */
window.qxWakeLock = (function(){
  const KEY = "quranix_wakelock";
  let sentinel = null, pending = false, dirty = false, cached = null;

  function supported(){
    return !!(navigator.wakeLock && typeof navigator.wakeLock.request === "function") && window.isSecureContext === true;
  }
  function enabled(){
    if (cached === null) cached = lsGet(KEY, false) === true;
    return cached;
  }
  function wanted(){
    // Quran + Hadith both support wake lock (task 4)
    return supported() && enabled() && document.visibilityState === "visible" &&
      document.body.classList.contains("reader-active") &&
      (typeof mode === "undefined" || mode === "quran" || mode === "hadith" || String(mode).includes("hadith"));
  }
  async function acquire(){
    if (sentinel) return true;
    if (pending) { dirty = true; return false; }
    pending = true;
    try {
      const lock = await navigator.wakeLock.request("screen");
      // অপেক্ষার মধ্যে অবস্থা বদলে গেলে (পেজ ছাড়া/সুইচ বন্ধ) সঙ্গে সঙ্গে ছেড়ে দেওয়া হয়।
      if (!wanted()) { try { await lock.release(); } catch(e){} return false; }
      sentinel = lock;
      lock.addEventListener("release", function(){ if (sentinel === lock) sentinel = null; });
      return true;
    } catch(e){
      return false;
    } finally {
      pending = false;
      if (dirty) { dirty = false; sync(); }
    }
  }
  async function release(){
    const lock = sentinel;
    sentinel = null;
    if (lock) { try { await lock.release(); } catch(e){} }
  }
  function sync(){ return wanted() ? acquire() : release(); }

  // সুইচ থেকে ডাকুন। ফেরত মান: লক এখন ধরা আছে কি না (পড়ার পেজের বাইরে থেকে ডাকলে false হওয়াই স্বাভাবিক)।
  async function setEnabled(value){
    cached = !!value;
    lsSet(KEY, cached);
    await sync();
    return sentinel !== null;
  }

  document.addEventListener("visibilitychange", function(){ sync(); });
  // পড়ার পেজ খোলা/বন্ধ হওয়া body-র reader-active ক্লাস দিয়ে ধরা হয়, তাই showReader বা অন্য ফাংশন বদলাতে হয়নি।
  new MutationObserver(function(){ sync(); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });

  return { supported: supported, enabled: enabled, setEnabled: setEnabled, sync: sync };
})();
// [WAKE-LOCK: optional keep-screen-awake while reading] end

// [PAGE: Surah Reader] start
async function openSurah(n, y, targetAyah){
  const renderToken = ++readerRenderToken;
  qxReaderUserScrolled = false;
  qxReaderSessionAutoScroll = !targetAyah;
  // fix y:0 bug — preserve passed y, also store target ayah
  const _sy = (typeof y === "number" && isFinite(y)) ? y : (Number(y)||0);
  reading = last = {t:"s", n, y:_sy, ayah: targetAyah||null, at: Date.now()}; lsSet("last", last);
  try{ qxPushHistory(last); }catch(e){}
  const s = surahs.find(x => x.number === n);
  showReader(s ? s.englishName : "সূরা " + n);
  msg("লোড হচ্ছে…");
  try {
    const ayahs = await loadSurahAyahs(n);
    if (renderToken !== readerRenderToken) return;
    app.innerHTML = "";
    qxPageTransition();

    // পূর্ণ সূরার অডিও প্লেয়ার শুধু Grid Menu-এর Full Audio Quran আইটেম থেকে খোলা যাবে।
    const surahHeader = document.createElement("div");
    const revelation = String(s && (s.revelationType || s.type) || "").toLowerCase();
    const isMadani = revelation.indexOf("mad") >= 0 || revelation.indexOf("med") >= 0;
    surahHeader.className = "sh qx-surah-header qx-surah-banner qx-sb2 " + (isMadani ? "madani" : "makki");
    /* সূরা নাম হেডারে, বিসমিল্লাহ আইকন কেন্দ্রে, মাক্কী/মাদানী ও আয়াত-সংখ্যা ফুটারে */
    const mkSb = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text != null) e.textContent = text; return e; };
    const bnNames = (window.QX_BN_SURAH && window.QX_BN_SURAH.length === 114) ? window.QX_BN_SURAH : null;
    const bnName = (bnNames && bnNames[n - 1]) || (s && s.englishName) || ("সূরা " + n);
    const sbTop = mkSb("div", "qx-sb-top");
    const sbBn = mkSb("div", "qx-sb-bn");
    sbBn.appendChild(mkSb("strong", "qx-sb-bn-name", bnName));
    if (s && s.englishName) sbBn.appendChild(mkSb("small", "qx-sb-bn-sub", s.englishName));
    const sbAr = mkSb("span", "qx-sb-ar", (s ? s.name : "سورة " + n));
    sbAr.setAttribute("lang", "ar"); sbAr.setAttribute("dir", "rtl");
    sbTop.append(sbBn, sbAr);
    surahHeader.appendChild(sbTop);
    const sbDiv = mkSb("div", "qx-sb-div");
    sbDiv.setAttribute("aria-hidden", "true");
    surahHeader.appendChild(sbDiv);
    if (n !== 1 && n !== 9) {
      const b = mkSb("span", "qx-sb-bism", "\uE860");   /* QXIslamic আইকন ফন্টের বিসমিল্লাহ গ্লিফ */
      b.setAttribute("role", "img");
      b.setAttribute("aria-label", "بسم الله الرحمن الرحيم");
      surahHeader.appendChild(b);
    }
    const sbBottom = mkSb("div", "qx-sb-bottom");
    // ফুটারে আয়াত সংখ্যা বামে, মাক্কী/মাদানী ডানে — DOM order-ও স্পষ্ট রাখা হলো।
    sbBottom.append(mkSb("span", "qx-sb-chip qx-sb-ayah-count", toBn(ayahs.length) + " আয়াত"), mkSb("span", "qx-sb-chip qx-sb-revelation", isMadani ? "মাদানী" : "মাক্কী"));
    surahHeader.appendChild(sbBottom);
    app.appendChild(surahHeader);
    window._activeAyahList = ayahs;
    ayahs.forEach(a => app.appendChild(ayahCard("আয়াত " + toBn(a.no), cleanText(a), a.bn, a)));
    if (targetAyah) {
      qxReaderUserScrolled = true; // Explicit navigation: don't later override the user's target.
      qxReaderSessionAutoScroll = false;
      const targetCard = document.querySelector(`.ayah[data-key="${n}:${targetAyah}"]`);
      if (targetCard) {
        targetCard.scrollIntoView({ behavior: "auto", block: "center" });
        targetCard.style.transition = "box-shadow 0.4s ease";
        targetCard.style.boxShadow = "0 0 0 2px var(--qx-main-color)";
        setTimeout(() => { targetCard.style.boxShadow = ""; }, 2200);
      }
    } else if (y) {
      // An explicit resume position takes priority over the currently playing ayah.
      restoreReaderScroll(y, renderToken);
    } else if (currentPlayIdx >= 0 && currentPlaylist[currentPlayIdx]) {
      highlightPlayingCard(currentPlaylist[currentPlayIdx].s.number, currentPlaylist[currentPlayIdx].no);
    }
    requestAnimationFrame(updateReaderProgress);
    requestAnimationFrame(() => requestAnimationFrame(qxStartAutoScroll));
  } catch(e) {
    if (renderToken === readerRenderToken) msg("লোড করা যায়নি। ইন্টারনেট চেক করে আবার চেষ্টা করুন।");
  }
}
// [PAGE: Surah Reader] end

// [PAGE: Juz Reader] start
async function openJuz(n, y){
  const renderToken = ++readerRenderToken;
  qxReaderUserScrolled = false;
  qxReaderSessionAutoScroll = true;
  const _jy = (typeof y === "number" && isFinite(y)) ? y : (Number(y)||0);
  reading = last = {t:"j", n, y:_jy, at: Date.now()}; lsSet("last", last);
  try{ qxPushHistory(last); }catch(e){}
  showReader("পারা " + toBn(n));
  msg("লোড হচ্ছে…");
  try {
    const ayahs = await loadJuzAyahs(n);
    if (renderToken !== readerRenderToken) return;
    app.innerHTML = "";
    qxPageTransition();
    let cur = null;
    window._activeAyahList = ayahs;
    ayahs.forEach(a => {
      if (a.s.number !== cur) {
        cur = a.s.number;
        const h = document.createElement("div"); h.className = "sh";
        h.textContent = a.s.englishName + " · " + a.s.name;
        app.appendChild(h);
      }
      app.appendChild(ayahCard(a.s.englishName + " · আয়াত " + toBn(a.no), cleanText(a), a.bn, a));
    });
    if (y) restoreReaderScroll(y, renderToken);
    requestAnimationFrame(updateReaderProgress);
    requestAnimationFrame(() => requestAnimationFrame(qxStartAutoScroll));
  } catch(e) {
    if (renderToken === readerRenderToken) msg("লোড করা যায়নি। ইন্টারনেট চেক করে আবার চেষ্টা করুন।");
  }
}
// [PAGE: Juz Reader] end

/* [PAGE: Mushaf Reader] start
 * Text-based 15-line Mushaf. Indo-Pak ships with the app; Madinah is an
 * explicit Download Manager package and is kept in IndexedDB after download.
 */
(function(){
  "use strict";

  const LINE_WIDTHS = {
    indopak15: new Map([
      [255*15+4,.9],[312*15+4,.6],[331*15+12,.7],[349*15+15,.9],
      [396*15+8,.7],[417*15+15,.8],[440*15+7,.5],[452*15+11,.8],
      [495*15+11,.8],[498*15+7,.7],[510*15+15,.6],[523*15+8,.8],
      [528*15+11,.7],[531*15+7,.7],[548*15+15,.5],[554*15+9,.7],
      [569*15+10,.8],[573*15+12,.3],[576*15+2,.5],[577*15+15,.5],
      [580*15+5,.7],[581*15+15,.5],[584*15+2,.3],[590*15+10,.8],
      [591*15+11,.5],[592*15+8,.7],[594*15+2,.8],[595*15+3,.6],
      [596*15+4,.7],[596*15+15,.6],[598*15+9,.8],[599*15+15,.5],
      [602*15+2,.5],[602*15+15,.5],[605*15+10,.5],[606*15+2,.5],
      [606*15+9,.8],[606*15+15,.7],[609*15+11,.7],[609*15+15,.7],
      [610*15+5,.5],[610*15+10,.7]
    ]),
    madina15: new Map([
      [255*15+2,.74],[528*15+9,.6],[534*15+6,.7],[545*15+6,.75],
      [586*15+1,.81],[593*15+2,.81],[594*15+5,.63],[600*15+10,.75],
      [602*15+5,.63],[602*15+11,.9],[602*15+15,.53],[603*15+10,.66],
      [603*15+15,.60],[604*15+4,.55],[604*15+9,.55],[604*15+14,.675],
      [604*15+15,.5]
    ])
  };

  function adjustMushafText(text){
    let value = String(text || "");
    value = value.replaceAll("\u0627\u0653","\u0627\u034F\u0653");
    value = value.replaceAll("\u0627\u0654","\u0627\u034F\u0654\u034F");
    value = value.replaceAll("\u0648\u0654","\u0648\u034F\u0654\u034F");
    value = value.replaceAll("\u064A\u0654","\u064A\u034F\u0654\u034F");
    return value;
  }

  const SAJDA_PATTERN = new RegExp(adjustMushafText(
    "(وَٱسْجُدْ) وَٱقْتَرِب|(خَرُّوا۟ سُجَّدࣰا)|(وَلِلَّهِ يَسْجُدُ)|(يَسْجُدُونَ)۩|" +
    "(فَٱسْجُدُوا۟ لِلَّهِ)|(وَٱسْجُدُوا۟ لِلَّهِ)|(أَلَّا يَسْجُدُوا۟ لِلَّهِ)|" +
    "(وَخَرَّ رَاكِعࣰا)|(يَسْجُدُ لَهُ)|(يَخِرُّونَ لِلْأَذْقَانِ سُجَّدࣰا)|" +
    "(ٱسْجُدُوا۟) لِلرَّحْمَٰنِ|ٱرْكَعُوا۟ (وَٱسْجُدُوا۟)"
  ),"u");

  function lineWidth(layout, pageIndex, lineIndex){
    const key = (pageIndex + 1) * 15 + lineIndex + 1;
    let ratio = LINE_WIDTHS[layout].get(key) || 1;
    if(pageIndex < 2){
      const pageNo = pageIndex + 1;
      if(layout === "madina15"){
        const initial = [.5, .7, .9, 1, .9, .7, .4];
        if(key >= pageNo*15+2 && key <= pageNo*15+8){
          ratio = .95 * (key === pageNo*15+2 ? (pageIndex === 0 ? .5 : .45) : initial[key-(pageNo*15+2)]);
        }
      } else if(key >= pageNo*15+2 && key <= pageNo*15+8){
        ratio = .7 * (key === pageNo*15+2 ? .8 : 1);
      }
    }
    return ratio;
  }

  /* বর্ডারের ভেতরে টেক্সটের জায়গা (পেজের মাপের অনুপাত)। বর্ডার PNG (১৩৪৪×১৭৯২) পিক্সেল ধরে মেপে বের করা:
     l/r = বাম/ডানের ফাঁকা (পেজের প্রস্থের অনুপাত), t/b = উপর/নিচের ফাঁকা (পেজের উচ্চতার অনুপাত),
     font = ফন্ট সাইজ (প্রস্থের অনুপাত)।
     কোণার নকশা (ফুল/তারা) ভেতরে ঢুকে থাকে, তাই t/b-তে সেই উচ্চতাও ধরা আছে, যাতে প্রথম ও শেষ লাইন নকশার নিচে পড়ে। */
  const MUSHAF_SURA_FRAME_RATIO = 243 / 26.55; /* mushaf-ayaframe.svg-এর width/height */
  const MUSHAF_FIT = {
    indopak15: { l: .069, r: .071, t: .135, b: .131, font: .0495 },
    madina15:  { l: .087, r: .060, t: .124, b: .124, font: .0490 }
  };

  function fitMushafPage(root, viewport){
    if(!root || !viewport) return;
    const style = getComputedStyle(viewport);
    const availableWidth = viewport.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const availableHeight = viewport.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    const fitWidth = viewport.dataset && viewport.dataset.fit === "width";
    const pageWidth = Math.max(1,fitWidth ? Math.min(520,availableWidth) : Math.min(520,availableWidth,availableHeight * 17 / 27));
    const pageHeight = pageWidth * 27 / 17;
    root.style.width = pageWidth + "px";
    root.style.height = pageHeight + "px";
    /* বর্ডারের ভেতরের কিনারা থেকে টেক্সট শুরু হবে: প্যাডিং ও ফন্ট পেজের মাপের অনুপাতে (px) */
    const fitCfg = root.classList.contains("qx-mushaf-indopak") ? MUSHAF_FIT.indopak15 : (root.classList.contains("qx-mushaf-madina") ? MUSHAF_FIT.madina15 : null);
    if(fitCfg){
      root.style.padding = (pageHeight * fitCfg.t) + "px " + (pageWidth * fitCfg.r) + "px " + (pageHeight * fitCfg.b) + "px " + (pageWidth * fitCfg.l) + "px";
      root.style.fontSize = Math.max(11,Math.min(28,pageWidth * fitCfg.font)) + "px";
    } else {
      root.style.padding = "";
      root.style.fontSize = Math.max(12,Math.min(30,pageWidth * .055)) + "px";
    }
    /* সূরার নাম ফ্রেমের সাদা জানালার (≈৪২%) ভেতরে রাখো: বেশি চওড়া হলে ফন্ট কমাও */
    root.querySelectorAll(".qx-mushaf-sura").forEach(function(line){
      const title = line.querySelector(".qx-mushaf-sura-text");
      if(!title) return;
      title.style.fontSize = "";
      title.style.marginTop = "";
      const bannerWidth = Math.min(line.clientWidth, line.clientHeight * MUSHAF_SURA_FRAME_RATIO);
      const room = bannerWidth * .42;
      const natural = title.getBoundingClientRect().width;
      if(natural > room && natural > 0) title.style.fontSize = (parseFloat(getComputedStyle(title).fontSize) * room / natural) + "px";
      /* প্রথম দুই পেজে ব্যানার ৩ সারি জুড়ে থাকে কিন্তু ছবি উপরে বসে; লেখাকে ব্যানারের মাঝে আনো */
      if(root.classList.contains("qx-mushaf-initial")){
        const bannerHeight = bannerWidth / MUSHAF_SURA_FRAME_RATIO;
        title.style.marginTop = Math.max(0,(bannerHeight - title.offsetHeight) / 2) + "px";
      }
    });
    const lines = Array.from(root.querySelectorAll(".qx-mushaf-content"));
    const range = document.createRange();
    lines.forEach(function(line){
      line.style.transform = "";
      const box = line.getBoundingClientRect();
      range.selectNodeContents(line);
      const contentBox = range.getBoundingClientRect();
      const measuredWidth = box.right - contentBox.left;
      if(box.width > 0 && measuredWidth > box.width){
        line.style.transform = "scaleX(" + (box.width / measuredWidth) + ")";
      }
    });
  }

  function addButton(parent, label, text, handler){
    const button = document.createElement("button");
    button.type = "button";
    button.className = "qx-btn ghost";
    button.textContent = text;
    button.setAttribute("aria-label", label);
    button.addEventListener("click", handler);
    parent.appendChild(button);
    return button;
  }

  async function fetchIndoPak(){
    const response = await fetch("./data/mushaf-indopak-15.json");
    if(!response.ok) throw new Error("ইন্দোপাক মুসহাফ ডেটা লোড করা যায়নি");
    const pages = await response.json();
    if(!Array.isArray(pages) || pages.length !== 610) throw new Error("ইন্দোপাক মুসহাফের পৃষ্ঠা-তথ্য সঠিক নয়");
    return pages;
  }

  async function fetchMadinah(){
    const store = window.quranixPackageStore;
    if(!store || typeof store.getMushafData !== "function") return null;
    const pages = await store.getMushafData("madina15");
    if(!Array.isArray(pages) || pages.length !== 604) return null;
    return pages;
  }

  function makePage(pages, pageIndex, layout){
    const page = document.createElement("article");
    page.className = "qx-mushaf-page " + (layout === "indopak15" ? "qx-mushaf-indopak" : "qx-mushaf-madina") + (pageIndex < 2 ? " qx-mushaf-initial" : "");
    page.setAttribute("lang","ar");
    page.setAttribute("dir","rtl");
    page.setAttribute("aria-label","পৃষ্ঠা " + (pageIndex+1));

    const lines = pages[pageIndex] || [];
    for(let lineIndex=0; lineIndex<15; lineIndex++){
      const line = document.createElement("div");
      line.className = "qx-mushaf-line";
      const text = lines[lineIndex] || "";
      if(!text){
        line.setAttribute("aria-hidden","true");
        page.appendChild(line);
        continue;
      }

      if(/^سُورَةُ\s/.test(text)){
        line.classList.add("qx-mushaf-sura");
      } else if(text.startsWith("بِسْمِ") || text.startsWith("بِّسْمِ")){
        line.classList.add("qx-mushaf-basmala", pageIndex < 2 ? "qx-mushaf-bism-feature" : "qx-mushaf-basm-feature");
      } else {
        line.classList.add("qx-mushaf-content");
        const ratio = lineWidth(layout, pageIndex, lineIndex);
        line.style.width = (ratio * 100) + "%";
        line.style.marginInline = "auto";
      }

      const adjustedText = adjustMushafText(text);
      if(line.classList.contains("qx-mushaf-sura")){
        const title = document.createElement("span");
        title.className = "qx-mushaf-sura-text";
        title.textContent = adjustedText;
        line.appendChild(title);
      } else {
        const sajdaMatch = adjustedText.match(SAJDA_PATTERN);
        const sajdaText = sajdaMatch ? sajdaMatch.slice(1).find(Boolean) : "";
        if(sajdaText){
          const start = adjustedText.indexOf(sajdaText);
          const sajda = document.createElement("span");
          sajda.className = "qx-mushaf-sajda";
          sajda.textContent = sajdaText;
          line.append(adjustedText.slice(0,start),sajda,adjustedText.slice(start+sajdaText.length));
        } else {
          line.textContent = adjustedText;
        }
      }
      page.appendChild(line);
    }
    return page;
  }

  const MX_PREF = {
    get: function(key, fallback){ try{ const v = localStorage.getItem(key); return v === null ? fallback : v; }catch(e){ return fallback; } },
    set: function(key, value){ try{ localStorage.setItem(key, String(value)); }catch(e){} }
  };
  const SURA_LINE = /^سُورَةُ\s/;

  function mxBn(n){ return typeof toBn === "function" ? toBn(n) : String(n); }

  function mxIcon(d){
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns,"svg");
    svg.setAttribute("viewBox","0 0 24 24");
    svg.setAttribute("width","22");
    svg.setAttribute("height","22");
    svg.setAttribute("fill","none");
    svg.setAttribute("stroke","currentColor");
    svg.setAttribute("stroke-width","1.8");
    svg.setAttribute("stroke-linecap","round");
    svg.setAttribute("stroke-linejoin","round");
    svg.setAttribute("aria-hidden","true");
    const path = document.createElementNS(ns,"path");
    path.setAttribute("d",d);
    svg.appendChild(path);
    return svg;
  }
  const MX_ICON = {
    close: "M6 6l12 12M18 6L6 18",
    left: "M15 6l-6 6 6 6",
    right: "M9 6l6 6-6 6",
    sliders: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M9 14v6"
  };

  function mxIconButton(className, label, iconPath, handler){
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.setAttribute("aria-label", label);
    button.title = label;
    button.appendChild(mxIcon(iconPath));
    button.addEventListener("click", handler);
    return button;
  }

  window.qxOpenMushaf = function(){
    const existing = document.querySelector(".qx-mushaf-overlay");
    if(existing && typeof window.qxCloseMushaf === "function") window.qxCloseMushaf();
    else if(existing) existing.remove();

    const overlay = document.createElement("section");
    overlay.className = "qx-mushaf-overlay";
    overlay.setAttribute("role","dialog");
    overlay.setAttribute("aria-modal","true");
    overlay.setAttribute("aria-label","মুসহাফ পাঠ");

    let sheetOpen = false;
    let loadSequence = 0;
    let mushafResizeObserver = null;
    const previousBodyOverflow = document.body.style.overflow;

    function closeMushaf(){
      loadSequence++;
      if(mushafResizeObserver) mushafResizeObserver.disconnect();
      overlay.remove();
      document.removeEventListener("keydown",onMushafKeyDown);
      document.body.classList.remove("qx-mushaf-open");
      if(document.body.style.overflow === "hidden") document.body.style.overflow = previousBodyOverflow;
      qxStartAutoScroll();
      if(window.qxCloseMushaf === closeMushaf) delete window.qxCloseMushaf;
    }
    function onMushafKeyDown(event){
      if(event.key !== "Escape") return;
      if(sheetOpen) closeSheet(); else closeMushaf();
    }
    window.qxCloseMushaf = closeMushaf;

    /* ---- হেডার: শুধু নাম + সেটিং + বন্ধ ---- */
    const header = document.createElement("header");
    header.className = "qx-mushaf-header";
    const heading = document.createElement("strong");
    heading.textContent = "মুসহাফ পাঠ";
    const actions = document.createElement("div");
    actions.className = "qx-mushaf-actions";
    const settingsBtn = mxIconButton("qx-mushaf-iconbtn","মুসহাফ সেটিং",MX_ICON.sliders,() => openSheet());
    const closeBtn = mxIconButton("qx-mushaf-iconbtn qx-mushaf-close","মুসহাফ বন্ধ করুন",MX_ICON.close,closeMushaf);
    actions.append(settingsBtn,closeBtn);
    header.append(heading,actions);

    /* ---- ২য় বার: এক সারিতে ধরন + পৃষ্ঠা নম্বর ---- */
    const toolbar = document.createElement("div");
    toolbar.className = "qx-mushaf-toolbar";
    const layoutSelect = document.createElement("select");
    layoutSelect.setAttribute("aria-label","মুসহাফের ধরন");
    layoutSelect.add(new Option("ইন্দোপাক · ১৫ লাইন","indopak15"));
    layoutSelect.add(new Option("মদিনা · ১৫ লাইন","madina15"));
    const pageBox = document.createElement("label");
    pageBox.className = "qx-mushaf-pagebox";
    const pageInput = document.createElement("input");
    pageInput.type = "number";
    pageInput.min = "1";
    pageInput.inputMode = "numeric";
    pageInput.setAttribute("aria-label","পৃষ্ঠা নম্বর");
    const pageCount = document.createElement("span");
    pageCount.className = "qx-mushaf-page-count";
    pageBox.append(pageInput,pageCount);
    toolbar.append(layoutSelect,pageBox);

    const status = document.createElement("p");
    status.className = "qx-mushaf-status";
    status.setAttribute("role","status");
    const viewport = document.createElement("div");
    viewport.className = "qx-mushaf-viewport";

    /* ---- ফুটার: তথ্য-সারি + আগের/স্লাইডার/পরের ---- */
    const navigation = document.createElement("nav");
    navigation.className = "qx-mushaf-navigation";
    const infoRow = document.createElement("div");
    infoRow.className = "qx-mushaf-info";
    const infoPage = document.createElement("span");
    const infoSurah = document.createElement("span");
    infoSurah.className = "qx-mushaf-info-surah";
    infoSurah.setAttribute("lang","ar");
    infoSurah.setAttribute("dir","rtl");
    infoRow.append(infoPage,infoSurah);
    const navRow = document.createElement("div");
    navRow.className = "qx-mushaf-navrow";
    const slider = document.createElement("input");
    slider.type = "range";
    slider.min = "1";
    slider.step = "1";
    slider.value = "1";
    slider.className = "qx-mushaf-slider";
    slider.setAttribute("dir","rtl");
    slider.setAttribute("aria-label","পৃষ্ঠায় যান");
    /* মুসহাফ ডান থেকে বামে: বাম বোতাম = পরের পৃষ্ঠা, ডান বোতাম = আগের পৃষ্ঠা */
    const next = mxIconButton("qx-mushaf-navbtn","পরের পৃষ্ঠা",MX_ICON.left,() => showPage(pageNo+1));
    const previous = mxIconButton("qx-mushaf-navbtn","আগের পৃষ্ঠা",MX_ICON.right,() => showPage(pageNo-1));
    navRow.append(next,slider,previous);
    navigation.append(infoRow,navRow);

    /* ---- সেটিং বটম শিট ---- */
    const sheetWrap = document.createElement("div");
    sheetWrap.className = "qx-mushaf-sheetwrap";
    sheetWrap.setAttribute("aria-hidden","true");
    const backdrop = document.createElement("div");
    backdrop.className = "qx-mushaf-backdrop";
    const sheet = document.createElement("div");
    sheet.className = "qx-mushaf-sheet";
    sheet.setAttribute("role","dialog");
    sheet.setAttribute("aria-label","মুসহাফ সেটিং");
    const sheetHead = document.createElement("div");
    sheetHead.className = "qx-mushaf-sheet-head";
    const grabber = document.createElement("div");
    grabber.className = "qx-mushaf-grabber";
    const sheetTitle = document.createElement("strong");
    sheetTitle.textContent = "মুসহাফ সেটিং";
    sheetHead.append(grabber,sheetTitle);
    sheet.appendChild(sheetHead);
    sheetWrap.append(backdrop,sheet);

    function makeRow(labelText, hintText, control){
      const row = document.createElement("div");
      row.className = "qx-mushaf-row";
      const label = document.createElement("div");
      label.className = "qx-mushaf-row-label";
      label.textContent = labelText;
      if(hintText){
        const hint = document.createElement("small");
        hint.textContent = hintText;
        label.appendChild(hint);
      }
      row.append(label,control);
      return row;
    }
    function makeSwitch(labelText, on, onChange){
      const sw = document.createElement("button");
      sw.type = "button";
      sw.className = "qx-mushaf-switch" + (on ? " on" : "");
      sw.setAttribute("role","switch");
      sw.setAttribute("aria-checked",on ? "true" : "false");
      sw.setAttribute("aria-label",labelText);
      sw.addEventListener("click",() => {
        const value = !sw.classList.contains("on");
        sw.classList.toggle("on",value);
        sw.setAttribute("aria-checked",value ? "true" : "false");
        onChange(value);
      });
      return sw;
    }

    let fit = MX_PREF.get("qx_mushaf_fit","page") === "width" ? "width" : "page";
    let night = MX_PREF.get("qx_mushaf_night","0") === "1";
    let bright = Math.max(50,Math.min(100,Number(MX_PREF.get("qx_mushaf_bright","100")) || 100));
    let swipeOn = MX_PREF.get("qx_mushaf_swipe","1") !== "0";

    function applyView(){
      overlay.classList.toggle("qx-mushaf-night",night);
      overlay.style.setProperty("--qx-mushaf-bright",String(bright / 100));
      viewport.dataset.fit = fit;
      const page = viewport.firstElementChild;
      if(page) fitMushafPage(page,viewport);
    }

    const fitSeg = document.createElement("div");
    fitSeg.className = "qx-mushaf-seg";
    [["page","পুরো পৃষ্ঠা"],["width","প্রস্থ অনুযায়ী"]].forEach(function(item){
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = item[1];
      b.dataset.fit = item[0];
      b.classList.toggle("on",fit === item[0]);
      b.addEventListener("click",() => {
        fit = item[0];
        MX_PREF.set("qx_mushaf_fit",fit);
        fitSeg.querySelectorAll("button").forEach(x => x.classList.toggle("on",x.dataset.fit === fit));
        applyView();
        viewport.scrollTop = 0;
      });
      fitSeg.appendChild(b);
    });
    const brightness = document.createElement("input");
    brightness.type = "range";
    brightness.min = "50";
    brightness.max = "100";
    brightness.step = "5";
    brightness.value = String(bright);
    brightness.className = "qx-mushaf-range";
    brightness.setAttribute("aria-label","পৃষ্ঠার উজ্জ্বলতা");
    brightness.addEventListener("input",() => {
      bright = Number(brightness.value) || 100;
      MX_PREF.set("qx_mushaf_bright",bright);
      applyView();
    });

    sheet.append(
      makeRow("পৃষ্ঠা ফিট","পুরো পৃষ্ঠা এক স্ক্রিনে, অথবা প্রস্থ ভরে স্ক্রল",fitSeg),
      makeRow("রাত্রি মোড","পৃষ্ঠার রং উল্টে চোখের চাপ কমায়",makeSwitch("রাত্রি মোড",night,value => {
        night = value;
        MX_PREF.set("qx_mushaf_night",value ? "1" : "0");
        applyView();
      })),
      makeRow("উজ্জ্বলতা","",brightness),
      makeRow("সোয়াইপে পৃষ্ঠা বদল","বাম থেকে ডানে টানলে পরের পৃষ্ঠা",makeSwitch("সোয়াইপে পৃষ্ঠা বদল",swipeOn,value => {
        swipeOn = value;
        MX_PREF.set("qx_mushaf_swipe",value ? "1" : "0");
      }))
    );
    const tip = document.createElement("p");
    tip.className = "qx-mushaf-tip";
    tip.textContent = "পৃষ্ঠায় একবার ট্যাপ করলে হেডার ও ফুটার লুকায়, আবার ট্যাপ করলে ফিরে আসে।";
    sheet.appendChild(tip);

    function openSheet(){
      sheetOpen = true;
      sheet.style.transform = "";
      sheetWrap.classList.add("open");
      sheetWrap.setAttribute("aria-hidden","false");
    }
    function closeSheet(){
      sheetOpen = false;
      sheet.classList.remove("dragging");
      sheet.style.transform = "";
      sheetWrap.classList.remove("open");
      sheetWrap.setAttribute("aria-hidden","true");
    }
    backdrop.addEventListener("click",closeSheet);

    /* টেনে নামিয়ে বন্ধ (swipe to dismiss) */
    let dragStartY = null, dragDy = 0, dragStartTime = 0;
    sheetHead.addEventListener("pointerdown",event => {
      dragStartY = event.clientY;
      dragDy = 0;
      dragStartTime = Date.now();
      sheet.classList.add("dragging");
      try{ sheetHead.setPointerCapture(event.pointerId); }catch(e){}
    });
    sheetHead.addEventListener("pointermove",event => {
      if(dragStartY === null) return;
      dragDy = Math.max(0,event.clientY - dragStartY);
      sheet.style.transform = "translateY(" + dragDy + "px)";
    });
    function endDrag(){
      if(dragStartY === null) return;
      const fast = dragDy > 30 && (Date.now() - dragStartTime) < 250;
      dragStartY = null;
      sheet.classList.remove("dragging");
      if(dragDy > 90 || fast) closeSheet(); else sheet.style.transform = "";
      dragDy = 0;
    }
    sheetHead.addEventListener("pointerup",endDrag);
    sheetHead.addEventListener("pointercancel",endDrag);

    /* ---- পৃষ্ঠা-ডেটা ও দেখানো ---- */
    let pages = [];
    let pageSurah = [];
    let pageNo = 1;
    let layout = "indopak15";
    let madinaFontFace = null;

    function buildSurahLabels(){
      let current = "";
      pageSurah = pages.map(function(lines){
        (Array.isArray(lines) ? lines : []).forEach(function(text){
          if(SURA_LINE.test(String(text || ""))) current = String(text).trim();
        });
        return current;
      });
    }
    function updateInfo(number){
      infoPage.textContent = "পৃষ্ঠা " + mxBn(number) + " / " + mxBn(pages.length);
      infoSurah.textContent = pageSurah[number-1] || "";
    }

    function showPage(number){
      if(!pages.length) return;
      pageNo = Math.max(1,Math.min(pages.length,Number(number)||1));
      pageInput.value = String(pageNo);
      pageCount.textContent = "/ " + mxBn(pages.length);
      slider.max = String(pages.length);
      slider.value = String(pageNo);
      updateInfo(pageNo);
      previous.disabled = pageNo === 1;
      next.disabled = pageNo === pages.length;
      viewport.replaceChildren(makePage(pages,pageNo-1,layout));
      requestAnimationFrame(() => fitMushafPage(viewport.firstElementChild,viewport));
      viewport.scrollTop = 0;
      try { localStorage.setItem("qx_mushaf_page",String(pageNo)); } catch(e) {}
      // history: mushaf page as t:"m"
      try{
        const _m = {t:"m", n:pageNo, y:0, m:layout, at: Date.now()};
        if(typeof qxPushHistory === "function") qxPushHistory(_m);
        // also keep last as mushaf for resume
        if(typeof reading !== "undefined"){
          reading = last = {t:"m", n:pageNo, y:0, m:layout, at: Date.now()};
          lsSet("last", last);
        }
      }catch(e){}
    }

    async function loadLayout(value){
      const requestId = ++loadSequence;
      layout = value;
      overlay.dataset.layout = layout;
      try { localStorage.setItem("qx_mushaf_layout",layout); } catch(e) {}
      pages = [];
      pageSurah = [];
      viewport.replaceChildren();
      status.replaceChildren();
      status.textContent = "মুসহাফ লোড হচ্ছে…";

      try{
        if(layout === "indopak15"){
          const loadedPages = await fetchIndoPak();
          if(requestId !== loadSequence) return;
          pages = loadedPages;
          await document.fonts.load('400 24px "DigitalKhatt IndoPak"');
          if(requestId !== loadSequence) return;
        } else {
          const loadedPages = await fetchMadinah();
          if(requestId !== loadSequence) return;
          const fontBlob = loadedPages ? await window.quranixPackageStore.getMushafFont() : null;
          if(requestId !== loadSequence) return;
          if(!loadedPages || !fontBlob){
            status.textContent = "মদিনা মুসহাফ অফলাইনে ব্যবহারের আগে ডাউনলোড করতে হবে।";
            const downloadBtn = document.createElement("button");
            downloadBtn.type = "button";
            downloadBtn.className = "qx-btn";
            downloadBtn.textContent = "মদিনা মুসহাফ ডাউনলোড";
            downloadBtn.onclick = () => {
              if(typeof window.runPackage === "function"){
                closeMushaf();
                window.runPackage("mushaf","madina-15","মদিনা মুসহাফ · ১৫ লাইন");
              } else {
                status.textContent = "ডাউনলোড ম্যানেজার পাওয়া যায়নি।";
              }
            };
            status.appendChild(downloadBtn);
            return;
          }
          const fontData = await fontBlob.arrayBuffer();
          if(requestId !== loadSequence) return;
          const loadedFontFace = new FontFace("DigitalKhatt New Madina",fontData,{weight:"400 700"});
          await loadedFontFace.load();
          if(requestId !== loadSequence) return;
          if(madinaFontFace) document.fonts.delete(madinaFontFace);
          madinaFontFace = loadedFontFace;
          document.fonts.add(madinaFontFace);
          await document.fonts.load('400 24px "DigitalKhatt New Madina"');
          if(requestId !== loadSequence) return;
          pages = loadedPages;
        }
        if(requestId !== loadSequence) return;
        if(!Array.isArray(pages) || !pages.length) throw new Error("মুসহাফের ডেটা পাওয়া যায়নি");
        status.textContent = "";
        pageInput.max = String(pages.length);
        buildSurahLabels();
        const savedPage = Number(localStorage.getItem("qx_mushaf_page")) || 1;
        showPage(savedPage);
      } catch(error){
        if(requestId === loadSequence) status.textContent = error.message || "মুসহাফ লোড করা যায়নি।";
      }
    }

    pageInput.addEventListener("change",() => showPage(pageInput.value));
    slider.addEventListener("input",() => { updateInfo(Number(slider.value) || 1); });
    slider.addEventListener("change",() => showPage(slider.value));
    layoutSelect.addEventListener("change",() => loadLayout(layoutSelect.value));
    viewport.addEventListener("click",event => {
      if(!event.target.closest(".qx-mushaf-page")) return;
      overlay.classList.toggle("qx-mushaf-controls-hidden");
    });

    /* সোয়াইপ: ডানমুখী টান = পরের পৃষ্ঠা (ডান-থেকে-বামের বইয়ের নিয়ম) */
    let touchX = null, touchY = null;
    viewport.addEventListener("touchstart",event => {
      if(event.touches.length !== 1){ touchX = null; return; }
      touchX = event.touches[0].clientX;
      touchY = event.touches[0].clientY;
    },{passive:true});
    viewport.addEventListener("touchend",event => {
      if(touchX === null || !swipeOn) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - touchX;
      const dy = touch.clientY - touchY;
      touchX = null;
      if(Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) showPage(pageNo + (dx > 0 ? 1 : -1));
    },{passive:true});

    overlay.append(header,toolbar,status,viewport,navigation,sheetWrap);
    document.body.appendChild(overlay);
    document.body.classList.add("qx-mushaf-open");
    applyView();
    if(window.ResizeObserver){
      mushafResizeObserver = new ResizeObserver(() => {
        const page = viewport.firstElementChild;
        if(page) fitMushafPage(page,viewport);
      });
      mushafResizeObserver.observe(viewport);
    }
    qxStopAutoScrollFrame();
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown",onMushafKeyDown);
    closeBtn.focus();
    try {
      layout = localStorage.getItem("qx_mushaf_layout") === "madina15" ? "madina15" : "indopak15";
      pageNo = Number(localStorage.getItem("qx_mushaf_page")) || 1;
    } catch(e) {}
    layoutSelect.value = layout;
    loadLayout(layout);
  };
})();
/* [PAGE: Mushaf Reader] end */

// Phase 7 v2.0.31 — Download + Offline + Cache helpers
function qxP7DownloadHelpers(){
  // Offline badge: online/offline status
  function updateOfflineBadge(){
    const badge = document.querySelector('.offline-badge');
    if(!badge) return;
    const online = navigator.onLine;
    badge.classList.toggle('offline', !online);
    badge.innerHTML = '<span class="ms" data-nosnippet>' + (online ? 'wifi' : 'wifi_off') + '</span>' + (online ? 'অনলাইন' : 'অফলাইন — সংরক্ষিত');
  }
  window.addEventListener('online', updateOfflineBadge);
  window.addEventListener('offline', updateOfflineBadge);
  setTimeout(updateOfflineBadge, 500);
  // Download retry: if package failed, allow retry via existing runPackage
  document.addEventListener('click', (e) => {
    const retryBtn = e.target.closest('[data-qx-retry-package]');
    if(retryBtn){
      const type = retryBtn.dataset.qxRetryPackage;
      const id = retryBtn.dataset.qxRetryId;
      const label = retryBtn.dataset.qxRetryLabel || '';
      if(typeof runPackage === 'function') runPackage(type, id, label);
    }
    const cancelBtn = e.target.closest('[data-qx-cancel-package]');
    if(cancelBtn){
      const jobKey = cancelBtn.dataset.qxCancelPackage;
      // Cancel via jobPause / job cancel if available
      try{
        if(window._activeDownloadJobs && window._activeDownloadJobs[jobKey]){
          window._activeDownloadJobs[jobKey].cancelled = true;
        }
      }catch(err){}
    }
  });
  // Cache status: show sw.js version
  try{
    if('serviceWorker' in navigator){
      navigator.serviceWorker.getRegistration().then(reg => {
        const el = document.querySelector('.cache-status-version');
        if(el && reg) el.textContent = 'Cache: ' + (reg.active ? 'সক্রিয়' : 'প্রস্তুত');
      });
    }
  }catch(e){}
}
try{ qxP7DownloadHelpers(); }catch(e){}

/* [QURAN-PAGES] end */


/* [DOWNLOAD-MANAGER] start
 * Restores offline audio storage, offline content storage,
 * quranixPackageStore and the Download Manager popup.
 *
 * No background/default downloads. Every download starts only
 * after a direct user click.
 */
(function () {
  'use strict';

  if (window.__qxDownloadManagerLoaded) return;
  window.__qxDownloadManagerLoaded = true;

  var AUDIO_DB = 'quranix-audio';
  var AUDIO_STORE = 'audio';
  var CONTENT_DB = 'quranix-content';
  var CONTENT_STORE = 'chapters';

  var audioConnections = new Set();
  var contentConnections = new Set();
  var activeJob = null;
  var renderSequence = 0;

  function safeJsonParse(value, fallback) {
    try {
      var parsed = JSON.parse(value);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function readAudioMeta() {
    try {
      return safeJsonParse(localStorage.getItem('quranix_dl_meta') || '{}', {});
    } catch (error) {
      return {};
    }
  }

  function writeAudioMeta(value) {
    localStorage.setItem('quranix_dl_meta', JSON.stringify(value || {}));
  }

  function readPackageMeta() {
    try {
      return safeJsonParse(localStorage.getItem('quranix_content_packages') || '{}', {});
    } catch (error) {
      return {};
    }
  }

  function writePackageMeta(value) {
    localStorage.setItem('quranix_content_packages', JSON.stringify(value || {}));
  }

  function packageKey(type, id) {
    return String(type) + '|' + String(id);
  }

  function pad3(value) {
    return String(value).padStart(3, '0');
  }

  function audioKey(reciter, surah, ayah) {
    return String(reciter) + '/' + pad3(surah) + pad3(ayah);
  }

  function audioUrl(reciter, surah, ayah) {
    return 'https://everyayah.com/data/' + encodeURIComponent(reciter) +
      '/' + pad3(surah) + pad3(ayah) + '.mp3';
  }

  function getCurrentReciter() {
    return typeof currentReciter !== 'undefined'
      ? currentReciter
      : 'Saood_ash-Shuraym_128kbps';
  }

  function openDb(name, version, storeName, connectionSet) {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) {
        reject(new Error('এই browser-এ IndexedDB সমর্থিত নয়'));
        return;
      }

      var request;
      try {
        request = indexedDB.open(name, version);
      } catch (error) {
        reject(error);
        return;
      }

      request.onupgradeneeded = function () {
        var db = request.result;
        if (!db.objectStoreNames.contains(storeName)) {
          db.createObjectStore(storeName);
        }
      };

      request.onsuccess = function () {
        var db = request.result;
        connectionSet.add(db);
        db.onversionchange = function () {
          try { db.close(); } catch (error) {}
          connectionSet.delete(db);
        };
        resolve(db);
      };

      request.onerror = function () {
        reject(request.error || new Error('Database খুলতে সমস্যা হয়েছে'));
      };

      request.onblocked = function () {
        reject(new Error('Database অন্য tab-এ ব্যবহৃত হচ্ছে; অন্য tab বন্ধ করে আবার চেষ্টা করুন'));
      };
    });
  }

  function closeDb(db, connectionSet) {
    if (!db) return;
    connectionSet.delete(db);
    try { db.close(); } catch (error) {}
  }

  function dbRequest(db, storeName, mode, operation) {
    return new Promise(function (resolve, reject) {
      var transaction;
      var request;

      try {
        transaction = db.transaction(storeName, mode);
        request = operation(transaction.objectStore(storeName));
      } catch (error) {
        closeDb(db, storeName === AUDIO_STORE ? audioConnections : contentConnections);
        reject(error);
        return;
      }

      if (request) {
        request.onsuccess = function () {
          var result = request.result;
          if (mode === 'readonly') {
            closeDb(db, storeName === AUDIO_STORE ? audioConnections : contentConnections);
            resolve(result === undefined ? null : result);
          }
        };
        request.onerror = function () {
          var set = storeName === AUDIO_STORE ? audioConnections : contentConnections;
          closeDb(db, set);
          reject(request.error || transaction.error || new Error('Database request ব্যর্থ'));
        };
      }

      if (mode === 'readwrite') {
        transaction.oncomplete = function () {
          closeDb(db, storeName === AUDIO_STORE ? audioConnections : contentConnections);
          resolve(true);
        };
        transaction.onerror = function () {
          var set = storeName === AUDIO_STORE ? audioConnections : contentConnections;
          closeDb(db, set);
          reject(transaction.error || new Error('Database transaction ব্যর্থ'));
        };
        transaction.onabort = function () {
          var set = storeName === AUDIO_STORE ? audioConnections : contentConnections;
          closeDb(db, set);
          reject(transaction.error || new Error('Database transaction বাতিল হয়েছে'));
        };
      }
    });
  }

  function audioDb() {
    return openDb(AUDIO_DB, 1, AUDIO_STORE, audioConnections);
  }

  function contentDb() {
    return openDb(CONTENT_DB, 1, CONTENT_STORE, contentConnections);
  }

  async function audioGet(key) {
    var db = await audioDb();
    return dbRequest(db, AUDIO_STORE, 'readonly', function (store) {
      return store.get(key);
    });
  }

  async function audioPut(key, value) {
    var db = await audioDb();
    return dbRequest(db, AUDIO_STORE, 'readwrite', function (store) {
      return store.put(value, key);
    });
  }

  async function audioDelete(key) {
    var db = await audioDb();
    return dbRequest(db, AUDIO_STORE, 'readwrite', function (store) {
      return store.delete(key);
    });
  }

  async function audioKeys() {
    var db = await audioDb();
    return dbRequest(db, AUDIO_STORE, 'readonly', function (store) {
      return store.getAllKeys();
    });
  }

  async function contentGet(key) {
    var db = await contentDb();
    return dbRequest(db, CONTENT_STORE, 'readonly', function (store) {
      return store.get(key);
    });
  }

  async function contentPut(key, value) {
    var db = await contentDb();
    return dbRequest(db, CONTENT_STORE, 'readwrite', function (store) {
      return store.put(value, key);
    });
  }

  async function contentDelete(key) {
    var db = await contentDb();
    return dbRequest(db, CONTENT_STORE, 'readwrite', function (store) {
      return store.delete(key);
    });
  }

  function closeAudioConnections() {
    Array.from(audioConnections).forEach(function (db) {
      closeDb(db, audioConnections);
    });
  }

  function closeContentConnections() {
    Array.from(contentConnections).forEach(function (db) {
      closeDb(db, contentConnections);
    });
  }

  window.qxCloseOfflineAudioConnections = closeAudioConnections;
  window.qxCloseOfflineContentConnections = closeContentConnections;

  window.qxAudioDb = {
    get: audioGet,
    put: audioPut,
    del: audioDelete,
    keys: audioKeys,
    keyFor: audioKey,
    urlFor: audioUrl,
    reciterNow: getCurrentReciter
  };

  function toast(message) {
    if (typeof window.showToast === 'function') {
      window.showToast(message);
    } else {
      console.info('[Quranix Download Manager]', message);
    }
  }

  function confirmAction(message) {
    if (typeof window.qxConfirmAsync === 'function') {
      return window.qxConfirmAsync(message);
    }
    return Promise.resolve(window.confirm(message));
  }

  function getSurahList() {
    if (typeof surahs !== 'undefined' && Array.isArray(surahs) && surahs.length === 114) {
      return Promise.resolve(surahs);
    }
    if (Array.isArray(window.surahs) && window.surahs.length === 114) {
      return Promise.resolve(window.surahs);
    }
    return Promise.reject(new Error('সূরার তালিকা পাওয়া যায়নি'));
  }

  function getReciterLabel(id) {
    var list = typeof RECITERS !== 'undefined' ? RECITERS : [];
    var item = list.find(function (entry) { return entry[0] === id; });
    return item ? item[1] : id;
  }

  function getTafsirLabel(id) {
    var list = typeof TAFSIRS !== 'undefined' ? TAFSIRS : [];
    var item = list.find(function (entry) {
      return Number(entry[0]) === Number(id);
    });
    return item ? item[1] : 'তাফসির ' + id;
  }

  function getPackageStatus(type, id) {
    return readPackageMeta()[packageKey(type, id)] || null;
  }

  function updatePackageRecord(key, patch) {
    var all = readPackageMeta();
    all[key] = Object.assign({}, all[key] || {}, patch);
    writePackageMeta(all);
  }

  function setProgress(job, message) {
    if (!job || activeJob !== job) return;

    var percent = job.total ? Math.min(100, Math.round(job.done / job.total * 100)) : 0;
    var status = document.getElementById('qxPackageStatus');
    var pct = document.getElementById('qxPackagePct');
    var bar = document.getElementById('qxPackageProgressBar');
    var progress = document.getElementById('qxPackageProgress');

    if (status && message) status.textContent = message;
    if (pct) pct.textContent = percent + '%';
    if (bar) bar.style.width = percent + '%';
    if (progress) progress.value = percent;
  }

  function waitIfPaused(job) {
    return new Promise(function (resolve, reject) {
      function check() {
        if (job.cancelled) {
          reject(new Error('cancelled'));
          return;
        }
        if (!job.paused) {
          resolve();
          return;
        }
        window.setTimeout(check, 200);
      }
      check();
    });
  }

  async function downloadTranslation(id, job) {
    if (typeof loadSurahAyahs !== 'function') {
      throw new Error('বর্তমান Quran reader-এর loadSurahAyahs() পাওয়া যায়নি');
    }

    var previousEdition = currentEdition;
    var list = await getSurahList();

    try {
      currentEdition = String(id);

      for (var surahNo = 1; surahNo <= 114; surahNo++) {
        await waitIfPaused(job);

        var key = 'translation|' + id + '|' + surahNo;
        var cached = await contentGet(key);
        var expected = Number(list[surahNo - 1].numberOfAyahs || 0);

        if (!Array.isArray(cached) || cached.length !== expected ||
            !cached.every(function (row, index) {
              return Number(row.no) === index + 1 &&
                String(row.ar || '').trim() &&
                String(row.bn || '').trim();
            })) {
          await contentDelete(key);
          var rows = await loadSurahAyahs(surahNo);
          if (!Array.isArray(rows) || rows.length !== expected ||
              !rows.every(function (row) {
                return String(row.ar || '').trim() && String(row.bn || '').trim();
              })) {
            throw new Error('অনুবাদের তথ্য অসম্পূর্ণ: সূরা ' + surahNo);
          }

          cached = rows.map(function (row, index) {
            return {
              no: Number(row.no || index + 1),
              ar: String(row.ar || ''),
              bn: String(row.bn || '')
            };
          });

          await contentPut(key, cached);
        }

        job.done = surahNo;
        job.bytes += new Blob([JSON.stringify(cached)]).size;
        setProgress(job, 'অনুবাদ ডাউনলোড হচ্ছে');
        updatePackageRecord(job.key, {
          done: job.done,
          bytes: job.bytes,
          updated: new Date().toISOString()
        });
      }
    } finally {
      currentEdition = previousEdition;
    }
  }

  async function downloadTafsir(id, job) {
    if (typeof getTafsirSlug !== 'function' ||
        typeof TAFSIR_CDN === 'undefined') {
      throw new Error('তাফসিরের source configuration পাওয়া যায়নি');
    }

    var slug = getTafsirSlug(id);
    if (!slug) throw new Error('নির্বাচিত তাফসিরের slug পাওয়া যায়নি');

    var list = await getSurahList();
    job.total = list.reduce(function (sum, item) {
      return sum + Number(item.numberOfAyahs || 0);
    }, 0);

    for (var surahNo = 1; surahNo <= list.length; surahNo++) {
      var key = 'tafsir|' + id + '|' + surahNo;
      var rows = await contentGet(key);
      var byNumber = {};

      if (Array.isArray(rows)) {
        rows.forEach(function (row) {
          if (row && Number(row.verse_number) > 0) {
            byNumber[Number(row.verse_number)] = String(row.text || '');
          }
        });
      }

      var expected = Number(list[surahNo - 1].numberOfAyahs || 0);
      for (var ayahNo = 1; ayahNo <= expected; ayahNo++) {
        await waitIfPaused(job);

        if (!Object.prototype.hasOwnProperty.call(byNumber, ayahNo)) {
          var response = await fetch(
            TAFSIR_CDN + slug + '/' + surahNo + '/' + ayahNo + '.json'
          );

          if (response.status === 404 && typeof TAFSIR_CDN_MAIN !== 'undefined') {
            response = await fetch(
              TAFSIR_CDN_MAIN + slug + '/' + surahNo + '/' + ayahNo + '.json'
            );
          }

          if (response.status === 404) {
            byNumber[ayahNo] = '';
          } else {
            if (!response.ok) {
              throw new Error('তাফসির source HTTP ' + response.status +
                ' · ' + surahNo + ':' + ayahNo);
            }
            var payload = await response.json();
            byNumber[ayahNo] = String(payload && payload.text || '');
          }
        }

        job.done++;
        if (job.done % 20 === 0 || job.done === job.total) {
          rows = Object.keys(byNumber).map(Number).sort(function (x, y) {
            return x - y;
          }).map(function (number) {
            return {
              verse_number: number,
              verse_key: surahNo + ':' + number,
              text: byNumber[number]
            };
          });
          await contentPut(key, rows);
          job.bytes += new Blob([JSON.stringify(rows)]).size;
          setProgress(job, 'তাফসির ডাউনলোড হচ্ছে');
          updatePackageRecord(job.key, {
            done: job.done,
            bytes: job.bytes,
            updated: new Date().toISOString()
          });
        }
      }

      rows = Object.keys(byNumber).map(Number).sort(function (x, y) {
        return x - y;
      }).map(function (number) {
        return {
          verse_number: number,
          verse_key: surahNo + ':' + number,
          text: byNumber[number]
        };
      });
      await contentPut(key, rows);
    }
  }

  async function downloadMushaf(id, job) {
    if (String(id) !== 'madina-15') throw new Error('এই মুসহাফ package সমর্থিত নয়');
    await waitIfPaused(job);

    var dataResponse = await fetch('./data/mushaf-madina-15.json', { cache: 'no-store' });
    if (!dataResponse.ok) throw new Error('মদিনা মুসহাফের টেক্সট পাওয়া যায়নি');
    var pages = await dataResponse.json();
    if (!Array.isArray(pages) || pages.length !== 604 ||
        pages.some(function (page) {
          return !Array.isArray(page) || page.length < 8 || page.length > 15 ||
            page.some(function (line) { return typeof line !== 'string' || !line.trim(); });
        })) {
      throw new Error('মদিনা মুসহাফের পৃষ্ঠা-তথ্য যাচাই করা যায়নি');
    }

    job.done = 1;
    job.bytes += new Blob([JSON.stringify(pages)]).size;
    await contentPut('mushaf|madina-15|data', pages);
    setProgress(job, 'মদিনা মুসহাফের টেক্সট সংরক্ষণ হচ্ছে');

    await waitIfPaused(job);
    var fontResponse = await fetch('./fonts/digitalkhatt-new-madina-vf.woff2', { cache: 'no-store' });
    if (!fontResponse.ok) throw new Error('মদিনা মুসহাফের ফন্ট পাওয়া যায়নি');
    var fontBlob = await fontResponse.blob();
    if (!fontBlob || fontBlob.size < 1000) throw new Error('মদিনা মুসহাফের ফন্ট ফাইল অসম্পূর্ণ');
    var signature = new Uint8Array(await fontBlob.slice(0, 4).arrayBuffer());
    if (String.fromCharCode.apply(null, signature) !== 'wOF2') {
      throw new Error('মদিনা মুসহাফের ফন্ট ফাইল সঠিক WOFF2 নয়');
    }
    await contentPut('mushaf|madina-15|font', fontBlob);
    job.done = 2;
    job.bytes += fontBlob.size;
    setProgress(job, 'মদিনা মুসহাফ সংরক্ষণ হচ্ছে');
    updatePackageRecord(job.key, {
      done: job.done,
      bytes: job.bytes,
      updated: new Date().toISOString()
    });
  }

  async function downloadAudio(reciter, job) {
    var list = await getSurahList();
    job.total = list.reduce(function (sum, item) {
      return sum + Number(item.numberOfAyahs || 0);
    }, 0);

    for (var si = 0; si < list.length; si++) {
      var surah = list[si];

      for (var ayahNo = 1; ayahNo <= Number(surah.numberOfAyahs); ayahNo++) {
        await waitIfPaused(job);

        var key = audioKey(reciter, surah.number, ayahNo);
        var blob = await audioGet(key);

        if (!blob) {
          var response = await fetch(audioUrl(reciter, surah.number, ayahNo));
          if (!response.ok) {
            throw new Error('অডিও পাওয়া যায়নি: ' + surah.number + ':' +
              ayahNo + ' (HTTP ' + response.status + ')');
          }
          blob = await response.blob();
          if (!blob || !blob.size) throw new Error('খালি অডিও ফাইল পাওয়া গেছে');
          await audioPut(key, blob);
        }

        job.done++;
        job.bytes += blob.size || 0;

        if (job.done % 5 === 0 || job.done === job.total) {
          setProgress(job, 'অডিও ডাউনলোড হচ্ছে');
        }
        if (job.done % 20 === 0) {
          updatePackageRecord(job.key, {
            done: job.done,
            bytes: job.bytes,
            updated: new Date().toISOString()
          });
        }
      }
    }
  }

  async function runPackage(type, id, label) {
    if (activeJob && !activeJob.finished) {
      toast('আগের ডাউনলোডটি আগে শেষ বা বাতিল করুন');
      return;
    }

    if (!navigator.onLine) {
      toast('ডাউনলোড করতে ইন্টারনেট সংযোগ প্রয়োজন');
      return;
    }

    if (type !== 'translation' && type !== 'tafsir' && type !== 'audio' && type !== 'mushaf') {
      toast('এই package type এই recovery version-এ সমর্থিত নয়');
      return;
    }

    if (type === 'audio') {
      var approved = await confirmAction(
        'সম্পূর্ণ কুরআনের অডিও ডাউনলোড হবে। এতে অনেক ডেটা ও স্টোরেজ লাগতে পারে। চালিয়ে যাবেন?'
      );
      if (!approved) return;
    }

    if (navigator.storage && navigator.storage.estimate) {
      try {
        var estimate = await navigator.storage.estimate();
        if (estimate.quota && estimate.usage / estimate.quota > 0.95) {
          toast('ডিভাইসের storage প্রায় পূর্ণ। আগে জায়গা খালি করুন।');
          return;
        }
      } catch (error) {}
    }

    var job = {
      type: type,
      id: String(id),
      label: String(label || id),
      key: packageKey(type, id),
      done: 0,
      total: type === 'mushaf' ? 2 : ((type === 'audio' || type === 'tafsir') ? 6236 : 114),
      bytes: 0,
      paused: false,
      cancelled: false,
      finished: false
    };

    activeJob = job;
    updatePackageRecord(job.key, {
      type: type,
      id: String(id),
      label: job.label,
      status: 'downloading',
      done: 0,
      total: job.total,
      updated: new Date().toISOString()
    });

    await renderDownloadsPopup('open');

    try {
      if (type === 'translation') await downloadTranslation(id, job);
      if (type === 'tafsir') await downloadTafsir(id, job);
      if (type === 'audio') await downloadAudio(id, job);
      if (type === 'mushaf') await downloadMushaf(id, job);

      if (job.cancelled) throw new Error('cancelled');

      job.finished = true;
      updatePackageRecord(job.key, {
        type: type,
        id: String(id),
        label: job.label,
        status: 'complete',
        done: job.total,
        total: job.total,
        bytes: job.bytes,
        updated: new Date().toISOString()
      });
      toast(job.label + ' ডাউনলোড সম্পন্ন হয়েছে');
    } catch (error) {
      job.finished = true;
      var cancelled = job.cancelled || error.message === 'cancelled' ||
        error.name === 'AbortError';

      updatePackageRecord(job.key, {
        status: cancelled ? 'paused' : 'incomplete',
        done: job.done,
        total: job.total,
        bytes: job.bytes,
        updated: new Date().toISOString()
      });

      toast(cancelled ? 'ডাউনলোড থামানো হয়েছে' :
        'ডাউনলোড সম্পূর্ণ হয়নি: ' + (error.message || 'অজানা সমস্যা'));
    }

    activeJob = null;
    await renderDownloadsPopup('open');
  }

  async function deletePackage(type, id) {
    var key = packageKey(type, id);
    var all = readPackageMeta();
    var record = all[key];
    if (!record) return;

    var approved = await confirmAction(
      '“' + (record.label || 'ডাউনলোড') + '” মুছে ফেলবেন?'
    );
    if (!approved) return;

    if (type === 'translation' || type === 'tafsir') {
      for (var n = 1; n <= 114; n++) {
        await contentDelete(type + '|' + id + '|' + n);
      }
    } else if (type === 'mushaf') {
      await contentDelete('mushaf|' + id + '|data');
      await contentDelete('mushaf|' + id + '|font');
    } else if (type === 'audio') {
      var keys = await audioKeys();
      var prefix = String(id) + '/';
      for (var ki = 0; ki < keys.length; ki++) {
        if (String(keys[ki]).indexOf(prefix) === 0) {
          await audioDelete(keys[ki]);
        }
      }
    }

    delete all[key];
    writePackageMeta(all);
    toast('ডাউনলোড মুছে ফেলা হয়েছে');
    await renderDownloadsPopup('open');
  }

  function bytesLabel(value) {
    var bytes = Number(value || 0);
    if (!bytes) return '—';
    var units = ['B', 'KB', 'MB', 'GB'];
    var index = 0;
    while (bytes >= 1024 && index < units.length - 1) {
      bytes /= 1024;
      index++;
    }
    return bytes.toFixed(index ? 1 : 0) + ' ' + units[index];
  }

  async function storageSummary() {
    if (!navigator.storage || !navigator.storage.estimate) {
      return 'Storage usage browser থেকে পাওয়া যাচ্ছে না';
    }
    try {
      var estimate = await navigator.storage.estimate();
      return bytesLabel(estimate.usage) + ' ব্যবহৃত' +
        (estimate.quota ? ' · ' + bytesLabel(estimate.quota) + ' available quota' : '');
    } catch (error) {
      return 'Storage usage পাওয়া যায়নি';
    }
  }

  function createButton(text, action, className) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = className || 'dl-btn';
    button.textContent = text;
    button.addEventListener('click', action);
    return button;
  }

  function createPackageRow(record, key) {
    var row = document.createElement('div');
    row.className = 'dl-item';
    row.dataset.qxCategory = record.type || key.split('|')[0];

    var info = document.createElement('div');
    var title = document.createElement('b');
    title.textContent = record.label || key;
    var status = document.createElement('small');
    status.textContent = record.status === 'complete'
      ? 'ডাউনলোড সম্পন্ন · অফলাইনে ব্যবহারযোগ্য'
      : record.status === 'paused'
        ? 'ডাউনলোড বিরতিতে আছে'
        : 'ডাউনলোড অসম্পূর্ণ · আবার শুরু করা যাবে';

    info.appendChild(title);
    info.appendChild(document.createElement('br'));
    info.appendChild(status);

    var actions = document.createElement('div');
    actions.className = 'qx-file-item-actions';

    if (record.status !== 'complete') {
      actions.appendChild(createButton('আবার ডাউনলোড', function () {
        runPackage(record.type, record.id, record.label);
      }));
    }

    actions.appendChild(createButton('মুছুন', function () {
      deletePackage(record.type, record.id);
    }, 'dl-btn ghost'));

    row.appendChild(info);
    row.appendChild(actions);
    return row;
  }

  async function renderDownloadsPopup(opener) {
    var box = document.getElementById('gridPopupBox');
    var overlay = document.getElementById('gridPopupOverlay');
    if (!box || !overlay) { console.error('[QX Download Manager] grid popup elements not found'); return; }
    var thisRender = ++renderSequence;
    overlay.classList.add('open');
    box.style.cssText = 'overflow:visible;max-height:none;';
    overlay.style.cssText = 'overflow:hidden;';

    var shell = document.createElement('div');
    shell.id = 'qxDlMarker';
    shell.className = 'qx-fm-root';
    shell.style.cssText = 'display:flex;flex-direction:column;gap:12px;max-height:85vh;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:thin;background:var(--qx-card-bg);color:var(--qx-text-color);padding:12px;box-sizing:border-box;';

    function closePopup() {
      overlay.classList.remove('open');
      box.style.cssText = '';
      overlay.style.cssText = '';
    }

    // HEADER
    var header = document.createElement('div');
    header.className = 'qx-file-toolbar';
    header.style.cssText = 'position:sticky;top:-12px;z-index:3;margin:-12px -12px 0;padding:10px 12px;background:var(--qx-card-bg);border-bottom:1px solid var(--qx-border);';
    var titleWrap = document.createElement('div');
    titleWrap.className = 'qx-file-path';
    titleWrap.style.cssText = 'flex:1;min-width:0;';
    var backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'qx-file-back';
    backBtn.setAttribute('aria-label', 'বন্ধ করুন');
    backBtn.textContent = '←';
    backBtn.onclick = closePopup;
    var heading = document.createElement('div');
    heading.style.cssText = 'min-width:0;display:flex;flex-direction:column;gap:2px;';
    var headingTitle = document.createElement('b');
    headingTitle.textContent = 'ডাউনলোড ম্যানেজার';
    var headingSub = document.createElement('small');
    headingSub.textContent = 'অফলাইন ফাইল ও প্যাকেজ';
    heading.append(headingTitle, headingSub);
    titleWrap.append(backBtn, heading);
    var searchBtn = document.createElement('button');
    searchBtn.type = 'button';
    searchBtn.className = 'qx-file-view';
    searchBtn.textContent = '⌕';
    searchBtn.setAttribute('aria-label', 'সার্চে যান');
    header.append(titleWrap, searchBtn);

    // STORAGE
    var storage = document.createElement('section');
    storage.className = 'qx-file-storage';
    var storageHead = document.createElement('div');
    storageHead.className = 'qx-file-storage-head';
    var storageTitle = document.createElement('b');
    storageTitle.textContent = 'স্টোরেজ ব্যবহার';
    var storageTextLeft = document.createElement('small');
    storageTextLeft.id = 'qxStorageText';
    storageTextLeft.textContent = 'হিসাব হচ্ছে…';
    storageHead.append(storageTitle, storageTextLeft);
    var storageTrack = document.createElement('div');
    storageTrack.className = 'qx-file-storage-track';
    var storageFill = document.createElement('span');
    storageFill.id = 'qxStorageFill';
    storageTrack.appendChild(storageFill);
    var filePickerRow = document.createElement('div');
    filePickerRow.style.cssText = 'display:flex;justify-content:flex-end;margin-top:10px;';
    var openFileBtn = document.createElement('button');
    openFileBtn.type = 'button';
    openFileBtn.className = 'qx-btn ghost';
    openFileBtn.textContent = 'ফাইল খুলুন';
    openFileBtn.onclick = function () {
      if (typeof window.qxPickDocFile === 'function') {
        window.qxPickDocFile().then(function (opened) { if (opened) closePopup(); });
      } else if (typeof window.qxOpenDocFile === 'function') {
        var input = document.createElement('input');
        input.type = 'file';
        input.accept = '.pdf,.txt,.md,.mp3,.m4a,.aac,.ogg,.wav';
        input.onchange = function () {
          var file = input.files[0];
          if (file) window.qxOpenDocFile(file, null);
        };
        input.click();
      } else if (typeof showToast === 'function') {
        showToast('ফাইল পিকার পাওয়া যাচ্ছে না');
      }
    };
    filePickerRow.appendChild(openFileBtn);
    storage.append(storageHead, storageTrack, filePickerRow);

    // SEARCH
    var search = document.createElement('input');
    search.type = 'search';
    search.className = 'pp-input';
    search.placeholder = 'ফাইল বা প্যাকেজ খুঁজুন…';
    search.setAttribute('aria-label', 'ফাইল বা প্যাকেজ খুঁজুন');
    search.style.cssText = 'width:100%;min-width:0;box-sizing:border-box;padding:10px 12px;border:1px solid var(--qx-border);border-radius:var(--qx-radius);background:var(--qx-bg);color:var(--qx-text-color);font:inherit;';
    searchBtn.onclick = function () { search.focus(); };

    // FOLDERS
    var folders = document.createElement('div');
    folders.className = 'qx-file-folders';
    var folderNames = [
      ['all', 'সব ফাইল', 'folder_open'],
      ['translation', 'অনুবাদ', 'translate'],
      ['tafsir', 'তাফসির', 'menu_book'],
      ['audio', 'অডিও', 'headphones'],
      ['mushaf', 'মুসহাফ', 'menu_book']
    ];
    var activeFolder = 'all';
    var rows = [];
    var packages = readPackageMeta();

    function folderCount(type) {
      return Object.keys(packages).filter(function (key) {
        var record = packages[key];
        return record && record.status && (type === 'all' || record.type === type);
      }).length;
    }

    function renderFoldersUI() {
      folders.replaceChildren();
      folderNames.forEach(function (entry) {
        var key = entry[0];
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'qx-file-folder' + (activeFolder === key ? ' is-active' : '');
        btn.dataset.qxFolder = key;
        btn.setAttribute('aria-pressed', activeFolder === key ? 'true' : 'false');
        var icon = document.createElement('span');
        icon.className = 'ms';
        icon.textContent = entry[2];
        var name = document.createElement('b');
        name.textContent = entry[1];
        var count = document.createElement('small');
        count.textContent = folderCount(key) + 'টি ফাইল';
        btn.append(icon, name, count);
        btn.onclick = function () {
          activeFolder = key;
          renderFoldersUI();
          renderFolderContent();
        };
        folders.appendChild(btn);
      });
    }

    // FILE LIST
    var content = document.createElement('div');
    content.className = 'qx-file-list';
    content.style.cssText = 'display:flex;flex-direction:column;min-width:0;';

    function makeSectionHeader(title, count) {
      var h = document.createElement('div');
      h.className = 'qx-file-section-title';
      h.dataset.qxAllSection = 'true';
      h.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:8px 2px 2px;';
      var label = document.createElement('span');
      label.textContent = title;
      h.appendChild(label);
      if (typeof count === 'number') {
        var total = document.createElement('small');
        total.textContent = String(count);
        h.appendChild(total);
      }
      return h;
    }

    function makeListContainer() {
      var list = document.createElement('div');
      list.style.cssText = 'display:flex;flex-direction:column;min-width:0;';
      return list;
    }

    function addPackageRow(record, key, parent) {
      var row = createPackageRow(record, key);
      row.dataset.qxCategory = record.type || key.split('|')[0];
      rows.push(row);
      parent.appendChild(row);
    }

    function addDownloadChoice(parent, title, buttonLabel, type, id, category) {
      var row = document.createElement('div');
      row.className = 'dl-item';
      row.dataset.qxCategory = category;
      var info = document.createElement('div');
      info.style.cssText = 'display:flex;flex-direction:column;gap:3px;min-width:0;';
      var name = document.createElement('b');
      name.textContent = title;
      var note = document.createElement('small');
      note.textContent = 'ডাউনলোডের জন্য প্রস্তুত';
      note.style.color = 'var(--qx-meta-color)';
      info.append(name, note);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'qx-btn ghost';
      btn.textContent = buttonLabel;
      btn.onclick = function () { runPackage(type, id, title); };
      row.append(info, btn);
      rows.push(row);
      parent.appendChild(row);
    }

    function filterRows() {
      var query = search.value.trim().toLocaleLowerCase();
      var visible = 0;
      rows.forEach(function (row) {
        var category = row.dataset.qxCategory || '';
        var matchesFolder = activeFolder === 'all' || category === activeFolder;
        var matchesQuery = !query || row.textContent.toLocaleLowerCase().indexOf(query) >= 0;
        var show = matchesFolder && matchesQuery;
        row.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      var empty = content.querySelector('#qxEmptyState');
      if (empty) empty.style.display = visible ? 'none' : 'block';
    }

    function renderFolderContent() {
      rows = [];
      content.replaceChildren();
      var list = makeListContainer();
      var keys = Object.keys(packages).sort(function (a, b) {
        var ra = packages[a], rb = packages[b];
        return (rb.updated || '').localeCompare(ra.updated || '');
      });

      if (activeFolder === 'all') {
        var completed = keys.filter(function (key) {
          return packages[key] && packages[key].status === 'complete';
        });
        var pending = keys.filter(function (key) {
          return packages[key] && ['incomplete', 'paused', 'downloading'].includes(packages[key].status);
        });

        content.appendChild(makeSectionHeader('ডাউনলোড সম্পন্ন', completed.length));
        completed.forEach(function (key) { addPackageRow(packages[key], key, list); });
        content.appendChild(list);

        var pendingList = makeListContainer();
        content.appendChild(makeSectionHeader('অসম্পূর্ণ / চলমান', pending.length));
        pending.forEach(function (key) { addPackageRow(packages[key], key, pendingList); });
        content.appendChild(pendingList);

        if (!completed.length && !pending.length) {
          var empty = document.createElement('div');
          empty.id = 'qxEmptyState';
          empty.style.cssText = 'padding:12px 2px;color:var(--qx-meta-color);font-size:var(--qx-fs-sm);';
          empty.textContent = 'এখনো কোনো ফাইল ডাউনলোড করা হয়নি।';
          content.appendChild(empty);
        }

        var available = makeListContainer();
        content.appendChild(makeSectionHeader('ডাউনলোডের জন্য উপলভ্য'));
        addDownloadChoice(available, 'মদিনা মুসহাফ · ১৫ লাইন (৬০৪ পৃষ্ঠা)', 'ডাউনলোড', 'mushaf', 'madina-15', 'mushaf');
        addDownloadChoice(available, 'বাংলা অনুবাদ · ড. আবু বকর মুহাম্মাদ যাকারিয়া', 'ডাউনলোড', 'translation', 'bn.zakaria', 'translation');
        addDownloadChoice(available, 'English · Marmaduke Pickthall', 'ডাউনলোড', 'translation', 'en.pickthall', 'translation');
        (typeof TAFSIRS !== 'undefined' ? TAFSIRS : []).forEach(function (item) {
          addDownloadChoice(available, item[1], 'ডাউনলোড', 'tafsir', item[0], 'tafsir');
        });
        (typeof RECITERS !== 'undefined' ? RECITERS : []).forEach(function (item) {
          addDownloadChoice(available, 'অডিও · ' + item[1], 'ডাউনলোড', 'audio', item[0], 'audio');
        });
        content.appendChild(available);
      } else {
        var titleMap = { translation: 'অনুবাদ', tafsir: 'তাফসির', audio: 'অডিও', mushaf: 'মুসহাফ' };
        var filtered = keys.filter(function (key) {
          var record = packages[key];
          return record && record.type === activeFolder &&
            ['complete', 'incomplete', 'paused', 'downloading'].includes(record.status);
        });
        content.appendChild(makeSectionHeader('ডাউনলোড করা ফাইল', filtered.length));
        filtered.forEach(function (key) { addPackageRow(packages[key], key, list); });
        content.appendChild(list);

        var availableList = makeListContainer();
        content.appendChild(makeSectionHeader('আরও ' + (titleMap[activeFolder] || activeFolder) + ' ডাউনলোড'));
        if (activeFolder === 'translation') {
          addDownloadChoice(availableList, 'বাংলা অনুবাদ · ড. আবু বকর মুহাম্মাদ যাকারিয়া', 'ডাউনলোড', 'translation', 'bn.zakaria', 'translation');
          addDownloadChoice(availableList, 'English · Marmaduke Pickthall', 'ডাউনলোড', 'translation', 'en.pickthall', 'translation');
        } else if (activeFolder === 'tafsir') {
          (typeof TAFSIRS !== 'undefined' ? TAFSIRS : []).forEach(function (item) {
            addDownloadChoice(availableList, item[1], 'ডাউনলোড', 'tafsir', item[0], 'tafsir');
          });
        } else if (activeFolder === 'audio') {
          (typeof RECITERS !== 'undefined' ? RECITERS : []).forEach(function (item) {
            addDownloadChoice(availableList, 'অডিও · ' + item[1], 'ডাউনলোড', 'audio', item[0], 'audio');
          });
        } else if (activeFolder === 'mushaf') {
          addDownloadChoice(availableList, 'মদিনা মুসহাফ · ১৫ লাইন (৬০৪ পৃষ্ঠা)', 'ডাউনলোড', 'mushaf', 'madina-15', 'mushaf');
        }
        content.appendChild(availableList);
      }
      filterRows();
    }

    search.addEventListener('input', filterRows);

    var progressBox = document.createElement('div');
    progressBox.style.cssText = 'padding:12px;border:1px solid var(--qx-border);border-radius:var(--qx-radius-lg);display:none;flex-shrink:0;background:var(--qx-card-bg);';
    if (activeJob && !activeJob.finished) {
      progressBox.style.display = 'block';
      var progressTitle = document.createElement('div');
      progressTitle.id = 'qxPackageStatus';
      progressTitle.style.cssText = 'font-size:var(--qx-fs-sm);color:var(--qx-text-color);font-weight:700;margin-bottom:8px;';
      progressTitle.textContent = 'ডাউনলোড হচ্ছে';
      var progressBar = document.createElement('div');
      progressBar.className = 'qx-file-storage-track';
      var progressFill = document.createElement('span');
      progressFill.id = 'qxPackageProgressBar';
      progressBar.appendChild(progressFill);
      var progressPct = document.createElement('div');
      progressPct.id = 'qxPackagePct';
      progressPct.style.cssText = 'font-size:var(--qx-fs-xs);color:var(--qx-meta-color);margin-top:6px;';
      progressPct.textContent = '0%';
      var actions = document.createElement('div');
      actions.style.cssText = 'display:flex;gap:8px;margin-top:10px;';
      var pauseBtn = document.createElement('button');
      pauseBtn.type = 'button';
      pauseBtn.className = 'qx-btn ghost';
      pauseBtn.textContent = 'Pause';
      pauseBtn.onclick = function () {
        activeJob.paused = !activeJob.paused;
        setProgress(activeJob, activeJob.paused ? 'Paused' : 'Downloading');
      };
      var cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'qx-btn ghost';
      cancelBtn.textContent = 'Cancel';
      cancelBtn.onclick = function () { activeJob.cancelled = true; };
      actions.append(pauseBtn, cancelBtn);
      progressBox.append(progressTitle, progressBar, progressPct, actions);
    }

    shell.append(header, storage, search, folders, content, progressBox);
    box.replaceChildren(shell);
    renderFoldersUI();
    renderFolderContent();

    if (navigator.storage && navigator.storage.estimate) {
      try {
        var estimate = await navigator.storage.estimate();
        if (thisRender !== renderSequence) return;
        var used = Number(estimate.usage || 0);
        var quota = Number(estimate.quota || 0);
        var textEl = document.getElementById('qxStorageText');
        var fillEl = document.getElementById('qxStorageFill');
        if (textEl) textEl.textContent = bytesLabel(used) + ' ব্যবহৃত / ' + (quota ? bytesLabel(quota) : '—');
        if (fillEl && quota) fillEl.style.width = Math.min(100, used / quota * 100) + '%';
      } catch (e) {
        var textError = document.getElementById('qxStorageText');
        if (textError) textError.textContent = 'স্টোরেজের হিসাব পাওয়া যায়নি';
      }
    }

    var mini = document.getElementById('gDlMini');
    if (mini) {
      var count = Object.keys(packages).filter(function (key) {
        return packages[key] && ['complete', 'incomplete', 'paused', 'downloading'].includes(packages[key].status);
      }).length;
      mini.textContent = count + 'টি ফাইল';
    }
  }

  window.renderDownloadsPopup = renderDownloadsPopup;

  window.runPackage = runPackage;
  window.packageMeta = readPackageMeta;

  window.qxCancelActivePackageJob = function () {
    if (activeJob && !activeJob.finished) {
      activeJob.cancelled = true;
    }
  };

  window.quranixPackageStore = {
    getTranslation: function (edition, surah) {
      return contentGet('translation|' + edition + '|' + surah);
    },

    getTafsir: async function (id, surah, ayah) {
      var rows = await contentGet('tafsir|' + id + '|' + surah);
      if (!Array.isArray(rows)) return null;

      var row = rows.find(function (item) {
        return Number(item.verse_number) === Number(ayah) ||
          item.verse_key === surah + ':' + ayah;
      });

      return row ? (row.text || '') : null;
    },

    getHadithChapter: function (id, chapter) {
      return contentGet('hadith|' + id + '|' + chapter);
    },

    getHadithMeta: function (id) {
      return contentGet('hadith-meta|' + id);
    },

    getLocalHadith: function (book, chapter) {
      return contentGet('hadith-local|' + book + '|' + chapter);
    },

    getLocalHadithChapters: function (book) {
      return contentGet('hadith-local-chapters|' + book);
    },

    getMushafData: function (layout) {
      if (layout === 'indopak15') {
        return fetch('./data/mushaf-indopak-15.json').then(function (response) {
          if (!response.ok) throw new Error('ইন্দোপাক মুসহাফ পাওয়া যায়নি');
          return response.json();
        });
      }
      return contentGet('mushaf|madina-15|data');
    },

    getMushafFont: function () {
      return contentGet('mushaf|madina-15|font');
    }
  };

  window.quranixOffline = {
    refresh: function () {
      var event = new Event('qx-offline-refresh');
      document.dispatchEvent(event);
    },
    download: function () {
      var button = document.getElementById('dlBtn');
      if (button) button.click();
    }
  };

  // The Download Manager is rendered on demand by apps.js.
  // No load event, timer, default install, or automatic download is registered.
})();
/* [DOWNLOAD-MANAGER] end */

/* ===========================================================================
 * END OF FILE - quran.js
 * SOURCE: 2 files merged
 *   1) js/quran-cards.js
 *   2) js/quran-pages.js
 * Total: 3379 lines
 * ===========================================================================
 */
