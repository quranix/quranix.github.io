/* --- Bengali surah names used in Quran lists and navigation --- */
/* Shared Bengali digit conversion; quran.js loads before quran-reader.js. */
function toBn(n){ return String(n).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]); }

/* Shared HTML escape; loads before every caller. */
function qxEscapeHtml(str){
  return String(str??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\"/g,'&quot;').replace(/'/g,'&#39;');
}

window.QX_BN_SURAH = (Array.isArray(window.QX_BN_SURAH) && window.QX_BN_SURAH.length === 114)
  ? window.QX_BN_SURAH
  : [
  "ফাতিহা",
  "আল বাকারা",
  "আল ইমরান",
  "আন নিসা",
  "আল মায়িদাহ",
  "আল আনাম",
  "আল আরাফ",
  "আল আনফাল",
  "আত তাওবাহ্",
  "ইউনুস",
  "হুদ",
  "ইউসুফ",
  "আর রা’দ",
  "ইব্রাহিম",
  "আল হিজর",
  "আন নাহল",
  "বনী-ইসরাঈল",
  "আল কাহফ",
  "মারইয়াম",
  "ত্বোয়া-হা",
  "আল আম্বিয়া",
  "আল হাজ্জ",
  "আল মূমিনূন",
  "আন নূর",
  "আল ফুরকান",
  "আশ শুআরা",
  "আন নামল",
  "আল কাসাস",
  "আল আনকাবূত",
  "আর রুম",
  "লোকমান",
  "আস সেজদাহ্",
  "আল আহযাব",
  "সাবা",
  "ফাতির",
  "ইয়াসিন",
  "আস ছাফ্ফাত",
  "ছোয়াদ",
  "আয্-যুমার",
  "আল মুমিন",
  "ফুসিলাত",
  "আশ্-শূরা",
  "আয্-যুখরুফ",
  "আদ-দোখান",
  "আল জাসিয়াহ",
  "আল আহক্বাফ",
  "মুহাম্মদ",
  "আল ফাতহ",
  "আল হুজুরাত",
  "ক্বাফ",
  "আয-যারিয়াত",
  "আত তুর",
  "আন-নাজম",
  "আল ক্বামার",
  "আর রহমান",
  "আল ওয়াক্বিয়াহ",
  "আল হাদীদ",
  "আল মুজাদালাহ",
  "আল হাশর",
  "আল মুম্তাহিনাহ্",
  "আস সাফ",
  "আল জুমুয়াহ",
  "আল মুনাফিকুন",
  "আত তাগাবুন",
  "আত ত্বালাক",
  "আত তাহরীম",
  "আল মুলক",
  "আল ক্বলম",
  "আল হাক্কাহ",
  "আল মাআরিজ",
  "নূহ",
  "আল জ্বিন",
  "আল মুয্যাম্মিল",
  "আল মুদ্দাসসির",
  "আল ক্বিয়ামাহ",
  "আদ দাহর",
  "আল মুরসালাত",
  "আন্ নাবা",
  "আন নাযিয়াত",
  "আবাসা",
  "আল তাকভীর",
  "আল ইনফিতার",
  "আল মুতাফফিফীন",
  "আল ইনশিকাক",
  "আল বুরুজ",
  "আত তারিক",
  "আল আলা",
  "আল গাশিয়াহ",
  "আল ফাজর",
  "আল বালাদ",
  "আল শামস",
  "আল লাইল",
  "আদ দোহা",
  "আল ইনশিরাহ",
  "আত ত্বীন",
  "আল আলাক",
  "আল ক্বাদর",
  "আল বাইয়্যিনাহ",
  "আল যিলযাল",
  "আল আদিয়াত",
  "আল ক্বারিয়াহ",
  "আত তাকাসুর",
  "আল আছর",
  "আল হুমাযাহ",
  "আল ফিল",
  "কুরাইশ",
  "আল মাউন",
  "আল কাউছার",
  "আল কাফিরুন",
  "আন নাসর",
  "আল লাহাব",
  "আল ইখলাস",
  "আল ফালাক",
  "আন নাস"
];
function qxSurahBanglaName(surah) {
  const number = typeof surah === "number" ? surah : Number(surah && surah.number);
  return (window.QX_BN_SURAH && window.QX_BN_SURAH[number - 1]) || ("সূরা " + toBn(number));
}

/* ===========================================================================
 * [QURAN-CARDS] start
 * =========================================================================== */

/* --- 99 Names --- */

var ASMA_DATA=[["الله", "আল্লাহ", "একমাত্র উপাস্য", "১:১", "সব নামের মূল। সূরা ফাতিহায় আল্লাহ নাম দিয়েই শুরু।"], ["الرَّحْمَنُ", "আর-রহমান", "পরম করুণাময়", "৫৫:১", "যাঁর দয়া সব সৃষ্টিকে ঘিরে আছে। সূরা আর-রহমানের শুরু।"], ["الرَّحِيمُ", "আর-রহিম", "অতি দয়ালু", "১:১", "মুমিনদের প্রতি বিশেষ দয়ালু। ফাতিহার প্রতিটি রাকাতে পড়ি।"], ["الْمَلِكُ", "আল-মালিক", "সার্বভৌম অধিপতি", "৫৯:২৩", "সব রাজত্বের মালিক একমাত্র তিনি।"], ["الْقُدُّوسُ", "আল-কুদ্দুস", "পরম পবিত্র", "৫৯:২৩", "সব দোষ-ত্রুটি থেকে পবিত্র।"], ["السَّلَامُ", "আস-সালাম", "শান্তির উৎস", "৫৯:২৩", "যাঁর থেকে সব শান্তি ও নিরাপত্তা আসে।"], ["الْمُؤْمِنُ", "আল-মুমিন", "নিরাপত্তাদানকারী", "৫৯:২৩", "বান্দাকে ভয় থেকে নিরাপত্তা দেন।"], ["الْمُهَيْمِنُ", "আল-মুহাইমিন", "সবকিছুর তত্ত্বাবধায়ক", "৫৯:২৩", "সবকিছু দেখেন, রক্ষা করেন, নিয়ন্ত্রণ করেন।"], ["الْعَزِيزُ", "আল-আজিজ", "পরাক্রমশালী", "৫৯:২৩", "যাঁকে কেউ পরাজিত করতে পারে না।"], ["الْجَبَّارُ", "আল-জাব্বার", "প্রতাপশালী", "৫৯:২৩", "অহংকারীদের দমনকারী, ভাঙা হৃদয় জোড়া লাগান।"], ["الْمُتَكَبِّرُ", "আল-মুতাকাব্বির", "মহিমান্বিত", "৫৯:২৩", "বড়ত্ব শুধু তাঁরই শোভা পায়।"], ["الْخَالِقُ", "আল-খালিক", "সৃষ্টিকর্তা", "৫৯:২৪", "সবকিছু শূন্য থেকে সৃষ্টি করেছেন।"], ["الْبَارِئُ", "আল-বারি", "নিখুঁত সৃষ্টিকারী", "৫৯:২৪", "কোনো নমুনা ছাড়াই সৃষ্টি করেন।"], ["الْمُصَوِّرُ", "আল-মুসাওয়ির", "আকৃতিদানকারী", "৫৯:২৪", "প্রত্যেককে আলাদা আকৃতি দিয়েছেন।"], ["الْغَفَّارُ", "আল-গাফফার", "বারবার ক্ষমাকারী", "৩৮:৬৬", "যতবারই ফিরে আসো, ক্ষমা করেন।"], ["الْقَهَّارُ", "আল-কাহহার", "সবার উপর বিজয়ী", "৩৮:৬৫", "সবকিছু তাঁর ক্ষমতার অধীন।"], ["الْوَهَّابُ", "আল-ওয়াহহাব", "অফুরন্ত দানকারী", "৩:৮", "চাওয়া ছাড়াও দান করেন, বিনিময় চান না।"], ["الرَّزَّاقُ", "আর-রজ্জাক", "রিজিকদাতা", "৫১:৫৮", "সবার রিজিক তাঁর হাতে।"], ["الْفَتَّاحُ", "আল-ফাত্তাহ", "বিজয় ও সমাধানদানকারী", "৩৪:২৬", "বন্ধ দরজা খুলে দেন, ফয়সালা করেন।"], ["الْعَلِيمُ", "আল-আলিম", "সর্বজ্ঞ", "২:২৯", "প্রকাশ্য-গোপন সব জানেন।"], ["الْقَابِضُ", "আল-কাবিদ", "সংকোচনকারী", "২:২৪৫", "রিজিক ও জীবন সংকুচিত করেন হিকমত অনুযায়ী।"], ["الْبَاسِطُ", "আল-বাসিত", "প্রসারিতকারী", "২:২৪৫", "রিজিক ও বরকত প্রশস্ত করেন।"], ["الْخَافِضُ", "আল-খাফিদ", "নতকারী", "৫৬:৩", "অহংকারীকে নত করেন।"], ["الرَّافِعُ", "আর-রাফি", "উন্নতকারী", "৫৮:১১", "বিনয়ীদের মর্যাদা বাড়িয়ে দেন।"], ["الْمُعِزُّ", "আল-মুইজ্জ", "সম্মানদানকারী", "৩:২৬", "যাকে চান সম্মান দেন।"], ["الْمُذِلُّ", "আল-মুযিল্ল", "অপমানকারী", "৩:২৬", "যাকে চান অপমান করেন — সবই ন্যায়।"], ["السَّمِيعُ", "আস-সামি", "সর্বশ্রোতা", "২:১২৭", "ফিসফিস দোয়াও শোনেন।"], ["الْبَصِيرُ", "আল-বাসির", "সর্বদ্রষ্টা", "২:১১০", "চোখের পলকও তাঁর অগোচর নয়।"], ["الْحَكَمُ", "আল-হাকাম", "ন্যায়বিচারক", "২২:৬৯", "কিয়ামতে চূড়ান্ত ফয়সালা করবেন।"], ["الْعَدْلُ", "আল-আদল", "পরম ন্যায়পরায়ণ", "৬:১১৫", "তাঁর বিচারে বিন্দুমাত্র জুলুম নেই।"], ["اللَّطِيفُ", "আল-লতিফ", "সূক্ষ্মদর্শী, কোমল", "২২:৬৩", "সূক্ষ্ম উপায়ে বান্দার উপকার করেন।"], ["الْخَبِيرُ", "আল-খাবির", "সব খবর রাখেন", "৬:১৮", "ভেতরের খবরও জানেন।"], ["الْحَلِيمُ", "আল-হালিম", "পরম সহনশীল", "২:২২৫", "পাপের পরও সাথে সাথে শাস্তি দেন না।"], ["الْعَظِيمُ", "আল-আজিম", "মহান", "২:২৫৫", "আয়াতুল কুরসিতে এই নাম এসেছে।"], ["الْغَفُورُ", "আল-গাফুর", "ক্ষমাশীল", "২:১৭৩", "তওবা করলেই ক্ষমা করেন।"], ["الشَّكُورُ", "আশ-শাকুর", "কৃতজ্ঞতা গ্রহণকারী", "৩৫:৩০", "ছোট আমলকেও বড় প্রতিদান দেন।"], ["الْعَلِيُّ", "আল-আলিয়্য", "সুমহান", "৪:৩৪", "সবার ঊর্ধ্বে, সবচেয়ে উঁচু।"], ["الْكَبِيرُ", "আল-কাবির", "সুমহান, বড়", "২২:৬২", "তাঁর চেয়ে বড় কেউ নেই।"], ["الْحَفِيظُ", "আল-হাফিজ", "রক্ষাকারী", "১১:৫৭", "বান্দাকে সব বিপদ থেকে রক্ষা করেন।"], ["الْمُقِيتُ", "আল-মুকিত", "সবার খাদ্য ও শক্তিদাতা", "৪:৮৫", "সবার প্রয়োজন মেটান।"], ["الْحَسِيبُ", "আল-হাসিব", "হিসাব গ্রহণকারী", "৪:৬", "প্রতিটি কাজের হিসাব নেবেন।"], ["الْجَلِيلُ", "আল-জালিল", "মহিমান্বিত", "৫৫:২৭", "মর্যাদা ও মহিমার অধিকারী।"], ["الْكَرِيمُ", "আল-কারিম", "পরম দয়ালু, সম্মানিত", "২৭:৪০", "দানেও সম্মানিত, ক্ষমায়ও।"], ["الرَّقِيبُ", "আর-রকিব", "পর্যবেক্ষণকারী", "৪:১", "সবসময় তোমাকে দেখছেন।"], ["الْمُجِيبُ", "আল-মুজিব", "দোয়া কবুলকারী", "১১:৬১", "ডাকলেই সাড়া দেন।"], ["الْوَاسِعُ", "আল-ওয়াসি", "সবকিছু পরিবেষ্টনকারী", "২:১১৫", "তাঁর দয়া ও জ্ঞান সীমাহীন।"], ["الْحَكِيمُ", "আল-হাকিম", "প্রজ্ঞাময়", "৩১:২৭", "প্রতিটি সিদ্ধান্তে হিকমত আছে।"], ["الْوَدُودُ", "আল-ওয়াদুদ", "অতি স্নেহময়", "১১:৯০", "বান্দাকে গভীরভাবে ভালোবাসেন।"], ["الْمَجِيدُ", "আল-মাজিদ", "মহা সম্মানিত", "১১:৭৩", "সম্মান ও মর্যাদায় পরিপূর্ণ।"], ["الْبَاعِثُ", "আল-বায়িস", "পুনরুত্থানকারী", "২২:৭", "মৃতদের আবার জীবিত করবেন।"], ["الشَّهِيدُ", "আশ-শাহিদ", "সাক্ষী", "৪:৭৯", "সবকিছুর সাক্ষী তিনি।"], ["الْحَقُّ", "আল-হাক্ক", "চিরন্তন সত্য", "২২:৬", "তিনিই একমাত্র সত্য।"], ["الْوَكِيلُ", "আল-ওয়াকিল", "কর্মবিধায়ক", "৩:১৭৩", "তাঁর উপর ভরসা করাই যথেষ্ট।"], ["الْقَوِيُّ", "আল-কাওয়িয়্য", "মহাশক্তিশালী", "১১:৬৬", "তাঁর শক্তির কোনো সীমা নেই।"], ["الْمَتِينُ", "আল-মাতিন", "সুদৃঢ়", "৫১:৫৮", "তাঁর শক্তি কখনো কমে না।"], ["الْوَلِيُّ", "আল-ওয়ালিয়্য", "অভিভাবক, বন্ধু", "২:২৫৭", "মুমিনদের অভিভাবক তিনি।"], ["الْحَمِيدُ", "আল-হামিদ", "প্রশংসিত", "১১:৭৩", "সব প্রশংসা তাঁরই।"], ["الْمُحْصِي", "আল-মুহসি", "সবকিছু গণনাকারী", "৭৮:২৯", "কিছুই তাঁর গণনার বাইরে নয়।"], ["الْمُبْدِئُ", "আল-মুবদি", "প্রথম সৃষ্টিকারী", "৩০:২৭", "সৃষ্টির শুরু তাঁর হাতে।"], ["الْمُعِيدُ", "আল-মুয়িদ", "পুনরায় সৃষ্টিকারী", "৩০:২৭", "আবার ফিরিয়ে আনবেন।"], ["الْمُحْيِي", "আল-মুহয়ি", "জীবনদানকারী", "৩০:৫০", "মৃত জমিনকেও জীবিত করেন।"], ["الْمُمِيتُ", "আল-মুমিত", "মৃত্যুদানকারী", "৩:১৫৬", "জীবন-মৃত্যু তাঁর হাতে।"], ["الْحَيُّ", "আল-হায়্য", "চিরঞ্জীব", "২:২৫৫", "আয়াতুল কুরসির নাম — কখনো মরেন না।"], ["الْقَيُّومُ", "আল-কাইয়্যুম", "সবকিছুর ধারক", "২:২৫৫", "সবকিছু তাঁর উপর নির্ভরশীল।"], ["الْوَاجِدُ", "আল-ওয়াজিদ", "সবকিছু পাওয়া যায় যাঁর কাছে", "৩৮:৩৭", "কোনো কিছুর অভাব নেই তাঁর।"], ["الْمَاجِدُ", "আল-মাজিদ", "মহা মর্যাদাবান", "৮৫:১৫", "আরশের মালিক, মর্যাদাবান।"], ["الْوَاحِدُ", "আল-ওয়াহিদ", "একক", "১৩:১৬", "তিনি এক, তাঁর কোনো শরিক নেই।"], ["الصَّمَدُ", "আস-সামাদ", "অমুখাপেক্ষী", "১১২:২", "সবাই তাঁর মুখাপেক্ষী, তিনি কারো নন।"], ["الْقَادِرُ", "আল-কাদির", "সর্বশক্তিমান", "৬:৬৫", "সবকিছু করতে সক্ষম।"], ["الْمُقْتَدِرُ", "আল-মুকতাদির", "পূর্ণ ক্ষমতাবান", "৫৪:৫৫", "তাঁর ক্ষমতা পরিপূর্ণ।"], ["الْمُقَدِّمُ", "আল-মুকাদ্দিম", "অগ্রবর্তীকারী", "১৬:৬১", "যাকে চান আগে আনেন।"], ["الْمُؤَخِّرُ", "আল-মুআখখির", "পশ্চাৎবর্তীকারী", "৭১:৪", "যাকে চান পিছিয়ে দেন।"], ["الْأَوَّلُ", "আল-আউয়াল", "প্রথম", "৫৭:৩", "সবকিছুর আগে ছিলেন।"], ["الْآخِرُ", "আল-আখির", "শেষ", "৫৭:৩", "সবকিছুর পরেও থাকবেন।"], ["الظَّاهِرُ", "আজ-জাহির", "প্রকাশ্য", "৫৭:৩", "নিদর্শনে প্রকাশ্য।"], ["الْبَاطِنُ", "আল-বাতিন", "গোপন", "৫৭:৩", "গোপন রহস্য জানেন।"], ["الْوَالِي", "আল-ওয়ালি", "পরিচালক", "১৩:১১", "সবকিছুর পরিচালনা করেন।"], ["الْمُتَعَالِي", "আল-মুতাআলি", "সবার ঊর্ধ্বে", "১৩:৯", "সব ত্রুটির ঊর্ধ্বে।"], ["الْبَرُّ", "আল-বার্র", "পরম কল্যাণকারী", "৫২:২৮", "বান্দার প্রতি দয়ায় ভরা।"], ["التَّوَّابُ", "আত-তাওয়াব", "তওবা কবুলকারী", "২:৩৭", "বারবার তওবা কবুল করেন।"], ["الْمُنْتَقِمُ", "আল-মুনতাকিম", "প্রতিশোধ গ্রহণকারী", "৩২:২২", "জালিমদের শাস্তি দেন।"], ["الْعَفُوُّ", "আল-আফুও", "ক্ষমাকারী, মুছে দেন", "৪:৯৯", "পাপ পুরো মুছে দেন।"], ["الرَّؤُوفُ", "আর-রাউফ", "পরম স্নেহশীল", "৯:১১৭", "বান্দার প্রতি দয়ায় ভরা।"], ["مَالِكُ الْمُلْكِ", "মালিকুল মুলক", "রাজত্বের মালিক", "৩:২৬", "রাজত্ব দেন, কেড়ে নেন।"], ["ذُو الْجَلَالِ وَالْإِكْرَامِ", "যুল-জালালি ওয়াল-ইকরাম", "মহিমা ও সম্মানের অধিকারী", "৫৫:২৭", "সূরা আর-রহমানে বারবার এসেছে।"], ["الْمُقْسِطُ", "আল-মুকসিত", "ন্যায় প্রতিষ্ঠাকারী", "৭:২৯", "সবাইকে ন্যায় দেন।"], ["الْجَامِعُ", "আল-জামি", "একত্রকারী", "৩:৯", "কিয়ামতে সবাইকে জমা করবেন।"], ["الْغَنِيُّ", "আল-গানিয়্য", "অমুখাপেক্ষী", "৩৫:১৫", "তাঁর কিছুই লাগে না।"], ["الْمُغْنِي", "আল-মুগনি", "অভাব দূরকারী", "৯৩:৮", "অভাবীকে ধনী করেন।"], ["الْمَانِعُ", "আল-মানি", "বাধাদানকারী", "৬৭:২১", "যা দিতে চান না, কেউ দিতে পারে না।"], ["الضَّارُّ", "আদ-দার্র", "ক্ষতির মালিক", "৬:১৭", "ক্ষতিও তাঁর হুকুমে হয়।"], ["النَّافِعُ", "আন-নাফি", "উপকারকারী", "৬:১৭", "উপকারও তাঁর হাতেই।"], ["النُّورُ", "আন-নূর", "আলো", "২৪:৩৫", "আসমান-জমিনের আলো। সূরা নূর।"], ["الْهَادِي", "আল-হাদি", "পথপ্রদর্শক", "২৫:৩১", "সঠিক পথ দেখান।"], ["الْبَدِيعُ", "আল-বাদি", "অতুলনীয় স্রষ্টা", "২:১১৭", "যেমন আগে কেউ বানায়নি।"], ["الْبَاقِي", "আল-বাকি", "চিরস্থায়ী", "৫৫:২৭", "সব ধ্বংস হবে, তিনি থাকবেন।"], ["الْوَارِثُ", "আল-ওয়ারিস", "উত্তরাধিকারী", "১৫:২৩", "সবকিছুর শেষ মালিক।"], ["الرَّشِيدُ", "আর-রশিদ", "সঠিক পথ দেখানেওয়ালা", "১১:৮৭", "ভুল পথে যেতে দেন না।"], ["الصَّبُورُ", "আস-সাবুর", "পরম ধৈর্যশীল", "২:১৫৩", "বান্দার ভুলেও সাথে সাথে ধরেন না।"]];
function asmaToday(){var d=new Date();return ASMA_DATA[(d.getDate()-1)%99];}
// [CARD: Asma of the Day] start
function buildAsmaCard(){var t=asmaToday();var idx=ASMA_DATA.indexOf(t);var box=document.createElement('div');box.className='khatam-card';box.innerHTML='<div class="khatam-row"><b>{{i_asma}} আজকের নাম</b><span>'+(typeof toBn==='function'?toBn(idx+1):idx+1)+' / ৯৯</span></div><div style="text-align:center"><div style="font-family:var(--qx-font-arabic);font-size:30px;color:var(--qx-main-color)">'+t[0]+'</div><b>'+t[1]+' — '+t[2]+'</b><div class="trk-mini">'+t[4]+'</div></div><div class="khatam-row"><span style="color:var(--qx-main-color);font-weight:700">৯৯ নাম দেখো {{chevron_right}}</span><span>সূরা '+t[3]+'</span></div>';box.setAttribute("role","button");box.tabIndex=0;box.setAttribute("aria-label","আজকের নাম "+t[1]+", "+t[2]+". ৯৯ নামের তালিকা খুলুন");box.onclick=function(){if(typeof setMode==='function')setMode('asma');};box.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();box.click();}};return box;}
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


