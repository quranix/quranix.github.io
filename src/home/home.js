// [SHEET: Today] start
function openTodaySheet(){
  const ov = document.createElement("div"); ov.className = "sheet-ov";
  const box = document.createElement("div"); box.className = "sheet-box";
  const head = document.createElement("div"); head.className = "sheet-head";
  const t = document.createElement("span"); t.textContent = "আজকের আয়াত";
  const x = document.createElement("button"); x.textContent = "{{close}}"; x.setAttribute("aria-label", "বন্ধ করুন");
  const close = (refresh) => { ov.remove(); if (refresh && mode === "quran") renderHome(); };
  x.onclick = () => close(true);
  ov.onclick = (e) => { if (e.target === ov) close(true); };
  head.appendChild(t); head.appendChild(x);
  box.appendChild(head); box.appendChild(buildAotdCard()); box.appendChild(buildGoalCard());
  box.addEventListener("click", (e) => { if (e.target.closest(".aotd-link")) close(false); });
  ov.appendChild(box); document.body.appendChild(ov);
}
// [SHEET: Today] end
// [DATA: Ramadan, Kalima, QX_SECTIONS + qxRow] start
/* --- More page and list pages for new sections (list pattern) --- */
var RAMADAN_ARTICLE = {
  intro: "রমজান রহমত, মাগফিরাত ও নাজাতের মাস। এই মাসে কুরআন নাজিল হয়েছে, রোজা ফরজ করা হয়েছে এবং জান্নাতের দরজাগুলো খুলে দেওয়া হয়। রোজা শুধু না খেয়ে থাকা নয় — চোখ, কান, জিহ্বা ও মনকে গুনাহ থেকে বাঁচিয়ে রাখাই আসল রোজা।",
  quotes: [
    { kind: "কুরআন", ar: "يَا أَيُّهَا الَّذِينَ آمَنُوا كُتِبَ عَلَيْكُمُ الصِّيَامُ كَمَا كُتِبَ عَلَى الَّذِينَ مِنْ قَبْلِكُمْ لَعَلَّكُمْ تَتَّقُونَ", bn: "হে ঈমানদারগণ! তোমাদের উপর রোজা ফরজ করা হয়েছে, যেমন ফরজ করা হয়েছিল তোমাদের পূর্ববর্তীদের উপর — যাতে তোমরা তাকওয়া অর্জন করতে পারো।", ref: "সূরা আল-বাকারা ২:১৮৩" },
    { kind: "কুরআন", ar: "شَهْرُ رَمَضَانَ الَّذِي أُنْزِلَ فِيهِ الْقُرْآنُ هُدًى لِلنَّاسِ وَبَيِّنَاتٍ مِنَ الْهُدَى وَالْفُرْقَانِ", bn: "রমজান মাস — এ মাসেই কুরআন নাজিল হয়েছে, মানুষের জন্য হিদায়াত এবং সত্য-মিথ্যার পার্থক্যকারী সুস্পষ্ট নিদর্শন হিসেবে।", ref: "সূরা আল-বাকারা ২:১৮৫" },
    { kind: "হাদিস", ar: "مَنْ صَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ", bn: "যে ব্যক্তি ঈমান ও সওয়াবের আশায় রমজানে রোজা রাখে, তার আগের সব গুনাহ ক্ষমা করে দেওয়া হয়।", ref: "সহিহ বুখারি ৩৮, সহিহ মুসলিম ৭৬০" },
    { kind: "হাদিস", ar: "الصِّيَامُ جُنَّةٌ", bn: "রোজা হলো ঢাল স্বরূপ — যা বান্দাকে জাহান্নাম থেকে রক্ষা করে।", ref: "সহিহ বুখারি ১৮৯৪, সহিহ মুসলিম ১১৫১" }
  ]
};
var KALIMA_DATA = [
  { num: "১", title: "কালিমা তাইয়্যিবা", ar: "لَا إِلَهَ إِلَّا اللهُ مُحَمَّدٌ رَسُولُ اللهِ", bn: "আল্লাহ ছাড়া কোনো সত্য ইলাহ নেই, মুহাম্মাদ ﷺ আল্লাহর রাসূল।", ref: "সূত্র: সহিহ বুখারি ও সহিহ মুসলিম — লা ইলাহা ইল্লাল্লাহ-এর ফজিলত" },
  { num: "২", title: "কালিমা শাহাদাত", ar: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ", bn: "আমি সাক্ষ্য দিচ্ছি, আল্লাহ ছাড়া কোনো সত্য ইলাহ নেই এবং মুহাম্মাদ ﷺ তাঁর বান্দা ও রাসূল।", ref: "সূত্র: সহিহ বুখারি ৮, সহিহ মুসলিম ১৬ — ইসলামের ৫ ভিত্তি" },
  { num: "৩", title: "কালিমা তামজিদ", ar: "سُبْحَانَ اللهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَهَ إِلَّا اللهُ وَاللهُ أَكْبَرُ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ الْعَلِيِّ الْعَظِيمِ", bn: "আল্লাহ পবিত্র, সব প্রশংসা আল্লাহর, আল্লাহ ছাড়া কোনো ইলাহ নেই, আল্লাহ সবচেয়ে বড়; মহান আল্লাহ ছাড়া কোনো শক্তি-ক্ষমতা নেই।", ref: "সূত্র: সহিহ মুসলিম — তাসবিহ, তাহমিদ, তাহলিল ও তাকবিরের ফজিলত" },
  { num: "৪", title: "কালিমা তাওহিদ", ar: "لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ يُحْيِي وَيُمِيتُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ", bn: "আল্লাহ ছাড়া কোনো ইলাহ নেই, তিনি এক, তাঁর কোনো শরিক নেই; রাজত্ব ও প্রশংসা তাঁরই, তিনি জীবন-মৃত্যু দেন, তিনি সবকিছুর ওপর ক্ষমতাবান।", ref: "সূত্র: সহিহ বুখারি ৩২৯৩, সহিহ মুসলিম ২৬৯১" },
  { num: "৫", title: "কালিমা আস্তাগফার", ar: "أَسْتَغْفِرُ اللهَ رَبِّي مِنْ كُلِّ ذَنْبٍ وَأَتُوبُ إِلَيْهِ", bn: "আমি আমার রব আল্লাহর কাছে সব গুনাহ থেকে ক্ষমা চাই এবং তাঁর দিকেই ফিরে আসি।", ref: "সূত্র: সহিহ বুখারি ৬৩০৬ — ইস্তিগফার ও সাইয়্যিদুল ইস্তিগফারের ফজিলত" }
];

var QX_SECTIONS = {
  ramadan: { icon: "i_ramadan", title: "রমজান", sub: "রোজা ও রমজানের আমল" },
  kalima: { icon: "i_kalima", title: "কালিমা", sub: "ঈমানের ঘোষণা" },
  hajj: { icon: "i_hajj", title: "হজ্জ", sub: "হজ্জের পরিচিতি" },
  zakat: { icon: "i_zakat", title: "যাকাত", sub: "যাকাতের পরিচিতি" },
  books: { icon: "article", title: "বই ও অনুচ্ছেদ", sub: "বই ও লেখা" }
};
function qxRow(icon, title, sub, onclick){
  const b = mk("button", "qx-row");
  b.type = "button";

  // Only fixed icon tokens are rendered as markup; all user-facing text stays text.
  const iconEl = mk("span", "qx-row-ic");
  iconEl.innerHTML = "{{" + icon + "}}";

  const textEl = mk("span", "qx-row-tx");
  const titleEl = mk("b", "", title == null ? "" : String(title));
  textEl.appendChild(titleEl);
  if (sub) textEl.appendChild(mk("small", "", String(sub)));

  const goEl = mk("span", "qx-row-go");
  goEl.innerHTML = "{{chevron_right}}";

  b.appendChild(iconEl);
  b.appendChild(textEl);
  b.appendChild(goEl);
  b.onclick = onclick;
  return b;
}
// [DATA: Ramadan, Kalima, QX_SECTIONS + qxRow] end
// [PAGE-TOOLS: grid/list + card show/hide sheet] start
/* --- Page toolbar (Home and My Space): grid/list view, show/hide cards, reorder cards ---
   Choices are saved in localStorage and survive a refresh. Each page has its own keys:
     view:  quranix_view_home / quranix_view_myspace    ("grid" = default, "list")
     cards: quranix_cards_home / quranix_cards_myspace  ({ order: [id...], hidden: [id...] })
   qxPageTools(page, groups, onChange) builds the toolbar; groups = [{ title, items: [{ id, title, icon }] }]
   in default order (icon is optional). */
const QX_VIEW_KEY = { home: "quranix_view_home", myspace: "quranix_view_myspace" };
const QX_CARDS_KEY = { home: "quranix_cards_home", myspace: "quranix_cards_myspace" };
const QX_DASH_EDIT_PATH = "M11,11V4H22v7H11ZM2,20V13H12v7H2Zm0-9V4H9v7H2ZM13,9h7V6H13V9ZM4,18h6V15H4v3ZM4,9H7V6H4V9Zm9,0Zm-3,6ZM7,9Zm7,13V18.93l5.53-5.5q0.22-0.22 0.5-0.32T20.58,13q0.3,0 0.57,0.11q0.27,0.11 0.5,0.34l0.93,0.93q0.22,0.22 0.32,0.5T23,15.43t-0.1,0.56T22.58,16.5L17.08,22H14Zm7.5-6.58L20.58,14.5l0.92,0.92Zm-6,5.08h0.95l3.03-3.05l-0.45-0.47l-0.48-0.45L15.5,19.55V20.5Zm3.53-3.52l-0.48-0.45l0.93,0.93l-0.45-0.47Z";
function qxPageView(page){
  try{ return localStorage.getItem(QX_VIEW_KEY[page]) === "list" ? "list" : "grid"; }catch(e){ return "grid"; }
}
/* Cards hidden by default (they stay in the dashboard editor's "can add" list and can be added back). */
const QX_DEFAULT_HIDDEN = { home: ["prayer", "quran", "dua"], myspace: ["downloads", "backup"] };
function qxPageCfg(page){
  const dh = (QX_DEFAULT_HIDDEN[page] || []).slice();
  try{
    const raw = localStorage.getItem(QX_CARDS_KEY[page]);
    if (raw === null) return { order: [], hidden: dh };   // Never reordered = default order.
    const c = JSON.parse(raw) || {};
    return { order: Array.isArray(c.order) ? c.order : [], hidden: Array.isArray(c.hidden) ? c.hidden : [] };
  }catch(e){ return { order: [], hidden: dh }; }
}
function qxPageCfgReset(page){
  try{ localStorage.removeItem(QX_CARDS_KEY[page]); }catch(e){}
}
function qxPageCfgSave(page, cfg){
  try{ localStorage.setItem(QX_CARDS_KEY[page], JSON.stringify(cfg)); }catch(e){}
}
/* items = [{id,...}] in default order becomes { all: ordered (including hidden), visible: ordered (excluding hidden) }. */
function qxPageArrange(page, items){
  const c = qxPageCfg(page);
  const pos = (id) => { const i = c.order.indexOf(id); return i < 0 ? 1e6 + items.findIndex(x => x.id === id) : i; };
  const all = items.slice().sort((a, b) => pos(a.id) - pos(b.id));
  return { all: all, visible: all.filter(x => c.hidden.indexOf(x.id) < 0) };
}
function qxOpenCardSheet(page, groups, onChange){
  if (document.querySelector(".qx-de-ov")) return;
  const pn = ({ home: "হোম", myspace: "লাইব্রেরি" })[page] || "";
  const bnNum = (n) => (typeof toBn === "function" ? toBn(n) : String(n));
  const ov = document.createElement("div"); ov.className = "ac-ov qx-de-ov"; ov.style.zIndex = "130";
  const box = document.createElement("div"); box.className = "ac-box qx-de-box";
  box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "ড্যাশবোর্ড সাজান");
  ov.appendChild(box); document.body.appendChild(ov);
  const onKey = (e) => {
    if (!ov.isConnected) { document.removeEventListener("keydown", onKey); return; }
    if (e.key === "Escape") { e.preventDefault(); close(); }
  };
  const close = () => { document.removeEventListener("keydown", onKey); ov.remove(); };
  document.addEventListener("keydown", onKey);
  ov.onclick = (e) => { if (e.target === ov) close(); };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const icoHtml = (it) => (it.icon ? qxIco(it.icon) : "");
  const changed = (focusId) => { try{ onChange(); }catch(e){} draw(focusId); };

  /* Saves the new order of a group's visible items; the rest go to the hidden list. */
  function applyGroup(gi, shownIds, focusId){
    const all = groups[gi].items.map(x => x.id);
    const hid = all.filter(id => shownIds.indexOf(id) < 0);
    const c = qxPageCfg(page);
    c.order = c.order.filter(id => all.indexOf(id) < 0).concat(shownIds, hid);
    c.hidden = c.hidden.filter(id => all.indexOf(id) < 0).concat(hid);
    qxPageCfgSave(page, c); changed(focusId);
  }
  const shownOf = (gi) => qxPageArrange(page, groups[gi].items).visible.map(x => x.id);

  function startDrag(e, row, list, gi){
    if (e.button != null && e.button > 0) return;
    e.preventDefault();
    // Listen on window: moving the row in the DOM drops pointer capture on the grip
    const id = e.pointerId, grab = e.clientY - row.getBoundingClientRect().top;
    let y = e.clientY, frame = 0;
    row.classList.add("dragging");
    const place = () => {
      row.style.transform = "";
      let before = null;
      const sibs = list.querySelectorAll(".qx-de-row:not(.dragging)");
      for (let i = 0; i < sibs.length; i++) {
        const r = sibs[i].getBoundingClientRect();
        if (y < r.top + r.height / 2) { before = sibs[i]; break; }
      }
      if (before) { if (row.nextElementSibling !== before) list.insertBefore(row, before); }
      else if (list.lastElementChild !== row) list.appendChild(row);
      // The row follows the finger but stays inside its own group
      const lr = list.getBoundingClientRect(), rr = row.getBoundingClientRect();
      const top = Math.max(lr.top, Math.min(lr.bottom - rr.height, y - grab));
      row.style.transform = "translateY(" + (top - rr.top) + "px)";
    };
    const tick = () => {
      if (!row.isConnected) return stop();
      const br = box.getBoundingClientRect(), old = box.scrollTop;
      if (y < br.top + 60) box.scrollTop -= 8; else if (y > br.bottom - 60) box.scrollTop += 8;
      if (box.scrollTop !== old) place();
      frame = requestAnimationFrame(tick);
    };
    const move = (ev) => { if (ev.pointerId === id) { y = ev.clientY; place(); } };
    const stop = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
    };
    const up = (ev) => {
      if (ev.pointerId !== id) return;
      stop();
      if (!row.isConnected) return;
      row.style.transform = "";
      row.classList.remove("dragging");
      applyGroup(gi, Array.prototype.map.call(list.querySelectorAll(".qx-de-row"), r => r.dataset.id));
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    frame = requestAnimationFrame(tick);
  }

  function draw(focusId){
    const top = box.scrollTop; box.innerHTML = "";
    const head = el("div", "qx-de-head");
    const ttlWrap = el("div", "qx-de-ttl");
    ttlWrap.appendChild(el("h3", null, "ড্যাশবোর্ড সাজান"));
    ttlWrap.appendChild(el("p", null, (pn ? pn + " পেজে" : "পেজে") + " যা দেখতে চান বেছে নিন"));
    const reset = el("button", "qx-de-reset"); reset.type = "button"; reset.innerHTML = qxIco("refresh") + "<span>ডিফল্ট</span>";
    reset.onclick = () => { qxPageCfgReset(page); changed(); };
    head.append(ttlWrap, reset); box.appendChild(head);

    const arranged = groups.map((g, gi) => qxPageArrange(page, g.items));
    const totalShown = arranged.reduce((n, a) => n + a.visible.length, 0);
    const hiddenAll = [];
    arranged.forEach((a, gi) => a.all.forEach(it => { if (a.visible.indexOf(it) < 0) hiddenAll.push({ gi: gi, it: it }); }));

    const sec1 = el("div", "qx-de-sec");
    sec1.append(el("span", null, (page === "home" ? "হোমে" : (pn ? pn + " পেজে" : "পেজে")) + " দেখাচ্ছে"), el("span", null, bnNum(totalShown) + "টি"));
    box.appendChild(sec1);
    const card = el("div", "qx-de-card");
    if (!totalShown) card.appendChild(el("div", "qx-de-empty", "কিছুই দেখানো হচ্ছে না। নিচ থেকে যোগ করুন।"));
    arranged.forEach((a, gi) => {
      if (!a.visible.length) return;
      if (groups.length > 1) card.appendChild(el("div", "qx-de-gt", groups[gi].title));
      const list = el("div", "qx-de-list");
      a.visible.forEach((it, i) => {
        const row = el("div", "qx-de-row"); row.dataset.id = it.id;
        const grip = el("button", "qx-de-grip"); grip.type = "button";
        grip.setAttribute("aria-label", it.title + " — সরাতে টেনে ধরুন, কিবোর্ডে ওপর-নিচ তীর চাপুন");
        grip.innerHTML = "<i></i><i></i><i></i><i></i><i></i><i></i>";
        grip.setAttribute("data-no-swipe", "");
        grip.addEventListener("pointerdown", (e) => startDrag(e, row, list, gi));
        grip.addEventListener("keydown", (e) => {
          if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
          e.preventDefault();
          const ids = shownOf(gi), idx = ids.indexOf(it.id), j = idx + (e.key === "ArrowUp" ? -1 : 1);
          if (j < 0 || j >= ids.length) return;
          const tmp = ids[idx]; ids[idx] = ids[j]; ids[j] = tmp;
          applyGroup(gi, ids, it.id);
        });
        const num = el("span", "qx-de-num", bnNum(i + 1));
        const ic = el("span", "qx-de-ic"); ic.innerHTML = icoHtml(it);
        const name = el("span", "qx-de-name", it.title);
        const rm = el("button", "qx-de-rm"); rm.type = "button"; rm.setAttribute("aria-label", it.title + " সরান"); rm.innerHTML = qxIco("close");
        rm.onclick = () => applyGroup(gi, shownOf(gi).filter(id => id !== it.id));
        row.append(grip, num, ic, name, rm); list.appendChild(row);
      });
      card.appendChild(list);
    });
    box.appendChild(card);

    const sec2 = el("div", "qx-de-sec");
    sec2.append(el("span", null, "যোগ করতে পারেন"), el("span", null, bnNum(hiddenAll.length) + "টি"));
    box.appendChild(sec2);
    const addGrid = el("div", "qx-de-add");
    if (!hiddenAll.length) addGrid.appendChild(el("div", "qx-de-empty", "সবকিছুই যোগ করা আছে।"));
    hiddenAll.forEach(h => {
      const b = el("button", "qx-de-addcard"); b.type = "button"; b.setAttribute("aria-label", h.it.title + " যোগ করুন");
      const ic = el("span", "qx-de-ic"); ic.innerHTML = icoHtml(h.it);
      const plus = el("span", "qx-de-plus"); plus.innerHTML = qxIco("add");
      b.append(ic, el("span", "qx-de-name", h.it.title), plus);
      b.onclick = () => applyGroup(h.gi, shownOf(h.gi).concat([h.it.id]));
      addGrid.appendChild(b);
    });
    box.appendChild(addGrid);

    const foot = el("div", "ac-row");
    const done = el("button", "ac-btn"); done.type = "button"; done.textContent = "সম্পন্ন"; done.onclick = close;
    foot.appendChild(done); box.appendChild(foot);

    box.scrollTop = top;
    if (focusId) { const id = String(focusId); const row = Array.from(box.querySelectorAll(".qx-de-row")).find(function(el){ return el.dataset.id === id; }); const g = row && row.querySelector(".qx-de-grip"); if (g) g.focus(); }
  }
  draw();
}
function qxPageTools(page, groups, onChange){
  const bar = document.createElement("div"); bar.className = "qx-page-tools"; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "কার্ড ভিউ ও কাস্টমাইজ");
  const mkBtn = (html, label, fn) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "qx-tool-btn";
    b.setAttribute("aria-label", label); b.title = label; b.innerHTML = html; b.onclick = fn;
    return b;
  };
  const view = qxPageView(page);
  const next = view === "grid" ? "list" : "grid";
  /* Grid view shows the list icon; list view shows the grid icon (the icon of the next view). */
  bar.appendChild(mkBtn(qxIco(next === "grid" ? "grid_view" : "view_list"), next === "grid" ? "গ্রিড ভিউ" : "লিস্ট ভিউ", () => {
    try{ localStorage.setItem(QX_VIEW_KEY[page], next); }catch(e){}
    onChange();
  }));
  window.qxPageEditCtx = { page: page, groups: groups, onChange: onChange };   // Long press opens the dashboard editor.
  bar.appendChild(mkBtn('<span class="ms" style="font-weight:300">dashboard_2_edit</span>', "ড্যাশবোর্ড সাজান — কার্ড সাজান, যোগ ও সরান", () => qxOpenCardSheet(page, groups, onChange)));
  return bar;
}
// [PAGE-TOOLS: grid/list + card show/hide sheet] end
// [PAGE: Home Dashboard] start
// Home hero: resume reading or listening, whichever was last, with live date and time
// Bangla day part for the 12-hour clock
function qxHomeDayPart(h){
  if(h >= 4 && h < 6) return "ভোর";
  if(h >= 6 && h < 12) return "সকাল";
  if(h >= 12 && h < 15) return "দুপুর";
  if(h >= 15 && h < 18) return "বিকাল";
  if(h >= 18 && h < 20) return "সন্ধ্যা";
  return "রাত";
}
function qxHomeNowText(){
  const d = new Date(), h = d.getHours();
  const months = ["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"];
  const days = ["রবিবার","সোমবার","মঙ্গলবার","বুধবার","বৃহস্পতিবার","শুক্রবার","শনিবার"];
  const time = (h % 12 || 12) + ":" + String(d.getMinutes()).padStart(2, "0");
  return toBn(d.getDate()) + " " + months[d.getMonth()] + ", " + days[d.getDay()] +
    " · " + qxHomeDayPart(h) + " " + toBn(time) + "টা";
}
function qxHomeClockTick(){
  if(document.hidden) return;
  const el = document.querySelector(".qx-home-hero-date");
  if(!el) return;
  const text = qxHomeNowText();
  if(el.textContent !== text) el.textContent = text;
}
setInterval(qxHomeClockTick, 5000);
document.addEventListener("visibilitychange", qxHomeClockTick);

