/* ===========================================================================
 * [QX-PICKER] start
 * =========================================================================== */

/* [QX-PICKER-SYSTEM] start
   One Core, two responsive presentations: Bottom Sheet on mobile/tablet, Dropdown on desktop.
   Native select elements remain in the DOM as the source of truth.
*/
(function () {
  "use strict";

  const config = { searchThreshold: 7 };
  const mobileQuery = window.matchMedia("(max-width: 899px)");
  let activePicker = null;
  let pickerId = 0;

  function normalizeDigits(value) {
    return String(value == null ? "" : value)
      .replace(/[০-৯]/g, function (digit) { return String("০১২৩৪৫৬৭৮৯".indexOf(digit)); })
      .replace(/[٠-٩]/g, function (digit) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)); });
  }

  function normalizeText(value) {
    return normalizeDigits(value).toLocaleLowerCase().normalize("NFKC").replace(/[\s\-.,:;\/\\]+/g, "");
  }

  function optionRows(options) {
    return (options || []).map(function (option) {
      if (typeof option === "string" || typeof option === "number") {
        return { value: String(option), label: String(option), description: "" };
      }
      return {
        value: String(option.value == null ? "" : option.value),
        label: String(option.label == null ? option.value : option.label),
        description: String(option.description || ""),
        disabled: !!option.disabled
      };
    }).filter(function (option) { return option.value !== ""; });
  }

  function closePicker(restoreFocus) {
    if (!activePicker) return;
    const current = activePicker;
    activePicker = null;
    if (current.viewportHandler && window.visualViewport) {
      window.visualViewport.removeEventListener("resize", current.viewportHandler);
      window.visualViewport.removeEventListener("scroll", current.viewportHandler);
    }
    current.overlay.remove();
    if (current.anchor) current.anchor.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("qx-picker-open");
    if (restoreFocus !== false && current.anchor && current.anchor.isConnected) {
      current.anchor.focus({ preventScroll: true });
    }
  }

  function openPicker(settings) {
    if (!settings || !settings.anchor || !settings.anchor.isConnected) return;
    closePicker(false);

    const anchor = settings.anchor;
    const options = optionRows(settings.options);
    if (!options.length) return;

    const isMobile = mobileQuery.matches;
    const threshold = Number.isFinite(Number(settings.searchThreshold))
      ? Math.max(0, Number(settings.searchThreshold))
      : config.searchThreshold;
    const searchable = options.length > threshold;
    const id = "qx-picker-" + (++pickerId);
    const overlay = document.createElement("div");
    overlay.className = "qx-picker-overlay " + (isMobile ? "is-sheet" : "is-dropdown");
    overlay.dataset.qxPicker = id;

    const panel = document.createElement("section");
    panel.className = "qx-picker-panel";
    panel.id = id + "-dialog";
    panel.setAttribute("role", "dialog");
    if (isMobile) panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-label", settings.title || settings.ariaLabel || "একটি অপশন নির্বাচন করুন");

    const heading = document.createElement("div");
    heading.className = "qx-picker-heading";
    const title = document.createElement("strong");
    title.textContent = settings.title || "নির্বাচন করুন";
    heading.appendChild(title);

    if (isMobile) {
      const handle = document.createElement("span");
      handle.className = "qx-picker-handle";
      handle.setAttribute("aria-hidden", "true");
      heading.prepend(handle);
    }

    const close = document.createElement("button");
    close.type = "button";
    close.className = "qx-picker-close";
    close.setAttribute("aria-label", "বন্ধ করুন");
    close.textContent = "×";
    close.addEventListener("click", function () { closePicker(true); });
    heading.appendChild(close);
    panel.appendChild(heading);

    let search = null;
    if (searchable) {
      const searchWrap = document.createElement("label");
      searchWrap.className = "qx-picker-search";
      const searchIcon = document.createElement("span");
      searchIcon.className = "ms";
      searchIcon.setAttribute("aria-hidden", "true");
      searchIcon.textContent = "search";
      search = document.createElement("input");
      search.type = "search";
      search.autocomplete = "off";
      search.spellcheck = false;
      search.placeholder = "খুঁজুন...";
      search.setAttribute("aria-label", "তালিকায় খুঁজুন");
      search.setAttribute("aria-haspopup", "listbox");
      searchWrap.append(searchIcon, search);
      panel.appendChild(searchWrap);
    }

    const list = document.createElement("div");
    list.className = "qx-picker-list";
    list.id = id + "-list";
    if (search) search.setAttribute("aria-controls", list.id);
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", settings.ariaLabel || settings.title || "অপশন");
    const resultStatus = document.createElement("div");
    resultStatus.className = "qx-picker-status";
    resultStatus.setAttribute("role", "status");
    resultStatus.setAttribute("aria-live", "polite");
    resultStatus.setAttribute("aria-atomic", "true");
    anchor.setAttribute("aria-controls", panel.id);
    panel.append(list, resultStatus);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
    anchor.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("qx-picker-open");

    let activeIndex = -1;
    const itemButtons = [];

    options.forEach(function (option) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "qx-picker-option";
      button.setAttribute("role", "option");
      button.dataset.value = option.value;
      button.dataset.search = normalizeText(option.label + " " + option.description);
      button.setAttribute("aria-selected", String(option.value === String(settings.selectedValue == null ? "" : settings.selectedValue)));
      button.disabled = option.disabled;
      const copy = document.createElement("span");
      copy.className = "qx-picker-option-copy";
      const label = document.createElement("span");
      label.className = "qx-picker-option-label";
      label.textContent = option.label;
      copy.appendChild(label);
      if (option.description) {
        const description = document.createElement("small");
        description.className = "qx-picker-option-description";
        description.textContent = option.description;
        copy.appendChild(description);
      }
      const check = document.createElement("span");
      check.className = "qx-picker-check";
      check.setAttribute("aria-hidden", "true");
      check.textContent = "✓";
      button.append(copy, check);
      button.addEventListener("click", function () {
        if (button.disabled) return;
        const value = option.value;
        closePicker(true);
        if (typeof settings.onSelect === "function") settings.onSelect(value, option);
      });
      list.appendChild(button);
      itemButtons.push(button);
    });

    function visibleButtons() {
      return itemButtons.filter(function (button) { return !button.hidden && !button.disabled; });
    }

    function setActive(index) {
      const visible = visibleButtons();
      if (!visible.length) { activeIndex = -1; return; }
      activeIndex = Math.max(0, Math.min(index, visible.length - 1));
      visible.forEach(function (button, i) {
        button.classList.toggle("is-active", i === activeIndex);
        button.tabIndex = i === activeIndex ? 0 : -1;
      });
      visible[activeIndex].focus({ preventScroll: true });
      visible[activeIndex].scrollIntoView({ block: "nearest" });
    }

    function filterOptions() {
      const query = normalizeText(search ? search.value.trim() : "");
      itemButtons.forEach(function (button) {
        button.hidden = !!query && !button.dataset.search.includes(query);
      });
      const visible = visibleButtons();
      resultStatus.textContent = visible.length
        ? visible.length + "টি অপশন পাওয়া গেছে"
        : "কোনো ফলাফল পাওয়া যায়নি";
      activeIndex = visible.length ? 0 : -1;
      visible.forEach(function (button, index) {
        button.classList.toggle("is-active", index === activeIndex);
        button.tabIndex = index === activeIndex ? 0 : -1;
      });
    }

    if (search) {
      search.addEventListener("input", filterOptions);
      search.addEventListener("keydown", function (event) {
        if (event.key === "ArrowDown") { event.preventDefault(); setActive(0); }
        else if (event.key === "ArrowUp") { event.preventDefault(); setActive(visibleButtons().length - 1); }
        else if (event.key === "Escape") { event.preventDefault(); closePicker(true); }
        if (event.key === "ArrowDown" || event.key === "ArrowUp") event.stopPropagation();
      });
    }

    panel.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        closePicker(true);
        return;
      }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const visible = visibleButtons();
        const current = visible.indexOf(document.activeElement);
        setActive(current < 0 ? 0 : current + (event.key === "ArrowDown" ? 1 : -1));
      } else if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        setActive(event.key === "Home" ? 0 : visibleButtons().length - 1);
      } else if (event.key === "Enter" && document.activeElement.classList.contains("qx-picker-option")) {
        event.preventDefault();
        document.activeElement.click();
      } else if (event.key === "Tab" && isMobile) {
        const focusables = Array.from(panel.querySelectorAll("button:not(:disabled), input")).filter(function (el) {
          return el.tabIndex >= 0 && !el.hidden && el.getClientRects().length > 0;
        });
        if (!focusables.length) return;
        const first = focusables[0], last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });

    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) closePicker(true);
    });

    function positionPanel() {
      if (isMobile) {
        const viewportHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
        overlay.style.top = (window.visualViewport ? window.visualViewport.offsetTop : 0) + "px";
        overlay.style.bottom = "auto";
        overlay.style.height = viewportHeight + "px";
        panel.style.maxHeight = Math.max(180, Math.min(viewportHeight * 0.78, 640)) + "px";
        return;
      }
      const rect = anchor.getBoundingClientRect();
      const width = Math.min(Math.max(rect.width, 240), window.innerWidth - 24);
      const left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12));
      const roomBelow = window.innerHeight - rect.bottom - 12;
      const roomAbove = rect.top - 12;
      const openAbove = roomBelow < 220 && roomAbove > roomBelow;
      panel.style.width = width + "px";
      panel.style.left = left + "px";
      panel.style.top = (openAbove ? Math.max(12, rect.top - Math.min(360, roomAbove)) : rect.bottom + 6) + "px";
      panel.style.maxHeight = Math.max(160, Math.min(360, openAbove ? roomAbove : roomBelow)) + "px";
    }

    const viewportHandler = function () { positionPanel(); };
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", viewportHandler);
      window.visualViewport.addEventListener("scroll", viewportHandler);
    }
    window.addEventListener("resize", viewportHandler, { once: true });
    positionPanel();
    activePicker = { overlay: overlay, anchor: anchor, viewportHandler: viewportHandler };

    if (search) {
      search.focus({ preventScroll: true });
      filterOptions();
    } else {
      const selected = itemButtons.find(function (button) { return button.getAttribute("aria-selected") === "true" && !button.disabled; });
      if (selected) setActive(itemButtons.indexOf(selected));
      else setActive(0);
    }
  }

  /* The label's own text only; the inner select, option elements and the generated trigger are excluded (otherwise all option names run together). */
  function ownLabelText(label) {
    const copy = label.cloneNode(true);
    copy.querySelectorAll("select, option, [data-qx-picker-trigger]").forEach(function (node) { node.remove(); });
    return copy.textContent.replace(/\s+/g, " ").trim();
  }

  function labelForSelect(select) {
    if (select.getAttribute("aria-label")) return select.getAttribute("aria-label");
    const label = select.closest("label");
    if (label) { const own = ownLabelText(label); if (own) return own; }
    if (select.id) {
      const explicit = document.querySelector('label[for="' + CSS.escape(select.id) + '"]');
      if (explicit) { const own = ownLabelText(explicit); if (own) return own; }
    }
    return "নির্বাচন করুন";
  }

  function upgradeSelect(select) {
    if (!(select instanceof HTMLSelectElement) || select.multiple || select.dataset.qxPickerReady === "true") return;
    if (select.dataset.nativePicker === "true") return;
    select.dataset.qxPickerReady = "true";

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = (select.className ? select.className + " " : "") + "qx-picker-trigger";
    trigger.style.cssText = select.style.cssText;
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-label", labelForSelect(select));
    trigger.setAttribute("data-qx-picker-trigger", "");
    trigger.disabled = select.disabled;

    function syncTrigger() {
      const selected = select.options[select.selectedIndex];
      trigger.textContent = selected ? selected.textContent.trim() : "নির্বাচন করুন";
      trigger.disabled = select.disabled;
      trigger.setAttribute("aria-label", labelForSelect(select) + ": " + trigger.textContent);
      trigger.title = trigger.textContent;
    }
    syncTrigger();

    select.classList.add("qx-picker-source");
    select.setAttribute("aria-hidden", "true");
    select.tabIndex = -1;
    select.insertAdjacentElement("afterend", trigger);

    select.addEventListener("change", syncTrigger);
    select.addEventListener("input", syncTrigger);
    const optionObserver = new MutationObserver(syncTrigger);
    optionObserver.observe(select, { childList: true, subtree: true, characterData: true, attributes: true });

    trigger.addEventListener("click", function () {
      syncTrigger();
      const options = Array.from(select.options).map(function (option) {
        return {
          value: option.value,
          label: option.textContent.trim(),
          disabled: option.disabled || option.parentElement.disabled
        };
      }).filter(function (option) { return option.value !== ""; });
      openPicker({
        anchor: trigger,
        title: labelForSelect(select),
        ariaLabel: labelForSelect(select),
        options: options,
        selectedValue: select.value,
        searchThreshold: select.dataset.searchThreshold,
        onSelect: function (value) {
          select.value = value;
          select.dispatchEvent(new Event("input", { bubbles: true }));
          select.dispatchEvent(new Event("change", { bubbles: true }));
          syncTrigger();
        }
      });
    });
    trigger.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        trigger.click();
      }
    });
  }

  function scan(root) {
    const scope = root && root.querySelectorAll ? root : document;
    if (scope instanceof HTMLSelectElement) upgradeSelect(scope);
    scope.querySelectorAll("select").forEach(upgradeSelect);
  }

  /* Shared surah + ayah picker: two independently scrolling columns.
     settings: surahs [{ name, count }] in order, surah, ayah, onSelect(surah, ayah), container (optional). Returns { close }. */
  let activeSurahAyah = null;
  function openSurahAyah(settings) {
    const surahs = settings.surahs || [];
    if (!surahs.length) return null;
    closePicker(false);
    if (activeSurahAyah) activeSurahAyah.close();

    const bn = function (n) { return String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }); };
    const make = function (tag, className, text) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text) node.textContent = text;
      return node;
    };
    const opener = document.activeElement;
    const overlay = make("div", "qx-picker-overlay is-sheet qx-sa");
    const panel = make("section", "qx-picker-panel");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-label", "সূরা ও আয়াত নির্বাচন");
    panel.tabIndex = -1;

    const heading = make("div", "qx-picker-heading");
    const handle = make("span", "qx-picker-handle");
    handle.setAttribute("aria-hidden", "true");
    const close = make("button", "qx-picker-close", "×");
    close.type = "button";
    close.setAttribute("aria-label", "বন্ধ করুন");
    heading.append(handle, make("strong", "", "আয়াতে যান"), close);

    const searchWrap = make("label", "qx-picker-search");
    const searchIcon = make("span", "ms", "search");
    searchIcon.setAttribute("aria-hidden", "true");
    const search = make("input");
    search.type = "search";
    search.autocomplete = "off";
    search.placeholder = "সূরার নাম বা ৫০:২৫";
    search.setAttribute("aria-label", "সূরার নাম, অথবা সূরা ও আয়াত নম্বর");
    searchWrap.append(searchIcon, search);

    /* The suggestion tag has the same border and padding as the search box, so its icon sits under the search icon. */
    const tag = make("button", "qx-sa-tag");
    tag.type = "button";
    tag.hidden = true;
    const tagIcon = make("span", "ms", "arrow_forward");
    tagIcon.setAttribute("aria-hidden", "true");
    const tagText = make("span");
    tagText.setAttribute("aria-live", "polite");
    tag.append(tagIcon, tagText);

    const cols = make("div", "qx-sa-cols");
    const surahList = make("div", "qx-sa-list");
    const ayahList = make("div", "qx-sa-list");
    [["সূরা", surahList], ["আয়াত", ayahList]].forEach(function (pair) {
      const wrap = make("div", "qx-sa-col");
      pair[1].setAttribute("role", "group");
      pair[1].setAttribute("aria-label", pair[0]);
      wrap.append(make("span", "", pair[0]), pair[1]);
      cols.appendChild(wrap);
    });

    panel.append(heading, searchWrap, tag, cols);
    overlay.appendChild(panel);
    (settings.container || document.body).appendChild(overlay);
    document.documentElement.classList.add("qx-picker-open");

    const current = Math.min(Math.max(1, Number(settings.surah) || 1), surahs.length);
    let target = null;

    function done() {
      if (activeSurahAyah !== api) return;
      activeSurahAyah = null;
      overlay.remove();
      document.documentElement.classList.remove("qx-picker-open");
      if (opener && opener.isConnected && opener.focus) opener.focus({ preventScroll: true });
    }
    function pick(surah, ayah) {
      done();
      settings.onSelect(surah, ayah);
    }
    function mark(list, button) {
      Array.from(list.children).forEach(function (item) {
        item.classList.toggle("on", item === button);
        item.setAttribute("aria-pressed", item === button ? "true" : "false");
      });
    }
    function center(list, item) {
      if (item) list.scrollTop = item.offsetTop - (list.clientHeight - item.offsetHeight) / 2;
    }
    function showAyahs(number) {
      mark(surahList, surahList.children[number - 1]);
      ayahList.replaceChildren();
      for (let ayah = 1; ayah <= surahs[number - 1].count; ayah++) {
        const button = make("button", "", bn(ayah));
        button.type = "button";
        button.addEventListener("click", function () { pick(number, ayah); });
        ayahList.appendChild(button);
      }
      ayahList.scrollTop = 0;
    }
    surahs.forEach(function (surah, index) {
      const button = make("button", "", bn(index + 1) + ". " + surah.name);
      button.type = "button";
      button.addEventListener("click", function () { showAyahs(index + 1); });
      surahList.appendChild(button);
    });

    /* "50:25" means surah 50, ayah 25; "50" means surah 50, ayah 1; other text filters the surah names. */
    function update() {
      const text = normalizeDigits(search.value).trim();
      const numeric = /^\d/.test(text);
      Array.from(surahList.children).forEach(function (item, index) {
        item.hidden = !numeric && !!text && surahs[index].name.toLowerCase().indexOf(text.toLowerCase()) < 0;
      });
      target = null;
      let message = "";
      if (numeric) {
        const parts = text.split(/\D+/).filter(Boolean).map(Number);
        const surah = parts[0], ayah = parts.length > 1 ? parts[1] : 1;
        if (surah < 1 || surah > surahs.length) message = "সূরা ১ থেকে " + bn(surahs.length) + "-এর মধ্যে হতে হবে";
        else if (ayah < 1 || ayah > surahs[surah - 1].count) message = "এই সূরায় আয়াত ১ থেকে " + bn(surahs[surah - 1].count) + " পর্যন্ত আছে";
        else {
          target = [surah, ayah];
          message = "সূরা " + surahs[surah - 1].name + " · আয়াত " + bn(ayah);
          showAyahs(surah);
          center(surahList, surahList.children[surah - 1]);
          mark(ayahList, ayahList.children[ayah - 1]);
          center(ayahList, ayahList.children[ayah - 1]);
        }
      }
      tag.hidden = !message;
      tagText.textContent = message;
      tag.disabled = !target;
      tag.classList.toggle("bad", !!message && !target);
    }

    search.addEventListener("input", update);
    search.addEventListener("keydown", function (event) {
      if (event.key === "Enter" && target) { event.preventDefault(); pick(target[0], target[1]); }
    });
    tag.addEventListener("click", function () { if (target) pick(target[0], target[1]); });
    close.addEventListener("click", done);
    overlay.addEventListener("click", function (event) {
      event.stopPropagation();
      if (event.target === overlay) done();
    });
    panel.addEventListener("keydown", function (event) {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); done(); }
    });

    const api = { close: done };
    activeSurahAyah = api;
    showAyahs(current);
    const ayahNow = ayahList.children[(Number(settings.ayah) || 1) - 1];
    if (settings.ayah && ayahNow) mark(ayahList, ayahNow);
    center(surahList, surahList.children[current - 1]);
    if (settings.ayah) center(ayahList, ayahNow);
    panel.focus({ preventScroll: true });
    return api;
  }

  window.QXPicker = {
    configure: function (options) {
      if (options && Number.isFinite(Number(options.searchThreshold))) {
        config.searchThreshold = Math.max(0, Number(options.searchThreshold));
      }
    },
    open: openPicker,
    openSurahAyah: openSurahAyah,
    close: function () { closePicker(true); },
    refresh: scan,
    normalizeDigits: normalizeDigits
  };

  scan(document);
  const observer = new MutationObserver(function (records) {
    records.forEach(function (record) {
      record.addedNodes.forEach(function (node) {
        if (node.nodeType === 1) scan(node);
      });
    });
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  window.addEventListener("resize", function () {
    if (activePicker && mobileQuery.matches !== activePicker.overlay.classList.contains("is-sheet")) {
      closePicker(false);
    }
  });

  mobileQuery.addEventListener ? mobileQuery.addEventListener("change", function () { closePicker(false); }) : mobileQuery.addListener(function () { closePicker(false); });
})();
/* [QX-PICKER-SYSTEM] end */

/* [QX-PICKER] end */


/* ===========================================================================
 * [APP-CORE] start
 * =========================================================================== */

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
  function openDialog(opts){
    var ov = el('div', 'ac-ov'); ov.style.zIndex = '140';
    var box = el('div', 'ac-box');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');

    var head = el('div'); head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px';
    var title = el('b', null, opts.title); title.style.fontSize = '16px';
    var x = el('button', 'close-btn'); x.type = 'button'; x.setAttribute('aria-label', 'বন্ধ করুন');
    x.appendChild(el('span', 'ms', 'close'));
    head.appendChild(title); head.appendChild(x);

    var msg = el('div', null, opts.message); msg.style.cssText = 'line-height:1.7;margin:8px 0;white-space:pre-line';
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
      if(typeof opts.done === 'function') opts.done(opts.kind === 'prompt' ? (ok ? value : null) : ok);
    }
    function onKey(e){
      if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); finish(false); }
      else if(e.key === 'Enter' && input && document.activeElement === input){ e.preventDefault(); finish(true); }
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

  const moreModes = ["asma","dict","zakat","hajj","books","ramadan","kalima","khatam","tracker","saved","hadith","hijri"];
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
  if (mode === "home") return "হোম";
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
  if (mode === "more") return clean || "সংগ্রহ";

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
  document.body.classList.toggle("qx-wide", title === "হোম" || title === "সংগ্রহ");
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

