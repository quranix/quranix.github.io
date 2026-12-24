/* Navigation history and Back behavior.
 * Loaded after navigation.js (router) and before launch handlers/app-init.
 */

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
  let restoring = false;
  function goBack(){
    const prev = pop();
    if(!prev) return false;
    restoring = true;
    try{
      if(prev.t==="s" && typeof openSurah==="function"){ openSurah(prev.n, prev.y||0, prev.ayah||null); return true; }
      if(prev.t==="j" && typeof openJuz==="function"){ openJuz(prev.n, prev.y||0); return true; }
      if(prev.t==="m" && typeof window.qxShowMushafPage==="function"){ window.qxShowMushafPage(prev.n); if(prev.y) setTimeout(()=>window.scrollTo(0,prev.y),80); return true; }
      if(prev.t==="page" && typeof setMode==="function"){ setMode(prev.n); return true; }
    }catch(e){}
    finally{ restoring = false; }
    return false;
  }
  window.qxNavHistory = { push, pop, getAll, clear, goBack, isRestoring: function(){ return restoring; } };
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
  if (document.querySelector(".qx-dm-page.is-open")) {
    if (qxNav.closeTopOverlay()) return true;
    if (typeof window.qxDownloadsBack === "function") return window.qxDownloadsBack(false);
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
      // A restored sub-page already owns the current history entry.
      if (!qxNav.subPagePushed) {
        if (qxNav.moreChildPushed) {
          try { history.pushState({ qx: "more-child" }, ""); } catch(e){}
        } else if (mode !== "quran") {
          qxNav.pushMode();
        }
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
  subPagePushed: false,
  subPageDepth: 0,
  pushSubPage: function(back, key){
    this.subBack = typeof back === "function" ? back : null;
    try {
      history.pushState({ qx: "subpage", key: String(key || "") }, "");
      this.subPageDepth++;
      this.subPagePushed = true;
      return true;
    } catch(e) {
      return false;
    }
  },
  restoreSubPage: function(back){
    this.subBack = typeof back === "function" ? back : null;
    this.subPagePushed = this.subPageDepth > 0;
    return this.subPagePushed;
  },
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
  if (document.querySelector(".qx-dm-page.is-open")) {
    if (qxNav.closeTopOverlay()) return true;
    history.back();
    return true;
  }
  if (document.body.classList.contains("reader-active") && reading && window.qxNavHistory && window.qxNavHistory.goBack()) return true;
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
  if (qxNav.ignore > 0) {
    qxNav.ignore--;
    if (document.querySelector(".qx-dm-page.is-open")) window.__qxSkipDownloadPopstate = true;
    return;
  }
  if (document.querySelector(".qx-dm-page.is-open")) {
    if (qxNav.overlays().length) {
      if (qxNav.ovPushed > 0) qxNav.ovPushed--;
      qxNav.closeTopOverlay();
      window.__qxSkipDownloadPopstate = true;
    }
    return;
  }
  if (qxNav.ovPushed > 0) { qxNav.ovPushed--; qxNav.closeTopOverlay(); return; }
  if (qxNav.subPagePushed) {
    qxNav.subPagePushed = false;
    qxNav.subPageDepth = Math.max(0, qxNav.subPageDepth - 1);
  }
  if (readerPushed) readerPushed = false;
  else if (!qxNav.moreChildPushed && qxNav.modePushed) qxNav.modePushed = false;
  if (!qxHandleBackAction(true)) qxConfirmAppExit();
  else qxResetExitPrompt();
  if (qxNav.stale > 0 && e.state && e.state.qx === "ov") { qxNav.stale--; qxNav.popTo(1); }
});

const _origSetMode = setMode;
setMode = function(m){
  if (m !== mode && typeof window.qxResetSavedNavigation === "function") window.qxResetSavedNavigation();
  qxNav.subBack = null;
  if (m !== mode && m !== "quran" && qxNav.subPageDepth > 0) {
    const depth = qxNav.subPageDepth;
    qxNav.subPageDepth = 0;
    qxNav.subPagePushed = false;
    qxNav.popTo(depth);
  }
  const moreChildModes = ["asma","dict","zakat","hajj","books","ramadan","kalima","tracker","saved","hadith","hijri"];
  const isMoreChild = moreChildModes.indexOf(m) !== -1 ||
    (typeof QX_SECTIONS !== "undefined" && !!QX_SECTIONS[m]);

  if (m === "quran") {
    const n = (qxNav.modePushed ? 1 : 0) + (qxNav.moreChildPushed ? 1 : 0) + (readerPushed ? 1 : 0) + qxNav.subPageDepth;
    qxNav.modePushed = false;
    qxNav.moreChildPushed = false;
    qxNav.subPagePushed = false;
    qxNav.subPageDepth = 0;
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
openSurah = async function(n, y, targetAyah){
  if (reading && window.qxNavHistory && !window.qxNavHistory.isRestoring()) window.qxNavHistory.push(reading);
  pushReaderState();
  return _origOpenSurah(n, y, targetAyah);
};
const _origOpenJuz = openJuz;
openJuz = async function(n, y){
  if (reading && window.qxNavHistory && !window.qxNavHistory.isRestoring()) window.qxNavHistory.push(reading);
  pushReaderState();
  return _origOpenJuz(n, y);
};
// Home history guard: keeps Android/PWA browser-back inside the app at first.
try { history.pushState({ qx: "home-guard" }, ""); } catch(e){}
// [BACK-NAVIGATION: back button, popstate, qxNav, openSurah/openJuz wrappers] end
