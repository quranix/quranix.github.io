/**
 * hadith.js
 * WHAT IT IS: সব হাদিসের কোড এক ফাইলে —
 *   1. ছোট সংকলন (HADITH_DATA: ৪০ হাদিস, কুদসি, ছোট হাদিস), আজকের হাদিস, বুকমার্ক, পড়া-ট্র্যাকার
 *   2. হাদিস প্যাকেজ page (renderHadith), অফলাইন সংরক্ষিত গ্রন্থ (buildHadithAyahCard)
 *   3. কুতুবুস সিত্তাহ ৬ গ্রন্থ: local chunk loader + hadithLocalCard
 *   ছোট সংকলনের কার্ডও hadithLocalCard দিয়ে হয় (hadithQxCard)।
 * LOADS AFTER: quran.js (toBn, savedToggle, qxCustomCopySheet, qxOpenHadithDisplaySettings ইত্যাদি সেখানে)
 * LOADS BEFORE: core.js, apps.js
 * অনুবাদ সেটিংস (qxOpenHadithDisplaySettings, qxApplyHadithDisplay) quran.js-এর
 *   [CUSTOM-COPY + HADITH-TRANSLATION] ব্লকে থাকে।
 * SECTION INDEX: [CARD: Hadith of the Day] | [CARD: Hadith/Ayah card]
 *   [PAGE: Hadith Offline Collections list] | [PAGE: Hadith Offline Collection Detail]
 *   [PAGE: Hadith] | [PAGE: Hadith List] | [PAGE: Hadith Detail]
 * USAGE: renderHadith(), renderHadithList(), renderLocalHadithBooks(), openLocalHadithBook(bookId),
 *   openLocalHadithChapter(bookId, chapterId)
 */

/* ===== ক্লিক অ্যানিমেশন — toast-এর বদলে বোতামেই বোঝা যায় ক্লিক কাজ করেছে =====
   hadithFx: ছোট pop · hadithCopiedFx: pop + কিছুক্ষণ ✓ আইকন · hadithShakeFx: ভুল/অসম্পূর্ণ ক্লিকে কাঁপুনি
   prefers-reduced-motion চালু থাকলে pop/কাঁপুনি হয় না (আইকন বদল থাকে)। */
function hadithFxReduced(){
  try{ return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){ return false; }
}
function hadithFx(el){
  if(!el || typeof el.animate!=='function' || hadithFxReduced()) return;
  el.animate([{transform:'scale(1)'},{transform:'scale(1.3)'},{transform:'scale(1)'}], {duration:260, easing:'ease-out'});
}
function hadithShakeFx(el){
  if(!el || typeof el.animate!=='function' || hadithFxReduced()) return;
  el.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(-4px)'},{transform:'translateX(0)'}], {duration:300, easing:'ease-in-out'});
}
function hadithCopiedFx(btn, origText, ms){
  if(!btn) return;
  hadithFx(btn);
  if(btn.__qxFxT) clearTimeout(btn.__qxFxT);
  btn.textContent = '{{check}}';
  btn.__qxFxT = setTimeout(function(){ btn.textContent = origText; btn.__qxFxT = 0; }, ms || 1000);
}

/* ===== হাদিস ===== */