// [DATA: Ramadan, Kalima, QX_SECTIONS + qxRow] start
/* --- More page and list pages for new sections (list pattern) --- */
var RAMADAN_ARTICLE = {
  intro: "রমজান রহমত, মাগফিরাত ও নাজাতের মাস। এই মাসে কুরআন নাজিল হয়েছে, রোজা ফরজ করা হয়েছে এবং জান্নাতের দরজাগুলো খুলে দেওয়া হয়। রোজা শুধু না খেয়ে থাকা নয় — চোখ, কান, জিহ্বা ও মনকে গুনাহ থেকে বাঁচিয়ে রাখাই আসল রোজা।",
  quotes: [
    { kind: "কুরআন", ar: "يَا أَيُّهَا الَّذِينَ آمَنُوا كُتِبَ عَلَيْكُمُ الصِّيَامُ كَمَا كُتِبَ عَلَى الَّذِينَ مِنْ قَبْلِكُمْ لَعَلَّكُمْ تَتَّقُونَ", bn: "হে ঈমানদারগণ! তোমাদের উপর রোজা ফরজ করা হয়েছে, যেমন ফরজ করা হয়েছিল তোমাদের পূর্ববর্তীদের উপর — যাতে তোমরা তাকওয়া অর্জন করতে পারো।", ref: "সূরা আল-বাকারা ২:১৮৩" },
    { kind: "কুরআন", ar: "شَهْرُ رَمَضَانَ الَّذِي أُنْزِلَ فِيهِ الْقُرْآنُ هُدًى لِلنَّاسِ وَبَيِّنَاتٍ مِنَ الْهُدَى وَالْفُرْقَانِ", bn: "রমজান মাস — এ মাসেই কুরআন নাজিল হয়েছে, মানুষের জন্য হিদায়াত এবং সত্য-মিথ্যার পার্থক্যকারী সুস্পষ্ট নিদর্শন হিসেবে।", ref: "সূরা আল-বাকারা ২:১৮৫" },
    { kind: "হাদিস", ar: "مَنْ صَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ", bn: "যে ব্যক্তি ঈমান ও সওয়াবের আশায় রমজানে রোজা রাখে, তার আগের সব গুনাহ ক্ষমা করে দেওয়া হয়।", ref: "সহিহ বুখারি ৩৮, সহিহ মুসলিম ৭৬০" },
    { kind: "হাদিস", ar: "الصِّيَامُ جُنَّةٌ", bn: "রোজা হলো ঢাল স্বরূপ — যা বান্দাকে জাহান্নাম থেকে রক্ষা করে।", ref: "সহিহ বুখারি ১৮৯৪, সহিহ মুসলিম ১১৫১" }
  ]
};
var KALIMA_DATA = [
  { num: "১", title: "কালিমা তাইয়্যিবা", ar: "لَا إِلَهَ إِلَّا اللهُ مُحَمَّدٌ رَسُولُ اللهِ", bn: "আল্লাহ ছাড়া কোনো সত্য ইলাহ নেই, মুহাম্মাদ ﷺ আল্লাহর রাসূল।", ref: "সূত্র: সহিহ বুখারি ও সহিহ মুসলিম — লা ইলাহা ইল্লাল্লাহ-এর ফজিলত" },
  { num: "২", title: "কালিমা শাহাদাত", ar: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ", bn: "আমি সাক্ষ্য দিচ্ছি, আল্লাহ ছাড়া কোনো সত্য ইলাহ নেই এবং মুহাম্মাদ ﷺ তাঁর বান্দা ও রাসূল।", ref: "সূত্র: সহিহ বুখারি ৮, সহিহ মুসলিম ১৬ — ইসলামের ৫ ভিত্তি" },
  { num: "৩", title: "কালিমা তামজিদ", ar: "سُبْحَانَ اللهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَهَ إِلَّا اللهُ وَاللهُ أَكْبَرُ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ الْعَلِيِّ الْعَظِيمِ", bn: "আল্লাহ পবিত্র, সব প্রশংসা আল্লাহর, আল্লাহ ছাড়া কোনো ইলাহ নেই, আল্লাহ সবচেয়ে বড়; মহান আল্লাহ ছাড়া কোনো শক্তি-ক্ষমতা নেই।", ref: "সূত্র: সহিহ মুসলিম — তাসবিহ, তাহমিদ, তাহলিল ও তাকবিরের ফজিলত" },
  { num: "৪", title: "কালিমা তাওহিদ", ar: "لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ يُحْيِي وَيُمِيتُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ", bn: "আল্লাহ ছাড়া কোনো ইলাহ নেই, তিনি এক, তাঁর কোনো শরিক নেই; রাজত্ব ও প্রশংসা তাঁরই, তিনি জীবন-মৃত্যু দেন, তিনি সবকিছুর ওপর ক্ষমতাবান।", ref: "সূত্র: সহিহ বুখারি ৩২৯৩, সহিহ মুসলিম ২৬৯১" },
  { num: "৫", title: "কালিমা আস্তাগফার", ar: "أَسْتَغْفِرُ اللهَ رَبِّي مِنْ كُلِّ ذَنْبٍ وَأَتُوبُ إِلَيْهِ", bn: "আমি আমার রব আল্লাহর কাছে সব গুনাহ থেকে ক্ষমা চাই এবং তাঁর দিকেই ফিরে আসি।", ref: "সূত্র: সহিহ বুখারি ৬৩০৬ — ইস্তিগফার ও সাইয়্যিদুল ইস্তিগফারের ফজিলত" }
];

var QX_SECTIONS = {
  ramadan: { icon: "i_ramadan", title: "রমজান", sub: "রোজা ও রমজানের আমল" },
  kalima: { icon: "i_kalima", title: "কালিমা", sub: "ঈমানের ঘোষণা" },
  hajj: { icon: "i_hajj", title: "হজ্জ", sub: "হজ্জের পরিচিতি" },
  zakat: { icon: "i_zakat", title: "যাকাত", sub: "যাকাতের পরিচিতি" },
  books: { icon: "article", title: "বই ও অনুচ্ছেদ", sub: "বই ও লেখা" }
};
function qxRow(icon, title, sub, onclick){
  const b = mk("button", "qx-row");
  b.type = "button";

  // Only fixed icon tokens are rendered as markup; all user-facing text stays text.
  const iconEl = mk("span", "qx-row-ic");
  iconEl.innerHTML = "{{" + icon + "}}";

  const textEl = mk("span", "qx-row-tx");
  const titleEl = mk("b", "", title == null ? "" : String(title));
  textEl.appendChild(titleEl);
  if (sub) textEl.appendChild(mk("small", "", String(sub)));

  const goEl = mk("span", "qx-row-go");
  goEl.innerHTML = "{{chevron_right}}";

  b.appendChild(iconEl);
  b.appendChild(textEl);
  b.appendChild(goEl);
  b.onclick = onclick;
  return b;
}
// [DATA: Ramadan, Kalima, QX_SECTIONS + qxRow] end
// [PAGE-TOOLS: grid/list + card show/hide sheet] start
/* --- Page toolbar (Home and My Space): grid/list view, show/hide cards, reorder cards ---
   Choices are saved in localStorage and survive a refresh. Each page has its own keys:
     view:  quranix_view_home / quranix_view_myspace    ("grid" = default, "list")
     cards: quranix_cards_home / quranix_cards_myspace  ({ order: [id...], hidden: [id...] })
   qxPageTools(page, groups, onChange) builds the toolbar; groups = [{ title, items: [{ id, title, icon }] }]
   in default order (icon is optional). */
const QX_VIEW_KEY = { home: "quranix_view_home", myspace: "quranix_view_myspace" };
const QX_CARDS_KEY = { home: "quranix_cards_home", myspace: "quranix_cards_myspace" };
const QX_DASH_EDIT_PATH = "M11,11V4H22v7H11ZM2,20V13H12v7H2Zm0-9V4H9v7H2ZM13,9h7V6H13V9ZM4,18h6V15H4v3ZM4,9H7V6H4V9Zm9,0Zm-3,6ZM7,9Zm7,13V18.93l5.53-5.5q0.22-0.22 0.5-0.32T20.58,13q0.3,0 0.57,0.11q0.27,0.11 0.5,0.34l0.93,0.93q0.22,0.22 0.32,0.5T23,15.43t-0.1,0.56T22.58,16.5L17.08,22H14Zm7.5-6.58L20.58,14.5l0.92,0.92Zm-6,5.08h0.95l3.03-3.05l-0.45-0.47l-0.48-0.45L15.5,19.55V20.5Zm3.53-3.52l-0.48-0.45l0.93,0.93l-0.45-0.47Z";
function qxPageView(page){
  try{ return localStorage.getItem(QX_VIEW_KEY[page]) === "list" ? "list" : "grid"; }catch(e){ return "grid"; }
}
/* Cards hidden by default (they stay in the dashboard editor's "can add" list and can be added back). */
const QX_DEFAULT_HIDDEN = { home: ["prayer", "quran", "dua"], myspace: ["downloads", "backup"] };
function qxPageCfg(page){
  const dh = (QX_DEFAULT_HIDDEN[page] || []).slice();
  try{
    const raw = localStorage.getItem(QX_CARDS_KEY[page]);
    if (raw === null) return { order: [], hidden: dh };   // Never reordered = default order.
    const c = JSON.parse(raw) || {};
    return { order: Array.isArray(c.order) ? c.order : [], hidden: Array.isArray(c.hidden) ? c.hidden : [] };
  }catch(e){ return { order: [], hidden: dh }; }
}
function qxPageCfgReset(page){
  try{ localStorage.removeItem(QX_CARDS_KEY[page]); }catch(e){}
}
function qxPageCfgSave(page, cfg){
  try{ localStorage.setItem(QX_CARDS_KEY[page], JSON.stringify(cfg)); }catch(e){}
}
/* items = [{id,...}] in default order becomes { all: ordered (including hidden), visible: ordered (excluding hidden) }. */
function qxPageArrange(page, items){
  const c = qxPageCfg(page);
  const pos = (id) => { const i = c.order.indexOf(id); return i < 0 ? 1e6 + items.findIndex(x => x.id === id) : i; };
  const all = items.slice().sort((a, b) => pos(a.id) - pos(b.id));
  return { all: all, visible: all.filter(x => c.hidden.indexOf(x.id) < 0) };
}
function qxOpenCardSheet(page, groups, onChange){
  if (document.querySelector(".qx-de-ov")) return;
  const pn = ({ home: "হোম", myspace: "সংগ্রহ" })[page] || "";
  const bnNum = (n) => (typeof toBn === "function" ? toBn(n) : String(n));
  const ov = document.createElement("div"); ov.className = "ac-ov qx-de-ov"; ov.style.zIndex = "130";
  const box = document.createElement("div"); box.className = "ac-box qx-de-box";
  box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "ড্যাশবোর্ড সাজান");
  ov.appendChild(box); document.body.appendChild(ov);
  const onKey = (e) => {
    if (!ov.isConnected) { document.removeEventListener("keydown", onKey); return; }
    if (e.key === "Escape") { e.preventDefault(); close(); }
  };
  const close = () => { document.removeEventListener("keydown", onKey); ov.remove(); };
  document.addEventListener("keydown", onKey);
  ov.onclick = (e) => { if (e.target === ov) close(); };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const icoHtml = (it) => (it.icon ? qxIco(it.icon) : "");
  const changed = (focusId) => { try{ onChange(); }catch(e){} draw(focusId); };

  /* Saves the new order of a group's visible items; the rest go to the hidden list. */
  function applyGroup(gi, shownIds, focusId){
    const all = groups[gi].items.map(x => x.id);
    const hid = all.filter(id => shownIds.indexOf(id) < 0);
    const c = qxPageCfg(page);
    c.order = c.order.filter(id => all.indexOf(id) < 0).concat(shownIds, hid);
    c.hidden = c.hidden.filter(id => all.indexOf(id) < 0).concat(hid);
    qxPageCfgSave(page, c); changed(focusId);
  }
  const shownOf = (gi) => qxPageArrange(page, groups[gi].items).visible.map(x => x.id);

  function startDrag(e, row, list, gi){
    if (e.button != null && e.button > 0) return;
    e.preventDefault();
    const grip = e.currentTarget;
    try{ grip.setPointerCapture(e.pointerId); }catch(_){}
    row.classList.add("dragging");
    const move = (ev) => {
      const y = ev.clientY, br = box.getBoundingClientRect();
      if (y < br.top + 50) box.scrollTop -= 12; else if (y > br.bottom - 50) box.scrollTop += 12;
      let before = null;
      const sibs = list.querySelectorAll(".qx-de-row:not(.dragging)");
      for (let i = 0; i < sibs.length; i++) {
        const r = sibs[i].getBoundingClientRect();
        if (y < r.top + r.height / 2) { before = sibs[i]; break; }
      }
      if (before) { if (row.nextElementSibling !== before) list.insertBefore(row, before); }
      else if (list.lastElementChild !== row) list.appendChild(row);
    };
    const up = () => {
      grip.removeEventListener("pointermove", move); grip.removeEventListener("pointerup", up); grip.removeEventListener("pointercancel", up);
      row.classList.remove("dragging");
      applyGroup(gi, Array.prototype.map.call(list.querySelectorAll(".qx-de-row"), r => r.dataset.id));
    };
    grip.addEventListener("pointermove", move); grip.addEventListener("pointerup", up); grip.addEventListener("pointercancel", up);
  }

  function draw(focusId){
    const top = box.scrollTop; box.innerHTML = "";
    const head = el("div", "qx-de-head");
    const ttlWrap = el("div", "qx-de-ttl");
    ttlWrap.appendChild(el("h3", null, "ড্যাশবোর্ড সাজান"));
    ttlWrap.appendChild(el("p", null, (pn ? pn + " পেজে" : "পেজে") + " যা দেখতে চান বেছে নিন"));
    const reset = el("button", "qx-de-reset"); reset.type = "button"; reset.innerHTML = qxIco("refresh") + "<span>ডিফল্ট</span>";
    reset.onclick = () => { qxPageCfgReset(page); changed(); };
    head.append(ttlWrap, reset); box.appendChild(head);

    const arranged = groups.map((g, gi) => qxPageArrange(page, g.items));
    const totalShown = arranged.reduce((n, a) => n + a.visible.length, 0);
    const hiddenAll = [];
    arranged.forEach((a, gi) => a.all.forEach(it => { if (a.visible.indexOf(it) < 0) hiddenAll.push({ gi: gi, it: it }); }));

    const sec1 = el("div", "qx-de-sec");
    sec1.append(el("span", null, (page === "home" ? "হোমে" : (pn ? pn + " পেজে" : "পেজে")) + " দেখাচ্ছে"), el("span", null, bnNum(totalShown) + "টি"));
    box.appendChild(sec1);
    const card = el("div", "qx-de-card");
    if (!totalShown) card.appendChild(el("div", "qx-de-empty", "কিছুই দেখানো হচ্ছে না। নিচ থেকে যোগ করুন।"));
    arranged.forEach((a, gi) => {
      if (!a.visible.length) return;
      if (groups.length > 1) card.appendChild(el("div", "qx-de-gt", groups[gi].title));
      const list = el("div", "qx-de-list");
      a.visible.forEach((it, i) => {
        const row = el("div", "qx-de-row"); row.dataset.id = it.id;
        const grip = el("button", "qx-de-grip"); grip.type = "button";
        grip.setAttribute("aria-label", it.title + " — সরাতে টেনে ধরুন, কিবোর্ডে ওপর-নিচ তীর চাপুন");
        grip.innerHTML = "<i></i><i></i><i></i><i></i><i></i><i></i>";
        grip.setAttribute("data-no-swipe", "");
        grip.addEventListener("pointerdown", (e) => startDrag(e, row, list, gi));
        grip.addEventListener("keydown", (e) => {
          if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
          e.preventDefault();
          const ids = shownOf(gi), idx = ids.indexOf(it.id), j = idx + (e.key === "ArrowUp" ? -1 : 1);
          if (j < 0 || j >= ids.length) return;
          const tmp = ids[idx]; ids[idx] = ids[j]; ids[j] = tmp;
          applyGroup(gi, ids, it.id);
        });
        const num = el("span", "qx-de-num", bnNum(i + 1));
        const ic = el("span", "qx-de-ic"); ic.innerHTML = icoHtml(it);
        const name = el("span", "qx-de-name", it.title);
        const rm = el("button", "qx-de-rm"); rm.type = "button"; rm.setAttribute("aria-label", it.title + " সরান"); rm.innerHTML = qxIco("close");
        rm.onclick = () => applyGroup(gi, shownOf(gi).filter(id => id !== it.id));
        row.append(grip, num, ic, name, rm); list.appendChild(row);
      });
      card.appendChild(list);
    });
    box.appendChild(card);

    const sec2 = el("div", "qx-de-sec");
    sec2.append(el("span", null, "যোগ করতে পারেন"), el("span", null, bnNum(hiddenAll.length) + "টি"));
    box.appendChild(sec2);
    const addGrid = el("div", "qx-de-add");
    if (!hiddenAll.length) addGrid.appendChild(el("div", "qx-de-empty", "সবকিছুই যোগ করা আছে।"));
    hiddenAll.forEach(h => {
      const b = el("button", "qx-de-addcard"); b.type = "button"; b.setAttribute("aria-label", h.it.title + " যোগ করুন");
      const ic = el("span", "qx-de-ic"); ic.innerHTML = icoHtml(h.it);
      const plus = el("span", "qx-de-plus"); plus.innerHTML = qxIco("add");
      b.append(ic, el("span", "qx-de-name", h.it.title), plus);
      b.onclick = () => applyGroup(h.gi, shownOf(h.gi).concat([h.it.id]));
      addGrid.appendChild(b);
    });
    box.appendChild(addGrid);

    const foot = el("div", "ac-row");
    const done = el("button", "ac-btn"); done.type = "button"; done.textContent = "সম্পন্ন"; done.onclick = close;
    foot.appendChild(done); box.appendChild(foot);

    box.scrollTop = top;
    if (focusId) { const g = box.querySelector('.qx-de-row[data-id="' + String(focusId).replace(/"/g, '\\"') + '"] .qx-de-grip'); if (g) g.focus(); }
  }
  draw();
}
function qxPageTools(page, groups, onChange){
  const bar = document.createElement("div"); bar.className = "qx-page-tools"; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "কার্ড ভিউ ও কাস্টমাইজ");
  const mkBtn = (html, label, fn) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "qx-tool-btn";
    b.setAttribute("aria-label", label); b.title = label; b.innerHTML = html; b.onclick = fn;
    return b;
  };
  const view = qxPageView(page);
  const next = view === "grid" ? "list" : "grid";
  /* Grid view shows the list icon; list view shows the grid icon (the icon of the next view). */
  bar.appendChild(mkBtn(qxIco(next === "grid" ? "grid_view" : "view_list"), next === "grid" ? "গ্রিড ভিউ" : "লিস্ট ভিউ", () => {
    try{ localStorage.setItem(QX_VIEW_KEY[page], next); }catch(e){}
    onChange();
  }));
  window.qxPageEditCtx = { page: page, groups: groups, onChange: onChange };   // Long press opens the dashboard editor.
  bar.appendChild(mkBtn('<span class="ms" style="font-weight:300">dashboard_2_edit</span>', "ড্যাশবোর্ড সাজান — কার্ড সাজান, যোগ ও সরান", () => qxOpenCardSheet(page, groups, onChange)));
  return bar;
}
// [PAGE-TOOLS: grid/list + card show/hide sheet] end
// [PAGE: Home Dashboard] start
// Home hero: resume reading or listening, whichever was last, with live date and time
function qxHomeNowText(){
  const d = new Date();
  return d.toLocaleDateString("en-GB", {weekday:"long", day:"numeric", month:"long", year:"numeric"}) +
    " · " + d.toLocaleTimeString("en-US", {hour:"2-digit", minute:"2-digit", hour12:true});
}
function qxHomeClockTick(){
  if(document.hidden) return;
  const el = document.querySelector(".qx-home-hero-date");
  if(!el) return;
  const text = qxHomeNowText();
  if(el.textContent !== text) el.textContent = text;
}
setInterval(qxHomeClockTick, 5000);
document.addEventListener("visibilitychange", qxHomeClockTick);

function qxHomeHero(){
  const pos = (typeof last !== "undefined" && last) ? last : null;
  let heard = null;
  try{ heard = JSON.parse(localStorage.getItem("qx_last_audio")); }catch(e){}
  const listening = !!(heard && heard.s && (heard.at || 0) > ((pos && pos.at) || 0));

  let title = pos ? "পড়া চালিয়ে যান" : "কুরআন পড়া শুরু করুন";
  let sub = "সূরা, পারা বা মুসহাফ থেকে শুরু করুন";
  if(listening){
    title = "শোনা চালিয়ে যান";
    sub = "সূরা " + toBn(heard.s) + (heard.a ? " · আয়াত " + toBn(heard.a) : "");
  } else if(pos){
    if(pos.t === "s") sub = "সূরা " + toBn(pos.n) + (pos.y ? " · আয়াত " + toBn(pos.y) : "");
    else if(pos.t === "j") sub = "পারা " + toBn(pos.n);
    else if(pos.t === "m") sub = "মুসহাফ · পৃষ্ঠা " + toBn(pos.n);
    else sub = "শেষ যেখানে পড়া থেমেছে";
  }
  const listen = async function(){
    if(heard.full) return window.qxToggleFullSurahAudio(heard.s, true);
    await openSurah(heard.s, 0, heard.a);
    playAyahFromList(window._activeAyahList || [], heard.s, heard.a);
  };
  const read = function(){
    if(pos && pos.t === "s") return openSurah(pos.n, pos.y, pos.ayah || null);
    if(pos && pos.t === "j") return openJuz(pos.n, pos.y);
    if(pos && pos.t === "m" && typeof window.qxShowMushafPage === "function") return window.qxShowMushafPage(pos.n);
    tab = "all"; renderTabs(); setMode("quran");
  };

  const hero = mk("section", "qx-home-hero");
  const tx = mk("div", "qx-home-hero-tx");
  tx.appendChild(mk("small", "qx-home-hero-date", qxHomeNowText()));
  tx.appendChild(mk("b", "", title));
  tx.appendChild(mk("span", "qx-home-hero-sub", sub));
  const btn = mk("button", "qx-home-hero-btn");
  btn.type = "button";
  btn.setAttribute("aria-label", title);
  btn.innerHTML = qxIco(listening ? "play_arrow" : "menu_book", true);
  btn.onclick = listening ? listen : read;
  hero.append(tx, btn);
  return hero;
}

function renderHomeDashboard(){
  showOther("হোম");
  const groups = [
    {
      title: "দ্রুত প্রবেশ",
      items: [
        { id:"prayer", icon:"mosque", title:"নামাজ", sub:"নামাজের সময় ও কিবলা", action:function(){ setMode("prayer"); } },
        { id:"quran", icon:"i_quran", title:"আল-কুরআন", sub:"সূরা, পারা ও বিষয়ভিত্তিক পাঠ", action:function(){ tab="all"; renderTabs(); setMode("quran"); } },
        { id:"mushaf", icon:"auto_stories", title:"মুসহাফ পাঠ", sub:"১৫ লাইনের ইন্দোপাক ও মদিনা মুসহাফ", action:function(){ if(typeof window.qxOpenMushaf === "function") window.qxOpenMushaf(); } },
        { id:"dua", icon:"i_dua", title:"দোয়া ও তাসবিহ", sub:"দোয়া পড়ুন ও তাসবিহ গণনা করুন", action:function(){ setMode("dua"); } },
        { id:"hadith", icon:"library_books", title:"হাদিস", sub:"হাদিসগ্রন্থ ও বিষয়ভিত্তিক পাঠ", action:function(){ setMode("hadith"); } },
        { id:"tafsir", icon:"menu_book", title:"তাফসির", sub:"আয়াতভিত্তিক বিস্তারিত ব্যাখ্যা", action:function(){ tab="tafsir"; renderTabs(); setMode("quran"); } }
      ]
    },
    {
      title: "আরও ব্যবহার করুন",
      items: [
        { id:"tracker", icon:"bar_chart", title:"আমল ট্র্যাকার", sub:"দৈনন্দিন আমলের অগ্রগতি", action:function(){ setMode("tracker"); } },
        { id:"ramadan", icon:"nightlight", title:"রমজান", sub:"রমজানের তথ্য ও আমল", action:function(){ setMode("ramadan"); } },
        { id:"hijri", icon:"calendar_month", title:"হিজরি ক্যালেন্ডার", sub:"হিজরি তারিখ ও মাস", action:function(){ setMode("hijri"); } },
        { id:"asma", icon:"i_asma", title:"আসমাউল হুসনা", sub:"আল্লাহর সুন্দর নামসমূহ", action:function(){ setMode("asma"); } }
      ]
    }
  ];
  const editGroups = groups.map(function(group){
    return { title:group.title, items:group.items.map(function(item){ return { id:item.id, title:item.title, icon:item.icon }; }) };
  });

  const draw = function(){
    app.innerHTML = "";
    app.appendChild(qxPageTools("home", editGroups, draw));

    app.appendChild(qxHomeHero());

    groups.forEach(function(group){
      const section = mk("section", "qx-home-group");
      section.appendChild(mk("h2", "qx-more-tools-divider", group.title));
      const list = mk("div", "qx-list qx-list-spaced qx-vw-" + qxPageView("home"));
      list.classList.add("qx-home-dashboard-grid");
      const arranged = qxPageArrange("home", group.items.map(function(item){ return { id:item.id, item:item }; })).visible;
      arranged.forEach(function(entry){
        const item = entry.item;
        const card = qxRow(item.icon, item.title, item.sub, item.action);
        list.appendChild(card);
      });
      if(arranged.length) section.appendChild(list);
      if(arranged.length) app.appendChild(section);
    });
  };
  draw();
}
// [PAGE: Home Dashboard] end

// [PAGE: My Space] start
function renderMySpace(){
  showOther("সংগ্রহ");
  function _ls(k, def){ try{ const v=JSON.parse(localStorage.getItem(k)); return v!=null?v:def; }catch(e){ return def; } }
  const highlightsCount = (function(){ try{ const h=_ls("highlights",{}); return Object.keys(h).length; }catch(e){ return 0; } })();
  const notesCount = (function(){ try{ const n=_ls("notes",{}); return Object.keys(n).length; }catch(e){ return 0; } })();
  const historyCount = (function(){ try{ const rh=_ls("readingHistory",[]); return Array.isArray(rh)?rh.length:0; }catch(e){ return 0; } })();
  const savedCount = (function(){ try{ return (typeof saved !== "undefined" && saved && Array.isArray(saved.items)) ? saved.items.length : 0; }catch(e){ return 0; } })();
  const groups = [
    {
      title: "আমার সংরক্ষণ",
      items: [
        { id:"saved", icon:"bookmark", title:"বুকমার্ক ও সংরক্ষিত", sub: savedCount? (toBn(savedCount)+" টি সংরক্ষিত আইটেম") : "বুকমার্ক, ফেভারিট ও সংরক্ষিত আইটেম", action:function(){ setMode("saved"); } },
        { id:"highlights", icon:"palette", title:"হাইলাইট", sub: highlightsCount? (toBn(highlightsCount)+" টি আয়াত হাইলাইট করা") : "রঙিন মার্ক করা আয়াত", action:function(){ if(window.qxMySpaceOpen) window.qxMySpaceOpen("highlights"); else setMode("saved"); } },
        { id:"notes", icon:"edit_note", title:"নোট", sub: notesCount? (toBn(notesCount)+" টি নোট") : "আয়াতে যোগ করা ব্যক্তিগত নোট", action:function(){ if(window.qxMySpaceOpen) window.qxMySpaceOpen("notes"); else setMode("saved"); } },
        { id:"collections", icon:"collections_bookmark", title:"স্টাডি কালেকশন", sub:"বিষয়ভিত্তিক সংগ্রহ", action:function(){ if(window.qxMySpaceOpen) window.qxMySpaceOpen("collections"); } }
      ]
    },
    {
      title: "পাঠ ও কার্যক্রম",
      items: [
        { id:"history", icon:"history", title:"পাঠের ইতিহাস", sub: historyCount? (toBn(historyCount)+" টি সাম্প্রতিক পাঠ") : "সাম্প্রতিক পাঠের তালিকা", action:function(){ if(window.qxMySpaceOpen) window.qxMySpaceOpen("history"); } },
        { id:"progress", icon:"query_stats", title:"পাঠের অগ্রগতি", sub:"পড়ার অগ্রগতি ও পরিসংখ্যান", action:function(){ if(window.qxMySpaceOpen) window.qxMySpaceOpen("progress"); } }
      ]
    },
    {
      title: "অধ্যয়ন ও আমল",
      items: [
        { id:"flashcards", icon:"style", title:"ফ্ল্যাশকার্ড ও রিভিশন", sub:"শব্দার্থ ও হিফজ পুনরালোচনা", action:function(){ if(window.qxMySpaceOpen) window.qxMySpaceOpen("flashcards"); } },
        { id:"tracker", icon:"bar_chart", title:"আমল ট্র্যাকার", sub:"প্রতিদিনের অগ্রগতি ও হিসাব", action:function(){ setMode("tracker"); } },
        { id:"khatam", icon:"calendar_month", title:"খতম প্ল্যান", sub:"কুরআন পড়ার পরিকল্পনা", action:function(){ if(typeof window.renderKhatamPopup === "function") window.renderKhatamPopup(); } }
      ]
    }
  ];

  const draw = function(){
    app.innerHTML = "";
    const editGroups = groups.map(function(group){
      return {
        title: group.title,
        items: group.items.map(function(item){
          return { id:item.id, title:item.title, icon:item.icon };
        })
      };
    });
    const tools = qxPageTools("myspace", editGroups, draw);
    app.appendChild(tools);

    const viewClass = "qx-list qx-list-spaced qx-vw-" + qxPageView("myspace");
    groups.forEach(function(group){
      const arranged = qxPageArrange("myspace", group.items.map(function(item){
        return { id:item.id, item:item };
      })).visible;
      if(!arranged.length) return;
      const section = mk("section", "qx-more-group");
      section.appendChild(mk("h2", "qx-more-tools-divider", group.title));
      const list = mk("div", viewClass);
      arranged.forEach(function(entry){
        const item = entry.item;
        list.appendChild(qxRow(item.icon, item.title, item.sub, item.action));
      });
      section.appendChild(list);
      app.appendChild(section);
    });
  };
  draw();
}

/* ===========================================================================
 * [MY-SPACE-DETAIL] start - Highlights, Notes, History, Progress, Collections, Flashcards, Search History
 * =========================================================================== */
(function(){
  function _ls(k, def){ try{ const v=JSON.parse(localStorage.getItem(k)); return v!=null?v:def; }catch(e){ return def; } }
  function _set(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  function _mk(tag, cls, text){ const e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; }

  function renderListPage(title, renderBody){
    if(typeof showOther==="function") showOther(title);
    else { const app=document.getElementById("app"); if(app) app.innerHTML=""; }
    const appEl=document.getElementById("app");
    if(!appEl) return;
    if(typeof renderBody==="function") renderBody(appEl);
  }

  function openAyah(key){
    try{
      const parts=String(key).split(":");
      const s=Number(parts[0]), a=Number(parts[1]);
      if(s>=1 && s<=114 && typeof openSurah==="function"){ openSurah(s, 0, a); return true; }
    }catch(e){}
    return false;
  }

  function renderHighlights(){
    renderListPage("হাইলাইট", function(app){
      const data=_ls("highlights",{});
      const keys=Object.keys(data);
      if(!keys.length){
        const empty=_mk("div","qx-empty"); empty.innerHTML="<b>কোনো হাইলাইট নেই</b><small>আয়াতে লং-প্রেস করে রঙ যোগ করুন</small>";
        app.appendChild(empty); return;
      }
      const list=_mk("div","qx-list qx-list-spaced");
      keys.sort().forEach(k=>{
        const v=data[k];
        const color = typeof v==="object" && v.color ? v.color : "#FFEB3B";
        const row = typeof qxRow==="function" ? qxRow("palette", k, "রঙ: "+color, function(){ openAyah(k); }) : _mk("div","qx-row", k);
        row.style.borderLeft="4px solid "+color;
        const delBtn=_mk("button","qx-btn ghost","মুছুন"); delBtn.type="button";
        delBtn.onclick=function(e){ e.stopPropagation(); delete data[k]; _set("highlights", data); renderHighlights(); if(typeof showToast==="function") showToast("হাইলাইট মুছা হয়েছে"); };
        row.appendChild(delBtn);
        list.appendChild(row);
      });
      app.appendChild(list);
    });
  }

  function renderNotes(){
    renderListPage("{{edit_note}} নোট", function(app){
      const data=_ls("notes",{});
      const keys=Object.keys(data);
      if(!keys.length){
        const empty=_mk("div","qx-empty"); empty.innerHTML="<b>কোনো নোট নেই</b><small>আয়াতে নোট যোগ করুন</small>";
        app.appendChild(empty); return;
      }
      const list=_mk("div","qx-list qx-list-spaced");
      keys.sort().forEach(k=>{
        const txt=data[k]||"";
        const row = typeof qxRow==="function" ? qxRow("edit_note", k, txt.slice(0,80), function(){ openAyah(k); }) : _mk("div","qx-row", k+": "+txt.slice(0,40));
        list.appendChild(row);
      });
      app.appendChild(list);
    });
  }

  function renderHistory(){
    renderListPage("{{history}} পাঠের ইতিহাস", function(app){
      const hist=_ls("readingHistory",[]);
      if(!Array.isArray(hist) || !hist.length){
        const empty=_mk("div","qx-empty"); empty.innerHTML="<b>ইতিহাস খালি</b><small>পড়া শুরু করলে এখানে দেখাবে</small>";
        app.appendChild(empty); return;
      }
      const list=_mk("div","qx-list qx-list-spaced");
      hist.slice(0,50).forEach(item=>{
        const label = item.t==="s" ? "সূরা "+item.n + (item.ayah? " : আয়াত "+item.ayah:"") : item.t==="j" ? "পারা "+item.n : "পৃষ্ঠা "+item.n;
        const time = item.at? new Date(item.at).toLocaleDateString("bn-BD") : "";
        const row = typeof qxRow==="function" ? qxRow("history", label, time, function(){
          if(item.t==="s") openSurah(item.n, item.y||0, item.ayah||null);
          else if(item.t==="j" && typeof openJuz==="function") openJuz(item.n, item.y||0);
          else if(item.t==="m" && typeof window.qxShowMushafPage==="function") window.qxShowMushafPage(item.n);
        }) : _mk("div","qx-row", label);
        list.appendChild(row);
      });
      const clearBtn=_mk("button","qx-btn danger","ইতিহাস মুছুন"); clearBtn.type="button";
      clearBtn.onclick=function(){ if(confirm("ইতিহাস মুছবেন?")){ _set("readingHistory", []); renderHistory(); } };
      app.appendChild(list); app.appendChild(clearBtn);
    });
  }

  function renderProgress(){
    renderListPage("{{query_stats}} অগ্রগতি", function(app){
      const svc = window.qxReadingPosService;
      const prog = svc && typeof svc.getProgress==="function" ? svc.getProgress() : {totalSurahs:114, readSurahs:0, percent:0, last:null};
      const card=_mk("div","ayah qx-sec-card");
      card.appendChild(_mk("div","no", "পড়ার পরিসংখ্যান"));
      const stats=_mk("div","qx-stats");
      stats.innerHTML = "<div style='display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:center'><div style='padding:12px;background:var(--qx-surface);border-radius:12px'><b style='font-size:24px'>"+prog.readSurahs+"</b><br><small>সূরা পড়া</small></div><div style='padding:12px;background:var(--qx-surface);border-radius:12px'><b style='font-size:24px'>"+prog.percent+"%</b><br><small>অগ্রগতি</small></div></div>";
      card.appendChild(stats);
      if(prog.last){
        const lastInfo=_mk("div","qx-muted","শেষ: "+ (prog.last.t==="s"? "সূরা "+prog.last.n : prog.last.t==="m"? "মুসহাফ পৃষ্ঠা "+prog.last.n : "পারা "+prog.last.n));
        card.appendChild(lastInfo);
        const resumeBtn=_mk("button","qx-btn","চালিয়ে যান"); resumeBtn.type="button";
        resumeBtn.onclick=function(){ if(svc && svc.resume && !svc.resume()) { if(typeof showToast==="function") showToast("শেষ অবস্থান পাওয়া যায়নি"); } };
        card.appendChild(resumeBtn);
      }
      app.appendChild(card);
    });
  }

  function renderCollections(){
    renderListPage("{{collections_bookmark}} স্টাডি কালেকশন", function(app){
      const cols=_ls("studyCollections",[]);
      const addBtn=_mk("button","qx-btn","নতুন কালেকশন"); addBtn.type="button";
      addBtn.onclick=function(){
        const name=prompt("কালেকশনের নাম (বাংলা):");
        if(!name || !name.trim()) return;
        cols.push({id:"col_"+Date.now(), name:name.trim(), items:[], createdAt:Date.now()});
        _set("studyCollections", cols); renderCollections();
      };
      app.appendChild(addBtn);
      if(!cols.length){
        const empty=_mk("div","qx-empty"); empty.innerHTML="<b>কোনো কালেকশন নেই</b><small>আয়াত সংগ্রহ করে বিষয়ভিত্তিক পড়ুন</small>";
        app.appendChild(empty); return;
      }
      const list=_mk("div","qx-list qx-list-spaced");
      cols.forEach(col=>{
        const row = typeof qxRow==="function" ? qxRow("folder_open", col.name, (col.items.length)+" টি আয়াত", function(){ renderCollectionDetail(col.id); }) : _mk("div","qx-row", col.name);
        const del=_mk("button","qx-btn ghost","মুছুন"); del.type="button";
        del.onclick=function(e){ e.stopPropagation(); if(confirm("মুছবেন?")){ const idx=cols.findIndex(c=>c.id===col.id); if(idx>=0){ cols.splice(idx,1); _set("studyCollections", cols); renderCollections(); } } };
        row.appendChild(del);
        list.appendChild(row);
      });
      app.appendChild(list);
    });
  }

  function renderCollectionDetail(colId){
    renderListPage("{{folder_open}} কালেকশন", function(app){
      const cols=_ls("studyCollections",[]);
      const col=cols.find(c=>c.id===colId);
      if(!col){ app.appendChild(_mk("div","qx-muted","কালেকশন পাওয়া যায়নি")); return; }
      const head=_mk("div","ayah qx-sec-card"); head.appendChild(_mk("b","",col.name)); head.appendChild(_mk("small","",col.items.length+" টি আয়াত"));
      const input=_mk("input","qx-input"); input.type="text"; input.placeholder="সূরা:আয়াত যেমন 2:255";
      const addBtn=_mk("button","qx-btn","যোগ করুন"); addBtn.type="button";
      addBtn.onclick=function(){
        const v=input.value.trim();
        if(!/^\d{1,3}:\d{1,3}$/.test(v)){ alert("ফরম্যাট: সূরা:আয়াত"); return; }
        if(!col.items.includes(v)){ col.items.push(v); _set("studyCollections", cols); renderCollectionDetail(colId); }
        input.value="";
      };
      head.appendChild(input); head.appendChild(addBtn);
      app.appendChild(head);
      const list=_mk("div","qx-list qx-list-spaced");
      col.items.forEach(key=>{
        const row = typeof qxRow==="function" ? qxRow("bookmark", key, "", function(){ openAyah(key); }) : _mk("div","qx-row", key);
        const rm=_mk("button","qx-btn ghost","বাদ"); rm.type="button";
        rm.onclick=function(e){ e.stopPropagation(); col.items=col.items.filter(k=>k!==key); _set("studyCollections", cols); renderCollectionDetail(colId); };
        row.appendChild(rm);
        list.appendChild(row);
      });
      app.appendChild(list);
      const back=_mk("button","qx-btn ghost","ফিরে যান"); back.type="button"; back.onclick=renderCollections;
      app.appendChild(back);
    });
  }

  function renderFlashcards(){
    renderListPage("{{style}} ফ্ল্যাশকার্ড", function(app){
      const cards=_ls("flashcards",[]);
      const due = cards.filter(c=> !c.due || c.due <= Date.now());
      const card=_mk("div","ayah qx-sec-card");
      card.appendChild(_mk("b","", "মোট "+cards.length+" টি, আজ "+due.length+" টি রিভিশন"));
      const explain=_mk("small","qx-muted","আয়াত মুখস্থ করতে ফ্ল্যাশকার্ড ব্যবহার করুন। box 0-5, due তারিখ অনুযায়ী পুনরালোচনা।");
      card.appendChild(explain);
      const startBtn=_mk("button","qx-btn","আজকের রিভিশন শুরু"); startBtn.type="button";
      startBtn.onclick=function(){ if(!due.length){ alert("আজ কোনো কার্ড নেই"); return; } startFlashcardSession(due); };
      card.appendChild(startBtn);
      const addRow=_mk("div",""); const inp=_mk("input","qx-input"); inp.placeholder="সূরা:আয়াত যেমন 112:1";
      const addB=_mk("button","qx-btn","যোগ"); addB.type="button";
      addB.onclick=function(){
        const k=inp.value.trim(); if(!/^\d{1,3}:\d{1,3}$/.test(k)){ alert("ফরম্যাট ভুল"); return; }
        if(cards.some(c=>c.key===k)){ alert("আগে আছে"); return; }
        cards.push({key:k, box:0, due:Date.now(), interval:0}); _set("flashcards", cards); renderFlashcards();
      };
      addRow.appendChild(inp); addRow.appendChild(addB); card.appendChild(addRow);
      app.appendChild(card);
      const list=_mk("div","qx-list qx-list-spaced");
      cards.slice(0,100).forEach(c=>{
        const row = typeof qxRow==="function" ? qxRow("auto_stories", c.key, "Box "+c.box+" · "+(c.due? new Date(c.due).toLocaleDateString("bn-BD"):""), function(){ openAyah(c.key); }) : _mk("div","qx-row", c.key);
        const rm=_mk("button","qx-btn ghost","মুছুন"); rm.type="button"; rm.onclick=function(e){ e.stopPropagation(); const idx=cards.findIndex(x=>x.key===c.key); if(idx>=0){ cards.splice(idx,1); _set("flashcards", cards); renderFlashcards(); } };
        row.appendChild(rm); list.appendChild(row);
      });
      app.appendChild(list);
    });
  }

  function startFlashcardSession(sessionCards){
    renderListPage("{{auto_stories}} রিভিশন", function(app){
      let idx=0;
      const showCard=function(){
        if(idx>=sessionCards.length){ app.innerHTML=""; const done=_mk("div","qx-empty"); done.innerHTML="<b>শেষ!</b><small>আজকের সব কার্ড রিভিশন হয়েছে</small>"; app.appendChild(done); return; }
        const c=sessionCards[idx];
        app.innerHTML="";
        const box=_mk("div","ayah qx-sec-card");
        box.appendChild(_mk("b","",c.key));
        box.appendChild(_mk("div","qx-muted","Box "+c.box+" · এই আয়াত মনে আছে?"));
        const openBtn=_mk("button","qx-btn ghost","আয়াত খুলুন"); openBtn.type="button"; openBtn.onclick=function(){ openAyah(c.key); };
        const btns=_mk("div","qx-flex");
        const hard=_mk("button","qx-btn danger","ভুলে গেছি"); hard.type="button";
        const ok=_mk("button","qx-btn","মনে আছে"); ok.type="button";
        const apply=function(correct){
          const all=_ls("flashcards",[]);
          const found=all.find(x=>x.key===c.key);
          if(found){
            if(correct){ found.box=Math.min(5, (found.box||0)+1); found.interval = found.box===0?0: found.box===1?1: found.box===2?3: found.box===3?7: found.box===4?21:45; }
            else { found.box=0; found.interval=0; }
            found.due = Date.now() + found.interval*24*60*60*1000;
            _set("flashcards", all);
          }
          idx++; showCard();
        };
        hard.onclick=function(){ apply(false); };
        ok.onclick=function(){ apply(true); };
        btns.appendChild(hard); btns.appendChild(ok);
        box.appendChild(openBtn); box.appendChild(btns);
        app.appendChild(box);
      };
      showCard();
    });
  }

  function renderMySpaceUtilityPage(title, description, icon, actionLabel, action){
    renderListPage(title, function(app){
      const card = _mk("div", "ayah qx-sec-card");
      const row = _mk("div", "no");
      row.appendChild(_mk("span", "ms", icon));
      row.appendChild(_mk("b", "", title));
      card.appendChild(row);
      card.appendChild(_mk("p", "qx-muted", description));
      if(actionLabel && typeof action === "function"){
        const button = _mk("button", "qx-btn", actionLabel);
        button.type = "button";
        button.onclick = action;
        card.appendChild(button);
      }
      app.appendChild(card);
    });
  }

  function renderMySpaceProfilePage(){
    renderListPage("প্রোফাইল", function(app){
      const card = _mk("section", "qx-pf-card");
      const accountControls = _mk("div", "qx-profile-account-controls");
      if(window.QXCloudSync && typeof window.QXCloudSync.renderAccount === "function"){
        window.QXCloudSync.renderAccount(accountControls);
      }else{
        accountControls.appendChild(_mk("p", "qx-muted", "Cloud Sync মডিউল লোড হয়নি।"));
      }
      card.appendChild(accountControls);
      app.appendChild(card);

      app.appendChild(_mk("h4", "qx-gh", "ব্যাকআপ ও ডেটা"));
      const dataList = _mk("div", "qx-list qx-list-spaced");
      dataList.appendChild(qxRow("backup", "Backup & Restore", "লোকাল ব্যাকআপ তৈরি করুন অথবা আগের ডেটা ফিরিয়ে আনুন", function(){
        if(typeof window.openGridPopup === "function") window.openGridPopup("backup");
        else if(typeof showToast === "function") showToast("Backup & Restore এখন খোলা যাচ্ছে না।");
      }));
      app.appendChild(dataList);
      // Last backup status: a light reminder after 30 days or when none exists.
      const lastBackup = typeof window.qxLastBackupInfo === "function" ? window.qxLastBackupInfo() : null;
      const backupStatus = !lastBackup ? "এখনো কোনো ব্যাকআপ নেওয়া হয়নি। "
        : lastBackup.days >= 30 ? "সর্বশেষ ব্যাকআপ " + lastBackup.date + " (" + lastBackup.days.toLocaleString("bn-BD") + " দিন আগে)। নতুন একটি Backup রাখুন। "
        : "সর্বশেষ ব্যাকআপ: " + lastBackup.date + "। ";
      app.appendChild(_mk("p", "qx-pf-hint", backupStatus + "বুকমার্ক, নোট ও পাঠের ইতিহাস এই ডিভাইসেই থাকে। ডিভাইস বদলানোর আগে একটি Backup রাখুন।"));

      app.appendChild(_mk("h4", "qx-gh", "অ্যাপ"));
      const aboutList = _mk("div", "qx-list qx-list-spaced");
      aboutList.appendChild(qxRow("info", "Quranix সম্পর্কে", "অ্যাপের পরিচিতি ও তথ্যসূত্র", function(){
        if(typeof window.openGridPopup === "function") window.openGridPopup("about");
      }));
      app.appendChild(aboutList);
    });
  }

  window.qxMySpaceOpen = function(type){
    switch(type){
      case "profile":
        renderMySpaceProfilePage();
        break;
      case "highlights": renderHighlights(); break;
      case "notes": renderNotes(); break;
      case "history": renderHistory(); break;
      case "progress": renderProgress(); break;
      case "collections": renderCollections(); break;
      case "flashcards": renderFlashcards(); break;
      default: if(typeof renderMySpace==="function") renderMySpace(); break;
    }
  };

  // qxResumeLastAudio lives in quran.js; the old copy here replaced it with a broken one.
})();

/* [MY-SPACE-DETAIL] end */

// [PAGE: Section (generic list pages)] start

// [PAGE: Section (generic list pages)] start
function qxSecSource(card, ref){
  if(!ref) return;
  card.appendChild(qxNmSource(String(ref).replace(/^সূত্র:\s*/, "")));
}
function qxSecQuote(card, q){
  const ar = mk("div", "ar", q.ar);
  ar.dir = "rtl"; ar.lang = "ar";
  card.appendChild(ar);
  card.appendChild(mk("div", "bn", q.bn));
  qxSecSource(card, q.ref);
}
function qxRamadanDates(fromDate){
  const fmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { month:"numeric", year:"numeric" });
  const partsOf = d => {
    const p = fmt.formatToParts(d);
    return { month:Number((p.find(x => x.type === "month") || {}).value), year:Number((p.find(x => x.type === "year") || {}).value) };
  };
  const start = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
  const hits = [];
  let active = null;
  for(let i=0;i<430;i++){
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate()+i);
    const h = partsOf(d);
    if(h.month === 9){
      if(!active || active.year !== h.year){ active = { year:h.year, dates:[] }; hits.push(active); }
      active.dates.push(new Date(d.getFullYear(),d.getMonth(),d.getDate()));
    } else if(active && active.dates.length) active = null;
  }
  return hits;
}
function qxRenderRamadanCalendar(page){
  const now = new Date();
  let periods = [];
  try { periods = qxRamadanDates(now); } catch(e){}
  const current = periods.find(p => p.dates.some(d => d.toDateString() === new Date(now.getFullYear(),now.getMonth(),now.getDate()).toDateString()));
  const period = current || periods[0];
  const card = mk("section","qx-rm-calendar");
  const head = mk("div","qx-rm-head");
  head.append(mk("b","","রমজানের ক্যালেন্ডার"),mk("small","",period ? (current ? "চলমান রমজান" : "পরবর্তী রমজান") : "তারিখ নির্ণয় করা যায়নি"));
  card.appendChild(head);
  if(!period || !period.dates.length){
    card.appendChild(mk("p","note","এই ব্রাউজারে হিজরি ক্যালেন্ডার সমর্থিত নয়।"));
  } else {
    const locRow = mk("div","qx-rm-location");
    locRow.append(mk("span","","সময় গণনার স্থান: "+(loc && loc.n ? loc.n : "নির্ধারিত নয়")));
    const locBtn = mk("button","qx-rm-loc-btn","লোকেশন পরিবর্তন");
    locBtn.type = "button";
    locBtn.onclick = function(){ prayerSubTab="times"; setMode("prayer"); };
    locRow.appendChild(locBtn); card.appendChild(locRow);
    const table = mk("div","qx-rm-days");
    const todayKey = new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();
    period.dates.forEach(function(d,i){
      const times = calcDay(d,loc.lat,loc.lng,asrF);
      const row = mk("div","qx-rm-day"+(d.getTime()===todayKey?" today":""));
      const dateText = d.toLocaleDateString("bn-BD",{weekday:"short",day:"numeric",month:"short"});
      row.append(mk("b","",""+toBn(i+1)),mk("span","qx-rm-date",dateText),mk("span","qx-rm-time","সেহরি শেষ "+(times.fajr?fmtTime(times.fajr):"—")),mk("span","qx-rm-time","ইফতার "+(times.maghrib?fmtTime(times.maghrib):"—")));
      table.appendChild(row);
    });
    card.appendChild(table);
    card.appendChild(mk("small","qx-rm-note","সময়গুলো নির্বাচিত লোকেশন ও নামাজের সময় গণনার পদ্ধতি অনুযায়ী হিসাব করা। স্থানীয় ইসলামিক কর্তৃপক্ষের ঘোষণার সঙ্গে সামান্য পার্থক্য হতে পারে।"));
  }
  page.appendChild(card);
}
function renderSection(key){
  const sc = QX_SECTIONS[key];
  showOther("{{" + sc.icon + "}} " + sc.title);
  const page = mk("div", "qx-nm qx-sec-page" + (key === "kalima" ? " qx-kalima-page" : ""));
  if(key === "ramadan"){
    qxRenderRamadanCalendar(page);
    const intro = mk("div", "ayah qx-sec-card");
    const head = mk("div", "no");
    head.appendChild(mk("span", "ayah-number", "রমজান — রোজা ও রমজানের আমল"));
    intro.appendChild(head);
    intro.appendChild(mk("div", "bn", RAMADAN_ARTICLE.intro));
    page.appendChild(intro);
    RAMADAN_ARTICLE.quotes.forEach(function(q){
      const card = mk("div", "ayah qx-sec-card");
      const h = mk("div", "no");
      h.appendChild(mk("span", "ayah-number", q.kind));
      card.appendChild(h);
      qxSecQuote(card, q);
      page.appendChild(card);
    });
  } else if(key === "kalima"){
    KALIMA_DATA.forEach(function(k){
      const card = mk("div", "ayah qx-sec-card");
      const h = mk("div", "no qx-sec-head");
      const left = mk("div", "qx-sec-left");
      left.appendChild(mk("span", "qx-num-badge", k.num));
      left.appendChild(mk("span", "ayah-number qx-sec-title", k.title));
      h.appendChild(left);
      const arrow = mk("span", "qx-tri-badge", "{{keyboard_arrow_down}}");
      h.appendChild(arrow);
      h.onclick = function(){
        const isOpen = card.classList.toggle("open");
        arrow.textContent = isOpen ? "{{keyboard_arrow_up}}" : "{{keyboard_arrow_down}}";
      };
      card.appendChild(h);
      const body = mk("div", "qx-sec-body");
      qxSecQuote(body, k);
      card.appendChild(body);
      page.appendChild(card);
    });
  } else {
    const card = mk("div", "ayah qx-sec-card");
    const empty = mk("div", "qx-empty");
    empty.innerHTML = "<b>এই বিভাগে এখনো কিছু যোগ হয়নি</b><small>কনটেন্ট যুক্ত হলে এখানে তালিকা আকারে দেখা যাবে।</small>";
    card.appendChild(empty);
    page.appendChild(card);
  }
  app.appendChild(page);
}
// [PAGE: Section (generic list pages)] end

