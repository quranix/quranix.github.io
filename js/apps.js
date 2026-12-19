/* App features: settings, backup/restore, PWA hooks, prayer, dua, tasbih, ramadan, tracker and other pages.
 * Loaded after js/core.js; js/library.js, js/features.js, js/cloud-sync.js and js/mushaf.js load later. Edit rules: see README.md. */

/* ===========================================================================
 * [APP-SETTINGS] start
 * =========================================================================== */

// [APP-PREFS: header wiring, font size, display mode, applyAppPrefs, online/offline toasts] start
backBtn.onclick = () => { qxHandleBackAction(); };
qEl.oninput = renderHome;
function setFs(d){
  fs = Math.min(52, Math.max(20, fs + d));
  document.documentElement.style.setProperty("--qx-fs-ar-base", fs + "px");
  try { localStorage.setItem("fs", fs); } catch(e){}
}

// Display mode: Light / Dark / System
(function(){
  const root = document.documentElement;
  const media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function getMode(){
    const saved = lsGet("theme", "system");
    return saved === "light" || saved === "dark" || saved === "system" ? saved : "system";
  }
  function applyMode(mode, persist){
    const selected = mode === "light" || mode === "dark" || mode === "system" ? mode : "system";
    const resolved = selected === "system" ? (media && media.matches ? "dark" : "light") : selected;
    root.classList.add("theme-switching");
    root.setAttribute("data-theme", resolved);
    if(persist) lsSet("theme", selected);
    if(typeof window.qxSyncThemeColor === "function") window.qxSyncThemeColor();
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
    return selected;
  }
  window.qxGetDisplayMode = getMode;
  window.qxSetDisplayMode = function(mode){ return applyMode(mode, true); };
  if(media){
    const onSystemThemeChange = function(){ if(getMode() === "system") applyMode("system", false); };
    if(typeof media.addEventListener === "function") media.addEventListener("change", onSystemThemeChange);
    else if(typeof media.addListener === "function") media.addListener(onSystemThemeChange);
  }
  applyMode(getMode(), lsGet("theme", null) === null);
})();

// [THEMES: presets + seasons] start
/* Theme list in one place. A theme without a season is always listed (Quranix, Shanti).
   A theme with a season is listed only during that period (Hijri dates follow the Bangladesh calculation):
   ramadan = all 30 days of Ramadan (Rahmat, Maghfirah, Najat) | qadr = from the 21st of Ramadan to its end
   eid = from 3 days before Eid al-Fitr to 7 days after | adha = from 3 days before Eid al-Adha to 3 days after
   When a season ends, its theme is hidden; if it was active, the app returns to the previously chosen theme (Quranix if none).
   Banner colors and patterns live in the [THEME-BANNER] block of index.html, keyed by theme id (data-qx-theme / data-theme-id). */
window.QX_THEME_PRESETS = [];
window.qxThemesReady = fetch("themes.json", {cache:"no-cache"})
  .then(function(response){
    if(!response.ok) throw new Error("Theme data unavailable: " + response.status);
    return response.json();
  })
  .then(function(data){
    if(!data || !Array.isArray(data.themes) || !data.themes.some(function(theme){ return theme.id === "default"; })) {
      throw new Error("Invalid theme data");
    }
    window.QX_THEME_PRESETS = data.themes;
    return window.QX_THEME_PRESETS;
  })
  .catch(function(error){
    console.error("Quranix theme data could not be loaded:", error);
    return [];
  });
/* Bangladesh Hijri date: one day behind the Umm al-Qura date (months in Bangladesh usually start a day after Saudi Arabia).
   It follows automatically; no manual adjustment is needed. */
