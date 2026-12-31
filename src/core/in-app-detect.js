/* [IN-APP-DETECT] start — isInApp() is true inside an installed PWA, Capacitor or TWA, and false in a normal browser tab */
(function(){
  function mm(q){ try { return !!(window.matchMedia && window.matchMedia(q).matches); } catch(e){ return false; } }
  window.isInApp = function(){
    try {
      if (mm('(display-mode: standalone)') || mm('(display-mode: fullscreen)') || mm('(display-mode: minimal-ui)') || mm('(display-mode: window-controls-overlay)')) return true;
      if (window.navigator.standalone === true) return true;
      if (window.Capacitor && (typeof window.Capacitor.isNativePlatform !== 'function' || window.Capacitor.isNativePlatform())) return true;
      if (typeof document.referrer === 'string' && document.referrer.indexOf('android-app://') === 0) return true;
      if (/; wv\)/.test(navigator.userAgent || '')) return true;
    } catch(e){}
    return false;
  };
  if (window.isInApp()) {
    document.documentElement.classList.add('in-app');
    try { localStorage.setItem('quranix_installed', '1'); } catch(e){}
  }
})();
/* [IN-APP-DETECT] end */