// [PAGE: Saved (+ sheet/confirm helpers)] start
/* --- Saved page --- */
var savedView = "cat";
var savedFolder = null;
function qxSheet(title, build){
  const ov = mk("div", "sheet-ov"), box = mk("div", "sheet-box"), head = mk("div", "sheet-head");
  const x = mk("button"); x.type = "button"; x.textContent = "{{close}}";
  const close = () => ov.remove();
  x.onclick = close; ov.onclick = (e) => { if (e.target === ov) close(); };
  head.appendChild(mk("span", "", title)); head.appendChild(x); box.appendChild(head);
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
function qxConfirm(text, okLabel, ok){
  qxSheet(text, function(box, close){
    const go = mk("button", "qx-btn danger", okLabel); go.type = "button";
    go.onclick = function(){ close(); ok(); };
    const no = mk("button", "qx-btn ghost", "বাতিল"); no.type = "button"; no.onclick = close;
    box.appendChild(go); box.appendChild(no);
  });
}
function qxMoveItem(it, after){
  qxSheet("ফোল্ডার বাছাই করুন", function(box, close){
    const list = mk("div", "qx-list");
    [[null, "ফোল্ডার ছাড়া"]].concat(saved.folders.map(f => [f.id, f.name])).forEach(function(o){
      const cur = (o[0] === null && !it.f) || o[0] === it.f;
      list.appendChild(qxRow(cur ? "check" : "folder_open", o[1], "", function(){ it.f = o[0]; qxSaveStore(); close(); showToast("সরানো হয়েছে"); after(); }));
    });
    box.appendChild(list);
    const nf = mk("button", "qx-btn", "নতুন ফোল্ডার বানান"); nf.type = "button";
    nf.onclick = function(){ close(); qxAskName("নতুন ফোল্ডার", "", function(name){ const f = { id: "f" + Date.now(), name: name }; saved.folders.push(f); it.f = f.id; qxSaveStore(); showToast("ফোল্ডারে সরানো হয়েছে"); after(); }); };
    box.appendChild(nf);
  });
}
function qxSavedHadithQuickMenu(key, h, after, memorizedView){
  const actions = mk("div", "ayah-actions qx-saved-hadith-actions");
  const more = mk("button", "more-btn", "{{more_horiz}}");
  more.type = "button";
  more.setAttribute("aria-label", "হাদিসের আরও বিকল্প");
  more.setAttribute("aria-haspopup", "menu");
  more.setAttribute("aria-expanded", "false");
  more.title = "আরও";
  const menu = mk("div", "ayah-menu");
  menu.setAttribute("role", "menu");
  const closeMenu = function(){ menu.classList.remove("open", "open-up", "align-left"); more.setAttribute("aria-expanded", "false"); };
  const text = [h.title || "", h.ar || "", h.bn || "", h.ref || ""].filter(Boolean).join("\n");
  const add = function(label, fn){
    const item = mk("button", "", label);
    item.type = "button";
    item.setAttribute("role", "menuitem");
    item.onclick = function(e){ e.stopPropagation(); closeMenu(); fn(); };
    menu.appendChild(item);
  };
  add("{{open_in_new}} বিস্তারিত খুলুন", function(){
    const p = String(key || "").split(":");
    if (p.length === 2 && window.openHadithDetail) window.openHadithDetail(p[0], Number(p[1]));
    else showToast("এই হাদিসের বিস্তারিত পাওয়া যায়নি");
  });
  add("{{share}} শেয়ার করুন", function(){
    if (typeof shareTextOrCopy === "function") shareTextOrCopy(text + "\n— Quranix", h.title || "হাদিস", "শেয়ার করা যায়নি, টেক্সট কপি করা হয়েছে!");
    else showToast("শেয়ার করা যাচ্ছে না");
  });
  add("{{content_copy}} কপি করুন", function(){
    if (typeof copyText === "function") copyText(text + "\n— Quranix", "হাদিস কপি হয়েছে!");
    else showToast("কপি করা যাচ্ছে না");
  });
  add(memorizedView ? "{{check_circle}} মুখস্থ চিহ্ন সরান" : "{{check_circle}} মুখস্থ চিহ্নিত করুন", function(){
    let m = {};
    try { m = JSON.parse(localStorage.getItem("quranix_hadith_mem") || "{}") || {}; } catch(e){}
    if (m[key]) delete m[key]; else m[key] = 1;
    try { localStorage.setItem("quranix_hadith_mem", JSON.stringify(m)); } catch(e){}
    showToast(m[key] ? "মুখস্থ চিহ্নিত হয়েছে" : "মুখস্থ চিহ্ন সরানো হয়েছে");
    if (memorizedView && !m[key] && typeof after === "function") after();
  });
  more.onclick = function(e){
    e.stopPropagation();
    const wasOpen = menu.classList.contains("open");
    document.querySelectorAll(".ayah-menu.open").forEach(function(m){
      m.classList.remove("open", "open-up", "align-left");
      const trigger = m.parentElement && m.parentElement.querySelector(".more-btn");
      if (trigger) trigger.setAttribute("aria-expanded", "false");
    });
    if (wasOpen) return;
    menu.classList.add("open");
    more.setAttribute("aria-expanded", "true");
    const rect = more.getBoundingClientRect();
    if (rect.right > window.innerWidth - 12) menu.classList.add("align-left");
    if (rect.bottom + Math.min(menu.scrollHeight || 240, 320) > window.innerHeight - 12 && rect.top > window.innerHeight / 2) menu.classList.add("open-up");
  };
  actions.appendChild(more);
  actions.appendChild(menu);
  return actions;
}
function qxEditSavedItem(it, after){
  const colors = [
    ["", "ডিফল্ট"], ["yellow", "হলুদ"], ["green", "সবুজ"],
    ["blue", "নীল"], ["pink", "গোলাপি"], ["purple", "বেগুনি"]
  ];
  qxSheet("বুকমার্ক সাজান", function(box, close){
    const input = mk("input", "qx-input");
    input.type = "text"; input.maxLength = 80;
    input.placeholder = "নিজের নাম (ঐচ্ছিক)";
    input.value = it.label || "";
    box.appendChild(input);
    const choices = mk("div", "qx-saved-color-choices");
    let selected = it.color || "";
    colors.forEach(function(entry){
      const b = mk("button", "qx-saved-color");
      b.type = "button"; b.dataset.color = entry[0]; b.title = entry[1];
      b.setAttribute("aria-label", entry[1]);
      b.setAttribute("aria-pressed", selected === entry[0] ? "true" : "false");
      if (selected === entry[0]) b.classList.add("on");
      b.onclick = function(){
        selected = entry[0];
        choices.querySelectorAll("button").forEach(function(button){
          const on = button.dataset.color === selected;
          button.classList.toggle("on", on);
          button.setAttribute("aria-pressed", on ? "true" : "false");
        });
      };
      choices.appendChild(b);
    });
    box.appendChild(mk("div", "qx-muted", "রং"));
    box.appendChild(choices);
    const save = mk("button", "qx-btn", "সংরক্ষণ করুন"); save.type = "button";
    save.onclick = function(){
      it.label = input.value.trim().slice(0, 80) || null;
      it.color = selected || null;
      qxSaveStore(); close(); after();
    };
    box.appendChild(save);
    setTimeout(function(){ input.focus(); }, 60);
  });
}
function qxSavedEntry(it, after){
  const wrap = mk("div", "qx-saved"), body = mk("div", "qx-saved-body");
  if (["yellow", "green", "blue", "pink", "purple"].includes(it.color)) wrap.dataset.savedColor = it.color;
  if (it.label) wrap.appendChild(mk("div", "qx-saved-label", it.label));
  wrap.appendChild(body);
  const sn = it.snap || {};
  if (it.c === "quran") {
    const p = it.id.split(":").map(Number);
    body.appendChild(mk("div", "msg", "লোড হচ্ছে…"));
    loadSurahAyahs(p[0]).then(function(list){
      const a = list[p[1] - 1]; body.innerHTML = "";
      if (!a) { body.appendChild(mk("div", "msg", "আয়াত পাওয়া যায়নি")); return; }
      body.appendChild(ayahCard(((window.QX_BN_SURAH && window.QX_BN_SURAH[a.s.number - 1]) ? "সূরা " + window.QX_BN_SURAH[a.s.number - 1] : a.s.englishName) + " · আয়াত " + toBn(a.no), cleanText(a), a.bn, a, false));
    }).catch(function(){ body.innerHTML = ""; body.appendChild(mk("div", "msg", "লোড করা যায়নি।")); });
  } else if (it.c === "hadith") {
    const h = mk("div", "ayah qx-saved-hadith");
    const head = mk("div", "no");
    const bookNames = {
      bukhari: "বুখারী",
      muslim: "মুসলিম",
      abudawud: "আবু দাউদ",
      tirmidhi: "তিরমিজি",
      nasai: "নাসাঈ",
      ibnmajah: "ইবনে মাজাহ"
    };
    const savedTitle = sn.book
      ? "[" + (bookNames[sn.book] || sn.book) + " - " + (sn.title || "") + "]"
      : (sn.title || "");
    head.appendChild(mk("span", "ayah-number", savedTitle));
    head.appendChild(qxSavedHadithQuickMenu(it.id, { title: sn.title, ar: sn.ar, bn: sn.bn, ref: sn.ref }, after, false));
    h.appendChild(head);
    h.appendChild(mk("div", "ar", sn.ar || ""));
    h.appendChild(mk("div", "bn", sn.bn || ""));
    if (sn.ref) h.appendChild(mk("div", "ref", sn.ref));
    body.appendChild(h);
  } else {
    const c = ayahCard(sn.title || it.id, sn.ar || "", sn.bn || "", null);
    if (sn.src) c.appendChild(mk("div", "src", "সূত্র: " + sn.src));
    body.appendChild(c);
  }
  const act = mk("div", "qx-saved-act");
  const edit = mk("button", "qx-link"); edit.type = "button"; edit.innerHTML = "{{edit}} নাম ও রং"; edit.onclick = function(){ qxEditSavedItem(it, after); };
  const mv = mk("button", "qx-link"); mv.type = "button"; mv.innerHTML = "{{folder_open}} ফোল্ডারে সরান"; mv.onclick = function(){ qxMoveItem(it, after); };
  const rm = mk("button", "qx-link danger"); rm.type = "button"; rm.innerHTML = "{{delete}} সরান";
  rm.onclick = function(){ savedToggle(it.c, it.id); showToast("সংরক্ষণ সরানো হয়েছে"); after(); };
  act.appendChild(edit); act.appendChild(mv); act.appendChild(rm); wrap.appendChild(act);
  return wrap;
}
function qxSavedEmpty(text){
  const box = mk("div", "qx-list"), e = mk("div", "qx-empty");
  e.innerHTML = "<b>" + text + "</b><small>আয়াত, হাদিস বা দোয়ার পাশের {{star}} চাপলে এখানে জমা হবে।</small>";
  box.appendChild(e); app.appendChild(box);
}
function renderSaved(){
  showOther("{{star:f}} সংরক্ষিত");
  const seg = mk("div", "qx-seg");
  [["cat", "ক্যাটাগরি"], ["read", "পড়া"], ["folders", "আমার ফোল্ডার"], ["mem", "মুখস্থ"]].forEach(function(o){
    const b = mk("button", o[0] === savedView ? "on" : "", o[1]); b.type = "button";
    b.onclick = function(){ savedView = o[0]; savedFolder = null; renderSaved(); };
    seg.appendChild(b);
  });
  app.appendChild(seg);
  if (savedView === "cat") renderSavedByCategory();
  else if (savedView === "read") renderSavedRead();
  else if (savedView === "mem") renderSavedMemorized();
  else renderSavedFolders();
}
/* Memorized tab: ayahs and hadith marked "Mark as memorized" in the ⋯ menu are collected here. */
function qxMemAyahEntry(key, after){
  const wrap = mk("div", "qx-saved"), body = mk("div", "qx-saved-body");
  wrap.appendChild(body);
  const p = key.split(":").map(Number);
  body.appendChild(mk("div", "msg", "লোড হচ্ছে…"));
  loadSurahAyahs(p[0]).then(function(list){
    const a = list[p[1] - 1]; body.innerHTML = "";
    if (!a) { body.appendChild(mk("div", "msg", "আয়াত পাওয়া যায়নি")); return; }
    body.appendChild(ayahCard(((window.QX_BN_SURAH && window.QX_BN_SURAH[a.s.number - 1]) ? "সূরা " + window.QX_BN_SURAH[a.s.number - 1] : a.s.englishName) + " · আয়াত " + toBn(a.no), cleanText(a), a.bn, a, false));
  }).catch(function(){ body.innerHTML = ""; body.appendChild(mk("div", "msg", "লোড করা যায়নি।")); });
  const act = mk("div", "qx-saved-act");
  const rm = mk("button", "qx-link danger"); rm.type = "button"; rm.innerHTML = "{{delete}} মুখস্থ সরান";
  rm.onclick = function(){ if (window.qxHifzRemove) window.qxHifzRemove(key); showToast("মুখস্থ চিহ্ন সরানো হয়েছে"); after(); };
  act.appendChild(rm); wrap.appendChild(act);
  return wrap;
}
function qxMemHadithEntry(key, after){
  const wrap = mk("div", "qx-saved"), body = mk("div", "qx-saved-body");
  wrap.appendChild(body);
  const p = key.split(":"), h = (typeof HADITH_DATA !== "undefined" && HADITH_DATA[p[0]]) ? HADITH_DATA[p[0]][Number(p[1])] : null;
  const box = mk("div", "hadith-item qx-saved-hadith");
  if (h) {
    const data = { title: h[0], ar: h[1], bn: h[2], ref: h[3] };
    const head = mk("div", "qx-saved-hadith-head");
    head.appendChild(mk("b", "", h[0] || ""));
    head.appendChild(qxSavedHadithQuickMenu(key, data, after, true));
    box.appendChild(head);
    box.appendChild(mk("div", "ar", h[1] || ""));
    box.appendChild(mk("div", "qx-sn", h[2] || ""));
    box.appendChild(mk("div", "ref", h[3] || ""));
  } else box.appendChild(mk("div", "msg", "হাদিস পাওয়া যায়নি"));
  body.appendChild(box);
  const act = mk("div", "qx-saved-act");
  const rm = mk("button", "qx-link danger"); rm.type = "button"; rm.innerHTML = "{{delete}} মুখস্থ সরান";
  rm.onclick = function(){
    let m = {}; try { m = JSON.parse(localStorage.getItem("quranix_hadith_mem") || "{}") || {}; } catch(e){}
    delete m[key]; try { localStorage.setItem("quranix_hadith_mem", JSON.stringify(m)); } catch(e){}
    showToast("মুখস্থ চিহ্ন সরানো হয়েছে"); after();
  };
  act.appendChild(rm); wrap.appendChild(act);
  return wrap;
}
function renderSavedMemorized(){
  const ayahKeys = (window.qxHifzList ? window.qxHifzList() : []).filter(function(k){ return /^\d+:\d+$/.test(k); }).sort(function(x, y){
    const a = x.split(":").map(Number), b = y.split(":").map(Number); return (a[0] - b[0]) || (a[1] - b[1]);
  });
  let hm = {}; try { hm = JSON.parse(localStorage.getItem("quranix_hadith_mem") || "{}") || {}; } catch(e){}
  const hadithKeys = Object.keys(hm).filter(function(k){ return hm[k]; });
  if (!ayahKeys.length && !hadithKeys.length) {
    const box = mk("div", "qx-list"), e = mk("div", "qx-empty");
    e.innerHTML = "<b>কিছু মুখস্থ চিহ্নিত নেই</b><small>আয়াত বা হাদিসের ⋯ মেনু থেকে “মুখস্থ চিহ্নিত করুন” চাপলে এখানে জমা হবে।</small>";
    box.appendChild(e); app.appendChild(box); return;
  }
  if (ayahKeys.length) {
    app.appendChild(mk("div", "qx-gh", "কুরআন · " + toBn(ayahKeys.length)));
    ayahKeys.forEach(function(k){ app.appendChild(qxMemAyahEntry(k, renderSaved)); });
  }
  if (hadithKeys.length) {
    app.appendChild(mk("div", "qx-gh", "হাদিস · " + toBn(hadithKeys.length)));
    hadithKeys.forEach(function(k){ app.appendChild(qxMemHadithEntry(k, renderSaved)); });
  }
}
function qxReadHadithEntry(key, item, after){
  const wrap = mk("div", "qx-saved"), body = mk("div", "qx-saved-body");
  const h = mk("div", "ayah qx-saved-hadith");
  const parts = String(key).split("|");
  const collectionNames = {
    "Bukhari": "সহিহ আল-বুখারি",
    "Muslim": "সহিহ মুসলিম",
    "AbuDaud": "সুনান আবু দাউদ",
    "At-tirmizi": "জামে আত-তিরমিজি",
    "Al-Nasai": "সুনান আন-নাসাঈ",
    "Ibne-Mazah": "সুনান ইবনে মাজাহ"
  };
  const data = item && typeof item === "object" ? item : {};
  const book = data.book || collectionNames[parts[1]] || parts[1] || "হাদিস";
  const title = data.title || ("হাদিস " + toBn(parts[2] || ""));
  const head = mk("div", "no");
  head.appendChild(mk("span", "ayah-number", "[" + book + " - " + title + "]"));
  h.appendChild(head);
  if (data.ar) h.appendChild(mk("div", "ar", data.ar));
  if (data.bn) h.appendChild(mk("div", "bn", data.bn));
  if (data.en) h.appendChild(mk("div", "ref", data.en));
  if (data.ref) h.appendChild(mk("div", "ref", data.ref));
  if (!data.ar && !data.bn) h.appendChild(mk("div", "ref", "আগের পড়া-চিহ্নে হাদিসের লেখা সংরক্ষিত ছিল না।"));
  body.appendChild(h);
  wrap.appendChild(body);
  const act = mk("div", "qx-saved-act");
  const unread = mk("button", "qx-link danger", "{{check_circle}} পড়া হয়নি");
  unread.type = "button";
  unread.onclick = function(){
    hadithReadToggle(key);
    showToast("পড়া তালিকা থেকে সরানো হয়েছে");
    after();
  };
  act.appendChild(unread);
  wrap.appendChild(act);
  return wrap;
}
function renderSavedRead(){
  const readMap = typeof hadithReadMap === "function" ? hadithReadMap() : {};
  const keys = Object.keys(readMap).filter(function(key){ return !!readMap[key]; }).sort(function(a, b){
    const av = readMap[a], bv = readMap[b];
    const at = av && typeof av === "object" ? Number(av.ts || 0) : Number(av || 0);
    const bt = bv && typeof bv === "object" ? Number(bv.ts || 0) : Number(bv || 0);
    return bt - at;
  });
  if (!keys.length) {
    const box = mk("div", "qx-list"), empty = mk("div", "qx-empty");
    empty.innerHTML = "<b>এখনো কোনো হাদিস পড়া হিসেবে চিহ্নিত নেই</b><small>হাদিসের কার্ডে “পড়া হয়েছে” বাটন চাপলে এখানে দেখা যাবে।</small>";
    box.appendChild(empty);
    app.appendChild(box);
    return;
  }
  app.appendChild(mk("div", "qx-gh", "হাদিস · " + toBn(keys.length)));
  keys.forEach(function(key){ app.appendChild(qxReadHadithEntry(key, readMap[key], renderSaved)); });
}
function qxRenderSavedItems(items, after){
  const tools = mk("div", "qx-saved-tools");
  const search = mk("input", "qx-input");
  search.type = "search"; search.placeholder = "নাম, বিষয় বা পরিচিতি দিয়ে খুঁজুন";
  search.setAttribute("aria-label", "সংরক্ষিত আইটেম খুঁজুন");
  const sort = mk("select", "qx-input");
  sort.setAttribute("aria-label", "তালিকা সাজান");
  [["new", "নতুন আগে"], ["old", "পুরোনো আগে"], ["name", "নাম অনুযায়ী"]].forEach(function(opt){
    const o = document.createElement("option"); o.value = opt[0]; o.textContent = opt[1]; sort.appendChild(o);
  });
  let query = "";
  function render(){
    const q = query.toLocaleLowerCase();
    const filtered = items.filter(function(it){
      const sn = it.snap || {};
      const text = [it.label, it.id, sn.title, sn.book, sn.ref, sn.src, sn.ar, sn.bn, sn.en]
        .filter(Boolean).join(" ").toLocaleLowerCase();
      return !q || text.includes(q);
    });
    filtered.sort(function(a, b){
      if (sort.value === "name") {
        const an = (a.label || (a.snap && a.snap.title) || a.id || "").toLocaleLowerCase();
        const bn = (b.label || (b.snap && b.snap.title) || b.id || "").toLocaleLowerCase();
        return an.localeCompare(bn, "bn");
      }
      return sort.value === "old" ? a.ts - b.ts : b.ts - a.ts;
    });
    list.innerHTML = "";
    if (!filtered.length) {
      const empty = mk("div", "qx-empty");
      empty.innerHTML = "<b>কোনো মিল পাওয়া যায়নি</b><small>অন্য শব্দ দিয়ে খুঁজুন।</small>";
      list.appendChild(empty);
      return;
    }
    filtered.forEach(function(it){ list.appendChild(qxSavedEntry(it, after)); });
  }
  search.addEventListener("input", function(){ query = search.value.trim(); render(); });
  sort.addEventListener("change", render);
  tools.appendChild(search); tools.appendChild(sort);
  app.appendChild(tools);
  const list = mk("div", "qx-saved-results");
  app.appendChild(list);
  render();
}
function renderSavedByCategory(){
  let any = false;
  [["quran", "কুরআন"], ["hadith", "হাদিস"], ["dua", "দোয়া"]].forEach(function(g){
    const its = saved.items.filter(x => x.c === g[0]);
    if (!its.length) return;
    any = true;
    app.appendChild(mk("div", "qx-gh", g[1] + " · " + toBn(its.length)));
    qxRenderSavedItems(its, renderSaved);
  });
  if (!any) qxSavedEmpty("কিছু সংরক্ষিত নেই");
}
function renderSavedFolders(){
  const f = savedFolder ? saved.folders.find(x => x.id === savedFolder) : null;
  if (savedFolder && !f) savedFolder = null;
  if (f) {
    const bar = mk("div", "qx-fbar");
    const back = mk("button", "qx-link", "{{chevron_left}} সব ফোল্ডার"); back.type = "button"; back.onclick = function(){ savedFolder = null; renderSaved(); };
    const ren = mk("button", "qx-link"); ren.type = "button"; ren.innerHTML = "{{edit}} নাম বদলান";
    ren.onclick = function(){ qxAskName("ফোল্ডারের নাম", f.name, function(v){ f.name = v; qxSaveStore(); renderSaved(); }); };
    const del = mk("button", "qx-link danger"); del.type = "button"; del.innerHTML = "{{delete}} ফোল্ডার মুছুন";
    del.onclick = function(){ qxConfirm("ফোল্ডারটি মুছবে? ভেতরের আইটেম মুছবে না, ক্যাটাগরি তালিকায় থেকে যাবে।", "ফোল্ডার মুছুন", function(){ saved.items.forEach(x => { if (x.f === f.id) x.f = null; }); saved.folders = saved.folders.filter(x => x.id !== f.id); savedFolder = null; qxSaveStore(); renderSaved(); }); };
    bar.appendChild(back); bar.appendChild(ren); bar.appendChild(del); app.appendChild(bar);
    app.appendChild(mk("div", "qx-gh", f.name));
    const its = saved.items.filter(x => x.f === f.id);
    if (!its.length) { qxSavedEmpty("এই ফোল্ডার খালি"); return; }
    qxRenderSavedItems(its, renderSaved);
    return;
  }
  if (saved.folders.length) {
    const list = mk("div", "qx-list");
    saved.folders.forEach(function(fo){
      const n = saved.items.filter(x => x.f === fo.id).length;
      list.appendChild(qxRow("folder_open", fo.name, toBn(n) + "টি আইটেম", function(){ savedFolder = fo.id; renderSaved(); }));
    });
    app.appendChild(list);
  } else {
    const box = mk("div", "qx-list"), e = mk("div", "qx-empty");
    e.innerHTML = "<b>কোনো ফোল্ডার নেই</b><small>নিজের মতো সাজাতে ফোল্ডার বানান, তারপর সংরক্ষিত আইটেম সেখানে সরান।</small>";
    box.appendChild(e); app.appendChild(box);
  }
  const nf = mk("button", "qx-btn", "নতুন ফোল্ডার বানান"); nf.type = "button";
  nf.onclick = function(){ qxAskName("নতুন ফোল্ডার", "", function(name){ saved.folders.push({ id: "f" + Date.now(), name: name }); qxSaveStore(); renderSaved(); }); };
  app.appendChild(nf);
}
// [PAGE: Saved (+ sheet/confirm helpers)] end

// [PRAYER-CALC: methods, cities, times, adhan, alerts] start
/* --- Prayer times and utilities --- */
const D2R = Math.PI / 180;
const dsin = d => Math.sin(d*D2R), dcos = d => Math.cos(d*D2R), dtan = d => Math.tan(d*D2R);
const darcsin = x => Math.asin(x)/D2R, darccos = x => Math.acos(x)/D2R;
const darctan2 = (y,x) => Math.atan2(y,x)/D2R, darccot = x => Math.atan(1/x)/D2R;
const fixA = a => a - 360*Math.floor(a/360), fixH = a => a - 24*Math.floor(a/24);

/* Calculation methods */
const CALC_METHODS = {
  karachi: { name: "করাচি (ইসলামিক সায়েন্সেস বিশ্ববিদ্যালয়)", fajr: 18, isha: 18, ishaMin: 0 },
  mwl:     { name: "মুসলিম ওয়ার্ল্ড লীগ (MWL)", fajr: 18, isha: 17, ishaMin: 0 },
  isna:    { name: "ইসনা (ISNA - উত্তর আমেরিকা)", fajr: 15, isha: 15, ishaMin: 0 },
  egypt:   { name: "মিশরীয় জেনারেল অথরিটি", fajr: 19.5, isha: 17.5, ishaMin: 0 },
  makkah:  { name: "উম্মুল কুরা (মক্কা)", fajr: 18.5, isha: 0, ishaMin: 90 }
};

let calcMethodKey = lsGet("calcMethod", "karachi");
if (!CALC_METHODS[calcMethodKey]) calcMethodKey = "karachi";
let tzMode = lsGet("tzMode", "auto"); // "auto" or numeric offset e.g. 6, 5.5, 0
let dstAdd = lsGet("dstAdd", 0); // 0 or 1 hour
let prayerSubTab = "learn"; // "learn" | "times" | "qibla" | "alerts"
let qxPrayerCfgOpen = false; // location and calculation card on the times tab

/* Prayer notification and adhan settings */
let alertCfg = lsGet("prayerAlerts", {
  enabled: false,
  sound: "adhan", // "adhan" | "beep" | "silent"
  prayers: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true }
});
alertCfg = alertCfg && typeof alertCfg === "object" ? alertCfg : {};
alertCfg.enabled = alertCfg.enabled === true;
alertCfg.sound = ["adhan", "beep", "silent"].includes(alertCfg.sound) ? alertCfg.sound : "adhan";
alertCfg.prayers = Object.assign(
  { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
  alertCfg.prayers && typeof alertCfg.prayers === "object" ? alertCfg.prayers : {}
);
Object.keys(alertCfg.prayers).forEach(k => { alertCfg.prayers[k] = alertCfg.prayers[k] !== false; });
// Kept in storage so a reopened app does not ring the same prayer twice
let lastTriggeredKey = lsGet("quranix_lastPrayerAlert", "");

function playAdhanTone(type){
  if (type === "silent") return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = type === "adhan"
      ? [[440, 0, 0.55], [493.88, 0.6, 0.55], [523.25, 1.2, 0.9], [493.88, 2.2, 0.55], [440, 2.8, 1.1]]
      : [[587.33, 0, 0.25], [880, 0.3, 0.45]];
    notes.forEach(([freq, start, dur]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === "adhan" ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + dur + 0.05);
    });
  } catch(e){}
}

