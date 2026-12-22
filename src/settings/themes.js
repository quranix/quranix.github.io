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