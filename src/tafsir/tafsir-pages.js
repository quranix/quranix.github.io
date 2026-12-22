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