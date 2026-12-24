/* Quranix Tafsir page module. Page-specific state, rendering and navigation live here. */
window.QX_TAFSIR = (function(){
  let deps = null, configured = false;
  let qxTfp = { s: 1, a: 1 }, qxTfpFont = 17, qxTfpRoomy = false;
  let qxTfpAr = true, qxTfpBn = true, qxTfpKeep = true;
  let qxTfpGroupsPromise = null;
  const qxTfpAyahCache = {};
  function configure(d){
    deps = d;
    if (!configured) {
      qxTfp = deps.lsGet("tfpPos", { s: 1, a: 1 });
      if (!qxTfp || !Number(qxTfp.s)) qxTfp = { s: 1, a: 1 };
      qxTfpFont = Math.min(26, Math.max(14, Number(deps.lsGet("tfpFont", 17)) || 17));
      qxTfpRoomy = !!deps.lsGet("tfpRoomy", false);
      qxTfpKeep = !!deps.lsGet("tfpRemember", true);
      if (qxTfpKeep) { qxTfpAr = !!deps.lsGet("tfpShowAr", true); qxTfpBn = !!deps.lsGet("tfpShowBn", true); }
      configured = true;
    }
    return deps;
  }
  const need = () => { if (!deps) throw new Error("Tafsir module is not configured"); return deps; };
/* Tafsir page. Tafsir is written for groups of ayahs, so a "part" here = an ayah group + its single tafsir.
   The group index comes from data/tafsir-groups.js (ayah ranges only, no text).
   Tafsir text works as before: cache → offline package → CDN. Text is always set with textContent / text nodes, never innerHTML. */
function qxTfpLoadGroups(){
  if (window.QX_TAFSIR_GROUPS) return Promise.resolve(window.QX_TAFSIR_GROUPS);
  if (qxTfpGroupsPromise) return qxTfpGroupsPromise;
  qxTfpGroupsPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "data/tafsir-groups.js";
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
function qxTfpRange(g){ return g[0] === g[1] ? "আয়াত " + need().toBn(g[0]) : "আয়াত " + need().toBn(g[0]) + "–" + need().toBn(g[1]); }

function qxTfpAyahs(surah){
  const k = need().currentEdition + ":" + surah;
  if (!qxTfpAyahCache[k]) {
    qxTfpAyahCache[k] = need().loadSurahAyahs(surah).then(rows => {
      if (!Array.isArray(rows) || !rows.length) throw new Error("Tafsir ayah data is empty");
      return rows;
    }).catch(error => {
      delete qxTfpAyahCache[k];
      throw error;
    });
  }
  return qxTfpAyahCache[k];
}

async function qxTfpFetchText(id, surah, ayah){
  const cacheKey = `tafseer:${id}:${surah}:${ayah}`;
  const cached = need().cacheGet(cacheKey);
  if (cached) return String(cached);
  if (window.quranixPackageStore) {
    try { const off = await window.quranixPackageStore.getTafsir(id, surah, ayah); if (off) return String(off); } catch(e) {}
  }
  const slug = need().getTafsirSlug(id);
  if (!slug) throw new Error("Unknown tafsir edition");
  let r = await qxFetch(`${need().TAFSIR_CDN}${slug}/${surah}/${ayah}.json`);
  if (r.status === 404) {
    const r2 = await qxFetch(`${need().TAFSIR_CDN_MAIN}${slug}/${surah}/${ayah}.json`);
    if (r2.ok) r = r2;
    else if (r2.status !== 404) throw new Error("Tafsir API HTTP " + r2.status);
  }
  if (r.status === 404) return "";
  if (!r.ok) throw new Error("Tafsir API HTTP " + r.status);
  const j = await r.json();
  if (j && j.text) { need().cacheSet(cacheKey, j.text); return String(j.text); }
  return "";
}

/* Splits long continuous text at sentence ends (।) into readable paragraphs; the text itself is not changed. Returns it unsplit if nothing matches. */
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

/* Plain text → heading / paragraph / footnote (footnotes start with [১]). */
function qxTfpBlocks(text, limit, chunk){
  const out = [];
  let t = String(text || "").replace(/\r/g, "");
  const hm = t.match(/^\s*([০-৯]+(?:\s*[-–]\s*[০-৯]+)?\s*নং আ(?:\u09DF|\u09AF\u09BC)াতের তাফসীর)/);   /* The letter য় (ya) can be stored with two different code sequences. */
  if (hm) { out.push({ type: "heading", text: hm[1].trim() }); t = t.slice(hm[0].length); }
  t.split(/\n+/).map(s => s.trim()).filter(Boolean).forEach(part => {
    const fn = part.match(/^\[([০-৯0-9]+)\]\s*([\s\S]*)$/);
    if (fn) { out.push({ type: "note", no: fn[1], text: fn[2] }); return; }
    qxTfpSplitLong(part, limit, chunk).forEach(x => out.push({ type: "p", text: x }));
  });
  return out;
}

/* [১]-style marks inside the text become small superscripts; the rest is text nodes. */
function qxTfpFill(el, text){
  String(text).split(/(\[[০-৯0-9]+\])/).forEach(part => {
    if (!part) return;
    if (/^\[[০-৯0-9]+\]$/.test(part)) { const s = document.createElement("sup"); s.className = "qx-tfp-mark"; s.textContent = part.slice(1, -1); el.appendChild(s); }
    else el.appendChild(document.createTextNode(part));
  });
}

/* Jump to a specific ayah on the tafsir page, from the ayah sheet or elsewhere. */
function qxTfpOpenAt(s, a){
  qxTfp = { s: Number(s) || 1, a: Number(a) || 1 };
  need().lsSet("tfpPos", qxTfp);
  need().setReadingNull();
  need().setTabTafsir();
  need().renderTabs();
  need().setModeQuran();
}

/* Reading size and line spacing: opened in a sheet from the settings button in the header bar (there is no separate section on the page any more). */
function qxTfpApplyFont(root, v){
  qxTfpFont = Math.min(26, Math.max(14, v));
  if (root) root.style.setProperty("--qx-tfp-size", qxTfpFont + "px");
  need().lsSet("tfpFont", qxTfpFont);
}
function qxTfpApplyRoomy(root, on){
  qxTfpRoomy = !!on;
  if (root) root.classList.toggle("is-roomy", qxTfpRoomy);
  need().lsSet("tfpRoomy", qxTfpRoomy);
}
/* Arabic and translation visibility; saved only while "remember" is on. */
function qxTfpApplyShow(root){
  if (qxTfpKeep) { need().lsSet("tfpShowAr", qxTfpAr); need().lsSet("tfpShowBn", qxTfpBn); }
  if (!root) return;
  root.classList.toggle("no-ar", !qxTfpAr);
  root.classList.toggle("no-bn", !qxTfpBn);
  const none = !qxTfpAr && !qxTfpBn;
  root.querySelector('[data-r="verses"]').hidden = none;
  const btn = root.querySelector('[data-r="toggle"]');
  btn.textContent = none ? "আরবি ও অনুবাদ দেখান" : "আরবি ও অনুবাদ লুকান";
  btn.setAttribute("aria-expanded", String(!none));
}
function qxTfpSwitchRow(box, text, on, change){
  const row = document.createElement("label");
  row.className = "set-row qx-tfp-setting-row";
  row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 4px;font-size:var(--qx-fs-md);";
  const name = document.createElement("span"); name.textContent = text;
  const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = on;
  cb.className = "set-switch";
  cb.setAttribute("aria-label", text);
  cb.onchange = () => change(cb.checked);
  row.append(name, cb); box.appendChild(row);
}
function qxTfpAppendSettings(box){
  const root = document.querySelector("#app .qx-tfp");
  if (!root || !box) return false;
  const row = document.createElement("div");
  row.className = "set-row qx-tfp-setting-row";
  row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 4px;font-size:var(--qx-fs-md);";
  const label = document.createElement("span"); label.textContent = "পাঠের আকার";
  const ctl = document.createElement("div"); ctl.style.cssText = "display:flex;align-items:center;gap:8px;";
  const down = document.createElement("button"); down.type = "button"; down.className = "qx-btn ghost"; down.textContent = "A−"; down.setAttribute("aria-label", "লেখা ছোট করুন");
  const val = document.createElement("span"); val.style.cssText = "min-width:2.4em;text-align:center;"; val.textContent = need().toBn(qxTfpFont);
  const up = document.createElement("button"); up.type = "button"; up.className = "qx-btn ghost"; up.textContent = "A+"; up.setAttribute("aria-label", "লেখা বড় করুন");
  down.onclick = () => { qxTfpApplyFont(root, qxTfpFont - 1); val.textContent = need().toBn(qxTfpFont); };
  up.onclick = () => { qxTfpApplyFont(root, qxTfpFont + 1); val.textContent = need().toBn(qxTfpFont); };
  ctl.append(down, val, up); row.append(label, ctl); box.appendChild(row);

  qxTfpSwitchRow(box, "আরামদায়ক লাইন", qxTfpRoomy, on => qxTfpApplyRoomy(root, on));
  qxTfpSwitchRow(box, "আরবি দেখাও", qxTfpAr, on => { qxTfpAr = on; qxTfpApplyShow(root); });
  qxTfpSwitchRow(box, "অনুবাদ দেখাও", qxTfpBn, on => { qxTfpBn = on; qxTfpApplyShow(root); });
  qxTfpSwitchRow(box, "পছন্দ মনে রাখো", qxTfpKeep, on => { qxTfpKeep = on; need().lsSet("tfpRemember", on); qxTfpApplyShow(root); });
  return true;
}
function qxTfpOpenSettings(){
  if (!document.querySelector("#app .qx-tfp") || typeof window.qxSheet !== "function") return false;
  window.qxSheet("তাফসির পাঠের সেটিংস", function(box){ qxTfpAppendSettings(box); });
  return true;
}

function renderTafsirPage(){
  const root = document.createElement("div");
  root.className = "qx-tfp" + (qxTfpRoomy ? " is-roomy" : "");
  root.style.setProperty("--qx-tfp-size", qxTfpFont + "px");
  root.innerHTML =
    '<div class="qx-tfp-head"><button type="button" class="qx-tfp-pick" data-r="meta" aria-haspopup="dialog"></button><span class="qx-tfp-orn" aria-hidden="true">۞</span><button type="button" class="qx-tfp-hide" data-r="toggle"></button></div>' +
    '<div class="qx-tfp-verses" data-r="verses"></div>' +
    '<section class="qx-tfp-panel"><div class="qx-tfp-panel-head"><span class="qx-tfp-chip" data-r="chip"></span><div class="qx-tfp-acts"><button type="button" class="qx-tfp-act" data-r="copybtn" aria-label="কপি" title="কপি">{{content_copy}}</button><button type="button" class="qx-tfp-act" data-r="sharebtn" aria-label="শেয়ার" title="শেয়ার">{{share}}</button></div></div><div class="qx-tfp-copy" data-r="copy" aria-live="polite"></div></section>' +
    '<div class="qx-tfp-nav"><button type="button" class="qx-btn ghost" data-r="prev">{{chevron_left}} আগের অংশ</button><button type="button" class="qx-btn ghost" data-r="next">পরের অংশ {{chevron_right}}</button></div>' +
    '<p class="qx-tfp-credit" data-r="credit"></p>';
  need().app.appendChild(root);
  if (!qxTfpKeep) { qxTfpAr = true; qxTfpBn = true; }
  qxTfpApplyShow(root);
  root.querySelector('[data-r="toggle"]').onclick = () => {
    qxTfpAr = qxTfpBn = !qxTfpAr && !qxTfpBn;
    qxTfpApplyShow(root);
  };

  const $ = n => root.querySelector('[data-r="' + n + '"]');
  /* Tafsir-local auto scroll: independent from Quran reader state. */
  let tfScrollSpeed = 24, tfScrollFrame = 0, tfScrollLast = 0, tfScrollOn = false;
  const tfScrollWrap = document.createElement("div");
  tfScrollWrap.className = "qx-tfp-scroll-controls";
  tfScrollWrap.innerHTML =
    '<div class="qx-tfp-scroll-tools" hidden>' +
      '<button type="button" data-tf-scroll="top" aria-label="উপরে যান" title="ব্যাক টু টপ"><span class="ms">keyboard_arrow_up</span></button>' +
      '<button type="button" data-tf-scroll="slower" aria-label="স্ক্রল ধীর করুন" title="ধীর করুন"><span class="ms">remove</span></button>' +
      '<output data-tf-scroll="speed">১×</output>' +
      '<button type="button" data-tf-scroll="faster" aria-label="স্ক্রল দ্রুত করুন" title="দ্রুত করুন"><span class="ms">add</span></button>' +
    '</div>' +
    '<button type="button" class="qx-tfp-scroll-toggle" data-tf-scroll="toggle" aria-label="অটো স্ক্রল চালু করুন" title="অটো স্ক্রল"><span class="qx-tfp-double-down" aria-hidden="true"><span class="ms">keyboard_arrow_down</span><span class="ms">keyboard_arrow_down</span></span><span class="ms qx-tfp-toggle-state" aria-hidden="true">play_arrow</span></button>';
  root.appendChild(tfScrollWrap);
  const tfTools = tfScrollWrap.querySelector(".qx-tfp-scroll-tools");
  const tfToggle = tfScrollWrap.querySelector('[data-tf-scroll="toggle"]');
  const tfSpeedOut = tfScrollWrap.querySelector('[data-tf-scroll="speed"]');
  const tfSpeeds = [18, 24, 30, 36, 48];
  const tfBn = value => String(value).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]);
  let tfScrollCollapsed = false, tfScrollIdleTimer = 0;
  function tfScrollWake(){
    if (!tfScrollOn) return;
    tfScrollCollapsed = false;
    if (tfScrollIdleTimer) clearTimeout(tfScrollIdleTimer);
    tfScrollIdleTimer = setTimeout(() => {
      tfScrollIdleTimer = 0;
      if (tfScrollOn) { tfScrollCollapsed = true; tfScrollSync(); }
    }, 10000);
    tfScrollSync();
  }
  function tfScrollSync(){
    const idx = tfSpeeds.indexOf(tfScrollSpeed);
    tfSpeedOut.textContent = tfBn((tfScrollSpeed / 24).toFixed(2).replace(/\.00$/, "")) + "×";
    tfTools.querySelector('[data-tf-scroll="slower"]').disabled = idx <= 0;
    tfTools.querySelector('[data-tf-scroll="faster"]').disabled = idx >= tfSpeeds.length - 1;
    tfToggle.querySelector(".qx-tfp-toggle-state").textContent = tfScrollOn ? "pause" : "play_arrow";
    tfToggle.setAttribute("aria-label", tfScrollOn ? (tfScrollCollapsed ? "কন্ট্রোল দেখান" : "অটো স্ক্রল বন্ধ করুন") : "অটো স্ক্রল চালু করুন");
    tfToggle.setAttribute("aria-pressed", String(tfScrollOn));
    tfTools.hidden = !tfScrollOn || tfScrollCollapsed;
  }
  function tfScrollTick(time){
    tfScrollFrame = 0;
    if(!tfScrollOn || !root.isConnected) return;
    if(tfScrollLast) window.scrollBy(0, tfScrollSpeed * Math.min(50, time - tfScrollLast) / 1000);
    tfScrollLast = time;
    tfScrollFrame = requestAnimationFrame(tfScrollTick);
  }
  function tfScrollSet(on){
    tfScrollOn = !!on; tfScrollLast = 0;
    if(tfScrollFrame) cancelAnimationFrame(tfScrollFrame);
    tfScrollFrame = 0;
    if(tfScrollIdleTimer) clearTimeout(tfScrollIdleTimer);
    tfScrollIdleTimer = 0;
    tfScrollCollapsed = false;
    if(tfScrollOn) {
      tfScrollFrame = requestAnimationFrame(tfScrollTick);
      tfScrollWake();
    } else tfScrollSync();
  }
  tfToggle.addEventListener("click", () => {
    if (tfScrollOn && tfScrollCollapsed) { tfScrollWake(); return; }
    tfScrollSet(!tfScrollOn);
  });
  const tfScrollActivityHandler = event => {
    if (tfScrollOn && !tfScrollWrap.contains(event.target)) tfScrollWake();
  };
  ["pointerdown", "touchstart", "keydown", "wheel"].forEach(type => {
    document.addEventListener(type, tfScrollActivityHandler, { passive: true, capture: true });
  });
  tfTools.querySelector('[data-tf-scroll="slower"]').addEventListener("click", () => {
    tfScrollWake();
    const i = tfSpeeds.indexOf(tfScrollSpeed); if(i > 0){ tfScrollSpeed = tfSpeeds[i - 1]; tfScrollSync(); }
  });
  tfTools.querySelector('[data-tf-scroll="faster"]').addEventListener("click", () => {
    tfScrollWake();
    const i = tfSpeeds.indexOf(tfScrollSpeed); if(i < tfSpeeds.length - 1){ tfScrollSpeed = tfSpeeds[i + 1]; tfScrollSync(); }
  });
  tfTools.querySelector('[data-tf-scroll="top"]').addEventListener("click", () => {
    tfScrollSet(false);
    const scroller = document.scrollingElement || document.documentElement;
    scroller.scrollTo({top:0,behavior:"smooth"});
    window.scrollTo({top:0,behavior:"smooth"});
  });
  tfScrollSync();
  const tfScrollCleanup = new MutationObserver(() => {
    if(!root.isConnected){
      tfScrollSet(false);
      ["pointerdown", "touchstart", "keydown", "wheel"].forEach(type => {
        document.removeEventListener(type, tfScrollActivityHandler, true);
      });
      tfScrollCleanup.disconnect();
      bookWrap.remove();
      if (!document.querySelector(".qx-tfp")) document.body.classList.remove("qx-tfp-on");
    }
  });
  tfScrollCleanup.observe(document.body, {childList:true,subtree:true});

  /* The tafsir select lives in the main header while this page is open. */
  document.querySelectorAll(".qx-tfp-head-book").forEach(el => el.remove());
  const bookWrap = document.createElement("div");
  bookWrap.className = "qx-tfp-head-book";
  const bookSel = document.createElement("select");
  bookSel.className = "qx-tfp-book-select";
  bookSel.setAttribute("aria-label", "তাফসির");
  bookWrap.appendChild(bookSel);
  document.getElementById("title").after(bookWrap);
  document.body.classList.add("qx-tfp-on");

  const metaEl = $("meta"), versesEl = $("verses"), copyEl = $("copy"), chipEl = $("chip");
  const prevBtn = $("prev"), nextBtn = $("next");
  let groups = null, slug = "", avail = [], list = [], idx = 0, seq = 0, rawText = "";

  let tafsirId = need().getTafsirId();
  const bookName = () => { const t = need().TAFSIRS.find(x => Number(x[0]) === Number(tafsirId)); return t ? t[1] : "তাফসির"; };
  const surahName = n => (window.QX_BN_SURAH && window.QX_BN_SURAH[n - 1]) || ("সূরা " + n);   /* The list of names comes from the settings module */
  need().TAFSIRS.forEach(t => bookSel.add(new Option(t[1], t[0])));
  bookSel.value = String(tafsirId);
  $("credit").textContent = "তাফসিরের লেখা: spa5k/tafsir_api (MIT)।";

  function say(msg){ rawText = ""; versesEl.replaceChildren(); copyEl.textContent = msg; }

  const lastAyah = n => { const g = qxTfpParse(groups[slug][n]); return g.length ? g[g.length - 1][1] : 1; };
  function buildSurahList(){
    slug = need().getTafsirSlug(tafsirId);
    const map = (groups && groups[slug]) || {};
    avail = Object.keys(map).map(Number).sort((a, b) => a - b);
  }
  function setSurah(n){ qxTfp.s = n; list = qxTfpParse(groups[slug][n]); }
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
    const missingAyahs = [];
    if (Array.isArray(rows)) {
      for (let n = g[0]; n <= g[1]; n++) {
        if (!(rows[n - 1] && rows[n - 1].no === n) && !rows.some(row => row && row.no === n)) missingAyahs.push(n);
      }
    }
    if (!Array.isArray(rows) || !rows.length || missingAyahs.length) {
      if (missingAyahs.length) delete qxTfpAyahCache[need().currentEdition + ":" + qxTfp.s];
      const error = document.createElement("p");
      error.className = "qx-tfp-error";
      error.textContent = missingAyahs.length
        ? "এই অংশের কিছু আয়াতের তথ্য অসম্পূর্ণ। আবার চেষ্টা করুন।"
        : "আয়াতের তথ্য লোড করা যায়নি। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।";
      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "qx-btn ghost";
      retry.textContent = "আবার চেষ্টা করুন";
      retry.onclick = () => showVerses(g, my);
      versesEl.append(error, retry);
      return;
    }
    const total = g[1] - g[0] + 1, LIMIT = 3;
    const extra = [];
    for (let n = g[0]; n <= g[1]; n++) {
      const row = (rows[n - 1] && rows[n - 1].no === n) ? rows[n - 1] : rows.find(r => r && r.no === n);
      if (!row) continue;
      const box = document.createElement("div"); box.className = "qx-tfp-ayah";
      if (total > 1) { const no = document.createElement("span"); no.className = "qx-tfp-no"; no.textContent = need().toBn(n); box.appendChild(no); }
      const ar = document.createElement("div"); ar.className = "qx-tfp-ar"; ar.lang = "ar"; ar.dir = "rtl"; ar.textContent = row.ar || ""; box.appendChild(ar);
      if (row.bn) { const bn = document.createElement("p"); bn.className = "qx-tfp-bn"; bn.textContent = row.bn; box.appendChild(bn); }
      if (total > LIMIT && n - g[0] >= LIMIT) { box.hidden = true; extra.push(box); }
      versesEl.appendChild(box);
    }
    if (extra.length) {
      const more = document.createElement("button"); more.type = "button"; more.className = "qx-tfp-more";
      let open = false;
      const label = () => open ? "আয়াতগুলো গুটিয়ে নিন" : "আরও " + need().toBn(extra.length) + "টি আয়াত দেখুন";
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
    need().lsSet("tfpPos", qxTfp);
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
  metaEl.onclick = () => {
    if (!avail.length) return;
    window.QXPicker.openSurahAyah({
      surah: qxTfp.s,
      surahs: Array.from({ length: 114 }, (_, i) => ({ name: surahName(i + 1), count: avail.indexOf(i + 1) < 0 ? 1 : lastAyah(i + 1) })),
      onSelect: (s, a) => { goTo(s, a); window.scrollTo(0, 0); }
    });
  };
  bookSel.onchange = () => {
    tafsirId = Number(bookSel.value); need().setTafsirId(tafsirId); need().lsSet("tafsirId", tafsirId);
    const keep = { s: qxTfp.s, a: qxTfp.a };
    buildSurahList();
    goTo(keep.s, keep.a);
  };
  const composed = () => metaEl.textContent + " — " + bookName() + "\n\n" + rawText;
  $("copybtn").onclick = () => { if (rawText && typeof need().copyText === "function") need().copyText(composed(), "তাফসির কপি করা হয়েছে"); };
  $("sharebtn").onclick = () => { if (rawText) need().shareTextOrCopy(composed(), "Quranix — তাফসির", "তাফসির কপি করা হয়েছে"); };

  say("তাফসির লোড হচ্ছে…");
  qxTfpLoadGroups().then(g => {
    if (!root.isConnected) return;
    groups = g;
    buildSurahList();
    goTo(Number(qxTfp.s) || 1, Number(qxTfp.a) || 1);
  }).catch(() => { if (root.isConnected) say("তাফসিরের সূচি লোড করা যায়নি। ইন্টারনেট সংযোগ চেক করুন।"); });
}
  function renderPage(d){ configure(d); renderTafsirPage(); }
  function openAt(s,a,d){ configure(d); qxTfpOpenAt(s,a); }
  function openSettings(){ return qxTfpOpenSettings(); }
  return { configure, renderPage, openAt, openSettings, appendSettings: qxTfpAppendSettings, blocks: qxTfpBlocks, fill: qxTfpFill };
})();
window.qxTfpOpenSettings = function(){ return window.QX_TAFSIR.openSettings(); };
