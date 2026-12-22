// [DATA: Namaz-e-Nabvi chapters] start
// --- Namaz-e-Nabvi (Sheikh Albani): chapter-wise data, 15 chapters + 1 source = 16 chapters ---
const NAMAZ_NABVI_DATA = [
{
    id: "vumika",
    no: 1,
    title: "ভূমিকা",
    subtitle: "গ্রন্থ পরিচিতি ও সালাতের গুরুত্ব",
    topics: ["গ্রন্থের পরিচয়", "লেখক ও সংক্ষিপ্ত গ্রন্থের পরিচিতি", "সালাতের গুরুত্ব", "রাসূল ﷺ-এর সালাত অনুসরণের ভিত্তি"],
    ar: "صَلُّوا كَمَا رَأَيْتُمُونِي أُصَلِّي",
    bn_meaning: "তোমরা সেভাবে সালাত আদায় করো যেভাবে আমাকে দেখেছো",
    content: [
      "শায়খ আলবানী (রহঃ) বড় গ্রন্থ 'সিফাতু সালাতিন নবী ﷺ' এর সংক্ষিপ্ত রূপ করেছেন যাতে সাধারণ মানুষ বুঝতে পারে।",
      "বৈশিষ্ট্য: কোনো মাযহাব নয়, প্রতিটি সহীহ হাদীস গ্রহণ। প্রতিটি মাসআলায় রুকন, শর্ত, ওয়াজিব, সুন্নাত উল্লেখ।",
      "আল্লাহ বলেন: 'নিশ্চয়ই সালাত মুমিনদের উপর নির্দিষ্ট সময়ে ফরজ' (নিসা ১০৩)।",
      "বিষয়বস্তু ১৫টি মূল অধ্যায়ে সাজানো হয়েছে; ১৬তম অংশে তথ্যসূত্র ও উৎসের নোট রয়েছে।"
    ],
    hadith: { text: "صَلُّوا كَمَا رَأَيْتُمُونِي أُصَلِّي", ref: "বুখারী ৬৩১" }
  },
{
    id: "qibla",
    no: 2,
    title: "কিবলা ও সুতরাহ",
    subtitle: "সালাতে কিবলামুখী হওয়া ও সুতরাহ",
    topics: ["কিবলামুখী হওয়া", "সুতরাহর বিধান ও অবস্থান", "সুতরাহ ও সিজদার স্থানের দূরত্ব", "সুতরাহর সামনে দিয়ে অতিক্রমের আলোচনা"],
    ar: "فَوَلِّ وَجْهَكَ شَطْرَ الْمَسْجِدِ الْحَرَامِ",
    bn_meaning: "তোমার মুখ মসজিদে হারামের দিকে ফেরাও",
    content: [
      "ফরজ-নফল সর্বাবস্থায় কা'বার দিকে মুখ করা রুকন। কা'বা দেখলে সরাসরি, না দেখলে দিকের দিকে।",
      "সুতরাহ ওয়াজিব — 'لَا تُصَلُّوا إِلَّا إِلَى سُتْرَةٍ'। সুতরাহ ও সিজদার মাঝে ছাগল যাওয়ার ফাঁক।",
      "সামনে দিয়ে যাওয়া হারাম, এমনকি মসজিদে হারামেও।"
    ],
    hadith: { text: "لَا تُصَلُّوا إِلَّا إِلَى سُتْرَةٍ", ref: "ইবনে খুযাইমা সহীহ ৭৪" }
  },
{
    id: "qiyam",
    no: 3,
    title: "দাঁড়ানো (কিয়াম)",
    subtitle: "ফরজ সালাতে কিয়াম ও অক্ষমতার অবস্থা",
    topics: ["ফরজ সালাতে দাঁড়ানো", "অসুস্থতা বা অক্ষমতায় সালাত", "নফল সালাতে বসে আদায়", "জুতা পরে বা খালি পায়ে সালাত"],
    ar: "وَقُومُوا لِلَّهِ قَانِتِينَ",
    content: [
      "ফরজে দাঁড়ানো রুকন। অসুস্থ, ভয়, জাহাজ/প্লেনে বসা জায়েজ।",
      "নফলে বসে জায়েজ, দাঁড়িয়ে উত্তম।",
      "জুতা পরে/খালি পায়ে দুইটাই জায়েজ।"
    ],
    hadith: { text: "صَلِّ قَائِمًا فَإِنْ لَمْ تَسْتَطِعْ فَقَاعِدًا", ref: "বুখারী ১১১৭" }
  },
{
    id: "niyyah",
    no: 4,
    title: "নিয়ত",
    subtitle: "নিয়তের স্থান ও সালাতে তার ভূমিকা",
    topics: ["নিয়তের অর্থ ও গুরুত্ব", "নিয়তের স্থান: অন্তর", "মুখে নিয়ত উচ্চারণের আলোচনা"],
    ar: "إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ",
    content: [
      "নিয়ত ফরজ, স্থান অন্তরে। 'নাওয়াইতুয়ান' বিদআত।",
      "রাসূল ﷺ, সাহাবী, চার ইমাম কেউ মুখে নিয়ত পড়েন নি।"
    ],
    hadith: { text: "إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ", ref: "বুখারী ১" }
  },
{
    id: "takbir",
    no: 5,
    title: "তাকবীরে তাহরীমা ও হাত বাঁধা",
    subtitle: "তাকবীর, রাফউল ইয়াদাইন ও হাতের অবস্থান",
    topics: ["তাকবীরে তাহরীমা", "তাকবীরের সময় হাত তোলা", "রুকুতে যাওয়া ও ওঠার সময় রাফউল ইয়াদাইন", "দাঁড়ানো অবস্থায় হাত বাঁধা"],
    ar: "اللَّهُ أَكْبَرُ",
    content: [
      "তাকবীর রুকন। রাফউল ইয়াদাইন কাঁধ/কান বরাবর সুন্নাত।",
      "হাত বাঁধা বুকের উপর — নাভির নিচের হাদীস জঈফ।"
    ],
    hadith: { text: "كَانَ يَرْفَعُ يَدَيْهِ حَذْوَ مَنْكِبَيْهِ", ref: "বুখারী ২৫৬" }
  },
{
    id: "qiraah",
    no: 6,
    title: "কিরাত ও আমীন",
    subtitle: "সূরা ফাতিহা, অন্যান্য কিরাত ও আমীন",
    topics: ["সানা ও কিরাতের শুরু", "সূরা ফাতিহা পাঠ", "আমীন বলার পদ্ধতি", "ইমাম ও মুক্তাদির কিরাত", "বিভিন্ন সালাতে কিরাত"],
    ar: "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ",
    content: [
      "ফাতিহা প্রতি রাকাতে রুকন। থেমে থেমে পড়া সুন্নাত।",
      "আমীন জোরে বলা সুন্নাত, ফেরেশতার আমীনের সাথে মিললে গুনাহ মাফ।",
      "জোরে কেরাতে মুক্তাদী চুপ, আস্তে কেরাতে ফাতিহা পড়বে।"
    ],
    hadith: { text: "لَا صَلَاةَ لِمَنْ لَمْ يَقْرَأْ بِفَاتِحَةِ الْكِتَابِ", ref: "বুখারী ৭৫৬" }
  },
{
    id: "ruku",
    no: 7,
    title: "রুকু ও রুকু থেকে ওঠা",
    subtitle: "রুকু, কওমা ও সংশ্লিষ্ট যিকর",
    topics: ["রুকুতে যাওয়ার পদ্ধতি", "রুকুর অবস্থান ও স্থিরতা", "রুকুর তাসবীহ ও দোয়া", "রুকু থেকে ওঠা", "রুকুর পর সোজা দাঁড়ানো (কওমা)"],
    ar: "سُبْحَانَ رَبِّيَ الْعَظِيمِ",
    content: [
      "রুকু রুকন, পিঠ-মাথা সমান্তরাল, হাত হাঁটুতে দৃঢ়।",
      "তাসবীহ: সুবহানা রব্বিয়াল আজীম ৩ বার ওয়াজিব।",
      "রুকুতে কুরআন নিষিদ্ধ। স্থিরতা ফরজ।"
    ],
    hadith: { text: "سَوَّى ظَهْرَهُ حَتَّى لَو صُبَّ عَلَيْهِ الْمَاءُ لَاسْتَقَرَّ", ref: "ইবনে মাজাহ সহীহ" }
  },
{
    id: "sujud",
    no: 8,
    title: "সিজদা ও দুই সিজদার মাঝের বসা",
    subtitle: "সিজদার অঙ্গ, ভঙ্গি ও যিকর",
    topics: ["সাত অঙ্গে সিজদা", "হাত, কনুই ও শরীরের অবস্থান", "সিজদার তাসবীহ ও দোয়া", "দুই সিজদার মধ্যবর্তী বসা", "দুই সিজদার মাঝের দোয়া"],
    ar: "سُبْحَانَ رَبِّيَ الْأَعْلَى",
    content: [
      "৭ অঙ্গ: কপাল+নাক, দুই হাত, দুই হাঁটু, দুই পায়ের আঙ্গুল।",
      "হাত কাঁধ বরাবর, কনুই উঁচু, পেট উরু থেকে আলাদা।",
      "সুবহানা রব্বিয়াল আ'লা ৩ বার ওয়াজিব, সিজদায় বেশি দু'আ সুন্নাত।"
    ],
    hadith: { text: "أُمِرْتُ أَنْ أَسْجُدَ عَلَى سَبْعَةِ أَعْظُمٍ", ref: "বুখারী ৮০৯" }
  },
{
    id: "second_rakah",
    no: 9,
    title: "দ্বিতীয় রাকাত ও প্রথম বৈঠক",
    subtitle: "প্রথম তাশাহহুদ ও বৈঠকের পদ্ধতি",
    topics: ["দ্বিতীয় রাকাতের কিরাত", "প্রথম তাশাহহুদ", "ইফতিরাশ পদ্ধতিতে বসা", "তাশাহহুদের পাঠ", "বৈঠকে আঙুলের ইশারা"],
    ar: "التَّحِيَّاتُ لِلَّهِ",
    content: [
      "দ্বিতীয় রাকাত প্রথমের মতো, ছোট।",
      "ইফতিরাশ: বাম পা বিছিয়ে বসা, ডান পা খাড়া।",
      "দুই সিজদার মাঝে দু'আ: রব্বিগফিরলী।"
    ],
    hadith: { text: "يَفْرِشُ رِجْلَهُ الْيُسْرَى", ref: "বুখারী ৮২৮" }
  },
{
    id: "third_fourth",
    no: 10,
    title: "তৃতীয় ও চতুর্থ রাকাত",
    subtitle: "পরবর্তী রাকাতে ওঠা ও কিরাত",
    topics: ["তৃতীয় রাকাতে ওঠা", "চতুর্থ রাকাত", "শেষ দুই রাকাতের কিরাত", "রাকাতে ওঠার সময় হাত তোলার আলোচনা"],
    ar: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
    content: [
      "শুধু ফাতিহা সুন্নাত, অন্য সূরা না। কখনো পড়েছেন তাই মাঝে মাঝে জায়েজ।",
      "তাকবীর দিয়ে উঠবে, হাত তোলা সুন্নাত।"
    ],
    hadith: { text: "يَجْعَلُ فِي الْأُخْرَيَيْنِ فَاتِحَةَ الْكِتَابِ", ref: "মুসলিম ৪৫১" }
  },
{
    id: "qunut",
    no: 11,
    title: "কুনুতে নাযেলা",
    subtitle: "বিপদ-আপদে ফরজ সালাতে কুনুতের আলোচনা",
    topics: ["কুনুতে নাযেলার পরিচয়", "কোন পরিস্থিতিতে কুনুতে নাযেলা পড়া হয়", "ফরজ সালাতে কুনুতের অবস্থান", "কুনুতের সময়কাল ও সংশ্লিষ্ট মতামত"],
    ar: "اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ",
    content: [
      "উর্দু পাঠের সূচিতে পাঁচ ওয়াক্ত সালাতের মধ্যে কুনুতে নাযেলার আলোচনা উল্লেখ আছে।",
      "এই অধ্যায়ে কুনুতে নাযেলার প্রেক্ষাপট, সালাতে এর অবস্থান এবং সংশ্লিষ্ট আলোচনাগুলো থাকবে।",
      "বিতরের কুনুত আলাদা বিষয়; সেটি ১৫তম অধ্যায়ে রাখা হয়েছে।"
    ],
  },
{
    id: "final_tashahhud",
    no: 12,
    title: "শেষ তাশাহহুদ ও তাওয়াররুক",
    subtitle: "শেষ বৈঠক, বসার ধরন ও তাশাহহুদ",
    topics: ["শেষ বৈঠক", "তাওয়াররুক পদ্ধতিতে বসা", "আত্তাহিয়্যাতু ও তাশাহহুদের পাঠ", "শাহাদাত আঙুলের ইশারা ও দৃষ্টির অবস্থান"],
    ar: "التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ",
    content: [
      "তাওয়াররুক: বাম পা ডান পায়ের নিচে, নিতম্বে বসা। ৩/৪ রাকাতে, ২ রাকাতে ইফতিরাশ।",
      "আত্তাহিয়্যাতু, শাহাদাত আঙ্গুলে ইশারা, দৃষ্টি আঙ্গুলে।"
    ],
    hadith: { text: "قَدَّمَ رِجْلَهُ الْيُسْرَى", ref: "বুখারী ৮২৮" }
  },
{
    id: "durood",
    no: 13,
    title: "দরূদ ও সালামের আগের দোয়া",
    subtitle: "দরূদে ইবরাহীম ও মাসনূন আশ্রয় প্রার্থনা",
    topics: ["তাশাহহুদের পর দরূদ", "দরূদে ইবরাহীমের পাঠ", "চার বিষয় থেকে আল্লাহর কাছে আশ্রয় প্রার্থনা", "সালামের আগে অন্যান্য দোয়া"],
    ar: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ",
    content: [
      "দরূদে ইবরাহীম এবং জাহান্নাম, কবর, জীবন-মৃত্যুর ফিতনা ও দাজ্জালের ফিতনা থেকে আশ্রয় প্রার্থনার আলোচনা।",
      "এরপর যেকোনো দু'আ জায়েজ।"
    ],
    hadith: { text: "فَلْيَتَعَوَّذْ بِاللَّهِ مِنْ أَرْبَعٍ", ref: "মুসলিম ৫৮৮" }
  },
{
    id: "salam",
    no: 14,
    title: "সালাম",
    subtitle: "সালাত সমাপ্ত করার পদ্ধতি",
    topics: ["সালাম ফেরানোর পাঠ", "ডানে ও বামে সালাম", "সালামের সময় মুখ ফেরানোর পদ্ধতি", "সালামের পরের যিকর"],
    ar: "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ",
    content: [
      "ডানে ও বামে সালাম ফেরানোর পদ্ধতি এবং এ বিষয়ে বর্ণিত মতামত।",
      "মুখ ঘুরানো সুন্নাত, হাত দিয়ে ইশারা নিষিদ্ধ। সালামের পর যিকর।"
    ],
    hadith: { text: "تَحْرِيمُهَا التَّكْبِيرُ وَتَحْلِيلُهَا التَّسْلِيمُ", ref: "আবু দাউদ সহীহ" }
  },
{
    id: "witr",
    no: 15,
    title: "বিতর ও সাহু সিজদা",
    subtitle: "বিতর সালাত ও ভুলের জন্য সাহু সিজদা",
    topics: ["বিতর সালাতের রাকাত ও পদ্ধতি", "বিতরের কুনুত", "সাহু সিজদার কারণ", "সাহু সিজদার পদ্ধতি"],
    ar: "الْوِتْرُ حَقٌّ",
    content: [
      "বিতর ১/৩/৫/৭/৯, উত্তম ৩/৫। একটানা ৩, মাঝে তাশাহহুদ নেই — বেশি সহীহ।",
      "সাহু সিজদার কারণ, সময় ও আদায়ের পদ্ধতি—গ্রন্থে আলোচিত বিবরণ অনুযায়ী।"
    ],
    hadith: { text: "الْوِتْرُ حَقٌّ", ref: "আবু দাউদ ১৪১৬ সহীহ" }
  },
{
    id: "source",
    no: 16,
    title: "তথ্যসূত্র ও উৎস",
    subtitle: "মূল গ্রন্থ, উর্দু পাঠ ও যাচাই-সংক্রান্ত নোট",
    topics: ["মূল গ্রন্থ ও লেখক", "উর্দু অনুবাদ/সংস্করণের পরিচয়", "ব্যবহৃত ডিজিটাল পাঠ ও OCR-এর সীমাবদ্ধতা", "হাদিস ও অন্যান্য রেফারেন্স"],
    ar: "وَمَا آتَاكُمُ الرَّسُولُ فَخُذُوهُ",
    bn_meaning: "রাসূল যা দেন তা গ্রহণ করো — হাশর ৭",
    content: [
      "মূল গ্রন্থ: صفة صلاة النبي من التكبير إلى التسليم كأنك تراها — শায়খ মুহাম্মদ নাসিরুদ্দীন আলবানী (রহঃ)।",
      "পর্যালোচনার ভিত্তি: সরবরাহ করা উর্দু OCR টেক্সট (Untitled 1.txt) এবং তার সঙ্গে দেওয়া Verification-Report।",
      "উর্দু OCR পাঠে সুতরাহ, নিয়ত, রাফউল ইয়াদাইন, ফাতিহা, আমীন, রুকু, সিজদা, তাশাহহুদ, দরূদ, সালাম, বিতর ও কুনুতে নাযেলার মতো বিষয়ের শিরোনাম/উল্লেখ পাওয়া যায়।",
      "OCR পাঠে অক্ষর ও শব্দের বিকৃতি আছে। তাই বিষয়ের উপস্থিতি শনাক্ত করা গেলেও প্রতিটি বাংলা বাক্য, হাদিসের নম্বর, আরবি হরকত বা ফিকহি সিদ্ধান্তের শতভাগ মিল এই পাঠ দিয়ে নিশ্চিত করা যায় না।",
      "এই HTML-এর অধ্যায় বিন্যাসটি পাঠযোগ্যতার জন্য সাজানো সম্পাদকীয় কাঠামো; এটি উর্দু বইয়ের সূচির হুবহু প্রতিলিপি নয়।",
      "হাদিসের রেফারেন্স ও ফিকহি বিধান প্রকাশের আগে নির্ভরযোগ্য মুদ্রিত সংস্করণ/মূল হাদিসগ্রন্থের সঙ্গে আলাদাভাবে যাচাই করা প্রয়োজন।"
    ]
  }
];
// [DATA: Namaz-e-Nabvi chapters] end
// [PAGE: Prayer Learn (Namaz Shikkha)] start
function qxNmIcon(kind){
  const p = { left:'M15 5l-7 7 7 7', right:'M9 5l7 7-7 7', book:'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20', check:'M5 12.5l4.5 4.5L19 7.5' }[kind];
  const s = document.createElement('span'); s.className = 'qx-nm-ic';
  s.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg>';
  return s;
}
function qxNmBtn(cls, label, side, onclick){
  const b = mk('button', cls); b.type = 'button';
  if(side === 'left') b.appendChild(qxNmIcon('left'));
  b.appendChild(mk('span', 'qx-nm-lbl', label));
  if(side === 'right') b.appendChild(qxNmIcon('right'));
  b.onclick = onclick; return b;
}
function qxNmSource(ref){
  const GR = ['সহীহ','হাসান','যঈফ','সহিহ'];
  const parts = String(ref||'').trim().split(/\s+/);
  let grade = ''; if(parts.length > 1 && GR.indexOf(parts[parts.length-1]) >= 0) grade = parts.pop();
  let num = ''; if(parts.length > 1 && /^[০-৯0-9]+$/.test(parts[parts.length-1])) num = parts.pop();
  const row = mk('div', 'qx-nm-src');
  const chip = mk('span', 'qx-nm-src-chip');
  chip.appendChild(qxNmIcon('book'));
  chip.appendChild(mk('b', '', parts.join(' ')));
  if(num) chip.appendChild(mk('span', 'qx-nm-src-no', num));
  row.appendChild(chip);
  if(grade){ const g = mk('span', 'qx-nm-grade'); g.appendChild(qxNmIcon('check')); g.appendChild(mk('span', '', grade)); row.appendChild(g); }
  return row;
}
function qxPrayerShowOther(title){
  const keep = app.querySelector(".p3-tabs");
  showOther(title);
  if (keep) app.insertBefore(keep, app.firstChild);
}
function renderPrayerLearnView(){
  const currentChapterId = window.qxNamazChapter || null;

  if(currentChapterId){
    const ch = NAMAZ_NABVI_DATA.find(c=>c.id===currentChapterId);
    if(ch){
      qxPrayerShowOther('{{i_learn}} ' + ch.title);
      const wrap = mk('div','qx-nm qx-sec-page');

      const back = qxNmBtn('qx-nm-back', 'সব অধ্যায়', 'left', ()=>{ window.qxNamazChapter=null; renderPrayerLearnView(); });
      wrap.appendChild(back);

      const card = mk('div','ayah qx-sec-card');
      const titleRow = mk('div','no');
      const numBadge = mk('span','ayah-number', 'অধ্যায় ' + ch.no);
      titleRow.appendChild(numBadge);
      const titleText = mk('span','', ch.title + ' - ' + ch.subtitle);
      titleText.style.fontWeight='700';
      titleText.style.color='var(--qx-main-color)';
      titleRow.appendChild(titleText);
      card.appendChild(titleRow);

      if(ch.ar){
        const arDiv = mk('div','ar', ch.ar);
        arDiv.dir='rtl';
        arDiv.lang='ar';
        if(ch.bn_ar_meaning){
          const small = mk('div','bn', ch.bn_ar_meaning);
          small.style.fontSize='13px';
          small.style.color='var(--qx-meta-color)';
          card.appendChild(arDiv);
          card.appendChild(small);
        }else{
          card.appendChild(arDiv);
        }
      }

      ch.content.forEach(p=>{
        const bnDiv = mk('div','bn', p);
        bnDiv.style.textAlign='justify';
        card.appendChild(bnDiv);
      });

      if(ch.hadith){
        const hadithBox = mk('div','');
        hadithBox.style.marginTop='14px';
        hadithBox.style.padding='12px';
        hadithBox.style.borderRadius='10px';
        hadithBox.style.background='var(--qx-main-soft)';
        hadithBox.style.borderLeft='4px solid var(--qx-main-color)';
        const arH = ch.hadith.text ? mk('div','ar', ch.hadith.text) : null;
        if(arH){ arH.dir='rtl'; hadithBox.appendChild(arH); }
        hadithBox.appendChild(qxNmSource(ch.hadith.ref));
        card.appendChild(hadithBox);
      }

      const navRow = mk('div','qx-nm-nav');
      const idx = NAMAZ_NABVI_DATA.findIndex(c=>c.id===ch.id);
      if(idx>0){
        navRow.appendChild(qxNmBtn('qx-nm-prev', NAMAZ_NABVI_DATA[idx-1].title, 'left', ()=>{ window.qxNamazChapter=NAMAZ_NABVI_DATA[idx-1].id; renderPrayerLearnView(); window.scrollTo(0,0); }));
      }else{ navRow.appendChild(mk('div','')); }
      if(idx < NAMAZ_NABVI_DATA.length-1){
        navRow.appendChild(qxNmBtn('qx-nm-next', NAMAZ_NABVI_DATA[idx+1].title, 'right', ()=>{ window.qxNamazChapter=NAMAZ_NABVI_DATA[idx+1].id; renderPrayerLearnView(); window.scrollTo(0,0); }));
      }
      card.appendChild(navRow);

      wrap.appendChild(card);
      app.appendChild(wrap);
      return;
    }
  }

  // List view
  qxPrayerShowOther('{{i_learn}} নামাজ শিক্ষা');
  const container = mk('div','qx-nm qx-sec-page');

  const introCard = mk('div','ayah qx-sec-card');
  const introNo = mk('div','no');
  introNo.innerHTML = '<span class="ayah-number" style="background:var(--qx-main-soft);color:var(--qx-main-color)">নামাজে নববী ﷺ - শায়খ আলবানী</span>';
  introCard.appendChild(introNo);
  const introBn = mk('div','bn');
  introBn.innerHTML = 'এটি শায়খ নাসিরুদ্দীন আলবানী (রহঃ)-এর <b>সিফাতু সালাতিন নবী ﷺ</b> গ্রন্থের বিষয়ভিত্তিক বাংলা পাঠ-সহায়িকা। সরবরাহ করা উর্দু OCR পাঠের বিষয়সূচি ও উল্লেখ ধরে অধ্যায়গুলো সাজানো হয়েছে। OCR-এ পাঠভ্রংশ থাকায় প্রতিটি বাক্য বা হাদিসের রেফারেন্সের পূর্ণ মিল আলাদাভাবে যাচাই করা প্রয়োজন।';
  introCard.appendChild(introBn);
  container.appendChild(introCard);
  const credit = mk('div','trk-mini');
  credit.style.textAlign='center';
  credit.textContent='মূল গ্রন্থ: সিফাতু সালাতিন নবী ﷺ — শায়খ নাসিরুদ্দীন আলবানী (রহঃ)';
  container.appendChild(credit);

container.appendChild(qxListHeading(toBn(NAMAZ_NABVI_DATA.length) + "টি অধ্যায়"));
  // Chapter list uses the wide column on desktop
  document.body.classList.add("qx-wide");
  const nmGrid = qxListGrid();
  NAMAZ_NABVI_DATA.forEach(ch=>{
    const card = item(toBn(ch.no), ch.title, ch.subtitle, "", ()=>{ window.qxNamazChapter=ch.id; renderPrayerLearnView(); window.scrollTo(0,0); });
    card.classList.add("surah-item");
    nmGrid.appendChild(card);
  });
  container.appendChild(nmGrid);


  app.appendChild(container);
}
// [PAGE: Prayer Learn (Namaz Shikkha)] end