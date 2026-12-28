// [GESTURES: swipe, pull-to-refresh, long-press] start
/* ===== Gesture system =====
   To add a gesture: 1) add an entry to the QX_GESTURES list, 2) write its handler below and check qxGestureOn("id") at the start.
   The on/off switch appears automatically in the "Gestures" part of the customization menu. */
/* The Material Symbols icons in the gesture section come from the local material-symbols-rounded-w300.woff2 font;
   the animation is a custom SVG of three overlapping circles. */
const QX_ICON_PATHS = {
  animation: '<circle cx="6" cy="12" r="6" fill-opacity=".3"/><circle cx="12" cy="12" r="6" fill-opacity=".6"/><circle cx="18" cy="12" r="6"/>'
};
function qxSetIco(name){
  const el = mk("span", "set-ico"); el.setAttribute("aria-hidden", "true");
  if (QX_ICON_PATHS[name]) el.innerHTML = '<svg class="ms-svg-fill" viewBox="0 0 24 24" aria-hidden="true">' + QX_ICON_PATHS[name] + '</svg>';
  else el.textContent = "{{" + name + "}}";
  return el;
}
const QX_GESTURES = [
  { id: "swipe",    icon: "swipe", label: "সোয়াইপ বাঁ/ডান",   hint: "পেজ বা ট্যাব বদলাতে বাঁয়ে বা ডানে সোয়াইপ করুন" },
  { id: "dbl",      icon: "touch_double",  label: "ডাবল ট্যাপ",        hint: "আয়াতে ডাবল ট্যাপ করে সংরক্ষণ করুন" },
  { id: "long",     icon: "touch_long", label: "লং প্রেস",           hint: "আয়াত চেপে ধরে অতিরিক্ত অপশন খুলুন" },
  { id: "ptr",      icon: "progress_activity",    label: "টেনে রিফ্রেশ",       hint: "পেজের একদম ওপরে থেকে নিচে টেনে রিফ্রেশ করুন" },
  { id: "homeEdit", icon: "home",       label: "হোমে লং প্রেস",      hint: "হোম বা লাইব্রেরি পেজে চেপে ধরে সাজানোর অপশন খুলুন" },
  { id: "popup",    icon: "close",      label: "পপআপ সোয়াইপে বন্ধ",   hint: "পপআপ বা ডায়ালগ ওপর, নিচ, বাঁ বা ডানে সোয়াইপ করে বন্ধ করুন" }
];
function qxGestureCfg(){
  try{ return JSON.parse(localStorage.getItem("qxGestures") || "{}") || {}; }catch(e){ return {}; }
}
function qxGestureOn(id){ return qxGestureCfg()[id] !== false; }
function qxGestureApply(){ document.body.classList.toggle("qx-g-ptr", qxGestureOn("ptr")); }
function qxGestureSet(id, on){
  const c = qxGestureCfg(); c[id] = !!on;
  try{ localStorage.setItem("qxGestures", JSON.stringify(c)); }catch(e){}
  qxGestureApply();
}
qxGestureApply();

/* A normal refresh only opens the cached app; updates are downloaded separately with the user's consent. */
function qxRefreshNow(){
  window.location.reload();
}

/* On the Quran reading page, open the next/previous surah or juz. dir: +1 next, -1 previous */
function qxReaderStep(dir){
  if (window.qxTopicOpen) return false;
  const r = (typeof reading !== "undefined" && reading) ? reading : {};
  let t = r.t || r.type || null;
  let n = Number(r.n != null ? r.n : (r.number != null ? r.number : r.id));
  if (!t || !isFinite(n)) {
    const set = new Set(Array.from(document.querySelectorAll(".ayah .ar[data-surah]")).map(el => el.dataset.surah));
    if (set.size === 1) { t = "s"; n = Number(Array.from(set)[0]); }
  }
  if (!isFinite(n) || n < 1) return false;
  if (t && ["s", "surah", "j", "juz"].indexOf(t) < 0) return false;
  const juz = t === "j" || t === "juz";
  const m = n + dir, max = juz ? 30 : 114;
  if (m < 1 || m > max) {
    if (typeof showToast === "function") showToast(dir > 0 ? (juz ? "এটাই শেষ পারা" : "এটাই শেষ সূরা") : (juz ? "এটাই প্রথম পারা" : "এটাই প্রথম সূরা"));
    return true;
  }
  try{ if (typeof saveScroll === "function") saveScroll(); }catch(e){}
  window.scrollTo(0, 0);
  if (juz) openJuz(m, 0); else openSurah(m, 0);
  return true;
}