var HADITH_DATA={"nawawi": [["নিয়ত", "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ", "সব আমল নিয়তের উপর নির্ভরশীল। যে যেজন্য হিজরত করবে, সে তা-ই পাবে।", "বুখারি ১, মুসলিম ১৯০৭"], ["ইসলাম, ঈমান, ইহসান", "فَإِنَّهُ جِبْرِيلُ أَتَاكُمْ يُعَلِّمُكُمْ دِينَكُمْ", "ইসলাম ৫ ভিত্তির উপর: কালিমা, নামাজ, যাকাত, রমজান, হজ। জিবরাইল (আ.) এসে ঈমান-ইসলাম-ইহসান শিখিয়েছিলেন।", "মুসলিম"], ["ইসলামের স্তম্ভ", "بُنِيَ الْإِسْلَامُ عَلَى خَمْسٍ", "শাহাদাত, নামাজ কায়েম, যাকাত, রমজান, হজ — এই ৫টাই ইসলামের ভিত্তি।", "বুখারি ও মুসলিম"], ["গর্ভে সৃষ্টি", "إِنَّ أَحَدَكُمْ يُجْمَعُ خَلْقُهُ فِي بَطْنِ أُمِّهِ", "মানুষের সৃষ্টি মায়ের গর্ভে ৪০+৪০+৪০ দিনে হয়, তারপর রূহ ফুঁকা হয়, রিজিক-আয়ু-আমল লেখা হয়।", "বুখারি ও মুসলিম"], ["বিদআত", "مَنْ أَحْدَثَ فِي أَمْرِنَا هَذَا مَا لَيْسَ مِنْهُ فَهُوَ رَدٌّ", "দ্বীনে নতুন কিছু বানালে তা প্রত্যাখ্যাত।", "বুখারি ও মুসলিম"], ["হালাল-হারাম", "إِنَّ الْحَلَالَ بَيِّنٌ وَإِنَّ الْحَرَامَ بَيِّنٌ", "হালাল স্পষ্ট, হারাম স্পষ্ট, মাঝে সন্দেহজনক জিনিস — সন্দেহ থেকে বাঁচো।", "বুখারি ও মুসলিম"], ["দ্বীনই নসিহত", "الدِّينُ النَّصِيحَةُ", "দ্বীন মানেই কল্যাণকামিতা — আল্লাহ, কিতাব, রাসূল, নেতা ও সাধারণ মানুষের জন্য।", "মুসলিম"], ["মুসলিমের রক্ত", "أُمِرْتُ أَنْ أُقَاتِلَ النَّاسَ", "মানুষ কালিমা পড়ে নামাজ-যাকাত আদায় করলে তার জান-মাল নিরাপদ।", "বুখারি ও মুসলিম"], ["সন্দেহ ছাড়ো", "دَعْ مَا يَرِيبُكَ إِلَى مَا لَا يَرِيبُكَ", "যাতে সন্দেহ হয় তা ছেড়ে নিঃসন্দেহ জিনিসটা ধরো।", "তিরমিজি ২৫২০ (হাসান সহিহ), নাসায়ি"], ["পবিত্র রিজিক", "إِنَّ اللَّهَ طَيِّبٌ لَا يَقْبَلُ إِلَّا طَيِّبًا", "আল্লাহ পবিত্র, পবিত্র ছাড়া কবুল করেন না। হারাম খেয়ে দোয়া কবুল হয় না।", "মুসলিম"], ["অপ্রয়োজনীয় ছাড়ো", "مِنْ حُسْنِ إِسْلَامِ الْمَرْءِ تَرْكُهُ مَا لَا يَعْنِيهِ", "ভালো মুসলিমের লক্ষণ — যা তার কাজের না, তা ছেড়ে দেওয়া।", "তিরমিজি ২৩১৭ ও অন্যান্য (হাসান)"], ["নিজের জন্য যা চাও", "لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ", "নিজের জন্য যা পছন্দ করো, ভাইয়ের জন্যও তা পছন্দ না করলে পূর্ণ মুমিন না।", "বুখারি ১৩, মুসলিম ৪৫"], ["মুসলিমের সম্মান", "لَا يَحِلُّ دَمُ امْرِئٍ مُسْلِمٍ", "মুসলিমের রক্ত-সম্মান হারাম — ৩ ক্ষেত্র ছাড়া।", "বুখারি ও মুসলিম"], ["মেহমানদারি", "مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيُكْرِمْ ضَيْفَهُ", "যে আল্লাহ ও আখিরাতে ঈমান রাখে, সে মেহমানকে সম্মান করুক, ভালো কথা বলুক বা চুপ থাকুক।", "বুখারি ও মুসলিম"], ["রাগ কোরো না", "لَا تَغْضَبْ", "এক ব্যক্তি বারবার বললেন, উপদেশ দিন — রাসূল ﷺ বললেন: রাগ কোরো না।", "বুখারি"], ["ইহসান", "إِنَّ اللَّهَ كَتَبَ الْإِحْسَانَ عَلَى كُلِّ شَيْءٍ", "আল্লাহ সবকিছুতে ইহসান লিখে দিয়েছেন — জবাইতেও দয়া করো।", "মুসলিম"], ["আল্লাহর ফরজ", "إِنَّ اللَّهَ فَرَضَ فَرَائِضَ فَلَا تُضَيِّعُوهَا", "ফরজগুলো নষ্ট কোরো না, হারাম ছাড়ো, সীমা লঙ্ঘন কোরো না।", "দারাকুতনি (হাসান)"], ["তাকওয়া", "اتَّقِ اللَّهَ حَيْثُمَا كُنْتَ", "যেখানেই থাকো আল্লাহকে ভয় করো, খারাপের পর ভালো করো, মানুষের সাথে ভালো আচরণ করো।", "তিরমিজি ১৯৮৭ (হাসান)"], ["লজ্জা", "إِنَّ مِمَّا أَدْرَكَ النَّاسُ مِنْ كَلَامِ النُّبُوَّةِ", "লজ্জা না থাকলে যা ইচ্ছা করো — লজ্জা নবুয়তের কথা।", "বুখারি"], ["আল্লাহর সাহায্য", "احْفَظِ اللَّهَ يَحْفَظْكَ", "আল্লাহকে স্মরণ রাখো, তিনি তোমাকে রক্ষা করবেন। সুখে তাঁকে চিনো, দুঃখে তিনি তোমাকে চিনবেন।", "তিরমিজি ২৫১৬ (হাসান সহিহ) ও অন্য বর্ণনা"], ["দুনিয়া থেকে বেঁচে থাকা", "ازْهَدْ فِي الدُّنْيَا يُحِبَّكَ اللَّهُ", "দুনিয়ার প্রতি নির্লিপ্ত হও, আল্লাহ তোমাকে ভালোবাসবেন। মানুষের কাছে যা আছে তার প্রতি নির্লিপ্ত হও, মানুষ ভালোবাসবে।", "ইবনে মাজাহ ৪১০২ (হাসান)"], ["আল্লাহর নৈকট্য", "مَنْ عَادَى لِي وَلِيًّا فَقَدْ آذَنْتُهُ بِالْحَرْبِ", "আল্লাহর ওলির সাথে শত্রুতা মানে আল্লাহর সাথে যুদ্ধ। ফরজ দিয়ে বান্দা কাছে আসে, নফল দিয়ে ভালোবাসা পায়।", "বুখারি"], ["পবিত্রতা", "الطُّهُورُ شَطْرُ الْإِيمَانِ", "পবিত্রতা ঈমানের অর্ধেক। আলহামদুলিল্লাহ মিজান ভরে দেয়।", "মুসলিম"], ["নিষেধ থেকে বিরত", "مَا نَهَيْتُكُمْ عَنْهُ فَاجْتَنِبُوهُ", "যা নিষেধ করেছি তা ছাড়ো, যা আদেশ করেছি সাধ্যমতো করো।", "বুখারি ও মুসলিম"], ["সদকা", "كُلُّ سُلَامَى مِنَ النَّاسِ عَلَيْهِ صَدَقَةٌ", "প্রতিদিন সূর্য ওঠার সাথে মানুষের প্রতিটি জোড়ার জন্য সদকা আছে — দুজনের মাঝে ন্যায়বিচার করা, বাহনে ওঠাতে সাহায্য করা, ভালো কথা বলা, নামাজের পথে প্রতিটি পদক্ষেপ এবং রাস্তা থেকে কষ্টদায়ক জিনিস সরানো — সবই সদকা।", "বুখারি ও মুসলিম"], ["ভাইয়ের সাহায্য", "مَنْ نَفَّسَ عَنْ مُؤْمِنٍ كُرْبَةً", "যে মুমিনের কষ্ট দূর করে, আল্লাহ কিয়ামতে তার কষ্ট দূর করবেন।", "মুসলিম"], ["মুসলিম ভাই ভাই", "لَا تَحَاسَدُوا", "হিংসা কোরো না, বিদ্বেষ কোরো না, একে অপর থেকে মুখ ফিরিয়ে নিয়ো না — আল্লাহর বান্দা ভাই ভাই হয়ে যাও।", "মুসলিম"], ["জুলুম হারাম", "يَا عِبَادِي إِنِّي حَرَّمْتُ الظُّلْمَ عَلَى نَفْسِي", "হে আমার বান্দারা, আমি জুলুমকে নিজের উপর হারাম করেছি, তোমরাও জুলুম কোরো না।", "মুসলিম"], ["জান্নাতের পথ", "أَرَأَيْتَ إِذَا صَلَّيْتُ الْمَكْتُوبَاتِ", "ফরজ নামাজ, ফরজ রমজান, হালালকে হালাল-হারামকে হারাম মানলে জান্নাতে যাবে।", "মুসলিম"], ["সুন্নত আঁকড়ে ধরো", "عَلَيْكُمْ بِسُنَّتِي وَسُنَّةِ الْخُلَفَاءِ الرَّاشِدِينَ الْمَهْدِيينَ، عَضُّوا عَلَيْهَا بِالنَّوَاجِذِ، وَإِيَّاكُمْ وَمُحْدَثَاتِ الْأُمُورِ؛ فَإِنَّ كُلَّ بِدْعَةٍ ضَلَالَةٌ", "আমার সুন্নত ও খুলাফায়ে রাশেদিনের সুন্নত মাড়ির দাঁত দিয়ে আঁকড়ে ধরো। নতুন বানানো জিনিস থেকে বাঁচো — প্রতিটা বিদআতই ভ্রষ্টতা।", "আবু দাউদ ও তিরমিজি (তিরমিজি: হাসান সহিহ)"], ["দুনিয়া", "كُنْ فِي الدُّنْيَا كَأَنَّكَ غَرِيبٌ أَوْ عَابِرُ سَبِيلٍ", "দুনিয়ায় এমন থাকো যেন অপরিচিত / পথিক।", "বুখারি"]], "qudsi": [["আমি যেমন ধারণা", "أَنَا عِنْدَ ظَنِّ عَبْدِي بِي، وَأَنَا مَعَهُ إِذَا ذَكَرَنِي", "আমি আমার বান্দার ধারণা অনুযায়ী। সে আমাকে স্মরণ করলে আমি তার সাথে থাকি — সে মনে মনে স্মরণ করলে আমিও মনে মনে তাকে স্মরণ করি, সভায় স্মরণ করলে তার চেয়ে উত্তম সভায় তাকে স্মরণ করি। সে এক বিঘত কাছে এলে আমি এক হাত এগোই, সে এক হাত এলে আমি এক বাঁও এগোই; সে হেঁটে এলে আমি দৌড়ে যাই।", "বুখারি (এছাড়া মুসলিম, তিরমিজি, ইবনে মাজাহ)"], ["হে আমার বান্দারা", "يَا عِبَادِي: إِنِّي حَرَّمْتُ الظُّلْمَ عَلَى نَفْسِي وَجَعَلْتُهُ بَيْنَكُمْ مُحَرَّمًا فَلَا تَظَالَمُوا", "আমি জুলুমকে নিজের উপর হারাম করেছি এবং তোমাদের মধ্যেও হারাম করেছি, তাই একে অপরের উপর জুলুম কোরো না। তোমরা দিনরাত গুনাহ করো, আমি সব গুনাহ ক্ষমা করি — তাই আমার কাছে ক্ষমা চাও, আমি ক্ষমা করব। এগুলো তোমাদেরই আমল, আমি গুনে রাখি, তারপর পূর্ণ প্রতিদান দিই; যে ভালো পায় সে আল্লাহর প্রশংসা করুক, আর যে অন্য কিছু পায় সে নিজেকেই দোষ দিক।", "মুসলিম (এছাড়া তিরমিজি, ইবনে মাজাহ)"], ["রমজান আমার জন্য", "يَقُولُ اللَّهُ عَزَّ وَجَلَّ: الصَّوْمُ لِي، وَأَنَا أَجْزِي بِهِ", "রমজান আমার জন্য, আমিই এর প্রতিদান দেব। সে আমার জন্য নিজের কামনা, খাবার ও পানীয় ত্যাগ করে। রমজান ঢালস্বরূপ। রমজানদারের দুটি আনন্দ — ইফতারের সময় আর রবের সাথে সাক্ষাতের সময়। রমজানদারের মুখের গন্ধ আল্লাহর কাছে মিশকের সুগন্ধির চেয়েও উত্তম।", "বুখারি (এছাড়া মুসলিম, মালিক, তিরমিজি, নাসায়ি, ইবনে মাজাহ)"], ["আমার ওলি", "مَنْ عَادَى لِي وَلِيًّا", "যে আমার ওলির সাথে শত্রুতা করে, আমি তার বিরুদ্ধে যুদ্ধ ঘোষণা করি।", "বুখারি"], ["ক্ষমা", "يَا ابْنَ آدَمَ إِنَّكَ مَا دَعَوْتَنِي", "হে আদম সন্তান, যতক্ষণ তুমি আমাকে ডাকবে ও আমার কাছে আশা করবে, তোমার অতীত গুনাহ যা-ই হোক আমি ক্ষমা করব, পরোয়া করব না। তোমার গুনাহ আকাশের মেঘ পর্যন্ত পৌঁছালেও ক্ষমা চাইলে ক্ষমা করব। পৃথিবীভরা গুনাহ নিয়েও যদি আমার সাথে কাউকে শরিক না করে আমার সাথে সাক্ষাৎ করো, আমি পৃথিবীভরা ক্ষমা নিয়ে তোমার কাছে আসব।", "তিরমিজি ৩৫৪০ (এছাড়া আহমাদ) — সনদ হাসান"], ["জান্নাতের নিয়ামত", "أَعْدَدْتُ لِعِبَادِيَ الصَّالِحِينَ", "আমি আমার নেক বান্দাদের জন্য এমন নিয়ামত তৈরি করেছি, যা কোনো চোখ দেখেনি, কান শোনেনি।", "বুখারি (এছাড়া মুসলিম, তিরমিজি, ইবনে মাজাহ)"], ["দান", "أَنْفِقْ يَا ابْنَ آدَمَ، أُنْفِقْ عَلَيْكَ", "হে আদম সন্তান, খরচ করো — আমি তোমার উপর খরচ করবো।", "বুখারি (এছাড়া মুসলিম)"], ["অসুস্থের সেবা", "يَا ابْنَ آدَمَ، مَرِضْتُ فَلَمْ تَعُدْنِي", "কিয়ামতের দিন আল্লাহ বলবেন: হে আদম সন্তান, আমি অসুস্থ হয়েছিলাম, তুমি আমাকে দেখতে আসোনি। সে বলবে: হে রব, আপনি তো সারা জাহানের রব, আমি কীভাবে আপনাকে দেখতে যাব? তিনি বলবেন: আমার অমুক বান্দা অসুস্থ ছিল, তুমি তাকে দেখতে যাওনি; তাকে দেখতে গেলে তুমি আমাকে তার কাছে পেতে। (একইভাবে খাবার ও পানীয় চাওয়ার কথাও আছে।)", "মুসলিম"], ["রহমত", "إِنَّ رَحْمَتِي تَغْلِبُ غَضَبِي", "আল্লাহ সৃষ্টি স্থির করার সময় নিজের কিতাবে নিজের উপর লিখে রেখেছেন: আমার রহমত আমার রাগের উপর প্রবল।", "মুসলিম (এছাড়া বুখারি, নাসায়ি, ইবনে মাজাহ)"], ["নিয়ত", "إِنَّ اللَّهَ كَتَبَ الْحَسَنَاتِ وَالسَّيِّئَاتِ، ثُمَّ بَيَّنَ ذَلِكَ", "আল্লাহ ভালো ও মন্দ লিখে রেখেছেন। কেউ ভালো কাজের ইচ্ছা করে তা না করলেও আল্লাহ তার জন্য একটি পূর্ণ নেকি লেখেন; ইচ্ছা করে করলে দশ থেকে সাতশো গুণ বা তারও বেশি লেখেন। খারাপ কাজের ইচ্ছা করে না করলে একটি পূর্ণ নেকি লেখেন; করলে একটি গুনাহ লেখেন।", "বুখারি ও মুসলিম"], ["শেষ রাত", "يَتَنَزَّلُ رَبُّنَا تَبَارَكَ وَتَعَالَى كُلَّ لَيْلَةٍ إِلَى سَمَاءِ الدُّنْيَا، حِينَ يَبْقَى ثُلُثُ اللَّيْلِ الْآخِرُ", "আমাদের রব প্রতি রাতের শেষ তৃতীয়াংশে দুনিয়ার আসমানে নেমে আসেন এবং বলেন: কে আমাকে ডাকবে, আমি সাড়া দেব? কে আমার কাছে চাইবে, আমি দেব? কে ক্ষমা চাইবে, আমি ক্ষমা করব?", "বুখারি (এছাড়া মুসলিম, মালিক, তিরমিজি, আবু দাউদ)"]], "short": [["কুরআন শেখা", "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ", "তোমাদের মধ্যে উত্তম সে-ই, যে কুরআন শেখে ও শেখায়।", "বুখারি ৫০২৭"], ["পবিত্রতা", "الطُّهُورُ شَطْرُ الْإِيمَانِ", "পবিত্রতা ঈমানের অর্ধেক।", "মুসলিম ২২৩"], ["ভালো কথা", "الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ", "ভালো কথা সদকা।", "বুখারি ২৯৮৯"], ["হাসি", "تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ صَدَقَةٌ", "ভাইয়ের মুখে হাসি সদকা।", "তিরমিজি ১৯৫৬"], ["রাস্তা", "إِمَاطَةُ الْأَذَى عَنِ الطَّرِيقِ صَدَقَةٌ", "রাস্তা থেকে কষ্টদায়ক জিনিস সরানো সদকা।", "মুসলিম ১০০৯"], ["বাবা-মা", "رِضَا الرَّبِّ فِي رِضَا الْوَالِدِ", "আল্লাহর সন্তুষ্টি বাবা-মায়ের সন্তুষ্টিতে।", "তিরমিজি ১৮৯৯"], ["প্রতিবেশী", "مَا زَالَ جِبْرِيلُ يُوصِينِي بِالْجَارِ", "জিবরাইল প্রতিবেশীর ব্যাপারে এত বলতেন, মনে হতো ওয়ারিশ বানিয়ে দেবেন।", "বুখারি ৬০১৪"], ["সত্য", "عَلَيْكُمْ بِالصِّدْقِ", "সত্য বলো — সত্য জান্নাতের পথ দেখায়।", "বুখারি ৬০৯৪"], ["ধৈর্য", "وَمَنْ يَتَصَبَّرْ يُصَبِّرْهُ اللَّهُ", "যে ধৈর্য ধরতে চায়, আল্লাহ তাকে ধৈর্য দেন।", "বুখারি ১৪৬৯"], ["কৃতজ্ঞতা", "مَنْ لَمْ يَشْكُرِ النَّاسَ لَمْ يَشْكُرِ اللَّهَ", "যে মানুষের কৃতজ্ঞতা করে না, সে আল্লাহরও করে না।", "আবু দাউদ ৪৮১১"], ["লজ্জা", "الْحَيَاءُ مِنَ الْإِيمَانِ", "লজ্জা ঈমানের অংশ।", "বুখারি ২৪"], ["নম্রতা", "مَا كَانَ الرِّفْقُ فِي شَيْءٍ إِلَّا زَانَهُ", "নম্রতা যেখানেই থাকে, তাকে সুন্দর করে।", "মুসলিম ২৫৯৪"], ["ক্ষমা", "مَا زَادَ اللَّهُ عَبْدًا بِعَفْوٍ إِلَّا عِزًّا", "ক্ষমা করলে আল্লাহ বান্দার সম্মান বাড়িয়ে দেন।", "মুসলিম ২৫৮৮"], ["জ্ঞান", "طَلَبُ الْعِلْمِ فَرِيضَةٌ", "ইলম শেখা প্রত্যেক মুসলিমের উপর ফরজ।", "ইবনে মাজাহ ২২৪"], ["নিয়মিত আমল", "أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا", "সবচেয়ে প্রিয় আমল — যা নিয়মিত, যদিও অল্প।", "বুখারি ৬৪৬৪"], ["দোয়া", "الدُّعَاءُ هُوَ الْعِبَادَةُ", "দোয়াই ইবাদত।", "তিরমিজি ৩৩৭২"], ["সালাম", "أَفْشُوا السَّلَامَ", "সালাম ছড়িয়ে দাও — ভালোবাসা বাড়বে।", "মুসলিম ৫৪"], ["খাবার", "يَا غُلَامُ سَمِّ اللَّهَ", "হে বালক, বিসমিল্লাহ বলো, ডান হাতে খাও, সামনে থেকে খাও।", "বুখারি ৫৩৭৬"], ["অপচয়", "مَا مَلَأَ آدَمِيٌّ وِعَاءً شَرًّا مِنْ بَطْنٍ", "মানুষ পেটের চেয়ে খারাপ কোনো পাত্র ভরে না।", "তিরমিজি ২৩৮০"], ["মিথ্যা", "إِنَّ الْكَذِبَ يَهْدِي إِلَى الْفُجُورِ", "মিথ্যা পাপের পথ দেখায়, পাপ জাহান্নামের পথ দেখায়।", "বুখারি ৬০৯৪"], ["আমানত", "لَا إِيمَانَ لِمَنْ لَا أَمَانَةَ لَهُ", "যার আমানতদারি নেই, তার ঈমান নেই।", "আহমাদ (সূত্র যাচাই প্রয়োজন)"], ["গীবত", "أَتَدْرُونَ مَا الْغِيبَةُ؟ ... ذِكْرُكَ أَخَاكَ بِمَا يَكْرَهُ", "রাসূল ﷺ জিজ্ঞেস করলেন, গীবত কী জানো? সাহাবিরা বললেন, আল্লাহ ও তাঁর রাসূলই ভালো জানেন। তিনি বললেন: তোমার ভাইয়ের অনুপস্থিতিতে এমন কথা বলা, যা সে অপছন্দ করে।", "মুসলিম ২৫৮৯"], ["রাগ", "لَيْسَ الشَّدِيدُ بِالصُّرَعَةِ", "আসল শক্তিশালী সে নয় যে কুস্তিতে জেতে — যে রাগের সময় নিজেকে সামলায়।", "বুখারি ৬১১৪"], ["মা", "فَالْزَمْهَا فَإِنَّ الْجَنَّةَ تَحْتَ رِجْلَيْهَا", "এক সাহাবি জিহাদে যেতে চাইলে রাসূল ﷺ জিজ্ঞেস করলেন, তোমার মা আছেন? তিনি বললেন, হ্যাঁ। রাসূল ﷺ বললেন: তাঁর সেবায় লেগে থাকো, কারণ জান্নাত তাঁর পায়ের কাছে।", "নাসায়ি ৩১০৪ (সনদ হাসান)"], ["সন্তান", "كُلُّكُمْ رَاعٍ", "তোমরা সবাই দায়িত্বশীল, প্রত্যেককে তার দায়িত্ব সম্পর্কে জিজ্ঞেস করা হবে।", "বুখারি ৮৯৩"]]};
/* [HADITH-MEMORISED-MIGRATION-V2] start */
(function(){try{if(localStorage.getItem('quranix_hadith_mem_v2'))return;var map={21:9,22:21,24:22,25:23,26:24,27:25,28:26,29:27,30:28,31:29,32:30,33:30,34:30,38:31};for(var q=1;q<=20;q++)map[q]=q;var mem=JSON.parse(localStorage.getItem('quranix_hadith_mem')||'{}');var out={};Object.keys(mem).forEach(function(k){var m=k.match(/^nawawi:(\d+)$/);if(!m){out[k]=mem[k];return;}var n=map[parseInt(m[1],10)+1];if(n)out['nawawi:'+(n-1)]=1;});localStorage.setItem('quranix_hadith_mem',JSON.stringify(out));localStorage.setItem('quranix_hadith_mem_v2','1');}catch(e){}})();
/* [HADITH-MEMORISED-MIGRATION-V2] end */
/* [HADITH-MEMORISED-MIGRATION-V3] start */
(function(){try{if(localStorage.getItem('quranix_hadith_mem_v3'))return;var map={1:1,2:2,3:3,4:1,5:4,6:5,7:2,8:1,9:6,10:7,13:8,14:2,15:9,16:10,18:2,19:4,20:11};var mem=JSON.parse(localStorage.getItem('quranix_hadith_mem')||'{}');var out={};Object.keys(mem).forEach(function(k){var m=k.match(/^qudsi:(\d+)$/);if(!m){out[k]=mem[k];return;}var n=map[parseInt(m[1],10)+1];if(n)out['qudsi:'+(n-1)]=1;});localStorage.setItem('quranix_hadith_mem',JSON.stringify(out));localStorage.setItem('quranix_hadith_mem_v3','1');}catch(e){}})();
/* [HADITH-MEMORISED-MIGRATION-V3] end */
function hadithAll(){var out=[];['nawawi','qudsi','short'].forEach(function(k){HADITH_DATA[k].forEach(function(h,i){out.push({pkg:k,idx:i,title:h[0],ar:h[1],bn:h[2],ref:h[3]});});});return out;}
function hadithToday(){var all=hadithAll();var d=new Date();return all[(d.getDate()-1)%all.length];}
// ===== আজকের হাদিস কার্ড: লুকানো/দেখানো + সংরক্ষণ, কপি, মুখস্থ =====
function hadithTodayHidden(){ try{ return localStorage.getItem('quranix_hide_today_hadith')==='1'; }catch(e){ return false; } }
function hadithTodaySetHidden(v){ try{ if(v) localStorage.setItem('quranix_hide_today_hadith','1'); else localStorage.removeItem('quranix_hide_today_hadith'); }catch(e){} }
function hadithTodayRestoreRow(onShow){
  var r=document.createElement('button'); r.type='button';
  r.style.cssText='display:flex;align-items:center;justify-content:space-between;width:100%;box-sizing:border-box;padding:8px 14px;margin:6px 0;border:1px dashed var(--qx-border-color,#b9d0c8);border-radius:12px;background:transparent;color:var(--qx-meta-color);font:inherit;font-size:var(--qx-fs-xs);cursor:pointer;text-align:start';
  r.innerHTML='<span>{{i_hadith}} আজকের হাদিস লুকানো আছে</span><b style="color:var(--qx-main-color)">দেখাও</b>';
  r.onclick=function(e){ e.stopPropagation(); onShow(); };
  return r;
}
function hadithTodayHideBtn(onHide){
  var x=document.createElement('button'); x.type='button'; x.className='icon-btn';
  x.title='লুকাও'; x.setAttribute('aria-label','আজকের হাদিস লুকাও'); x.textContent='{{close}}';
  x.onclick=function(e){ e.stopPropagation(); hadithTodaySetHidden(true); onHide(); };
  return x;
}
function hadithTodayTools(h){
  var key=h.pkg+':'+h.idx;
  var row=document.createElement('div');
  row.style.cssText='display:inline-flex;align-items:center;gap:2px';
  var memMap=function(){ try{ return JSON.parse(localStorage.getItem('quranix_hadith_mem')||'{}')||{}; }catch(e){ return {}; } };
  function mk(txt,title,fn){
    var b=document.createElement('button'); b.type='button'; b.className='icon-btn';
    b.title=title; b.setAttribute('aria-label',title); b.textContent=txt;
    b.onclick=function(e){ e.stopPropagation(); fn(b); };
    row.appendChild(b); return b;
  }
  mk(savedHas('hadith',key)?'{{star:f}}':'{{star}}','সংরক্ষণ',function(b){
    var on=savedToggle('hadith',key,{title:h.title,ar:h.ar,bn:h.bn,ref:h.ref});
    b.textContent=on?'{{star:f}}':'{{star}}'; hadithFx(b);
  });
  mk('{{content_copy}}','কপি',function(b){
    var text=h.ar+'\n\n'+h.bn+'\n— '+h.ref+' · '+h.title+' — Quranix';
    if(typeof copyText==='function') Promise.resolve(copyText(text,false)).then(function(ok){ if(ok) hadithCopiedFx(b,'{{content_copy}}'); });
    else if(navigator.clipboard){ navigator.clipboard.writeText(text); hadithCopiedFx(b,'{{content_copy}}'); }
  });
  mk(memMap()[key]?'{{psychology:f}}':'{{psychology}}','মুখস্থ',function(b){
    var m=memMap(); if(m[key]) delete m[key]; else m[key]=1;
    try{ localStorage.setItem('quranix_hadith_mem',JSON.stringify(m)); }catch(e){}
    b.textContent=m[key]?'{{psychology:f}}':'{{psychology}}'; hadithFx(b);
  });
  return row;
}
// গোল গ্রাফ: মোট হাদিস + মুখস্থ একসাথে (QX সংকলন কার্ডে)
function hadithRingHtml(total, done){
  var R=42, C=2*Math.PI*R, frac=total?Math.min(done/total,1):0;
  var bn=function(n){ return typeof toBn==='function' ? toBn(n) : n; };
  var arc = done>0 ? '<circle cx="48" cy="48" r="'+R+'" fill="none" stroke="var(--qx-main-color)" stroke-width="8" stroke-linecap="round" stroke-dasharray="'+(C*frac).toFixed(2)+' '+C.toFixed(2)+'" transform="rotate(-90 48 48)"/>' : '';
  return '<div role="img" aria-label="মুখস্থ '+bn(done)+'/'+bn(total)+'" style="position:relative;width:96px;height:96px;flex:none"><svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="'+R+'" fill="none" stroke="var(--qx-main-color)" stroke-opacity=".22" stroke-width="8"/>'+arc+'</svg><div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.2;text-align:center"><small style="font-size:11px;color:var(--qx-meta-color)">'+bn(total)+'টি হাদিস</small><b style="font-size:17px;color:var(--qx-main-color)">'+bn(done)+'/'+bn(total)+'</b><small style="font-size:11px;color:var(--qx-meta-color)">মুখস্থ</small></div></div>';
}
// ===== তাজবীদ রঙ: শুধু হাদিস কার্ডে, ⋯ মেনু থেকে চালু/বন্ধ =====
// কুরআনের তাজবীদ বোতাম (apps.js) হাদিসে লাগে না; হাদিসের নিজস্ব সেটিং এখানে।
var HADITH_TAJWEED_KEY = 'quranix_hadith_tajweed';
function hadithTajweedOn(){ try{ return localStorage.getItem(HADITH_TAJWEED_KEY)==='1'; }catch(e){ return false; } }
function hadithTajweedApply(root){
  var on = hadithTajweedOn() && typeof window.renderTajweed==='function';
  (root||document).querySelectorAll('.ayah.hadith-local .ar, .ayah.hadith-card .ar').forEach(function(el){
    var raw = el.dataset.raw || el.textContent; el.dataset.raw = raw;
    if(on) el.innerHTML = window.renderTajweed(raw); else el.textContent = raw;
  });
}
function hadithTajweedToggle(){
  try{ if(hadithTajweedOn()) localStorage.removeItem(HADITH_TAJWEED_KEY); else localStorage.setItem(HADITH_TAJWEED_KEY,'1'); }catch(e){}
  hadithTajweedApply(document);
}
function hadithTajweedLabel(){ return hadithTajweedOn() ? '{{palette}} তাজবীদ রঙ বন্ধ করুন' : '{{palette}} তাজবীদ রঙ চালু করুন'; }