/* --- Hadith ---
   The hadith code (HADITH_DATA, cards, pages, bookmarks, reading tracker) lives in data/hadith.js.
   The translation settings and the custom copy sheet (also used by ayah cards) are in the [CUSTOM-COPY + HADITH-TRANSLATION] block below. */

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




/* Icon helper: names starting with i_ come from the Islamic icon font (fonts/islamic-icons.ttf); all others are Material Symbols icons. */
function qxTopicSortOnly(){
  // Sorting applies only to the topics and dictionary tabs.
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

/* --- Personal ayah notes --- */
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

/* --- Daily reading goal and progress --- */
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

/* --- Quick jump to a surah and ayah --- */
// [MENU: Quick Jump (surah/ayah)] start
function initQuickJump(){
  const goBtn = document.getElementById("jumpGo");
  if (!goBtn) return;
  goBtn.onclick = () => window.QXPicker.openSurahAyah({
    surahs: surahs.map(s => ({ name: qxSurahBanglaName(s), count: s.numberOfAyahs })),
    onSelect: (surah, ayah) => openSurah(surah, 0, ayah)
  });
}
// [MENU: Quick Jump (surah/ayah)] end


/* --- Ayah of the Day --- */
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
  // Arabic text and translation come straight from the app's own local data, which can be checked against its license; nothing is typed by hand.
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


/* --- Audio recitation and player --- */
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
// The preloaded audio belongs to reciter + surah + ayah, not only to a list position.
let _nextPreloadedKey = '';
function qxPreloadKey(reciter, surahNo, ayahNo){ return reciter + ':' + surahNo + ':' + ayahNo; }
function qxPreloadKeyForIdx(idx){
  const it = currentPlaylist[idx];
  return it ? qxPreloadKey(qxAudioDb.reciterNow(), it.s.number, it.no) : '';
}
let _crossfadeTimer = null;
let _crossfadeRaf = null;

// --- Blob URL cleanup and a real 300 ms crossfade ---
function qxIsBlobUrl(u){ return typeof u === 'string' && u.indexOf('blob:') === 0; }
function qxRevokeBlobUrl(u){ if(qxIsBlobUrl(u)){ try{ URL.revokeObjectURL(u); }catch(e){} } }
function qxSafeRevokeAudioSrc(aud){
  try{
    const s = aud && aud.src ? aud.src : '';
    if(qxIsBlobUrl(s)) qxRevokeBlobUrl(s);
  }catch(e){}
}


let _qxPreloadToken = 0;
function qxPreloadNextAyah(){
  try{
    const inRange = !!qxAudioRange && qxAudioRangePlaylist === currentPlaylist && currentPlayIdx >= qxAudioRange.start && currentPlayIdx < qxAudioRange.end;
    if(!autoPlayNext && qxAudioRepeatMode !== 1 && !inRange) return;
    const nextIdx = currentPlayIdx + 1;
    if(nextIdx < 0 || nextIdx >= currentPlaylist.length) return;
    const nextItem = currentPlaylist[nextIdx];
    if(!nextItem) return;
    const rec = qxAudioDb.reciterNow();
    const wantKey = qxPreloadKey(rec, nextItem.s.number, nextItem.no);
    if(_nextPreloadedIdx === nextIdx && _nextPreloadedKey === wantKey && _nextAudioObj.src) return;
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
      _nextPreloadedKey = wantKey;
    };
    qxAudioDb.get(qxAudioDb.keyFor(rec, nextItem.s.number, nextItem.no)).then(blob => {
      if(blob){ apply(URL.createObjectURL(blob)); return; }
      // Online: the whole next ayah is downloaded ahead of time so there is no network wait when the ayah changes.
      return qxFetch(remote)
        .then(r => { if(!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); })
        .then(blob2 => apply(URL.createObjectURL(blob2)))
        .catch(() => apply(remote));
    }).catch(()=>{});
  }catch(e){}
}

