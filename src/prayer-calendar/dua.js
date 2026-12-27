// [PAGE: Dua (+ DUAS data)] start
/* --- Dua and tasbih --- */
const DUAS = [
  ["ঘুম ও জাগরণ", [
    ["ঘুমানোর দোয়া","بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا","হে আল্লাহ, আপনার নামেই আমি মরি (ঘুমাই) ও বাঁচি (জাগি)।","সহীহ বুখারী ৬৩২৪"],
    ["ঘুম থেকে উঠে","الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ","সকল প্রশংসা আল্লাহর, যিনি মৃত্যুর (ঘুমের) পর আমাদের জীবিত করেছেন, আর তাঁর কাছেই ফিরে যেতে হবে।","সহীহ বুখারী ৬৩১২"]
  ]],
  ["খাবার", [
    ["খাওয়ার শুরুতে","بِسْمِ اللَّهِ","আল্লাহর নামে (শুরু করছি)।","আবু দাউদ, তিরমিযী"],
    ["খাওয়ার শেষে","الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ","সকল প্রশংসা আল্লাহর, যিনি আমাদের খাইয়েছেন, পান করিয়েছেন এবং মুসলিম বানিয়েছেন।","আবু দাউদ, তিরমিযী"]
  ]],
  ["ঘর ও মসজিদ", [
    ["ঘর থেকে বের হওয়ার সময়","بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ","আল্লাহর নামে, আল্লাহর ওপর ভরসা করলাম; আল্লাহর সাহায্য ছাড়া কোনো উপায় ও শক্তি নেই।","আবু দাউদ ৫০৯৫, তিরমিযী ৩৪২৬"],
    ["মসজিদে ঢোকার সময়","اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ","হে আল্লাহ, আমার জন্য আপনার রহমতের দরজা খুলে দিন।","সহীহ মুসলিম ৭১৩"],
    ["মসজিদ থেকে বের হওয়ার সময়","اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ","হে আল্লাহ, আমি আপনার অনুগ্রহ প্রার্থনা করছি।","সহীহ মুসলিম ৭১৩"]
  ]],
  ["ক্ষমা প্রার্থনা ও যিকর", [
    ["সাইয়্যিদুল ইস্তিগফার","اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ","হে আল্লাহ, আপনি আমার রব, আপনি ছাড়া কোনো ইলাহ নেই। আপনি আমাকে সৃষ্টি করেছেন, আমি আপনার বান্দা। সাধ্যমতো আপনার অঙ্গীকার ও প্রতিশ্রুতির ওপর আছি। আমার কৃতকর্মের অনিষ্ট থেকে আপনার আশ্রয় চাই। আমার ওপর আপনার নিয়ামত স্বীকার করছি এবং আমার গুনাহও স্বীকার করছি। অতএব আমাকে ক্ষমা করুন, কারণ আপনি ছাড়া কেউ গুনাহ ক্ষমা করতে পারে না।","সহীহ বুখারী ৬৩০৬"],
    ["ইস্তিগফার (নামাজের পর ৩ বার)","أَسْتَغْفِرُ اللَّهَ","আমি আল্লাহর কাছে ক্ষমা চাই।","সহীহ মুসলিম ৫৯১"],
    ["লা হাওলা ওয়ালা কুওয়াতা","لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ","আল্লাহর সাহায্য ছাড়া কোনো উপায় ও শক্তি নেই।","সহীহ বুখারী ও মুসলিম"]
  ]],
  ["কুরআনের দোয়া", [
    ["দুনিয়া ও আখিরাতের কল্যাণ","رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ","হে আমাদের রব, আমাদের দুনিয়াতে কল্যাণ দিন, আখিরাতেও কল্যাণ দিন এবং আগুনের আযাব থেকে রক্ষা করুন।","সূরা বাকারা ২:২০১"],
    ["পিতা-মাতার জন্য","رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا","হে আমার রব, তাদের উভয়ের প্রতি দয়া করুন, যেভাবে তারা শৈশবে আমাকে লালন-পালন করেছেন।","সূরা বনী ইসরাইল ১৭:২৪"],
    ["জ্ঞান বৃদ্ধির দোয়া","رَبِّ زِدْنِي عِلْمًا","হে আমার রব, আমার জ্ঞান বাড়িয়ে দিন।","সূরা ত্বহা ২০:১১৪"]
  ]]
];
function duaCard(d){
  const c = ayahCard(d[0], d[1], d[2], null);
  c.appendChild(mk("div","src","সূত্র: " + d[3]));
  const acts = c.querySelector(".ayah-actions");
  if (acts) {
    const sv = mk("button", "star"); sv.type = "button"; sv.setAttribute("aria-label", "সংরক্ষণ করুন");
    sv.textContent = savedHas("dua", d[0]) ? "{{star:f}}" : "{{star}}";
    sv.onclick = () => { const on = savedToggle("dua", d[0], { title: d[0], ar: d[1], bn: d[2], src: d[3] }); sv.textContent = on ? "{{star:f}}" : "{{star}}"; };
    acts.appendChild(sv);
  }
  return c;
}
/* Collapsible dua card: number + name + ▽ on top; tapping opens the Arabic text, translation, source and buttons.
   With opts.quranKey it is saved as a Quran ayah (Ayatul Kursi), otherwise as a dua. */
