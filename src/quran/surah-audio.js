// [FULL-SURAH-AUDIO-PAGE] start
(function(){
  "use strict";
  let activeFilter = "";
  let pageMode = "player";
  let selectedSurah = 0;
  let playingSurah = 0;
  let downloadStatusTimer = null;

  function bnNumber(value){
    return String(value).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[Number(d)]);
  }
  function getSurahList(){
    if (typeof surahs !== "undefined" && Array.isArray(surahs)) return surahs;
    return Array.isArray(window.surahs) ? window.surahs : [];
  }
  function getSurah(number){
    return getSurahList().find(item => Number(item.number) === Number(number));
  }
  function formatTime(seconds){
    if (!Number.isFinite(seconds) || seconds < 0) return "০:০০";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
    return bnNumber(mins + ":" + secs);
  }
  function getCurrentSurah(){
    const state = window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState() : null;
    return state && state.number ? getSurah(state.number) : getSurah(1);
  }
  // PC side panel: recently played and popular surahs.
  const POPULAR = [36, 18, 67, 55, 56];
  function recentSurahs(){
    try { const list = JSON.parse(localStorage.getItem("qx_fa_recent") || "[]"); return Array.isArray(list) ? list.map(Number).filter(n => n >= 1 && n <= 114).slice(0, 5) : []; }
    catch(e) { return []; }
  }
  function sideItem(number){
    const s = getSurah(number);
    const meta = window.SURAH_META && window.SURAH_META.find(item => Number(item.n) === number);
    const button = document.createElement("button");
    button.type = "button"; button.className = "qx-fa-side-item"; button.dataset.sideSurah = String(number);
    const num = document.createElement("span"); num.className = "qx-fa-num"; num.textContent = bnNumber(number);
    const names = document.createElement("span"); names.className = "qx-fa-side-names";
    const title = document.createElement("strong"); title.textContent = meta ? meta.bn : ((s && s.englishName) || ("সূরা " + bnNumber(number)));
    const count = document.createElement("small"); count.textContent = bnNumber((s && s.numberOfAyahs) || (meta && meta.ayahs) || 0) + " আয়াত";
    names.append(title, count); button.append(num, names);
    button.addEventListener("click", () => playFromSide(number));
    return button;
  }
  function renderSide(page){
    let side = page.querySelector(".qx-fa-side");
    if (!side) { side = document.createElement("aside"); side.className = "qx-fa-side"; page.appendChild(side); }
    const recent = recentSurahs();
    const signature = recent.join(",");
    if (side.dataset.recent === signature) return;
    side.dataset.recent = signature;
    side.textContent = "";
    [["সম্প্রতি শোনা", recent], ["জনপ্রিয় সূরা", POPULAR]].forEach(([heading, numbers]) => {
      if (!numbers.length) return;
      const box = document.createElement("section");
      const h = document.createElement("h3"); h.textContent = heading;
      box.append(h, ...numbers.map(sideItem));
      side.appendChild(box);
    });
  }
  function playFromSide(number){
    if (pageMode === "list") renderPage(number);
    else selectedSurah = number;
    const st = window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState() : null;
    if (!(st && st.number === number && st.playing) && window.qxToggleFullSurahAudio) window.qxToggleFullSurahAudio(number, true);
    updatePlayer();
  }
  function playPrev(){ const st = window.qxGetFullSurahAudioState(); const n = st.number || selectedSurah; if (!st.number) { if (n > 1) { selectedSurah = n - 1; window.qxToggleFullSurahAudio(selectedSurah); } return; } window.qxFullSurahBackward(); selectedSurah = window.qxGetFullSurahAudioState().number; }
  function playNext(){ const n = selectedSurah || (window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState().number : 0); if (n > 0 && n < 114) { selectedSurah = n + 1; window.qxToggleFullSurahAudio(selectedSurah); } }
  function togglePlay(){ const state = window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState() : null; const n = selectedSurah || (state && state.number) || 1; selectedSurah = n; window.qxToggleFullSurahAudio(n); }
  // PC bottom player bar (hidden on narrow screens by CSS).
  function renderBar(page){
    const bar = document.createElement("div");
    bar.className = "qx-fa-bar";
    const button = (act, label, html, extra) => '<button type="button" data-act="' + act + '" aria-label="' + label + '" title="' + label + '"' + (extra || "") + '>' + html + '</button>';
    const ms = name => '<span class="ms" data-nosnippet>' + name + '</span>';
    bar.innerHTML =
      '<div class="qx-fa-bar-info"><strong></strong><small></small></div>' +
      '<div class="qx-fa-bar-mid"><div class="qx-fa-bar-ctrls">' +
        button("repeat", "সূরা পুনরাবৃত্তি", ms("repeat")) + button("prev", "আগের সূরা", ms("skip_previous")) +
        button("back", "১০ সেকেন্ড পেছনে", "−১০") + button("play", "Play/Pause", ms("play_arrow"), ' class="qx-fa-bar-play"') +
        button("fwd", "১০ সেকেন্ড সামনে", "+১০") + button("next", "পরের সূরা", ms("skip_next")) + button("sleep", "স্লিপ টাইমার", ms("bedtime") + "<small></small>") +
      '</div><div class="qx-fa-bar-seek"><span></span><input type="range" min="0" max="1000" value="0" aria-label="অডিওর অবস্থান"><span></span></div></div>' +
      '<div class="qx-fa-bar-end">' + button("speed", "অডিওর গতি", "") + ms("volume_up") + '<input type="range" min="0" max="100" aria-label="ভলিউম"></div>';
    const seek = bar.querySelector(".qx-fa-bar-seek input"), volume = bar.querySelector(".qx-fa-bar-end input");
    volume.value = Math.round(window.qxGetFullSurahVolume() * 100);
    seek.addEventListener("input", () => window.qxSeekFullSurahAudio(Number(seek.value) / 1000));
    volume.addEventListener("input", () => window.qxSetFullSurahVolume(Number(volume.value) / 100));
    bar.addEventListener("click", event => {
      const target = event.target.closest("button");
      if (!target) return;
      const act = target.dataset.act;
      if (act === "play") togglePlay();
      else if (act === "prev") playPrev();
      else if (act === "next") playNext();
      else if (act === "back") window.qxSkipFullSurah(-10);
      else if (act === "fwd") window.qxSkipFullSurah(10);
      else if (act === "repeat") window.qxToggleFullSurahRepeat();
      else if (act === "speed") { window.qxCycleFullSurahSpeed(); updateBar(page); }
      else if (act === "sleep" && window.qxOpenSleepSheet) window.qxOpenSleepSheet(window.qxFullSurahSleep);
    });
    page.appendChild(bar);
    updateBar(page);
  }
  function updateBar(page){
    const bar = page.querySelector(".qx-fa-bar");
    if (!bar || !window.qxGetFullSurahAudioState) return;
    const state = window.qxGetFullSurahAudioState();
    const number = state.number || selectedSurah || 1;
    const meta = window.SURAH_META && window.SURAH_META.find(item => Number(item.n) === number);
    const s = getSurah(number);
    bar.querySelector(".qx-fa-bar-info strong").textContent = bnNumber(number) + ". " + (meta ? meta.bn : ((s && s.englishName) || "সূরা"));
    bar.querySelector(".qx-fa-bar-info small").textContent = bnNumber((s && s.numberOfAyahs) || (meta && meta.ayahs) || 0) + " আয়াত";
    const times = bar.querySelectorAll(".qx-fa-bar-seek span");
    times[0].textContent = formatTime(state.currentTime); times[1].textContent = formatTime(state.duration);
    bar.querySelector(".qx-fa-bar-seek input").value = state.duration ? Math.round(state.currentTime / state.duration * 1000) : 0;
    bar.querySelector('[data-act="play"] .ms').textContent = state.playing ? "pause" : "play_arrow";
    const opts = window.qxGetFullSurahOptions ? window.qxGetFullSurahOptions() : {};
    bar.querySelector('[data-act="repeat"]').classList.toggle("on", !!opts.repeat);
    bar.querySelector('[data-act="repeat"]').setAttribute("aria-pressed", opts.repeat ? "true" : "false");
    bar.querySelector('[data-act="sleep"]').classList.toggle("on", !!opts.sleepActive);
    bar.querySelector('[data-act="sleep"] small').textContent = opts.sleepAtEnd ? "শেষ" : (opts.sleepEndsAt ? bnNumber(Math.max(1, Math.ceil((opts.sleepEndsAt - Date.now()) / 60000))) + "মি" : "");
    bar.querySelector('[data-act="speed"]').textContent = bnNumber(window.qxGetFullSurahSpeed()) + "×";
    // Sit above the bottom navigation; the PC sidebar takes no space at the bottom.
    const nav = document.getElementById("nav");
    const box = nav && nav.getBoundingClientRect();
    bar.style.bottom = box && box.height && box.height < innerHeight / 2 ? (innerHeight - box.top) + "px" : "0px";
  }
  // PC ayah list under the surah card. The text comes from the reader's own loader and card.
  const wideScreen = window.matchMedia("(min-width:900px)");
  let ayahTab = "all";
  let ayahToken = 0;
  async function renderAyahs(page, number){
    const box = page.querySelector(".qx-fa-ayahs");
    if (!box || !wideScreen.matches || !number) return;
    const key = number + ":" + ayahTab;
    if (box.dataset.key === key) return;
    box.dataset.key = key;
    const token = ++ayahToken;
    box.querySelectorAll("[data-tab]").forEach(tab => tab.setAttribute("aria-pressed", tab.dataset.tab === ayahTab ? "true" : "false"));
    const list = box.querySelector(".qx-fa-ayah-list");
    const note = text => { const p = document.createElement("p"); p.className = "qx-fa-empty"; p.textContent = text; list.replaceChildren(p); };
    note("লোড হচ্ছে…");
    try {
      const ayahs = await loadSurahAyahs(number);
      if (token !== ayahToken || !box.isConnected) return;
      window._activeAyahList = ayahs;
      const saved = ayahTab === "saved";
      const shown = saved ? ayahs.filter(a => savedHas("quran", bmKey(a))) : ayahs;
      if (!shown.length) { note("এই সূরার কোনো আয়াত বুকমার্ক করা নেই।"); return; }
      list.replaceChildren(...shown.map(a => ayahCard(toBn(a.no), a.ar, a.bn, a, saved)));
    } catch (error) {
      if (token !== ayahToken) return;
      console.warn("[Quranix] Ayah list failed", error);
      delete box.dataset.key;
      note("আয়াত লোড করা যায়নি।");
    }
  }
  function setupAyahs(page){
    page.querySelector(".qx-fa-ayahs").addEventListener("click", event => {
      const tab = event.target.closest("[data-tab]");
      if (!tab) return;
      if (tab.dataset.tab === "tafsir") {
        window.qxFullAudioPageOpen = false;
        qxTfpOpenAt(selectedSurah || 1, 1);
        return;
      }
      ayahTab = tab.dataset.tab;
      renderAyahs(page, selectedSurah);
    });
  }
  if (wideScreen.addEventListener) wideScreen.addEventListener("change", () => updatePlayer());
  function renderPage(surahNumber){
    if (downloadStatusTimer) { window.clearInterval(downloadStatusTimer); downloadStatusTimer = null; }
    if (Number.isInteger(Number(surahNumber)) && Number(surahNumber) >= 1 && Number(surahNumber) <= 114) selectedSurah = Number(surahNumber);
    const pageAlreadyOpen=!!document.querySelector(".qx-full-audio-page");
    if(!pageAlreadyOpen && !window.qxRestoringBack && typeof qxNav!=="undefined" && qxNav.pushMode) qxNav.pushMode();
    if(pageAlreadyOpen && pageMode==="list" && !window.qxRestoringBack && typeof qxNav!=="undefined" && qxNav.pushSubPage){
      qxNav.pushSubPage(function(){const old=window.qxRestoringBack;window.qxRestoringBack=true;try{renderListPage();}finally{window.qxRestoringBack=old||false;}return true;},"full-audio:player");
    }
    window.qxFullAudioPageOpen=true;
    pageMode="player";
    if(window.qxNav && !pageAlreadyOpen) qxNav.subBack=null;
    showOther("বাংলা কুরআন");
    app.appendChild(qxPageHero("audio", "", "বাংলা কুরআন"));
    const page = document.createElement("section");
    page.className = "qx-full-audio-page";
    page.innerHTML = `
      <div class="qx-fa-current-row">
        <div class="qx-fa-current-info">
          <strong id="qxFaCurrentName">কোনো সূরা নির্বাচন করা হয়নি</strong>
          <small id="qxFaCurrentMeta">সূরা নির্বাচন করুন</small>
        </div>
        <button type="button" class="qx-fa-open-list" id="qxFaOpenList" aria-label="সূরার তালিকা"><span class="ms" data-nosnippet>format_list_bulleted</span><span>সূরা তালিকা</span></button>
      </div>
      <section class="qx-fa-player" aria-label="অডিও প্লেয়ার">
        <div class="qx-fa-hero-art" aria-hidden="true">
          <span class="ms qi" data-i="quran" aria-hidden="true" data-nosnippet></span>
        </div>
        <div class="qx-fa-tools">
          <button type="button" id="qxFaSleep" class="qx-fa-sleep" aria-label="স্লিপ টাইমার" title="স্লিপ টাইমার"><span class="ms" data-nosnippet>bedtime</span><small id="qxFaSleepLabel"></small></button>
        </div>
        <div class="qx-fa-progress" id="qxFaProgress">
          <div class="qx-fa-bar-labels"><b id="qxFaCurrentTime">০:০০</b><b id="qxFaDuration">০:০০</b></div>
          <span id="qxFaProgressFill"><em class="qx-fa-bar-labels on-fill" id="qxFaFillLabels"><b id="qxFaCurrentTime2">০:০০</b><b id="qxFaDuration2">০:০০</b></em></span>
          <input id="qxFaSeek" type="range" min="0" max="1000" value="0" aria-label="অডিওর অবস্থান">
        </div>
        <div class="qx-fa-controls">
          <button type="button" id="qxFaRepeat" aria-label="সূরা পুনরাবৃত্তি" title="সূরা পুনরাবৃত্তি" aria-pressed="false">
          <span class="ms" data-nosnippet>repeat</span>
          </button>
          <button type="button" id="qxFaPrev" aria-label="আগের সূরা" title="আগের সূরা"><span class="ms" data-nosnippet>skip_previous</span></button>
          <button type="button" id="qxFaPlay" class="qx-fa-main-play" aria-label="Play/Pause" title="Play/Pause"><span class="ms" data-nosnippet>play_arrow</span></button>
          <button type="button" id="qxFaNext" aria-label="পরের সূরা" title="পরের সূরা"><span class="ms" data-nosnippet>skip_next</span></button>
          <button type="button" id="qxFaSpeed" aria-label="অডিওর গতি" title="অডিওর গতি"></button>
        </div>
      </section>
      <section class="qx-fa-ayahs" aria-label="আয়াত">
        <div class="qx-fa-tabs"><button type="button" data-tab="all">আয়াত</button><button type="button" data-tab="saved">বুকমার্ক</button><button type="button" data-tab="tafsir">তাফসির</button></div>
        <div class="qx-fa-ayah-list"></div>
      </section>`;
    app.appendChild(page);
    setupAyahs(page);
    renderSide(page);
    renderBar(page);
    renderAyahs(page, selectedSurah);
    if(typeof window.qxHideSharedAudioFloat === "function") window.qxHideSharedAudioFloat();
    page.querySelector("#qxFaOpenList").addEventListener("click", renderListPage);
    page.querySelector("#qxFaPrev").addEventListener("click", playPrev);
    page.querySelector("#qxFaNext").addEventListener("click", playNext);
    page.querySelector("#qxFaPlay").addEventListener("click", togglePlay);
    page.querySelector("#qxFaSeek").addEventListener("input", e => { if (window.qxSeekFullSurahAudio) window.qxSeekFullSurahAudio(Number(e.target.value) / 1000); });
    page.querySelector("#qxFaRepeat").addEventListener("click", () => { if (window.qxToggleFullSurahRepeat) window.qxToggleFullSurahRepeat(); });
    page.querySelector("#qxFaSleep").addEventListener("click", () => { if (window.qxOpenSleepSheet) window.qxOpenSleepSheet(window.qxFullSurahSleep); });
    page.querySelector("#qxFaSpeed").addEventListener("click", () => { if (window.qxCycleFullSurahSpeed) window.qxCycleFullSurahSpeed(); });
    if (window.qxApplyFullSurahSpeed) window.qxApplyFullSurahSpeed();
    updatePlayer();
    if(window.qxNav) qxNav.commitCurrentPageState();
  }
  // Ring icon for a running download. Only the arc length changes between updates
  // (see applyDownloadState), so the icon is not rebuilt on every refresh.
  function downloadRing(progress, indeterminate){
    const circumference = 56.55;
    const dash = indeterminate ? "14 42.55" : String(circumference);
    const offset = indeterminate ? "0" : String(circumference * (1 - Math.max(0, Math.min(1, progress))));
    return '<svg class="qx-fa-ring' + (indeterminate ? ' is-waiting' : '') + '" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" style="display:block;transform:rotate(-90deg)">' +
      '<rect x="9.25" y="9.25" width="5.5" height="5.5" rx="1" fill="currentColor"></rect>' +
      '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width="2.4"></circle>' +
      '<circle class="qx-fa-ring-arc" cx="12" cy="12" r="9" fill="none" stroke="#16a34a" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="' + dash + '" stroke-dashoffset="' + offset + '" style="transition:stroke-dashoffset .5s linear"></circle></svg>';
  }

  // Applies one surah's download status to its list row. Both status refreshers use this function,
  // so they cannot overwrite each other, and the DOM is touched only when the visible state changes.
  function applyDownloadState(row, status){
    const action = row.querySelector(".qx-fa-row-download");
    if (!action) return;
    const indicator = row.querySelector(".qx-fa-num-indicator");
    const number = Number(row.dataset.surah);
    const state = status && status.status;
    const total = Math.max(0, Number(status && status.totalBytes) || 0);
    const downloaded = Math.max(0, Number(status && status.bytesDownloaded) || 0);
    const ratio = total > 0 ? Math.max(0, Math.min(1, downloaded / total)) : 0;
    const percent = Math.round(ratio * 100);
    const busy = state === "running" || state === "pending" || state === "paused";
    const mode = state === "complete" ? "complete"
      : busy ? (total > 0 ? "progress" : "wait")
      : (action.dataset.queued === "true" ? "wait" : "idle");

    const color = mode === "complete" ? "#16a34a" : "transparent";
    if (indicator && indicator.dataset.dlColor !== color) {
      indicator.dataset.dlColor = color;
      indicator.style.background = color;
    }
    // Once the real status is visible, the temporary "queued" flag is no longer needed.
    if ((mode === "complete" || busy) && action.dataset.queued !== "false") action.dataset.queued = "false";

    const key = mode === "progress" ? "progress:" + percent : mode;
    if (action.dataset.dlState === key) return;
    const previous = action.dataset.dlState || "";
    action.dataset.dlState = key;

    if (mode === "complete") {
      action.dataset.ready = "true";
      action.disabled = false;
      action.innerHTML = '<span class="ms" data-nosnippet>menu_book</span>';
      action.title = "ডাউনলোড করা অডিও পড়ুন";
      action.setAttribute("aria-label", "সূরা " + bnNumber(number) + " পড়ুন");
    } else if (mode === "progress" || mode === "wait") {
      action.dataset.ready = "false";
      action.disabled = false;   // stays tappable: a second tap cancels
      const arc = action.querySelector(".qx-fa-ring-arc");
      if (mode === "progress" && previous.indexOf("progress:") === 0 && arc) {
        arc.setAttribute("stroke-dashoffset", String(56.55 * (1 - ratio)));   // move the arc only
      } else {
        action.innerHTML = downloadRing(ratio, mode === "wait");
      }
      action.title = (mode === "progress" ? "ডাউনলোড হচ্ছে · " + percent + "%" : "ডাউনলোড শুরু হয়েছে") + " · বাতিল করতে চাপুন";
      action.setAttribute("aria-label", "সূরা " + bnNumber(number) + " ডাউনলোড বাতিল করুন");
    } else {
      // The phone's download manager reports failure only through the status.
      if (state === "failed" && previous && previous !== "idle" && typeof window.showToast === "function") {
        window.showToast("সূরা " + bnNumber(number) + " ডাউনলোড ব্যর্থ, আবার চেষ্টা করুন");
      }
      action.dataset.ready = "false";
      action.disabled = false;
      action.innerHTML = '<span class="ms qxi" data-i="download" aria-hidden="true" data-nosnippet></span>';
      action.title = "এই সূরার অডিও ডাউনলোড করুন";
      action.setAttribute("aria-label", "সূরা " + bnNumber(number) + " ডাউনলোড করুন");
    }
  }

  function renderListPage(){
    const page=document.querySelector(".qx-full-audio-page");
    if(!page)return;
    const backToPlayer=function(){const old=window.qxRestoringBack;window.qxRestoringBack=true;try{renderPage(selectedSurah);}finally{window.qxRestoringBack=old||false;}return true;};
    if(!window.qxRestoringBack && pageMode!=="list" && window.qxNav) qxNav.pushSubPage(backToPlayer,"full-audio:list");
    pageMode="list";
    page.classList.add("qx-fa-listing");
    if(window.qxNav) qxNav.subBack=backToPlayer;
    page.innerHTML = `
      <header class="qx-fa-topbar">
        <button type="button" class="qx-fa-back" id="qxFaListBack" aria-label="প্লেয়ারে ফিরে যান"><span class="ms" data-nosnippet>chevron_left</span></button>
        <div class="qx-fa-brand"><strong>বাংলা কুরআন</strong><small>সূরার নাম, অর্থ ও আয়াত সূচি</small></div>
        <span class="qx-fa-headphones ms" aria-hidden="true">headphones</span>
      </header>
      <div class="qx-fa-list-head"><h3>সূরার তালিকা <span id="qxFaCount">১১৪টি</span></h3><label class="qx-fa-search"><span class="ms" data-nosnippet>search</span><input id="qxFaSearch" type="search" placeholder="সূরা খুঁজুন…" autocomplete="off"></label></div>
      <div class="qx-fa-list" id="qxFaList"></div>`;
    renderSide(page);
    renderBar(page);
    const list = page.querySelector("#qxFaList");
    const search = page.querySelector("#qxFaSearch");
    let audioStatusRefreshBusy = false;
    const progressRing = downloadRing;
    const refreshSurahDownloadProgress = async () => {
      if (audioStatusRefreshBusy || !window.qxSurahAudioDownloads || typeof window.qxSurahAudioDownloads.getAll !== "function") return;
      audioStatusRefreshBusy = true;
      try {
        const statuses = await window.qxSurahAudioDownloads.getAll();
        const byNumber = new Map((Array.isArray(statuses) ? statuses : []).map(item => [Number(item.number), item]));
        list.querySelectorAll(".qx-fa-row[data-surah]").forEach(row => {
          applyDownloadState(row, byNumber.get(Number(row.dataset.surah)));
        });
      } catch (error) {
        console.warn("[Quranix] Surah audio progress refresh failed", error);
      } finally {
        audioStatusRefreshBusy = false;
      }
    };
    const renderList = () => {
      const query = search.value.trim().toLowerCase();
      list.innerHTML = "";
      const normalizeSearch = value => String(value == null ? "" : value)
        .toLowerCase()
        .replace(/[০-৯]/g, d => String("০১২৩৪৫৬৭৮৯".indexOf(d)))
        .replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
        .normalize("NFC");
      const normalizedQuery = normalizeSearch(query);
      const rows = getSurahList().filter(s => {
        const meta = window.SURAH_META && window.SURAH_META.find(item => Number(item.n) === Number(s.number));
        const searchable = [s.number, s.englishName, s.englishNameTranslation, s.name, meta && meta.bn]
          .map(normalizeSearch);
        return !normalizedQuery || searchable.some(value => value.includes(normalizedQuery));
      });
      page.querySelector("#qxFaCount").textContent = bnNumber(rows.length) + "টি";
      rows.forEach(s => {
        const row = document.createElement("div"); row.className = "qx-fa-row"; row.dataset.surah = String(s.number);
        row.setAttribute("role", "button"); row.setAttribute("tabindex", "0");
        row.setAttribute("aria-label", "সূরা " + bnNumber(s.number) + " এর প্লেয়ার খুলুন");
        const info = document.createElement("div"); info.className = "qx-fa-row-info";
        const numIndicator = document.createElement("span");
        numIndicator.className = "qx-fa-num-indicator";
        numIndicator.style.cssText = "width:3px;height:31px;flex:0 0 3px;border-radius:3px;background:transparent;";
        const num = document.createElement("span"); num.className = "qx-fa-num"; num.textContent = bnNumber(s.number);
        const names = document.createElement("span"); names.className = "qx-fa-names";
        const surahMeta = window.SURAH_META && window.SURAH_META.find(item => Number(item.n) === Number(s.number));
        const primary = document.createElement("strong"); primary.textContent = surahMeta ? surahMeta.bn : (s.englishNameTranslation || ("সূরা " + bnNumber(s.number)));
        const secondary = document.createElement("small"); secondary.textContent = (s.englishName || "") + " · " + bnNumber(s.numberOfAyahs || (surahMeta && surahMeta.ayahs) || 0) + " আয়াত";
        names.append(primary, secondary); info.append(numIndicator, num, names);
        const actions = document.createElement("div"); actions.className = "qx-fa-row-actions";
        const action = document.createElement("button");
        action.type = "button";
        action.className = "qx-fa-row-read qx-fa-row-download";
        action.dataset.ready = "false";
        action.innerHTML = '<span class="ms qxi" data-i="download" aria-hidden="true" data-nosnippet></span>';
        action.title = "এই সূরার অডিও ডাউনলোড করুন";
        action.setAttribute("aria-label", "সূরা " + bnNumber(s.number) + " ডাউনলোড করুন");
        action.addEventListener("click", async event => {
          event.stopPropagation();
          if (action.dataset.ready === "true") {
            window.qxFullAudioPageOpen = false;
            if (typeof openSurah === "function") openSurah(s.number);
            const audioState = typeof window.qxGetFullSurahAudioState === "function" ? window.qxGetFullSurahAudioState() : null;
            if (audioState && audioState.number && typeof window.qxShowSharedAudioFloat === "function") window.qxShowSharedAudioFloat("full");
            return;
          }
          if (!window.qxSurahAudioDownloads || action.disabled) return;
          const current = action.dataset.dlState || "";
          if (current === "wait" || current.indexOf("progress:") === 0) {
            action.dataset.queued = "false";
            try {
              await window.qxSurahAudioDownloads.remove(s.number);
              await refreshSurahDownloadProgress();
              if (typeof window.showToast === "function") window.showToast("ডাউনলোড বাতিল হয়েছে");
            } catch (error) {
              if (typeof window.showToast === "function") window.showToast("ডাউনলোড বাতিল করা যায়নি");
            }
            return;
          }
          action.disabled = true;
          action.dataset.queued = "true";
          action.dataset.dlState = "wait";
          action.innerHTML = progressRing(0, true);
          try {
            if (!navigator.onLine) throw new Error("ডাউনলোড করতে ইন্টারনেট সংযোগ প্রয়োজন");
            if (typeof window.qxNetworkAllowed === "function") {
              // The Download Manager applies the Wi-Fi / mobile data / ask-every-time setting and shows its own messages.
              const files = await window.qxSurahAudioDownloads.manifest();
              const file = files.find(item => Number(item.number) === Number(s.number));
              if (!(await window.qxNetworkAllowed({ bytes: file && file.bytes }))) { const handled = new Error(""); handled.qxHandled = true; throw handled; }
            } else {
              let downloadSettings = {};
              try { downloadSettings = JSON.parse(localStorage.getItem("quranix_dm_settings") || "{}"); } catch(e) {}
              if (!downloadSettings.mobileData) {
                let connectionKind = "unknown";
                const cap = window.Capacitor;
                const nativePlugin = cap && typeof cap.isPluginAvailable === "function" &&
                  cap.isPluginAvailable("QuranixAudioDownloads") && cap.Plugins && cap.Plugins.QuranixAudioDownloads;
                if (nativePlugin && typeof nativePlugin.getNetworkStatus === "function") {
                  const network = await nativePlugin.getNetworkStatus();
                  connectionKind = network && network.connected
                    ? (network.type === "wifi" || network.type === "ethernet" ? "wifi" : network.type === "cellular" ? "cellular" : "unknown")
                    : "none";
                } else {
                  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
                  connectionKind = connection && (connection.type === "wifi" || connection.type === "ethernet")
                    ? "wifi" : connection && connection.type === "cellular" ? "cellular" : "unknown";
                }
                if (connectionKind === "cellular") throw new Error("ডাউনলোডের জন্য Wi-Fi লাগবে। ডাউনলোড সেটিংসে মোবাইল ডেটা চালু করুন");
                if (connectionKind === "none") throw new Error("ইন্টারনেট সংযোগ নেই");
                // Unknown network types are allowed; only detected cellular data is restricted.
              }
            }
            const manifest = await window.qxSurahAudioDownloads.manifest();
            const audioFile = manifest.find(item => Number(item.number) === Number(s.number));
            if (!audioFile) throw new Error("এই সূরার অডিও ফাইল পাওয়া যায়নি");
            await window.qxSurahAudioDownloads.download(s.number, audioFile.file);
            if (window.qxRefreshSurahAudioBadges) await window.qxRefreshSurahAudioBadges();
          } catch (error) {
            action.dataset.queued = "false";
            delete action.dataset.dlState;
            action.disabled = false;
            action.innerHTML = '<span class="ms qxi" data-i="download" aria-hidden="true" data-nosnippet></span>';
            if (error && error.qxHandled) { /* message already shown by the Download Manager */ }
            else if (typeof window.showToast === "function") window.showToast(error.message || "ডাউনলোড শুরু করা যায়নি");
            else console.warn("[Quranix] Surah audio download failed", error);
          }
        });
        const play = document.createElement("button"); play.type = "button"; play.className = "qx-surah-audio-btn qx-fa-row-play"; play.dataset.surah = String(s.number); play.innerHTML = '<span class="ms" data-nosnippet>play_arrow</span>'; play.title = "সম্পূর্ণ সূরা শুনুন"; play.setAttribute("aria-label", "সূরা " + bnNumber(s.number) + " চালান");
        play.addEventListener("click", () => {
          selectedSurah = s.number;
          if (window.qxToggleFullSurahAudio) window.qxToggleFullSurahAudio(s.number);
        });
        const openAndPlay = () => {
          renderPage(s.number);
          const st = window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState() : null;
          const alreadyPlaying = !!(st && st.number === s.number && st.playing);
          if (!alreadyPlaying && window.qxToggleFullSurahAudio) window.qxToggleFullSurahAudio(s.number, true);
        };
        row.addEventListener("click", event => {
          if (event.target && event.target.closest && event.target.closest("button")) return;
          openAndPlay();
        });
        row.addEventListener("keydown", event => {
          if (event.target !== row) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openAndPlay();
          }
        });
        actions.append(action, play);
        row.append(info, actions); list.appendChild(row);
      });
      if (!rows.length) { const empty = document.createElement("p"); empty.className = "qx-fa-empty"; empty.textContent = "কোনো সূরা পাওয়া যায়নি।"; list.appendChild(empty); }
      refreshSurahDownloadProgress();
      if (window.qxRefreshSurahAudioBadges) window.qxRefreshSurahAudioBadges();
      if (window.qxSyncFullSurahAudioButtons) window.qxSyncFullSurahAudioButtons();
    };
    search.addEventListener("input",()=>{renderList();if(window.qxNav)qxNav.commitCurrentPageState();});
    search.addEventListener("search",renderList);
    search.addEventListener("keyup",renderList);
    page.querySelector("#qxFaListBack").addEventListener("click",()=>{if(window.qxHandleBackAction)window.qxHandleBackAction();else renderPage(selectedSurah);});
    let scrollCommitQueued=false;
    list.addEventListener("scroll",()=>{
      if(scrollCommitQueued)return;
      scrollCommitQueued=true;
      requestAnimationFrame(()=>{scrollCommitQueued=false;if(window.qxNav)qxNav.commitCurrentPageState();});
    },{passive:true});
    renderList();
    if (downloadStatusTimer) window.clearInterval(downloadStatusTimer);
    downloadStatusTimer = window.setInterval(function(){
      if (!document.querySelector(".qx-full-audio-page .qx-fa-list")) {
        window.clearInterval(downloadStatusTimer);
        downloadStatusTimer = null;
        return;
      }
      if (document.hidden) return;
      refreshSurahDownloadProgress();
    }, 800);
    if(window.qxNav) qxNav.commitCurrentPageState();
  }
  const HERO_ICONS = ["quran", "learn", "hadith", "asma", "kalima", "dua"];
  function updatePlayer(){
    const page = document.querySelector(".qx-full-audio-page");
    if (!page || !window.qxGetFullSurahAudioState) return;
    const state = window.qxGetFullSurahAudioState();
    // Follow the player when it moves to another surah by itself (auto next).
    if (state.number && state.number !== playingSurah) selectedSurah = state.number;
    playingSurah = state.number;
    const displayNumber = selectedSurah || state.number;
    const s = displayNumber ? getSurah(displayNumber) : null;
    if (pageMode === "player") {
      renderAyahs(page, displayNumber);
      const heroIcon = page.querySelector(".qx-fa-hero-art .ms.qi");
      if (heroIcon) { const nextIcon = displayNumber ? HERO_ICONS[Number(displayNumber) % HERO_ICONS.length] : HERO_ICONS[0]; if (heroIcon.getAttribute("data-i") !== nextIcon) heroIcon.setAttribute("data-i", nextIcon); }
      page.querySelector("#qxFaPlay .ms").textContent = state.playing ? "pause" : "play_arrow";
      page.querySelector("#qxFaPlay").classList.toggle("loading", !!state.loading);
      const progress = state.duration ? Math.max(0, Math.min(100, state.currentTime / state.duration * 100)) : 0;
      page.querySelector("#qxFaSeek").value = state.duration ? Math.round(progress * 10) : 0;
      page.querySelector("#qxFaProgressFill").style.width = progress + "%";
      const timeNow = formatTime(state.currentTime), timeEnd = formatTime(state.duration);
      ["#qxFaCurrentTime", "#qxFaCurrentTime2"].forEach(sel => { const el = page.querySelector(sel); if (el) el.textContent = timeNow; });
      ["#qxFaDuration", "#qxFaDuration2"].forEach(sel => { const el = page.querySelector(sel); if (el) el.textContent = timeEnd; });
      const barEl = page.querySelector("#qxFaProgress"), fillLabels = page.querySelector("#qxFaFillLabels");
      if (barEl && fillLabels) fillLabels.style.width = barEl.clientWidth + "px";
      const opts = window.qxGetFullSurahOptions ? window.qxGetFullSurahOptions() : null;
      if (opts) {
        const repeatBtn = page.querySelector("#qxFaRepeat"), sleepBtn = page.querySelector("#qxFaSleep"), sleepLabel = page.querySelector("#qxFaSleepLabel");
        if (repeatBtn) { repeatBtn.classList.toggle("on", !!opts.repeat); repeatBtn.setAttribute("aria-pressed", opts.repeat ? "true" : "false"); }
        if (sleepBtn) sleepBtn.classList.toggle("on", !!opts.sleepActive);
        if (sleepLabel) sleepLabel.textContent = opts.sleepAtEnd ? "শেষ" : (opts.sleepEndsAt ? bnNumber(Math.max(1, Math.ceil((opts.sleepEndsAt - Date.now()) / 60000))) + "মি" : "");
      }
      const currentName = page.querySelector("#qxFaCurrentName");
      const currentMeta = page.querySelector("#qxFaCurrentMeta");
      const currentPlay = page.querySelector("#qxFaCurrentPlay");
      const selectedMeta = displayNumber && window.SURAH_META ? window.SURAH_META.find(item => Number(item.n) === Number(displayNumber)) : null;
      if (currentName) currentName.textContent = s ? (bnNumber(s.number) + ". " + (selectedMeta ? selectedMeta.bn : (s.englishNameTranslation || "সূরা " + bnNumber(s.number)))) : "কোনো সূরা নির্বাচন করা হয়নি";
      if (currentMeta) currentMeta.textContent = s ? (bnNumber(s.numberOfAyahs || 0) + " আয়াত") : "সূরা নির্বাচন করুন";
      if (currentPlay) {
        currentPlay.dataset.surah = String(displayNumber || 0);
        const currentIcon = currentPlay.querySelector(".ms");
        if (currentIcon) currentIcon.textContent = state.playing ? "pause" : "play_arrow";
      }
    }
    page.querySelectorAll(".qx-fa-row").forEach(row => row.classList.toggle("current", Number(row.dataset.surah) === state.number));
    updateBar(page);
    renderSide(page);
    page.querySelectorAll(".qx-fa-side-item").forEach(item => item.classList.toggle("current", Number(item.dataset.sideSurah) === state.number));
  }
  window.qxUpdateFullSurahAudioPage = updatePlayer;
  window.qxRefreshSurahAudioBadges = async function(statuses){
    if (!window.qxSurahAudioDownloads) return;
    try {
      statuses = Array.isArray(statuses) ? statuses : await window.qxSurahAudioDownloads.getAll();
      const statusByNumber = new Map(statuses.map(item => [Number(item.number), item]));
      document.querySelectorAll(".qx-fa-row").forEach(row => {
        applyDownloadState(row, statusByNumber.get(Number(row.dataset.surah)));
      });
    } catch(e) {}
  };
  window.qxOpenFullSurahAudioPage=renderPage;
  window.qxGetFullAudioPageState=function(){
    const page=document.querySelector(".qx-full-audio-page");
    const list=page&&page.querySelector(".qx-fa-list");
    const search=page&&page.querySelector("#qxFaSearch");
    return {selectedSurah:selectedSurah||0,pageMode:pageMode,search:search?search.value:"",listScrollTop:list?list.scrollTop:0};
  };
  window.qxRestoreFullAudioPageState=function(state){
    state=state||{};
    selectedSurah=Number(state.selectedSurah)||0;
    renderPage(selectedSurah);
    if(state.pageMode==="list"){
      renderListPage();
      const page=document.querySelector(".qx-full-audio-page");
      const search=page&&page.querySelector("#qxFaSearch");
      if(search && state.search){search.value=state.search;search.dispatchEvent(new Event("input",{bubbles:true}));}
      const list=page&&page.querySelector(".qx-fa-list");
      if(list) list.scrollTop=Math.max(0,Number(state.listScrollTop)||0);
      if(window.qxNav) qxNav.commitCurrentPageState();
    }
  };
})();
// [FULL-SURAH-AUDIO-PAGE] end
// [FULL-SURAH-AUDIO-PLAYER] start
(function(){
  "use strict";

  const CACHE_NAME = "quranix-full-surah-audio-v1";
  const audio = new Audio();
  const SPEEDS = [1, 1.25, 1.5, 0.75];
  let speed = 1;
  try { const saved = Number(localStorage.getItem("qx_fa_speed")); if (SPEEDS.includes(saved)) speed = saved; } catch(e) {}
  function applySpeed(){
    audio.defaultPlaybackRate = speed;   // Keeps the speed when the next surah is loaded.
    audio.playbackRate = speed;
    const button = document.getElementById("qxFaSpeed");
    if (button) button.textContent = String(speed).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]) + "×";
  }
  function cycleSpeed(){
    speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    try { localStorage.setItem("qx_fa_speed", String(speed)); } catch(e) {}
    applySpeed();
  }
  window.qxApplyFullSurahSpeed = applySpeed;
  window.qxGetFullSurahSpeed = () => speed;
  window.qxCycleFullSurahSpeed = cycleSpeed;
  applySpeed();
  window.qxFullSurahSleep = {
    start: minutes => applySleep(minutes),
    stopAtEnd: () => applySleep("end"),
    off: () => applySleep(0),
    info: () => ({ minutes: sleepEndsAt ? Math.max(1, Math.ceil((sleepEndsAt - Date.now()) / 60000)) : 0, surahEnd: sleepAtEnd })
  };
  audio.preload = "auto";
  let currentSurah = 0;
  let objectUrl = null;
  let requestToken = 0;
  let cacheFallbackTried = false;
  let loading = false; // The time after Play is pressed and before audio really starts

  // Per-surah resume position (seconds) and the surah that was playing before a refresh.
  const POS_KEY = "qx_fa_pos", LAST_KEY = "qx_fa_last";
  let loadedSurah = 0, pendingSeek = 0, holdUntil = 0, lastSavedAt = 0, unloading = false;
  function readJson(key){ try { return JSON.parse(localStorage.getItem(key) || "null"); } catch(e) { return null; } }
  function writeJson(key, value){ try { localStorage.setItem(key, JSON.stringify(value)); } catch(e) {} }
  function savedPos(number){ return Number((readJson(POS_KEY) || {})[number]) || 0; }
  function setPos(number, seconds){
    const all = readJson(POS_KEY) || {};
    if (seconds > 0) all[number] = Math.floor(seconds); else delete all[number];
    writeJson(POS_KEY, all);
  }
  function savePosition(){
    if (!loadedSurah || pendingSeek || audio.ended) return;
    const t = audio.currentTime || 0;
    // Started from the beginning: keep the older position until playback passes it.
    if (t < 1 || t < holdUntil) return;
    holdUntil = 0;
    setPos(loadedSurah, t);
  }
  function savePlaybackSession(){
    writeJson(LAST_KEY, currentSurah ? { n: currentSurah, playing: !audio.paused && !audio.ended } : null);
  }
  function restart(){ holdUntil = 0; pendingSeek = 0; try { audio.currentTime = 0; } catch(e) {} }
  // First press goes to the start of this surah, pressing again goes to the previous one.
  function backward(){
    if (!currentSurah) return;
    if ((audio.currentTime || 0) > 3 || currentSurah === 1) restart();
    else startSurah(currentSurah - 1);
  }
  window.qxFullSurahBackward = backward;
  window.addEventListener("pagehide", function(){
    unloading = true;
    savePosition();
    savePlaybackSession();
  });
  window.addEventListener("pageshow", function(){ unloading = false; });

  function surahName(number){
    const meta = Array.isArray(window.SURAH_META) ? window.SURAH_META.find(item => Number(item.n) === Number(number)) : null;
    return meta ? (meta.bn || meta.name || ("সূরা " + number)) : ("সূরা " + number);
  }
  function updateFullSurahMediaMetadata(){
    if(!('mediaSession' in navigator) || !currentSurah || !('MediaMetadata' in window)) return;
    try{
      navigator.mediaSession.metadata = new MediaMetadata({
        title: surahName(currentSurah),
        artist: 'Quranix',
        album: 'আল-কুরআন · পূর্ণ সূরা অডিও'
      });
      navigator.mediaSession.playbackState = audio.paused ? 'paused' : 'playing';
    }catch(e){}
  }
  function activateFullSurahMediaSession(){
    if(!('mediaSession' in navigator)) return;
    const session = navigator.mediaSession;
    const action = (name, handler) => { try{ session.setActionHandler(name, handler); }catch(e){} };
    updateFullSurahMediaMetadata();
    action('play', function(){ audio.play().catch(function(){}); });
    action('pause', function(){ audio.pause(); });
    action('previoustrack', backward);
    action('nexttrack', function(){ if(currentSurah >= 1 && currentSurah < 114) startSurah(currentSurah + 1); });
    action('seekto', function(details){
      try{
        if(details.fastSeek && 'fastSeek' in audio) audio.fastSeek(details.seekTime);
        else audio.currentTime = details.seekTime;
      }catch(e){}
    });
    action('seekbackward', function(details){ try{ audio.currentTime = Math.max(0, audio.currentTime - (details.seekOffset || 10)); }catch(e){} });
    action('seekforward', function(details){ try{ audio.currentTime = Math.min(audio.duration || Infinity, audio.currentTime + (details.seekOffset || 10)); }catch(e){} });
  }
  function updateFullSurahPosition(){
    if(!('mediaSession' in navigator) || !navigator.mediaSession.setPositionState) return;
    if(!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    try{
      navigator.mediaSession.setPositionState({
        duration: audio.duration,
        playbackRate: audio.playbackRate || 1,
        position: Math.min(audio.currentTime || 0, audio.duration)
      });
    }catch(e){}
  }

  // Surah repeat and sleep timer
  let repeatOne = false;
  try { repeatOne = localStorage.getItem("qx_fa_repeat") === "1"; } catch(e) {}
  const SLEEP_CYCLE = [0, 15, 30, 60, "end"];
  let sleepMode = 0, sleepTimer = null, sleepEndsAt = 0, sleepAtEnd = false;
  const bnDigits = v => String(v).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[Number(d)]);
  function notify(msg){ if (typeof showToast === "function") showToast(msg); }
  function clearSleep(){
    if (sleepTimer) clearTimeout(sleepTimer);
    sleepTimer = null; sleepEndsAt = 0; sleepAtEnd = false; sleepMode = 0;
  }
  function fireSleep(){
    try { audio.pause(); } catch(e) {}
    clearSleep();
    notify("স্লিপ টাইমার: অডিও বন্ধ হয়েছে");
    syncButtons();
  }
  function applySleep(mode){
    clearSleep();
    sleepMode = mode;
    if (mode === "end") {
      sleepAtEnd = true;
      notify("স্লিপ টাইমার: সূরা শেষ হলে বন্ধ হবে");
    } else if (mode > 0) {
      sleepEndsAt = Date.now() + mode * 60000;
      sleepTimer = setTimeout(fireSleep, mode * 60000);
      notify("স্লিপ টাইমার: " + bnDigits(mode) + " মিনিট");
    } else {
      notify("স্লিপ টাইমার বন্ধ");
    }
    syncButtons();
  }

  // Same URL the download manager uses (separate audio repository).
  function audioUrl(file){
    return window.qxSurahAudioDownloads.urlFor(file);
  }

  function releaseObjectUrl(){
    if (objectUrl) {
      try { URL.revokeObjectURL(objectUrl); } catch(e) {}
      objectUrl = null;
    }
  }

  function syncButtons(){
    const isPlaying = (!audio.paused && !audio.ended) || loading;
    const audioPage = document.querySelector('.qx-full-audio-page');
    if(audioPage) audioPage.classList.toggle('playing', currentSurah > 0 && isPlaying);
    if(mini && (!currentSurah || document.querySelector('.qx-full-audio-page'))) mini.hidden = true;
    if(mini && !mini.hidden){ window.qxHideSharedAudioFloat("full"); refreshMini(); }
    else if(currentSurah > 0 && typeof window.qxShowSharedAudioFloat === "function") window.qxShowSharedAudioFloat("full");
    else if(typeof window.qxHideSharedAudioFloat === "function") window.qxHideSharedAudioFloat("full");
    document.querySelectorAll(".qx-surah-audio-btn").forEach(button => {
      const isCurrent = Number(button.dataset.surah) === currentSurah;
      const showPause = isCurrent && isPlaying;
      button.classList.toggle("loading", isCurrent && loading);
      const icon = button.querySelector(".ms");
      if (icon) icon.textContent = showPause ? "pause" : "play_arrow";
      button.classList.toggle("on", isCurrent && (isPlaying || !!audio.src));
      button.title = showPause ? "পূর্ণ সূরা বিরতি দিন" : "সম্পূর্ণ সূরা শুনুন";
      button.setAttribute("aria-label", button.title);
    });
    if (typeof window.qxUpdateFullSurahAudioPage === "function") window.qxUpdateFullSurahAudioPage();
  }

  async function playFromCache(url, token){
    if (!window.caches || token !== requestToken) return false;
    try {
      const cache = await caches.open(CACHE_NAME);
      const response = await cache.match(url);
      if (!response || token !== requestToken) return false;
      const blob = await response.blob();
      if (token !== requestToken) return false;
      releaseObjectUrl();
      objectUrl = URL.createObjectURL(blob);
      audio.src = objectUrl;
      audio.load();
      await audio.play();
      return true;
    } catch(e) {
      return false;
    }
  }

  async function fallbackToCachedAudio(number, token){
    if (cacheFallbackTried || token !== requestToken) return false;
    cacheFallbackTried = true;
    try {
      const rows = await window.qxSurahAudioDownloads.manifest();
      if (token !== requestToken) return false;
      const item = rows.find(row => row.number === number);
      if (item && await playFromCache(audioUrl(item.file), token)) return true;
    } catch(e) {}
    if (token === requestToken) {
      currentSurah = 0;
      loading = false;
      syncButtons();
      if (typeof showToast === "function") {
        showToast("অডিও ফাইল লোড হয়নি।\nইন্টারনেট সংযোগ পরীক্ষা করুন।");
      }
    }
    return false;
  }

  async function startSurah(number, resume){
    savePosition();
    loadedSurah = 0;
    const token = ++requestToken;
    currentSurah = number;
    cacheFallbackTried = false;
    loading = true;   // The button icon changes immediately, without waiting for the network
    activateFullSurahMediaSession();
    syncButtons();

    try {
      const rows = await window.qxSurahAudioDownloads.manifest();
      if (token !== requestToken) return;
      const item = rows.find(row => row.number === number);
      if (!item) throw new Error("Surah audio not found in manifest");

      audio.pause();
      releaseObjectUrl();
      const url = audioUrl(item.file);
      const localSource = window.qxSurahAudioDownloads
        ? await window.qxSurahAudioDownloads.getSource(number, item.file).catch(() => null)
        : null;
      if (token !== requestToken) return;
      if (localSource && localSource.indexOf("blob:") === 0) objectUrl = localSource;
      clearInterval(audio._qxFadeTimer);
      if (fadeVolume !== null) {
        const target = fadeVolume;
        audio.volume = 0;
        audio.addEventListener("playing", () => { window.qxFade(audio, target); }, { once: true });
        fadeVolume = null;
      }
      audio.src = localSource || url;   // Downloaded local copy first; otherwise stream online.
      loadedSurah = number;
      pendingSeek = resume ? savedPos(number) : 0;
      holdUntil = resume ? 0 : savedPos(number);

      const playRequest = audio.play();
      if (playRequest && typeof playRequest.catch === "function") {
        playRequest.catch(error => {
          if (token !== requestToken) return;
          if (error && error.name === "NotAllowedError") {
            loading = false;
            if (typeof showToast === "function") showToast("অডিও চালাতে আবার সূরার Play বাটনে চাপুন।");
            syncButtons();
            return;
          }
          if (localSource) {
            releaseObjectUrl();
            audio.src = url;
            const onlinePlay = audio.play();
            if (onlinePlay && typeof onlinePlay.catch === "function") {
              onlinePlay.catch(() => fallbackToCachedAudio(number, token));
            }
            return;
          }
          fallbackToCachedAudio(number, token);
        });
      }
      syncButtons();
    } catch(error) {
      if (token !== requestToken) return;
      currentSurah = 0;
      loading = false;
      syncButtons();
      if (typeof showToast === "function") {
        showToast(navigator.onLine
          ? "সূরার অডিও চালু করা যায়নি। ফাইলের নাম ও নেটওয়ার্ক পরীক্ষা করুন।"
          : "অফলাইনে চালাতে আগে সূরাটি ডাউনলোড করে রাখতে হবে।");
      }
    }
  }

  let fadeVolume = null;   // set when the next surah should fade in
  let switchToken = 0;
  /* Fade out whatever is playing, then stop the ayah audio. Returns false if a newer tap took over. */
  async function handOver(){
    const token = ++switchToken;
    const volume = fadeVolume !== null ? fadeVolume : audio.volume;
    const ayahWasPlaying = !!window.qxFadeOutAyahAudio && typeof audioObj !== "undefined" && !audioObj.paused;
    const fullWasPlaying = !audio.paused && !audio.ended;
    if (ayahWasPlaying) await window.qxFadeOutAyahAudio();
    else if (fullWasPlaying) await window.qxFade(audio, 0);
    if (token !== switchToken) return false;
    if (typeof window.stopAudio === "function") window.stopAudio();
    if (ayahWasPlaying || fullWasPlaying) { audio.pause(); audio.volume = volume; fadeVolume = volume; }
    return true;
  }
  window.qxFadeOutFullSurah = async function(){
    const volume = audio.volume;
    await window.qxFade(audio, 0);
    audio.pause();
    audio.volume = volume;
  };

  window.qxPlayFullSurahFromStart = async function(number){
    number = Number(number);
    if (!Number.isInteger(number) || number < 1 || number > 114) return;
    if (!(await handOver())) return;
    await startSurah(number, false);
  };

  window.qxToggleFullSurahAudio = async function(number, resume){
    number = Number(number);
    if (!Number.isInteger(number) || number < 1 || number > 114) return;

    if (currentSurah === number && audio.src) {
      if (audio.paused) {
        try { await audio.play(); } catch(e) {
          const rows = await window.qxSurahAudioDownloads.manifest().catch(() => []);
          const item = rows.find(row => row.number === number);
          if (item) await playFromCache(audioUrl(item.file), requestToken);
        }
      } else {
        loading = false;
        audio.pause();
      }
      syncButtons();
      return;
    }

    // Ayah audio and full-surah audio must not play at the same time.
    if (!(await handOver())) return;
    await startSurah(number, resume);
  };

  window.qxStopFullSurahAudio = function(){
    // A "stop after this surah" or minutes timer belongs to this playback; it must not stay armed for the next one.
    if (currentSurah > 0 || loading) clearSleep();
    savePosition();
    loadedSurah = 0;
    writeJson(LAST_KEY, null);
    ++switchToken;
    ++requestToken;
    currentSurah = 0;
    loading = false;
    try { audio.pause(); } catch(e) {}
    if(mini) mini.hidden = true;
    audio.removeAttribute("src");
    audio.load();
    releaseObjectUrl();
    try{
      if('mediaSession' in navigator){
        navigator.mediaSession.playbackState = 'none';
        navigator.mediaSession.metadata = null;
      }
    }catch(e){}
    syncButtons();
  };

  window.qxToggleFullSurahRepeat = function(){
    repeatOne = !repeatOne;
    try { localStorage.setItem("qx_fa_repeat", repeatOne ? "1" : "0"); } catch(e) {}
    notify(repeatOne ? "এই সূরা বারবার চলবে" : "পুনরাবৃত্তি বন্ধ");
    syncButtons();
  };
  window.qxCycleFullSurahSleep = async function(){
    if (typeof window.qxPromptAsync !== "function") {
      const idx = SLEEP_CYCLE.indexOf(sleepMode);
      applySleep(SLEEP_CYCLE[(idx + 1) % SLEEP_CYCLE.length]);
      return;
    }
    const def = sleepAtEnd ? "শেষ" : (sleepMode > 0 ? String(sleepMode) : "15");
    const value = await window.qxPromptAsync(
      "অডিও বন্ধ হওয়ার সময় বেছে নিন বা লিখুন (১–১৮০ মিনিট)। টাইমার বাতিল করতে ০ দিন।",
      def,
      { title: "স্লিপ টাইমার", suggestions: [
        { v: "15", t: "১৫ মিনিট" }, { v: "30", t: "৩০ মিনিট" }, { v: "45", t: "৪৫ মিনিট" }, { v: "60", t: "৬০ মিনিট" },
        { v: "শেষ", t: "সূরা শেষে" }
      ] }
    );
    if (value === null) return;
    const raw = String(value).trim().replace(/[০-৯]/g, d => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
    if (raw === "শেষ" || raw.toLowerCase() === "end") { applySleep("end"); return; }
    const minutes = /^\d+$/.test(raw) ? parseInt(raw, 10) : NaN;
    if (!Number.isInteger(minutes) || minutes < 0 || minutes > 180) {
      notify("১ থেকে ১৮০ মিনিটের মধ্যে সময় দিন, অথবা ০ লিখুন");
      return;
    }
    applySleep(minutes);
  };
  window.qxGetFullSurahOptions = function(){
    return { repeat: repeatOne, sleepAtEnd: sleepAtEnd, sleepEndsAt: sleepEndsAt, sleepActive: sleepAtEnd || sleepEndsAt > 0 };
  };
  window.qxSyncFullSurahAudioButtons = syncButtons;

  /* Mini player on other pages: the floating button opens it, ∨ returns to the button. */
  let mini = null;
  const bn = v => String(v).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  function buildMini(){
    const b = (act, label, cls, icon) => '<button type="button" data-act="' + act + '" aria-label="' + label + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + (icon ? '{{' + icon + '}}' : '') + '</button>';
    mini = document.createElement('div');
    mini.className = 'qx-sa-mini';
    mini.hidden = true;
    mini.innerHTML = '<div class="audio-progress-top"><input type="range" min="0" max="1000" value="0" aria-label="অডিওর অবস্থান"><div class="audio-progress-fill"></div></div>' +
      '<div class="qx-sa-top"><div class="qx-sa-info"><b></b><small>পূর্ণ সূরা অডিও</small></div><div class="audio-top-actions">' + b('open', 'সূরা প্লেয়ার খুলুন', '', 'keyboard_arrow_up') + b('down', 'ছোট করুন', '', 'keyboard_arrow_down') + '</div></div>' +
      '<div class="qx-sa-ctrls">' + b('repeat', 'সূরা পুনরাবৃত্তি', 'qx-side-btn', 'repeat_one') +
      b('prev', 'আগের সূরা', 'qx-side-btn', 'skip_previous') + b('play', 'চালু বা বিরতি', 'qx-center-btn') + b('next', 'পরের সূরা', 'qx-side-btn', 'skip_next') + b('speed', 'অডিওর গতি', 'qx-side-btn') + '</div>';
    document.body.appendChild(mini);
    mini.querySelector('input').addEventListener('input', e => window.qxSeekFullSurahAudio(e.target.value / 1000));
    mini.addEventListener('click', e => {
      const button = e.target.closest('button');
      if (!button) return;
      const act = button.dataset.act, number = currentSurah;
      if (act === 'down') { mini.hidden = true; syncButtons(); }
      else if (act === 'open') { mini.hidden = true; window.qxOpenFullSurahAudioPage(number); }
      else if (act === 'play') window.qxToggleFullSurahAudio(number);
      else if (act === 'prev' && number > 1) window.qxPlayFullSurahFromStart(number - 1);
      else if (act === 'next' && number < 114) window.qxPlayFullSurahFromStart(number + 1);
      else if (act === 'repeat') window.qxToggleFullSurahRepeat();
      else if (act === 'speed') { cycleSpeed(); refreshMini(); }
    });
    audio.addEventListener('timeupdate', refreshMini);
  }
  function refreshMini(){
    if (!mini || mini.hidden || !currentSurah) return;
    mini.querySelector('b').textContent = bn(currentSurah) + '. ' + surahName(currentSurah);
    const ratio = audio.duration > 0 ? audio.currentTime / audio.duration : 0;
    mini.querySelector('input').value = Math.round(ratio * 1000);
    mini.querySelector('.audio-progress-fill').style.width = (ratio * 100) + '%';
    const playBtn = mini.querySelector('[data-act="play"]');
    const playIcon = (!audio.paused && !audio.ended) || loading ? 'pause' : 'play_arrow';
    if (playBtn.dataset.icon !== playIcon) { playBtn.dataset.icon = playIcon; playBtn.textContent = '{{' + playIcon + '}}'; }
    mini.querySelector('[data-act="repeat"]').classList.toggle('on', repeatOne);
    mini.querySelector('[data-act="speed"]').textContent = bn(speed) + '×';
  }
  window.qxShowSurahMini = function(){
    if (!currentSurah) return;
    if (!mini) buildMini();
    const nav = document.getElementById('nav');
    const box = nav && nav.getBoundingClientRect();
    // Sit above the bottom navigation; the PC sidebar does not take space at the bottom.
    mini.style.bottom = box && box.height && box.height < innerHeight / 2 ? (innerHeight - box.top) + 'px' : '0px';
    mini.hidden = false;
    if (window.qxHideSharedAudioFloat) window.qxHideSharedAudioFloat('full');
    refreshMini();
  };
  const appRoot = document.getElementById('app');
  if (appRoot) {
    let onPage = false;
    new MutationObserver(() => {
      const now = !!appRoot.querySelector('.qx-full-audio-page');
      if (now === onPage) return;
      onPage = now;
      if (currentSurah) syncButtons();
    }).observe(appRoot, { childList: true, subtree: true });
  }
  window.qxSkipFullSurah = function(seconds){ if (Number.isFinite(audio.duration) && audio.duration > 0) audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + seconds)); };
  window.qxGetFullSurahVolume = () => audio.volume;
  window.qxSetFullSurahVolume = value => { audio.volume = Math.max(0, Math.min(1, Number(value) || 0)); };
  window.qxGetFullSurahAudioState = function(){ return { number: currentSurah, playing: (!audio.paused && !audio.ended) || loading, loading: loading, currentTime: Number(audio.currentTime) || 0, duration: Number(audio.duration) || 0 }; };
  window.qxSeekFullSurahAudio = function(ratio){ if (Number.isFinite(audio.duration) && audio.duration > 0) audio.currentTime = Math.max(0, Math.min(1, Number(ratio) || 0)) * audio.duration; };

  audio.addEventListener("timeupdate", function(){
    if (sleepEndsAt && Date.now() >= sleepEndsAt) { fireSleep(); return; }
    updateFullSurahPosition();
    if (Date.now() - lastSavedAt > 2000) { lastSavedAt = Date.now(); savePosition(); savePlaybackSession(); }
    syncButtons();
  });
  audio.addEventListener("loadedmetadata", function(){ if (pendingSeek && pendingSeek < audio.duration - 2) audio.currentTime = pendingSeek; pendingSeek = 0; updateFullSurahMediaMetadata(); updateFullSurahPosition(); });
  audio.addEventListener("durationchange", function(){ updateFullSurahPosition(); syncButtons(); });
  audio.addEventListener("play", function(){
    // Home card shows whichever came last: reading or listening.
    try{ if(currentSurah) localStorage.setItem("qx_last_audio", JSON.stringify({s:currentSurah, full:true, at:Date.now()})); }catch(e){}
    if (currentSurah) writeJson("qx_fa_recent", [currentSurah, ...[].concat(readJson("qx_fa_recent") || []).filter(n => n !== currentSurah)].slice(0, 5));
    savePlaybackSession(); activateFullSurahMediaSession(); syncButtons(); });
  audio.addEventListener("playing", function(){ loading = false; try{ if('mediaSession' in navigator) navigator.mediaSession.playbackState='playing'; }catch(e){} updateFullSurahMediaMetadata(); syncButtons(); });
  audio.addEventListener("pause", function(){ if (!unloading) savePosition(); savePlaybackSession(); try{ if('mediaSession' in navigator && currentSurah) navigator.mediaSession.playbackState='paused'; }catch(e){} syncButtons(); });
  audio.addEventListener("ended", function(){
    if (loadedSurah) { setPos(loadedSurah, 0); holdUntil = 0; }
    if (sleepAtEnd) {
      clearSleep();
      notify("স্লিপ টাইমার: সূরা শেষ, অডিও বন্ধ হয়েছে");
      syncButtons();
      return;
    }
    if (repeatOne && currentSurah >= 1) {
      try { audio.currentTime = 0; const again = audio.play(); if (again && typeof again.catch === "function") again.catch(function(){}); } catch(e) {}
      syncButtons();
      return;
    }
    writeJson(LAST_KEY, null);
    if (currentSurah >= 1 && currentSurah < 114) {
      startSurah(currentSurah + 1);
    } else {
      currentSurah = 0;
      syncButtons();
    }
  });
  audio.addEventListener("error", function(){
    if (!currentSurah) { loading = false; return; }
    if (cacheFallbackTried) { loading = false; syncButtons(); return; }
    try { console.warn("[Quranix full-audio] load error", { surah: currentSurah, src: audio.currentSrc || audio.src, code: audio.error && audio.error.code, message: audio.error && audio.error.message }); } catch(e) {}
    fallbackToCachedAudio(currentSurah, requestToken);
  });

  window.addEventListener("load", function(){
    const last = readJson(LAST_KEY);
    if (!last || !last.playing || !(last.n >= 1 && last.n <= 114)) return;
    startSurah(last.n, true).then(function(){
      if (typeof window.qxShowSharedAudioFloat === "function") window.qxShowSharedAudioFloat("full");
    });
  });

  // Prepare the manifest before the page opens so play starts quickly when the button is pressed.
  window.qxSurahAudioDownloads.manifest().catch(() => {});
})();
// [FULL-SURAH-AUDIO-PLAYER] end