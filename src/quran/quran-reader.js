
/* --- Quick jump to a surah and ayah --- */
// [MENU: Quick Jump (surah/ayah)] start
function initQuickJump(){
  const goBtn = document.getElementById("jumpGo");
  if (!goBtn) return;
  goBtn.onclick = () => window.QXPicker.openSurahAyah({
    drawer: true,
    surah: [reading, last].find(r => r && r.t === "s")?.n,
    surahs: surahs.map(s => ({ name: qxSurahBanglaName(s), count: s.numberOfAyahs })),
    onSelect: (surah, ayah) => openSurah(surah, 0, ayah)
  });
}
// [MENU: Quick Jump (surah/ayah)] end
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
// Same query as [SIDEBAR] in features.css: the desktop rail stays visible in the reader.
const qxRailMq = window.matchMedia("(min-width:900px) and (hover:hover) and (pointer:fine)");
qxRailMq.addEventListener("change", () => {
  if (!document.body.classList.contains("reader-active")) return;
  navEl.style.display = qxRailMq.matches ? "flex" : "none";
  updateAudioBarPos();
});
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
   Internal navigation of the Quran list: Surah, Juz, Makki and Madani.
   The main Quran home shows the list directly; there is no separate category-tile landing page. */
const QX_QURAN_LIST_TABS = ["all", "juz", "Meccan", "Medinan"];
/* [QURAN-LIST-TABS] end */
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
// Only a real drag counts as the user taking over scrolling; a tap on a button or a touch on the player bar does not.
window.addEventListener("touchmove", e => {
  if(!reading || qxTouchY0 === null || document.body.classList.contains("qx-mushaf-open")) return;
  const t = e.touches && e.touches[0];
  if(!t) return;
  if(e.target && e.target.closest && e.target.closest("#audioBar, #audioFloat, input[type='range']")) return;
  if(Math.abs(t.clientY - qxTouchY0) > 10){ qxReaderUserScrolled = true; qxStopAutoScrollByUser(); }
}, { passive:true });
// Pressing play / previous / next or an ayah's ▷ button turns auto scroll back on.
document.addEventListener("click", e => {
  const el = e.target && e.target.closest ? e.target.closest("#audioPlayPause, #audioPrev, #audioNext, .ayah-play-btn") : null;
  if(!el) return;
  qxReaderUserScrolled = false; qxReaderSessionAutoScroll = true;
  // Starting audio turns the manual auto scroll off (pausing does not).
  const starts = el.id === "audioPlayPause" ? audioObj.paused : el.dataset.state !== "pause";
  if (starts && window.qxAutoScroll.enabled()) window.qxAutoScroll.setEnabled(false);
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
  const r = await qxFetch(API + path);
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

function stripTranslationMarkup(value){
  const doc = new DOMParser().parseFromString(String(value == null ? "" : value), "text/html");
  doc.querySelectorAll("sup, script, style").forEach(node => node.remove());
  return (doc.body.textContent || "").trim();
}

async function getZakariaSurahTranslation(surahNo){
  const cacheKey = `quranenc_zakaria:${surahNo}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;
  const r = await qxFetch(`https://quranenc.com/api/v1/translation/sura/bengali_zakaria/${surahNo}`);
  if (!r.ok) throw new Error("QuranEnc HTTP " + r.status);
  const j = await r.json();
  const rows = Array.isArray(j) ? j : (Array.isArray(j.result) ? j.result : (Array.isArray(j.translations) ? j.translations : []));
  if (!rows.length) throw new Error("QuranEnc অনুবাদের ডেটা পাওয়া যায়নি");
  const cleaned = rows.slice().sort((a,b)=>Number(a.aya||a.ayah||0)-Number(b.aya||b.ayah||0)).map(row => stripTranslationMarkup(row.translation || row.text || ""));
  if (cleaned.some(text => !text)) throw new Error("QuranEnc অনুবাদে খালি আয়াত রয়েছে");
  cacheSet(cacheKey, cleaned);
  return cleaned;
}

async function getQuranComTrans(endpoint, resourceId){
  const cacheKey = `qcom_tr:${resourceId}:${endpoint}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;
  const r = await qxFetch(`https://api.quran.com/api/v4/quran/translations/${resourceId}?${endpoint}`);
  if (!r.ok) throw new Error("HTTP " + r.status);
  const j = await r.json();
  if (!j || !j.translations) throw new Error("API error");
  const cleaned = j.translations.map(t => stripTranslationMarkup(t.text || ""));
  cacheSet(cacheKey, cleaned);
  return cleaned;
}

async function loadSurahAyahs(n, edition){
  const ed = edition || currentEdition;
  if (window.quranixPackageStore) {
    try {
      const offlineChapter = await window.quranixPackageStore.getTranslation(ed, n);
      if (offlineChapter && offlineChapter.length) {
        const meta = (LOCAL && LOCAL.meta[n-1]) || (surahs.find(x => x.number === n) || {});
        const chapterInfo = {number:n, name:meta.name || "", englishName:meta.en || meta.englishName || "সূরা " + n};
        return offlineChapter.map(row => ({s:chapterInfo, no:row.no, ar:row.ar, bn:row.bn || ""}));
      }
    } catch(e) {}
  }
  if (LOCAL && ed === "bn.bengali") {
    const m = LOCAL.meta[n-1], s = {number:n,name:m.name,englishName:m.en};
    return LOCAL.ar[n-1].map((t,i) => ({s,no:i+1,ar:t,bn:LOCAL.bn[n-1][i] || ""}));
  }
  if (ed === "bn.zakaria") {
    const trList = await getZakariaSurahTranslation(n);
    if (LOCAL) {
      const m = LOCAL.meta[n-1], s = {number:n,name:m.name,englishName:m.en};
      return LOCAL.ar[n-1].map((t,i) => ({s,no:i+1,ar:t,bn:trList[i] || ""}));
    }
    const d = await getJSON("/surah/" + n + "/quran-uthmani");
    const s = {number:n,name:d.name,englishName:d.englishName};
    return d.ayahs.map((a,i) => ({s,no:a.numberInSurah,ar:a.text,bn:trList[i] || ""}));
  }
  const d = await getJSON("/surah/" + n + "/editions/quran-uthmani," + ed);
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
 * =========================================================================== */

// [TABS: Quran tab bar] start
function qxNavigateQuranTab(nextTab){
  if(nextTab===tab)return;
  if(window.qxNav)qxNav.pushSubPage(null,"quran-tab:"+nextTab);
  tab=nextTab;
  qEl.value="";
  renderTabs();
  renderHome();
  if(window.qxNav)qxNav.commitCurrentPageState();
}
function renderTabs(){
  const selectedTab = tab === "tafsir" ? "tafsir" : (TABS.some(([key]) => key === tab) ? tab : "all");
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
    b.onclick=()=>qxNavigateQuranTab(k);
    b.onkeydown = (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" && event.key !== "Home" && event.key !== "End") return;
      event.preventDefault();
      const current = TABS.findIndex(([key]) => key === selectedTab);
      const next = event.key === "Home" ? 0 : event.key === "End" ? TABS.length - 1 : (current + (event.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length;
      const nextTab = TABS[next][0];
      qxNavigateQuranTab(nextTab);
      const nextButton = tabsEl.querySelectorAll('[role="tab"]')[next];
      if (nextButton) nextButton.focus();
    };
    tabsEl.appendChild(b);
  });
  /* মুসহাফ আলাদা রিডার খোলে; তাই এটি TABS-এর তালিকা-ট্যাব নয় */
  const mushafButton = document.createElement("button");
  mushafButton.type = "button";
  mushafButton.textContent = "মুসহাফ";
  mushafButton.onclick = () => { if (typeof window.qxOpenMushaf === "function") window.qxOpenMushaf(); };
  tabsEl.appendChild(mushafButton);

  /* Tafsir opens its own full-page reader inside the Quran section. */
  const tafsirButton = document.createElement("button");
  tafsirButton.type = "button";
  tafsirButton.textContent = "তাফসির";
  tafsirButton.setAttribute("role", "tab");
  tafsirButton.setAttribute("aria-selected", tab === "tafsir" ? "true" : "false");
  tafsirButton.setAttribute("tabindex", tab === "tafsir" ? "0" : "-1");
  tafsirButton.setAttribute("aria-controls", "app");
  if (tab === "tafsir") tafsirButton.className = "on";
  tafsirButton.onclick=()=>qxNavigateQuranTab("tafsir");
  tabsEl.appendChild(tafsirButton);

}
// [TABS: Quran tab bar] end

/* Keep the current mode and tab across a refresh (saved under the "qxNav" key). */
var QX_NAV_MODES = ["home","quran","prayer","tasbih","dua","tracker","asma","hijri","hadith","more","saved","dict","appinfo","settings"];
function qxSaveNav(){ lsSet("qxNav", { mode: mode, tab: tab }); }
function qxRestoreNav(){
  const sv = lsGet("qxNav", null);
  if (!sv || typeof sv !== "object") return;
  if (QX_NAV_MODES.indexOf(sv.mode) !== -1 || (typeof QX_SECTIONS !== "undefined" && QX_SECTIONS[sv.mode])) mode = sv.mode;
  if (sv.tab === "home" || sv.tab === "qmenu") tab = "all";
  else if (sv.tab === "tafsir" || TABS.some(([k]) => k === sv.tab)) tab = sv.tab;
}
/* Remember the current mode and tab across a refresh (key: quranix_view; cleared by a reset). */
function qxSaveView(){
  try { lsSet("quranix_view", { mode: mode, tab: tab === "bm" ? "all" : tab }); } catch(e){}
}
function qxRestoreView(){
  try {
    var v = lsGet("quranix_view", null); if (!v) return;
    var okModes = ["home","quran","prayer","tasbih","dua","tracker","asma","hijri","hadith","more","saved","dict","appinfo","settings"];
    var legacyHomeTab = v.tab === "home" || v.tab === "qmenu";
    var okTab = legacyHomeTab || v.tab === "tafsir" || TABS.some(function(t){ return t[0] === v.tab && t[0] !== "bm"; });
    var okMode = okModes.indexOf(v.mode) >= 0 || !!QX_SECTIONS[v.mode];
    if (okTab) tab = legacyHomeTab ? "all" : v.tab;
    if (okMode && v.mode !== "quran") {
      mode = v.mode;
      document.querySelectorAll("#nav button").forEach(function(b){
        b.classList.toggle("on", b.dataset.m === mode || (mode === "tasbih" && b.dataset.m === "dua") || ((mode === "tracker" || mode === "saved" || mode === "dict" || mode === "hadith" || mode === "asma") && b.dataset.m === "more"));
      });
    }
  } catch(e){}
}

let qxDictQ = "", qxDictFilter = "all";

/* --- 150-word dictionary (word-meaning tab and the "More" page) ---
   The data (QX_DICT150, QX_DICT150_CATS, QX_DICT150_SOURCE, QX_DICT150_MEANING_SRC) lives in data/dictionary-data.js. Only the UI code is below. */

let qxDict150Q = "", qxDict150Cat = 0;

function qxDict150Norm(s){
  return String(s || "").replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[آأإٱ]/g, "ا").toLowerCase();
}
function qxDict150CountText(d){
  return (d[5] ? "≈" : "") + toBn(d[4]) + " বার";
}

/* Dictionary page opened from the "More" page (mode = "dict") */


function qxDict150Plain(s){
  return String(s || "").replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "").replace(/[آأإٱ]/g, "ا");
}
function qxDict150PronNorm(s){
  return String(s || "").replace(/[\s\-\u2010-\u2015]/g, "").toLowerCase();
}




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
  if (tab === "tafsir") return renderTafsirPage();
  const qVal = qEl.value.trim();
  /* home top boxes are built by buildHero() (4 square tiles) */
  const heroTab = !qVal && tab !== "all" && tab !== "topic" && tab !== "dict";
  /* the "all" tab shows the banner too; other tabs get it from the branches below */
  if (!qVal && tab === "all") app.appendChild(qxPageHero("quran", "menu_book", "আল-কুরআন", ""));
  if (heroTab && !last) app.appendChild(qxPageHero("quran", "menu_book", "আল-কুরআন", toBn(114) + "টি সূরা"));
  if (last && (heroTab || (tab !== "juz" && tab !== "all"))) {
    const sn = last.t === "s" ? surahs.find(x => x.number === last.n) : null;
    let nm = "";
    if(last.t === "s") nm = qxSurahBanglaName(last.n);
    else if(last.t === "j") nm = "পারা " + toBn(last.n);
    else if(last.t === "m") nm = "মুসহাফ পৃষ্ঠা " + toBn(last.n);
    else nm = "পারা " + toBn(last.n);
    if(last.ayah) nm += " · আয়াত " + toBn(last.ayah);
    const r = heroTab
      ? qxPageHero("quran", "menu_book", "আল-কুরআন", "শেষ পড়া: " + nm, "চালিয়ে যান")
      : document.createElement("div");
    if(!heroTab){ r.className = "resume"; r.textContent = "শেষ পড়া: " + nm + " — চালিয়ে যান"; }
    (heroTab ? r.querySelector("button") : r).onclick = () => {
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
  if (q) list = list.filter(s => String(s.number) === q || s.englishName.toLowerCase().includes(q) || qxSurahBanglaName(s).toLowerCase().includes(q) || s.englishNameTranslation.toLowerCase().includes(q) || s.name.includes(q));
  if (!list.length) return msg("কিছু পাওয়া যায়নি");

  app.appendChild(qxListHeading(toBn(list.length) + "টি সূরা", true));

  const surahGrid = qxListGrid();
  list.forEach(s => {
    const type = s.revelationType === "Meccan" ? "মাক্কী" : "মাদানী";
    const surahItem = item(s.number, qxSurahBanglaName(s), s.englishNameTranslation, s.name, () => openSurah(s.number));
    surahItem.classList.add("surah-item");
    // The Surah-specific grid label is removed; the revelation and ayah metadata are kept.
    surahItem.setAttribute("aria-label", "সূরা " + toBn(s.number) + ": " + qxSurahBanglaName(s) + ", " + s.englishNameTranslation + ", " + type + ", আয়াত " + toBn(s.numberOfAyahs));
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
    ayahs.textContent = toBn(s.numberOfAyahs) + " আয়াত";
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




document.addEventListener("click", () => document.querySelectorAll(".ayah-menu.open").forEach(m => { m.classList.remove("open", "open-up", "align-left"); const trigger=m.parentElement && m.parentElement.querySelector(".more-btn"); if(trigger) trigger.setAttribute("aria-expanded", "false"); }));
function ayahCard(label, ar, bn, a, removable){
  const d = document.createElement("div"); d.className = "ayah";
  d.tabIndex = -1;
  d.setAttribute("aria-label", label + "। আয়াতের বিষয়বস্তু");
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
    window.qxCustomCopySheet({label:ayahTitle,titleLabel:"শিরোনাম (সূরা ও আয়াত)",ar:ar,bn:bn,en:(a && (a.en || a.english)) || "",refText:"আল-কুরআন"},"copy");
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
      qxTfpOpenAt(a.s.number, a.no);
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
  // Double-click/tap to save is handled in gestures.js.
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
/* The logo shows on the home page. On every other menu and page a back button replaces the logo and the title shows only the top-level item name.
   Home = the 'home' tab of Quran mode, excluding the reader and inner pages. The logo is hidden when the body has the qx-hdr-inner class. */
/* On the Home and My Space pages the header search button is the app search (manage_search); other pages keep the search icon. */
function qxSetHeaderSearchIcon(btn, isGlobal){
  const ms = btn.querySelector(".ms");
  if (ms) ms.textContent = isGlobal ? "manage_search" : "search";
  const label = isGlobal ? "অ্যাপ সার্চ" : "কুরআন সার্চ";
  btn.setAttribute("aria-label", label);
  btn.title = label;
}
function qxSyncHeader(){
  // A new page always starts with header and nav visible
  document.body.classList.remove("bars-hidden");
  const body = document.body;
  const isQuranLanding = mode === "quran" && TABS.some(([key]) => key === tab) && !body.classList.contains("reader-active") && !body.classList.contains("inside-page");
  const isHomeDashboard = mode === "home";
  const isMainLanding = isQuranLanding || isHomeDashboard;
  body.classList.toggle("qx-hdr-inner", !isMainLanding);
  backBtn.style.display = isMainLanding ? "none" : "";
  /* Pages opened straight from the nav; the desktop sidebar hides back on these. */
  body.classList.toggle("qx-rail-root", body.classList.contains("inside-page") && !body.classList.contains("reader-active") &&
    ["লাইব্রেরি", "নামাজ", "দোয়া ও তাসবিহ", "অ্যাপ ও তথ্য"].includes(titleEl.textContent));
  if (tabsEl) tabsEl.style.display = isQuranLanding ? "" : "none";
  /* Quran pages search the Quran; Home and My Space use the global search. */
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
    qxSetReaderFocus(mode === "focus");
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
  /* The "reading mode" setting was removed from Settings; anyone with a saved focus/mushaf mode is reset to normal reading so they are not stuck in it. */
  if (getMode() !== "normal") { try { localStorage.setItem(KEY, "normal"); } catch(e){} }
  applyMode(getMode());
  window.qxGetReadingMode = getMode;
  window.qxSetReadingMode = setMode;
  window.qxApplyReadingMode = function(){ applyMode(getMode()); };
})();
// [READER: Reading Mode] end

// [PAGE: Reader shell] start
function showReader(title){
  document.body.classList.add("reader-active", "quran-mode");
  const featureControls = document.getElementById("quranFeatureControls");
  if (featureControls) featureControls.style.display = "";
  titleEl.textContent = "আল-কুরআন";
  navEl.style.display = qxRailMq.matches ? "flex" : "none";
  updateAudioBarPos();
  qxSyncHeader();
  controls.style.display = "none";
  qEl.style.display = "none";
  window.scrollTo(0,0);
}
// [PAGE: Reader shell] end

// [WAKE-LOCK: optional keep-screen-awake while reading] start
/* Optional Screen Wake Lock API support on the Quran and Hadith reading pages.
   - Off by default; works only when the switch in the Quran settings is on (key "quranix_wakelock"). No permission is needed.
   - The lock is held only when: the switch is on + the app is visible + a Quran/Hadith reading page (reader-active) is open.
   - The lock is released when the page is left, the switch is turned off or the app is hidden. The browser also releases it
     itself while hidden, so it is taken again when the user returns to the app (and is still on a reading page).
   - If the browser refuses the lock (battery saver and so on), it fails silently and is tried again on the next page/view change.
   - If the browser does not support it (or there is no HTTPS), supported() is false; the switch is shown but disabled (in the settings module).
   - Hadith reader support: wanted() includes the hadith mode. */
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
    // Quran and Hadith both support wake lock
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
      // If the state changes while waiting (page left / switch turned off), the lock is released immediately.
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

  // Call from the switch. Returns whether the lock is now held (false is normal when called from outside a reading page).
  async function setEnabled(value){
    cached = !!value;
    lsSet(KEY, cached);
    await sync();
    return sentinel !== null;
  }

  document.addEventListener("visibilitychange", function(){ sync(); });
  // Opening and closing a reading page is detected through the body's reader-active class, so showReader and other functions did not need to change.
  new MutationObserver(function(){ sync(); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });

  return { supported: supported, enabled: enabled, setEnabled: setEnabled, sync: sync };
})();
// [WAKE-LOCK: optional keep-screen-awake while reading] end

// [PAGE: Surah Reader] start
async function openSurah(n, y, targetAyah){
  const renderToken = ++readerRenderToken;
  qxReaderUserScrolled = false;
  qxReaderSessionAutoScroll = !targetAyah;
  // Preserve the passed y (not 0) and also store the target ayah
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

    // The full-surah audio player can be opened only from the Full Audio Quran item of the Grid Menu.
    const surahHeader = document.createElement("div");
    const revelation = String(s && (s.revelationType || s.type) || "").toLowerCase();
    const isMadani = revelation.indexOf("mad") >= 0 || revelation.indexOf("med") >= 0;
    surahHeader.className = "sh qx-surah-header qx-surah-banner qx-sb2 " + (isMadani ? "madani" : "makki");
    /* Surah name in the header, Bismillah icon in the center, Makki/Madani and ayah count in the footer. */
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
      const b = mkSb("span", "qx-sb-bism", "\uE860");   /* Bismillah glyph from the QuranixIcons font */
      b.setAttribute("role", "img");
      b.setAttribute("aria-label", "بسم الله الرحمن الرحيم");
      surahHeader.appendChild(b);
    }
    const sbBottom = mkSb("div", "qx-sb-bottom");
    // In the footer the ayah count is on the left and Makki/Madani on the right; the DOM order is kept explicit too.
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

/* [PAGE: Mushaf Reader] end */
/* ===========================================================================
 * [READING-POSITION-SERVICE] start - Shared reading-position & progress service
 * =========================================================================== */
(function(){
  function getLast(){
    try{ return JSON.parse(localStorage.getItem("reading")||"null"); }catch(e){ return null; }
  }
  function saveLast(obj){
    try{ localStorage.setItem("reading", JSON.stringify(obj)); }catch(e){}
  }
  function getHistory(){
    try{ const v=JSON.parse(localStorage.getItem("readingHistory")||"[]"); return Array.isArray(v)?v:[]; }catch(e){ return []; }
  }
  function getProgress(){
    try{
      const hist = getHistory();
      const uniq = new Set(hist.filter(h=>h.t==="s").map(h=>h.n));
      const last = getLast();
      return { totalSurahs: 114, readSurahs: uniq.size, last: last, percent: Math.round(uniq.size/114*100) };
    }catch(e){ return {totalSurahs:114, readSurahs:0, last:null, percent:0}; }
  }
  function clear(){
    try{ localStorage.removeItem("reading"); localStorage.removeItem("readingHistory"); }catch(e){}
  }
  function resume(){
    const last = getLast();
    if(!last) return false;
    try{
      if(last.t==="s" && typeof openSurah==="function"){ openSurah(last.n, last.y||0, last.ayah||null); return true; }
      if(last.t==="j" && typeof openJuz==="function"){ openJuz(last.n, last.y||0); return true; }
      if(last.t==="m" && typeof window.qxShowMushafPage==="function"){ window.qxShowMushafPage(last.n); if(last.y) setTimeout(()=>window.scrollTo(0,last.y),80); return true; }
    }catch(e){}
    return false;
  }
  window.qxReadingPosService = { getLast, saveLast, getHistory, getProgress, clear, resume };
})();
/* [READING-POSITION-SERVICE] end */
// [READER-PROGRESS bar placement] start
(function(){
  var rp = document.getElementById("readerProgress");
  if(rp && rp.parentNode !== document.body) document.body.appendChild(rp);
  var homeBtn = document.getElementById("navHome");
  if(homeBtn) homeBtn.addEventListener("click", function(){
    if(typeof window.goHome === "function") window.goHome();
  });
})();
// [READER-PROGRESS bar placement] end
// [SURAH-NAMES-BN] start
// In the Quran surah list, show the Bengali name in place of the English name (applied whenever the list renders).
(function(){
  "use strict";
  var FALLBACK = ['আল-ফাতিহা','আল-বাকারা','আলে ইমরান','আন-নিসা','আল-মায়িদা','আল-আনআম','আল-আরাফ','আল-আনফাল','আত-তাওবা','ইউনুস','হুদ','ইউসুফ','আর-রাদ','ইবরাহীম','আল-হিজর','আন-নাহল','বনি ইসরাঈল','আল-কাহফ','মারইয়াম','ত্বা-হা','আল-আম্বিয়া','আল-হাজ্জ','আল-মুমিনুন','আন-নূর','আল-ফুরকান','আশ-শুআরা','আন-নামল','আল-কাসাস','আল-আনকাবুত','আর-রূম','লুকমান','আস-সাজদা','আল-আহযাব','সাবা','ফাতির','ইয়াসীন','আস-সাফফাত','সোয়াদ','আয-যুমার','গাফির','ফুসসিলাত','আশ-শূরা','আয-যুখরুফ','আদ-দুখান','আল-জাসিয়া','আল-আহকাফ','মুহাম্মাদ','আল-ফাতহ','আল-হুজুরাত','ক্বাফ','আয-যারিয়াত','আত-তূর','আন-নাজম','আল-ক্বামার','আর-রাহমান','আল-ওয়াকিয়া','আল-হাদীদ','আল-মুজাদালা','আল-হাশর','আল-মুমতাহিনা','আস-সাফ','আল-জুমুআ','আল-মুনাফিকুন','আত-তাগাবুন','আত-তালাক','আত-তাহরীম','আল-মুলক','আল-কালাম','আল-হাক্কাহ','আল-মাআরিজ','নূহ','আল-জিন','আল-মুয্যাম্মিল','আল-মুদ্দাসসির','আল-কিয়ামাহ','আদ-দাহর','আল-মুরসালাত','আন-নাবা','আন-নাযিআত','আবাসা','আত-তাকউীর','আল-ইনফিতার','আল-মুতাফফিফীন','আল-ইনশিক্বাক','আল-বুরূজ','আত-তারিক','আল-আ\'লা','আল-গাশিয়া','আল-ফাজর','আল-বালাদ','আশ-শামস','আল-লাইল','আদ-দুহা','আল-ইনশিরাহ','আত-তীন','আল-আলাক','আল-কদর','আল-বাইয়্যিনাহ','আয-যিলযাল','আল-আদিয়াত','আল-কারিআ','আত-তাকাসুর','আল-আসর','আল-হুমাযাহ','আল-ফীল','কুরাইশ','আল-মাউন','আল-কাউসার','আল-কাফিরুন','আন-নাসর','আল-মাসাদ','আল-ইখলাস','আল-ফালাক','আন-নাস'];
  function names(){ return (window.QX_BN_SURAH && window.QX_BN_SURAH.length === 114) ? window.QX_BN_SURAH : FALLBACK; }
  // Expose the Bengali surah names for other UI, including Juz boundaries.
  if (!window.QX_BN_SURAH || window.QX_BN_SURAH.length !== 114) window.QX_BN_SURAH = FALLBACK;
  // Surah list, audio player and download manager read the Bengali names from here.
  // Built on first read after the Quran data has loaded (it is still empty when this script runs).
  if (!window.SURAH_META) {
    var surahMetaCache = null;
    Object.defineProperty(window, 'SURAH_META', {
      configurable: true,
      get: function () {
        if (surahMetaCache) return surahMetaCache;
        if (typeof surahs === 'undefined' || surahs.length !== 114) return undefined;
        surahMetaCache = surahs.map(function (s) {
          return { n: s.number, bn: names()[s.number - 1], ayahs: s.numberOfAyahs, name: s.englishName };
        });
        return surahMetaCache;
      }
    });
  }
  function parseNum(text){
    var map = {"০":0,"১":1,"২":2,"৩":3,"৪":4,"৫":5,"৬":6,"৭":7,"৮":8,"৯":9}, out = "";
    String(text || "").split("").forEach(function(ch){ if (ch in map) out += map[ch]; else if (/\d/.test(ch)) out += ch; });
    return parseInt(out, 10) || 0;
  }
  function apply(root){
    var list = names();
    (root || document).querySelectorAll(".surah-item").forEach(function(item){
      // Quran surah cards only (they have Makki/Madani and ayah-count chips); not Namaz chapter cards.
      if (!item.querySelector(".surah-revelation, .surah-ayah-count")) return;
      var numEl = item.querySelector(".num"), title = item.querySelector(".mid b");
      if (!numEl || !title) return;
      var n = parseNum(numEl.textContent);
      if (n < 1 || n > 114) return;
      if (title.textContent !== list[n - 1]) title.textContent = list[n - 1];
    });
  }
  var queued = false;
  function schedule(){
    if (queued) return;
    queued = true;
    requestAnimationFrame(function(){ queued = false; apply(); });
  }
  function hasSurahItem(node){
    return node.nodeType === 1 && ((node.matches && node.matches(".surah-item")) || (node.querySelector && node.querySelector(".surah-item")));
  }
  function start(){
    var target = document.getElementById("app") || document.body;
    new MutationObserver(function(muts){
      for (var i = 0; i < muts.length; i++) {
        var added = muts[i].addedNodes;
        for (var j = 0; j < added.length; j++) { if (hasSurahItem(added[j])) { schedule(); return; } }
      }
    }).observe(target, { childList: true, subtree: true });
    apply();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
// [SURAH-NAMES-BN] end