// [CARD: Hadith of the Day] start
function buildHadithCard(){
  var h=hadithToday();
  var box=document.createElement('div');
  function paint(){
    box.innerHTML='';
    if(hadithTodayHidden()){
      box.className=''; box.onclick=null;
      box.appendChild(hadithTodayRestoreRow(function(){ hadithTodaySetHidden(false); paint(); }));
      return;
    }
    box.className='khatam-card';
    box.innerHTML='<div class="khatam-row"><b>{{i_hadith}} আজকের হাদিস</b><span>'+(h.pkg==='nawawi'?'৪০ হাদিস':h.pkg==='qudsi'?'হাদিসে কুদসি':'ছোট হাদিস')+'</span></div><div style="text-align:center"><div style="font-family:var(--qx-font-arabic);font-size:22px;color:var(--qx-main-color)">'+h.ar+'</div><div style="font-size:22px;line-height:1.7;margin:8px 0">'+h.bn+'</div><div class="hd-foot" style="display:flex;align-items:center;justify-content:space-between;gap:8px"><div class="trk-mini" style="flex:1;min-width:0;text-align:start">{{auto_stories}} '+h.ref+' · '+h.title+'</div></div></div><div class="khatam-row"><span style="color:var(--qx-main-color);font-weight:700">হাদিস প্যাকেজ দেখো {{chevron_right}}</span><span>৩টি প্যাকেজ · '+(hadithAll().length)+'টি হাদিস</span></div>';
    var head=box.querySelector('.khatam-row'); head.style.flexWrap='wrap'; head.style.rowGap='4px';
    var lbl=head.querySelector('span'); lbl.style.cssText='display:inline-flex;align-items:center;gap:8px';
    lbl.appendChild(hadithTodayHideBtn(paint));
    box.querySelector('.hd-foot').appendChild(hadithTodayTools(h));
    box.onclick=function(){ if(typeof setMode==='function') setMode('hadith'); };
  }
  paint();
  return box;
}
// [CARD: Hadith of the Day] end
/* ===== হাদিস বুকমার্ক (⭐ সংরক্ষণ থেকে আলাদা) =====
   বুকমার্ক = "এখানে থেমেছি, পরে ফিরব"। ⭐ সংরক্ষণ = প্রিয় হাদিসের সংগ্রহ। দুটো আলাদা স্টোরে থাকে।
   ৩ ধরনের বুকমার্ক: book (হাদিসের বই) · chapter (অধ্যায়) · hadith (একটা হাদিস)
   স্টোর: localStorage "quranix_hadith_bookmarks" = [ item, ... ] (নতুন আগে)
   item: {id, type, col, colName, chapter, chapterTitle, hid, title, ts}
   id:   book হলো "book|Bukhari" · chapter হলো "chapter|Bukhari|1" · hadith হলো "hadith|Bukhari|1" */
