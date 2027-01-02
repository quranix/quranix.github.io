/* [SCROLL-LOCK-OVERLAYS] start */
// Keep the page behind dialogs and sheets from scrolling (including on mobile Safari).
(function(){
  var body = document.body;
  var root = document.documentElement;
  var locked = false;
  var savedScrollY = 0;
  var savedStyles = null;
  var overlaySelector = ".modal-overlay, .qx-doc-overlay, .ac-ov, .sheet-ov, #gridPopupOverlay.open, " +
    ".qx-custom-copy-overlay, .qx-lib-col-modal-overlay, .hijri-info-overlay.open, " +
    ".qx-picker-overlay.is-sheet, .qx-district-sheet-ov.open, .ww-sheet, .qfp:not([hidden]), .qx-dm-page.is-open";

  function syncScrollLock(){
    var shouldLock = !!document.querySelector(overlaySelector);
    if (shouldLock && !locked) {
      locked = true;
      savedScrollY = window.scrollY || window.pageYOffset || 0;
      savedStyles = {
        position: body.style.position,
        top: body.style.top,
        left: body.style.left,
        right: body.style.right,
        width: body.style.width
      };
      root.classList.add("qx-modal-open");
      body.classList.add("qx-modal-open");
      body.style.position = "fixed";
      body.style.top = (-savedScrollY) + "px";
      body.style.left = "0";
      body.style.right = "0";
      body.style.width = "100%";
    } else if (!shouldLock && locked) {
      locked = false;
      root.classList.remove("qx-modal-open");
      body.classList.remove("qx-modal-open");
      body.style.position = savedStyles.position;
      body.style.top = savedStyles.top;
      body.style.left = savedStyles.left;
      body.style.right = savedStyles.right;
      body.style.width = savedStyles.width;
      window.scrollTo(0, savedScrollY);
      savedStyles = null;
    }
  }

  var observer = new MutationObserver(syncScrollLock);
  observer.observe(body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden"] });
  syncScrollLock();
})();
/* [SCROLL-LOCK-OVERLAYS] end */
/* [CUSTOM-DIALOG] start */
/* --- Custom dialog (ac-ov): the site's own popup in place of the browser's prompt/confirm/alert --- */
(function(){
  function el(tag, cls, text){
    var n = document.createElement(tag);
    if(cls) n.className = cls;
    if(text != null) n.textContent = text;
    return n;
  }
  // opts: kind('confirm'|'alert'|'prompt'), title, message, okLabel, cancelLabel, danger, defaultValue, placeholder, done(result)
  var dialogId = 0;
  function openDialog(opts){
    var previousFocus = document.activeElement;
    var id = ++dialogId;
    var ov = el('div', 'ac-ov'); ov.style.zIndex = '140';
    var box = el('div', 'ac-box');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.setAttribute('tabindex', '-1');

    var head = el('div'); head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px';
    var title = el('b', null, opts.title); title.id = 'qx-dialog-title-' + id; title.style.fontSize = '16px';
    box.setAttribute('aria-labelledby', title.id);
    var x = el('button', 'close-btn'); x.type = 'button'; x.setAttribute('aria-label', 'বন্ধ করুন');
    x.appendChild(el('span', 'ms', 'close'));
    head.appendChild(title); head.appendChild(x);

    var msg = el('div', null, opts.message); msg.id = 'qx-dialog-description-' + id;
    msg.style.cssText = 'line-height:1.7;margin:8px 0;white-space:pre-line';
    box.setAttribute('aria-describedby', msg.id);
    box.appendChild(head); box.appendChild(msg);

    var input = null;
    if(opts.kind === 'prompt'){
      input = el('input'); input.type = 'text'; input.value = opts.defaultValue || '';
      if(opts.placeholder) input.placeholder = opts.placeholder;
      input.style.cssText = 'width:100%;height:44px;padding:0 14px;margin-top:8px;border:1px solid var(--qx-border);border-radius:12px;background:var(--qx-card-bg);color:var(--qx-text-color);font:inherit;box-sizing:border-box';
      box.appendChild(input);
      if(Array.isArray(opts.suggestions) && opts.suggestions.length){
        var chips = el('div', 'ac-chips'); chips.setAttribute('role', 'group');
        var chipBtns = [];
        var syncChips = function(){
          chipBtns.forEach(function(c){ var on = String(input.value).trim() === c.dataset.v; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        };
        opts.suggestions.forEach(function(sg){
          var c = el('button', 'ac-chip', sg.t); c.type = 'button'; c.dataset.v = String(sg.v);
          c.onclick = function(){ input.value = String(sg.v); syncChips(); try{ input.blur(); }catch(e){} };
          chips.appendChild(c); chipBtns.push(c);
        });
        input.addEventListener('input', syncChips);
        box.appendChild(chips); syncChips();
      }
    }

    var row = el('div', 'ac-row'); row.style.cssText = 'display:flex;gap:10px;margin-top:16px';
    var no = null;
    if(opts.kind !== 'alert'){
      no = el('button', 'ac-btn ghost', opts.cancelLabel || 'বাতিল'); no.type = 'button';
      no.style.cssText = 'flex:1;height:44px;border:1px solid var(--qx-border);border-radius:999px;background:var(--qx-card-bg)';
      row.appendChild(no);
    }
    var yes = el('button', 'ac-btn', opts.okLabel || (opts.kind === 'alert' ? 'ঠিক আছে' : 'নিশ্চিত করুন')); yes.type = 'button';
    yes.style.cssText = 'flex:1;height:44px;border:0;border-radius:999px;color:#fff;background:' + (opts.danger ? '#dc2626' : 'var(--qx-main-color)');
    row.appendChild(yes); box.appendChild(row);
    ov.appendChild(box); document.body.appendChild(ov);

    var finished = false;
    function finish(ok){
      if(finished) return; finished = true;
      document.removeEventListener('keydown', onKey, true);
      var value = input ? input.value : null;
      try{ ov.remove(); }catch(e){}
      if(previousFocus && previousFocus.isConnected && typeof previousFocus.focus === 'function'){
        try{ previousFocus.focus(); }catch(e){}
      }
      if(typeof opts.done === 'function') opts.done(opts.kind === 'prompt' ? (ok ? value : null) : ok);
    }
    function onKey(e){
      if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); finish(false); }
      else if(e.key === 'Enter' && input && document.activeElement === input){ e.preventDefault(); finish(true); }
      else if(e.key === 'Tab'){
        var items = Array.prototype.slice.call(box.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )).filter(function(item){
          return item.getAttribute('aria-hidden') !== 'true' && item.getClientRects().length > 0;
        });
        if(!items.length){ e.preventDefault(); box.focus(); return; }
        var first = items[0], last = items[items.length - 1], active = document.activeElement;
        if(e.shiftKey && (active === first || !box.contains(active))){
          e.preventDefault(); last.focus();
        } else if(!e.shiftKey && (active === last || !box.contains(active))){
          e.preventDefault(); first.focus();
        }
      }
    }
    document.addEventListener('keydown', onKey, true);
    ov.addEventListener('click', function(e){ if(e.target === ov) finish(false); });
    x.onclick = function(){ finish(false); };
    if(no) no.onclick = function(){ finish(false); };
    yes.onclick = function(){ finish(true); };
    // When the dialog opens with suggestions (sleep timer), the input is not focused, so the on-screen keyboard does not open by itself.
    // The keyboard opens only when the user taps the input to type a custom time.
    var hasSuggestions = !!(input && Array.isArray(opts.suggestions) && opts.suggestions.length);
    setTimeout(function(){ try{ if(input){ if(!hasSuggestions){ input.focus(); input.select(); } } else { yes.focus(); } }catch(e){} }, 60);
  }
  function pick(o, k, d){ return (o && o[k] != null) ? o[k] : d; }

  window.qxShowConfirm = function(message, onConfirm, onCancel, opts){
    openDialog({ kind:'confirm', message:message, title:pick(opts,'title','নিশ্চিত করুন'), okLabel:pick(opts,'okLabel',null), danger:!!pick(opts,'danger',false),
      done:function(ok){ if(ok){ if(typeof onConfirm === 'function') onConfirm(); } else if(typeof onCancel === 'function') onCancel(); } });
  };
  window.qxShowAlert = function(message, onOk, opts){
    openDialog({ kind:'alert', message:message, title:pick(opts,'title','নোটিশ'), okLabel:pick(opts,'okLabel',null),
      done:function(){ if(typeof onOk === 'function') onOk(); } });
  };
  window.qxShowPrompt = function(message, defaultVal, onDone, opts){
    openDialog({ kind:'prompt', message:message, defaultValue:defaultVal, title:pick(opts,'title','তথ্য দিন'), okLabel:pick(opts,'okLabel','সংরক্ষণ'), placeholder:pick(opts,'placeholder',''), suggestions:pick(opts,'suggestions',null),
      done:function(val){ if(typeof onDone === 'function') onDone(val); } });
  };
  window.qxConfirmAsync = function(message, opts){
    return new Promise(function(resolve){ window.qxShowConfirm(message, function(){ resolve(true); }, function(){ resolve(false); }, opts); });
  };
  window.qxAlertAsync = function(message, opts){
    return new Promise(function(resolve){ window.qxShowAlert(message, function(){ resolve(); }, opts); });
  };
  window.qxPromptAsync = function(message, def, opts){
    return new Promise(function(resolve){ window.qxShowPrompt(message, def, function(v){ resolve(v); }, opts); });
  };
})();
/* [CUSTOM-DIALOG] end */
// opts (optional): { sub: "small line under the title", icon: "material symbol name" }
function qxSheet(title, build, opts){
  const ov = mk("div", "sheet-ov"), box = mk("div", "sheet-box"), head = mk("div", "sheet-head");
  const x = mk("button"); x.type = "button"; x.textContent = "{{close}}";
  const close = () => ov.remove();
  x.onclick = close; ov.onclick = (e) => { if (e.target === ov) close(); };
  x.setAttribute("aria-label", "বন্ধ করুন");
  if (opts && opts.icon) { const tile = mk("span", "sheet-tile ms", opts.icon); tile.setAttribute("aria-hidden", "true"); head.appendChild(tile); }
  const label = mk("span", "sheet-title"); label.appendChild(mk("span", "", title));
  if (opts && opts.sub) label.appendChild(mk("small", "", opts.sub));
  head.appendChild(label); head.appendChild(x); box.appendChild(head);
  build(box, close);
  ov.appendChild(box); document.body.appendChild(ov);
}
function qxAskName(title, initial, ok){
  qxSheet(title, function(box, close){
    const inp = mk("input", "qx-input"); inp.type = "text"; inp.maxLength = 40; inp.value = initial || ""; inp.placeholder = "ফোল্ডারের নাম";
    const go = mk("button", "qx-btn", "সংরক্ষণ করুন"); go.type = "button";
    go.onclick = function(){ const v = inp.value.trim(); if (!v) { inp.focus(); return; } close(); ok(v); };
    inp.onkeydown = function(e){ if (e.key === "Enter") go.onclick(); };
    box.appendChild(inp); box.appendChild(go); setTimeout(function(){ inp.focus(); }, 60);
  });
}
function qxConfirm(text, okLabel, ok, okClass){
  qxSheet(text, function(box, close){
    const row = mk("div", "sheet-actions");
    const no = mk("button", "qx-btn ghost", "বাতিল"); no.type = "button"; no.onclick = close;
    const go = mk("button", okClass === undefined ? "qx-btn danger" : ("qx-btn " + okClass).trim(), okLabel); go.type = "button";
    go.onclick = function(){ close(); ok(); };
    row.appendChild(no); row.appendChild(go); box.appendChild(row);
  });
}
/* ===========================================================================
 * [APP-FEATURES] start
 * =========================================================================== */

// [TRANSIENT-PANELS] start
/* The Tajweed legend and the word-by-word hint share the same auto-hide/show behavior. */
(function(){
  var timers = new WeakMap();
  window.qxShowTransientPanel = function(panel, delay){
    if(!panel) return;
    var oldTimer = timers.get(panel);
    if(oldTimer) clearTimeout(oldTimer);
    panel.classList.add('show');
    timers.set(panel, setTimeout(function(){
      panel.classList.remove('show');
      timers.delete(panel);
    }, Number(delay) > 0 ? Number(delay) : 5000));
  };
  window.qxHideTransientPanel = function(panel){
    if(!panel) return;
    var oldTimer = timers.get(panel);
    if(oldTimer) clearTimeout(oldTimer);
    timers.delete(panel);
    panel.classList.remove('show');
  };
})();
// [TRANSIENT-PANELS] end




// PHASE 1 - Reliability Fixes (matching only)


// PHASE 3 - Accessibility + Responsive



















/* [APP-FEATURES] end */
