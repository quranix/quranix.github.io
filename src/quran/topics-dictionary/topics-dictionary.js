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
  // Sort: on the same row as Grid/List, as an icon button that opens the shared picker.
  const topicHeading = qxListHeading(toBn(uniqueTopics.length) + "টি বিষয়");
  const sortOpts = [["num","নম্বর ক্রম"],["count","সংখ্যা অনুযায়ী"],["pair","জোড়া অনুযায়ী"],["bn","বাংলা বর্ণক্রম"],["imp","গুরুত্ব অনুযায়ী"]];
  const sortWrap = qxSortDropdown(sortOpts, qxTopicSort, v => { qxTopicSort = v; renderTopics(); }, "বিষয় সাজানো");
  // heading: [count] ........ [sort icon] [single view toggle] - sort and toggle sit on the right
  const toggleEl = topicHeading.querySelector(".qx-view-toggle");
  topicHeading.insertBefore(sortWrap, toggleEl);
  app.appendChild(topicHeading);
  // Search bar: the input is not rebuilt (so typing on a Bangla keyboard is not broken); the list is only filtered.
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
  topicSearch.style.cssText = "flex:1 1 90px;min-width:90px;";
  topicHeading.insertBefore(topicSearch, sortWrap);
  if (!QX_TOPICS.length) return msg("এখনো কোনো বিষয় যোগ হয়নি");
  const grid = qxListGrid(true);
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
// [PAGE: Dictionary (Home navigation wrapper)] start
function renderDictPage(){
  showOther("{{dictionary}} শব্দার্থ");
  renderDict();
}
// [PAGE: Dictionary (Home navigation wrapper)] end
// [PAGE: Dictionary (tab)] start
function renderDict(){
  window.qxDict150CurrentDetail=null;
  app.innerHTML = "";
  const head = document.createElement("div");
  head.className = "bn";
  head.style.cssText = "opacity:.7;font-size:11px;font-style:italic;margin:2px 0 8px;text-align:center;";
  head.textContent = "*প্রতিটা শব্দের সংখ্যা চূড়ান্ত হিসাব নয়।";
  app.appendChild(head);
  // Category chips are now in the sort dropdown, same as the topics tab: [count] [dropdown] [grid/list].
  const dictHeading = qxListHeading(toBn(QX_DICT150.length) + "টি শব্দ");
  const catOpts = [[0, "সব"]].concat(QX_DICT150_CATS.slice(1).map((n, i) => [i + 1, n]));
  const dictSort = qxSortDropdown(catOpts, qxDict150Cat, v => { qxDict150Cat = v; renderDict(); }, "শব্দের ধরন");
  dictHeading.insertBefore(dictSort, dictHeading.querySelector(".qx-view-toggle"));
  /* The small search box now sits on the same heading row (left of the grid/list toggle); there is no full-width box below. */
  const dictSearch = qxSearchBox(qxDict150Q, "খুঁজুন…", "বাংলা অর্থ, আরবি শব্দ বা নম্বর (১–" + toBn(QX_DICT150.length) + ") লিখে শব্দার্থে খোঁজো", v => { qxDict150Q = v; renderDict150List(); });
  dictSearch.style.cssText = "flex:1 1 90px;min-width:90px;";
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
  const grid = qxListGrid(true);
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

/* Examples: the ayah's Arabic text and translation come from the app's own data (window.QURAN); the data file holds only the reference, the word position and the word. */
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
  link.style.paddingLeft = "8px"; /* The line does not touch the left edge. */
  link.textContent = nm + " · আয়াত " + toBn(x.a) + " {{chevron_right}}";
  link.onclick = () => openSurah(x.s, 0, x.a);
  card.appendChild(link);
  if (x.ar) {
    const ar = document.createElement("div"); ar.className = "ar";
    ar.setAttribute("lang", "ar"); ar.setAttribute("dir", "rtl");
    const tokens = x.ar.split(/\s+/).filter(Boolean);
    /* If a surah has Bismillah before ayah 1, it is not counted in the word count. */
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
  if(!window.qxRestoringBack && window.qxNav) qxNav.pushMode();
  window.qxDict150CurrentDetail=rank;
  showOther(d[2]);
  const card = document.createElement("div"); card.className = "ayah qx-sec-card qx-dict-detail";
  /* Same row: Arabic on the right, #number tag on the left. */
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
  /* If there is no root nothing is written, but the line keeps its space (\u00A0). */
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
  if(window.qxNav) qxNav.commitCurrentPageState();
}
window.qxRestoreDict150Detail=function(rank){
  const n=Number(rank), item=QX_DICT150[n-1];
  if(item) renderDict150Detail(item,n);
};
// [PAGE: Dictionary Detail] end
// [PAGE: Topic Detail] start
function renderTopicDetail(t){
  if(!window.qxRestoringBack && window.qxNav) qxNav.pushMode();
  window.qxTopicOpen=t;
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
  const grid = qxListGrid(true);
  t.ayahs.forEach(([sn, an]) => {
    const name = (window.QX_BN_SURAH && window.QX_BN_SURAH[sn - 1]) || ("সূরা " + toBn(sn));
    const ayahItem = item(toBn(an), name + " · আয়াত " + toBn(an), "সূরা " + toBn(sn) + ":" + toBn(an), "", () => openSurah(sn, 0, an));
    ayahItem.classList.add("surah-item");
    qxAddGridTag(ayahItem, "আয়াত");
    grid.appendChild(ayahItem);
  });
  app.appendChild(grid);
  if(window.qxNav) qxNav.commitCurrentPageState();
}
// [PAGE: Topic Detail] end