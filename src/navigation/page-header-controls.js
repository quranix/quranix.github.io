/* Page-specific header controls; load immediately after navigation.js. */
/* [PAGE-HEADER-CONTROLS] start */
/* Per-page Header Bar controls and their connection to the existing local search. */
(function(){
  "use strict";
  var tools = document.querySelector(".header-tools");
  if (!tools) return;
  var searchBtn = document.getElementById("headerSearchBtn");
  var quranSettingsBtn = document.getElementById("headerQuranSettingsBtn");
  var menuBtn = document.getElementById("gridMenu");
  var activeMode = "quran";
  var buttons = {};

  function makeButton(id, icon, label, title, action){
    var b = document.createElement("button");
    b.id = id;
    b.type = "button";
    b.className = "header-btn";
    b.hidden = true;
    b.setAttribute("aria-label", label);
    b.title = title;
    var span = document.createElement("span");
    span.className = "ms";
    span.setAttribute("aria-hidden", "true");
    span.setAttribute("data-nosnippet", "");
    // i_ and q_ names come from the Islamic and QuranixIcons fonts
    if(/^[iq]_/.test(icon)){ span.className = icon.charAt(0) === "i" ? "ms qi" : "ms qxi"; span.setAttribute("data-i", icon.slice(2)); }
    else span.textContent = icon;
    b.appendChild(span);
    b.addEventListener("click", function(e){
      e.preventDefault();
      e.stopPropagation();
      action();
    });
    tools.insertBefore(b, menuBtn || null);
    buttons[id] = b;
    return b;
  }

  function showToast(message){
    if (typeof window.showToast === "function") window.showToast(message);
    else if (typeof window.toast === "function") window.toast(message);
  }
  function scrollToElement(el){
    if (!el || typeof el.scrollIntoView !== "function") return false;
    el.scrollIntoView({ behavior:"smooth", block:"center" });
    return true;
  }
  function focusPageSearch(selector, message){
    var input = document.querySelector(selector);
    if (!input) { showToast(message || "এই পেজের সার্চ বক্স পাওয়া যায়নি"); return false; }
    scrollToElement(input);
    input.focus();
    return true;
  }
  function openCategoryBar(selector, message){
    var target = document.querySelector(selector);
    if (!scrollToElement(target)) showToast(message || "বিভাগের তালিকা পাওয়া যায়নি");
  }

  /* Pick a category from the header button: builds a sheet from the page's existing category buttons;
   choosing one presses the original button, so the filter logic lives in one place (no duplicate here). */
  function openCategorySheet(barSelector, title, message){
    var bar = document.querySelector(barSelector);
    var cats = bar ? Array.prototype.slice.call(bar.querySelectorAll(".qx-page-category")) : [];
    if (!cats.length || typeof window.qxSheet !== "function") { showToast(message || "বিভাগের তালিকা পাওয়া যায়নি"); return; }
    window.qxSheet(title, function(box, close){
      var list = document.createElement("div");
      list.style.cssText = "display:flex;flex-direction:column;gap:8px;max-height:60vh;overflow-y:auto;";
      cats.forEach(function(cat){
        var on = cat.getAttribute("aria-pressed") === "true" || cat.classList.contains("on");
        var b = document.createElement("button");
        b.type = "button";
        b.className = "qx-btn" + (on ? "" : " ghost");
        b.style.cssText = "width:100%;text-align:left;";
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.textContent = cat.textContent;
        b.onclick = function(){
          close();
          cat.click();
          try { cat.scrollIntoView({ behavior:"smooth", block:"nearest", inline:"center" }); } catch(e){}
        };
        list.appendChild(b);
      });
      box.appendChild(list);
    });
  }

  function hasPageElement(selector){
    return !!document.querySelector("#app " + selector);
  }

  // My Space (More): profile sits at the right end of the header.
  makeButton("qxHeaderMoreProfileBtn", "person", "প্রোফাইল", "প্রোফাইল", function(){
    if (typeof window.qxMySpaceOpen === "function") window.qxMySpaceOpen("profile");
    else showToast("প্রোফাইল এখন খোলা যাচ্ছে না");
  });
  tools.appendChild(buttons.qxHeaderMoreProfileBtn);

  // Dua: existing dua search and existing category list (improved interaction).
  makeButton("qxHeaderDuaCategoryBtn", "category", "দোয়ার বিভাগ", "দোয়ার বিভাগ - দ্রুত নির্বাচন", function(){
    // Improved: show sheet with search and quick select, not just scroll
    const bar = document.querySelector("#app .qx-dua-headerbar .qx-page-header-categories");
    if (!bar) { showToast("দোয়ার বিভাগ পাওয়া যায়নি"); return; }
    openCategorySheet("#app .qx-dua-headerbar .qx-page-header-categories", "দোয়ার বিভাগ", "দোয়ার বিভাগ পাওয়া যায়নি");
  });

  // Tasbih: existing dhikr selection and count sound/vibration settings.
  makeButton("qxHeaderTasbihDhikrBtn", "q_tasbih", "জিকির নির্বাচন", "জিকির বাছাই", function(){
    if (typeof window.qxGetTasbihDhikr !== "function" || typeof window.qxSelectTasbihDhikr !== "function" || typeof window.qxSheet !== "function") {
      showToast("জিকির নির্বাচন এখন খোলা যাচ্ছে না"); return;
    }
    var items = window.qxGetTasbihDhikr();
    window.qxSheet("জিকির বাছাই", function(box, close){
      var list = document.createElement("div");
      list.style.cssText = "display:flex;flex-direction:column;gap:8px;";
      items.forEach(function(item){
        var b = document.createElement("button");
        b.type = "button";
        b.className = "qx-btn" + (item.selected ? "" : " ghost");
        b.style.cssText = "width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;";
        var name = document.createElement("span");
        name.textContent = item.name;
        var count = document.createElement("small");
        count.textContent = item.count;
        b.setAttribute("aria-pressed", item.selected ? "true" : "false");
        b.append(name, count);
        b.onclick = function(){ window.qxSelectTasbihDhikr(item.key); close(); };
        list.appendChild(b);
      });
      box.appendChild(list);
    });
  });
  makeButton("qxHeaderTasbihSettingsBtn", "tune", "গণনার শব্দ ও কম্পন", "তাসবিহ সেটিংস", function(){
    if (typeof window.qxGetTasbihFeedbackSettings !== "function" || typeof window.qxSetTasbihFeedbackSettings !== "function" || typeof window.qxSheet !== "function") {
      showToast("তাসবিহ সেটিংস এখন খোলা যাচ্ছে না"); return;
    }
    var current = window.qxGetTasbihFeedbackSettings();
    window.qxSheet("গণনার ফিডব্যাক", function(box, close){
      function addToggle(labelText, checked, hintText){
        var label = document.createElement("label");
        label.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 4px;font-size:var(--qx-fs-md);";
        var text = document.createElement("span");
        text.textContent = labelText;
        if (hintText) {
          var hint = document.createElement("small");
          hint.className = "qx-g-hint";
          hint.style.display = "block";
          hint.textContent = hintText;
          text.appendChild(hint);
        }
        var input = document.createElement("input");
        input.type = "checkbox";
        input.checked = checked;
        input.style.cssText = "width:20px;height:20px;accent-color:var(--qx-main-color);";
        label.append(text, input);
        box.appendChild(label);
        return input;
      }
      var sound = addToggle("গণনার শব্দ", current.sound);
      var vibUnsupported = current.vibrationSupported === false;
      var vibration = addToggle("গণনার কম্পন", current.vibration, vibUnsupported ? "এই ডিভাইস বা ব্রাউজারে কম্পন সমর্থিত নয়" : "");
      if (vibUnsupported) vibration.disabled = true;
      var save = document.createElement("button");
      save.type = "button";
      save.className = "qx-btn";
      save.style.cssText = "width:100%;margin-top:10px;";
      save.textContent = "সংরক্ষণ করুন";
      save.onclick = function(){
        window.qxSetTasbihFeedbackSettings({ sound:sound.checked, vibration:vibration.checked });
        close();
        showToast("তাসবিহ সেটিংস সংরক্ষিত হয়েছে");
      };
      box.appendChild(save);
    });
  });

  // Hadith Grade Filter - Sahih, Hasan, Daif
  (function(){
    window.qxHadithGrade = window.qxHadithGrade || (function(){
      const KEY = "quranix_hadith_grade";
      function get(){ try { return localStorage.getItem(KEY) || "all"; } catch(e){ return "all"; } }
      function set(v){ try { localStorage.setItem(KEY, v); } catch(e){} }
      return { get, set };
    })();
    function applyGradeFilter(grade){
      window.qxHadithGrade.set(grade);
      const allItems = document.querySelectorAll("#app .hadith-card, #app .hadith-local, #app .qx-hadith-item, #app [data-grade], #app .hadith-item");
      if (!allItems.length) {
        // Try to dispatch event for hadith.js to handle
        try { document.dispatchEvent(new CustomEvent("qx-hadith-grade-filter", {detail:{grade}})); } catch(e){}
        showToast(grade === "all" ? "সব গ্রেড দেখানো হচ্ছে" : grade + " হাদিস ফিল্টার করা হয়েছে");
        return;
      }
      let visible = 0;
      allItems.forEach(el => {
        const g = (el.getAttribute("data-grade") || el.dataset.grade || el.getAttribute("data-qx-grade") || "").toLowerCase();
        const text = (el.textContent || "").toLowerCase();
        // Heuristic: check grade in text or attribute
        const hasGrade = g.includes(grade) || text.includes(grade) || (grade === "sahih" && (g.includes("sahih") || text.includes("সহিহ") || text.includes("صحيح"))) || (grade === "hasan" && (g.includes("hasan") || text.includes("হাসান") || text.includes("حسن"))) || (grade === "daif" && (g.includes("daif") || g.includes("dhaif") || text.includes("দাঈফ") || text.includes("ضعيف")));
        const show = grade === "all" || hasGrade;
        el.style.display = show ? "" : "none";
        if (show) visible++;
      });
      showToast(grade === "all" ? "সব হাদিস দেখানো হচ্ছে (" + visible + ")" : grade + " - " + visible + "টি হাদিস");
    }
    window.qxApplyHadithGradeFilter = applyGradeFilter;
    function openGradeSheet(){
      if (typeof window.qxSheet !== "function") { showToast("ফিল্টার এখন খোলা যাচ্ছে না"); return; }
      const current = window.qxHadithGrade.get();
      const grades = [
        ["all", "সব গ্রেড", "সব হাদিস"],
        ["sahih", "সহিহ (Sahih)", "বিশুদ্ধ"],
        ["hasan", "হাসান (Hasan)", "ভালো"],
        ["daif", "দাঈফ (Daif)", "দুর্বল"]
      ];
      window.qxSheet("হাদিসের গ্রেড ফিল্টার", function(box, close){
        const list = document.createElement("div");
        list.style.cssText = "display:flex;flex-direction:column;gap:8px;";
        grades.forEach(([val, label, sub]) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "qx-btn" + (current === val ? "" : " ghost");
          b.style.cssText = "width:100%;text-align:left;display:flex;justify-content:space-between;align-items:center;";
          b.setAttribute("aria-pressed", current === val ? "true" : "false");
          const left = document.createElement("span");
          left.innerHTML = "<b>" + label + "</b><br><small class='qx-g-hint'>" + sub + "</small>";
          const check = document.createElement("span");
          check.textContent = current === val ? "✓" : "";
          b.append(left, check);
          b.onclick = function(){ close(); applyGradeFilter(val); };
          list.appendChild(b);
        });
        box.appendChild(list);
      });
    }
    makeButton("qxHeaderHadithGradeBtn", "verified", "হাদিসের গ্রেড", "গ্রেড ফিল্টার - Sahih/Hasan/Daif", function(){
      openGradeSheet();
    });
  })();

  // Ramadan: calendar and suhoor/iftar schedule (separate views).
  function openRamadanCalendarView(){
    const cal = document.querySelector("#app .qx-rm-calendar");
    if (!cal) { showToast("রমজান ক্যালেন্ডার পাওয়া যায়নি"); return; }
    if (typeof window.qxSheet !== "function") { scrollToElement(cal); return; }
    window.qxSheet("রমজান ক্যালেন্ডার", function(box, close){
      const wrap = document.createElement("div");
      wrap.style.cssText = "max-height:70vh;overflow-y:auto;";
      const clone = cal.cloneNode(true);
      clone.style.display = "block";
      // Remove duplicate IDs to avoid conflicts
      clone.querySelectorAll("[id]").forEach(el => el.removeAttribute("id"));
      wrap.appendChild(clone);
      const note = document.createElement("p");
      note.className = "qx-g-hint";
      note.textContent = "ক্যালেন্ডার আলাদা ভিউতে দেখানো হচ্ছে। মূল পেজে স্ক্রল না করে এখানেই দেখুন।";
      wrap.appendChild(note);
      box.appendChild(wrap);
    });
  }
  function openRamadanTimesView(){
    const times = document.querySelector("#app .qx-rm-days");
    const alt = document.querySelector("#app .qx-rm-times") || document.querySelector("#app .qx-rm-schedule");
    const target = times || alt;
    if (!target) { showToast("সেহরি ও ইফতারের সময়সূচি পাওয়া যায়নি"); return; }
    if (typeof window.qxSheet !== "function") { scrollToElement(target); return; }
    window.qxSheet("সেহরি ও ইফতার সময়সূচি", function(box, close){
      const wrap = document.createElement("div");
      wrap.style.cssText = "max-height:70vh;overflow-y:auto;";
      const clone = target.cloneNode(true);
      clone.style.display = "block";
      clone.querySelectorAll("[id]").forEach(el => el.removeAttribute("id"));
      wrap.appendChild(clone);
      const info = document.createElement("div");
      info.style.cssText = "margin-top:12px;padding:10px;border-radius:10px;background:var(--qx-card-bg);";
      info.innerHTML = "<b>আজকের সময়</b><br><small class='qx-g-hint'>স্থানীয় সময় অনুযায়ী সেহরি ও ইফতার</small>";
      wrap.appendChild(info);
      box.appendChild(wrap);
    });
  }
  makeButton("qxHeaderRamadanCalendarBtn", "i_ramadan", "রমজান ক্যালেন্ডার", "রমজান ক্যালেন্ডার - আলাদা ভিউ", function(){
    openRamadanCalendarView();
  });
  makeButton("qxHeaderRamadanTimesBtn", "schedule", "সেহরি ও ইফতারের সময়", "সেহরি ও ইফতার - আলাদা ভিউ", function(){
    openRamadanTimesView();
  });

  makeButton("qxHeaderTrackerCalendarBtn", "today", "ক্যালেন্ডার", "তারিখ বাছাই করুন", function(){
    var root = document.querySelector("#app .trk2");
    if (!root || typeof trkOpenCalendar !== "function") { showToast("ক্যালেন্ডার পাওয়া যায়নি"); return; }
    trkOpenCalendar(trkLoad(), root, trkSel.slice(0, 7));
  });

  // Prayer alerts: switch, sound and test live in a sheet behind this header button.
  makeButton("qxHeaderAlertSettingsBtn", "tune", "অ্যালার্ট সেটিংস", "অ্যালার্ট সেটিংস", function(){
    if (typeof window.qxOpenAlertSettings === "function") window.qxOpenAlertSettings();
    else showToast("অ্যালার্ট সেটিংস এখন খোলা যাচ্ছে না");
  });

  // Dictionary: existing word-type filter and existing search field.
  makeButton("qxHeaderDictTypeBtn", "category", "শব্দের ধরন বাছাই", "শব্দের ধরন", function(){
    var sortButton = document.querySelector("#app .qx-topic-sort button[aria-label^='শব্দের ধরন']");
    if (sortButton) sortButton.click();
    else showToast("শব্দের ধরন বাছাই এখন পাওয়া যাচ্ছে না");
  });

  // Library: the header carries statistics on phones.
  makeButton("qxHeaderLibStatsBtn", "query_stats", "লাইব্রেরি পরিসংখ্যান", "পরিসংখ্যান", function(){
    if (typeof window.qxLibraryShowStats === "function") window.qxLibraryShowStats();
  });

  // Saved lists: sort order for the category and folder views.
  makeButton("qxHeaderSavedSortBtn", "sort", "তালিকা সাজান", "সাজান", function(){
    if (typeof window.qxOpenSavedSort === "function") window.qxOpenSavedSort();
  });

  function syncHeader(nextMode){
    // Source of truth is the app's global `mode` (it can change without qxNavHighlight, e.g. refresh restore).
    activeMode = nextMode || (typeof mode !== "undefined" && mode ? mode : activeMode);
    Object.keys(buttons).forEach(function(id){ buttons[id].hidden = true; });

    var isQuranHome = activeMode === "quran" &&
      !document.body.classList.contains("reader-active") && !(typeof reading !== "undefined" && reading);
    var isHomeDashboard = activeMode === "home";
    // Quran has its own search; Home and My Space use global search.
    var isQuranPage = activeMode === "quran" && !isQuranHome;
    var pageSearchReady = {
      home: true,
      quran: (isQuranHome || isQuranPage) && !hasPageElement(".qx-tfp"),
      more: !hasPageElement(".qx-more-group"),
      dua: hasPageElement(".qx-dua-headerbar"),
      hadith: typeof window.qxOpenHadithSearch === "function",
      dict: hasPageElement(".qx-search input"),
      library: hasPageElement(".qx-lib-tools")
    };
    var searchAllowed = pageSearchReady[activeMode] === true;
    if (searchBtn) searchBtn.hidden = !searchAllowed;
    if (quranSettingsBtn) quranSettingsBtn.hidden = !(isQuranHome || isQuranPage);
    var gridMenu = document.getElementById("gridMenu");
    if (gridMenu) gridMenu.hidden = !(isHomeDashboard || activeMode === "more");

    if (activeMode === "library" && hasPageElement(".qx-lib-tools")) {
      buttons.qxHeaderLibStatsBtn.hidden = false;
    } else if (activeMode === "saved" && hasPageElement(".qx-saved-results")) {
      buttons.qxHeaderSavedSortBtn.hidden = false;
    } else if (activeMode === "more" && hasPageElement(".qx-more-group")) {
      buttons.qxHeaderMoreProfileBtn.hidden = false;
    } else if (activeMode === "dua" && hasPageElement(".qx-dua-headerbar")) {
      buttons.qxHeaderDuaCategoryBtn.hidden = false;
    } else if (activeMode === "tasbih") {
      buttons.qxHeaderTasbihDhikrBtn.hidden = false;
      buttons.qxHeaderTasbihSettingsBtn.hidden = false;
    } else if (activeMode === "hadith" && hasPageElement(".qx-hadith-headerbar")) {
      if (buttons.qxHeaderHadithGradeBtn) buttons.qxHeaderHadithGradeBtn.hidden = false;
    } else if (activeMode === "ramadan" && hasPageElement(".qx-rm-calendar")) {
      buttons.qxHeaderRamadanCalendarBtn.hidden = false;
      buttons.qxHeaderRamadanTimesBtn.hidden = false;
    } else if (activeMode === "tracker" && hasPageElement(".trk-head")) {
      buttons.qxHeaderTrackerCalendarBtn.hidden = false;
    } else if (activeMode === "dict" && hasPageElement(".qx-topic-sort")) {
      buttons.qxHeaderDictTypeBtn.hidden = false;
    } else if (activeMode === "prayer" && typeof prayerSubTab !== "undefined" && prayerSubTab === "times") {
      buttons.qxHeaderAlertSettingsBtn.hidden = false;
    }
  }

  if (searchBtn) {
    searchBtn.onclick = function(e){
      if (activeMode === "dua") {
        e.preventDefault(); e.stopPropagation();
        var duaBar = document.querySelector("#app .qx-dua-headerbar");
        var duaInput = duaBar && duaBar.querySelector(".qx-page-header-search");
        if (duaInput && !duaBar.hidden) { // second tap closes and clears
          duaInput.value = "";
          duaInput.dispatchEvent(new Event("input"));
          duaBar.hidden = true;
          return;
        }
        if (duaBar) duaBar.hidden = false;
        focusPageSearch("#app .qx-dua-headerbar .qx-page-header-search", "দোয়ার সার্চ বক্স পাওয়া যায়নি");
        return;
      }
      if (activeMode === "library") {
        e.preventDefault(); e.stopPropagation();
        var libTools = document.querySelector("#app .qx-lib-tools");
        var libInput = libTools && libTools.querySelector("input");
        if (!libInput) return;
        if (libTools.classList.toggle("search-open")) { libInput.focus(); return; }
        libInput.value = ""; // second tap closes and clears
        libInput.dispatchEvent(new Event("input"));
        return;
      }
      if (activeMode === "hadith") {
        e.preventDefault(); e.stopPropagation();
        window.qxOpenHadithSearch();
        return;
      }
      if (activeMode === "dict") {
        e.preventDefault(); e.stopPropagation();
        focusPageSearch("#app .qx-search input", "শব্দার্থের সার্চ বক্স পাওয়া যায়নি");
        return;
      }
      e.stopPropagation();
      if (typeof window.openGridPopup === "function") window.openGridPopup("search");
    };
  }

  if (typeof window.qxNavHighlight === "function") {
    var previousNavHighlight = window.qxNavHighlight;
    window.qxNavHighlight = function(mode){
      var result = previousNavHighlight.apply(this, arguments);
      syncHeader(mode);
      return result;
    };
  }
  var appRoot = document.getElementById("app");
  if (appRoot && typeof MutationObserver !== "undefined") {
    var pageHeaderObserver = new MutationObserver(function(){ syncHeader(); });
    pageHeaderObserver.observe(appRoot, { childList:true, subtree:true });
  }
  syncHeader("quran");
})();
/* [PAGE-HEADER-CONTROLS] end */
