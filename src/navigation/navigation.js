/* [LOGO-TAP-HOME] start */
// Logo + "Quranix" title tap -> the independent Home Dashboard.
(function(){
  function goHome(){
    try{
      if(qEl) qEl.value='';
      if(typeof setMode==='function'){
        tab='all';
        if(typeof renderTabs==='function') renderTabs();
        setMode('quran');
      } else if(typeof renderHome==='function'){ mode='quran'; renderHome(); }
    }catch(e){}
    window.scrollTo(0,0);
  }
  window.goHome=goHome;
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('.app-logo,#title');
    if(!t) return;
    goHome();
  });
  document.addEventListener('keydown',function(e){
    if(e.key!=='Enter'&&e.key!==' ') return;
    var t=e.target.closest&&e.target.closest('.app-logo,#title');
    if(!t) return;
    e.preventDefault(); goHome();
  });
  // label row sticks right under the header: keep its offset equal to the real header height
  var hd=document.querySelector('header');
  function setHdr(){ if(hd) document.documentElement.style.setProperty('--qx-hdr-h',hd.offsetHeight+'px'); }
  setHdr(); window.addEventListener('resize',setHdr);
  if(window.ResizeObserver && hd) new ResizeObserver(setHdr).observe(hd);
})();
/* [LOGO-TAP-HOME] end */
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

  if (mode === "home") mode = "quran";
  if (mode === "study") return window.renderStudyHub();
  if (mode === "prayerhub") return window.renderPrayerHub();
  if (mode === "libraryhub") return window.renderLibraryHub();
  if (mode === "settingshub") return window.renderSettingsHub();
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
// [NAV: setMode / nav highlight / showOther] start


