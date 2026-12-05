/* js/app-settings.js
   WHAT IT IS: second part of the old js/app-core.js. App core and settings: app prefs, themes,
   back navigation, gestures, backup and restore, help and settings modals, settings popup,
   app init, more menu and popups, bars auto-hide.
   LOADS: right after js/app-core.js, before js/app-features.js. It uses names from js/app-core.js and js/quran.js.

   EDIT RULES
   1. Keep the code formatted and readable. Do not minify.
   2. Change a function where it is. Do not keep the old one and add a new one with the same name.
   3. Some blocks run as soon as the file loads. Keep their order. Do not move blocks up or down.
   4. Do not change the script order in index.html. Order: js/app-core.js, js/app-settings.js, js/app-features.js.
   5. After any change, raise the CACHE number in sw.js (example: quranix-v23 to quranix-v24).

   LOAD ORDER: quran-data.js, data/topics.js, data/dictionary.js, data/district.js, data/district-images.js, js/quran.js, data/hadith.js, js/app-core.js, js/app-settings.js, js/app-features.js
*/

// SECTION INDEX (search: "[NAME] start"). Blocks keep their original order (EDIT RULES #3).
//   [APP-PREFS: header wiring, font size, display mode, applyAppPrefs, online/offline toasts]
//   [BACK-NAVIGATION: back button, popstate, qxNav, openSurah/openJuz wrappers]
//   [GESTURES: swipe, pull-to-refresh, long-press]
//   [ANDROID-BACK (Capacitor)]
//   [UTILS: escape, clean data, timezone, ISO date]
//   [BACKUP-RESTORE: export, import, reset]
//   [MODAL: Help]
//   [MODAL: Settings]
//   [PRAYER-ALERT-CHECK (+ 5s timer)]
//   [APP-INIT (restore view/nav)]
//   [MORE-MENU + POPUPS: grid menu, search, filters, settings popups, home hero]
//   [BARS-AUTO-HIDE on scroll]


// [APP-PREFS: header wiring, font size, display mode, applyAppPrefs, online/offline toasts] start
backBtn.onclick = () => {
  if (document.body.classList.contains("inside-page") && !document.body.classList.contains("reader-active")) { qxNav.swipeBack(); return; }
  if (readerPushed) { history.back(); return; }
  // কুরআনের ভিতরের ট্যাব (সব সূরা, পারা ইত্যাদি) থেকে ব্যাক = হোমে ফেরা।
  if (mode === "quran" && tab !== "home" && !document.body.classList.contains("reader-active")) { tab = "home"; renderTabs(); renderHome(); window.scrollTo(0,0); return; }
  saveScroll(); reading = null; renderHome();
};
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
  applyMode(getMode(), !localStorage.getItem("theme"));
})();

// [THEMES: presets + seasons] start
/* থিমের তালিকা এক জায়গায়। season না থাকলে থিম সব সময় থাকবে (Quranix, শান্তি)।
   season থাকলে শুধু ওই সময়ে তালিকায় দেখা যাবে (হিজরি তারিখ বাংলাদেশের হিসাবে):
   ramadan = রমজানের পুরো ৩০ দিন (রহমত, মাগফিরাত, নাজাত) | qadr = রমজানের ২১ তারিখ থেকে শেষ পর্যন্ত
   eid = ঈদুল ফিতরের ৩ দিন আগে থেকে ৭ দিন পর | adha = ঈদুল আজহার ৩ দিন আগে থেকে ৩ দিন পর
   সিজন শেষ হলে সিজনাল থিম লুকিয়ে যায় এবং সক্রিয় থাকলে আগের বাছা থিমে (না থাকলে Quranix) ফিরে যায়।
   ব্যানারের রঙ ও প্যাটার্ন index.html-এর [THEME-BANNER] অংশে, থিমের id ধরে (data-qx-theme / data-theme-id)। */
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
/* বাংলাদেশের হিজরি তারিখ: উম্মুল কুরা তারিখ থেকে ১ দিন পিছিয়ে (বাংলাদেশে মাস সাধারণত সৌদির ১ দিন পরে শুরু হয়)।
   নিজে থেকে মিলে যায়, হাতে কমানো/বাড়ানোর কিছু নেই। */
