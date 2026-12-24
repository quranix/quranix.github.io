
/* --- Grid / list view of the Quran list (all tabs) ---
   The choice is saved in localStorage under "qxListView": "grid" or "list". */
function qxListView(){ return lsGet("qxListView", "grid") === "list" ? "list" : "grid"; }
function qxApplyListView(view){
  lsSet("qxListView", view);
  document.querySelectorAll(".surah-grid").forEach(g => g.classList.toggle("is-list", view === "list"));
  // Single toggle (dark/light pattern): button always shows the NEXT view icon — grid shown => list icon, list shown => grid icon
  document.querySelectorAll(".qx-view-btn").forEach(b => {
    const active = b.dataset.view === view;
    b.setAttribute("aria-pressed", String(active));
    b.classList.toggle("on", active);
  });
}
/* Quick toggles on the Surah list: Tajweed, Word-by-Word, Hifz.
   Each button clicks the real toggle in the grid menu and mirrors its "on" state. */
const QX_QUICK_TOGGLES = [["tajweedToggle", "{{palette}}", "তাজভিদ কালার"], ["wwToggle", "{{abc}}", "শব্দে শব্দে"], ["hifzToggle", "{{psychology}}", "হিফজ"]];
let qxQuickWatch = null;
function qxSyncQuickToggles(){
  document.querySelectorAll(".qx-quick-btn").forEach(b => {
    const src = document.getElementById(b.dataset.for);
    const on = !!(src && src.classList.contains("on"));
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", String(on));
  });
}
function qxQuickToggles(){
  const wrap = document.createElement("div");
  wrap.className = "qx-quick-toggles";
  QX_QUICK_TOGGLES.forEach(([id, icon, label]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "qx-quick-btn";
    b.dataset.for = id;
    b.title = label;
    b.setAttribute("aria-label", label);
    b.innerHTML = icon + "<span>" + label + "</span>";
    b.onclick = () => {
      const src = document.getElementById(id);
      if (src) src.click();
      setTimeout(qxSyncQuickToggles, 60);
    };
    wrap.appendChild(b);
  });
  const menu = document.getElementById("gQuick");
  if (menu && !qxQuickWatch) {
    qxQuickWatch = new MutationObserver(qxSyncQuickToggles);
    qxQuickWatch.observe(menu, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
  }
  setTimeout(qxSyncQuickToggles, 0);
  return wrap;
}
function qxListHeading(countText, extra){
  const heading = document.createElement("div");
  heading.className = "surah-list-heading";
  const count = document.createElement("span");
  count.textContent = countText;
  const toggle = document.createElement("div");
  toggle.className = "qx-view-toggle";
  const view = qxListView();
  [["grid", "{{grid_view}}", "গ্রিড ভিউ"], ["list", "{{list_alt}}", "লিস্ট ভিউ"]].forEach(([kind, icon, label]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "qx-view-btn";
    b.dataset.view = kind;
    b.textContent = icon;
    b.setAttribute("aria-label", label);
    b.setAttribute("aria-pressed", String(view === kind));
    b.classList.toggle("on", view === kind);
    b.onclick = () => qxApplyListView(kind);
    toggle.appendChild(b);
  });
  if (extra) heading.append(count, extra, toggle); else heading.append(count, toggle);
  return heading;
}
function qxListGrid(roomy){
  const grid = document.createElement("div");
  grid.className = "surah-grid" + (qxListView() === "list" ? " is-list" : "") + (roomy ? " qx-roomy" : "");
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
/* Sort applies to the topics tab; grid and list views use the same sort.
   Colors: this file's own variables - var(--qx-card-bg), var(--qx-border), var(--qx-meta-color), var(--qx-text-color), var(--qx-main-color) / var(--qx-on-main). No new hard-coded colors.
   Grid/List button: the existing .qx-view-btn rules (off = card-bg + meta, on = main-color + on-main).
   count = word count, high to low | pair = paired items side by side | bn = Bangla dictionary order | imp = importance in the Quran (number of ayahs it appears in, then count) */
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
    /* Serial number: the list's own running number (1, 2, 3...), independent of sorting. */
  } else {
    withSerial.sort((a, b) => b.t.count - a.t.count);
  }
  return withSerial;
}
/* --- One sort dropdown and one search box for all tabs (topics tab + word-meaning tab) ---
   qxSortDropdown(opts, current, onPick, ariaLabel): opts = [[value, label], ...]; a small icon button that opens the shared picker.
   qxSearchBox(value, placeholder, ariaLabel, onInput): the .qx-search box; the input is not rebuilt, the list is only filtered in onInput. */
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
  sortBtn.setAttribute("aria-haspopup", "dialog");
  sortBtn.setAttribute("aria-expanded", "false");
  sortBtn.textContent = "{{" + QX_SORT_ICON + "}}";
  // The options open in the shared picker (window.QXPicker in src/picker).
  sortBtn.onclick = (ev) => {
    ev.stopPropagation();
    window.QXPicker.open({
      anchor: sortBtn,
      title: ariaLabel,
      ariaLabel: ariaLabel,
      options: opts.map(([value, label]) => ({ value: value, label: label })),
      selectedValue: current,
      onSelect: onPick
    });
  };
  sortWrap.append(sortBtn);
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