/* A single list of what the device/browser supports. It only checks; it does not enable anything.
   Permission state is separate: window.qxPermissions.status(...) (js/apps.js). */
function qxCapabilities(){
  return {
    notifications: "Notification" in window,
    serviceWorker: "serviceWorker" in navigator && window.isSecureContext === true,
    geolocation: !!navigator.geolocation,
    motion: typeof DeviceOrientationEvent !== "undefined",
    vibrate: typeof navigator.vibrate === "function",
    badge: typeof navigator.setAppBadge === "function",
    wakeLock: "wakeLock" in navigator
  };
}
window.qxCapabilities = qxCapabilities;

/* The single place that shows notifications. Does nothing without permission (permission is not requested here).
   Tries the service worker first (the only way that works on Android), then falls back to a plain Notification.
   If options.url is given it is stored in the notification data so sw.js can open that page on click.
   Returns true on success, false otherwise. */
async function qxShowNotification(title, options){
  if (!("Notification" in window) || Notification.permission !== "granted") return false;
  const opts = options || {};
  const base = { body: opts.body || "", tag: opts.tag || undefined, lang: "bn", icon: "icons/icon-192x192.png" };
  try {
    if ("serviceWorker" in navigator && window.isSecureContext) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === "function") {
        await reg.showNotification(title, Object.assign({}, base, { data: { url: opts.url || "./" } }));
        return true;
      }
    }
  } catch(e){}
  try { new Notification(title, base); return true; } catch(e){ return false; }
}
window.qxShowNotification = qxShowNotification;

function triggerPrayerAlert(prayerKey, prayerLabel, timeText){
  const trigId = todayStr() + ":" + prayerKey;
  if (lastTriggeredKey === trigId) return;
  lastTriggeredKey = trigId;
  lsSet("quranix_lastPrayerAlert", trigId);
  playAdhanTone(alertCfg.sound);
  showToast(`এখন ${prayerLabel} নামাজের ওয়াক্ত (${timeText})`);
  qxShowNotification(`Quranix · ${prayerLabel} নামাজের সময়`, {
    body: `${loc.n} — এখন ${prayerLabel} নামাজের ওয়াক্ত শুরু হয়েছে (${timeText})।`,
    tag: "prayer-" + prayerKey,
    url: "./?action=prayer"
  });
  if (document.hidden && window.qxAppBadge) window.qxAppBadge.show();
}

function julian(y,m,d){ if (m <= 2) { y -= 1; m += 12; } const A = Math.floor(y/100), B = 2 - A + Math.floor(A/4); return Math.floor(365.25*(y+4716)) + Math.floor(30.6001*(m+1)) + d + B - 1524.5; }
function sunPos(jd){
  const D = jd - 2451545.0, g = fixA(357.529 + 0.98560028*D), q = fixA(280.459 + 0.98564736*D);
  const L = fixA(q + 1.915*dsin(g) + 0.020*dsin(2*g)), e = 23.439 - 0.00000036*D;
  const RA = darctan2(dcos(e)*dsin(L), dcos(L))/15;
  return { eqt: q/15 - fixH(RA), decl: darcsin(dsin(e)*dsin(L)) };
}
function getEffectiveTz(date){
  const baseTz = tzMode === "auto" ? (-date.getTimezoneOffset()/60) : Number(tzMode);
  return baseTz + (tzMode === "auto" ? 0 : (Number(dstAdd) || 0));
}
function calcDay(date, lat, lng, asrF){
  const m = CALC_METHODS[calcMethodKey] || CALC_METHODS.karachi;
  const tz = getEffectiveTz(date);
  const jd = julian(date.getFullYear(), date.getMonth()+1, date.getDate()) - lng/360;
  const pos = t => sunPos(jd + t), mid = t => fixH(12 - pos(t).eqt);
  const ang = (a, t, ccw) => {
    const p = pos(t), x = (-dsin(a) - dsin(p.decl)*dsin(lat)) / (dcos(p.decl)*dcos(lat));
    if (x > 1 || x < -1) return NaN;
    const v = darccos(x)/15; return mid(t) + (ccw ? -v : v);
  };
  const asr = t => ang(-darccot(asrF + dtan(Math.abs(lat - pos(t).decl))), t, false);
  const maghribH = ang(0.833, 18/24, false);
  const ishaH = m.ishaMin > 0 ? (maghribH + m.ishaMin/60) : ang(m.isha, 18/24, false);
  const raw = {
    fajr: ang(m.fajr, 5/24, true),
    sunrise: ang(0.833, 6/24, true),
    dhuhr: mid(12/24) + 1/60,
    asr: asr(13/24),
    maghrib: maghribH,
    isha: ishaH
  };
  const base = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime(), out = {};
  for (const k in raw) { const h = raw[k] + tz - lng/15; out[k] = isNaN(h) ? null : new Date(Math.round((base + h*3600000)/60000)*60000); }
  return out;
}

/* BD_DISTRICTS and BD_THANAS (division → district → thana/upazila) live in data/district.js. */


const CITIES = [
  ["ঢাকা",23.8103,90.4125],
  ["চট্টগ্রাম",22.3569,91.7832],
  ["সিলেট",24.8949,91.8687],
  ["রাজশাহী",24.3745,88.6042],
  ["খুলনা",22.8456,89.5403],
  ["বরিশাল",22.7010,90.3535],
  ["রংপুর",25.7439,89.2752],
  ["ময়মনসিংহ",24.7471,90.4203],
  ["কুমিল্লা",23.4607,91.1809],
  ["মক্কা",21.4225,39.8262],
  ["মদিনা",24.4672,39.6111],
  ["কলকাতা",22.5726,88.3639],
  ["লন্ডন",51.5072,-0.1276],
  ["নিউ ইয়র্ক",40.7128,-74.0060]
];
const PRAYERS = [["fajr","ফজর"],["sunrise","সূর্যোদয়"],["dhuhr","যোহর"],["asr","আসর"],["maghrib","মাগরিব"],["isha","এশা"]];
let loc = lsGet("loc", { n:"ঢাকা", lat:23.8103, lng:90.4125 });
let asrF = lsGet("asr", 2);
function fmtTime(d){ if (!d) return "—"; let h = d.getHours(); const m = d.getMinutes(), ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return toBn(String(h).padStart(2,"0") + ":" + String(m).padStart(2,"0")) + " " + ap; }
function fmtCd(ms){ const s = Math.max(0, Math.floor(ms/1000)); return toBn([Math.floor(s/3600), Math.floor(s%3600/60), s%60].map(v => String(v).padStart(2,"0")).join(":")); }
// Flip clock: hours, minutes and seconds in separate cells.
function fmtCdFlip(ms){
  const s = Math.max(0, Math.floor(ms/1000));
  const hh = String(Math.floor(s/3600)).padStart(2,"0");
  const mm = String(Math.floor(s%3600/60)).padStart(2,"0");
  const ss = String(s%60).padStart(2,"0");
  return { hh: toBn(hh), mm: toBn(mm), ss: toBn(ss), raw: hh+":"+mm+":"+ss };
}
function qxRenderFlipClock(el, ms){
  if(!el) return;
  const t = fmtCdFlip(ms);
  const boxes = el.querySelectorAll('.flip-box b');
  if(boxes.length >= 3){
    if(boxes[0].textContent !== t.hh){ boxes[0].textContent = t.hh; boxes[0].parentElement.classList.remove('flip'); void boxes[0].offsetWidth; boxes[0].parentElement.classList.add('flip'); }
    if(boxes[1].textContent !== t.mm){ boxes[1].textContent = t.mm; boxes[1].parentElement.classList.remove('flip'); void boxes[1].offsetWidth; boxes[1].parentElement.classList.add('flip'); }
    if(boxes[2].textContent !== t.ss){ boxes[2].textContent = t.ss; boxes[2].parentElement.classList.remove('flip'); void boxes[2].offsetWidth; boxes[2].parentElement.classList.add('flip'); }
  } else {
    el.innerHTML = '<div class="flip-box"><b>'+t.hh+'</b><small>ঘণ্টা</small></div><div class="flip-box"><b>'+t.mm+'</b><small>মিনিট</small></div><div class="flip-box"><b>'+t.ss+'</b><small>সেকেন্ড</small></div>';
  }
}
function nextPrayer(now){
  const t = calcDay(now, loc.lat, loc.lng, asrF);
  for (const [k,l] of PRAYERS) { if (k !== "sunrise" && t[k] && t[k] > now) return { k, l, at:t[k], today:true }; }
  const t2 = calcDay(new Date(now.getFullYear(), now.getMonth(), now.getDate()+1), loc.lat, loc.lng, asrF);
  return { k:"fajr", l:"ফজর", at:t2.fajr, today:false };
}
function addOpt(sel, v, text){ const o = document.createElement("option"); o.value = String(v); o.textContent = text; sel.appendChild(o); }
/* Uses the GPS position to find the nearest divisional city, district seat or thana/upazila.
   Returns null if nothing is within 150 km (outside Bangladesh). */
function gpsNearestPlace(lat, lng){
  const R = 6371, rad = Math.PI / 180;
  const km = (la, ln) => {
    const a = Math.sin((la - lat) * rad / 2) ** 2 + Math.cos(lat * rad) * Math.cos(la * rad) * Math.sin((ln - lng) * rad / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  };
  let best = null;
  const take = (d, o) => { if (!best || d < best.km) best = Object.assign({ km: d }, o); };
  for (const dn in BD_DISTRICTS) {
    const dc = CITIES.find(c => c[0] === dn);
    if (dc) take(km(dc[1], dc[2]), { div: dn });
    BD_DISTRICTS[dn].forEach(d => {
      take(km(d[1], d[2]), { div: dn, dist: d[0] });
      (BD_THANAS[d[0]] || []).forEach(t => take(km(t[1], t[2]), { div: dn, dist: d[0], thana: t[0] }));
    });
  }
  return (best && best.km <= 150) ? best : null;
}
// Show one clear GPS failure message (note + toast) and reset the location select.
function qxGpsFail(status, err){
  const raw = String((err && (err.message || err.errorMessage)) || err || "");
  let msg;
  if ((err && err.code === 1) || /denied|permission/i.test(raw)) msg = "লোকেশনের অনুমতি দেওয়া হয়নি। ফোনের সেটিংসে অ্যাপের অনুমতি থেকে লোকেশন চালু করুন, অথবা তালিকা থেকে শহর বেছে নিন।";
  else if (/timeout|timed out|expired/i.test(raw)) msg = "লোকেশন পেতে বেশি সময় লাগছে। GPS চালু আছে কিনা দেখে আবার চেষ্টা করুন।";
  else msg = "লোকেশন পাওয়া যায়নি। GPS চালু আছে কিনা দেখুন বা ম্যানুয়াল লোকেশন ব্যবহার করুন।";
  if (status) status.textContent = msg;
  if (typeof showToast === "function") showToast(msg);
  renderPrayerSelectReset();
}
function useGps(status){
  if (typeof window.qxGetCurrentPosition !== "function" && !navigator.geolocation) {
    if (status) status.textContent = "এই ডিভাইসে লোকেশন সাপোর্ট নেই। তালিকা থেকে শহর বেছে নিন.";
    return;
  }
  if (status) status.textContent = "লোকেশন খোঁজা হচ্ছে…";
  const getPosition = typeof window.qxGetCurrentPosition === "function"
    ? window.qxGetCurrentPosition({ timeout:12000, maximumAge:600000, enableHighAccuracy:true })
    : new Promise((resolve,reject) => navigator.geolocation.getCurrentPosition(resolve,reject,{ timeout:12000, maximumAge:600000 }));
  // Guard against a native permission prompt that never answers.
  const guarded = Promise.race([getPosition, new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 20000))]);
  guarded.then(p => {
    const lat = Number(p.coords.latitude.toFixed(4)), lng = Number(p.coords.longitude.toFixed(4));
    loc = { n:"আপনার অবস্থান (GPS)", lat:lat, lng:lng, gps:true };
    // In Bangladesh the division, district and thana/upazila fields fill in automatically; prayer times are still calculated from the real GPS position.
    const place = gpsNearestPlace(lat, lng);
    if (place) {
      loc.div = place.div;
      if (place.dist) loc.dist = place.dist;
      if (place.thana) loc.thana = place.thana;
      loc.n = (place.thana || place.dist || place.div) + " (GPS)";
    }
    lsSet("loc", loc); renderPrayer();
    if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications();
    if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications();
  }).catch(err => qxGpsFail(status, err));
}
let prayerSel = null;
function renderPrayerSelectReset(){
  if (!prayerSel) return;
  if (loc.gps) prayerSel.value = "cur";
  else if (loc.manual) prayerSel.value = "manual";
  else prayerSel.value = String(Math.max(0, CITIES.findIndex(c => c[0] === (loc.div || loc.n))));
}
// [PRAYER-CALC: methods, cities, times, adhan, alerts] end

// [PAGE: Qibla] start
/* --- Qibla bearing and distance (great-circle bearing) --- */
function calcQiblaInfo(lat, lng){
  const kLat = 21.422487 * D2R;
  const kLng = 39.826206 * D2R;
  const pLat = lat * D2R;
  const pLng = lng * D2R;
  const dLng = kLng - pLng;
  const y = Math.sin(dLng);
  const x = Math.cos(pLat) * Math.tan(kLat) - Math.sin(pLat) * Math.cos(dLng);
  let deg = Math.atan2(y, x) / D2R;
  deg = (deg + 360) % 360;

  // Haversine distance to Kaaba in km
  const R = 6371;
  const a = Math.sin((kLat - pLat)/2)**2 + Math.cos(pLat)*Math.cos(kLat)*Math.sin(dLng/2)**2;
  const dist = Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  return { deg: Math.round(deg * 10) / 10, dist };
}

let compassCleanup = null;
function stopCompass(){
  if (compassCleanup) { compassCleanup(); compassCleanup = null; }
}