/* Swipe: 1) on the Quran reading page, next/previous surah; 2) on top-level pages, switch the bottom tab.
   On other inner pages it goes back as before (installed app only). Disabled on inputs, sliders and horizontally scrolling areas. */
(function(){
  const standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true || !!window.Capacitor;
  const MIN_DX = 80, MAX_MS = 600;
  let sx = 0, sy = 0, st = 0, track = false;
  function blocked(el){
    for (; el && el !== document.body; el = el.parentElement) {
      const tag = el.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "AUDIO") return true;
      if (el.hasAttribute && el.hasAttribute("data-no-swipe")) return true;
      if (el.scrollWidth > el.clientWidth + 4 && /(auto|scroll)/.test(getComputedStyle(el).overflowX)) return true;
    }
    return false;
  }
  function swipeNav(dx){
    if (!qxGestureOn("swipe")) return false;
    if (qxNav.ovPushed > 0 || document.querySelector(qxNav.overlaySelector)) return false;
    const dir = dx < 0 ? 1 : -1;               // Swipe left = next, right = previous
    const inReader = document.body.classList.contains("reader-active") && typeof reading !== "undefined" && reading;
    if (inReader) return qxReaderStep(dir);
    if ((typeof reading !== "undefined" && reading) || window.qxTopicOpen || window.qxNamazChapter || document.querySelector(".qx-dict-detail")) return false;

    // Within the Quran list/topics/juz tabs, move to the next or previous tab of the same menu.
    if (mode === "quran" && tab !== "home") {
      const tabs = TABS.filter(([key]) => QX_QURAN_LIST_TABS.indexOf(key) >= 0);
      const curTab = tabs.findIndex(([key]) => key === tab);
      if (curTab >= 0) {
        const nextTab = tabs[curTab + dir];
        if (nextTab) {
          if(typeof qxNavigateQuranTab==="function") qxNavigateQuranTab(nextTab[0]);
          else { tab=nextTab[0]; qEl.value=""; renderTabs(); renderHome(); }
          window.scrollTo(0,0);
        }
      }
      return true;                              // The footer does not change on the first/last tab of the Quran menu
    }

    // Prayer sub-tabs stay inside the same prayer menu.
    if (mode === "prayer") {
      const prayerTabs = ["learn", "times", "alerts"];
      const curPrayerTab = prayerTabs.indexOf(prayerSubTab);
      if (curPrayerTab >= 0) {
        const nextPrayerTab = prayerTabs[curPrayerTab + dir];
        if (nextPrayerTab) {
          prayerSubTab = nextPrayerTab;
          renderPrayer();
          window.scrollTo(0, 0);
        }
      }
      return true;
    }

    // Dua and Tasbih are two sub-tabs of the same footer menu.
    if (mode === "dua" || mode === "tasbih") {
      const duaModes = ["dua", "tasbih"];
      const curDuaMode = duaModes.indexOf(mode);
      const nextDuaMode = duaModes[curDuaMode + dir];
      if (nextDuaMode) setMode(nextDuaMode);
      return true;
    }

    // My Space sub-pages move in the same order; swipeBack does not trigger at the ends.
    const moreModes = ["hajj", "zakat", "books", "saved", "tracker", "dict", "asma"];
    const moreIndex = moreModes.indexOf(mode);
    if (moreIndex >= 0) {
      const nextMode = moreModes[moreIndex + dir];
      if (nextMode) setMode(nextMode);
      return true;
    }

    const btns = Array.prototype.filter.call(document.querySelectorAll("#nav button"), b => b.offsetParent !== null);
    const cur = btns.findIndex(b => b.classList.contains("on"));
    if (cur < 0) return true;
    const isRoot = btns[cur].id === "navHome"
      ? (mode === "quran" && TABS.some(function(pair){ return pair[0] === tab; }))
      : btns[cur].dataset.m === mode;
    if (!isRoot) return true;                   // The footer and history do not change on unknown or other sub-pages
    const nb = btns[cur + dir];
    if (nb) nb.click();
    return true;                                // Existing navigation stays on root footer pages
  }
  document.addEventListener("touchstart", function(e){
    track = e.touches.length === 1 && window.innerWidth < 900 && !blocked(e.target) && !(e.target.closest && e.target.closest(qxNav.overlaySelector));
    if (!track) return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now();
  }, { passive: true });
  document.addEventListener("touchend", function(e){
    if (!track) return;
    track = false;
    const t = e.changedTouches[0];
    const dx = t.clientX - sx, dy = t.clientY - sy;
    if (Date.now() - st > MAX_MS || Math.abs(dx) < MIN_DX || Math.abs(dy) > Math.abs(dx) * 0.5) return;
    const sel = window.getSelection && window.getSelection();
    if (sel && String(sel).length) return;
    if (swipeNav(dx)) return;
    if (standalone) qxNav.swipeBack();
  }, { passive: true });
})();

