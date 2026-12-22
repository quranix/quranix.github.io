/* ===========================================================================
 * [KEYBOARD-ACCESSIBILITY] start - Keyboard nav, reduced-motion, screen-reader
 * =========================================================================== */
(function(){
  const reducedMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function isReducedMotion(){ return document.documentElement.hasAttribute("data-reduced-motion") || !!(reducedMotionQuery && reducedMotionQuery.matches); }
  function bind(){
    document.addEventListener("keydown", function(e){
      if(e.target && (/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target.tagName) || e.target.isContentEditable || (e.target.closest && e.target.closest("[contenteditable='true']")))) return;
      const readerActive = document.body.classList.contains("reader-active");
      if(readerActive){
        if(e.key==="ArrowLeft" || e.key==="ArrowRight"){
          const dir = e.key==="ArrowRight" ? 1 : -1;
          try{
            if(typeof currentPlaylist!=="undefined" && typeof currentPlayIdx!=="undefined" && currentPlaylist.length){
              const nxt = currentPlayIdx + dir;
              if(nxt>=0 && nxt < currentPlaylist.length && typeof playAyahAtIndex==="function"){
                e.preventDefault();
                playAyahAtIndex(nxt);
              }
            }
          }catch(err){}
        }
        if(e.key==="Escape"){
          try{ if(window.qxNavHistory && window.qxNavHistory.goBack) window.qxNavHistory.goBack(); }catch(err){}
        }
      }
      if(e.altKey && e.key==="ArrowLeft"){
        try{ if(window.qxNavHistory && window.qxNavHistory.goBack()){ e.preventDefault(); } }catch(err){}
      }
      if(e.key==="/" && !readerActive){
        const searchBtn = document.getElementById("headerSearchBtn") || document.getElementById("gridSearchBtn") || document.getElementById("searchBtn");
        if(searchBtn && !searchBtn.hidden){
          e.preventDefault();
          searchBtn.click();
        }
      }
    });
    function applyReducedMotion(){
      if(isReducedMotion()){
        document.documentElement.classList.add("qx-reduced-motion");
      } else {
        document.documentElement.classList.remove("qx-reduced-motion");
      }
    }
    applyReducedMotion();
    if(reducedMotionQuery){
      if(typeof reducedMotionQuery.addEventListener === "function"){
        reducedMotionQuery.addEventListener("change", applyReducedMotion);
      } else if(typeof reducedMotionQuery.addListener === "function"){
        reducedMotionQuery.addListener(applyReducedMotion);
      }
    }
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
  window.qxIsReducedMotion = isReducedMotion;
})();
/* [KEYBOARD-ACCESSIBILITY] end */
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