window.qxBdHijri = function(date){
  try {
    const f = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {day:"numeric", month:"numeric", year:"numeric"});
    const p = {}; f.formatToParts(new Date(date.getTime() - 86400000)).forEach(x => { p[x.type] = x.value; });
    const day = parseInt(p.day, 10), month = parseInt(p.month, 10), year = parseInt(p.year, 10);
    return (day && month) ? {day: day, month: month, year: year || 0} : null;
  } catch(e) { return null; }
};
/* "season-hijriYear" (for example ramadan-1448) while a season is active, otherwise null. Popups and the "New" tag use this key to run once a year. */
window.qxThemeSeasonKey = function(season){
  if(!season) return null;
  const now = new Date(), h = window.qxBdHijri(now);
  if(!h) return null;
  if(season === "ramadan") return h.month === 9 ? "ramadan-" + h.year : null;
  if(season === "qadr") return (h.month === 9 && h.day >= 21) ? "qadr-" + h.year : null;
  const w = season === "eid" ? {m:10, d:1, from:-3, to:7} : season === "adha" ? {m:12, d:10, from:-3, to:7} : null;
  if(!w) return null;
  for(let i = w.from; i <= w.to; i++){
    const x = window.qxBdHijri(new Date(now.getTime() + i * 86400000));
    if(x && x.month === w.m && x.day === w.d) return season + "-" + x.year;
  }
  return null;
};
window.qxThemeSeasonActive = function(season){
  if(!season) return true;
  return !!window.qxThemeSeasonKey(season);
};
window.qxThemeIsExpired = function(id){
  const p = window.QX_THEME_PRESETS.find(t => t.id === id);
  return !!(p && p.season && !window.qxThemeSeasonActive(p.season));
};
/* Where to return when a seasonal theme ends: the last regular theme chosen before the seasonal one, or Quranix if none */
window.qxThemeFallback = function(){
  const P = window.QX_THEME_PRESETS, prev = lsGet("qx_theme_prev", null);
  return P.find(t => t.id === prev && !t.season) || P.find(t => t.id === "default") || P[0] || null;
};
/* Match the browser address-bar color to the theme color. */
window.qxSyncThemeColor = function(){
  const meta = document.querySelector('meta[name="theme-color"]');
  if(!meta) return;
  requestAnimationFrame(function(){
    const header = document.querySelector("body > header");
    if(!header) return;
    const color = getComputedStyle(header).backgroundColor;
    if(color !== "rgba(0, 0, 0, 0)" && color !== "transparent") meta.setAttribute("content", color);
  });
};
/* Apply a theme (the same function serves settings, popups and app start). With silent = true no toast is shown. */
window.qxThemeApply = function(theme, silent){
  const root = document.documentElement, P = window.QX_THEME_PRESETS;
  const preset = theme && theme.id ? P.find(t => t.id === theme.id) : null;
  const saved = preset || (theme && theme.id ? theme : null) || P.find(t => t.id === "default") || P[0];
  if(!saved) return false;
  const colors = saved.colors || {};
  ["--qx-home-bg","--qx-home-card-bg","--qx-home-accent","--qx-home-accent-dark","--qx-home-text"].forEach(k => {
    if(colors[k]) root.style.setProperty(k, colors[k]); else root.style.removeProperty(k);
  });
  root.dataset.qxTheme = saved.id;
  if(saved.flat === true) root.dataset.qxFlat = "true"; else delete root.dataset.qxFlat;
  root.dataset.homeTheme = saved.id;
  const imagePath = saved.illust ? (saved.illust.startsWith("http") ? saved.illust : new URL(saved.illust.replace(/^\//, ""), document.baseURI).href) : "";
  /* Outer background: for image themes use the theme color; otherwise CSS decides (light and dark modes).
     Earlier, dark mode also got the light color, which left a pale strip around the surah footer. */
  if (imagePath) root.style.setProperty("--qx-outer-bg", colors["--qx-home-bg"] || "#E5E7EB"); else root.style.removeProperty("--qx-outer-bg");
  root.style.setProperty("--qx-theme-image", imagePath ? "url('" + imagePath + "')" : "none");
  root.style.setProperty("--qx-theme-overlay", imagePath ? "rgba(255,255,255,.08)" : "transparent");
  const cur = lsGet("qx_theme_config", null);
  if(saved.season){
    // Seasonal theme: remember the previous regular theme and hide the "New" tag for this year
    const curPreset = cur && cur.id ? P.find(t => t.id === cur.id) : null;
    if(!lsGet("qx_theme_prev", null) && cur && cur.id && !(curPreset && curPreset.season)) lsSet("qx_theme_prev", cur.id);
    const key = window.qxThemeSeasonKey(saved.season);
    if(key){ const seen = lsGet("qx_theme_seen", {}) || {}; seen[saved.id] = key; lsSet("qx_theme_seen", seen); }
  } else {
    lsSet("qx_theme_prev", saved.id);
  }
  lsSet("qx_theme", saved.id);
  lsSet("qx_theme_config", saved);
  document.querySelectorAll(".qx-settings-theme-card").forEach(card => card.classList.toggle("on", card.dataset.themeId === saved.id));
  window.qxSyncThemeColor();
  // The theme applies immediately; the selected card is the visible confirmation of the change.
};
/* Seasonal popups: start of Ramadan, Laylat al-Qadr, the two Eids. Shown once per Hijri year (whether or not the theme is taken).
   There are no separate popups for Rahmat/Maghfirah/Najat. Only one popup at a time; Eid > Qadr > Ramadan. */
window.qxThemeSeasonPopup = function(){
  try {
    if(typeof qxSheet !== "function" || document.querySelector(".sheet-ov,.modal-overlay")) return;
    const P = window.QX_THEME_PRESETS;
    if(!P.length) return;
    const byId = id => P.find(t => t.id === id);
    const POPUPS = [
      {season:"eid", title:"ঈদুল ফিতর", text:"ঈদের আনন্দে অ্যাপের নতুন থিম এসেছে।", themes:["eid"]},
      {season:"adha", title:"ঈদুল আজহা", text:"ঈদুল আজহার জন্য অ্যাপের নতুন থিম এসেছে।", themes:["adha"]},
      {season:"qadr", title:"লাইলাতুল কদর", text:"রমজানের শেষ ১০ দিনের জন্য কদরের রাতের থিম এসেছে।", themes:["qadr"]},
      {season:"ramadan", title:"রমজান", text:"রমজান উপলক্ষে তিনটি থিম এসেছে। পছন্দেরটি বেছে নিন।", themes:["rahmat","maghfirat","najat"], note:"* রহমত, মাগফিরাত ও নাজাত থিম - রমজানের ৩০ দিন ব্যবহার করা যাবে।"}
    ];
    const shown = lsGet("qx_theme_popups", {}) || {};
    const active = POPUPS.map(p => ({p: p, key: window.qxThemeSeasonKey(p.season)})).filter(x => x.key);
    const pick = active.find(x => !shown[x.key]);
    if(!pick) return;
    active.forEach(x => { shown[x.key] = 1; });   // The other popups due at the same time will not appear either
    lsSet("qx_theme_popups", shown);
    const cfg = pick.p;
    qxSheet(cfg.title, function(box, close){
      box.appendChild(mk("div", "qx-pop-text", cfg.text));
      cfg.themes.forEach(function(id){
        const th = byId(id); if(!th) return;
        const row = mk("div", "qx-pop-theme");
        const sw = mk("span", "qx-pop-sw"); sw.dataset.themeId = th.id;
        const meta = mk("span", "qx-pop-meta");
        meta.appendChild(mk("b", "", th.name)); meta.appendChild(mk("small", "", th.tag || ""));
        const use = mk("button", "qx-btn", "ব্যবহার করুন"); use.type = "button";
        use.onclick = function(){ window.qxThemeApply(th, false); close(); };
        row.appendChild(sw); row.appendChild(meta); row.appendChild(use);
        box.appendChild(row);
      });
      if(cfg.note) box.appendChild(mk("small", "qx-pop-note", cfg.note));
      const later = mk("button", "qx-btn ghost", "এখন নয়"); later.type = "button"; later.onclick = close;
      box.appendChild(later);
    });
  } catch(e) {}
};
(function qxThemePopupStart(){
  const go = () => window.qxThemesReady.then(function(){ setTimeout(window.qxThemeSeasonPopup, 2500); });
  if(document.readyState === "complete") go(); else window.addEventListener("load", go);
})();
// [THEMES: presets + seasons] end

// Persisted Theme & language preferences are restored during app startup.
(function qxRestoreThemeAndLanguage(){
  window.qxThemesReady.then(function(themes){
    let saved = lsGet("qx_theme_config", null);
    if(saved && saved.id && (!themes.some(function(theme){ return theme.id===saved.id; }) || window.qxThemeIsExpired(saved.id))) saved = window.qxThemeFallback();
    if(!saved || !saved.id) saved = themes.find(function(theme){ return theme.id === "default"; }) || themes[0];
    if(saved) window.qxThemeApply(saved, true);
    window.qxSyncThemeColor();
  });
  const lang = lsGet("qx_lang","bn");
  document.documentElement.setAttribute("lang",lang === "en" ? "en" : "bn");
})();


// Arabic font options
const AR_FONTS = [
  ['"Scheherazade New","Amiri Quran","Noto Naskh Arabic","Traditional Arabic",serif', "শেহেরজাদে নিউ"],
  ['"NooreHuda","Scheherazade New","Amiri Quran","Noto Naskh Arabic","Traditional Arabic",serif', "নূরানি · নূর-এ-হুদা"],
  ['"Amiri Quran","Noto Naskh Arabic","Traditional Arabic",serif', "আমিরি কুরআন"],
  ['"Noto Naskh Arabic","Traditional Arabic",serif', "নোটো নাসখ"],
  ['system-ui,serif', "ডিফল্ট আরবি"]
];
const BN_FONTS = [
  ['"Hind Siliguri",sans-serif', "হিন্দ শিলিগুড়ি"],
  ['"Tiro Bangla",serif', "টাইরো বাংলা"],
  ['"Noto Serif Bengali",serif', "নোটো সেরিফ বাংলা"],
  ['"Kalpurush",sans-serif', "কালপুরুষ"]
];

let appPrefs = lsGet("appPrefs", {
  arFont: AR_FONTS[0][0],
  bnFont: '"Hind Siliguri",sans-serif',
  bnFs: 16,
  uiSize: "small",
  onboarded: false,
  highContrast: false,
  reducedMotion: false
});

/* After the selected Bengali font, append the other Bengali fonts as fallbacks (Bengali still renders if a font file fails to load) */
function qxFontStack(v){
  v=String(v||'');
  var m=v.match(/,\s*(sans-serif|serif)\s*$/), g=m?m[1]:'sans-serif';
  v=v.replace(/,\s*(sans-serif|serif)\s*$/,'');
  ['"Hind Siliguri"','"Tiro Bangla"','"Noto Serif Bengali"','"Kalpurush"','"Noto Sans Bengali"'].forEach(function(f){ if(v.indexOf(f)<0) v+=','+f; });
  return v+','+g;
}

function applyAppPrefs(){
  document.documentElement.style.setProperty("--qx-font-arabic", AR_FONTS.some(function(f){ return f[0] === appPrefs.arFont; }) ? appPrefs.arFont : AR_FONTS[0][0]);
  document.documentElement.style.setProperty("--qx-font", qxFontStack(appPrefs.bnFont || BN_FONTS[0][0]));
  document.documentElement.style.setProperty("--qx-fs-bn-base", (appPrefs.bnFs || 16) + "px");
  document.documentElement.toggleAttribute("data-hc", !!appPrefs.highContrast);
  var uiSizeNow = (appPrefs.uiSize === "medium" || appPrefs.uiSize === "lite") ? appPrefs.uiSize : "small";
  if (document.documentElement.getAttribute("data-size") !== uiSizeNow) {
    document.documentElement.setAttribute("data-size", uiSizeNow);
    try { window.dispatchEvent(new Event("resize")); } catch(e) {}
  }
  const systemReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.toggleAttribute("data-reduced-motion", !!appPrefs.reducedMotion || !!systemReducedMotion);
}
applyAppPrefs();

// [APP-PREFS: header wiring, font size, display mode, applyAppPrefs, online/offline toasts] end

// Android WebView / Browser Back Button Navigation Handling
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

// [GESTURES: swipe, pull-to-refresh, long-press] start
/* ===== Gesture system =====
   To add a gesture: 1) add an entry to the QX_GESTURES list, 2) write its handler below and check qxGestureOn("id") at the start.
   The on/off switch appears automatically in the "Gestures" part of the customization menu. */
/* The Material Symbols icons in the gesture section come from the local material-symbols-rounded-w300.woff2 font;
   the animation is a custom SVG of three overlapping circles. */
const QX_ICON_PATHS = {
  animation: '<circle cx="6" cy="12" r="6" fill-opacity=".3"/><circle cx="12" cy="12" r="6" fill-opacity=".6"/><circle cx="18" cy="12" r="6"/>'
};
function qxSetIco(name){
  const el = mk("span", "set-ico"); el.setAttribute("aria-hidden", "true");
  if (QX_ICON_PATHS[name]) el.innerHTML = '<svg class="ms-svg-fill" viewBox="0 0 24 24" aria-hidden="true">' + QX_ICON_PATHS[name] + '</svg>';
  else el.textContent = "{{" + name + "}}";
  return el;
}
const QX_GESTURES = [
  { id: "swipe",    icon: "swipe", label: "সোয়াইপ বাঁ/ডান",   hint: "পেজ বা ট্যাব বদলাতে বাঁয়ে বা ডানে সোয়াইপ করুন" },
  { id: "dbl",      icon: "touch_double",  label: "ডাবল ট্যাপ",        hint: "আয়াতে ডাবল ট্যাপ করে সংরক্ষণ করুন" },
  { id: "long",     icon: "touch_long", label: "লং প্রেস",           hint: "আয়াত চেপে ধরে অতিরিক্ত অপশন খুলুন" },
  { id: "ptr",      icon: "progress_activity",    label: "টেনে রিফ্রেশ",       hint: "পেজের একদম ওপরে থেকে নিচে টেনে রিফ্রেশ করুন" },
  { id: "homeEdit", icon: "home",       label: "হোমে লং প্রেস",      hint: "হোম বা সংগ্রহ পেজে চেপে ধরে সাজানোর অপশন খুলুন" },
  { id: "popup",    icon: "close",      label: "পপআপ সোয়াইপে বন্ধ",   hint: "পপআপ বা ডায়ালগ ওপর, নিচ, বাঁ বা ডানে সোয়াইপ করে বন্ধ করুন" }
];
function qxGestureCfg(){
  try{ return JSON.parse(localStorage.getItem("qxGestures") || "{}") || {}; }catch(e){ return {}; }
}
function qxGestureOn(id){ return qxGestureCfg()[id] !== false; }
function qxGestureApply(){ document.body.classList.toggle("qx-g-ptr", qxGestureOn("ptr")); }
function qxGestureSet(id, on){
  const c = qxGestureCfg(); c[id] = !!on;
  try{ localStorage.setItem("qxGestures", JSON.stringify(c)); }catch(e){}
  qxGestureApply();
}
qxGestureApply();

/* A normal refresh only opens the cached app; updates are downloaded separately with the user's consent. */
function qxRefreshNow(){
  window.location.reload();
}

/* On the Quran reading page, open the next/previous surah or juz. dir: +1 next, -1 previous */
function qxReaderStep(dir){
  if (window.qxTopicOpen) return false;
  const r = (typeof reading !== "undefined" && reading) ? reading : {};
  let t = r.t || r.type || null;
  let n = Number(r.n != null ? r.n : (r.number != null ? r.number : r.id));
  if (!t || !isFinite(n)) {
    const set = new Set(Array.from(document.querySelectorAll(".ayah .ar[data-surah]")).map(el => el.dataset.surah));
    if (set.size === 1) { t = "s"; n = Number(Array.from(set)[0]); }
  }
  if (!isFinite(n) || n < 1) return false;
  if (t && ["s", "surah", "j", "juz"].indexOf(t) < 0) return false;
  const juz = t === "j" || t === "juz";
  const m = n + dir, max = juz ? 30 : 114;
  if (m < 1 || m > max) {
    if (typeof showToast === "function") showToast(dir > 0 ? (juz ? "এটাই শেষ পারা" : "এটাই শেষ সূরা") : (juz ? "এটাই প্রথম পারা" : "এটাই প্রথম সূরা"));
    return true;
  }
  try{ if (typeof saveScroll === "function") saveScroll(); }catch(e){}
  window.scrollTo(0, 0);
  if (juz) openJuz(m, 0); else openSurah(m, 0);
  return true;
}

/* Swipe: 1) on the Quran reading page, next/previous surah; 2) on top-level pages, switch the bottom tab.
   On other inner pages it goes back as before (installed app only). Disabled on inputs, sliders and horizontally scrolling areas. */
(function(){
  const standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true || !!window.Capacitor;
  const MIN_DX = 80, MAX_MS = 600;
  let sx = 0, sy = 0, st = 0, track = false;
  function blocked(el){
    for (; el && el !== document.body; el = el.parentElement) {
      const tag = el.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "AUDIO") return true;
      if (el.hasAttribute && el.hasAttribute("data-no-swipe")) return true;
      if (el.scrollWidth > el.clientWidth + 4 && /(auto|scroll)/.test(getComputedStyle(el).overflowX)) return true;
    }
    return false;
  }
  function swipeNav(dx){
    if (!qxGestureOn("swipe")) return false;
    if (qxNav.ovPushed > 0 || document.querySelector(qxNav.overlaySelector)) return false;
    const dir = dx < 0 ? 1 : -1;               // Swipe left = next, right = previous
    const inReader = document.body.classList.contains("reader-active") && typeof reading !== "undefined" && reading;
    if (inReader) return qxReaderStep(dir);
    if ((typeof reading !== "undefined" && reading) || window.qxTopicOpen || window.qxNamazChapter || document.querySelector(".qx-dict-detail")) return false;

    // Within the Quran list/topics/juz tabs, move to the next or previous tab of the same menu.
    if (mode === "quran" && tab !== "home") {
      const tabs = TABS.filter(([key]) => QX_QURAN_LIST_TABS.indexOf(key) >= 0);
      const curTab = tabs.findIndex(([key]) => key === tab);
      if (curTab >= 0) {
        const nextTab = tabs[curTab + dir];
        if (nextTab) {
          tab = nextTab[0];
          qEl.value = "";
          renderTabs();
          renderHome();
          window.scrollTo(0, 0);
        }
      }
      return true;                              // The footer does not change on the first/last tab of the Quran menu
    }

    // Prayer sub-tabs stay inside the same prayer menu.
    if (mode === "prayer") {
      const prayerTabs = ["learn", "times", "alerts"];
      const curPrayerTab = prayerTabs.indexOf(prayerSubTab);
      if (curPrayerTab >= 0) {
        const nextPrayerTab = prayerTabs[curPrayerTab + dir];
        if (nextPrayerTab) {
          prayerSubTab = nextPrayerTab;
          renderPrayer();
          window.scrollTo(0, 0);
        }
      }
      return true;
    }

    // Dua and Tasbih are two sub-tabs of the same footer menu.
    if (mode === "dua" || mode === "tasbih") {
      const duaModes = ["dua", "tasbih"];
      const curDuaMode = duaModes.indexOf(mode);
      const nextDuaMode = duaModes[curDuaMode + dir];
      if (nextDuaMode) setMode(nextDuaMode);
      return true;
    }

    // My Space sub-pages move in the same order; swipeBack does not trigger at the ends.
    const moreModes = ["hajj", "zakat", "books", "saved", "tracker", "dict", "asma"];
    const moreIndex = moreModes.indexOf(mode);
    if (moreIndex >= 0) {
      const nextMode = moreModes[moreIndex + dir];
      if (nextMode) setMode(nextMode);
      return true;
    }

    const btns = Array.prototype.filter.call(document.querySelectorAll("#nav button"), b => b.offsetParent !== null);
    const cur = btns.findIndex(b => b.classList.contains("on"));
    if (cur < 0) return true;
    const isRoot = btns[cur].id === "navHome"
      ? (mode === "quran" && TABS.some(function(pair){ return pair[0] === tab; }))
      : btns[cur].dataset.m === mode;
    if (!isRoot) return true;                   // The footer and history do not change on unknown or other sub-pages
    const nb = btns[cur + dir];
    if (nb) nb.click();
    return true;                                // Existing navigation stays on root footer pages
  }
  document.addEventListener("touchstart", function(e){
    track = e.touches.length === 1 && window.innerWidth < 900 && !blocked(e.target) && !(e.target.closest && e.target.closest(qxNav.overlaySelector));
    if (!track) return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now();
  }, { passive: true });
  document.addEventListener("touchend", function(e){
    if (!track) return;
    track = false;
    const t = e.changedTouches[0];
    const dx = t.clientX - sx, dy = t.clientY - sy;
    if (Date.now() - st > MAX_MS || Math.abs(dx) < MIN_DX || Math.abs(dy) > Math.abs(dx) * 0.5) return;
    const sel = window.getSelection && window.getSelection();
    if (sel && String(sel).length) return;
    if (swipeNav(dx)) return;
    if (standalone) qxNav.swipeBack();
  }, { passive: true });
})();

/* Pull to refresh: when at the very top of a page, pulling down and releasing refreshes the current page (not on the Quran reading page or in popups) */
(function(){
  const TRIGGER = 60, MAXPULL = 100;
  let sy = 0, sx = 0, pulling = false, dist = 0, busy = false, ind = null;
  function indicator(){
    if (ind) return ind;
    ind = document.createElement("div"); ind.className = "qx-ptr"; ind.setAttribute("aria-hidden", "true");
    ind.innerHTML = '<span class="ms" data-nosnippet>progress_activity</span>';
    document.body.appendChild(ind);
    return ind;
  }
  function eligible(e){
    if (!qxGestureOn("ptr") || busy || e.touches.length !== 1) return false;
    if ((window.scrollY || document.documentElement.scrollTop) > 0) return false;
    if (document.body.classList.contains("reader-active") || (typeof reading !== "undefined" && reading)) return false;
    if (qxNav.ovPushed > 0 || document.querySelector(qxNav.overlaySelector)) return false;
    const dd = document.getElementById("gridDropdown"); if (dd && dd.classList.contains("open")) return false;
    for (let el = e.target; el && el !== document.body; el = el.parentElement) {
      const tag = el.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "AUDIO") return false;
      if (el.hasAttribute && el.hasAttribute("data-no-swipe")) return false;
      if (el.scrollHeight > el.clientHeight + 4 && el.scrollTop > 0 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) return false;
    }
    return true;
  }
  function reset(){
    pulling = false; dist = 0;
    if (ind) { ind.classList.add("snap"); ind.style.opacity = "0"; ind.style.transform = ""; }
  }
  document.addEventListener("touchstart", function(e){
    pulling = eligible(e);
    if (!pulling) return;
    sy = e.touches[0].clientY; sx = e.touches[0].clientX; dist = 0;
    if (ind) ind.classList.remove("snap");
  }, { passive: true });
  document.addEventListener("touchmove", function(e){
    if (!pulling) return;
    const t = e.touches[0], dy = t.clientY - sy, dx = t.clientX - sx;
    if (dy <= 0 || Math.abs(dx) > dy || (window.scrollY || 0) > 0) { if (dist > 0) reset(); else pulling = false; return; }
    if (e.cancelable) e.preventDefault();
    dist = Math.min(MAXPULL, dy * 0.6);
    const el = indicator();
    el.classList.remove("snap", "spin");
    el.style.opacity = String(Math.min(1, dist / 40));
    el.style.transform = "translateY(" + (-60 + dist * 1.3) + "px)";
    el.firstChild.style.transform = "rotate(" + Math.min(180, dist / TRIGGER * 180) + "deg)";
  }, { passive: false });
  function end(){
    if (!pulling) return;
    const fire = dist >= TRIGGER;
    pulling = false;
    if (!fire) { reset(); return; }
    busy = true;
    const el = indicator();
    el.classList.add("snap", "spin"); el.style.transform = "translateY(18px)"; el.style.opacity = "1";
    try{ if (navigator.vibrate) navigator.vibrate(12); }catch(e){}
    qxRefreshNow().catch(function(){ window.location.reload(); });
  }
  document.addEventListener("touchend", end, { passive: true });
  document.addEventListener("touchcancel", function(){ if (pulling) reset(); }, { passive: true });
})();

/* Double tap (save ayah), long press (ayah ⋯ menu), and long press on Home/My Space pages (customize dashboard) */
(function(){
  const LONG_MS = 550, EDIT_MS = 650, TOL = 10, DBL_MS = 320;
  let timer = null, px = 0, py = 0, fired = 0;
  let lastClick = { t: 0, x: 0, y: 0, card: null };
  const SKIP = "button, a, input, textarea, select, audio, label, .ww-word, .ayah-menu, [data-no-gesture]";
  function cancel(){ if (timer) { clearTimeout(timer); timer = null; } }
  function clearSel(){ try{ const sel = window.getSelection && window.getSelection(); if (sel && sel.removeAllRanges) sel.removeAllRanges(); }catch(e){} }
  function buzz(){ try{ if (navigator.vibrate) navigator.vibrate(15); }catch(e){} }

  document.addEventListener("pointerdown", function(e){
    cancel();
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const t = e.target; if (!t || !t.closest) return;
    px = e.clientX; py = e.clientY;
    const card = t.closest(".ayah");
    if (card) {
      if (!qxGestureOn("long") || t.closest(SKIP)) return;
      timer = setTimeout(function(){
        timer = null;
        const more = card.querySelector(".ayah-actions > .more-btn");
        if (!more) return;
        fired = Date.now(); buzz(); clearSel(); more.click();
      }, LONG_MS);
      return;
    }
    const appEl = document.getElementById("app");
    if (!appEl || !appEl.contains(t) || !qxGestureOn("homeEdit")) return;
    if (t.closest("input, textarea, select, audio, [data-no-gesture]")) return;
    const ctx = window.qxPageEditCtx;
    if (!ctx || !appEl.querySelector(".qx-page-tools")) return;
    if (qxNav.ovPushed > 0 || document.querySelector(qxNav.overlaySelector)) return;
    timer = setTimeout(function(){
      timer = null; fired = Date.now(); buzz(); clearSel();
      qxOpenCardSheet(ctx.page, ctx.groups, ctx.onChange);
    }, EDIT_MS);
  }, true);
  document.addEventListener("pointermove", function(e){
    if (timer && (Math.abs(e.clientX - px) > TOL || Math.abs(e.clientY - py) > TOL)) cancel();
  }, true);
  ["pointerup", "pointercancel", "scroll"].forEach(function(ev){ document.addEventListener(ev, cancel, true); });

  /* Suppress the click and context menu that follow a long press */
  document.addEventListener("click", function(e){
    if (fired && Date.now() - fired < 500) { e.preventDefault(); e.stopPropagation(); fired = 0; lastClick.t = 0; }
  }, true);
  document.addEventListener("contextmenu", function(e){
    if (fired && Date.now() - fired < 1200) e.preventDefault();
  }, true);

  /* Double tap: both a mouse double-click and a touch double-tap are caught here */
  document.addEventListener("click", function(e){
    if (!qxGestureOn("dbl")) return;
    const t = e.target; if (!t || !t.closest || t.closest(SKIP)) return;
    const card = t.closest(".ayah"); if (!card) { lastClick.t = 0; return; }
    const now = Date.now();
    const same = lastClick.card === card && now - lastClick.t < DBL_MS && Math.abs(e.clientX - lastClick.x) < 30 && Math.abs(e.clientY - lastClick.y) < 30;
    if (!same) { lastClick = { t: now, x: e.clientX, y: e.clientY, card: card }; return; }
    lastClick.t = 0;
    const star = card.querySelector(".ayah-actions > .star");
    if (!star) return;
    clearSel(); star.click();
    card.classList.remove("qx-dbl-pulse"); void card.offsetWidth; card.classList.add("qx-dbl-pulse");
  });
})();
// [POPUP-SWIPE-DISMISS] start
/* Every popup gets a 64x48px hit area for the center top/bottom handle.
   The empty part of the header can also be dragged up and down; a drag cannot start from buttons, inputs or links.
   Horizontal drag is disabled. */
(function(){
  const LOCK = 10, MIN_DIST = 80, FRAC = 0.28, FLING = 0.6;
  const selector = qxNav.overlaySelector + ", .qx-picker-overlay, .qx-district-sheet-ov";
  let g = null;

  function overlays(){ return document.querySelectorAll(selector); }
  function isOpen(ov){
    return ov.isConnected && ov.matches(selector) && getComputedStyle(ov).display !== "none";
  }
  function panelOf(ov){
    if (ov.id === "gridPopupOverlay") return document.getElementById("gridPopupBox");
    return ov.firstElementChild;
  }
  function edgeOf(ov, panel){
    const r = panel.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;
    const cs = getComputedStyle(ov);
    const near = 34;
    if (r.bottom >= vh - near || cs.alignItems === "flex-end") return "bottom";
    if (r.top <= near || cs.alignItems === "flex-start") return "top";
    if (r.right >= vw - near || cs.justifyContent === "flex-end") return "right";
    if (r.left <= near || cs.justifyContent === "flex-start") return "left";
    return "bottom";
  }
  function hasBottomDismissAction(panel){
    const panelRect = panel.getBoundingClientRect();
    const controls = panel.querySelectorAll('button,[role="button"],input[type="button"],input[type="submit"]');
    const dismissLabel = /(বন্ধ|বাতিল|cancel|close|dismiss|সম্পন্ন|done)/i;
    for (const control of controls) {
      const label = [
        control.getAttribute("aria-label") || "",
        control.getAttribute("title") || "",
        control.innerText || control.textContent || "",
        control.value || ""
      ].join(" ").trim();
      if (!dismissLabel.test(label)) continue;
      const rect = control.getBoundingClientRect();
      if (rect.width && rect.height && rect.bottom >= panelRect.bottom - Math.max(64, rect.height + 12)) return true;
    }
    return false;
  }
  function addHandle(ov){
    // The Mushaf overlay is a full screen, not a sheet; its settings sheet has its own grabber.
    if (!isOpen(ov) || ov.classList.contains("qx-mushaf-overlay")) return;
    const panel = panelOf(ov);
    if (!panel) return;
    let handle = panel.querySelector(":scope > [data-qx-popup-swipe-handle]");
    if (!handle && ov.classList.contains("qx-picker-overlay")) {
      handle = panel.querySelector(".qx-picker-handle");
      if (handle) {
        handle.setAttribute("data-qx-popup-swipe-handle", "");
        panel.insertBefore(handle, panel.firstChild);
      }
    }
    const anchorEdge = edgeOf(ov, panel);
    const swipeEdge = anchorEdge === "top" ? "top" : "bottom";
    const placeAtBottom = anchorEdge === "top" && !hasBottomDismissAction(panel);
    if (!handle) {
      handle = document.createElement("span");
      handle.setAttribute("data-qx-popup-swipe-handle", "");
      handle.setAttribute("aria-hidden", "true");
      panel.insertBefore(handle, panel.firstChild);
    }
    handle.dataset.qxSwipeEdge = swipeEdge;
    handle.style.position = "absolute";
    handle.style.zIndex = "20";
    handle.style.display = "block";
    handle.style.boxSizing = "border-box";
    handle.style.width = "64px";
    handle.style.height = "48px";
    handle.style.left = "50%";
    handle.style.right = "auto";
    handle.style.top = placeAtBottom ? "auto" : "0";
    handle.style.bottom = placeAtBottom ? "0" : "auto";
    handle.style.transform = "translateX(-50%)";
    handle.style.padding = "0";
    handle.style.margin = "0";
    handle.style.border = "0";
    handle.style.borderRadius = "0";
    handle.style.background = "transparent";
    handle.style.opacity = "1";
    handle.style.cursor = "grab";
    handle.style.touchAction = "none";
    let mark = handle.querySelector(":scope > .qx-popup-swipe-mark");
    if (!mark) {
      mark = document.createElement("span");
      mark.className = "qx-popup-swipe-mark";
      handle.appendChild(mark);
    }
    Object.assign(mark.style, {
      position: "absolute", display: "block", width: "36px", height: "4px",
      left: "50%", top: placeAtBottom ? "auto" : "8px", bottom: placeAtBottom ? "8px" : "auto",
      transform: "translateX(-50%)",
      borderRadius: "999px",
      background: "var(--qx-border, var(--qx-meta-color, currentColor))",
      opacity: ".85", pointerEvents: "none"
    });
    const header = panel.querySelector(":scope > .sheet-head, :scope > .qx-picker-heading, :scope > .qx-mushaf-sheet-head, :scope > .qx-district-sheet-head, :scope > .modal-header, :scope > .qx-modal-head, :scope > [data-qx-popup-header]");
    if (header) {
      header.setAttribute("data-qx-popup-swipe-header", "");
      if (getComputedStyle(header).position === "static") header.style.position = "relative";
      header.style.touchAction = "none";
    }
    if (getComputedStyle(panel).position === "static") panel.style.position = "relative";
  }
  function syncHandles(){
    overlays().forEach(function(ov){
      if (isOpen(ov)) addHandle(ov);
    });
  }
  function move(s, off){
    s.panel.style.translate = s.axis === "y" ? "0 " + off + "px" : off + "px 0";
  }
  function clean(s){
    s.panel.style.removeProperty("translate");
    s.panel.style.removeProperty("will-change");
    s.panel.style.transition = s.o.pt;
    s.ov.style.transition = s.o.ot;
    s.ov.style.opacity = s.o.oo;
    if (s.handle && s.handle.isConnected) s.handle.style.cursor = "grab";
  }
  function snap(s){
    s.panel.style.transition = "translate .18s ease-out";
    s.ov.style.transition = "opacity .18s ease-out";
    move(s, 0);
    s.ov.style.opacity = s.o.oo || "1";
    setTimeout(function(){ clean(s); }, 200);
  }
  function dismiss(s){
    s.panel.style.transition = "translate .2s ease-in";
    s.ov.style.transition = "opacity .2s ease-in";
    move(s, s.sign * (s.axis === "y" ? window.innerHeight : window.innerWidth));
    s.ov.style.opacity = "0";
    setTimeout(function(){
      s.ov.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      setTimeout(function(){
        if (isOpen(s.ov)) snap(s);
        else clean(s);
      }, 250);
    }, 200);
  }
  function finish(cancelled){
    const s = g; g = null;
    if (!s) return;
    if (Date.now() - s.lastT > 120) s.vel = 0;
    const size = s.axis === "y" ? s.panel.offsetHeight : s.panel.offsetWidth;
    const far = s.dist > Math.max(MIN_DIST, size * FRAC);
    const fast = s.vel > FLING && s.dist > 24;
    if (!cancelled && (far || fast)) dismiss(s); else snap(s);
  }
  function start(e){
    g = null;
    if (!qxGestureOn("popup") || e.button !== 0) return;
    const target = e.target && e.target.closest ? e.target.closest("[data-qx-popup-swipe-header], [data-qx-popup-swipe-handle]") : null;
    if (!target) return;
    if (e.target.closest("button,a,input,select,textarea,[role='button'],[contenteditable='true'],[data-no-swipe]")) return;
    const ov = target.closest(selector);
    if (!ov || !isOpen(ov)) return;
    const all = Array.from(overlays()).filter(isOpen);
    if (all[all.length - 1] !== ov) return;
    const panel = panelOf(ov);
    if (!panel) return;
    const handle = target;
    const edge = target.dataset.qxSwipeEdge || (edgeOf(ov, panel) === "top" ? "top" : "bottom");
    const axis = "y";
    const sign = edge === "bottom" ? 1 : -1;
    g = {
      ov: ov, panel: panel, handle: handle, axis: axis, sign: sign,
      x: e.clientX, y: e.clientY, dist: 0, lastD: 0,
      lastT: Date.now(), vel: 0,
      o: { pt: panel.style.transition, ot: ov.style.transition, oo: ov.style.opacity }
    };
    handle.style.cursor = "grabbing";
    panel.style.transition = "none";
    ov.style.transition = "none";
    panel.style.willChange = "translate";
    if (handle.setPointerCapture) {
      try { handle.setPointerCapture(e.pointerId); } catch(err){}
    }
    if (e.cancelable) e.preventDefault();
  }
  document.addEventListener("pointerdown", start, { passive: false });
  document.addEventListener("pointermove", function(e){
    if (!g || e.pointerId !== undefined && g.handle.hasPointerCapture && !g.handle.hasPointerCapture(e.pointerId)) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    const raw = (g.axis === "y" ? dy : dx) * g.sign;
    g.dist = Math.max(0, raw);
    const now = Date.now(), dt = now - g.lastT;
    if (dt >= 8) {
      g.vel = g.vel * 0.5 + ((g.dist - g.lastD) / dt) * 0.5;
      g.lastD = g.dist;
      g.lastT = now;
    }
    move(g, g.dist * g.sign);
    g.ov.style.opacity = String(Math.max(0.25, 1 - g.dist / (g.axis === "y" ? window.innerHeight : window.innerWidth)));
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  document.addEventListener("pointerup", function(e){
    if (g && (e.pointerId === undefined || !g.handle.hasPointerCapture || g.handle.hasPointerCapture(e.pointerId))) finish(false);
  }, { passive: true });
  document.addEventListener("pointercancel", function(){ finish(true); }, { passive: true });

  const observer = new MutationObserver(syncHandles);
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "open"] });
  syncHandles();
})();
// [POPUP-SWIPE-DISMISS] end

// [GESTURES: swipe, pull-to-refresh, long-press] end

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

// Backup & Restore Utilities
// [UTILS: escape, clean data, timezone, ISO date] start
function qxEscapeHtml(str){
  const d=document.createElement('div'); d.textContent=String(str??''); return d.innerHTML;
}
function safeHtmlAllowIcons(str){
  const tmp=String(str??'').replace(/\{\{([a-z_0-9]+)(:f)?\}\}/g, (_,n,f)=>'%%QXICO_'+n+(f||'')+'%%');
  const esc=qxEscapeHtml(tmp);
  return esc.replace(/%%QXICO_([a-z_0-9]+)(:f)?%%/g, (_,n,f)=>{ try{ return qxIco(n,f); }catch(e){ return ''; } });
}