/* Pull to refresh: when at the very top of a page, pulling down and releasing refreshes the current page (not on the Quran reading page or in popups) */
(function(){
  const TRIGGER = 60, MAXPULL = 100;
  let sy = 0, sx = 0, pulling = false, dist = 0, busy = false, ind = null;
  function indicator(){
    if (ind) return ind;
    ind = document.createElement("div"); ind.className = "qx-ptr"; ind.setAttribute("aria-hidden", "true");
    ind.innerHTML = '<span class="ms" data-nosnippet>progress_activity</span>';
    document.body.appendChild(ind);
    return ind;
  }
  function eligible(e){
    if (!qxGestureOn("ptr") || busy || e.touches.length !== 1) return false;
    if ((window.scrollY || document.documentElement.scrollTop) > 0) return false;
    if (document.body.classList.contains("reader-active") || (typeof reading !== "undefined" && reading)) return false;
    if (document.body.classList.contains("qx-modal-open")) return false; // page is scroll-locked by a popup
    if (qxNav.ovPushed > 0 || document.querySelector(qxNav.overlaySelector)) return false;
    const dd = document.getElementById("gridDropdown"); if (dd && dd.classList.contains("open")) return false;
    for (let el = e.target; el && el !== document.body; el = el.parentElement) {
      const tag = el.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "AUDIO") return false;
      if (el.hasAttribute && el.hasAttribute("data-no-swipe")) return false;
      if (el.scrollHeight > el.clientHeight + 4 && el.scrollTop > 0 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) return false;
    }
    return true;
  }
  function reset(){
    pulling = false; dist = 0;
    if (ind) { ind.classList.add("snap"); ind.style.opacity = "0"; ind.style.transform = ""; }
  }
  document.addEventListener("touchstart", function(e){
    pulling = eligible(e);
    if (!pulling) return;
    sy = e.touches[0].clientY; sx = e.touches[0].clientX; dist = 0;
    if (ind) ind.classList.remove("snap");
  }, { passive: true });
  document.addEventListener("touchmove", function(e){
    if (!pulling) return;
    const t = e.touches[0], dy = t.clientY - sy, dx = t.clientX - sx;
    if (dy <= 0 || Math.abs(dx) > dy || (window.scrollY || 0) > 0) { if (dist > 0) reset(); else pulling = false; return; }
    if (e.cancelable) e.preventDefault();
    dist = Math.min(MAXPULL, dy * 0.6);
    const el = indicator();
    el.classList.remove("snap", "spin");
    el.style.opacity = String(Math.min(1, dist / 40));
    el.style.transform = "translateY(" + (-60 + dist * 1.3) + "px)";
    el.firstChild.style.transform = "rotate(" + Math.min(180, dist / TRIGGER * 180) + "deg)";
  }, { passive: false });
  function end(){
    if (!pulling) return;
    const fire = dist >= TRIGGER;
    pulling = false;
    if (!fire) { reset(); return; }
    busy = true;
    const el = indicator();
    el.classList.add("snap", "spin"); el.style.transform = "translateY(18px)"; el.style.opacity = "1";
    try{ if (navigator.vibrate) navigator.vibrate(12); }catch(e){}
    qxRefreshNow().catch(function(){ window.location.reload(); });
  }
  document.addEventListener("touchend", end, { passive: true });
  document.addEventListener("touchcancel", function(){ if (pulling) reset(); }, { passive: true });
})();

