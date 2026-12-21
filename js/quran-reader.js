// Slugs come from the spa5k/tafsir_api edition list (ids are Quran.com resource ids).
// First item is the default tafsir; its package is installed offline automatically.
const TAFSIRS = [
  [164,"তাফসির ইবনে কাসীর","bn-tafseer-ibn-e-kaseer"],
  [32,"তাফসির আহসানুল বায়ান","bn-tafsir-ahsanul-bayaan"],
  [33,"তাফসির আবু বকর মুহাম্মাদ যাকারিয়া","bn-tafsir-abu-bakr-zakaria"]
];
const TAFSIR_CDN = "https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@v1.2.3/tafsir/";
// Fallback when the pinned release does not contain an edition.
/* NOTE: the fallback ref is also pinned to a commit hash. */
const TAFSIR_CDN_FALLBACK_REF = "311a038";
const TAFSIR_CDN_MAIN = "https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@" + TAFSIR_CDN_FALLBACK_REF + "/tafsir/";
const TAFSIR_RAW_CDN = "https://raw.githubusercontent.com/spa5k/tafsir_api/v1.2.3/tafsir/";
function getTafsirSlug(id){ const item=TAFSIRS.find(t=>Number(t[0])===Number(id)); return item?item[2]:""; }
let tafsirId = lsGet("tafsirId", 164);
/* If a saved id belongs to a removed tafsir (for example Fathul Majid, 381), it falls back to the default. */
if (!TAFSIRS.some(t => Number(t[0]) === Number(tafsirId))) { tafsirId = 164; lsSet("tafsirId", 164); }
async function shareTextOrCopy(text, title, copyMessage){
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title: title || "Quranix", text: text });
      return true;
    } catch (error) {
      // A user-cancelled share is not a failure; do not unexpectedly copy instead.
      if (error && error.name === "AbortError") return false;
      if (typeof copyText === "function") {
        return await copyText(text, copyMessage || "শেয়ার করা যায়নি, টেক্সট কপি করা হয়েছে!");
      }
      return false;
    }
  }
  if (typeof copyText === "function") {
    return await copyText(text, copyMessage || "শেয়ার সমর্থিত নয়, টেক্সট কপি করা হয়েছে!");
  }
  return false;
}

async function copyText(text, okMsg){
  const notify = function(message){
    if (typeof showToast === "function") showToast(message);
  };
  const done = function(){ if (okMsg !== false) notify(okMsg || "কপি হয়েছে!"); return true; };
  const manualCopy = function(){
    try {
      window.qxShowAlert("স্বয়ংক্রিয়ভাবে কপি করা যায়নি। নিচের লেখাটি ম্যানুয়ালি কপি করুন:\n\n"+String(text).slice(0,500), function(){
        notify("টেক্সটটি নির্বাচন করে কপি করুন।");
      });
      return true;
    } catch(e) {}
    notify("কপি করা যায়নি।");
    return false;
  };
  const legacyCopy = function(){
    let field = null;
    try {
      field = document.createElement("textarea");
      field.value = String(text);
      field.setAttribute("readonly", "");
      field.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;opacity:0;";
      document.body.appendChild(field);
      field.focus();
      field.select();
      field.setSelectionRange(0, field.value.length);
      if (document.execCommand("copy")) return done();
    } catch(e) {
      // Continue to the visible manual-copy fallback.
    } finally {
      if (field && field.parentNode) field.parentNode.removeChild(field);
    }
    return manualCopy();
  };
  if (navigator.clipboard && window.isSecureContext && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(String(text));
      return done();
    } catch(e) {
      return legacyCopy();
    }
  }
  return legacyCopy();
}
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


/* --- Saved: bookmarks and favorites are one feature ---
   items: {c:"quran|hadith|dua", id, f: folder id or null, ts, snap}, folders: {id, name} */