/* Backup validation and cleanup */
const QX_BACKUP_MAX_BYTES = 5 * 1024 * 1024;
// Version 6 is the current export schema; older/legacy backups remain importable.
const QX_BACKUP_SCHEMA_VERSION = 6;
// Keys stored as plain "1"/"0" strings, not JSON.
const QX_RAW_BACKUP_KEYS = new Set(["qx_mushaf_layout", "quranix_tajweed", "quranix_ww", "qx_fa_repeat"]);
/* tzMode: "auto" or a number from -12 to 14. Stored as a string, like a select value ("6", "5.5") */
function qxNormTz(v){
  if (v === "auto") return "auto";
  if (typeof v !== "string" && typeof v !== "number") return null;
  if (typeof v === "string" && v.trim() === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < -12 || n > 14) return null;
  return String(n);
}
/* Notes: key is "surah:ayah", value is a string. Invalid entries are dropped, the rest are kept */
function qxCleanNotes(n){
  if (!n || typeof n !== "object" || Array.isArray(n)) return undefined;
  const out = {};
  let c = 0;
  for (const k of Object.keys(n)) {
    if (!/^\d{1,3}:\d{1,3}$/.test(k)) continue;
    if (typeof n[k] !== "string") continue;
    const t = n[k].trim().slice(0, 50000);
    if (!t) continue;
    out[k] = t;
    if (++c >= 7000) break;
  }
  return out;
}
/* Goal: if readKeys is not an array of strings, the whole goal is dropped (as before) */
function qxCleanGoal(g){
  if (!g || typeof g !== "object" || Array.isArray(g) || !Array.isArray(g.readKeys)) return undefined;
  const seen = new Set();
  const keys = [];
  for (const k of g.readKeys) {
    if (typeof k !== "string" || k.length > 20 || seen.has(k)) continue;
    seen.add(k);
    keys.push(k);
    if (keys.length >= 7000) break;
  }
  const target = Number.isFinite(g.target) && g.target >= 1 && g.target <= 1000 ? Math.floor(g.target) : 10;
  const date = typeof g.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(g.date) ? g.date : todayStr();
  return { target: target, date: date, readKeys: keys };
}
/* Prayer alerts: normalized the same way as at app start */
function qxCleanAlerts(x){
  if (!x || typeof x !== "object" || Array.isArray(x)) return undefined;
  if (!x.prayers || typeof x.prayers !== "object" || Array.isArray(x.prayers)) return undefined;
  const p = {};
  ["fajr", "dhuhr", "asr", "maghrib", "isha"].forEach(k => { p[k] = x.prayers[k] !== false; });
  return {
    enabled: x.enabled === true,
    sound: ["adhan", "beep", "silent"].includes(x.sound) ? x.sound : "adhan",
    prayers: p
  };
}

function qxCleanHifzMem(source){
  if(!source || typeof source!=="object" || Array.isArray(source)) return undefined;
  const out={};
  Object.keys(source).slice(0,10000).forEach(function(key){
    if(!key || key.length>160 || ["__proto__","prototype","constructor"].includes(key)) return;
    if(source[key]===true || source[key]===1) out[key]=1;
  });
  return out;
}
function qxCleanHadithMem(source){
  if(!source || typeof source!=="object" || Array.isArray(source)) return undefined;
  const out={};
  Object.keys(source).slice(0,10000).forEach(function(key){
    if(!/^(nawawi|qudsi|short):\d{1,4}$/.test(key)) return;
    if(source[key]===true || source[key]===1) out[key]=1;
  });
  return out;
}
function qxCleanHadithRead(source){
  if(!source || typeof source!=="object" || Array.isArray(source)) return undefined;
  const allowed=new Set(["Bukhari","Muslim","AbuDaud","At-tirmizi","Al-Nasai","Ibne-Mazah"]);
  const out={};
  Object.keys(source).slice(0,10000).forEach(function(key){
    const parts=key.split("|");
    if(parts.length!==3 || parts[0]!=="hadith" || !allowed.has(parts[1]) ||
       !/^[A-Za-z0-9_-]{1,40}$/.test(parts[2])) return;
    const value=source[key];
    if(value===true || value===1){ out[key]=1; return; }
    if(!value || typeof value!=="object" || Array.isArray(value)) return;
    const clean={};
    ["title","book","ar","bn","en","ref"].forEach(function(field){
      if(typeof value[field]==="string") clean[field]=value[field].slice(0,field==="ar"||field==="bn"?50000:1000);
    });
    clean.ts=Number.isFinite(value.ts)&&value.ts>=0?value.ts:0;
    out[key]=clean;
  });
  return out;
}

function qxCleanTasbih(source){
  if(!source || typeof source!=="object" || Array.isArray(source) ||
     !source.c || typeof source.c!=="object" || Array.isArray(source.c)) return undefined;
  const keys=["sub","ham","akb","free"], counts={};
  keys.forEach(function(key){
    const value=source.c[key];
    counts[key]=Number.isFinite(value)&&value>=0?Math.min(1000000000,Math.floor(value)):0;
  });
  return {
    k:keys.includes(source.k)?source.k:"sub",
    c:counts,
    t:[0,33,99,100].includes(source.t)?source.t:33,
    sound:source.sound===true,
    vibration:source.vibration!==false
  };
}

const QX_BACKUP_EDITIONS=["bn.bengali","bn.zakaria","en.sahih","en.yusufali","en.asad","en.pickthall"];
function qxCleanGestures(source){
  if(!source || typeof source!=="object" || Array.isArray(source)) return undefined;
  const out={};
  QX_GESTURES.forEach(function(item){
    if(typeof source[item.id]==="boolean") out[item.id]=source[item.id];
  });
  return out;
}
function qxCleanLast(source){
  if(!source || typeof source!=="object" || Array.isArray(source) || !Number.isInteger(source.n)) return undefined;
  if(source.t==="m"){
    if(source.m!=="indopak15" && source.m!=="madina15") return undefined;
    const max=source.m==="madina15"?604:610;
    if(source.n<1 || source.n>max) return undefined;
    return {t:"m",n:source.n,m:source.m};
  }
  if(source.t!=="s" && source.t!=="j") return undefined;
  const max=source.t==="s"?114:30;
  if(source.n<1 || source.n>max) return undefined;
  return {t:source.t,n:source.n};
}

// The "reading" key stores a resumable position, not the compact "last" bookmark.
// Preserve its scroll offset and ayah anchor when sanitizing backup data.
function qxCleanReadingPosition(source){
  if(source === null || source === undefined) return null;
  const clean = qxCleanLast(source);
  if(!clean) return undefined;
  if(Number.isFinite(source.y) && source.y >= 0 && source.y <= 10000000) clean.y = source.y;
  if(Number.isInteger(source.ayah) && source.ayah >= 1 && source.ayah <= 6236) clean.ayah = source.ayah;
  return clean;
}
function qxCleanReadingTypography(source){
  if(!source || typeof source!=="object" || Array.isArray(source)) return undefined;
  const defaults={arLh:2.1,bnLh:1.9,contentMax:720,paraGap:12,letterSp:0};
  const ranges={arLh:[1.6,3],bnLh:[1.4,2.6],contentMax:[600,960],paraGap:[4,32],letterSp:[0,2]};
  const clean={};
  for(const key of Object.keys(defaults)){
    const value=source[key]===undefined?defaults[key]:source[key];
    if(typeof value!=="number" || !Number.isFinite(value) || value<ranges[key][0] || value>ranges[key][1]) return undefined;
    clean[key]=value;
  }
  return clean;
}
function qxCleanLocation(source){
  if(!source || typeof source!=="object" || Array.isArray(source) ||
     !Number.isFinite(source.lat) || !Number.isFinite(source.lng) ||
     source.lat < -90 || source.lat > 90 || source.lng < -180 || source.lng > 180 ||
     typeof source.n!=="string" || source.n.length>120) return undefined;
  return {lat:source.lat,lng:source.lng,n:source.n};
}

function qxCleanHadithBookmarks(source){
  if(!Array.isArray(source) || source.length>10000) return undefined;
  const collections=new Set(["Bukhari","Muslim","AbuDaud","At-tirmizi","Al-Nasai","Ibne-Mazah"]);
  const seen=new Set(), out=[];
  source.forEach(function(item){
    if(!item || typeof item!=="object" || Array.isArray(item) ||
       !["book","chapter","hadith"].includes(item.type) || !collections.has(item.col)) return;
    const clean={type:item.type,col:item.col};
    if(typeof item.colName==="string") clean.colName=item.colName.slice(0,120);
    if(typeof item.title==="string") clean.title=item.title.slice(0,200);
    if(typeof item.chapterTitle==="string") clean.chapterTitle=item.chapterTitle.slice(0,200);
    if(item.type==="chapter" || item.type==="hadith"){
      const chapter=Number(item.chapter);
      if(!Number.isInteger(chapter) || chapter<0 || chapter>100) return;
      clean.chapter=chapter;
    }
    if(item.type==="hadith"){
      const hid=String(item.hid==null?"":item.hid);
      if(!/^[A-Za-z0-9_-]{1,40}$/.test(hid)) return;
      clean.hid=hid;
    }
    clean.id=item.type==="book" ? "book|"+clean.col :
      item.type==="chapter" ? "chapter|"+clean.col+"|"+clean.chapter :
      "hadith|"+clean.col+"|"+clean.hid;
    clean.ts=Number.isFinite(item.ts) && item.ts>=0 ? item.ts : 0;
    if(seen.has(clean.id)) return;
    seen.add(clean.id);
    out.push(clean);
  });
  return out;
}

function qxCleanKhatam(source){
  const total=6236;
  if(!source || typeof source!=="object" || Array.isArray(source)) return undefined;
  const days=Number(source.days);
  const start=typeof source.start==="string" && /^\d{4}-\d{2}-\d{2}$/.test(source.start) ? source.start : "";
  if(!Number.isInteger(days) || days<1 || days>730 || !start) return undefined;
  const dateParts=start.split("-").map(Number), startDate=new Date(Date.UTC(dateParts[0],dateParts[1]-1,dateParts[2]));
  if(startDate.getUTCFullYear()!==dateParts[0] || startDate.getUTCMonth()!==dateParts[1]-1 || startDate.getUTCDate()!==dateParts[2]) return undefined;
  let bits;
  if(typeof source.bits==="string" && source.bits.length===total && /^[01]{6236}$/.test(source.bits)) bits=source.bits;
  else {
    const current=Number.isInteger(source.current) ? Math.max(0,Math.min(total,source.current)) : 0;
    bits="1".repeat(current)+"0".repeat(total-current);
  }
  const log={};
  if(source.log && typeof source.log==="object" && !Array.isArray(source.log)){
    Object.keys(source.log).slice(0,1000).forEach(function(date){
      if(!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
      const p=date.split("-").map(Number), d=new Date(Date.UTC(p[0],p[1]-1,p[2]));
      if(p[0]<1900 || p[0]>2100 || d.getUTCFullYear()!==p[0] || d.getUTCMonth()!==p[1]-1 || d.getUTCDate()!==p[2]) return;
      const n=source.log[date];
      if(Number.isFinite(n) && n>=0 && n<=total) log[date]=Math.floor(n);
    });
  }
  const ticks={};
  if(source.ticks && typeof source.ticks==="object" && !Array.isArray(source.ticks)){
    Object.keys(source.ticks).slice(0,730).forEach(function(key){
      if(!/^\d{1,3}$/.test(key)) return;
      const day=Number(key), tick=source.ticks[key];
      if(!Number.isInteger(day) || day<1 || day>days || !tick || typeof tick!=="object" || Array.isArray(tick) || !Array.isArray(tick.runs) || tick.runs.length>total) return;
      let previousEnd=-1, moved=0, valid=true;
      const runs=[];
      for(const run of tick.runs){
        if(!Array.isArray(run) || run.length!==2 || !Number.isInteger(run[0]) || !Number.isInteger(run[1]) ||
           run[0]<0 || run[1]<=run[0] || run[1]>total || run[0]<previousEnd){ valid=false; break; }
        runs.push([run[0],run[1]]); moved+=run[1]-run[0]; previousEnd=run[1];
      }
      if(!valid || (tick.n!==undefined && (!Number.isInteger(tick.n) || tick.n<0 || tick.n>total))) return;
      ticks[day]={n:Number.isInteger(tick.n)?tick.n:moved,runs:runs};
    });
  }
  const created=typeof source.created==="string" && /^\d{4}-\d{2}-\d{2}$/.test(source.created) ? source.created : start;
  return {days:days,start:start,created:created,log:log,bits:bits,ticks:ticks};
}

function qxCleanAppPrefs(source){
  if(!source || typeof source!=="object" || Array.isArray(source)) return undefined;
  const out={};
  if(Array.isArray(AR_FONTS) && AR_FONTS.some(function(item){return item[0]===source.arFont;})) out.arFont=source.arFont;
  if(Array.isArray(BN_FONTS) && BN_FONTS.some(function(item){return item[0]===source.bnFont;})) out.bnFont=source.bnFont;
  if(Number.isFinite(source.bnFs) && source.bnFs>=13 && source.bnFs<=24) out.bnFs=Math.round(source.bnFs);
  if(["small","medium","lite"].includes(source.uiSize)) out.uiSize=source.uiSize;
  ["onboarded","highContrast","reducedMotion"].forEach(function(key){
    if(typeof source[key]==="boolean") out[key]=source[key];
  });
  return out;
}

function qxCleanHighlights(src){
  if(!src || typeof src!=="object" || Array.isArray(src)) return undefined;
  const out={}; let c=0;
  for(const k of Object.keys(src)){
    if(!/^\d{1,3}:\d{1,3}$/.test(k)) continue;
    const v=src[k];
    if(v===true || v===1 || (typeof v==="object" && v!==null)){
      out[k]= (typeof v==="object"? {color: typeof v.color==="string"? v.color.slice(0,20): undefined, at: Number.isFinite(v.at)? v.at: Date.now()} : 1);
      if(++c>=5000) break;
    }
  }
  return out;
}
function qxCleanReadingHistory(src){
  if(!Array.isArray(src)) return undefined;
  const out=[]; const seen=new Set();
  for(const item of src.slice(0,200)){
    if(!item || typeof item!=="object" || !["s","j","m","page"].includes(item.t) || !Number.isFinite(item.n)) continue;
    const key=item.t+":"+item.n+":"+(item.ayah||"");
    if(seen.has(key)) continue;
    seen.add(key);
    out.push({t:item.t, n:item.n, y: Number.isFinite(item.y)? item.y:0, ayah: item.ayah? String(item.ayah).slice(0,20): undefined, at: Number.isFinite(item.at)? item.at: Date.now()});
  }
  return out;
}
function qxCleanAudioLast(src){
  if(!src || typeof src!=="object" || Array.isArray(src)) return undefined;
  if(!Number.isFinite(src.s) || !Number.isFinite(src.a) || src.s<1 || src.s>114 || src.a<1 || src.a>300) return undefined;
  return {s: Math.floor(src.s), a: Math.floor(src.a), at: Number.isFinite(src.at)? src.at: Date.now()};
}
function qxCleanAudioRange(src){
  if(!src || typeof src!=="object" || Array.isArray(src)) return undefined;
  if(!Number.isFinite(src.start) || !Number.isFinite(src.end)) return undefined;
  const st=Math.floor(src.start), en=Math.floor(src.end);
  if(st<1 || en<1 || st>300 || en>300 || st>en) return undefined;
  return {start: st, end: en, repeat: Number.isFinite(src.repeat)? Math.min(100, Math.max(1, Math.floor(src.repeat))): 1};
}
function qxCleanSearchHistory(src){
  if(!Array.isArray(src)) return undefined;
  const out=[]; const seen=new Set();
  for(const it of src.slice(0,100)){
    const q = it && typeof it==="object" ? it.q : (typeof it==="string"? it: null);
    if(!q || typeof q!=="string" || q.trim().length<2 || q.length>120) continue;
    if(seen.has(q)) continue;
    seen.add(q);
    out.push({q: q.slice(0,120), at: Number.isFinite(it.at)? it.at: Date.now()});
  }
  return out;
}
function qxCleanSearchFav(src){
  if(!Array.isArray(src)) return undefined;
  const out=[]; const seen=new Set();
  for(const q of src.slice(0,100)){
    if(typeof q!=="string" || q.trim().length<2 || q.length>120) continue;
    if(seen.has(q)) continue;
    seen.add(q);
    out.push(q.slice(0,120));
  }
  return out;
}
function qxCleanNavHistory(src){
  if(!Array.isArray(src)) return undefined;
  const out=[];
  for(const it of src.slice(0,100)){
    if(!it || typeof it!=="object" || !["s","j","m","page"].includes(it.t) || !Number.isFinite(it.n)) continue;
    out.push({t:it.t, n:it.n, y: Number.isFinite(it.y)? it.y:0, ayah: it.ayah? String(it.ayah).slice(0,20): undefined, at: Number.isFinite(it.at)? it.at: Date.now()});
  }
  return out;
}
function qxCleanStudyCollections(src){
  if(!Array.isArray(src)) return undefined;
  const out=[];
  for(const c of src.slice(0,200)){
    if(!c || typeof c!=="object" || typeof c.name!=="string" || !c.name.trim() || c.name.length>80) continue;
    const items = Array.isArray(c.items)? c.items.slice(0,200).filter(id=> typeof id==="string" && /^\d{1,3}:\d{1,3}$/.test(id)) : [];
    out.push({id: typeof c.id==="string"? c.id.slice(0,40): ("col_"+Date.now()+"_"+out.length), name: c.name.trim().slice(0,80), items: items, createdAt: Number.isFinite(c.createdAt)? c.createdAt: Date.now()});
  }
  return out;
}
function qxCleanFlashcards(src){
  if(!Array.isArray(src)) return undefined;
  const out=[];
  for(const f of src.slice(0,1000)){
    if(!f || typeof f!=="object" || typeof f.key!=="string" || !/^\d{1,3}:\d{1,3}$/.test(f.key)) continue;
    out.push({key:f.key, box: Number.isFinite(f.box)? Math.min(5, Math.max(0, Math.floor(f.box))):0, due: Number.isFinite(f.due)? f.due: Date.now(), interval: Number.isFinite(f.interval)? f.interval:0});
  }
  return out;
}
function qxCleanReaderMode(src){
  if(typeof src!=="string") return undefined;
  if(["normal","focus","mushaf","study"].includes(src)) return src;
  return undefined;
}


function getLocalISO(){
  const d = new Date();
  const tzOffset = -d.getTimezoneOffset();
  const sign = tzOffset >= 0 ? '+' : '-';
  const pad = n => String(Math.floor(Math.abs(n))).padStart(2,'0');
  const hh = pad(tzOffset/60), mm = pad(tzOffset%60);
  return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds())+sign+hh+':'+mm;
}
// [UTILS: escape, clean data, timezone, ISO date] end

// [PERMISSIONS: central device permission status + user-triggered requests] start
// Native Capacitor plugins are optional in the web/PWA build.
function qxNativePlugin(name){
  try {
    const cap = window.Capacitor;
    if (!cap || typeof cap.isNativePlatform !== "function" || !cap.isNativePlatform()) return null;
    return cap.Plugins && cap.Plugins[name] ? cap.Plugins[name] : null;
  } catch(e){ return null; }
}
window.qxGetCurrentPosition = function(options){
  const settings = Object.assign({ timeout: 12000, maximumAge: 600000, enableHighAccuracy: true }, options || {});
  const nativeGeo = qxNativePlugin("Geolocation");
  if (nativeGeo && typeof nativeGeo.getCurrentPosition === "function") {
    return nativeGeo.getCurrentPosition(settings);
  }
  if (!navigator.geolocation) return Promise.reject(new Error("Geolocation unsupported"));
  return new Promise(function(resolve, reject){
    navigator.geolocation.getCurrentPosition(resolve, reject, settings);
  });
};

/* Native scheduled prayer alerts. Permission is requested only from the Prayer Alerts Save button. */
window.qxRequestNotificationPermission = async function(){
  const nativeNotifications = qxNativePlugin("LocalNotifications");
  if (nativeNotifications && typeof nativeNotifications.requestPermissions === "function") {
    const current = typeof nativeNotifications.checkPermissions === "function"
      ? await nativeNotifications.checkPermissions() : { display:"prompt" };
    const result = current.display === "granted" ? current : await nativeNotifications.requestPermissions();
    return result.display === "granted" ? "granted" : (result.display || "denied");
  }
  if (!("Notification" in window)) return "unsupported";
  if (Notification.permission === "default") return await Notification.requestPermission();
  return Notification.permission;
};

// Exact alarms are checked silently on launch and requested only from the user's Save action.
window.qxCheckExactNotificationPermission = async function(){
  const plugin = qxNativePlugin("LocalNotifications");
  if (!plugin || typeof plugin.checkExactNotificationSetting !== "function") return true;
  try {
    const result = await plugin.checkExactNotificationSetting();
    return !!result && result.exact_alarm === "granted";
  } catch(e){ return false; }
};
window.qxRequestExactNotificationPermission = async function(){
  const plugin = qxNativePlugin("LocalNotifications");
  if (!plugin || typeof plugin.checkExactNotificationSetting !== "function" ||
      typeof plugin.changeExactNotificationSetting !== "function") return true;
  try {
    const current = await plugin.checkExactNotificationSetting();
    if (current && current.exact_alarm === "granted") return true;
    const result = await plugin.changeExactNotificationSetting();
    return !!result && result.exact_alarm === "granted";
  } catch(e){ return false; }
};

window.qxHasNativeNotifications = function(){
  return !!qxNativePlugin("LocalNotifications");
};