function qxDuaCard(d, n, opts){
  opts = opts || {};
  const card = mk("div", "ayah qx-sec-card");
  const head = mk("div", "no qx-sec-head");
  head.setAttribute("aria-expanded", "true");
  const left = mk("div", "qx-sec-left");
  left.appendChild(mk("span", "qx-num-badge", toBn(n)));
  left.appendChild(mk("span", "ayah-number qx-sec-title", d[0]));
  head.appendChild(left);
  card.classList.add("open");
  card.appendChild(head);

  const body = mk("div", "qx-sec-body");
  const ar = mk("div", "ar"); ar.dir = "rtl"; ar.lang = "ar"; ar.dataset.raw = d[1];
  if (window.renderAyahArabic) ar.innerHTML = window.renderAyahArabic(d[1], 0, 0); else ar.textContent = d[1];
  body.appendChild(ar);
  body.appendChild(mk("div", "bn", d[2]));

  const act = mk("div", "qx-dua-act");
  const text = "[" + d[0] + "]\n" + d[1] + "\n\n" + d[2] + (d[3] ? "\nসূত্র: " + d[3] : "") + "\n— Quranix";
  const copy = mk("button", "icon-btn", "{{content_copy}}"); copy.type = "button"; copy.title = "কপি করুন"; copy.setAttribute("aria-label", "কপি করুন");
  copy.onclick = () => copyText(text, "কপি হয়েছে!");
  const share = mk("button", "icon-btn", "{{share}}"); share.type = "button"; share.title = "শেয়ার করুন"; share.setAttribute("aria-label", "শেয়ার করুন");
  share.onclick = () => shareTextOrCopy(text, d[0], "শেয়ার করা যায়নি, টেক্সট কপি করা হয়েছে!");
  const cat = opts.quranKey ? "quran" : "dua", key = opts.quranKey || d[0];
  const star = mk("button", "icon-btn", savedHas(cat, key) ? "{{star:f}}" : "{{star}}"); star.type = "button"; star.title = "সংরক্ষণ করুন"; star.setAttribute("aria-label", "সংরক্ষণ করুন");
  star.onclick = () => {
    const on = opts.quranKey ? savedToggle("quran", key) : savedToggle("dua", key, { title: d[0], ar: d[1], bn: d[2], src: d[3] });
    star.textContent = on ? "{{star:f}}" : "{{star}}";
  };
  act.appendChild(copy); act.appendChild(share); act.appendChild(star);
  // Source (left) and quick buttons (right) share one row; source wraps above on very narrow screens.
  const foot = mk("div", "qx-dua-foot");
  if (d[3]) foot.appendChild(qxNmSource(d[3]));
  foot.appendChild(act);
  body.appendChild(foot);
  card.appendChild(body);
  return card;
}
/* Pick a dua for the current hour; names must match DUAS. */
function qxDuaNameForHour(h){
  if(h >= 21 || h < 4) return "ঘুমানোর দোয়া";
  if(h < 10) return "ঘুম থেকে উঠে";
  if(h >= 16) return "সাইয়্যিদুল ইস্তিগফার";
  return "";
}
function renderDua(){
  const featureControls=document.getElementById("quranFeatureControls");
  if(featureControls) featureControls.style.display="none";

  showOther("দোয়া ও তাসবিহ");

  app.appendChild(duaTabs("dua"));
  const now = qxDuaNameForHour(new Date().getHours());
  app.appendChild(qxPageHero("dua", "auto_stories", "দোয়া",
    now ? "এখনকার দোয়া: " + now : "প্রতিদিনের দোয়া ও আমল",
    now ? "দেখুন" : "", () => {
      search.value = "";
      categoryButtons[0][1].click(); // "all" category, so the card is visible
      const title = Array.from(page.querySelectorAll(".qx-dua-search-item .qx-sec-title")).find(t => t.textContent === now);
      if(title) title.closest(".qx-dua-search-item").scrollIntoView({ behavior: "smooth", block: "center" });
    }));

  const headerBar = mk("div", "qx-page-headerbar qx-dua-headerbar");
  const search = mk("input", "qx-page-header-search");
  search.type = "search";
  search.placeholder = "দোয়া খুঁজুন…";
  search.setAttribute("aria-label", "দোয়া খুঁজুন");
  headerBar.appendChild(search);
  const categoryNav = mk("div", "qx-page-header-categories");
  categoryNav.setAttribute("aria-label", "দোয়ার বিভাগ");
  categoryNav.hidden = true; // picked from the header category sheet
  headerBar.appendChild(categoryNav);
  headerBar.hidden = true; // opened by the header search button
  app.appendChild(headerBar);
  const page = mk("div", "qx-sec-page qx-dua-page");
  let activeCategory = "*";
  const categoryButtons = [];
  const addCategory = (key, label) => {
    const button = mk("button", "qx-page-category" + (key === activeCategory ? " on" : ""), label);
    button.type = "button";
    button.setAttribute("aria-pressed", key === activeCategory ? "true" : "false");
    button.onclick = () => {
      activeCategory = key;
      categoryButtons.forEach(([k, b]) => {
        const on = k === key;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      applyDuaFilter();
    };
    categoryNav.appendChild(button);
    categoryButtons.push([key, button]);
  };
  addCategory("*", "সব");
  DUAS.forEach(([g]) => addCategory(g, g));

  DUAS.forEach(([g, items]) => {
    const section = mk("section", "qx-dua-category");
    section.dataset.category = g;
    section.appendChild(mk("div", "qx-gh", g + " · " + toBn(items.length)));
    items.forEach((d, i) => {
      const card = qxDuaCard(d, i + 1);
      card.classList.add("qx-dua-search-item");
      section.appendChild(card);
    });
    page.appendChild(section);
  });

  function applyDuaFilter() {
    const term = search.value.trim().toLocaleLowerCase();
    page.querySelectorAll(".qx-dua-category").forEach(section => {
      const categoryMatch = activeCategory === "*" || section.dataset.category === activeCategory;
      let visible = 0;
      section.querySelectorAll(".qx-dua-search-item").forEach(card => {
        const match = !term || card.textContent.toLocaleLowerCase().includes(term);
        card.hidden = !(categoryMatch && match);
        if (!card.hidden) visible++;
      });
      section.hidden = !categoryMatch || visible === 0;
    });
  }
  search.addEventListener("input", applyDuaFilter);
  page.appendChild(mk("div", "qx-gh", "কুরআনের সূরা ও আয়াত"));
  const quranAyahHolder = mk("div", "qx-dua-quran-ayahs");
  quranAyahHolder.appendChild(mk("div", "qx-gh", "আয়াতুল কুরসী"));
  quranAyahHolder.appendChild(mk("div", "qx-muted", "লোড হচ্ছে…"));
  page.appendChild(quranAyahHolder);
  loadSurahAyahs(2).then(l => {
    const a = l[254];
    if (!a || !quranAyahHolder.isConnected) return;
    window._activeAyahList = l;
    quranAyahHolder.replaceChildren(mk("div", "qx-gh", "আয়াতুল কুরসী"));
    quranAyahHolder.appendChild(ayahCard("সূরা বাকারা · আয়াত ২৫৫", cleanText(a), a.bn, a));
  }).catch(() => {
    if (quranAyahHolder.isConnected) quranAyahHolder.replaceChildren(mk("div", "qx-gh", "আয়াতুল কুরসী"), mk("div", "qx-muted", "আয়াত লোড করা যায়নি। আবার চেষ্টা করুন।"));
  });

  const shortSurahs = [[1,"ফাতিহা"],[112,"ইখলাস"],[113,"ফালাক"],[114,"নাস"]];
  const shortSurahHolder = mk("div", "qx-dua-short-surahs");
  shortSurahHolder.appendChild(mk("div", "qx-gh", "সূরা ফাতিহা ও শেষের তিনটি সূরা"));
  shortSurahHolder.appendChild(mk("div", "qx-muted", "লোড হচ্ছে…"));
  page.appendChild(shortSurahHolder);
  Promise.all(shortSurahs.map(([number]) => loadSurahAyahs(number))).then(results => {
    if (!shortSurahHolder.isConnected) return;
    const allAyahs = results.flat();
    window._activeAyahList = allAyahs;
    shortSurahHolder.replaceChildren(mk("div", "qx-gh", "সূরা ফাতিহা ও শেষের তিনটি সূরা"));
    shortSurahs.forEach(([number, name], index) => {
      const ayahs = results[index];
      const section = mk("details", "qx-dua-surah-section");
      const summary = mk("summary", "qx-dua-surah-toggle");
      const numberBadge = mk("span", "qx-dua-surah-number", toBn(number));
      const copy = mk("span", "qx-dua-surah-copy");
      copy.appendChild(mk("b", null, "সূরা " + name));
      copy.appendChild(mk("small", null, toBn(ayahs.length) + " আয়াত"));
      const chevron = mk("span", "ms qx-dua-surah-chevron", "expand_more");
      summary.append(numberBadge, copy, chevron);
      section.appendChild(summary);
      const ayahList = mk("div", "qx-dua-surah-ayahs");
      ayahs.forEach(a => {
        ayahList.appendChild(ayahCard("সূরা " + name + " · আয়াত " + toBn(a.no), cleanText(a), a.bn, a));
      });
      section.appendChild(ayahList);
      shortSurahHolder.appendChild(section);
    });
  }).catch(() => {
    if (shortSurahHolder.isConnected) shortSurahHolder.replaceChildren(mk("div", "qx-gh", "সূরা ফাতিহা ও শেষের তিনটি সূরা"), mk("div", "qx-muted", "সূরাগুলো লোড করা যায়নি। আবার চেষ্টা করুন।"));
  });
  app.appendChild(page);
}
// [PAGE: Dua (+ DUAS data)] end