function qxHomeHero(){
  const pos = (typeof last !== "undefined" && last) ? last : null;
  let heard = null;
  try{ heard = JSON.parse(localStorage.getItem("qx_last_audio")); }catch(e){}
  const listening = !!(heard && heard.s && (heard.at || 0) > ((pos && pos.at) || 0));

  let title = pos ? "পড়া চালিয়ে যান" : "কুরআন পড়া শুরু করুন";
  let sub = "সূরা, পারা বা মুসহাফ থেকে শুরু করুন";
  if(listening){
    title = "শোনা চালিয়ে যান";
    sub = "সূরা " + toBn(heard.s) + (heard.a ? " · আয়াত " + toBn(heard.a) : "");
  } else if(pos){
    if(pos.t === "s") sub = "সূরা " + toBn(pos.n) + (pos.y ? " · আয়াত " + toBn(pos.y) : "");
    else if(pos.t === "j") sub = "পারা " + toBn(pos.n);
    else if(pos.t === "m") sub = "মুসহাফ · পৃষ্ঠা " + toBn(pos.n);
    else sub = "শেষ যেখানে পড়া থেমেছে";
  }
  const listen = async function(){
    if(heard.full) return window.qxToggleFullSurahAudio(heard.s, true);
    await openSurah(heard.s, 0, heard.a);
    playAyahFromList(window._activeAyahList || [], heard.s, heard.a);
  };
  const read = function(){
    if(pos && pos.t === "s") return openSurah(pos.n, pos.y, pos.ayah || null);
    if(pos && pos.t === "j") return openJuz(pos.n, pos.y);
    if(pos && pos.t === "m" && typeof window.qxShowMushafPage === "function") return window.qxShowMushafPage(pos.n);
    tab = "all"; renderTabs(); setMode("quran");
  };

  const hero = mk("section", "qx-home-hero");
  const tx = mk("div", "qx-home-hero-tx");
  tx.appendChild(mk("b", "", title));
  tx.appendChild(mk("span", "qx-home-hero-sub", sub));
  tx.appendChild(mk("small", "qx-home-hero-date", qxHomeNowText()));
  const btn = mk("button", "qx-home-hero-btn");
  btn.type = "button";
  btn.setAttribute("aria-label", title);
  btn.innerHTML = qxIco(listening ? "play_arrow" : "menu_book", true);
  btn.onclick = listening ? listen : read;
  const resume = mk("div", "qx-home-resume");
  resume.append(tx, btn);
  hero.appendChild(resume);
  qxHomeHeroArt(hero);
  return hero;
}