let qxPrayerNotificationQueue = Promise.resolve();
async function qxRunPrayerNotificationSync(){
  const plugin = qxNativePlugin("LocalNotifications");
  if (!plugin || typeof plugin.schedule !== "function" || typeof plugin.cancel !== "function") return false;
  const firstId = 120000, count = 300;
  try {
    if (!alertCfg || !alertCfg.enabled) {
      await plugin.cancel({ notifications:Array.from({length:count},(_,i)=>({id:firstId+i})) });
      return true;
    }
    const permission = typeof plugin.checkPermissions === "function"
      ? await plugin.checkPermissions() : { display:"prompt" };
    if (!permission || permission.display !== "granted") return false;
    if (!loc || !Number.isFinite(Number(loc.lat)) || !Number.isFinite(Number(loc.lng))) return false;
    if (typeof calcDay !== "function") return false;
    const exactAllowed = typeof plugin.checkExactNotificationSetting === "function"
      ? await window.qxCheckExactNotificationPermission() : true;
    if (typeof plugin.createChannel === "function") {
      try {
        await plugin.createChannel({
          id:"qx-prayer-alerts",
          name:"নামাজের অ্যালার্ট",
          description:"নির্বাচিত নামাজের সময়ের নোটিফিকেশন",
          importance:4,
          visibility:1
        });
      } catch(channelError){}
    }
    const prayers = [
      ["fajr","ফজর"],["dhuhr","যোহর"],["asr","আসর"],
      ["maghrib","মাগরিব"],["isha","এশা"]
    ];
    const now = new Date();
    const notifications = [];
    for (let day=0; day<30; day++) {
      const date = new Date(now.getFullYear(),now.getMonth(),now.getDate()+day,12,0,0,0);
      const times = calcDay(date,loc.lat,loc.lng,asrF);
      prayers.forEach(function(item,index){
        const key=item[0], label=item[1], at=times[key];
        if (alertCfg.prayers && alertCfg.prayers[key] === false) return;
        if (!(at instanceof Date) || !Number.isFinite(at.getTime()) || at.getTime() <= now.getTime()+5000) return;
        notifications.push({
          id:firstId+day*10+index,
          title:"Quranix · "+label+" নামাজের সময়",
          body:(loc.n || "আপনার অবস্থান")+" — "+label+" নামাজের ওয়াক্ত শুরু হয়েছে।",
          schedule:{ at:at, allowWhileIdle:true },
          isExactNotification: exactAllowed,
          channelId:"qx-prayer-alerts",
          extra:{ url:"./?action=prayer", prayer:key }
        });
      });
    }
    if (notifications.length) {
      // Schedule the replacement set before cancelling stale IDs. If scheduling
      // fails, the previously queued prayer alerts remain available.
      await plugin.schedule({ notifications:notifications });
      const activeIds = new Set(notifications.map(item => item.id));
      const stale = Array.from({length:count},(_,i)=>firstId+i)
        .filter(id => !activeIds.has(id))
        .map(id => ({id}));
      if (stale.length) await plugin.cancel({ notifications:stale });
    } else {
      await plugin.cancel({ notifications:Array.from({length:count},(_,i)=>({id:firstId+i})) });
    }
    return true;
  } catch(error) {
    console.warn("Quranix native prayer notification scheduling failed",error);
    return false;
  }
};

window.qxSyncPrayerNotifications = function(){
  const next = qxPrayerNotificationQueue.then(qxRunPrayerNotificationSync, qxRunPrayerNotificationSync);
  qxPrayerNotificationQueue = next.then(function(){}, function(){});
  return next;
};

let qxReminderNotificationQueue = Promise.resolve();
async function qxRunReminderNotificationSync(){
  const plugin=qxNativePlugin("LocalNotifications");
  if(!plugin || typeof plugin.schedule!=="function" || typeof plugin.cancel!=="function" || !window.qxReminders) return false;
  const firstId=130000, count=1500;
  try{
    const items=window.qxReminders.get().items.filter(function(item){return item.on===true;});
    if(!items.length){
      await plugin.cancel({notifications:Array.from({length:count},(_,i)=>({id:firstId+i}))});
      return true;
    }
    const permission=typeof plugin.checkPermissions==="function" ? await plugin.checkPermissions() : {display:"prompt"};
    if(!permission || permission.display!=="granted") return false;
    if(!loc || !Number.isFinite(Number(loc.lat)) || !Number.isFinite(Number(loc.lng))) return false;
    const exactAllowed = typeof plugin.checkExactNotificationSetting === "function"
      ? await window.qxCheckExactNotificationPermission() : true;
    if(typeof plugin.createChannel==="function"){
      try{
        await plugin.createChannel({
          id:"qx-prayer-alerts",
          name:"Quranix রিমাইন্ডার",
          description:"নামাজ ও দৈনিক রিমাইন্ডার",
          importance:4,
          visibility:1
        });
      }catch(channelError){}
    }
    const notifications=[];
    const actions={suhoor:"./?action=prayer",iftar:"./?action=prayer",quran:"./?action=resume",dua:"./?action=dua",dhikr:"./?action=tasbih",custom:"./"};
    const now=new Date();
    for(let day=0;day<30;day++){
      const date=new Date(now.getFullYear(),now.getMonth(),now.getDate()+day,12,0,0,0);
      const prayerTimes=items.some(function(item){return !!item.rel;}) && typeof calcDay==="function"
        ? calcDay(date,loc.lat,loc.lng,asrF) : null;
      items.forEach(function(item,index){
        let at;
        if(item.rel && prayerTimes && prayerTimes[item.rel] instanceof Date){
          at=new Date(prayerTimes[item.rel].getTime()+(Number(item.offset)||0)*60000);
        }else{
          const parts=String(item.time||"").split(":").map(Number);
          if(parts.length!==2 || !Number.isInteger(parts[0]) || !Number.isInteger(parts[1])) return;
          at=new Date(date.getFullYear(),date.getMonth(),date.getDate(),parts[0],parts[1],0,0);
        }
        if(!Number.isFinite(at.getTime()) || at.getTime()<=now.getTime()+5000) return;
        const label=item.label || "রিমাইন্ডার";
        let body="আপনার রিমাইন্ডারের সময় হয়েছে।";
        if(item.type==="suhoor") body="সেহরির সময় হয়েছে।";
        else if(item.type==="iftar") body="ইফতারের সময় হয়েছে।";
        else if(item.type==="quran") body="আজকের কুরআন তিলাওয়াতের সময় হয়েছে।";
        else if(item.type==="dua") body="দোয়া পড়ার সময় হয়েছে।";
        else if(item.type==="dhikr") body="জিকির ও তাসবিহের সময় হয়েছে।";
        notifications.push({
          id:firstId+day*50+index,
          title:"Quranix · "+label,
          body:body,
          schedule:{at:at,allowWhileIdle:true},
          isExactNotification:exactAllowed,
          channelId:"qx-prayer-alerts",
          extra:{url:actions[item.type]||"./"}
        });
      });
    }
    if(notifications.length){
      // Keep the previous reminder queue intact if the replacement schedule fails.
      await plugin.schedule({notifications:notifications});
      const activeIds=new Set(notifications.map(function(item){return item.id;}));
      const stale=Array.from({length:count},(_,i)=>firstId+i)
        .filter(function(id){return !activeIds.has(id);})
        .map(function(id){return {id:id};});
      if(stale.length) await plugin.cancel({notifications:stale});
    }else{
      await plugin.cancel({notifications:Array.from({length:count},(_,i)=>({id:firstId+i}))});
    }
    return true;
  }catch(error){
    console.warn("Quranix native reminder scheduling failed",error);
    return false;
  }
}

window.qxSyncReminderNotifications = function(){
  const next = qxReminderNotificationQueue.then(qxRunReminderNotificationSync, qxRunReminderNotificationSync);
  qxReminderNotificationQueue = next.then(function(){}, function(){});
  return next;
};

(function(){
  const plugin=qxNativePlugin("LocalNotifications");
  if(!plugin || typeof plugin.addListener!=="function" || window.__qxLocalNotificationListener) return;
  window.__qxLocalNotificationListener=true;
  plugin.addListener("localNotificationActionPerformed",function(event){
    const target=event && event.notification && event.notification.extra && event.notification.extra.url;
    if(target) window.location.href=target;
  });
})();

/* Central permission management (notifications, location, compass sensor).
   Rules:
   1. status() only reads the state and never asks for permission.
   2. request() must be called only in response to a user button press; no code calls it on its own.
   3. State values: "granted" | "prompt" | "denied" | "unknown" | "unsupported"
      ("unknown" = the browser could not confirm the state; "granted" is never shown by mistake then)
   4. When permission is "denied" the browser does not ask again; the user must enable it in the browser's site settings. */
window.qxPermissions = (function(){
  const NAMES = ["notifications", "geolocation", "motion"];
  const LABELS = {
    notifications: { title: "নোটিফিকেশন", sub: "নামাজের অ্যালার্ট ও রিমাইন্ডারের জন্য", icon: "notifications_active" },
    geolocation:   { title: "অবস্থান (GPS)", sub: "নামাজের সময় ও কিবলার জন্য", icon: "place" },
    motion:        { title: "কম্পাস সেন্সর", sub: "কিবলা কম্পাসের জন্য", icon: "explore" }
  };
  const STATE_TEXT = {
    granted: "অনুমতি দেওয়া আছে",
    prompt: "এখনো চাওয়া হয়নি",
    denied: "বন্ধ করা আছে",
    unsupported: "এই ডিভাইসে নেই",
    unknown: "সেন্সরের সাড়া পাওয়া যায়নি"
  };

  // Listen briefly to check that the sensor really sends data (a null value means the sensor is missing or off).
  function probeMotion(ms){
    return new Promise(function(resolve){
      let done = false, timer = null;
      function finish(v){
        if (done) return; done = true; clearTimeout(timer);
        window.removeEventListener("deviceorientation", onEvt, true);
        window.removeEventListener("deviceorientationabsolute", onEvt, true);
        resolve(v);
      }
      function onEvt(e){
        if ([e.alpha, e.beta, e.gamma].some(function(n){ return typeof n === "number" && isFinite(n); })) finish(true);
      }
      window.addEventListener("deviceorientation", onEvt, true);
      window.addEventListener("deviceorientationabsolute", onEvt, true);
      timer = setTimeout(function(){ finish(false); }, ms);
    });
  }

  async function status(name){
    try {
      if (name === "notifications") {
        const nativeNotifications = qxNativePlugin("LocalNotifications");
        if (nativeNotifications && typeof nativeNotifications.checkPermissions === "function") {
          const result = await nativeNotifications.checkPermissions();
          return result.display === "granted" ? "granted" :
            (result.display === "denied" ? "denied" : "prompt");
        }
        if (!("Notification" in window)) return "unsupported";
        return Notification.permission === "default" ? "prompt" : Notification.permission;
      }
      if (name === "geolocation") {
        const nativeGeo = qxNativePlugin("Geolocation");
        if (nativeGeo && typeof nativeGeo.checkPermissions === "function") {
          const result = await nativeGeo.checkPermissions();
          return result.location || result.coarseLocation || "prompt";
        }
        if (!navigator.geolocation) return "unsupported";
        if (navigator.permissions && typeof navigator.permissions.query === "function") {
          const result = await navigator.permissions.query({ name: "geolocation" });
          return result.state;
        }
        return "prompt";
      }
      if (name === "motion") {
        if (typeof DeviceOrientationEvent === "undefined") return "unsupported";
        // iOS: the state cannot be read; permission can only be requested when a button is pressed.
        if (typeof DeviceOrientationEvent.requestPermission === "function") return "prompt";
        // Android Chrome: if "Motion sensors" is off in site settings, one of the sensors reports "denied".
        if (navigator.permissions && typeof navigator.permissions.query === "function") {
          const sensors = ["magnetometer", "accelerometer", "gyroscope"];
          for (let i = 0; i < sensors.length; i++) {
            try {
              const result = await navigator.permissions.query({ name: sensors[i] });
              if (result.state === "denied") return "denied";
            } catch(e){}
          }
        }
        // Even if not "denied", "granted" cannot be reported unless real sensor data arrives.
        return (await probeMotion(1200)) ? "granted" : "unknown";
      }
    } catch(e){ return "prompt"; }
    return "unsupported";
  }

  // Call only in response to a user button press.
  async function request(name){
    const current = await status(name);
    if (current !== "prompt") return current;
    try {
      if (name === "notifications") {
        return await window.qxRequestNotificationPermission();
      }
      if (name === "geolocation") {
        // Permission is requested only after the user presses the permission button.
        const nativeGeo = qxNativePlugin("Geolocation");
        if (nativeGeo && typeof nativeGeo.requestPermissions === "function") {
          const result = await nativeGeo.requestPermissions();
          return result.location || result.coarseLocation || "prompt";
        }
        return await new Promise(function(resolve){
          navigator.geolocation.getCurrentPosition(
            function(){ resolve("granted"); },
            function(error){ resolve(error && error.code === 1 ? "denied" : "prompt"); },
            { timeout: 12000, maximumAge: 600000 }
          );
        });
      }
      if (name === "motion" && typeof DeviceOrientationEvent !== "undefined" &&
          typeof DeviceOrientationEvent.requestPermission === "function") {
        const answer = await DeviceOrientationEvent.requestPermission();
        return answer === "granted" ? "granted" : "denied";
      }
    } catch(e){ return "denied"; }
    return status(name);
  }

  return { names: NAMES, labels: LABELS, stateText: STATE_TEXT, status: status, request: request };
})();


// [REMINDER-STORE: reminder list saved in one localStorage key] start
/* The reminder list lives under a single key: "quranix_reminders" -> { version: 1, items: [...] }
   Each item: { id, type, time: "HH:MM", on: true/false, label }
   Optional (only for suhoor/iftar tied to prayer times): rel: "fajr" | "maghrib", offset: minutes (-180..180)
   type: suhoor | iftar | quran | dua | dhikr | custom
   - Prayer alerts are separate, under the "prayerAlerts" key (already part of backups).
   - The key starts with "quranix_", so Full Reset removes it automatically.
   - Backup restore data is also validated with qxCleanReminders.
   - This block only saves and reads; when and how alerts ring is handled later in core.js. */
const QX_REMINDER_KEY = "quranix_reminders";
const QX_REMINDER_TYPES = ["suhoor", "iftar", "quran", "dua", "dhikr", "custom"];
const QX_REMINDER_RELS = ["fajr", "maghrib"];
function qxCleanReminders(x){
  if (!x || typeof x !== "object" || Array.isArray(x)) return undefined;
  const items = [], seen = new Set();
  (Array.isArray(x.items) ? x.items : []).slice(0, 50).forEach(function(it){
    if (!it || typeof it !== "object") return;
    const type = QX_REMINDER_TYPES.indexOf(it.type) !== -1 ? it.type : null;
    const id = typeof it.id === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(it.id) ? it.id : null;
    const time = typeof it.time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(it.time) ? it.time : null;
    if (!type || !id || !time || seen.has(id)) return;
    seen.add(id);
    const label = typeof it.label === "string" ? it.label.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, 60) : "";
    const clean = { id: id, type: type, time: time, on: it.on === true, label: label };
    // Optional: tied to a prayer time (rel = fajr/maghrib, offset = minutes; negative means before).
    // In that case time is only the fallback used when the prayer time is unavailable or on older versions.
    if (QX_REMINDER_RELS.indexOf(it.rel) !== -1) {
      const offset = Number(it.offset);
      clean.rel = it.rel;
      clean.offset = Number.isInteger(offset) && offset >= -180 && offset <= 180 ? offset : 0;
    }
    items.push(clean);
  });
  return { version: 1, items: items };
}
window.qxReminders = {
  key: QX_REMINDER_KEY,
  types: QX_REMINDER_TYPES.slice(),
  get: function(){ return qxCleanReminders(lsGet(QX_REMINDER_KEY, null)) || { version: 1, items: [] }; },
  // true when saved, false on failure (storage full or disabled).
  set: function(value){
    const clean = qxCleanReminders(value);
    if (!clean) return false;
    try {
      localStorage.setItem(QX_REMINDER_KEY, JSON.stringify(clean));
      if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications();
      return true;
    } catch(e){ return false; }
  }
};
// [REMINDER-STORE: reminder list saved in one localStorage key] end

// [APP-BADGE: plain dot on the installed app icon (no number)] start
/* Numberless dot on the installed app icon (navigator.setAppBadge() without an argument).
   - Only where the browser supports it (installed Chrome and Edge apps on Windows/macOS); otherwise nothing is shown.
   - Android has no such API; there the OS shows the icon dot itself, only when a notification exists.
   - No separate setting; it works automatically when the API is supported.
   - The dot appears when a prayer alert rings while the app is hidden or in the background, and clears when the user returns.
   - No permission is needed; nothing is stored or sent anywhere. */
window.qxAppBadge = (function(){
  const KEY = "quranix_badge_on";
  function supported(){ return typeof navigator.setAppBadge === "function"; }
  function enabled(){ return supported(); }
  function clear(){
    if (!supported() || typeof navigator.clearAppBadge !== "function") return;
    try { navigator.clearAppBadge().catch(function(){}); } catch(e){}
  }
  function show(){
    if (!enabled() || !supported()) return;
    try { navigator.setAppBadge().catch(function(){}); } catch(e){}
  }
  function setEnabled(value){
    lsSet(KEY, !!value);
    if (!value) clear();
  }
  document.addEventListener("visibilitychange", function(){ if (!document.hidden) clear(); });
  window.addEventListener("focus", clear);
  return { supported: supported, enabled: enabled, setEnabled: setEnabled, show: show, clear: clear };
})();

// Show the dot when a prayer alert rings while the app is hidden (wrapped here so core.js triggerPrayerAlert stays unchanged).
(function(){
  if (typeof triggerPrayerAlert !== "function") return;
  const originalTriggerPrayerAlert = triggerPrayerAlert;
  triggerPrayerAlert = function(){
    const result = originalTriggerPrayerAlert.apply(this, arguments);
    if (document.hidden) window.qxAppBadge.show();
    return result;
  };
})();

// [APP-BADGE: plain dot on the installed app icon (no number)] end

// [BACKUP-RESTORE: export, import, reset] start
function qxBuildBackupData(){
  const mushafLayout = String(localStorage.getItem("qx_mushaf_layout") || "").replace(/^"|"$/g, "") === "madina15" ? "madina15" : "indopak15";
  const mushafMaxPage = mushafLayout === "madina15" ? 604 : 610;
  const savedMushafPage = parseInt(localStorage.getItem("qx_mushaf_page"), 10);
  const mushafPage = Number.isInteger(savedMushafPage) && savedMushafPage >= 1 && savedMushafPage <= mushafMaxPage ? savedMushafPage : 1;
  return {
    app: "Quranix",
    version: QX_BACKUP_SCHEMA_VERSION,
    exportedAt: getLocalISO(),
    exportedAtUTC: new Date().toISOString(),
    tz: (typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : ''),
    tzOffsetMinutes: -new Date().getTimezoneOffset(),
    data: {
      saved: lsGet("saved", null),
      last: lsGet("last", null),
      notes: lsGet("notes", {}),
      highlights: lsGet("highlights", {}),
      readingHistory: lsGet("readingHistory", []),
      reading: lsGet("reading", null),
      qx_last_audio: lsGet("qx_last_audio", null),
      qx_audio_speed: lsGet("qx_audio_speed", 1),
      qx_audio_range: lsGet("qx_audio_range", null),
      qx_search_history: lsGet("qx_search_history", []),
      qx_search_fav: lsGet("qx_search_fav", []),
      qx_nav_history: lsGet("qx_nav_history", []),
      qx_reader_mode: lsGet("qx_reader_mode", "normal"),
      studyCollections: lsGet("studyCollections", []),
      flashcards: lsGet("flashcards", []),
      qx_reading_typography: lsGet("qx_reading_typography", null),
      goal: lsGet("goal", null),
      tasbih: lsGet("tasbih", null),
      loc: lsGet("loc", null),
      asr: lsGet("asr", 2),
      calcMethod: lsGet("calcMethod", "karachi"),
      tzMode: lsGet("tzMode", "auto"),
      dstAdd: lsGet("dstAdd", 0),
      prayerAlerts: lsGet("prayerAlerts", null),
      reminders: lsGet("quranix_reminders", null),
      tracker: lsGet("quranix_tracker", null),
      hifzMem: lsGet("quranix_hifz_mem", {}),
      hadithMem: lsGet("quranix_hadith_mem", {}),
      hadithRead: lsGet("quranix_hadith_read", {}),
      hadithBookmarks: lsGet("quranix_hadith_bookmarks", []),
      khatam: lsGet("quranix_khatam", null),
      edition: lsGet("edition", "bn.bengali"),
      reciter: lsGet("reciter", "Saood_ash-Shuraym_128kbps"),
      fs: parseInt(localStorage.getItem("fs")) || 30,
      theme: lsGet("theme", null),
      themeId: lsGet("qx_theme", "default"),
      gestures: qxGestureCfg(),
      trackerCard: lsGet("quranix_tracker_card_cfg", null),
      appPrefs,
      library: lsGet("qx_library", []),
      libraryBookmarks: lsGet("qx_library_bookmarks", {}),
      libraryNotes: lsGet("qx_library_notes", {}),
      libraryProgress: lsGet("qx_library_progress", {}),
      libraryCollections: lsGet("qx_library_collections", []),
      // Personal preferences and progress not covered by the earlier backup schema.
      asmaFav: lsGet("quranix_asma_fav", {}),
      asmaCount: lsGet("quranix_asma_count", {}),
      hadithDisplayOpts: lsGet("qx_hadith_display_opts", {ar:true,bn:true,en:true}),
      readerPrefs: qxReaderPrefsFromStorage(),
      mushafLayout: mushafLayout,
       mushafPage: mushafPage,
      autoScrollSpeed: (function(){
        const saved = lsGet("qx_reader_auto_scroll", {});
        const speed = Number(saved && saved.speed);
        return [18,24,30,36,48].includes(speed) ? speed : 24;
      })(),
      docFontSize: (function(){
        const size = parseInt(localStorage.getItem("qx_doc_font_size"), 10);
        return size >= 12 && size <= 32 ? size : null;
      })()
    }
  };
}
window.qxGetBackupJson = function(){ return JSON.stringify(qxBuildBackupData(), null, 2); };

