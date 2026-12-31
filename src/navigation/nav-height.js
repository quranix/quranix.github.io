/* [NAV-HEIGHT] start — stores the real footer height in --qx-nav-h (0 when nav is a side rail) so the player page sits in the right place */
(function(){
  function setNavH(){
    var n = document.querySelector('nav');
    if (n) document.documentElement.style.setProperty('--qx-nav-h', (n.offsetWidth < n.offsetHeight ? 0 : n.offsetHeight) + 'px');
  }
  setNavH();
  window.addEventListener('load', setNavH);
  window.addEventListener('resize', setNavH);
  window.addEventListener('orientationchange', setNavH);
})();
/* [NAV-HEIGHT] end */