/* ---------- Gapless ayah change ----------
   Before: when an ayah ended ("ended"), the next ayah faded in from volume 0 over 300 ms. That muffled the
   first word of the next ayah, and the "ended" event plus the start-up delay of play() also left a gap.
   Now: shortly before the ayah ends (by as much as play() needs to start, measured by the code itself) the next ayah
   starts at full volume. The volume and position of the previous ayah are not touched; it plays to its end,
   so neither the end nor the start of any ayah is cut off. */
let qxHandoffLeadMs = 60;
let _qxHandoffTimer = null;
function qxClearHandoffTimer(){ if(_qxHandoffTimer){ clearTimeout(_qxHandoffTimer); _qxHandoffTimer = null; } }

function qxNextPlayableIdx(){
  if(qxAudioRepeatMode === 2) return -1;
  // Range repeat: inside the range the next ayah is the next one of the range. After the range's last
  // ayah nothing is handed off early, so "ended" can count the repeat, loop back or stop (never run past the end).
  if(qxAudioRange && qxAudioRangePlaylist === currentPlaylist && currentPlayIdx >= qxAudioRange.start && currentPlayIdx <= qxAudioRange.end){
    return currentPlayIdx < qxAudioRange.end ? currentPlayIdx + 1 : -1;
  }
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
    try{ qxSaveLastAudio(ni.s.number, ni.no, idx); }catch(e){}   // auto-play must also move the resume point
  }
}

