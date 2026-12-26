// [THEMES: presets + seasons] start
/* Theme list in one place. A theme without a season is always listed (Quranix, Shanti).
   A theme with a season is listed only during that period (Hijri dates follow the set location):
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
/* One Hijri date for the whole app. In Bangladesh: announced month starts (hijri-months.json),
   otherwise one day after Umm al-Qura. Elsewhere: Umm al-Qura. */
(function(){
  let fmt = null, saved = null;
  const cache = new Map();
  const add = (d,n) => new Date(d.getFullYear(), d.getMonth(), d.getDate()+n);
  const gap = (a,b) => Math.round((a-b)/86400000);
  function umm(d){
    const opt = { day:"numeric", month:"numeric", year:"numeric" };
    if(!fmt){
      try { fmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", opt); }
      catch(e){ fmt = new Intl.DateTimeFormat("en-u-ca-islamic", opt); }
    }
    const p = {}; fmt.formatToParts(d).forEach(x => { p[x.type] = x.value; });
    return { day:parseInt(p.day,10), month:parseInt(p.month,10), year:parseInt(p.year,10) };
  }
  const monthStart = d => add(d, 1 - umm(d).day);
  // Rough box around Bangladesh, from the set location.
  function inBangladesh(){
    let l;
    try { l = loc; } catch(e){ l = lsGet("loc", null); }
    return !l || (l.lat >= 20.5 && l.lat <= 26.7 && l.lng >= 88 && l.lng <= 92.7);
  }
  // A saved date is used only if it is near the calculated one (typo guard).
  function announced(key, near){
    if(!saved) saved = (lsGet("qxHijriMonths", null) || {}).BD || {};
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(saved[key] || "");
    if(!m) return null;
    const d = new Date(+m[1], +m[2]-1, +m[3]);
    return Math.abs(gap(d, near)) <= 2 ? d : null;
  }
  function bangladesh(day){
    const months = [];
    let m = monthStart(add(day,-45)), prev = null;
    for(let i=0;i<4;i++){
      const p = umm(m), guess = add(m,1);
      let start = announced(p.year + "-" + String(p.month).padStart(2,"0"), guess);
      const sure = !!start;
      if(!start){
        start = guess;
        // Keep the month before at 29 or 30 days.
        if(prev) start = add(prev, Math.min(30, Math.max(29, gap(guess,prev))));
      }
      months.push({ start, sure, month:p.month, year:p.year });
      prev = start;
      m = monthStart(add(m,31));
    }
    const x = months.filter(o => o.start <= day).pop();
    // Capped at 30 if the month before was not recorded.
    return x ? { day:Math.min(30, gap(day,x.start)+1), month:x.month, year:x.year, unconfirmed:!x.sure } : null;
  }
  window.qxHijri = function(date){
    try {
      const day = add(date,0), bd = inBangladesh(), key = (bd ? "b" : "s") + day.getTime();
      if(!cache.has(key)) cache.set(key, bd ? bangladesh(day) : umm(day));
      return cache.get(key);
    } catch(e) { return null; }
  };
  // Fetch announced dates when online; they stay saved for offline use.
  function sync(){
    if(!navigator.onLine) return;
    const cap = window.Capacitor, app = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
    const url = (app ? "https://quranix.github.io/" : "./") + "hijri-months.json";
    fetch(url, { cache:"no-store" }).then(r => r.ok ? r.json() : null).then(data => {
      if(!data || !data.BD || typeof data.BD !== "object") return;
      lsSet("qxHijriMonths", data);
      saved = null; cache.clear();
    }).catch(() => {});
  }
  window.addEventListener("load", sync);
  window.addEventListener("online", sync);
  document.addEventListener("visibilitychange", () => { if(!document.hidden) sync(); });
})();
/* "season-hijriYear" (for example ramadan-1448) while a season is active, otherwise null. Popups and the "New" tag use this key to run once a year. */
window.qxThemeSeasonKey = function(season){
  if(!season) return null;
  const now = new Date(), h = window.qxHijri(now);
  if(!h) return null;
  if(season === "ramadan") return h.month === 9 ? "ramadan-" + h.year : null;
  if(season === "qadr") return (h.month === 9 && h.day >= 21) ? "qadr-" + h.year : null;
  const w = season === "eid" ? {m:10, d:1, from:-3, to:7} : season === "adha" ? {m:12, d:10, from:-3, to:7} : null;
  if(!w) return null;
  for(let i = w.from; i <= w.to; i++){
    const x = window.qxHijri(new Date(now.getTime() + i * 86400000));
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