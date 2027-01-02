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

  // Ramadan: one popup with the calendar and suhoor/iftar times.
  function openRamadanCalendarView(){
    window.qxSheet("রমজান ক্যালেন্ডার", function(box, close){
      const wrap = document.createElement("div");
      wrap.className = "qx-rm-scroll";
      wrap.appendChild(qxBuildRamadanCalendar(close));
      box.appendChild(wrap);
      // Bring today's row to the top once the sheet is on screen.
      setTimeout(function(){
        const row = wrap.querySelector(".qx-rm-day.today");
        if (!row) return;
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        wrap.scrollBy({ top: row.getBoundingClientRect().top - wrap.getBoundingClientRect().top, behavior: calm ? "auto" : "smooth" });
      }, 250);
    });
  }
  makeButton("qxHeaderRamadanCalendarBtn", "i_ramadan", "রমজান ক্যালেন্ডার", "রমজান ক্যালেন্ডার - সেহরি ও ইফতার", function(){
    openRamadanCalendarView();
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

  // Sources and privacy pages: a contents list of their section headings.
  function openDocContents(){
    var heads = document.querySelectorAll("#app .qx-inner-doc h2, #app .qx-inner-doc .src-sec > b");
    if (!heads.length) { showToast("লেখাটি এখনো আসেনি"); return; }
    window.qxSheet("সূচি", function(box, close){
      heads.forEach(function(head){
        var item = document.createElement("button");
        item.type = "button";
        item.className = "qx-toc-item";
        item.textContent = head.textContent;
        item.onclick = function(){
          close();
          var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          head.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
        };
        box.appendChild(item);
      });
    });
  }
  makeButton("qxHeaderDocContentsBtn", "format_list_bulleted", "সূচি", "সূচি", openDocContents);

  // Library: the header carries statistics on phones.
  makeButton("qxHeaderLibStatsBtn", "bar_chart", "লাইব্রেরি পরিসংখ্যান", "পরিসংখ্যান", function(){
    if (typeof window.qxLibraryShowStats === "function") window.qxLibraryShowStats();
  });

  // Saved lists: sort order for the category and folder views.
  makeButton("qxHeaderSavedSortBtn", "sort", "তালিকা সাজান", "সাজান", function(){
    if (typeof window.qxOpenSavedSort === "function") window.qxOpenSavedSort();
  });


  var breadcrumb = document.createElement("div");
  breadcrumb.id = "qxBreadcrumb";
  breadcrumb.className = "qx-breadcrumb";
  breadcrumb.setAttribute("role", "navigation");
  breadcrumb.setAttribute("aria-label", "Breadcrumb");
  tools.parentNode.insertBefore(breadcrumb, tools);

  var breadcrumbRoots = {
    home: "হোম", quran: "আল-কুরআন", prayer: "নামাজ",
    dua: "দোয়া ও তাসবিহ", tasbih: "দোয়া ও তাসবিহ",
    hadith: "হাদিস", more: "লাইব্রেরি", saved: "সংরক্ষিত",
    dict: "শব্দার্থ", tracker: "ট্র্যাকার", asma: "৯৯ নাম",
    hijri: "হিজরি ক্যালেন্ডার", library: "লাইব্রেরি", appinfo: "Quranix অ্যাপ", donate: "সহযোগিতা করুন", settings: "সেটিংস"
  };

  function breadcrumbLeaf(currentMode, rootLabel){
    var app = document.getElementById("app");
    if(currentMode === "quran"){
      if(typeof reading !== "undefined" && reading){
        if(reading.t === "s"){
          var surahName = app && app.querySelector(".qx-sb-bn-name");
          return surahName ? surahName.textContent.trim() : "সূরা " + (typeof toBn === "function" ? toBn(reading.n) : reading.n);
        }
        if(reading.t === "j") return "জুয " + (typeof toBn === "function" ? toBn(reading.n) : reading.n);
        if(reading.t === "m") return "মুশাফ";
      }
      if(window.qxTopicOpen && window.qxTopicOpen.bn) return window.qxTopicOpen.bn;
      if(window.qxDict150CurrentDetail) return "শব্দার্থ বিস্তারিত";
      var tabs = {all:"সব সূরা",juz:"জুয",bookmark:"বুকমার্ক",saved:"সংরক্ষিত"};
      if(typeof tab !== "undefined" && tabs[tab] && tab !== "all") return tabs[tab];
    }
    if(currentMode === "prayer"){
      var prayerTabs = {learn:"নামাজ শিক্ষা",times:"নামাজের সময়",qibla:"কিবলা",alerts:"রিমাইন্ডার"};
      if(typeof prayerSubTab !== "undefined" && prayerTabs[prayerSubTab]) return prayerTabs[prayerSubTab];
    }
    if(currentMode === "hadith"){
      var ctx = window.qxHadithCtx || {};
      if(window.qxHadithView === "list") return ctx.pkgName || "";
      if(window.qxHadithView === "book" || window.qxHadithView === "chapter"){
        var book = typeof HADITH_LOCAL_BOOKS !== "undefined" ? HADITH_LOCAL_BOOKS.find(function(item){return item.id === ctx.bookId;}) : null;
        if(window.qxHadithView === "chapter") return (book ? book.name : "হাদিসগ্রন্থ") + " · অধ্যায় " + (typeof toBn === "function" ? toBn(ctx.chapterId) : ctx.chapterId);
        return book ? book.name : "";
      }
      if(window.qxHadithView === "sub"){
        if(ctx.kind === "localBooks") return "হাদিসগ্রন্থ";
        if(ctx.collectionId){
          var collection = (window.quranixHadithCollections || []).find(function(item){return item.id === ctx.collectionId;});
          return collection ? collection.title : "সংরক্ষিত সংগ্রহ";
        }
      }
    }
    if(currentMode === "more" || currentMode === "settings" || currentMode === "library" || (typeof QX_SECTIONS !== "undefined" && QX_SECTIONS[currentMode])){
      var title = document.getElementById("title");
      if(title && title.textContent.trim() && title.textContent.trim() !== rootLabel) return title.textContent.trim();
    }
    if(!app) return "";
    var heading = app.querySelector(".qx-lib-page-title, .qx-page-title, .qx-topic-title, .qx-tfp-head-book, .qx-sb-bn-name, #app > h1, #app > h2");
    var label = heading ? heading.textContent.replace(/\s+/g, " ").trim() : "";
    return label && label !== rootLabel ? label : "";
  }

  function renderBreadcrumb(currentMode){
    var rootLabel = breadcrumbRoots[currentMode] || (typeof QX_SECTIONS !== "undefined" && QX_SECTIONS[currentMode] ? "লাইব্রেরি" : (document.getElementById("title") || {}).textContent || "Quranix");
    var parts = [{label:"হোম"}];
    if(rootLabel !== "হোম") parts[0].action = function(){ if(typeof window.goHome === "function") window.goHome(); else if(typeof setMode === "function") setMode("home"); };
    if(rootLabel !== "হোম") parts.push({
      label:rootLabel,
      action:function(){
        if(typeof setMode !== "function") return;
        if(typeof QX_SECTIONS !== "undefined" && QX_SECTIONS[currentMode]) setMode("more");
        else {
          if(currentMode === "prayer" && typeof prayerSubTab !== "undefined") prayerSubTab = "learn";
          setMode(currentMode === "tasbih" ? "dua" : currentMode);
        }
      }
    });
    var leaf = breadcrumbLeaf(currentMode, rootLabel);
    if(leaf && leaf !== rootLabel) parts.push({label:leaf});
    breadcrumb.replaceChildren();
    parts.forEach(function(part, index){
      if(index){
        var separator = document.createElement("span");
        separator.className = "ms qx-breadcrumb-separator";
        separator.setAttribute("aria-hidden", "true");
        separator.textContent = "chevron_right";
        breadcrumb.appendChild(separator);
      }
      var item = document.createElement(part.action ? "button" : "span");
      item.className = part.action ? "qx-breadcrumb-link" : "qx-breadcrumb-current";
      item.textContent = part.label;
      if(!part.action) item.setAttribute("aria-current", "page");
      if(part.action) item.addEventListener("click", part.action);
      breadcrumb.appendChild(item);
    });
  }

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
    if (gridMenu) gridMenu.hidden = !(isHomeDashboard || activeMode === "more" || activeMode === "appinfo");

    if (activeMode === "library" && hasPageElement(".qx-lib-tools")) {
      buttons.qxHeaderLibStatsBtn.hidden = false;
    } else if (activeMode === "settings" && (window.qxSettingsSub === "privacy" || window.qxSettingsSub === "sources")) {
      buttons.qxHeaderDocContentsBtn.hidden = false;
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
    } else if (activeMode === "ramadan" && hasPageElement(".qx-ramadan-page")) {
      buttons.qxHeaderRamadanCalendarBtn.hidden = false;
    } else if (activeMode === "tracker" && hasPageElement(".trk-head")) {
      buttons.qxHeaderTrackerCalendarBtn.hidden = false;
    } else if (activeMode === "dict" && hasPageElement(".qx-topic-sort")) {
      buttons.qxHeaderDictTypeBtn.hidden = false;
    } else if (activeMode === "prayer" && typeof prayerSubTab !== "undefined" && prayerSubTab === "times") {
      buttons.qxHeaderAlertSettingsBtn.hidden = false;
    }
    renderBreadcrumb(activeMode);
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