let saved = lsGet("saved", null);
if (!saved || !Array.isArray(saved.items) || !Array.isArray(saved.folders)) {
  saved = { items: [], folders: [] };
  lsGet("bm", []).forEach(k => saved.items.push({ c: "quran", id: k, f: null, ts: Date.now() }));
  lsSet("saved", saved);
}
function qxSaveStore(){ lsSet("saved", saved); }
function savedFind(c, id){ return saved.items.find(x => x.c === c && x.id === id); }
function savedHas(c, id){ return !!savedFind(c, id); }
function savedToggle(c, id, snap){
  const i = saved.items.findIndex(x => x.c === c && x.id === id);
  if (i >= 0) saved.items.splice(i, 1); else saved.items.push({ c: c, id: id, f: null, ts: Date.now(), snap: snap || null, label: null, color: null });
  qxSaveStore();
  return i < 0;
}
function qxSavedFromBackup(d){
  if (!d || typeof d !== "object" || Array.isArray(d)) return null;

  if (d.saved !== undefined) {
    const raw = d.saved;
    if (!raw || typeof raw !== "object" || Array.isArray(raw) ||
        !Array.isArray(raw.items) || !Array.isArray(raw.folders) ||
        raw.items.length > 10000 || raw.folders.length > 500) return null;

    const folders = [];
    const folderIds = new Set();
    for (const folder of raw.folders) {
      if (!folder || typeof folder !== "object" || Array.isArray(folder) ||
          typeof folder.id !== "string" || !/^[A-Za-z0-9_-]{1,80}$/.test(folder.id) ||
          typeof folder.name !== "string" || !folder.name.trim() || folder.name.trim().length > 80 ||
          folderIds.has(folder.id)) return null;
      folderIds.add(folder.id);
      folders.push({ id: folder.id, name: folder.name.trim() });
    }

    const items = [];
    for (const item of raw.items) {
      if (!item || typeof item !== "object" || Array.isArray(item) ||
          !["quran", "hadith", "dua"].includes(item.c) ||
          typeof item.id !== "string" || !item.id.trim() || item.id.length > 160 ||
          /[\u0000-\u001f\u007f]/.test(item.id)) return null;

      if (item.c === "quran") {
        const parts = item.id.split(":");
        const surah = Number(parts[0]), ayah = Number(parts[1]);
        if (parts.length !== 2 || !Number.isInteger(surah) || surah < 1 || surah > 114 ||
            !Number.isInteger(ayah) || ayah < 1 || ayah > 286) return null;
      }

      const cleanItem = {
        c: item.c,
        id: item.id.trim(),
        f: typeof item.f === "string" && folderIds.has(item.f) ? item.f : null,
        ts: Number.isFinite(item.ts) ? item.ts : Date.now(),
        label: typeof item.label === "string" ? item.label.trim().slice(0, 80) : null,
        color: ["yellow", "green", "blue", "pink", "purple"].includes(item.color) ? item.color : null
      };

      if (item.snap && typeof item.snap === "object" && !Array.isArray(item.snap)) {
        const snap = {};
        const stringLimits = {
          title: 500, ar: 20000, bn: 20000, en: 4000,
          ref: 4000, src: 4000, book: 200
        };
        Object.keys(stringLimits).forEach(function(key) {
          if (typeof item.snap[key] === "string") {
            snap[key] = item.snap[key].slice(0, stringLimits[key]);
          }
        });
        ["chapter", "hid"].forEach(function(key) {
          const value = item.snap[key];
          if (Number.isFinite(value) || (typeof value === "string" && value.length <= 80)) {
            snap[key] = value;
          }
        });
        cleanItem.snap = snap;
      } else {
        cleanItem.snap = null;
      }
      items.push(cleanItem);
    }
    return { items: items, folders: folders };
  }

  if (d.bm !== undefined) {
    if (!Array.isArray(d.bm) || d.bm.length > 10000 ||
        d.bm.some(function(key) {
          if (typeof key !== "string") return true;
          const parts = key.split(":");
          const surah = Number(parts[0]), ayah = Number(parts[1]);
          return parts.length !== 2 || !Number.isInteger(surah) || surah < 1 || surah > 114 ||
            !Number.isInteger(ayah) || ayah < 1 || ayah > 286;
        })) return null;
    return {
      items: d.bm.map(k => ({ c: "quran", id: k, f: null, ts: Date.now(), snap: null })),
      folders: []
    };
  }
  return null;
}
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
  if (cleaned.some(text => !text)) throw new Error("QuranEnc অনুবাদে খালি আয়াত রয়েছে");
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
  tafsirButton.onclick = () => { tab = "tafsir"; qEl.value = ""; renderTabs(); renderHome(); };
  tabsEl.appendChild(tafsirButton);

}
// [TABS: Quran tab bar] end

