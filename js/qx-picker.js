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
    return normalizeDigits(value).toLocaleLowerCase().normalize("NFKC").replace(/[\s\-_'’.,:;\/\\]+/g, "");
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
      searchWrap.append(searchIcon, search);
      panel.appendChild(searchWrap);
    }

    const list = document.createElement("div");
    list.className = "qx-picker-list";
    list.id = id + "-list";
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", settings.ariaLabel || settings.title || "অপশন");
    anchor.setAttribute("aria-controls", panel.id);
    panel.appendChild(list);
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
      const empty = list.querySelector(".qx-picker-empty");
      if (!visible.length && !empty) {
        const message = document.createElement("p");
        message.className = "qx-picker-empty";
        message.textContent = "কোনো ফলাফল পাওয়া যায়নি";
        list.appendChild(message);
      } else if (visible.length && empty) {
        empty.remove();
      }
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
      } else if (event.key === "Tab") {
        const focusables = Array.from(panel.querySelectorAll("button:not(:disabled), input")).filter(function (el) { return el.getClientRects().length > 0; });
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

  function labelForSelect(select) {
    if (select.getAttribute("aria-label")) return select.getAttribute("aria-label");
    const label = select.closest("label");
    if (label) return label.textContent.trim();
    if (select.id) {
      const explicit = document.querySelector('label[for="' + CSS.escape(select.id) + '"]');
      if (explicit) return explicit.textContent.trim();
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

  window.QXPicker = {
    configure: function (options) {
      if (options && Number.isFinite(Number(options.searchThreshold))) {
        config.searchThreshold = Math.max(0, Number(options.searchThreshold));
      }
    },
    open: openPicker,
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
