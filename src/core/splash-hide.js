/* [SPLASH-HIDE] start */
(function(){
  var hidden = false;
  function hideSplash(){
    if(hidden) return;
    hidden = true;
    var s = document.getElementById('qxSplash');
    if(s){ s.style.opacity='0'; setTimeout(function(){ s.remove(); }, 400); }
  }
  window.addEventListener('load', function(){ setTimeout(hideSplash, 800); });
  /* Even if the load event stalls, the splash never stays longer than 6 seconds. */
  setTimeout(hideSplash, 6000);
})();
/* [SPLASH-HIDE] end */
