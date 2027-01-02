/* [LOGO-TAP-HOME] start */
// Logo + "Quranix" title tap -> the independent Home Dashboard.
(function(){
  function goHome(){
    try{
      if(qEl) qEl.value='';
      if(typeof setMode==='function') setMode('home');
      else if(typeof renderHome==='function'){ mode='home'; renderHome(); }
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
  if (mode === "appinfo") return renderAppInfo();
  if (mode === "donate") return (typeof window.qxRenderDonatePage === "function" ? window.qxRenderDonatePage() : renderHomeDashboard());
  if (mode === "settings") return renderSettingsPage();
  if (mode === "dict") return renderDictPage();
  if (mode === "library") return (typeof window.renderLibrary === "function" ? window.renderLibrary() : renderHomeDashboard());
  // [RAMZAN-30-ASOR-ROUTE] start
  if (mode === "ramzan30" && typeof window.qxRamzan30Render === "function") return window.qxRamzan30Render();
  // [RAMZAN-30-ASOR-ROUTE] end
  if (QX_SECTIONS[mode]) return renderSection(mode);
  renderQuranHome();
}
// [ROUTER: renderHome (mode -> page)] end
// [NAV: setMode / nav highlight / showOther] start


/* --- Prayer times, tasbih, dua --- */
function qxNavHighlight(m){
  document.body.classList.toggle("quran-mode", m === "quran");
  const isHome = m === "home";
  const homeButton = document.getElementById("navHome");
  if (homeButton) {
    homeButton.classList.toggle("on", isHome);
    if (isHome) homeButton.setAttribute("aria-current", "page");
    else homeButton.removeAttribute("aria-current");
  }

  const moreModes = ["asma","dict","zakat","hajj","books","ramadan","kalima","khatam","tracker","saved","hadith","hijri","ramzan30"];
  const isMorePage = moreModes.indexOf(m) !== -1 ||
    (typeof QX_SECTIONS !== "undefined" && !!QX_SECTIONS[m]);
  document.querySelectorAll("#nav button[data-m]").forEach(function(button){
    const active = button.dataset.m === m ||
      (m === "tasbih" && button.dataset.m === "dua") ||
      (isMorePage && button.dataset.m === "more");
    button.classList.toggle("on", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
}
function setMode(m){
  document.body.classList.remove("bars-hidden");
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
  if (mode === "home") return "Quranix";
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
  if (mode === "more") return clean || "লাইব্রেরি";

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
  document.body.classList.remove("bars-hidden");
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
  document.body.classList.toggle("qx-wide", title === "হোম" || title === "লাইব্রেরি" || title === "সংগ্রহ");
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

// [BARS-AUTO-HIDE on scroll] start
(function(){
  var lastY=window.scrollY, ticking=false;
  window.addEventListener('scroll',function(){
    if(ticking) return; ticking=true;
    requestAnimationFrame(function(){
      var y=window.scrollY, d=y-lastY;
      const dd = document.getElementById('gridDropdown'), ov=document.getElementById('gridPopupOverlay');
      var busy=(dd&&dd.classList.contains('open'))||(ov&&ov.classList.contains('open'))||document.querySelector('.modal-overlay,.sheet-ov');
      // Hadith uses tap-to-toggle; scrolling must not override its state.
      var hadithReading=mode==='hadith'&&!!document.querySelector('#app .hadith-card');
      if(hadithReading){ lastY=y; ticking=false; return; }
      // Scroll hides controls only while reading Quran, Tafsir, or Khatam.
      var reading=document.body.matches('.reader-active,.qx-tfp-on')||!!document.querySelector('#app .qx-kh-page');
      if(busy||!reading||y<60){ document.body.classList.remove('bars-hidden'); lastY=y; }
      else if(d>8){ document.body.classList.add('bars-hidden'); lastY=y; }
      else if(d<-8){ document.body.classList.remove('bars-hidden'); lastY=y; }
      ticking=false;
    });
  },{passive:true});
})();
document.addEventListener('click',function(event){
  if(mode!=='hadith') return;
  var app=document.getElementById('app');
  if(!app||!app.contains(event.target)||!app.querySelector('.hadith-card')) return;
  if(event.target.closest('button,a,input,select,textarea,[role="button"],label')) return;
  if(document.querySelector('.modal-overlay,.sheet-ov,.qx-picker-overlay')) return;
  document.body.classList.toggle('bars-hidden');
});
// [BARS-AUTO-HIDE on scroll] end

/* [APP-SETTINGS] end */