/* Double tap (save ayah), long press (ayah ⋯ menu), and long press on Home/My Space pages (customize dashboard) */
(function(){
  const LONG_MS = 550, EDIT_MS = 650, TOL = 10, DBL_MS = 320;
  let timer = null, px = 0, py = 0, fired = 0;
  let lastClick = { t: 0, x: 0, y: 0, card: null };
  const SKIP = "button, a, input, textarea, select, audio, label, .ww-word, .ayah-menu, [data-no-gesture]";
  function cancel(){ if (timer) { clearTimeout(timer); timer = null; } }
  function clearSel(){ try{ const sel = window.getSelection && window.getSelection(); if (sel && sel.removeAllRanges) sel.removeAllRanges(); }catch(e){} }
  function buzz(){ try{ if (navigator.vibrate) navigator.vibrate(15); }catch(e){} }

  document.addEventListener("pointerdown", function(e){
    cancel();
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const t = e.target; if (!t || !t.closest) return;
    px = e.clientX; py = e.clientY;
    const card = t.closest(".ayah");
    if (card) {
      if (!qxGestureOn("long") || t.closest(SKIP)) return;
      timer = setTimeout(function(){
        timer = null;
        const more = card.querySelector(".ayah-actions > .more-btn");
        if (!more) return;
        // Click first: the click blocker below would swallow it once "fired" is set.
        buzz(); clearSel(); more.click(); fired = Date.now();
      }, LONG_MS);
      return;
    }
    const appEl = document.getElementById("app");
    if (!appEl || !appEl.contains(t) || !qxGestureOn("homeEdit")) return;
    if (t.closest("input, textarea, select, audio, [data-no-gesture]")) return;
    const ctx = window.qxPageEditCtx;
    if (!ctx || !appEl.querySelector(".qx-page-tools")) return;
    if (qxNav.ovPushed > 0 || document.querySelector(qxNav.overlaySelector)) return;
    timer = setTimeout(function(){
      timer = null; fired = Date.now(); buzz(); clearSel();
      qxOpenCardSheet(ctx.page, ctx.groups, ctx.onChange);
    }, EDIT_MS);
  }, true);
  document.addEventListener("pointermove", function(e){
    if (timer && (Math.abs(e.clientX - px) > TOL || Math.abs(e.clientY - py) > TOL)) cancel();
  }, true);
  ["pointerup", "pointercancel", "scroll"].forEach(function(ev){ document.addEventListener(ev, cancel, true); });

  /* Suppress the click and context menu that follow a long press */
  document.addEventListener("click", function(e){
    if (fired && Date.now() - fired < 500) { e.preventDefault(); e.stopPropagation(); fired = 0; lastClick.t = 0; }
  }, true);
  document.addEventListener("contextmenu", function(e){
    if (fired && Date.now() - fired < 1200) e.preventDefault();
  }, true);

  /* Double tap: both a mouse double-click and a touch double-tap are caught here */
  document.addEventListener("click", function(e){
    if (!qxGestureOn("dbl")) return;
    const t = e.target; if (!t || !t.closest || t.closest(SKIP)) return;
    const card = t.closest(".ayah"); if (!card) { lastClick.t = 0; return; }
    const now = Date.now();
    const same = lastClick.card === card && now - lastClick.t < DBL_MS && Math.abs(e.clientX - lastClick.x) < 30 && Math.abs(e.clientY - lastClick.y) < 30;
    if (!same) { lastClick = { t: now, x: e.clientX, y: e.clientY, card: card }; return; }
    lastClick.t = 0;
    const star = card.querySelector(".ayah-actions > .star");
    if (!star) return;
    clearSel(); star.click();
    card.classList.remove("qx-dbl-pulse"); void card.offsetWidth; card.classList.add("qx-dbl-pulse");
  });
})();
// [POPUP-SWIPE-DISMISS] start
/* Every popup gets a 64x48px hit area for the center top/bottom handle.
   The empty part of the header can also be dragged up and down; a drag cannot start from buttons, inputs or links.
   Horizontal drag is disabled. */