// Save a file into the phone's Downloads folder (APK only). Returns true when saved.
window.qxSaveToDownloads = async function(name, mime, data, isBase64){
  const cap = window.Capacitor, P = cap && cap.Plugins;
  if (!P || !P.Filesystem || !P.QuranixFileSave || typeof cap.isPluginAvailable !== "function" ||
      !cap.isPluginAvailable("QuranixFileSave")) return false;
  try {
    const opts = { path: name, data: data, directory: "CACHE" };
    if (!isBase64) opts.encoding = "utf8";
    const saved = await P.Filesystem.writeFile(opts);
    await P.QuranixFileSave.saveToDownloads({ uri: saved.uri, name: name, mime: mime });
    return true;
  } catch(e) { return false; }
};
window.qxBlobToBase64 = function(blob){
  return new Promise(function(resolve, reject){
    const reader = new FileReader();
    reader.onload = function(){ resolve(String(reader.result || "").split(",")[1] || ""); };
    reader.onerror = function(){ reject(reader.error || new Error("read failed")); };
    reader.readAsDataURL(blob);
  });
};

// Safety copy of current data, kept before a restore so it can be undone.
const QX_PRE_RESTORE_KEY = "quranix_pre_restore_snapshot"; // quranix_ prefix: cleared by full reset
const QX_LAST_BACKUP_KEY = "quranix_last_backup_at";
const QX_PRE_RESTORE_MAX = 600 * 1024; // chars; small so the restore itself never runs out of space
function qxClearRestoreSnapshot(){ try{ localStorage.removeItem(QX_PRE_RESTORE_KEY); }catch(e){} }
function qxSaveRestoreSnapshot(){
  try{
    const text = window.qxGetBackupJson();
    if(text.length > QX_PRE_RESTORE_MAX){ qxClearRestoreSnapshot(); return false; }
    localStorage.setItem(QX_PRE_RESTORE_KEY, JSON.stringify({ text: text }));
    return true;
  }catch(e){ qxClearRestoreSnapshot(); return false; }
}
// Last successful backup time (file export or Drive upload).
window.qxMarkBackupDone = function(){ try{ localStorage.setItem(QX_LAST_BACKUP_KEY, String(Date.now())); }catch(e){} };
window.qxLastBackupInfo = function(){
  try{
    const ts = parseInt(localStorage.getItem(QX_LAST_BACKUP_KEY), 10);
    if(!Number.isFinite(ts) || ts <= 0 || ts > Date.now() + 864e5) return null;
    const days = Math.floor((Date.now() - ts) / 864e5);
    const date = new Date(ts).toLocaleDateString("bn-BD", { day:"numeric", month:"long", year:"numeric" });
    return { ts: ts, days: days, date: date };
  }catch(e){ return null; }
};
window.qxPreRestoreInfo = function(){
  try{
    const r = JSON.parse(localStorage.getItem(QX_PRE_RESTORE_KEY) || "null");
    if(!r || typeof r.text !== "string") return null;
    const p = JSON.parse(r.text);
    return { text: r.text, at: String((p && p.exportedAt) || "").slice(0, 16).replace("T", " ") };
  }catch(e){ return null; }
};
window.qxUndoLastRestore = function(onDone){
  const info = window.qxPreRestoreInfo();
  if(!info){ showToast("আগের অবস্থার কপি পাওয়া যায়নি।"); return; }
  const file = new File([info.text], "quranix-pre-restore.json", { type: "application/json" });
  importUserBackup(file, function(){ qxClearRestoreSnapshot(); if(onDone) onDone(); }, null, { preview: true, undo: true, noSnapshot: true });
};
// Short summary shown before a restore is applied.
function qxBackupSummary(parsed, undo){
  const d = parsed.data || {};
  const n = v => Number(v || 0).toLocaleString("bn-BD");
  const sv = qxSavedFromBackup(d);
  const bm = sv && Array.isArray(sv.items) ? sv.items.length : 0;
  const notes = d.notes && typeof d.notes === "object" ? Object.keys(d.notes).length : 0;
  const when = String(parsed.exportedAt || "").slice(0, 16).replace("T", " ") || "অজানা";
  return (undo ? "আগের অবস্থার কপি" : "ব্যাকআপ") + "ের তারিখ: " + when
    + " · বুকমার্ক: " + n(bm) + " · নোট: " + n(notes) + "। এই ডেটা বর্তমান ডেটার জায়গায় বসবে।"
    + (undo ? "" : " Restore-এর আগে বর্তমান ডেটার একটি safety copy রাখা হবে, ভুল হলে Backup মেনু থেকে আগের অবস্থায় ফিরতে পারবেন।")
    + " Library-এর মূল ফাইল ও ডাউনলোড করা প্যাকেজ ব্যাকআপে থাকে না।";
}

async function exportUserBackup(){
  const text = window.qxGetBackupJson();
  if(new Blob([text]).size > QX_BACKUP_MAX_BYTES){
    showToast("ব্যাকআপ ৫ MB-এর বেশি। অপ্রয়োজনীয় নোট/ডেটা কমিয়ে আবার Export করুন।");
    return;
  }
  const fname = `quranix-backup-${todayStr()}.json`;
  if (await window.qxSaveToDownloads(fname, "application/json", text, false)) {
    window.qxMarkBackupDone();
    showToast("ব্যাকআপ Downloads ফোল্ডারে সংরক্ষিত: " + fname);
    return;
  }
  const CapP = window.Capacitor && window.Capacitor.Plugins;
  if (CapP && CapP.Filesystem && CapP.Share) {
    try {
      const saved = await CapP.Filesystem.writeFile({ path: fname, data: text, directory: "CACHE", encoding: "utf8" });
      await CapP.Share.share({ title: fname, files: [saved.uri], dialogTitle: "Quranix ব্যাকআপ সংরক্ষণ করুন" });
      window.qxMarkBackupDone();
      showToast("ব্যাকআপ ফাইল তৈরি হয়েছে");
      return;
    } catch(e) {
      if (/cancel/i.test(String((e && e.message) || e))) return;
    }
  }
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fname;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  window.qxMarkBackupDone();
  showToast("ব্যাকআপ ফাইল ডাউনলোড হয়েছে");
}

function qxCleanAsmaBackupMap(value, counts){
  if(!value || typeof value !== "object" || Array.isArray(value)) return null;
  const clean = {};
  Object.keys(value).forEach(function(key){
    if(!/^(?:[0-9]|[1-8][0-9]|9[0-8])$/.test(key)) return;
    const item = value[key];
    if(counts){
      if(Number.isSafeInteger(item) && item >= 0 && item <= 1000000000) clean[key] = item;
    }else if(item === true || item === 1){
      clean[key] = 1;
    }
  });
  return clean;
}

// Reader toggles that live outside appPrefs; invalid fields are dropped.
function qxReaderPrefsFromStorage(){
  const flag = key => localStorage.getItem(key) === "1";
  const font = Number(lsGet("tfpFont", 17));
  return {
    tafsirId: Number(lsGet("tafsirId", 164)),
    tajweed: flag("quranix_tajweed"),
    wordByWord: flag("quranix_ww"),
    autoPlayNext: lsGet("autoPlayNext", true) !== false,
    fullAudioRepeat: flag("qx_fa_repeat"),
    listView: lsGet("qxListView", "grid") === "list" ? "list" : "grid",
    tafsirFont: font >= 14 && font <= 26 ? Math.round(font) : 17,
    tafsirRoomy: !!lsGet("tfpRoomy", false)
  };
}
function qxCleanReaderPrefs(value){
  if(!value || typeof value !== "object" || Array.isArray(value)) return null;
  const clean = {};
  if(Number.isInteger(value.tafsirId) && TAFSIRS.some(t => Number(t[0]) === value.tafsirId)) clean.tafsirId = value.tafsirId;
  ["tajweed", "wordByWord", "autoPlayNext", "fullAudioRepeat", "tafsirRoomy"].forEach(function(key){
    if(typeof value[key] === "boolean") clean[key] = value[key];
  });
  if(value.listView === "grid" || value.listView === "list") clean.listView = value.listView;
  if(Number.isFinite(value.tafsirFont) && value.tafsirFont >= 14 && value.tafsirFont <= 26) clean.tafsirFont = Math.round(value.tafsirFont);
  return clean;
}

function qxCleanHadithDisplayBackup(value){
  if(!value || typeof value !== "object" || Array.isArray(value)) return null;
  const clean = {};
  ["ar","bn","en"].forEach(function(key){
    if(typeof value[key] === "boolean") clean[key] = value[key];
  });
  if(!Object.keys(clean).length) return null;
  if(!clean.ar && !clean.bn && !clean.en) clean.bn = true;
  return clean;
}

function qxSafeParseBackup(raw){
  try{
    const parsed = JSON.parse(raw);
    if(!parsed || parsed.app !== "Quranix" || !parsed.data || typeof parsed.data !== "object" || Array.isArray(parsed.data)) return null;
    // Missing version is accepted for legacy exports; reject malformed and newer schemas
    // rather than silently restoring fields with semantics this app does not understand.
    if(parsed.version !== undefined && (!Number.isInteger(parsed.version) || parsed.version < 1 || parsed.version > QX_BACKUP_SCHEMA_VERSION)) return null;
    const d = parsed.data;
    if ((d.saved !== undefined || d.bm !== undefined) && !qxSavedFromBackup(d)) return null;
    if(d.bm !== undefined && !Array.isArray(d.bm)) return null;
    if(d.notes !== undefined && (!d.notes || typeof d.notes !== "object" || Array.isArray(d.notes))) return null;
    if(d.hifzMem !== undefined) d.hifzMem=qxCleanHifzMem(d.hifzMem);
    if(d.hadithMem !== undefined) d.hadithMem=qxCleanHadithMem(d.hadithMem);
    if(d.hadithRead !== undefined) d.hadithRead=qxCleanHadithRead(d.hadithRead);
    if(d.hadithBookmarks !== undefined && !Array.isArray(d.hadithBookmarks)) return null;
    if(d.hadithBookmarks && d.hadithBookmarks.length > 10000) return null;
    if(d.khatam !== undefined && d.khatam !== null && (!d.khatam || typeof d.khatam !== "object" || Array.isArray(d.khatam))) return null;
    if(d.tzMode !== undefined){ const tzN = qxNormTz(d.tzMode); if(tzN === null) return null; d.tzMode = tzN; }
    if(d.dstAdd !== undefined && !Number.isFinite(d.dstAdd)) return null;
    if(d.fs !== undefined && (!Number.isFinite(d.fs) || d.fs < 20 || d.fs > 48)) return null;
    if(d.theme !== undefined && d.theme !== null && d.theme !== "dark" && d.theme !== "light" && d.theme !== "system") return null;
    if(d.themeId !== undefined && (typeof d.themeId !== "string" || !d.themeId.trim() || d.themeId.length > 64)) return null;
    if(d.gestures !== undefined && (!d.gestures || typeof d.gestures !== "object" || Array.isArray(d.gestures))) return null;
    if(d.trackerCard !== undefined && d.trackerCard !== null && (typeof d.trackerCard !== "object" || Array.isArray(d.trackerCard))) return null;
    if(d.appPrefs !== undefined && (!d.appPrefs || typeof d.appPrefs !== "object" || Array.isArray(d.appPrefs))) return null;
    if(d.asmaFav !== undefined){ d.asmaFav = qxCleanAsmaBackupMap(d.asmaFav, false); if(!d.asmaFav) return null; }
    if(d.asmaCount !== undefined){ d.asmaCount = qxCleanAsmaBackupMap(d.asmaCount, true); if(!d.asmaCount) return null; }
    if(d.hadithDisplayOpts !== undefined){ d.hadithDisplayOpts = qxCleanHadithDisplayBackup(d.hadithDisplayOpts); if(!d.hadithDisplayOpts) return null; }
    if(d.readerPrefs !== undefined){ d.readerPrefs = qxCleanReaderPrefs(d.readerPrefs); if(!d.readerPrefs) return null; }
    if(d.mushafLayout !== undefined && d.mushafLayout !== "indopak15" && d.mushafLayout !== "madina15") return null;
    const mushafPageLimit = d.mushafLayout === "madina15" ? 604 : 610;
    if(d.mushafPage !== undefined && (!Number.isInteger(d.mushafPage) || d.mushafPage < 1 || d.mushafPage > mushafPageLimit)) return null;
    if(d.autoScrollSpeed !== undefined && ![18,24,30,36,48].includes(d.autoScrollSpeed)) return null;
    if(d.docFontSize !== undefined && d.docFontSize !== null && (!Number.isInteger(d.docFontSize) || d.docFontSize < 12 || d.docFontSize > 32)) return null;
    if(d.notes !== undefined) d.notes = qxCleanNotes(d.notes);
    if(d.highlights !== undefined) d.highlights = qxCleanHighlights(d.highlights);
    if(d.readingHistory !== undefined) d.readingHistory = qxCleanReadingHistory(d.readingHistory);
    if(d.last !== undefined) d.last = qxCleanLast(d.last) || null;
    if(d.reading !== undefined) {
      const cleanReading = qxCleanReadingPosition(d.reading);
      if(cleanReading === undefined) return null;
      d.reading = cleanReading;
    }
    if(d.qx_reading_typography !== undefined && d.qx_reading_typography !== null) {
      const cleanTypography = qxCleanReadingTypography(d.qx_reading_typography);
      if(cleanTypography === undefined) return null;
      d.qx_reading_typography = cleanTypography;
    }
    if(d.qx_last_audio !== undefined) d.qx_last_audio = qxCleanAudioLast(d.qx_last_audio);
    if(d.qx_audio_speed !== undefined && (!Number.isFinite(d.qx_audio_speed) || d.qx_audio_speed < 0.25 || d.qx_audio_speed > 2)) d.qx_audio_speed = undefined;
    if(d.qx_audio_range !== undefined) d.qx_audio_range = qxCleanAudioRange(d.qx_audio_range);
    if(d.qx_search_history !== undefined) d.qx_search_history = qxCleanSearchHistory(d.qx_search_history);
    if(d.qx_search_fav !== undefined) d.qx_search_fav = qxCleanSearchFav(d.qx_search_fav);
    if(d.qx_nav_history !== undefined) d.qx_nav_history = qxCleanNavHistory(d.qx_nav_history);
    if(d.qx_reader_mode !== undefined) d.qx_reader_mode = qxCleanReaderMode(d.qx_reader_mode);
    if(d.studyCollections !== undefined) d.studyCollections = qxCleanStudyCollections(d.studyCollections);
    if(d.flashcards !== undefined) d.flashcards = qxCleanFlashcards(d.flashcards);
    if(d.goal !== undefined) d.goal = qxCleanGoal(d.goal);
    if(d.prayerAlerts !== undefined) d.prayerAlerts = qxCleanAlerts(d.prayerAlerts);
    if(d.reminders !== undefined) d.reminders = qxCleanReminders(d.reminders);
    if(d.tracker !== undefined) d.tracker = qxCleanTracker(d.tracker);
    if(d.hadithBookmarks !== undefined) d.hadithBookmarks = qxCleanHadithBookmarks(d.hadithBookmarks);
    if(d.khatam !== undefined) d.khatam = qxCleanKhatam(d.khatam);
    if(d.tasbih !== undefined) d.tasbih = qxCleanTasbih(d.tasbih);
    if(d.gestures !== undefined) d.gestures = qxCleanGestures(d.gestures);
    if(d.trackerCard !== undefined) d.trackerCard = qxCleanTrackerCardCfg(d.trackerCard);
    if(d.last !== undefined) d.last = qxCleanLast(d.last);
    if(d.loc !== undefined) d.loc = qxCleanLocation(d.loc);
    if(d.appPrefs !== undefined) d.appPrefs = qxCleanAppPrefs(d.appPrefs);
    return parsed;
  }catch(e){
    return null;
  }
}
window.qxSafeParseBackup = qxSafeParseBackup;

window.importUserBackup = importUserBackup;