window.qxBdHijri = function(date){
  try {
    const f = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {day:"numeric", month:"numeric", year:"numeric"});
    const p = {}; f.formatToParts(new Date(date.getTime() - 86400000)).forEach(x => { p[x.type] = x.value; });
    const day = parseInt(p.day, 10), month = parseInt(p.month, 10), year = parseInt(p.year, 10);
    return (day && month) ? {day: day, month: month, year: year || 0} : null;
  } catch(e) { return null; }
};
/* সিজন চালু থাকলে "সিজন-হিজরিবছর" (যেমন ramadan-1448), নইলে null। পপ আপ ও "নতুন" ট্যাগ এই কী ধরে বছরে একবার করে কাজ করে। */
window.qxThemeSeasonKey = function(season){
  if(!season) return null;
  const now = new Date(), h = window.qxBdHijri(now);
  if(!h) return null;
  if(season === "ramadan") return h.month === 9 ? "ramadan-" + h.year : null;
  if(season === "qadr") return (h.month === 9 && h.day >= 21) ? "qadr-" + h.year : null;
  const w = season === "eid" ? {m:10, d:1, from:-3, to:7} : season === "adha" ? {m:12, d:10, from:-3, to:3} : null;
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
/* সিজনাল থিম শেষ হলে যেখানে ফিরবে: সিজনাল থিম বাছার আগে শেষ যে সাধারণ থিম বাছা ছিল; না থাকলে Quranix */
window.qxThemeFallback = function(){
  const P = window.QX_THEME_PRESETS, prev = lsGet("qx_theme_prev", null);
  return P.find(t => t.id === prev && !t.season) || P.find(t => t.id === "default") || P[0] || null;
};
/* থিমের রঙ অনুযায়ী ব্রাউজারের address bar-এর রঙ মিলিয়ে দেয়। */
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
/* থিম প্রয়োগ (সেটিংস, পপ আপ ও অ্যাপ চালুর সময় একই ফাংশন)। silent = true হলে টোস্ট দেখায় না। */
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
  const imagePath = saved.illust ? (saved.illust.startsWith("http") ? saved.illust : "https://quranix.github.io/" + saved.illust.replace(/^\//, "")) : "";
  /* বাইরের ব্যাকগ্রাউন্ড: ছবির থিমে থিমের রঙ; বাকিতে CSS-ই ঠিক করে (লাইট/ডার্ক দুই মোডে)।
     আগে ডার্ক মোডেও হালকা রঙ বসত, তাই সূরা ফুটারের চারপাশে হালকা ফালি দেখা যেত। */
  if (imagePath) root.style.setProperty("--qx-outer-bg", colors["--qx-home-bg"] || "#E5E7EB"); else root.style.removeProperty("--qx-outer-bg");
  root.style.setProperty("--qx-theme-image", imagePath ? "url('" + imagePath + "')" : "none");
  root.style.setProperty("--qx-theme-overlay", imagePath ? "rgba(255,255,255,.08)" : "transparent");
  const cur = lsGet("qx_theme_config", null);
  if(saved.season){
    // সিজনাল থিম: আগের সাধারণ থিম মনে রাখা + এই বছরের জন্য "নতুন" ট্যাগ বন্ধ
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
  // থিম সঙ্গে সঙ্গে প্রয়োগ হয়; নির্বাচিত কার্ডই পরিবর্তনের দৃশ্যমান নিশ্চিতকরণ।
};
/* মৌসুমের পপ আপ: রমজানের শুরু, লাইলাতুল কদর, দুই ঈদ। প্রতিটি হিজরি বছরে একবারই (থিম নিলেও, না নিলেও)।
   রহমত/মাগফিরাত/নাজাতের আলাদা পপ আপ নেই। একবারে একটাই পপ আপ; ঈদ > কদর > রমজান। */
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
    active.forEach(x => { shown[x.key] = 1; });   // একই সময়ের বাকি পপ আপও আর আসবে না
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


// Phase 4: Font Selection, Accessibility, Backup/Restore, Reset, Onboarding & Android Support
const AR_FONTS = [
  ['"Scheherazade New","Amiri Quran","Noto Naskh Arabic","Traditional Arabic",serif', "শেহেরজাদে নিউ"],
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

/* নির্বাচিত বাংলা ফন্টের পরে বাকি বাংলা ফন্ট ফলব্যাক হিসেবে জুড়ে দেয় (ফাইল না এলেও বাংলা ঠিক দেখাবে) */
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

// [APP-PREFS: header wiring, font size, theme toggle, applyAppPrefs] end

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
  overlaySelector: ".modal-overlay, .ac-ov, .sheet-ov, #gridPopupOverlay.open, .hijri-info-overlay.open",
  ovPushed: 0,
  stale: 0,
  ignore: 0,
  modePushed: false,
  moreChildPushed: false,
  moreScrollY: 0,
  overlays: function(){ return document.querySelectorAll(this.overlaySelector); },
  restoreMoreScroll: function(){
    const y = this.moreScrollY || 0;
    requestAnimationFrame(function(){ window.scrollTo(0, y); });
  },
  closeTopOverlay: function(){
    const list = this.overlays();
    if (!list.length) return false;
    const el = list[list.length - 1];
    if (el.id === "gridPopupOverlay" || el.classList.contains("hijri-info-overlay")) el.classList.remove("open");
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
new MutationObserver(function(){ qxNav.syncOverlays(); })
  .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });

window.addEventListener("popstate", (e) => {
  if (qxNav.ignore > 0) { qxNav.ignore--; return; }
  if (qxNav.ovPushed > 0) { qxNav.ovPushed--; qxNav.closeTopOverlay(); return; }
  if (readerPushed) readerPushed = false;
  else if (!qxNav.moreChildPushed && qxNav.modePushed) qxNav.modePushed = false;
  handleBackNavigation();
  if (qxNav.stale > 0 && e.state && e.state.qx === "ov") { qxNav.stale--; qxNav.popTo(1); }
});

const _origSetMode = setMode;
setMode = function(m){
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
// [BACK-NAVIGATION: back button, popstate, qxNav, openSurah/openJuz wrappers] end

// [GESTURES: swipe, pull-to-refresh, long-press] start
/* ===== জেসচার সিস্টেম =====
   নতুন জেসচার যোগ করতে: ১) QX_GESTURES তালিকায় একটা এন্ট্রি দিন, ২) নিচে তার হ্যান্ডলার লিখুন, শুরুতে qxGestureOn("id") দিয়ে চেক করুন।
   কাস্টমাইজেশন মেনুর "জেসচার" অংশে অন/অফ সুইচ নিজে থেকেই চলে আসবে। */
/* জেসচার অংশের আইকন: Material Symbols (Rounded, FILL0) SVG পাথ; animation = তিনটা overlapping বৃত্ত (থিমের রঙে)।
   এখানে নেই এমন নাম হলে আইকন ফন্ট (material-symbols-rounded.woff2) থেকে আসে। */
const QX_ICON_PATHS = {
  swipe_right: '<path d="M11.83,22q-0.6,0-1.15-0.23T9.7,21.13L4.6,16l0.75-0.78q0.4-0.4 0.94-0.54T7.35,14.7L9,15.18V7Q9,6.57 9.29,6.29Q9.58,6 10,6t0.71,0.29T11,7V17.83L8.58,17.15l2.55,2.55q0.13,0.13 0.31,0.21T11.83,20H16q0.82,0 1.41-0.59T18,18V14q0-0.43 0.29-0.71T19,13t0.71,0.29T20,14v4q0,1.65-1.18,2.82T16,22H11.83ZM12,15V11q0-0.43 0.29-0.71T13,10t0.71,0.29T14,11v4H12Zm3,0V12q0-0.43 0.29-0.71T16,11q0.43,0 0.71,0.29T17,12v3H15ZM2,7Q2.75,4.35 5.55,2.67T12,1q2.35,0 4.53,0.77T20.5,4.02V2H22V7H17V5.5h2.9q-1.65-1.45-3.68-2.23T12,2.5q-2.95,0-5.21,1.2T3.58,7H2ZM14.5,17Z"/>',
  swap_horiz: '<path d="M7,20L2,15l5-5l1.4,1.42L5.83,14H13v2H5.83L8.4,18.58L7,20Zm10-6l-1.4-1.43L18.18,10H11V8h7.18L15.6,5.43L17,4l5,5l-5,5Z"/>',
  ads_click: '<path d="M11.7,18q-2.4-0.13-4.05-1.85Q6,14.43 6,12Q6,9.5 7.75,7.75T12,6q2.43,0 4.15,1.65T18,11.7l-2.1-0.63q-0.32-1.35-1.4-2.21T12,8Q10.35,8 9.18,9.17T8,12q0,1.42 0.86,2.5t2.21,1.4L11.7,18Zm1.2,3.95Q12.68,22 12.45,22T12,22q-2.07,0-3.9-0.79q-1.82-0.79-3.17-2.14Q3.58,17.73 2.79,15.9T2,12Q2,9.92 2.79,8.1Q3.58,6.27 4.93,4.93Q6.28,3.57 8.1,2.79Q9.93,2 12,2t3.9,0.79t3.17,2.14q1.35,1.35 2.14,3.17Q22,9.92 22,12q0,0.22 0,0.45T21.95,12.9L20,12.3V12q0-3.35-2.32-5.68T12,4T6.33,6.32T4,12t2.33,5.68T12,20q0.08,0 0.15,0t0.15,0l0.6,1.95Zm7.63,0.55l-4.28-4.27L15,22L12,12l10,3l-3.77,1.25l4.27,4.27L20.53,22.5Z"/>',
  touch_long: '<path d="M10.48,22q-0.7,0-1.31-0.3T8.13,20.85L2.68,13.93l0.48-0.5q0.5-0.53 1.2-0.63t1.3,0.28L7.5,14.2V6q0-0.43 0.29-0.71T8.5,5Q8.93,5 9.23,5.29Q9.53,5.57 9.53,6V17.8L7.1,16.3l2.6,3.32q0.15,0.18 0.35,0.27T10.48,20H16q0.82,0 1.41-0.59T18,18V14q0-0.43-0.29-0.71T17,13H11.53V11H17q1.25,0 2.13,0.88T20,14v4q0,1.65-1.18,2.82T16,22H10.48Zm2.07-6.5ZM8.48,0q2.5,0 4.25,1.75T14.48,6q0,0.82-0.21,1.59T13.65,9.02l-1.3-0.75q0.3-0.5 0.46-1.07T12.98,6q0-1.88-1.31-3.19T8.48,1.5T5.29,2.81T3.98,6q0,0.63 0.15,1.2T4.58,8.27L3.28,9q-0.4-0.65-0.6-1.41T2.48,6q0-2.5 1.75-4.25T8.48,0Zm0,2.5q1.45,0 2.48,1.02T11.98,6q0,0.5-0.13,0.94T11.48,7.77l-1.3-0.75q0.13-0.22 0.2-0.49T10.45,6q0-0.82-0.59-1.41T8.45,4Q7.6,4 7.03,4.59Q6.45,5.18 6.45,6q0,0.27 0.08,0.54t0.2,0.49L5.43,7.77Q5.2,7.38 5.09,6.94T4.98,6q0-1.45 1.01-2.48T8.48,2.5Z"/>',
  animation: '<circle cx="6" cy="12" r="6" fill-opacity=".3"/><circle cx="12" cy="12" r="6" fill-opacity=".6"/><circle cx="18" cy="12" r="6"/>'
};
function qxSetIco(name){
  const el = mk("span", "set-ico"); el.setAttribute("aria-hidden", "true");
  if (QX_ICON_PATHS[name]) el.innerHTML = '<svg class="ms-svg-fill" viewBox="0 0 24 24" aria-hidden="true">' + QX_ICON_PATHS[name] + '</svg>';
  else el.textContent = "{{" + name + "}}";
  return el;
}
const QX_GESTURES = [
  { id: "swipe",    icon: "swap_horiz", label: "সোয়াইপ বাঁ/ডান",   hint: "পেজ বা ট্যাব বদলাতে বাঁয়ে বা ডানে সোয়াইপ করুন" },
  { id: "dbl",      icon: "ads_click",  label: "ডাবল ট্যাপ",        hint: "আয়াতে ডাবল ট্যাপ করে সংরক্ষণ করুন" },
  { id: "long",     icon: "touch_long", label: "লং প্রেস",           hint: "আয়াত চেপে ধরে অতিরিক্ত অপশন খুলুন" },
  { id: "ptr",      icon: "refresh",    label: "টেনে রিফ্রেশ",       hint: "পেজের একদম ওপরে থেকে নিচে টেনে রিফ্রেশ করুন" },
  { id: "homeEdit", icon: "home",       label: "হোমে লং প্রেস",      hint: "হোম বা আরও পেজে চেপে ধরে সাজানোর অপশন খুলুন" }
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

/* হার্ড রিফ্রেশ: আগে সার্ভার থেকে অ্যাপ-শেল ও কোড ফাইল সিঙ্ক, তারপর পেজ রিলোড। */
async function qxRefreshNow(){
  try {
    const sw = navigator.serviceWorker;
    const controller = sw && sw.controller;
    if (controller && typeof MessageChannel !== "undefined") {
      await new Promise(function(resolve){
        const channel = new MessageChannel();
        let settled = false;
        const finish = function(){
          if (settled) return;
          settled = true;
          try { channel.port1.close(); } catch(e) {}
          resolve();
        };
        channel.port1.onmessage = finish;
        try { controller.postMessage({ type:"QX_HARD_REFRESH" }, [channel.port2]); }
        catch(e) { finish(); return; }
        setTimeout(finish, 15000);
      });
    }
  } catch(e) {}
  window.location.reload();
}

/* কুরআন পড়ার পেজে পরের/আগের সূরা বা পারা খোলে। dir: +1 পরের, −1 আগের */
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

/* সোয়াইপ: ১) কুরআন পড়ার পেজে পরের/আগের সূরা ২) শীর্ষ স্তরের পেজে নিচের ট্যাব বদল।
   অন্য ভিতরের পেজে আগের মতোই পিছনে যাওয়া (শুধু ইনস্টল করা অ্যাপে)। ইনপুট, স্লাইডার ও পাশে-স্ক্রল হয় এমন জায়গায় চলবে না। */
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
    const dir = dx < 0 ? 1 : -1;               // বামে সোয়াইপ = পরের, ডানে = আগের
    const inReader = document.body.classList.contains("reader-active") && typeof reading !== "undefined" && reading;
    if (inReader) return qxReaderStep(dir);
    if ((typeof reading !== "undefined" && reading) || window.qxTopicOpen || window.qxNamazChapter || document.querySelector(".qx-dict-detail")) return false;

    // কুরআনের তালিকা/বিষয়/পারা ট্যাবের ভেতরে একই মেনুর পরের বা আগের ট্যাবে যাবে।
    if (mode === "quran" && tab !== "home") {
      const tabs = TABS.filter(([key]) => key !== "bm");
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
      return true;                              // কুরআন মেনুর প্রথম/শেষ ট্যাবে footer বদলাবে না
    }

    // নামাজের সাবট্যাব একই নামাজ মেনুর ভেতরে থাকবে।
    if (mode === "prayer") {
      const prayerTabs = ["learn", "times", "qibla", "alerts"];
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

    // দোয়া ও তাসবিহ একই footer মেনুর দুটি সাবট্যাব।
    if (mode === "dua" || mode === "tasbih") {
      const duaModes = ["dua", "tasbih"];
      const curDuaMode = duaModes.indexOf(mode);
      const nextDuaMode = duaModes[curDuaMode + dir];
      if (nextDuaMode) setMode(nextDuaMode);
      return true;
    }

    // আরও মেনুর সাবপেজগুলো একই ক্রমে চলবে; প্রান্তে swipeBack হবে না।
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
      ? (mode === "quran" && tab === "home")
      : btns[cur].dataset.m === mode;
    if (!isRoot) return true;                   // অচেনা/অন্য সাবপেজে footer বা history বদলাবে না
    const nb = btns[cur + dir];
    if (nb) nb.click();
    return true;                                // root footer পেজে আগের navigation বজায় থাকবে
  }
  document.addEventListener("touchstart", function(e){
    track = e.touches.length === 1 && window.innerWidth < 900 && !blocked(e.target);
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

/* টেনে রিফ্রেশ: পেজের একদম উপরে থাকলে নিচে টেনে ছাড়লে বর্তমান পেজ রিফ্রেশ হয় (কুরআন পড়ার পেজ ও পপআপে নয়) */
(function(){
  const TRIGGER = 60, MAXPULL = 100;
  let sy = 0, sx = 0, pulling = false, dist = 0, busy = false, ind = null;
  function indicator(){
    if (ind) return ind;
    ind = document.createElement("div"); ind.className = "qx-ptr"; ind.setAttribute("aria-hidden", "true");
    ind.innerHTML = '<span class="ms" data-nosnippet>refresh</span>';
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

/* ডাবল ট্যাপ (আয়াত সংরক্ষণ), লং প্রেস (আয়াতের ⋯ মেনু) এবং হোম/আরও পেজে লং প্রেস (ড্যাশবোর্ড সাজান) */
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

  /* লং প্রেসের পরের ক্লিক আর কনটেক্সট মেনু আটকানো */
  document.addEventListener("click", function(e){
    if (fired && Date.now() - fired < 500) { e.preventDefault(); e.stopPropagation(); fired = 0; lastClick.t = 0; }
  }, true);
  document.addEventListener("contextmenu", function(e){
    if (fired && Date.now() - fired < 1200) e.preventDefault();
  }, true);

  /* ডাবল ট্যাপ: মাউসের ডাবল ক্লিক আর টাচের দুবার ট্যাপ দুটোই এখানে ধরা পড়ে */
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
// [GESTURES: swipe, pull-to-refresh, long-press] end

// [ANDROID-BACK (Capacitor)] start
// Capacitor (Android) হার্ডওয়্যার back বাটন
try {
  const CapApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (CapApp && CapApp.addListener) {
    CapApp.addListener("backButton", () => { if (!handleBackNavigation() && CapApp.exitApp) CapApp.exitApp(); });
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

/* P9 v2.0.32 — F-01/F-02: ব্যাকআপ যাচাই ও পরিষ্কার */
const QX_BACKUP_MAX_BYTES = 5 * 1024 * 1024;
/* tzMode: "auto" বা -12..14 সংখ্যা। select-এর মতো string-এ রাখা হয় ("6", "5.5") */
function qxNormTz(v){
  if (v === "auto") return "auto";
  if (typeof v !== "string" && typeof v !== "number") return null;
  if (typeof v === "string" && v.trim() === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < -12 || n > 14) return null;
  return String(n);
}
/* নোট: কী "সূরা:আয়াত", মান string। ভুল এন্ট্রি বাদ যায়, বাকি থাকে */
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
/* লক্ষ্য: readKeys string-এর array না হলে পুরো goal বাদ (আগের মতো) */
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
/* আজান অ্যালার্ট: অ্যাপ চালুর সময়কার normalize-এর মতোই */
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
function qxCleanTrackerCardCfg(source){
  if(!source || typeof source!=="object" || Array.isArray(source)) return undefined;
  const goal=Number(source.goal);
  return {
    goal:Number.isFinite(goal)?Math.max(1,Math.min(100,Math.round(goal))):80,
    color:typeof source.color==="string" && /^#[0-9a-fA-F]{6}$/.test(source.color)?source.color:"#16a34a"
  };
}
function qxCleanLast(source){
  if(!source || typeof source!=="object" || Array.isArray(source) ||
     !["s","j"].includes(source.t) || !Number.isInteger(source.n)) return undefined;
  const max=source.t==="s"?114:30;
  if(source.n<1 || source.n>max) return undefined;
  return {t:source.t,n:source.n};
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

function qxCleanTracker(source){
  if(!source || typeof source!=="object" || Array.isArray(source)) return undefined;
  function validDateKey(key){
    if(typeof key!=="string" || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
    const parts=key.split("-").map(Number), year=parts[0], month=parts[1], day=parts[2];
    if(year<1900 || year>2100 || month<1 || month>12 || day<1 || day>31) return false;
    const date=new Date(Date.UTC(year,month-1,day));
    return date.getUTCFullYear()===year && date.getUTCMonth()===month-1 && date.getUTCDate()===day;
  }
  function cleanDayFlags(raw, allowed){
    const out={};
    if(!raw || typeof raw!=="object" || Array.isArray(raw)) return out;
    Object.keys(raw).slice(0,5000).forEach(function(date){
      if(!validDateKey(date)) return;
      const sourceDay=raw[date];
      if(!sourceDay || typeof sourceDay!=="object" || Array.isArray(sourceDay)) return;
      const day={};
      allowed.forEach(function(key){ if(sourceDay[key]===true || sourceDay[key]===1) day[key]=1; });
      if(Object.keys(day).length) out[date]=day;
    });
    return out;
  }
  function cleanRoza(raw){
    const out={};
    if(!raw || typeof raw!=="object" || Array.isArray(raw)) return out;
    Object.keys(raw).slice(0,5000).forEach(function(date){
      if(validDateKey(date) && (raw[date]===true || raw[date]===1)) out[date]=1;
    });
    return out;
  }
  function cleanHabitDays(raw){
    const out={};
    if(!raw || typeof raw!=="object" || Array.isArray(raw)) return out;
    Object.keys(raw).slice(0,5000).forEach(function(date){
      if(validDateKey(date) && (raw[date]===true || raw[date]===1)) out[date]=1;
    });
    return out;
  }
  const habits=[], ids=new Set();
  if(Array.isArray(source.habits)){
    source.habits.slice(0,100).forEach(function(h,index){
      if(!h || typeof h!=="object" || Array.isArray(h) ||
         typeof h.name!=="string" || !h.name.trim() || h.name.trim().length>40) return;
      const id=(typeof h.id==="number" && Number.isFinite(h.id)) ? String(h.id) :
        (typeof h.id==="string" && h.id.length>0 && h.id.length<=80 ? h.id : "backup-habit-"+index);
      if(ids.has(id)) return;
      ids.add(id);
      const habit={id:id,name:h.name.trim(),days:cleanHabitDays(h.days)};
      if(typeof h.icon==="string" && h.icon.length<=8) habit.icon=h.icon;
      habits.push(habit);
    });
  }
  return {
    namaz:cleanDayFlags(source.namaz,["fajr","dhuhr","asr","maghrib","isha"]),
    roza:cleanRoza(source.roza),
    dhikr:cleanDayFlags(source.dhikr,["morning","evening","sleep","durud"]),
    habits:habits
  };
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

// [BACKUP-RESTORE: export, import, reset] start
async function exportUserBackup(){
  const backup = {
    app: "Quranix",
    version: 4,
    exportedAt: getLocalISO(),
    exportedAtUTC: new Date().toISOString(),
    tz: (typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : ''),
    tzOffsetMinutes: -new Date().getTimezoneOffset(),
    data: {
      saved: lsGet("saved", null),
      last: lsGet("last", null),
      notes: lsGet("notes", {}),
      goal: lsGet("goal", null),
      tasbih: lsGet("tasbih", null),
      loc: lsGet("loc", null),
      asr: lsGet("asr", 2),
      calcMethod: lsGet("calcMethod", "karachi"),
      tzMode: lsGet("tzMode", "auto"),
      dstAdd: lsGet("dstAdd", 0),
      prayerAlerts: lsGet("prayerAlerts", null),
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
      appPrefs
    }
  };
  const text = JSON.stringify(backup, null, 2);
  const fname = `quranix-backup-${todayStr()}.json`;
  const CapP = window.Capacitor && window.Capacitor.Plugins;
  if (CapP && CapP.Filesystem && CapP.Share) {
    try {
      const r = await CapP.Filesystem.writeFile({ path: fname, data: text, directory: "CACHE", encoding: "utf8" });
      await CapP.Share.share({ title: fname, url: r.uri });
      showToast("ব্যাকআপ ফাইল তৈরি হয়েছে");
      return;
    } catch(e) { if (/cancel/i.test(String((e && e.message) || e))) return; }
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
  showToast("ব্যাকআপ ফাইল ডাউনলোড হয়েছে");
}

function qxSafeParseBackup(raw){
  try{
    const parsed = JSON.parse(raw);
    if(!parsed || parsed.app !== "Quranix" || !parsed.data || typeof parsed.data !== "object" || Array.isArray(parsed.data)) return null;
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
    if(d.edition !== undefined && !QX_BACKUP_EDITIONS.includes(d.edition)) return null;
    if(d.themeId !== undefined && (typeof d.themeId !== "string" || !/^[a-z0-9-]{1,64}$/.test(d.themeId))) return null;
    if(d.gestures !== undefined && (!d.gestures || typeof d.gestures !== "object" || Array.isArray(d.gestures))) return null;
    if(d.trackerCard !== undefined && (!d.trackerCard || typeof d.trackerCard !== "object" || Array.isArray(d.trackerCard))) return null;
    if(d.appPrefs !== undefined && (!d.appPrefs || typeof d.appPrefs !== "object" || Array.isArray(d.appPrefs))) return null;
    if(d.notes !== undefined) d.notes = qxCleanNotes(d.notes);
    if(d.goal !== undefined) d.goal = qxCleanGoal(d.goal);
    if(d.prayerAlerts !== undefined) d.prayerAlerts = qxCleanAlerts(d.prayerAlerts);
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

function importUserBackup(file, onDone){
  if(!file) return;
  if(file.size > QX_BACKUP_MAX_BYTES){
    showToast("ব্যাকআপ ফাইল অনেক বড় (সর্বোচ্চ ৫ MB)। সঠিক Quranix ব্যাকআপ দিন।");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const parsed = qxSafeParseBackup(reader.result);
    if(!parsed){
      showToast("ফাইলটি পড়া যায়নি। সঠিক Quranix JSON ব্যাকআপ দিন।");
      return;
    }

    const d = parsed.data;
    const entries = [];
    const add = (key, value) => entries.push([key, value]);

    { const sv = qxSavedFromBackup(d); if(sv) add("saved", sv); }
    if(d.last && (d.last.t === "s" || d.last.t === "j") && Number.isFinite(d.last.n)) add("last", d.last);
    if(d.notes && typeof d.notes === "object" && !Array.isArray(d.notes)) add("notes", d.notes);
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

    const previousValues = new Map();
    // Snapshot every target key before changing anything. If a read fails, do not
    // enter rollback: some keys may not have a known previous value yet.
    try{
      entries.forEach(([key]) => previousValues.set(key, localStorage.getItem(key)));
    }catch(e){
      showToast("ব্যাকআপ রিস্টোরের আগে ডেটা যাচাই করা যায়নি। স্টোরেজ অনুমতি পরীক্ষা করুন।");
      return;
    }
    try{
      entries.forEach(([key, value]) => localStorage.setItem(key, JSON.stringify(value)));
    }catch(e){
      // All old values are known; remove the partial import, then restore snapshots.
      entries.forEach(([key]) => { try{ localStorage.removeItem(key); }catch(rollbackError){} });
      previousValues.forEach((value, key) => {
        if(value !== null){ try{ localStorage.setItem(key, value); }catch(rollbackError){} }
      });
      if(e && (e.name === "QuotaExceededError" || e.name === "NS_ERROR_DOM_QUOTA_REACHED")){
        window.qxShowAlert("স্টোরেজ পূর্ণ — ব্যাকআপ রিস্টোর করা যায়নি। কিছু ডাটা/অফলাইন প্যাকেজ মুছে আবার চেষ্টা করুন।");
      }else{
        showToast("ব্যাকআপ রিস্টোর করা যায়নি। স্টোরেজ অনুমতি পরীক্ষা করুন।");
      }
      return;
    }

    // Update in-memory state only after every storage write has succeeded.
    if(d.hifzMem && window.quranixHifz && typeof window.quranixHifz.setMem === "function") {
      window.quranixHifz.setMem(d.hifzMem);
    }
    { const sv = qxSavedFromBackup(d); if(sv) saved = sv; }
    if(d.last && (d.last.t === "s" || d.last.t === "j") && Number.isFinite(d.last.n)) last = d.last;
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
        if(selected) window.qxThemeApply(selected,true);
        else window.qxThemeApply(themes.find(function(item){ return item.id==="default"; }) || themes[0],true);
      });
    }
    if(d.appPrefs && typeof d.appPrefs === "object" && !Array.isArray(d.appPrefs)){
      appPrefs = { ...appPrefs, ...d.appPrefs };
      applyAppPrefs();
    }

    showToast("ব্যাকআপ সফলভাবে রিস্টোর হয়েছে!");
    if(onDone) onDone();
    renderHome();
  };
  reader.onerror = () => showToast("ব্যাকআপ ফাইলটি পড়া যায়নি। আবার চেষ্টা করুন।");
  reader.readAsText(file);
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
  const close = document.createElement("button"); close.className = "close-btn"; close.textContent = "{{close}}";
  close.onclick = () => {
    appPrefs.onboarded = true;
    lsSet("appPrefs", appPrefs);
    overlay.remove();
  };
  header.appendChild(close);
  content.appendChild(header);

  const steps = [
    ["{{i_quran}} কুরআন পড়া ও আয়াতের টুল", "সূরা বা পারা বেছে আরবি পাঠ ও উপলভ্য বাংলা অনুবাদ পড়ুন। আয়াতের মেনু থেকে কপি, শেয়ার, বুকমার্ক, ব্যক্তিগত নোট এবং তাফসির খুলতে পারবেন।"],
    ["{{menu_book}} শব্দে-শব্দে, তাজভিদ ও হিফজ", "কুরআন পাঠের ফিচার কন্ট্রোল থেকে শব্দে-শব্দে অর্থ, তাজভিদ রঙ এবং হিফজ মোড চালু করুন। প্রতিটি ফিচারের নির্দেশনা তার নিজস্ব কন্ট্রোলে দেখানো হয়।"],
    ["{{volume_up}} অডিও ও অফলাইন ডাউনলোড", "আয়াতের অডিও বোতামে তেলাওয়াত চালু করুন। প্লেয়ার থেকে ক্বারী ও প্লেব্যাক নিয়ন্ত্রণ করুন। ডাউনলোড পেজে অনুবাদ, তাফসির, অডিও ও হাদিসের প্যাকেজ সংরক্ষণ করে অফলাইনে ব্যবহার করতে পারবেন।"],
    ["{{i_hadith}} হাদিস ও সংরক্ষিত পাঠ", "আরও মেনু থেকে হাদিস খুলে সংকলন পড়ুন। সমর্থিত হাদিসে বুকমার্ক ও মুখস্থের অগ্রগতি চিহ্নিত করা যায়; ডাউনলোড ম্যানেজার থেকে কিতাব অফলাইনে রাখুন।"],
    ["{{i_mosque}} নামাজ, কিবলা ও অ্যালার্ট", "নামাজ বিভাগে লোকেশন নির্ধারণ করে ওয়াক্ত ও কিবলা দেখুন। আপনার ডিভাইস ও ব্রাউজারের অনুমতি অনুযায়ী নামাজের অ্যালার্ট চালু করুন।"],
    ["{{tune}} Settings ও কাস্টমাইজেশন", "Settings থেকে থিম, রং, জেসচার ও অ্যানিমেশন নিয়ন্ত্রণ করুন। ফন্ট, অনুবাদ, তাফসির ও অডিওর পছন্দ আলাদা পেজে পরিবর্তন করে Done চাপুন; Cancel চাপলে অসম্পূর্ণ পরিবর্তন বাতিল হবে।"],
    ["{{save}} ব্যাকআপ ও রিস্টোর", "ব্যাকআপ ও রিস্টোর থেকে ব্যক্তিগত নোট, বুকমার্ক ও পাঠ-অগ্রগতির JSON ব্যাকআপ রাখুন। ডাউনলোড করা অডিও/কনটেন্ট আলাদা অফলাইন স্টোরেজে থাকে; JSON ব্যাকআপে সেগুলো অন্তর্ভুক্ত হয় না।"],
    ["{{volunteer_activism}} ঐচ্ছিক সহযোগিতা", "সহযোগিতা পেজে bKash, Rocket, Nagad ও Upay-এর মাধ্যমে স্বেচ্ছায় সহায়তার তথ্য দেখুন। কোনো পেমেন্ট গেটওয়ে ব্যবহার না করেও নম্বর কপি করে নিজস্ব অ্যাপ থেকে পাঠাতে পারবেন।"]
  ];

  steps.forEach(([t, desc]) => {
    const box = mk("div", "help-step");
    box.innerHTML = `<b style="color:var(--qx-main-color)">${t}</b><br>${desc}`;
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

// Comprehensive Settings Modal (Phase 4)
// [MODAL: Settings] start
// [SETTINGS-POPUP: font / translation / tafsir / audio in a separate popup] start
/* More page and More menu open these pages as their own popup (#gridPopupOverlay).
   The same pages also stay inside Settings (openDedicatedSettingsPage). */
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
    const row = mk("div", "set-row");
    const lab = mk("span", "set-label", label);
    const val = mk("small", null, getText());
    lab.appendChild(val);
    const stepper = mk("div", "set-stepper");
    const minus = mk("button", null, minusText); minus.type = "button"; minus.setAttribute("aria-label", label + " কমান");
    const plus = mk("button", null, plusText); plus.type = "button"; plus.setAttribute("aria-label", label + " বাড়ান");
    minus.onclick = () => { onMinus(); val.textContent = getText(); };
    plus.onclick = () => { onPlus(); val.textContent = getText(); };
    stepper.appendChild(minus); stepper.appendChild(plus);
    row.appendChild(lab); row.appendChild(stepper);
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
  if (kind === "quran") {
    const fontPreview = mk("div", "qx-quran-settings-preview", "الْحَمْدُ لِلَّٰهِ رَبِّ الْعَالَمِينَ");
    fontPreview.style.fontFamily = draft.arFont;
    fontPreview.style.fontSize = draft.fs + "px";
    section.appendChild(choiceField("আরবি ফন্ট", AR_FONTS, val => draft.arFont === val, val => {
      draft.arFont = val;
      fontPreview.style.fontFamily = val;
    }));
    const fontSizeRow = mk("div", "set-row qx-quran-font-size");
    const fontSizeLabel = mk("label", "set-label", "আরবি লেখার আকার");
    const fontSizeValue = mk("small", null, toBn(draft.fs) + "px");
    fontSizeLabel.appendChild(fontSizeValue);
    const fontSizeRange = document.createElement("input");
    fontSizeRange.type = "range";
    fontSizeRange.min = "20";
    fontSizeRange.max = "52";
    fontSizeRange.step = "1";
    fontSizeRange.value = String(draft.fs);
    fontSizeRange.setAttribute("aria-label", "আরবি লেখার আকার");
    fontSizeRange.style.width = "100%";
    fontSizeRange.style.accentColor = "var(--qx-main-color)";
    fontSizeRange.oninput = function(){
      draft.fs = Number(fontSizeRange.value);
      fontSizeValue.textContent = toBn(draft.fs) + "px";
      fontPreview.style.fontSize = draft.fs + "px";
    };
    fontSizeRow.appendChild(fontSizeLabel);
    fontSizeRow.appendChild(fontSizeRange);
    section.appendChild(fontSizeRow);
    section.appendChild(fontPreview);
    section.appendChild(choiceField("তেলাওয়াতকারী (ক্বারি)", (typeof RECITERS !== "undefined" ? RECITERS : []), val => String(draft.reciter) === String(val), val => { draft.reciter = val; }));
    section.appendChild(choiceField("তাফসির", (typeof TAFSIRS !== "undefined" ? TAFSIRS : []), val => String(draft.tafsir) === String(val), val => { draft.tafsir = val; }));
  } else if (kind === "font") {
    section.appendChild(choiceField("অ্যাপের সাইজ", [
      ["lite", "Light (সবচেয়ে বড়)"], ["medium", "Medium"], ["small", "Small"]
    ], val => draft.uiSize === val, val => { draft.uiSize = val; }));
    section.appendChild(sizeRow("আরবি আকার", () => `${toBn(draft.fs)}px`, () => { draft.fs = Math.max(20, draft.fs - 2); }, () => { draft.fs = Math.min(52, draft.fs + 2); }, "A−", "A+"));
    section.appendChild(sizeRow("বাংলা আকার", () => `${toBn(draft.bnFs)}px`, () => { draft.bnFs = Math.max(13, draft.bnFs - 1); }, () => { draft.bnFs = Math.min(24, draft.bnFs + 1); }, "অ−", "অ+"));
    section.appendChild(choiceField("আরবি ফন্ট", AR_FONTS, val => draft.arFont === val, val => { draft.arFont = val; }));
    section.appendChild(choiceField("বাংলা ফন্ট", BN_FONTS, val => draft.bnFont === val, val => { draft.bnFont = val; }));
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
  const cancel = mk("button", "switch-btn", "বাতিল"); cancel.type = "button"; cancel.onclick = close;
  const done = mk("button", "switch-btn on", "সম্পন্ন"); done.type = "button";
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

function openSettingsModal(initialPage) {
  const dd = document.getElementById("gridDropdown"), gm = document.getElementById("gridMenu");
  if (!dd) return;
  if(dd._qxSettingsKeydown){ document.removeEventListener("keydown", dd._qxSettingsKeydown); dd._qxSettingsKeydown=null; }
  dd.querySelectorAll(".g-settings-panel").forEach(function(el){ el.remove(); });
  if (!dd.classList.contains("open") && gm) gm.click();
  const content = document.createElement("div"); content.className = "g-settings-panel"; content.setAttribute("role", "group"); content.setAttribute("aria-label", "Settings");

  const header = document.createElement("div"); header.className = "settings-modal-header";
  const sTitle = mk("h3", "settings-modal-title", " Settings");
  const gearSrc = dd.querySelector('[data-popup="settings"] svg');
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

  // Accordion controls register a syncer so they show the new values after a dedicated page saves.
  const liveSync = [];
  let collectSync = true;

  // Row with a label, a live value and a − / + stepper
  function sizeRow(label, getText, onMinus, onPlus, minusText, plusText) {
    const row = mk("div", "set-row");
    const lab = mk("span", "set-label", label);
    const val = mk("small", null, getText());
    lab.appendChild(val);
    if (collectSync) liveSync.push(() => { val.textContent = getText(); });
    const stepper = mk("div", "set-stepper");
    const minus = mk("button", null, minusText); minus.type = "button"; minus.setAttribute("aria-label", label + " কমান");
    const plus = mk("button", null, plusText); plus.type = "button"; plus.setAttribute("aria-label", label + " বাড়ান");
    minus.onclick = () => { onMinus(); val.textContent = getText(); };
    plus.onclick = () => { onPlus(); val.textContent = getText(); };
    stepper.appendChild(minus); stepper.appendChild(plus);
    row.appendChild(lab); row.appendChild(stepper);
    return row;
  }

  // Select filled from [value, label] pairs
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
    if (collectSync) liveSync.push(() => { Array.from(sel.options).forEach(o => { o.selected = !!isSelected(o.value); }); });
    return sel;
  }

  function fontField(label, options, isSelected, onChange) {
    const row = mk("div", "set-row set-choice-row");
    row.appendChild(mk("span", "set-label", label));
    const control = mk("span", "set-choice-control");
    const select = selectEl(label, options, isSelected, onChange);
    select.classList.remove("set-select");
    select.classList.add("set-choice-select");
    control.appendChild(select);
    control.appendChild(mk("span", "ms", "chevron_right"));
    row.appendChild(control);
    return row;
  }

  // Settings section; optionally use native details/summary for collapsible content.
  function accSection(title, ico, subtitle, collapsible) {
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

  // Dedicated settings pages: keep the original accordion controls below intact.
  function openDedicatedSettingsPage(kind) {
    collectSync = false;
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
    body.replaceChildren();
    const pageTitles = {
      font: "Fonts changes",
      translation: "Translation change",
      tafsir: "Tafseer change",
      audio: "Audio change",
      content: "অনুবাদ, তাফসির ও অডিও"
    };
    const back = mk("button", "set-row qx-settings-back", "{{chevron_left}} ফিরে যান");
    back.type = "button";
    back.onclick = renderSettingsHome;
    body.appendChild(back);
    body.appendChild(mk("h4", "qx-settings-page-title", pageTitles[kind] || pageTitles.content));

    if (kind === "font") {
      const section = mk("div", "set-sec qx-settings-page-section");
      section.appendChild(fontField("অ্যাপের সাইজ", [
        ["lite", "Light (সবচেয়ে বড়)"], ["medium", "Medium"], ["small", "Small"]
      ], val => draft.uiSize === val, val => { draft.uiSize = val; }));
      section.appendChild(sizeRow("আরবি আকার", () => `${toBn(draft.fs)}px`, () => { draft.fs = Math.max(20, draft.fs - 2); }, () => { draft.fs = Math.min(52, draft.fs + 2); }, "A−", "A+"));
      section.appendChild(sizeRow("বাংলা আকার", () => `${toBn(draft.bnFs)}px`, () => { draft.bnFs = Math.max(13, draft.bnFs - 1); }, () => { draft.bnFs = Math.min(24, draft.bnFs + 1); }, "অ−", "অ+"));
      section.appendChild(fontField("আরবি ফন্ট", AR_FONTS, val => draft.arFont === val, val => { draft.arFont = val; }));
      section.appendChild(fontField("বাংলা ফন্ট", BN_FONTS, val => draft.bnFont === val, val => { draft.bnFont = val; }));
      body.appendChild(section);
    } else {
      const section = mk("div", "set-sec qx-settings-page-section");
      if (kind === "translation" || kind === "content") {
        section.appendChild(fontField("অনুবাদ", [
          ["bn.bengali", "মাওলানা মুহিউদ্দীন খান"],
          ["bn.zakaria", "ড. আবু বকর মুহাম্মাদ যাকারিয়া"],
          ["en.sahih", "English · Saheeh International (Online)"],
          ["en.yusufali", "English · Abdullah Yusuf Ali (Online)"],
          ["en.asad", "English · Muhammad Asad (Online)"],
          ["en.pickthall", "English · Marmaduke Pickthall (Offline)"]
        ], val => draft.edition === val, val => { draft.edition = val; }));
      }
      if (kind === "tafsir" || kind === "content") {
        section.appendChild(fontField("তাফসির", (typeof TAFSIRS !== "undefined" ? TAFSIRS : []), val => String(draft.tafsir) === String(val), val => { draft.tafsir = val; }));
      }
      if (kind === "audio" || kind === "content") {
        section.appendChild(fontField("তেলাওয়াতকারী (অডিও)", (typeof RECITERS !== "undefined" ? RECITERS : []), val => String(draft.reciter) === String(val), val => { draft.reciter = val; }));
      }
      body.appendChild(section);
      const hints = {
        translation: "অনুবাদের কিছু সংস্করণ ব্যবহার করতে ইন্টারনেট বা আগে থেকে ডাউনলোড করা প্যাকেজ লাগতে পারে।",
        tafsir: "তাফসিরের কিছু সংস্করণ ব্যবহার করতে ইন্টারনেট বা আগে থেকে ডাউনলোড করা প্যাকেজ লাগতে পারে।",
        audio: "অডিও চালাতে ইন্টারনেট বা আগে থেকে ডাউনলোড করা প্যাকেজ থাকতে হবে।",
        content: "অনুবাদ ও তাফসিরের কিছু সংস্করণ এবং অডিও চালাতে ইন্টারনেট বা আগে থেকে ডাউনলোড করা প্যাকেজ থাকতে হবে।"
      };
      body.appendChild(mk("p", "qx-g-hint qx-settings-page-hint", hints[kind] || hints.content));
    }

    const actions = mk("div", "qx-settings-page-actions");
    const cancel = mk("button", "switch-btn", "বাতিল");
    cancel.type = "button";
    cancel.onclick = dismissSettings;
    const done = mk("button", "switch-btn on", "সম্পন্ন");
    done.type = "button";
    done.onclick = () => {
      if (kind === "font") {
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
      renderSettingsHome();
    };
    actions.appendChild(cancel);
    actions.appendChild(done);
    body.appendChild(actions);
    body.scrollTop = 0;
  }
  // Settings-এর সবার ওপরে: ফন্ট এবং অনুবাদ, তাফসির ও অডিও (আলাদা পেজ খোলে)
  const settingsLinks = mk("div", "qx-settings-links");
  const openSettingsItem = kind => {
    dismissSettings();
    if (typeof window.qxOpenSettingsPopup === "function") window.qxOpenSettingsPopup(kind);
  };
  const fontLink = qxRow("text_fields", "ফন্ট পরিবর্তন", "আরবি ও বাংলা ফন্ট", () => openSettingsItem("font"));
  const audioLink = qxRow("headphones", "অডিও পরিবর্তন", "তেলাওয়াতকারী নির্বাচন", () => openSettingsItem("audio"));
  const tafsirLink = qxRow("menu_book", "তাফসির পরিবর্তন", "তাফসির নির্বাচন", () => openSettingsItem("tafsir"));
  const translationLink = qxRow("translate", "অনুবাদ পরিবর্তন", "কুরআনের অনুবাদ নির্বাচন", () => openSettingsItem("translation"));
  [fontLink, audioLink, tafsirLink, translationLink].forEach(function(link){ link.classList.add("qx-settings-card"); });
  settingsLinks.append(fontLink, audioLink, tafsirLink, translationLink);
  body.appendChild(settingsLinks);

  // Display mode is independent of decorative color/theme presets.
  const displayModeSec = accSection("Display mode", "contrast", "Light, Dark অথবা ডিভাইসের সেটিং অনুসরণ করুন");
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
      showToast("Display mode: " + label);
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
  body.appendChild(displayModeSec);

  function renderSettingsHome() {
    liveSync.forEach(fn => fn());
    body.replaceChildren();
    body.appendChild(settingsLinks);
    syncDisplayMode();
    body.appendChild(displayModeSec);
    body.appendChild(themeSec);
    body.appendChild(langSec);
    body.appendChild(gesSec);
    body.scrollTop = 0;
  }

  // 1B. Theme selection (local presets + theme catalog)
  const themeSec = accSection("রং ও থিম", "palette", "অ্যাপের রং ও থিম বদলান");
  const themeGrid = mk("div", "qx-settings-theme-grid");
  themeSec.appendChild(themeGrid);
  // সব থিম themes.json থেকে আসে; এখানে শুধু বর্তমানে দৃশ্যমান থিমগুলো দেখানো হয়
  const qxThemeApply = (theme, silent) => window.qxThemeApply(theme, silent);
  function qxRenderThemeCard(theme){
    const card = mk("button", "qx-settings-theme-card"); card.type="button"; card.dataset.themeId=theme.id;
    const preview=mk("span","preview");
    const img=theme.preview || theme.illust;
    if(img){ preview.style.backgroundImage="linear-gradient(rgba(255,255,255,.08),rgba(255,255,255,.08)),url('"+(img.startsWith("http")?img:"https://quranix.github.io/"+img.replace(/^\//,""))+"')"; }
    else if(theme.colors && theme.colors["--qx-home-bg"]) preview.style.backgroundColor=theme.colors["--qx-home-bg"];
    card.appendChild(preview); card.appendChild(mk("span","name",theme.name_bn || theme.name));
    card.appendChild(mk("span","qx-theme-check","{{check_circle:f}}"));
    if(theme.season){
      // সিজনাল থিম বাছা না হওয়া পর্যন্ত "নতুন" দেখায়; পরের বছর আবার আসবে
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
  body.appendChild(themeSec);

  // 2. Interface language preference (translations are not present in source)
  const langSec = accSection("ভাষা", "language");
  langSec.appendChild(mk("small", "qx-g-hint", "ইংরেজি এখনো উপলব্ধ নয়।"));
  const langSelect = selectEl("Interface language", [["bn","বাংলা"],["en","English"]], val => (lsGet("qx_lang","bn")===val), val=>{
    lsSet("qx_lang",val); document.documentElement.setAttribute("lang",val);
    showToast(val === "en" ? "English preference saved" : "বাংলা ভাষা সংরক্ষিত হয়েছে");
  });
  langSec.appendChild(langSelect);
  langSec.hidden = true; langSec.style.display = "none"; // ভাষা ব্লক তৈরি থাকবে, ইংরেজি প্রস্তুত হলে দেখানো হবে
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
  if (["font", "content", "audio", "tafsir", "translation"].includes(initialPage)) openDedicatedSettingsPage(initialPage);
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
    if (!appPrefs.onboarded) {
      setTimeout(() => openHelpModal(true), 400);
    }
  } catch(e) { msg("সূরার তালিকা লোড করা যায়নি। ইন্টারনেট চেক করুন।"); }
})();
// [APP-INIT (restore view/nav)] end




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

  function closePopup(){ overlay.classList.remove('open'); box.innerHTML=''; box.classList.remove('wide','wide-fixed','qx-global-search','qx-quran-search'); }
  window.closeGridPopup=closePopup;
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && overlay.classList.contains('open')) closePopup(); });
  function openPopup(type){
    if(type==='settings'){ openSettingsModal(); return; }
    if(type==='font' || type==='translation' || type==='tafsir' || type==='audio' || type==='content-settings'){ closeDropdown(); if(typeof window.qxOpenSettingsPopup==='function') window.qxOpenSettingsPopup(type === 'content-settings' ? 'content' : type); return; }
        if(type==='share'){ closeDropdown(); shareApp(); return; }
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
    else if(type==='downloads') renderDownloadsPopup('open');
    else if(type==='about') renderAboutPopup();
    else if(type==='help'){ closePopup(); openHelpModal(false); }
    else if(type==='hadith'){ closePopup(); if(typeof setMode==='function') setMode('hadith'); }
    else if(type==='pwa'){ renderPwaPopup(); }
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
    var title='{{smartphone}} Quranix অ্যাপ';
    var mobileSteps=ios
      ? '<div class="pp-mini">Safari-তে Share <b>{{share}}</b> {{chevron_right}} Add to Home Screen {{chevron_right}} Add চাপুন। iPhone-এ ব্রাউজারের নিজস্ব নিয়মে ইনস্টল করতে হয়।</div>'
      : '<div class="pp-mini">Install বাটনে চাপুন। প্রম্পট না এলে Chrome-এর ⋮ মেনু {{chevron_right}} Add to Home screen নির্বাচন করুন।</div>';
    var pcSteps='<div class="pp-mini">Install বাটনে চাপুন অথবা Chrome, Firefox বা Edge-এ URL bar {{chevron_right}} Install app বাটনে চাপুন।</div>';
    var content=installed
      ? '<div class="pp-mini" style="text-align:center;padding:12px 4px">Quranix ইতিমধ্যে এই ডিভাইসে ইনস্টল করা আছে। নিচের বাটনে চাপ দিয়ে অ্যাপ খুলুন।</div>'
      : '<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:10px 0 12px">'
        +'<div style="border:1px solid var(--qx-border);border-radius:var(--qx-radius-lg);padding:12px 9px;background:var(--qx-card-bg)"><div style="font-size:25px;text-align:center;color:var(--qx-main-color);margin-bottom:5px">{{smartphone}}</div><b style="display:block;text-align:center;font-size:var(--qx-fs-md);margin-bottom:6px">মোবাইল</b>'+mobileSteps+'</div>'
        +'<div style="border:1px solid var(--qx-border);border-radius:var(--qx-radius-lg);padding:12px 9px;background:var(--qx-card-bg)"><div style="font-size:25px;text-align:center;color:var(--qx-main-color);margin-bottom:5px"><svg class="ms-svg" viewBox="0 0 24 24" style="font-size:1em" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg></div><b style="display:block;text-align:center;font-size:var(--qx-fs-md);margin-bottom:6px">ল্যাপটপ</b>'+pcSteps+'</div>'
        +'</div><p class="pp-mini" style="margin:0 0 10px">*ইনস্টল বাটন কাজ করতে ব্রাউজারে PWA install সমর্থিত হতে হবে।</p>';
    box.innerHTML=head(title)+'<div style="text-align:center;padding:8px 0 4px"><div style="width:54px;height:54px;margin:0 auto 9px;border-radius:var(--qx-radius-lg);background:var(--qx-main-color);color:var(--qx-on-main);display:grid;place-items:center;font-size:26px">{{download}}</div><b>অফলাইনে পড়ুন</b><p class="pp-mini">মোবাইল বা ডেস্কটপে Quranix ইনস্টল করে অ্যাপের মতো ব্যবহার করুন।</p></div>'+content+(!installed?'<button class="pp-btn" id="quranixPopupInstall">{{download}} ইনস্টল করুন</button>':'<button class="pp-btn" id="quranixPopupOpen">{{smartphone}} অ্যাপ খুলুন</button>')+'<div style="height:10px"></div><button class="pp-btn" id="quranixPopupAbout" type="button">{{info}} Quranix সম্পর্কে</button><div style="height:7px"></div><button class="pp-btn" id="quranixPopupSource" type="button">{{menu_book}} উৎস ও তথ্যসূত্র</button>';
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
    var homeButton=document.getElementById('navHome');
    var isHome=!!(mode==='quran' && homeButton && homeButton.classList.contains('on') &&
      !document.body.classList.contains('reader-active') && !(typeof reading !== 'undefined' && reading));
    return isHome || mode==='more';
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
      '<div class="qx-global-search-intro"><span class="ms" aria-hidden="true">travel_explore</span><div><b>সবকিছু এক জায়গায় খুঁজুন</b><small>কুরআন, দোয়া, হাদিস, শব্দার্থ ও Quranix-এর অন্যান্য বিষয়</small></div></div>' : '';

    box.innerHTML = head('{{search}} '+(isGlobalSearch?'গ্লোবাল সার্চ':'কুরআন সার্চ')) +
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
      inp.oninput=function(){ doWordSearch(inp.value.trim()); };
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
      else if(key==='donate' && typeof showToast==='function') showToast('সহযোগিতা পেজের তথ্য এখনো যুক্ত করা হয়নি');
      else if(typeof setMode==='function') setMode(key);
    }
  }

  function doWordSearch(word){
    const resEl = document.getElementById('ppWordResults'); if(!resEl) return;
    const statusEl = document.getElementById('ppWordStatus');
    if(!word){
      resEl.innerHTML=isGlobalSearchContext()
        ? '<div class="pp-empty">কুরআন, দোয়া, হাদিস, শব্দার্থ বা কোনো ফিচারের নাম লিখে খুঁজুন।</div>'
        : '<div class="pp-empty">সূরার নাম, আয়াতের শব্দ বা সংখ্যা লিখলে ফলাফল এখানে দেখাবে।</div>';
      if(statusEl) statusEl.textContent='শব্দ লিখলে সার্চের মিল এখানে দেখাবে।';
      return;
    }
    var lw=normalizeQuranSearch(word);
    var hre=buildHighlightRegex(word);
    var out='';
    // Direct jump: "2:255", "২ ২৫৫" or surah name + ayah ("বাকারা ২৫৫", "baqara 255")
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
    function getFs(){ try{ return parseInt(localStorage.getItem('fs'))||30; }catch(e){ return 30; } }
  function renderFontPopup(){
    var arFs=getFs(); var bnFs=(typeof appPrefs!=='undefined'&&appPrefs.bnFs)?appPrefs.bnFs:16;
    var uiPct=(appPrefs.uiSize==='lite'?125:(appPrefs.uiSize==='medium'?112:100));
    var curArName=(function(){ try{ var f=AR_FONTS.find(function(x){return x[0]===appPrefs.arFont;}); return f?f[1]:'Scheherazade New'; }catch(e){ return 'Scheherazade New'; } })();
    var curBnName=(function(){ try{ var f=BN_FONTS.find(function(x){return x[0]===appPrefs.bnFont;}); return f?f[1]:'Hind Siliguri'; }catch(e){ return 'Hind Siliguri'; } })();
    box.innerHTML=head('{{text_fields}} ফন্ট সেটিংস') +
      '<div class="set-sec">' +
        '<div class="set-row set-choice-row"><b class="set-label">অ্যাপের সাইজ</b><span class="set-choice-value"><small>'+uiPct+'%</small></span></div>' +
        '<div class="set-row"><span class="set-label">আরবি আকার</span><span class="set-choice-value"><small>'+arFs+'px</small><span class="ms" aria-hidden="true">text_fields</span></span><div class="set-stepper"><button type="button" id="ppArMinus" aria-label="আরবি আকার কমান">A−</button><button type="button" id="ppArPlus" aria-label="আরবি আকার বাড়ান">A+</button></div></div>' +
        '<div class="set-row"><span class="set-label">বাংলা আকার</span><span class="set-choice-value"><small>'+bnFs+'px</small></span><div class="set-stepper"><button type="button" id="ppBnMinus" aria-label="বাংলা আকার কমান">অ−</button><button type="button" id="ppBnPlus" aria-label="বাংলা আকার বাড়ান">অ+</button></div></div>' +
      '</div>' +
      '<div class="set-sec">' +
        '<button class="set-row set-choice-row" id="ppArFontRow" type="button" style="width:100%;text-align:left"><b class="set-label">আরবি ফন্ট</b><span class="set-choice-value"><small>'+curArName+'</small><span class="ms" aria-hidden="true">chevron_right</span></span></button>' +
        '<button class="set-row set-choice-row" id="ppBnFontRow" type="button" style="width:100%;text-align:left"><b class="set-label">বাংলা ফন্ট</b><span class="set-choice-value"><small>'+curBnName+'</small><span class="ms" aria-hidden="true">chevron_right</span></span></button>' +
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
  // ---- BACKUP / SOURCE ----
  function renderBackupPopup(){
    box.innerHTML=head('{{save}} ব্যাকআপ ও রিস্টোর') + '<button class="pp-btn" id="ppExport">{{share}} ব্যাকআপ ডাউনলোড</button><div style="height:8px"></div><button class="pp-btn" id="ppImport" style="background:var(--qx-card-bg);color:var(--qx-text-color);border:1px solid var(--qx-border)">{{download}} ব্যাকআপ রিস্টোর</button><input type="file" id="ppFile" accept=".json,application/json" style="display:none">';
    var backupNote=document.createElement('div');
    backupNote.className='pp-mini';
    backupNote.style.marginBottom='10px';
    backupNote.textContent='ব্যাকআপে বুকমার্ক, নোট, হিফজ, হাদিসের অগ্রগতি ও খতম প্ল্যান থাকবে। ডাউনলোড করা অডিও, অনুবাদ, তাফসির ও হাদিস প্যাকেজ ফাইল ব্যাকআপে থাকে না—অন্য ডিভাইসে এগুলো আবার ডাউনলোড করতে হবে।';
    box.insertBefore(backupNote, document.getElementById('ppExport'));
    document.getElementById('ppExport').onclick=function(){ if(typeof exportUserBackup==='function') exportUserBackup(); };
    document.getElementById('ppImport').onclick=function(){ document.getElementById('ppFile').click(); };
    document.getElementById('ppFile').onchange=function(e){ if(typeof importUserBackup==='function') importUserBackup(e.target.files[0], function(){ closePopup(); }); };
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
    box.innerHTML='<div style="text-align:center;padding:12px 4px 6px"><div style="width:58px;height:58px;margin:0 auto 10px;border-radius:50%;display:grid;place-items:center;background:var(--qx-main-soft);color:var(--qx-main-color);font-size:28px"><span class="ms" data-nosnippet>volunteer_activism</span></div><b>Quranix-এর উন্নয়নে সহযোগিতা করুন</b><p class="pp-mini" style="margin-top:7px">অ্যাপটির উন্নয়ন, রক্ষণাবেক্ষণ ও ভবিষ্যৎ কার্যক্রমে আপনার সহযোগিতা মূল্যবান।</p><p class="pp-mini" style="margin-top:8px">সহযোগিতার নির্দিষ্ট পদ্ধতি ও পেমেন্ট তথ্য এখনো যুক্ত করা হয়নি।</p></div>';
  }

  refreshMinis();
  // ---- Home Hero ----
  var origRenderQuranHome = window.renderQuranHome;
  function buildHero(){
    if(tab==='bm') return;
    var qv=qEl?qEl.value.trim():''; if(qv) return;
    const appEl = document.getElementById('app'); if(!appEl) return;
    appEl.querySelectorAll('.home-tiles,.home-browse-nav,.home-browse-heading,.home-section-title,.home-quick-actions,.qx-page-tools').forEach(function(el){el.remove();});
    var browse=document.createElement('section'); browse.className='home-browse-nav'+(tab==='home'?'':' is-sticky'); browse.setAttribute('role','group'); browse.setAttribute('aria-label','কুরআন ব্রাউজ করুন');
    var browseItems=[['all','সব সূরা'],['topic','বিষয়ভিত্তিক আয়াত'],['dict','শব্দার্থ'],['juz','পারা'],['Meccan','মাক্কী'],['Medinan','মাদানী']];
    browseItems.forEach(function(pair){
      var b=document.createElement('button'); b.type='button'; b.textContent=pair[1]; b.setAttribute('aria-pressed',tab===pair[0]?'true':'false');
      if(tab===pair[0]){b.className='on';b.setAttribute('aria-current','page');}
      b.onclick=function(){tab=pair[0];if(qEl)qEl.value='';if(typeof renderTabs==='function')renderTabs();if(typeof renderHome==='function')renderHome();window.scrollTo(0,0);};
      browse.appendChild(b);
    });
    if(tab!=='home'){ appEl.prepend(browse); return; }

    var lastNm='আল-ফাতিহা'; var lastMeta='এখনই কুরআন পড়া শুরু করুন'; var lastAction=function(){ openSurah(1); };
    try{
      if(typeof last!=='undefined' && last){
        var sn=(typeof surahs!=='undefined')?surahs.find(function(x){return x.number===last.n}):null;
        if(last.t==='s'){
          lastNm=sn?sn.englishName:'সূরা '+toBn(last.n);
          lastMeta=(sn&&sn.name?sn.name+' · ':'')+(last.y>0?'আগের সংরক্ষিত অবস্থান থেকে চালিয়ে যান':'এই সূরার শুরু থেকে পড়ুন');
          lastAction=function(){ openSurah(last.n, last.y); };
        } else { lastNm='পারা '+toBn(last.n); lastMeta=last.y>0?'আগের সংরক্ষিত অবস্থান থেকে চালিয়ে যান':'এই পারার শুরু থেকে পড়ুন'; lastAction=function(){ openJuz(last.n, last.y); }; }
      }
    }catch(e){}
    var cnt=0, tgt=10; try{ if(typeof goalData!=='undefined'){ if(goalData.date===todayStr()) cnt=goalData.readKeys?goalData.readKeys.length:0; tgt=goalData.target||10; } }catch(e){}

    var qTitle=document.createElement('div'); qTitle.className='home-section-title'; qTitle.textContent='শর্টকাট';
    var quick=document.createElement('div'); quick.className='home-quick-actions';
    var defs=[
      ['history','শেষ পড়া',lastNm,lastAction],
      ['today','আজকের পড়া',toBn(cnt)+'/'+toBn(tgt)+' আয়াত',function(){ openTodaySheet(); }],
      ['bookmark','সংরক্ষিত','বুকমার্ক ও ফেভারিট',function(){ setMode('saved'); }],
      ['tracker','ট্র্যাকার','দৈনিক অগ্রগতি',function(){ setMode('tracker'); }]
    ];
    var icons={history:'history',today:'event',bookmark:'bookmark',tracker:'bar_chart'};
    var homeView=qxPageView('home');
    quick.className+=' qx-vw-'+homeView;
    var qVis=qxPageArrange('home',defs.map(function(d){return {id:d[0],d:d};})).visible;
    qVis.forEach(function(o){ var d=o.d;
      var b=document.createElement('button'); b.type='button'; b.className='home-quick-btn';
      b.innerHTML=''+qxIco(icons[d[0]])+'<span class="home-quick-copy"><b>'+d[1]+'</b><small>'+d[2]+'</small></span><span class="ms home-quick-go" aria-hidden="true" data-nosnippet>chevron_right</span>';
      b.setAttribute('aria-label',d[1]+': '+d[2]); b.onclick=d[3]; quick.appendChild(b);
    });

    var cTitle=document.createElement('div'); cTitle.className='home-section-title'; cTitle.textContent='বিষয়ভিত্তিক বিভাগ';
    var row=document.createElement('div'); row.className='home-tiles home-category-grid';
    var navGo=function(m){ return function(){ if(m==='quran'){tab='all';if(typeof renderTabs==='function')renderTabs();setMode('quran');}else setMode(m); }; };
    var cats=[
      ['i_quran','কুরআন','সূরা ও পারা',navGo('quran')],
      ['i_hadith','হাদিস','হাদিস সংকলন',navGo('hadith')],
      ['i_mosque','নামাজ','সময় ও শিক্ষা',navGo('prayer')],
      ['i_ramadan','রমজান','রোজা ও আমল',function(){ setMode('ramadan'); }],
      ['i_kalima','কালিমা','ঈমানের ঘোষণা',function(){ setMode('kalima'); }],
      ['i_dua','দোয়া ও তাসবিহ','দোয়া ও যিকির',navGo('dua')]
    ];
    row.className+=' qx-vw-'+homeView;
    var cVis=qxPageArrange('home',cats.map(function(d){return {id:d[0],d:d};})).visible;
    cVis.forEach(function(o){ var d=o.d;
      var t=document.createElement('button'); t.type='button'; t.className='home-tile';
      t.setAttribute('aria-label',d[1]+': '+d[2]);
      t.innerHTML='<span class="t-ic">'+qxIco(d[0])+'</span><span class="tile-copy"><strong>'+d[1]+'</strong><small>'+d[2]+'</small></span><span class="ms home-quick-go" aria-hidden="true" data-nosnippet>chevron_right</span>';
      t.onclick=d[3]; row.appendChild(t);
    });
    var tools=qxPageTools('home',[
      {title:'শর্টকাট',items:defs.map(function(d){return {id:d[0],title:d[1],icon:icons[d[0]]};})},
      {title:'বিষয়ভিত্তিক বিভাগ',items:cats.map(function(d){return {id:d[0],title:d[1],icon:d[0]};})}
    ],function(){ buildHero(); });
    var nodes=[tools];
    if(qVis.length){ nodes.push(qTitle,quick); }
    if(cVis.length){ nodes.push(cTitle,row); }
    for(var ni=nodes.length-1;ni>=0;ni--) appEl.prepend(nodes[ni]);
  }
  if(origRenderQuranHome){ window.renderQuranHome=function(){ origRenderQuranHome(); buildHero(); }; setTimeout(function(){ if(typeof renderHome==='function') renderHome(); }, 100); }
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
// (continues in js/app-features.js, which loads right after this file)