/* Keep the current mode and tab across a refresh (saved under the "qxNav" key). */
var QX_NAV_MODES = ["home","quran","prayer","tasbih","dua","tracker","asma","hijri","hadith","more","saved","dict"];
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
    var okModes = ["home","quran","prayer","tasbih","dua","tracker","asma","hijri","hadith","more","saved","dict"];
    var legacyHomeTab = v.tab === "home" || v.tab === "qmenu";
    var okTab = legacyHomeTab || v.tab === "tafsir" || TABS.some(function(t){ return t[0] === v.tab && t[0] !== "bm"; });
    var okMode = okModes.indexOf(v.mode) >= 0 || !!QX_SECTIONS[v.mode];
    if (okTab) tab = legacyHomeTab ? "all" : v.tab;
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

  if (mode === "home") return renderHomeDashboard();
  if (mode === "prayer") return renderPrayer();
  if (mode === "tasbih") return renderTasbih();
  if (mode === "dua") return renderDua();
  if (mode === "tracker") return renderTracker();
  if (mode === "asma") return renderAsma();
  if (mode === "hijri") return renderHijri();
  if (mode === "hadith") return renderHadith();
  if (mode === "more") return renderMySpace();
  if (mode === "saved") return renderSaved();
  if (mode === "dict") return renderDictPage();
  if (mode === "library") return (typeof window.renderLibrary === "function" ? window.renderLibrary() : renderHomeDashboard());
  if (QX_SECTIONS[mode]) return renderSection(mode);
  renderQuranHome();
}
// [ROUTER: renderHome (mode -> page)] end

/* --- Grid / list view of the Quran list (all tabs) ---
   The choice is saved in localStorage under "qxListView": "grid" or "list". */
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
  // The options open in the shared picker (window.QXPicker in core.js).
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

/* --- 150-word dictionary (word-meaning tab and the "More" page) ---
   The data (QX_DICT150, QX_DICT150_CATS, QX_DICT150_SOURCE, QX_DICT150_MEANING_SRC) lives in data/topics-dictionary.js. Only the UI code is below. */

let qxDict150Q = "", qxDict150Cat = 0;

function qxDict150Norm(s){
  return String(s || "").replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[آأإٱ]/g, "ا").toLowerCase();
}
function qxDict150CountText(d){
  return (d[5] ? "≈" : "") + toBn(d[4]) + " বার";
}

/* Dictionary page opened from the "More" page (mode = "dict") */
// [PAGE: Dictionary (Home navigation wrapper)] start
function renderDictPage(){
  showOther("{{dictionary}} শব্দার্থ");
  renderDict();
}
// [PAGE: Dictionary (Home navigation wrapper)] end