function qxStartPreloadedNext(nextIdx, isEarly){
  try{
    if(_nextPreloadedIdx !== nextIdx || !_nextAudioObj.src) return false;
    // Surah or reciter changed after preloading: this audio is stale, never play it.
    if(_nextPreloadedKey !== qxPreloadKeyForIdx(nextIdx)){
      _nextPreloadedIdx = -1; _nextPreloadedKey = '';
      return false;
    }
    const newAud = _nextAudioObj;
    if(isEarly && newAud.readyState < 2) return false;   // If the next ayah is not ready, do not switch early; the "ended" path still exists.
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
    // Role swap: the new element becomes the main one and the old one becomes the holder. The rest of the old one is left to play out.
    audioObj = newAud;
    _nextAudioObj = oldAud;
    _nextPreloadedIdx = -1;
    _nextPreloadedKey = '';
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
    if(nextIdx < 0 || _nextPreloadedIdx !== nextIdx || _nextPreloadedKey !== qxPreloadKeyForIdx(nextIdx)) return;
    const remainingMs = (a.duration - a.currentTime) * 1000 / (a.playbackRate || 1);
    if(remainingMs > 1500) return;   // Still far away; checked again on the next timeupdate.
    const delay = Math.max(0, remainingMs - qxHandoffLeadMs);
    _qxHandoffTimer = setTimeout(() => {
      _qxHandoffTimer = null;
      if(audioObj !== a || a.paused || a.ended) return;
      const leftMs = (a.duration - a.currentTime) * 1000;
      if(leftMs > qxHandoffLeadMs + 120){ qxMaybeScheduleHandoff(); return; }   // Fell behind because of buffering or seeking.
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

// Hide / float button
function qxInitAudioHide(){
  const hideBtn = document.getElementById('audioHide');
  const floatWrap = document.getElementById('audioFloat');
  const floatBtn = document.getElementById('audioFloatBtn');

  if(hideBtn && floatWrap){
    hideBtn.onclick = () => {
      audioBar.style.display = 'none';
      if(typeof window.qxCloseAudioTimerPopup === 'function') window.qxCloseAudioTimerPopup();
      document.documentElement.classList.remove('qx-audio-open');
      document.body.classList.remove('qx-audio-open');
      floatWrap.dataset.player = 'ayah';
      window.qxShowSharedAudioFloat('ayah');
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
}

const audioBar = document.getElementById("audioBar");
const audioTitle = document.getElementById("audioTitle");
const audioReciterLabel = document.getElementById("audioReciterLabel");
const audioPlayPause = document.getElementById("audioPlayPause");
const audioRepeatBtn = document.getElementById('audioRepeat');
const audioSleepTimerBtn = document.getElementById('audioTimerControl');
const audioSpeedBtn = audioSleepTimerBtn;
let qxAudioRepeatMode = 0; // 0=off, 1=playlist repeat, 2=current ayah repeat
let qxAudioSleepTimerId = null;
/* [AUDIO: playback speed + range + queue/resume] */
const QX_AUDIO_SPEEDS = [0.75, 1, 1.25, 1.5, 1.75];
let qxAudioSpeed = (()=>{ try{ const v=Number(JSON.parse(localStorage.getItem("qx_audio_speed"))); return QX_AUDIO_SPEEDS.includes(v)?v:1; }catch(e){ return 1; } })();
function qxSaveAudioSpeed(){ try{ localStorage.setItem("qx_audio_speed", JSON.stringify(qxAudioSpeed)); }catch(e){} }
function qxApplyAudioSpeed(){ try{ if(typeof audioObj!=="undefined" && audioObj) audioObj.playbackRate = qxAudioSpeed; if(typeof _nextAudioObj!=="undefined" && _nextAudioObj) _nextAudioObj.playbackRate = qxAudioSpeed; }catch(e){} }
function qxUpdateSpeedBtn(){ if(!audioSpeedBtn) return; const txt = (qxAudioSpeed===1?"1":String(qxAudioSpeed))+"×"; const bnTxt = txt.replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[d]).replace(".","."); audioSpeedBtn.setAttribute("data-speed", String(qxAudioSpeed)); audioSpeedBtn.setAttribute("aria-label", "গতি: "+txt); audioSpeedBtn.title = "গতি: "+txt; const lb = audioSpeedBtn.querySelector(".qx-speed-label"); if(lb) lb.textContent = bnTxt; }
function qxSetAudioSpeed(v){ const nv = QX_AUDIO_SPEEDS.includes(v)?v:1; qxAudioSpeed = nv; qxSaveAudioSpeed(); qxApplyAudioSpeed(); qxUpdateSpeedBtn(); }
try{ qxUpdateSpeedBtn(); qxApplyAudioSpeed(); }catch(e){}
// A range is a pair of positions in the CURRENT playlist. The playlist does not survive a reload,
// so the range is not stored; an old saved range would repeat the wrong ayahs of another list.
let qxAudioRange = null;
let qxAudioRangePlaylist = null;
let qxAudioRangeLoopCount = 0;
function qxSaveAudioRange(){ try{ localStorage.removeItem("qx_audio_range"); }catch(e){} }
function qxClearAudioRange(){ qxAudioRange=null; qxAudioRangePlaylist=null; qxAudioRangeLoopCount=0; qxSaveAudioRange(); qxUpdateAudioRangeControl(); }
function qxSetAudioRange(startIdx, endIdx, repeatCount){
  if(!Array.isArray(currentPlaylist) || !currentPlaylist.length) return false;
  const s = Math.max(0, Math.min(startIdx, currentPlaylist.length-1));
  const e = Math.max(0, Math.min(endIdx, currentPlaylist.length-1));
  const lo = Math.min(s,e), hi = Math.max(s,e);
  const rc = Math.max(1, Math.min(Number(repeatCount)||1, 99));
  qxAudioRange = {start: lo, end: hi, repeat: rc};
  qxAudioRangePlaylist = currentPlaylist;
  qxAudioRangeLoopCount = 0;
  qxUpdateAudioRangeControl();
  qxSaveAudioRange();
  return true;
}
function qxSaveLastAudio(surahNo, ayahNo, idx){
  try{
    localStorage.setItem("qx_last_audio", JSON.stringify({
      s: surahNo, a: ayahNo, idx: idx, at: Date.now()
    }));
  }catch(e){}
}
window.qxSetAudioRange = qxSetAudioRange;
window.qxClearAudioRange = qxClearAudioRange;
window.qxSetAudioSpeed = qxSetAudioSpeed;

const qxAudioRangePanel = document.getElementById("audioRangePanel");
const qxAudioRangeForm = document.getElementById("audioRangeForm");
const qxAudioRangeEmpty = document.getElementById("audioRangeEmpty");
const qxAudioRangeStart = document.getElementById("audioRangeStart");
const qxAudioRangeEnd = document.getElementById("audioRangeEnd");
const qxAudioRangeCount = document.getElementById("audioRangeCount");
const qxAudioRangeApply = document.getElementById("audioRangeApply");
const qxAudioRangeClear = document.getElementById("audioRangeClear");
function qxUpdateAudioRangeControl(){
  if(!qxAudioRangePanel) return;
  const active = !!qxAudioRange && qxAudioRangePlaylist === currentPlaylist;
  qxAudioRangePanel.classList.toggle("on", active);
  const summary = qxAudioRangePanel.querySelector("summary");
  if(summary) summary.setAttribute("aria-label", active ? "আয়াতের অংশ পুনরাবৃত্তি চালু" : "আয়াতের অংশ পুনরাবৃত্তি সেট করুন");
  if(qxAudioRangeClear) qxAudioRangeClear.disabled = !active;
}
function qxPopulateAudioRangeOptions(){
  if(qxAudioRange && qxAudioRangePlaylist !== currentPlaylist) qxClearAudioRange();
  const list = Array.isArray(currentPlaylist) ? currentPlaylist : [];
  if(!list.length){
    if(qxAudioRangeForm) qxAudioRangeForm.hidden = true;
    if(qxAudioRangeEmpty) qxAudioRangeEmpty.hidden = false;
    return;
  }
  if(qxAudioRangeEmpty) qxAudioRangeEmpty.hidden = true;
  if(qxAudioRangeForm) qxAudioRangeForm.hidden = false;
  [qxAudioRangeStart, qxAudioRangeEnd].forEach(select => {
    if(!select) return;
    select.textContent = "";
    list.forEach((item, index) => {
      const option = document.createElement("option");
      option.value = String(index);
      const surah = item && item.s ? qxSurahBanglaName(item.s) : "সূরা";
      option.textContent = surah + " · আয়াত " + toBn(item.no);
      select.appendChild(option);
    });
  });
  const current = Number.isInteger(currentPlayIdx) && currentPlayIdx >= 0 && currentPlayIdx < list.length ? currentPlayIdx : 0;
  const active = qxAudioRange && qxAudioRangePlaylist === currentPlaylist;
  if(qxAudioRangeStart) qxAudioRangeStart.value = String(active ? qxAudioRange.start : current);
  if(qxAudioRangeEnd) qxAudioRangeEnd.value = String(active ? qxAudioRange.end : current);
  if(qxAudioRangeCount) qxAudioRangeCount.value = String(active ? qxAudioRange.repeat : 2);
  qxUpdateAudioRangeControl();
}
if(qxAudioRangePanel){
  qxAudioRangePanel.addEventListener("toggle", () => { if(qxAudioRangePanel.open) qxPopulateAudioRangeOptions(); });
  if(qxAudioRangeApply) qxAudioRangeApply.onclick = () => {
    const start = Number(qxAudioRangeStart && qxAudioRangeStart.value);
    const end = Number(qxAudioRangeEnd && qxAudioRangeEnd.value);
    const count = Number(qxAudioRangeCount && qxAudioRangeCount.value);
    if(!Number.isInteger(start) || !Number.isInteger(end) || !qxSetAudioRange(start, end, count)) return;
    const first = Math.min(start, end);
    if(typeof playAyahAtIndex === "function") playAyahAtIndex(first);
    const status = document.getElementById("audioStatus");
    if(status) status.textContent = "নির্বাচিত আয়াতের অংশ " + toBn(count) + " বার পুনরাবৃত্তি হবে।";
    qxAudioRangePanel.open = false;
  };
  if(qxAudioRangeClear) qxAudioRangeClear.onclick = () => {
    qxClearAudioRange();
    const status = document.getElementById("audioStatus");
    if(status) status.textContent = "আয়াতের অংশ পুনরাবৃত্তি বন্ধ করা হয়েছে।";
    qxAudioRangePanel.open = false;
  };
  qxUpdateAudioRangeControl();
}

function pad3(n){ return String(n).padStart(3, "0"); }
function getReciterName(id){ const f = RECITERS.find(r => r[0] === id); return f ? f[1] : RECITERS[0][1]; }

function updateAudioBarPos(){
  const navVisible = navEl && navEl.style.display !== "none";
  audioBar.classList.toggle("with-nav", navVisible);
  const floatEl = document.getElementById("audioFloat");
  if (floatEl) floatEl.classList.toggle("with-nav", navVisible);
}

/* One floating button and one visibility rule for both audio players. */
window.qxShowSharedAudioFloat = function(player){
  const floatEl = document.getElementById('audioFloat');
  if(!floatEl) return;
  if(window.qxFullAudioPageOpen || document.querySelector('.qx-full-audio-page')){
    floatEl.style.display = 'none';
    return;
  }
  if(player) floatEl.dataset.player = player;
  floatEl.style.display = 'block';
  updateAudioBarPos();
};
window.qxHideSharedAudioFloat = function(player){
  const floatEl = document.getElementById('audioFloat');
  if(!floatEl) return;
  if(!player || !floatEl.dataset.player || floatEl.dataset.player === player) floatEl.style.display = 'none';
};

/* Showing the player bar hides the same floating button. */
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
const QX_AUTO_SCROLL_SPEEDS = [18, 24, 30, 36, 48]; // 0.75×, 1×, 1.25×, 1.5×, 2×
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

function qxSetReaderFocus(enabled){
  const anchor = document.querySelector("#app > .ayah") || document.querySelector("#app .ayah");
  const beforeTop = anchor ? anchor.getBoundingClientRect().top : null;
  document.body.classList.toggle("qx-reader-focus", !!enabled);
  if(anchor && anchor.isConnected && Number.isFinite(beforeTop)){
    const delta = anchor.getBoundingClientRect().top - beforeTop;
    if(Number.isFinite(delta) && Math.abs(delta) > 0.5) window.scrollBy(0, delta);
  }
}

function qxStopAutoScrollByUser() {
  if (!qxAutoScrollEnabled) return;
  qxAutoScrollEnabled = false;
  qxStopAutoScrollFrame();
  qxSaveAutoScroll();
  // When the user scrolls manually, focus mode also turns off so the header and footer are visible again.
  qxSetReaderFocus(false);
  document.dispatchEvent(new CustomEvent("qx-auto-scroll-change"));
}

window.qxAutoScroll = {
  enabled: () => qxAutoScrollEnabled,
  speed: () => qxAutoScrollSpeed,
  setEnabled(value) {
    const nextEnabled = value === true;
    if (nextEnabled && !qxAutoScrollEnabled) qxAutoScrollRestoreY = window.scrollY;
    // Manual scrolling and audio-follow scrolling are mutually exclusive.
    qxReaderSessionAutoScroll = nextEnabled ? false : (!!audioObj && !audioObj.paused && !audioObj.ended);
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
    if (mainIcon) mainIcon.textContent = enabled ? "" : "play_arrow";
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
    qxSetReaderFocus(!document.body.classList.contains("qx-reader-focus"));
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
  const readerTop = document.getElementById("qxReaderTop");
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
    } else if(qxReaderSessionAutoScroll && !qxReaderUserScrolled && !qxAutoScrollEnabled){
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
  try{
    // always dispatch event for any listener (reader + mushaf)
    document.dispatchEvent(new CustomEvent("qx-audio-ayah", {detail:{s:surahNo, a:ayahNo}}));
  }catch(e){}
}

// Each play request gets a number. A slow IndexedDB lookup or play() promise that finishes
// after a newer request (Next/Prev) or after Close is ignored, so old audio never starts again.
let _qxPlayToken = 0;
function qxIsAbortError(err){ return !!err && (err.name === 'AbortError' || err.code === 20); }

function playAyahAtIndex(idx){
  if (typeof window.qxStopFullSurahAudio === "function") {
    window.qxStopFullSurahAudio();
  }
  if (idx < 0 || idx >= currentPlaylist.length) {
    stopAudio();
    return;
  }
  const token = ++_qxPlayToken;
  qxClearHandoffTimer();   // a pending early hand-off must not start another ayah on top of this request
  currentPlayIdx = idx;
  if(typeof window.qxActivateAyahMediaSession === 'function') window.qxActivateAyahMediaSession();
  const item = currentPlaylist[idx];
  const rec = qxAudioDb.reciterNow();
  // Try the offline blob first and revoke the old blob URL
  qxSafeRevokeAudioSrc(audioObj);
  const remoteUrl = `https://everyayah.com/data/${currentReciter}/${pad3(item.s.number)}${pad3(item.no)}.mp3`;
  // Async offline check
  qxAudioDb.get(qxAudioDb.keyFor(rec, item.s.number, item.no)).then(blob => {
    if(token !== _qxPlayToken) return;   // a newer request or Close came first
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
    audioObj.play().then(() => {
      if(token !== _qxPlayToken) return;
      audioPlayPause.textContent = "{{pause}}";
      audioPlayPause.setAttribute("aria-label", "অডিও বিরতি দাও");
      qxPreloadNextAyah();
    }).catch(err => {
      // AbortError = play() was interrupted by Next/Prev/Close; it is not a network error.
      if(token !== _qxPlayToken || qxIsAbortError(err)) return;
      showToast("অডিও লোড করা যায়নি। ইন্টারনেট সংযোগ চেক করুন।");
      audioPlayPause.textContent = "{{play_arrow}}";
      audioPlayPause.setAttribute("aria-label", "আবার চালাও");
    });
  }).catch(()=>{
    if(token !== _qxPlayToken) return;
    audioObj.src = remoteUrl;
    audioObj.playbackRate = qxAudioSpeed;
    audioObj.volume = 1;
    audioTitle.textContent = `${item.s.englishName} · আয়াত ${toBn(item.no)}`;
    audioReciterLabel.textContent = getReciterName(currentReciter);
    qxAudioBarShow();
    highlightPlayingCard(item.s.number, item.no);
    try{ qxSaveLastAudio(item.s.number, item.no, idx); }catch(e){}
    audioObj.play().then(() => {
      if(token !== _qxPlayToken) return;
      audioPlayPause.textContent = "{{pause}}";
      audioPlayPause.setAttribute("aria-label", "অডিও বিরতি দাও");
      qxPreloadNextAyah();
    }).catch(err => {
      if(token !== _qxPlayToken || qxIsAbortError(err)) return;
      showToast("অডিও লোড করা যায়নি। ইন্টারনেট সংযোগ চেক করুন।");
      audioPlayPause.textContent = "{{play_arrow}}";
      audioPlayPause.setAttribute("aria-label", "আবার চালাও");
    });
  });
}

function playAyahFromList(list, targetSurah, targetAyah){
  if (window.qxAutoScroll && window.qxAutoScroll.enabled()) window.qxAutoScroll.setEnabled(false);
  if (currentPlaylist !== list) qxClearAudioRange();   // the range belonged to the previous list
  currentPlaylist = list;
  const idx = list.findIndex(x => x.s.number === targetSurah && x.no === targetAyah);
  if (idx >= 0) playAyahAtIndex(idx);
}

function stopAudio(){
  _qxPlayToken++;   // Close: cancel any lookup or play() still on its way
  qxClearHandoffTimer();
  try{ audioObj.pause(); }catch(e){}
  qxSafeRevokeAudioSrc(audioObj);
  // Also revoke next preloaded if blob
  qxSafeRevokeAudioSrc(_nextAudioObj);
  if(_crossfadeRaf){ try{ cancelAnimationFrame(_crossfadeRaf); }catch(e){} _crossfadeRaf=null; }
  try{ audioObj.src = ""; }catch(e){}
  try{ _nextAudioObj.src = ""; }catch(e){}
  _nextPreloadedIdx = -1;
  _nextPreloadedKey = '';
  audioBar.style.display = "none";
  if(typeof window.qxCloseAudioTimerPopup === "function") window.qxCloseAudioTimerPopup();
  if(typeof window.qxCancelAudioSleepTimer === 'function') window.qxCancelAudioSleepTimer(false);
  document.documentElement.classList.remove('qx-audio-open');
  document.body.classList.remove('qx-audio-open');
  window.qxHideSharedAudioFloat('ayah');
  currentPlayIdx = -1;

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
  if (currentPlayIdx + 1 < currentPlaylist.length) { playAyahAtIndex(currentPlayIdx + 1); return; }
  // Last ayah of a surah: go on to the next surah (not for juz or single-ayah lists).
  const first = currentPlaylist[0], last = currentPlaylist[currentPlaylist.length - 1];
  if (currentPlaylist.length < 2 || !first || first.s.number !== last.s.number || last.s.number >= 114) return;
  const next = last.s.number + 1;
  Promise.resolve(openSurah(next)).then(() => {
    const list = window._activeAyahList || [];
    if (list.length && list[0].s.number === next) playAyahFromList(list, next, list[0].no);
  });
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
  let qxSleepTimerEndsAt = 0;
  let qxSleepTimerTick = null;
  let qxTimerPopup = null;
  let qxPopupHideTimer = null;
  let qxLongPressTimer = null;
  let qxLongPressOpened = false;
  let qxSuppressTimerClick = false;
  let qxTimerPromptOpen = false;

  const qxBnDigits = value => String(value).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]);
  function qxUpdateTimerControl(){
    if(!audioSpeedBtn) return;
    const label = audioSpeedBtn.querySelector(".qx-speed-label");
    const active = !!qxAudioSleepTimerId;
    audioSpeedBtn.classList.toggle("on", active);
    audioSpeedBtn.setAttribute("aria-label", active ? "স্লিপ টাইমার চালু, " + qxBnDigits(Math.max(1, Math.ceil((qxSleepTimerEndsAt-Date.now())/60000))) + " মিনিট বাকি" : "অডিও গতি: " + qxBnDigits(qxAudioSpeed) + " গুণ; স্লিপ টাইমারের জন্য " + (window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches ? "হোভার করুন বা ওপরের তীর কী চাপুন" : "লং প্রেস করুন"));
    audioSpeedBtn.title = active ? "স্লিপ টাইমার চালু" : "গতি: " + qxAudioSpeed + "×";
    if(label) label.textContent = active ? qxBnDigits(Math.max(1, Math.ceil((qxSleepTimerEndsAt-Date.now())/60000))) + " মি." : qxBnDigits(qxAudioSpeed) + "×";
  }
  function qxCancelSleepTimer(showMessage){
    if(qxAudioSleepTimerId){ clearTimeout(qxAudioSleepTimerId); qxAudioSleepTimerId = null; }
    if(qxSleepTimerTick){ clearInterval(qxSleepTimerTick); qxSleepTimerTick = null; }
    qxSleepTimerEndsAt = 0;
    qxUpdateTimerControl();
    if(showMessage && window.showToast) window.showToast("স্লিপ টাইমার বন্ধ");
  }
  window.qxCancelAudioSleepTimer = qxCancelSleepTimer;
  function qxStartSleepTimer(minutes){
    qxCancelSleepTimer(false);
    if(!minutes){ return; }
    qxSleepTimerEndsAt = Date.now() + minutes * 60 * 1000;
    qxAudioSleepTimerId = window.setTimeout(() => {
      try{ audioObj.pause(); }catch(e){}
      audioPlayPause.textContent = "{{play_arrow}}";
      audioPlayPause.setAttribute("aria-label", "আবার চালাও");
      const statusEl = document.getElementById("audioStatus");
      if(statusEl) statusEl.textContent = "";
      qxCancelSleepTimer(false);
      if(window.showToast) window.showToast("স্লিপ টাইমার অনুযায়ী অডিও বন্ধ হয়েছে");
    }, minutes * 60 * 1000);
    qxSleepTimerTick = window.setInterval(qxUpdateTimerControl, 1000);
    qxUpdateTimerControl();
    qxClickFx(audioSpeedBtn);
  }
  function qxCloseTimerPopup(){
    if(qxPopupHideTimer){ clearTimeout(qxPopupHideTimer); qxPopupHideTimer = null; }
    if(qxTimerPopup){ qxTimerPopup.remove(); qxTimerPopup = null; }
  }
  window.qxCloseAudioTimerPopup = qxCloseTimerPopup;
  function qxScheduleTimerPopupHide(){
    if(qxPopupHideTimer) clearTimeout(qxPopupHideTimer);
    qxPopupHideTimer = setTimeout(qxCloseTimerPopup, 140);
  }
  function qxOpenTimerPopup(){
    if(qxTimerPopup || qxTimerPromptOpen || !audioSpeedBtn) return;
    qxTimerPopup = document.createElement("div");
    qxTimerPopup.className = "qx-audio-timer-pop";
    qxTimerPopup.style.cssText = "position:fixed;z-index:1200;width:min(270px,calc(100vw - 24px));padding:14px;border:1px solid var(--qx-border);border-radius:16px;background:var(--qx-card-bg);color:var(--qx-text-color);box-shadow:0 8px 28px rgba(0,0,0,.24);box-sizing:border-box;font:inherit";
    const title = document.createElement("strong");
    title.textContent = "স্লিপ টাইমার";
    title.style.cssText = "display:block;margin-bottom:10px;font-size:14px";
    qxTimerPopup.appendChild(title);
    const choices = document.createElement("div");
    choices.style.cssText = "display:grid;grid-template-columns:repeat(4,1fr);gap:6px";
    [15,30,45,60].forEach(minutes=>{
      const chip=document.createElement("button");
      chip.type="button"; chip.textContent=qxBnDigits(minutes);
      chip.style.cssText="min-height:38px;border:1px solid var(--qx-border);border-radius:10px;background:var(--qx-tile-bg);color:var(--qx-text-color);font:inherit";
      chip.onclick=()=>{ qxStartSleepTimer(minutes); qxCloseTimerPopup(); };
      choices.appendChild(chip);
    });
    qxTimerPopup.appendChild(choices);
    const custom=document.createElement("div");
    custom.style.cssText="display:flex;gap:7px;margin-top:10px;align-items:center";
    const input=document.createElement("input");
    input.type="number"; input.min="1"; input.max="180"; input.placeholder="মিনিট";
    input.setAttribute("aria-label","কাস্টম সময় মিনিটে");
    input.style.cssText="width:0;min-width:0;flex:1;height:38px;padding:0 10px;border:1px solid var(--qx-border);border-radius:10px;background:var(--qx-card-bg);color:var(--qx-text-color);font:inherit";
    const set=document.createElement("button");
    set.type="button"; set.textContent="চালু";
    set.style.cssText="height:38px;padding:0 14px;border:0;border-radius:10px;background:var(--qx-main-color);color:var(--qx-on-main);font:inherit";
    set.onclick=()=>{ const n=Number(input.value); if(Number.isInteger(n)&&n>=1&&n<=180){qxStartSleepTimer(n);qxCloseTimerPopup();}else if(window.showToast){window.showToast("১–১৮০ মিনিটের সময় দিন");} };
    custom.append(input,set); qxTimerPopup.appendChild(custom);
    if(qxAudioSleepTimerId){
      const cancel=document.createElement("button");
      cancel.type="button"; cancel.textContent="টাইমার বন্ধ";
      cancel.style.cssText="width:100%;height:36px;margin-top:9px;border:1px solid var(--qx-border);border-radius:10px;background:transparent;color:var(--qx-danger,var(--qx-text-color));font:inherit";
      cancel.onclick=()=>{qxCancelSleepTimer(true);qxCloseTimerPopup();};
      qxTimerPopup.appendChild(cancel);
    }
    qxTimerPopup.addEventListener("pointerenter",()=>{if(qxPopupHideTimer){clearTimeout(qxPopupHideTimer);qxPopupHideTimer=null;}});
    qxTimerPopup.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")qxScheduleTimerPopupHide();});
    document.body.appendChild(qxTimerPopup);
    const r=audioSpeedBtn.getBoundingClientRect();
    const p=qxTimerPopup.getBoundingClientRect();
    qxTimerPopup.style.left=Math.max(12,Math.min(window.innerWidth-p.width-12,r.left+r.width/2-p.width/2))+"px";
    qxTimerPopup.style.top=Math.max(12,r.top-p.height-8)+"px";
  }

  audioSpeedBtn.onclick = () => {
    if(qxSuppressTimerClick){ qxSuppressTimerClick=false; return; }
    if(qxAudioSleepTimerId){ qxCancelSleepTimer(true); return; }
    const idx=QX_AUDIO_SPEEDS.indexOf(qxAudioSpeed);
    const next=QX_AUDIO_SPEEDS[(idx+1)%QX_AUDIO_SPEEDS.length];
    qxSetAudioSpeed(next);
    qxUpdateTimerControl();
    qxClickFx(audioSpeedBtn);
  };

  const qxHasHover = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if(qxHasHover){
    audioSpeedBtn.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")qxOpenTimerPopup();});
    audioSpeedBtn.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")qxScheduleTimerPopupHide();});
  }
  audioSpeedBtn.addEventListener("pointerdown",e=>{
    if(e.pointerType!=="touch" && e.pointerType!=="pen") return;
    qxLongPressOpened=false;
    qxLongPressTimer=setTimeout(()=>{qxLongPressOpened=true;qxSuppressTimerClick=true;qxOpenTimerPopup();},550);
  });
  ["pointerup","pointercancel","pointerleave"].forEach(type=>audioSpeedBtn.addEventListener(type,()=>{
    if(qxLongPressTimer){clearTimeout(qxLongPressTimer);qxLongPressTimer=null;}
  }));
  audioSpeedBtn.addEventListener("contextmenu",e=>e.preventDefault());
  /* Keyboard: the up arrow opens the timer, Escape closes it. */
  audioSpeedBtn.addEventListener("keydown",e=>{
    if(e.key!=="ArrowUp") return;
    e.preventDefault(); qxOpenTimerPopup();
    if(!qxTimerPopup) return;
    qxTimerPopup.addEventListener("keydown",ev=>{ if(ev.key==="Escape"){ ev.stopPropagation(); qxCloseTimerPopup(); audioSpeedBtn.focus(); } });
    const first=qxTimerPopup.querySelector("button"); if(first) first.focus();
  });
  qxUpdateTimerControl();
}
document.getElementById("audioClose").onclick = stopAudio;
try{ qxInitAudioHide(); }catch(e){}
/* "ended" is listened to on both audio elements (the main one and the preload/crossfade one), so after a swap the new main element also auto-plays. */
function qxHandleAudioEnded(){
  // [AUDIO: range repeat]
  if(typeof qxAudioRange!=="undefined" && qxAudioRange && qxAudioRangePlaylist !== currentPlaylist){
    qxClearAudioRange();
  }
  if(typeof qxAudioRange!=="undefined" && qxAudioRange && qxAudioRangePlaylist === currentPlaylist && currentPlayIdx >= 0){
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
    // Same ayah again: restart from the beginning without reloading, so there is almost no gap.
    try{
      audioObj.currentTime = 0;
      audioObj.play().catch(err => { if(!qxIsAbortError(err)) playAyahAtIndex(currentPlayIdx); });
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
    // If the next ayah is already prepared, play it immediately (no fade); otherwise take the normal path.
    if(!qxStartPreloadedNext(currentPlayIdx + 1, false)) playAyahAtIndex(currentPlayIdx + 1);
  } else {
    audioPlayPause.textContent = "{{play_arrow}}";
  }
}
[audioObj, _nextAudioObj].forEach(aud => aud.addEventListener("ended", () => { if (aud === audioObj) qxHandleAudioEnded(); }));
/* Works out when to start the next ayah, just before the current one ends. */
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
      // Make sure the room tone is off while playing

    });
    aud.addEventListener('pause',function(){
      if(aud!==getMain()) return;
      try{ if('mediaSession' in navigator && aud.src) navigator.mediaSession.playbackState='paused'; }catch(e){}
      // The status line stays empty during a pause.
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
      // Revoke the blob on emptied to prevent a memory leak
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
  // Audio should keep playing in the background; do not pause on visibilitychange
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


/* Smooth scrolling is off when the system setting or the app's "reduce animation" option is on. */
function qxScrollBehavior(){
  const rm = document.documentElement.hasAttribute("data-reduced-motion") || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return rm ? "auto" : "smooth";
}
function lsGet(k,d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } }
function lsSet(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
// fetch with a time limit (until the response starts) so weak networks do not hang the UI
function qxFetch(url, opts, ms){
  if (typeof AbortController !== "function") return fetch(url, opts);
  const ctl = new AbortController();
  const id = setTimeout(function(){ ctl.abort(); }, ms || 15000);
  return fetch(url, Object.assign({}, opts, { signal: ctl.signal })).then(
    function(r){ clearTimeout(id); return r; },
    function(e){ clearTimeout(id); throw (ctl.signal.aborted ? new Error("Request timed out") : e); }
  );
}

/* HTML allowlist sanitizer for tafsir text (no library, works offline).
   Only the tags listed below are kept, and no attributes. Dangerous tags are removed together with their text;
   other unknown tags are unwrapped and their inner text is kept. */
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
