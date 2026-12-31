/* [THEME-FIRST-PAINT] start — saved app and color themes are applied before the stylesheet's first paint */
(function(){
  var root = document.documentElement;
  try {
    var savedTheme = localStorage.getItem("theme");
    try { savedTheme = JSON.parse(savedTheme); } catch(e) {}
    if(savedTheme !== "light" && savedTheme !== "dark" && savedTheme !== "system") savedTheme = "system";
    var systemDark = false;
    try { systemDark = !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches); } catch(e) {}
    root.setAttribute("data-theme", savedTheme === "system" ? (systemDark ? "dark" : "light") : savedTheme);
  } catch(e) {
    var fallbackDark = false;
    try { fallbackDark = !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches); } catch(e) {}
    root.setAttribute("data-theme", fallbackDark ? "dark" : "light");
  }
  try {
    var raw = localStorage.getItem("qx_theme_config");
    var saved = raw ? JSON.parse(raw) : null;
    if(saved && saved.id) {
      var colors = saved.colors || {};
      var colorKeys = ["--qx-home-bg","--qx-home-card-bg","--qx-home-accent","--qx-home-accent-dark","--qx-home-text"];
      root.dataset.qxTheme = saved.id;
      root.dataset.homeTheme = saved.id;
      if(saved.flat === true) root.dataset.qxFlat = "true";
      else delete root.dataset.qxFlat;
      colorKeys.forEach(function(key){
        if(colors[key]) root.style.setProperty(key, colors[key]);
        else root.style.removeProperty(key);
      });
      var imagePath = saved.illust ? (saved.illust.startsWith("http") ? saved.illust : new URL(saved.illust.replace(/^\//, ""), document.baseURI).href) : "";
      if(imagePath) root.style.setProperty("--qx-outer-bg", colors["--qx-home-bg"] || "#E5E7EB");
      else root.style.removeProperty("--qx-outer-bg");
      root.style.setProperty("--qx-theme-image", imagePath ? "url('" + imagePath + "')" : "none");
      root.style.setProperty("--qx-theme-overlay", imagePath ? "rgba(255,255,255,.08)" : "transparent");
    }
  } catch(e) {}
  var removeBoot = function(){ root.classList.remove("qx-booting"); };
  var finishBoot = function(){
    requestAnimationFrame(function(){
      requestAnimationFrame(removeBoot);
    });
  };
  setTimeout(removeBoot, 4000);
  if (document.readyState === "complete") finishBoot();
  else window.addEventListener("load", finishBoot, { once: true });
})();