// Hero banner; the resume card stays if the image fails to load.
function qxHomeHeroArt(hero){
  const banner = mk("div", "qx-home-hero-banner");
  const img = mk("img", "qx-home-hero-img");
  img.src = "assets/images/quranix-brand-hero.webp";
  img.alt = "Quranix";
  img.decoding = "async";
  img.onerror = function(){ banner.remove(); };
  banner.appendChild(img);
  hero.classList.add("has-pic");
  hero.prepend(banner);
}

function renderHomeDashboard(){
  showOther("হোম");
  const groups = [
    {
      title: "দ্রুত প্রবেশ",
      items: [
        { id:"prayer", icon:"mosque", title:"নামাজ", sub:"নামাজের সময় ও কিবলা", action:function(){ setMode("prayer"); } },
        { id:"quran", icon:"i_quran", title:"আল-কুরআন", sub:"সূরা, পারা ও বিষয়ভিত্তিক পাঠ", action:function(){ tab="all"; renderTabs(); setMode("quran"); } },
        { id:"mushaf", icon:"auto_stories", title:"মুসহাফ পাঠ", sub:"ইন্দোপাক ও মাদানি মুসহাফ", action:function(){ if(typeof window.qxOpenMushaf === "function") window.qxOpenMushaf(); } },
        { id:"dua", icon:"i_dua", title:"দোয়া ও তাসবিহ", sub:"দোয়া পড়ুন ও তাসবিহ গণনা করুন", action:function(){ setMode("dua"); } },
        { id:"hadith", icon:"i_hadith", title:"হাদিস", sub:"হাদিসগ্রন্থ ও বিষয়ভিত্তিক পাঠ", action:function(){ setMode("hadith"); } },
        { id:"tafsir", icon:"q_tafsir", title:"তাফসির", sub:"আয়াতভিত্তিক বিস্তারিত ব্যাখ্যা", action:function(){ tab="tafsir"; renderTabs(); setMode("quran"); } }
      ]
    },
    {
      title: "আরও ব্যবহার করুন",
      items: [
        { id:"tracker", icon:"bar_chart", title:"আমল ট্র্যাকার", sub:"দৈনন্দিন আমলের অগ্রগতি", action:function(){ setMode("tracker"); } },
        { id:"ramadan", icon:"i_ramadan", title:"রমজান", sub:"রমজানের তথ্য ও আমল", action:function(){ setMode("ramadan"); } },
        { id:"hijri", icon:"i_hijri", title:"হিজরি ক্যালেন্ডার", sub:"হিজরি তারিখ ও মাস", action:function(){ setMode("hijri"); } },
        { id:"asma", icon:"i_asma", title:"আসমাউল হুসনা", sub:"আল্লাহর সুন্দর নামসমূহ", action:function(){ setMode("asma"); } }
      ]
    }
  ];
  const editGroups = groups.map(function(group){
    return { title:group.title, items:group.items.map(function(item){ return { id:item.id, title:item.title, icon:item.icon }; }) };
  });

  const draw = function(){
    app.innerHTML = "";
    app.appendChild(qxHomeHero());
    app.appendChild(qxPageTools("home", editGroups, draw));

    groups.forEach(function(group){
      const section = mk("section", "qx-home-group");
      section.appendChild(mk("h2", "qx-more-tools-divider", group.title));
      const list = mk("div", "qx-list qx-list-spaced qx-vw-" + qxPageView("home"));
      list.classList.add("qx-home-dashboard-grid");
      const arranged = qxPageArrange("home", group.items.map(function(item){ return { id:item.id, item:item }; })).visible;
      arranged.forEach(function(entry){
        const item = entry.item;
        const card = qxRow(item.icon, item.title, item.sub, item.action);
        list.appendChild(card);
      });
      if(arranged.length) section.appendChild(list);
      if(arranged.length) app.appendChild(section);
    });
  };
  draw();
}
// [PAGE: Home Dashboard] end
// [PAGE: Section (generic list pages)] start