// [PAGE: Dictionary (tab)] start
function renderDict(){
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
  qxNav.pushMode(); showOther(d[2]);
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
  if (last && tab !== "juz" && tab !== "all") {
    const sn = last.t === "s" ? surahs.find(x => x.number === last.n) : null;
    let nm = "";
    if(last.t === "s") nm = qxSurahBanglaName(last.n);
    else if(last.t === "j") nm = "পারা " + toBn(last.n);
    else if(last.t === "m") nm = "মুসহাফ পৃষ্ঠা " + toBn(last.n);
    else nm = "পারা " + toBn(last.n);
    if(last.ayah) nm += " · আয়াত " + toBn(last.ayah);
    const r = document.createElement("div"); r.className = "resume"; r.textContent = "শেষ পড়া: " + nm + " — চালিয়ে যান";
    r.onclick = () => {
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

  app.appendChild(qxListHeading(toBn(list.length) + "টি সূরা"));

  const surahGrid = qxListGrid();
  list.forEach(s => {
    const type = s.revelationType === "Meccan" ? "মাক্কী" : "মাদানী";
    const surahItem = item(s.number, qxSurahBanglaName(s), s.englishNameTranslation, s.name, () => openSurah(s.number));
    surahItem.classList.add("surah-item");
    // The Surah-specific grid label is removed; the revelation and ayah metadata are kept.
    surahItem.setAttribute("aria-label", "সূরা " + toBn(s.number) + ": " + qxSurahBanglaName(s) + ", " + s.englishNameTranslation + ", " + type + ", আয়াত " + toBn(s.numberOfAyahs));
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




// [PAGE: Tafsir] start
function qxTfpDependencies(){
  return {
    lsGet, lsSet, toBn, cacheGet, cacheSet, getTafsirSlug,
    TAFSIRS, TAFSIR_CDN, TAFSIR_CDN_MAIN,
    get currentEdition(){ return currentEdition; },
    loadSurahAyahs, app, copyText, shareTextOrCopy,
    getTafsirId: () => tafsirId,
    setTafsirId: value => { tafsirId = value; },
    setReadingNull: () => { reading = null; },
    setTabTafsir: () => { tab = "tafsir"; },
    renderTabs: () => { if (typeof renderTabs === "function") renderTabs(); },
    setModeQuran: () => setMode("quran")
  };
}
function qxTfpOpenAt(s, a){
  if (window.QX_TAFSIR) window.QX_TAFSIR.openAt(s, a, qxTfpDependencies());
}
function renderTafsirPage(){
  if (window.QX_TAFSIR) window.QX_TAFSIR.renderPage(qxTfpDependencies());
  else app.textContent = "তাফসির মডিউল লোড করা যায়নি।";
}
// [PAGE: Tafsir] end

function item(n, name, sub, arName, onClick){
  const d = document.createElement("div"); d.className = "item";
  d.setAttribute("role", "button");
  d.tabIndex = 0;
  d.addEventListener("keydown", function(e){
    if(e.target !== d || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    if(typeof onClick === "function") onClick(e);
  });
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

// A small pop animation on click (instead of a toast); does nothing when prefers-reduced-motion is on.
function qxClickFx(el){
  try{
    if(!el || typeof el.animate !== "function") return;
    if(document.documentElement.hasAttribute("data-reduced-motion") || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    el.animate([{transform:"scale(1)"},{transform:"scale(1.3)"},{transform:"scale(1)"}], {duration:260, easing:"ease-out"});
  }catch(e){}
}
function showToast(msg){
  const t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
  t.setAttribute("aria-hidden", "true"); // announced through the live region below
  document.body.appendChild(t);
  // Persistent live region: screen readers announce text changes in it.
  let live = document.getElementById("qxLive");
  if (!live) {
    live = document.createElement("div"); live.id = "qxLive"; live.className = "qx-sr-only";
    live.setAttribute("role", "status"); live.setAttribute("aria-live", "polite");
    document.body.appendChild(live);
  }
  live.textContent = "";
  setTimeout(() => { live.textContent = msg; }, 60);
  setTimeout(() => t.remove(), 2000);
}

document.addEventListener("click", () => document.querySelectorAll(".ayah-menu.open").forEach(m => { m.classList.remove("open", "open-up", "align-left"); const trigger=m.parentElement && m.parentElement.querySelector(".more-btn"); if(trigger) trigger.setAttribute("aria-expanded", "false"); }));
// [SHEET: Today] start
function openTodaySheet(){
  const ov = document.createElement("div"); ov.className = "sheet-ov";
  const box = document.createElement("div"); box.className = "sheet-box";
  const head = document.createElement("div"); head.className = "sheet-head";
  const t = document.createElement("span"); t.textContent = "আজকের আয়াত";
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
  // Double-click/tap the ayah text to save it; action buttons keep their own behavior.
  d.addEventListener("dblclick", function(e){
    if (!a || !st || (e.target && e.target.closest && e.target.closest("button, a, input, textarea, select, .ayah-menu"))) return;
    e.preventDefault();
    st.click();
  });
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
  const body = document.body;
  const isQuranLanding = mode === "quran" && TABS.some(([key]) => key === tab) && !body.classList.contains("reader-active") && !body.classList.contains("inside-page");
  const isHomeDashboard = mode === "home";
  const isMainLanding = isQuranLanding || isHomeDashboard;
  body.classList.toggle("qx-hdr-inner", !isMainLanding);
  backBtn.style.display = isMainLanding ? "none" : "";
  /* Pages opened straight from the nav; the desktop sidebar hides back on these. */
  body.classList.toggle("qx-rail-root", body.classList.contains("inside-page") && !body.classList.contains("reader-active") &&
    ["সংগ্রহ", "নামাজ", "দোয়া ও তাসবিহ"].includes(titleEl.textContent));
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
   - If the browser does not support it (or there is no HTTPS), supported() is false; the switch is shown but disabled (in apps.js).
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
      const b = mkSb("span", "qx-sb-bism", "\uE860");   /* Bismillah glyph from the QXIslamic icon font */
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

// Download, offline and cache helpers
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

/* [QURAN-PAGES] end */