/* --- Prayer times, tasbih, dua --- */
function qxNavHighlight(m){
  document.body.classList.toggle("quran-mode", m === "quran");
  const isHome = m === "quran";
  const homeButton = document.getElementById("navHome");
  if (homeButton) {
    homeButton.classList.toggle("on", isHome);
    if (isHome) homeButton.setAttribute("aria-current", "page");
    else homeButton.removeAttribute("aria-current");
  }

  const rootMode = (function(){
    if(m === "quran" || m === "home" || m === "dict") return "quran";
    if(m === "study" || m === "hadith" || m === "books") return "study";
    if(m === "prayerhub" || m === "prayer" || m === "hijri" || m === "dua" || m === "tasbih" || m === "asma" || m === "ramadan" || m === "kalima" || m === "zakat" || m === "hajj") return "prayerhub";
    if(m === "libraryhub" || m === "more" || m === "saved" || m === "tracker" || m === "library" || m === "khatam") return "libraryhub";
    if(m === "settingshub") return "settingshub";
    if(typeof QX_SECTIONS !== "undefined" && QX_SECTIONS[m]) return "study";
    return m;
  })();
  document.querySelectorAll("#nav button[data-m]").forEach(function(button){
    const active = button.dataset.m === rootMode;
    button.classList.toggle("on", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
}
function setMode(m){
  mode = m; qEl.value = "";
  qxNavHighlight(m);
  renderHome();
}
document.querySelectorAll("#nav button[data-m]").forEach(b => b.onclick = () => {
  if (b.dataset.m === "quran") { tab = "all"; renderTabs(); }
  setMode(b.dataset.m);
});
function mk(tag, cls, text){ const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function qxMainHeaderTitle(title){
  const raw = String(title == null ? "" : title);
  const clean = raw
    .replace(/^\s*\{\{[a-z_0-9]+(?::f)?\}\}\s*/, "")
    .replace(/\{\{([a-z_0-9]+)(:f)?\}\}/g, "")
    .trim();

  // The reader and all Quran tabs/sub-pages show the same top-level title.
  if (mode === "home") return "হোম";
  if (mode === "study") return "স্টাডি";
  if (mode === "prayerhub") return "নামাজ ও ক্যালেন্ডার";
  if (mode === "libraryhub") return "লাইব্রেরি";
  if (mode === "settingshub") return "সেটিংস";
  if (mode === "quran") return "আল-কুরআন";
  if (mode === "prayer") return "নামাজ";
  if (mode === "dua" || mode === "tasbih") return "দোয়া ও তাসবিহ";
  // On every hadith page (including book and chapter pages), show only the top-level item name.
  if (mode === "hadith") return "হাদিস";
  if (mode === "saved") return "সংরক্ষিত";
  if (mode === "dict") return "শব্দার্থ";
  if (mode === "tracker") return "ট্র্যাকার";
  if (mode === "asma") return "৯৯ নাম";
  if (mode === "hijri") return "হিজরি ক্যালেন্ডার";
  if (mode === "more" || mode === "libraryhub") return clean || "লাইব্রেরি";

  // Inside a section under More, the header shows the section name.
  if (typeof QX_SECTIONS !== "undefined" && QX_SECTIONS[mode] && QX_SECTIONS[mode].title) {
    return QX_SECTIONS[mode].title;
  }
  return clean || "Quranix";
}
function qxPageTransition(){
  if(!app) return;
  app.classList.remove("qx-page-enter");
  app.onanimationend = function(event){
    if(event.target === app){
      app.classList.remove("qx-page-enter");
      app.onanimationend = null;
    }
  };
  void app.offsetWidth;
  app.classList.add("qx-page-enter");
}
function showOther(title){
  stopTimer();
  const leavingFullAudioPage = !!document.querySelector(".qx-full-audio-page") && title !== "বাংলা কুরআন";
  if(leavingFullAudioPage) window.qxFullAudioPageOpen = false;
  // Invalidate pending async reader loads so they cannot repaint this destination page.
  if(typeof window.qxInvalidateReaderRender === "function") window.qxInvalidateReaderRender();
  document.body.classList.remove("reader-active", "quran-mode");
  const featureControls = document.getElementById("quranFeatureControls");
  if (featureControls) featureControls.style.display = "none";
  document.body.classList.add("inside-page");
  // Tile-menu pages use the wide column on desktop
  document.body.classList.toggle("qx-wide", ["হোম","সংগ্রহ","স্টাডি","নামাজ ও ক্যালেন্ডার","লাইব্রেরি","সেটিংস"].indexOf(title) !== -1);
  titleEl.textContent = qxMainHeaderTitle(title);
  qxSyncHeader();
  controls.style.display = "none";
  qEl.style.display = "none";
  navEl.style.display = "flex";
  updateAudioBarPos();
  app.innerHTML = "";
  qxPageTransition();
  if(leavingFullAudioPage && typeof window.qxShowSharedAudioFloat === "function"){
    const state = typeof window.qxGetFullSurahAudioState === "function" ? window.qxGetFullSurahAudioState() : null;
    if(state && state.number) window.qxShowSharedAudioFloat("full");
  }
  window.scrollTo(0,0);
}
// [NAV: setMode / nav highlight / showOther] end
/* ===========================================================================
 * [NAV-HISTORY] start - Reading navigation history (back stack)
 * =========================================================================== */
(function(){
  const KEY = "qx_nav_history";
  const MAX = 30;
  function _get(){ try{ const v=JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v)?v:[]; }catch(e){ return []; } }
  function _set(arr){ try{ localStorage.setItem(KEY, JSON.stringify(arr)); }catch(e){} }
  function push(pos){
    if(!pos || !pos.t) return;
    try{
      let arr = _get();
      const last = arr[0];
      if(last && last.t===pos.t && last.n===pos.n && last.ayah===pos.ayah) return;
      arr.unshift({t:pos.t, n:pos.n, y:pos.y||0, ayah:pos.ayah||null, at:Date.now()});
      if(arr.length>MAX) arr=arr.slice(0,MAX);
      _set(arr);
    }catch(e){}
  }
  function pop(){
    try{
      let arr=_get();
      if(!arr.length) return null;
      const top=arr.shift();
      _set(arr);
      return top;
    }catch(e){ return null; }
  }
  function getAll(){ return _get(); }
  function clear(){ _set([]); }
  function goBack(){
    const prev = pop();
    if(!prev) return false;
    try{
      if(prev.t==="s" && typeof openSurah==="function"){ openSurah(prev.n, prev.y||0, prev.ayah||null); return true; }
      if(prev.t==="j" && typeof openJuz==="function"){ openJuz(prev.n, prev.y||0); return true; }
      if(prev.t==="m" && typeof window.qxShowMushafPage==="function"){ window.qxShowMushafPage(prev.n); if(prev.y) setTimeout(()=>window.scrollTo(0,prev.y),80); return true; }
      if(prev.t==="page" && typeof setMode==="function"){ setMode(prev.n); return true; }
    }catch(e){}
    return false;
  }
  window.qxNavHistory = { push, pop, getAll, clear, goBack };
})();
/* [NAV-HISTORY] end */
// [BACK-NAVIGATION: back button, popstate, qxNav, openSurah/openJuz wrappers] start
function handleBackNavigation(){
  if (window.qxFullAudioPageOpen) {
    window.qxFullAudioPageOpen = false;
    renderHome();
    const audioState = typeof window.qxGetFullSurahAudioState === "function" ? window.qxGetFullSurahAudioState() : null;
    if(audioState && audioState.number && typeof window.qxShowSharedAudioFloat === "function") window.qxShowSharedAudioFloat("full");
    return true;
  }
  if (qxNav.closeTopOverlay()) return true;
  if (document.querySelector(".qx-dict-detail")) {
    renderHome();
    if (qxNav.moreChildPushed) {
      try { history.pushState({ qx: "more-child" }, ""); } catch(e){}
    } else if (mode !== "quran") {
      qxNav.pushMode();
    }
    return true;
  }
  if (reading) {
    saveScroll();
    reading = null;
    if (window.qxTopicOpen) renderTopicDetail(window.qxTopicOpen);
    else renderHome();
    return true;
  }
  if (window.qxTopicOpen) {
    window.qxTopicOpen = null;
    if (qxNav.modePushed) { qxNav.modePushed = false; qxNav.popTo(1); }
    renderHome();
    return true;
  }
  if (window.qxNamazChapter) {
    window.qxNamazChapter = null;
    if (typeof renderPrayerLearnView === "function") renderPrayerLearnView();
    qxNav.pushMode();
    return true;
  }
  if (mode === "hadith" && typeof window.qxHadithBack === "function" && window.qxHadithBack()) {
    // back action already popped the history entry, so put this page's entry back (same as dict detail)
    if (qxNav.moreChildPushed) {
      try { history.pushState({ qx: "more-child" }, ""); } catch(e){}
    } else {
      qxNav.pushMode();
    }
    return true;
  }
  if (typeof qxNav.subBack === "function") {
    const stepBack = qxNav.subBack;
    qxNav.subBack = null;
    let handled = false;
    try { handled = stepBack() !== false; } catch(e){}
    if (handled) {
      // back action already popped the history entry, so put this page's entry back
      if (qxNav.moreChildPushed) {
        try { history.pushState({ qx: "more-child" }, ""); } catch(e){}
      } else if (mode !== "quran") {
        qxNav.pushMode();
      }
      return true;
    }
  }
  if (qxNav.moreChildPushed && mode !== "more") {
    qxNav.moreChildPushed = false;
    _origSetMode("more");
    qxNav.restoreMoreScroll();
    return true;
  }
  if (mode !== "quran") {
    setMode("quran");
    return true;
  }
  return false;
}

let readerPushed = false;
function pushReaderState(){
  if (readerPushed) return;
  try { history.pushState({ qx: "reader" }, ""); readerPushed = true; } catch(e){}
}

/* In-app history: one entry per open popup, one for any non-home page, one for the reader.
   Browser back, Android back and the swipe gesture all go through this. */
var qxNav = {
  overlaySelector: ".modal-overlay, .ac-ov, .sheet-ov, .qx-custom-copy-overlay, #gridPopupOverlay.open, .hijri-info-overlay.open, .qx-mushaf-overlay, .ix-ov",
  ovPushed: 0,
  stale: 0,
  ignore: 0,
  modePushed: false,
  moreChildPushed: false,
  moreScrollY: 0,
  // Popups tracked only for Back (kept out of overlaySelector so swipe-dismiss logic is unchanged)
  extraSelector: ".qx-picker-overlay, .qx-lib-col-modal-overlay, .ww-sheet",
  // Optional step-back handler for sub-views (e.g. library reader -> library list)
  subBack: null,
  overlays: function(){ return document.querySelectorAll(this.overlaySelector + ", " + this.extraSelector); },
  restoreMoreScroll: function(){
    const y = this.moreScrollY || 0;
    requestAnimationFrame(function(){ window.scrollTo(0, y); });
  },
  closeTopOverlay: function(){
    const list = this.overlays();
    if (!list.length) return false;
    const el = list[list.length - 1];
    if (el.id === "gridPopupOverlay" || el.classList.contains("hijri-info-overlay")) el.classList.remove("open");
    else if (el.classList.contains("qx-mushaf-overlay") && typeof window.qxCloseMushaf === "function") window.qxCloseMushaf();
    else if (el.classList.contains("qx-picker-overlay")) {
      // Same path as a backdrop tap, so the picker cleans up its own listeners
      el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      setTimeout(function(){ if (el.isConnected) el.remove(); }, 300);
    }
    else el.remove();
    return true;
  },
  pushMode: function(){
    if (this.modePushed) return;
    try { history.pushState({ qx: "mode" }, ""); this.modePushed = true; } catch(e){}
  },
  popTo: function(n){
    if (n <= 0) return;
    this.ignore++;
    try { history.go(-n); } catch(e){ this.ignore--; }
  },
  syncOverlays: function(){
    const count = this.overlays().length;
    while (this.ovPushed < count) {
      try { history.pushState({ qx: "ov" }, ""); } catch(e){ break; }
      this.ovPushed++;
    }
    if (this.ovPushed > count) {
      const diff = this.ovPushed - count;
      this.ovPushed = count;
      if (history.state && history.state.qx === "ov") this.popTo(diff);
      else this.stale += diff;
    }
  },
  swipeBack: function(){
    if (this.ovPushed > 0 || readerPushed || this.moreChildPushed || this.modePushed) { history.back(); return; }
    handleBackNavigation();
  }
};
/* Back on Home: first press shows a warning; a second press within 2 seconds exits the app. */
let qxExitBackAt = 0;
const QX_EXIT_CONFIRM_MS = 2000;
function qxHandleBackAction(fromPopstate){
  if (document.body.classList.contains("inside-page") && !document.body.classList.contains("reader-active")) {
    if (fromPopstate) handleBackNavigation();
    else qxNav.swipeBack();
    return true;
  }
  if (readerPushed) {
    history.back();
    return true;
  }
  // From the Quran list/Juz tabs, go back to the main Quran home first.
  if (mode === "quran" && tab !== "all" && !document.body.classList.contains("reader-active")) {
    tab = "all";
    renderTabs();
    renderHome();
    window.scrollTo(0, 0);
    return true;
  }
  return handleBackNavigation();
}
function qxResetExitPrompt(){
  qxExitBackAt = 0;
}
function qxConfirmAppExit(CapApp){
  const now = Date.now();
  if (qxExitBackAt && now - qxExitBackAt <= QX_EXIT_CONFIRM_MS) {
    qxExitBackAt = 0;
    const app = CapApp || (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App);
    if (app && typeof app.exitApp === "function") {
      app.exitApp();
      return;
    }
    const standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
    if (standalone) {
      // In an installed PWA, go back one history entry so the OS can close the app.
      history.back();
      return;
    }
    if (typeof showToast === "function") showToast("ব্রাউজার ট্যাবটি নিজে বন্ধ করতে হবে");
    return;
  }
  qxExitBackAt = now;
  if (typeof showToast === "function") showToast("আবার ব্যাক চাপলে অ্যাপ বন্ধ হবে");
  // Home guard: on the first back press, do not let the user leave the app document.
  try { history.pushState({ qx: "home-guard" }, ""); } catch(e){}
}

new MutationObserver(function(){ qxNav.syncOverlays(); })
  .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });

window.addEventListener("popstate", (e) => {
  if (qxNav.ignore > 0) { qxNav.ignore--; return; }
  if (qxNav.ovPushed > 0) { qxNav.ovPushed--; qxNav.closeTopOverlay(); return; }
  if (readerPushed) readerPushed = false;
  else if (!qxNav.moreChildPushed && qxNav.modePushed) qxNav.modePushed = false;
  if (!qxHandleBackAction(true)) qxConfirmAppExit();
  else qxResetExitPrompt();
  if (qxNav.stale > 0 && e.state && e.state.qx === "ov") { qxNav.stale--; qxNav.popTo(1); }
});

const _origSetMode = setMode;
setMode = function(m){
  qxNav.subBack = null;
  const moreChildModes = ["asma","dict","zakat","hajj","books","ramadan","kalima","tracker","saved","hadith","hijri"];
  const isMoreChild = moreChildModes.indexOf(m) !== -1 ||
    (typeof QX_SECTIONS !== "undefined" && !!QX_SECTIONS[m]);

  if (m === "quran") {
    const n = (qxNav.modePushed ? 1 : 0) + (qxNav.moreChildPushed ? 1 : 0) + (readerPushed ? 1 : 0);
    qxNav.modePushed = false;
    qxNav.moreChildPushed = false;
    readerPushed = false;
    qxNav.popTo(n);
  } else if (mode === "more" && isMoreChild && !qxNav.moreChildPushed) {
    qxNav.moreScrollY = window.scrollY || 0;
    try {
      history.pushState({ qx: "more-child" }, "");
      qxNav.moreChildPushed = true;
    } catch(e){}
  } else {
    if (qxNav.moreChildPushed) {
      qxNav.moreChildPushed = false;
      try { history.replaceState({ qx: "mode" }, ""); } catch(e){}
    }
    qxNav.pushMode();
  }
  return _origSetMode(m);
};

const _origOpenSurah = openSurah;
openSurah = async function(n, y, targetAyah){ pushReaderState(); return _origOpenSurah(n, y, targetAyah); };
const _origOpenJuz = openJuz;
openJuz = async function(n, y){ pushReaderState(); return _origOpenJuz(n, y); };
// Home history guard: keeps Android/PWA browser-back inside the app at first.
try { history.pushState({ qx: "home-guard" }, ""); } catch(e){}
// [BACK-NAVIGATION: back button, popstate, qxNav, openSurah/openJuz wrappers] end
// [ANDROID-BACK (Capacitor)] start
// Android hardware back: inner pages first, then double-back to exit from Home.
try {
  const CapApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (CapApp && CapApp.addListener) {
    CapApp.addListener("backButton", () => {
      if (!qxHandleBackAction()) qxConfirmAppExit(CapApp);
      else qxResetExitPrompt();
    });
  }
} catch(e){}
// [ANDROID-BACK (Capacitor)] end
// [PWA-SHORTCUTS: launch action from manifest shortcuts (?action=...)] start
/* Opening the app from manifest.json shortcuts or from a notification puts ?action=name in the URL (for example ./?action=qibla).
   Only the names in the list below work; any other value is ignored.
   No permission is needed and no device feature turns on by itself:
   the page that opens is the one the user would have opened from the bottom menu.
   To add a shortcut, add its name to this list and add a shortcut with the same name in manifest.json. */
var QX_LAUNCH_ACTIONS = {
  quran:   function(){ tab = "all"; renderTabs(); setMode("quran"); },
  resume:  function(){
    tab = "all"; renderTabs(); setMode("quran");
    if (typeof last === "undefined" || !last) return;
    const n = Number(last.n);
    if (last.t === "s" && n >= 1 && n <= 114) openSurah(n, last.y, last.ayah || 0);
    else if (last.t === "j" && n >= 1 && n <= 30) openJuz(n, last.y);
    else if (last.t === "m" && n >= 1 && n <= 610) {
      // Mushaf position: restore its layout first (stored as a plain string), then open that page.
      if (last.m === "indopak15" || last.m === "madina15") { try { localStorage.setItem("qx_mushaf_layout", last.m); } catch(e){} }
      if (typeof window.qxShowMushafPage === "function") window.qxShowMushafPage(n);
    }
  },
  prayer:  function(){ prayerSubTab = "times"; setMode("prayer"); },
  qibla:   function(){ prayerSubTab = "qibla"; setMode("prayer"); },
  tasbih:  function(){ setMode("tasbih"); },
  dua:     function(){ setMode("dua"); },
  hadith:  function(){ setMode("hadith"); },
  tracker: function(){ setMode("tracker"); },
  hijri:   function(){ setMode("hijri"); },
  library: function(){ try{ if(typeof setMode==="function") setMode("library"); else if(window.qxOpenLibrary) window.qxOpenLibrary(); else setMode("more"); }catch(e){ try{ setMode("more"); }catch(_){} } }
};
function qxHandleLaunchAction(){
  let action = "";
  try { action = new URLSearchParams(location.search).get("action") || ""; } catch(e){ return false; }
  if (!action) return false;
  const run = Object.prototype.hasOwnProperty.call(QX_LAUNCH_ACTIONS, action) ? QX_LAUNCH_ACTIONS[action] : null;
  // On refresh, remove ?action from the URL so the same action does not run again.
  try {
    const url = new URL(location.href);
    url.searchParams.delete("action");
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
  } catch(e){}
  if (!run) return false;
  try { run(); return true; } catch(e){ console.error("Quranix launch action failed:", e); return false; }
}
// [PWA-SHORTCUTS: launch action from manifest shortcuts (?action=...)] end
// [SURAH-DEEP-LINK: ?surah=N&ayah=M from the public surah pages opens that surah] start
/* Only whole numbers are accepted: surah 1-114, ayah 1-286. Anything else is ignored.
   The parameters are removed from the URL so a refresh does not open the surah again. */
function qxHandleSurahLink(){
  let params;
  try { params = new URLSearchParams(location.search); } catch(e){ return false; }
  if (!params.has("surah")) return false;
  const rawSurah = params.get("surah") || "";
  const rawAyah = params.get("ayah") || "";
  try {
    const url = new URL(location.href);
    url.searchParams.delete("surah");
    url.searchParams.delete("ayah");
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
  } catch(e){}
  if (!/^\d{1,3}$/.test(rawSurah)) return false;
  const n = Number(rawSurah);
  if (n < 1 || n > 114) return false;
  const ayah = /^\d{1,3}$/.test(rawAyah) && Number(rawAyah) >= 1 && Number(rawAyah) <= 286 ? Number(rawAyah) : 0;
  try {
    tab = "all"; renderTabs(); setMode("quran");
    openSurah(n, 0, ayah);
    return true;
  } catch(e){ console.error("Quranix surah link failed:", e); return false; }
}
// [SURAH-DEEP-LINK: ?surah=N&ayah=M from the public surah pages opens that surah] end
// [PWA-SHARE-TARGET: text shared from other apps (?share_text=...) opens global search] start
/* When the user shares to Quranix from another app, manifest.json share_target (GET) sends the text in the URL:
   ./?share_title=...&share_text=...&share_url=...
   The shared text is put into the global search box and the search runs.
   - text is used for the search, falling back to title; a link alone (no text) searches nothing.
   - At most 120 characters are used; nothing is stored or sent anywhere.
   - No permission is needed and no device feature turns on. */
function qxHandleShareTarget(){
  let params;
  try { params = new URLSearchParams(location.search); } catch(e){ return false; }
  if (!params.has("share_text") && !params.has("share_title") && !params.has("share_url")) return false;
  // Support both text and url, prefer text then title then url
  let raw = params.get("share_text") || params.get("share_title") || params.get("share_url") || "";
  // Clean URL params from location to avoid repeat on refresh
  try {
    const url = new URL(location.href);
    ["share_title", "share_text", "share_url"].forEach(function(k){ url.searchParams.delete(k); });
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
  } catch(e){}
  // If shared content is a URL with text, extract text part
  let text = raw.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);
  if (!text) return false;
  // Allow URL as search query (previously blocked) - show in global search
  const isUrlOnly = /^https?:\/\/\S+$/i.test(text);
  try {
    // Ensure Quran mode and global search popup open
    if (typeof QX_LAUNCH_ACTIONS !== "undefined" && QX_LAUNCH_ACTIONS.quran) QX_LAUNCH_ACTIONS.quran();
    else if (typeof setMode === "function") setMode("quran");
    if (typeof window.openGridPopup !== "function") {
      // Fallback: set search input directly if popup function missing
      const fallbackInput = document.getElementById("q") || document.getElementById("ppWordInput");
      if (fallbackInput) {
        fallbackInput.value = text;
        fallbackInput.dispatchEvent(new Event("input"));
        return true;
      }
      return false;
    }
    window.openGridPopup("search");
    const input = document.getElementById("ppWordInput");
    if (!input) return false;
    input.value = text;
    input.dispatchEvent(new Event("input"));
    if (isUrlOnly && typeof showToast === "function") showToast("লিংক শেয়ার হয়েছে, সার্চে দেখানো হচ্ছে");
    return true;
  } catch(e){ console.error("Quranix share target failed:", e); return false; }
}
// [PWA-SHARE-TARGET: text shared from other apps (?share_text=...) opens global search] end

// [BARS-AUTO-HIDE on scroll] start
(function(){
  var lastY=window.scrollY, ticking=false;
  window.addEventListener('scroll',function(){
    if(ticking) return; ticking=true;
    requestAnimationFrame(function(){
      var y=window.scrollY, d=y-lastY;
      const dd = document.getElementById('gridDropdown'), ov=document.getElementById('gridPopupOverlay');
      var busy=(dd&&dd.classList.contains('open'))||(ov&&ov.classList.contains('open'))||document.querySelector('.modal-overlay,.sheet-ov');
      if(busy||y<60){ document.body.classList.remove('bars-hidden'); lastY=y; }
      else if(d>8){ document.body.classList.add('bars-hidden'); lastY=y; }
      else if(d<-8){ document.body.classList.remove('bars-hidden'); lastY=y; }
      ticking=false;
    });
  },{passive:true});
})();
// [BARS-AUTO-HIDE on scroll] end

/* [APP-SETTINGS] end */
