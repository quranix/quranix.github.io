// [GLOBAL-SCROLLBAR] start
// WHAT IT IS: Adds .qx-scrolling to whichever element is scrolling, so
// src/styles/scrollbar.css can make its scrollbar slightly thicker and
// darker while scrolling. Class is removed 700ms after scrolling stops.
// LOAD ORDER: Independent, no dependencies. Loaded from index.html.
// EDIT RULES: Keep the listener passive and capture phase, so nested
// scroll areas (sheets, lists, mushaf side list) are covered too.
(function () {
  var timers = new WeakMap();
  document.addEventListener("scroll", function (event) {
    var el = event.target;
    if (el === document) el = document.documentElement;
    if (!el || !el.classList) return;
    el.classList.add("qx-scrolling");
    clearTimeout(timers.get(el));
    timers.set(el, setTimeout(function () {
      el.classList.remove("qx-scrolling");
    }, 700));
  }, { capture: true, passive: true });
})();
// [GLOBAL-SCROLLBAR] end