(function(){
  const LOCK = 10, MIN_DIST = 80, FRAC = 0.28, FLING = 0.6;
  const selector = qxNav.overlaySelector + ", .qx-picker-overlay, .qx-district-sheet-ov";
  let g = null;

  function overlays(){ return document.querySelectorAll(selector); }
  function isOpen(ov){
    return ov.isConnected && ov.matches(selector) && getComputedStyle(ov).display !== "none";
  }
  function panelOf(ov){
    if (ov.id === "gridPopupOverlay") return document.getElementById("gridPopupBox");
    return ov.firstElementChild;
  }
  function edgeOf(ov, panel){
    const r = panel.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;
    const cs = getComputedStyle(ov);
    const near = 34;
    if (r.bottom >= vh - near || cs.alignItems === "flex-end") return "bottom";
    if (r.top <= near || cs.alignItems === "flex-start") return "top";
    if (r.right >= vw - near || cs.justifyContent === "flex-end") return "right";
    if (r.left <= near || cs.justifyContent === "flex-start") return "left";
    return "bottom";
  }
  function hasBottomDismissAction(panel){
    const panelRect = panel.getBoundingClientRect();
    const controls = panel.querySelectorAll('button,[role="button"],input[type="button"],input[type="submit"]');
    const dismissLabel = /(বন্ধ|বাতিল|cancel|close|dismiss|সম্পন্ন|done)/i;
    for (const control of controls) {
      const label = [
        control.getAttribute("aria-label") || "",
        control.getAttribute("title") || "",
        control.innerText || control.textContent || "",
        control.value || ""
      ].join(" ").trim();
      if (!dismissLabel.test(label)) continue;
      const rect = control.getBoundingClientRect();
      if (rect.width && rect.height && rect.bottom >= panelRect.bottom - Math.max(64, rect.height + 12)) return true;
    }
    return false;
  }
  function addHandle(ov){
    // The Mushaf overlay is a full screen, not a sheet; its settings sheet has its own grabber.
    if (!isOpen(ov) || ov.classList.contains("qx-mushaf-overlay")) return;
    const panel = panelOf(ov);
    if (!panel) return;
    let handle = panel.querySelector(":scope > [data-qx-popup-swipe-handle]");
    if (!handle && ov.classList.contains("qx-picker-overlay")) {
      handle = panel.querySelector(".qx-picker-handle");
      if (handle) {
        handle.setAttribute("data-qx-popup-swipe-handle", "");
        panel.insertBefore(handle, panel.firstChild);
      }
    }
    const anchorEdge = edgeOf(ov, panel);
    const swipeEdge = anchorEdge === "top" ? "top" : "bottom";
    const placeAtBottom = anchorEdge === "top" && !hasBottomDismissAction(panel);
    if (!handle) {
      handle = document.createElement("span");
      handle.setAttribute("data-qx-popup-swipe-handle", "");
      handle.setAttribute("aria-hidden", "true");
      panel.insertBefore(handle, panel.firstChild);
    }
    handle.dataset.qxSwipeEdge = swipeEdge;
    handle.style.position = "absolute";
    handle.style.zIndex = "20";
    handle.style.display = "block";
    handle.style.boxSizing = "border-box";
    handle.style.width = "64px";
    handle.style.height = "48px";
    handle.style.left = "50%";
    handle.style.right = "auto";
    handle.style.top = placeAtBottom ? "auto" : "0";
    handle.style.bottom = placeAtBottom ? "0" : "auto";
    handle.style.transform = "translateX(-50%)";
    handle.style.padding = "0";
    handle.style.margin = "0";
    handle.style.border = "0";
    handle.style.borderRadius = "0";
    handle.style.background = "transparent";
    handle.style.opacity = "1";
    handle.style.cursor = "grab";
    handle.style.touchAction = "none";
    let mark = handle.querySelector(":scope > .qx-popup-swipe-mark");
    if (!mark) {
      mark = document.createElement("span");
      mark.className = "qx-popup-swipe-mark";
      handle.appendChild(mark);
    }
    Object.assign(mark.style, {
      position: "absolute", display: "block", width: "36px", height: "4px",
      left: "50%", top: placeAtBottom ? "auto" : "8px", bottom: placeAtBottom ? "8px" : "auto",
      transform: "translateX(-50%)",
      borderRadius: "999px",
      background: "var(--qx-border, var(--qx-meta-color, currentColor))",
      opacity: ".85", pointerEvents: "none"
    });
    const header = panel.querySelector(":scope > .sheet-head, :scope > .qx-picker-heading, :scope > .qx-mushaf-sheet-head, :scope > .qx-district-sheet-head, :scope > .modal-header, :scope > .qx-modal-head, :scope > [data-qx-popup-header]");
    if (header) {
      header.setAttribute("data-qx-popup-swipe-header", "");
      if (getComputedStyle(header).position === "static") header.style.position = "relative";
      header.style.touchAction = "none";
    }
    if (getComputedStyle(panel).position === "static") panel.style.position = "relative";
  }
  function syncHandles(){
    overlays().forEach(function(ov){
      if (isOpen(ov)) addHandle(ov);
    });
  }
  function move(s, off){
    s.panel.style.translate = s.axis === "y" ? "0 " + off + "px" : off + "px 0";
  }
  function clean(s){
    s.panel.style.removeProperty("translate");
    s.panel.style.removeProperty("will-change");
    s.panel.style.transition = s.o.pt;
    s.ov.style.transition = s.o.ot;
    s.ov.style.opacity = s.o.oo;
    if (s.handle && s.handle.isConnected) s.handle.style.cursor = "grab";
  }
  function snap(s){
    s.panel.style.transition = "translate .18s ease-out";
    s.ov.style.transition = "opacity .18s ease-out";
    move(s, 0);
    s.ov.style.opacity = s.o.oo || "1";
    setTimeout(function(){ clean(s); }, 200);
  }
  function dismiss(s){
    s.panel.style.transition = "translate .2s ease-in";
    s.ov.style.transition = "opacity .2s ease-in";
    move(s, s.sign * (s.axis === "y" ? window.innerHeight : window.innerWidth));
    s.ov.style.opacity = "0";
    setTimeout(function(){
      s.ov.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      setTimeout(function(){
        if (isOpen(s.ov)) snap(s);
        else clean(s);
      }, 250);
    }, 200);
  }
  function finish(cancelled){
    const s = g; g = null;
    if (!s) return;
    if (Date.now() - s.lastT > 120) s.vel = 0;
    const size = s.axis === "y" ? s.panel.offsetHeight : s.panel.offsetWidth;
    const far = s.dist > Math.max(MIN_DIST, size * FRAC);
    const fast = s.vel > FLING && s.dist > 24;
    if (!cancelled && (far || fast)) dismiss(s); else snap(s);
  }
  function start(e){
    g = null;
    if (!qxGestureOn("popup") || e.button !== 0) return;
    const target = e.target && e.target.closest ? e.target.closest("[data-qx-popup-swipe-header], [data-qx-popup-swipe-handle]") : null;
    if (!target) return;
    if (e.target.closest("button,a,input,select,textarea,[role='button'],[contenteditable='true'],[data-no-swipe]")) return;
    const ov = target.closest(selector);
    if (!ov || !isOpen(ov)) return;
    const all = Array.from(overlays()).filter(isOpen);
    if (all[all.length - 1] !== ov) return;
    const panel = panelOf(ov);
    if (!panel) return;
    const handle = target;
    const edge = target.dataset.qxSwipeEdge || (edgeOf(ov, panel) === "top" ? "top" : "bottom");
    const axis = "y";
    const sign = edge === "bottom" ? 1 : -1;
    g = {
      ov: ov, panel: panel, handle: handle, axis: axis, sign: sign,
      x: e.clientX, y: e.clientY, dist: 0, lastD: 0,
      lastT: Date.now(), vel: 0,
      o: { pt: panel.style.transition, ot: ov.style.transition, oo: ov.style.opacity }
    };
    handle.style.cursor = "grabbing";
    panel.style.transition = "none";
    ov.style.transition = "none";
    panel.style.willChange = "translate";
    if (handle.setPointerCapture) {
      try { handle.setPointerCapture(e.pointerId); } catch(err){}
    }
    if (e.cancelable) e.preventDefault();
  }
  document.addEventListener("pointerdown", start, { passive: false });
  document.addEventListener("pointermove", function(e){
    if (!g || g.touch || e.pointerId !== undefined && g.handle.hasPointerCapture && !g.handle.hasPointerCapture(e.pointerId)) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    const raw = (g.axis === "y" ? dy : dx) * g.sign;
    g.dist = Math.max(0, raw);
    const now = Date.now(), dt = now - g.lastT;
    if (dt >= 8) {
      g.vel = g.vel * 0.5 + ((g.dist - g.lastD) / dt) * 0.5;
      g.lastD = g.dist;
      g.lastT = now;
    }
    move(g, g.dist * g.sign);
    g.ov.style.opacity = String(Math.max(0.25, 1 - g.dist / (g.axis === "y" ? window.innerHeight : window.innerWidth)));
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  document.addEventListener("pointerup", function(e){
    if (g && !g.touch && (e.pointerId === undefined || !g.handle.hasPointerCapture || g.handle.hasPointerCapture(e.pointerId))) finish(false);
  }, { passive: true });
  document.addEventListener("pointercancel", function(){ if (g && !g.touch) finish(true); }, { passive: true });

  /* Touch: drag down from anywhere in a bottom sheet while its content is at the top. */
  let t = null;
  function canPull(target, panel){
    for (let el = target; el; el = el.parentElement) {
      if (el.scrollTop > 0 || getComputedStyle(el).touchAction === "none") return false;
      if (el === panel) return true;
    }
    return false;
  }
  document.addEventListener("touchstart", function(e){
    t = null;
    if (!qxGestureOn("popup") || e.touches.length !== 1 || !e.target.closest) return;
    if (e.target.closest("input,select,textarea,[contenteditable='true'],[data-no-swipe],[data-qx-popup-swipe-header],[data-qx-popup-swipe-handle]")) return;
    const all = Array.from(overlays()).filter(isOpen);
    const ov = all[all.length - 1];
    if (!ov || !ov.contains(e.target) || ov.classList.contains("qx-mushaf-overlay")) return;
    const panel = panelOf(ov);
    if (!panel || edgeOf(ov, panel) === "top" || !canPull(e.target, panel)) return;
    t = { ov: ov, panel: panel, x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  document.addEventListener("touchmove", function(e){
    if (!t) return;
    const dx = e.touches[0].clientX - t.x, dy = e.touches[0].clientY - t.y;
    if (!g || !g.touch) {
      if (!dx && !dy) return;
      if (dy <= 0 || dy < Math.abs(dx) || !e.cancelable) { t = null; return; }
      e.preventDefault();
      if (dy < 8) return;
      g = { touch: true, ov: t.ov, panel: t.panel, handle: null, axis: "y", sign: 1,
        dist: 0, lastD: 0, lastT: Date.now(), vel: 0,
        o: { pt: t.panel.style.transition, ot: t.ov.style.transition, oo: t.ov.style.opacity } };
      t.y = e.touches[0].clientY;
      t.panel.style.transition = t.ov.style.transition = "none";
      return;
    }
    if (e.cancelable) e.preventDefault();
    g.dist = Math.max(0, dy);
    const now = Date.now(), dt = now - g.lastT;
    if (dt >= 8) {
      g.vel = g.vel * 0.5 + ((g.dist - g.lastD) / dt) * 0.5;
      g.lastD = g.dist;
      g.lastT = now;
    }
    move(g, g.dist);
    g.ov.style.opacity = String(Math.max(0.25, 1 - g.dist / window.innerHeight));
  }, { passive: false });
  function endTouch(e){
    t = null;
    if (g && g.touch) finish(e.type === "touchcancel");
  }
  document.addEventListener("touchend", endTouch, { passive: true });
  document.addEventListener("touchcancel", endTouch, { passive: true });

  const observer = new MutationObserver(syncHandles);
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "open"] });
  syncHandles();
})();
// [POPUP-SWIPE-DISMISS] end

// [GESTURES: swipe, pull-to-refresh, long-press] end