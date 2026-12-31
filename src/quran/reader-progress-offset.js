/* [READER-PROGRESS-OFFSET] start — keeps the thin progress indicator aligned below the sticky header */
(function(){
  var header = document.querySelector('header');
  function setTop(){
    if(header) document.documentElement.style.setProperty('--qx-hdr-h', header.offsetHeight + 'px');
  }
  setTop();
  window.addEventListener('resize', setTop);
  window.addEventListener('load', setTop);
  if(window.ResizeObserver && header) new ResizeObserver(setTop).observe(header);
})();
/* [READER-PROGRESS-OFFSET] end */

