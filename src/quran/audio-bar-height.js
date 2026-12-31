/* [AUDIO-BAR-HEIGHT] start — stores the player bar height in --qx-audio-h so the last ayah is not hidden behind the bar.
   The auto-scroll and stop-on-manual-scroll logic lives in src/quran/ayah-audio.js. */
(function(){
  function bar(){ return document.getElementById('audioBar'); }
  function setBarH(){
    var b = bar();
    if (b) document.documentElement.style.setProperty('--qx-audio-h', b.offsetHeight + 'px');
  }
  if (window.ResizeObserver) {
    window.addEventListener('load', function(){
      var b = bar();
      if (b) new ResizeObserver(setBarH).observe(b);
      setBarH();
    });
  }
  window.addEventListener('resize', setBarH);
})();
/* [AUDIO-BAR-HEIGHT] end */