var HADITH_BM_KEY='quranix_hadith_bookmarks';
var HADITH_BM_TYPES={book:'হাদিসের বই',chapter:'অধ্যায়',hadith:'হাদিস'};
// শুধু উদাহরণ (সেভ হয় না): একই বইয়ের ৩ স্তর — বই, অধ্যায়, হাদিস
var HADITH_BM_EXAMPLE=[
  {type:'book',col:'Bukhari',colName:'সহিহ আল-বুখারি',title:'সহিহ আল-বুখারি'},
  {type:'chapter',col:'Bukhari',colName:'সহিহ আল-বুখারি',chapter:1,chapterTitle:'ওহীর সূচনা',title:'ওহীর সূচনা'},
  {type:'hadith',col:'Bukhari',colName:'সহিহ আল-বুখারি',chapter:1,chapterTitle:'ওহীর সূচনা',hid:1,title:'নিয়ত'}
];
function hadithBmId(type,col,chapter,hid){
  if(type==='book') return 'book|'+col;
  if(type==='chapter') return 'chapter|'+col+'|'+chapter;
  return 'hadith|'+col+'|'+hid;
}
function hadithBmLoad(){ try{ var a=JSON.parse(localStorage.getItem(HADITH_BM_KEY)||'[]'); return Array.isArray(a)?a:[]; }catch(e){ return []; } }
function hadithBmSave(a){ try{ localStorage.setItem(HADITH_BM_KEY,JSON.stringify(a)); }catch(e){} }
function hadithBmHas(id){ return hadithBmLoad().some(function(x){return x.id===id;}); }
// info = {type,col,colName,chapter,chapterTitle,hid,title} — true হলে বুকমার্ক যোগ হলো, false হলে সরলো
function hadithBmToggle(info){
  var id=hadithBmId(info.type,info.col,info.chapter,info.hid);
  var a=hadithBmLoad(), i=a.findIndex(function(x){return x.id===id;});
  if(i>=0) a.splice(i,1); else a.unshift(Object.assign({id:id,ts:Date.now()},info));
  hadithBmSave(a);
  return i<0;
}
function hadithBmList(type){ var a=hadithBmLoad(); return type?a.filter(function(x){return x.type===type;}):a; }

/* ===== হাদিস কার্ড: "পড়া হয়েছে" ট্র্যাকার (কী = কার্ডের key, যেমন hadith|কিতাব|নম্বর|অধ্যায়) ===== */
function hadithReadMap(){ try{ return JSON.parse(localStorage.getItem('quranix_hadith_read')||'{}')||{}; }catch(e){ return {}; } }
function hadithReadHas(key){ return !!hadithReadMap()[key]; }
function hadithReadToggle(key, info){
  var m=hadithReadMap();
  if(m[key]) delete m[key];
  else m[key]=Object.assign({ts:Date.now()}, info || {});
  try{ localStorage.setItem('quranix_hadith_read',JSON.stringify(m)); }catch(e){}
  return !!m[key];
}

// [CARD: Hadith/Ayah card] start
function buildHadithAyahCard(h){
  var ar=h.ar||h.arabic||'';
  var bn=(h.bn||h.text||h.translation||'').replace(/^\s*।+\s*/, '');
  var en=h.en||h.english||'';
  var hid=h.hadith_id||h.id||'';
  var narrator=h.narrator||'';
  var grade=h.grade||'';
  var chapterTitle=h._qxChapterTitle||'';
  var colName=h._colName||'';
  var label='হাদিস '+(hid?toBn(hid):'');
  if(colName) label=colName+' • '+label;
  var key='hadith|'+(h._colId||'')+'|'+hid;
  var ex=(typeof QX_HADITH!=='undefined' && QX_HADITH[(h._colId||'')+'|'+hid]) || {};
  var d=document.createElement('div');
  d.className='ayah hadith-card';
  d.dataset.key=key;

  var no=document.createElement('div'); no.className='no';
  var b=document.createElement('b'); b.textContent=chapterTitle? chapterTitle+' • '+('হাদিস '+(hid?toBn(hid):'')) : ('হাদিস '+(hid?toBn(hid):''));
  no.appendChild(b);

  var actions=document.createElement('div'); actions.className='actions';
  var menuItems=[];
  function addMenu(rank,lblFn,fn){ menuItems.push([lblFn,fn,null,rank]); }

  var st=document.createElement('button'); st.type='button'; st.className='star';
  st.setAttribute('aria-label','বুকমার্ক');
  try{
    var has=typeof savedHas==='function' ? savedHas('hadith',key) : false;
    st.textContent=has?'{{star:f}}':'{{star}}';
  }catch(e){ st.textContent='{{star}}'; }
  st.onclick=function(e){
    e.stopPropagation();
    try{
      var on=savedToggle('hadith',key,{book:colName,title:(chapterTitle?chapterTitle+' • ':'')+'হাদিস '+(hid?toBn(hid):''),ar:ar,bn:bn,ref:[narrator,grade].filter(Boolean).join(' • ')});
      st.textContent=on?'{{star:f}}':'{{star}}';
      hadithFx(st);
    }catch(err){}
  };

  var shareFn=async function(){
    var txt=label+'\n'+ar+'\n\n'+bn+'\n'+[narrator,grade].filter(Boolean).join(' • ')+'\n— Quranix';
    if(typeof shareTextOrCopy==='function'){ await shareTextOrCopy(txt,label,'শেয়ার করা যায়নি, টেক্সট কপি করা হয়েছে!'); }
    else if(navigator.share){ try{ await navigator.share({title:label,text:txt}); }catch(e){} }
    else if(navigator.clipboard){ try{ await navigator.clipboard.writeText(txt);  }catch(e){} }
  };
  var copyFn=async function(){
    var refLine=[narrator,grade].filter(Boolean).join(' • ');
    var txt=ar+'\n\n'+bn+(refLine?'\n'+refLine:'');
    if(typeof copyText==='function'){ var okc=await copyText(txt,false); if(okc) hadithCopiedFx(cp,'{{content_copy}}'); return; }
    try{ await navigator.clipboard.writeText(txt); hadithCopiedFx(cp,'{{content_copy}}'); }catch(e){}
  };
  var imageFn=function(){
    if(window.openAyahCard){ window.openAyahCard(label,ar,bn); }
    else { shareFn(); }
  };

  addMenu(10,function(){return '{{share}} শেয়ার করুন';},shareFn);
  addMenu(20,function(){return '{{image}} ছবি বানাও';},imageFn);
  addMenu(30,function(){return '{{content_copy}} কাস্টম কপি';},function(){
    window.qxCustomCopySheet({label:label,ar:ar,bn:bn,en:en,refText:[narrator,grade,chapterTitle].filter(Boolean).join(' • ')},'copy');
  });
  addMenu(40,function(){return 'অনুবাদ নির্বাচন';},function(){ window.qxOpenHadithDisplaySettings(); });
  addMenu(45,hadithTajweedLabel,hadithTajweedToggle);
  var toggleRead=function(){
    var on=hadithReadToggle(key,{title:'হাদিস '+(hid?toBn(hid):''),book:colName,ar:ar,bn:bn,en:en,ref:[narrator,grade,chapterTitle].filter(Boolean).join(' • ')});
    paintRead();
    hadithFx(rd);
  };
  addMenu(5,function(){return hadithReadHas(key)?'{{check_circle:f}} পড়া হয়নি চিহ্নিত':'{{check_circle}} পড়া হয়েছে চিহ্নিত';},toggleRead);

  menuItems.sort(function(a,b){return (a[3]||50)-(b[3]||50);});

  var more=document.createElement('button'); more.type='button'; more.className='more-btn'; more.setAttribute('aria-haspopup','menu'); more.setAttribute('aria-expanded','false'); more.title='আরও'; more.textContent='{{more_horiz}}';
  var menu=document.createElement('div'); menu.className='ayah-menu'; menu.setAttribute('role','menu');
  var closeMenu=function(restore){ menu.classList.remove('open','open-up','align-left'); more.setAttribute('aria-expanded','false'); if(restore) more.focus(); };
  more.onclick=function(e){
    e.stopPropagation();
    var wasOpen=menu.classList.contains('open');
    document.querySelectorAll('.ayah-menu.open').forEach(function(m){ m.classList.remove('open','open-up','align-left'); var tr=m.parentElement&&m.parentElement.querySelector('.more-btn'); if(tr) tr.setAttribute('aria-expanded','false'); });
    if(wasOpen) return;
    menu.innerHTML='';
    menuItems.forEach(function(it){
      var itBtn=document.createElement('button'); itBtn.type='button'; itBtn.setAttribute('role','menuitem'); itBtn.textContent=it[0]();
      itBtn.onclick=function(ev){ ev.stopPropagation(); closeMenu(false); it[1](); };
      menu.appendChild(itBtn);
    });
    menu.classList.add('open'); more.setAttribute('aria-expanded','true');
    var rect=more.getBoundingClientRect();
    if(rect.right>window.innerWidth-12) menu.classList.add('align-left');
    if(rect.bottom+Math.min(menu.scrollHeight,320)>window.innerHeight-12 && rect.top>window.innerHeight/2) menu.classList.add('open-up');
    var first=menu.querySelector('button'); if(first) first.focus();
  };
  more.addEventListener('keydown',function(e){ if(e.key==='ArrowDown' && !menu.classList.contains('open')){ e.preventDefault(); more.click(); } });
  menu.addEventListener('keydown',function(e){
    var items=Array.from(menu.querySelectorAll('button[role=menuitem]')); var idx=items.indexOf(document.activeElement);
    if(e.key==='Escape'){ e.preventDefault(); closeMenu(true); }
    else if(e.key==='ArrowDown' || e.key==='ArrowUp'){ e.preventDefault(); if(items.length) items[(idx + (e.key==='ArrowDown'?1:items.length-1))%items.length].focus(); }
    else if(e.key==='Home' || e.key==='End'){ e.preventDefault(); if(items.length) items[e.key==='Home'?0:items.length-1].focus(); }
  });

  // NO play button here
  // কার্ডের অ্যাকশন: পড়া হয়েছে · সংরক্ষণ (⭐) · কপি · শেয়ার · আরও
  var rd=document.createElement('button'); rd.type='button'; rd.className='more-btn hadith-read'; rd.setAttribute('aria-label','পড়া হয়েছে'); rd.title='পড়া হয়েছে';
  var paintRead=function(){ var on=hadithReadHas(key); rd.textContent=on?'{{check_circle:f}}':'{{check_circle}}'; rd.setAttribute('aria-pressed',on?'true':'false'); d.classList.toggle('read',on); };
  rd.onclick=function(e){ e.stopPropagation(); toggleRead(); };
  paintRead();
  var cp=document.createElement('button'); cp.type='button'; cp.className='more-btn'; cp.setAttribute('aria-label','কপি'); cp.title='কপি'; cp.textContent='{{content_copy}}';
  cp.onclick=function(e){ e.stopPropagation(); copyFn(); hadithFx(cp); };
  var bmInfo={type:'hadith',col:h._colId||'',colName:colName,chapter:h._qxChapterNo||'',chapterTitle:chapterTitle,hid:hid,title:label};
  var bmId=hadithBmId('hadith',bmInfo.col,bmInfo.chapter,hid);
  var bm=document.createElement('button'); bm.type='button'; bm.className='more-btn hadith-bm'; bm.setAttribute('aria-label','বুকমার্ক'); bm.title='বুকমার্ক';
  var paintBm=function(){ var on=hadithBmHas(bmId); bm.textContent=on?'{{bookmark:f}}':'{{bookmark}}'; bm.setAttribute('aria-pressed',on?'true':'false'); };
  bm.onclick=function(e){ e.stopPropagation(); var on=hadithBmToggle(bmInfo); paintBm(); hadithFx(bm); };
  paintBm();
  actions.appendChild(rd);
  actions.appendChild(st);
  actions.appendChild(bm);
  actions.appendChild(cp);
  actions.appendChild(more);
  actions.appendChild(menu);
  no.appendChild(actions);

  var arEl=document.createElement('div'); arEl.className='ar'; arEl.textContent=ar;
  var bnEl=document.createElement('div'); bnEl.className='bn'; bnEl.textContent=bn;
  var enEl=document.createElement('div'); enEl.className='en'; enEl.textContent=en;
  var ref=document.createElement('div'); ref.className='ref'; ref.style.cssText='font-size:var(--qx-fs-xs);color:var(--qx-meta-color);margin-top:6px';
  ref.textContent=[narrator,grade,chapterTitle].filter(Boolean).join(' • ');

  d.appendChild(no);
  if(ex.title){ var ttl=document.createElement('div'); ttl.className='hadith-title'; ttl.style.cssText='font-weight:700;color:var(--qx-main-color);margin:6px 0'; ttl.textContent=ex.title; d.appendChild(ttl); }
  if(ar) d.appendChild(arEl);
  d.appendChild(bnEl);
  if(en) d.appendChild(enEl);
  if(ref.textContent) d.appendChild(ref);
  window.qxApplyHadithDisplay(d, window.qxHadithDisplayOpts());
  hadithTajweedApply(d);
  if(ex.topics && ex.topics.length){ var tp=document.createElement('div'); tp.className='ref hadith-topics'; tp.style.cssText=ref.style.cssText; tp.textContent='বিষয়: '+ex.topics.join(', '); d.appendChild(tp); }

  return d;
}
// [CARD: Hadith/Ayah card] end