// [PAGE: Section (generic list pages)] start
function qxSecSource(card, ref){
  if(!ref) return;
  card.appendChild(qxNmSource(String(ref).replace(/^সূত্র:\s*/, "")));
}
function qxSecQuote(card, q){
  const ar = mk("div", "ar", q.ar);
  ar.dir = "rtl"; ar.lang = "ar";
  card.appendChild(ar);
  card.appendChild(mk("div", "bn", q.bn));
  qxSecSource(card, q.ref);
}
// The running or next Ramadan.
function qxRamadanPeriod(today){
  const dates = [];
  let unconfirmed = false;
  // Start 33 days back so a running Ramadan lists from day 1.
  for(let i=-33;i<430;i++){
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate()+i);
    const h = window.qxHijri(d);
    if(h && h.month === 9){
      if(!dates.length) unconfirmed = !!h.unconfirmed;
      dates.push(d);
    } else if(dates.length){
      if(dates[dates.length-1] >= today) break;
      dates.length = 0;
    }
  }
  return dates.length ? { dates, unconfirmed } : null;
}

// Ramadan times follow the chosen location's time zone when the setting is "auto".
function qxRamadanTimes(d){
  const times = calcDay(d,loc.lat,loc.lng,asrF);
  const zone = tzMode === "auto" ? qxPrayerTimeZone() : null;
  if(!zone) return times;
  const noon = new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);
  const offset = qxTimeZoneOffset(noon,zone);
  if(offset === null) return times;
  const shift = (offset + noon.getTimezoneOffset()) * 60000;
  ["fajr","maghrib"].forEach(function(k){ if(times[k]) times[k] = new Date(times[k].getTime() + shift); });
  return times;
}
// A time with a Bangla day part instead of AM/PM.
function qxRamadanClock(t, evening){
  if(!t) return "—";
  const h = t.getHours();
  const part = evening
    ? (h < 16 ? "দুপুর" : h < 17 ? "বিকাল" : h < 20 ? "সন্ধ্যা" : "রাত")
    : (h < 3 ? "রাত" : h < 6 ? "ভোর" : "সকাল");
  return part + " " + toBn((h % 12 || 12) + ":" + String(t.getMinutes()).padStart(2,"0"));
}