function renderQiblaView(){
  stopCompass();
  const qInfo = calcQiblaInfo(loc.lat, loc.lng);
  const card = mk("div", "p3-card qibla-box");
  card.appendChild(mk("b", null, `{{place}} ${loc.n} (${toBn(loc.lat)}°, ${toBn(loc.lng)}°)`));
  card.appendChild(mk("div", "note", `কাবা শরীফের দিক: উত্তর দিক থেকে ${toBn(qInfo.deg)}° · দূরত্ব: প্রায় ${toBn(qInfo.dist)} কি.মি.`));

  const dial = mk("div", "compass-dial");
  const ring = mk("div", "compass-ring");
  const mN = mk("span", "compass-mark n", "N");
  const mS = mk("span", "compass-mark s", "S");
  const mE = mk("span", "compass-mark e", "E");
  const mW = mk("span", "compass-mark w", "W");
  ring.appendChild(mN); ring.appendChild(mS); ring.appendChild(mE); ring.appendChild(mW);

  const pointer = mk("div", "kaaba-pointer");
  pointer.style.transform = `rotate(${qInfo.deg}deg)`;
  const badge = mk("div", "kaaba-badge", "🕋");
  badge.setAttribute("aria-label", "কিবলা"); badge.setAttribute("role", "img");
  const needle = mk("div", "kaaba-needle");
  pointer.appendChild(badge);
  pointer.appendChild(needle);
  ring.appendChild(pointer);

  const center = mk("div", "compass-center");
  dial.appendChild(ring);
  dial.appendChild(center);
  card.appendChild(dial);

  const sensorStatus = mk("div", "note", "ফোনটি সমতল রাখুন। সেন্সর চালু করতে নিচের বোতামে চাপ দিন; সেন্সর না থাকলে উপরের নির্ণীত ডিগ্রি অনুসরণ করুন।");
  card.appendChild(sensorStatus);

  const btnRow = mk("div", "qibla-actions");
  btnRow.style.width = "100%";
  const sensorBtn = mk("button", null, "{{explore}} সেন্সর চালু করুন");
  const gpsBtn = mk("button", null, "{{place}} GPS আপডেট");
  gpsBtn.onclick = () => useGps(sensorStatus);

  let compassHasHeading = false;
  const attachOrientation = () => {
    stopCompass();
    compassHasHeading = false;
    sensorStatus.textContent = "সেন্সর সংযোগ হয়েছে। উত্তর দিক নির্ণয় করা হচ্ছে—ফোনটি সমতল রাখুন।";
    const handler = (e) => {
      let heading = null;
      if (typeof e.webkitCompassHeading === "number" && Number.isFinite(e.webkitCompassHeading)) {
        heading = e.webkitCompassHeading;
      } else if (e.absolute === true && typeof e.alpha === "number" && Number.isFinite(e.alpha)) {
        const screenAngle = (window.screen && window.screen.orientation && Number.isFinite(window.screen.orientation.angle))
          ? window.screen.orientation.angle
          : (typeof window.orientation === "number" ? window.orientation : 0);
        heading = (360 - e.alpha + screenAngle + 360) % 360;
      }
      // Relative alpha has no north reference, so never treat it as a compass bearing.
      if (heading === null || !Number.isFinite(heading)) {
        if (!compassHasHeading && typeof e.alpha === "number" && e.absolute !== true) {
          sensorStatus.textContent = "সেন্সর পাওয়া গেছে, কিন্তু উত্তরমুখী (absolute) দিক পাওয়া যাচ্ছে না। ডিভাইসের কম্পাস/লোকেশন অনুমতি পরীক্ষা করুন।";
        }
        return;
      }
      compassHasHeading = true;
      heading = (heading + 360) % 360;
      ring.style.transform = "rotate(" + (-heading) + "deg)";
      const diff = Math.abs(((heading - qInfo.deg + 540) % 360) - 180);
      dial.classList.toggle("qibla-aligned", diff <= 6);
      sensorBtn.textContent = "{{check_circle:f}} সেন্সর সক্রিয়";
      sensorStatus.textContent = diff <= 6
        ? "{{check_circle:f}} আপনি কিবলার দিকে আছেন (" + toBn(Math.round(heading)) + "°)"
        : "ডিভাইসের দিক: " + toBn(Math.round(heading)) + "° · কিবলা: " + toBn(qInfo.deg) + "°";
    };
    window.addEventListener("deviceorientationabsolute", handler, true);
    window.addEventListener("deviceorientation", handler, true);
    compassCleanup = () => {
      window.removeEventListener("deviceorientationabsolute", handler, true);
      window.removeEventListener("deviceorientation", handler, true);
    };
  };

  sensorBtn.onclick = async () => {
    if (typeof DeviceOrientationEvent === "undefined") {
      sensorStatus.textContent = "এই ব্রাউজারে কম্পাস সেন্সর সাপোর্ট নেই। উপরে দেখানো কিবলা ডিগ্রি অনুসরণ করুন।";
      return;
    }
    if (typeof DeviceOrientationEvent.requestPermission === "function") {
      try {
        const perm = await DeviceOrientationEvent.requestPermission();
        if (perm !== "granted") {
          sensorStatus.textContent = "কম্পাস সেন্সরের অনুমতি দেওয়া হয়নি। ব্রাউজার/ডিভাইস সেটিংসে Motion & Orientation অনুমতি দিন।";
          return;
        }
      } catch(e) {
        sensorStatus.textContent = "সেন্সর অনুমতি নেওয়া যায়নি। পেজটি HTTPS-এ খুলে আবার চেষ্টা করুন।";
        return;
      }
    }
    attachOrientation();
    sensorBtn.textContent = "সেন্সর সংযোগ হচ্ছে…";
  };

  // Android and supporting browsers need no permission prompt: the sensor connects as soon as the page opens.
  // On iOS, when requestPermission exists, the user must tap a button.
  if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission !== "function") {
    attachOrientation();
    sensorBtn.textContent = "সেন্সর সংযোগ হচ্ছে…";
  } else if (typeof DeviceOrientationEvent === "undefined") {
    sensorStatus.textContent = "এই ব্রাউজারে কম্পাস সেন্সর সাপোর্ট নেই। উপরে দেখানো কিবলা ডিগ্রি অনুসরণ করুন।";
  }

  btnRow.appendChild(sensorBtn);
  btnRow.appendChild(gpsBtn);
  card.appendChild(btnRow);
  app.appendChild(card);
}
// [PAGE: Qibla] end

// [PAGE: Prayer Alerts] start
// Asks for notification (and exact alarm) permission; used by the alerts Save button and the bells in the times list.
async function qxAlertAskPermission(){
  let denied = false, exactDenied = false;
  try {
    if (typeof window.qxRequestNotificationPermission === "function") {
      denied = (await window.qxRequestNotificationPermission()) !== "granted";
    } else if ("Notification" in window && Notification.permission === "default") {
      denied = (await Notification.requestPermission()) !== "granted";
    } else if ("Notification" in window && Notification.permission === "denied") denied = true;
    if (!denied && typeof window.qxHasNativeNotifications === "function" &&
        window.qxHasNativeNotifications() && typeof window.qxRequestExactNotificationPermission === "function") {
      exactDenied = !(await window.qxRequestExactNotificationPermission());
    }
  } catch(e) { denied = true; }
  return { denied: denied, exactDenied: exactDenied };
}
function renderAlertsView(){
  const prayerNames = {fajr:"ফজর",dhuhr:"যোহর",asr:"আসর",maghrib:"মাগরিব",isha:"এশা"};
  const prayerKeys = ["fajr","dhuhr","asr","maghrib","isha"];
  const head = mk("div", "trk-head qx-azan-head");
  head.appendChild(mk("small", null, "নামাজের সময়সূচি"));
  head.appendChild(mk("div", "big", "আজান অ্যালার্ট"));
  const status = mk("div", "qx-azan-status", "");
  head.appendChild(status);
  app.appendChild(head);

  // Which prayers alert is chosen with the bells in the times tab; the switch and sound are in the header settings button.
  const listCard = mk("section", "trk-cat qx-azan-list-card");
  listCard.appendChild(mk("h3", null, "কোন ওয়াক্তে অ্যালার্ট"));
  const prayerSub = mk("div", "sub", "");
  listCard.appendChild(prayerSub);
  const toTimes = mk("button", "qx-azan-test-btn", "সময় ট্যাবে ওয়াক্ত বদলান");
  toTimes.type = "button";
  toTimes.onclick = () => { prayerSubTab = "times"; renderPrayer(); };
  listCard.appendChild(toTimes);
  app.appendChild(listCard);
  // The settings sheet calls this after each change so the page behind it stays in step.
  window.qxAlertHeadRefresh = () => {
    if (!status.isConnected) return;
    const onNames = prayerKeys.filter(k => alertCfg.enabled && alertCfg.prayers && alertCfg.prayers[k]).map(k => prayerNames[k]);
    status.textContent = alertCfg.enabled ? "অ্যালার্ট চালু" : "অ্যালার্ট বন্ধ";
    prayerSub.textContent = onNames.length ? onNames.join(", ") : "কোনো ওয়াক্তে অ্যালার্ট চালু নেই";
  };
  window.qxAlertHeadRefresh();
  // Reminders (suhoor, iftar, Quran, dua, dhikr) are in the [REMINDERS] block below; they save as soon as a switch or time changes.
  const remindersCard = qxBuildRemindersCard();
  if (remindersCard) app.appendChild(remindersCard);
}
// [PAGE: Prayer Alerts] end

// [REMINDERS: suhoor, iftar, Quran, dua, dhikr + custom reminders (fixed daily time)] start
/* Daily reminders at a fixed time: suhoor, iftar, Quran recitation, dua, dhikr, plus up to 10 custom ones.
   - The list is stored in window.qxReminders in js/apps.js (key "quranix_reminders"); this file only runs them and builds the page UI.
   - Time: a fixed clock time set by the user. Only suhoor and iftar can instead be tied to prayer times (suhoor = shortly before Fajr, iftar = Maghrib, matching the Ramadan page).
   - Checked every 20 seconds; fires once a day if the app is running (or is opened) within 5 minutes of the time.
   - Nothing fires while the app is fully closed or the phone has suspended the browser (a limit of a free, serverless setup).
   - Notification permission is requested only when a switch is turned on; without it, in-app messages still appear.
   - Tapping the notification opens the related page (sw.js notificationclick + ?action=...). */
const QX_REMINDER_WINDOW_MIN = 5;
const QX_REMINDER_FIRED_KEY = "quranix_reminder_fired";
const QX_REMINDER_PRESETS = [
  { id: "suhoor", type: "suhoor", label: "সেহরি",           time: "03:30", body: "সেহরির সময় হয়েছে।",                         url: "./?action=prayer",
    rel: "fajr", relDefault: -30, relOptions: [[-15, "ফজরের ১৫ মিনিট আগে"], [-30, "ফজরের ৩০ মিনিট আগে"], [-45, "ফজরের ৪৫ মিনিট আগে"], [-60, "ফজরের ৬০ মিনিট আগে"]] },
  { id: "iftar",  type: "iftar",  label: "ইফতার",           time: "17:45", body: "ইফতারের সময় হয়ে আসছে।",                    url: "./?action=prayer",
    rel: "maghrib", relDefault: 0, relOptions: [[0, "মাগরিবের ঠিক সময়ে"], [-10, "মাগরিবের ১০ মিনিট আগে"], [-30, "মাগরিবের ৩০ মিনিট আগে"]] },
  { id: "quran",  type: "quran",  label: "কুরআন তিলাওয়াত", time: "06:00", body: "আজকের কুরআন তিলাওয়াতের সময় হয়েছে।",       url: "./?action=resume" },
  { id: "dua",    type: "dua",    label: "দোয়া",           time: "21:00", body: "দোয়া পড়ার সময় হয়েছে।",                     url: "./?action=dua" },
  { id: "dhikr",  type: "dhikr",  label: "জিকির",           time: "20:00", body: "জিকির ও তাসবিহের সময় হয়েছে।",               url: "./?action=tasbih" }
];
const QX_REMINDER_ACTIONS = { suhoor: "./?action=prayer", iftar: "./?action=prayer", quran: "./?action=resume", dua: "./?action=dua", dhikr: "./?action=tasbih", custom: "./" };
let qxReminderFired = lsGet(QX_REMINDER_FIRED_KEY, {});
if (!qxReminderFired || typeof qxReminderFired !== "object" || Array.isArray(qxReminderFired)) qxReminderFired = {};

// Today's prayer time (Date); null if it cannot be calculated. rel: "fajr" | "maghrib"
function qxPrayerDateToday(rel, now){
  try {
    const t = calcDay(now, loc.lat, loc.lng, asrF)[rel];
    return (t instanceof Date && !isNaN(t)) ? t : null;
  } catch(e){ return null; }
}
// Today's reminder time in minutes of the day. When tied to a prayer, prayer time ± offset;
// if the prayer time is unavailable or the result falls outside the day, falls back to item.time.
function qxReminderMinutes(item, now){
  if (item.rel) {
    const t = qxPrayerDateToday(item.rel, now);
    if (t) {
      const m = t.getHours() * 60 + t.getMinutes() + (item.offset || 0);
      if (m >= 0 && m < 1440) return m;
    }
  }
  const parts = item.time.split(":");
  return Number(parts[0]) * 60 + Number(parts[1]);
}

function qxFireReminder(item){
  const preset = QX_REMINDER_PRESETS.find(function(p){ return p.id === item.id; });
  const label = item.label || (preset ? preset.label : "রিমাইন্ডার");
  let body = preset ? preset.body : "আপনার রিমাইন্ডারের সময় হয়েছে।";
  // Saying "N minutes left" after falling back to the fixed time would be wrong, so a plain message is used then.
  if (preset && item.rel && qxPrayerDateToday(item.rel, new Date())) {
    if (item.offset < 0) body = (item.type === "suhoor" ? "সেহরি শেষ হতে আর " : "ইফতারের আর ") + toBn(-item.offset) + " মিনিট বাকি।";
    else if (item.type === "iftar") body = "ইফতারের সময় হয়েছে।";
  }
  showToast(label + ": " + body);
  qxShowNotification("Quranix · " + label, {
    body: body,
    tag: "reminder-" + item.id,
    url: QX_REMINDER_ACTIONS[item.type] || "./"
  });
  if (document.hidden && window.qxAppBadge) window.qxAppBadge.show();
}

// APK schedules native notifications ahead of time, so the in-page timers can idle while the app is hidden.
function qxNativeBackground(){
  const cap = window.Capacitor;
  return !!(document.hidden && cap && typeof cap.isNativePlatform === "function" && cap.isNativePlatform());
}

function qxCheckReminders(){
  if (qxNativeBackground()) return;
  if (!window.qxReminders) return;
  const config = window.qxReminders.get();
  if (!config.items.length) return;
  const now = new Date();
  const today = todayStr();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  let changed = false;
  config.items.forEach(function(item){
    if (!item.on) return;
    const diff = nowMin - qxReminderMinutes(item, now);
    if (diff < 0 || diff >= QX_REMINDER_WINDOW_MIN) return;
    if (qxReminderFired[item.id] === today) return;
    qxReminderFired[item.id] = today;
    changed = true;
    try { qxFireReminder(item); } catch(e){ console.error("Quranix reminder failed:", e); }
  });
  if (changed) {
    Object.keys(qxReminderFired).forEach(function(id){ if (qxReminderFired[id] !== today) delete qxReminderFired[id]; });
    lsSet(QX_REMINDER_FIRED_KEY, qxReminderFired);
  }
}
setInterval(qxCheckReminders, 20000);

// ---- Reminder save/delete/permission: used by both preset and custom rows ----
const QX_CUSTOM_REMINDER_MAX = 10;
async function qxReminderAskNotify(){
  if (!window.qxPermissions) return;
  const state = await window.qxPermissions.request("notifications");
  if (state === "denied" || state === "unsupported") {
    showToast("নোটিফিকেশন বন্ধ আছে; শুধু অ্যাপের ভেতরে বার্তা আসবে");
    return;
  }
  // Reminders also need exact alarms, or Android may delay them while the phone is idle.
  if (window.qxHasNativeNotifications && window.qxHasNativeNotifications() &&
      typeof window.qxRequestExactNotificationPermission === "function") {
    const exactOk = await window.qxRequestExactNotificationPermission();
    if (!exactOk) showToast("সঠিক সময়ের জন্য Android-এর Alarms & reminders অনুমতি দিন; নইলে রিমাইন্ডার দেরিতে আসতে পারে");
  }
  if (typeof window.qxSyncReminderNotifications === "function") {
    const scheduled = await window.qxSyncReminderNotifications();
    if (!scheduled && window.qxHasNativeNotifications && window.qxHasNativeNotifications()) {
      showToast("রিমাইন্ডার সংরক্ষিত; নোটিফিকেশন সময়সূচি তৈরি হয়নি");
    }
  }
}
// If the id already exists the item is replaced in place (order kept); otherwise it is appended. Returns true on success.
function qxReminderUpsert(item){
  const list = window.qxReminders.get().items.slice();
  const at = list.findIndex(function(i){ return i.id === item.id; });
  if (at === -1) list.push(item); else list[at] = item;
  const ok = window.qxReminders.set({ version: 1, items: list });
  if (!ok) showToast("রিমাইন্ডার সংরক্ষণ করা যায়নি");
  return ok;
}
function qxReminderRemove(id){
  const list = window.qxReminders.get().items.filter(function(i){ return i.id !== id; });
  return window.qxReminders.set({ version: 1, items: list });
}
function qxNewReminderId(){
  return "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
}

// The "Reminders" card at the bottom of the adhan alert page. Returns null if the reminder store is missing (apps.js not loaded).
// [REMINDER-TIMELINE] start
// Wraps one reminder row as a timeline item (time, rail, row); CSS order keeps the list sorted by time.
function qxTimelineItem(row, id, custom){
  const wrap = mk("div", "qx-rem-tl-item" + (custom ? " is-custom" : ""));
  wrap.dataset.id = id;
  const time = mk("div", "qx-rem-tl-time");
  time.appendChild(mk("b", null, ""));
  time.appendChild(mk("small", null, ""));
  wrap.appendChild(time);
  wrap.appendChild(mk("div", "qx-rem-tl-rail"));
  const body = mk("div", "qx-rem-tl-body");
  body.appendChild(row);
  wrap.appendChild(body);
  return wrap;
}
function qxTimelineSync(timeline){
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const stored = window.qxReminders ? window.qxReminders.get().items : [];
  const info = qxReminderNextInfo(now);
  Array.prototype.forEach.call(timeline.children, function(wrap){
    const id = wrap.dataset.id;
    let item = stored.find(function(i){ return i.id === id; });
    if (!item) {
      const preset = QX_REMINDER_PRESETS.find(function(p){ return p.id === id; });
      if (!preset) return;
      item = { id: id, time: preset.time, rel: preset.rel, offset: preset.relDefault, on: false };
    }
    const m = qxReminderMinutes(item, now);
    const parts = fmtTime(new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, m)).split(" ");
    wrap.firstChild.firstChild.textContent = parts[0];
    wrap.firstChild.lastChild.textContent = parts[1] || "";
    wrap.style.order = String(m);
    wrap.classList.toggle("is-off", item.on !== true);
    wrap.classList.toggle("is-past", item.on === true && m <= nowMin);
    wrap.classList.toggle("is-next", !!info && info.item.id === id);
  });
}
// [REMINDER-TIMELINE] end

// [REMINDER-NEXT] start
// Next enabled reminder with a ring and an HH:MM countdown.
function qxReminderNextInfo(now){
  const items = window.qxReminders ? window.qxReminders.get().items.filter(function(i){ return i.on === true; }) : [];
  if (!items.length) return null;
  const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const nowMs = now.getTime();
  let next = null, prevMs = dayStart;
  items.forEach(function(item){
    let t = dayStart + qxReminderMinutes(item, now) * 60000;
    if (t <= nowMs) { prevMs = Math.max(prevMs, t); t += 86400000; }
    if (!next || t < next.t) next = { item: item, t: t };
  });
  const span = next.t - prevMs;
  const ratio = span > 0 ? Math.max(0, Math.min(1, (nowMs - prevMs) / span)) : 0;
  return { item: next.item, t: next.t, ratio: ratio, left: Math.max(0, Math.ceil((next.t - nowMs) / 60000)) };
}
function qxBuildReminderNext(card){
  const box = mk("div", "qx-rem-next");
  const text = mk("div", "qx-rem-next-text");
  const cap = mk("small", null, "পরবর্তী রিমাইন্ডার");
  const name = mk("b", "qx-rem-next-name", "");
  const when = mk("span", "qx-rem-next-when", "");
  text.appendChild(cap); text.appendChild(name); text.appendChild(when);
  const ring = mk("div", "qx-rem-ring");
  ring.setAttribute("role", "img");
  const num = mk("b", null, "");
  const left = mk("small", null, "বাকি");
  ring.appendChild(num); ring.appendChild(left);
  box.appendChild(text); box.appendChild(ring);
  function refresh(){
    const now = new Date();
    const info = qxReminderNextInfo(now);
    box.hidden = !info;
    if (!info) return;
    const preset = QX_REMINDER_PRESETS.find(function(p){ return p.id === info.item.id; });
    const label = info.item.label || (preset ? preset.label : "রিমাইন্ডার");
    const tomorrow = new Date(info.t).getDate() !== now.getDate();
    name.textContent = label;
    when.textContent = (tomorrow ? "আগামীকাল " : "আজ ") + fmtTime(new Date(info.t));
    num.textContent = toBn(String(Math.floor(info.left / 60)).padStart(2, "0") + ":" + String(info.left % 60).padStart(2, "0"));
    ring.style.setProperty("--qx-deg", Math.round(info.ratio * 360) + "deg");
    ring.setAttribute("aria-label", label + "-এর আর " + toBn(Math.floor(info.left / 60)) + " ঘণ্টা " + toBn(info.left % 60) + " মিনিট বাকি");
  }
  refresh();
  const timer = setInterval(function(){
    if (!card.isConnected) { clearInterval(timer); return; }
    if (!document.hidden) refresh();
  }, 30000);
  document.addEventListener("visibilitychange", function onVis(){
    if (!card.isConnected) { document.removeEventListener("visibilitychange", onVis); return; }
    if (!document.hidden) refresh();
  });
  // Toggles and edits inside the card change the next reminder.
  card.addEventListener("click", function(){ setTimeout(refresh, 0); });
  card.addEventListener("change", function(){ setTimeout(refresh, 0); });
  return box;
}
// [REMINDER-NEXT] end

// [REMINDER-ROW] start
// Row parts for the reminder timeline: icon, tap-to-edit chip (a transparent native control sits on top), switch.
const QX_REMINDER_ICONS = { suhoor: "nightlight", iftar: "wb_twilight", quran: "menu_book", dua: "volunteer_activism", dhikr: "self_improvement", custom: "notifications_active" };
function qxRemIcon(type){
  const box = mk("span", "qx-rem-ic");
  const g = document.createElement("span");
  g.className = "ms";
  g.setAttribute("data-nosnippet", "");
  g.setAttribute("aria-hidden", "true");
  g.textContent = QX_REMINDER_ICONS[type] || QX_REMINDER_ICONS.custom;
  box.appendChild(g);
  return box;
}
function qxRemSwitch(){
  const b = mk("button", "qx-al-switch");
  b.type = "button";
  b.setAttribute("role", "switch");
  b.appendChild(mk("span", "qx-al-knob"));
  return b;
}
function qxRemChip(label, control){
  const chip = mk("span", "qx-rem-chip");
  const tx = mk("span", null, label);
  const arrow = mk("span", "qx-rem-chip-arrow", "▾");
  arrow.setAttribute("aria-hidden", "true");
  chip.append(tx, arrow, control);
  chip.setText = function(v){ tx.textContent = v; };
  return chip;
}
// [REMINDER-ROW] end

function qxBuildRemindersCard(){
  if (!window.qxReminders) return null;
  const card = mk("section", "qx-rem-page");
  card.appendChild(mk("h3", null, "রিমাইন্ডার"));
  card.appendChild(mk("div", "sub", "প্রতিদিন নির্ধারিত সময়ে বার্তা ও নোটিফিকেশন পাবেন"));
  card.appendChild(qxBuildReminderNext(card));
  const stored = window.qxReminders.get().items;
  const customHead = mk("div", "qx-rem-head");
  const countEl = mk("span", "qx-rem-count", "");
  customHead.appendChild(mk("b", null, "আজকের সময়রেখা"));
  customHead.appendChild(countEl);
  card.appendChild(customHead);
  const timeline = mk("div", "qx-rem-timeline");
  card.appendChild(timeline);

  QX_REMINDER_PRESETS.forEach(function(preset){
    const saved = stored.find(function(i){ return i.id === preset.id; });
    let on = !!(saved && saved.on);
    let time = saved ? saved.time : preset.time;
    // Tied-to-prayer mode (suhoor/iftar only): offset = minutes; null = fixed time.
    // Items saved earlier without rel keep their fixed time; new items default to tied mode.
    let offset = null;
    if (preset.rel) offset = saved ? (saved.rel === preset.rel ? saved.offset : null) : preset.relDefault;

    function save(){
      const current = window.qxReminders.get().items.filter(function(i){ return i.id !== preset.id; });
      const item = { id: preset.id, type: preset.type, time: time, on: on, label: preset.label };
      if (preset.rel && offset !== null) { item.rel = preset.rel; item.offset = offset; }
      current.push(item);
      if (!window.qxReminders.set({ version: 1, items: current })) showToast("রিমাইন্ডার সংরক্ষণ করা যায়নি");
    }

    const row = mk("div", "qx-rem-row");
    const info = mk("div", "qx-rem-info");
    info.appendChild(mk("b", null, preset.label));
    const timeInput = document.createElement("input");
    timeInput.type = "time";
    timeInput.value = time;
    timeInput.setAttribute("aria-label", preset.label + " রিমাইন্ডারের সময়");
    timeInput.onchange = function(){
      if (/^([01]\d|2[0-3]):[0-5]\d$/.test(timeInput.value)) { time = timeInput.value; save(); }
      else timeInput.value = time;
    };
    const chips = mk("div", "qx-rem-chips");
    const timeChip = qxRemChip("প্রতিদিন", timeInput);
    const relText = mk("small", "qx-rem-note", "");
    let relChip = null, relSelect = null;
    function refreshRel(){
      const fixed = offset === null;
      timeChip.hidden = !!preset.rel && !fixed;
      relText.hidden = true;
      if (relChip) relChip.setText(relSelect.options[relSelect.selectedIndex].text);
      if (fixed) return;
      if (!qxPrayerDateToday(preset.rel, new Date())) {
        relText.hidden = false;
        relText.textContent = "নামাজের সময় পাওয়া যায়নি; " + toBn(time) + " ব্যবহার হবে";
      }
    }
    if (preset.rel) {
      relSelect = document.createElement("select");
      relSelect.setAttribute("aria-label", preset.label + " রিমাইন্ডার কখন আসবে");
      preset.relOptions.forEach(function(o){ addOpt(relSelect, o[0], o[1]); });
      // Keeps the select from looking empty when a value from a backup is not in the list.
      if (offset !== null && !preset.relOptions.some(function(o){ return o[0] === offset; })) {
        const base = preset.rel === "fajr" ? "ফজরের " : "মাগরিবের ";
        addOpt(relSelect, offset, offset === 0 ? base + "ঠিক সময়ে" : base + toBn(Math.abs(offset)) + " মিনিট " + (offset < 0 ? "আগে" : "পরে"));
      }
      addOpt(relSelect, "fixed", "নির্দিষ্ট সময়");
      relSelect.value = offset === null ? "fixed" : String(offset);
      relSelect.onchange = function(){
        offset = relSelect.value === "fixed" ? null : Number(relSelect.value);
        refreshRel();
        save();
      };
      relChip = qxRemChip("", relSelect);
      chips.appendChild(relChip);
    }
    chips.appendChild(timeChip);
    info.appendChild(chips);
    info.appendChild(relText);
    refreshRel();

    const toggle = qxRemSwitch();
    const syncToggle = function(){
      toggle.classList.toggle("on", on);
      toggle.setAttribute("aria-checked", String(on));
      toggle.setAttribute("aria-label", preset.label + " রিমাইন্ডার চালু বা বন্ধ");
    };
    syncToggle();
    toggle.onclick = async function(){
      on = !on;
      syncToggle();
      save();
      // Notification permission is requested only when turning on, and only from the user's own tap.
      if (on) await qxReminderAskNotify();
    };
    row.append(qxRemIcon(preset.type), info, toggle);
    timeline.appendChild(qxTimelineItem(row, preset.id, false));
  });

  // ---- Custom reminders: add with a name and time, turn on/off, delete ----
  const customList = timeline;
  function buildCustomRow(item){
    let on = !!item.on;
    let time = item.time;
    const label = item.label || "রিমাইন্ডার";
    const row = mk("div", "qx-rem-row");
    const info = mk("div", "qx-rem-info");
    info.appendChild(mk("b", null, label));
    const timeInput = document.createElement("input");
    timeInput.type = "time";
    timeInput.value = time;
    timeInput.setAttribute("aria-label", label + " রিমাইন্ডারের সময়");
    timeInput.onchange = function(){
      if (/^([01]\d|2[0-3]):[0-5]\d$/.test(timeInput.value)) {
        time = timeInput.value;
        qxReminderUpsert({ id: item.id, type: "custom", time: time, on: on, label: item.label });
      } else timeInput.value = time;
    };
    const chips = mk("div", "qx-rem-chips");
    chips.appendChild(qxRemChip("প্রতিদিন", timeInput));
    info.appendChild(chips);

    const toggle = qxRemSwitch();
    const syncToggle = function(){
      toggle.classList.toggle("on", on);
      toggle.setAttribute("aria-checked", String(on));
      toggle.setAttribute("aria-label", label + " রিমাইন্ডার চালু বা বন্ধ");
    };
    syncToggle();
    toggle.onclick = async function(){
      on = !on;
      syncToggle();
      qxReminderUpsert({ id: item.id, type: "custom", time: time, on: on, label: item.label });
      if (on) await qxReminderAskNotify();
    };

    const del = mk("button", "qx-rem-del");
    del.type = "button";
    const delIcon = document.createElement("span");
    delIcon.className = "ms";
    delIcon.setAttribute("data-nosnippet", "");
    delIcon.setAttribute("aria-hidden", "true");
    delIcon.textContent = "delete";
    del.appendChild(delIcon);
    del.setAttribute("aria-label", label + " মুছুন");
    del.onclick = function(){
      qxReminderRemove(item.id);
      renderCustomList();
      showToast("রিমাইন্ডার মুছে ফেলা হয়েছে");
    };

    row.append(qxRemIcon("custom"), info, toggle, del);
    return row;
  }
  function renderCustomList(){
    Array.prototype.slice.call(customList.querySelectorAll(".qx-rem-tl-item.is-custom")).forEach(function(el){ el.remove(); });
    window.qxReminders.get().items.filter(function(i){ return i.type === "custom"; })
      .forEach(function(item){ customList.appendChild(qxTimelineItem(buildCustomRow(item), item.id, true)); });
    const customTotal = window.qxReminders.get().items.filter(function(i){ return i.type === "custom"; }).length;
    countEl.textContent = "নিজের " + toBn(customTotal) + "/" + toBn(QX_CUSTOM_REMINDER_MAX);
    countEl.setAttribute("aria-label", "সর্বোচ্চ " + toBn(QX_CUSTOM_REMINDER_MAX) + "টির মধ্যে " + toBn(customTotal) + "টি");
    qxTimelineSync(timeline);
  }
  renderCustomList();
  // Toggles and edits re-sort the list; the minute tick moves the past/next marks.
  card.addEventListener("click", function(){ setTimeout(function(){ qxTimelineSync(timeline); }, 0); });
  card.addEventListener("change", function(){ setTimeout(function(){ qxTimelineSync(timeline); }, 0); });
  const tlTimer = setInterval(function(){
    if (!card.isConnected) { clearInterval(tlTimer); return; }
    if (!document.hidden) qxTimelineSync(timeline);
  }, 30000);

  const addRow = mk("div", "qx-azan-prayer-row");
  const addInfo = mk("div", "qx-azan-prayer-info");
  const nameInput = document.createElement("input");
  nameInput.type = "text";
  nameInput.maxLength = 40;
  nameInput.placeholder = "নাম, যেমন: সূরা কাহফ পড়া";
  nameInput.className = "qx-azan-sound-select";
  nameInput.setAttribute("aria-label", "নতুন রিমাইন্ডারের নাম");
  const addTime = document.createElement("input");
  addTime.type = "time";
  addTime.value = "09:00";
  addTime.className = "qx-azan-sound-select";
  addTime.setAttribute("aria-label", "নতুন রিমাইন্ডারের সময়");
  addInfo.appendChild(nameInput);
  addInfo.appendChild(addTime);
  const addBtn = mk("button", "qx-azan-test-btn", "+ যোগ করুন");
  addBtn.type = "button";
  addBtn.onclick = async function(){
    const label = nameInput.value.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
    if (!label) { showToast("রিমাইন্ডারের একটা নাম লিখুন"); return; }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(addTime.value)) { showToast("সময় ঠিকভাবে বাছুন"); return; }
    const customCount = window.qxReminders.get().items.filter(function(i){ return i.type === "custom"; }).length;
    if (customCount >= QX_CUSTOM_REMINDER_MAX) { showToast("সর্বোচ্চ " + toBn(QX_CUSTOM_REMINDER_MAX) + "টি নিজের রিমাইন্ডার রাখা যায়"); return; }
    if (!qxReminderUpsert({ id: qxNewReminderId(), type: "custom", time: addTime.value, on: true, label: label })) return;
    nameInput.value = "";
    renderCustomList();
    addRow.hidden = true;
    addOpen.setAttribute("aria-expanded", "false");
    showToast("রিমাইন্ডার যোগ হয়েছে");
    await qxReminderAskNotify();
  };
  addRow.appendChild(addInfo);
  addRow.appendChild(addBtn);
  // The form opens from a dashed button and closes after a successful add.
  addRow.hidden = true;
  const addOpen = mk("button", "qx-rem-add-toggle");
  addOpen.type = "button";
  addOpen.setAttribute("aria-expanded", "false");
  const addIcon = document.createElement("span");
  addIcon.className = "ms";
  addIcon.setAttribute("data-nosnippet", "");
  addIcon.setAttribute("aria-hidden", "true");
  addIcon.textContent = "add";
  addOpen.appendChild(addIcon);
  addOpen.appendChild(document.createTextNode("নিজের রিমাইন্ডার যোগ করুন"));
  addOpen.onclick = function(){
    addRow.hidden = !addRow.hidden;
    addOpen.setAttribute("aria-expanded", String(!addRow.hidden));
    if (!addRow.hidden) nameInput.focus();
  };
  card.appendChild(addOpen);
  card.appendChild(addRow);

  const note = mk("div", "note-box qx-azan-note");
  const nativeReminderNote = typeof window.qxHasNativeNotifications === "function" && window.qxHasNativeNotifications();
  note.append(
    mk("span", "qx-azan-note-mark", "*"),
    mk("span", "qx-azan-note-text", nativeReminderNote
      ? "Android-এ নোটিফিকেশন অনুমতি দিলে নির্ধারিত রিমাইন্ডার অ্যাপ বন্ধ থাকলেও আসবে। সময় বা লোকেশন বদলালে সময়সূচি নতুন করে তৈরি হবে।"
      : "PWA/ব্রাউজারে অ্যাপ চালু থাকলে নির্ধারিত সময়ে রিমাইন্ডার আসবে; সময়ের ৫ মিনিটের মধ্যে অ্যাপ খুললেও আসবে। অ্যাপ বন্ধ থাকলে বা ফোন ব্রাউজারকে ঘুম পাড়ালে আসবে না।")
  );
  card.appendChild(note);
  return card;
}
// [REMINDERS: suhoor, iftar, Quran, dua, dhikr + custom reminders (fixed daily time)] end