// [PAGE: Hadith Offline Collections list] start
function renderOfflineHadithCollections(appEl){
  var m={};try{m=JSON.parse(localStorage.getItem('quranix_content_packages')||'{}');}catch(e){}
  var keys=Object.keys(m).filter(function(k){return k.indexOf('hadith|')===0 && (m[k].status==='complete'||m[k].status==='incomplete'||m[k].status==='paused');});
  if(!keys.length)return;
  var wrap=document.createElement('div');wrap.className='hadith-pkg';
  wrap.innerHTML='<h3>অফলাইনে সংরক্ষিত হাদিসগ্রন্থ</h3><div class="sub">ডাউনলোড করা অধ্যায়গুলো ইন্টারনেট ছাড়াই পড়া যাবে</div>';
  keys.forEach(function(k){var item=m[k],id=k.split('|').slice(1).join('|'),c=(window.quranixHadithCollections||[]).find(function(x){return x.id===id;});if(!c)return;var b=document.createElement('button');b.className='dl-btn';b.style.margin='6px 6px 0 0';b.textContent=c.name+' · '+(item.status==='complete'?'সম্পূর্ণ':item.status==='paused'?'থামানো':'অসম্পূর্ণ');b.onclick=function(){if(item.status==='complete' && item.src==='local' && c.local && typeof openLocalHadithBook==='function') openLocalHadithBook(c.local); else openOfflineHadithCollection(c);};wrap.appendChild(b);});
  appEl.appendChild(wrap);
}
// [PAGE: Hadith Offline Collections list] end
// [PAGE: Hadith Offline Collection Detail] start
async function openOfflineHadithCollection(collection){
  if(typeof showOther==='function') showOther(collection.name); window.qxHadithView='sub';
  var appEl=document.getElementById('app'); appEl.innerHTML='';
  var back=document.createElement('button'); back.className='dl-btn ghost'; back.textContent='{{chevron_left}} হাদিস প্যাকেজ'; back.onclick=function(){ renderHadith(); }; appEl.appendChild(back);
  var search=document.createElement('input'); search.className='asma-search'; search.placeholder='হাদিস খুঁজুন...'; appEl.appendChild(search);
  var list=document.createElement('div'); appEl.appendChild(list);
  var rows=[];
  try{
    var hadithMeta=await window.quranixPackageStore.getHadithMeta(collection.id)||{};
    for(var i=1;i<=collection.chapters;i++){
      var chapter=await window.quranixPackageStore.getHadithChapter(collection.id,i);
      var chapterInfo=hadithMeta[collection.id==='Ibne-Mazah'?String(i-1):String(i)]||{};
      if(Array.isArray(chapter)) chapter.forEach(function(h){
        var copy=Object.assign({},h);
        copy._qxChapterTitle=chapterInfo.title||'';
        copy._colId=collection.id;
        copy._colName=collection.name;
        copy._qxChapterNo=i;
        rows.push(copy);
      });
    }
  }catch(e){}
  function draw(q){
    list.innerHTML='';
    var term=(q||'').toLowerCase();
    rows.forEach(function(h){
      var ar=h.ar||h.arabic||'',bn=h.bn||h.text||h.translation||'',narrator=h.narrator||'',grade=h.grade||'',chapterTitle=h._qxChapterTitle||'';
      var hay=(ar+' '+bn+' '+narrator+' '+grade+' '+chapterTitle).toLowerCase();
      if(term&&hay.indexOf(term)<0) return;
      var card=buildHadithAyahCard(h);
      list.appendChild(card);
    });
    if(!list.children.length) list.textContent='এই অনুসন্ধানে কোনো হাদিস পাওয়া যায়নি।';
  }
  search.oninput=function(){ draw(search.value); };
  draw('');
}
// [PAGE: Hadith Offline Collection Detail] end
// ===== হেডারের সার্চ আইকন দিয়ে খোলে এমন সার্চ বক্স + হাদিস পেজের ব্যাক =====
// হেডারের সার্চ আইকন এই পপআপ খোলে (পেজে আলাদা সার্চ বক্স নেই)।
// QX হাদিস (বিষয়, আরবি, অনুবাদ, সূত্র) আর ৬ গ্রন্থের নাম ও অধ্যায়ের নামে খোঁজে।
window.qxOpenHadithSearch = function(){
  if(document.getElementById('qxHadithSearchOv')) return;
  var ov=document.createElement('div'); ov.className='ac-ov'; ov.id='qxHadithSearchOv'; ov.style.zIndex='130';
  var box=document.createElement('div'); box.className='ac-box';
  box.innerHTML='<div class="ac-head"><span>{{search}} হাদিস খুঁজুন</span><button type="button" id="hsX" aria-label="বন্ধ করুন">{{close}}</button></div>'
    +'<input type="search" id="hsIn" class="qx-page-header-search" placeholder="বিষয়, অনুবাদ, সূত্র বা অধ্যায়ের নাম…" autocomplete="off" aria-label="হাদিস খুঁজুন">'
    +'<div id="hsOut" style="margin-top:12px;max-height:55vh;overflow-y:auto"></div>';
  ov.appendChild(box); document.body.appendChild(ov);
  var input=box.querySelector('#hsIn'), out=box.querySelector('#hsOut');
  var close=function(){ ov.remove(); };
  box.querySelector('#hsX').onclick=close;
  ov.onclick=function(e){ if(e.target===ov) close(); };
  ov.addEventListener('keydown',function(e){ if(e.key==='Escape') close(); });
  var all=hadithAll(), chapterRows=null;
  var esc=function(t){ return String(t).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  var sub='font-size:var(--qx-fs-xs);color:var(--qx-meta-color);margin-top:4px';
  var row=function(html,fn){
    var d=document.createElement('div');
    d.style.cssText='padding:10px 12px;border:1px solid var(--qx-border);border-radius:12px;margin-bottom:8px;cursor:pointer;background:var(--qx-card-bg)';
    d.innerHTML=html; d.onclick=function(){ close(); fn(); }; return d;
  };
  var head=function(t){
    var h=document.createElement('div');
    h.style.cssText='font-weight:700;font-size:var(--qx-fs-sm);color:var(--qx-main-color);margin:10px 2px 6px';
    h.textContent=t; return h;
  };
  var note=function(t){ var n=document.createElement('div'); n.className='note'; n.textContent=t; out.appendChild(n); };
  function render(){
    var q=input.value.trim().toLocaleLowerCase();
    out.innerHTML='';
    if(!q){ note('কিছু লিখুন, যেমন: নিয়ত, ধৈর্য, ওযু'); return; }
    var qx=all.filter(function(h){ return (h.title+' '+h.bn+' '+h.ref+' '+h.ar).toLocaleLowerCase().indexOf(q)>=0; }).slice(0,20);
    var books=HADITH_LOCAL_BOOKS.filter(function(b){ return (b.name+' '+b.en).toLocaleLowerCase().indexOf(q)>=0; });
    var chs=[];
    if(chapterRows) chapterRows.forEach(function(r){
      if(chs.length<30 && ((r.ch.name_bn||'')+' '+(r.ch.name_en||'')).toLocaleLowerCase().indexOf(q)>=0) chs.push(r);
    });
    if(qx.length){
      out.appendChild(head('QX হাদিস'));
      qx.forEach(function(h){
        out.appendChild(row('<b>'+esc(h.title)+'</b><div style="margin-top:4px">'+esc(h.bn.length>90?h.bn.slice(0,90)+'…':h.bn)+'</div><div style="'+sub+'">'+esc(h.ref)+'</div>',
          function(){ openHadithDetail(h.pkg,h.idx); }));
      });
    }
    if(books.length||chs.length){
      out.appendChild(head('গ্রন্থ ও অধ্যায়'));
      books.forEach(function(b){ out.appendChild(row('<b>'+esc(b.name)+'</b>',function(){ openLocalHadithBook(b.id); })); });
      chs.forEach(function(r){
        var num=typeof toBn==='function'?toBn(r.ch.id):r.ch.id;
        out.appendChild(row('<b>'+esc(r.book.name)+' · '+esc(num)+'. '+esc(r.ch.name_bn||r.ch.name_en||'')+'</b>'+(r.ch.name_en?'<div style="'+sub+'">'+esc(r.ch.name_en)+'</div>':''),
          function(){ openLocalHadithChapter(r.book.id,r.ch.id); }));
      });
    }
    if(!qx.length && !books.length && !chs.length) note(chapterRows ? 'কোনো ফলাফল পাওয়া যায়নি।' : 'খোঁজা হচ্ছে…');
  }
  Promise.all(HADITH_LOCAL_BOOKS.map(function(b){
    return loadLocalHadithChapters(b.id).then(function(list){ return list.map(function(ch){ return {book:b,ch:ch}; }); }).catch(function(){ return []; });
  })).then(function(parts){ chapterRows=[].concat.apply([],parts); render(); });
  var timer=null;
  input.addEventListener('input',function(){ clearTimeout(timer); timer=setTimeout(render,120); });
  render(); setTimeout(function(){ input.focus(); },60);
};
window.qxHadithView = 'main';
window.qxHadithCtx = {};
// apps.js-এর handleBackNavigation এটা ডাকে: হাদিসের ভিতরের পেজ থেকে এক ধাপ পিছনে যায়; সামলালে true।
window.qxHadithBack = function(){
  var v = window.qxHadithView;
  if(v === 'chapter' && window.qxHadithCtx.bookId){ openLocalHadithBook(window.qxHadithCtx.bookId); return true; }
  if(v && v !== 'main'){ renderHadith(); return true; }
  return false;
};
// [PAGE: Hadith] start
function renderHadith(){
  if(typeof showOther==='function') showOther('{{i_hadith}} হাদিস প্যাকেজ'); window.qxHadithView='main';
  const appEl = document.getElementById('app');

  const headerBar = document.createElement('div');
  headerBar.className = 'qx-page-headerbar qx-hadith-headerbar';
  const categoryNav = document.createElement('div');
  categoryNav.className = 'qx-page-header-categories';
  categoryNav.setAttribute('aria-label', 'হাদিসের বিভাগ');
  headerBar.appendChild(categoryNav);
  appEl.appendChild(headerBar);

  let activeCategory = '*';
  const categoryButtons = [];
  function addCategory(key, label){
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'qx-page-category' + (key === activeCategory ? ' on' : '');
    button.textContent = label;
    button.setAttribute('aria-pressed', key === activeCategory ? 'true' : 'false');
    button.onclick = function(){
      activeCategory = key;
      categoryButtons.forEach(function(entry){
        const on = entry.key === key;
        entry.button.classList.toggle('on', on);
        entry.button.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      applyHadithFilter();
    };
    categoryNav.appendChild(button);
    categoryButtons.push({key:key,button:button});
  }
  addCategory('*', 'সব');
  addCategory('books', 'কুতুবুস সিত্তাহ');
  addCategory('qx', 'QX সংকলন');

  const today = hadithToday();
  const todayCard = document.createElement('div');
  todayCard.dataset.hadithCategory = 'today';
  todayCard.dataset.hadithSearchItem = 'true';
  function paintToday(){
    todayCard.innerHTML = '';
    if(hadithTodayHidden()){
      todayCard.className = ''; todayCard.onclick = null;
      todayCard.appendChild(hadithTodayRestoreRow(function(){ hadithTodaySetHidden(false); paintToday(); applyHadithFilter(); }));
      return;
    }
    todayCard.className = 'hadith-pkg';
    todayCard.innerHTML = '<h3 style="display:flex;align-items:center;justify-content:space-between"><span>{{i_hadith}} আজকের হাদিস</span></h3><div class="ar" style="font-family:var(--qx-font-arabic);font-size:22px;direction:rtl;text-align:right;color:var(--qx-main-color)">'+today.ar+'</div><div style="font-size:22px;line-height:1.7;margin:8px 0">'+today.bn+'</div><div class="hd-foot" style="display:flex;align-items:center;justify-content:space-between;gap:8px"><div class="ref" style="flex:1;min-width:0;font-size:var(--qx-fs-xs);color:var(--qx-meta-color)">{{auto_stories}} '+today.ref+' · '+today.title+'</div></div>';
    todayCard.querySelector('h3').appendChild(hadithTodayHideBtn(function(){ paintToday(); applyHadithFilter(); }));
    todayCard.querySelector('.hd-foot').appendChild(hadithTodayTools(today));
    todayCard.onclick = function(){ openHadithDetail(today.pkg,today.idx); };
  }
  paintToday();
  appEl.appendChild(todayCard);

  const bookSection = document.createElement('section');
  bookSection.className = 'qx-hadith-category-section';
  bookSection.dataset.hadithSection = 'books';
  if(typeof HADITH_LOCAL_BOOKS !== 'undefined' && typeof renderLocalHadithBooks === 'function'){
    const topTitle = document.createElement('div');
    topTitle.className = 'home-section-title';
    topTitle.style.marginTop = '8px';
    topTitle.textContent = 'কুতুবুস সিত্তাহ · ৬টি হাদিসগ্রন্থ';
    bookSection.appendChild(topTitle);
    const topGrid = document.createElement('div');
    topGrid.className = 'hadith-books-grid';
    topGrid.style.cssText = 'padding:12px 0;width:100%;box-sizing:border-box'; // কার্ড পুরো চওড়া, দুই পাশ থেকে চাপা নয়
    HADITH_LOCAL_BOOKS.forEach(function(b){
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'hadith-book-card';
      card.dataset.hadithCategory = 'books';
      card.dataset.hadithSearchItem = 'true';
      card.setAttribute('aria-label',b.name+' · '+hadithShownChapterCount(b)+' অধ্যায়');
      card.innerHTML = '<span class="t-ic" style="display:grid;place-items:center;width:38px;height:38px;margin:0 auto 9px;border-radius:12px;background:var(--qx-main-soft);color:var(--qx-main-color)">{{menu_book}}</span><b>'+b.name+'</b><small>'+toBn(hadithShownChapterCount(b))+' অধ্যায়</small>';
      card.onclick = function(){ if(typeof openLocalHadithBook === 'function') openLocalHadithBook(b.id); else if(typeof renderLocalHadithBooks === 'function') renderLocalHadithBooks(); };
      topGrid.appendChild(card);
    });
    bookSection.appendChild(topGrid);
  }
  appEl.appendChild(bookSection);

  const qxSection = document.createElement('section');
  qxSection.className = 'qx-hadith-category-section';
  qxSection.dataset.hadithSection = 'qx';
  const qxTitle = document.createElement('div');
  qxTitle.className = 'home-section-title';
  qxTitle.style.marginTop = '20px';
  qxTitle.textContent = 'QX হাদিস সংকলন';
  qxSection.appendChild(qxTitle);

  const packages = [
    {k:'nawawi',icon:'{{menu_book}}',name:'৪০ হাদিস (ইমাম নববী)',desc:'ইমাম নববীর সংকলন থেকে সোর্স-যাচাইকৃত নির্বাচিত হাদিস',count:HADITH_DATA.nawawi.length},
    {k:'qudsi',icon:'{{auto_awesome}}',name:'হাদিসে কুদসি',desc:'আল্লাহর কথা, রাসূল ﷺ-এর ভাষায় — হাদিস কুদসি থেকে সোর্স-যাচাইকৃত',count:HADITH_DATA.qudsi.length},
    {k:'short',icon:'{{lightbulb}}',name:'ছোট হাদিস — দৈনন্দিন জীবন',desc:'ছোট ছোট হাদিস, মুখস্থ করা সহজ — প্রতিদিন ১টা',count:HADITH_DATA.short.length}
  ];
  packages.forEach(function(pk){
    let mem = {};
    try{ mem = JSON.parse(localStorage.getItem('quranix_hadith_mem') || '{}'); }catch(e){}
    let done = 0;
    for(let i=0;i<pk.count;i++){ if(mem[pk.k+':'+i]) done++; }
    const card = document.createElement('div');
    card.className = 'hadith-pkg';
    card.dataset.hadithCategory = 'qx';
    card.dataset.hadithSearchItem = 'true';
    card.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px"><div style="flex:1;min-width:0"><h3>'+pk.icon+' '+pk.name+'</h3><div class="sub">'+pk.desc+'</div></div>'+hadithRingHtml(pk.count,done)+'</div>';
    card.onclick = function(){ renderHadithList(pk.k,pk.name); };
    qxSection.appendChild(card);
  });
  appEl.appendChild(qxSection);

  function applyHadithFilter(){
    appEl.querySelectorAll('[data-hadith-search-item="true"]').forEach(function(item){
      item.hidden = !(activeCategory === '*' || item.dataset.hadithCategory === activeCategory);
    });
    todayCard.hidden = activeCategory !== '*' && activeCategory !== 'today';
    bookSection.hidden = activeCategory !== '*' && activeCategory !== 'books';
    qxSection.hidden = activeCategory !== '*' && activeCategory !== 'qx';
  }
  applyHadithFilter();
}
// [PAGE: Hadith] end

// [PAGE: Hadith List] start
function renderHadithList(pkgKey,pkgName){
  if(typeof showOther==='function') showOther('{{i_hadith}} '+pkgName); window.qxHadithView='list';
  const appEl = document.getElementById('app');
  var list=document.createElement('div'); appEl.appendChild(list);
  HADITH_DATA[pkgKey].forEach(function(h,i){
    var card=hadithQxCard(pkgKey,i,pkgName);
    if(card) list.appendChild(card);
  });
}
// [PAGE: Hadith List] end
// [PAGE: Hadith Detail] start
function openHadithDetail(pkgKey,idx){var h=HADITH_DATA[pkgKey][idx];var mem={};try{mem=JSON.parse(localStorage.getItem('quranix_hadith_mem')||'{}');}catch(e){}var key=pkgKey+':'+idx;var ov=document.createElement('div');ov.className='ac-ov';ov.style.zIndex='130';var box=document.createElement('div');box.className='ac-box';box.innerHTML='<div class="ac-head"><span>{{i_hadith}} '+(pkgKey==='nawawi'?'৪০ হাদিস':pkgKey==='qudsi'?'হাদিসে কুদসি':'ছোট হাদিস')+' · '+(typeof toBn==='function'?toBn(idx+1):idx+1)+'</span><button id="hX">{{close}}</button></div><div class="ar" style="font-family:var(--qx-font-arabic);font-size:26px;direction:rtl;text-align:center;color:var(--qx-main-color);line-height:1.9;background:var(--qx-main-soft);border-radius:16px;padding:20px 14px">'+h[1]+'</div><div style="display:flex;align-items:center;gap:10px;margin:16px 6px;color:var(--qx-main-color);opacity:.45"><span style="flex:1;height:1px;background:currentColor"></span><span style="width:7px;height:7px;background:currentColor;transform:rotate(45deg)"></span><span style="flex:1;height:1px;background:currentColor"></span></div><div style="font-size:20px;line-height:1.85;margin:0 2px 12px">'+h[2]+'</div><div class="trk-mini" style="margin-bottom:14px">{{auto_stories}} '+h[3]+' · '+h[0]+'</div><div class="ac-row ac-hadith-actions"><button class="ac-btn ghost" id="hSave">'+(savedHas('hadith',key)?'{{star:f}} সংরক্ষিত':'{{star}} সংরক্ষণ')+'</button><button class="ac-btn ghost" id="hMem">'+(mem[key]?'{{psychology:f}} মুখস্থ':'{{psychology}} মুখস্থ')+'</button><button class="ac-btn" id="hShare">{{share}} শেয়ার</button></div><div style="display:flex;align-items:center;justify-content:center;gap:22px;margin-top:14px"><button type="button" id="hPrev" aria-label="আগের হাদিস" style="width:46px;height:46px;border-radius:50%;border:1px solid var(--qx-border,#b9d0c8);background:transparent;color:var(--qx-main-color);display:grid;place-items:center;cursor:pointer;padding:0">{{chevron_left}}</button><span style="font-weight:700;min-width:64px;text-align:center">'+(typeof toBn==='function'?toBn(idx+1):idx+1)+' / '+(typeof toBn==='function'?toBn(HADITH_DATA[pkgKey].length):HADITH_DATA[pkgKey].length)+'</span><button type="button" id="hNext" aria-label="পরের হাদিস" style="width:46px;height:46px;border-radius:50%;border:1px solid var(--qx-border,#b9d0c8);background:transparent;color:var(--qx-main-color);display:grid;place-items:center;cursor:pointer;padding:0">{{chevron_right}}</button></div>';ov.appendChild(box);document.body.appendChild(ov);var close=function(){ov.remove();if(typeof mode!=='undefined'&&mode==='hadith'){};};box.querySelector('#hX').onclick=close;ov.onclick=function(e){if(e.target===ov)close();};box.querySelector('#hSave').onclick=function(){var on=savedToggle('hadith',key,{title:h[0],ar:h[1],bn:h[2],ref:h[3]});this.textContent=on?'{{star:f}} সংরক্ষিত':'{{star}} সংরক্ষণ';hadithFx(this);};
box.querySelector('#hMem').onclick=function(){if(mem[key])delete mem[key];else mem[key]=1;localStorage.setItem('quranix_hadith_mem',JSON.stringify(mem));this.textContent=mem[key]?'{{psychology:f}} মুখস্থ':'{{psychology}} মুখস্থ';hadithFx(this);};box.querySelector('#hShare').onclick=async function(){var text=''+h[0]+'\n'+h[1]+'\n'+h[2]+'\n'+h[3]+'\n— Quranix · হাদিস প্যাকেজ';await shareTextOrCopy(text,h[0],'শেয়ার করা যায়নি, টেক্সট কপি করা হয়েছে!');};box.querySelector('#hPrev').onclick=function(){ov.remove();openHadithDetail(pkgKey,(idx+HADITH_DATA[pkgKey].length-1)%HADITH_DATA[pkgKey].length);};box.querySelector('#hNext').onclick=function(){ov.remove();openHadithDetail(pkgKey,(idx+1)%HADITH_DATA[pkgKey].length);};}
// [PAGE: Hadith Detail] end
window.renderHadith=renderHadith;
window.hadithBm={has:hadithBmHas,toggle:hadithBmToggle,list:hadithBmList,id:hadithBmId,TYPES:HADITH_BM_TYPES,EXAMPLE:HADITH_BM_EXAMPLE};window.buildHadithAyahCard=buildHadithAyahCard;window.openOfflineHadithCollection=openOfflineHadithCollection;window.buildHadithCard=buildHadithCard;window.openHadithDetail=openHadithDetail;window.renderHadithList=renderHadithList;

// Custom copy sheet: kon kon ongsho copy/share hobe seta choice, last choice mone rakhe
var HADITH_COPY_KEY = 'qx_hadith_copy_opts';
function hadithCopyOpts(){
  var def = {ar:true, bn:true, en:false, ref:true, title:true};
  try{
    var o = JSON.parse(localStorage.getItem(HADITH_COPY_KEY)||'null');
    if(o && typeof o==='object'){ for(var k in def){ if(typeof o[k]==='boolean') def[k]=o[k]; } }
  }catch(e){}
  return def;
}
function hadithCopyBuild(d, o){
  var parts = [];
  if(o.title) parts.push('['+d.label+']');
  if(o.ar && d.ar) parts.push(d.ar);
  if(o.bn && d.bn) parts.push(d.bn);
  if(o.en && d.en) parts.push(d.en);
  var text = parts.join('\n\n');
  if(o.ref) text += (text?'\n':'') + '\u2014 ' + d.refText + ' \u2014 Quranix';
  return text;
}
function hadithCopySheet(d){
  var old = document.getElementById('hadithCopySheet'); if(old) old.remove();
  var opts = hadithCopyOpts();
  var ov = document.createElement('div'); ov.id='hadithCopySheet';
  ov.className='qx-custom-copy-overlay';
  var box = document.createElement('div');
  box.className='qx-custom-copy-box';
  box.onclick = function(e){ e.stopPropagation(); };
  var ttl = document.createElement('div'); ttl.className='qx-custom-copy-title'; ttl.textContent='\u0995\u09be\u09b8\u09cd\u099f\u09ae \u0995\u09aa\u09bf';
  box.appendChild(ttl);
  var fields = [['title','\u09b6\u09bf\u09b0\u09cb\u09a8\u09be\u09ae (\u09a8\u09be\u09ae \u0993 \u09a8\u09ae\u09cd\u09ac\u09b0)'],['ar','\u0986\u09b0\u09ac\u09bf'],['bn','\u09ac\u09be\u0982\u09b2\u09be \u0985\u09a8\u09c1\u09ac\u09be\u09a6'],['en','\u0987\u0982\u09b0\u09c7\u099c\u09bf \u0985\u09a8\u09c1\u09ac\u09be\u09a6'],['ref','\u09b8\u09c2\u09a4\u09cd\u09b0']];
  fields.forEach(function(f){
    if(f[0]==='en' && !d.en) return;
    var row = document.createElement('label'); row.className='qx-custom-copy-row';
    var cb = document.createElement('input'); cb.type='checkbox'; cb.checked = !!opts[f[0]];
    cb.onchange = function(){ opts[f[0]] = cb.checked; try{ localStorage.setItem(HADITH_COPY_KEY, JSON.stringify(opts)); }catch(e){} };
    var sp = document.createElement('span'); sp.textContent = f[1];
    row.appendChild(cb); row.appendChild(sp); box.appendChild(row);
  });
  var btns = document.createElement('div'); btns.className='qx-custom-copy-actions';
  var mk = function(txt, fn, primary){ var b=document.createElement('button'); b.type='button'; b.className='qx-custom-copy-action'+(primary?' primary':''); b.textContent=txt; b.onclick=fn; return b; };
  var close = function(){ ov.remove(); };
  var hasAny = function(){ return opts.title||opts.ar||opts.bn||opts.en||opts.ref; };
  var warn = function(){ hadithShakeFx(box); };
  btns.appendChild(mk('\u0995\u09aa\u09bf', function(ev){
    if(!hasAny()){ warn(); return; }
    var btnEl = ev.currentTarget, btnTxt = btnEl.textContent;
    var text = hadithCopyBuild(d, opts);
    if(typeof copyText==='function') copyText(text, false);
    else if(navigator.clipboard){ navigator.clipboard.writeText(text);  }
    hadithCopiedFx(btnEl, btnTxt, 700); setTimeout(close, 700);
  }, true));
  btns.appendChild(mk('\u09b6\u09c7\u09af\u09bc\u09be\u09b0', async function(){
    if(!hasAny()){ warn(); return; }
    var text = hadithCopyBuild(d, opts);
    close();
    if(typeof shareTextOrCopy==='function') await shareTextOrCopy(text, d.label, '\u09b6\u09c7\u09af\u09bc\u09be\u09b0 \u0995\u09b0\u09be \u09af\u09be\u09af\u09bc\u09a8\u09bf, \u0995\u09aa\u09bf \u0995\u09b0\u09be \u09b9\u09af\u09bc\u09c7\u099b\u09c7!');
    else if(navigator.share){ try{ await navigator.share({title:d.label, text:text}); }catch(e){} }
  }));
  box.appendChild(btns);
  ov.appendChild(box);
  ov.onclick = close;
  document.body.appendChild(ov);
}

// Ayat style e hadith card - play, hifz, pic banao, tafseer bad
// o (optional): ছোট সংকলনের কার্ডের জন্য override — label, bookName, chapterName, title, refLine, refText, key, readKey, memKey
function hadithLocalCard(book, chapterNo, h, chapterTitle, o){
  o = o || {};
  var hid = h.hadithnumber || h.arabicnumber || h.id || 0;
  var label = o.label || ('হাদিস ' + (typeof toBn==='function' ? toBn(hid) : hid));
  var ar = h.ar || h.arabic || '';
  var bn = h.bn || h.text || h.translation || '';
  var en = h.en || '';
  var bookInfo = (typeof HADITH_LOCAL_BOOKS!=='undefined' ? HADITH_LOCAL_BOOKS.find(function(item){return item.id===book;}) : null);
  var bookName = o.bookName || (bookInfo ? bookInfo.name : book);
  var chapterName = o.chapterName!==undefined ? o.chapterName : (chapterTitle || ('অধ্যায় ' + (typeof toBn==='function' ? toBn(chapterNo) : chapterNo)));
  var refText = o.refText || (bookName + ' - ' + chapterName + ' - ' + label);

  // QX_HADITH theke extra title/topics thakle nibo
  var extra = null;
  try{
    if(typeof QX_HADITH!=='undefined'){
      var k1 = (book.charAt(0).toUpperCase()+book.slice(1).toLowerCase())+'|'+hid;
      var k2 = book+'|'+hid;
      var k3 = book.charAt(0).toUpperCase()+book.slice(1)+'|'+hid;
      extra = QX_HADITH[k1] || QX_HADITH[k2] || QX_HADITH[k3] || null;
    }
  }catch(e){}

  var d = document.createElement('div');
  d.className = 'ayah hadith-local';
  d.tabIndex = -1;
  d.setAttribute('aria-label', label + '। হাদিসের বিষয়বস্তু');
  d.dataset.key = o.key || (book + ':' + chapterNo + ':' + hid);

  var no = document.createElement('div');
  no.className = 'no';
  var l = document.createElement('span');
  l.className = 'ayah-number';
  l.textContent = label;
  no.appendChild(l);

  var actions = document.createElement('div');
  actions.className = 'ayah-actions';
  var menuItems = [];
  var addMenu = function(rank, lbl, fn, cond){ var it=[lbl, fn, cond]; it.rank=rank; menuItems.push(it); };

  var copyBtn = document.createElement('button');
  copyBtn.className = 'icon-btn';
  copyBtn.title = 'হাদিস কপি করুন';
  copyBtn.textContent = '{{content_copy}}';
  copyBtn.onclick = function(){
    var text = '['+label+']\n'+ar+'\n\n'+bn+(en?'\n\n'+en:'')+'\n— '+refText+' — Quranix';
    if(typeof copyText==='function') Promise.resolve(copyText(text, false)).then(function(ok){ if(ok) hadithCopiedFx(copyBtn,'{{content_copy}}'); });
    else if(navigator.clipboard){ navigator.clipboard.writeText(text); hadithCopiedFx(copyBtn,'{{content_copy}}'); }
  };

  var shareBtn = document.createElement('button');
  shareBtn.type='button';
  shareBtn.className='icon-btn';
  shareBtn.title='হাদিস শেয়ার করুন';
  shareBtn.textContent='{{share}}';
  shareBtn.onclick = async function(){
    var text = '['+label+']\n'+ar+'\n\n'+bn+(en?'\n\n'+en:'')+'\n— '+refText+' — Quranix';
    if(typeof shareTextOrCopy==='function') await shareTextOrCopy(text, label, 'শেয়ার করা যায়নি, কপি করা হয়েছে!');
    else if(navigator.share){ try{ await navigator.share({title:label, text:text}); }catch(e){} }
  };

  var st = document.createElement('button');
  st.type='button';
  st.className='star';
  st.setAttribute('aria-label','সংরক্ষিত হাদিস');
  var key = o.key || ('hadith:'+book+':'+chapterNo+':'+hid);
  var readKey = o.readKey || ('hadith|local-'+book+'|'+chapterNo+'|'+hid);
  try{ if(typeof hadithReadHas==='function' && hadithReadHas(readKey)) d.classList.add('read'); }catch(e){}
  try{ st.textContent = (typeof savedHas==='function' && savedHas('hadith', key)) ? '{{star:f}}' : '{{star}}'; }catch(e){ st.textContent='{{star}}'; }
  st.onclick = function(){
    try{
      var on = savedToggle('hadith', key, {title:(o.title||label), ar:ar, bn:bn, en:en, ref:(o.refLine!==undefined ? o.refLine : refText), book:book, chapter:chapterNo, hid:hid});
      st.textContent = on ? '{{star:f}}' : '{{star}}';
      hadithFx(st);
    }catch(err){}
  };

  // Menu - NO play, NO hifz, NO pic banao, NO tafseer
  addMenu(5, function(){
    return (typeof hadithReadHas==='function' && hadithReadHas(readKey))
      ? '{{check_circle:f}} পড়া হয়নি'
      : '{{check_circle}} পড়া হয়েছে';
  }, function(){
    if(typeof hadithReadToggle!=='function') return;
    var on=hadithReadToggle(readKey,{title:label,book:bookName,ar:ar,bn:bn,en:en,ref:refText});
    d.classList.toggle('read', on); hadithFx(typeof more!=='undefined' ? more : null);
  });
  // মুখস্থ চিহ্ন (শুধু ছোট সংকলনে; পুরনো 'quranix_hadith_mem' store-ই ব্যবহার হয়)
  var memMap = function(){ try{ return JSON.parse(localStorage.getItem('quranix_hadith_mem')||'{}')||{}; }catch(e){ return {}; } };
  var memText = function(){ return [o.refLine||'', o.title||'', memMap()[o.memKey] ? 'মুখস্থ' : ''].filter(Boolean).join(' · '); };
  if(o.memKey){
    addMenu(6, function(){
      return memMap()[o.memKey] ? '{{psychology:f}} মুখস্থ নয় চিহ্নিত' : '{{psychology}} মুখস্থ চিহ্নিত';
    }, function(){
      var m = memMap();
      if(m[o.memKey]) delete m[o.memKey]; else m[o.memKey] = 1;
      try{ localStorage.setItem('quranix_hadith_mem', JSON.stringify(m)); }catch(e){}
      ref.textContent = memText();
      hadithFx(ref);
    });
  }
  // অনুবাদ সেটিংস: quran.js-এর বিদ্যমান সেটিংস sheet (qx_hadith_display_opts), সব হাদিস কার্ডে এক
  addMenu(8, function(){ return '{{translate}} অনুবাদ নির্বাচন'; }, function(){
    if(typeof window.qxOpenHadithDisplaySettings==='function') window.qxOpenHadithDisplaySettings();
  });
  addMenu(9, hadithTajweedLabel, hadithTajweedToggle);
  addMenu(10, function(){return '{{content_copy}} কাস্টম কপি';}, function(){
    hadithCopySheet({label:label, ar:ar, bn:bn, en:(h.en||''), refText:refText});
  });

  // Quick row: ONLY saved, copy, share
  actions.appendChild(st);
  actions.appendChild(copyBtn);
  actions.appendChild(shareBtn);

  menuItems.sort(function(a,b){return (a.rank==null?50:a.rank)-(b.rank==null?50:b.rank);});
  if(menuItems.length){
    var more=document.createElement('button'); more.type='button'; more.className='more-btn'; more.title='আরও'; more.textContent='{{more_horiz}}';
    more.setAttribute('aria-haspopup','menu'); more.setAttribute('aria-expanded','false');
    var menu=document.createElement('div'); menu.className='ayah-menu'; menu.setAttribute('role','menu');
    var closeMenu=function(restore){ menu.classList.remove('open','open-up','align-left'); more.setAttribute('aria-expanded','false'); if(restore) more.focus(); };
    more.onclick=function(e){
      e.stopPropagation();
      var wasOpen=menu.classList.contains('open');
      document.querySelectorAll('.ayah-menu.open').forEach(function(m){ m.classList.remove('open','open-up','align-left'); var tr=m.parentElement&&m.parentElement.querySelector('.more-btn'); if(tr) tr.setAttribute('aria-expanded','false'); });
      if(wasOpen) return;
      menu.innerHTML='';
      menuItems.forEach(function(it){
        if(it[2] && !it[2]()) return;
        var itBtn=document.createElement('button'); itBtn.type='button'; itBtn.setAttribute('role','menuitem'); itBtn.textContent=it[0]();
        itBtn.onclick=function(ev){ ev.stopPropagation(); closeMenu(false); it[1](); };
        menu.appendChild(itBtn);
      });
      menu.classList.add('open'); more.setAttribute('aria-expanded','true');
      var rect=more.getBoundingClientRect();
      if(rect.right>window.innerWidth-12) menu.classList.add('align-left');
      if(rect.bottom+Math.min(menu.scrollHeight,320)>window.innerHeight-12 && rect.top>window.innerHeight/2) menu.classList.add('open-up');
      var first=menu.querySelector('button'); if(first) first.focus();
    };
    actions.appendChild(more);
    actions.appendChild(menu);
  }

  no.appendChild(actions);

  var arEl=document.createElement('div'); arEl.className='ar'; arEl.textContent=ar;
  var bnEl=document.createElement('div'); bnEl.className='bn'; bnEl.textContent=bn;
  var enEl=document.createElement('div'); enEl.className='en'; enEl.textContent=en;
  var ref=document.createElement('div'); ref.className='ref hadith-source';
  ref.textContent = o.refLine!==undefined ? memText() : (bookName + ' · ' + chapterName);

  d.appendChild(no);
  if(ar) d.appendChild(arEl);
  if(bn) d.appendChild(bnEl);
  if(en) d.appendChild(enEl);
  d.appendChild(ref);
  if(extra && extra.topics && extra.topics.length){
    var tp=document.createElement('div'); tp.className='ref hadith-topics'; tp.style.cssText=ref.style.cssText;
    tp.textContent='বিষয়: '+extra.topics.join(', ');
    d.appendChild(tp);
  }

  if(typeof window.qxApplyHadithDisplay==='function' && typeof window.qxHadithDisplayOpts==='function') window.qxApplyHadithDisplay(d, window.qxHadithDisplayOpts());
  hadithTajweedApply(d);
  return d;
}

// ছোট সংকলন (৪০ হাদিস, কুদসি, ছোট হাদিস) — HADITH_DATA-র row: [শিরোনাম, আরবি, বাংলা, সূত্র]
// একই hadithLocalCard দিয়ে কার্ড হয়; saved key আগের মতোই pkgKey:idx (পুরনো সংরক্ষণ ঠিক থাকে)
function hadithQxCard(pkgKey, idx, pkgName){
  var row = (typeof HADITH_DATA!=='undefined' && HADITH_DATA[pkgKey]) ? HADITH_DATA[pkgKey][idx] : null;
  if(!row) return null;
  var names = {nawawi:'৪০ হাদিস (ইমাম নববী)', qudsi:'হাদিসে কুদসি', short:'ছোট হাদিস'};
  var bookName = pkgName || names[pkgKey] || pkgKey;
  var label = 'হাদিস ' + (typeof toBn==='function' ? toBn(idx+1) : (idx+1));
  return hadithLocalCard(pkgKey, 0, {hadithnumber:idx+1, ar:row[1], bn:row[2], en:''}, '', {
    label: label,
    bookName: bookName,
    chapterName: '',
    title: row[0],
    refLine: row[3] || '',
    refText: bookName + ' - ' + label + (row[3] ? ' - ' + row[3] : ''),
    key: pkgKey + ':' + idx,
    readKey: 'hadith|qx-' + pkgKey + '|' + idx,
    memKey: pkgKey + ':' + idx
  });
}

const HADITH_LOCAL_BOOKS = [
  {id:'bukhari', name:'সহিহ বুখারী', en:'Sahih Bukhari', chapters:98, start:0},
  {id:'muslim', name:'সহিহ মুসলিম', en:'Sahih Muslim', chapters:57, start:0},
  {id:'abudawud', name:'সুনানে আবু দাউদ', en:'Sunan Abu Dawud', chapters:43, start:1},
  {id:'tirmidhi', name:'জামে আত-তিরমিজি', en:'Jami at-Tirmidhi', chapters:49, start:1},
  {id:'nasai', name:'সুনানে নাসাঈ', en:'Sunan an-Nasai', chapters:52, start:0},
  {id:'ibnmajah', name:'সুনানে ইবনে মাজাহ', en:'Sunan Ibn Majah', chapters:38, start:0}
];

// বুখারির Book 0-তে কোনো হাদিস নেই, তাই অধ্যায়ের তালিকা ও সংখ্যা থেকে বাদ
function hadithVisibleChapters(bookId, list){
  if(bookId==='bukhari' && Array.isArray(list)) return list.filter(function(ch){ return Number(ch.id)!==0; });
  return list;
}
function hadithShownChapterCount(b){ return b.id==='bukhari' ? b.chapters-1 : b.chapters; }
function hadithLocalBookInfo(bookId){
  return HADITH_LOCAL_BOOKS.find(function(book){ return book.id===bookId; }) || null;
}
function normalizeLocalHadithChapters(bookId, raw){
  var book=hadithLocalBookInfo(bookId);
  if(!book || !Array.isArray(raw) || raw.length!==book.chapters) return [];
  var seen=new Set(), clean=[];
  for(var i=0;i<raw.length;i++){
    var row=raw[i];
    if(!row || typeof row!=='object' || Array.isArray(row)) return [];
    var id=Number(row.id);
    if(!Number.isInteger(id) || id<book.start || id>=book.start+book.chapters || seen.has(id)) return [];
    if((row.name_bn!==undefined && typeof row.name_bn!=='string') ||
       (row.name_en!==undefined && typeof row.name_en!=='string')) return [];
    var bn=String(row.name_bn||'').trim(), en=String(row.name_en||'').trim();
    if(bn.length>200 || en.length>200) return [];
    var hadithCount=row.hadith_count===undefined?0:Number(row.hadith_count);
    if(!Number.isInteger(hadithCount) || hadithCount<0 || hadithCount>100000) return [];
    seen.add(id);
    clean.push({id:id,name_bn:bn,name_en:en,hadith_count:hadithCount});
  }
  return clean;
}
function normalizeLocalHadithRows(raw){
  if(!Array.isArray(raw) || !raw.length || raw.length>10000) return null;
  for(var i=0;i<raw.length;i++){
    var row=raw[i];
    if(!row || typeof row!=='object' || Array.isArray(row)) return null;
    var ar=row.ar!==undefined?row.ar:row.arabic;
    var bn=row.bn!==undefined?row.bn:(row.text!==undefined?row.text:row.translation);
    if(typeof ar!=='string' || !ar.trim() || ar.length>30000 ||
       typeof bn!=='string' || !bn.trim() || bn.length>50000) return null;
    if(row.en!==undefined && typeof row.en!=='string') return null;
    if(row.en && row.en.length>30000) return null;
  }
  return raw;
}

// chunk file er text theke hadith array ber kore (download + reader duitai eta use kore)
function parseLocalHadithText(text){
  // Chunk data is JSON inside an ES module declaration; never execute it as JavaScript.
  var m = text.match(/export\s+(?:const|let|var)\s+hadiths\s*=\s*/) || text.match(/hadiths\s*=\s*/);
  if(!m) throw new Error('hadiths declaration not found');

  var start = text.indexOf('[', m.index + m[0].length - 1);
  var end = text.lastIndexOf(']');
  if(start < 0 || end <= start) throw new Error('array bounds not found');

  var arr = JSON.parse(text.slice(start, end + 1));
  var validated = normalizeLocalHadithRows(arr);
  if(!validated) throw new Error('hadiths data failed schema validation');
  return validated;
}

var __hadithRowsCache = {}, __hadithChaptersCache = {};
function __hadithRowsPut(k, v){
  var ks = Object.keys(__hadithRowsCache);
  if(ks.length >= 8) delete __hadithRowsCache[ks[0]];
  __hadithRowsCache[k] = v; return v;
}
async function loadLocalHadithChapter(book, chapterId){
  var bookInfo=hadithLocalBookInfo(book), chapter=Number(chapterId);
  if(!bookInfo || !Number.isInteger(chapter) || chapter<bookInfo.start || chapter>=bookInfo.start+bookInfo.chapters) return [];
  if(__hadithRowsCache[book+':'+chapter]) return __hadithRowsCache[book+':'+chapter];
  try{
    if(window.quranixPackageStore && window.quranixPackageStore.getLocalHadith){
      var stored = await window.quranixPackageStore.getLocalHadith(book, chapter);
      var checked = normalizeLocalHadithRows(stored);
      if(checked) return __hadithRowsPut(book+':'+chapter, checked);
    }
  }catch(e0){}
  var url = 'data/hadith/'+bookInfo.id+'/chapter-'+chapter+'.js';
  try{
    var res = await fetch(url);
    if(!res.ok) throw new Error('HTTP '+res.status);
    return __hadithRowsPut(book+':'+chapter, parseLocalHadithText(await res.text()));
  }catch(e){
    console.error('[hadith] load failed', book, chapter, e);
    return [];
  }
}

async function loadLocalHadithMeta(book){
  var bookInfo=hadithLocalBookInfo(book);
  if(!bookInfo) return null;
  try{
    var res = await fetch('data/hadith/'+bookInfo.id+'/meta.json');
    if(!res.ok) return null;
    var raw=await res.json();
    if(!raw || typeof raw!=='object' || Array.isArray(raw)) return null;
    var chapters=normalizeLocalHadithChapters(bookInfo.id,raw.chapters);
    if(!chapters.length) return null;
    var totalHadith=Number(raw.totalHadith);
    return {
      collection:bookInfo.id,
      totalChapters:Number.isInteger(Number(raw.totalChapters))?Number(raw.totalChapters):chapters.length,
      totalHadith:Number.isInteger(totalHadith)&&totalHadith>=0?totalHadith:0,
      chapters:chapters
    };
  }catch(e){ return null; }
}

async function loadLocalHadithChapters(book){
  if(__hadithChaptersCache[book]) return __hadithChaptersCache[book];
  var bookInfo=hadithLocalBookInfo(book);
  if(!bookInfo) return [];
  var best=[];
  try{
    var res = await fetch('data/hadith/'+bookInfo.id+'/chapters.json');
    if(res.ok) best=normalizeLocalHadithChapters(bookInfo.id,await res.json());
  }catch(e){}
  try{
    var meta=await loadLocalHadithMeta(bookInfo.id);
    if(meta && Array.isArray(meta.chapters) && meta.chapters.length>best.length) best=meta.chapters;
  }catch(e1){}
  try{
    if(window.quranixPackageStore && window.quranixPackageStore.getLocalHadithChapters){
      var stored = await window.quranixPackageStore.getLocalHadithChapters(bookInfo.id);
      var checked=normalizeLocalHadithChapters(bookInfo.id,stored);
      if(checked.length>best.length) best=checked;
    }
  }catch(e2){}
  best=hadithVisibleChapters(book,best);
  if(best.length) __hadithChaptersCache[book]=best;
  return best;
}

function renderLocalHadithBooks(){
  if(typeof showOther==='function') showOther('{{i_hadith}} হাদিস - কুতুবুস সিত্তাহ'); window.qxHadithView='sub';
  var appEl=document.getElementById('app');
  appEl.innerHTML='';
  var info=document.createElement('div'); info.className='note'; info.style.textAlign='center';
  info.textContent='৬টি সহিহ গ্রন্থ - অফলাইন chunk থেকে (data/hadith/)';
  appEl.appendChild(info);

  var grid=document.createElement('div'); grid.className='hadith-books-grid';
  HADITH_LOCAL_BOOKS.forEach(function(b){
    var card=document.createElement('button'); card.type='button'; card.className='hadith-book-card';
    var icon=document.createElement('span'); icon.className='t-ic'; icon.style.cssText='display:grid;place-items:center;width:38px;height:38px;margin:0 auto 9px;border-radius:12px;background:var(--qx-main-soft);color:var(--qx-main-color)'; icon.textContent='{{menu_book}}';
    var name=document.createElement('b'); name.textContent=String(b.name || '');
    var count=document.createElement('small'); count.textContent=(typeof toBn==='function'?toBn(hadithShownChapterCount(b)):hadithShownChapterCount(b))+' অধ্যায়';
    card.appendChild(icon); card.appendChild(name); card.appendChild(count);
    card.onclick=function(){ openLocalHadithBook(b.id); };
    grid.appendChild(card);
  });
  appEl.appendChild(grid);
}

async function openLocalHadithBook(bookId){
  var book = HADITH_LOCAL_BOOKS.find(function(b){return b.id===bookId;});
  if(!book) return;
  if(typeof showOther==='function') showOther('{{i_hadith}} '+book.name); window.qxHadithView='book';
  var appEl=document.getElementById('app'); appEl.innerHTML='';
  var back=document.createElement('button'); back.className='dl-btn ghost'; back.textContent='{{chevron_left}} সব গ্রন্থ';
  back.onclick=function(){ renderLocalHadithBooks(); };
  appEl.appendChild(back);

  var chapters = await loadLocalHadithChapters(bookId);
  if(!chapters.length){
    var meta = await loadLocalHadithMeta(bookId);
    if(meta && meta.chapters) chapters = hadithVisibleChapters(bookId, meta.chapters);
  }

  var list=document.createElement('div'); list.style.marginTop='12px';
  chapters.forEach(function(ch){
    var item=document.createElement('div'); item.className='hadith-item';
    item.style.cssText='padding:12px;border:1px solid var(--qx-border);border-radius:12px;margin-bottom:8px;cursor:pointer;background:var(--qx-card-bg)';
    var chapterHeading=document.createElement('b');
    chapterHeading.textContent=(typeof toBn==='function'?toBn(ch.id):ch.id)+'. '+(ch.name_bn || ch.name_en || '');
    var chapterEnglish=document.createElement('div');
    chapterEnglish.className='ref';
    chapterEnglish.style.cssText='font-size:var(--qx-fs-xs);color:var(--qx-meta-color);margin-top:4px';
    chapterEnglish.textContent=ch.name_en || '';
    item.appendChild(chapterHeading);
    item.appendChild(chapterEnglish);
    item.onclick=function(){ openLocalHadithChapter(bookId, ch.id); };
    list.appendChild(item);
  });
  appEl.appendChild(list);
}

async function openLocalHadithChapter(bookId, chapterId){
  var book = HADITH_LOCAL_BOOKS.find(function(b){return b.id===bookId;});
  if(typeof showOther==='function') showOther('{{i_hadith}} '+(book?book.name:bookId)+' - অধ্যায় '+(typeof toBn==='function'?toBn(chapterId):chapterId)); window.qxHadithView='chapter'; window.qxHadithCtx={bookId:bookId};
  var appEl=document.getElementById('app'); appEl.innerHTML='লোড হচ্ছে…';
  var loaded = await Promise.all([loadLocalHadithChapter(bookId, chapterId), loadLocalHadithChapters(bookId)]);
  var hadiths = loaded[0];
  appEl.innerHTML='';
  var chapters = loaded[1];
  if(!chapters.length){
    var meta = await loadLocalHadithMeta(bookId);
    if(meta && Array.isArray(meta.chapters)) chapters = hadithVisibleChapters(bookId, meta.chapters);
  }
  var chapterInfo = chapters.find(function(ch){ return String(ch.id)===String(chapterId); });
  var chapterTitle = chapterInfo ? (chapterInfo.name_bn || chapterInfo.name_en || '') : '';

  if(!hadiths.length){
    var empty=document.createElement('div'); empty.className='note'; empty.textContent='এই অধ্যায়ে কোনো হাদিস পাওয়া যায়নি।';
    appEl.appendChild(empty); return;
  }

  // ২০টা করে কার্ড বানাই; বাকিগুলো স্ক্রল করলে আসে
  var PAGE = 20, shown = 0, io = null;
  var sentinel = document.createElement('div'); sentinel.style.height = '1px';
  function more(){
    var end = Math.min(shown + PAGE, hadiths.length), frag = document.createDocumentFragment();
    for(; shown < end; shown++) frag.appendChild(hadithLocalCard(bookId, chapterId, hadiths[shown], chapterTitle));
    appEl.insertBefore(frag, sentinel);
    if(shown >= hadiths.length){ if(io) io.disconnect(); sentinel.remove(); }
    else if(io){ io.unobserve(sentinel); io.observe(sentinel); }
  }
  appEl.appendChild(sentinel);
  more();
  if(shown < hadiths.length){
    if('IntersectionObserver' in window){
      io = new IntersectionObserver(function(es){ if(es.some(function(e){ return e.isIntersecting; })) more(); }, {rootMargin:'600px'});
      io.observe(sentinel);
    }else{ while(shown < hadiths.length) more(); }
  }
}

// expose globally
window.hadithLocalCard = hadithLocalCard;
window.hadithQxCard = hadithQxCard;
window.parseLocalHadithText = parseLocalHadithText;
window.renderLocalHadithBooks = renderLocalHadithBooks;
window.openLocalHadithBook = openLocalHadithBook;
window.openLocalHadithChapter = openLocalHadithChapter;
window.HADITH_LOCAL_BOOKS = HADITH_LOCAL_BOOKS;
window.normalizeLocalHadithChapters = normalizeLocalHadithChapters;
window.normalizeLocalHadithRows = normalizeLocalHadithRows;