function importUserBackup(file, onDone, onFail, opts){
  // onFail is called on every path where nothing was restored, so callers awaiting onDone never hang.
  const fail = () => { if(onFail) onFail(); };
  if(!file){ fail(); return; }
  if(file.size > QX_BACKUP_MAX_BYTES){
    showToast("ব্যাকআপ ফাইল অনেক বড় (সর্বোচ্চ ৫ MB)। সঠিক Quranix ব্যাকআপ দিন।");
    fail();
    return;
  }
  let reader;
  try { reader = new FileReader(); }
  catch(e){
    showToast("ব্যাকআপ ফাইল পড়ার ব্যবস্থা চালু করা যায়নি।");
    fail();
    return;
  }
  reader.onload = async () => {
    let backupText;
    try {
      backupText = new TextDecoder("utf-8", {fatal:true}).decode(reader.result);
    } catch(e) {
      showToast("ব্যাকআপ ফাইলের UTF-8 encoding সঠিক নয়।");
      fail();
      return;
    }
    const parsed = qxSafeParseBackup(backupText);
    if(!parsed){
      showToast("ফাইলটি পড়া যায়নি। সঠিক Quranix JSON ব্যাকআপ দিন।");
      fail();
      return;
    }

    // Optional preview: show what will be restored before touching any data.
    if(opts && opts.preview){
      const ok = await window.qxConfirmAsync(qxBackupSummary(parsed, !!opts.undo), {
        title: opts.undo ? "আগের অবস্থায় ফিরবেন?" : "ব্যাকআপ Restore করবেন?",
        okLabel: opts.undo ? "ফিরে যান" : "Restore", danger: true });
      if(!ok){ if(opts.onCancel) opts.onCancel(); else fail(); return; }
    }

    const d = parsed.data;
    const entries = [];
    const add = (key, value) => entries.push([key, value]);

    { const sv = qxSavedFromBackup(d); if(sv) add("saved", sv); }
    if(d.last) add("last", d.last);
    if(d.reading && typeof d.reading === "object") add("reading", d.reading);
    if(d.notes && typeof d.notes === "object" && !Array.isArray(d.notes)) add("notes", d.notes);
    if(d.highlights && typeof d.highlights === "object") add("highlights", d.highlights);
    if(Array.isArray(d.readingHistory)) add("readingHistory", d.readingHistory);
    if(d.qx_last_audio && typeof d.qx_last_audio === "object") add("qx_last_audio", d.qx_last_audio);
    if(Number.isFinite(d.qx_audio_speed)) add("qx_audio_speed", d.qx_audio_speed);
    if(d.qx_audio_range && typeof d.qx_audio_range === "object") add("qx_audio_range", d.qx_audio_range);
    if(Array.isArray(d.qx_search_history)) add("qx_search_history", d.qx_search_history);
    if(Array.isArray(d.qx_search_fav)) add("qx_search_fav", d.qx_search_fav);
    if(Array.isArray(d.qx_nav_history)) add("qx_nav_history", d.qx_nav_history);
    if(typeof d.qx_reader_mode === "string") add("qx_reader_mode", d.qx_reader_mode);
    if(Array.isArray(d.studyCollections)) add("studyCollections", d.studyCollections);
    if(Array.isArray(d.flashcards)) add("flashcards", d.flashcards);
    if(d.qx_reading_typography && typeof d.qx_reading_typography === "object") add("qx_reading_typography", d.qx_reading_typography);
    if(d.goal && Array.isArray(d.goal.readKeys)) add("goal", d.goal);
    if(d.tasbih && d.tasbih.c && typeof d.tasbih.c === "object") add("tasbih", d.tasbih);
    if(d.gestures && typeof d.gestures === "object") add("qxGestures", d.gestures);
    if(d.trackerCard && typeof d.trackerCard === "object") add("quranix_tracker_card_cfg", d.trackerCard);
    if(d.themeId && typeof d.themeId === "string") add("qx_theme", d.themeId);
    if(d.loc && Number.isFinite(d.loc.lat) && Number.isFinite(d.loc.lng) && typeof d.loc.n === "string") add("loc", d.loc);
    if(d.asr === 1 || d.asr === 2) add("asr", d.asr);
    if(d.calcMethod && CALC_METHODS[d.calcMethod]) add("calcMethod", d.calcMethod);
    if(typeof d.tzMode === "string") add("tzMode", d.tzMode);
    if(Number.isFinite(d.dstAdd)) add("dstAdd", d.dstAdd);
    if(d.prayerAlerts && d.prayerAlerts.prayers && typeof d.prayerAlerts.prayers === "object") add("prayerAlerts", d.prayerAlerts);
    if(d.reminders && Array.isArray(d.reminders.items)) add("quranix_reminders", d.reminders);
    if(d.hifzMem && typeof d.hifzMem === "object" && !Array.isArray(d.hifzMem)) add("quranix_hifz_mem", d.hifzMem);
    if(d.hadithMem && typeof d.hadithMem === "object" && !Array.isArray(d.hadithMem)) add("quranix_hadith_mem", d.hadithMem);
    if(d.hadithRead && typeof d.hadithRead === "object" && !Array.isArray(d.hadithRead)) add("quranix_hadith_read", d.hadithRead);
    if(Array.isArray(d.hadithBookmarks)) add("quranix_hadith_bookmarks", d.hadithBookmarks);
    if(d.khatam && typeof d.khatam === "object" && !Array.isArray(d.khatam)) add("quranix_khatam", d.khatam);
    if(d.tracker && typeof d.tracker === "object" && !Array.isArray(d.tracker)) add("quranix_tracker", d.tracker);
    if(d.edition && QX_BACKUP_EDITIONS.includes(d.edition)) add("edition", d.edition);
    if(d.reciter && RECITERS.some(r => r[0] === d.reciter)) add("reciter", d.reciter);
    if(Number.isFinite(d.fs) && d.fs >= 20 && d.fs <= 48) add("fs", d.fs);
    if(d.theme === "dark" || d.theme === "light" || d.theme === "system") add("theme", d.theme);
    if(d.appPrefs && typeof d.appPrefs === "object" && !Array.isArray(d.appPrefs)) add("appPrefs", { ...appPrefs, ...d.appPrefs });
    if(Array.isArray(d.library)) add("qx_library", d.library);
    if(d.libraryBookmarks && typeof d.libraryBookmarks === "object") add("qx_library_bookmarks", d.libraryBookmarks);
    if(d.libraryNotes && typeof d.libraryNotes === "object") add("qx_library_notes", d.libraryNotes);
    if(d.libraryProgress && typeof d.libraryProgress === "object") add("qx_library_progress", d.libraryProgress);
    if(Array.isArray(d.libraryCollections)) add("qx_library_collections", d.libraryCollections);
    if(d.asmaFav && typeof d.asmaFav === "object") add("quranix_asma_fav", d.asmaFav);
    if(d.asmaCount && typeof d.asmaCount === "object") add("quranix_asma_count", d.asmaCount);
    if(d.hadithDisplayOpts && typeof d.hadithDisplayOpts === "object") add("qx_hadith_display_opts", d.hadithDisplayOpts);
    const rp = d.readerPrefs;
    if(rp){
      if(rp.tafsirId !== undefined) add("tafsirId", rp.tafsirId);
      if(typeof rp.tajweed === "boolean") add("quranix_tajweed", rp.tajweed ? "1" : "0");
      if(typeof rp.wordByWord === "boolean") add("quranix_ww", rp.wordByWord ? "1" : "0");
      if(typeof rp.autoPlayNext === "boolean") add("autoPlayNext", rp.autoPlayNext);
      if(typeof rp.fullAudioRepeat === "boolean") add("qx_fa_repeat", rp.fullAudioRepeat ? "1" : "0");
      if(rp.listView) add("qxListView", rp.listView);
      if(rp.tafsirFont !== undefined) add("tfpFont", rp.tafsirFont);
      if(typeof rp.tafsirRoomy === "boolean") add("tfpRoomy", rp.tafsirRoomy);
    }
    if(d.mushafLayout === "indopak15" || d.mushafLayout === "madina15") {
      add("qx_mushaf_layout", d.mushafLayout);
      const maxMushafPage = d.mushafLayout === "madina15" ? 604 : 610;
      if(Number.isInteger(d.mushafPage) && d.mushafPage >= 1 && d.mushafPage <= maxMushafPage) {
        add("qx_mushaf_page", d.mushafPage);
      }
    }
    if([18,24,30,36,48].includes(d.autoScrollSpeed)) add("qx_reader_auto_scroll", {enabled:false,speed:d.autoScrollSpeed});
    if(Number.isInteger(d.docFontSize) && d.docFontSize >= 12 && d.docFontSize <= 32) add("qx_doc_font_size", d.docFontSize);

    const previousValues = new Map();
    // Snapshot every target key before changing anything. If a read fails, do not
    // enter rollback: some keys may not have a known previous value yet.
    try{
      entries.forEach(([key]) => previousValues.set(key, localStorage.getItem(key)));
    }catch(e){
      showToast("ব্যাকআপ রিস্টোরের আগে ডেটা যাচাই করা যায়নি। স্টোরেজ অনুমতি পরীক্ষা করুন।");
      fail();
      return;
    }
    const snapSaved = (opts && opts.noSnapshot) ? false : qxSaveRestoreSnapshot();
    try{
      // Raw keys are plain strings in their own modules, so they must not be JSON-quoted.
      entries.forEach(([key, value]) => localStorage.setItem(key, QX_RAW_BACKUP_KEYS.has(key) ? String(value) : JSON.stringify(value)));
    }catch(e){
      qxClearRestoreSnapshot();
      // All old values are known; remove the partial import, then restore and verify snapshots.
      let rollbackComplete = true;
      entries.forEach(([key]) => {
        try{ localStorage.removeItem(key); }catch(rollbackError){ rollbackComplete = false; }
      });
      previousValues.forEach((value, key) => {
        if(value !== null){
          try{ localStorage.setItem(key, value); }catch(rollbackError){ rollbackComplete = false; }
        }
      });
      previousValues.forEach((value, key) => {
        try{
          if(localStorage.getItem(key) !== value) rollbackComplete = false;
        }catch(rollbackError){ rollbackComplete = false; }
      });
      if(!rollbackComplete){
        window.qxShowAlert("রিস্টোর ব্যর্থ হয়েছে এবং আগের সব ডেটা পুরোপুরি ফিরিয়ে আনা যায়নি। এই ডিভাইসে আর কোনো পরিবর্তন না করে আগে থাকা/ডাউনলোড করা ব্যাকআপ থেকে ডেটা পুনরুদ্ধার করুন।");
      }else if(e && (e.name === "QuotaExceededError" || e.name === "NS_ERROR_DOM_QUOTA_REACHED")){
        window.qxShowAlert("স্টোরেজ পূর্ণ — ব্যাকআপ রিস্টোর করা যায়নি। কিছু ডাটা/অফলাইন প্যাকেজ মুছে আবার চেষ্টা করুন।");
      }else{
        showToast("ব্যাকআপ রিস্টোর করা যায়নি। স্টোরেজ অনুমতি পরীক্ষা করুন।");
      }
      fail();
      return;
    }

    // Update in-memory state only after every storage write has succeeded.
    if(d.hifzMem && window.quranixHifz && typeof window.quranixHifz.setMem === "function") {
      window.quranixHifz.setMem(d.hifzMem);
    }
    { const sv = qxSavedFromBackup(d); if(sv) saved = sv; }
    if(d.last) last = d.last;
    if(d.notes && typeof d.notes === "object" && !Array.isArray(d.notes)) ayahNotes = d.notes;
    if(d.goal && Array.isArray(d.goal.readKeys)) goalData = d.goal;
    if(d.tasbih && d.tasbih.c && typeof d.tasbih.c === "object") ts = d.tasbih;
    if(d.loc && Number.isFinite(d.loc.lat) && Number.isFinite(d.loc.lng) && typeof d.loc.n === "string") loc = d.loc;
    if(d.asr === 1 || d.asr === 2) asrF = d.asr;
    if(d.calcMethod && CALC_METHODS[d.calcMethod]) calcMethodKey = d.calcMethod;
    if(typeof d.tzMode === "string") tzMode = d.tzMode;
    if(Number.isFinite(d.dstAdd)) dstAdd = d.dstAdd;
    if(d.prayerAlerts && d.prayerAlerts.prayers && typeof d.prayerAlerts.prayers === "object") alertCfg = d.prayerAlerts;
    if(d.edition && QX_BACKUP_EDITIONS.includes(d.edition)){
      currentEdition = d.edition;
      const trSel = document.getElementById("transSel");
      if(trSel) trSel.value = currentEdition;
    }
    if(d.reciter && RECITERS.some(r => r[0] === d.reciter)) currentReciter = d.reciter;
    if(Number.isFinite(d.fs) && d.fs >= 20 && d.fs <= 48){
      fs = d.fs;
      document.documentElement.style.setProperty("--qx-fs-ar-base", fs + "px");
    }
    if(d.theme === "dark" || d.theme === "light" || d.theme === "system"){
      window.qxSetDisplayMode(d.theme);
    }
    if(d.gestures && typeof d.gestures === "object") qxGestureApply();
    if(d.themeId && typeof d.themeId === "string" && window.qxThemesReady){
      window.qxThemesReady.then(function(themes){
        const selected=themes.find(function(item){ return item.id===d.themeId; });
        if(selected && !window.qxThemeIsExpired(d.themeId)) window.qxThemeApply(selected,true);
        else {
          const fallback=window.qxThemeFallback() || themes.find(function(item){ return item.id==="default"; }) || themes[0];
          if(fallback) window.qxThemeApply(fallback,true);
        }
      });
    }
    if(d.appPrefs && typeof d.appPrefs === "object" && !Array.isArray(d.appPrefs)){
      appPrefs = { ...appPrefs, ...d.appPrefs };
      applyAppPrefs();
    }

    // A restored backup may change prayer alerts, reminders, location, timezone,
    // or calculation settings. Refresh native schedules now instead of waiting
    // for the next app launch; disabled alerts must also cancel their old IDs.
    const notificationSyncs = [];
    if(typeof window.qxSyncPrayerNotifications === "function") {
      notificationSyncs.push(Promise.resolve().then(() => window.qxSyncPrayerNotifications()));
    }
    if(typeof window.qxSyncReminderNotifications === "function") {
      notificationSyncs.push(Promise.resolve().then(() => window.qxSyncReminderNotifications()));
    }
    const notificationResults = notificationSyncs.length
      ? await Promise.allSettled(notificationSyncs) : [];
    const notificationSyncFailed = notificationResults.some(function(result){
      return result.status !== "fulfilled" || result.value === false;
    });

    if(notificationSyncFailed && window.qxHasNativeNotifications && window.qxHasNativeNotifications()) {
      showToast("ব্যাকআপ রিস্টোর হয়েছে; তবে নোটিফিকেশন সময়সূচি আপডেট হয়নি। অনুমতি/Alarms & reminders সেটিংস পরীক্ষা করুন।");
    } else {
      showToast(snapSaved ? "ব্যাকআপ রিস্টোর হয়েছে! ভুল হলে Backup মেনু থেকে আগের অবস্থায় ফিরতে পারবেন।" : "ব্যাকআপ সফলভাবে রিস্টোর হয়েছে!");
    }
    if(onDone) onDone();
    renderHome();
    // Reader toggles are read once at module load, so reload to apply them.
    if(rp && Object.keys(rp).length) setTimeout(() => location.reload(), 900);
  };
  reader.onerror = () => { showToast("ব্যাকআপ ফাইলটি পড়া যায়নি। আবার চেষ্টা করুন।"); fail(); };
  reader.onabort = () => { showToast("ব্যাকআপ ফাইল পড়া বাতিল হয়েছে। আবার চেষ্টা করুন।"); fail(); };
  try { reader.readAsArrayBuffer(file); }
  catch(e){ showToast("ব্যাকআপ ফাইল পড়া শুরু করা যায়নি। আবার চেষ্টা করুন।"); fail(); }
}

async function resetAllAppData(){
  var _ok = await window.qxConfirmAsync("আপনি কি নিশ্চিত? আপনার বুকমার্ক, নোট, সেটিংস, অফলাইন অডিও ও ডাউনলোড করা কনটেন্ট মুছে যাবে।", { title:"সব ডেটা মুছে ফেলুন", okLabel:"মুছে ফেলুন", danger:true }); if(!_ok) return;
  if(typeof window.qxFullReset !== "function"){
    showToast("রিসেট ফাংশন পাওয়া যায়নি। পেজ রিফ্রেশ করে আবার চেষ্টা করুন।");
    return;
  }
  const resetComplete = await window.qxFullReset();
  if(!resetComplete){
    showToast("সব ডেটা মুছতে পারেনি। অন্য Quranix ট্যাব বন্ধ করে আবার চেষ্টা করুন।");
    return;
  }
  showToast("Quranix-এর সব স্থানীয় ডেটা রিসেট হয়েছে");
  setTimeout(() => location.reload(), 600);
}
// [BACKUP-RESTORE: export, import, reset] end

// Onboarding / User Guide Modal
// [MODAL: Help] start
function openHelpModal(isFirstTime){
  const previousFocus = document.activeElement;
  const overlay = document.createElement("div"); overlay.className = "modal-overlay";
  const content = document.createElement("div"); content.className = "modal-content"; content.setAttribute("role", "dialog"); content.setAttribute("aria-modal", "true"); content.setAttribute("aria-labelledby", "helpDialogTitle"); content.tabIndex = -1;

  const header = document.createElement("div"); header.className = "modal-header";
  const h3 = document.createElement("h3"); h3.id = "helpDialogTitle"; h3.textContent = isFirstTime ? "স্বাগতম Quranix-এ" : "ব্যবহার নির্দেশিকা ও সহায়তা";
  header.appendChild(h3);
  const close = document.createElement("button"); close.className = "close-btn"; close.textContent = "{{close}}"; close.setAttribute("aria-label", "বন্ধ করুন");
  close.onclick = () => {
    appPrefs.onboarded = true;
    lsSet("appPrefs", appPrefs);
    overlay.remove();
  };
  header.appendChild(close);
  content.appendChild(header);

  const steps = [
    ["{{i_quran}}", "কুরআন পাঠ", "সূরা বা পারা বেছে আরবি পাঠ ও বাংলা অনুবাদ পড়ুন। আয়াতের মেনু থেকে কপি, শেয়ার, বুকমার্ক, নোট ও তাফসির ব্যবহার করা যায়।"],
    ["{{menu_book}}", "শব্দার্থ, তাজভিদ ও হিফজ", "কুরআন পাঠের কন্ট্রোল থেকে শব্দে-শব্দে অর্থ, তাজভিদের রং ও হিফজ মোড চালু বা বন্ধ করা যায়।"],
    ["{{volume_up}}", "অডিও ও অফলাইন", "আয়াতের অডিও বোতামে চাপ দিলে তেলাওয়াত শুরু হয়; প্লেয়ার থেকে ক্বারী ও প্লেব্যাক পরিবর্তন করা যায়। ডাউনলোড পেজ থেকে অনুবাদ, তাফসির, অডিও ও হাদিসের প্যাকেজ নামিয়ে অফলাইনে ব্যবহার করুন।"],
    ["{{i_hadith}}", "হাদিস", "হোম পেজ থেকে হাদিসের সংকলন পড়ুন। সমর্থিত হাদিসে বুকমার্ক ও মুখস্থের অগ্রগতি রাখা যায়। কিতাব অফলাইনে পড়তে ডাউনলোড ম্যানেজার ব্যবহার করুন।"],
    ["{{i_mosque}}", "নামাজ ও কিবলা", "নামাজ বিভাগে লোকেশন নির্ধারণ করলে ওয়াক্ত ও কিবলা দেখা যায়। ডিভাইস ও ব্রাউজারের অনুমতি থাকলে নামাজের অ্যালার্টও চালু করা যায়।"],
    ["{{tune}}", "সেটিংস", "সেটিংস থেকে থিম, রং, জেসচার ও অ্যানিমেশন পরিবর্তন করুন। ফন্ট, অনুবাদ, তাফসির ও অডিওর পছন্দ আলাদা পেজে ঠিক করে Done চাপুন; Cancel চাপলে পরিবর্তন বাতিল হবে।"],
    ["{{save}}", "ব্যাকআপ ও রিস্টোর", "নোট, বুকমার্ক ও পাঠের অগ্রগতি JSON ফাইলে ব্যাকআপ করা যায়। ডাউনলোড করা অডিও ও কনটেন্ট এই ব্যাকআপে থাকে না; সেগুলো আলাদা অফলাইন স্টোরেজে সংরক্ষিত থাকে।"],
    ["{{volunteer_activism}}", "সহযোগিতা", "ইচ্ছা হলে সহযোগিতা পেজে bKash, Rocket, Nagad ও Upay-এর নম্বর দেখে সহায়তা করতে পারেন। নম্বর কপি করে নিজের অ্যাপ থেকে পাঠাতে হবে; অ্যাপে কোনো পেমেন্ট গেটওয়ে নেই।"]
  ];

  steps.forEach(([icon, t, desc]) => {
    const box = mk("div", "help-step");
    box.style.cssText = "border:0;background:none;box-shadow:none;border-radius:0;padding:0;margin:0 0 22px";
    box.innerHTML = `<div style="display:flex;align-items:center;gap:10px;color:var(--qx-main-color);font-weight:700"><span style="display:inline-flex;align-items:center;justify-content:center;width:24px;flex:none">${icon}</span><span>${t}</span></div><div style="margin-top:8px;line-height:1.8">${desc}</div>`;
    content.appendChild(box);
  });

  const okBtn = mk("button", "btn-accent", isFirstTime ? "শুরু করুন" : "বুঝেছি");
  okBtn.style.cssText = "width:100%;padding:10px;margin-top:6px";
  okBtn.onclick = () => {
    appPrefs.onboarded = true;
    lsSet("appPrefs", appPrefs);
    overlay.remove();
  };
  content.appendChild(okBtn);

  overlay.appendChild(content);
  overlay.onclick = (e) => {
    if (e.target === overlay) {
      appPrefs.onboarded = true;
      lsSet("appPrefs", appPrefs);
      overlay.remove();
    }
  };
  document.body.appendChild(overlay);
}
// [MODAL: Help] end

// [MODAL: Settings] start
// [SETTINGS-POPUP: font / translation / tafsir / audio in a separate popup] start
/* Settings links and More menu open the same dedicated popup (#gridPopupOverlay).
   Keep one renderer for Font, Translation, Tafsir and Audio settings. */
/* Settings section; optionally use native details/summary for collapsible content. */
function qxAccSection(title, ico, subtitle, collapsible) {
  const sec = mk(collapsible ? "details" : "div", "set-sec qx-settings-card");
  const sum = mk(collapsible ? "summary" : "div", "set-title set-title-static");
  if (ico) sum.appendChild(qxSetIco(ico));
  const copy = mk("span", "qx-settings-card-copy");
  copy.appendChild(mk("b", null, title));
  if (subtitle) copy.appendChild(mk("small", null, subtitle));
  sum.appendChild(copy);
  sec.appendChild(sum);
  return sec;
}

