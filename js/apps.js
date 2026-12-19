/* App features: settings, backup/restore, PWA hooks, prayer, dua, tasbih, ramadan, tracker and other pages.
 * Loaded after js/core.js; only js/mushaf.js loads later. Edit rules: see README.md. */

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
      const prayerTabs = ["learn", "times", "qibla"];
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





// [LIBRARY: IndexedDB + Metadata + Readers + Notes + Collections + FullTextSearch + Stats] start
(function(){
  var LIB_KEY = "qx_library";
  var BM_KEY = "qx_library_bookmarks";
  var NOTE_KEY = "qx_library_notes";
  var PROG_KEY = "qx_library_progress";
  var COL_KEY = "qx_library_collections";
  var DB_NAME = "quranix_library";
  var DB_STORE = "files";
  var DB_VER = 1;

  function lsGetLib(k, def){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):def; }catch(e){ return def; } }
  function lsSetLib(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  function uid(){ return Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,9); }
  function fmtSize(b){ if(!b && b!==0) return ""; if(b<1024) return b+" B"; if(b<1024*1024) return (b/1024).toFixed(1)+" KB"; return (b/1024/1024).toFixed(1)+" MB"; }
  function kindLabel(k){ return {pdf:"PDF", txt:"TXT", md:"Markdown", epub:"EPUB", audio:"Audio"}[k]||k||"ফাইল"; }
  function kindIcon(k){ return {pdf:"picture_as_pdf", txt:"article", md:"markdown", epub:"menu_book", audio:"headphones"}[k]||"description"; }
  function libList(){ return lsGetLib(LIB_KEY, []); }
  function libSave(list){ lsSetLib(LIB_KEY, list); }
  function colList(){ return lsGetLib(COL_KEY, []); }
  function colSave(list){ lsSetLib(COL_KEY, list); }

  function openDB(){
    return new Promise(function(res, rej){
      var req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = function(e){ var db=e.target.result; if(!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE); };
      req.onsuccess = function(e){ res(e.target.result); };
      req.onerror = function(e){ rej(e.target.error); };
    });
  }
  function idbPut(id, blob){
    return openDB().then(function(db){
      return new Promise(function(res, rej){
        var tx=db.transaction(DB_STORE,"readwrite"); tx.objectStore(DB_STORE).put(blob, id);
        tx.oncomplete=function(){ try{db.close();}catch(e){} res(); }; tx.onerror=function(){ rej(tx.error); };
      });
    });
  }
  function idbGet(id){
    return openDB().then(function(db){
      return new Promise(function(res, rej){
        var tx=db.transaction(DB_STORE,"readonly"); var req=tx.objectStore(DB_STORE).get(id);
        req.onsuccess=function(){ try{db.close();}catch(e){} res(req.result||null); };
        req.onerror=function(){ rej(req.error); };
      });
    });
  }
  function idbDel(id){
    return openDB().then(function(db){
      return new Promise(function(res, rej){
        var tx=db.transaction(DB_STORE,"readwrite"); tx.objectStore(DB_STORE).delete(id);
        tx.oncomplete=function(){ try{db.close();}catch(e){} res(); }; tx.onerror=function(){ rej(tx.error); };
      });
    });
  }

  function progMap(){ return lsGetLib(PROG_KEY, {}); }
  function progSave(m){ lsSetLib(PROG_KEY, m); }
  function updateProgress(id, pct, extra){
    var list=libList(); var f=list.find(function(x){return x.id===id;}); if(!f) return;
    f.progress=Math.max(0, Math.min(100, pct|0)); f.lastReadAt=Date.now();
    if(extra){ if(typeof extra.scrollTop!=="undefined") f.scrollTop=extra.scrollTop; if(extra.total) f.totalChars=extra.total; if(typeof extra.chapterIndex!=="undefined") f.chapterIndex=extra.chapterIndex; if(typeof extra.page!=="undefined") f.page=extra.page; }
    libSave(list);
    var pm=progMap(); pm[id]={pct:f.progress, at:Date.now(), scrollTop: extra&&extra.scrollTop||0}; progSave(pm);
  }
  function bmMap(){ return lsGetLib(BM_KEY, {}); }
  function bmSave(m){ lsSetLib(BM_KEY, m); }
  function addBookmark(fileId, pos, label){
    var m=bmMap(); if(!m[fileId]) m[fileId]=[];
    m[fileId].push({id:uid(), pos:pos, label:label||"বুকমার্ক", at:Date.now()});
    bmSave(m); return m[fileId];
  }
  function noteMap(){ return lsGetLib(NOTE_KEY, {}); }
  function noteSave(m){ lsSetLib(NOTE_KEY, m); }
  function addNote(fileId, pos, text, snippet, chapterIndex){
    if(!text || !text.trim()) return null;
    var m=noteMap(); if(!m[fileId]) m[fileId]=[];
    var note={id:uid(), pos:pos||0, text:text.trim(), snippet:(snippet||"").slice(0,200), chapterIndex: typeof chapterIndex==="number"?chapterIndex:null, at:Date.now()};
    m[fileId].push(note); noteSave(m); return note;
  }
  function delNote(fileId, noteId){ var m=noteMap(); if(!m[fileId]) return; m[fileId]=m[fileId].filter(function(x){return x.id!==noteId;}); noteSave(m); }
  // Hands one Library file's reading position, bookmarks and notes to the doqx.js viewer (PDF, TXT, MD).
  function makeDocAdapter(meta){
    var id=meta.id;
    return {
      restore: function(){ var f=libList().find(function(x){return x.id===id;})||{}; return {scrollTop:f.scrollTop||0, page:f.page||0}; },
      saveProgress: function(pct, extra){ updateProgress(id, pct, extra); },
      bookmarks: function(){ return bmMap()[id]||[]; },
      addBookmark: function(pos, label){ addBookmark(id, pos, label); },
      removeBookmark: function(bmId){ var m=bmMap(); m[id]=(m[id]||[]).filter(function(x){return x.id!==bmId;}); bmSave(m); },
      notes: function(){ return noteMap()[id]||[]; },
      addNote: function(pos, text, snippet){ return addNote(id, pos, text, snippet); },
      removeNote: function(noteId){ delNote(id, noteId); }
    };
  }
  function createCollection(name){ if(!name || !name.trim()) return null; var list=colList(); var col={id:uid(), name:name.trim(), fileIds:[], createdAt:Date.now()}; list.unshift(col); colSave(list); return col; }
  function renameCollection(id, newName){ var list=colList(); var c=list.find(function(x){return x.id===id;}); if(!c) return; c.name=newName.trim(); colSave(list); }
  function deleteCollection(id){ var list=colList().filter(function(x){return x.id!==id;}); colSave(list); }
  function addToCollection(colId, fileId){ var list=colList(); var c=list.find(function(x){return x.id===colId;}); if(!c) return; if(c.fileIds.indexOf(fileId)===-1) c.fileIds.push(fileId); colSave(list); }
  function toggleInCollection(colId, fileId){ var list=colList(); var c=list.find(function(x){return x.id===colId;}); if(!c) return false; var idx=c.fileIds.indexOf(fileId); if(idx>=0){ c.fileIds.splice(idx,1); colSave(list); return false; } else { c.fileIds.push(fileId); colSave(list); return true; } }
  function getCollectionsForFile(fileId){ return colList().filter(function(c){return c.fileIds.indexOf(fileId)>=0;}); }

  function addFile(file, kind){
    if(!file) return Promise.resolve(null);
    var list=libList(); var exist=list.find(function(x){return x.name===file.name && x.size===file.size;});
    var id=exist?exist.id:uid();
    var meta={ id:id, name:file.name||"অজানা ফাইল", kind:kind||detectKind(file), size:file.size||0, addedAt: exist?exist.addedAt:Date.now(), lastReadAt:Date.now(), progress: exist?exist.progress:0, scrollTop: exist?exist.scrollTop:0, totalChars:0 };
    if(!exist) list.unshift(meta); else { meta.progress=exist.progress; meta.scrollTop=exist.scrollTop; Object.assign(exist, meta); }
    libSave(list); return idbPut(id, file).then(function(){ return meta; }).catch(function(){ return meta; });
  }
  function detectKind(file){
    var n=(file.name||"").toLowerCase();
    if(/\.pdf$/.test(n)) return "pdf"; if(/\.epub$/.test(n)) return "epub"; if(/\.md$/.test(n)||/\.markdown$/.test(n)) return "md"; if(/\.txt$/.test(n)) return "txt"; if(/\.(mp3|m4a|aac|ogg|oga|wav|flac|weba)$/.test(n)) return "audio";
    var tt=(file.type||"").toLowerCase(); if(tt.indexOf("pdf")>=0) return "pdf"; if(tt.indexOf("epub")>=0) return "epub"; if(tt.indexOf("markdown")>=0) return "md"; if(tt.indexOf("audio")>=0) return "audio"; return "txt";
  }
  window.qxLibraryAddFile = addFile; window.qxLibraryDetectKind = detectKind;

  // ZIP / EPUB
  function findEOCD(buf){ var view=new DataView(buf); var max=Math.max(0, buf.byteLength-65557); for(var i=buf.byteLength-22; i>=max; i--){ if(view.getUint32(i,true)===0x06054b50){ return i; } } return -1; }
  async function inflateRaw(data, method){ if(method===0) return data; if(method!==8) throw new Error("unsupported compression "+method); if(typeof DecompressionStream!=="undefined"){ try{ var ds=new DecompressionStream("deflate-raw"); var blob=new Blob([data]); var stream=blob.stream().pipeThrough(ds); var ab=await new Response(stream).arrayBuffer(); return new Uint8Array(ab); }catch(e){ try{ var ds2=new DecompressionStream("deflate"); var blob2=new Blob([data]); var stream2=blob2.stream().pipeThrough(ds2); var ab2=await new Response(stream2).arrayBuffer(); return new Uint8Array(ab2); }catch(e2){ throw e2; } } } throw new Error("DecompressionStream not supported"); }
  async function unzipEpub(arrayBuffer){ var eocdPos=findEOCD(arrayBuffer); if(eocdPos<0) throw new Error("ZIP EOCD not found"); var view=new DataView(arrayBuffer); var cdCount=view.getUint16(eocdPos+10,true); var cdOffset=view.getUint32(eocdPos+16,true); var files=[]; var offset=cdOffset; var dec=new TextDecoder(); for(var i=0;i<cdCount;i++){ if(view.getUint32(offset,true)!==0x02014b50) break; var method=view.getUint16(offset+10,true); var compSize=view.getUint32(offset+20,true); var nameLen=view.getUint16(offset+28,true); var extraLen=view.getUint16(offset+30,true); var commentLen=view.getUint16(offset+32,true); var localOff=view.getUint32(offset+42,true); var nameBytes=new Uint8Array(arrayBuffer, offset+46, nameLen); var name=dec.decode(nameBytes); files.push({name:name, method:method, compSize:compSize, localOff:localOff}); offset+=46+nameLen+extraLen+commentLen; } var map=new Map(); for(var f of files){ if(f.name.endsWith("/")) continue; var lView=new DataView(arrayBuffer, f.localOff); if(lView.getUint32(0,true)!==0x04034b50) continue; var lNameLen=lView.getUint16(26,true); var lExtraLen=lView.getUint16(28,true); var dataOff=f.localOff+30+lNameLen+lExtraLen; var comp=new Uint8Array(arrayBuffer, dataOff, f.compSize); var decData; try{ decData=await inflateRaw(comp, f.method); }catch(e){ continue; } map.set(f.name, decData); } return map; }
  function resolvePath(base, rel){ if(!rel) return base; if(rel.startsWith("/")) return rel.slice(1); var b=base.split("/"); b.pop(); var parts=rel.split("/"); for(var p of parts){ if(p==="."||p==="") continue; if(p==="..") b.pop(); else b.push(p); } return b.join("/"); }
  async function parseEpub(arrayBuffer){ var zip=await unzipEpub(arrayBuffer); var dec=new TextDecoder(); var containerData=zip.get("META-INF/container.xml"); if(!containerData) throw new Error("container.xml missing"); var containerText=dec.decode(containerData); var parser=new DOMParser(); var cDoc=parser.parseFromString(containerText, "application/xml"); var rootfile=cDoc.querySelector("rootfile"); var opfPath=rootfile?rootfile.getAttribute("full-path"):"OEBPS/content.opf"; var opfData=zip.get(opfPath); if(!opfData){ for(var k of zip.keys()){ if(k.endsWith(".opf")){ opfPath=k; opfData=zip.get(k); break; } } } if(!opfData) throw new Error("OPF not found"); var opfText=dec.decode(opfData); var opfDoc=parser.parseFromString(opfText, "application/xml"); var titleEl=opfDoc.querySelector("metadata title"); var title=titleEl?titleEl.textContent.trim():"EPUB বই"; var authorEl=opfDoc.querySelector("metadata creator"); var author=authorEl?authorEl.textContent.trim():""; var manifest={}; opfDoc.querySelectorAll("manifest item").forEach(function(it){ manifest[it.getAttribute("id")]={href:it.getAttribute("href")}; }); var spine=[]; opfDoc.querySelectorAll("spine itemref").forEach(function(ir){ var id=ir.getAttribute("idref"); if(manifest[id]) spine.push(manifest[id].href); }); var opfDir=opfPath.split("/").slice(0,-1).join("/"); var chapters=[]; var imageMap={}; for(var [p, data] of zip.entries()){ if(/\.(jpg|jpeg|png|gif|webp|svg)$/i.test(p)){ var blob=new Blob([data], {type: /\.svg/.test(p)?"image/svg+xml":"image/"+p.split(".").pop()}); var url=URL.createObjectURL(blob); imageMap[p]=url; imageMap[p.split("/").pop()]=url; } } for(var href of spine){ var fullPath=opfDir?resolvePath(opfDir+"/x", href):href; var data=zip.get(fullPath)||zip.get(href)||zip.get(opfDir+"/"+href); if(!data){ for(var [kp, vd] of zip.entries()){ if(kp.endsWith(href)){ data=vd; fullPath=kp; break; } } } if(!data) continue; var html=dec.decode(data); html=html.replace(/src=["']([^"']+)["']/g, function(m, src){ var res=resolvePath(fullPath, src); var u=imageMap[res]||imageMap[src]||imageMap[src.split("/").pop()]; return u? 'src="'+u+'"' : m; }); chapters.push({href:href, fullPath:fullPath, html:html}); } return {title:title, author:author, chapters:chapters}; }

  function ensureApp(){ return document.getElementById("app"); }
  function mdToHtml(md){ if(!md) return ""; var esc=function(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }; var lines=md.split(/\r?\n/); var html=""; var inList=false; var inCode=false; var codeBuf=""; for(var i=0;i<lines.length;i++){ var line=lines[i]; if(/^```/.test(line)){ if(inCode){ html+="<pre><code>"+esc(codeBuf)+"</code></pre>"; codeBuf=""; inCode=false; } else { inCode=true; } continue; } if(inCode){ codeBuf+=line+"\n"; continue; } if(/^#{1,6}\s/.test(line)){ var m=line.match(/^(#{1,6})\s(.*)$/); var lvl=m[1].length; html+="<h"+lvl+">"+esc(m[2])+"</h"+lvl+">"; continue; } if(/^>\s/.test(line)){ html+="<blockquote>"+esc(line.replace(/^>\s?/,""))+"</blockquote>"; continue; } if(/^\s*[-*+]\s/.test(line)){ if(!inList){ html+="<ul>"; inList="ul"; } html+="<li>"+line.replace(/^\s*[-*+]\s/,"")+"</li>"; continue; } if(/^\s*\d+\.\s/.test(line)){ if(inList!=="ol"){ if(inList) html+="</"+inList+">"; html+="<ol>"; inList="ol"; } html+="<li>"+line.replace(/^\s*\d+\.\s/,"")+"</li>"; continue; } if(inList){ html+="</"+inList+">"; inList=false; } if(!line.trim()){ html+="<br>"; continue; } html+="<p>"+line+"</p>"; } if(inList) html+="</"+inList+">"; if(inCode) html+="<pre><code>"+esc(codeBuf)+"</code></pre>"; return html; }
  function getSelectedSnippet(){ try{ var sel=window.getSelection(); var txt=sel?sel.toString().trim():""; if(txt) return txt.slice(0,200); }catch(e){} return ""; }
  function promptNote(defaultText, callback){ if(typeof window.qxShowPrompt==="function"){ window.qxShowPrompt("নির্বাচিত অংশের জন্য নোট লিখুন:", defaultText||"", function(val){ if(val!==null) callback(val); }, {title:"নোট যোগ করুন", okLabel:"সংরক্ষণ"}); } else { var v=prompt("নোট লিখুন:", defaultText||""); if(v!==null) callback(v); } }
  function promptCollection(callback){ if(typeof window.qxShowPrompt==="function"){ window.qxShowPrompt("নতুন ফোল্ডারের নাম:", "", function(val){ if(val) callback(val); }, {title:"ফোল্ডার তৈরি", okLabel:"তৈরি"}); } else { var v=prompt("ফোল্ডারের নাম:"); if(v) callback(v); } }

  // FULL-TEXT SEARCH ENGINE
  function escRe(s){ return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function clearSearchHighlights(root){ if(!root) return; var marks=root.querySelectorAll('mark.qx-search-hit'); marks.forEach(function(m){ var parent=m.parentNode; if(!parent) return; var txt=document.createTextNode(m.textContent); parent.replaceChild(txt, m); parent.normalize(); }); }
  function highlightSearch(root, query){
    clearSearchHighlights(root);
    if(!root || !query || query.trim().length<1) return [];
    var q=query.trim(); if(q.length>80) q=q.slice(0,80);
    var re; try{ re=new RegExp(escRe(q), 'gi'); }catch(e){ return []; }
    var walker=document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode:function(node){ if(!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT; var p=node.parentNode; if(!p) return NodeFilter.FILTER_REJECT; if(p.nodeName==='MARK' || p.nodeName==='SCRIPT' || p.nodeName==='STYLE') return NodeFilter.FILTER_REJECT; if(p.closest && p.closest('mark.qx-search-hit')) return NodeFilter.FILTER_REJECT; return NodeFilter.FILTER_ACCEPT; } });
    var nodes=[]; var n; while(n=walker.nextNode()) nodes.push(n);
    var hits=[];
    for(var i=nodes.length-1;i>=0;i--){
      var tn=nodes[i]; var text=tn.nodeValue; var last=0; var frags=[]; var found=false; var m; re.lastIndex=0;
      while((m=re.exec(text))!==null){ found=true; var before=text.slice(last, m.index); if(before) frags.push(document.createTextNode(before)); var mark=document.createElement('mark'); mark.className='qx-search-hit'; mark.textContent=m[0]; frags.push(mark); hits.push(mark); last=m.index+m[0].length; if(m[0].length===0) re.lastIndex++; }
      if(found){ var after=text.slice(last); if(after) frags.push(document.createTextNode(after)); var par=tn.parentNode; frags.forEach(function(f){ par.insertBefore(f, tn); }); par.removeChild(tn); }
    }
    hits.reverse(); hits.forEach(function(el, idx){ el.dataset.hitIndex=idx; }); return hits;
  }
  function makeSearchBar(onInput, onPrev, onNext, onClose){
    var bar=document.createElement('div'); bar.className='qx-lib-search-bar';
    var input=document.createElement('input'); input.type='search'; input.placeholder='বইয়ের ভিতরে খুঁজুন…'; input.className='qx-lib-search-input';
    var count=document.createElement('span'); count.className='qx-lib-search-count'; count.textContent='0/0';
    var prev=document.createElement('button'); prev.className='qx-lib-search-nav'; prev.innerHTML='↑'; prev.title='আগেরটি';
    var next=document.createElement('button'); next.className='qx-lib-search-nav'; next.innerHTML='↓'; next.title='পরেরটি';
    var close=document.createElement('button'); close.className='qx-lib-search-close'; close.textContent='×'; close.title='বন্ধ';
    input.addEventListener('input', function(){ onInput(input.value, count); });
    input.addEventListener('keydown', function(e){ if(e.key==='Enter'){ e.preventDefault(); if(e.shiftKey) onPrev(); else onNext(); } if(e.key==='Escape'){ onClose(); } });
    prev.onclick=onPrev; next.onclick=onNext; close.onclick=onClose;
    bar.appendChild(input); bar.appendChild(count); bar.appendChild(prev); bar.appendChild(next); bar.appendChild(close);
    bar._input=input; bar._count=count; setTimeout(function(){ input.focus(); }, 80); return bar;
  }
  function setActiveHit(hits, idx, countEl){ hits.forEach(function(h){ h.classList.remove('active'); }); if(!hits.length){ if(countEl) countEl.textContent='0/0'; return -1; } if(idx<0) idx=hits.length-1; if(idx>=hits.length) idx=0; var active=hits[idx]; active.classList.add('active'); active.scrollIntoView({block:'center', behavior:'smooth'}); if(countEl) countEl.textContent=(idx+1)+'/'+hits.length; return idx; }

  // Back from a reader or stats page returns to the library list
  function libStepBack(){ window.renderLibrary(); return true; }
  function openTxtReader(meta, text, isMd){
    var appEl=ensureApp(); if(!appEl) return; showOther(meta.name); qxNav.subBack=libStepBack;
    var wrap=document.createElement("div"); wrap.className="qx-lib-reader qx-lib-txt";
    var toolbar=document.createElement("div"); toolbar.className="qx-lib-toolbar";
    var title=document.createElement("div"); title.className="qx-lib-toolbar-title"; title.textContent=meta.name;
    var actions=document.createElement("div"); actions.className="qx-lib-toolbar-actions";
    var searchToggle=document.createElement("button"); searchToggle.className="qx-lib-tbtn"; searchToggle.innerHTML="{{search}}"; searchToggle.title="খুঁজুন";
    var fsDown=document.createElement("button"); fsDown.textContent="A-"; fsDown.className="qx-lib-tbtn"; fsDown.onclick=function(){ var c=wrap.querySelector(".qx-lib-content"); var s=parseInt(getComputedStyle(c).fontSize)||16; c.style.fontSize=Math.max(12,s-2)+"px"; };
    var fsUp=document.createElement("button"); fsUp.textContent="A+"; fsUp.className="qx-lib-tbtn"; fsUp.onclick=function(){ var c=wrap.querySelector(".qx-lib-content"); var s=parseInt(getComputedStyle(c).fontSize)||16; c.style.fontSize=Math.min(32,s+2)+"px"; };
    var bmBtn=document.createElement("button"); bmBtn.className="qx-lib-tbtn"; bmBtn.innerHTML="{{bookmark}}"; bmBtn.title="বুকমার্ক"; bmBtn.onclick=function(){ var content=wrap.querySelector(".qx-lib-content"); var pos=content.scrollTop; addBookmark(meta.id, pos, "পৃষ্ঠা "+Math.round((pos/content.scrollHeight)*100)+"%"); if(typeof showToast==="function") showToast("বুকমার্ক যোগ হয়েছে"); renderBmList(); };
    var noteBtn=document.createElement("button"); noteBtn.className="qx-lib-tbtn"; noteBtn.innerHTML="{{edit_note}}"; noteBtn.title="নোট"; noteBtn.onclick=function(){ var content=wrap.querySelector(".qx-lib-content"); var snippet=getSelectedSnippet(); promptNote("", function(val){ if(!val) return; addNote(meta.id, content.scrollTop, val, snippet); if(typeof showToast==="function") showToast("নোট সংরক্ষিত"); renderNoteList(); }); };
    actions.appendChild(searchToggle); actions.appendChild(fsDown); actions.appendChild(fsUp); actions.appendChild(bmBtn); actions.appendChild(noteBtn);
    toolbar.appendChild(title); toolbar.appendChild(actions);
    var searchBarWrap=document.createElement("div"); searchBarWrap.style.display="none";
    var progress=document.createElement("div"); progress.className="qx-lib-progress"; var bar=document.createElement("div"); bar.className="qx-lib-progress-bar"; progress.appendChild(bar);
    var content=document.createElement("div"); content.className="qx-lib-content"; content.tabIndex=0;
    if(isMd){ content.innerHTML=mdToHtml(text); } else { content.textContent=text; content.style.whiteSpace="pre-wrap"; }
    content.style.fontSize="16px";
    var bmList=document.createElement("div"); bmList.className="qx-lib-bm-list";
    var noteList=document.createElement("div"); noteList.className="qx-lib-note-list";
    function renderBmList(){ bmList.innerHTML=""; var bms=bmMap()[meta.id]||[]; if(bms.length){ var h=document.createElement("div"); h.className="qx-lib-sec-title"; h.textContent="বুকমার্ক ("+bms.length+")"; bmList.appendChild(h); bms.slice().reverse().forEach(function(bm){ var row=document.createElement("div"); row.className="qx-lib-bm-row-wrap"; var btn=document.createElement("button"); btn.className="qx-lib-bm-row"; btn.textContent=bm.label+" · "+new Date(bm.at).toLocaleDateString(); btn.onclick=function(){ content.scrollTop=bm.pos; }; var del=document.createElement("button"); del.className="qx-lib-bm-del"; del.textContent="×"; del.onclick=function(e){ e.stopPropagation(); var m=bmMap(); m[meta.id]=m[meta.id].filter(function(x){return x.id!==bm.id;}); bmSave(m); renderBmList(); }; row.appendChild(btn); row.appendChild(del); bmList.appendChild(row); }); } }
    function renderNoteList(){ noteList.innerHTML=""; var notes=noteMap()[meta.id]||[]; if(notes.length){ var h=document.createElement("div"); h.className="qx-lib-sec-title"; h.textContent="নোট ("+notes.length+")"; noteList.appendChild(h); notes.slice().reverse().forEach(function(nt){ var card=document.createElement("div"); card.className="qx-lib-note-card"; if(nt.snippet){ var sn=document.createElement("div"); sn.className="qx-lib-note-snippet"; sn.textContent='"'+nt.snippet+'"'; card.appendChild(sn); } var tx=document.createElement("div"); tx.className="qx-lib-note-text"; tx.textContent=nt.text; card.appendChild(tx); var metaRow=document.createElement("div"); metaRow.className="qx-lib-note-meta"; var date=document.createElement("small"); date.textContent=new Date(nt.at).toLocaleString(); metaRow.appendChild(date); var go=document.createElement("button"); go.className="qx-lib-note-go"; go.textContent="যান"; go.onclick=function(){ content.scrollTop=nt.pos; }; var del=document.createElement("button"); del.className="qx-lib-note-del"; del.textContent="মুছুন"; del.onclick=function(){ delNote(meta.id, nt.id); renderNoteList(); }; metaRow.appendChild(go); metaRow.appendChild(del); card.appendChild(metaRow); noteList.appendChild(card); }); } }
    var hits=[]; var curIdx=-1;
    var sBar=makeSearchBar(function(q, countEl){ hits=highlightSearch(content, q); curIdx = hits.length?0:-1; setActiveHit(hits, curIdx, countEl); }, function(){ if(!hits.length) return; curIdx--; curIdx=setActiveHit(hits, curIdx, sBar._count); }, function(){ if(!hits.length) return; curIdx++; curIdx=setActiveHit(hits, curIdx, sBar._count); }, function(){ searchBarWrap.style.display='none'; clearSearchHighlights(content); hits=[]; curIdx=-1; });
    searchBarWrap.appendChild(sBar);
    searchToggle.onclick=function(){ if(searchBarWrap.style.display==='none'){ searchBarWrap.style.display='block'; sBar._input.focus(); } else { searchBarWrap.style.display='none'; clearSearchHighlights(content); } };
    content.addEventListener("scroll", function(){ var pct=Math.round((content.scrollTop/(content.scrollHeight-content.clientHeight||1))*100); if(!isFinite(pct)) pct=0; bar.style.width=pct+"%"; updateProgress(meta.id, pct, {scrollTop:content.scrollTop, total:text.length}); });
    setTimeout(function(){ if(meta.scrollTop) content.scrollTop=meta.scrollTop; }, 80);
    wrap.appendChild(toolbar); wrap.appendChild(searchBarWrap); wrap.appendChild(progress); wrap.appendChild(content); wrap.appendChild(bmList); wrap.appendChild(noteList);
    appEl.innerHTML=""; appEl.appendChild(wrap); renderBmList(); renderNoteList();
  }

  function openPdfReader(meta, blob){
    var appEl=ensureApp(); if(!appEl) return; showOther(meta.name); qxNav.subBack=libStepBack;
    var wrap=document.createElement("div"); wrap.className="qx-lib-reader qx-lib-pdf";
    var toolbar=document.createElement("div"); toolbar.className="qx-lib-toolbar";
    var title=document.createElement("div"); title.className="qx-lib-toolbar-title"; title.textContent=meta.name;
    var actions=document.createElement("div"); actions.className="qx-lib-toolbar-actions";
    var noteBtn=document.createElement("button"); noteBtn.className="qx-lib-tbtn"; noteBtn.innerHTML="{{edit_note}}"; noteBtn.title="নোট"; noteBtn.onclick=function(){ promptNote("", function(val){ if(!val) return; addNote(meta.id, 0, val, "PDF নোট"); if(typeof showToast==="function") showToast("নোট সংরক্ষিত"); renderNoteListPdf(); }); };
    var openExt=document.createElement("button"); openExt.className="qx-lib-tbtn"; openExt.innerHTML="{{open_in_new}}"; openExt.setAttribute("aria-label","বাইরে খুলুন"); var url=URL.createObjectURL(blob); openExt.onclick=function(){ window.open(url,"_blank"); };
    actions.appendChild(noteBtn); actions.appendChild(openExt); toolbar.appendChild(title); toolbar.appendChild(actions);
    var hint=document.createElement("div"); hint.className="qx-lib-pdf-hint"; hint.textContent="PDF এর ভিতরে খুঁজতে ব্রাউজারের Find (Ctrl+F) ব্যবহার করুন";
    var frame=document.createElement("iframe"); frame.src=url; frame.className="qx-lib-pdf-frame"; frame.setAttribute("title", meta.name); frame.style.width="100%"; frame.style.height="calc(100vh - 240px)"; frame.style.border="0"; frame.onload=function(){ updateProgress(meta.id, 100, {}); };
    var noteList=document.createElement("div"); noteList.className="qx-lib-note-list";
    function renderNoteListPdf(){ noteList.innerHTML=""; var notes=noteMap()[meta.id]||[]; if(notes.length){ var h=document.createElement("div"); h.className="qx-lib-sec-title"; h.textContent="নোট ("+notes.length+")"; noteList.appendChild(h); notes.slice().reverse().forEach(function(nt){ var card=document.createElement("div"); card.className="qx-lib-note-card"; var tx=document.createElement("div"); tx.className="qx-lib-note-text"; tx.textContent=nt.text; card.appendChild(tx); var metaRow=document.createElement("div"); metaRow.className="qx-lib-note-meta"; var date=document.createElement("small"); date.textContent=new Date(nt.at).toLocaleString(); metaRow.appendChild(date); var del=document.createElement("button"); del.className="qx-lib-note-del"; del.textContent="মুছুন"; del.onclick=function(){ delNote(meta.id, nt.id); renderNoteListPdf(); }; metaRow.appendChild(del); card.appendChild(metaRow); noteList.appendChild(card); }); } }
    wrap.appendChild(toolbar); wrap.appendChild(hint); wrap.appendChild(frame); wrap.appendChild(noteList); appEl.innerHTML=""; appEl.appendChild(wrap); renderNoteListPdf();
    var obs=new MutationObserver(function(){ if(!wrap.isConnected){ URL.revokeObjectURL(url); obs.disconnect(); } }); obs.observe(document.body, {childList:true, subtree:true});
  }

  async function openEpubReader(meta, file){
    var appEl=ensureApp(); if(!appEl) return; showOther(meta.name); qxNav.subBack=libStepBack;
    var wrap=document.createElement("div"); wrap.className="qx-lib-reader qx-lib-epub";
    var toolbar=document.createElement("div"); toolbar.className="qx-lib-toolbar";
    var title=document.createElement("div"); title.className="qx-lib-toolbar-title"; title.textContent=meta.name+" · লোড হচ্ছে…";
    var actions=document.createElement("div"); actions.className="qx-lib-toolbar-actions";
    var searchToggle=document.createElement("button"); searchToggle.className="qx-lib-tbtn"; searchToggle.innerHTML="{{search}}"; searchToggle.title="খুঁজুন";
    var prevBtn=document.createElement("button"); prevBtn.className="qx-lib-tbtn"; prevBtn.innerHTML="{{chevron_left}}"; prevBtn.setAttribute("aria-label","আগের পাতা");
    var nextBtn=document.createElement("button"); nextBtn.className="qx-lib-tbtn"; nextBtn.innerHTML="{{chevron_right}}"; nextBtn.setAttribute("aria-label","পরের পাতা");
    var tocBtn=document.createElement("button"); tocBtn.className="qx-lib-tbtn"; tocBtn.innerHTML="{{list_alt}}"; tocBtn.setAttribute("aria-label","সূচিপত্র");
    var noteBtn=document.createElement("button"); noteBtn.className="qx-lib-tbtn"; noteBtn.innerHTML="{{edit_note}}"; noteBtn.setAttribute("aria-label","নোট");
    actions.appendChild(searchToggle); actions.appendChild(prevBtn); actions.appendChild(nextBtn); actions.appendChild(tocBtn); actions.appendChild(noteBtn);
    toolbar.appendChild(title); toolbar.appendChild(actions);
    var searchWrap=document.createElement("div"); searchWrap.className="qx-lib-epub-search-wrap"; searchWrap.style.display="none";
    var searchBar, epubSearchResults;
    var content=document.createElement("div"); content.className="qx-lib-content qx-lib-epub-content";
    var progress=document.createElement("div"); progress.className="qx-lib-progress"; var bar=document.createElement("div"); bar.className="qx-lib-progress-bar"; progress.appendChild(bar);
    var noteList=document.createElement("div"); noteList.className="qx-lib-note-list";
    function renderNoteListEpub(chIdx){ noteList.innerHTML=""; var allNotes=noteMap()[meta.id]||[]; if(allNotes.length){ var h=document.createElement("div"); h.className="qx-lib-sec-title"; h.textContent="নোট ("+allNotes.length+")"; noteList.appendChild(h); allNotes.slice().reverse().forEach(function(nt){ var card=document.createElement("div"); card.className="qx-lib-note-card"+(nt.chapterIndex===chIdx?" current":""); if(nt.snippet){ var sn=document.createElement("div"); sn.className="qx-lib-note-snippet"; sn.textContent='"'+nt.snippet+'"'; card.appendChild(sn); } var tx=document.createElement("div"); tx.className="qx-lib-note-text"; tx.textContent=nt.text; card.appendChild(tx); var metaRow=document.createElement("div"); metaRow.className="qx-lib-note-meta"; var date=document.createElement("small"); date.textContent="Ch "+(nt.chapterIndex!=null?nt.chapterIndex+1:"?")+" · "+new Date(nt.at).toLocaleString(); metaRow.appendChild(date); var go=document.createElement("button"); go.className="qx-lib-note-go"; go.textContent="যান"; go.onclick=function(){ if(nt.chapterIndex!=null) renderChapter(nt.chapterIndex); setTimeout(function(){ content.scrollTop=nt.pos; }, 200); }; var del=document.createElement("button"); del.className="qx-lib-note-del"; del.textContent="মুছুন"; del.onclick=function(){ delNote(meta.id, nt.id); renderNoteListEpub(chIdx); }; metaRow.appendChild(go); metaRow.appendChild(del); card.appendChild(metaRow); noteList.appendChild(card); }); } }
    wrap.appendChild(toolbar); wrap.appendChild(searchWrap); wrap.appendChild(progress); wrap.appendChild(content); wrap.appendChild(noteList);
    appEl.innerHTML=""; appEl.appendChild(wrap);
    var chIndex=0; var bookRef=null; var hits=[]; var curIdx=-1;
    function doEpubHighlight(q){ clearSearchHighlights(content); if(!q) { hits=[]; return; } hits=highlightSearch(content, q); curIdx=hits.length?0:-1; setActiveHit(hits, curIdx, searchBar?searchBar._count:null); }
    function buildGlobalSearch(q){
      if(!bookRef || !q || q.trim().length<2){ epubSearchResults.innerHTML=""; return; }
      var qq=q.trim().toLowerCase(); var esc=escRe(qq); epubSearchResults.innerHTML=""; var total=0;
      bookRef.chapters.forEach(function(ch, idx){
        var plain; try{ var d=new DOMParser().parseFromString(ch.html, "text/html"); plain=(d.body.textContent||"").replace(/\s+/g,' ').trim(); }catch(e){ plain=""; }
        if(!plain) return; var low=plain.toLowerCase(); var pos=0; var matches=[]; 
        while((pos=low.indexOf(qq, pos))>=0){ if(matches.length>=5) break; var start=Math.max(0, pos-40); var end=Math.min(plain.length, pos+qq.length+60); matches.push({pos:pos, snippet:plain.slice(start,end)}); pos+=qq.length; total++; }
        if(matches.length){ var grp=document.createElement("div"); grp.className="qx-lib-epub-search-group"; var ghead=document.createElement("div"); ghead.className="qx-lib-epub-search-ghead"; ghead.textContent="অধ্যায় "+(idx+1)+" · "+matches.length+" টি"; grp.appendChild(ghead); matches.forEach(function(mm){ var row=document.createElement("button"); row.className="qx-lib-epub-search-item"; var sn=mm.snippet.replace(new RegExp('('+esc+')','gi'), '<b>$1</b>'); row.innerHTML=sn; row.onclick=function(){ renderChapter(idx); setTimeout(function(){ doEpubHighlight(q); }, 250); }; grp.appendChild(row); }); epubSearchResults.appendChild(grp); }
      });
      if(!total){ epubSearchResults.innerHTML="<div style='padding:12px;color:var(--qx-meta-color);font-size:13px'>কোনো ফলাফল পাওয়া যায়নি</div>"; }
    }
    function renderChapter(idx){
      if(!bookRef) return; if(idx<0) idx=0; if(idx>=bookRef.chapters.length) idx=bookRef.chapters.length-1; chIndex=idx;
      var ch=bookRef.chapters[idx]; var doc=new DOMParser().parseFromString(ch.html, "text/html"); var body=doc.body.innerHTML||ch.html; body=body.replace(/<script[\s\S]*?<\/script>/gi,"").replace(/<iframe[\s\S]*?<\/iframe>/gi,""); content.innerHTML=body; content.scrollTop=0;
      var pct=Math.round(((idx+1)/bookRef.chapters.length)*100); bar.style.width=pct+"%"; updateProgress(meta.id, pct, {chapterIndex:idx});
      var list=libList(); var f=list.find(function(x){return x.id===meta.id;}); if(f){ f.chapterIndex=idx; libSave(list); } renderNoteListEpub(idx);
      if(searchBar && searchBar._input && searchBar._input.value.trim()){ setTimeout(function(){ doEpubHighlight(searchBar._input.value.trim()); }, 50); }
    }
    searchBar=makeSearchBar(function(q, countEl){ doEpubHighlight(q); buildGlobalSearch(q); }, function(){ if(!hits.length) return; curIdx--; curIdx=setActiveHit(hits, curIdx, searchBar._count); }, function(){ if(!hits.length) return; curIdx++; curIdx=setActiveHit(hits, curIdx, searchBar._count); }, function(){ searchWrap.style.display='none'; clearSearchHighlights(content); epubSearchResults.innerHTML=""; });
    epubSearchResults=document.createElement("div"); epubSearchResults.className="qx-lib-epub-search-results";
    searchWrap.appendChild(searchBar); searchWrap.appendChild(epubSearchResults);
    searchToggle.onclick=function(){ if(searchWrap.style.display==='none'){ searchWrap.style.display='block'; searchBar._input.focus(); } else { searchWrap.style.display='none'; clearSearchHighlights(content); } };
    try{
      var buf=await file.arrayBuffer(); var book=await parseEpub(buf); bookRef=book; title.textContent=book.title+(book.author?" · "+book.author:"");
      var saved=libList().find(function(x){return x.id===meta.id;}); if(saved && typeof saved.chapterIndex==="number") chIndex=saved.chapterIndex;
      prevBtn.onclick=function(){ renderChapter(chIndex-1); }; nextBtn.onclick=function(){ renderChapter(chIndex+1); };
      tocBtn.onclick=function(){ var toc=document.createElement("div"); toc.className="qx-lib-toc"; book.chapters.forEach(function(ch, i){ var b=document.createElement("button"); b.className="qx-lib-toc-item"; b.textContent="অধ্যায় "+(i+1); b.onclick=function(){ renderChapter(i); toc.remove(); }; toc.appendChild(b); }); var close=document.createElement("button"); close.className="qx-lib-toc-close"; close.textContent="বন্ধ"; close.onclick=function(){ toc.remove(); }; toc.appendChild(close); wrap.appendChild(toc); };
      noteBtn.onclick=function(){ var snippet=getSelectedSnippet(); promptNote("", function(val){ if(!val) return; addNote(meta.id, content.scrollTop, val, snippet, chIndex); if(typeof showToast==="function") showToast("নোট সংরক্ষিত"); renderNoteListEpub(chIndex); }); };
      renderChapter(chIndex);
      content.addEventListener("scroll", function(){ updateProgress(meta.id, Math.round(((chIndex+1)/book.chapters.length)*100), {scrollTop:content.scrollTop, chapterIndex:chIndex}); });
    }catch(e){ console.error(e); title.textContent="EPUB পড়া যায়নি"; content.innerHTML="<div style='padding:16px;color:var(--qx-meta-color)'>EPUB পড়া যায়নি: "+(e.message||e)+"</div>"; }
  }

  function openAudioReader(meta, blob){
    var appEl=ensureApp(); if(!appEl) return; showOther(meta.name); qxNav.subBack=libStepBack;
    var wrap=document.createElement("div"); wrap.className="qx-lib-reader qx-lib-audio";
    var toolbar=document.createElement("div"); toolbar.className="qx-lib-toolbar"; var title=document.createElement("div"); title.className="qx-lib-toolbar-title"; title.textContent=meta.name; wrap.appendChild(toolbar);
    var playerBox=document.createElement("div"); playerBox.className="qx-lib-audio-box"; var audio=document.createElement("audio"); audio.controls=true; audio.style.width="100%"; var url=URL.createObjectURL(blob); audio.src=url; var info=document.createElement("div"); info.className="qx-lib-audio-info"; info.textContent=fmtSize(meta.size)+" · "+kindLabel(meta.kind); playerBox.appendChild(audio); playerBox.appendChild(info);
    var noteList=document.createElement("div"); noteList.className="qx-lib-note-list"; var noteBtn=document.createElement("button"); noteBtn.className="qx-btn"; noteBtn.textContent="নোট যোগ করুন"; noteBtn.style.marginTop="12px"; noteBtn.onclick=function(){ promptNote("", function(val){ if(!val) return; addNote(meta.id, Math.floor(audio.currentTime), val, Math.floor(audio.currentTime)+"s"); renderNoteListAudio(); }); };
    function renderNoteListAudio(){ noteList.innerHTML=""; var notes=noteMap()[meta.id]||[]; if(notes.length){ var h=document.createElement("div"); h.className="qx-lib-sec-title"; h.textContent="নোট ("+notes.length+")"; noteList.appendChild(h); notes.slice().reverse().forEach(function(nt){ var card=document.createElement("div"); card.className="qx-lib-note-card"; var tx=document.createElement("div"); tx.className="qx-lib-note-text"; tx.textContent=nt.text; card.appendChild(tx); var metaRow=document.createElement("div"); metaRow.className="qx-lib-note-meta"; var date=document.createElement("small"); date.textContent=new Date(nt.at).toLocaleString(); metaRow.appendChild(date); var go=document.createElement("button"); go.className="qx-lib-note-go"; go.textContent=nt.snippet+" এ যান"; go.onclick=function(){ audio.currentTime=nt.pos; audio.play(); }; var del=document.createElement("button"); del.className="qx-lib-note-del"; del.textContent="মুছুন"; del.onclick=function(){ delNote(meta.id, nt.id); renderNoteListAudio(); }; metaRow.appendChild(go); metaRow.appendChild(del); card.appendChild(metaRow); noteList.appendChild(card); }); } }
    wrap.appendChild(playerBox); wrap.appendChild(noteBtn); wrap.appendChild(noteList); appEl.innerHTML=""; appEl.appendChild(wrap); renderNoteListAudio(); audio.addEventListener("play", function(){ updateProgress(meta.id, 0, {}); }); var obs=new MutationObserver(function(){ if(!wrap.isConnected){ URL.revokeObjectURL(url); obs.disconnect(); } }); obs.observe(document.body, {childList:true, subtree:true});
  }

  // Open an externally supplied EPUB directly without silently importing it into Library storage.
  window.qxOpenEpubFile = function(file){
    if(!file) return false;
    openEpubReader({ id: "external-" + uid(), name: file.name || "EPUB বই", size: file.size || 0, kind: "epub" }, file);
    return true;
  };

  window.qxOpenLibraryFile = function(id){
    var list=libList(); var meta=list.find(function(x){return x.id===id;}); if(!meta){ if(typeof showToast==="function") showToast("ফাইল পাওয়া যায়নি"); return; }
    idbGet(id).then(function(blob){
      if(!blob){ if(typeof showToast==="function") showToast("ফাইল ডেটা পাওয়া যায়নি, আবার যোগ করুন"); return; }
      var kind=meta.kind||detectKind({name:meta.name, type:""});
      function openBasicReader(){
        if(kind==="pdf") openPdfReader(meta, blob); else if(kind==="audio") openAudioReader(meta, blob); else if(kind==="epub") openEpubReader(meta, blob); else { blob.text().then(function(txt){ openTxtReader(meta, txt, kind==="md"); }); }
      }
      if((kind==="pdf"||kind==="md"||kind==="txt") && typeof window.qxLoadDocs==="function"){
        var docFile=new File([blob], meta.name||"document", {type: blob.type||""});
        window.qxLoadDocs().then(function(doc){ return doc.open({file:docFile, handle:null, kind:kind, library:makeDocAdapter(meta)}); }).catch(function(err){ console.warn("doqx.js unavailable, using the basic Library reader:", err); openBasicReader(); });
      } else { openBasicReader(); }
    });
  };

  function showCollectionModal(fileId){
    var cols=colList(); var modal=document.createElement("div"); modal.className="qx-lib-col-modal-overlay";
    var box=document.createElement("div"); box.className="qx-lib-col-modal"; var h=document.createElement("div"); h.className="qx-lib-col-modal-head"; h.innerHTML="<b>ফোল্ডারে যোগ করুন</b><button class='qx-lib-col-modal-close'>×</button>"; h.querySelector("button").onclick=function(){ modal.remove(); }; box.appendChild(h);
    var listEl=document.createElement("div"); listEl.className="qx-lib-col-modal-list";
    if(!cols.length){ var empty=document.createElement("div"); empty.textContent="এখনো কোনো ফোল্ডার নেই। নিচে নতুন তৈরি করুন।"; empty.style.cssText="padding:12px;color:var(--qx-meta-color);font-size:13px"; listEl.appendChild(empty); } else { cols.forEach(function(col){ var row=document.createElement("label"); row.className="qx-lib-col-modal-row"; var cb=document.createElement("input"); cb.type="checkbox"; cb.checked=col.fileIds.indexOf(fileId)>=0; cb.onchange=function(){ toggleInCollection(col.id, fileId); if(typeof showToast==="function") showToast(cb.checked?"ফোল্ডারে যোগ হয়েছে":"ফোল্ডার থেকে সরানো হয়েছে"); }; var name=document.createElement("span"); name.textContent=col.name+" ("+col.fileIds.length+")"; row.appendChild(cb); row.appendChild(name); listEl.appendChild(row); }); }
    box.appendChild(listEl);
    var newRow=document.createElement("div"); newRow.className="qx-lib-col-modal-new"; var newInput=document.createElement("input"); newInput.type="text"; newInput.placeholder="নতুন ফোল্ডারের নাম"; var newBtn=document.createElement("button"); newBtn.textContent="তৈরি"; newBtn.className="qx-btn"; newBtn.onclick=function(){ var name=newInput.value.trim(); if(!name) return; var col=createCollection(name); if(col){ addToCollection(col.id, fileId); newInput.value=""; listEl.innerHTML=""; colList().forEach(function(c){ var row=document.createElement("label"); row.className="qx-lib-col-modal-row"; var cb=document.createElement("input"); cb.type="checkbox"; cb.checked=c.fileIds.indexOf(fileId)>=0; cb.onchange=function(){ toggleInCollection(c.id, fileId); }; var nm=document.createElement("span"); nm.textContent=c.name+" ("+c.fileIds.length+")"; row.appendChild(cb); row.appendChild(nm); listEl.appendChild(row); }); if(typeof showToast==="function") showToast("ফোল্ডার তৈরি ও যোগ হয়েছে"); } }; newRow.appendChild(newInput); newRow.appendChild(newBtn); box.appendChild(newRow);
    var doneBtn=document.createElement("button"); doneBtn.textContent="সম্পন্ন"; doneBtn.className="qx-btn qx-lib-col-modal-done"; doneBtn.onclick=function(){ modal.remove(); window.renderLibrary(); }; box.appendChild(doneBtn); modal.appendChild(box); document.body.appendChild(modal); modal.onclick=function(e){ if(e.target===modal) modal.remove(); };
  }

  async function searchInsideAllBooks(query, onProgress, onResult){
    var q=query.trim().toLowerCase(); if(!q || q.length<2) return []; var list=libList(); var results=[];
    for(var i=0;i<list.length;i++){
      var meta=list[i]; if(['txt','md','epub'].indexOf(meta.kind)<0) continue;
      if(onProgress) onProgress(meta.name, i, list.length);
      try{
        var blob=await idbGet(meta.id); if(!blob) continue;
        if(meta.kind==='epub'){
          try{
            var buf=await blob.arrayBuffer(); var book=await parseEpub(buf);
            for(var ci=0;ci<book.chapters.length;ci++){
              var ch=book.chapters[ci]; var plain; try{ var d=new DOMParser().parseFromString(ch.html, "text/html"); plain=(d.body.textContent||"").replace(/\s+/g,' ').trim(); }catch(e){ plain=""; }
              if(!plain) continue; var low=plain.toLowerCase(); var pos=low.indexOf(q);
              if(pos>=0){ var start=Math.max(0, pos-40); var end=Math.min(plain.length, pos+q.length+60); results.push({fileId:meta.id, fileName:meta.name, kind:meta.kind, chapter:ci, snippet:plain.slice(start,end), pos:pos}); if(onResult) onResult(results[results.length-1]); if(results.length>=50) break; }
            }
          }catch(e){}
        } else {
          var txt=await blob.text(); var low=txt.toLowerCase(); var idx=low.indexOf(q); var cnt=0;
          while(idx>=0 && cnt<5){ var start=Math.max(0, idx-40); var end=Math.min(txt.length, idx+q.length+60); results.push({fileId:meta.id, fileName:meta.name, kind:meta.kind, chapter:null, snippet:txt.slice(start,end), pos:idx}); if(onResult) onResult(results[results.length-1]); cnt++; idx=low.indexOf(q, idx+q.length); if(results.length>=50) break; }
        }
      }catch(e){} if(results.length>=50) break;
    }
    return results;
  }
  window.qxLibrarySearchInside = searchInsideAllBooks;

  // STATS
  function computeStats(){
    var list=libList(); var notes=noteMap(); var bms=bmMap(); var cols=colList();
    var total=list.length;
    var finished=list.filter(function(x){return (x.progress||0)>=100;}).length;
    var inProg=list.filter(function(x){return (x.progress||0)>0 && (x.progress||0)<100;}).length;
    var notStarted=list.filter(function(x){return (x.progress||0)===0;}).length;
    var totalNotes=0; for(var k in notes){ totalNotes+=(notes[k]||[]).length; }
    var totalBm=0; for(var k in bms){ totalBm+=(bms[k]||[]).length; }
    var totalSize=list.reduce(function(s,x){return s+(x.size||0);},0);
    var avgProg= total? Math.round(list.reduce(function(s,x){return s+(x.progress||0);},0)/total) : 0;
    return {total:total, finished:finished, inProg:inProg, notStarted:notStarted, totalNotes:totalNotes, totalBm:totalBm, totalSize:totalSize, avgProg:avgProg, collections:cols.length};
  }
  window.qxLibraryStats = computeStats;

  window.qxLibraryShowStats = function(){
    var appEl=ensureApp(); if(!appEl) return;
    showOther("লাইব্রেরি পরিসংখ্যান"); qxNav.subBack=libStepBack;
    var s=computeStats();
    var list=libList(); var cols=colList(); var notes=noteMap();
    var wrap=document.createElement("div"); wrap.className="qx-lib-page";
    var head=document.createElement("div"); head.className="qx-lib-page-head";
    var hTitle=document.createElement("h2"); hTitle.className="qx-lib-page-title"; hTitle.textContent="লাইব্রেরি পরিসংখ্যান";
    var back=document.createElement("button"); back.className="qx-btn"; back.textContent="← লাইব্রেরি"; back.onclick=function(){ window.renderLibrary(); };
    head.appendChild(hTitle); head.appendChild(back); wrap.appendChild(head);

    var statsGrid=document.createElement("div"); statsGrid.className="qx-lib-stats-grid";
    var mkStat=function(icon, label, value, sub){
      var card=document.createElement("div"); card.className="qx-lib-stat-card";
      card.innerHTML="<span class='ms'>"+icon+"</span><div><b>"+value+"</b><small>"+label+"</small>"+(sub?"<small class='qx-lib-stat-sub'>"+sub+"</small>":"")+"</div>";
      return card;
    };
    statsGrid.appendChild(mkStat("library_books","মোট বই", s.total, fmtSize(s.totalSize)));
    statsGrid.appendChild(mkStat("check_circle","শেষ", s.finished, s.total?" "+Math.round((s.finished/s.total)*100)+"%":""));
    statsGrid.appendChild(mkStat("auto_stories","পড়া চলছে", s.inProg, s.avgProg+"% গড়"));
    statsGrid.appendChild(mkStat("edit_note","নোট", s.totalNotes, s.totalBm+" বুকমার্ক"));
    statsGrid.appendChild(mkStat("folder","ফোল্ডার", s.collections, cols.length?cols.map(function(c){return c.name;}).slice(0,2).join(", "):""));
    statsGrid.appendChild(mkStat("hourglass_empty","শুরু হয়নি", s.notStarted, ""));
    wrap.appendChild(statsGrid);

    // progress chart
    if(list.length){
      var chartTitle=document.createElement("div"); chartTitle.className="qx-lib-sec-title"; chartTitle.textContent="অগ্রগতি";
      wrap.appendChild(chartTitle);
      var chart=document.createElement("div"); chart.className="qx-lib-progress-chart";
      list.slice(0,12).forEach(function(meta){
        var row=document.createElement("div"); row.className="qx-lib-prog-row";
        var name=document.createElement("span"); name.className="qx-lib-prog-name"; name.textContent=meta.name.length>28?meta.name.slice(0,28)+"…":meta.name;
        var barWrap=document.createElement("div"); barWrap.className="qx-lib-prog-bar-wrap";
        var bar=document.createElement("div"); bar.className="qx-lib-prog-bar"; bar.style.width=(meta.progress||0)+"%";
        barWrap.appendChild(bar);
        var pct=document.createElement("span"); pct.className="qx-lib-prog-pct"; pct.textContent=(meta.progress||0)+"%";
        row.appendChild(name); row.appendChild(barWrap); row.appendChild(pct);
        row.onclick=function(){ window.qxOpenLibraryFile(meta.id); };
        chart.appendChild(row);
      });
      wrap.appendChild(chart);
    }

    // collection breakdown
    if(cols.length){
      var colTitle=document.createElement("div"); colTitle.className="qx-lib-sec-title"; colTitle.textContent="ফোল্ডার অনুযায়ী";
      wrap.appendChild(colTitle);
      var colListEl=document.createElement("div"); colListEl.className="qx-lib-col-breakdown";
      cols.forEach(function(col){
        var row=document.createElement("div"); row.className="qx-lib-col-breakdown-row";
        row.innerHTML="<b>"+col.name+"</b><span>"+col.fileIds.length+" টি বই</span>";
        row.onclick=function(){ window.renderLibrary(); setTimeout(function(){ var chip=document.querySelector('.qx-lib-chip'); },100); };
        colListEl.appendChild(row);
      });
      wrap.appendChild(colListEl);
    }

    appEl.innerHTML=""; appEl.appendChild(wrap);
  };

  window.renderLibrary = function(){
    var appEl=ensureApp(); if(!appEl) return;
    qxNav.subBack=null;
    showOther("লাইব্রেরি");
    var list=libList();
    var cols=colList();
    var wrap=document.createElement("div"); wrap.className="qx-lib-page";
    var head=document.createElement("div"); head.className="qx-lib-page-head";
    var hTitle=document.createElement("h2"); hTitle.textContent="আমার লাইব্রেরি"; hTitle.className="qx-lib-page-title";
    var headActions=document.createElement("div"); headActions.className="qx-lib-page-actions";
    var statBtn=document.createElement("button"); statBtn.className="qx-btn qx-lib-col-create"; statBtn.innerHTML="{{query_stats}} পরিসংখ্যান"; statBtn.type="button"; statBtn.onclick=function(){ window.qxLibraryShowStats(); };
    var importBtn=document.createElement("button"); importBtn.className="qx-btn qx-lib-import"; importBtn.innerHTML="{{upload}} ফাইল যোগ করুন"; importBtn.type="button";
    importBtn.onclick=function(){ var input=document.createElement("input"); input.type="file"; input.accept=".pdf,.txt,.md,.markdown,.epub,.mp3,.m4a,.ogg,.wav"; input.onchange=function(){ var f=input.files[0]; if(f){ var k=detectKind(f); addFile(f,k).then(function(){ window.renderLibrary(); }); } }; input.click(); };
    var newColBtn=document.createElement("button"); newColBtn.className="qx-btn qx-lib-col-create"; newColBtn.innerHTML="{{create_new_folder}} ফোল্ডার"; newColBtn.type="button"; newColBtn.onclick=function(){ promptCollection(function(name){ createCollection(name); window.renderLibrary(); }); };
    headActions.appendChild(statBtn); headActions.appendChild(newColBtn); headActions.appendChild(importBtn);
    head.appendChild(hTitle); head.appendChild(headActions);
    wrap.appendChild(head);

    // STATS top
    var s=computeStats();
    var statsBar=document.createElement("div"); statsBar.className="qx-lib-stats-bar";
    statsBar.innerHTML="<span><b>"+s.total+"</b> বই</span><span><b>"+s.finished+"</b> শেষ</span><span><b>"+s.totalNotes+"</b> নোট</span><span><b>"+s.avgProg+"%</b> গড়</span>";
    wrap.appendChild(statsBar);

    var searchBox=document.createElement("div"); searchBox.className="qx-search";
    var searchIc=document.createElement("span"); searchIc.className="qx-search-ic"; searchIc.textContent="{{search}}";
    var searchInput=document.createElement("input"); searchInput.type="search"; searchInput.placeholder="লাইব্রেরিতে খুঁজুন…";
    var deepChk=document.createElement("label"); deepChk.className="qx-lib-deep-chk"; deepChk.innerHTML="<input type='checkbox'> <span>বইয়ের ভিতরেও</span>";
    var deepInput=deepChk.querySelector("input");
    searchBox.appendChild(searchIc); searchBox.appendChild(searchInput); searchBox.appendChild(deepChk);
    wrap.appendChild(searchBox);

    var deepResults=document.createElement("div"); deepResults.className="qx-lib-deep-results"; deepResults.style.display="none";
    wrap.appendChild(deepResults);

    var chipWrap=document.createElement("div"); chipWrap.className="qx-lib-chips";
    var activeFilter={type:"all", value:null};
    function isActive(t, v){ return activeFilter.type===t && activeFilter.value===v; }
    function renderChips(){
      chipWrap.innerHTML="";
      var mkChip=function(label, type, val, count, removable){
        var chip=document.createElement("button"); chip.className="qx-lib-chip"+(isActive(type,val)?" active":"");
        chip.innerHTML="<span>"+label+(typeof count==="number"?" ("+count+")":"")+"</span>"+(removable?"<span class='qx-lib-chip-x'>×</span>":"");
        chip.onclick=function(e){
          if(removable && e.target.classList.contains("qx-lib-chip-x")){
            e.stopPropagation();
            if(type==="collection"){
              if(confirm(label+" ফোল্ডার মুছবেন? ফাইল মুছবে না।")){ deleteCollection(val); activeFilter={type:"all", value:null}; renderChips(); draw(searchInput.value); }
            }
            return;
          }
          if(isActive(type,val)){ activeFilter={type:"all", value:null}; } else { activeFilter={type:type, value:val}; }
          renderChips(); draw(searchInput.value);
        };
        return chip;
      };
      chipWrap.appendChild(mkChip("সব", "all", null, list.length));
      var kinds={pdf:0, epub:0, txt:0, md:0, audio:0};
      list.forEach(function(it){ if(kinds[it.kind]!=null) kinds[it.kind]++; });
      if(kinds.pdf) chipWrap.appendChild(mkChip("PDF","kind","pdf",kinds.pdf));
      if(kinds.epub) chipWrap.appendChild(mkChip("EPUB","kind","epub",kinds.epub));
      if(kinds.md||kinds.txt) chipWrap.appendChild(mkChip("টেক্সট","kind","text", (kinds.md||0)+(kinds.txt||0)));
      if(kinds.audio) chipWrap.appendChild(mkChip("অডিও","kind","audio",kinds.audio));
      cols.forEach(function(col){ chipWrap.appendChild(mkChip(col.name, "collection", col.id, col.fileIds.length, true)); });
    }
    renderChips();
    wrap.appendChild(chipWrap);

    wrap.addEventListener("dragover", function(e){ e.preventDefault(); wrap.classList.add("qx-lib-drag"); });
    wrap.addEventListener("dragleave", function(){ wrap.classList.remove("qx-lib-drag"); });
    wrap.addEventListener("drop", function(e){
      e.preventDefault(); wrap.classList.remove("qx-lib-drag");
      var files=e.dataTransfer&&e.dataTransfer.files;
      if(files&&files[0]){ var f=files[0]; var k=detectKind(f); addFile(f,k).then(function(){ window.renderLibrary(); }); }
    });

    if(list.length){
      var last=list.slice().sort(function(a,b){return (b.lastReadAt||0)-(a.lastReadAt||0);})[0];
      if(last && last.lastReadAt){
        var cont=document.createElement("div"); cont.className="qx-lib-continue";
        var notesCount=(noteMap()[last.id]||[]).length;
        var colNames=getCollectionsForFile(last.id).map(function(c){return c.name;}).slice(0,2).join(", ");
        cont.innerHTML="<div class='qx-lib-continue-label'>পড়া চালিয়ে যান</div><div class='qx-lib-continue-card'><span class='ms'>"+kindIcon(last.kind)+"</span><div><b>"+last.name+"</b><small>"+kindLabel(last.kind)+" · "+(last.progress||0)+"% পড়া"+(notesCount?" · "+notesCount+" নোট":"")+(colNames?" · "+colNames:"")+"</small></div></div>";
        cont.onclick=function(){ window.qxOpenLibraryFile(last.id); };
        wrap.appendChild(cont);
      }
    }

    var grid=document.createElement("div"); grid.className="qx-lib-grid";
    function draw(filter){
      grid.innerHTML="";
      var filtered=list.filter(function(it){
        if(filter && it.name.toLowerCase().indexOf(filter.toLowerCase())<0) return false;
        if(activeFilter.type==="kind"){ if(activeFilter.value==="text") return it.kind==="txt"||it.kind==="md"; return it.kind===activeFilter.value; }
        if(activeFilter.type==="collection"){ var col=colList().find(function(c){return c.id===activeFilter.value;}); return col? col.fileIds.indexOf(it.id)>=0 : false; }
        return true;
      });
      if(!filtered.length){
        var empty=document.createElement("div"); empty.className="qx-lib-empty";
        empty.innerHTML="<div style='font-size:48px;opacity:.4'>{{library_books}}</div><p>"+(activeFilter.type!=="all"?"এই ফোল্ডারে কোনো ফাইল নেই":"এখনো কোনো ফাইল যোগ করা হয়নি")+"</p><small>PDF, TXT, MD, EPUB ও অডিও সমর্থিত। ফাইল শুধু আপনার ডিভাইসে থাকবে।</small>";
        grid.appendChild(empty); return;
      }
      filtered.forEach(function(meta){
        var notesCount=(noteMap()[meta.id]||[]).length;
        var colBadges=getCollectionsForFile(meta.id);
        var card=document.createElement("div"); card.className="qx-lib-card";
        var ic=document.createElement("span"); ic.className="qx-lib-card-ic ms"; ic.textContent=kindIcon(meta.kind);
        var info=document.createElement("div"); info.className="qx-lib-card-info";
        var name=document.createElement("b"); name.textContent=meta.name; name.className="qx-lib-card-name";
        var sub=document.createElement("small"); sub.textContent=kindLabel(meta.kind)+" · "+fmtSize(meta.size)+(meta.progress?" · "+meta.progress+"%":"")+(notesCount?" · "+notesCount+" নোট":"");
        info.appendChild(name); info.appendChild(sub);
        if(colBadges.length){ var badgeWrap=document.createElement("div"); badgeWrap.className="qx-lib-card-badges"; colBadges.slice(0,3).forEach(function(cb){ var b=document.createElement("span"); b.className="qx-lib-badge"; b.textContent=cb.name; badgeWrap.appendChild(b); }); info.appendChild(badgeWrap); }
        var prog=document.createElement("div"); prog.className="qx-lib-card-prog"; var bar=document.createElement("div"); bar.style.width=(meta.progress||0)+"%"; prog.appendChild(bar);
        var actions=document.createElement("div"); actions.className="qx-lib-card-actions";
        var folderBtn=document.createElement("button"); folderBtn.className="qx-lib-card-btn"; folderBtn.innerHTML="{{folder}}"; folderBtn.title="ফোল্ডারে যোগ"; folderBtn.onclick=function(e){ e.stopPropagation(); showCollectionModal(meta.id); };
        var openBtn=document.createElement("button"); openBtn.className="qx-lib-card-btn"; openBtn.innerHTML="{{open_in_new}}"; openBtn.title="খুলুন"; openBtn.onclick=function(e){ e.stopPropagation(); window.qxOpenLibraryFile(meta.id); };
        var delBtn=document.createElement("button"); delBtn.className="qx-lib-card-btn danger"; delBtn.innerHTML="{{delete}}"; delBtn.title="মুছুন"; delBtn.onclick=function(e){ e.stopPropagation(); if(!confirm(meta.name+" মুছে ফেলবেন?")) return; var newList=libList().filter(function(x){return x.id!==meta.id;}); libSave(newList); var cl=colList(); cl.forEach(function(c){ c.fileIds=c.fileIds.filter(function(fid){return fid!==meta.id;}); }); colSave(cl); idbDel(meta.id).then(function(){ window.renderLibrary(); }); };
        actions.appendChild(folderBtn); actions.appendChild(openBtn); actions.appendChild(delBtn);
        card.appendChild(ic); card.appendChild(info); card.appendChild(actions); card.appendChild(prog);
        card.onclick=function(){ window.qxOpenLibraryFile(meta.id); };
        grid.appendChild(card);
      });
    }
    draw("");
    var deepSearchTimer=null;
    searchInput.addEventListener("input", function(){
      var q=searchInput.value.trim();
      if(!deepInput.checked){ deepResults.style.display="none"; draw(q); return; }
      if(q.length<2){ deepResults.style.display="none"; draw(""); return; }
      clearTimeout(deepSearchTimer);
      deepResults.style.display="block";
      deepResults.innerHTML="<div style='padding:12px;color:var(--qx-meta-color)'>ভিতরে খোঁজা হচ্ছে…</div>";
      deepSearchTimer=setTimeout(function(){
        deepResults.innerHTML="";
        var count=0;
        searchInsideAllBooks(q, null, function(res){
          count++;
          var row=document.createElement("div"); row.className="qx-lib-deep-item";
          var esc=res.snippet.replace(/</g,'&lt;').replace(/>/g,'&gt;');
          var re=new RegExp('('+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi');
          esc=esc.replace(re, '<b>$1</b>');
          row.innerHTML="<div class='qx-lib-deep-file'><span class='ms'>"+kindIcon(res.kind)+"</span><b>"+qxEscapeHtml(res.fileName)+"</b>"+(res.chapter!=null?" · অধ্যায় "+(res.chapter+1):"")+"</div><div class='qx-lib-deep-snippet'>"+esc+"</div>";
          row.onclick=function(){ window.qxOpenLibraryFile(res.fileId); };
          deepResults.appendChild(row);
        }).then(function(all){ if(!all.length){ deepResults.innerHTML="<div style='padding:12px;color:var(--qx-meta-color)'>ভিতরে কোনো ফলাফল নেই</div>"; } });
      }, 400);
    });
    deepInput.addEventListener("change", function(){ if(deepInput.checked && searchInput.value.trim().length>=2){ searchInput.dispatchEvent(new Event('input')); } else { deepResults.style.display="none"; draw(searchInput.value); } });
    wrap.appendChild(grid);
    appEl.innerHTML=""; appEl.appendChild(wrap);
  };

  function hookLibrary(){
    if(typeof window.qxOpenDocFile!=="function"){ setTimeout(hookLibrary, 300); return; }
    var orig=window.qxOpenDocFile;
    window.qxOpenDocFile=function(file, handle){
      // Strict check: unsupported files must not be added to the Library
      var k=window.qxFileKind(file);
      if(["pdf","txt","md","epub","audio"].indexOf(k)>=0){
        if(k==="epub"){ var epubArgs=arguments, ctx=this; return addFile(file, k).then(function(meta){ return idbGet(meta.id).then(function(blob){ if(!blob) return orig.apply(ctx, epubArgs); window.qxOpenLibraryFile(meta.id); return true; }); }).catch(function(){ return orig.apply(ctx, epubArgs); }); }
        if(k==="pdf"||k==="md"||k==="txt"){ var restArgs=arguments; var self=this; return addFile(file, k).then(function(meta){ return orig.call(self, file, restArgs[1], {library: meta?makeDocAdapter(meta):null}); }); }
        addFile(file, k).then(function(){});
      }
      return orig.apply(this, arguments);
    };
  }
  hookLibrary();

  window.qxLibraryExport = function(){ return {list: libList(), bookmarks: bmMap(), notes: noteMap(), progress: progMap(), collections: colList()}; };
  window.qxLibraryImport = function(data){
    try{
      if(data.list) libSave(data.list);
      if(data.bookmarks) lsSetLib(BM_KEY, data.bookmarks);
      if(data.notes) lsSetLib(NOTE_KEY, data.notes);
      if(data.progress) lsSetLib(PROG_KEY, data.progress);
      if(data.collections) lsSetLib(COL_KEY, data.collections);
    }catch(e){}
  };
})();
// [LIBRARY] end



// [MORE-MENU + POPUPS: grid menu, search, filters, settings popups, home hero] start
(function(){
  const gridBtn = document.getElementById('gridMenu');
  const dd = document.getElementById('gridDropdown');
  const overlay = document.getElementById('gridPopupOverlay');
  const box = document.getElementById('gridPopupBox');
  const qEl = document.getElementById('q');
  const transOrig = document.getElementById('transSel');
  if(!gridBtn||!dd) return;
  function resetDropdownSubmenu(){
    if(dd._qxSettingsKeydown){
      document.removeEventListener('keydown', dd._qxSettingsKeydown);
      dd._qxSettingsKeydown = null;
    }
    dd.querySelectorAll('.g-settings-panel').forEach(function(el){ el.remove(); });
    dd.classList.remove('g-settings-view');
  }
  function positionDropdown(){
    const rect = gridBtn.getBoundingClientRect();
    const top = Math.max(8, Math.ceil(rect.bottom + 8));
    dd.style.top = top + 'px';
    dd.style.right = Math.max(8, Math.ceil(window.innerWidth - rect.right)) + 'px';
    dd.style.maxHeight = Math.max(160, Math.floor(window.innerHeight - top - 12)) + 'px';
  }
  function closeDropdown(){
    dd.classList.remove('open');
    dd.style.removeProperty('top');
    dd.style.removeProperty('right');
    dd.style.removeProperty('max-height');
    resetDropdownSubmenu();
    gridBtn.style.background='';
    gridBtn.style.color='';
    gridBtn.setAttribute('aria-expanded', 'false');
  }
  gridBtn.onclick=function(e){
    e.stopPropagation();
    document.body.classList.remove('bars-hidden');
    if(dd.classList.contains('open')){
      closeDropdown();
      return;
    }
    resetDropdownSubmenu();
    dd.classList.add('open');
    positionDropdown();
    gridBtn.style.background='var(--qx-main-color)';
    gridBtn.style.color='var(--qx-on-main)';
    gridBtn.setAttribute('aria-expanded', 'true');
  };
  window.addEventListener('resize', function(){ if(dd.classList.contains('open')) positionDropdown(); }, {passive:true});
  const headerSearchBtn = document.getElementById('headerSearchBtn');
  if(headerSearchBtn){
    headerSearchBtn.onclick=function(e){ e.stopPropagation(); if(typeof openPopup==='function') openPopup('search'); else if(window.openGridPopup) window.openGridPopup('search'); };
  }
  const headerQuranSettingsBtn = document.getElementById("headerQuranSettingsBtn");
  if(headerQuranSettingsBtn){
    headerQuranSettingsBtn.onclick = function(e){
      e.stopPropagation();
      if(typeof window.qxOpenSettingsPopup === "function") window.qxOpenSettingsPopup("quran");
    };
  }
  document.addEventListener('click',function(e){ if(!dd.contains(e.target)&&!gridBtn.contains(e.target)&&!overlay.contains(e.target)){ closeDropdown(); }});
  document.addEventListener('click',function(e){
    if(!dd.classList.contains('open')) return;
    if(dd.contains(e.target)||gridBtn.contains(e.target)) return;
    e.preventDefault(); e.stopPropagation(); closeDropdown();
  },true);
  const gq = document.getElementById('gQuick'); if(gq) gq.addEventListener('click',function(e){ if(e.target.closest('.g-quick-btn')) setTimeout(closeDropdown,0); });
  overlay.addEventListener('click',function(e){ e.stopPropagation(); if(e.target===overlay) closePopup(); });
  box.addEventListener('click',function(e){ e.stopPropagation(); });

  // Close button inside the popup: handle it first so nothing underneath receives the click.
  // Other clicks (results, options, buttons) must reach their own handlers; the bubble listener above stops them leaving the box.
  box.addEventListener('click', function(e){
    var closeButton = e.target.closest('.pp-close');
    if(closeButton){
      e.preventDefault();
      e.stopPropagation();
      closePopup();
    }
  }, true);

  function closePopup(){ overlay.classList.remove('open'); box.innerHTML=''; box.classList.remove('wide','wide-fixed','qx-global-search','qx-quran-search'); box.removeAttribute('role'); box.removeAttribute('aria-modal'); box.removeAttribute('aria-label'); }
  window.closeGridPopup=closePopup;
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && overlay.classList.contains('open')) closePopup(); });
  function openPopup(type){
    if(type==='settings'){ openSettingsModal(); return; }
    if(type==='font' || type==='translation' || type==='tafsir' || type==='audio' || type==='content-settings'){ closeDropdown(); if(typeof window.qxOpenSettingsPopup==='function') window.qxOpenSettingsPopup(type === 'content-settings' ? 'content' : type); return; }
        if(type==='share'){ closeDropdown(); shareApp(); return; }
    if(type==='donate'){ closeDropdown(); if(typeof window.qxOpenDonate==='function') window.qxOpenDonate(); return; }
    if(type==='fullaudio'){ closeDropdown(); if(typeof window.qxOpenFullSurahAudioPage==='function') window.qxOpenFullSurahAudioPage(); else toast('ফুল অডিও পেজ এখন খোলা যাচ্ছে না'); return; }
    closeDropdown();
    box.classList.remove('wide','wide-fixed','qx-global-search','qx-quran-search');
    overlay.classList.add('open');
    if(type==='search') renderSearchPopup();
    else if(type==='filter') renderFilterPopup();
    else if(type==='trans') renderTransPopup();
    else if(type==='reciter') renderReciterPopup();
    else if(type==='tafsir') renderTafsirPopup();
    else if(type==='font') renderFontPopup();
    else if(type==='settings'){ closePopup(); openSettingsModal(); }
    else if(type==='backup') renderBackupPopup();
    else if(type==='source') renderSourcePopup();
    else if(type==='khatam') renderKhatamPopup();
    else if(type==='downloads'){
      if(typeof window.renderDownloadsPopup === 'function') window.renderDownloadsPopup('open');
      else toast('ডাউনলোড ম্যানেজার লোড হয়নি। পেজ রিফ্রেশ করে আবার চেষ্টা করুন।');
    }
    else if(type==='about') renderAboutPopup();
    else if(type==='help'){ closePopup(); openHelpModal(false); }
    else if(type==='hadith'){ closePopup(); if(typeof setMode==='function') setMode('hadith'); }
    else if(type==='pwa'){ renderPwaPopup(); }
    else if(type==='app-update'){ if(typeof window.qxOpenAppUpdate === 'function') window.qxOpenAppUpdate(); }
    else if(type==='hijri'){ closePopup(); if(typeof setMode==='function') setMode('hijri'); }
    else if(type==='wordbyword'){ if(window.toggleWordMode) window.toggleWordMode(); }
    else if(type==='tajweed'){ if(window.toggleTajweed) window.toggleTajweed(); }
    else if(type==='asma'){ if(typeof setMode==='function') setMode('asma'); }
    else if(type==='tracker'){ if(typeof setMode==='function') setMode('tracker'); }
  }
  dd.querySelectorAll('[data-popup]').forEach(function(btn){ btn.onclick=function(e){ e.stopPropagation(); openPopup(btn.dataset.popup); }; });
  window.openGridPopup=openPopup;
  function head(title){ return '<div class="pp-header"><h3>'+title+'</h3><button type="button" class="pp-close" aria-label="বন্ধ করুন" onclick="document.getElementById(\'gridPopupOverlay\').classList.remove(\'open\')">{{close}}</button></div>'; }
  function renderPwaPopup(){
    var inApp=!!(window.isInApp && window.isInApp());
    var installed=inApp || !!(window.quranixIsInstalled && window.quranixIsInstalled());
    var ios=/iPhone|iPad|iPod/i.test(navigator.userAgent);
    var android=/Android/i.test(navigator.userAgent);
    var mobile=ios||android;
    var title='{{mobile}} Quranix অ্যাপ';
    var mobileSteps=ios
      ? '<div class="pp-mini">Safari-তে Share <b>{{share}}</b> {{chevron_right}} Add to Home Screen {{chevron_right}} Add চাপুন। iPhone-এ ব্রাউজারের নিজস্ব নিয়মে ইনস্টল করতে হয়।</div>'
      : '<div class="pp-mini">Install বাটনে চাপুন। প্রম্পট না এলে Chrome-এর ⋮ মেনু {{chevron_right}} Add to Home screen নির্বাচন করুন।</div>';
    var pcSteps='<div class="pp-mini">Install বাটনে চাপুন অথবা Chrome, Firefox বা Edge-এ URL bar {{chevron_right}} Install app বাটনে চাপুন।</div>';
    var content=installed
      ? '<div class="pp-mini" style="text-align:center;padding:12px 4px">Quranix ইতিমধ্যে এই ডিভাইসে ইনস্টল করা আছে। নিচের বাটনে চাপ দিয়ে অ্যাপ খুলুন।</div>'
      : '<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:10px 0 12px">'
        +'<div style="border:1px solid var(--qx-border);border-radius:var(--qx-radius-lg);padding:12px 9px;background:var(--qx-card-bg)"><div style="font-size:25px;text-align:center;color:var(--qx-main-color);margin-bottom:5px">{{mobile}}</div><b style="display:block;text-align:center;font-size:var(--qx-fs-md);margin-bottom:6px">মোবাইল</b>'+mobileSteps+'</div>'
        +'<div style="border:1px solid var(--qx-border);border-radius:var(--qx-radius-lg);padding:12px 9px;background:var(--qx-card-bg)"><div style="font-size:25px;text-align:center;color:var(--qx-main-color);margin-bottom:5px"><svg class="ms-svg" viewBox="0 0 24 24" style="font-size:1em" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg></div><b style="display:block;text-align:center;font-size:var(--qx-fs-md);margin-bottom:6px">ল্যাপটপ</b>'+pcSteps+'</div>'
        +'</div><p class="pp-mini" style="margin:0 0 10px">*ইনস্টল বাটন কাজ করতে ব্রাউজারে PWA install সমর্থিত হতে হবে।</p>';
    box.innerHTML=head(title)+'<div style="text-align:center;padding:8px 0 4px"><div style="width:54px;height:54px;margin:0 auto 9px;border-radius:var(--qx-radius-lg);background:var(--qx-main-color);color:var(--qx-on-main);display:grid;place-items:center;font-size:26px">{{download}}</div><b>অফলাইনে পড়ুন</b><p class="pp-mini">মোবাইল বা ডেস্কটপে Quranix ইনস্টল করে অ্যাপের মতো ব্যবহার করুন।</p></div>'+content+(!installed?'<button class="pp-btn" id="quranixPopupInstall">{{download}} ইনস্টল করুন</button>':'<button class="pp-btn" id="quranixPopupOpen">{{mobile}} অ্যাপ খুলুন</button>')+'<div style="height:10px"></div><button class="pp-btn" id="quranixPopupAbout" type="button">{{info}} Quranix সম্পর্কে</button><div style="height:7px"></div><button class="pp-btn" id="quranixPopupSource" type="button">{{menu_book}} উৎস ও তথ্যসূত্র</button>';
    box.querySelector('#quranixPopupAbout').onclick=function(){ renderAboutPopup(); };
    box.querySelector('#quranixPopupSource').onclick=function(){ renderSourcePopup(); };
    var openButton=box.querySelector('#quranixPopupOpen');
    if(openButton) openButton.onclick=function(){ if(window.quranixOpenApp) window.quranixOpenApp(); };
    var installButton=box.querySelector('#quranixPopupInstall');
    if(installButton){
      installButton.onclick=function(){ if(window.quranixInstall) window.quranixInstall(); };
      if(!ios && !android && !window.quranixInstallAvailable) installButton.textContent='ইনস্টল অপশন যাচাই করুন';
    }
  }
  var BN_SURAH=['আল-ফাতিহা','আল-বাকারা','আলে ইমরান','আন-নিসা','আল-মায়িদা','আল-আনআম','আল-আরাফ','আল-আনফাল','আত-তাওবা','ইউনুস','হুদ','ইউসুফ','আর-রাদ','ইবরাহীম','আল-হিজর','আন-নাহল','বনি ইসরাঈল','আল-কাহফ','মারইয়াম','ত্বা-হা','আল-আম্বিয়া','আল-হাজ্জ','আল-মুমিনুন','আন-নূর','আল-ফুরকান','আশ-শুআরা','আন-নামল','আল-কাসাস','আল-আনকাবুত','আর-রূম','লুকমান','আস-সাজদা','আল-আহযাব','সাবা','ফাতির','ইয়াসীন','আস-সাফফাত','সোয়াদ','আয-যুমার','গাফির','ফুসসিলাত','আশ-শূরা','আয-যুখরুফ','আদ-দুখান','আল-জাসিয়া','আল-আহকাফ','মুহাম্মাদ','আল-ফাতহ','আল-হুজুরাত','ক্বাফ','আয-যারিয়াত','আত-তূর','আন-নাজম','আল-ক্বামার','আর-রাহমান','আল-ওয়াকিয়া','আল-হাদীদ','আল-মুজাদালা','আল-হাশর','আল-মুমতাহিনা','আস-সাফ','আল-জুমুআ','আল-মুনাফিকুন','আত-তাগাবুন','আত-তালাক','আত-তাহরীম','আল-মুলক','আল-কালাম','আল-হাক্কাহ','আল-মাআরিজ','নূহ','আল-জিন','আল-মুয্যাম্মিল','আল-মুদ্দাসসির','আল-কিয়ামাহ','আদ-দাহর','আল-মুরসালাত','আন-নাবা','আন-নাযিআত','আবাসা','আত-তাকউীর','আল-ইনফিতার','আল-মুতাফফিফীন','আল-ইনশিক্বাক','আল-বুরূজ','আত-তারিক','আল-আ\'লা','আল-গাশিয়া','আল-ফাজর','আল-বালাদ','আশ-শামস','আল-লাইল','আদ-দুহা','আল-ইনশিরাহ','আত-তীন','আল-আলাক','আল-কদর','আল-বাইয়্যিনাহ','আয-যিলযাল','আল-আদিয়াত','আল-কারিআ','আত-তাকাসুর','আল-আসর','আল-হুমাযাহ','আল-ফীল','কুরাইশ','আল-মাউন','আল-কাউসার','আল-কাফিরুন','আন-নাসর','আল-মাসাদ','আল-ইখলাস','আল-ফালাক','আন-নাস'];
  window.QX_BN_SURAH=BN_SURAH;
  // ---- SEARCH : 2 modes ----
  var searchMode='word';
  function isGlobalSearchContext(){
    return mode==='home' || mode==='more';
  }
  function renderSearchPopup(){
    var isGlobalSearch = isGlobalSearchContext();
    var activeSearchMode = isGlobalSearch ? 'word' : searchMode;
    box.classList.add('wide');
    box.classList.toggle('wide-fixed', activeSearchMode==='word');
    box.classList.toggle('qx-global-search', isGlobalSearch);
    box.classList.toggle('qx-quran-search', !isGlobalSearch);

    var tabsMarkup = isGlobalSearch ? '' :
      '<div class="pp-tabs" role="tablist" aria-label="সার্চের ধরন"><button id="ppTabWord" type="button" role="tab" aria-controls="ppSearchBody" tabindex="'+(searchMode==='word'?'0':'-1')+'" aria-selected="'+(searchMode==='word'?'true':'false')+'" class="'+(searchMode==='word'?'on':'')+'">শব্দ দিয়ে</button><button id="ppTabNum" type="button" role="tab" aria-controls="ppSearchBody" tabindex="'+(searchMode==='num'?'0':'-1')+'" aria-selected="'+(searchMode==='num'?'true':'false')+'" class="'+(searchMode==='num'?'on':'')+'">সূরা ও আয়াত</button></div>';

    var introMarkup = isGlobalSearch ?
      '<div class="qx-global-search-intro"><span class="ms" aria-hidden="true">explore</span><div><b>সবকিছু এক জায়গায় খুঁজুন</b><small>কুরআন, দোয়া, হাদিস, শব্দার্থ ও Quranix-এর অন্যান্য বিষয়</small></div></div>' : '';

    box.innerHTML = head((isGlobalSearch?'{{manage_search}} ':'{{search}} ')+(isGlobalSearch?'অ্যাপ সার্চ':'কুরআন সার্চ')) +
      introMarkup + tabsMarkup + '<div id="ppSearchBody"></div>';

    if(!isGlobalSearch){
      document.getElementById('ppTabWord').onclick=function(){ searchMode='word'; renderSearchPopup(); };
      document.getElementById('ppTabNum').onclick=function(){ searchMode='num'; renderSearchPopup(); };
    }

    const body = document.getElementById('ppSearchBody');
    if(activeSearchMode==='word'){
      var inputMarkup = isGlobalSearch
        ? '<label class="qx-global-search-field"><span class="ms" aria-hidden="true">search</span><input class="pp-input" id="ppWordInput" type="search" autocomplete="off" aria-label="Quranix-এর সব কনটেন্ট খুঁজুন" placeholder="কী খুঁজছেন?"></label>'
        : '<input class="pp-input" id="ppWordInput" type="search" autocomplete="off" aria-label="যেকোনো শব্দ, সূরা বা আয়াত নম্বর দিয়ে সার্চ করুন" placeholder="যেকোনো শব্দ, সূরা বা আয়াত নম্বর দিয়ে সার্চ করুন">';
      body.innerHTML=inputMarkup+'<div id="ppWordStatus" role="status" aria-live="polite" aria-atomic="true" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap">শব্দ লিখলে মিল এখানে দেখাবে।</div><div id="ppWordResults" role="group" aria-label="সার্চের ফলাফল"></div>';
      const inp = document.getElementById('ppWordInput');
      inp.focus();
      doWordSearch('');
      var recTimer=null;
      inp.oninput=function(){
        var v=inp.value.trim();
        doWordSearch(v);
        clearTimeout(recTimer);
        // Save only after typing pauses, so partial words stay out of the history
        if(v.length>=2) recTimer=setTimeout(function(){ if(window.qxSearchHistory) window.qxSearchHistory.pushHistory(v); }, 1500);
      };
    } else {
      renderNumSearch(body);
    }
  }
  function makeSearchResultsKeyboardAccessible(root, activate){
    if(!root) return;
    var items=Array.prototype.slice.call(root.querySelectorAll('.pp-result'));
    items.forEach(function(el,index){
      el.setAttribute('role','button');
      el.setAttribute('tabindex','0');
      el.setAttribute('aria-keyshortcuts','Enter Space ArrowDown ArrowUp');
      el.onkeydown=function(e){
        if(e.key==='Enter'||e.key===' '){ e.preventDefault(); activate(el); }
        else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
          e.preventDefault(); var next=index+(e.key==='ArrowDown'?1:-1);
          if(items[next]) items[next].focus();
        } else if(e.key==='Home'&&items.length){ e.preventDefault(); items[0].focus(); }
        else if(e.key==='End'&&items.length){ e.preventDefault(); items[items.length-1].focus(); }
      };
    });
  }
  function normalizeQuranSearch(value){
    return String(value==null?'':value).normalize('NFKC').toLowerCase()
      .replace(/[ً-ٰٟۖ-ۭـ]/g,'')
      .replace(/[০-৯]/g,function(c){return String(c.charCodeAt(0)-0x09E6);})
      .replace(/[٠-٩]/g,function(c){return String(c.charCodeAt(0)-0x0660);})
      .replace(/[\s\-_’'`.,:;\/]+/g,'').trim();
  }
  function renderNumSearch(body){
    var list=(typeof surahs!=='undefined'&&surahs&&surahs.length)?surahs:BN_SURAH.map(function(n,i){ return {number:i+1,englishName:n,englishNameTranslation:'',name:'',numberOfAyahs:286}; });
    function toAscii(t){ return String(t).replace(/[\u09E6-\u09EF]/g,function(c){return c.charCodeAt(0)-0x09E6;}).replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-0x0660;}).replace(/[\u06F0-\u06F9]/g,function(c){return c.charCodeAt(0)-0x06F0;}); }
    function norm(t){ return String(t).toLowerCase().replace(/[\s\-_'\u2019`.,:;\/]/g,''); }
    function bn(n){ return BN_SURAH[n-1]||''; }
    function num(n){ return typeof toBn==='function'?toBn(n):n; }
    body.innerHTML='<div class="pp-row"><select class="pp-input" id="ppSurahSel" aria-label="সূরা নির্বাচন করুন" style="flex:2"></select><select class="pp-input" id="ppAyahSel" aria-label="আয়াত নির্বাচন করুন" style="flex:1"></select></div>'+
      '<button class="pp-btn" id="ppGoBtn" type="button">যান {{chevron_right}}</button>';
    const ss = document.getElementById('ppSurahSel'), as=document.getElementById('ppAyahSel');
    // Surah names may come from a remote API; assign them as text, never as HTML.
    ss.textContent = "";
    list.forEach(function(s){
      const option = document.createElement("option");
      option.value = String(Number(s.number));
      option.textContent = String(s.number) + ". " + (bn(s.number) || String(s.englishName || "")) + " · " + String(s.englishName || "");
      ss.appendChild(option);
    });
    function fillAyah(){
      var selectedNumber=parseInt(ss.value,10);
      var s=list.find(function(item){return Number(item.number)===selectedNumber;});
      var n=s?Number(s.numberOfAyahs):286;
      if(!Number.isInteger(n) || n<1 || n>286) n=286;
      var h='<option value="0">আয়াত</option>';
      for (let i=1;i<=n;i++) h+='<option value="'+i+'">আয়াত '+i+'</option>';
      as.innerHTML=h;
    }
    ss.onchange=fillAyah; fillAyah();
    function go(s,a){ closePopup(); if(typeof openSurah!=='function') return; if(a) openSurah(s,0,a); else openSurah(s); }
    document.getElementById('ppGoBtn').onclick=function(){ go(parseInt(ss.value,10),parseInt(as.value,10)||0); };

  }
  // ---- Gray highlight of the typed word / number inside results ----
  function escHtml(t){
    return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  function buildHighlightRegex(query){
    var tokens = String(query==null?'':query).normalize('NFKC').split(/[\s:,\-]+/).filter(Boolean);
    tokens.sort(function(a,b){ return b.length-a.length; });
    var parts = [];
    tokens.forEach(function(tok){
      var ascii = tok.replace(/[০-৯]/g,function(c){return String(c.charCodeAt(0)-0x09E6);}).replace(/[٠-٩]/g,function(c){return String(c.charCodeAt(0)-0x0660);}).replace(/[۰-۹]/g,function(c){return String(c.charCodeAt(0)-0x06F0);});
      if(/^[0-9]+$/.test(ascii)){
        var bnDigits = ascii.replace(/[0-9]/g,function(d){return String.fromCharCode(0x09E6+Number(d));});
        parts.push('(?<![0-9০-৯])'+ascii+'(?![0-9০-৯])');
        parts.push('(?<![0-9০-৯])'+bnDigits+'(?![0-9০-৯])');
      } else {
        parts.push(tok.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
      }
    });
    if(!parts.length) return null;
    try{ return new RegExp(parts.join('|'),'gi'); }catch(e){ return null; }
  }
  function hl(text, re){
    text = String(text==null?'':text).normalize('NFKC');
    if(!re) return escHtml(text);
    var out = '', last = 0, m;
    re.lastIndex = 0;
    while((m = re.exec(text)) !== null){
      if(m[0] === ''){ re.lastIndex++; continue; }
      out += escHtml(text.slice(last,m.index))+'<mark class="pp-hl">'+escHtml(m[0])+'</mark>';
      last = m.index+m[0].length;
    }
    return out+escHtml(text.slice(last));
  }
  function hlSnippet(text, re, max){
    text = String(text==null?'':text).normalize('NFKC');
    var start = 0;
    if(re){
      re.lastIndex = 0;
      var m = re.exec(text);
      if(m && m.index > 30) start = m.index-30;
    }
    var part = text.slice(start,start+max);
    return (start>0?'…':'')+hl(part,re)+(start+max<text.length?'…':'');
  }

  var globalTranslationIndexCache = Object.create(null);
  var globalSearchSequence = 0;
  async function getGlobalTranslationIndex(edition){
    if(globalTranslationIndexCache[edition]) return globalTranslationIndexCache[edition];
    var promise=(async function(){
      var all=[];
      if(!window.quranixPackageStore || typeof window.quranixPackageStore.getTranslation!=='function') return all;
      var next=1, workers=[];
      async function worker(){
        while(next<=114){
          var surahNo=next++;
          try{
            var chapter=await window.quranixPackageStore.getTranslation(edition,surahNo);
            if(Array.isArray(chapter)){
              var meta=(typeof LOCAL!=='undefined'&&LOCAL&&LOCAL.meta)?LOCAL.meta[surahNo-1]:null;
              var surah=(typeof surahs!=='undefined'&&surahs)?surahs.find(function(x){return Number(x.number)===surahNo;}):null;
              chapter.forEach(function(row){
                var text=row && (row.bn||row.text||row.translation||'');
                if(text) all.push({surah:surahNo,ayah:Number(row.no)||0,name:(meta&&meta.en)||(surah&&surah.englishName)||('সূরা '+surahNo),text:String(text)});
              });
            }
          }catch(e){}
        }
      }
      for(var i=0;i<6;i++) workers.push(worker());
      await Promise.all(workers);
      return all;
    })();
    globalTranslationIndexCache[edition]=promise;
    try{return await promise;}catch(e){delete globalTranslationIndexCache[edition];return [];}
  }
  async function appendGlobalTranslationResults(query,hre,host,sequence){
    if(!host || String(query).trim().length<2 || typeof currentEdition==='undefined' || currentEdition==='bn.bengali' || !window.quranixPackageStore) return;
    var edition=currentEdition;
    var rows=await getGlobalTranslationIndex(edition);
    if(sequence!==globalSearchSequence || !host.isConnected) return;
    var q=normalizeQuranSearch(query), matches=[];
    for(var i=0;i<rows.length && matches.length<8;i++){
      var r=rows[i];
      if(normalizeQuranSearch(r.text).includes(q)){
        matches.push('<div class="pp-result" data-ayah="'+r.surah+':'+r.ayah+'" role="button" tabindex="0"><b>'+hl(r.name,hre)+' · আয়াত '+hl(r.ayah,hre)+'</b><small>'+hlSnippet(r.text,hre,125)+'</small></div>');
      }
    }
    if(matches.length){
      host.innerHTML='<div class="pp-mini" style="margin:14px 0 6px;font-weight:800;color:var(--qx-main-color)">নির্বাচিত অনুবাদ · '+(typeof toBn==='function'?toBn(matches.length):matches.length)+'</div>'+matches.join('');
      host.querySelectorAll('[data-ayah]').forEach(function(el){
        var activate=function(){var p=el.dataset.ayah.split(':');if(typeof openSurah==='function')openSurah(Number(p[0]),0,Number(p[1]));};
        el.onclick=activate;
        el.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();activate();}};
      });
      var status=document.getElementById('ppWordStatus');
      if(status){var total=document.querySelectorAll('#ppWordResults [data-surah],#ppWordResults [data-ayah],#ppWordResults [data-global]').length;status.textContent='মোট '+total+'টি ফলাফল দেখানো হয়েছে।';}
    }
  }

  // ---- GLOBAL CONTENT SEARCH (Home + More) ----
  function globalSearchMatch(query, fields){
    var q=normalizeQuranSearch(query);
    if(!q) return false;
    return fields.some(function(v){ return normalizeQuranSearch(v).includes(q); });
  }
  function buildGlobalSearchResults(query, hre){
    var groups=[];
    function addGroup(label, rows){
      if(rows.length) groups.push('<div class="pp-mini" style="margin:14px 0 6px;font-weight:800;color:var(--qx-main-color)">'+label+' · '+(typeof toBn==='function'?toBn(rows.length):rows.length)+'</div>'+rows.join(''));
    }
    function row(type, key, title, detail){
      return '<div class="pp-result" data-global="'+type+'" data-gid="'+String(key).replace(/"/g,'&quot;')+'"><b>'+hl(title,hre)+'</b><small>'+hlSnippet(detail,hre,125)+'</small></div>';
    }

    // Dua
    var rows=[];
    if(typeof DUAS!=='undefined' && Array.isArray(DUAS)){
      DUAS.forEach(function(group,gi){
        (group[1]||[]).forEach(function(d,di){
          if(globalSearchMatch(query,[group[0],d[0],d[1],d[2],d[3]]))
            rows.push(row('dua',gi+':'+di,d[0],group[0]+' · '+d[2]+' · '+d[3]));
        });
      });
    }
    addGroup('দোয়া',rows.slice(0,6));

    // Tasbih / Dhikr
    rows=[];
    if(typeof DHIKR!=='undefined' && Array.isArray(DHIKR)){
      DHIKR.forEach(function(d){
        if(globalSearchMatch(query,d)) rows.push(row('dhikr',d[0],d[1],d[2]||'তাসবিহের জিকির'));
      });
    }
    addGroup('তাসবিহ',rows.slice(0,6));

    // Hadith collections currently bundled with the app
    rows=[];
    if(typeof HADITH_DATA!=='undefined' && HADITH_DATA){
      Object.keys(HADITH_DATA).forEach(function(pkg){
        (HADITH_DATA[pkg]||[]).forEach(function(h,i){
          if(globalSearchMatch(query,h)) rows.push(row('hadith',pkg+':'+i,h[0],h[2]+' · '+h[3]));
        });
      });
    }
    if(typeof HADITH_LOCAL_BOOKS!=='undefined' && Array.isArray(HADITH_LOCAL_BOOKS)){
      HADITH_LOCAL_BOOKS.forEach(function(b){
        if(globalSearchMatch(query,[b.name,b.id])) rows.push(row('hadith-book',b.id,b.name,(typeof toBn==='function'?toBn(b.chapters):b.chapters)+' অধ্যায় · হাদিসগ্রন্থ'));
      });
    }
    addGroup('Hadith',rows.slice(0,8));

    // Ramadan article content
    rows=[];
    if(typeof RAMADAN_ARTICLE!=='undefined' && RAMADAN_ARTICLE){
      if(globalSearchMatch(query,[RAMADAN_ARTICLE.intro])) rows.push(row('ramadan','intro','রমজান — পরিচিতি',RAMADAN_ARTICLE.intro));
      (RAMADAN_ARTICLE.quotes||[]).forEach(function(q,i){
        if(globalSearchMatch(query,[q.kind,q.ar,q.bn,q.ref])) rows.push(row('ramadan',String(i),q.kind+' — '+q.ref,q.bn));
      });
    }
    addGroup('রমজান',rows.slice(0,6));

    // Quranic dictionary
    rows=[];
    if(typeof QX_DICT150!=='undefined' && Array.isArray(QX_DICT150)){
      QX_DICT150.forEach(function(d,i){
        if(globalSearchMatch(query,[d[1],d[2],d[3],d[6]]))
          rows.push(row('dict',String(i),d[2],d[1]+' · '+(d[6]||'')+' · '+(d[3]||'')));
      });
    }
    addGroup('Dictionary · শব্দার্থ',rows.slice(0,6));

    // 99 Names
    rows=[];
    if(typeof ASMA_DATA!=='undefined' && Array.isArray(ASMA_DATA)){
      ASMA_DATA.forEach(function(d,i){
        if(globalSearchMatch(query,d)) rows.push(row('asma',String(i),d[1]+' — '+d[2],d[0]+' · সূরা '+d[3]+' · '+d[4]));
      });
    }
    addGroup('৯৯ নাম · আসমাউল হুসনা',rows.slice(0,6));

    // Quran topic index
    rows=[];
    if(typeof QX_TOPICS!=='undefined' && Array.isArray(QX_TOPICS)){
      QX_TOPICS.forEach(function(t,i){
        if(globalSearchMatch(query,[t.bn,t.ar])) rows.push(row('topic',String(i),t.bn,t.ar+' · কুরআনে '+(typeof toBn==='function'?toBn(t.count):t.count)+' বার'));
      });
    }
    addGroup('কুরআনের বিষয়',rows.slice(0,6));

    // Kalima and other bundled short Islamic text
    rows=[];
    if(typeof KALIMA_DATA!=='undefined' && Array.isArray(KALIMA_DATA)){
      KALIMA_DATA.forEach(function(k,i){
        if(globalSearchMatch(query,[k.title,k.ar,k.bn,k.ref]))
          rows.push(row('kalima',String(i),k.title,k.bn+' · '+k.ref));
      });
    }
    addGroup('কালিমা',rows.slice(0,6));

    // More-menu features and readable pages (titles/descriptions only; no personal Tracker records)
    var features=[
      ['khatam','খতম প্ল্যান','পড়ার পরিকল্পনা'],
      ['asma','৯৯ নাম','আসমাউল হুসনা'],
      ['dict','শব্দার্থ','কুরআনের ১৫০টি জরুরি শব্দ'],
      ['zakat','যাকাত','যাকাতের পরিচিতি'],
      ['hajj','হজ্জ','হজ্জের পরিচিতি'],
      ['books','বই ও অনুচ্ছেদ','বই ও লেখা'],
      ['tracker','ট্র্যাকার','প্রতিদিনের হিসাব'],
      ['saved','সংরক্ষিত','বুকমার্ক ও ফেভারিট'],
      ['downloads','ডাউনলোড ম্যানেজার','অফলাইন কনটেন্ট'],
      ['backup','ব্যাকআপ ও রিস্টোর','ডেটা সংরক্ষণ ও পুনরুদ্ধার'],
      ['settings','সেটিংস','অ্যাপের পছন্দ ও কাস্টমাইজেশন'],
      ['pwa','Quranix অ্যাপ','ইনস্টল ও অ্যাপ ব্যবহার'],
      ['help','Help Center','ব্যবহার নির্দেশিকা'],
      ['share','শেয়ার','Quranix অন্যদের জানান'],
      ['donate','সহযোগিতা করুন','Quranix-কে সহায়তা']
    ];
    rows=[];
    features.forEach(function(f){
      if(globalSearchMatch(query,f)) rows.push(row('feature',f[0],f[1],f[2]));
    });
    if(typeof QX_SECTIONS!=='undefined' && QX_SECTIONS){
      Object.keys(QX_SECTIONS).forEach(function(k){
        var s=QX_SECTIONS[k];
        if(globalSearchMatch(query,[s.title,s.sub])) rows.push(row('feature',k,s.title,s.sub||'Quranix বিভাগ'));
      });
    }
    addGroup('অন্যান্য ফিচার ও পেজ',rows.slice(0,8));
    return groups.join('');
  }
  function activateGlobalSearchResult(el){
    var type=el.dataset.global, key=el.dataset.gid||'';
    closePopup();
    if(type==='dua'){
      var p=key.split(':').map(Number), d=(typeof DUAS!=='undefined'&&DUAS[p[0]]&&DUAS[p[0]][1])?DUAS[p[0]][1][p[1]]:null;
      if(typeof setMode==='function') setMode('dua');
      if(d) setTimeout(function(){
        var cards=Array.prototype.slice.call(document.querySelectorAll('#app .qx-dua-page .qx-sec-card'));
        var target=cards.find(function(c){return c.textContent.indexOf(d[0])>=0;});
        if(target) target.scrollIntoView({behavior:'smooth',block:'center'});
      },80);
    } else if(type==='dhikr'){
      if(typeof ts!=='undefined'&&ts){ ts.k=key; if(typeof lsSet==='function') lsSet('tasbih',ts); }
      if(typeof setMode==='function') setMode('tasbih');
    } else if(type==='hadith'){
      var hp=key.split(':');
      if(typeof openHadithDetail==='function') openHadithDetail(hp[0],Number(hp[1]));
      else if(typeof setMode==='function') setMode('hadith');
    } else if(type==='hadith-book'){
      if(typeof openLocalHadithBook==='function') openLocalHadithBook(key);
      else if(typeof setMode==='function') setMode('hadith');
    } else if(type==='ramadan'){
      if(typeof setMode==='function') setMode('ramadan');
      if(key!=='intro') setTimeout(function(){
        var cards=Array.prototype.slice.call(document.querySelectorAll('#app .qx-sec-page .qx-sec-card'));
        var target=cards[Number(key)+1];
        if(target) target.scrollIntoView({behavior:'smooth',block:'center'});
      },80);
    } else if(type==='dict'){
      var idx=Number(key);
      if(typeof QX_DICT150!=='undefined'&&QX_DICT150[idx]&&typeof renderDict150Detail==='function') renderDict150Detail(QX_DICT150[idx],idx+1);
      else if(typeof setMode==='function') setMode('dict');
    } else if(type==='asma'){
      if(typeof openAsmaDetail==='function') openAsmaDetail(Number(key));
      else if(typeof setMode==='function') setMode('asma');
    } else if(type==='kalima'){
      var ki=Number(key), kd=typeof KALIMA_DATA!=='undefined'?KALIMA_DATA[ki]:null;
      if(typeof setMode==='function') setMode('kalima');
      if(kd) setTimeout(function(){
        var cards=Array.prototype.slice.call(document.querySelectorAll('#app .qx-sec-page .qx-sec-card'));
        var target=cards.find(function(c){return c.textContent.indexOf(kd.title)>=0;});
        if(target){target.classList.add('open');target.scrollIntoView({behavior:'smooth',block:'center'});}
      },100);
    } else if(type==='topic'){
      var topic=typeof QX_TOPICS!=='undefined'?QX_TOPICS[Number(key)]:null;
      if(topic&&topic.ayahs&&topic.ayahs[0]&&typeof openSurah==='function') openSurah(topic.ayahs[0][0],0,topic.ayahs[0][1]);
      else if(typeof setMode==='function'){ tab='topic'; setMode('quran'); }
    } else if(type==='feature'){
      if(key==='khatam'&&typeof window.renderKhatamPopup==='function') window.renderKhatamPopup();
      else if(['downloads','backup','settings','pwa','help','share'].indexOf(key)!==-1 && typeof window.openGridPopup==='function') window.openGridPopup(key);
      else if(key==='donate' && typeof window.qxOpenDonate==='function') window.qxOpenDonate();
      else if(key==='donate'){ /* Do nothing when the support page is missing; setMode('donate') must not be called */ }
      else if(typeof setMode==='function') setMode(key);
    }
  }

  // Recent and favorite searches, shown while the search box is empty
  function renderSearchRecents(host){
    var api=window.qxSearchHistory; if(!api) return;
    var hist=api.getHistory().map(function(x){ return typeof x==='object'?x.q:x; }).slice(0,12);
    var fav=api.getFav().slice(0,12);
    if(!hist.length && !fav.length) return;
    var wrap=document.createElement('div'); wrap.className='pp-recent';
    function pick(q){
      var inp=document.getElementById('ppWordInput'); if(!inp) return;
      inp.value=q; inp.focus(); doWordSearch(q);
    }
    function section(title, list, isFav){
      if(!list.length) return;
      var head=document.createElement('div'); head.className='pp-recent-head';
      var t=document.createElement('b'); t.textContent=title; head.appendChild(t);
      if(!isFav){
        var clear=document.createElement('button'); clear.type='button'; clear.className='pp-recent-clear'; clear.textContent='সব মুছুন';
        clear.onclick=function(){
          if(typeof qxConfirm==='function') qxConfirm('সাম্প্রতিক খোঁজের তালিকা মুছবেন?','মুছুন',function(){ api.clearHistory(); doWordSearch(''); });
          else { api.clearHistory(); doWordSearch(''); }
        };
        head.appendChild(clear);
      }
      wrap.appendChild(head);
      var row=document.createElement('div'); row.className='pp-recent-list';
      list.forEach(function(q){
        var chip=document.createElement('span'); chip.className='pp-recent-chip';
        var go=document.createElement('button'); go.type='button'; go.className='pp-recent-go'; go.textContent=q; go.onclick=function(){ pick(q); };
        var star=document.createElement('button'); star.type='button'; star.className='pp-recent-ic';
        star.setAttribute('aria-label', api.isFav(q)?'প্রিয় থেকে সরান':'প্রিয় করুন');
        star.innerHTML=qxIco('star', api.isFav(q));
        star.onclick=function(){ api.toggleFav(q); doWordSearch(''); };
        chip.append(go, star);
        if(!isFav){
          var del=document.createElement('button'); del.type='button'; del.className='pp-recent-ic';
          del.setAttribute('aria-label','মুছুন'); del.innerHTML=qxIco('close');
          del.onclick=function(){ api.removeHistory(q); doWordSearch(''); };
          chip.appendChild(del);
        }
        row.appendChild(chip);
      });
      wrap.appendChild(row);
    }
    section('প্রিয় খোঁজ', fav, true);
    section('সাম্প্রতিক খোঁজ', hist, false);
    host.appendChild(wrap);
  }
  function doWordSearch(word){
    const resEl = document.getElementById('ppWordResults'); if(!resEl) return;
    const statusEl = document.getElementById('ppWordStatus');
    if(!word){
      resEl.innerHTML=isGlobalSearchContext()
        ? '<div class="pp-empty">কুরআন, দোয়া, হাদিস, শব্দার্থ বা কোনো ফিচারের নাম লিখে খুঁজুন।</div>'
        : '<div class="pp-empty">সূরার নাম, আয়াতের শব্দ বা সংখ্যা লিখলে ফলাফল এখানে দেখাবে।</div>';
      if(statusEl) statusEl.textContent='শব্দ লিখলে সার্চের মিল এখানে দেখাবে।';
      renderSearchRecents(resEl);
      return;
    }
    var lw=normalizeQuranSearch(word);
    var hre=buildHighlightRegex(word);
    var out='';
    // Direct jump: "2:255", "২ ২৫৫" (Bengali digits) or surah name + ayah ("baqara 255", "বাকারা ২৫৫")
    try{
      var asciiWord=String(word).replace(/[০-৯]/g,function(c){return String(c.charCodeAt(0)-0x09E6);}).replace(/[٠-٩]/g,function(c){return String(c.charCodeAt(0)-0x0660);}).replace(/[۰-۹]/g,function(c){return String(c.charCodeAt(0)-0x06F0);});
      var directNums=(asciiWord.match(/\d+/g)||[]).map(Number);
      var directText=normalizeQuranSearch(asciiWord.replace(/\d+/g,' '));
      var allSurahs=(typeof surahs!=='undefined'?surahs:[]);
      var directPairs=[];
      if(directNums.length>=2 && !directText){
        if(directNums[0]>=1 && directNums[0]<=114){
          var ds=allSurahs.find(function(x){return x.number===directNums[0];}) || {number:directNums[0],englishName:'সূরা '+directNums[0],name:'',numberOfAyahs:0};
          directPairs.push([ds,directNums[1]]);
        }
      } else if(directNums.length>=1 && directText){
        allSurahs.forEach(function(s){
          if(normalizeQuranSearch(s.englishName).includes(directText) || normalizeQuranSearch(s.englishNameTranslation||'').includes(directText) || normalizeQuranSearch(s.name||'').includes(directText) || normalizeQuranSearch(BN_SURAH[s.number-1]||'').includes(directText)) directPairs.push([s,directNums[0]]);
        });
      }
      directPairs.slice(0,4).forEach(function(p){
        var s=p[0], ay=p[1];
        if(ay>=1 && (!s.numberOfAyahs || ay<=s.numberOfAyahs)){
          var tx=''; try{ tx=(LOCAL&&LOCAL.bn&&LOCAL.bn[s.number-1]&&LOCAL.bn[s.number-1][ay-1])||''; }catch(e){}
          out+='<div class="pp-result" data-ayah="'+s.number+':'+ay+'"><b>'+hl(s.englishName,hre)+' · আয়াত '+hl(ay,hre)+'</b><small>'+(tx?hlSnippet(tx,hre,120):'সরাসরি এই আয়াতে যান')+'</small></div>';
        } else {
          out+='<div class="pp-result" data-surah="'+s.number+'"><b>'+hl(s.number,hre)+'. '+hl(s.englishName,hre)+(s.name?' - '+hl(s.name,hre):'')+'</b><small>এই সূরায় মাত্র '+s.numberOfAyahs+'টি আয়াত — সূরাটি খুলুন</small></div>';
        }
      });
    }catch(e){}
    // Surah name matches
    var sList=(typeof surahs!=='undefined'?surahs:[]).filter(function(s){ return normalizeQuranSearch(s.number)===lw || normalizeQuranSearch(s.englishName).includes(lw) || normalizeQuranSearch(s.englishNameTranslation||'').includes(lw) || normalizeQuranSearch(s.name||'').includes(lw) || normalizeQuranSearch(BN_SURAH[s.number-1]||'').includes(lw); });
    sList.slice(0,8).forEach(function(s){
      out+='<div class="pp-result" data-surah="'+s.number+'"><b>'+hl(s.number,hre)+'. '+hl(s.englishName,hre)+' - '+hl(s.name,hre)+'</b><small>'+hl(s.englishNameTranslation||'',hre)+' · '+(s.revelationType==='Meccan'?'মাক্কী':'মাদানী')+' · আয়াত '+s.numberOfAyahs+'</small></div>';
    });
    // Ayah text matches (LOCAL bn/ar)
    var ayahCount=0;
    try{
      if(typeof LOCAL!=='undefined' && LOCAL && LOCAL.bn){
        for (let si=0; si<LOCAL.bn.length && ayahCount<8; si++){
          var arr=LOCAL.bn[si]||[];
          for (let ai=0; ai<arr.length && ayahCount<8; ai++){
            var bnTxt=arr[ai]||'';
            var arTxt=(LOCAL.ar && LOCAL.ar[si] && LOCAL.ar[si][ai])?LOCAL.ar[si][ai]:'';
            if(normalizeQuranSearch(bnTxt).includes(lw) || normalizeQuranSearch(arTxt).includes(lw)){
              var sObj=(typeof surahs!=='undefined')?surahs.find(function(x){return x.number===si+1}):null;
              var sName=sObj?sObj.englishName:'সূরা '+(si+1);
              out+='<div class="pp-result" data-ayah="'+(si+1)+':'+(ai+1)+'"><b>'+hl(sName,hre)+' · আয়াত '+hl(ai+1,hre)+'</b><small>'+hlSnippet(bnTxt,hre,120)+'</small></div>';
              ayahCount++;
            }
          }
        }
      }
    }catch(e){}
    if(isGlobalSearchContext() && word){
      var quranMatchCount=(out.match(/class="pp-result"/g)||[]).length;
      if(quranMatchCount) out='<div class="pp-mini" style="margin:14px 0 6px;font-weight:800;color:var(--qx-main-color)">কুরআন · '+(typeof toBn==='function'?toBn(quranMatchCount):quranMatchCount)+'</div>'+out;
      out += buildGlobalSearchResults(word,hre);
    }
    if(!out) out='<div class="pp-mini">কিছু পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।</div>';
    resEl.innerHTML=out;
    var requestSequence=++globalSearchSequence;
    if(isGlobalSearchContext()){
      var extraHost=document.createElement('div');
      extraHost.id='ppGlobalTranslationResults';
      resEl.appendChild(extraHost);
      appendGlobalTranslationResults(word,hre,extraHost,requestSequence);
    }
    var resultCount=resEl.querySelectorAll('[data-surah],[data-ayah],[data-global]').length;
    if(statusEl) statusEl.textContent=resultCount?'মোট '+resultCount+'টি ফলাফল দেখানো হয়েছে।':'কোনো ফলাফল পাওয়া যায়নি।';
    function activateWordResult(el){
      if(el.dataset.global){ activateGlobalSearchResult(el); return; }
      closePopup();
      if(el.dataset.surah && typeof openSurah==='function') openSurah(parseInt(el.dataset.surah,10));
      else if(el.dataset.ayah && typeof openSurah==='function'){ var parts=el.dataset.ayah.split(':'); openSurah(parseInt(parts[0],10),0,parseInt(parts[1],10)); }
    }
    makeSearchResultsKeyboardAccessible(resEl,activateWordResult);
    resEl.querySelectorAll('[data-surah],[data-ayah]').forEach(function(el){ el.onclick=function(){ activateWordResult(el); }; });
    // Also sync home list filtering
    if(qEl && mode==='quran'){ qEl.value=word; }
  }
  // ---- FILTER ----
  function renderFilterPopup(){
    var labels={all:'সব সূরা',Meccan:'মাক্কী',Medinan:'মাদানী',juz:'পারা',topic:'বিষয়ভিত্তিক আয়াত',dict:'শব্দার্থ',bm:'সংরক্ষিত'};
    var html=head('{{filter_list}} সূরা ফিল্টার');
    ['all','topic','dict','juz','Meccan','Medinan','bm'].forEach(function(k){
      html+='<button type="button" class="pp-opt'+(tab===k?' on':'')+'" data-tab="'+k+'" aria-pressed="'+(tab===k?'true':'false')+'">'+labels[k]+'<span aria-hidden="true">'+(tab===k?'{{check}}':'')+'</span></button>';
    });
    box.innerHTML=html;
    box.querySelectorAll('[data-tab]').forEach(function(el){ el.onclick=function(){ tab=el.dataset.tab; if(qEl) qEl.value=''; if(typeof renderTabs==='function') renderTabs(); if(typeof renderHome==='function') renderHome(); refreshMinis(); closePopup(); }; });
    var selectedOption=box.querySelector('[data-tab="'+tab+'"]');
    if(selectedOption) selectedOption.focus();
  }
  function refreshMinis(){
    var labels={all:'সব সূরা',Meccan:'মাক্কী',Medinan:'মাদানী',juz:'পারা',topic:'বিষয়ভিত্তিক আয়াত',dict:'শব্দার্থ',bm:'সংরক্ষিত'};
    const activeTab=(typeof mode!=='undefined'&&mode==='saved')?'bm':tab;
    const f = document.getElementById('gFilterMini'); if(f) f.textContent=(labels[activeTab]||'সব সূরা')+' {{chevron_right}}';
    var v=transOrig?transOrig.value:'bn.bengali'; const t = document.getElementById('gTransMini'); if(t) t.textContent=(v==='bn.zakaria'?'ড. আবু বকর যাকারিয়া':'মুহিউদ্দীন খান')+' {{chevron_right}}';
    var tf=TAFSIRS.find(function(x){return x[0]===tafsirId}); const tm = document.getElementById('gTafsirMini'); if(tm) tm.textContent=(tf?tf[1]:'')+' {{chevron_right}}';
    var cur=(typeof currentReciter!=='undefined')?currentReciter:'Saood_ash-Shuraym_128kbps'; try{cur=JSON.parse(cur);}catch(e){} var rn=(typeof getReciterName==='function')?getReciterName(cur):cur; const r = document.getElementById('gReciterMini'); if(r) r.textContent=rn+' {{chevron_right}}';
  }
  // ---- TRANSLATION ----
  function renderTransPopup(){
    var v=transOrig?transOrig.value:'bn.bengali';
    box.innerHTML=head('{{translate}} অনুবাদ') +
      '<div class="pp-opt'+(v==='bn.bengali'?' on':'')+'" data-trans="bn.bengali">মাওলানা মুহিউদ্দীন খান<span>'+(v==='bn.bengali'?'{{check}}':'')+'</span></div>' +
      '<div class="pp-opt'+(v==='bn.zakaria'?' on':'')+'" data-trans="bn.zakaria">ড. আবু বকর মুহাম্মাদ যাকারিয়া<span>'+(v==='bn.zakaria'?'{{check}}':'')+'</span></div>';
    box.querySelectorAll('[data-trans]').forEach(function(el){ el.onclick=function(){ if(transOrig){ transOrig.value=el.dataset.trans; transOrig.dispatchEvent(new Event('change')); } refreshMinis(); closePopup(); }; });
  }
  if(transOrig) transOrig.addEventListener('change', refreshMinis);
  // ---- TAFSIR ----
  function renderTafsirPopup(){
    var cur=(typeof tafsirId!=='undefined')?tafsirId:164;
    var html=head('{{auto_stories}} তাফসির');
    TAFSIRS.forEach(function(t){ html+='<div class="pp-opt'+(t[0]===cur?' on':'')+'" data-taf="'+t[0]+'">'+t[1]+'<span>'+(t[0]===cur?'{{check}}':'')+'</span></div>'; });

    box.innerHTML=html;
    box.querySelectorAll('[data-taf]').forEach(function(el){ el.onclick=function(){ tafsirId=parseInt(el.dataset.taf,10); lsSet('tafsirId',tafsirId); refreshMinis(); closePopup(); }; });
  }
  // ---- RECITER ----
  function renderReciterPopup(){
    var cur=(typeof currentReciter!=='undefined')?currentReciter:'Saood_ash-Shuraym_128kbps'; try{cur=JSON.parse(cur);}catch(e){}
    var html=head('{{headphones}} তেলাওয়াতকারী');
    (typeof RECITERS!=='undefined'?RECITERS:[]).forEach(function(r){ html+='<div class="pp-opt'+(r[0]===cur?' on':'')+'" data-rec="'+r[0]+'">'+r[1]+'<span>'+(r[0]===cur?'{{check}}':'')+'</span></div>'; });
    box.innerHTML=html;
    box.querySelectorAll('[data-rec]').forEach(function(el){ el.onclick=function(){ try{ if(typeof currentReciter!=='undefined') currentReciter=el.dataset.rec; localStorage.setItem('reciter', JSON.stringify(el.dataset.rec)); if(typeof lsSet==='function') lsSet('reciter', el.dataset.rec); const al = document.getElementById('audioReciterLabel'); if(al) al.textContent=(function(n){n=n.cloneNode(true);n.querySelectorAll('.ms').forEach(function(x){x.remove()});return n.textContent})(el).trim();  }catch(e){} refreshMinis(); closePopup(); }; });
  }
  // ---- FONT ----
  function getFs(){ try{ return parseInt(localStorage.getItem('fs'))||30; }catch(e){ return 30; } }

  // ---- READING TYPOGRAPHY (Arabic/BN line-height, width, spacing) ----
  function qxGetTypography(){
    var def={arLh:2.1,bnLh:1.9,contentMax:720,paraGap:12,letterSp:0};
    try{
      var v=lsGet("qx_reading_typography", null);
      if(v && typeof v==="object") return {arLh: (typeof v.arLh==="number"?v.arLh:def.arLh), bnLh:(typeof v.bnLh==="number"?v.bnLh:def.bnLh), contentMax:(typeof v.contentMax==="number"?v.contentMax:def.contentMax), paraGap:(typeof v.paraGap==="number"?v.paraGap:def.paraGap), letterSp:(typeof v.letterSp==="number"?v.letterSp:def.letterSp)};
    }catch(e){}
    return def;
  }
  function qxApplyTypography(cfg){
    var c=cfg||qxGetTypography();
    try{
      document.documentElement.style.setProperty("--qx-ar-lh", String(c.arLh));
      document.documentElement.style.setProperty("--qx-bn-lh", String(c.bnLh));
      document.documentElement.style.setProperty("--qx-content-max", c.contentMax+"px");
      document.documentElement.style.setProperty("--qx-para-gap", c.paraGap+"px");
      document.documentElement.style.setProperty("--qx-ar-ls", c.letterSp+"px");
    }catch(e){}
  }
  function qxSetTypography(patch){
    var cur=qxGetTypography();
    var next=Object.assign({},cur,patch);
    lsSet("qx_reading_typography", next);
    qxApplyTypography(next);
    return next;
  }
  try{ qxApplyTypography(); }catch(e){}
  // ---- END TYPOGRAPHY ----


  function renderFontPopup(){
    var arFs=getFs(); var bnFs=(typeof appPrefs!=='undefined'&&appPrefs.bnFs)?appPrefs.bnFs:16;
    var uiPct=(appPrefs.uiSize==='lite'?125:(appPrefs.uiSize==='medium'?112:100));
    var curArName=(function(){ try{ var f=AR_FONTS.find(function(x){return x[0]===appPrefs.arFont;}); return f?f[1]:'Scheherazade New'; }catch(e){ return 'Scheherazade New'; } })();
    var curBnName=(function(){ try{ var f=BN_FONTS.find(function(x){return x[0]===appPrefs.bnFont;}); return f?f[1]:'Hind Siliguri'; }catch(e){ return 'Hind Siliguri'; } })();
    var typo=qxGetTypography();
    box.innerHTML=head('{{text_fields}} ফন্ট সেটিংস') +
      '<div class="set-sec">' +
        '<div class="set-row set-choice-row"><b class="set-label">অ্যাপের সাইজ</b><span class="set-choice-value"><small>'+uiPct+'%</small></span></div>' +
        '<div class="set-row"><span class="set-label">আরবি আকার</span><span class="set-choice-value"><small>'+arFs+'px</small><span class="ms" aria-hidden="true">text_fields</span></span><div class="set-stepper"><button type="button" id="ppArMinus" aria-label="আরবি আকার কমান">A−</button><button type="button" id="ppArPlus" aria-label="আরবি আকার বাড়ান">A+</button></div></div>' +
        '<div class="set-row"><span class="set-label">বাংলা আকার</span><span class="set-choice-value"><small>'+bnFs+'px</small></span><div class="set-stepper"><button type="button" id="ppBnMinus" aria-label="বাংলা আকার কমান">অ−</button><button type="button" id="ppBnPlus" aria-label="বাংলা আকার বাড়ান">অ+</button></div></div>' +
      '</div>' +
      '<div class="set-sec">' +
        '<button class="set-row set-choice-row" id="ppArFontRow" type="button" style="width:100%;text-align:left"><b class="set-label">আরবি ফন্ট</b><span class="set-choice-value"><small>'+curArName+'</small><span class="ms" aria-hidden="true">chevron_right</span></span></button>' +
        '<button class="set-row set-choice-row" id="ppBnFontRow" type="button" style="width:100%;text-align:left"><b class="set-label">বাংলা ফন্ট</b><span class="set-choice-value"><small>'+curBnName+'</small><span class="ms" aria-hidden="true">chevron_right</span></span></button>' +
      '</div>' +
      '<div class="set-sec" style="gap:10px">' +
        '<div class="pp-mini" style="font-weight:700;color:var(--qx-main-color)">পাঠের টাইপোগ্রাফি</div>' +
        '<div class="qx-typo-row"><div class="qx-typo-label"><b>আরবি লাইন হাইট</b><small id="qxArLhVal">'+typo.arLh+'</small></div><input type="range" min="1.6" max="3" step="0.1" value="'+typo.arLh+'" id="qxArLh" class="qx-font-slider" style="width:100%"></div>' +
        '<div class="qx-typo-row"><div class="qx-typo-label"><b>বাংলা লাইন হাইট</b><small id="qxBnLhVal">'+typo.bnLh+'</small></div><input type="range" min="1.4" max="2.6" step="0.1" value="'+typo.bnLh+'" id="qxBnLh" class="qx-font-slider" style="width:100%"></div>' +
        '<div class="qx-typo-row"><div class="qx-typo-label"><b>কন্টেন্ট প্রস্থ</b><small id="qxContentMaxVal">'+typo.contentMax+'px</small></div><input type="range" min="600" max="960" step="20" value="'+typo.contentMax+'" id="qxContentMax" class="qx-font-slider" style="width:100%"></div>' +
        '<div class="qx-typo-row"><div class="qx-typo-label"><b>প্যারাগ্রাফ ফাঁক</b><small id="qxParaGapVal">'+typo.paraGap+'px</small></div><input type="range" min="4" max="32" step="2" value="'+typo.paraGap+'" id="qxParaGap" class="qx-font-slider" style="width:100%"></div>' +
        '<div class="qx-typo-row"><div class="qx-typo-label"><b>আরবি লেটার স্পেস</b><small id="qxLetterSpVal">'+typo.letterSp+'px</small></div><input type="range" min="0" max="2" step="0.2" value="'+typo.letterSp+'" id="qxLetterSp" class="qx-font-slider" style="width:100%"></div>' +
        '<div class="qx-typo-preview" style="margin-top:8px;padding:10px;border:1px dashed var(--qx-border);border-radius:12px"><div class="ar" style="font-size:20px;text-align:right" id="qxTypoPreviewAr">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div><div class="bn" style="font-size:14px;margin-top:6px" id="qxTypoPreviewBn">পরম করুণাময় অসীম দয়ালু আল্লাহর নামে</div></div>' +
        '<button class="pp-btn" id="qxTypoReset" type="button" style="background:var(--qx-card-bg);color:var(--qx-text-color);border:1px solid var(--qx-border)">ডিফল্টে ফেরান</button>' +
      '</div>';
    var appRow=box.querySelector('.set-choice-row');
    if(appRow){
      var appSelect=document.createElement('select'); appSelect.className='set-choice-select'; appSelect.setAttribute('aria-label','অ্যাপের সাইজ');
      [['small','Small'],['medium','Medium'],['lite','Large']].forEach(function(pair){ var opt=document.createElement('option'); opt.value=pair[0]; opt.textContent=pair[1]; opt.selected=(appPrefs.uiSize||'small')===pair[0]; appSelect.appendChild(opt); });
      appSelect.onchange=function(){ appPrefs.uiSize=appSelect.value; lsSet('appPrefs',appPrefs); applyAppPrefs(); renderFontPopup(); };
      var ctrl=document.createElement('span'); ctrl.className='set-choice-control'; ctrl.appendChild(appSelect);
      var arrow=document.createElement('span'); arrow.className='ms'; arrow.textContent='chevron_right'; ctrl.appendChild(arrow);
      appRow.querySelector('.set-choice-value').replaceWith(ctrl);
    }
    document.getElementById('ppArMinus').onclick=function(){ var v=Math.max(20,getFs()-2); localStorage.setItem('fs', String(v)); document.documentElement.style.setProperty('--qx-fs-ar-base', v+'px'); renderFontPopup(); };
    document.getElementById('ppArPlus').onclick=function(){ var v=Math.min(48,getFs()+2); localStorage.setItem('fs', String(v)); document.documentElement.style.setProperty('--qx-fs-ar-base', v+'px'); renderFontPopup(); };
    document.getElementById('ppBnMinus').onclick=function(){ if(typeof appPrefs==='undefined') return; appPrefs.bnFs=Math.max(13,(appPrefs.bnFs||16)-1); lsSet('appPrefs',appPrefs); applyAppPrefs(); renderFontPopup(); };
    document.getElementById('ppBnPlus').onclick=function(){ if(typeof appPrefs==='undefined') return; appPrefs.bnFs=Math.min(24,(appPrefs.bnFs||16)+1); lsSet('appPrefs',appPrefs); applyAppPrefs(); renderFontPopup(); };
    document.getElementById('ppArFontRow').onclick=function(){ renderFontListPopup('ar'); };
    document.getElementById('ppBnFontRow').onclick=function(){ renderFontListPopup('bn'); };
    var arLhEl=document.getElementById('qxArLh'); var bnLhEl=document.getElementById('qxBnLh'); var cmEl=document.getElementById('qxContentMax'); var pgEl=document.getElementById('qxParaGap'); var lsEl=document.getElementById('qxLetterSp');
    var arLhVal=document.getElementById('qxArLhVal'); var bnLhVal=document.getElementById('qxBnLhVal'); var cmVal=document.getElementById('qxContentMaxVal'); var pgVal=document.getElementById('qxParaGapVal'); var lsVal=document.getElementById('qxLetterSpVal');
    var previewAr=document.getElementById('qxTypoPreviewAr'); var previewBn=document.getElementById('qxTypoPreviewBn');
    function updatePreview(){ if(previewAr){ previewAr.style.lineHeight=arLhEl?arLhEl.value:'2.1'; previewAr.style.letterSpacing=lsEl?lsEl.value+'px':'0px'; } if(previewBn){ previewBn.style.lineHeight=bnLhEl?bnLhEl.value:'1.9'; } }
    if(arLhEl){ arLhEl.oninput=function(){ var v=parseFloat(this.value); arLhVal.textContent=v; qxSetTypography({arLh:v}); updatePreview(); }; }
    if(bnLhEl){ bnLhEl.oninput=function(){ var v=parseFloat(this.value); bnLhVal.textContent=v; qxSetTypography({bnLh:v}); updatePreview(); }; }
    if(cmEl){ cmEl.oninput=function(){ var v=parseInt(this.value,10); cmVal.textContent=v+'px'; qxSetTypography({contentMax:v}); }; }
    if(pgEl){ pgEl.oninput=function(){ var v=parseInt(this.value,10); pgVal.textContent=v+'px'; qxSetTypography({paraGap:v}); }; }
    if(lsEl){ lsEl.oninput=function(){ var v=parseFloat(this.value); lsVal.textContent=v+'px'; qxSetTypography({letterSp:v}); updatePreview(); }; }
    var resetBtn=document.getElementById('qxTypoReset'); if(resetBtn){ resetBtn.onclick=function(){ var def={arLh:2.1,bnLh:1.9,contentMax:720,paraGap:12,letterSp:0}; lsSet("qx_reading_typography", def); qxApplyTypography(def); renderFontPopup(); }; }
    updatePreview();
  }
  function renderFontListPopup(kind){
    var list=(kind==='ar'?AR_FONTS:BN_FONTS); var cur=(kind==='ar'?appPrefs.arFont:appPrefs.bnFont);
    var title=(kind==='ar'?'Arabic Font':'Bengali Font');
    var html=head('{{font_download}} '+title) + '<div class="set-sec">';
    list.forEach(function(f){
      var on=(f[0]===cur);
      html+='<button class="set-row qx-font-option'+(on?' on':'')+'" data-v="'+f[0].replace(/"/g,'&quot;')+'" type="button"><b class="set-label">'+f[1]+'</b><span class="ms" aria-hidden="true">'+(on?'check':'chevron_right')+'</span></button>';
    });
    html+='</div><div style="height:12px"></div><button class="pp-btn" id="ppFontBack" type="button">পেছনে</button>';
    box.innerHTML=html;
    box.querySelectorAll('.qx-font-option[data-v]').forEach(function(btn){
      btn.onclick=function(){
        var v=this.getAttribute('data-v');
        if(kind==='ar') appPrefs.arFont=v; else appPrefs.bnFont=v;
        lsSet('appPrefs',appPrefs); applyAppPrefs(); renderFontPopup();
      };
    });
    document.getElementById('ppFontBack').onclick=function(){ renderFontPopup(); };
  }

  // ---- BACKUP / SOURCE ----
  function renderBackupPopup(){
    var undoInfo=typeof window.qxPreRestoreInfo==='function' ? window.qxPreRestoreInfo() : null;
    var lastBackup=typeof window.qxLastBackupInfo==='function' ? window.qxLastBackupInfo() : null;
    box.innerHTML=head('{{save}} ব্যাকআপ ও রিস্টোর')
      + '<section class="ayah qx-sec-card" id="qxLocalBackupSection">'
      + '<div class="no"><span class="ms">save</span><b>লোকাল ব্যাকআপ</b></div>'
      + '<p class="qx-muted">এই ডিভাইসের ব্যক্তিগত ডেটা JSON ফাইল হিসেবে সংরক্ষণ বা অন্য ডিভাইস থেকে ফিরিয়ে আনুন।</p>'
      + '<button class="pp-btn" id="ppExport" type="button">{{share}} ব্যাকআপ ডাউনলোড</button>'
      + '<button class="pp-btn pp-btn-alt" id="ppImport" type="button">{{download}} ব্যাকআপ থেকে Restore</button>'
      + (undoInfo ? '<button class="pp-btn pp-btn-alt" id="ppUndo" type="button">{{restore}} আগের অবস্থায় ফিরুন (' + undoInfo.at + ')</button>' : '')
      + '<input type="file" id="ppFile" accept=".json,application/json" style="display:none">'
      + '<p class="pp-mini">' + (lastBackup ? 'সর্বশেষ ব্যাকআপ: ' + lastBackup.date : 'এখনো কোনো ব্যাকআপ নেওয়া হয়নি।') + '</p>'
      + '<p class="pp-mini">থাকে: বুকমার্ক, নোট, হিফজ/হাদিসের অগ্রগতি, খতম প্ল্যান এবং Library-এর বইয়ের তালিকা ও metadata।</p>'
      + '<p class="pp-mini">থাকে না: Library-র মূল PDF, EPUB, TXT, Markdown বা audio ফাইল এবং ডাউনলোড করা অডিও, অনুবাদ, তাফসির ও হাদিস প্যাকেজ।</p>'
      + '<p class="pp-mini">অন্য ডিভাইসে Restore করলে সেগুলো আবার Import বা ডাউনলোড করতে হবে।</p>'
      + '</section>'
      + '<section class="ayah qx-sec-card" id="qxCloudBackupSection">'
      + '<div class="no"><span class="ms">cloud_sync</span><b>Google Account · Cloud Sync</b></div>'
      + '<p class="qx-muted">Android APK ও ওয়েবসাইটে একই Google Account ব্যবহার করে ব্যক্তিগত ডেটা Backup ও Restore করুন।</p>'
      + '<div id="qxCloudSyncControls"></div>'
      + '</section>';

    var cloudWrap=document.getElementById('qxCloudSyncControls');
    if(cloudWrap && window.QXCloudSync) window.QXCloudSync.render(cloudWrap);

    var exportButton=document.getElementById('ppExport');
    var importButton=document.getElementById('ppImport');
    var fileInput=document.getElementById('ppFile');
    if(exportButton) exportButton.onclick=function(){
      if(typeof exportUserBackup==='function') exportUserBackup();
    };
    // The restore summary is shown after the file is read, so the picker opens directly.
    if(importButton && fileInput) importButton.onclick=function(){ fileInput.click(); };
    if(fileInput) fileInput.onchange=function(e){
      var file=e.target.files && e.target.files[0];
      if(file && typeof importUserBackup==='function') importUserBackup(file,function(){ closePopup(); },null,{preview:true});
      fileInput.value='';
    };
    var undoButton=document.getElementById('ppUndo');
    if(undoButton) undoButton.onclick=function(){
      if(typeof window.qxUndoLastRestore==='function') window.qxUndoLastRestore(function(){ closePopup(); });
    };
  }
  function renderSourcePopup(){
    box.innerHTML=head('{{info}} উৎস ও তথ্যসূত্র') + '<div class="pp-mini">' + window.qxSourcesHtml() + '</div>';
  }

    // ---- NEW MENU ITEMS: toast / share / about / help ----
  function toast(m){ if(typeof showToast==='function') showToast(m); }
  function shareUrl(){
    var u=location.href.split('#')[0];
    var local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    return (/^https?:\/\//.test(u) && !local) ? u : 'https://quranix.github.io/';
  }
  function fallbackCopy(text,done){
    var ta=document.createElement('textarea');
    ta.value=text; ta.setAttribute('readonly','');
    ta.style.cssText='position:fixed;top:0;opacity:0';
    document.body.appendChild(ta); ta.select();
    var ok=false; try{ ok=document.execCommand('copy'); }catch(e){}
    ta.remove();
    if(ok) done(); else toast('লিংক কপি করা যায়নি: '+text);
  }
  function shareApp(){
    var data={ title:'Quranix | বাংলা কুরআন', text:'Quranix: বাংলা অনুবাদসহ কুরআন পড়ার অ্যাপ।', url:shareUrl() };
    var capPlugins = window.Capacitor && window.Capacitor.Plugins;
    if(capPlugins && capPlugins.Share && typeof capPlugins.Share.share === "function"){
      capPlugins.Share.share({ title:data.title, text:data.text, url:data.url, dialogTitle:"Quranix শেয়ার করুন" }).catch(function(){});
      return;
    }
    if(navigator.share){ navigator.share(data).catch(function(){}); return; }
    var done=function(){ toast('লিংক কপি হয়েছে'); };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(data.url).then(done,function(){ fallbackCopy(data.url,done); });
    } else fallbackCopy(data.url,done);
  }
  function renderAboutPopup(){
    box.innerHTML=head('{{info}} Quranix সম্পর্কে')
      +'<div style="text-align:center;padding:8px 0 4px">'
      +'<div style="width:54px;height:54px;margin:0 auto 9px;border-radius:var(--qx-radius-lg);background:var(--qx-main-color);color:var(--qx-on-main);display:grid;place-items:center;font-size:26px">{{info}}</div>'
      +'<b>Quranix | বাংলা কুরআন</b>'
      +'<p class="pp-mini">বাংলা অনুবাদসহ কুরআন পড়ার একটি অ্যাপ।</p></div>'
      +'<div class="pp-mini" style="margin-bottom:8px"><b>কী কী আছে:</b> কুরআন (সূরা, পারা, বিষয়ভিত্তিক আয়াত, শব্দার্থ), হাদিস, নামাজ, রমজান, কালিমা, দোয়া ও তাসবিহ, হিজরি ক্যালেন্ডার, ট্র্যাকার।</div>'
      +'<div class="pp-mini" style="margin-bottom:12px"><b>অনুবাদ:</b> মাওলানা মুহিউদ্দীন খান এবং ড. আবু বকর মুহাম্মাদ যাকারিয়া।</div>'
      +'<button class="pp-btn" id="ppAboutSource" type="button">{{info}} উৎস ও তথ্যসূত্র দেখুন</button>';
    var sb=box.querySelector('#ppAboutSource');
    if(sb) sb.onclick=function(){ renderSourcePopup(); };
  }
  function renderHelpPopup(){
    box.innerHTML='<div style="text-align:center;padding:12px 4px 6px"><div style="width:58px;height:58px;margin:0 auto 10px;border-radius:50%;display:grid;place-items:center;background:var(--qx-main-soft);color:var(--qx-main-color);font-size:28px"><span class="ms" data-nosnippet>volunteer_activism</span></div><b>Quranix-এর উন্নয়নে সহযোগিতা করুন</b><p class="pp-mini" style="margin-top:7px">অ্যাপটির উন্নয়ন, রক্ষণাবেক্ষণ ও ভবিষ্যৎ কার্যক্রমে আপনার সহযোগিতা মূল্যবান।</p><p class="pp-mini" style="margin-top:8px">সহযোগিতার জন্য উপরের সহযোগিতা মেনু ব্যবহার করুন।</p></div>';
  }

  refreshMinis();
  // Quran root now opens directly on the Surah list; browse navigation lives in the header tabs.
})();
// [MORE-MENU + POPUPS: grid menu, search, filters, settings popups, home hero] end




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


/* ===========================================================================
 * [APP-FEATURES] start
 * =========================================================================== */

// [TRANSIENT-PANELS] start
/* The Tajweed legend and the word-by-word hint share the same auto-hide/show behavior. */
(function(){
  var timers = new WeakMap();
  window.qxShowTransientPanel = function(panel, delay){
    if(!panel) return;
    var oldTimer = timers.get(panel);
    if(oldTimer) clearTimeout(oldTimer);
    panel.classList.add('show');
    timers.set(panel, setTimeout(function(){
      panel.classList.remove('show');
      timers.delete(panel);
    }, Number(delay) > 0 ? Number(delay) : 5000));
  };
  window.qxHideTransientPanel = function(panel){
    if(!panel) return;
    var oldTimer = timers.get(panel);
    if(oldTimer) clearTimeout(oldTimer);
    timers.delete(panel);
    panel.classList.remove('show');
  };
})();
// [TRANSIENT-PANELS] end


// [HIFZ-MODE] start
/* ===== STEP 1: HIFZ MODE ===== */
(function(){
  var MODE = localStorage.getItem('quranix_hifz_mode') === 'off' ? 'off' : (localStorage.getItem('quranix_hifz_mode') ? 'bn' : 'off'); // off | bn (all translations hidden)
  var MEM = {}; try{ MEM = JSON.parse(localStorage.getItem('quranix_hifz_mem')||'{}'); }catch(e){ MEM={}; }
  function save(){ localStorage.setItem('quranix_hifz_mode', MODE); localStorage.setItem('quranix_hifz_mem', JSON.stringify(MEM)); }
  function applyMode(){
    document.body.classList.toggle('hifz-on', MODE!=='off');
    const t = document.getElementById('hifzToggle'); if(t) { t.classList.toggle('on', MODE!=='off'); t.setAttribute('aria-pressed', MODE!=='off' ? 'true' : 'false'); }
    document.querySelectorAll('.ayah').forEach(applyToCard);
    updateProgress();
  }
  function clearOv(){ document.querySelectorAll('.ayah[data-hifz-bn]').forEach(function(x){ delete x.dataset.hifzBn; }); }
  // Hifz mode applies to Quran ayahs only. It does not apply to hadith cards (even if they carry the .ayah class);
  // hadith translation hiding has its own setting.
  function isHadithCard(card){ return card.classList.contains('hadith-local') || card.classList.contains('hadith-card'); }
  function applyToCard(card){
    if(isHadithCard(card)){
      card.classList.remove('hifz-memorized');
      card.querySelectorAll('.hifz-hide').forEach(function(el){ el.classList.remove('hifz-hide', 'revealed'); });
      return;
    }
    var ar=card.querySelector('.ar'), bn=card.querySelector('.bn'), key=card.dataset.key||'';
    if(ar) ar.classList.remove('hifz-hide', 'revealed');
    card.querySelectorAll('.bn, .en, .translation, .trans, .translation-text').forEach(function(el){
      el.classList.toggle('hifz-hide', MODE!=='off');
    });
    card.classList.toggle('hifz-memorized', !!(key && MEM[key]));
    // With blurred Arabic, tap to reveal (Bengali is fully hidden, so there is no tap; it can be shown from the ⋯ menu).
    if(ar && !ar.dataset.hifzBound){ ar.dataset.hifzBound='1';
      ar.addEventListener('click', function(e){ if(!ar.classList.contains('hifz-hide')) return; e.stopPropagation(); ar.classList.toggle('revealed'); });
    }
  }
  // Adds two Hifz options to the ayah card ⋯ menu (called by ayahCard).
  window.qxHifzMenuItems=function(card, items){
    var key=card.dataset.key||''; if(!key) return;
    items.push([function(){ return MEM[key] ? '{{psychology:f}} মুখস্থ' : '{{psychology}} মুখস্থ'; }, function(){
      if(MEM[key]) delete MEM[key]; else MEM[key]=1;
      save(); applyToCard(card); updateProgress();
      if(typeof showToast==='function') showToast(MEM[key] ? 'মুখস্থ হিসেবে চিহ্নিত' : 'মুখস্থ চিহ্ন সরানো হয়েছে');
    }]);
  };
  window.qxHifzList = function(){ return Object.keys(MEM); };
  window.qxHifzRemove = function(key){ delete MEM[key]; save(); updateProgress(); };
  function updateProgress(){
    const el = document.getElementById('hifzProgress'); if(!el) return;
    var cards=document.querySelectorAll('.ayah:not(.hadith-local):not(.hadith-card)').length;
    var done=Object.keys(MEM).length;
    el.textContent = cards ? ('এই পেজে '+cards+' আয়াত · মোট মুখস্থ '+done+'টি') : ('মোট মুখস্থ '+done+'টি');
  }
  // Header toggle button
  function addToggle(){
    const tools = document.getElementById('gQuick') || document.getElementById('quranFeatureControls'); if(!tools||document.getElementById('hifzToggle')) return;
    var b=document.createElement('button'); b.id='hifzToggle'; b.className='g-quick-btn'; b.title='হিফজ মোড'; b.innerHTML='{{psychology}}<span>হিফজ</span>';
    b.setAttribute('aria-pressed', MODE!=='off' ? 'true' : 'false');
    b.onclick=function(){ MODE = (MODE==='off' ? 'bn' : 'off'); clearOv(); save(); applyMode(); };
    tools.appendChild(b);
  }
  // Watch for new ayah cards (Surah / Juz load)
  var obs=new MutationObserver(function(){ applyMode(); });
  obs.observe(document.getElementById('app')||document.body, {childList:true, subtree:true});
  // Also re-apply after any click that opens a surah (delayed render)
  document.addEventListener('click', function(){ setTimeout(applyMode, 350); });
  addToggle(); setTimeout(addToggle, 500); applyMode();
  window.quranixHifz = {
    getMode:function(){ return MODE; },
    setMode:function(m){ MODE=m; save(); applyMode(); },
    setMem:function(mem){
      MEM = mem && typeof mem==='object' && !Array.isArray(mem) ? mem : {};
      save();
      applyMode();
    }
  };
})();
// [HIFZ-MODE] end




// [KHATAM-PLANNER] start
/* ===== STEP 2: KHATAM PLANNER ===== */
(function(){
  var KEY='quranix_khatam', TOTAL=6236;
  function bn(x){ return window.toBn ? window.toBn(x) : x; }
  function load(){ try{ return JSON.parse(localStorage.getItem(KEY)||'null')||null; }catch(e){ return null; } }
  function save(p){ try{ localStorage.setItem(KEY, JSON.stringify(p)); }catch(e){} }
  function pad(n){ return String(n).padStart(2,'0'); }
  function ymd(d){ return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
  function todayStr2(){ return ymd(new Date()); }
  function parse(s){ var a=String(s||'').split('-'); if(a.length<3) return null; var d=new Date(+a[0],(+a[1])-1,+a[2]); return isNaN(d.getTime())?null:d; }
  function daysBetween(a,b){ var x=parse(a), y=parse(b); if(!x||!y) return 0; return Math.round((y-x)/86400000); }
  function addDays(s,n){ var d=parse(s)||new Date(); d.setDate(d.getDate()+n); return ymd(d); }
  function fmtDate(s){ var d=parse(s); if(!d) return '—'; try{ return d.toLocaleDateString('bn-BD',{day:'numeric',month:'long',year:'numeric'}); }catch(e){ return s; } }

  /* Surah info from SURAH_META: Bengali name and ayah count */
  function meta(){ return (window.SURAH_META && window.SURAH_META.length===114) ? window.SURAH_META : null; }
  function fromGlobal(idx){
    idx=Math.max(0,Math.min(TOTAL-1,idx));
    var M=meta(); if(!M) return {s:1,a:idx+1,name:'সূরা'};
    var acc=0;
    for(var i=0;i<M.length;i++){ var n=M[i].ayahs; if(idx<acc+n) return {s:M[i].n,a:idx-acc+1,name:M[i].bn||M[i].name}; acc+=n; }
    return {s:114,a:6,name:M[113].bn||M[113].name};
  }
  function toGlobal(s,a){
    var M=meta(); if(!M) return -1;
    var acc=0;
    for(var i=0;i<M.length;i++){ if(M[i].n===s) return (a>=1&&a<=M[i].ayahs)?acc+a-1:-1; acc+=M[i].ayahs; }
    return -1;
  }
  /* Splits the global index range [from,to) into per-surah pieces: which surah, from where to where, how many ayahs */
  function segments(from,to){
    var out=[], M=meta(); if(!M||to<=from) return out;
    var acc=0;
    for(var i=0;i<M.length;i++){
      var s0=acc, s1=acc+M[i].ayahs; acc=s1;
      if(s1<=from) continue; if(s0>=to) break;
      var a=Math.max(from,s0)-s0+1, b=Math.min(to,s1)-s0;
      out.push({s:M[i].n,name:M[i].bn||M[i].name,from:a,to:b,count:b-a+1});
    }
    return out;
  }
  function segLines(segs){
    return segs.map(function(g){
      return g.name+' · আয়াত '+bn(g.from)+(g.to>g.from?'–'+bn(g.to):'')+' ('+bn(g.count)+'টি)';
    });
  }

  /* Reading record: bits = a 6236-character string of 0/1, whether each ayah has been read */
  function ensure(p){
    if(typeof p.bits!=='string' || p.bits.length!==TOTAL){
      var c=Math.max(0,Math.min(TOTAL,p.current||0));
      p.bits=new Array(c+1).join('1')+new Array(TOTAL-c+1).join('0');
    }
    if(!p.log) p.log={};
    if(!p.ticks || typeof p.ticks!=='object') p.ticks={};   // day number -> {n: ayahs added, runs: [[from,to)...]}
    return p;
  }
  function countOnes(bits,a,b){ var n=0; for(var i=a;i<b;i++) if(bits.charCodeAt(i)===49) n++; return n; }
  function firstZero(bits){ var i=bits.indexOf('0'); return i<0?TOTAL:i; }
  function getPlan(){ var p=load(); return p?ensure(p):null; }
  function addLog(p,delta){ var t=todayStr2(); p.log[t]=Math.max(0,(p.log[t]||0)+delta); }

  /* Splits n ayahs evenly over k days (extra ayahs go one each to the first days) */
  function split(n,k){
    var o=[]; if(k<=0) return o;
    var b=Math.floor(n/k), x=n%k;
    for(var i=0;i<k;i++) o.push(b+(i<x?1:0));
    return o;
  }
  /* Base plan: 6236 ayahs split evenly over p.days days; i = 1-based day number */
  function origSize(p,i){ var d=p.days||30, b=Math.floor(TOTAL/d), x=TOTAL%d; return b+((i-1)<x?1:0); }
  function origCum(p,n){ var d=p.days||30, b=Math.floor(TOTAL/d), x=TOTAL%d; n=Math.max(0,Math.min(d,n)); return b*n+Math.min(n,x); }
  /* Whether a past day is complete: ticked, or reading that day met or exceeded the base target */
  function dayDone(p,i){
    if(p.ticks[i]) return true;
    return (p.log[addDays(p.start,i-1)]||0) >= origSize(p,i);
  }

  function planStats(p){
    ensure(p);
    var today=todayStr2(), days=p.days||30;
    var elapsed=daysBetween(p.start,today);
    var notStarted=elapsed<0, over=elapsed>=days;
    var dayNo=Math.max(1,Math.min(days,elapsed+1));
    var done=countOnes(p.bits,0,TOTAL), next=firstZero(p.bits);
    var endDate=addDays(p.start,days-1);
    var remain=Math.max(0,daysBetween(today,endDate)+1);
    var readToday=notStarted?0:(p.log[today]||0);
    var remainNow=TOTAL-done;
    /* Ayahs remaining this morning (including today's reading), which keeps today's target fixed during the day */
    var remainBase=Math.min(TOTAL,remainNow+readToday);
    var remDays=notStarted?days:(over?0:days-dayNo+1);          // Days left, including today
    var ticked=!notStarted && !!p.ticks[dayNo];
    var target, needToday, todayDone, perDay;
    if(notStarted){
      target=split(TOTAL,days)[0]; needToday=0; todayDone=false; perDay=target;
    } else if(over){
      target=remainNow; needToday=remainNow; todayDone=(remainNow===0); perDay=0;
    } else {
      target=split(remainBase,remDays)[0]||0;
      needToday=Math.max(0,target-readToday);
      todayDone=(ticked || needToday===0);
      if(todayDone) needToday=0;
      perDay = todayDone ? (remDays>1 ? (split(remainNow,remDays-1)[0]||0) : 0) : target;
    }
    var behind=(notStarted||over)?0:Math.max(0,origCum(p,dayNo-1)-(done-readToday));
    var missed=0;
    if(!notStarted){ var lim=over?days:dayNo-1; for(var i=1;i<=lim;i++){ if(!dayDone(p,i)) missed++; } }
    var state = notStarted?'future' : (done>=TOTAL?'finished' : (over?'over' : (todayDone?'ok' : (behind>0?'behind' : (readToday>0?'part':'todo')))));
    return {total:TOTAL,done:done,next:next,perDay:perDay,target:target,dayNo:dayNo,
            endDate:endDate,remain:remain,remDays:remDays,remainNow:remainNow,pct:Math.round(done/TOTAL*100),
            needToday:needToday,todayDone:todayDone,behind:behind,missed:missed,
            readToday:readToday,state:state,notStarted:notStarted,over:over,days:days};
  }

  /* From the left, takes the first unread ayahs as read, n of them; returns which ranges changed */
  function fillForward(p,n){
    var arr=p.bits.split(''), runs=[], moved=0, i=firstZero(p.bits), run=null;
    while(moved<n && i<TOTAL){
      if(arr[i]!=='1'){
        arr[i]='1'; moved++;
        if(run && run[1]===i) run[1]=i+1; else { run=[i,i+1]; runs.push(run); }
      }
      i++;
    }
    p.bits=arr.join('');
    return {moved:moved,runs:runs};
  }

  /* Tick on a day cell: completes that day's target; pressing again removes only the ayahs the tick added */
  function tickDay(p,i){
    ensure(p);
    var ds=addDays(p.start,i-1), st=planStats(p), r;
    if(p.ticks[i]){
      var t=p.ticks[i], moved=0, arr=p.bits.split('');
      (t.runs||[]).forEach(function(rg){ for(var j=rg[0];j<rg[1];j++){ if(arr[j]==='1'){ arr[j]='0'; moved++; } } });
      p.bits=arr.join('');
      p.log[ds]=Math.max(0,(p.log[ds]||0)-moved);
      delete p.ticks[i];
      return {ticked:false,moved:moved};
    }
    var need;
    if(!st.notStarted && !st.over && i===st.dayNo) need=st.needToday;               // Today: what is left for today
    else need=Math.max(0,origSize(p,i)-(p.log[ds]||0));                              // Past day: that day's original share
    need=Math.min(need,st.remainNow);
    r=fillForward(p,need);
    p.log[ds]=(p.log[ds]||0)+r.moved;
    p.ticks[i]={n:r.moved,runs:r.runs};
    return {ticked:true,moved:r.moved};
  }

  function targetRow(st){
    var s='<div class="khatam-row"><span>আজকের লক্ষ্য</span><b>'+(st.over?'বাকি সব ':'')+bn(st.target)+' আয়াত'
         +(st.needToday>0?' · বাকি '+bn(st.needToday):' · পূর্ণ')+'</b></div>';
    if(st.missed>0 && !st.over) s+='<div class="khatam-row"><span>মিস হওয়া দিন</span><b>'+bn(st.missed)+'টি · বাকি দিনে ভাগ হয়েছে</b></div>';
    return s;
  }
  function statusHtml(st){
    switch(st.state){
      case 'future':   return '{{hourglass_top}} শুরু হয়নি';
      case 'finished': return '{{check_circle:f}} খতম সম্পন্ন';
      case 'over':     return '{{warning}} মেয়াদ শেষ';
      case 'ok':       return '{{check_circle:f}} আজকের লক্ষ্য পূর্ণ';
      case 'behind':   return '{{warning}} পিছিয়ে '+bn(st.behind)+' আয়াত';
      case 'part':     return '{{hourglass_top}} আজ চলছে';
      default:         return '{{hourglass_top}} আজ বাকি';
    }
  }
  function resumeSegs(st){
    if(st.notStarted || st.state==='finished') return [];
    var to = st.over ? TOTAL : Math.min(TOTAL, st.next+st.needToday);
    return (st.needToday>0 && st.next<to) ? segments(st.next,to) : [];
  }
  function openAtNext(st){
    var r=fromGlobal(Math.min(st.next,TOTAL-1));
    if(typeof openSurah==='function') openSurah(r.s,0,r.a);
  }

  function buildKhatamCard(){
    var box=document.createElement('div'); box.className='khatam-card';
    var p=getPlan();
    if(!p){
      box.innerHTML='<b>{{calendar_month}} খতম প্ল্যান</b><div class="khatam-row"><span>এখনো কোনো প্ল্যান নেই — ৩০ দিন / রমজান / ১ বছরে পুরো কুরআন শেষ করুন</span></div><div class="khatam-row"><span style="color:var(--qx-main-color);font-weight:700">+ প্ল্যান বানান {{chevron_right}}</span><span>৬,২৩৬ আয়াত</span></div>';
      box.onclick=function(){ renderKhatamPopup(); };
      return box;
    }
    var st=planStats(p), segs=resumeSegs(st);
    var h='<div class="khatam-row"><b>{{calendar_month}} খতম প্ল্যান — '+bn(st.dayNo)+' / '+bn(st.days)+' দিন</b><span>'+statusHtml(st)+'</span></div>';
    if(st.state==='finished'){
      h+='<div class="khatam-row"><span>মাশাআল্লাহ! পুরো কুরআন শেষ হয়েছে</span></div>';
    } else if(st.state==='future'){
      h+='<div class="khatam-row"><span>শুরু</span><b>'+fmtDate(p.start)+'</b></div>';
    } else {
      h+=targetRow(st);
      if(segs.length) h+='<div class="khatam-row"><span>আজকের পড়া</span><b style="text-align:right">'+segLines(segs).join('<br>')+'</b></div>';
    }
    h+='<div class="khatam-row"><span>শেষ হবে</span><b>'+fmtDate(st.endDate)+' · আর '+bn(st.remain)+' দিন</b></div>'
     + '<div class="goal-track" style="margin:8px 0"><div class="goal-fill" style="width:'+st.pct+'%"></div></div>'
     + '<div class="khatam-row"><span>'+bn(st.done)+' / '+bn(st.total)+' আয়াত ('+bn(st.pct)+'%)</span><span>আজ পড়া '+bn(st.readToday)+' আয়াত</span></div>'
     + '<div class="khatam-row"><span style="color:var(--qx-main-color);font-weight:700">'+(st.state==='finished'?'প্ল্যান দেখুন':'আজকের পড়া শুরু করুন {{chevron_right}}')+'</span><span>প্ল্যান দেখুন</span></div>';
    box.innerHTML=h;
    box.onclick=function(){ if(st.state==='finished'||st.state==='future') renderKhatamPopup(); else openAtNext(st); };
    return box;
  }
  window.buildKhatamCard=buildKhatamCard;

  function closeBtn(){ return '<button type="button" class="pp-close" aria-label="বন্ধ করুন" onclick="document.getElementById(\'gridPopupOverlay\').classList.remove(\'open\')">{{close}}</button>'; }
  function refreshHome(){ if(typeof renderHome==='function') renderHome(); }
  function toast(t){ if(typeof showToast==='function') showToast(t); }

  function renderKhatamPopup(){
    var box=document.getElementById('gridPopupBox'), overlay=document.getElementById('gridPopupOverlay');
    if(!box||!overlay) return;
    overlay.classList.add('open');
    var p=getPlan();
    if(!p){ renderSetup(box,overlay); return; }
    renderPlan(box,overlay,p);
  }
  window.renderKhatamPopup=renderKhatamPopup;

  function renderSetup(box,overlay){
    box.innerHTML='<div class="pp-header"><h3>{{calendar_month}} খতম প্ল্যান বানান</h3>'+closeBtn()+'</div>'
      +'<div class="khatam-setup"><label>কত দিনে শেষ করবেন?</label>'
      +'<div class="pp-tabs wrap" id="khDays"><button data-d="30" class="on">৩০ দিন</button><button data-d="60">৬০ দিন</button><button data-d="90">৯০ দিন</button><button data-d="365">১ বছর</button><button data-d="custom">কাস্টম</button></div>'
      +'<div id="khCustomWrap" style="display:none"><label>কত দিন? (১ থেকে ৭৩০)</label><input type="number" inputmode="numeric" min="1" max="730" class="pp-input" id="khCustom" placeholder="যেমন: ১৫"></div>'
      +'<label>শুরুর তারিখ</label><input type="date" class="pp-input" id="khStart" value="'+todayStr2()+'">'
      +'<div class="pp-mini" id="khPreview"></div>'
      +'<button class="pp-btn" id="khCreate">{{check_circle:f}} প্ল্যান শুরু করুন</button></div>';
    var days=30, custom=false;
    var startEl=document.getElementById('khStart'), customEl=document.getElementById('khCustom'), prevEl=document.getElementById('khPreview');
    function getDays(){
      if(!custom) return days;
      var v=parseInt(customEl.value,10);
      return (v>=1&&v<=730)?v:0;
    }
    function upd(){
      var d=getDays();
      if(!d){ prevEl.textContent='দিনের সংখ্যা লিখুন (১ থেকে ৭৩০)'; return; }
      var start=startEl.value||todayStr2(), per=Math.ceil(TOTAL/d), end=addDays(start,d-1), diff=daysBetween(todayStr2(),start);
      var h;
      if(diff<0){
        var gone=-diff, rem=d-gone;
        if(rem>0){
          h='আজ প্ল্যানের <b>'+bn(gone+1)+' নম্বর দিন</b> (শুরুর তারিখ '+bn(gone)+' দিন আগের)<br>'
           +'আজ থেকে প্রতিদিন প্রায় <b>'+bn(Math.ceil(TOTAL/rem))+' আয়াত</b> · শেষ হবে <b>'+fmtDate(end)+'</b>'
           +'<br><span style="opacity:.85">মূল ভাগ ছিল প্রতিদিন '+bn(per)+' আয়াত। আগের দিনগুলোতে পড়া থাকলে প্ল্যান বানিয়ে সেই দিনের ঘরে টিক দিন, বাকি দিনের সংখ্যা কমে যাবে।</span>';
        } else {
          h='এই তারিখ থেকে শুরু করলে প্ল্যানের মেয়াদ ('+bn(d)+' দিন) আগেই শেষ হয়ে যায়';
        }
      } else {
        h='প্রতিদিন প্রায় <b>'+bn(per)+' আয়াত</b> · শেষ হবে <b>'+fmtDate(end)+'</b>';
        if(diff>0) h+='<br>শুরু হবে '+bn(diff)+' দিন পরে';
      }
      prevEl.innerHTML=h;
    }
    document.querySelectorAll('#khDays button').forEach(function(b){
      b.onclick=function(){
        document.querySelectorAll('#khDays button').forEach(function(x){ x.classList.remove('on'); });
        b.classList.add('on');
        custom=(b.dataset.d==='custom');
        document.getElementById('khCustomWrap').style.display=custom?'block':'none';
        if(custom){ customEl.focus(); } else { days=parseInt(b.dataset.d,10); }
        upd();
      };
    });
    customEl.oninput=upd; startEl.onchange=upd; startEl.oninput=upd; upd();
    document.getElementById('khCreate').onclick=function(){
      var d=getDays(); if(!d){ toast('দিনের সংখ্যা ঠিক করুন (১ থেকে ৭৩০)'); return; }
      var np={days:d, start:startEl.value||todayStr2(), created:todayStr2(), log:{}, bits:new Array(TOTAL+1).join('0')};
      save(np); overlay.classList.remove('open');
      refreshHome();
    };
  }

  function renderPlan(box,overlay,p){
    var st=planStats(p), segs=resumeSegs(st);
    var dots='', bars='';
    for(var i=1;i<=p.days;i++){
      var ds=addDays(p.start,i-1), st2='', tit='';
      var tk=!!p.ticks[i], lg=p.log[ds]||0, sz=origSize(p,i);
      var isToday=(!st.notStarted && !st.over && i===st.dayNo);
      var isFuture=(st.notStarted || (!st.over && i>st.dayNo));
      if(tk){ st2=' done ticked'; tit='টিক দেওয়া'; }
      else if(isFuture){ tit='আসছে'; }
      else if(isToday){
        if(st.todayDone){ st2=' done'; tit='আজকের লক্ষ্য পূর্ণ'; }
        else if(st.readToday>0){ st2=' part'; tit='আংশিক'; }
        else tit='আজ বাকি';
      } else {
        if(lg>=sz){ st2=' done'; tit='পূর্ণ'; }
        else if(lg>0){ st2=' part miss'; tit='আংশিক পড়া'; }
        else { st2=' miss'; tit='মিস'; }
      }
      if(isToday) st2+=' today';
      var ttl=fmtDate(ds)+' · '+tit;
      dots+='<span class="khatam-dot'+st2+'" role="button" tabindex="0" data-i="'+i+'" title="'+ttl+'">'+bn(i)+'</span>';
      bars+='<i class="kh-bar'+st2+'" title="'+ttl+'"></i>';
    }
    var first=segs[0], last=segs[segs.length-1], open=!!window.__khOpen;
    function tile(cls,l,v,sub){ return '<div class="kh-tile'+(cls?' '+cls:'')+'"><small>'+l+'</small><b>'+v+'</b><span>'+sub+'</span></div>'; }
    function pos(g){ return 'আয়াত '+bn(g.from); }
    var ring=Math.round(194.8*(1-Math.min(100,st.pct)/100)*10)/10;
    var h='<div class="pp-header"><h3>{{calendar_month}} খতম প্ল্যান</h3><div class="kh-hd-r"><button type="button" class="pp-close" id="khReset" aria-label="প্ল্যান মুছে ফেলুন">{{delete}}</button>'+closeBtn()+'</div></div>'
      +'<div class="kh-hero"><div><small>দিন '+bn(st.dayNo)+' / '+bn(st.days)+'</small><div class="kh-pct">'+bn(st.pct)+'%</div><small>'+bn(st.done)+' / ৬,২৩৬ আয়াত</small><small>শেষ: '+fmtDate(st.endDate)+'</small></div>'
      +'<svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="31" class="kh-ring-bg"/><circle cx="38" cy="38" r="31" class="kh-ring" stroke-dasharray="194.8" stroke-dashoffset="'+ring+'" transform="rotate(-90 38 38)"/></svg></div>'
      +'<div class="kh-tiles">';
    if(st.state==='finished') h+=tile('ok','অবস্থা','খতম সম্পন্ন','মাশাআল্লাহ');
    else if(st.state==='future') h+=tile('','শুরু হবে',fmtDate(p.start),'');
    else h+=tile(st.todayDone?'ok':'','আজকের লক্ষ্য',(st.over?'বাকি সব ':'')+bn(st.target)+' আয়াত','পড়া হয়েছে '+bn(st.readToday));
    if(st.behind>0 && st.state!=='over') h+=tile('bad','পিছিয়ে',bn(st.behind)+' আয়াত','মিস '+bn(st.missed)+' দিন');
    else if(st.over && st.state!=='finished') h+=tile('bad','মেয়াদ শেষ',bn(st.remainNow)+' আয়াত','বাকি আছে');
    else if(st.state!=='future') h+=tile('ok','অবস্থা','ঠিক আছে','পিছিয়ে নেই');
    if(first) h+=tile('','আজ শুরু',first.name,pos(first))+tile('','আজ শেষ',last.name,pos({from:last.to}));
    h+='</div>';
    if(st.state!=='finished'){
      h+='<div class="kh-act"><button class="pp-btn" id="khGo">{{play_arrow}} আজকের পড়া শুরু করুন</button>'
        +(st.needToday>0 && !st.over?'<button type="button" class="kh-sq" id="khDone" aria-label="আজকের বাকি পড়া শেষ করেছি" title="আজকের বাকি পড়া শেষ করেছি">{{check_circle:f}}</button>':'')+'</div>';
    }
    h+='<div class="kh-quick"><button type="button" data-n="5">+৫</button><button type="button" data-n="10">+১০</button><button type="button" data-n="20">+২০</button><button type="button" id="khPen" aria-label="নিজে লিখুন">{{edit}}</button></div>'
      +'<div class="kh-custom" id="khCustom" hidden><input type="number" inputmode="numeric" class="pp-input" id="khAddN" placeholder="আয়াত সংখ্যা (কমাতে মাইনাস)"><button class="pp-btn" id="khAdd">যোগ</button></div>'
      +'<div class="kh-days"><button type="button" class="kh-days-h" id="khTog" aria-expanded="'+open+'"><b>'+bn(p.days)+' দিনের ছবি</b><span>'+(open?'লুকান':'সব দেখুন')+' <i class="kh-chev'+(open?' up':'')+'">{{chevron_right}}</i></span></button>'
      +(open?'<div class="khatam-dots" id="khDots">'+dots+'</div>':'<div class="kh-strip" id="khStrip">'+bars+'</div>')
      +'<div class="kh-leg"><span class="ok">■ পূর্ণ</span><span class="pt">■ আংশিক</span><span class="bd">■ মিস</span><span>□ আসছে</span></div></div>';
    box.innerHTML=h;
    var mini=document.getElementById('gKhatamMini'); if(mini) mini.textContent=bn(st.pct)+'% {{chevron_right}}';

    function rerender(){
      var sb=box.scrollTop, so=overlay.scrollTop;
      save(p); renderPlan(box,overlay,p); refreshHome();
      box.scrollTop=sb; overlay.scrollTop=so;
    }
    function onDot(i){
      var s2=planStats(p);
      if(s2.notStarted || (!s2.over && i>s2.dayNo)){ toast('আগামী দিনে টিক দেওয়া যায় না'); return; }
      var r=tickDay(p,i);
      if(r.ticked) toast(r.moved>0 ? 'দিন '+bn(i)+' টিক · '+bn(r.moved)+' আয়াত যোগ হয়েছে' : 'দিন '+bn(i)+' টিক দেওয়া হলো');
      else toast('দিন '+bn(i)+'-এর টিক তুলে নেওয়া হলো'+(r.moved>0?' · '+bn(r.moved)+' আয়াত কমেছে':''));
      rerender();
    }
    var dotsEl=document.getElementById('khDots');
    if(dotsEl){
      dotsEl.onclick=function(e){ var t=e.target.closest ? e.target.closest('.khatam-dot') : null; if(t) onDot(parseInt(t.dataset.i,10)); };
      dotsEl.onkeydown=function(e){
        if(e.key==='Enter' || e.key===' '){ var t=e.target.closest ? e.target.closest('.khatam-dot') : null; if(t){ e.preventDefault(); onDot(parseInt(t.dataset.i,10)); } }
      };
    }

    var go=document.getElementById('khGo');
    if(go) go.onclick=function(){ overlay.classList.remove('open'); openAtNext(st); };

    function addN(n){
      if(!n){ toast('আয়াতের সংখ্যা লিখুন'); return; }
      var arr=p.bits.split(''), moved=0, i;
      if(n>0){
        i=firstZero(p.bits);
        while(moved<n && i<TOTAL){ if(arr[i]!=='1'){ arr[i]='1'; moved++; } i++; }
        p.bits=arr.join(''); addLog(p,moved);
        toast(bn(moved)+' আয়াত যোগ হয়েছে');
      } else {
        i=firstZero(p.bits)-1;
        while(moved<-n && i>=0){ if(arr[i]==='1'){ arr[i]='0'; moved++; } i--; }
        p.bits=arr.join(''); addLog(p,-moved);
        toast(bn(moved)+' আয়াত কমানো হয়েছে');
      }
      rerender();
    }
    document.getElementById('khAdd').onclick=function(){ addN(parseInt(document.getElementById('khAddN').value,10)); };
    box.querySelectorAll('.kh-quick [data-n]').forEach(function(b){ b.onclick=function(){ addN(parseInt(b.dataset.n,10)); }; });
    document.getElementById('khPen').onclick=function(){ var c=document.getElementById('khCustom'); c.hidden=!c.hidden; if(!c.hidden) document.getElementById('khAddN').focus(); };
    document.getElementById('khTog').onclick=function(){ window.__khOpen=!window.__khOpen; rerender(); };
    var done=document.getElementById('khDone');
    if(done) done.onclick=function(){
      var r=tickDay(p,st.dayNo);
      toast(r.moved>0 ? 'আজকের পড়া সম্পন্ন · '+bn(r.moved)+' আয়াত যোগ হয়েছে' : 'আজকের পড়া সম্পন্ন');
      rerender();
    };
    document.getElementById('khReset').onclick=function(){
      window.qxShowConfirm('এই প্ল্যানটা মুছে ফেলতে চান?', function(){ try{ localStorage.removeItem(KEY); }catch(e){} overlay.classList.remove('open'); refreshHome(); }, null, { title:'প্ল্যান মুছে ফেলুন', okLabel:'মুছে ফেলুন', danger:true });
    };
  }

  /* Marking an ayah read/unread in the reader is also counted in the Khatam plan */
  window.qxKhatamOnRead=function(k,marked){
    try{
      var p=getPlan(); if(!p) return;
      var a=String(k).split(':'), g=toGlobal(parseInt(a[0],10),parseInt(a[1],10));
      if(g<0) return;
      var has=p.bits.charCodeAt(g)===49;
      if(!!marked===has) return;
      p.bits=p.bits.slice(0,g)+(marked?'1':'0')+p.bits.slice(g+1);
      addLog(p,marked?1:-1); save(p);
    }catch(e){}
  };
})();
// [KHATAM-PLANNER] end




// [AYAH-IMAGE-CARD] start
/* ===== STEP 4: AYAH IMAGE CARD ===== */
window.openAyahCard = function(label, ar, bn){
  const THEMES =[
    {name:'সবুজ', bg:'#0f766e', bg2:'#0b5c56', ar:'#ffffff', bn:'#e8f5ee', muted:'#bfe3d0', accent:'#ffd98a'},
    {name:'ক্রিম', bg:'#faf6ec', bg2:'#f0e6cc', ar:'#0b5c56', bn:'#3a3a32', muted:'#7a7a68', accent:'#0f766e'},
    {name:'মধ্যরাত', bg:'#101820', bg2:'#1d2f3a', ar:'#ffffff', bn:'#cfe3e8', muted:'#8fa8b0', accent:'#ffd98a'},
    {name:'গোলাপি', bg:'#3b1f3a', bg2:'#5a2d57', ar:'#ffffff', bn:'#f5d9e8', muted:'#d9a8c8', accent:'#ffd98a'},
    {name:'নীল', bg:'#1e3a5f', bg2:'#152c4a', ar:'#ffffff', bn:'#d6e6f5', muted:'#9fb8d0', accent:'#ffd98a'},
  ];
  var state={theme:0, aspect:'4:5', showBn:true, showRef:true};
  var watermark=new Image();
  watermark.src='icons/icon-192x192.png';
  var ov=document.createElement('div'); ov.className='ac-ov';
  var box=document.createElement('div'); box.className='ac-box';
  box.innerHTML='<div class="ac-head"><span>{{image}} আয়াতের ছবি</span><button id="acClose">{{close}}</button></div>'
    +'<canvas id="acCanvas" class="ac-canvas"></canvas>'
    +'<div class="ac-chips" id="acThemes"></div>'
    +'<div class="ac-chips" id="acAspects"><button class="ac-chip" data-a="1:1"><span class="ac-plat">f</span> Facebook</button><button class="ac-chip on" data-a="4:5">{{mobile}} WhatsApp</button><button class="ac-chip" data-a="9:16">{{image}} Story</button></div>'
    +'<div class="ac-chips" id="acToggles"><button class="ac-chip on" id="acBn">{{translate}} অনুবাদ</button><button class="ac-chip on" id="acRef">{{bookmark}} রেফারেন্স</button></div>'
    +'<div class="ac-row"><button class="ac-btn ghost" id="acDl">{{download}} ডাউনলোড</button><button class="ac-btn" id="acShare">{{share}} শেয়ার করো</button></div>'
    ;
  ov.appendChild(box); document.body.appendChild(ov);
  var canvas=box.querySelector('#acCanvas'); var ctx=canvas.getContext('2d');
  function sizes(){ if(state.aspect==='1:1') return [1080,1080]; if(state.aspect==='9:16') return [1080,1920]; return [1080,1350]; }
  function wrap(ctx, text, maxW){
    var words=String(text||'').split(/\s+/); var lines=[], line='';
    words.forEach(function(w){ var test=line?line+' '+w:w; if(ctx.measureText(test).width>maxW && line){ lines.push(line); line=w; } else line=test; });
    if(line) lines.push(line); return lines;
  }
  function draw(){
    var th=THEMES[state.theme]; var sz=sizes(), W=sz[0], H=sz[1]; canvas.width=W; canvas.height=H;
    var g=ctx.createLinearGradient(0,0,W,H); g.addColorStop(0,th.bg); g.addColorStop(1,th.bg2);
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    // Quranix logo watermark at 2.5% opacity, behind the verse text.
    if(watermark.complete && watermark.naturalWidth){
      var markSize=Math.round(Math.min(W,H)*0.24);
      ctx.save();
      ctx.globalAlpha=0.025;
      ctx.drawImage(watermark,(W-markSize)/2,(H-markSize)/2,markSize,markSize);
      ctx.restore();
    }
    // border + corner ornaments
    ctx.strokeStyle=th.accent; ctx.globalAlpha=.55; ctx.lineWidth=3; ctx.strokeRect(36,36,W-72,H-72);
    ctx.globalAlpha=.25; ctx.strokeRect(52,52,W-104,H-104); ctx.globalAlpha=1;
    ctx.fillStyle=th.accent; ctx.font='600 34px "Hind Siliguri", sans-serif'; ctx.textAlign='center';
    ctx.fillText('—  Quranix  —', W/2, 108);
    var sidePadding=Math.round(W*0.16);
    var textWidth=W-(sidePadding*2);
    var topPadding=Math.round(H*0.18);
    var footerSpace=state.showRef ? 178 : 112;
    var maxTextHeight=H-topPadding-footerSpace;
    var arSize=ar.length>220 ? 62 : ar.length>120 ? 72 : 84;
    var bnSize=28;
    var arLines=[], bnLines=[];
    var arLineHeight, bnLineHeight;
    function measureTextBlocks(){
      ctx.direction='rtl'; ctx.textAlign='right';
      ctx.font=arSize+'px "Noto Naskh Arabic", serif';
      arLines=wrap(ctx, ar, textWidth);
      arLineHeight=arSize*1.72;
      ctx.direction='ltr'; ctx.textAlign='center';
      ctx.font=bnSize+'px "Hind Siliguri", sans-serif';
      bnLines=state.showBn ? wrap(ctx, bn, textWidth) : [];
      bnLineHeight=bnSize*1.58;
    }
    measureTextBlocks();
    while(arSize>42 && arLines.length*arLineHeight + (state.showBn ? 54+bnLines.length*bnLineHeight : 0) > maxTextHeight){
      arSize-=2;
      if(bnSize>21) bnSize=Math.max(21,bnSize-1);
      measureTextBlocks();
    }
    var y=topPadding+arSize;
    ctx.direction='rtl'; ctx.textAlign='right';
    ctx.font=arSize+'px "Noto Naskh Arabic", serif'; ctx.fillStyle=th.ar;
    arLines.forEach(function(l){ ctx.fillText(l, W-sidePadding, y); y+=arLineHeight; });
    ctx.direction='ltr'; ctx.textAlign='center';
    if(state.showBn){
      y+=Math.max(24,Math.round(H*0.035));
      ctx.fillStyle=th.accent; ctx.fillRect(W/2-60, y, 120, 3);
      y+=Math.max(34,Math.round(H*0.045));
      ctx.font=bnSize+'px "Hind Siliguri", sans-serif'; ctx.fillStyle=th.bn;
      bnLines.forEach(function(l){ ctx.fillText(l, W/2, y); y+=bnLineHeight; });
    }
    if(state.showRef){
      ctx.font='600 30px "Hind Siliguri", sans-serif'; ctx.fillStyle=th.muted; ctx.fillText(label, W/2, H-110);
    }
    ctx.font='24px "Hind Siliguri", sans-serif'; ctx.fillStyle=th.muted; ctx.fillText('Quranix', W/2, H-68);
  }
  function renderChips(){
    var tw=box.querySelector('#acThemes'); tw.innerHTML='';
    THEMES.forEach(function(th,i){ var b=document.createElement('button'); b.type='button'; b.className='ac-dot'+(i===state.theme?' on':''); b.style.background=th.bg; b.setAttribute('aria-label', th.name); b.title=th.name; b.onclick=function(){ state.theme=i; renderChips(); draw(); }; tw.appendChild(b); });
    box.querySelectorAll('#acAspects .ac-chip').forEach(function(b){ b.classList.toggle('on', b.dataset.a===state.aspect); b.onclick=function(){ state.aspect=b.dataset.a; box.querySelectorAll('#acAspects .ac-chip').forEach(function(x){x.classList.remove('on')}); b.classList.add('on'); draw(); }; });
  }
  box.querySelector('#acBn').onclick=function(){ state.showBn=!state.showBn; this.classList.toggle('on', state.showBn); draw(); };
  box.querySelector('#acRef').onclick=function(){ state.showRef=!state.showRef; this.classList.toggle('on', state.showRef); draw(); };
  box.querySelector('#acClose').onclick=function(){ ov.remove(); };
  ov.onclick=function(e){ if(e.target===ov) ov.remove(); };
  async function toBlob(){ return new Promise(function(res){ canvas.toBlob(res, 'image/png'); }); }
  box.querySelector('#acDl').onclick=async function(){ var blob=await toBlob(); if(!blob){ if(typeof showToast==='function') showToast('ছবি তৈরি হয়নি'); return; } try{ var b64=await window.qxBlobToBase64(blob); if(b64 && await window.qxSaveToDownloads('quranix-ayah-'+Date.now()+'.png','image/png',b64,true)){ if(typeof showToast==='function') showToast('ছবি Downloads ফোল্ডারে সংরক্ষিত'); return; } }catch(e){} var url=URL.createObjectURL(blob); var a=document.createElement('a'); a.href=url; a.download='quranix-ayah.png'; document.body.appendChild(a); a.click(); setTimeout(function(){ try{ document.body.removeChild(a); }catch(e){} URL.revokeObjectURL(url); }, 800); if(typeof showToast==='function') showToast('ছবি ডাউনলোড হয়েছে'); };
  box.querySelector('#acShare').onclick=async function(){
    var blob=await toBlob();
    if(!blob){ if(typeof showToast==='function') showToast('ছবি তৈরি হয়নি'); return; }
    var capPlugins=window.Capacitor && window.Capacitor.Plugins;
    if(capPlugins && capPlugins.Filesystem && capPlugins.Share &&
       typeof capPlugins.Filesystem.writeFile==="function" && typeof capPlugins.Share.share==="function"){
      var fileName='quranix-ayah-'+Date.now()+'.png';
      try{
        var dataUrl=await new Promise(function(resolve,reject){
          var reader=new FileReader();
          reader.onload=function(){ resolve(String(reader.result||'')); };
          reader.onerror=function(){ reject(reader.error||new Error('ছবি পড়া যায়নি')); };
          reader.readAsDataURL(blob);
        });
        var base64=dataUrl.split(',')[1];
        if(!base64) throw new Error('ছবির ডেটা পাওয়া যায়নি');
        var saved=await capPlugins.Filesystem.writeFile({path:fileName,data:base64,directory:"CACHE"});
        await capPlugins.Share.share({title:label,text:'['+label+']\n'+bn+'\n— Quranix',files:[saved.uri],dialogTitle:'আয়াতের ছবি শেয়ার করুন'});
        return;
      }catch(nativeShareError){
        if(nativeShareError && (nativeShareError.name==='AbortError' || /cancel/i.test(String(nativeShareError.message||nativeShareError)))) return;
      }
    }
    var file=new File([blob], 'quranix-ayah.png', {type:'image/png'});
    if(navigator.share && navigator.canShare && navigator.canShare({files:[file]})){
      try{
        await navigator.share({title:label, text:'['+label+']\n'+bn+'\n— Quranix', files:[file]});
        return;
      }catch(e){
        // Do not download a duplicate file when the user explicitly cancels sharing.
        if(e && e.name==='AbortError') return;
      }
    }
    // Fallback: download the image when file sharing is unavailable or fails.
    var a=document.createElement('a');
    var imageUrl=URL.createObjectURL(blob);
    a.href=imageUrl;
    a.download='quranix-ayah.png';
    a.click();
    setTimeout(function(){ URL.revokeObjectURL(imageUrl); }, 1000);
  };
  renderChips();
  // Redraw when the local Quranix logo has loaded, then wait for Arabic fonts.
  watermark.onload=function(){ draw(); };
  if(document.fonts && document.fonts.load){ Promise.all([document.fonts.load('84px "Noto Naskh Arabic"'),document.fonts.load('28px "Hind Siliguri"'),document.fonts.load('600 34px "Hind Siliguri"')]).catch(function(){}).finally(function(){ draw(); setTimeout(draw, 300); }); }
  draw();
};
// [AYAH-IMAGE-CARD] end








// [TAJWEED] start
/* ===== TAJWEED COLOR CODE ===== */
(function(){
  var ON = localStorage.getItem('quranix_tajweed')==='1';
  window.tajweedOn = ON;
  function isComb(ch){ var c=ch.charCodeAt(0); return (c>=0x064B && c<=0x0652) || c===0x0670 || c===0x0653 || c===0x0654 || c===0x0655; }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  // Split into clusters: base char + following combining marks
  function clusters(text){
    var out=[]; var cur='';
    for (let i=0;i<text.length;i++){ var ch=text[i]; if(isComb(ch) && cur){ cur+=ch; } else { if(cur) out.push(cur); cur=ch; } }
    if(cur) out.push(cur); return out;
  }
  function baseOf(cl){ return cl[0]; }
  function has(cl, code){ return cl.indexOf(code)>=0; }
  function renderTajweed(text){
    if(!text) return '';
    var cls=clusters(text);
    var IKHFA=['ت','ث','ج','د','ذ','ز','س','ش','ص','ض','ط','ظ','ف','ق','ك'];
    var IDGHAM=['ي','ر','م','ل','و','ن'];
    var QAL=['ق','ط','ب','ج','د'];
    var out='';
    for (let i=0;i<cls.length;i++){
      var cl=cls[i]; var b=baseOf(cl); var next = cls[i+1] ? baseOf(cls[i+1]) : '';
      var hasSukun = has(cl, '\u0652');
      var hasTanween = has(cl,'\u064B')||has(cl,'\u064C')||has(cl,'\u064D');
      var hasShadda = has(cl,'\u0651');
      var hasMadd = has(cl,'\u0653')||has(cl,'\u0670');
      var klass='';
      // Madd: madda sign OR long vowel with superscript alef
      if(hasMadd) klass='tj-madd';
      // Ghunnah: nun/mim mushaddad
      else if(hasShadda && (b==='ن'||b==='م')) klass='tj-ghunnah';
      // Qalqalah: qalb letters with sukun
      else if(hasSukun && QAL.indexOf(b)>=0) klass='tj-qalqalah';
      // Nun sakinah / tanween rules - look at next base letter
      else if((hasSukun||hasTanween) && b==='ن'){
        if(next==='ب') klass='tj-iqlab';
        else if(IDGHAM.indexOf(next)>=0) klass='tj-idgham';
        else if(IKHFA.indexOf(next)>=0) klass='tj-ikhfa';
      }
      // Tanween on other letters (e.g. ً on ا/ت etc) - same nun rules
      else if(hasTanween && next){
        if(next==='ب') klass='tj-iqlab';
        else if(IDGHAM.indexOf(next)>=0) klass='tj-idgham';
        else if(IKHFA.indexOf(next)>=0) klass='tj-ikhfa';
      }
      // Mim sakinah + ba = ikhfa shafawi (pink-ish: use ikhfa)
      else if(hasSukun && b==='م' && next==='ب') klass='tj-ikhfa';
      // Lam of Allah? keep default - skip to avoid false positives
      if(klass) out+='<span class="'+klass+'">'+esc(cl)+'</span>'; else out+=esc(cl);
    }
    return out;
  }
  window.renderTajweed=renderTajweed;
  function apply(showLegend){
    window.tajweedOn=ON;
    localStorage.setItem('quranix_tajweed', ON?'1':'0');
    document.querySelectorAll('.ayah .ar').forEach(function(el){
      var raw=el.dataset.raw||el.textContent;
      el.dataset.raw=raw;
      if(ON) el.innerHTML=renderTajweed(raw); else el.textContent=raw;
    });
    const leg = document.getElementById('tajweedLegend');
    if(leg){
      var legendVisible=localStorage.getItem('quranix_tajweed_legend')!=='0';
      if(ON && legendVisible && showLegend) window.qxShowTransientPanel(leg, 5000);
      else window.qxHideTransientPanel(leg);
    }
    const tg = document.getElementById('tajweedToggle'); if(tg) tg.classList.toggle('on', ON);
    const mini = document.getElementById('gTajweedMini'); if(mini) mini.textContent=ON?'চালু {{chevron_right}}':'বন্ধ {{chevron_right}}';
  }
  window.toggleTajweed=function(){ ON=!ON; apply(true); };
  window.setTajweed=function(v){ ON=!!v; apply(); };
  // Tajweed Color shortcut is placed in the first quick-grid row.
  function addTajweedQuick(){
    const tools = document.getElementById('gQuick') || document.getElementById('quranFeatureControls');
    if(!tools || document.getElementById('tajweedToggle')) return;
    var b=document.createElement('button');
    b.id='tajweedToggle'; b.className='g-quick-btn'; b.title='তাজভিদ কালার';
    b.innerHTML='{{palette}}<span>তাজভিদ কালার</span>';
    b.onclick=function(){ window.toggleTajweed(); };
    tools.appendChild(b);
    b.classList.toggle('on', ON);
  }
  addTajweedQuick(); setTimeout(addTajweedQuick, 700);
  // Tajweed color remains active when its information panel auto-hides.
  // Apply after surah loads (ayahCards render later)
  function revealLegend(){
    if(!ON) return;
    var leg=document.getElementById('tajweedLegend');
    if(!leg) return;
    localStorage.setItem('quranix_tajweed_legend','1');
    window.qxShowTransientPanel(leg, 5000);
  }
  document.addEventListener('click', function(e){
    if(e.target.closest('#tajweedToggle')) { localStorage.setItem('quranix_tajweed_legend','1'); return; }
    if(e.target.closest('#tajweedLegend')) { revealLegend(); return; }
    if(e.target.closest('#app .surah-item, #app .home-tile, #app .home-quick-btn')) setTimeout(apply, 400);
  });
  document.addEventListener('touchstart', function(e){
    if(e.target.closest('#tajweedToggle, #tajweedLegend')) revealLegend();
  }, {passive:true});
  setTimeout(apply, 800);
})();
// [TAJWEED] end




// [WORD-BY-WORD] start
/* ===== WORD-BY-WORD TRANSLATION ===== */
(function(){
  var ON = localStorage.getItem('quranix_ww')==='1';
  window.wwOn = ON;
  // Common words fallback dictionary (word without diacritics -> meaning)
  var DICT = {
    'الله':'আল্লাহ','الرحمن':'পরম করুণাময়','الرحيم':'অতি দয়ালু','رب':'প্রতিপালক','العالمين':'সব জগতের','مالك':'মালিক','يوم':'দিন','الدين':'বিচার / প্রতিদান','إياك':'শুধু তোমারই','نعبد':'আমরা ইবাদত করি','نستعين':'আমরা সাহায্য চাই','اهدنا':'আমাদের পথ দেখাও','الصراط':'পথ','المستقيم':'সোজা, সরল','أنعمت':'তুমি অনুগ্রহ করেছ','عليهم':'তাদের উপর','المغضوب':'ক্রোধপ্রাপ্ত','الضالين':'পথভ্রষ্ট','قل':'বলো','هو':'তিনি','أحد':'এক, অদ্বিতীয়','الصمد':'অমুখাপেক্ষী','لم':'না, কখনো না','يلد':'জন্ ্ম দেন','يولد':'জন্ম নেন','كفوا':'সমকক্ষ','من':'থেকে / যে','خلق':'সৃষ্টি করেছেন','الفلق':'ভোর / ফেটে ওঠা','الناس':'মানুষ','ملك':'বাদশাহ','إله':'ইলাহ, উপাস্য','الوسواس':'কুমন্ত্রণাদাতা','الخناس':'আত্মগোপনকারী','صدور':'বুকসমূহ','الجنة':'জিন','الحمد':'সব প্রশংসা','لله':'আল্লাহর জন্য','الذي':'যিনি','ما':'যা / না','في':'মধ্যে','إلى':'দিকে','على':'উপর','إن':'নিশ্চয়ই','أن':'যে','لا':'না','قد':'নিশ্চয়ই','كل':'সব','هذا':'এই','ذلك':'ওই','كان':'ছিল','قال':'বললেন','آمنوا':'ঈমান এনেছে','كفروا':'কুফরি করেছে','الذين':'যারা','رسول':'রাসূল','كتاب':'কিতাব','آية':'আয়াত / নিদর্শন','سماء':'আসমান','أرض':'জমিন','نار':'আগুন','جنة':'জান্নাত','ماء':'পানি','نور':'আলো','ظلمات':'অন্ধকার','حق':'সত্য','باطل':'মিথ্যা','صبر':'ধৈর্য','صلاة':'নামাজ','زكاة':'যাকাত','صوم':'রমজান','حج':'হজ','مؤمن':'মুমিন','كافر':'কাফের','ظالم':'জালিম','متقون':'মুত্তাকি','رحمة':'রহমত, দয়া','عذاب':'শাস্তি','مغفرة':'ক্ষমা','توبة':'তওবা','دعاء':'দোয়া','شكر':'কৃতজ্ঞতা','خير':'কল্যাণ','شر':'অকল্যাণ','حياة':'জীবন','موت':'মৃত্যু','آخرة':'আখিরাত','دنيا':'দুনিয়া','قلب':'অন্তর','علم':'জ্ঞান','عمل':'আমল','نفس':'আত্মা','روح':'রূহ'
  };
  function stripDiacritics(s){ return s.replace(/\u0671/g,'\u0627').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,'').replace(/[\u0640]/g,'').trim(); }
  function dictLookup(word){
    var clean=stripDiacritics(word);
    if(DICT[clean]) return DICT[clean];
    // Try common stacked Arabic prefixes, but only accept an exact dictionary hit.
    var queue=[clean], seen=Object.create(null);
    while(queue.length){
      var candidate=queue.shift();
      if(seen[candidate]) continue;
      seen[candidate]=true;
      if(DICT[candidate]) return DICT[candidate];
      if(candidate.length<3) continue;
      if(candidate.indexOf('لل')===0) queue.push('ال'+candidate.slice(2));
      ['و','ف','ب','ل'].forEach(function(prefix){
        if(candidate.indexOf(prefix)===0) queue.push(candidate.slice(1));
      });
      if(candidate.indexOf('ال')===0) queue.push(candidate.slice(2));
      if(candidate.indexOf('من')===0) queue.push(candidate.slice(2));
    }
    return null;
  }
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  // Cache: ww:Surah:Ayah -> [{word, translit, meaning}]
  function cacheGet(s,a){ try{ return JSON.parse(localStorage.getItem('ww:'+s+':'+a)||'null'); }catch(e){ return null; } }
  function cacheSet(s,a,v){ try{ localStorage.setItem('ww:'+s+':'+a, JSON.stringify(v)); }catch(e){} }
  async function fetchWords(s,a){
    var cached=cacheGet(s,a); if(cached) return cached;
    try{
      var url='https://api.quran.com/api/v4/verses/by_key/'+s+':'+a+'?words=true&language=bn&word_fields=text_uthmani,transliteration';
      var r=await fetch(url); if(!r.ok) throw new Error('HTTP '+r.status);
      var j=await r.json(); var verse=j.verse||j;
      var words=verse.words||[];
      // Filter out end markers / pauses, keep real words
      var out=words.filter(function(w){ return w.char_type_name==='word'; }).map(function(w){
        var tr=''; if(w.transliteration) tr=w.transliteration.text||'';
        var mean=''; if(w.translation) mean=w.translation.text||'';
        // Quran.com word translation is often English when language=bn fails - keep it, fallback dict will override if English-looking? Keep as is
        return {word:w.text_uthmani||w.text, translit:tr, meaning:mean};
      });
      if(out.length) cacheSet(s,a,out);
      return out;
    }catch(e){ return null; }
  }
  window.quranixFetchWords=fetchWords;
  function renderAyahArabic(ar, surah, ayah){
    var base = (window.tajweedOn && window.renderTajweed) ? window.renderTajweed(ar) : esc(ar);
    // Word-by-word applies only to Quran ayahs (surah + ayah known). Hadith and dua text stays plain.
    if(!ON || !surah || !ayah) return base;
    // Split original Arabic by spaces, apply tajweed per word if on, wrap each word
    var words=String(ar).split(/\s+/);
    var html=words.map(function(w,i){
      var inner = (window.tajweedOn && window.renderTajweed) ? window.renderTajweed(w) : esc(w);
      return '<span class="ww-word" data-w="'+i+'" data-s="'+surah+'" data-a="'+ayah+'">'+inner+'</span>';
    }).join(' ');
    return html;
  }
  window.renderAyahArabic=renderAyahArabic;
  function apply(showHint){
    window.wwOn=ON; localStorage.setItem('quranix_ww', ON?'1':'0');
    document.body.classList.toggle('ww-on', ON);
    const tg = document.getElementById('wwToggle'); if(tg) tg.classList.toggle('on', ON);
    const mini = document.getElementById('gWwMini'); if(mini) mini.textContent=ON?'চালু {{chevron_right}}':'বন্ধ {{chevron_right}}';
    document.querySelectorAll('.ayah .ar').forEach(function(el){
      var raw=el.dataset.raw||el.textContent; el.dataset.raw=raw;
      el.innerHTML=renderAyahArabic(raw, parseInt(el.dataset.surah||0,10), parseInt(el.dataset.ayah||0,10));
    });
  }
  window.toggleWordMode=function(){ ON=!ON; apply(true); };
  // Click delegation for words
  document.addEventListener('click', function(e){
    var w=e.target.closest('.ww-word'); if(!w) return;
    if(!ON) return;
    e.stopPropagation(); e.preventDefault();
    openWordSheet(w);
  });
  async function openWordSheet(el){
    var s=parseInt(el.dataset.s||0,10), a=parseInt(el.dataset.a||0,10), idx=parseInt(el.dataset.w||0,10);
    var wordText=el.textContent.trim();
    // Keep the ayah card now: the word spans inside it are rebuilt whenever the ayah text re-renders.
    var card=el.closest('.ayah');
    // close existing
    var old=document.querySelector('.ww-sheet'); if(old) old.remove();
    var sheet=document.createElement('div'); sheet.className='ww-sheet';
    sheet.innerHTML='<button class="ww-close" id="wwX">{{close}}</button><div class="ww-meta">সূরা '+s+' · আয়াত '+a+' · শব্দ '+(idx+1)+'</div><div id="wwBody" class="ww-body"><div class="ww-loading">লোড হচ্ছে...</div></div>';
    document.body.appendChild(sheet);
    sheet.querySelector('#wwX').onclick=function(){ sheet.remove(); };
    var body=sheet.querySelector('#wwBody');
    // Try API first (has transliteration + meaning)
    var words= (s&&a) ? await fetchWords(s,a) : null;
    var entry = words && words[idx] ? words[idx] : null;
    var dictMean=dictLookup(wordText);
    var translit=entry&&entry.translit?entry.translit:'';
    var meaning=entry&&entry.meaning?entry.meaning:'';
    // If API meaning looks like English or empty, prefer dict
    if(!meaning || /^[A-Za-z]/.test(meaning)) { if(dictMean) meaning=dictMean; }
    if(!meaning) meaning='এই শব্দের বাংলা অর্থ ডাটাবেসে পাওয়া যায়নি — পুরো আয়াতের অনুবাদ দেখো।';
    var html='<div class="ww-detail"><div class="ww-meaning">'+esc(meaning)+'</div><div class="ww-ar">'+esc(wordText)+'</div></div>';
    if(translit) html+='<div class="ww-pronunciation"><span>উচ্চারণ</span><strong>'+esc(translit)+'</strong></div>';
    html+='<div style="margin-top:12px;display:flex;gap:8px;justify-content:space-between"><button class="ac-btn ghost" id="wwPrev">{{chevron_left}} আগের শব্দ</button><button class="ac-btn" id="wwNext">পরের শব্দ {{chevron_right}}</button></div>';
    body.innerHTML=html;
    var prevBtn=body.querySelector('#wwPrev'), nextBtn=body.querySelector('#wwNext');
    // Find the neighbour word live inside the same ayah card (the card stays; its word spans are replaced on re-render)
    var wordAt=function(i){ return card ? card.querySelector('.ww-word[data-w="'+i+'"]') : null; };
    if(prevBtn){
      prevBtn.disabled=!wordAt(idx-1); if(prevBtn.disabled) prevBtn.style.opacity='0.45';
      prevBtn.onclick=function(){ var t=wordAt(idx-1); if(!t) return; sheet.remove(); openWordSheet(t); };
    }
    if(nextBtn){
      nextBtn.disabled=!wordAt(idx+1); if(nextBtn.disabled) nextBtn.style.opacity='0.45';
      nextBtn.onclick=function(){ var t=wordAt(idx+1); if(!t) return; sheet.remove(); openWordSheet(t); };
    }
  }
  function addBtn(){
    const tools = document.getElementById('gQuick') || document.getElementById('quranFeatureControls'); if(!tools||document.getElementById('wwToggle')) return;
    var b=document.createElement('button'); b.id='wwToggle'; b.className='g-quick-btn'; b.title='শব্দে শব্দে অনুবাদ'; b.innerHTML='{{abc}}<span>শব্দে শব্দে</span>';
    b.onclick=function(){ window.toggleWordMode(); };
    tools.appendChild(b);
  }
  addBtn(); setTimeout(addBtn, 600);
  document.addEventListener('click', function(){
    setTimeout(function(){ if(ON) apply(false); }, 400);
  });
  setTimeout(function(){ apply(true); }, 800);
})();
// [WORD-BY-WORD] end





// [HIJRI-CALENDAR] start
/* ===== HIJRI CALENDAR ===== */
(function(){
  var MONTHS_BN=['মুহাররম','সফর','রবিউল আউয়াল','রবিউল আখির','জুমাদাল উলা','জুমাদাল আখিরা','রজব','শাবান','রমজান','শাওয়াল','জিলকদ','জিলহজ'];
  var MONTHS_AR=['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];
  function hijriParts(date){
    try{
      var fmt=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'});
      var parts={}; fmt.formatToParts(date).forEach(function(p){ parts[p.type]=p.value; });
      return {day:parseInt(parts.day,10), month:parseInt(parts.month,10), year:parseInt(parts.year,10)};
    }catch(e){
      try{
        var fmt2=new Intl.DateTimeFormat('en-u-ca-islamic',{day:'numeric',month:'numeric',year:'numeric'});
        var p2={}; fmt2.formatToParts(date).forEach(function(p){ p2[p.type]=p.value; });
        return {day:parseInt(p2.day,10), month:parseInt(p2.month,10), year:parseInt(p2.year,10)};
      }catch(e2){ return null; }
    }
  }
  window.quranixHijriParts=hijriParts;
  function bnNum(n){ return (typeof toBn==='function'?toBn(n):String(n)); }
  function fmtGreg(d){ return d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}); }
  function hijriStr(date){ var h=hijriParts(date); if(!h) return '—'; return bnNum(h.day)+' '+MONTHS_BN[h.month-1]+' '+bnNum(h.year)+' হিজরি'; }
  function findNextHijri(m, day){
    var today=new Date(); today.setHours(0,0,0,0);
    for (let i=0;i<400;i++){
      var d=new Date(today); d.setDate(d.getDate()+i);
      var h=hijriParts(d); if(h && h.month===m && h.day===day) return {date:d, days:i};
    }
    return null;
  }
  var EVENTS=[
    {m:1,d:1,ic:'i_hijri',name:'হিজরি নববর্ষ',desc:'নতুন হিজরি বছরের শুরু'},
    {m:1,d:10,ic:'wb_twilight',name:'আশুরা',desc:'মুহাররমের ১০ তারিখ — রোজা রাখা সুন্নত'},
    {m:3,d:12,ic:'auto_awesome',name:'মিলাদুন্নবী ﷺ',desc:'নবী ﷺ-এর জন্মস্মরণ — জন্মতারিখ নিয়ে ঐতিহাসিক মতভেদ আছে'},
    {m:7,d:27,ic:'bedtime',name:'লাইলাতুল মেরাজ',desc:'ইসরা ও মেরাজের স্মরণ — ২৭ রজব তারিখটি প্রমাণিত নয়'},
    {m:8,d:15,ic:'bedtime',name:'লাইলাতুল বরাত',desc:'১৫ শাবানের রাত — এর বিশেষ ফজিলত ও আমল নিয়ে আলেমদের মতভেদ আছে'},
    {m:9,d:1,ic:'i_ramadan',name:'রমজান শুরু',desc:'রহমত, মাগফিরাত, নাজাতের মাস'},
    {m:9,d:27,ic:'stars',name:'লাইলাতুল কদর',desc:'শেষ দশকের বেজোড় রাতগুলোতে খুঁজুন — ২৭ তারিখ নিশ্চিত নয়'},
    {m:10,d:1,ic:'star',name:'ঈদুল ফিতর',desc:'রমজান শেষে ঈদ'},
    {m:12,d:9,ic:'wb_sunny',name:'আরাফার দিন',desc:'হজের মূল দিন — হিজরি ৯ জিলহজ'},
    {m:12,d:10,ic:'volunteer_activism',name:'ঈদুল আজহা',desc:'কুরবানির ঈদ'},
  ];
  // Concise, source-based notes. Where a date/virtue is disputed, the popup says so explicitly.
  var EVENT_INFO={
    'হিজরি নববর্ষ':{
      about:'১ মুহাররম হিজরি বর্ষপঞ্জির প্রথম দিন। এটি নতুন চন্দ্রবর্ষের সূচনা; দিনটিকে ঘিরে নির্দিষ্ট বিশেষ নামাজ, রোজা বা দোয়া সহিহ সূত্রে নির্ধারিত নয়।',
      quran:'আল্লাহর কাছে মাসের সংখ্যা বারো — সূরা আত-তাওবা ৯:৩৬।',
      hadith:'বছরের চারটি মাস সম্মানিত — সহিহ আল-বুখারি, ৪৬৬২; সহিহ মুসলিম, ১৬৭৯। তবে ১ মুহাররমের জন্য আলাদা ইবাদত নির্দিষ্ট করা হয়নি।',
      source:'কুরআন: আত-তাওবা ৯:৩৬। হাদিস: সহিহ আল-বুখারি ৪৬৬২; সহিহ মুসলিম ১৬৭৯।'
    },
    'আশুরা':{
      about:'১০ মুহাররমকে আশুরা বলা হয়। মূসা (আ.) ও বনী ইসরাঈলকে ফিরআউনের হাত থেকে মুক্তি দেওয়ার ঘটনার কৃতজ্ঞতায় রাসূল ﷺ এ দিনে রোজা রেখেছেন।',
      quran:'মূসা (আ.)-কে তাঁর সম্প্রদায়সহ সমুদ্র পার করানোর ঘটনা — সূরা আল-বাকারা ২:৫০; সূরা ইউনুস ১০:৯০–৯২। আয়াতগুলো ঘটনাটি বর্ণনা করে; আশুরার রোজার নির্দেশ হাদিসে এসেছে।',
      hadith:'আশুরার রোজায় আগের বছরের গুনাহ মোচনের আশা — সহিহ মুসলিম, ১১৬২। পরের বছর বেঁচে থাকলে ৯ তারিখেও রোজা রাখার ইচ্ছা রাসূল ﷺ প্রকাশ করেছিলেন — সহিহ মুসলিম, ১১৩৪।',
      source:'কুরআন: আল-বাকারা ২:৫০; ইউনুস ১০:৯০–৯২। হাদিস: সহিহ মুসলিম ১১৬২, ১১৩৪; সহিহ আল-বুখারি ২০০৪।'
    },
    'মিলাদুন্নবী ﷺ':{
      about:'এ দিনটি অনেক মুসলিম নবী মুহাম্মদ ﷺ-এর জন্মস্মরণে পালন করেন। তবে ১২ রবিউল আউয়াল জন্মতারিখ হিসেবে সর্বসম্মতভাবে প্রমাণিত নয়; ঐতিহাসিক মতভেদ রয়েছে। এ উপলক্ষে নির্দিষ্ট বার্ষিক উৎসব পালনের নির্দেশ কুরআন বা সহিহ হাদিসে নেই।',
      quran:'রাসূল ﷺ-কে সমগ্র জগতের জন্য রহমত হিসেবে পাঠানো হয়েছে — সূরা আল-আম্বিয়া ২১:১০৭।',
      hadith:'সোমবারের রোজা সম্পর্কে রাসূল ﷺ বলেছেন, এ দিনেই তিনি জন্মগ্রহণ করেছেন এবং তাঁর ওপর ওহি নাজিল হয়েছে — সহিহ মুসলিম, ১১৬২। হাদিসটি সোমবারের রোজার প্রসঙ্গে; বার্ষিক জন্মোৎসবের নির্দেশ নয়।',
      source:'কুরআন: আল-আম্বিয়া ২১:১০৭। হাদিস: সহিহ মুসলিম ১১৬২।'
    },
    'লাইলাতুল মেরাজ':{
      about:'ইসরা হলো মসজিদুল হারাম থেকে মসজিদুল আকসা পর্যন্ত রাতের সফর; মেরাজে ঊর্ধ্বলোকে আরোহণের বিষয়টি মুসলিম ঐতিহ্যে বর্ণিত। ২৭ রজব তারিখটি নির্ভরযোগ্য সহিহ দলিলে নির্দিষ্ট নয়।',
      quran:'রাতের সফরের উল্লেখ — সূরা আল-ইসরা ১৭:১।',
      hadith:'মেরাজের ঘটনায় পাঁচ ওয়াক্ত সালাত ফরজ হওয়ার বিবরণ — সহিহ আল-বুখারি, ৩৪৯; সহিহ মুসলিম, ১৬২।',
      source:'কুরআন: আল-ইসরা ১৭:১। হাদিস: সহিহ আল-বুখারি ৩৪৯; সহিহ মুসলিম ১৬২।'
    },
    'লাইলাতুল বরাত':{
      about:'১৫ শাবানের রাতকে অনেকে লাইলাতুল বরাত বলেন। এ রাতের বিশেষ ফজিলত সম্পর্কে কিছু বর্ণনা আছে, কিন্তু সেগুলোর গ্রহণযোগ্যতা ও এ রাতে নির্দিষ্ট ইবাদতের বিধান নিয়ে মুহাদ্দিস ও আলেমদের মধ্যে মতভেদ রয়েছে।',
      quran:'কুরআনে ১৫ শাবানের রাতকে লাইলাতুল বরাত নামে নির্দিষ্ট করা হয়নি। সূরা আদ-দুখান ৪৪:৩-কে এ রাতের সঙ্গে যুক্ত করার ব্যাখ্যা প্রচলিত, তবে বহু মুফাসসির আয়াতটিকে লাইলাতুল কদরের সঙ্গে সম্পর্কিত করেছেন।',
      hadith:'১৫ শাবানের রাতের বর্ণনা — সুনান ইবন মাজাহ, ১৩৯০; এ বর্ণনার সনদ ও গ্রহণযোগ্যতা নিয়ে আলেমদের মতভেদ রয়েছে। এ রাতে নির্দিষ্ট ১০০ রাকাত বা বিশেষ পদ্ধতির নামাজের সহিহ প্রমাণ নেই।',
      source:'কুরআন: আদ-দুখান ৪৪:৩ (ব্যাখ্যায় মতভেদ)। হাদিস: সুনান ইবন মাজাহ ১৩৯০ (গ্রেডিং বিষয়ে মতভেদ)।'
    },
    'রমজান শুরু':{
      about:'রমজান ইসলামের নবম মাস। এ মাসে প্রাপ্তবয়স্ক, সক্ষম মুসলিমদের ওপর রোজা ফরজ; কুরআন নাজিলের সূচনাও এ মাসের সঙ্গে সম্পর্কিত।',
      quran:'রমজান মাসেই কুরআন নাজিল করা হয়েছে এবং তোমাদের মধ্যে যে এ মাস পাবে সে যেন রোজা রাখে — সূরা আল-বাকারা ২:১৮৩–১৮৫।',
      hadith:'ঈমান ও সওয়াবের আশায় রমজানের রোজা রাখলে পূর্বের গুনাহ ক্ষমার আশা — সহিহ আল-বুখারি, ১৯০১; সহিহ মুসলিম, ৭৬০।',
      source:'কুরআন: আল-বাকারা ২:১৮৩–১৮৫। হাদিস: সহিহ আল-বুখারি ১৯০১; সহিহ মুসলিম ৭৬০।'
    },
    'লাইলাতুল কদর':{
      about:'লাইলাতুল কদর এমন এক মহিমান্বিত রাত, যা হাজার মাসের চেয়েও উত্তম। এটি রমজানের শেষ দশকে খুঁজতে বলা হয়েছে; ২৭তম রাতেই নিশ্চিত—এমন কথা বলা যায় না।',
      quran:'লাইলাতুল কদর হাজার মাসের চেয়ে উত্তম — সূরা আল-কদর ৯৭:১–৫।',
      hadith:'রমজানের শেষ দশকের বেজোড় রাতগুলোতে লাইলাতুল কদর খুঁজতে নির্দেশ — সহিহ আল-বুখারি, ২০১৭; সহিহ মুসলিম, ১১৬৯।',
      source:'কুরআন: আল-কদর ৯৭:১–৫। হাদিস: সহিহ আল-বুখারি ২০১৭; সহিহ মুসলিম ১১৬৯।'
    },
    'ঈদুল ফিতর':{
      about:'১ শাওয়াল হলো রমজানের রোজা শেষের ঈদুল ফিতর। এ দিন মুসলিমরা ঈদের সালাত আদায় করেন এবং আল্লাহর দেওয়া রোজা পালনের তাওফিকের জন্য কৃতজ্ঞতা প্রকাশ করেন।',
      quran:'রোজার নির্ধারিত দিন পূর্ণ করা এবং আল্লাহর মহিমা ঘোষণা করার নির্দেশ — সূরা আল-বাকারা ২:১৮৫।',
      hadith:'ঈদের সালাতে যাওয়ার আগে রাসূল ﷺ বিজোড় সংখ্যক খেজুর খেতেন — সহিহ আল-বুখারি, ৯৫৩। ফিতরা ঈদের সালাতের আগে আদায়ের নির্দেশ — সহিহ আল-বুখারি, ১৫০৩।',
      source:'কুরআন: আল-বাকারা ২:১৮৫। হাদিস: সহিহ আল-বুখারি ৯৫৩, ১৫০৩।'
    },
    'আরাফার দিন':{
      about:'৯ জিলহজ হজের গুরুত্বপূর্ণ দিন। হাজিরা আরাফার ময়দানে অবস্থান করেন। যারা হজে নেই, তাদের জন্য এ দিনের রোজার বিশেষ ফজিলত বর্ণিত হয়েছে।',
      quran:'হজের বিধান ও আরাফা থেকে ফিরে আল্লাহকে স্মরণের উল্লেখ — সূরা আল-বাকারা ২:১৯৮।',
      hadith:'আরাফার দিনের রোজা আগের ও পরের বছরের গুনাহ মোচনের কারণ হবে বলে আশা — সহিহ মুসলিম, ১১৬২।',
      source:'কুরআন: আল-বাকারা ২:১৯৮। হাদিস: সহিহ মুসলিম ১১৬২।'
    },
    'ঈদুল আজহা':{
      about:'১০ জিলহজ ঈদুল আজহা। এ দিন ঈদের সালাতের পর সামর্থ্যবান মুসলিমরা কুরবানি করেন; এটি ইবরাহিম (আ.)-এর আনুগত্য ও আল্লাহর সন্তুষ্টির জন্য ত্যাগের স্মারক।',
      quran:'কুরবানির পশুর রক্ত-মাংস নয়, আল্লাহর কাছে পৌঁছে তাকওয়া — সূরা আল-হজ ২২:৩৪–৩৭।',
      hadith:'ঈদের সালাতের আগে কুরবানি করলে তা যথাযথ কুরবানি হয় না; সালাতের পর করলে সুন্নাহ অনুযায়ী হয় — সহিহ আল-বুখারি, ৫৫৪৫।',
      source:'কুরআন: আল-হজ ২২:৩৪–৩৭। হাদিস: সহিহ আল-বুখারি ৫৫৪৫।'
    }
  };
  var EVENT_LABELS={
    'হিজরি নববর্ষ':['পরিচিতি','কুরআনের আলোকে','হাদিসের বর্ণনা'],
    'আশুরা':['আশুরার তাৎপর্য','কুরআনে ঘটনার উল্লেখ','রাসূল ﷺ-এর সুন্নাহ'],
    'মিলাদুন্নবী ﷺ':['দিনটির পরিচয়','কুরআনের দিকনির্দেশ','হাদিসে যা পাওয়া যায়'],
    'লাইলাতুল মেরাজ':['ইসরা ও মেরাজ','কুরআনের প্রমাণ','হাদিসের বিবরণ'],
    'লাইলাতুল বরাত':['রাতটির পরিচয়','কুরআনের ব্যাখ্যা','বর্ণিত হাদিস'],
    'রমজান শুরু':['রমজানের মাহাত্ম্য','কুরআনের নির্দেশ','নবী ﷺ-এর বাণী'],
    'লাইলাতুল কদর':['মহিমান্বিত রাত','কুরআনে লাইলাতুল কদর','হাদিসের নির্দেশনা'],
    'ঈদুল ফিতর':['ঈদের পরিচয়','কুরআনের নির্দেশনা','ঈদসংক্রান্ত হাদিস'],
    'আরাফার দিন':['আরাফার গুরুত্ব','কুরআনের উল্লেখ','রোজার ফজিলত'],
    'ঈদুল আজহা':['কুরবানির ঈদ','কুরআনের শিক্ষা','সুন্নাহর নির্দেশ']
  };
  var infoOverlay=null;
  function closeEventInfo(){ if(infoOverlay) infoOverlay.classList.remove('open'); }
  function ensureEventInfo(){
    if(infoOverlay) return infoOverlay;
    infoOverlay=document.createElement('div'); infoOverlay.className='hijri-info-overlay'; infoOverlay.setAttribute('role','presentation');
    infoOverlay.innerHTML='<section class="hijri-info-box" role="dialog" aria-modal="true" aria-labelledby="hijriInfoTitle"><button type="button" class="hijri-info-close" aria-label="বন্ধ করুন">×</button><div class="hijri-info-content"></div></section>';
    document.body.appendChild(infoOverlay);
    infoOverlay.addEventListener('click',function(e){ if(e.target===infoOverlay) closeEventInfo(); });
    infoOverlay.querySelector('.hijri-info-close').addEventListener('click',closeEventInfo);
    document.addEventListener('keydown',function(e){ if(e.key==='Escape' && infoOverlay.classList.contains('open')) closeEventInfo(); });
    return infoOverlay;
  }
  function openEventInfo(ev,date){
    var data=EVENT_INFO[ev.name]; if(!data) return;
    var ov=ensureEventInfo(), content=ov.querySelector('.hijri-info-content');
    content.innerHTML='';
    function section(label,value,cls){ var wrap=document.createElement('div'); wrap.className='hijri-info-section'; var b=document.createElement('b'); b.textContent=label; var p=document.createElement('p'); if(cls) p.className=cls; p.textContent=value; wrap.appendChild(b); wrap.appendChild(p); content.appendChild(wrap); }
    var title=document.createElement('div'); title.className='hijri-info-title'; title.id='hijriInfoTitle'; title.textContent=ev.name; content.appendChild(title);
    var dt=document.createElement('div'); dt.className='hijri-info-date'; dt.textContent=(date?fmtGreg(date)+' · ':'')+bnNum(ev.d)+' '+MONTHS_BN[ev.m-1]; content.appendChild(dt);
    var labels=EVENT_LABELS[ev.name]||['পরিচিতি','কুরআনের উল্লেখ','হাদিসের বর্ণনা'];
    section(labels[0],data.about);
    section(labels[1],data.quran);
    section(labels[2],data.hadith);
    section('তথ্যসূত্র',data.source,'hijri-info-source');
    ov.classList.add('open');
    var close=ov.querySelector('.hijri-info-close'); if(close) close.focus();
  }
  function nextEvent(){
    var best=null;
    EVENTS.forEach(function(ev){
      var f=findNextHijri(ev.m, ev.d);
      if(f && (!best || f.days<best.days)) best={ev:ev, date:f.date, days:f.days};
    });
    return best;
  }
  function buildHijriCard(){
    var h=hijriParts(new Date()); var ne=nextEvent();
    var box=document.createElement('div'); box.className='khatam-card';
    box.innerHTML='<div class="khatam-row"><b>{{i_hijri}} হিজরি ক্যালেন্ডার</b><span>আজ</span></div>'
      +'<div style="text-align:center;font-size:var(--qx-fs-xl);font-weight:700;color:var(--qx-main-color)">'+(h?hijriStr(new Date()):'—')+'</div>'
      +(ne?'<div class="khatam-row"><span>{{hourglass_top}} পরের ইভেন্ট: <b>'+ne.ev.name+'</b></span><span>'+(ne.days===0?'আজই!':bnNum(ne.days)+' দিন বাকি')+'</span></div>':'')
      +'<div class="khatam-row"><span style="color:var(--qx-main-color);font-weight:700">হিজরি ক্যালেন্ডার দেখো {{chevron_right}}</span><span>রমজান / ঈদ কবে?</span></div>';
    box.onclick=function(){ if(typeof setMode==='function') setMode('hijri'); };
    return box;
  }
  function renderHijri(){
    if(typeof showOther==='function') showOther('{{i_hijri}} হিজরি ক্যালেন্ডার');
    const appEl = document.getElementById('app');
    var h=hijriParts(new Date());
    if(!h){
      var unavailable=document.createElement('div'); unavailable.className='hijri-top';
      unavailable.textContent='এই ব্রাউজারে হিজরি ক্যালেন্ডার গণনা সমর্থিত নয়। আপডেটেড Chrome বা অন্য আধুনিক ব্রাউজারে চেষ্টা করুন।';
      appEl.appendChild(unavailable);
      return;
    }
    var top=document.createElement('div'); top.className='hijri-top';
    top.innerHTML='<small>আজ · '+fmtGreg(new Date())+'</small><div class="big">{{i_hijri}} '+hijriStr(new Date())+'</div>';
    appEl.appendChild(top);
    // Next event
    var ne=nextEvent();
    if(ne){
      var nx=document.createElement('div'); nx.className='hijri-event next hijri-upcoming';
      var C2=119.38, frac2=Math.min(ne.days,354)/354;
      var enNext = ne.date ? ne.date.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}) : '—';
      nx.innerHTML='<div class="he-side"><span class="he-ic">{{'+ne.ev.ic+'}}</span></div>'
        +'<div class="he-main"><b class="he-name">'+ne.ev.name+'</b><div class="trk-mini">'+ne.ev.desc+'</div><div class="he-date-en">'+enNext+'</div></div>'
        +'<div class="he-side"><div class="he-ring"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="he-track" cx="22" cy="22" r="19"/><circle class="he-arc" cx="22" cy="22" r="19" transform="translate(44,0) scale(-1,1) rotate(-90 22 22)" stroke-dasharray="'+C2+'" stroke-dashoffset="'+(C2*(1-frac2)).toFixed(2)+'"/></svg>'
        +'<span class="he-days">'+(ne.days===0?'আজই!':'<b>'+bnNum(ne.days)+'</b><small>দিন বাকি</small>')+'</span></div></div>';
      appEl.appendChild(nx);
    }
    // Month calendar
    var calHead=document.createElement('h3'); calHead.style.cssText='margin:14px 0 4px;color:var(--qx-main-color)'; calHead.textContent='{{i_hijri}} হিজরি মাস: '+MONTHS_BN[h.month-1]+' '+bnNum(h.year);
    appEl.appendChild(calHead);
    var cal=document.createElement('div'); cal.className='hijri-cal';
    var wd=['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'];
    wd.forEach(function(w){ var d=document.createElement('div'); d.className='trk-mini'; d.style.textAlign='center'; d.textContent=w; cal.appendChild(d); });
    // Find start of Hijri month
    var start=new Date(); start.setHours(0,0,0,0);
    for (let i=0;i<35;i++){ var hh=hijriParts(start); if(hh && hh.day===1) break; start.setDate(start.getDate()-1); }
    // Offset for weekday
    var offset=start.getDay();
    for (let k=0;k<offset;k++){ cal.appendChild(document.createElement('div')); }
    // Days of month (until next month starts, max 30)
    var cur=new Date(start);
    for (let dnum=1; dnum<=30; dnum++){
      var hh2=hijriParts(cur); if(!hh2 || hh2.month!==h.month || hh2.year!==h.year) break;
      var cell=document.createElement('div'); cell.className='hijri-day'+(hh2.day===h.day?' today':'');
      var evToday=EVENTS.filter(function(ev){ return ev.m===hh2.month && ev.d===hh2.day; });
      if(evToday.length) cell.classList.add('event');
      cell.innerHTML='<div class="hnum">'+bnNum(hh2.day)+'</div><div style="margin-top:2px">'+cur.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+'</div>'+(evToday.length?'<div style="font-size:9px;color:var(--qx-event)">● '+evToday[0].name+'</div>':'');
      (function(evList, date){ if(evList.length){ cell.setAttribute('role','button'); cell.setAttribute('tabindex','0'); cell.setAttribute('aria-label',evList[0].name+' সম্পর্কে জানুন'); cell.onclick=function(){ openEventInfo(evList[0],date); }; cell.onkeydown=function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openEventInfo(evList[0],date); } }; } })(evToday, new Date(cur));
      cal.appendChild(cell);
      cur.setDate(cur.getDate()+1);
    }
    appEl.appendChild(cal);
    var note=document.createElement('div'); note.className='note'; note.style.textAlign='center'; note.textContent='আরবি মাসের তারিখ চাঁদ দেখার উপর নির্ভরশীল — রমজান / ঈদের চূড়ান্ত তারিখের জন্য স্থানীয় ঘোষণা দেখো।';
    appEl.appendChild(note);
    // All events sorted
    var evHead=document.createElement('h3'); evHead.style.cssText='margin:14px 0 4px;color:var(--qx-main-color)'; evHead.textContent='{{event}} গুরুত্বপূর্ণ আগামী দিনগুলো';
    appEl.appendChild(evHead);
    var sorted=EVENTS.map(function(ev){ var f=findNextHijri(ev.m, ev.d); return {ev:ev, date:f?f.date:null, days:f?f.days:999}; }).sort(function(a,b){ return a.days-b.days; });
    sorted.forEach(function(it){
      var row=document.createElement('div'); row.className='hijri-event hijri-upcoming'+(it.days===0?' next':'');
      var C=119.38, frac=Math.min(it.days,354)/354;
      var enDate = it.date ? it.date.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}) : '—';
      row.innerHTML='<div class="he-side"><span class="he-ic">{{'+it.ev.ic+'}}</span></div>'
        +'<div class="he-main"><b class="he-name">'+it.ev.name+'</b><div class="trk-mini">'+it.ev.desc+'</div><div class="he-date-en">'+enDate+'</div></div>'
        +'<div class="he-side"><div class="he-ring"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="he-track" cx="22" cy="22" r="19"/><circle class="he-arc" cx="22" cy="22" r="19" transform="translate(44,0) scale(-1,1) rotate(-90 22 22)" stroke-dasharray="'+C+'" stroke-dashoffset="'+(C*(1-frac)).toFixed(2)+'"/></svg>'
        +'<span class="he-days">'+(it.days===0?'আজই!':'<b>'+bnNum(it.days)+'</b><small>দিন বাকি</small>')+'</span></div></div>';
      row.setAttribute('role','button'); row.setAttribute('tabindex','0'); row.setAttribute('aria-label',it.ev.name+' সম্পর্কে জানুন');
      row.onclick=function(){ openEventInfo(it.ev,it.date); };
      row.onkeydown=function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openEventInfo(it.ev,it.date); } };
      appEl.appendChild(row);
    });
    const mini = document.getElementById('gHijriMini'); if(mini) mini.textContent=h?hijriStr(new Date()).slice(0,12)+' {{chevron_right}}':'{{chevron_right}}';
  }
  window.renderHijri=renderHijri; window.buildHijriCard=buildHijriCard; window.quranixHijri={hijriStr:hijriStr, nextEvent:nextEvent};
})();
// [HIJRI-CALENDAR] end




// [PWA: install + service worker] start
/* ===== PWA: install + service worker ===== */
(function(){
  var deferred = null;
  var mini = document.getElementById('gPwaMini');

  window.quranixInstallAvailable = false;

  var INSTALLED_KEY = 'quranix_installed';

  function inApp(){
    return typeof window.isInApp === 'function'
      ? window.isInApp()
      : ((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true);
  }

  function getInstalledFlag(){
    try { return localStorage.getItem(INSTALLED_KEY) === '1'; }
    catch(e) { return false; }
  }

  function setInstalledFlag(value){
    try {
      if (value) localStorage.setItem(INSTALLED_KEY, '1');
      else localStorage.removeItem(INSTALLED_KEY);
    } catch(e) {}
  }

  // true when inside the app, or (even in a browser) when installed on the device
  function isInstalled(){
    return inApp() || getInstalledFlag();
  }

  function updateMini(){
    if (mini) mini.textContent = inApp() ? '{{chevron_right}}' : (isInstalled() ? 'অ্যাপ খুলুন {{chevron_right}}' : 'ইনস্টল করুন {{chevron_right}}');
  }

  // Try to open the installed app from a browser tab (opens in the app if link capture works).
  function openInstalledApp(){
    if (inApp()) return;
    try { window.open(new URL('./', location.href).href, '_blank'); } catch(e) {}
    setTimeout(function(){
      if (document.visibilityState === 'visible' && typeof showToast === 'function') {
        showToast('অ্যাপ না খুললে হোম স্ক্রিন বা অ্যাপ তালিকা থেকে Quranix খুলুন');
      }
    }, 1500);
  }

  function setInstallAvailability(value){
    window.quranixInstallAvailable = !!value;
  }

  window.addEventListener('beforeinstallprompt', function(event){
    event.preventDefault();
    deferred = event;
    // A prompt means the app is not currently installed (after an uninstall, the old flag is cleared).
    setInstalledFlag(false);
    setInstallAvailability(true);
    updateMini();
  });

  window.addEventListener('appinstalled', function(){
    deferred = null;
    setInstalledFlag(true);
    setInstallAvailability(false);
    updateMini();
    if (typeof showToast === 'function') showToast('Quranix ইনস্টল হয়েছে');
  });


  async function doInstall(){
    if (inApp()) return; // Inside the app nothing is shown or done
    if (isInstalled()) { openInstalledApp(); return; }

    if (deferred) {
      var promptEvent = deferred;
      deferred = null;
      setInstallAvailability(false);
      try {
        await promptEvent.prompt();
        var choice = await promptEvent.userChoice;
        if ((!choice || choice.outcome !== 'accepted') && typeof showToast === 'function') {
          showToast('ইনস্টল বাতিল করা হয়েছে');
        }
      } catch(error) {
        if (typeof showToast === 'function') showToast('ইনস্টল প্রম্পট খোলা যায়নি; ব্রাউজার মেনু ব্যবহার করুন');
      }
      return;
    }

    var isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
    var isAndroid = /Android/i.test(navigator.userAgent);
    if (isIOS) {
      window.qxShowAlert('iPhone বা iPad-এ Safari খুলে Share {{chevron_right}} Add to Home Screen {{chevron_right}} Add নির্বাচন করুন।');
    } else if (isAndroid) {
      window.qxShowAlert('Chrome-এর ⋮ মেনু {{chevron_right}} Install app / Add to Home screen নির্বাচন করুন।');
    } else {
      window.qxShowAlert('PC-তে Chrome বা Edge-এর address bar-এর Install আইকন, অথবা মেনু {{chevron_right}} Install Quranix নির্বাচন করুন।');
    }
  }

  window.quranixInstall = doInstall;
  window.quranixIsInstalled = isInstalled;
  window.quranixOpenApp = openInstalledApp;

  // Check whether it is installed even when in a browser (Chrome Android; manifest needs related_applications).
  if (!inApp() && navigator.getInstalledRelatedApps) {
    navigator.getInstalledRelatedApps().then(function(apps){
      if (apps && apps.length) { setInstalledFlag(true); updateMini(); }
    }).catch(function(){});
  }

  var appUpdateState = { manifest:null, available:false, registration:null, currentVersion:'', targetVersion:'', targetVersionCode:0, error:'', androidAppInfo:null };
  function appVersion(){ return appUpdateState.currentVersion || ''; }
  function readWorkerVersion(worker){
    if (!worker) return Promise.resolve('');
    return new Promise(function(resolve){
      var channel = new MessageChannel();
      var timer = setTimeout(function(){ channel.port1.close(); resolve(''); }, 2500);
      channel.port1.onmessage = function(event){ clearTimeout(timer); channel.port1.close(); resolve(event.data && event.data.version ? String(event.data.version).replace(/^v/,'') : ''); };
      try { worker.postMessage({type:'QX_GET_VERSION'}, [channel.port2]); } catch(error){ clearTimeout(timer); channel.port1.close(); resolve(''); }
    });
  }
  async function fetchPublishedVersion(){
    var url = qxIsNativeAndroidApp() ? 'https://raw.githubusercontent.com/quranix/quranix.github.io/main/sw.js' : './sw.js';
    var response = await fetch(url,{cache:'no-store'}); if(!response.ok) throw new Error('sw.js থেকে version পাওয়া যায়নি।');
    var source = await response.text(); var match = source.match(/const\s+CACHE\s*=\s*["']quranix-v(\d+\.\d+\.\d+)(?:-r\d+)?["']/);
    if(!match) throw new Error('sw.js থেকে version পড়া যায়নি।');
    return {version:match[1],versionCode:Number(match[1].split('.').pop())};
  }

  function compareVersions(left, right){
    function parts(value){
      return String(value || '').replace(/^v/i, '').split('.').map(function(part){
        var n = parseInt(part, 10);
        return Number.isFinite(n) ? n : 0;
      });
    }
    var a = parts(left), b = parts(right);
    for (var i = 0; i < Math.max(a.length, b.length); i++) {
      var x = a[i] || 0, y = b[i] || 0;
      if (x !== y) return x > y ? 1 : -1;
    }
    return 0;
  }

  function updateFiles(manifest){
    return Array.isArray(manifest && manifest.files) ? manifest.files : [];
  }

  function updateBytes(manifest){
    var files = updateFiles(manifest);
    var sum = files.reduce(function(total, file){
      var bytes = typeof file === 'string' ? 0 : Number(file && file.bytes);
      return total + (Number.isFinite(bytes) && bytes > 0 ? bytes : 0);
    }, 0);
    var declared = Number(manifest && manifest.size_bytes);
    return Number.isFinite(declared) && declared > 0 ? declared : sum;
  }

  function updateSizeLabel(bytes){
    return (Math.max(0, Number(bytes) || 0) / 1048576).toFixed(2) + ' MB';
  }

  function setAppUpdateMenu(){
    var meta = document.getElementById('qxAppUpdateMeta');
    var grid = document.getElementById('gridMenu');
    var androidMeta = qxIsNativeAndroidApp() && appUpdateState.manifest &&
      appUpdateState.manifest.platforms && appUpdateState.manifest.platforms.android;
    var version = androidMeta && androidMeta.version
      ? androidMeta.version
      : (appUpdateState.manifest && appUpdateState.manifest.version
        ? appUpdateState.manifest.version
        : appUpdateState.currentVersion);
    var bytes = appUpdateState.available ? updateBytes(appUpdateState.manifest) : 0;
    if (meta) meta.textContent = version;
    if (grid) grid.classList.toggle('qx-has-update', !!appUpdateState.available);
    var updateMenuItem = document.querySelector('[data-popup="app-update"]');
    if (updateMenuItem) updateMenuItem.classList.toggle('qx-has-update', !!appUpdateState.available);
    if (updateMenuItem) updateMenuItem.hidden = false;
  }

  function validateUpdateManifest(manifest){
    if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) throw new Error('আপডেট তথ্যের গঠন সঠিক নয়।');
    if (Number(manifest.manifest_version) !== 2) throw new Error('আপডেট manifest version সঠিক নয়।');
    if (!Array.isArray(manifest.files) || !manifest.files.length) throw new Error('আপডেটের file list খালি।');
    var seen = new Set();
    var sum = 0;
    manifest.files.forEach(function(file){
      if (!file || typeof file.url !== 'string' || file.url.indexOf('./') !== 0 || file.url.indexOf('../') !== -1 || file.url.indexOf('?') !== -1 || file.url.indexOf('#') !== -1) throw new Error('আপডেটের file path সঠিক নয়।');
      if (!Number.isSafeInteger(file.bytes) || file.bytes <= 0 || seen.has(file.url)) throw new Error('আপডেটের file entry সঠিক নয়: ' + file.url);
      seen.add(file.url);
      sum += file.bytes;
    });
    if (!Number.isSafeInteger(manifest.size_bytes) || manifest.size_bytes !== sum) throw new Error('আপডেটের মোট file size-এর সঙ্গে manifest মেলে না।');
    return true;
  }

  function qxIsNativeAndroidApp(){
    var cap = window.Capacitor;
    return !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform() &&
      typeof cap.getPlatform === 'function' && cap.getPlatform() === 'android');
  }

  function qxIsWifiOnly(){
    var connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    return !!(connection && (connection.type === 'wifi' || connection.type === 'ethernet'));
  }

  // Only identify cellular data. Wi-Fi, Ethernet and unreported network types are not blocked.
  async function qxIsCellularNetwork(){
    var cap = window.Capacitor;
    var nativePlugin = cap && typeof cap.isPluginAvailable === 'function' &&
      cap.isPluginAvailable('QuranixAudioDownloads') && cap.Plugins && cap.Plugins.QuranixAudioDownloads;
    if(nativePlugin && typeof nativePlugin.getNetworkStatus === 'function'){
      try {
        var status = await nativePlugin.getNetworkStatus();
        if(status && status.connected) return status.type === 'cellular';
        if(status && status.connected === false) return false;
      } catch(error) {}
    }
    var connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    return !!(connection && connection.type === 'cellular');
  }

  function qxCanRegisterServiceWorker(){
    return true;
  }

  async function checkAppUpdate(registration){
    if (await qxIsCellularNetwork()) { appUpdateState.available=false; appUpdateState.error='আপডেট পরীক্ষা করতে মোবাইল ডেটা বন্ধ করে Wi-Fi ব্যবহার করুন।'; setAppUpdateMenu(); return null; }
    try {
      var nativeAndroid=qxIsNativeAndroidApp();
      var manifestUrl=nativeAndroid?'https://raw.githubusercontent.com/quranix/quranix.github.io/main/update.json':'./update.json';
      var results=await Promise.all([fetch(manifestUrl,{cache:'no-store'}),fetchPublishedVersion()]);
      if(!results[0].ok) throw new Error('আপডেটের file list পাওয়া যায়নি (HTTP '+results[0].status+')');
      var manifest=await results[0].json(); validateUpdateManifest(manifest);
      var published=results[1];
      appUpdateState.manifest=manifest; appUpdateState.registration=registration||appUpdateState.registration;
      appUpdateState.targetVersion=published.version; appUpdateState.targetVersionCode=published.versionCode;
      if(nativeAndroid){
        var android=manifest.platforms&&manifest.platforms.android, cap=window.Capacitor, updater=cap&&cap.Plugins&&cap.Plugins.QuranixAppUpdate;
        if(!android||android.update_mode!=='apk'||android.delivery!=='separate_apk') throw new Error('Android APK update তথ্য পাওয়া যায়নি।');
        if(!updater||typeof updater.getAppInfo!=='function') throw new Error('এই APK-তে native update checker নেই। নতুন APK ইনস্টল করতে হবে।');
        var installed=await updater.getAppInfo();
        if(!installed||installed.packageName!==android.package_name) throw new Error('এই APK-এর package তথ্য মেলে না।');
        appUpdateState.androidAppInfo=installed; appUpdateState.currentVersion=installed.versionName||'';
        appUpdateState.available=published.versionCode>Number(installed.versionCode);
      }else{
        appUpdateState.androidAppInfo=null;
        appUpdateState.currentVersion=await readWorkerVersion(registration&&registration.active);
        appUpdateState.available=!!(registration&&(registration.waiting||(registration.installing&&registration.installing.state==='installed')));
      }
      appUpdateState.error=''; setAppUpdateMenu();
      var overlay=document.getElementById('gridPopupOverlay'),box=document.getElementById('gridPopupBox');
      if(overlay&&overlay.classList.contains('open')&&box&&box.querySelector('.qx-app-update')) openAppUpdatePopup();
      return manifest;
    }catch(error){ appUpdateState.available=false; appUpdateState.error=error&&error.message?error.message:'আপডেট তথ্য পাওয়া যায়নি'; setAppUpdateMenu(); return null; }
  }

  function updatePopupHeader(){
    return '<div class="pp-header"><h3>এপ আপডেট</h3><button type="button" class="pp-close" aria-label="বন্ধ করুন"><span class="ms" aria-hidden="true" data-nosnippet>close</span></button></div>';
  }

  function openAppUpdatePopup(){
    var overlay = document.getElementById('gridPopupOverlay');
    var box = document.getElementById('gridPopupBox');
    if (!overlay || !box) return;
    var manifest = appUpdateState.manifest;
    var available = !!appUpdateState.available;
    var known = !!manifest;
    var androidApk = qxIsNativeAndroidApp() && manifest && manifest.platforms && manifest.platforms.android;
    var version = appUpdateState.targetVersion || appVersion();
    var apkBytes = androidApk ? Number(androidApk.size_bytes) || 0 : 0;
    var bytes = available ? (androidApk ? apkBytes : updateBytes(manifest)) : 0;
    var canDownload = androidApk
      ? !!(androidApk.download_url && /^https:\/\//i.test(androidApk.download_url))
      : updateFiles(manifest).length > 0;
    box.classList.remove('wide','wide-fixed','qx-global-search','qx-quran-search');
    box.innerHTML = updatePopupHeader()
      + '<div class="qx-app-update">'
      + '<div class="qx-app-update-summary"><b>' + (available ? 'নতুন আপডেট পাওয়া গেছে' : (known ? 'সর্বশেষ সংস্করণ' : 'আপডেট তথ্য পাওয়া যায়নি')) + '</b>'
      + '<span id="qxAppUpdateVersion"></span></div>'
      + '<p class="qx-app-update-status" id="qxAppUpdateStatus" aria-live="polite"></p>'
      + '<div class="qx-app-update-actions">'
      + '<button type="button" class="qx-app-update-later" id="qxAppUpdateCheck">আপডেট খুঁজুন</button>'
      + '<button type="button" class="qx-app-update-later" id="qxAppUpdateLater">এখন না</button>'
      + '<button type="button" class="pp-btn qx-app-update-button" id="qxAppUpdateNow"' + (available && canDownload ? '' : ' disabled') + '><span class="qx-app-update-button-content">' + (androidApk ? 'APK ডাউনলোড করুন' : 'আপডেট করুন') + '</span></button>'
      + '</div>'
      + '</div>';
    overlay.classList.add('open');
    box.setAttribute('role','dialog');
    box.setAttribute('aria-modal','true');
    box.setAttribute('aria-label','এপ আপডেট');
    var versionLabel = document.getElementById('qxAppUpdateVersion');
    if (versionLabel) versionLabel.textContent = version + (androidApk ? ' · Android APK' + (bytes > 0 ? ' · ' + updateSizeLabel(bytes) : '') : ' · ' + updateSizeLabel(bytes));
    var button = document.getElementById('qxAppUpdateNow');
    if (button) button.addEventListener('click', installAppUpdate);
    var checkButton = document.getElementById('qxAppUpdateCheck');
    if (checkButton) checkButton.addEventListener('click', async function(){
      checkButton.disabled = true;
      checkButton.textContent = 'খোঁজা হচ্ছে…';
      var status = document.getElementById('qxAppUpdateStatus');
      if (status) status.textContent = 'সর্বশেষ আপডেট খোঁজা হচ্ছে…';
      var registration = appUpdateState.registration;
      if (!registration && navigator.serviceWorker) {
        try { registration = await navigator.serviceWorker.getRegistration(); } catch(error) {}
      }
      var latest = await checkAppUpdate(registration);
      openAppUpdatePopup();
      var resultStatus = document.getElementById('qxAppUpdateStatus');
      if (resultStatus) {
        resultStatus.textContent = latest
          ? (appUpdateState.available ? (qxIsNativeAndroidApp() ? 'নতুন APK পাওয়া গেছে। ডাউনলোড করে ইনস্টল করুন।' : 'নতুন আপডেট পাওয়া গেছে। আপডেট করতে পারেন।') : 'আপনি সর্বশেষ সংস্করণ ব্যবহার করছেন।')
          : (appUpdateState.error || 'আপডেট খোঁজা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন।');
      }
    });
    var later = document.getElementById('qxAppUpdateLater');
    if (later) later.addEventListener('click', function(){ overlay.classList.remove('open'); });
  }

  function waitForWaitingWorker(registration){
    if (registration.waiting) return Promise.resolve(registration.waiting);
    return new Promise(function(resolve){
      var finished = false;
      var timer = setTimeout(function(){ finish(registration.waiting || null); }, 20000);
      function finish(worker){
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        registration.removeEventListener('updatefound', onFound);
        resolve(worker || null);
      }
      function watch(worker){
        if (!worker) return;
        if (worker.state === 'installed') { finish(registration.waiting || worker); return; }
        worker.addEventListener('statechange', function(){
          if (worker.state === 'installed' || worker.state === 'redundant') {
            finish(registration.waiting || (worker.state === 'installed' ? worker : null));
          }
        });
      }
      function onFound(){
        watch(registration.installing);
      }
      registration.addEventListener('updatefound', onFound);
      if (registration.installing) watch(registration.installing);
      if (typeof registration.update === 'function') {
        // No new worker found: the new one may already be active (app was closed before Update).
        registration.update().then(function(){
          if (!registration.installing && !registration.waiting) finish(registration.active);
        }).catch(function(){});
      }
    });
  }

  function renderAppUpdateProgress(button, loaded, total){
    if (!button) return;
    var hasTotal = Number(total) > 0;
    var ratio = hasTotal ? Math.max(0, Math.min(1, Number(loaded) / Number(total))) : 0;
    var percent = hasTotal ? Math.round(ratio * 100) : null;
    var progress = percent === null ? 4 : percent;
    button.style.setProperty('--qx-update-progress', progress + '%');
    button.innerHTML = '<span class="qx-app-update-button-content">আপডেট হচ্ছে' + (percent === null ? '…' : ' · ' + percent + '%') + '</span>';
    button.setAttribute('aria-label', percent === null ? 'আপডেট হচ্ছে' : 'আপডেট হচ্ছে ' + percent + ' শতাংশ');
  }

  /* Sends the file list to the waiting worker and reloads when the new version activates; throws an error on failure */
  async function applyAppUpdate(registration, manifest){
    var worker = await waitForWaitingWorker(registration);
    if (!worker) throw new Error('আপডেট প্রস্তুত হয়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।');
    var files = updateFiles(manifest).map(function(file){
      if (typeof file === 'string') return { url: file, bytes: 0 };
      return file && typeof file.url === 'string' ? { url: file.url, bytes: Math.max(0, Number(file.bytes) || 0) } : null;
    }).filter(function(file){ return !!file && file.url.length > 0; });
    if (!files.length) throw new Error('আপডেটের ফাইল তালিকা খালি।');

    var controllerChanged = worker.state === 'activated' ? Promise.resolve() : new Promise(function(resolve){
      navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true });
    });
    var channel = new MessageChannel();
    var result = await new Promise(function(resolve, reject){
      var timer = setTimeout(function(){ reject(new Error('আপডেটের উত্তর পাওয়া যায়নি।')); }, 120000);
      channel.port1.onmessage = function(event){
        var data = event.data || {};
        if (data.type === 'progress') {
          renderAppUpdateProgress(document.getElementById('qxAppUpdateNow'), data.loaded, data.totalBytes);
          var progressStatus = document.getElementById('qxAppUpdateStatus');
          if (progressStatus) {
            var fileLabel = data.fileIndex && data.fileCount ? ' · ফাইল ' + data.fileIndex + '/' + data.fileCount : '';
            progressStatus.textContent = fileLabel ? 'ডাউনলোড হচ্ছে' + fileLabel : 'ফাইল ডাউনলোড হচ্ছে…';
          }
          return;
        }
        clearTimeout(timer);
        channel.port1.close();
        resolve(data);
      };
      try {
        worker.postMessage({ type: 'QX_INSTALL_UPDATE', files: files, totalBytes: updateBytes(manifest) }, [channel.port2]);
      } catch(error) {
        clearTimeout(timer);
        reject(error);
      }
    });
    if (!result.ok) throw new Error(result.error || 'আপডেট সম্পন্ন হয়নি। পুরোনো সংস্করণ অক্ষত আছে।');
    var status = document.getElementById('qxAppUpdateStatus');
    if (status) status.textContent = 'আপডেট সম্পন্ন। অ্যাপ চালু হচ্ছে...';
    await Promise.race([controllerChanged, new Promise(function(resolve){ setTimeout(resolve, 10000); })]);
    window.location.reload();
  }

  async function installAppUpdate(){
    var button = document.getElementById('qxAppUpdateNow');
    var status = document.getElementById('qxAppUpdateStatus');
    var manifest = appUpdateState.manifest;
    if (!button || !manifest || !appUpdateState.available) return;
    if (await qxIsCellularNetwork()) {
      if (status) status.textContent = 'আপডেট ডাউনলোড করতে মোবাইল ডেটা বন্ধ করে Wi-Fi সংযোগ ব্যবহার করুন।';
      return;
    }
    if (qxIsNativeAndroidApp()) {
      var android = manifest.platforms && manifest.platforms.android;
      var cap = window.Capacitor;
      var updater = cap && cap.Plugins && cap.Plugins.QuranixAppUpdate;
      if (!android || !android.download_url || !updater || typeof updater.openDownloadPage !== 'function') {
        if (status) status.textContent = 'APK ডাউনলোডের ঠিকানা বা native updater পাওয়া যায়নি।';
        return;
      }
      button.disabled = true;
      if (status) status.textContent = 'APK ডাউনলোড পেজ খোলা হচ্ছে…';
      try {
        await updater.openDownloadPage({ url: android.download_url });
        if (status) status.textContent = 'GitHub Releases খুলেছে। সর্বশেষ APK ডাউনলোড করে ইনস্টল করুন।';
      } catch(error) {
        if (status) status.textContent = error && error.message ? error.message : 'APK ডাউনলোড পেজ খোলা যায়নি।';
      } finally {
        button.disabled = false;
      }
      return;
    }
    button.disabled = true;
    renderAppUpdateProgress(button, 0, 0);
    if (status) status.textContent = 'ফাইলগুলো ডাউনলোড ও যাচাই করা হচ্ছে।';
    try {
      var registration = appUpdateState.registration;
      if (!registration && navigator.serviceWorker) {
        registration = await navigator.serviceWorker.getRegistration();
      }
      if (!registration) throw new Error('এই ব্রাউজারে অ্যাপ আপডেট সমর্থিত নয়।');
      await applyAppUpdate(registration, manifest);
    } catch(error) {
      if (status) status.textContent = error && error.message ? error.message : 'আপডেট করা যায়নি।';
      button.disabled = false;
      button.style.setProperty('--qx-update-progress', '0%');
      button.innerHTML = '<span class="qx-app-update-button-content">আবার চেষ্টা করুন</span>';
      button.removeAttribute('aria-label');
    }
  }



  window.qxCheckAppUpdate = checkAppUpdate;
  window.qxOpenAppUpdate = openAppUpdatePopup;

  // Recover first-time Service Worker registration for browser/PWA installs only.
  var qxSwRegistrationPromise = null;
  window.qxEnsureServiceWorkerRegistration = function(){
    if (qxIsNativeAndroidApp()) return Promise.resolve(null);
    if (!('serviceWorker' in navigator) || !window.isSecureContext || location.protocol === 'file:') {
      return Promise.resolve(null);
    }
    if (qxSwRegistrationPromise) return qxSwRegistrationPromise;
    qxSwRegistrationPromise = navigator.serviceWorker.getRegistration().then(function(existing){
      return existing || navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
    }).then(function(registration){
      appUpdateState.registration = registration;
      return registration;
    }).catch(function(error){
      qxSwRegistrationPromise = null;
      console.warn('Quranix Service Worker recovery failed', error);
      return null;
    });
    return qxSwRegistrationPromise;
  };

  // Existing registrations are only read here; the worker script is checked after the user taps Update.
  if (!qxIsNativeAndroidApp() && 'serviceWorker' in navigator && window.isSecureContext && location.protocol !== 'file:') {
    window.addEventListener('load', function(){
      navigator.serviceWorker.getRegistration().then(function(existing){
        return existing || navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
      }).then(function(registration){
        appUpdateState.registration = registration;
        checkAppUpdate(registration);
        if (registration) qxIsCellularNetwork().then(function(cellular){ if(!cellular) registration.update().catch(function(){}); });
        if (!registration) return;
        registration.addEventListener('updatefound', function(){
          var installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', function(){
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              checkAppUpdate(registration).then(function(){ if(appUpdateState.available) openAppUpdatePopup(); });
            }
          });
        });
      }).catch(function(error){
        console.warn('Quranix service worker registration failed', error);
        checkAppUpdate(null);
      });
    });
  } else {
    checkAppUpdate(null);
  }

  updateMini();
  setAppUpdateMenu();
})();
// [PWA: install + service worker] end




// PHASE 1 - Reliability Fixes (matching only)
// [FULL-RESET (qxFullReset)] start
(function(){
  // 1.1 Full Reset: remove Quranix-owned data only; leave unrelated origin data intact.
  window.qxFullReset = async function(){
    let complete = true;
    if(typeof window.qxCancelActivePackageJob === 'function') window.qxCancelActivePackageJob();
    if(typeof window.qxCloseOfflineAudioConnections === 'function') window.qxCloseOfflineAudioConnections();
    if(typeof window.qxCloseOfflineContentConnections === 'function') window.qxCloseOfflineContentConnections();

    const dbs = ['quranix-audio','quranix-content'];
    for(const name of dbs){
      try{
        if(window.indexedDB && indexedDB.deleteDatabase){
          await new Promise((resolve,reject) => {
            const request = indexedDB.deleteDatabase(name);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error || new Error('IndexedDB delete failed'));
            request.onblocked = () => reject(new Error('IndexedDB delete blocked'));
          });
        }
      }catch(e){
        complete = false;
      }
    }

    // Quranix's named settings/progress keys plus its namespaced caches.
    const quranixKeys = new Set([
      'bm','saved','last','notes','goal','tasbih','loc','asr','calcMethod','tzMode','dstAdd',
      'prayerAlerts','edition','reciter','fs','theme','appPrefs','audioSpeedIdx',
      'autoPlayNext','tafsirId'
    ]);
    try{
      const keys = [];
      for(let i = 0; i < localStorage.length; i++){
        const key = localStorage.key(i);
        if(key && (quranixKeys.has(key) || key.startsWith('quranix_') || key.startsWith('c:') || key.startsWith('ww:'))){
          keys.push(key);
        }
      }
      for(const key of keys) localStorage.removeItem(key);
    }catch(e){
      complete = false;
    }

    // No Quranix code uses sessionStorage today; remove only future/past namespaced entries.
    try{
      const keys = [];
      for(let i = 0; i < sessionStorage.length; i++){
        const key = sessionStorage.key(i);
        if(key && key.startsWith('quranix_')) keys.push(key);
      }
      for(const key of keys) sessionStorage.removeItem(key);
    }catch(e){
      complete = false;
    }

    // Preserve caches belonging to other apps on the same origin.
    if(window.caches){
      try{
        const keys = await caches.keys();
        for(const key of keys){
          if(!/^quranix(?:[-_]|$)/i.test(key)) continue;
          try{
            const deleted = await caches.delete(key);
            if(!deleted) complete = false;
          }catch(e){
            complete = false;
          }
        }
      }catch(e){
        complete = false;
      }
    }
    return complete;
  };

  // 1.5 Home search controls stay hidden; the header search button opens the search popup (grid popup script).
  try{
    const header = document.querySelector('header');
    const qEl = document.getElementById('q');
    const controls = document.getElementById('controls');
    if(header && controls && header.contains(controls)) header.parentNode.insertBefore(controls, header.nextSibling);
    if(header && qEl && header.contains(qEl) && controls) controls.prepend(qEl);
    if(controls) controls.style.display = 'none';
  }catch(e){}

  // 1.6 Icon font: when loaded, show icons; otherwise show a Unicode symbol instead of the raw .ms text.
  try{
    var QX_IC_FB={abc:'Ab',chevron_left:'',chevron_right:'',keyboard_arrow_up:'',keyboard_arrow_down:'',auto_awesome:'\u2728',auto_stories:'\uD83D\uDCD6',bar_chart:'\uD83D\uDCCA',bedtime:'\uD83C\uDF19',
      bubble_chart:'\u25CC',calendar_month:'\uD83D\uDCC5',calendar_today:'\uD83D\uDCC5',event:'\uD83D\uDCC5',check:'\u2713',done:'\u2713',done_all:'\u2713',check_circle:'\u2714',
      close:'\u2715',cancel:'\u2715',content_copy:'\u29C9',crop_portrait:'\u25AF',crop_square:'\u25A2',dark_mode:'\uD83C\uDF19',nightlight:'\uD83C\uDF19',nights_stay:'\uD83C\uDF19',
      delete:'\uD83D\uDDD1',download:'\u2B07',edit:'\u270E',edit_note:'\uD83D\uDCDD',explore:'\uD83E\uDDED',filter_list:'\u2261',folder_open:'\uD83D\uDCC2',
      front_hand:'\uD83E\uDD32',grid_view:'\u25A6',list_alt:'\u2630',headphones:'\uD83C\uDFA7',history:'\u27F2',history_edu:'\uD83D\uDCDC',home:'\uD83C\uDFE0',hourglass_top:'\u23F3',
      image:'\uD83D\uDDBC',library_books:'\uD83D\uDCD6',info:'\u2139',light_mode:'\u2600',wb_sunny:'\u2600',lightbulb:'\uD83D\uDCA1',place:'\uD83D\uDCCD',menu_book:'\uD83D\uDCD6',
      more_horiz:'\u22EF',menu_open:'\u2630',mosque:'\uD83D\uDD4C',no_meals:'\u26D4',notifications:'\uD83D\uDD14',palette:'\uD83C\uDFA8',pause:'\u23F8',play_arrow:'\u25B6',
      public:'\uD83C\uDF10',psychology:'\uD83E\uDDE0',push_pin:'\uD83D\uDCCC',radio_button_unchecked:'\u25CB',refresh:'\u27F3',sync:'\u27F3',save:'\uD83D\uDCBE',search:'\uD83D\uDD0D',
      share:'\u21EA',mobile:'\uD83D\uDCF1',star:'\u2605',stars:'\u2605',target:'\u25CE',timer:'\u23F1',self_improvement:'\uD83E\uDDD8',text_fields:'T',toll:'\u25C9',topic:'\uD83D\uDCD1',translate:'\u6587',
      view_in_ar:'\u25C8',view_list:'\u2630',menu:'\u2630',visibility:'\uD83D\uDC41',volume_up:'\uD83D\uDD0A',warning:'\u26A0',wb_twilight:'\uD83C\uDF06',
      add:'+',remove:'\u2212',favorite:'\u2665',bookmark:'\uD83D\uDD16',
      bookmarks:'\uD83D\uDD16',settings:'\u2699',tune:'\u2699',schedule:'\uD83D\uDD52',help:'?',lock:'\uD83D\uDD12',skip_next:'\u23ED',skip_previous:'\u23EE',
      repeat:'\u27F3',format_size:'Aa',vibration:'\uD83D\uDCF3'};
    function qxFbFix(el){
      var n=(el.textContent||'').trim();
      if(el.getAttribute('data-n')===n) return;
      el.setAttribute('data-n',n);
      el.setAttribute('data-g',Object.prototype.hasOwnProperty.call(QX_IC_FB,n)?QX_IC_FB[n]:'\u2022');
    }
    function qxFbScan(r){
      if(r.nodeType===3){ var p=r.parentNode; if(p && p.classList && p.classList.contains('ms')) qxFbFix(p); return; }
      if(r.nodeType!==1) return;
      if(r.classList.contains('ms')) qxFbFix(r);
      if(r.querySelectorAll) r.querySelectorAll('.ms').forEach(qxFbFix);
    }
    var qxFbOn=false;
    window.qxIconFallbackOn=function(){
      if(qxFbOn) return; qxFbOn=true;
      document.body.classList.add('no-icon-font');
      qxFbScan(document.body);
      new MutationObserver(function(ms){
        ms.forEach(function(m){
          if(m.type==='characterData'){ qxFbScan(m.target); return; }
          m.addedNodes.forEach(qxFbScan);
          if(m.target && m.target.classList && m.target.classList.contains('ms')) qxFbFix(m.target);
        });
      }).observe(document.body,{childList:true,subtree:true,characterData:true});
    };
    var qxIconsReady=function(){ document.documentElement.classList.remove('icons-pending'); };
    var qxIconsFail=function(){ window.qxIconFallbackOn(); qxIconsReady(); };
    if(document.fonts && typeof document.fonts.load === 'function'){
      document.fonts.load('200 20px "MSLocal"', 'search').then(function(fontList){
        if(fontList.length>0 && document.fonts.check('200 20px "MSLocal"', 'search')) qxIconsReady(); else qxIconsFail();
      }).catch(qxIconsFail);
    } else { qxIconsReady(); }
  }catch(e){ document.documentElement.classList.remove('icons-pending'); }

})();
// [FULL-RESET (qxFullReset)] end




// PHASE 3 - Accessibility + Responsive
// [KEYBOARD: Escape closes overlays] start
(function(){
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape'){
      const dd = document.getElementById('gridDropdown');
      if (dd) dd.style.display = 'none';
    }
  });
  try{
    const motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const syncReducedMotion = function(){
      const userPreference = typeof appPrefs !== 'undefined' && !!appPrefs.reducedMotion;
      document.documentElement.toggleAttribute('data-reduced-motion', userPreference || !!(motionQuery && motionQuery.matches));
    };
    syncReducedMotion();
    if(motionQuery){
      if(typeof motionQuery.addEventListener === 'function') motionQuery.addEventListener('change', syncReducedMotion);
      else if(typeof motionQuery.addListener === 'function') motionQuery.addListener(syncReducedMotion);
    }
    window.qxSyncReducedMotion = syncReducedMotion;
  }catch(e){}
  document.querySelectorAll('.ar, .ar-name, .aotd-ar').forEach(function(el){
    if (!el.getAttribute('dir')) el.setAttribute('dir','rtl');
    if (!el.getAttribute('lang')) el.setAttribute('lang','ar');
  });
  const logo = document.querySelector('.app-logo');
  if (logo && !logo.getAttribute('alt')) logo.setAttribute('alt','Quranix লোগো');
})();
// [KEYBOARD: Escape closes overlays] end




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




// [READ-WIDTH toggle (widthToggle)] start
(function(){
  var K='quranix_readwide', b=document.body, btn=document.getElementById('widthToggle');
  if(!btn) return;
  function apply(w){ b.classList.toggle('read-wide', w); btn.setAttribute('aria-pressed', w?'true':'false'); }
  var w=false; try{ w = localStorage.getItem(K)==='1'; }catch(e){}
  apply(w);
  btn.onclick=function(){ w=!w; apply(w); try{ localStorage.setItem(K, w?'1':'0'); }catch(e){} };
})();
// [READ-WIDTH toggle (widthToggle)] end

// [QUICK-ACTIONS-BN: Bengali names + DOMContentLoaded apply] start
// Quick Actions Bengali names (grid/list, Home customization and dashboard edit now live in the Home and My Space page toolbar: qxPageTools)
window.QX_QUICK_ACTIONS_BN = {
  "hijri": "হিজরি ক্যালেন্ডার",
  "downloads": "ডাউনলোড",
  "source": "উৎস ও তথ্যসূত্র",
  "backup": "ব্যাকআপ ও রিস্টোর",
  "pwa": "Quranix অ্যাপ",
  "settings": "Settings",
  "font": "ফন্ট কাস্টমাইজেশন",
  "content-settings": "অনুবাদ, তাফসির ও অডিও",
  "prayer": "নামাজের সময়",
  "qibla": "কিবলা",
  "tasbih": "তাসবিহ",
  "tracker": "ট্র্যাকার",
  "khatm": "খতম"
};
function qxApplyQuickActionsBN(){
  try{
    document.querySelectorAll('.g-quick-btn').forEach(btn => {
      const key = btn.dataset.popup || btn.dataset.type || btn.textContent.trim().toLowerCase();
      const bn = window.QX_QUICK_ACTIONS_BN[key];
      if(bn){
        const label = btn.querySelector('.g-quick-label') || btn.querySelector('span:last-child');
        if(label) label.textContent = bn;
      }
    });
    document.querySelectorAll('.g-menu-item').forEach(item => {
      const key = item.dataset.popup;
      const bn = window.QX_QUICK_ACTIONS_BN[key];
      if(bn){
        // Keep existing Bengali text - already Bengali in HTML, ensure no English remains
      }
    });
  }catch(e){}
}
document.addEventListener('DOMContentLoaded', () => {
  try{ qxApplyQuickActionsBN(); }catch(e){}
});
setTimeout(() => { try{ qxApplyQuickActionsBN(); }catch(e){} }, 800);
// [QUICK-ACTIONS-BN: Bengali names + DOMContentLoaded apply] end

// [FULL-SURAH-AUDIO-PAGE] start
(function(){
  "use strict";
  let activeFilter = "";
  let pageMode = "player";
  let selectedSurah = 0;
  let downloadStatusTimer = null;

  function bnNumber(value){
    return String(value).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[Number(d)]);
  }
  function getSurahList(){
    if (typeof surahs !== "undefined" && Array.isArray(surahs)) return surahs;
    return Array.isArray(window.surahs) ? window.surahs : [];
  }
  function getSurah(number){
    return getSurahList().find(item => Number(item.number) === Number(number));
  }
  function formatTime(seconds){
    if (!Number.isFinite(seconds) || seconds < 0) return "০:০০";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
    return bnNumber(mins + ":" + secs);
  }
  function getCurrentSurah(){
    const state = window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState() : null;
    return state && state.number ? getSurah(state.number) : getSurah(1);
  }
  function renderPage(surahNumber){
    if (downloadStatusTimer) { window.clearInterval(downloadStatusTimer); downloadStatusTimer = null; }
    if (Number.isInteger(Number(surahNumber)) && Number(surahNumber) >= 1 && Number(surahNumber) <= 114) selectedSurah = Number(surahNumber);
    window.qxFullAudioPageOpen = true;
    pageMode = "player";
    const pageAlreadyOpen = !!document.querySelector(".qx-full-audio-page");
    if (!pageAlreadyOpen && typeof qxNav !== "undefined" && qxNav.pushMode) qxNav.pushMode();
    showOther("বাংলা কুরআন");
    const page = document.createElement("section");
    page.className = "qx-full-audio-page";
    page.innerHTML = `
      <div class="qx-fa-current-row">
        <button type="button" id="qxFaCurrentPlay" class="qx-surah-audio-btn qx-fa-current-play" data-surah="0" aria-label="বর্তমান সূরা চালান"><span class="ms" data-nosnippet>play_arrow</span></button>
        <div class="qx-fa-current-info">
          <strong id="qxFaCurrentName">কোনো সূরা নির্বাচন করা হয়নি</strong>
          <small id="qxFaCurrentMeta">সূরা নির্বাচন করুন</small>
        </div>
        <button type="button" class="qx-fa-open-list" id="qxFaOpenList" aria-label="সূরার তালিকা"><span class="ms" data-nosnippet>format_list_bulleted</span><span>সূরা তালিকা</span></button>
      </div>
      <section class="qx-fa-player" aria-label="অডিও প্লেয়ার">
        <div class="qx-fa-hero-art" aria-hidden="true">
          <span class="ms qi" data-i="quran" aria-hidden="true" data-nosnippet></span>
        </div>
        <div class="qx-fa-progress" id="qxFaProgress">
          <div class="qx-fa-bar-labels"><b id="qxFaCurrentTime">০:০০</b><b id="qxFaDuration">০:০০</b></div>
          <span id="qxFaProgressFill"><em class="qx-fa-bar-labels on-fill" id="qxFaFillLabels"><b id="qxFaCurrentTime2">০:০০</b><b id="qxFaDuration2">০:০০</b></em></span>
          <input id="qxFaSeek" type="range" min="0" max="1000" value="0" aria-label="অডিওর অবস্থান">
        </div>
        <div class="qx-fa-controls">
          <button type="button" id="qxFaRepeat" aria-label="সূরা পুনরাবৃত্তি" title="সূরা পুনরাবৃত্তি" aria-pressed="false">
          <span class="ms" data-nosnippet>repeat</span>
          </button>
          <button type="button" id="qxFaPrev" aria-label="আগের সূরা" title="আগের সূরা"><span class="ms" data-nosnippet>skip_previous</span></button>
          <button type="button" id="qxFaPlay" class="qx-fa-main-play" aria-label="Play/Pause" title="Play/Pause"><span class="ms" data-nosnippet>play_arrow</span></button>
          <button type="button" id="qxFaNext" aria-label="পরের সূরা" title="পরের সূরা"><span class="ms" data-nosnippet>skip_next</span></button>
          <button type="button" id="qxFaSleep" aria-label="স্লিপ টাইমার" title="স্লিপ টাইমার"><span class="ms" data-nosnippet>bedtime</span><small id="qxFaSleepLabel"></small></button>
        </div>
      </section>`;
    app.appendChild(page);
    if(typeof window.qxHideSharedAudioFloat === "function") window.qxHideSharedAudioFloat();
    page.querySelector("#qxFaOpenList").addEventListener("click", renderListPage);
    page.querySelector("#qxFaPrev").addEventListener("click", () => { const st = window.qxGetFullSurahAudioState(); const n = st.number || selectedSurah; if (!st.number) { if (n > 1) { selectedSurah = n - 1; window.qxToggleFullSurahAudio(selectedSurah); } return; } window.qxFullSurahBackward(); selectedSurah = window.qxGetFullSurahAudioState().number; });
    page.querySelector("#qxFaNext").addEventListener("click", () => { const n = selectedSurah || (window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState().number : 0); if (n > 0 && n < 114) { selectedSurah = n + 1; window.qxToggleFullSurahAudio(selectedSurah); } });
    page.querySelector("#qxFaPlay").addEventListener("click", () => { const state = window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState() : null; const n = selectedSurah || (state && state.number) || 1; selectedSurah = n; window.qxToggleFullSurahAudio(n); });
    page.querySelector("#qxFaCurrentPlay").addEventListener("click", () => { const state = window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState() : null; const n = selectedSurah || (state && state.number) || 1; selectedSurah = n; window.qxToggleFullSurahAudio(n); });
    page.querySelector("#qxFaSeek").addEventListener("input", e => { if (window.qxSeekFullSurahAudio) window.qxSeekFullSurahAudio(Number(e.target.value) / 1000); });
    page.querySelector("#qxFaRepeat").addEventListener("click", () => { if (window.qxToggleFullSurahRepeat) window.qxToggleFullSurahRepeat(); });
    page.querySelector("#qxFaSleep").addEventListener("click", () => { if (window.qxCycleFullSurahSleep) window.qxCycleFullSurahSleep(); });
    updatePlayer();
  }
  // Ring icon for a running download. Only the arc length changes between updates
  // (see applyDownloadState), so the icon is not rebuilt on every refresh.
  function downloadRing(progress, indeterminate){
    const circumference = 56.55;
    const dash = indeterminate ? "14 42.55" : String(circumference);
    const offset = indeterminate ? "0" : String(circumference * (1 - Math.max(0, Math.min(1, progress))));
    return '<svg class="qx-fa-ring' + (indeterminate ? ' is-waiting' : '') + '" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" style="display:block;transform:rotate(-90deg)">' +
      '<rect x="9.25" y="9.25" width="5.5" height="5.5" rx="1" fill="currentColor"></rect>' +
      '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width="2.4"></circle>' +
      '<circle class="qx-fa-ring-arc" cx="12" cy="12" r="9" fill="none" stroke="#16a34a" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="' + dash + '" stroke-dashoffset="' + offset + '" style="transition:stroke-dashoffset .5s linear"></circle></svg>';
  }

  // Applies one surah's download status to its list row. Both status refreshers use this function,
  // so they cannot overwrite each other, and the DOM is touched only when the visible state changes.
  function applyDownloadState(row, status){
    const action = row.querySelector(".qx-fa-row-download");
    if (!action) return;
    const indicator = row.querySelector(".qx-fa-num-indicator");
    const number = Number(row.dataset.surah);
    const state = status && status.status;
    const total = Math.max(0, Number(status && status.totalBytes) || 0);
    const downloaded = Math.max(0, Number(status && status.bytesDownloaded) || 0);
    const ratio = total > 0 ? Math.max(0, Math.min(1, downloaded / total)) : 0;
    const percent = Math.round(ratio * 100);
    const busy = state === "running" || state === "pending" || state === "paused";
    const mode = state === "complete" ? "complete"
      : busy ? (total > 0 ? "progress" : "wait")
      : (action.dataset.queued === "true" ? "wait" : "idle");

    const color = mode === "complete" ? "#16a34a" : "transparent";
    if (indicator && indicator.dataset.dlColor !== color) {
      indicator.dataset.dlColor = color;
      indicator.style.background = color;
    }
    // Once the real status is visible, the temporary "queued" flag is no longer needed.
    if ((mode === "complete" || busy) && action.dataset.queued !== "false") action.dataset.queued = "false";

    const key = mode === "progress" ? "progress:" + percent : mode;
    if (action.dataset.dlState === key) return;
    const previous = action.dataset.dlState || "";
    action.dataset.dlState = key;

    if (mode === "complete") {
      action.dataset.ready = "true";
      action.disabled = false;
      action.innerHTML = '<span class="ms" data-nosnippet>menu_book</span>';
      action.title = "ডাউনলোড করা অডিও পড়ুন";
      action.setAttribute("aria-label", "সূরা " + bnNumber(number) + " পড়ুন");
    } else if (mode === "progress" || mode === "wait") {
      action.dataset.ready = "false";
      action.disabled = false;   // stays tappable: a second tap cancels
      const arc = action.querySelector(".qx-fa-ring-arc");
      if (mode === "progress" && previous.indexOf("progress:") === 0 && arc) {
        arc.setAttribute("stroke-dashoffset", String(56.55 * (1 - ratio)));   // move the arc only
      } else {
        action.innerHTML = downloadRing(ratio, mode === "wait");
      }
      action.title = (mode === "progress" ? "ডাউনলোড হচ্ছে · " + percent + "%" : "ডাউনলোড শুরু হয়েছে") + " · বাতিল করতে চাপুন";
      action.setAttribute("aria-label", "সূরা " + bnNumber(number) + " ডাউনলোড বাতিল করুন");
    } else {
      // The phone's download manager reports failure only through the status.
      if (state === "failed" && previous && previous !== "idle" && typeof window.showToast === "function") {
        window.showToast("সূরা " + bnNumber(number) + " ডাউনলোড ব্যর্থ, আবার চেষ্টা করুন");
      }
      action.dataset.ready = "false";
      action.disabled = false;
      action.innerHTML = '<span class="ms" data-nosnippet>download</span>';
      action.title = "এই সূরার অডিও ডাউনলোড করুন";
      action.setAttribute("aria-label", "সূরা " + bnNumber(number) + " ডাউনলোড করুন");
    }
  }

  function renderListPage(){
    const page = document.querySelector(".qx-full-audio-page");
    if (!page) return;
    pageMode = "list";
    page.innerHTML = `
      <header class="qx-fa-topbar">
        <button type="button" class="qx-fa-back" id="qxFaListBack" aria-label="প্লেয়ারে ফিরে যান"><span class="ms" data-nosnippet>chevron_left</span></button>
        <div class="qx-fa-brand"><strong>বাংলা কুরআন</strong><small>সূরার নাম, অর্থ ও আয়াত সূচি</small></div>
        <span class="qx-fa-headphones ms" aria-hidden="true">headphones</span>
      </header>
      <div class="qx-fa-list-head"><h3>সূরার তালিকা <span id="qxFaCount">১১৪টি</span></h3><label class="qx-fa-search"><span class="ms" data-nosnippet>search</span><input id="qxFaSearch" type="search" placeholder="সূরা খুঁজুন…" autocomplete="off"></label></div>
      <div class="qx-fa-list" id="qxFaList"></div>`;
    const list = page.querySelector("#qxFaList");
    const search = page.querySelector("#qxFaSearch");
    let audioStatusRefreshBusy = false;
    const progressRing = downloadRing;
    const refreshSurahDownloadProgress = async () => {
      if (audioStatusRefreshBusy || !window.qxSurahAudioDownloads || typeof window.qxSurahAudioDownloads.getAll !== "function") return;
      audioStatusRefreshBusy = true;
      try {
        const statuses = await window.qxSurahAudioDownloads.getAll();
        const byNumber = new Map((Array.isArray(statuses) ? statuses : []).map(item => [Number(item.number), item]));
        list.querySelectorAll(".qx-fa-row[data-surah]").forEach(row => {
          applyDownloadState(row, byNumber.get(Number(row.dataset.surah)));
        });
      } catch (error) {
        console.warn("[Quranix] Surah audio progress refresh failed", error);
      } finally {
        audioStatusRefreshBusy = false;
      }
    };
    const renderList = () => {
      const query = search.value.trim().toLowerCase();
      list.innerHTML = "";
      const normalizeSearch = value => String(value == null ? "" : value)
        .toLowerCase()
        .replace(/[০-৯]/g, d => String("০১২৩৪৫৬৭৮৯".indexOf(d)))
        .replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
        .normalize("NFC");
      const normalizedQuery = normalizeSearch(query);
      const rows = getSurahList().filter(s => {
        const meta = window.SURAH_META && window.SURAH_META.find(item => Number(item.n) === Number(s.number));
        const searchable = [s.number, s.englishName, s.englishNameTranslation, s.name, meta && meta.bn]
          .map(normalizeSearch);
        return !normalizedQuery || searchable.some(value => value.includes(normalizedQuery));
      });
      page.querySelector("#qxFaCount").textContent = bnNumber(rows.length) + "টি";
      rows.forEach(s => {
        const row = document.createElement("div"); row.className = "qx-fa-row"; row.dataset.surah = String(s.number);
        row.setAttribute("role", "button"); row.setAttribute("tabindex", "0");
        row.setAttribute("aria-label", "সূরা " + bnNumber(s.number) + " এর প্লেয়ার খুলুন");
        const info = document.createElement("div"); info.className = "qx-fa-row-info";
        const numIndicator = document.createElement("span");
        numIndicator.className = "qx-fa-num-indicator";
        numIndicator.style.cssText = "width:3px;height:31px;flex:0 0 3px;border-radius:3px;background:transparent;";
        const num = document.createElement("span"); num.className = "qx-fa-num"; num.textContent = bnNumber(s.number);
        const names = document.createElement("span"); names.className = "qx-fa-names";
        const surahMeta = window.SURAH_META && window.SURAH_META.find(item => Number(item.n) === Number(s.number));
        const primary = document.createElement("strong"); primary.textContent = surahMeta ? surahMeta.bn : (s.englishNameTranslation || ("সূরা " + bnNumber(s.number)));
        const secondary = document.createElement("small"); secondary.textContent = (s.englishName || "") + " · " + bnNumber(s.numberOfAyahs || (surahMeta && surahMeta.ayahs) || 0) + " আয়াত";
        names.append(primary, secondary); info.append(numIndicator, num, names);
        const actions = document.createElement("div"); actions.className = "qx-fa-row-actions";
        const action = document.createElement("button");
        action.type = "button";
        action.className = "qx-fa-row-read qx-fa-row-download";
        action.dataset.ready = "false";
        action.innerHTML = '<span class="ms" data-nosnippet>download</span>';
        action.title = "এই সূরার অডিও ডাউনলোড করুন";
        action.setAttribute("aria-label", "সূরা " + bnNumber(s.number) + " ডাউনলোড করুন");
        action.addEventListener("click", async event => {
          event.stopPropagation();
          if (action.dataset.ready === "true") {
            window.qxFullAudioPageOpen = false;
            if (typeof openSurah === "function") openSurah(s.number);
            const audioState = typeof window.qxGetFullSurahAudioState === "function" ? window.qxGetFullSurahAudioState() : null;
            if (audioState && audioState.number && typeof window.qxShowSharedAudioFloat === "function") window.qxShowSharedAudioFloat("full");
            return;
          }
          if (!window.qxSurahAudioDownloads || action.disabled) return;
          const current = action.dataset.dlState || "";
          if (current === "wait" || current.indexOf("progress:") === 0) {
            action.dataset.queued = "false";
            try {
              await window.qxSurahAudioDownloads.remove(s.number);
              await refreshSurahDownloadProgress();
              if (typeof window.showToast === "function") window.showToast("ডাউনলোড বাতিল হয়েছে");
            } catch (error) {
              if (typeof window.showToast === "function") window.showToast("ডাউনলোড বাতিল করা যায়নি");
            }
            return;
          }
          action.disabled = true;
          action.dataset.queued = "true";
          action.dataset.dlState = "wait";
          action.innerHTML = progressRing(0, true);
          try {
            if (!navigator.onLine) throw new Error("ডাউনলোড করতে ইন্টারনেট সংযোগ প্রয়োজন");
            if (typeof window.qxNetworkAllowed === "function") {
              // The Download Manager applies the Wi-Fi / mobile data / ask-every-time setting and shows its own messages.
              if (!(await window.qxNetworkAllowed())) { const handled = new Error(""); handled.qxHandled = true; throw handled; }
            } else {
              let downloadSettings = {};
              try { downloadSettings = JSON.parse(localStorage.getItem("quranix_dm_settings") || "{}"); } catch(e) {}
              if (!downloadSettings.mobileData) {
                let connectionKind = "unknown";
                const cap = window.Capacitor;
                const nativePlugin = cap && typeof cap.isPluginAvailable === "function" &&
                  cap.isPluginAvailable("QuranixAudioDownloads") && cap.Plugins && cap.Plugins.QuranixAudioDownloads;
                if (nativePlugin && typeof nativePlugin.getNetworkStatus === "function") {
                  const network = await nativePlugin.getNetworkStatus();
                  connectionKind = network && network.connected
                    ? (network.type === "wifi" || network.type === "ethernet" ? "wifi" : network.type === "cellular" ? "cellular" : "unknown")
                    : "none";
                } else {
                  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
                  connectionKind = connection && (connection.type === "wifi" || connection.type === "ethernet")
                    ? "wifi" : connection && connection.type === "cellular" ? "cellular" : "unknown";
                }
                if (connectionKind === "cellular") throw new Error("ডাউনলোডের জন্য Wi-Fi লাগবে। ডাউনলোড সেটিংসে মোবাইল ডেটা চালু করুন");
                if (connectionKind === "none") throw new Error("ইন্টারনেট সংযোগ নেই");
                // Unknown network types are allowed; only detected cellular data is restricted.
              }
            }
            const manifest = await window.qxSurahAudioDownloads.manifest();
            const audioFile = manifest.find(item => Number(item.number) === Number(s.number));
            if (!audioFile) throw new Error("এই সূরার অডিও ফাইল পাওয়া যায়নি");
            await window.qxSurahAudioDownloads.download(s.number, audioFile.file);
            if (window.qxRefreshSurahAudioBadges) await window.qxRefreshSurahAudioBadges();
          } catch (error) {
            action.dataset.queued = "false";
            delete action.dataset.dlState;
            action.disabled = false;
            action.innerHTML = '<span class="ms" aria-hidden="true" data-nosnippet>download</span>';
            if (error && error.qxHandled) { /* message already shown by the Download Manager */ }
            else if (typeof window.showToast === "function") window.showToast(error.message || "ডাউনলোড শুরু করা যায়নি");
            else console.warn("[Quranix] Surah audio download failed", error);
          }
        });
        const play = document.createElement("button"); play.type = "button"; play.className = "qx-surah-audio-btn qx-fa-row-play"; play.dataset.surah = String(s.number); play.innerHTML = '<span class="ms" data-nosnippet>play_arrow</span>'; play.title = "সম্পূর্ণ সূরা শুনুন"; play.setAttribute("aria-label", "সূরা " + bnNumber(s.number) + " চালান");
        play.addEventListener("click", () => {
          selectedSurah = s.number;
          if (window.qxToggleFullSurahAudio) window.qxToggleFullSurahAudio(s.number);
        });
        const openAndPlay = () => {
          renderPage(s.number);
          const st = window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState() : null;
          const alreadyPlaying = !!(st && st.number === s.number && st.playing);
          if (!alreadyPlaying && window.qxToggleFullSurahAudio) window.qxToggleFullSurahAudio(s.number, true);
        };
        row.addEventListener("click", event => {
          if (event.target && event.target.closest && event.target.closest("button")) return;
          openAndPlay();
        });
        row.addEventListener("keydown", event => {
          if (event.target !== row) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openAndPlay();
          }
        });
        actions.append(action, play);
        row.append(info, actions); list.appendChild(row);
      });
      if (!rows.length) { const empty = document.createElement("p"); empty.className = "qx-fa-empty"; empty.textContent = "কোনো সূরা পাওয়া যায়নি।"; list.appendChild(empty); }
      refreshSurahDownloadProgress();
      if (window.qxRefreshSurahAudioBadges) window.qxRefreshSurahAudioBadges();
      if (window.qxSyncFullSurahAudioButtons) window.qxSyncFullSurahAudioButtons();
    };
    search.addEventListener("input", renderList);
    search.addEventListener("search", renderList);
    search.addEventListener("keyup", renderList);
    page.querySelector("#qxFaListBack").addEventListener("click", renderPage);
    renderList();
    if (downloadStatusTimer) window.clearInterval(downloadStatusTimer);
    downloadStatusTimer = window.setInterval(function(){
      if (!document.querySelector(".qx-full-audio-page .qx-fa-list")) {
        window.clearInterval(downloadStatusTimer);
        downloadStatusTimer = null;
        return;
      }
      if (document.hidden) return;
      refreshSurahDownloadProgress();
    }, 800);
  }
  const HERO_ICONS = ["quran", "learn", "hadith", "asma", "kalima", "dua"];
  function updatePlayer(){
    const page = document.querySelector(".qx-full-audio-page");
    if (!page || !window.qxGetFullSurahAudioState) return;
    const state = window.qxGetFullSurahAudioState();
    const displayNumber = selectedSurah || state.number;
    const s = displayNumber ? getSurah(displayNumber) : null;
    if (pageMode === "player") {
      const heroIcon = page.querySelector(".qx-fa-hero-art .ms.qi");
      if (heroIcon) { const nextIcon = displayNumber ? HERO_ICONS[Number(displayNumber) % HERO_ICONS.length] : HERO_ICONS[0]; if (heroIcon.getAttribute("data-i") !== nextIcon) heroIcon.setAttribute("data-i", nextIcon); }
      page.querySelector("#qxFaPlay .ms").textContent = state.playing ? "pause" : "play_arrow";
      page.querySelector("#qxFaPlay").classList.toggle("loading", !!state.loading);
      const progress = state.duration ? Math.max(0, Math.min(100, state.currentTime / state.duration * 100)) : 0;
      page.querySelector("#qxFaSeek").value = state.duration ? Math.round(progress * 10) : 0;
      page.querySelector("#qxFaProgressFill").style.width = progress + "%";
      const timeNow = formatTime(state.currentTime), timeEnd = formatTime(state.duration);
      ["#qxFaCurrentTime", "#qxFaCurrentTime2"].forEach(sel => { const el = page.querySelector(sel); if (el) el.textContent = timeNow; });
      ["#qxFaDuration", "#qxFaDuration2"].forEach(sel => { const el = page.querySelector(sel); if (el) el.textContent = timeEnd; });
      const barEl = page.querySelector("#qxFaProgress"), fillLabels = page.querySelector("#qxFaFillLabels");
      if (barEl && fillLabels) fillLabels.style.width = barEl.clientWidth + "px";
      const opts = window.qxGetFullSurahOptions ? window.qxGetFullSurahOptions() : null;
      if (opts) {
        const repeatBtn = page.querySelector("#qxFaRepeat"), sleepBtn = page.querySelector("#qxFaSleep"), sleepLabel = page.querySelector("#qxFaSleepLabel");
        if (repeatBtn) { repeatBtn.classList.toggle("on", !!opts.repeat); repeatBtn.setAttribute("aria-pressed", opts.repeat ? "true" : "false"); }
        if (sleepBtn) sleepBtn.classList.toggle("on", !!opts.sleepActive);
        if (sleepLabel) sleepLabel.textContent = opts.sleepAtEnd ? "শেষ" : (opts.sleepEndsAt ? bnNumber(Math.max(1, Math.ceil((opts.sleepEndsAt - Date.now()) / 60000))) + "মি" : "");
      }
      const currentName = page.querySelector("#qxFaCurrentName");
      const currentMeta = page.querySelector("#qxFaCurrentMeta");
      const currentPlay = page.querySelector("#qxFaCurrentPlay");
      const selectedMeta = displayNumber && window.SURAH_META ? window.SURAH_META.find(item => Number(item.n) === Number(displayNumber)) : null;
      if (currentName) currentName.textContent = s ? (bnNumber(s.number) + ". " + (selectedMeta ? selectedMeta.bn : (s.englishNameTranslation || "সূরা " + bnNumber(s.number)))) : "কোনো সূরা নির্বাচন করা হয়নি";
      if (currentMeta) currentMeta.textContent = s ? (bnNumber(s.numberOfAyahs || 0) + " আয়াত") : "সূরা নির্বাচন করুন";
      if (currentPlay) {
        currentPlay.dataset.surah = String(displayNumber || 0);
        const currentIcon = currentPlay.querySelector(".ms");
        if (currentIcon) currentIcon.textContent = state.playing ? "pause" : "play_arrow";
      }
    }
    page.querySelectorAll(".qx-fa-row").forEach(row => row.classList.toggle("current", Number(row.dataset.surah) === state.number));
  }
  window.qxUpdateFullSurahAudioPage = updatePlayer;
  window.qxRefreshSurahAudioBadges = async function(statuses){
    if (!window.qxSurahAudioDownloads) return;
    try {
      statuses = Array.isArray(statuses) ? statuses : await window.qxSurahAudioDownloads.getAll();
      const statusByNumber = new Map(statuses.map(item => [Number(item.number), item]));
      document.querySelectorAll(".qx-fa-row").forEach(row => {
        applyDownloadState(row, statusByNumber.get(Number(row.dataset.surah)));
      });
    } catch(e) {}
  };
  window.qxOpenFullSurahAudioPage = renderPage;
})();
// [FULL-SURAH-AUDIO-PAGE] end

// [FULL-SURAH-AUDIO-PLAYER] start
(function(){
  "use strict";

  const CACHE_NAME = "quranix-full-surah-audio-v1";
  const audio = new Audio();
  audio.preload = "auto";
  let currentSurah = 0;
  let objectUrl = null;
  let requestToken = 0;
  let cacheFallbackTried = false;
  let loading = false; // The time after Play is pressed and before audio really starts

  // Per-surah resume position (seconds) and the surah that was playing before a refresh.
  const POS_KEY = "qx_fa_pos", LAST_KEY = "qx_fa_last";
  let loadedSurah = 0, pendingSeek = 0, holdUntil = 0, lastSavedAt = 0, unloading = false;
  function readJson(key){ try { return JSON.parse(localStorage.getItem(key) || "null"); } catch(e) { return null; } }
  function writeJson(key, value){ try { localStorage.setItem(key, JSON.stringify(value)); } catch(e) {} }
  function savedPos(number){ return Number((readJson(POS_KEY) || {})[number]) || 0; }
  function setPos(number, seconds){
    const all = readJson(POS_KEY) || {};
    if (seconds > 0) all[number] = Math.floor(seconds); else delete all[number];
    writeJson(POS_KEY, all);
  }
  function savePosition(){
    if (!loadedSurah || pendingSeek || audio.ended) return;
    const t = audio.currentTime || 0;
    // Started from the beginning: keep the older position until playback passes it.
    if (t < 1 || t < holdUntil) return;
    holdUntil = 0;
    setPos(loadedSurah, t);
  }
  function savePlaybackSession(){
    writeJson(LAST_KEY, currentSurah ? { n: currentSurah, playing: !audio.paused && !audio.ended } : null);
  }
  function restart(){ holdUntil = 0; pendingSeek = 0; try { audio.currentTime = 0; } catch(e) {} }
  // First press goes to the start of this surah, pressing again goes to the previous one.
  function backward(){
    if (!currentSurah) return;
    if ((audio.currentTime || 0) > 3 || currentSurah === 1) restart();
    else startSurah(currentSurah - 1);
  }
  window.qxFullSurahBackward = backward;
  window.addEventListener("pagehide", function(){
    unloading = true;
    savePosition();
    savePlaybackSession();
  });
  window.addEventListener("pageshow", function(){ unloading = false; });

  function surahName(number){
    const meta = Array.isArray(window.SURAH_META) ? window.SURAH_META.find(item => Number(item.n) === Number(number)) : null;
    return meta ? (meta.bn || meta.name || ("সূরা " + number)) : ("সূরা " + number);
  }
  function updateFullSurahMediaMetadata(){
    if(!('mediaSession' in navigator) || !currentSurah || !('MediaMetadata' in window)) return;
    try{
      navigator.mediaSession.metadata = new MediaMetadata({
        title: surahName(currentSurah),
        artist: 'Quranix',
        album: 'আল-কুরআন · পূর্ণ সূরা অডিও'
      });
      navigator.mediaSession.playbackState = audio.paused ? 'paused' : 'playing';
    }catch(e){}
  }
  function activateFullSurahMediaSession(){
    if(!('mediaSession' in navigator)) return;
    const session = navigator.mediaSession;
    const action = (name, handler) => { try{ session.setActionHandler(name, handler); }catch(e){} };
    updateFullSurahMediaMetadata();
    action('play', function(){ audio.play().catch(function(){}); });
    action('pause', function(){ audio.pause(); });
    action('previoustrack', backward);
    action('nexttrack', function(){ if(currentSurah >= 1 && currentSurah < 114) startSurah(currentSurah + 1); });
    action('seekto', function(details){
      try{
        if(details.fastSeek && 'fastSeek' in audio) audio.fastSeek(details.seekTime);
        else audio.currentTime = details.seekTime;
      }catch(e){}
    });
    action('seekbackward', function(details){ try{ audio.currentTime = Math.max(0, audio.currentTime - (details.seekOffset || 10)); }catch(e){} });
    action('seekforward', function(details){ try{ audio.currentTime = Math.min(audio.duration || Infinity, audio.currentTime + (details.seekOffset || 10)); }catch(e){} });
  }
  function updateFullSurahPosition(){
    if(!('mediaSession' in navigator) || !navigator.mediaSession.setPositionState) return;
    if(!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    try{
      navigator.mediaSession.setPositionState({
        duration: audio.duration,
        playbackRate: audio.playbackRate || 1,
        position: Math.min(audio.currentTime || 0, audio.duration)
      });
    }catch(e){}
  }

  // Surah repeat and sleep timer
  let repeatOne = false;
  try { repeatOne = localStorage.getItem("qx_fa_repeat") === "1"; } catch(e) {}
  const SLEEP_CYCLE = [0, 15, 30, 60, "end"];
  let sleepMode = 0, sleepTimer = null, sleepEndsAt = 0, sleepAtEnd = false;
  const bnDigits = v => String(v).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[Number(d)]);
  function notify(msg){ if (typeof showToast === "function") showToast(msg); }
  function clearSleep(){
    if (sleepTimer) clearTimeout(sleepTimer);
    sleepTimer = null; sleepEndsAt = 0; sleepAtEnd = false; sleepMode = 0;
  }
  function fireSleep(){
    try { audio.pause(); } catch(e) {}
    clearSleep();
    notify("স্লিপ টাইমার: অডিও বন্ধ হয়েছে");
    syncButtons();
  }
  function applySleep(mode){
    clearSleep();
    sleepMode = mode;
    if (mode === "end") {
      sleepAtEnd = true;
      notify("স্লিপ টাইমার: সূরা শেষ হলে বন্ধ হবে");
    } else if (mode > 0) {
      sleepEndsAt = Date.now() + mode * 60000;
      sleepTimer = setTimeout(fireSleep, mode * 60000);
      notify("স্লিপ টাইমার: " + bnDigits(mode) + " মিনিট");
    } else {
      notify("স্লিপ টাইমার বন্ধ");
    }
    syncButtons();
  }

  function audioUrl(file){
    const base = window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform()
      ? "https://quranix.github.io/"
      : document.baseURI;
    return new URL("audio/" + encodeURIComponent(file), base).href;
  }

  function releaseObjectUrl(){
    if (objectUrl) {
      try { URL.revokeObjectURL(objectUrl); } catch(e) {}
      objectUrl = null;
    }
  }

  function syncButtons(){
    const isPlaying = (!audio.paused && !audio.ended) || loading;
    if(currentSurah > 0 && typeof window.qxShowSharedAudioFloat === "function") window.qxShowSharedAudioFloat("full");
    else if(typeof window.qxHideSharedAudioFloat === "function") window.qxHideSharedAudioFloat("full");
    document.querySelectorAll(".qx-surah-audio-btn").forEach(button => {
      const isCurrent = Number(button.dataset.surah) === currentSurah;
      const showPause = isCurrent && isPlaying;
      button.classList.toggle("loading", isCurrent && loading);
      const icon = button.querySelector(".ms");
      if (icon) icon.textContent = showPause ? "pause" : "play_arrow";
      button.classList.toggle("on", isCurrent && (isPlaying || !!audio.src));
      button.title = showPause ? "পূর্ণ সূরা বিরতি দিন" : "সম্পূর্ণ সূরা শুনুন";
      button.setAttribute("aria-label", button.title);
    });
    if (typeof window.qxUpdateFullSurahAudioPage === "function") window.qxUpdateFullSurahAudioPage();
  }

  async function playFromCache(url, token){
    if (!window.caches || token !== requestToken) return false;
    try {
      const cache = await caches.open(CACHE_NAME);
      const response = await cache.match(url);
      if (!response || token !== requestToken) return false;
      const blob = await response.blob();
      if (token !== requestToken) return false;
      releaseObjectUrl();
      objectUrl = URL.createObjectURL(blob);
      audio.src = objectUrl;
      audio.load();
      await audio.play();
      return true;
    } catch(e) {
      return false;
    }
  }

  async function fallbackToCachedAudio(number, token){
    if (cacheFallbackTried || token !== requestToken) return false;
    cacheFallbackTried = true;
    try {
      const rows = await window.qxSurahAudioDownloads.manifest();
      if (token !== requestToken) return false;
      const item = rows.find(row => row.number === number);
      if (item && await playFromCache(audioUrl(item.file), token)) return true;
    } catch(e) {}
    if (token === requestToken) {
      currentSurah = 0;
      loading = false;
      syncButtons();
      if (typeof showToast === "function") {
        showToast("অডিও ফাইল লোড হয়নি।\nইন্টারনেট সংযোগ পরীক্ষা করুন।");
      }
    }
    return false;
  }

  async function startSurah(number, resume){
    savePosition();
    loadedSurah = 0;
    const token = ++requestToken;
    currentSurah = number;
    cacheFallbackTried = false;
    loading = true;   // The button icon changes immediately, without waiting for the network
    activateFullSurahMediaSession();
    syncButtons();

    try {
      const rows = await window.qxSurahAudioDownloads.manifest();
      if (token !== requestToken) return;
      const item = rows.find(row => row.number === number);
      if (!item) throw new Error("Surah audio not found in manifest");

      audio.pause();
      releaseObjectUrl();
      const url = audioUrl(item.file);
      const localSource = window.qxSurahAudioDownloads
        ? await window.qxSurahAudioDownloads.getSource(number, item.file).catch(() => null)
        : null;
      if (token !== requestToken) return;
      if (localSource && localSource.indexOf("blob:") === 0) objectUrl = localSource;
      audio.src = localSource || url;   // Downloaded local copy first; otherwise stream online.
      loadedSurah = number;
      pendingSeek = resume ? savedPos(number) : 0;
      holdUntil = resume ? 0 : savedPos(number);

      const playRequest = audio.play();
      if (playRequest && typeof playRequest.catch === "function") {
        playRequest.catch(error => {
          if (token !== requestToken) return;
          if (error && error.name === "NotAllowedError") {
            loading = false;
            if (typeof showToast === "function") showToast("অডিও চালাতে আবার সূরার Play বাটনে চাপুন।");
            syncButtons();
            return;
          }
          if (localSource) {
            releaseObjectUrl();
            audio.src = url;
            const onlinePlay = audio.play();
            if (onlinePlay && typeof onlinePlay.catch === "function") {
              onlinePlay.catch(() => fallbackToCachedAudio(number, token));
            }
            return;
          }
          fallbackToCachedAudio(number, token);
        });
      }
      syncButtons();
    } catch(error) {
      if (token !== requestToken) return;
      currentSurah = 0;
      loading = false;
      syncButtons();
      if (typeof showToast === "function") {
        showToast(navigator.onLine
          ? "সূরার অডিও চালু করা যায়নি। ফাইলের নাম ও নেটওয়ার্ক পরীক্ষা করুন।"
          : "অফলাইনে চালাতে আগে সূরাটি ডাউনলোড করে রাখতে হবে।");
      }
    }
  }

  window.qxPlayFullSurahFromStart = async function(number){
    number = Number(number);
    if (!Number.isInteger(number) || number < 1 || number > 114) return;
    if (typeof window.stopAudio === "function") window.stopAudio();
    await startSurah(number, false);
  };

  window.qxToggleFullSurahAudio = async function(number, resume){
    number = Number(number);
    if (!Number.isInteger(number) || number < 1 || number > 114) return;

    if (currentSurah === number && audio.src) {
      if (audio.paused) {
        try { await audio.play(); } catch(e) {
          const rows = await window.qxSurahAudioDownloads.manifest().catch(() => []);
          const item = rows.find(row => row.number === number);
          if (item) await playFromCache(audioUrl(item.file), requestToken);
        }
      } else {
        loading = false;
        audio.pause();
      }
      syncButtons();
      return;
    }

    // Ayah audio and full-surah audio must not play at the same time.
    if (typeof window.stopAudio === "function") window.stopAudio();
    await startSurah(number, resume);
  };

  window.qxStopFullSurahAudio = function(){
    // A "stop after this surah" or minutes timer belongs to this playback; it must not stay armed for the next one.
    if (currentSurah > 0 || loading) clearSleep();
    savePosition();
    loadedSurah = 0;
    writeJson(LAST_KEY, null);
    ++requestToken;
    currentSurah = 0;
    loading = false;
    try { audio.pause(); } catch(e) {}
    audio.removeAttribute("src");
    audio.load();
    releaseObjectUrl();
    try{
      if('mediaSession' in navigator){
        navigator.mediaSession.playbackState = 'none';
        navigator.mediaSession.metadata = null;
      }
    }catch(e){}
    syncButtons();
  };

  window.qxToggleFullSurahRepeat = function(){
    repeatOne = !repeatOne;
    try { localStorage.setItem("qx_fa_repeat", repeatOne ? "1" : "0"); } catch(e) {}
    notify(repeatOne ? "এই সূরা বারবার চলবে" : "পুনরাবৃত্তি বন্ধ");
    syncButtons();
  };
  window.qxCycleFullSurahSleep = async function(){
    if (typeof window.qxPromptAsync !== "function") {
      const idx = SLEEP_CYCLE.indexOf(sleepMode);
      applySleep(SLEEP_CYCLE[(idx + 1) % SLEEP_CYCLE.length]);
      return;
    }
    const def = sleepAtEnd ? "শেষ" : (sleepMode > 0 ? String(sleepMode) : "15");
    const value = await window.qxPromptAsync(
      "অডিও বন্ধ হওয়ার সময় বেছে নিন বা লিখুন (১–১৮০ মিনিট)। টাইমার বাতিল করতে ০ দিন।",
      def,
      { title: "স্লিপ টাইমার", suggestions: [
        { v: "15", t: "১৫ মিনিট" }, { v: "30", t: "৩০ মিনিট" }, { v: "45", t: "৪৫ মিনিট" }, { v: "60", t: "৬০ মিনিট" },
        { v: "শেষ", t: "সূরা শেষে" }
      ] }
    );
    if (value === null) return;
    const raw = String(value).trim().replace(/[০-৯]/g, d => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
    if (raw === "শেষ" || raw.toLowerCase() === "end") { applySleep("end"); return; }
    const minutes = /^\d+$/.test(raw) ? parseInt(raw, 10) : NaN;
    if (!Number.isInteger(minutes) || minutes < 0 || minutes > 180) {
      notify("১ থেকে ১৮০ মিনিটের মধ্যে সময় দিন, অথবা ০ লিখুন");
      return;
    }
    applySleep(minutes);
  };
  window.qxGetFullSurahOptions = function(){
    return { repeat: repeatOne, sleepAtEnd: sleepAtEnd, sleepEndsAt: sleepEndsAt, sleepActive: sleepAtEnd || sleepEndsAt > 0 };
  };
  window.qxSyncFullSurahAudioButtons = syncButtons;
  window.qxGetFullSurahAudioState = function(){ return { number: currentSurah, playing: (!audio.paused && !audio.ended) || loading, loading: loading, currentTime: Number(audio.currentTime) || 0, duration: Number(audio.duration) || 0 }; };
  window.qxSeekFullSurahAudio = function(ratio){ if (Number.isFinite(audio.duration) && audio.duration > 0) audio.currentTime = Math.max(0, Math.min(1, Number(ratio) || 0)) * audio.duration; };

  audio.addEventListener("timeupdate", function(){
    if (sleepEndsAt && Date.now() >= sleepEndsAt) { fireSleep(); return; }
    updateFullSurahPosition();
    if (Date.now() - lastSavedAt > 2000) { lastSavedAt = Date.now(); savePosition(); savePlaybackSession(); }
    syncButtons();
  });
  audio.addEventListener("loadedmetadata", function(){ if (pendingSeek && pendingSeek < audio.duration - 2) audio.currentTime = pendingSeek; pendingSeek = 0; updateFullSurahMediaMetadata(); updateFullSurahPosition(); });
  audio.addEventListener("durationchange", function(){ updateFullSurahPosition(); syncButtons(); });
  audio.addEventListener("play", function(){ savePlaybackSession(); activateFullSurahMediaSession(); syncButtons(); });
  audio.addEventListener("playing", function(){ loading = false; try{ if('mediaSession' in navigator) navigator.mediaSession.playbackState='playing'; }catch(e){} updateFullSurahMediaMetadata(); syncButtons(); });
  audio.addEventListener("pause", function(){ if (!unloading) savePosition(); savePlaybackSession(); try{ if('mediaSession' in navigator && currentSurah) navigator.mediaSession.playbackState='paused'; }catch(e){} syncButtons(); });
  audio.addEventListener("ended", function(){
    if (loadedSurah) { setPos(loadedSurah, 0); holdUntil = 0; }
    if (sleepAtEnd) {
      clearSleep();
      notify("স্লিপ টাইমার: সূরা শেষ, অডিও বন্ধ হয়েছে");
      syncButtons();
      return;
    }
    if (repeatOne && currentSurah >= 1) {
      try { audio.currentTime = 0; const again = audio.play(); if (again && typeof again.catch === "function") again.catch(function(){}); } catch(e) {}
      syncButtons();
      return;
    }
    writeJson(LAST_KEY, null);
    if (currentSurah >= 1 && currentSurah < 114) {
      startSurah(currentSurah + 1);
    } else {
      currentSurah = 0;
      syncButtons();
    }
  });
  audio.addEventListener("error", function(){
    if (!currentSurah) { loading = false; return; }
    if (cacheFallbackTried) { loading = false; syncButtons(); return; }
    try { console.warn("[Quranix full-audio] load error", { surah: currentSurah, src: audio.currentSrc || audio.src, code: audio.error && audio.error.code, message: audio.error && audio.error.message }); } catch(e) {}
    fallbackToCachedAudio(currentSurah, requestToken);
  });

  window.addEventListener("load", function(){
    const last = readJson(LAST_KEY);
    if (!last || !last.playing || !(last.n >= 1 && last.n <= 114)) return;
    startSurah(last.n, true).then(function(){
      if (typeof window.qxShowSharedAudioFloat === "function") window.qxShowSharedAudioFloat("full");
    });
  });

  // Prepare the manifest before the page opens so play starts quickly when the button is pressed.
  window.qxSurahAudioDownloads.manifest().catch(() => {});
})();
// [FULL-SURAH-AUDIO-PLAYER] end


/* [ONLINE-UPDATE-CHECK] start */
// When the network returns, check only the small update.json; app files and the SW script are not downloaded.
(function () {
  window.addEventListener('online', function () {
    var ensureRegistration = window.qxEnsureServiceWorkerRegistration;
    var registrationPromise = typeof ensureRegistration === 'function'
      ? ensureRegistration()
      : Promise.resolve(null);
    registrationPromise.then(function(registration){
      if (registration && typeof registration.update === 'function') {
        registration.update().catch(function(){});
      }
      if (typeof window.qxCheckAppUpdate === 'function') {
        window.qxCheckAppUpdate(registration || undefined);
      }
    }).catch(function(){
      if (typeof window.qxCheckAppUpdate === 'function') window.qxCheckAppUpdate();
    });
  });
})();
/* [ONLINE-UPDATE-CHECK] end */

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


/* [PAGE-HEADER-CONTROLS] start */
/* Per-page Header Bar controls and their connection to the existing local search. */
(function(){
  "use strict";
  var tools = document.querySelector(".header-tools");
  if (!tools) return;
  var searchBtn = document.getElementById("headerSearchBtn");
  var quranSettingsBtn = document.getElementById("headerQuranSettingsBtn");
  var menuBtn = document.getElementById("gridMenu");
  var activeMode = "quran";
  var buttons = {};

  function makeButton(id, icon, label, title, action){
    var b = document.createElement("button");
    b.id = id;
    b.type = "button";
    b.className = "header-btn";
    b.hidden = true;
    b.setAttribute("aria-label", label);
    b.title = title;
    var span = document.createElement("span");
    span.className = "ms";
    span.setAttribute("aria-hidden", "true");
    span.setAttribute("data-nosnippet", "");
    span.textContent = icon;
    b.appendChild(span);
    b.addEventListener("click", function(e){
      e.preventDefault();
      e.stopPropagation();
      action();
    });
    tools.insertBefore(b, menuBtn || null);
    buttons[id] = b;
    return b;
  }

  function showToast(message){
    if (typeof window.showToast === "function") window.showToast(message);
    else if (typeof window.toast === "function") window.toast(message);
  }
  function scrollToElement(el){
    if (!el || typeof el.scrollIntoView !== "function") return false;
    el.scrollIntoView({ behavior:"smooth", block:"center" });
    return true;
  }
  function focusPageSearch(selector, message){
    var input = document.querySelector(selector);
    if (!input) { showToast(message || "এই পেজের সার্চ বক্স পাওয়া যায়নি"); return false; }
    scrollToElement(input);
    input.focus();
    return true;
  }
  function openCategoryBar(selector, message){
    var target = document.querySelector(selector);
    if (!scrollToElement(target)) showToast(message || "বিভাগের তালিকা পাওয়া যায়নি");
  }

  /* Pick a category from the header button: builds a sheet from the page's existing category buttons;
   choosing one presses the original button, so the filter logic lives in one place (no duplicate here). */
  function openCategorySheet(barSelector, title, message){
    var bar = document.querySelector(barSelector);
    var cats = bar ? Array.prototype.slice.call(bar.querySelectorAll(".qx-page-category")) : [];
    if (!cats.length || typeof window.qxSheet !== "function") { showToast(message || "বিভাগের তালিকা পাওয়া যায়নি"); return; }
    window.qxSheet(title, function(box, close){
      var list = document.createElement("div");
      list.style.cssText = "display:flex;flex-direction:column;gap:8px;max-height:60vh;overflow-y:auto;";
      cats.forEach(function(cat){
        var on = cat.getAttribute("aria-pressed") === "true" || cat.classList.contains("on");
        var b = document.createElement("button");
        b.type = "button";
        b.className = "qx-btn" + (on ? "" : " ghost");
        b.style.cssText = "width:100%;text-align:left;";
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.textContent = cat.textContent;
        b.onclick = function(){
          close();
          cat.click();
          try { cat.scrollIntoView({ behavior:"smooth", block:"nearest", inline:"center" }); } catch(e){}
        };
        list.appendChild(b);
      });
      box.appendChild(list);
    });
  }

  function openPageControl(selector, message){
    var target = document.querySelector(selector);
    if (!target) { showToast(message || "এই নিয়ন্ত্রণটি পাওয়া যায়নি"); return; }
    scrollToElement(target);
    try { target.focus(); } catch(e) {}
    try { if (typeof target.showPicker === "function") target.showPicker(); else target.click(); } catch(e) {}
  }

  function hasPageElement(selector){
    return !!document.querySelector("#app " + selector);
  }

  // My Space (More): profile sits at the right end of the header.
  makeButton("qxHeaderMoreProfileBtn", "person", "প্রোফাইল", "প্রোফাইল", function(){
    if (typeof window.qxMySpaceOpen === "function") window.qxMySpaceOpen("profile");
    else showToast("প্রোফাইল এখন খোলা যাচ্ছে না");
  });
  tools.appendChild(buttons.qxHeaderMoreProfileBtn);

  // Dua: existing dua search and existing category list (improved interaction).
  makeButton("qxHeaderDuaCategoryBtn", "category", "দোয়ার বিভাগ", "দোয়ার বিভাগ - দ্রুত নির্বাচন", function(){
    // Improved: show sheet with search and quick select, not just scroll
    const bar = document.querySelector("#app .qx-dua-headerbar .qx-page-header-categories");
    if (!bar) { showToast("দোয়ার বিভাগ পাওয়া যায়নি"); return; }
    openCategorySheet("#app .qx-dua-headerbar .qx-page-header-categories", "দোয়ার বিভাগ", "দোয়ার বিভাগ পাওয়া যায়নি");
  });

  // Tasbih: existing dhikr selection and count sound/vibration settings.
  makeButton("qxHeaderTasbihDhikrBtn", "self_improvement", "জিকির নির্বাচন", "জিকির বাছাই", function(){
    if (typeof window.qxGetTasbihDhikr !== "function" || typeof window.qxSelectTasbihDhikr !== "function" || typeof window.qxSheet !== "function") {
      showToast("জিকির নির্বাচন এখন খোলা যাচ্ছে না"); return;
    }
    var items = window.qxGetTasbihDhikr();
    window.qxSheet("জিকির বাছাই", function(box, close){
      var list = document.createElement("div");
      list.style.cssText = "display:flex;flex-direction:column;gap:8px;";
      items.forEach(function(item){
        var b = document.createElement("button");
        b.type = "button";
        b.className = "qx-btn" + (item.selected ? "" : " ghost");
        b.style.cssText = "width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;";
        var name = document.createElement("span");
        name.textContent = item.name;
        var count = document.createElement("small");
        count.textContent = item.count;
        b.setAttribute("aria-pressed", item.selected ? "true" : "false");
        b.append(name, count);
        b.onclick = function(){ window.qxSelectTasbihDhikr(item.key); close(); };
        list.appendChild(b);
      });
      box.appendChild(list);
    });
  });
  makeButton("qxHeaderTasbihSettingsBtn", "tune", "গণনার শব্দ ও কম্পন", "তাসবিহ সেটিংস", function(){
    if (typeof window.qxGetTasbihFeedbackSettings !== "function" || typeof window.qxSetTasbihFeedbackSettings !== "function" || typeof window.qxSheet !== "function") {
      showToast("তাসবিহ সেটিংস এখন খোলা যাচ্ছে না"); return;
    }
    var current = window.qxGetTasbihFeedbackSettings();
    window.qxSheet("গণনার ফিডব্যাক", function(box, close){
      function addToggle(labelText, checked, hintText){
        var label = document.createElement("label");
        label.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 4px;font-size:var(--qx-fs-md);";
        var text = document.createElement("span");
        text.textContent = labelText;
        if (hintText) {
          var hint = document.createElement("small");
          hint.className = "qx-g-hint";
          hint.style.display = "block";
          hint.textContent = hintText;
          text.appendChild(hint);
        }
        var input = document.createElement("input");
        input.type = "checkbox";
        input.checked = checked;
        input.style.cssText = "width:20px;height:20px;accent-color:var(--qx-main-color);";
        label.append(text, input);
        box.appendChild(label);
        return input;
      }
      var sound = addToggle("গণনার শব্দ", current.sound);
      var vibUnsupported = current.vibrationSupported === false;
      var vibration = addToggle("গণনার কম্পন", current.vibration, vibUnsupported ? "এই ডিভাইস বা ব্রাউজারে কম্পন সমর্থিত নয়" : "");
      if (vibUnsupported) vibration.disabled = true;
      var save = document.createElement("button");
      save.type = "button";
      save.className = "qx-btn";
      save.style.cssText = "width:100%;margin-top:10px;";
      save.textContent = "সংরক্ষণ করুন";
      save.onclick = function(){
        window.qxSetTasbihFeedbackSettings({ sound:sound.checked, vibration:vibration.checked });
        close();
        showToast("তাসবিহ সেটিংস সংরক্ষিত হয়েছে");
      };
      box.appendChild(save);
    });
  });

  // Prayer: location and Asr-method selection on the current prayer-times page.
  makeButton("qxHeaderPrayerLocationBtn", "place", "নামাজের অবস্থান", "অবস্থান নির্বাচন", function(){
    openPageControl("#app select[aria-label='নামাজের সময়ের জন্য অবস্থান নির্বাচন']", "অবস্থান নির্বাচন পাওয়া যায়নি");
  });
  makeButton("qxHeaderPrayerAsrBtn", "schedule", "আসরের হিসাব পদ্ধতি", "আসরের পদ্ধতি", function(){
    openPageControl("#app select[aria-label='আসরের হিসাব পদ্ধতি নির্বাচন']", "আসরের হিসাব পদ্ধতি পাওয়া যায়নি");
  });
  makeButton("qxHeaderPrayerAlertsBtn", "notifications_active", "আজান অ্যালার্ট", "আজান অ্যালার্ট", function(){
    if (typeof window.qxTogglePrayerAlerts === "function") window.qxTogglePrayerAlerts();
    else showToast("আজান অ্যালার্ট এখন খোলা যাচ্ছে না");
  });

  // Hadith: category bar on the main package page; local search input inside a package.
  makeButton("qxHeaderHadithCategoryBtn", "category", "হাদিসের বিভাগ", "হাদিসের বিভাগ", function(){
    openCategorySheet("#app .qx-hadith-headerbar .qx-page-header-categories", "হাদিসের বিভাগ", "হাদিসের বিভাগ পাওয়া যায়নি");
  });
  // Hadith Grade Filter - Sahih, Hasan, Daif
  (function(){
    window.qxHadithGrade = window.qxHadithGrade || (function(){
      const KEY = "quranix_hadith_grade";
      function get(){ try { return localStorage.getItem(KEY) || "all"; } catch(e){ return "all"; } }
      function set(v){ try { localStorage.setItem(KEY, v); } catch(e){} }
      return { get, set };
    })();
    function applyGradeFilter(grade){
      window.qxHadithGrade.set(grade);
      const allItems = document.querySelectorAll("#app .hadith-card, #app .hadith-local, #app .qx-hadith-item, #app [data-grade], #app .hadith-item");
      if (!allItems.length) {
        // Try to dispatch event for hadith.js to handle
        try { document.dispatchEvent(new CustomEvent("qx-hadith-grade-filter", {detail:{grade}})); } catch(e){}
        showToast(grade === "all" ? "সব গ্রেড দেখানো হচ্ছে" : grade + " হাদিস ফিল্টার করা হয়েছে");
        return;
      }
      let visible = 0;
      allItems.forEach(el => {
        const g = (el.getAttribute("data-grade") || el.dataset.grade || el.getAttribute("data-qx-grade") || "").toLowerCase();
        const text = (el.textContent || "").toLowerCase();
        // Heuristic: check grade in text or attribute
        const hasGrade = g.includes(grade) || text.includes(grade) || (grade === "sahih" && (g.includes("sahih") || text.includes("সহিহ") || text.includes("صحيح"))) || (grade === "hasan" && (g.includes("hasan") || text.includes("হাসান") || text.includes("حسن"))) || (grade === "daif" && (g.includes("daif") || g.includes("dhaif") || text.includes("দাঈফ") || text.includes("ضعيف")));
        const show = grade === "all" || hasGrade;
        el.style.display = show ? "" : "none";
        if (show) visible++;
      });
      showToast(grade === "all" ? "সব হাদিস দেখানো হচ্ছে (" + visible + ")" : grade + " - " + visible + "টি হাদিস");
    }
    window.qxApplyHadithGradeFilter = applyGradeFilter;
    function openGradeSheet(){
      if (typeof window.qxSheet !== "function") { showToast("ফিল্টার এখন খোলা যাচ্ছে না"); return; }
      const current = window.qxHadithGrade.get();
      const grades = [
        ["all", "সব গ্রেড", "সব হাদিস"],
        ["sahih", "সহিহ (Sahih)", "বিশুদ্ধ"],
        ["hasan", "হাসান (Hasan)", "ভালো"],
        ["daif", "দাঈফ (Daif)", "দুর্বল"]
      ];
      window.qxSheet("হাদিসের গ্রেড ফিল্টার", function(box, close){
        const list = document.createElement("div");
        list.style.cssText = "display:flex;flex-direction:column;gap:8px;";
        grades.forEach(([val, label, sub]) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "qx-btn" + (current === val ? "" : " ghost");
          b.style.cssText = "width:100%;text-align:left;display:flex;justify-content:space-between;align-items:center;";
          b.setAttribute("aria-pressed", current === val ? "true" : "false");
          const left = document.createElement("span");
          left.innerHTML = "<b>" + label + "</b><br><small class='qx-g-hint'>" + sub + "</small>";
          const check = document.createElement("span");
          check.textContent = current === val ? "✓" : "";
          b.append(left, check);
          b.onclick = function(){ close(); applyGradeFilter(val); };
          list.appendChild(b);
        });
        box.appendChild(list);
      });
    }
    makeButton("qxHeaderHadithGradeBtn", "verified", "হাদিসের গ্রেড", "গ্রেড ফিল্টার - Sahih/Hasan/Daif", function(){
      openGradeSheet();
    });
  })();

  // Ramadan: calendar and suhoor/iftar schedule (separate views).
  function openRamadanCalendarView(){
    const cal = document.querySelector("#app .qx-rm-calendar");
    if (!cal) { showToast("রমজান ক্যালেন্ডার পাওয়া যায়নি"); return; }
    if (typeof window.qxSheet !== "function") { scrollToElement(cal); return; }
    window.qxSheet("রমজান ক্যালেন্ডার", function(box, close){
      const wrap = document.createElement("div");
      wrap.style.cssText = "max-height:70vh;overflow-y:auto;";
      const clone = cal.cloneNode(true);
      clone.style.display = "block";
      // Remove duplicate IDs to avoid conflicts
      clone.querySelectorAll("[id]").forEach(el => el.removeAttribute("id"));
      wrap.appendChild(clone);
      const note = document.createElement("p");
      note.className = "qx-g-hint";
      note.textContent = "ক্যালেন্ডার আলাদা ভিউতে দেখানো হচ্ছে। মূল পেজে স্ক্রল না করে এখানেই দেখুন।";
      wrap.appendChild(note);
      box.appendChild(wrap);
    });
  }
  function openRamadanTimesView(){
    const times = document.querySelector("#app .qx-rm-days");
    const alt = document.querySelector("#app .qx-rm-times") || document.querySelector("#app .qx-rm-schedule");
    const target = times || alt;
    if (!target) { showToast("সেহরি ও ইফতারের সময়সূচি পাওয়া যায়নি"); return; }
    if (typeof window.qxSheet !== "function") { scrollToElement(target); return; }
    window.qxSheet("সেহরি ও ইফতার সময়সূচি", function(box, close){
      const wrap = document.createElement("div");
      wrap.style.cssText = "max-height:70vh;overflow-y:auto;";
      const clone = target.cloneNode(true);
      clone.style.display = "block";
      clone.querySelectorAll("[id]").forEach(el => el.removeAttribute("id"));
      wrap.appendChild(clone);
      const info = document.createElement("div");
      info.style.cssText = "margin-top:12px;padding:10px;border-radius:10px;background:var(--qx-card-bg);";
      info.innerHTML = "<b>আজকের সময়</b><br><small class='qx-g-hint'>স্থানীয় সময় অনুযায়ী সেহরি ও ইফতার</small>";
      wrap.appendChild(info);
      box.appendChild(wrap);
    });
  }
  makeButton("qxHeaderRamadanCalendarBtn", "calendar_month", "রমজান ক্যালেন্ডার", "রমজান ক্যালেন্ডার - আলাদা ভিউ", function(){
    openRamadanCalendarView();
  });
  makeButton("qxHeaderRamadanTimesBtn", "schedule", "সেহরি ও ইফতারের সময়", "সেহরি ও ইফতার - আলাদা ভিউ", function(){
    openRamadanTimesView();
  });

  makeButton("qxHeaderTrackerCalendarBtn", "calendar_month", "ক্যালেন্ডার", "তারিখ বাছাই করুন", function(){
    var root = document.querySelector("#app .trk2");
    if (!root || typeof trkOpenCalendar !== "function") { showToast("ক্যালেন্ডার পাওয়া যায়নি"); return; }
    trkOpenCalendar(trkLoad(), root, trkSel.slice(0, 7));
  });

  // Dictionary: existing word-type filter and existing search field.
  makeButton("qxHeaderDictTypeBtn", "category", "শব্দের ধরন বাছাই", "শব্দের ধরন", function(){
    var sortButton = document.querySelector("#app .qx-topic-sort button[aria-label^='শব্দের ধরন']");
    if (sortButton) sortButton.click();
    else showToast("শব্দের ধরন বাছাই এখন পাওয়া যাচ্ছে না");
  });

  function syncHeader(nextMode){
    // Source of truth is the app's global `mode` (it can change without qxNavHighlight, e.g. refresh restore).
    activeMode = nextMode || (typeof mode !== "undefined" && mode ? mode : activeMode);
    Object.keys(buttons).forEach(function(id){ buttons[id].hidden = true; });

    var isQuranHome = activeMode === "quran" &&
      !document.body.classList.contains("reader-active") && !(typeof reading !== "undefined" && reading);
    var isHomeDashboard = activeMode === "home";
    // Quran has its own search; Home and My Space use global search.
    var isQuranPage = activeMode === "quran" && !isQuranHome;
    var pageSearchReady = {
      home: true,
      quran: (isQuranHome || isQuranPage) && !hasPageElement(".qx-tfp"),
      more: !hasPageElement(".qx-more-group"),
      dua: hasPageElement(".qx-dua-headerbar"),
      hadith: typeof window.qxOpenHadithSearch === "function",
      dict: hasPageElement(".qx-search input")
    };
    var searchAllowed = pageSearchReady[activeMode] === true;
    if (searchBtn) searchBtn.hidden = !searchAllowed;
    if (quranSettingsBtn) quranSettingsBtn.hidden = !(isQuranHome || isQuranPage);
    var gridMenu = document.getElementById("gridMenu");
    if (gridMenu) gridMenu.hidden = !(isHomeDashboard || activeMode === "more");

    if (activeMode === "prayer" && hasPageElement(".p3-tabs")) {
      buttons.qxHeaderPrayerAlertsBtn.hidden = false;
      var prayerAlertsOpen = hasPageElement(".qx-azan-head");
      buttons.qxHeaderPrayerAlertsBtn.setAttribute("aria-label", prayerAlertsOpen ? "নামাজের সময়সূচিতে ফিরুন" : "আজান অ্যালার্ট খুলুন");
      buttons.qxHeaderPrayerAlertsBtn.title = prayerAlertsOpen ? "সময়সূচিতে ফিরুন" : "আজান অ্যালার্ট";
      if (buttons.qxHeaderPrayerAlertsBtn.firstChild) buttons.qxHeaderPrayerAlertsBtn.firstChild.textContent = prayerAlertsOpen ? "schedule" : "notifications_active";
      if (hasPageElement("select[aria-label='নামাজের সময়ের জন্য অবস্থান নির্বাচন']") &&
          hasPageElement("select[aria-label='আসরের হিসাব পদ্ধতি নির্বাচন']")) {
        buttons.qxHeaderPrayerLocationBtn.hidden = false;
        buttons.qxHeaderPrayerAsrBtn.hidden = false;
      }
    } else if (activeMode === "more" && hasPageElement(".qx-more-group")) {
      buttons.qxHeaderMoreProfileBtn.hidden = false;
    } else if (activeMode === "dua" && hasPageElement(".qx-dua-headerbar")) {
      buttons.qxHeaderDuaCategoryBtn.hidden = false;
    } else if (activeMode === "tasbih") {
      buttons.qxHeaderTasbihDhikrBtn.hidden = false;
      buttons.qxHeaderTasbihSettingsBtn.hidden = false;
    } else if (activeMode === "hadith" && hasPageElement(".qx-hadith-headerbar")) {
      buttons.qxHeaderHadithCategoryBtn.hidden = false;
      if (buttons.qxHeaderHadithGradeBtn) buttons.qxHeaderHadithGradeBtn.hidden = false;
    } else if (activeMode === "ramadan" && hasPageElement(".qx-rm-calendar")) {
      buttons.qxHeaderRamadanCalendarBtn.hidden = false;
      buttons.qxHeaderRamadanTimesBtn.hidden = false;
    } else if (activeMode === "tracker" && hasPageElement(".trk-head")) {
      buttons.qxHeaderTrackerCalendarBtn.hidden = false;
    } else if (activeMode === "dict" && hasPageElement(".qx-topic-sort")) {
      buttons.qxHeaderDictTypeBtn.hidden = false;
    }
  }

  if (searchBtn) {
    var previousSearchHandler = searchBtn.onclick;
    searchBtn.onclick = function(e){
      if (activeMode === "dua") {
        e.preventDefault(); e.stopPropagation();
        focusPageSearch("#app .qx-dua-headerbar .qx-page-header-search", "দোয়ার সার্চ বক্স পাওয়া যায়নি");
        return;
      }
      if (activeMode === "hadith") {
        e.preventDefault(); e.stopPropagation();
        window.qxOpenHadithSearch();
        return;
      }
      if (activeMode === "dict") {
        e.preventDefault(); e.stopPropagation();
        focusPageSearch("#app .qx-search input", "শব্দার্থের সার্চ বক্স পাওয়া যায়নি");
        return;
      }
      if (typeof previousSearchHandler === "function") previousSearchHandler.call(this, e);
    };
  }

  if (typeof window.qxNavHighlight === "function") {
    var previousNavHighlight = window.qxNavHighlight;
    window.qxNavHighlight = function(mode){
      var result = previousNavHighlight.apply(this, arguments);
      syncHeader(mode);
      return result;
    };
  }
  var appRoot = document.getElementById("app");
  if (appRoot && typeof MutationObserver !== "undefined") {
    var pageHeaderObserver = new MutationObserver(function(){ syncHeader(); });
    pageHeaderObserver.observe(appRoot, { childList:true, subtree:true });
  }
  syncHeader("quran");
})();
/* [READER-PLAYER-MINIMIZE-ON-EXIT] start
 * When leaving the Surah/Juz reader, keep the active ayah audio running
 * and move its visible player bar into the shared floating audio button.
 */
(function(){
  "use strict";
  var wasReaderActive = document.body.classList.contains("reader-active");
  if (typeof MutationObserver === "undefined") return;
  var observer = new MutationObserver(function(){
    var isReaderActive = document.body.classList.contains("reader-active");
    if (wasReaderActive && !isReaderActive) {
      var bar = document.getElementById("audioBar");
      var floatEl = document.getElementById("audioFloat");
      var fullPageOpen = !!window.qxFullAudioPageOpen || !!document.querySelector(".qx-full-audio-page");
      if (!fullPageOpen && bar && bar.style.display === "block" && floatEl) {
        bar.style.display = "none";
        document.documentElement.classList.remove("qx-audio-open");
        document.body.classList.remove("qx-audio-open");
        floatEl.dataset.player = "ayah";
        if (typeof window.qxShowSharedAudioFloat === "function") window.qxShowSharedAudioFloat("ayah");
      }
    }
    wasReaderActive = isReaderActive;
  });
  observer.observe(document.body, { attributes:true, attributeFilter:["class"] });
})();
 /* [READER-PLAYER-MINIMIZE-ON-EXIT] end */
/* [PAGE-HEADER-CONTROLS] end */

/* [APP-FEATURES] end */


/* ===========================================================================
 * END OF FILE - apps.js
 * ===========================================================================
 */
