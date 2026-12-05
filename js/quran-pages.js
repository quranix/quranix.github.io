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
}
// [TABS: Quran tab bar] end

/* রিফ্রেশে বর্তমান মোড ও ট্যাব ধরে রাখা ("qxNav" কী-তে সেভ) */
var QX_NAV_MODES = ["quran","prayer","tasbih","dua","tracker","asma","hijri","hadith","more","saved","dict"];
function qxSaveNav(){ lsSet("qxNav", { mode: mode, tab: tab }); }
function qxRestoreNav(){
  const sv = lsGet("qxNav", null);
  if (!sv || typeof sv !== "object") return;
  if (QX_NAV_MODES.indexOf(sv.mode) !== -1 || (typeof QX_SECTIONS !== "undefined" && QX_SECTIONS[sv.mode])) mode = sv.mode;
  if (sv.tab === "home") tab = "home";
  else if (TABS.some(([k]) => k === sv.tab)) tab = sv.tab;
}
/* রিফ্রেশে বর্তমান মোড ও ট্যাব মনে রাখা (কী: quranix_view — রিসেটে নিজে মুছে যায়) */
function qxSaveView(){
  try { lsSet("quranix_view", { mode: mode, tab: tab === "bm" ? "all" : tab }); } catch(e){}
}
function qxRestoreView(){
  try {
    var v = lsGet("quranix_view", null); if (!v) return;
    var okModes = ["quran","prayer","tasbih","dua","tracker","asma","hijri","hadith","more","saved","dict"];
    var okTab = v.tab === "home" || TABS.some(function(t){ return t[0] === v.tab && t[0] !== "bm"; });
    var okMode = okModes.indexOf(v.mode) >= 0 || !!QX_SECTIONS[v.mode];
    if (okTab) tab = v.tab === "home" ? "home" : v.tab;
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

  if (mode === "prayer") return renderPrayer();
  if (mode === "tasbih") return renderTasbih();
  if (mode === "dua") return renderDua();
  if (mode === "tracker") return renderTracker();
  if (mode === "asma") return renderAsma();
  if (mode === "hijri") return renderHijri();
  if (mode === "hadith") return renderHadith();
  if (mode === "more") return renderMore();
  if (mode === "saved") return renderSaved();
  if (mode === "dict") return renderDictPage();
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
   ডেটা (QX_DICT150, QX_DICT150_CATS, QX_DICT150_SOURCE, QX_DICT150_MEANING_SRC) এখন data/dictionary.js-এ। নিচে শুধু UI কোড। */

let qxDict150Q = "", qxDict150Cat = 0;

function qxDict150Norm(s){
  return String(s || "").replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[آأإٱ]/g, "ا").toLowerCase();
}
function qxDict150CountText(d){
  return (d[5] ? "≈" : "") + toBn(d[4]) + " বার";
}

/* "আরও" পেজ থেকে খোলা অভিধান পেজ (mode = "dict") */
// [PAGE: Dictionary (More page wrapper)] start
function renderDictPage(){
  showOther("{{dictionary}} শব্দার্থ");
  renderDict();
}
// [PAGE: Dictionary (More page wrapper)] end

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
  titleEl.textContent = tab === "home" ? "Quranix" : "আল-কুরআন";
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
  if (tab === "bm") { tab = "all"; return setMode("saved"); }
  if (tab === "home") return;   /* home = tiles + label row only (built by buildHero) */
  const qVal = qEl.value.trim();
  /* home top boxes are built by buildHero() (4 square tiles) */
  if (last && tab !== "juz" && tab !== "all") {
    const sn = last.t === "s" ? surahs.find(x => x.number === last.n) : null;
    const nm = last.t === "s" ? (sn ? sn.englishName : "সূরা " + last.n) : "পারা " + toBn(last.n);
    const r = document.createElement("div"); r.className = "resume"; r.textContent = "শেষ পড়া: " + nm + " — চালিয়ে যান";
    r.onclick = () => last.t === "s" ? openSurah(last.n, last.y) : openJuz(last.n, last.y);
    app.appendChild(r);
  }
  if (tab === "juz") {
    app.appendChild(qxListHeading(toBn(30) + "টি পারা"));
    const juzGrid = qxListGrid();
    for (let i = 1; i <= 30; i++) {
      const juzItem = item(i, "পারা " + toBn(i), "Juz " + i, "", () => openJuz(i));
      juzItem.classList.add("surah-item");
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

    const k = bmKey(a);
    const isRead = goalData.readKeys.includes(k);
    if (isRead) d.classList.add("read-done");

    const readBtn = document.createElement("button");
    readBtn.type = "button";
    readBtn.setAttribute("aria-label", "পঠিত হিসেবে চিহ্নিত করুন");
    readBtn.className = "icon-btn";
    readBtn.title = "পঠিত হিসেবে চিহ্নিত করুন";
    readBtn.textContent = isRead ? "{{check_circle:f}}" : "{{radio_button_unchecked}}";
    readBtn.onclick = () => {
      const nowRead = toggleReadAyah(k);
      readBtn.textContent = nowRead ? "{{check_circle:f}}" : "{{radio_button_unchecked}}";
      d.classList.toggle("read-done", nowRead);
      showToast(nowRead ? `পঠিত চিহ্নিত (${toBn(goalData.readKeys.length)}/${toBn(goalData.target)})` : "পঠিত চিহ্ন সরানো হয়েছে");
    };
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
    if (ayahNotes[k]) setTimeout(() => renderNoteEl(ayahNotes[k]), 0);
    // Quick row order: audio, saved, copy, tafsir, then the ⋯ menu
    actions.appendChild(playBtn); actions.appendChild(st); actions.appendChild(copyBtn); actions.appendChild(tafseerBtn);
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
  saveScroll();
  readerRenderToken++;
  reading = null;
  qxReaderUserScrolled = false;
  qxReaderSessionAutoScroll = false;
};

// [HEADER-STATE] start
/* হোম পেজে লোগো। অন্য সব মেনু ও পেজে লোগোর জায়গায় ব্যাক বাটন বসে এবং শিরোনামে শুধু মূল আইটেমের নাম থাকে।
   হোম = কুরআন মোডের 'home' ট্যাব, রিডার ও ভিতরের পেজ বাদে। বডিতে qx-hdr-inner ক্লাস থাকলে লোগো লুকায়। */
function qxSyncHeader(){
  const body = document.body;
  const isHome = mode === "quran" && tab === "home" && !body.classList.contains("reader-active") && !body.classList.contains("inside-page");
  body.classList.toggle("qx-hdr-inner", !isHome);
  backBtn.style.display = isHome ? "none" : "inline-flex";
}
// [HEADER-STATE] end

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

// [PAGE: Surah Reader] start
async function openSurah(n, y, targetAyah){
  const renderToken = ++readerRenderToken;
  qxReaderUserScrolled = false;
  qxReaderSessionAutoScroll = !targetAyah;
  reading = last = {t:"s", n, y:0}; lsSet("last", last);
  const s = surahs.find(x => x.number === n);
  showReader(s ? s.englishName : "সূরা " + n);
  msg("লোড হচ্ছে…");
  try {
    const ayahs = await loadSurahAyahs(n);
    if (renderToken !== readerRenderToken) return;
    app.innerHTML = "";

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
  reading = last = {t:"j", n, y:0}; lsSet("last", last);
  showReader("পারা " + toBn(n));
  msg("লোড হচ্ছে…");
  try {
    const ayahs = await loadJuzAyahs(n);
    if (renderToken !== readerRenderToken) return;
    app.innerHTML = "";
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
  } catch(e) {
    if (renderToken === readerRenderToken) msg("লোড করা যায়নি। ইন্টারনেট চেক করে আবার চেষ্টা করুন।");
  }
}
// [PAGE: Juz Reader] end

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