// Built on demand for the header popups; onLeave closes the popup.
function qxBuildRamadanCalendar(onLeave){
  const now = new Date();
  const today = new Date(now.getFullYear(),now.getMonth(),now.getDate());
  let period = null;
  try { period = qxRamadanPeriod(today); } catch(e){}
  const card = mk("section","qx-rm-calendar");
  card.appendChild(mk("div","qx-rm-year", period ? "রমজান " + toBn(period.dates[0].getFullYear()) : "তারিখ পাওয়া যায়নি"));
  if(!period || !period.dates.length){
    card.appendChild(mk("p","note","এই ব্রাউজারে হিজরি ক্যালেন্ডার সমর্থিত নয়।"));
  } else {
    const locBtn = mk("button","qx-rm-loc-btn");
    locBtn.type = "button";
    const pin = mk("span","ms","location_on");
    pin.setAttribute("aria-hidden","true");
    locBtn.append(pin, mk("span","",loc && loc.n ? loc.n : "জায়গা বেছে নিন"));
    locBtn.setAttribute("aria-label","জায়গা বদলান: " + (loc && loc.n ? loc.n : "বাছা হয়নি"));
    locBtn.onclick = function(){ if(onLeave) onLeave(); prayerSubTab="times"; setMode("prayer"); };
    card.appendChild(locBtn);
    const table = mk("div","qx-rm-days");
    const todayKey = today.getTime();
    const part = function(d,options){ return d.toLocaleDateString("bn-BD",options); };
    period.dates.forEach(function(d,i){
      const times = qxRamadanTimes(d);
      const row = mk("div","qx-rm-day"+(d.getTime()===todayKey?" today":""));
      const date = mk("span","qx-rm-date");
      date.append(mk("b","",toBn(i+1)), document.createTextNode(" · " + part(d,{weekday:"short"}) + " " + part(d,{day:"numeric"}) + " " + part(d,{month:"short"})));
      const time = function(label,value){
        const cell = mk("span","qx-rm-time");
        cell.append(mk("small","",label), document.createTextNode(value));
        return cell;
      };
      row.append(date, time("সেহরি শেষ", qxRamadanClock(times.fajr,false)), time("ইফতার", qxRamadanClock(times.maghrib,true)));
      table.appendChild(row);
    });
    card.appendChild(table);
    card.appendChild(mk("small","qx-rm-note","তারিখ চাঁদ দেখার ওপর নির্ভর করে। সময় আপনার বাছা জায়গা ও হিসাবের পদ্ধতি অনুযায়ী; স্থানীয় ঘোষণার সাথে একটু পার্থক্য হতে পারে।"));
  }
  return card;
}
function renderSection(key){
  const sc = QX_SECTIONS[key];
  showOther("{{" + sc.icon + "}} " + sc.title);
  const page = mk("div", "qx-nm qx-sec-page" + (key === "kalima" ? " qx-kalima-page" : ""));
  if(key === "ramadan"){
    page.classList.add("qx-ramadan-page");
    const tabs = mk("div", "qx-rm-tabs");
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", "রমজান পৃষ্ঠা");
    const bookTab = mk("button", "qx-rm-tab", "বই");
    bookTab.type = "button";
    bookTab.id = "qxRamadanBookTab";
    bookTab.setAttribute("role", "tab");
    bookTab.setAttribute("aria-selected", "true");
    bookTab.setAttribute("aria-controls", "qxRamadanBookPanel");
    const infoTab = mk("button", "qx-rm-tab", "আগের তথ্য");
    infoTab.type = "button";
    infoTab.id = "qxRamadanInfoTab";
    infoTab.setAttribute("role", "tab");
    infoTab.setAttribute("aria-selected", "false");
    infoTab.setAttribute("aria-controls", "qxRamadanInfoPanel");
    tabs.append(bookTab, infoTab);
    page.appendChild(tabs);

    const bookPanel = mk("section", "qx-rm-panel qx-rm-book-panel");
    bookPanel.id = "qxRamadanBookPanel";
    bookPanel.setAttribute("role", "tabpanel");
    bookPanel.setAttribute("aria-labelledby", bookTab.id);
    bookPanel.appendChild(mk("h2", "qx-rm-book-title", "রমযান মাসের ৩০ আসর"));
    bookPanel.appendChild(mk("p", "qx-rm-book-credit", "লেখক: শায়খ মুহাম্মদ ইবন সালেহ আল-উসাইমীন (রহ.)"));
    bookPanel.appendChild(mk("p", "qx-rm-book-credit", "অনুবাদ: ড. আবু বকর মুহাম্মাদ যাকারিয়া ও আলী হাসান তৈয়ব"));
    bookPanel.appendChild(mk("p", "qx-rm-book-source", "প্রকাশনা ও মূল উৎস: IslamHouse"));
    const bookActions = mk("div", "qx-rm-book-actions");
    const bookOpen = mk("a", "qx-rm-book-link", "PDF খুলুন");
    bookOpen.href = "https://d1.islamhouse.com/data/bn/ih_books/single2/bn_ramzan_masher_30_ashor.pdf";
    bookOpen.target = "_blank";
    bookOpen.rel = "noopener noreferrer";
    bookOpen.setAttribute("aria-label", "IslamHouse-এ রমযান মাসের ৩০ আসর PDF খুলুন");
    const bookDownload = mk("a", "qx-rm-book-link secondary", "PDF ডাউনলোড");
    bookDownload.href = bookOpen.href;
    bookDownload.setAttribute("download", "bn_ramzan_masher_30_ashor.pdf");
    bookDownload.rel = "noopener noreferrer";
    bookActions.append(bookOpen, bookDownload);
    bookPanel.appendChild(bookActions);
    const bookFrame = document.createElement("iframe");
    bookFrame.className = "qx-rm-book-frame";
    bookFrame.src = bookOpen.href;
    bookFrame.title = "রমযান মাসের ৩০ আসর — PDF";
    bookFrame.loading = "lazy";
    bookFrame.referrerPolicy = "no-referrer";
    bookPanel.appendChild(bookFrame);
    page.appendChild(bookPanel);

    const infoPanel = mk("section", "qx-rm-panel qx-rm-info-panel");
    infoPanel.id = "qxRamadanInfoPanel";
    infoPanel.setAttribute("role", "tabpanel");
    infoPanel.setAttribute("aria-labelledby", infoTab.id);
    const intro = mk("div", "ayah qx-sec-card");
    const head = mk("div", "no");
    head.appendChild(mk("span", "ayah-number", "রমজান — রোজা ও রমজানের আমল"));
    intro.appendChild(head);
    intro.appendChild(mk("div", "bn", RAMADAN_ARTICLE.intro));
    infoPanel.appendChild(intro);
    RAMADAN_ARTICLE.quotes.forEach(function(q){
      const card = mk("div", "ayah qx-sec-card");
      const h = mk("div", "no");
      h.appendChild(mk("span", "ayah-number", q.kind));
      card.appendChild(h);
      qxSecQuote(card, q);
      infoPanel.appendChild(card);
    });
    infoPanel.hidden = true;
    page.appendChild(infoPanel);

    function selectRamadanTab(selected){
      const isBook = selected === "book";
      bookTab.classList.toggle("on", isBook);
      infoTab.classList.toggle("on", !isBook);
      bookTab.setAttribute("aria-selected", String(isBook));
      infoTab.setAttribute("aria-selected", String(!isBook));
      bookPanel.hidden = !isBook;
      infoPanel.hidden = isBook;
    }
    bookTab.onclick = function(){ selectRamadanTab("book"); };
    infoTab.onclick = function(){ selectRamadanTab("info"); };
  } else if(key === "kalima"){
    KALIMA_DATA.forEach(function(k){
      const card = mk("div", "ayah qx-sec-card");
      const h = mk("div", "no qx-sec-head");
      const left = mk("div", "qx-sec-left");
      left.appendChild(mk("span", "qx-num-badge", k.num));
      left.appendChild(mk("span", "ayah-number qx-sec-title", k.title));
      h.appendChild(left);
      const arrow = mk("span", "qx-tri-badge", "{{keyboard_arrow_down}}");
      h.appendChild(arrow);
      h.onclick = function(){
        const isOpen = card.classList.toggle("open");
        arrow.textContent = isOpen ? "{{keyboard_arrow_up}}" : "{{keyboard_arrow_down}}";
      };
      card.appendChild(h);
      const body = mk("div", "qx-sec-body");
      qxSecQuote(body, k);
      card.appendChild(body);
      page.appendChild(card);
    });
  } else {
    const card = mk("div", "ayah qx-sec-card");
    const empty = mk("div", "qx-empty");
    empty.innerHTML = "<b>এই বিভাগে এখনো কিছু যোগ হয়নি</b><small>কনটেন্ট যুক্ত হলে এখানে তালিকা আকারে দেখা যাবে।</small>";
    card.appendChild(empty);
    page.appendChild(card);
  }
  app.appendChild(page);
}
// [PAGE: Section (generic list pages)] end















 /* [APP-CORE] end */