/* Colors and themes + display mode: both More > Tools and Settings open this one popup (a single control) */
function qxBuildAppearancePanel(container) {
  // Display mode is independent of decorative color/theme presets.
  const displayModeSec = qxAccSection("Display mode", "brightness_6", "Light, Dark অথবা ডিভাইসের সেটিং অনুসরণ করুন");
  const displayModeOptions = mk("div", "qx-display-mode-options");
  const displayModeButtons = {};
  [["light","Light"],["dark","Dark"],["system","System"]].forEach(([value,label]) => {
    const button = mk("button", "qx-settings-display-mode", label);
    button.type = "button";
    button.setAttribute("aria-pressed", "false");
    button.onclick = () => {
      window.qxSetDisplayMode(value);
      Object.keys(displayModeButtons).forEach(key => {
        const selected = key === value;
        displayModeButtons[key].classList.toggle("on", selected);
        displayModeButtons[key].setAttribute("aria-pressed", selected ? "true" : "false");
      });
    };
    displayModeButtons[value] = button;
    displayModeOptions.appendChild(button);
  });
  displayModeSec.appendChild(displayModeOptions);
  const syncDisplayMode = () => {
    const selected = window.qxGetDisplayMode();
    Object.keys(displayModeButtons).forEach(key => {
      const active = key === selected;
      displayModeButtons[key].classList.toggle("on", active);
      displayModeButtons[key].setAttribute("aria-pressed", active ? "true" : "false");
    });
  };
  syncDisplayMode();
  container.appendChild(displayModeSec);

  // 1B. Theme selection (local presets + theme catalog)
  const themeSec = qxAccSection("রং ও থিম", "palette", "অ্যাপের রং ও থিম বদলান");
  const themeGrid = mk("div", "qx-settings-theme-grid");
  themeSec.appendChild(themeGrid);
  // All themes come from themes.json; only the currently visible themes are shown here.
  const qxThemeApply = (theme, silent) => window.qxThemeApply(theme, silent);
  function qxRenderThemeCard(theme){
    const card = mk("button", "qx-settings-theme-card"); card.type="button"; card.dataset.themeId=theme.id;
    const preview=mk("span","preview");
    const img=theme.preview || theme.illust;
    if(img){ preview.style.backgroundImage="linear-gradient(rgba(255,255,255,.08),rgba(255,255,255,.08)),url('"+(img.startsWith("http")?img:new URL(img.replace(/^\//,""), document.baseURI).href)+"')"; }
    else if(theme.colors && theme.colors["--qx-home-bg"]) preview.style.backgroundColor=theme.colors["--qx-home-bg"];
    card.appendChild(preview); card.appendChild(mk("span","name",theme.name_bn || theme.name));
    card.appendChild(mk("span","qx-theme-check","{{check_circle:f}}"));
    if(theme.season){
      // Shows "New" until the seasonal theme is chosen; it returns next year.
      const seen = lsGet("qx_theme_seen", {}) || {}, key = window.qxThemeSeasonKey(theme.season);
      if(key && seen[theme.id] !== key) card.appendChild(mk("span","qx-theme-new","নতুন"));
    }
    card.onclick=()=>{ qxThemeApply(theme); const nb = card.querySelector(".qx-theme-new"); if(nb) nb.remove(); }; themeGrid.appendChild(card);
  }
  window.qxThemesReady.then(function(themes){
    const available = themes.filter(function(theme){ return window.qxThemeSeasonActive(theme.season); });
    available.forEach(qxRenderThemeCard);
    const selected = lsGet("qx_theme_config", null);
    if(selected && (!themes.some(function(theme){ return theme.id===selected.id; }) || window.qxThemeIsExpired(selected.id))) qxThemeApply(window.qxThemeFallback(), true);
    else if(selected) qxThemeApply(selected, true);
    else {
      const preset = available.find(function(theme){ return theme.id === lsGet("qx_theme","default"); })
        || available.find(function(theme){ return theme.id === "default"; })
        || available[0];
      if(preset) qxThemeApply(preset, true);
    }
  });
  container.appendChild(themeSec);
}

function qxOpenSettingsPopup(kind) {
  const overlay = document.getElementById("gridPopupOverlay"), box = document.getElementById("gridPopupBox");
  if (!overlay || !box) return;
  const dd = document.getElementById("gridDropdown"), gm = document.getElementById("gridMenu");
  if (dd && dd.classList.contains("open") && gm) gm.click();
  const titles = {
    font: "ফন্ট কাস্টমাইজেশন",
    quran: "কুরআন সেটিংস",
    translation: "অনুবাদ পরিবর্তন",
    tafsir: "তাফসির পরিবর্তন",
    audio: "অডিও পরিবর্তন",
    appearance: "রং ও থিম",
    content: "অনুবাদ, তাফসির ও অডিও"
  };
  const draft = {
    uiSize: appPrefs.uiSize || "small",
    fs: Number.isFinite(Number(fs)) ? Number(fs) : 30,
    bnFs: appPrefs.bnFs || 16,
    arFont: appPrefs.arFont || AR_FONTS[0][0],
    bnFont: appPrefs.bnFont || BN_FONTS[0][0],
    edition: currentEdition || "bn.bengali",
    tafsir: (typeof tafsirId !== "undefined" ? tafsirId : 164),
    reciter: currentReciter || "Saood_ash-Shuraym_128kbps"
  };
  const close = function(){ if (typeof window.closeGridPopup === "function") window.closeGridPopup(); else { overlay.classList.remove("open"); box.innerHTML = ""; } };

  function sizeRow(label, getText, onMinus, onPlus, minusText, plusText) {
    // Slider version - converts A-/A+ buttons to slider control
    const row = mk("div", "set-row qx-size-row");
    row.style.cssText = "flex-direction:column;align-items:stretch;gap:10px;padding:12px 0;";
    const top = mk("div", "set-row-top");
    top.style.cssText = "display:flex;justify-content:space-between;align-items:center;width:100%;";
    const lab = mk("span", "set-label", label);
    const val = mk("small", "qx-size-val", getText());
    val.style.cssText = "min-width:64px;text-align:right;font-weight:700;color:var(--qx-main-color);";
    lab.appendChild(val);
    top.appendChild(lab);
    const isArabic = label.includes("আরবি");
    const min = isArabic ? 20 : 13;
    const max = isArabic ? 52 : 24;
    const step = 1;
    const getCurrent = () => isArabic ? draft.fs : draft.bnFs;
    const control = mk("div", "qx-slider-control");
    control.style.cssText = "display:flex;align-items:center;gap:12px;width:100%;";
    const minus = mk("button", "qx-slider-btn", minusText);
    minus.type = "button";
    minus.style.cssText = "width:40px;height:40px;border-radius:50%;border:1px solid var(--qx-border, rgba(127,127,127,.3));background:var(--qx-card-bg);font-weight:800;flex-shrink:0;";
    minus.setAttribute("aria-label", label + " কমান");
    const slider = document.createElement("input");
    slider.type = "range";
    slider.min = String(min);
    slider.max = String(max);
    slider.step = String(step);
    slider.value = String(getCurrent());
    slider.className = "qx-font-slider";
    slider.setAttribute("aria-label", label);
    slider.style.cssText = "flex:1;height:6px;accent-color:var(--qx-main-color);cursor:pointer;";
    const plus = mk("button", "qx-slider-btn", plusText);
    plus.type = "button";
    plus.style.cssText = "width:40px;height:40px;border-radius:50%;border:1px solid var(--qx-border, rgba(127,127,127,.3));background:var(--qx-card-bg);font-weight:800;flex-shrink:0;";
    plus.setAttribute("aria-label", label + " বাড়ান");
    const updateVal = () => { val.textContent = getText(); };
    minus.onclick = () => { onMinus(); slider.value = String(getCurrent()); updateVal(); slider.dispatchEvent(new Event("input", {bubbles:true})); };
    plus.onclick = () => { onPlus(); slider.value = String(getCurrent()); updateVal(); slider.dispatchEvent(new Event("input", {bubbles:true})); };
    slider.oninput = () => {
      const nv = parseInt(slider.value, 10);
      if (isArabic) draft.fs = nv; else draft.bnFs = nv;
      updateVal();
    };
    control.appendChild(minus);
    control.appendChild(slider);
    control.appendChild(plus);
    row.appendChild(top);
    row.appendChild(control);
    return row;
  }
  function choiceField(label, options, isSelected, onChange) {
    const row = mk("div", "set-row set-choice-row");
    row.appendChild(mk("span", "set-label", label));
    const control = mk("span", "set-choice-control");
    const sel = document.createElement("select");
    sel.className = "set-choice-select";
    sel.setAttribute("aria-label", label);
    options.forEach(([val, lbl]) => {
      const o = document.createElement("option"); o.value = val; o.textContent = lbl;
      if (isSelected(val)) o.selected = true;
      sel.appendChild(o);
    });
    sel.onchange = () => onChange(sel.value);
    control.appendChild(sel);
    control.appendChild(mk("span", "ms", "chevron_right"));
    row.appendChild(control);
    return row;
  }

  box.innerHTML = "";
  box.classList.remove("wide", "wide-fixed");
  const header = mk("div", "pp-header");
  header.appendChild(mk("h3", null, titles[kind] || titles.content));
  const x = mk("button", "pp-close", "{{close}}"); x.type = "button"; x.setAttribute("aria-label", "বন্ধ করুন");
  header.appendChild(x);
  box.appendChild(header);

  const body = mk("div", "settings-body");
  const section = mk("div", "set-sec qx-settings-page-section");
  if (kind === "appearance") {
    qxBuildAppearancePanel(section);
    body.appendChild(section);
    const appearanceActions = mk("div", "qx-settings-page-actions");
    const appearanceClose = mk("button", "switch-btn on", "বন্ধ করুন"); appearanceClose.type = "button"; appearanceClose.onclick = close;
    appearanceActions.appendChild(appearanceClose);
    body.appendChild(appearanceActions);
    box.appendChild(body);
    overlay.classList.add("open");
    return;
  }
  if (kind === "quran") {
    const tafsirPage = !!document.querySelector("#app .qx-tfp");
    if (tafsirPage) {
      const fontLinks = mk("div", "qx-settings-links");
      const fontRow = qxRow("text_fields", "ফন্ট নির্বাচন", "আরবি ও বাংলা ফন্ট", function(){ window.qxOpenSettingsPopup("font"); });
      fontRow.classList.add("qx-settings-card");
      fontLinks.appendChild(fontRow);
      section.appendChild(fontLinks);

      if (window.QX_TAFSIR && typeof window.QX_TAFSIR.appendSettings === "function") {
        window.QX_TAFSIR.appendSettings(section);
      }

      // Screen Wake Lock: keep the screen awake while reading tafsir.
      if (window.qxWakeLock) {
        const wakeSupported = window.qxWakeLock.supported();
        const wakeRow = mk("label", "set-row");
        const wakeLab = mk("span", "set-label", "স্ক্রিন জাগ্রত রাখুন");
        wakeLab.appendChild(mk("small", "qx-g-hint", wakeSupported ? "তাফসির পড়ার সময় স্ক্রিন বন্ধ হওয়া ঠেকায়; ব্যাটারি বেশি খরচ হতে পারে" : "এই ব্রাউজারে স্ক্রিন জাগ্রত রাখার সুবিধা সমর্থিত নয়"));
        const wakeSwitch = document.createElement("input");
        wakeSwitch.type = "checkbox";
        wakeSwitch.className = "set-switch";
        wakeSwitch.checked = window.qxWakeLock.enabled();
        wakeSwitch.disabled = !wakeSupported;
        wakeSwitch.setAttribute("aria-label", "স্ক্রিন জাগ্রত রাখুন");
        wakeSwitch.onchange = async function(){
          const held = await window.qxWakeLock.setEnabled(wakeSwitch.checked);
          if (!wakeSwitch.checked) return;
          const inReader = document.body.classList.contains("reader-active");
          showToast(inReader && !held
            ? "এখন স্ক্রিন জাগিয়ে রাখা যায়নি। ব্যাটারি সেভার বন্ধ করে আবার চেষ্টা করুন।"
            : "পড়ার সময় স্ক্রিন জাগ্রত রাখা হবে");
        };
        wakeRow.appendChild(qxSetIco("wb_sunny"));
        wakeRow.appendChild(wakeLab);
        wakeRow.appendChild(wakeSwitch);
        section.appendChild(wakeRow);
      }
    } else {
      const readingLinks = mk("div", "qx-settings-links");
      [
        qxRow("translate", "অনুবাদ নির্বাচন", "বাংলা ও ইংরেজি অনুবাদ", function(){ window.qxOpenSettingsPopup("translation"); }),
        qxRow("auto_stories", "তাফসির নির্বাচন", "পছন্দের তাফসির বেছে নিন", function(){ window.qxOpenSettingsPopup("tafsir"); }),
        qxRow("text_fields", "ফন্ট নির্বাচন", "আরবি ও বাংলা ফন্ট", function(){ window.qxOpenSettingsPopup("font"); })
      ].forEach(function(row){ row.classList.add("qx-settings-card"); readingLinks.appendChild(row); });
      section.appendChild(readingLinks);

      // Screen Wake Lock: preference can be enabled here and is held only inside a reader.
      if (window.qxWakeLock) {
      const wakeSupported = window.qxWakeLock.supported();
      const wakeRow = mk("label", "set-row");
      const wakeLab = mk("span", "set-label", "স্ক্রিন জাগ্রত রাখুন");
      wakeLab.appendChild(mk("small", "qx-g-hint", wakeSupported ? "কুরআন পড়ার সময় স্ক্রিন বন্ধ হওয়া ঠেকায়; ব্যাটারি বেশি খরচ হতে পারে" : "এই ব্রাউজারে স্ক্রিন জাগ্রত রাখার সুবিধা সমর্থিত নয়"));
      const wakeSwitch = document.createElement("input");
      wakeSwitch.type = "checkbox";
      wakeSwitch.className = "set-switch";
      wakeSwitch.checked = window.qxWakeLock.enabled();
      wakeSwitch.disabled = !wakeSupported;
      wakeSwitch.setAttribute("aria-label", "স্ক্রিন জাগ্রত রাখুন");
      wakeSwitch.onchange = async function(){
        const held = await window.qxWakeLock.setEnabled(wakeSwitch.checked);
        if (!wakeSwitch.checked) return;
        const inReader = document.body.classList.contains("reader-active");
        showToast(inReader && !held
          ? "এখন স্ক্রিন জাগিয়ে রাখা যায়নি। ব্যাটারি সেভার বন্ধ করে আবার চেষ্টা করুন।"
          : "কুরআন পড়ার সময় স্ক্রিন জাগ্রত রাখা হবে");
      };
      wakeRow.appendChild(qxSetIco("wb_sunny"));
      wakeRow.appendChild(wakeLab);
      wakeRow.appendChild(wakeSwitch);
      section.appendChild(wakeRow);
      }
    }
  } else if (kind === "font") {
    section.appendChild(choiceField("অ্যাপের সাইজ", [
      ["lite", "Light (সবচেয়ে বড়)"], ["medium", "Medium"], ["small", "Small"]
    ], val => draft.uiSize === val, val => { draft.uiSize = val; }));
    // Arabic size slider + preview
    section.appendChild(sizeRow("আরবি আকার", () => `${toBn(draft.fs)}px`, () => { draft.fs = Math.max(20, draft.fs - 2); }, () => { draft.fs = Math.min(52, draft.fs + 2); }, "A−", "A+"));
    const arSizePreview = mk("div", "qx-font-preview qx-font-preview-ar");
    arSizePreview.style.cssText = "padding:12px 14px;border-radius:12px;background:var(--qx-card-bg, rgba(127,127,127,.08));margin:0 0 12px;font-size:22px;text-align:right;line-height:1.8;transition:font-size .2s, font-family .2s;border:1px solid var(--qx-border, rgba(127,127,127,.15));";
    arSizePreview.setAttribute("lang","ar"); arSizePreview.setAttribute("dir","rtl");
    arSizePreview.textContent = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ - নমুনা";
    arSizePreview.style.fontSize = draft.fs + "px";
    arSizePreview.style.fontFamily = draft.arFont;
    section.appendChild(arSizePreview);
    // Bangla size slider + preview
    section.appendChild(sizeRow("বাংলা আকার", () => `${toBn(draft.bnFs)}px`, () => { draft.bnFs = Math.max(13, draft.bnFs - 1); }, () => { draft.bnFs = Math.min(24, draft.bnFs + 1); }, "অ−", "অ+"));
    const bnSizePreview = mk("div", "qx-font-preview qx-font-preview-bn");
    bnSizePreview.style.cssText = "padding:12px 14px;border-radius:12px;background:var(--qx-card-bg, rgba(127,127,127,.08));margin:0 0 16px;font-size:16px;line-height:1.7;transition:font-size .2s, font-family .2s;border:1px solid var(--qx-border, rgba(127,127,127,.15));";
    bnSizePreview.textContent = "বিসমিল্লাহির রাহমানির রাহিম - নমুনা লেখা, ফন্ট কেমন দেখাবে";
    bnSizePreview.style.fontSize = draft.bnFs + "px";
    bnSizePreview.style.fontFamily = draft.bnFont;
    section.appendChild(bnSizePreview);
    // Arabic font choice with live preview
    const arFontPreview = mk("div", "qx-font-preview qx-font-preview-ar-choice");
    arFontPreview.style.cssText = "padding:12px 14px;border-radius:12px;background:var(--qx-card-bg, rgba(127,127,127,.08));margin:8px 0 16px;font-size:20px;text-align:right;line-height:1.8;border:1px dashed var(--qx-border, rgba(127,127,127,.2));";
    arFontPreview.setAttribute("lang","ar"); arFontPreview.setAttribute("dir","rtl");
    arFontPreview.textContent = "ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ - ফন্ট প্রিভিউ";
    arFontPreview.style.fontFamily = draft.arFont;
    const arFontRow = choiceField("আরবি ফন্ট", AR_FONTS, val => draft.arFont === val, val => { draft.arFont = val; arFontPreview.style.fontFamily = val; arSizePreview.style.fontFamily = val; });
    section.appendChild(arFontRow);
    section.appendChild(arFontPreview);
    // Bangla font choice with live preview
    const bnFontPreview = mk("div", "qx-font-preview qx-font-preview-bn-choice");
    bnFontPreview.style.cssText = "padding:12px 14px;border-radius:12px;background:var(--qx-card-bg, rgba(127,127,127,.08));margin:8px 0;font-size:16px;line-height:1.6;border:1px dashed var(--qx-border, rgba(127,127,127,.2));";
    bnFontPreview.textContent = "আলহামদুলিল্লাহি রাব্বিল আলামিন - বাংলা ফন্ট প্রিভিউ";
    bnFontPreview.style.fontFamily = draft.bnFont;
    const bnFontRow = choiceField("বাংলা ফন্ট", BN_FONTS, val => draft.bnFont === val, val => { draft.bnFont = val; bnFontPreview.style.fontFamily = val; bnSizePreview.style.fontFamily = val; });
    section.appendChild(bnFontRow);
    section.appendChild(bnFontPreview);
    // Link slider updates to previews
    setTimeout(() => {
      const sliders = section.querySelectorAll("input.qx-font-slider");
      sliders.forEach(slider => {
        slider.addEventListener("input", () => {
          arSizePreview.style.fontSize = draft.fs + "px";
          bnSizePreview.style.fontSize = draft.bnFs + "px";
        });
      });
    }, 0);
  } else {
    if (kind === "translation" || kind === "content") {
      section.appendChild(choiceField("অনুবাদ", [
        ["bn.bengali", "মাওলানা মুহিউদ্দীন খান"],
        ["bn.zakaria", "ড. আবু বকর মুহাম্মাদ যাকারিয়া"],
        ["en.sahih", "English · Saheeh International (Online)"],
        ["en.yusufali", "English · Abdullah Yusuf Ali (Online)"],
        ["en.asad", "English · Muhammad Asad (Online)"],
        ["en.pickthall", "English · Marmaduke Pickthall (Offline)"]
      ], val => draft.edition === val, val => { draft.edition = val; }));
    }
    if (kind === "tafsir" || kind === "content") {
      section.appendChild(choiceField("তাফসির", (typeof TAFSIRS !== "undefined" ? TAFSIRS : []), val => String(draft.tafsir) === String(val), val => { draft.tafsir = val; }));
    }
    if (kind === "audio" || kind === "content") {
      section.appendChild(choiceField("তেলাওয়াতকারী (অডিও)", (typeof RECITERS !== "undefined" ? RECITERS : []), val => String(draft.reciter) === String(val), val => { draft.reciter = val; }));
    }
  }
  body.appendChild(section);
  const settingHints = {
    translation: "কিছু অনুবাদ অনলাইনে লোড হয়; অফলাইনে পড়তে আগে ডাউনলোড করুন।",
    tafsir: "তাফসির অফলাইনে পড়তে সংশ্লিষ্ট প্যাকেজ আগে ডাউনলোড করুন।",
    audio: "অডিও শুনতে ইন্টারনেট সংযোগ অথবা আগে ডাউনলোড করা অডিও লাগবে।"
  };
  if (settingHints[kind]) {
    body.appendChild(mk("p", "qx-g-hint qx-settings-page-hint", settingHints[kind]));
  }

  const actions = mk("div", "qx-settings-page-actions");
  const cancel = mk("button", "switch-btn", kind === "quran" ? "বন্ধ করুন" : "বাতিল"); cancel.type = "button"; cancel.onclick = close;
  const done = mk("button", "switch-btn on", "সম্পন্ন"); done.type = "button";
  done.hidden = kind === "quran";
  done.onclick = () => {
    if (kind === "quran") {
      appPrefs.arFont = draft.arFont;
      fs = draft.fs;
      try { localStorage.setItem("fs", String(fs)); } catch (e) {}
      document.documentElement.style.setProperty("--qx-fs-ar-base", fs + "px");
      lsSet("appPrefs", appPrefs);
      applyAppPrefs();

      if (typeof tafsirId !== "undefined") {
        tafsirId = parseInt(draft.tafsir, 10);
        lsSet("tafsirId", tafsirId);
        const tafsirMini = document.getElementById("gTafsirMini");
        const selectedTafsir = (typeof TAFSIRS !== "undefined" ? TAFSIRS : []).find(x => String(x[0]) === String(draft.tafsir));
        if (tafsirMini && selectedTafsir) tafsirMini.textContent = selectedTafsir[1] + " ›";
      }

      currentReciter = draft.reciter;
      lsSet("reciter", currentReciter);
      try { localStorage.setItem("reciter", JSON.stringify(currentReciter)); } catch (e) {}
      const reciterLabel = document.getElementById("audioReciterLabel");
      if (reciterLabel && typeof getReciterName === "function") reciterLabel.textContent = getReciterName(currentReciter);
      if (typeof currentPlayIdx !== "undefined" && currentPlayIdx >= 0 && typeof audioObj !== "undefined" && !audioObj.paused && typeof playAyahAtIndex === "function") playAyahAtIndex(currentPlayIdx);
      const reciterMini = document.getElementById("gReciterMini");
      if (reciterMini && typeof getReciterName === "function") reciterMini.textContent = getReciterName(currentReciter);
      showToast("কুরআন সেটিংস সংরক্ষণ করা হয়েছে");
    } else if (kind === "font") {
      appPrefs.uiSize = draft.uiSize;
      appPrefs.bnFs = draft.bnFs;
      appPrefs.arFont = draft.arFont;
      appPrefs.bnFont = draft.bnFont;
      fs = draft.fs;
      try { localStorage.setItem("fs", String(fs)); } catch (e) {}
      document.documentElement.style.setProperty("--qx-fs-ar-base", fs + "px");
      lsSet("appPrefs", appPrefs);
      applyAppPrefs();
      showToast("ফন্ট সেটিংস সংরক্ষণ করা হয়েছে");
    } else {
      if (kind === "translation" || kind === "content") {
        currentEdition = draft.edition;
        lsSet("edition", currentEdition);
        const trans = document.getElementById("transSel");
        if (trans) { trans.value = currentEdition; trans.dispatchEvent(new Event("change")); }
      }
      if ((kind === "tafsir" || kind === "content") && typeof tafsirId !== "undefined") {
        tafsirId = parseInt(draft.tafsir, 10);
        lsSet("tafsirId", tafsirId);
        const tafsirMini = document.getElementById("gTafsirMini");
        const selectedTafsir = (typeof TAFSIRS !== "undefined" ? TAFSIRS : []).find(x => String(x[0]) === String(draft.tafsir));
        if (tafsirMini && selectedTafsir) tafsirMini.textContent = selectedTafsir[1] + " ›";
      }
      if (kind === "audio" || kind === "content") {
        currentReciter = draft.reciter;
        lsSet("reciter", currentReciter);
        try { localStorage.setItem("reciter", JSON.stringify(currentReciter)); } catch (e) {}
        const reciterLabel = document.getElementById("audioReciterLabel");
        if (reciterLabel && typeof getReciterName === "function") reciterLabel.textContent = getReciterName(currentReciter);
        if (typeof currentPlayIdx !== "undefined" && currentPlayIdx >= 0 && typeof audioObj !== "undefined" && !audioObj.paused && typeof playAyahAtIndex === "function") playAyahAtIndex(currentPlayIdx);
        const reciterMini = document.getElementById("gReciterMini");
        if (reciterMini && typeof getReciterName === "function") reciterMini.textContent = getReciterName(currentReciter) + " ›";
      }
      const messages = {
        translation: "অনুবাদ সেটিংস সংরক্ষণ করা হয়েছে",
        tafsir: "তাফসির সেটিংস সংরক্ষণ করা হয়েছে",
        audio: "অডিও সেটিংস সংরক্ষণ করা হয়েছে",
        content: "অনুবাদ, তাফসির ও অডিও সেটিংস সংরক্ষণ করা হয়েছে"
      };
      showToast(messages[kind] || messages.content);
    }
    close();
  };
  actions.appendChild(cancel);
  actions.appendChild(done);
  body.appendChild(actions);
  box.appendChild(body);
  overlay.classList.add("open");
}
window.qxOpenSettingsPopup = qxOpenSettingsPopup;
// [SETTINGS-POPUP: font / translation / tafsir / audio in a separate popup] end

function openSettingsModal() {
  const dd = document.getElementById("gridDropdown"), gm = document.getElementById("gridMenu");
  if (!dd) return;
  if(dd._qxSettingsKeydown){ document.removeEventListener("keydown", dd._qxSettingsKeydown); dd._qxSettingsKeydown=null; }
  dd.querySelectorAll(".g-settings-panel").forEach(function(el){ el.remove(); });
  if (!dd.classList.contains("open") && gm) gm.click();
  const content = document.createElement("div"); content.className = "g-settings-panel"; content.setAttribute("role", "group"); content.setAttribute("aria-label", "Settings");

  const header = document.createElement("div"); header.className = "settings-modal-header";
  const sTitle = mk("h3", "settings-modal-title", " সেটিংস");
  const gearSrc = dd.querySelector('[data-popup="settings"] .ms');
  if (gearSrc) sTitle.insertBefore(gearSrc.cloneNode(true), sTitle.firstChild);
  header.appendChild(sTitle);
  const close = document.createElement("button"); close.type = "button"; close.className = "close-btn"; close.textContent = "{{close}}";
  const backToMenu = () => { content.remove(); dd.classList.remove("g-settings-view"); };
  const dismissSettings = () => {
    document.removeEventListener("keydown", onSettingsKeydown);
    backToMenu();
    if (dd.classList.contains("open") && gm) gm.click();
  };
  const onSettingsKeydown = (e) => {
    if (e.key === "Escape") { e.preventDefault(); dismissSettings(); }
  };
  dd._qxSettingsKeydown = onSettingsKeydown;
  close.setAttribute("aria-label", "বন্ধ করুন"); close.onclick = dismissSettings;
  header.appendChild(close);
  content.appendChild(header);

  const body = document.createElement("div"); body.className = "settings-body";

  // Select filled from [value, label] pairs.
  function selectEl(label, options, isSelected, onChange) {
    const sel = document.createElement("select");
    sel.className = "set-select";
    sel.setAttribute("aria-label", label);
    options.forEach(([val, lbl]) => {
      const o = document.createElement("option"); o.value = val; o.textContent = lbl;
      if (isSelected(val)) o.selected = true;
      sel.appendChild(o);
    });
    sel.onchange = () => onChange(sel.value);
    return sel;
  }

  // Settings section builder is shared with the appearance popup (qxAccSection).
  const accSection = qxAccSection;

  // At the top of Settings: font, and translation, tafsir and audio (open separate pages).
  const settingsLinks = mk("div", "qx-settings-links");
  const openSettingsItem = kind => {
    dismissSettings();
    if (typeof window.qxOpenSettingsPopup === "function") window.qxOpenSettingsPopup(kind);
  };
  const fontLink = qxRow("text_fields", "ফন্ট পরিবর্তন", "আরবি ও বাংলা ফন্ট", () => openSettingsItem("font"));
  const audioLink = qxRow("headphones", "অডিও পরিবর্তন", "তেলাওয়াতকারী নির্বাচন", () => openSettingsItem("audio"));
  const tafsirLink = qxRow("menu_book", "তাফসির পরিবর্তন", "তাফসির নির্বাচন", () => openSettingsItem("tafsir"));
  const translationLink = qxRow("translate", "অনুবাদ পরিবর্তন", "কুরআনের অনুবাদ নির্বাচন", () => openSettingsItem("translation"));
  const appearanceLink = qxRow("palette", "রং ও থিম", "থিম ও ডিসপ্লে মোড", () => openSettingsItem("appearance"));
  [fontLink, audioLink, tafsirLink, translationLink, appearanceLink].forEach(function(link){ link.classList.add("qx-settings-card"); });
  settingsLinks.append(fontLink, audioLink, tafsirLink, translationLink, appearanceLink);
  // Exports the local error log so a problem can be reported with details.
  const errLink = qxRow("info", "সমস্যার লগ", "ত্রুটির তথ্য ফাইল হিসেবে সংরক্ষণ করুন", async () => {
    if (!window.qxErrorLog) return;
    if (!window.qxErrorLog.count()) { window.showToast("কোনো ত্রুটি রেকর্ড হয়নি"); return; }
    const res = await window.qxErrorLog.export();
    if (res === "saved") window.showToast("লগ Downloads ফোল্ডারে সংরক্ষিত");
    else if (res === "downloaded") window.showToast("লগ ফাইল ডাউনলোড হয়েছে");
  });
  errLink.classList.add("qx-settings-card");
  settingsLinks.appendChild(errLink);

  // Public privacy policy; open in the same WebView so it works in Android as well as PWA.
  const privacyLink = qxRow("info", "গোপনীয়তা নীতি", "তথ্য, অনুমতি ও Google Drive ব্যবহারের বিবরণ", () => {
    window.location.href = "./privacy.html";
  });
  privacyLink.classList.add("qx-settings-card");
  settingsLinks.appendChild(privacyLink);
  body.appendChild(settingsLinks);


  // 2. Interface language preference (translations are not present in source)
  const langSec = accSection("ভাষা", "language");
  langSec.appendChild(mk("small", "qx-g-hint", "ইংরেজি এখনো উপলব্ধ নয়।"));
  const langSelect = selectEl("Interface language", [["bn","বাংলা"],["en","English"]], val => (lsGet("qx_lang","bn")===val), val=>{
    lsSet("qx_lang",val); document.documentElement.setAttribute("lang",val);
  });
  langSec.appendChild(langSelect);
  langSec.hidden = true; langSec.style.display = "none"; // The language block stays built and will be shown once English is ready
  body.appendChild(langSec);

  // 3. Gesture and animation (small switches at the right; gesture rows come from the QX_GESTURES list)
  const gesSec = accSection("জেসচার ও অ্যানিমেশন", "swipe_right", "জেসচার ও অ্যানিমেশন চালু বা বন্ধ করুন", true);
  QX_GESTURES.forEach(g => {
    const row = mk("label", "set-row");
    const lab = mk("span", "set-label", g.label);
    lab.appendChild(mk("small", "qx-g-hint", g.hint));
    const sw = document.createElement("input");
    sw.type = "checkbox"; sw.className = "set-switch"; sw.checked = qxGestureOn(g.id);
    sw.setAttribute("aria-label", g.label);
    sw.onchange = () => qxGestureSet(g.id, sw.checked);
    row.appendChild(qxSetIco(g.icon)); row.appendChild(lab); row.appendChild(sw);
    gesSec.appendChild(row);
  });
  const motionRow = mk("label", "set-row");
  const motionLab = mk("span", "set-label", "অ্যানিমেশন কম");
  motionLab.appendChild(mk("small", "qx-g-hint", "অ্যানিমেশন কমিয়ে কর্মক্ষমতা ও ব্যাটারি সাশ্রয় করুন"));
  motionRow.appendChild(qxSetIco("animation"));
  motionRow.appendChild(motionLab);
  const motionToggle = document.createElement("input");
  motionToggle.type = "checkbox"; motionToggle.className = "set-switch"; motionToggle.checked = !!appPrefs.reducedMotion;
  motionToggle.setAttribute("aria-label", "অ্যানিমেশন কম");
  motionToggle.onchange = () => { appPrefs.reducedMotion = motionToggle.checked; lsSet("appPrefs", appPrefs); applyAppPrefs(); };
  motionRow.appendChild(motionToggle);
  gesSec.appendChild(motionRow);
  body.appendChild(gesSec);

  content.appendChild(body);
  dd.classList.add("g-settings-view");
  dd.appendChild(content);
  dd.scrollTop = 0;
  document.addEventListener("keydown", onSettingsKeydown);
}
// [MODAL: Settings] end

// [PRAYER-ALERT-CHECK (+ 5s timer)] start
function checkPrayerAlerts(){
  if (!alertCfg.enabled) return;
  const n = new Date(), t = calcDay(n, loc.lat, loc.lng, asrF);
  for (const [pk, pl] of PRAYERS) {
    if (pk === "sunrise" || !alertCfg.prayers[pk] || !t[pk]) continue;
    const diff = n.getTime() - t[pk].getTime();
    if (diff >= 0 && diff < 60000) triggerPrayerAlert(pk, pl, fmtTime(t[pk]));
  }
}
setInterval(checkPrayerAlerts, 5000);
// [PRAYER-ALERT-CHECK (+ 5s timer)] end

// [APP-INIT (restore view/nav)] start
(async function init(){
  qxRestoreView();
  qxRestoreNav();
  qxNavHighlight(mode);
  renderTabs();
  msg("লোড হচ্ছে…");
  try {
    surahs = await loadSurahList();
    initQuickJump();
    renderHome();
    if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications();
    if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications();
    qxHandleLaunchAction() || qxHandleSurahLink() || qxHandleShareTarget();
    window.qxNativeShortcutReady = true;
    if (!appPrefs.onboarded) {
      setTimeout(() => openHelpModal(true), 400);
    }
  } catch(e) { msg("সূরার তালিকা লোড করা যায়নি। ইন্টারনেট চেক করুন।"); }
})();
// [APP-INIT (restore view/nav)] end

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

// Android launcher shortcuts reuse the same allowlisted routes as PWA shortcuts.
window.addEventListener("qxNativeShortcut", function(event){
  let payload = event && event.detail;
  if (typeof payload === "string") {
    try { payload = JSON.parse(payload); } catch(e){ payload = null; }
  }
  const action = payload && payload.action;
  if (!action || !Object.prototype.hasOwnProperty.call(QX_LAUNCH_ACTIONS, action)) return;
  try {
    const url = new URL(location.href);
    url.searchParams.set("action", action);
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
    qxHandleLaunchAction();
  } catch(e){ console.error("Quranix Android shortcut failed:", e); }
});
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

// [PWA-FILE-HANDLING: PDF, EPUB, audio, TXT and MD files opened with the installed app (launchQueue) or the file picker] start
/* With manifest.json file_handlers, "Open with -> Quranix" on a PDF, EPUB, TXT, MD or audio file on a computer
   delivers the file here. The file stays on the device; it is neither uploaded nor saved automatically.
   Without launchQueue (for example on a phone), window.qxPickDocFile() can pick and open a file.
   - Audio: opens in the standard player (does not auto-play; the user presses play).
   - PDF, TXT, MD: js/doqx.js is lazy-loaded first (window.QXDoc.open({file, handle, kind})).
     If doqx.js fails to load or is missing, the standard viewer is used: PDF in the browser's own viewer,
     TXT and MD as plain read-only text (HTML is not executed).
   - The file type is detected from the extension first; the MIME type is checked only when there is no extension.
   - The file handle is passed to doqx.js for a future Save; nothing is written here.
   - If several files arrive together, only the first is opened.
   - When the file is closed, the blob link is revoked. */
(function(){
  var QX_DOC_LOADER = { src: "js/doqx.js", promise: null };
  var QX_DOC_MAX_TEXT = 5 * 1024 * 1024;

  function fileKind(file){
    const name = String(file.name || "");
    const type = String(file.type || "").toLowerCase();
    if (/\.pdf$/i.test(name)) return "pdf";
    if (/\.epub$/i.test(name)) return "epub";
    if (/\.(mp3|m4a|aac|ogg|oga|wav|flac|weba)$/i.test(name)) return "audio";
    if (/\.txt$/i.test(name)) return "txt";
    if (/\.(md|markdown)$/i.test(name)) return "md";
    if (/\.[^.\/\\]+$/.test(name)) return "";
    if (type === "application/pdf") return "pdf";
    if (type === "application/epub+zip" || type === "application/epub" || type.indexOf("epub")>=0) return "epub";
    if (type.indexOf("audio/") === 0) return "audio";
    if (type === "text/plain") return "txt";
    if (type === "text/markdown") return "md";
    return "";
  }

  window.qxFileKind = fileKind;

  function toastMsg(text){ if (typeof showToast === "function") showToast(text); }

  function loadScriptOnce(src){
    return new Promise(function(resolve, reject){
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = function(){ resolve(); };
      script.onerror = function(){ script.remove(); reject(new Error("script load failed: " + src)); };
      document.head.appendChild(script);
    });
  }

  // doqx.js loads only once. If it fails, the next call can try again.
  window.qxLoadDocs = function(){
    if (window.QXDoc && typeof window.QXDoc.open === "function") return Promise.resolve(window.QXDoc);
    if (!QX_DOC_LOADER.promise) {
      QX_DOC_LOADER.promise = loadScriptOnce(QX_DOC_LOADER.src).then(function(){
        if (!window.QXDoc || typeof window.QXDoc.open !== "function") throw new Error("QXDoc missing after load");
        return window.QXDoc;
      }).catch(function(err){
        QX_DOC_LOADER.promise = null;
        throw err;
      });
    }
    return QX_DOC_LOADER.promise;
  };

  function openFileViewer(file, kind){
    const isBlob = kind === "pdf" || kind === "audio";
    const url = isBlob ? URL.createObjectURL(file) : "";
    const overlay = mk("div", "modal-overlay");
    const content = mk("div", "modal-content");
    content.setAttribute("role", "dialog");
    content.setAttribute("aria-modal", "true");
    content.tabIndex = -1;
    if (kind !== "audio") content.style.cssText = "width:min(960px,96vw);max-width:96vw";

    const fallbackNames = { pdf: "PDF ফাইল", audio: "অডিও ফাইল", txt: "টেক্সট ফাইল", md: "Markdown ফাইল" };
    const header = mk("div", "modal-header");
    const title = mk("h3", "", file.name || fallbackNames[kind]);
    header.appendChild(title);
    const close = mk("button", "close-btn", "{{close}}");
    close.type = "button";
    close.setAttribute("aria-label", "বন্ধ করুন");
    close.onclick = function(){ overlay.remove(); };
    header.appendChild(close);
    content.appendChild(header);

    if (kind === "pdf") {
      const frame = document.createElement("iframe");
      frame.src = url;
      frame.title = file.name || fallbackNames.pdf;
      frame.style.cssText = "width:100%;height:72vh;border:0;border-radius:8px";
      content.appendChild(frame);
    } else if (kind === "audio") {
      const audio = document.createElement("audio");
      audio.src = url;
      audio.controls = true;
      audio.preload = "metadata";
      audio.style.cssText = "width:100%;margin-top:8px";
      content.appendChild(audio);
    } else {
      // TXT and MD: plain read-only text (textContent), never executed as HTML.
      const pre = document.createElement("pre");
      pre.style.cssText = "white-space:pre-wrap;word-break:break-word;max-height:72vh;overflow:auto;margin:8px 0 0;font:inherit";
      if (file.size > QX_DOC_MAX_TEXT) {
        pre.textContent = "ফাইলটি অনেক বড় (৫ MB-এর বেশি), তাই দেখানো যাচ্ছে না।";
      } else {
        pre.textContent = "লোড হচ্ছে…";
        file.text().then(function(text){ pre.textContent = text; }).catch(function(){ pre.textContent = "ফাইলটি পড়া যায়নি।"; });
      }
      content.appendChild(pre);
    }

    overlay.appendChild(content);
    overlay.onclick = function(e){ if (e.target === overlay) overlay.remove(); };
    document.body.appendChild(overlay);

    // When the file closes (button, outside tap or Back), the blob link is revoked to free memory.
    const watcher = new MutationObserver(function(){
      if (!overlay.isConnected) { if (url) URL.revokeObjectURL(url); watcher.disconnect(); }
    });
    watcher.observe(document.body, { childList: true });
    content.focus();
  }

  // Detects the file type and routes it to the right viewer. Returns true if opened, false if unsupported.
  function openDocFile(file, handle, extra){
    const kind = fileKind(file);
    if (!kind) {
      toastMsg("এই ধরনের ফাইল খোলা যাবে না। সমর্থিত: PDF, EPUB, TXT, MD ও অডিও।");
      return Promise.resolve(false);
    }
    if (kind === "audio") { openFileViewer(file, kind); return Promise.resolve(true); }
    if (kind === "epub" && typeof window.qxOpenEpubFile === "function") {
      window.qxOpenEpubFile(file);
      return Promise.resolve(true);
    }
    return window.qxLoadDocs().then(function(doc){
      return doc.open({ file: file, handle: handle || null, kind: kind, library: (extra && extra.library) || null });
    }).then(function(){
      return true;
    }).catch(function(err){
      console.warn("Quranix doqx.js unavailable, using basic viewer:", err);
      if (kind === "epub") {
        toastMsg("EPUB খোলা গেল না: ডক ভিউয়ার লোড হয়নি।");
        return false;
      }
      openFileViewer(file, kind);
      return true;
    });
  }
  window.qxOpenDocFile = openDocFile;

  window.addEventListener("qxNativeFileOpen", function(event){
    let payload = event && event.detail;
    if (typeof payload === "string") {
      try { payload = JSON.parse(payload); } catch(e){ payload = null; }
    }
    if (!payload || typeof payload.uri !== "string") return;
    const cap = window.Capacitor;
    if (!cap || typeof cap.convertFileSrc !== "function") {
      toastMsg("শেয়ার করা ফাইলটি খোলা যায়নি।");
      return;
    }
    fetch(cap.convertFileSrc(payload.uri)).then(function(response){
      if (!response.ok) throw new Error("ফাইল পড়া যায়নি");
      return response.blob();
    }).then(function(blob){
      const file = new File([blob], payload.name || "shared-file", {
        type: payload.type || blob.type || "application/octet-stream",
        lastModified: Date.now()
      });
      const isBackup = /\.json$/i.test(file.name) ||
        /^(application\/json|text\/json)$/i.test(file.type);
      if (isBackup) {
        if (typeof window.importUserBackup !== "function" || typeof window.qxShowConfirm !== "function") {
          toastMsg("ব্যাকআপ ফাইলটি পাওয়া গেছে, কিন্তু Restore dialog প্রস্তুত নয়। অ্যাপের Backup থেকে Restore ব্যবহার করুন।");
          return false;
        }
        window.qxShowConfirm(
          "এই JSON ফাইলটি Quranix backup হিসেবে যাচাই করে Restore করা হবে। ব্যাকআপে থাকা সংশ্লিষ্ট ডেটা বর্তমান ডেটার জায়গায় বসতে পারে। Restore-এর আগে বর্তমান ডেটার আলাদা Backup রাখুন।",
          function(){ window.importUserBackup(file); },
          null,
          { title:"ব্যাকআপ Restore করবেন?", okLabel:"Restore", danger:true }
        );
        return true;
      }
      return window.qxOpenDocFile(file, null);
    }).catch(function(error){
      console.warn("Quranix Android file open failed", error);
      toastMsg("শেয়ার করা ফাইলটি খোলা যায়নি।");
    });
  });
  window.qxNativeFileOpenReady = true;

  function pickWithInput(){
    return new Promise(function(resolve){
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".pdf,.epub,.txt,.md,.markdown,.mp3,.m4a,.aac,.ogg,.oga,.wav,.flac,.weba,audio/*";
      input.style.display = "none";
      function done(){ input.remove(); }
      input.addEventListener("change", function(){
        const file = input.files && input.files[0];
        done();
        if (!file) { resolve(false); return; }
        window.qxOpenDocFile(file, null).then(resolve);
      });
      input.addEventListener("cancel", function(){ done(); resolve(false); });
      document.body.appendChild(input);
      input.click();
    });
  }

  // File pick on user action. When a handle is available (Chromium) it is later used for Save.
  window.qxPickDocFile = function(){
    if (typeof window.showOpenFilePicker !== "function") return pickWithInput();
    return window.showOpenFilePicker({
      multiple: false,
      types: [{
        description: "ডকুমেন্ট ও অডিও",
        accept: {
          "application/pdf": [".pdf"],
          "application/epub+zip": [".epub"],
          "text/plain": [".txt"],
          "text/markdown": [".md", ".markdown"],
          "audio/*": [".mp3", ".m4a", ".aac", ".ogg", ".oga", ".wav", ".flac", ".weba"]
        }
      }]
    }).then(function(handles){
      const handle = handles[0];
      return handle.getFile().then(function(file){ return window.qxOpenDocFile(file, handle); });
    }).catch(function(err){
      if (err && err.name === "AbortError") return false;
      console.warn("Quranix file picker failed, using input fallback:", err);
      return pickWithInput();
    });
  };

  if ("launchQueue" in window && typeof window.launchQueue.setConsumer === "function") {
    window.launchQueue.setConsumer(async function(launchParams){
      if (!launchParams || !launchParams.files || !launchParams.files.length) return;
      try {
        const handle = launchParams.files[0];
        const file = await handle.getFile();
        const opened = await window.qxOpenDocFile(file, handle);
        if (opened && launchParams.files.length > 1) toastMsg("একাধিক ফাইল থেকে শুধু প্রথমটি খোলা হয়েছে।");
      } catch(e){
        console.error("Quranix file handling failed:", e);
        toastMsg("ফাইলটি খোলা যায়নি।");
      }
    });
  }
})();
// [PWA-FILE-HANDLING: PDF, audio, TXT and MD files opened with the installed app (launchQueue) or the file picker] end


/* ===========================================================================
 * END OF FILE - apps.js
 * ===========================================================================
 */