// [DATA: Namaz-e-Nabvi chapters] start
// --- Namaz-e-Nabvi (Sheikh Albani): chapter-wise data, 15 chapters + 1 source = 16 chapters ---
const NAMAZ_NABVI_DATA = [
{
    id: "vumika",
    no: 1,
    title: "ভূমিকা",
    subtitle: "গ্রন্থ পরিচিতি ও সালাতের গুরুত্ব",
    topics: ["গ্রন্থের পরিচয়", "লেখক ও সংক্ষিপ্ত গ্রন্থের পরিচিতি", "সালাতের গুরুত্ব", "রাসূল ﷺ-এর সালাত অনুসরণের ভিত্তি"],
    ar: "صَلُّوا كَمَا رَأَيْتُمُونِي أُصَلِّي",
    bn_meaning: "তোমরা সেভাবে সালাত আদায় করো যেভাবে আমাকে দেখেছো",
    content: [
      "শায়খ আলবানী (রহঃ) বড় গ্রন্থ 'সিফাতু সালাতিন নবী ﷺ' এর সংক্ষিপ্ত রূপ করেছেন যাতে সাধারণ মানুষ বুঝতে পারে।",
      "বৈশিষ্ট্য: কোনো মাযহাব নয়, প্রতিটি সহীহ হাদীস গ্রহণ। প্রতিটি মাসআলায় রুকন, শর্ত, ওয়াজিব, সুন্নাত উল্লেখ।",
      "আল্লাহ বলেন: 'নিশ্চয়ই সালাত মুমিনদের উপর নির্দিষ্ট সময়ে ফরজ' (নিসা ১০৩)।",
      "বিষয়বস্তু ১৫টি মূল অধ্যায়ে সাজানো হয়েছে; ১৬তম অংশে তথ্যসূত্র ও উৎসের নোট রয়েছে।"
    ],
    hadith: { text: "صَلُّوا كَمَا رَأَيْتُمُونِي أُصَلِّي", ref: "বুখারী ৬৩১" }
  },
{
    id: "qibla",
    no: 2,
    title: "কিবলা ও সুতরাহ",
    subtitle: "সালাতে কিবলামুখী হওয়া ও সুতরাহ",
    topics: ["কিবলামুখী হওয়া", "সুতরাহর বিধান ও অবস্থান", "সুতরাহ ও সিজদার স্থানের দূরত্ব", "সুতরাহর সামনে দিয়ে অতিক্রমের আলোচনা"],
    ar: "فَوَلِّ وَجْهَكَ شَطْرَ الْمَسْجِدِ الْحَرَامِ",
    bn_meaning: "তোমার মুখ মসজিদে হারামের দিকে ফেরাও",
    content: [
      "ফরজ-নফল সর্বাবস্থায় কা'বার দিকে মুখ করা রুকন। কা'বা দেখলে সরাসরি, না দেখলে দিকের দিকে।",
      "সুতরাহ ওয়াজিব — 'لَا تُصَلُّوا إِلَّا إِلَى سُتْرَةٍ'। সুতরাহ ও সিজদার মাঝে ছাগল যাওয়ার ফাঁক।",
      "সামনে দিয়ে যাওয়া হারাম, এমনকি মসজিদে হারামেও।"
    ],
    hadith: { text: "لَا تُصَلُّوا إِلَّا إِلَى سُتْرَةٍ", ref: "ইবনে খুযাইমা সহীহ ৭৪" }
  },
{
    id: "qiyam",
    no: 3,
    title: "দাঁড়ানো (কিয়াম)",
    subtitle: "ফরজ সালাতে কিয়াম ও অক্ষমতার অবস্থা",
    topics: ["ফরজ সালাতে দাঁড়ানো", "অসুস্থতা বা অক্ষমতায় সালাত", "নফল সালাতে বসে আদায়", "জুতা পরে বা খালি পায়ে সালাত"],
    ar: "وَقُومُوا لِلَّهِ قَانِتِينَ",
    content: [
      "ফরজে দাঁড়ানো রুকন। অসুস্থ, ভয়, জাহাজ/প্লেনে বসা জায়েজ।",
      "নফলে বসে জায়েজ, দাঁড়িয়ে উত্তম।",
      "জুতা পরে/খালি পায়ে দুইটাই জায়েজ।"
    ],
    hadith: { text: "صَلِّ قَائِمًا فَإِنْ لَمْ تَسْتَطِعْ فَقَاعِدًا", ref: "বুখারী ১১১৭" }
  },
{
    id: "niyyah",
    no: 4,
    title: "নিয়ত",
    subtitle: "নিয়তের স্থান ও সালাতে তার ভূমিকা",
    topics: ["নিয়তের অর্থ ও গুরুত্ব", "নিয়তের স্থান: অন্তর", "মুখে নিয়ত উচ্চারণের আলোচনা"],
    ar: "إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ",
    content: [
      "নিয়ত ফরজ, স্থান অন্তরে। 'নাওয়াইতুয়ান' বিদআত।",
      "রাসূল ﷺ, সাহাবী, চার ইমাম কেউ মুখে নিয়ত পড়েন নি।"
    ],
    hadith: { text: "إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ", ref: "বুখারী ১" }
  },
{
    id: "takbir",
    no: 5,
    title: "তাকবীরে তাহরীমা ও হাত বাঁধা",
    subtitle: "তাকবীর, রাফউল ইয়াদাইন ও হাতের অবস্থান",
    topics: ["তাকবীরে তাহরীমা", "তাকবীরের সময় হাত তোলা", "রুকুতে যাওয়া ও ওঠার সময় রাফউল ইয়াদাইন", "দাঁড়ানো অবস্থায় হাত বাঁধা"],
    ar: "اللَّهُ أَكْبَرُ",
    content: [
      "তাকবীর রুকন। রাফউল ইয়াদাইন কাঁধ/কান বরাবর সুন্নাত।",
      "হাত বাঁধা বুকের উপর — নাভির নিচের হাদীস জঈফ।"
    ],
    hadith: { text: "كَانَ يَرْفَعُ يَدَيْهِ حَذْوَ مَنْكِبَيْهِ", ref: "বুখারী ২৫৬" }
  },
{
    id: "qiraah",
    no: 6,
    title: "কিরাত ও আমীন",
    subtitle: "সূরা ফাতিহা, অন্যান্য কিরাত ও আমীন",
    topics: ["সানা ও কিরাতের শুরু", "সূরা ফাতিহা পাঠ", "আমীন বলার পদ্ধতি", "ইমাম ও মুক্তাদির কিরাত", "বিভিন্ন সালাতে কিরাত"],
    ar: "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ",
    content: [
      "ফাতিহা প্রতি রাকাতে রুকন। থেমে থেমে পড়া সুন্নাত।",
      "আমীন জোরে বলা সুন্নাত, ফেরেশতার আমীনের সাথে মিললে গুনাহ মাফ।",
      "জোরে কেরাতে মুক্তাদী চুপ, আস্তে কেরাতে ফাতিহা পড়বে।"
    ],
    hadith: { text: "لَا صَلَاةَ لِمَنْ لَمْ يَقْرَأْ بِفَاتِحَةِ الْكِتَابِ", ref: "বুখারী ৭৫৬" }
  },
{
    id: "ruku",
    no: 7,
    title: "রুকু ও রুকু থেকে ওঠা",
    subtitle: "রুকু, কওমা ও সংশ্লিষ্ট যিকর",
    topics: ["রুকুতে যাওয়ার পদ্ধতি", "রুকুর অবস্থান ও স্থিরতা", "রুকুর তাসবীহ ও দোয়া", "রুকু থেকে ওঠা", "রুকুর পর সোজা দাঁড়ানো (কওমা)"],
    ar: "سُبْحَانَ رَبِّيَ الْعَظِيمِ",
    content: [
      "রুকু রুকন, পিঠ-মাথা সমান্তরাল, হাত হাঁটুতে দৃঢ়।",
      "তাসবীহ: সুবহানা রব্বিয়াল আজীম ৩ বার ওয়াজিব।",
      "রুকুতে কুরআন নিষিদ্ধ। স্থিরতা ফরজ।"
    ],
    hadith: { text: "سَوَّى ظَهْرَهُ حَتَّى لَو صُبَّ عَلَيْهِ الْمَاءُ لَاسْتَقَرَّ", ref: "ইবনে মাজাহ সহীহ" }
  },
{
    id: "sujud",
    no: 8,
    title: "সিজদা ও দুই সিজদার মাঝের বসা",
    subtitle: "সিজদার অঙ্গ, ভঙ্গি ও যিকর",
    topics: ["সাত অঙ্গে সিজদা", "হাত, কনুই ও শরীরের অবস্থান", "সিজদার তাসবীহ ও দোয়া", "দুই সিজদার মধ্যবর্তী বসা", "দুই সিজদার মাঝের দোয়া"],
    ar: "سُبْحَانَ رَبِّيَ الْأَعْلَى",
    content: [
      "৭ অঙ্গ: কপাল+নাক, দুই হাত, দুই হাঁটু, দুই পায়ের আঙ্গুল।",
      "হাত কাঁধ বরাবর, কনুই উঁচু, পেট উরু থেকে আলাদা।",
      "সুবহানা রব্বিয়াল আ'লা ৩ বার ওয়াজিব, সিজদায় বেশি দু'আ সুন্নাত।"
    ],
    hadith: { text: "أُمِرْتُ أَنْ أَسْجُدَ عَلَى سَبْعَةِ أَعْظُمٍ", ref: "বুখারী ৮০৯" }
  },
{
    id: "second_rakah",
    no: 9,
    title: "দ্বিতীয় রাকাত ও প্রথম বৈঠক",
    subtitle: "প্রথম তাশাহহুদ ও বৈঠকের পদ্ধতি",
    topics: ["দ্বিতীয় রাকাতের কিরাত", "প্রথম তাশাহহুদ", "ইফতিরাশ পদ্ধতিতে বসা", "তাশাহহুদের পাঠ", "বৈঠকে আঙুলের ইশারা"],
    ar: "التَّحِيَّاتُ لِلَّهِ",
    content: [
      "দ্বিতীয় রাকাত প্রথমের মতো, ছোট।",
      "ইফতিরাশ: বাম পা বিছিয়ে বসা, ডান পা খাড়া।",
      "দুই সিজদার মাঝে দু'আ: রব্বিগফিরলী।"
    ],
    hadith: { text: "يَفْرِشُ رِجْلَهُ الْيُسْرَى", ref: "বুখারী ৮২৮" }
  },
{
    id: "third_fourth",
    no: 10,
    title: "তৃতীয় ও চতুর্থ রাকাত",
    subtitle: "পরবর্তী রাকাতে ওঠা ও কিরাত",
    topics: ["তৃতীয় রাকাতে ওঠা", "চতুর্থ রাকাত", "শেষ দুই রাকাতের কিরাত", "রাকাতে ওঠার সময় হাত তোলার আলোচনা"],
    ar: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
    content: [
      "শুধু ফাতিহা সুন্নাত, অন্য সূরা না। কখনো পড়েছেন তাই মাঝে মাঝে জায়েজ।",
      "তাকবীর দিয়ে উঠবে, হাত তোলা সুন্নাত।"
    ],
    hadith: { text: "يَجْعَلُ فِي الْأُخْرَيَيْنِ فَاتِحَةَ الْكِتَابِ", ref: "মুসলিম ৪৫১" }
  },
{
    id: "qunut",
    no: 11,
    title: "কুনুতে নাযেলা",
    subtitle: "বিপদ-আপদে ফরজ সালাতে কুনুতের আলোচনা",
    topics: ["কুনুতে নাযেলার পরিচয়", "কোন পরিস্থিতিতে কুনুতে নাযেলা পড়া হয়", "ফরজ সালাতে কুনুতের অবস্থান", "কুনুতের সময়কাল ও সংশ্লিষ্ট মতামত"],
    ar: "اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ",
    content: [
      "উর্দু পাঠের সূচিতে পাঁচ ওয়াক্ত সালাতের মধ্যে কুনুতে নাযেলার আলোচনা উল্লেখ আছে।",
      "এই অধ্যায়ে কুনুতে নাযেলার প্রেক্ষাপট, সালাতে এর অবস্থান এবং সংশ্লিষ্ট আলোচনাগুলো থাকবে।",
      "বিতরের কুনুত আলাদা বিষয়; সেটি ১৫তম অধ্যায়ে রাখা হয়েছে।"
    ],
  },
{
    id: "final_tashahhud",
    no: 12,
    title: "শেষ তাশাহহুদ ও তাওয়াররুক",
    subtitle: "শেষ বৈঠক, বসার ধরন ও তাশাহহুদ",
    topics: ["শেষ বৈঠক", "তাওয়াররুক পদ্ধতিতে বসা", "আত্তাহিয়্যাতু ও তাশাহহুদের পাঠ", "শাহাদাত আঙুলের ইশারা ও দৃষ্টির অবস্থান"],
    ar: "التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ",
    content: [
      "তাওয়াররুক: বাম পা ডান পায়ের নিচে, নিতম্বে বসা। ৩/৪ রাকাতে, ২ রাকাতে ইফতিরাশ।",
      "আত্তাহিয়্যাতু, শাহাদাত আঙ্গুলে ইশারা, দৃষ্টি আঙ্গুলে।"
    ],
    hadith: { text: "قَدَّمَ رِجْلَهُ الْيُسْرَى", ref: "বুখারী ৮২৮" }
  },
{
    id: "durood",
    no: 13,
    title: "দরূদ ও সালামের আগের দোয়া",
    subtitle: "দরূদে ইবরাহীম ও মাসনূন আশ্রয় প্রার্থনা",
    topics: ["তাশাহহুদের পর দরূদ", "দরূদে ইবরাহীমের পাঠ", "চার বিষয় থেকে আল্লাহর কাছে আশ্রয় প্রার্থনা", "সালামের আগে অন্যান্য দোয়া"],
    ar: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ",
    content: [
      "দরূদে ইবরাহীম এবং জাহান্নাম, কবর, জীবন-মৃত্যুর ফিতনা ও দাজ্জালের ফিতনা থেকে আশ্রয় প্রার্থনার আলোচনা।",
      "এরপর যেকোনো দু'আ জায়েজ।"
    ],
    hadith: { text: "فَلْيَتَعَوَّذْ بِاللَّهِ مِنْ أَرْبَعٍ", ref: "মুসলিম ৫৮৮" }
  },
{
    id: "salam",
    no: 14,
    title: "সালাম",
    subtitle: "সালাত সমাপ্ত করার পদ্ধতি",
    topics: ["সালাম ফেরানোর পাঠ", "ডানে ও বামে সালাম", "সালামের সময় মুখ ফেরানোর পদ্ধতি", "সালামের পরের যিকর"],
    ar: "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ",
    content: [
      "ডানে ও বামে সালাম ফেরানোর পদ্ধতি এবং এ বিষয়ে বর্ণিত মতামত।",
      "মুখ ঘুরানো সুন্নাত, হাত দিয়ে ইশারা নিষিদ্ধ। সালামের পর যিকর।"
    ],
    hadith: { text: "تَحْرِيمُهَا التَّكْبِيرُ وَتَحْلِيلُهَا التَّسْلِيمُ", ref: "আবু দাউদ সহীহ" }
  },
{
    id: "witr",
    no: 15,
    title: "বিতর ও সাহু সিজদা",
    subtitle: "বিতর সালাত ও ভুলের জন্য সাহু সিজদা",
    topics: ["বিতর সালাতের রাকাত ও পদ্ধতি", "বিতরের কুনুত", "সাহু সিজদার কারণ", "সাহু সিজদার পদ্ধতি"],
    ar: "الْوِتْرُ حَقٌّ",
    content: [
      "বিতর ১/৩/৫/৭/৯, উত্তম ৩/৫। একটানা ৩, মাঝে তাশাহহুদ নেই — বেশি সহীহ।",
      "সাহু সিজদার কারণ, সময় ও আদায়ের পদ্ধতি—গ্রন্থে আলোচিত বিবরণ অনুযায়ী।"
    ],
    hadith: { text: "الْوِتْرُ حَقٌّ", ref: "আবু দাউদ ১৪১৬ সহীহ" }
  },
{
    id: "source",
    no: 16,
    title: "তথ্যসূত্র ও উৎস",
    subtitle: "মূল গ্রন্থ, উর্দু পাঠ ও যাচাই-সংক্রান্ত নোট",
    topics: ["মূল গ্রন্থ ও লেখক", "উর্দু অনুবাদ/সংস্করণের পরিচয়", "ব্যবহৃত ডিজিটাল পাঠ ও OCR-এর সীমাবদ্ধতা", "হাদিস ও অন্যান্য রেফারেন্স"],
    ar: "وَمَا آتَاكُمُ الرَّسُولُ فَخُذُوهُ",
    bn_meaning: "রাসূল যা দেন তা গ্রহণ করো — হাশর ৭",
    content: [
      "মূল গ্রন্থ: صفة صلاة النبي من التكبير إلى التسليم كأنك تراها — শায়খ মুহাম্মদ নাসিরুদ্দীন আলবানী (রহঃ)।",
      "পর্যালোচনার ভিত্তি: সরবরাহ করা উর্দু OCR টেক্সট (Untitled 1.txt) এবং তার সঙ্গে দেওয়া Verification-Report।",
      "উর্দু OCR পাঠে সুতরাহ, নিয়ত, রাফউল ইয়াদাইন, ফাতিহা, আমীন, রুকু, সিজদা, তাশাহহুদ, দরূদ, সালাম, বিতর ও কুনুতে নাযেলার মতো বিষয়ের শিরোনাম/উল্লেখ পাওয়া যায়।",
      "OCR পাঠে অক্ষর ও শব্দের বিকৃতি আছে। তাই বিষয়ের উপস্থিতি শনাক্ত করা গেলেও প্রতিটি বাংলা বাক্য, হাদিসের নম্বর, আরবি হরকত বা ফিকহি সিদ্ধান্তের শতভাগ মিল এই পাঠ দিয়ে নিশ্চিত করা যায় না।",
      "এই HTML-এর অধ্যায় বিন্যাসটি পাঠযোগ্যতার জন্য সাজানো সম্পাদকীয় কাঠামো; এটি উর্দু বইয়ের সূচির হুবহু প্রতিলিপি নয়।",
      "হাদিসের রেফারেন্স ও ফিকহি বিধান প্রকাশের আগে নির্ভরযোগ্য মুদ্রিত সংস্করণ/মূল হাদিসগ্রন্থের সঙ্গে আলাদাভাবে যাচাই করা প্রয়োজন।"
    ]
  }
];
// [DATA: Namaz-e-Nabvi chapters] end

// [PAGE: Prayer Learn (Namaz Shikkha)] start
function qxNmIcon(kind){
  const p = { left:'M15 5l-7 7 7 7', right:'M9 5l7 7-7 7', book:'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20', check:'M5 12.5l4.5 4.5L19 7.5' }[kind];
  const s = document.createElement('span'); s.className = 'qx-nm-ic';
  s.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg>';
  return s;
}
function qxNmBtn(cls, label, side, onclick){
  const b = mk('button', cls); b.type = 'button';
  if(side === 'left') b.appendChild(qxNmIcon('left'));
  b.appendChild(mk('span', 'qx-nm-lbl', label));
  if(side === 'right') b.appendChild(qxNmIcon('right'));
  b.onclick = onclick; return b;
}
function qxNmSource(ref){
  const GR = ['সহীহ','হাসান','যঈফ','সহিহ'];
  const parts = String(ref||'').trim().split(/\s+/);
  let grade = ''; if(parts.length > 1 && GR.indexOf(parts[parts.length-1]) >= 0) grade = parts.pop();
  let num = ''; if(parts.length > 1 && /^[০-৯0-9]+$/.test(parts[parts.length-1])) num = parts.pop();
  const row = mk('div', 'qx-nm-src');
  const chip = mk('span', 'qx-nm-src-chip');
  chip.appendChild(qxNmIcon('book'));
  chip.appendChild(mk('b', '', parts.join(' ')));
  if(num) chip.appendChild(mk('span', 'qx-nm-src-no', num));
  row.appendChild(chip);
  if(grade){ const g = mk('span', 'qx-nm-grade'); g.appendChild(qxNmIcon('check')); g.appendChild(mk('span', '', grade)); row.appendChild(g); }
  return row;
}
function qxPrayerShowOther(title){
  const keep = app.querySelector(".p3-tabs");
  showOther(title);
  if (keep) app.insertBefore(keep, app.firstChild);
}
function renderPrayerLearnView(){
  const currentChapterId = window.qxNamazChapter || null;

  if(currentChapterId){
    const ch = NAMAZ_NABVI_DATA.find(c=>c.id===currentChapterId);
    if(ch){
      qxPrayerShowOther('{{i_learn}} ' + ch.title);
      const wrap = mk('div','qx-nm qx-sec-page');

      const back = qxNmBtn('qx-nm-back', 'সব অধ্যায়', 'left', ()=>{ window.qxNamazChapter=null; renderPrayerLearnView(); });
      wrap.appendChild(back);

      const card = mk('div','ayah qx-sec-card');
      const titleRow = mk('div','no');
      const numBadge = mk('span','ayah-number', 'অধ্যায় ' + ch.no);
      titleRow.appendChild(numBadge);
      const titleText = mk('span','', ch.title + ' - ' + ch.subtitle);
      titleText.style.fontWeight='700';
      titleText.style.color='var(--qx-main-color)';
      titleRow.appendChild(titleText);
      card.appendChild(titleRow);

      if(ch.ar){
        const arDiv = mk('div','ar', ch.ar);
        arDiv.dir='rtl';
        arDiv.lang='ar';
        if(ch.bn_ar_meaning){
          const small = mk('div','bn', ch.bn_ar_meaning);
          small.style.fontSize='13px';
          small.style.color='var(--qx-meta-color)';
          card.appendChild(arDiv);
          card.appendChild(small);
        }else{
          card.appendChild(arDiv);
        }
      }

      ch.content.forEach(p=>{
        const bnDiv = mk('div','bn', p);
        bnDiv.style.textAlign='justify';
        card.appendChild(bnDiv);
      });

      if(ch.hadith){
        const hadithBox = mk('div','');
        hadithBox.style.marginTop='14px';
        hadithBox.style.padding='12px';
        hadithBox.style.borderRadius='10px';
        hadithBox.style.background='var(--qx-main-soft)';
        hadithBox.style.borderLeft='4px solid var(--qx-main-color)';
        const arH = ch.hadith.text ? mk('div','ar', ch.hadith.text) : null;
        if(arH){ arH.dir='rtl'; hadithBox.appendChild(arH); }
        hadithBox.appendChild(qxNmSource(ch.hadith.ref));
        card.appendChild(hadithBox);
      }

      const navRow = mk('div','qx-nm-nav');
      const idx = NAMAZ_NABVI_DATA.findIndex(c=>c.id===ch.id);
      if(idx>0){
        navRow.appendChild(qxNmBtn('qx-nm-prev', NAMAZ_NABVI_DATA[idx-1].title, 'left', ()=>{ window.qxNamazChapter=NAMAZ_NABVI_DATA[idx-1].id; renderPrayerLearnView(); window.scrollTo(0,0); }));
      }else{ navRow.appendChild(mk('div','')); }
      if(idx < NAMAZ_NABVI_DATA.length-1){
        navRow.appendChild(qxNmBtn('qx-nm-next', NAMAZ_NABVI_DATA[idx+1].title, 'right', ()=>{ window.qxNamazChapter=NAMAZ_NABVI_DATA[idx+1].id; renderPrayerLearnView(); window.scrollTo(0,0); }));
      }
      card.appendChild(navRow);

      wrap.appendChild(card);
      app.appendChild(wrap);
      return;
    }
  }

  // List view
  qxPrayerShowOther('{{i_learn}} নামাজ শিক্ষা');
  const container = mk('div','qx-nm qx-sec-page');

  const introCard = mk('div','ayah qx-sec-card');
  const introNo = mk('div','no');
  introNo.innerHTML = '<span class="ayah-number" style="background:var(--qx-main-soft);color:var(--qx-main-color)">নামাজে নববী ﷺ - শায়খ আলবানী</span>';
  introCard.appendChild(introNo);
  const introBn = mk('div','bn');
  introBn.innerHTML = 'এটি শায়খ নাসিরুদ্দীন আলবানী (রহঃ)-এর <b>সিফাতু সালাতিন নবী ﷺ</b> গ্রন্থের বিষয়ভিত্তিক বাংলা পাঠ-সহায়িকা। সরবরাহ করা উর্দু OCR পাঠের বিষয়সূচি ও উল্লেখ ধরে অধ্যায়গুলো সাজানো হয়েছে। OCR-এ পাঠভ্রংশ থাকায় প্রতিটি বাক্য বা হাদিসের রেফারেন্সের পূর্ণ মিল আলাদাভাবে যাচাই করা প্রয়োজন।';
  introCard.appendChild(introBn);
  container.appendChild(introCard);
  const credit = mk('div','trk-mini');
  credit.style.textAlign='center';
  credit.textContent='মূল গ্রন্থ: সিফাতু সালাতিন নবী ﷺ — শায়খ নাসিরুদ্দীন আলবানী (রহঃ)';
  container.appendChild(credit);

container.appendChild(qxListHeading(toBn(NAMAZ_NABVI_DATA.length) + "টি অধ্যায়"));
  // Chapter list uses the wide column on desktop
  document.body.classList.add("qx-wide");
  const nmGrid = qxListGrid();
  NAMAZ_NABVI_DATA.forEach(ch=>{
    const card = item(toBn(ch.no), ch.title, ch.subtitle, "", ()=>{ window.qxNamazChapter=ch.id; renderPrayerLearnView(); window.scrollTo(0,0); });
    card.classList.add("surah-item");
    nmGrid.appendChild(card);
  });
  container.appendChild(nmGrid);


  app.appendChild(container);
}
// [PAGE: Prayer Learn (Namaz Shikkha)] end