// [QUICK-ACTIONS-BN: Bengali names + DOMContentLoaded apply] start
// Quick Actions Bengali names (grid/list, Home customization and dashboard edit now live in the Home and My Space page toolbar: qxPageTools)
window.QX_QUICK_ACTIONS_BN = {
  "hijri": "হিজরি ক্যালেন্ডার",
  "downloads": "ডাউনলোড",
  "source": "উৎস ও তথ্যসূত্র",
  "backup": "ব্যাকআপ ও রিস্টোর",
  "pwa": "Quranix অ্যাপ",
  "settings": "Settings",
  "font": "ফন্ট কাস্টমাইজেশন",
  "content-settings": "অনুবাদ, তাফসির ও অডিও",
  "prayer": "নামাজের সময়",
  "qibla": "কিবলা",
  "tasbih": "তাসবিহ",
  "tracker": "ট্র্যাকার",
  "khatm": "খতম"
};
function qxApplyQuickActionsBN(){
  try{
    document.querySelectorAll('.g-quick-btn').forEach(btn => {
      const key = btn.dataset.popup || btn.dataset.type || btn.textContent.trim().toLowerCase();
      const bn = window.QX_QUICK_ACTIONS_BN[key];
      if(bn){
        const label = btn.querySelector('.g-quick-label') || btn.querySelector('span:last-child');
        if(label) label.textContent = bn;
      }
    });
    document.querySelectorAll('.g-menu-item').forEach(item => {
      const key = item.dataset.popup;
      const bn = window.QX_QUICK_ACTIONS_BN[key];
      if(bn){
        // Keep existing Bengali text - already Bengali in HTML, ensure no English remains
      }
    });
  }catch(e){}
}
document.addEventListener('DOMContentLoaded', () => {
  try{ qxApplyQuickActionsBN(); }catch(e){}
});
setTimeout(() => { try{ qxApplyQuickActionsBN(); }catch(e){} }, 800);
// [QUICK-ACTIONS-BN: Bengali names + DOMContentLoaded apply] end