// [PRAYER-FLIP-CLOCK + tick sound] start
/* --- Prayer times: flip clock (Bangla digits) and per-second tick sound --- */
let qxTickCtx = null, qxTickOn = false, qxTickPhase = 0, qxCdTok = 0;
// Off by default; only an explicit "1" turns it on.
try{ qxTickOn = localStorage.getItem("qxTick") === "1"; }catch(e){}
function qxTickUnlock(){
  try{
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!qxTickCtx) qxTickCtx = new AC();
    if (qxTickCtx.state === "suspended") qxTickCtx.resume();
  }catch(e){}
}
/* Browsers need a first touch/click before playing sound, so audio is enabled on the first interaction. */
["pointerdown","keydown","touchstart"].forEach(ev => document.addEventListener(ev, qxTickUnlock, { once:true, passive:true }));
function qxTick(){
  if (!qxTickOn || document.hidden || !qxTickCtx || qxTickCtx.state !== "running") return;
  try{
    const ctx = qxTickCtx, t0 = ctx.currentTime, dur = 0.045;
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 2.2;
    bp.frequency.value = (qxTickPhase++ % 2) ? 1900 : 2600;   // tick, tock
    const g = ctx.createGain(); g.gain.value = 0.9;
    src.connect(bp); bp.connect(g); g.connect(ctx.destination);
    src.start(t0);
  }catch(e){}
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && typeof window.qxCdResync === "function") window.qxCdResync(); });
function qxFlipBuild(){
  const el = mk("div", "qx-flip"); el.setAttribute("role", "timer");
  [["ঘণ্টা"], ["মিনিট"], ["সেকেন্ড"]].forEach(([lb], i) => {
    if (i) el.appendChild(mk("div", "qx-flip-colon", ":"));
    const grp = mk("div", "qx-flip-grp"), digs = mk("div", "qx-flip-digs");
    for (let k = 0; k < 2; k++){ const fd = mk("span", "qx-fd"); fd.appendChild(mk("b", null, "০")); digs.appendChild(fd); }
    grp.appendChild(digs); grp.appendChild(mk("small", null, lb));
    el.appendChild(grp);
  });
  return el;
}
function qxFlipSet(el, ms, noAnim){
  const s = Math.max(0, Math.floor(ms / 1000));
  const str = [Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60].map(v => String(v).padStart(2, "0")).join("");
  const boxes = el.querySelectorAll(".qx-fd");
  for (let i = 0; i < boxes.length && i < str.length; i++){
    const b = boxes[i].firstChild, v = toBn(str[i]);
    if (b.textContent !== v){
      b.textContent = v;
      if (!noAnim){ boxes[i].classList.remove("flip"); void boxes[i].offsetWidth; boxes[i].classList.add("flip"); }
    }
  }
  el.setAttribute("aria-label", "আর " + fmtCd(ms) + " বাকি");
}
// [PRAYER-FLIP-CLOCK + tick sound] end

// [PAGE: Prayer] start
// [ALERT-SETTINGS] start
// Alert settings sheet, opened from the header button; every change saves at once.
function qxAlertResultText(res, turnOn, okText){
  if (res.perm.denied) return "সংরক্ষিত; তবে নোটিফিকেশন অনুমতি বন্ধ";
  if (res.perm.exactDenied) return "সংরক্ষিত; সঠিক সময়ের জন্য Alarms & reminders অনুমতি দিন";
  if (!res.scheduled && turnOn) return "সংরক্ষিত; ডিভাইসের অনুমতি বা সময়সূচি যাচাই করুন";
  return okText;
}
async function qxAlertApply(askPermission){
  const perm = askPermission ? await qxAlertAskPermission() : { denied: false, exactDenied: false };
  let scheduled = true;
  if (typeof window.qxSyncPrayerNotifications === "function") scheduled = await window.qxSyncPrayerNotifications();
  return { perm: perm, scheduled: scheduled };
}
window.qxOpenAlertSettings = function(){
  qxSheet("অ্যালার্ট সেটিংস", function(box){
    const keys = ["fajr","dhuhr","asr","maghrib","isha"];
    const refresh = () => { if (typeof window.qxAlertHeadRefresh === "function") window.qxAlertHeadRefresh(); };

    const row = mk("div", "qx-al-row");
    const tx = mk("div", "qx-al-row-tx");
    const state = mk("small", null, "");
    tx.append(mk("b", null, "আজান অ্যালার্ট"), state);
    const sw = mk("button", "qx-al-switch"); sw.type = "button";
    sw.setAttribute("role", "switch");
    sw.setAttribute("aria-label", "আজান অ্যালার্ট চালু বা বন্ধ");
    sw.appendChild(mk("span", "qx-al-knob"));
    const syncSwitch = () => {
      const on = alertCfg.enabled === true;
      const n = keys.filter(k => alertCfg.prayers && alertCfg.prayers[k]).length;
      sw.classList.toggle("on", on);
      sw.setAttribute("aria-checked", String(on));
      state.textContent = on ? "চালু · " + toBn(n) + "টি ওয়াক্ত" : "বন্ধ";
    };
    sw.onclick = async () => {
      const turnOn = alertCfg.enabled !== true;
      alertCfg.prayers = Object.assign({}, alertCfg.prayers);
      // Turning on with nothing chosen selects all five prayers.
      if (turnOn && !keys.some(k => alertCfg.prayers[k])) keys.forEach(k => { alertCfg.prayers[k] = true; });
      alertCfg.enabled = turnOn;
      lsSet("prayerAlerts", alertCfg);
      syncSwitch(); refresh();
      const res = await qxAlertApply(turnOn);
      showToast(qxAlertResultText(res, turnOn, turnOn ? "অ্যালার্ট চালু হয়েছে" : "অ্যালার্ট বন্ধ হয়েছে"));
    };
    row.append(tx, sw);
    box.appendChild(row);
    syncSwitch();

    box.appendChild(mk("div", "qx-al-label", "অ্যালার্টের শব্দ"));
    const chips = mk("div", "qx-al-chips"); chips.setAttribute("role", "group"); chips.setAttribute("aria-label", "অ্যালার্টের শব্দ");
    const sounds = [["adhan", "আজান সুর"], ["beep", "টোন"], ["silent", "নিঃশব্দ"]];
    const syncChips = () => { Array.prototype.forEach.call(chips.children, (c, n) => { const on = alertCfg.sound === sounds[n][0]; c.classList.toggle("on", on); c.setAttribute("aria-pressed", String(on)); }); };
    sounds.forEach(([val, label]) => {
      const c = mk("button", "qx-al-chip", label); c.type = "button";
      c.onclick = async () => {
        alertCfg.sound = val;
        lsSet("prayerAlerts", alertCfg);
        syncChips();
        const res = await qxAlertApply(false);
        showToast(qxAlertResultText(res, false, "শব্দ বদলানো হয়েছে"));
      };
      chips.appendChild(c);
    });
    box.appendChild(chips);
    syncChips();

    const testBtn = mk("button", "qx-azan-test-btn", "▶ টেস্ট অ্যালার্ট");
    testBtn.type = "button";
    testBtn.onclick = () => { playAdhanTone(alertCfg.sound === "silent" ? "adhan" : alertCfg.sound); };
    box.appendChild(testBtn);

  // Tell the user in advance what happens when notifications are unavailable or blocked (sound and in-app message still work).
  const nativeNotifications = typeof window.qxHasNativeNotifications === "function" && window.qxHasNativeNotifications();
  const notifyIssue = !nativeNotifications && !("Notification" in window)
    ? "এই ব্রাউজারে নোটিফিকেশন সাপোর্ট নেই। অ্যালার্টে শুধু শব্দ ও বার্তা আসবে।"
    : (!nativeNotifications && Notification.permission === "denied"
      ? "নোটিফিকেশনের অনুমতি বন্ধ আছে। অ্যালার্টে শুধু শব্দ ও বার্তা আসবে। ব্রাউজারের সাইট সেটিংস থেকে অনুমতি চালু করুন।"
      : "");
  if (notifyIssue) {
    const issueNote = mk("div", "note-box qx-azan-note");
    issueNote.append(mk("span", "qx-azan-note-mark", "*"), mk("span", "qx-azan-note-text", notifyIssue));
    box.appendChild(issueNote);
  }
  const alertNote = mk("div", "note-box qx-azan-note");
  const noteMark = mk("span", "qx-azan-note-mark", "*");
  const nativePrayerAlerts = typeof window.qxHasNativeNotifications === "function" && window.qxHasNativeNotifications();
  const noteText = mk("span", "qx-azan-note-text", nativePrayerAlerts
    ? "Android-এ Notifications ও Alarms & reminders অনুমতি দিলে পরবর্তী ৩০ দিনের নির্বাচিত নামাজের অ্যালার্ট অ্যাপ বন্ধ থাকলেও নির্ধারিত সময়ে আসবে। সময়, লোকেশন বা হিসাব পদ্ধতি বদলালে সময়সূচি আপডেট হবে; exact-alarm অনুমতি না থাকলে অ্যালার্ট দেরিতে আসতে পারে।"
    : "ব্রাউজার/PWA-তে অ্যাপ খোলা থাকা অবস্থায় অ্যালার্ট কাজ করে। অ্যাপ বন্ধ বা ফোন ঘুমিয়ে থাকলে ব্রাউজারের সীমাবদ্ধতায় অ্যালার্ট নাও আসতে পারে।");
  alertNote.append(noteMark, noteText);
  box.appendChild(alertNote);
  });
};
// [ALERT-SETTINGS] end

// [PRAYER-BELL] start
// Alert switch for one prayer in the times list; saves at once, like the reminders.
function qxPrayerBell(k, label){
  const btn = mk("button", "qx-pt-bell"); btn.type = "button";
  const ic = mk("span", "ms"); ic.setAttribute("aria-hidden", "true"); ic.setAttribute("data-nosnippet", "");
  btn.appendChild(ic);
  const isOn = () => alertCfg.enabled === true && !!(alertCfg.prayers && alertCfg.prayers[k]);
  const sync = () => {
    const on = isOn();
    ic.textContent = on ? "notifications_active" : "notifications_off";
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-pressed", String(on));
    btn.setAttribute("aria-label", label + " অ্যালার্ট " + (on ? "চালু" : "বন্ধ"));
  };
  sync();
  btn.qxSync = sync;
  btn.onclick = async () => {
    const turnOn = !isOn();
    const keys = ["fajr","dhuhr","asr","maghrib","isha"];
    alertCfg.prayers = Object.assign({}, alertCfg.prayers);
    // With the master switch off, a bell starts a fresh choice: only this prayer.
    if (turnOn && alertCfg.enabled !== true) keys.forEach(x => { alertCfg.prayers[x] = false; });
    alertCfg.prayers[k] = turnOn;
    // The master switch follows: any prayer on turns it on, none left turns it off.
    alertCfg.enabled = keys.some(x => alertCfg.prayers[x]);
    lsSet("prayerAlerts", alertCfg);
    // Other bells may have been reset above, so refresh them all.
    document.querySelectorAll(".qx-pt-bell").forEach(x => { if (x.qxSync) x.qxSync(); });
    const res = await qxAlertApply(turnOn);
    showToast(qxAlertResultText(res, turnOn, label + " অ্যালার্ট " + (turnOn ? "চালু হয়েছে" : "বন্ধ হয়েছে")));
  };
  return btn;
}
// [PRAYER-BELL] end

function renderPrayer(){
  window.qxCdResync = null;
  stopCompass();
  showOther("নামাজ ও কিবলা");
  // Sub-navigation tabs for Prayer Times and Qibla Compass
  const subTabs = mk("div", "p3-tabs");
  [["learn","{{i_learn}} শিক্ষা"],["times","{{i_mosque}} সময়"],["alerts","{{notifications_active}} অ্যালার্ট"]].forEach(([k, label]) => {
    const b = mk("button", prayerSubTab === k ? "on" : "", label);
    b.onclick = () => { prayerSubTab = k; renderPrayer(); };
    subTabs.appendChild(b);
  });
  app.appendChild(subTabs);

  if (prayerSubTab === "learn") return renderPrayerLearnView();
  if (prayerSubTab === "qibla") return renderQiblaView();
  if (prayerSubTab === "alerts") return renderAlertsView();

  const now = new Date(), t = calcDay(now, loc.lat, loc.lng, asrF), nx = nextPrayer(now);
  let ds = ""; try { ds = now.toLocaleDateString("bn-BD", { weekday:"long", day:"numeric", month:"long", year:"numeric" }); } catch(e){}
  const hero = mk("div","hero");
  hero.appendChild(mk("small", null, "পরবর্তী নামাজ · " + loc.n));
  hero.appendChild(mk("div","big", nx.l + (nx.at ? " · " + fmtTime(nx.at) : "")));
  const cd = qxFlipBuild();
  if (nx.at) qxFlipSet(cd, (Math.floor(nx.at.getTime() / 1000) - Math.floor(now.getTime() / 1000)) * 1000, true); else cd.style.display = "none";
  hero.appendChild(cd);
  // The hero colour follows the next prayer (see .hero[data-prayer] in features.css).
  hero.dataset.prayer = nx.k;
  // Division picture (bundled in the app) with an AI notice; skipped when the division is unknown.
  const heroPic = loc.div ? getDivisionImage(loc.div) : "";
  if (heroPic) {
    hero.classList.add("has-pic");
    hero.style.setProperty("--qx-hero-pic", 'url("' + new URL(heroPic, document.baseURI).href + '")');
    hero.appendChild(mk("span", "qx-hero-ai", "AI দিয়ে তৈরি ছবি"));
  }
  app.appendChild(hero);

  // Today's times come first; location and calculation settings sit in one collapsible card below them.
  const listHost = mk("section", "qx-pt");
  app.appendChild(listHost);
  const activeMethod = CALC_METHODS[calcMethodKey] || CALC_METHODS.karachi;
  const cfgCard = mk("section", "qx-pt-cfg" + (qxPrayerCfgOpen ? " open" : ""));
  const cfgBtn = mk("button", "qx-pt-cfg-btn"); cfgBtn.type = "button";
  cfgBtn.setAttribute("aria-expanded", qxPrayerCfgOpen ? "true" : "false");
  const cfgIc = mk("span", "qx-pt-cfg-ic"); cfgIc.innerHTML = qxIco("place");
  const cfgTx = mk("span", "qx-pt-cfg-tx");
  cfgTx.append(mk("strong", "", loc.n), mk("small", "", (asrF === 1 ? "মাযহাব: শাফেয়ি" : "মাযহাব: হানাফি") + " · " + activeMethod.name.split(" (")[0]));
  const cfgGo = mk("span", "qx-pt-cfg-go"); cfgGo.innerHTML = qxIco("expand_more");
  cfgBtn.append(cfgIc, cfgTx, cfgGo);
  const cfgBody = mk("div", "qx-pt-cfg-body");
  cfgBtn.onclick = () => {
    qxPrayerCfgOpen = !qxPrayerCfgOpen;
    cfgCard.classList.toggle("open", qxPrayerCfgOpen);
    cfgBtn.setAttribute("aria-expanded", qxPrayerCfgOpen ? "true" : "false");
  };
  cfgCard.append(cfgBtn, cfgBody);
  app.appendChild(cfgCard);
  const qiblaGo = mk("button", "qx-pt-qibla"); qiblaGo.type = "button";
  qiblaGo.innerHTML = qxIco("explore") + "<span>কিবলার দিক দেখুন</span>" + qxIco("chevron_right");
  qiblaGo.onclick = () => { prayerSubTab = "qibla"; renderPrayer(); };
  app.appendChild(qiblaGo);

  // Location & Asr method row
  const row = mk("div","row2");
  const sel = document.createElement("select"); prayerSel = sel;
  sel.setAttribute("aria-label", "নামাজের সময়ের জন্য অবস্থান নির্বাচন");
  if (loc.gps) addOpt(sel, "cur", "আপনার অবস্থান (GPS)");
  if (loc.manual) addOpt(sel, "manual", "" + loc.n);
  CITIES.forEach((c,i) => addOpt(sel, i, c[0]));
  addOpt(sel, "gps", "GPS দিয়ে খুঁজুন");
  addOpt(sel, "set_manual", "ম্যানুয়াল লোকেশন দিন");
  const status = mk("div","note");
  sel.onchange = () => {
    const v = sel.value;
    if (v === "gps") return useGps(status);
    if (v === "set_manual") {
      const box = document.getElementById("manualLocBox");
      if (box) box.style.display = "block";
      return;
    }
    if (v === "cur" || v === "manual") return;
    const c = CITIES[+v]; loc = { n:c[0], lat:c[1], lng:c[2] };
    if (BD_DISTRICTS[c[0]]) loc.div = c[0];
    lsSet("loc", loc); renderPrayer();
    if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications();
    if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications();
  };
  const as = document.createElement("select");
  as.setAttribute("aria-label", "মাযহাব নির্বাচন (আসরের শুরু ও এশার শেষ সময়)");
  addOpt(as, 2, "মাযহাব: হানাফি"); addOpt(as, 1, "মাযহাব: শাফেয়ি");
  as.value = String(asrF);
  as.onchange = () => { asrF = +as.value; lsSet("asr", asrF); renderPrayer(); if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications(); if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications(); };
  row.appendChild(sel); row.appendChild(as);
  cfgBody.appendChild(row);

  // District & Thana/Upazila (Bangladesh): shown for divisional cities, Cumilla, GPS and manual entry alike.
  let pDiv = (loc.div && BD_DISTRICTS[loc.div]) ? loc.div : null, pDist = loc.dist || null;
  if (!pDiv && !loc.gps && !loc.manual) {
    for (const dn in BD_DISTRICTS) {
      if (BD_DISTRICTS[dn].some(d => d[0] === loc.n)) { pDiv = dn; if (dn !== loc.n) pDist = loc.n; break; }
    }
  }
  if (pDiv || loc.gps || loc.manual) {
    const dists = pDiv ? BD_DISTRICTS[pDiv] : [];
    const divC = pDiv ? CITIES.find(c => c[0] === pDiv) : null;
    const row3 = mk("div", "row2");
    const divSel = document.createElement("select");
    divSel.setAttribute("aria-label", "বিভাগ নির্বাচন");
    if (!pDiv) addOpt(divSel, "", "বিভাগ: বাছুন");
    Object.keys(BD_DISTRICTS).forEach(function(dn){ addOpt(divSel, dn, "বিভাগ: "+dn); });
    divSel.value = pDiv || "";
    divSel.onchange = () => {
      const dn = divSel.value;
      if (!dn) return;
      const cc = CITIES.find(c => c[0] === dn);
      if (cc) { loc = { n: cc[0], lat: cc[1], lng: cc[2], div: dn }; lsSet("loc", loc); renderPrayer(); }
    if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications();
    if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications();
    };
    row3.appendChild(divSel);
    const dSel = document.createElement("select");
    dSel.setAttribute("aria-label", "জেলা নির্বাচন");
    const tSel = document.createElement("select");
    tSel.setAttribute("aria-label", "থানা বা উপজেলা নির্বাচন");
    if (pDiv) {
      addOpt(dSel, "", "জেলা: বিভাগীয় সদর");
      dists.forEach((d, i) => addOpt(dSel, i, d[0]));
      dSel.value = pDist ? String(dists.findIndex(d => d[0] === pDist)) : "";
      dSel.onchange = () => {
        if (dSel.value === "") loc = { n: divC[0], lat: divC[1], lng: divC[2], div: pDiv };
        else { const d = dists[+dSel.value]; loc = { n: d[0], lat: d[1], lng: d[2], div: pDiv, dist: d[0] }; }
        lsSet("loc", loc); renderPrayer();
    if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications();
    if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications();
      };
    } else {
      addOpt(dSel, "", "জেলা: আগে বিভাগ বাছুন");
      dSel.disabled = true;
    }
    const ths = pDist ? BD_THANAS[pDist] : null;
    if (ths) {
      addOpt(tSel, "", "থানা/উপজেলা: জেলা সদর");
      ths.forEach((t, i) => addOpt(tSel, i, t[0]));
      tSel.value = loc.thana ? String(ths.findIndex(t => t[0] === loc.thana)) : "";
      tSel.onchange = () => {
        const dd0 = dists.find(d => d[0] === pDist);
        if (tSel.value === "") loc = { n: dd0[0], lat: dd0[1], lng: dd0[2], div: pDiv, dist: pDist };
        else { const t = ths[+tSel.value]; loc = { n: t[0], lat: t[1], lng: t[2], div: pDiv, dist: pDist, thana: t[0] }; }
        lsSet("loc", loc); renderPrayer();
    if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications();
    if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications();
      };
    } else {
      addOpt(tSel, "", pDist ? "থানা/উপজেলা: তথ্য নেই" : "থানা/উপজেলা: আগে জেলা বাছুন");
      tSel.disabled = true;
    }
    row3.appendChild(dSel); row3.appendChild(tSel);
    cfgBody.appendChild(row3);
  }

  // Separate GPS option, independent of the dropdown above: tapping it fills division, district and thana/upazila from the current location.
  const gpsBtn = mk("button", "qx-gps-btn", "{{place}} GPS দিয়ে লোকেশন শনাক্ত করুন");
  gpsBtn.type = "button";
  const gpsNote = mk("div", "note");
  gpsBtn.onclick = () => { if (!gpsNote.parentNode) gpsBtn.insertAdjacentElement("afterend", gpsNote); useGps(gpsNote); };
  cfgBody.appendChild(gpsBtn);
  renderPrayerSelectReset();

  // Manual Location input box (hidden by default unless selected)
  const manualBox = mk("div", "p3-card");
  manualBox.id = "manualLocBox";
  manualBox.style.display = loc.manual ? "block" : "none";
  manualBox.innerHTML = `<b>{{push_pin}} ম্যানুয়াল লোকেশন সেট করুন</b>`;
  const mGrid = mk("div", "p3-grid");
  const mkField = (id, lbl, type, val, ph, full) => {
    const lb = document.createElement("label");
    if (full) lb.style.gridColumn = "1/-1";
    lb.appendChild(document.createTextNode(lbl + " "));
    const inp = document.createElement("input");
    inp.id = id; inp.type = type;
    if (type === "number") inp.step = "0.0001";
    inp.value = String(val);
    if (ph) inp.placeholder = ph;
    lb.appendChild(inp);
    return lb;
  };
  mGrid.appendChild(mkField("mLocName", "স্থানের নাম", "text", loc.n, "যেমন: কুমিল্লা / টোকিও", true));
  mGrid.appendChild(mkField("mLocLat", "অক্ষাংশ (Latitude)", "number", loc.lat));
  mGrid.appendChild(mkField("mLocLng", "দ্রাঘিমাংশ (Longitude)", "number", loc.lng));
  const mSave = mk("button", null, "লোকেশন সংরক্ষণ করুন");
  mSave.style.cssText = "margin-top:8px;width:100%;background:var(--qx-main-color);color:var(--qx-on-main);border-color:var(--qx-main-color);font-weight:600;";
  mSave.onclick = () => {
    const nm = document.getElementById("mLocName").value.trim() || "কাস্টম অবস্থান";
    const la = parseFloat(document.getElementById("mLocLat").value);
    const ln = parseFloat(document.getElementById("mLocLng").value);
    if (isNaN(la) || isNaN(ln) || la < -90 || la > 90 || ln < -180 || ln > 180) {
      showToast("সঠিক Latitude (-90 থেকে 90) ও Longitude (-180 থেকে 180) দিন");
      return;
    }
    loc = { n: nm, lat: la, lng: ln, manual: true };
    lsSet("loc", loc);
    if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications();
    if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications();
    renderPrayer();
    showToast("ম্যানুয়াল লোকেশন সংরক্ষিত হয়েছে");
  };
  manualBox.appendChild(mGrid);
  manualBox.appendChild(mSave);
  cfgBody.appendChild(manualBox);

  // Calculation Method & Timezone / DST row
  const settingsCard = mk("div", "p3-card");
  const mRow = mk("div", "p3-grid");
  mRow.style.marginTop = "0";

  const mLabel = document.createElement("label");
  mLabel.style.gridColumn = "1/-1";
  mLabel.textContent = "নামাজের হিসাব পদ্ধতি (Calculation Method)";
  const mSel = document.createElement("select");
  Object.entries(CALC_METHODS).forEach(([k, v]) => addOpt(mSel, k, v.name));
  mSel.value = calcMethodKey;
  mSel.onchange = () => { calcMethodKey = mSel.value; lsSet("calcMethod", calcMethodKey); renderPrayer(); if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications(); if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications(); };
  mLabel.appendChild(mSel);
  mRow.appendChild(mLabel);

  const tzLabel = document.createElement("label");
  tzLabel.textContent = "সময় অঞ্চল (Timezone)";
  const tzSel = document.createElement("select");
  addOpt(tzSel, "auto", `অটো (UTC${-new Date().getTimezoneOffset()/60 >= 0 ? "+" : ""}${-new Date().getTimezoneOffset()/60})`);
  [-8,-5,-4,0,1,2,3,3.5,4,5,5.5,6,6.5,7,8,9,10].forEach(z => addOpt(tzSel, String(z), `UTC${z >= 0 ? "+" : ""}${z}`));
  tzSel.value = String(tzMode);
  tzSel.onchange = () => { tzMode = tzSel.value; lsSet("tzMode", tzMode); renderPrayer(); if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications(); if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications(); };
  tzLabel.appendChild(tzSel);
  mRow.appendChild(tzLabel);

  const dstLabel = document.createElement("label");
  dstLabel.textContent = "ডে-লাইট সেভিংস (শুধু ম্যানুয়াল টাইমজোনে)";
  const dstSel = document.createElement("select");
  addOpt(dstSel, "0", "বন্ধ (০ ঘণ্টা)");
  addOpt(dstSel, "1", "চালু (+১ ঘণ্টা)");
  dstSel.value = String(dstAdd);
  dstSel.onchange = () => { dstAdd = Number(dstSel.value); lsSet("dstAdd", dstAdd); renderPrayer(); if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications(); if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications(); };
  dstLabel.appendChild(dstSel);
  const dstHelp = mk("small", "note", "ডে-লাইট সেভিংস হলো কিছু দেশে গ্রীষ্মকালে ঘড়ি ১ ঘণ্টা এগিয়ে রাখার নিয়ম। এতে সূর্যাস্তের পরের সময়সূচি বদলাতে পারে। বাংলাদেশে সাধারণত এটি বন্ধ রাখুন; অটো টাইমজোনে এই সেটিং প্রযোজ্য নয়।");
  dstHelp.style.cssText = "display:block;grid-column:1/-1;margin-top:4px;line-height:1.5";
  mRow.appendChild(dstLabel);
  mRow.appendChild(dstHelp);

  settingsCard.appendChild(mRow);
  cfgBody.appendChild(settingsCard);

  // Countdown tick sound switch
  const tickRow = mk("div", "qx-pt-tick");
  tickRow.appendChild(mk("span", "", "কাউন্টডাউনের টিক শব্দ"));
  const tickBtn = mk("button", "qx-azan-toggle"); tickBtn.type = "button";
  const tickIc = mk("span", "ms"); tickIc.setAttribute("aria-hidden", "true"); tickIc.setAttribute("data-nosnippet", "");
  const tickSync = () => {
    tickIc.textContent = qxTickOn ? "volume_up" : "volume_off";
    tickBtn.classList.toggle("on", qxTickOn);
    tickBtn.setAttribute("aria-pressed", String(qxTickOn));
    tickBtn.setAttribute("aria-label", qxTickOn ? "টিক শব্দ বন্ধ করুন" : "টিক শব্দ চালু করুন");
  };
  tickSync();
  tickBtn.appendChild(tickIc);
  tickBtn.onclick = () => {
    qxTickUnlock(); qxTickOn = !qxTickOn;
    try{ localStorage.setItem("qxTick", qxTickOn ? "1" : "0"); }catch(e){}
    tickSync(); if (qxTickOn) qxTick();
  };
  tickRow.appendChild(tickBtn);
  cfgBody.appendChild(tickRow);

  const listHead = mk("div", "qx-pt-head");
  listHead.append(mk("h3", "qx-pt-title", "আজকের নামাজের সময়"), mk("small", "qx-pt-date", ds));
  listHost.appendChild(listHead);
  const ICONS = { fajr:"clear_night", sunrise:"wb_twilight", dhuhr:"light_mode", asr:"wb_sunny", maghrib:"partly_cloudy_night", isha:"bedtime" };
  const list = mk("div", "qx-pt-list"); list.setAttribute("role", "list");
  // End of each prayer time. Isha ends at Fajr (Hanafi) or at midnight, the middle of sunset and Fajr (Shafi'i).
  const tomorrow = calcDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), loc.lat, loc.lng, asrF);
  const midnight = (t.maghrib && tomorrow.fajr) ? new Date(Math.round((t.maghrib.getTime() + tomorrow.fajr.getTime()) / 120000) * 60000) : null;
  const ends = { fajr: t.sunrise, dhuhr: t.asr, asr: t.maghrib, maghrib: t.isha, isha: asrF === 1 ? midnight : tomorrow.fajr };
  PRAYERS.forEach(([k, l]) => {
    const isSun = k === "sunrise";
    const isNext = !isSun && nx.today && nx.k === k;
    const passed = !isNext && !!t[k] && t[k] <= now;
    const row = mk("div", "qx-pt-row" + (isNext ? " next" : "") + (passed ? " past" : "") + (isSun ? " minor" : ""));
    row.setAttribute("role", "listitem");
    const endText = ends[k] ? "শেষ " + fmtTime(ends[k]) + (k === "isha" ? (asrF === 1 ? " (মধ্যরাত)" : " (ফজর)") : "") : "";
    row.setAttribute("aria-label", l + " : " + fmtTime(t[k]) + (endText ? " · " + endText : "") + (isNext ? " · পরবর্তী নামাজ" : ""));
    if (isNext) row.setAttribute("aria-current", "time");
    const parts = fmtTime(t[k]).split(" ");
    const when = mk("div", "qx-pt-when");
    when.append(mk("strong", "qx-pt-time", parts[0]), mk("small", "", parts[1] || ""));
    const card = mk("div", "qx-pt-card");
    const ic = mk("span", "qx-pt-ic"); ic.innerHTML = qxIco(ICONS[k]);
    const nm = mk("span", "qx-pt-name"); nm.appendChild(mk("b", "", l));
    if (isSun) nm.appendChild(mk("small", "", "ফজরের ওয়াক্ত শেষ"));
    else nm.appendChild(mk("small", "", (isNext ? "পরবর্তী নামাজ · " : "") + endText));
    card.append(ic, nm);
    if (!isSun) card.appendChild(qxPrayerBell(k, l));
    row.append(when, mk("div", "qx-pt-rail"), card);
    list.appendChild(row);
  });
  listHost.appendChild(list);
  cfgBody.appendChild(status);
  app.appendChild(mk("div","note",`গণনা: ${activeMethod.name}, ইন্টারনেট ছাড়াই ডিভাইসে হিসাব হয়। স্থানীয় মসজিদের সময়সূচির সাথে কয়েক মিনিটের পার্থক্য হতে পারে; জামাতের সময় মসজিদের সূচিই অনুসরণ করুন।`));

  /* The countdown is aligned to the device clock's seconds: each tick runs exactly when the second changes, so delay does not build up.
     When the app returns from the background it snaps to the clock time immediately. */
  if (nx.at) {
    const tok = ++qxCdTok;
    const secLeft = () => Math.floor(nx.at.getTime() / 1000) - Math.floor(Date.now() / 1000);
    const step = () => {
      if (tok !== qxCdTok) return;
      if (new Date() >= nx.at) { renderPrayer(); return; }
      qxFlipSet(cd, secLeft() * 1000);
      qxTick();
    };
    const arm = () => {
      tmr = setTimeout(() => { step(); if (tok === qxCdTok && cd.isConnected) arm(); }, 1000 - (Date.now() % 1000) + 5);
    };
    window.qxCdResync = () => {
      if (tok !== qxCdTok || !cd.isConnected) return;
      clearTimeout(tmr);
      if (new Date() >= nx.at) { renderPrayer(); return; }
      qxFlipSet(cd, secLeft() * 1000, true);
      arm();
    };
    arm();
  }
}
// [PAGE: Prayer] end

// [PAGE: Tasbih (+ duaTabs)] start
/* --- Tasbih --- */
const DHIKR = [["sub","সুবহানাল্লাহ","سُبْحَانَ اللَّهِ"],["ham","আলহামদুলিল্লাহ","الْحَمْدُ لِلَّهِ"],["akb","আল্লাহু আকবার","اللَّهُ أَكْبَرُ"],["free","ফ্রি",""]];
function duaTabs(cur){
  const w = mk("div","p3-tabs");
  [["dua","দোয়া"],["tasbih","তাসবিহ"]].forEach(([k,t]) => {
    const b = mk("button", k === cur ? "on" : "", t);
    b.onclick = () => { if (k !== cur) setMode(k); };
    w.appendChild(b);
  });
  return w;
}
let ts = lsGet("tasbih", { k:"sub", c:{ sub:0, ham:0, akb:0, free:0 }, t:33, sound:false, vibration:true });
if (!ts.c) ts.c = {};
if (typeof ts.sound !== "boolean") ts.sound = false;
if (typeof ts.vibration !== "boolean") ts.vibration = true;
function qxTasbihPlayCountSound(cycleDone){
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = window.__qxTasbihAudioContext || (window.__qxTasbihAudioContext = new AudioCtx());
    if (ctx.state === "suspended") ctx.resume().catch(function(){});
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = "sine";
    osc.frequency.setValueAtTime(cycleDone ? 1046 : 740, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.07, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  } catch(e){}
}
/* Tasbih vibration: the old 12 ms is not noticeable on many devices, so 40 ms is used. If vibration is unsupported
   (for example iPhone/Safari or some desktop browsers), the user is told once per session. Sound is separate and unaffected here. */
function qxTasbihVibrationSupported(){ return typeof navigator.vibrate === "function"; }
function qxTasbihVibrate(cycleDone){
  if (!qxTasbihVibrationSupported()) {
    if (!window.__qxTasbihVibWarned) {
      window.__qxTasbihVibWarned = true;
      try { if (typeof showToast === "function") showToast("এই ডিভাইস বা ব্রাউজারে কম্পন সমর্থিত নয়"); } catch(e){}
    }
    return false;
  }
  try { return navigator.vibrate(cycleDone ? [150, 80, 150] : 40) !== false; } catch(e){ return false; }
}
window.qxTasbihVibrationSupported = qxTasbihVibrationSupported;
function renderTasbih(){
  const featureControls=document.getElementById("quranFeatureControls");
  if(featureControls) featureControls.style.display="none";

  showOther("তাসবিহ");
  app.appendChild(duaTabs("tasbih"));
  const page = mk("div", "qx-sec-page qx-tsb qx-tsb-page");
  const cur = DHIKR.find(d => d[0] === ts.k) || DHIKR[0];

  // The Arabic dhikr, the round counter and the target controls share one full-width card.
  const ph = mk("div", "ayah qx-sec-card qx-tsb-phrase");
  if (cur[2]) {
    const ar = mk("div", "ar", cur[2]);
    ar.dir = "rtl"; ar.lang = "ar";
    ph.appendChild(ar);
  } else {
    ph.appendChild(mk("div", "bn", "নিজের পছন্দমতো জিকির গণনা করুন"));
  }

  // Round counter: a progress ring around it.
  const wrap = mk("div", "qx-tsb-wrap");
  const C = 2 * Math.PI * 88;
  const btn = mk("button", "qx-tsb-btn");
  btn.type = "button";
  btn.setAttribute("aria-label", cur[1] + " — গণনা করতে চাপুন");
  btn.innerHTML = '<svg viewBox="0 0 200 200" aria-hidden="true"><circle class="qx-tsb-track" cx="100" cy="100" r="88"/><circle class="qx-tsb-arc" cx="100" cy="100" r="88" transform="rotate(-90 100 100)"/></svg>';
  const arc = btn.querySelector(".qx-tsb-arc");
  arc.style.strokeDasharray = C.toFixed(2);
  const inner = mk("span", "qx-tsb-in"), cnt = mk("span", "qx-tsb-count"), sub = mk("small");
  inner.appendChild(cnt); inner.appendChild(sub); btn.appendChild(inner);
  let prevFrac = null;
  const upd = () => {
    const c = ts.c[ts.k] || 0, t = ts.t;
    cnt.textContent = toBn(c);
    const frac = t ? (c === 0 ? 0 : ((c - 1) % t + 1) / t) : (c ? 1 : 0);
    // When a cycle restarts the ring would sweep backwards; jump it instead so it stays smooth.
    if (prevFrac !== null && frac < prevFrac) {
      arc.style.transition = "none";
      arc.style.strokeDashoffset = (C * (1 - frac)).toFixed(2);
      void arc.getBoundingClientRect();
      arc.style.transition = "";
    } else {
      arc.style.strokeDashoffset = (C * (1 - frac)).toFixed(2);
    }
    arc.classList.toggle("empty", frac === 0);
    prevFrac = frac;
    sub.textContent = t ? "চক্র " + toBn(Math.floor(c / t)) + " · লক্ষ্য " + toBn(t) : "অসীম গণনা";
  };
  btn.onclick = () => {
    const c = (ts.c[ts.k] || 0) + 1; ts.c[ts.k] = c; lsSet("tasbih", ts); upd();
    cnt.classList.remove("tap"); void cnt.offsetWidth; cnt.classList.add("tap");
    btn.classList.remove("ripple"); void btn.offsetWidth; btn.classList.add("ripple");
    const cycleDone = !!(ts.t && c % ts.t === 0);
    if (ts.sound) qxTasbihPlayCountSound(cycleDone);
    if (ts.vibration) qxTasbihVibrate(cycleDone);
    if (cycleDone) { btn.classList.remove("cycle-done"); void btn.offsetWidth; btn.classList.add("cycle-done"); }
  };
  upd();
  wrap.appendChild(btn);
  ph.appendChild(wrap);

  // Target and reset
  const ctl = mk("div", "qx-tsb-ctl");
  [33, 99, 100, 0].forEach(n => {
    const b = mk("button", "qx-tsb-opt" + (ts.t === n ? " on" : ""), n ? toBn(n) : "∞");
    b.type = "button";
    b.setAttribute("aria-pressed", ts.t === n ? "true" : "false");
    b.onclick = () => { ts.t = n; lsSet("tasbih", ts); renderTasbih(); };
    ctl.appendChild(b);
  });
  const rs = mk("button", "qx-tsb-opt danger", "{{refresh}} রিসেট");
  rs.type = "button";
  rs.onclick = () => { window.qxShowConfirm("এই জিকিরের গণনা শূন্য করবেন?", function(){ ts.c[ts.k] = 0; lsSet("tasbih", ts); renderTasbih(); }, null, { title:"গণনা শূন্য করুন", okLabel:"শূন্য করুন", danger:true }); };
  ctl.appendChild(rs);
  ph.appendChild(ctl);
  page.appendChild(ph);
  app.appendChild(page);
}
window.qxGetTasbihDhikr = function(){
  return DHIKR.map(function(d){ return { key:d[0], name:d[1], count:toBn(ts.c[d[0]] || 0), selected:d[0] === ts.k }; });
};
window.qxSelectTasbihDhikr = function(key){
  if (!DHIKR.some(function(d){ return d[0] === key; })) return false;
  ts.k = key; lsSet("tasbih", ts); renderTasbih(); return true;
};
window.qxGetTasbihFeedbackSettings = function(){ return { sound:ts.sound === true, vibration:ts.vibration !== false, vibrationSupported:qxTasbihVibrationSupported() }; };
window.qxSetTasbihFeedbackSettings = function(settings){
  ts.sound = !!(settings && settings.sound);
  ts.vibration = !!(settings && settings.vibration);
  lsSet("tasbih", ts); return true;
};
// [PAGE: Tasbih (+ duaTabs)] end

// [PAGE: Dua (+ DUAS data)] start
/* --- Dua and tasbih --- */
const DUAS = [
  ["ঘুম ও জাগরণ", [
    ["ঘুমানোর দোয়া","بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا","হে আল্লাহ, আপনার নামেই আমি মরি (ঘুমাই) ও বাঁচি (জাগি)।","সহীহ বুখারী ৬৩২৪"],
    ["ঘুম থেকে উঠে","الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ","সকল প্রশংসা আল্লাহর, যিনি মৃত্যুর (ঘুমের) পর আমাদের জীবিত করেছেন, আর তাঁর কাছেই ফিরে যেতে হবে।","সহীহ বুখারী ৬৩১২"]
  ]],
  ["খাবার", [
    ["খাওয়ার শুরুতে","بِسْمِ اللَّهِ","আল্লাহর নামে (শুরু করছি)।","আবু দাউদ, তিরমিযী"],
    ["খাওয়ার শেষে","الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ","সকল প্রশংসা আল্লাহর, যিনি আমাদের খাইয়েছেন, পান করিয়েছেন এবং মুসলিম বানিয়েছেন।","আবু দাউদ, তিরমিযী"]
  ]],
  ["ঘর ও মসজিদ", [
    ["ঘর থেকে বের হওয়ার সময়","بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ","আল্লাহর নামে, আল্লাহর ওপর ভরসা করলাম; আল্লাহর সাহায্য ছাড়া কোনো উপায় ও শক্তি নেই।","আবু দাউদ ৫০৯৫, তিরমিযী ৩৪২৬"],
    ["মসজিদে ঢোকার সময়","اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ","হে আল্লাহ, আমার জন্য আপনার রহমতের দরজা খুলে দিন।","সহীহ মুসলিম ৭১৩"],
    ["মসজিদ থেকে বের হওয়ার সময়","اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ","হে আল্লাহ, আমি আপনার অনুগ্রহ প্রার্থনা করছি।","সহীহ মুসলিম ৭১৩"]
  ]],
  ["ক্ষমা প্রার্থনা ও যিকর", [
    ["সাইয়্যিদুল ইস্তিগফার","اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ","হে আল্লাহ, আপনি আমার রব, আপনি ছাড়া কোনো ইলাহ নেই। আপনি আমাকে সৃষ্টি করেছেন, আমি আপনার বান্দা। সাধ্যমতো আপনার অঙ্গীকার ও প্রতিশ্রুতির ওপর আছি। আমার কৃতকর্মের অনিষ্ট থেকে আপনার আশ্রয় চাই। আমার ওপর আপনার নিয়ামত স্বীকার করছি এবং আমার গুনাহও স্বীকার করছি। অতএব আমাকে ক্ষমা করুন, কারণ আপনি ছাড়া কেউ গুনাহ ক্ষমা করতে পারে না।","সহীহ বুখারী ৬৩০৬"],
    ["ইস্তিগফার (নামাজের পর ৩ বার)","أَسْتَغْفِرُ اللَّهَ","আমি আল্লাহর কাছে ক্ষমা চাই।","সহীহ মুসলিম ৫৯১"],
    ["লা হাওলা ওয়ালা কুওয়াতা","لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ","আল্লাহর সাহায্য ছাড়া কোনো উপায় ও শক্তি নেই।","সহীহ বুখারী ও মুসলিম"]
  ]],
  ["কুরআনের দোয়া", [
    ["দুনিয়া ও আখিরাতের কল্যাণ","رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ","হে আমাদের রব, আমাদের দুনিয়াতে কল্যাণ দিন, আখিরাতেও কল্যাণ দিন এবং আগুনের আযাব থেকে রক্ষা করুন।","সূরা বাকারা ২:২০১"],
    ["পিতা-মাতার জন্য","رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا","হে আমার রব, তাদের উভয়ের প্রতি দয়া করুন, যেভাবে তারা শৈলাইলাতুল আমাকে লালন-পালন করেছেন।","সূরা বনী ইসরাইল ১৭:২৪"],
    ["জ্ঞান বৃদ্ধির দোয়া","رَبِّ زِدْنِي عِلْمًا","হে আমার রব, আমার জ্ঞান বাড়িয়ে দিন।","সূরা ত্বহা ২০:১১৪"]
  ]]
];
function duaCard(d){
  const c = ayahCard(d[0], d[1], d[2], null);
  c.appendChild(mk("div","src","সূত্র: " + d[3]));
  const acts = c.querySelector(".ayah-actions");
  if (acts) {
    const sv = mk("button", "star"); sv.type = "button"; sv.setAttribute("aria-label", "সংরক্ষণ করুন");
    sv.textContent = savedHas("dua", d[0]) ? "{{star:f}}" : "{{star}}";
    sv.onclick = () => { const on = savedToggle("dua", d[0], { title: d[0], ar: d[1], bn: d[2], src: d[3] }); sv.textContent = on ? "{{star:f}}" : "{{star}}"; };
    acts.appendChild(sv);
  }
  return c;
}
/* Collapsible dua card: number + name + ▽ on top; tapping opens the Arabic text, translation, source and buttons.
   With opts.quranKey it is saved as a Quran ayah (Ayatul Kursi), otherwise as a dua. */
function qxDuaCard(d, n, opts){
  opts = opts || {};
  const card = mk("div", "ayah qx-sec-card");
  const head = mk("div", "no qx-sec-head");
  head.setAttribute("role", "button"); head.tabIndex = 0; head.setAttribute("aria-expanded", "false");
  const left = mk("div", "qx-sec-left");
  left.appendChild(mk("span", "qx-num-badge", toBn(n)));
  left.appendChild(mk("span", "ayah-number qx-sec-title", d[0]));
  head.appendChild(left);
  const arrow = mk("span", "qx-tri-badge", "{{keyboard_arrow_down}}");
  head.appendChild(arrow);
  const toggle = function(){
    const o = card.classList.toggle("open");
    arrow.textContent = o ? "{{keyboard_arrow_up}}" : "{{keyboard_arrow_down}}";
    head.setAttribute("aria-expanded", o ? "true" : "false");
  };
  head.onclick = toggle;
  head.onkeydown = function(e){ if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } };
  card.appendChild(head);

  const body = mk("div", "qx-sec-body");
  const ar = mk("div", "ar"); ar.dir = "rtl"; ar.lang = "ar"; ar.dataset.raw = d[1];
  if (window.renderAyahArabic) ar.innerHTML = window.renderAyahArabic(d[1], 0, 0); else ar.textContent = d[1];
  body.appendChild(ar);
  body.appendChild(mk("div", "bn", d[2]));

  const act = mk("div", "qx-dua-act");
  const text = "[" + d[0] + "]\n" + d[1] + "\n\n" + d[2] + (d[3] ? "\nসূত্র: " + d[3] : "") + "\n— Quranix";
  const copy = mk("button", "icon-btn", "{{content_copy}}"); copy.type = "button"; copy.title = "কপি করুন"; copy.setAttribute("aria-label", "কপি করুন");
  copy.onclick = () => copyText(text, "কপি হয়েছে!");
  const share = mk("button", "icon-btn", "{{share}}"); share.type = "button"; share.title = "শেয়ার করুন"; share.setAttribute("aria-label", "শেয়ার করুন");
  share.onclick = () => shareTextOrCopy(text, d[0], "শেয়ার করা যায়নি, টেক্সট কপি করা হয়েছে!");
  const cat = opts.quranKey ? "quran" : "dua", key = opts.quranKey || d[0];
  const star = mk("button", "icon-btn", savedHas(cat, key) ? "{{star:f}}" : "{{star}}"); star.type = "button"; star.title = "সংরক্ষণ করুন"; star.setAttribute("aria-label", "সংরক্ষণ করুন");
  star.onclick = () => {
    const on = opts.quranKey ? savedToggle("quran", key) : savedToggle("dua", key, { title: d[0], ar: d[1], bn: d[2], src: d[3] });
    star.textContent = on ? "{{star:f}}" : "{{star}}";
  };
  act.appendChild(copy); act.appendChild(share); act.appendChild(star);
  // Source (left) and quick buttons (right) share one row; source wraps above on very narrow screens.
  const foot = mk("div", "qx-dua-foot");
  if (d[3]) foot.appendChild(qxNmSource(d[3]));
  foot.appendChild(act);
  body.appendChild(foot);
  card.appendChild(body);
  return card;
}
function renderDua(){
  const featureControls=document.getElementById("quranFeatureControls");
  if(featureControls) featureControls.style.display="none";

  showOther("দোয়া ও তাসবিহ");

  app.appendChild(duaTabs("dua"));

  const headerBar = mk("div", "qx-page-headerbar qx-dua-headerbar");
  const search = mk("input", "qx-page-header-search");
  search.type = "search";
  search.placeholder = "দোয়া খুঁজুন…";
  search.setAttribute("aria-label", "দোয়া খুঁজুন");
  headerBar.appendChild(search);
  const categoryNav = mk("div", "qx-page-header-categories");
  categoryNav.setAttribute("aria-label", "দোয়ার বিভাগ");
  categoryNav.hidden = true; // picked from the header category sheet
  headerBar.appendChild(categoryNav);
  headerBar.hidden = true; // opened by the header search button
  app.appendChild(headerBar);
  const page = mk("div", "qx-sec-page qx-dua-page");
  let activeCategory = "*";
  const categoryButtons = [];
  const addCategory = (key, label) => {
    const button = mk("button", "qx-page-category" + (key === activeCategory ? " on" : ""), label);
    button.type = "button";
    button.setAttribute("aria-pressed", key === activeCategory ? "true" : "false");
    button.onclick = () => {
      activeCategory = key;
      categoryButtons.forEach(([k, b]) => {
        const on = k === key;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      applyDuaFilter();
    };
    categoryNav.appendChild(button);
    categoryButtons.push([key, button]);
  };
  addCategory("*", "সব");
  DUAS.forEach(([g]) => addCategory(g, g));

  DUAS.forEach(([g, items]) => {
    const section = mk("section", "qx-dua-category");
    section.dataset.category = g;
    section.appendChild(mk("div", "qx-gh", g + " · " + toBn(items.length)));
    items.forEach((d, i) => {
      const card = qxDuaCard(d, i + 1);
      card.classList.add("qx-dua-search-item");
      section.appendChild(card);
    });
    page.appendChild(section);
  });

  function applyDuaFilter() {
    const term = search.value.trim().toLocaleLowerCase();
    page.querySelectorAll(".qx-dua-category").forEach(section => {
      const categoryMatch = activeCategory === "*" || section.dataset.category === activeCategory;
      let visible = 0;
      section.querySelectorAll(".qx-dua-search-item").forEach(card => {
        const match = !term || card.textContent.toLocaleLowerCase().includes(term);
        card.hidden = !(categoryMatch && match);
        if (!card.hidden) visible++;
      });
      section.hidden = !categoryMatch || visible === 0;
    });
  }
  search.addEventListener("input", applyDuaFilter);
  page.appendChild(mk("div", "qx-gh", "কুরআনের সূরা ও আয়াত"));
  const quranAyahHolder = mk("div", "qx-dua-quran-ayahs");
  quranAyahHolder.appendChild(mk("div", "qx-gh", "আয়াতুল কুরসী"));
  quranAyahHolder.appendChild(mk("div", "qx-muted", "লোড হচ্ছে…"));
  page.appendChild(quranAyahHolder);
  loadSurahAyahs(2).then(l => {
    const a = l[254];
    if (!a || !quranAyahHolder.isConnected) return;
    window._activeAyahList = l;
    quranAyahHolder.replaceChildren(mk("div", "qx-gh", "আয়াতুল কুরসী"));
    quranAyahHolder.appendChild(ayahCard("সূরা বাকারা · আয়াত ২৫৫", cleanText(a), a.bn, a));
  }).catch(() => {
    if (quranAyahHolder.isConnected) quranAyahHolder.replaceChildren(mk("div", "qx-gh", "আয়াতুল কুরসী"), mk("div", "qx-muted", "আয়াত লোড করা যায়নি। আবার চেষ্টা করুন।"));
  });

  const shortSurahs = [[1,"ফাতিহা"],[112,"ইখলাস"],[113,"ফালাক"],[114,"নাস"]];
  const shortSurahHolder = mk("div", "qx-dua-short-surahs");
  shortSurahHolder.appendChild(mk("div", "qx-gh", "সূরা ফাতিহা ও শেষের তিনটি সূরা"));
  shortSurahHolder.appendChild(mk("div", "qx-muted", "লোড হচ্ছে…"));
  page.appendChild(shortSurahHolder);
  Promise.all(shortSurahs.map(([number]) => loadSurahAyahs(number))).then(results => {
    if (!shortSurahHolder.isConnected) return;
    const allAyahs = results.flat();
    window._activeAyahList = allAyahs;
    shortSurahHolder.replaceChildren(mk("div", "qx-gh", "সূরা ফাতিহা ও শেষের তিনটি সূরা"));
    shortSurahs.forEach(([number, name], index) => {
      const ayahs = results[index];
      const section = mk("details", "qx-dua-surah-section");
      const summary = mk("summary", "qx-dua-surah-toggle");
      const numberBadge = mk("span", "qx-dua-surah-number", toBn(number));
      const copy = mk("span", "qx-dua-surah-copy");
      copy.appendChild(mk("b", null, "সূরা " + name));
      copy.appendChild(mk("small", null, toBn(ayahs.length) + " আয়াত"));
      const chevron = mk("span", "ms qx-dua-surah-chevron", "expand_more");
      summary.append(numberBadge, copy, chevron);
      section.appendChild(summary);
      const ayahList = mk("div", "qx-dua-surah-ayahs");
      ayahs.forEach(a => {
        ayahList.appendChild(ayahCard("সূরা " + name + " · আয়াত " + toBn(a.no), cleanText(a), a.bn, a));
      });
      section.appendChild(ayahList);
      shortSurahHolder.appendChild(section);
    });
  }).catch(() => {
    if (shortSurahHolder.isConnected) shortSurahHolder.replaceChildren(mk("div", "qx-gh", "সূরা ফাতিহা ও শেষের তিনটি সূরা"), mk("div", "qx-muted", "সূরাগুলো লোড করা যায়নি। আবার চেষ্টা করুন।"));
  });
  app.appendChild(page);
}
// [PAGE: Dua (+ DUAS data)] end


 /* [APP-CORE] end */

/* ===========================================================================
 * [SEARCH-HISTORY] start - Unified search history, recent/favorite queries
 * =========================================================================== */
(function(){
  const KEY = "qx_search_history";
  const FAV_KEY = "qx_search_fav";
  const MAX = 30;
  function _get(k, def){ try{ const v=JSON.parse(localStorage.getItem(k)); return Array.isArray(v)?v:def; }catch(e){ return def; } }
  function _set(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  function getHistory(){ return _get(KEY, []); }
  function getFav(){ return _get(FAV_KEY, []); }
  function normalize(q){ return String(q||"").trim().slice(0,120); }
  function pushHistory(raw){
    const q = normalize(raw);
    if(!q || q.length < 2) return;
    let arr = getHistory();
    arr = arr.filter(x=>x.q !== q);
    arr.unshift({q, at: Date.now()});
    if(arr.length > MAX) arr = arr.slice(0, MAX);
    _set(KEY, arr);
  }
  function removeHistory(q){
    let arr = getHistory().filter(x=>x.q !== q);
    _set(KEY, arr);
  }
  function clearHistory(){ _set(KEY, []); }
  function toggleFav(q){
    q = normalize(q);
    if(!q) return false;
    let fav = getFav();
    const exists = fav.includes(q);
    if(exists) fav = fav.filter(x=>x!==q);
    else { fav.unshift(q); if(fav.length>MAX) fav=fav.slice(0,MAX); }
    _set(FAV_KEY, fav);
    return !exists;
  }
  function isFav(q){ return getFav().includes(normalize(q)); }
  window.qxSearchHistory = { getHistory, getFav, pushHistory, removeHistory, clearHistory, toggleFav, isFav };
})();
/* [SEARCH-HISTORY] end */

/* ===========================================================================
 * [NAV-HISTORY] start - Reading navigation history (back stack)
 * =========================================================================== */
(function(){
  const KEY = "qx_nav_history";
  const MAX = 30;
  function _get(){ try{ const v=JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v)?v:[]; }catch(e){ return []; } }
  function _set(arr){ try{ localStorage.setItem(KEY, JSON.stringify(arr)); }catch(e){} }
  function push(pos){
    if(!pos || !pos.t) return;
    try{
      let arr = _get();
      const last = arr[0];
      if(last && last.t===pos.t && last.n===pos.n && last.ayah===pos.ayah) return;
      arr.unshift({t:pos.t, n:pos.n, y:pos.y||0, ayah:pos.ayah||null, at:Date.now()});
      if(arr.length>MAX) arr=arr.slice(0,MAX);
      _set(arr);
    }catch(e){}
  }
  function pop(){
    try{
      let arr=_get();
      if(!arr.length) return null;
      const top=arr.shift();
      _set(arr);
      return top;
    }catch(e){ return null; }
  }
  function getAll(){ return _get(); }
  function clear(){ _set([]); }
  function goBack(){
    const prev = pop();
    if(!prev) return false;
    try{
      if(prev.t==="s" && typeof openSurah==="function"){ openSurah(prev.n, prev.y||0, prev.ayah||null); return true; }
      if(prev.t==="j" && typeof openJuz==="function"){ openJuz(prev.n, prev.y||0); return true; }
      if(prev.t==="m" && typeof window.qxShowMushafPage==="function"){ window.qxShowMushafPage(prev.n); if(prev.y) setTimeout(()=>window.scrollTo(0,prev.y),80); return true; }
      if(prev.t==="page" && typeof setMode==="function"){ setMode(prev.n); return true; }
    }catch(e){}
    return false;
  }
  window.qxNavHistory = { push, pop, getAll, clear, goBack };
})();
/* [NAV-HISTORY] end */

/* ===========================================================================
 * [READING-POSITION-SERVICE] start - Shared reading-position & progress service
 * =========================================================================== */
(function(){
  function getLast(){
    try{ return JSON.parse(localStorage.getItem("reading")||"null"); }catch(e){ return null; }
  }
  function saveLast(obj){
    try{ localStorage.setItem("reading", JSON.stringify(obj)); }catch(e){}
  }
  function getHistory(){
    try{ const v=JSON.parse(localStorage.getItem("readingHistory")||"[]"); return Array.isArray(v)?v:[]; }catch(e){ return []; }
  }
  function getProgress(){
    try{
      const hist = getHistory();
      const uniq = new Set(hist.filter(h=>h.t==="s").map(h=>h.n));
      const last = getLast();
      return { totalSurahs: 114, readSurahs: uniq.size, last: last, percent: Math.round(uniq.size/114*100) };
    }catch(e){ return {totalSurahs:114, readSurahs:0, last:null, percent:0}; }
  }
  function clear(){
    try{ localStorage.removeItem("reading"); localStorage.removeItem("readingHistory"); }catch(e){}
  }
  function resume(){
    const last = getLast();
    if(!last) return false;
    try{
      if(last.t==="s" && typeof openSurah==="function"){ openSurah(last.n, last.y||0, last.ayah||null); return true; }
      if(last.t==="j" && typeof openJuz==="function"){ openJuz(last.n, last.y||0); return true; }
      if(last.t==="m" && typeof window.qxShowMushafPage==="function"){ window.qxShowMushafPage(last.n); if(last.y) setTimeout(()=>window.scrollTo(0,last.y),80); return true; }
    }catch(e){}
    return false;
  }
  window.qxReadingPosService = { getLast, saveLast, getHistory, getProgress, clear, resume };
})();
/* [READING-POSITION-SERVICE] end */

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

/* ===========================================================================
 * [UNIFIED-SEARCH-ENHANCE] start - Bangla/Arabic/English normalization + history UI hooks
 * =========================================================================== */
(function(){
  function normalizeUnified(text){
    if(!text) return "";
    let s = String(text);
    s = s.replace(/[\u064B-\u065F\u0670\u0640]/g, "");
    s = s.replace(/[\u06D6-\u06ED]/g, "");
    s = s.replace(/[০-৯]/g, d=>"০১২৩৪৫৬৭৮৯".indexOf(d));
    s = s.replace(/[٠-٩]/g, d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));
    s = s.toLocaleLowerCase().normalize("NFKC");
    s = s.replace(/[\s\-.,:;]+/g, "");
    return s;
  }
  window.qxNormalizeUnified = normalizeUnified;
  function patchSearch(){
    try{
      if(typeof doWordSearch==="function" && !doWordSearch._qxHistoryPatched){
        const orig = doWordSearch;
        const wrapped = function(q){
          const res = orig.apply(this, arguments);
          try{
            const qq = String(q||"").trim();
            if(qq.length>=2 && window.qxSearchHistory) window.qxSearchHistory.pushHistory(qq);
          }catch(e){}
          return res;
        };
        wrapped._qxHistoryPatched=true;
        window.doWordSearch=wrapped;
      }
    }catch(e){}
  }
  setTimeout(patchSearch, 800);
  document.addEventListener("DOMContentLoaded", ()=>setTimeout(patchSearch, 1200));
})();
/* [UNIFIED-SEARCH-ENHANCE] end */
