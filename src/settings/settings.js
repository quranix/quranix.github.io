/* ===========================================================================
 * [APP-SETTINGS] start
 * =========================================================================== */

// [APP-PREFS: header wiring, font size, display mode, applyAppPrefs, online/offline toasts] start
backBtn.onclick = () => { qxHandleBackAction(); };
qEl.oninput = renderHome;
function setFs(d){
  fs = Math.min(52, Math.max(20, fs + d));
  document.documentElement.style.setProperty("--qx-fs-ar-base", fs + "px");
  try { localStorage.setItem("fs", fs); } catch(e){}
}

// Display mode: Light / Dark / System
(function(){
  const root = document.documentElement;
  const media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function getMode(){
    const saved = lsGet("theme", "system");
    return saved === "light" || saved === "dark" || saved === "system" ? saved : "system";
  }
  function applyMode(mode, persist){
    const selected = mode === "light" || mode === "dark" || mode === "system" ? mode : "system";
    const resolved = selected === "system" ? (media && media.matches ? "dark" : "light") : selected;
    root.classList.add("theme-switching");
    root.setAttribute("data-theme", resolved);
    if(persist) lsSet("theme", selected);
    if(typeof window.qxSyncThemeColor === "function") window.qxSyncThemeColor();
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
    return selected;
  }
  window.qxGetDisplayMode = getMode;
  window.qxSetDisplayMode = function(mode){ return applyMode(mode, true); };
  if(media){
    const onSystemThemeChange = function(){ if(getMode() === "system") applyMode("system", false); };
    if(typeof media.addEventListener === "function") media.addEventListener("change", onSystemThemeChange);
    else if(typeof media.addListener === "function") media.addListener(onSystemThemeChange);
  }
  applyMode(getMode(), lsGet("theme", null) === null);
})();


// Persisted Theme & language preferences are restored during app startup.
(function qxRestoreThemeAndLanguage(){
  window.qxThemesReady.then(function(themes){
    let saved = lsGet("qx_theme_config", null);
    if(saved && saved.id && (!themes.some(function(theme){ return theme.id===saved.id; }) || window.qxThemeIsExpired(saved.id))) saved = window.qxThemeFallback();
    if(!saved || !saved.id) saved = themes.find(function(theme){ return theme.id === "default"; }) || themes[0];
    if(saved) window.qxThemeApply(saved, true);
    window.qxSyncThemeColor();
  });
  const lang = lsGet("qx_lang","bn");
  document.documentElement.setAttribute("lang",lang === "en" ? "en" : "bn");
})();


// Arabic font options
const AR_FONTS = [
  ['"Scheherazade New","Amiri Quran","Noto Naskh Arabic","Traditional Arabic",serif', "শেহেরজাদে নিউ"],
  ['"NooreHuda","Scheherazade New","Amiri Quran","Noto Naskh Arabic","Traditional Arabic",serif', "নূরানি · নূর-এ-হুদা"],
  ['"Amiri Quran","Noto Naskh Arabic","Traditional Arabic",serif', "আমিরি কুরআন"],
  ['"Noto Naskh Arabic","Traditional Arabic",serif', "নোটো নাসখ"],
  ['system-ui,serif', "ডিফল্ট আরবি"]
];
const BN_FONTS = [
  ['"Hind Siliguri",sans-serif', "হিন্দ শিলিগুড়ি"],
  ['"Tiro Bangla",serif', "টাইরো বাংলা"],
  ['"Noto Serif Bengali",serif', "নোটো সেরিফ বাংলা"],
  ['"Kalpurush",sans-serif', "কালপুরুষ"]
];

let appPrefs = lsGet("appPrefs", {
  arFont: AR_FONTS[0][0],
  bnFont: '"Hind Siliguri",sans-serif',
  bnFs: 16,
  uiSize: "small",
  onboarded: false,
  highContrast: false,
  reducedMotion: false
});

/* After the selected Bengali font, append the other Bengali fonts as fallbacks (Bengali still renders if a font file fails to load) */
function qxFontStack(v){
  v=String(v||'');
  var m=v.match(/,\s*(sans-serif|serif)\s*$/), g=m?m[1]:'sans-serif';
  v=v.replace(/,\s*(sans-serif|serif)\s*$/,'');
  ['"Hind Siliguri"','"Tiro Bangla"','"Noto Serif Bengali"','"Kalpurush"','"Noto Sans Bengali"'].forEach(function(f){ if(v.indexOf(f)<0) v+=','+f; });
  return v+','+g;
}

function applyAppPrefs(){
  document.documentElement.style.setProperty("--qx-font-arabic", AR_FONTS.some(function(f){ return f[0] === appPrefs.arFont; }) ? appPrefs.arFont : AR_FONTS[0][0]);
  document.documentElement.style.setProperty("--qx-font", qxFontStack(appPrefs.bnFont || BN_FONTS[0][0]));
  document.documentElement.style.setProperty("--qx-fs-bn-base", (appPrefs.bnFs || 16) + "px");
  document.documentElement.toggleAttribute("data-hc", !!appPrefs.highContrast);
  var uiSizeNow = (appPrefs.uiSize === "medium" || appPrefs.uiSize === "lite") ? appPrefs.uiSize : "small";
  if (document.documentElement.getAttribute("data-size") !== uiSizeNow) {
    document.documentElement.setAttribute("data-size", uiSizeNow);
    try { window.dispatchEvent(new Event("resize")); } catch(e) {}
  }
  const systemReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.toggleAttribute("data-reduced-motion", !!appPrefs.reducedMotion || !!systemReducedMotion);
}
applyAppPrefs();

// [APP-PREFS: header wiring, font size, display mode, applyAppPrefs, online/offline toasts] end

// Android WebView / Browser Back Button Navigation Handling



// Backup & Restore Utilities




// Onboarding / User Guide Modal
// [MODAL: Help] start
function openHelpModal(isFirstTime){
  const previousFocus = document.activeElement;
  const overlay = document.createElement("div"); overlay.className = "modal-overlay";
  const content = document.createElement("div"); content.className = "modal-content"; content.setAttribute("role", "dialog"); content.setAttribute("aria-modal", "true"); content.setAttribute("aria-labelledby", "helpDialogTitle"); content.tabIndex = -1;

  const header = document.createElement("div"); header.className = "modal-header";
  const h3 = document.createElement("h3"); h3.id = "helpDialogTitle"; h3.textContent = isFirstTime ? "স্বাগতম Quranix-এ" : "ব্যবহার নির্দেশিকা ও সহায়তা";
  header.appendChild(h3);
  const close = document.createElement("button"); close.className = "close-btn"; close.textContent = "{{close}}"; close.setAttribute("aria-label", "বন্ধ করুন");
  close.onclick = () => {
    appPrefs.onboarded = true;
    lsSet("appPrefs", appPrefs);
    overlay.remove();
  };
  header.appendChild(close);
  content.appendChild(header);

  const steps = [
    ["{{i_quran}}", "কুরআন পাঠ", "সূরা বা পারা বেছে আরবি পাঠ ও বাংলা অনুবাদ পড়ুন। আয়াতের মেনু থেকে কপি, শেয়ার, বুকমার্ক, নোট ও তাফসির ব্যবহার করা যায়।"],
    ["{{menu_book}}", "শব্দার্থ, তাজভিদ ও হিফজ", "কুরআন পাঠের কন্ট্রোল থেকে শব্দে-শব্দে অর্থ, তাজভিদের রং ও হিফজ মোড চালু বা বন্ধ করা যায়।"],
    ["{{volume_up}}", "অডিও ও অফলাইন", "আয়াতের অডিও বোতামে চাপ দিলে তেলাওয়াত শুরু হয়; প্লেয়ার থেকে ক্বারী ও প্লেব্যাক পরিবর্তন করা যায়। ডাউনলোড পেজ থেকে অনুবাদ, তাফসির, অডিও ও হাদিসের প্যাকেজ নামিয়ে অফলাইনে ব্যবহার করুন।"],
    ["{{i_hadith}}", "হাদিস", "হোম পেজ থেকে হাদিসের সংকলন পড়ুন। সমর্থিত হাদিসে বুকমার্ক ও মুখস্থের অগ্রগতি রাখা যায়। কিতাব অফলাইনে পড়তে ডাউনলোড ম্যানেজার ব্যবহার করুন।"],
    ["{{i_mosque}}", "নামাজ ও কিবলা", "নামাজ বিভাগে লোকেশন নির্ধারণ করলে ওয়াক্ত ও কিবলা দেখা যায়। ডিভাইস ও ব্রাউজারের অনুমতি থাকলে নামাজের অ্যালার্টও চালু করা যায়।"],
    ["{{tune}}", "সেটিংস", "সেটিংস থেকে থিম, রং, জেসচার ও অ্যানিমেশন পরিবর্তন করুন। ফন্ট, অনুবাদ, তাফসির ও অডিওর পছন্দ আলাদা পেজে ঠিক করে Done চাপুন; Cancel চাপলে পরিবর্তন বাতিল হবে।"],
    ["{{save}}", "ব্যাকআপ ও রিস্টোর", "নোট, বুকমার্ক ও পাঠের অগ্রগতি JSON ফাইলে ব্যাকআপ করা যায়। ডাউনলোড করা অডিও ও কনটেন্ট এই ব্যাকআপে থাকে না; সেগুলো আলাদা অফলাইন স্টোরেজে সংরক্ষিত থাকে।"],
    ["{{volunteer_activism}}", "সহযোগিতা", "ইচ্ছা হলে সহযোগিতা পেজে bKash, Rocket, Nagad ও Upay-এর নম্বর দেখে সহায়তা করতে পারেন। নম্বর কপি করে নিজের অ্যাপ থেকে পাঠাতে হবে; অ্যাপে কোনো পেমেন্ট গেটওয়ে নেই।"]
  ];

  steps.forEach(([icon, t, desc]) => {
    const box = mk("div", "help-step");
    box.style.cssText = "border:0;background:none;box-shadow:none;border-radius:0;padding:0;margin:0 0 22px";
    box.innerHTML = `<div style="display:flex;align-items:center;gap:10px;color:var(--qx-main-color);font-weight:700"><span style="display:inline-flex;align-items:center;justify-content:center;width:24px;flex:none">${icon}</span><span>${t}</span></div><div style="margin-top:8px;line-height:1.8">${desc}</div>`;
    content.appendChild(box);
  });

  const okBtn = mk("button", "btn-accent", isFirstTime ? "শুরু করুন" : "বুঝেছি");
  okBtn.style.cssText = "width:100%;padding:10px;margin-top:6px";
  okBtn.onclick = () => {
    appPrefs.onboarded = true;
    lsSet("appPrefs", appPrefs);
    overlay.remove();
  };
  content.appendChild(okBtn);

  overlay.appendChild(content);
  overlay.onclick = (e) => {
    if (e.target === overlay) {
      appPrefs.onboarded = true;
      lsSet("appPrefs", appPrefs);
      overlay.remove();
    }
  };
  document.body.appendChild(overlay);
}
// [MODAL: Help] end

// [MODAL: Settings] start
// [SETTINGS-POPUP: font / translation / tafsir / audio in a separate popup] start
/* Settings links and More menu open the same dedicated popup (#gridPopupOverlay).
   Keep one renderer for Font, Translation, Tafsir and Audio settings. */
/* Settings section; optionally use native details/summary for collapsible content. */
function qxAccSection(title, ico, subtitle, collapsible) {
  const sec = mk(collapsible ? "details" : "div", "set-sec qx-settings-card");
  const sum = mk(collapsible ? "summary" : "div", "set-title set-title-static");
  if (ico) sum.appendChild(qxSetIco(ico));
  const copy = mk("span", "qx-settings-card-copy");
  copy.appendChild(mk("b", null, title));
  if (subtitle) copy.appendChild(mk("small", null, subtitle));
  sum.appendChild(copy);
  sec.appendChild(sum);
  return sec;
}

/* Colors and themes + display mode: both More > Tools and Settings open this one popup (a single control) */
function qxBuildAppearancePanel(container) {
  // Display mode is independent of decorative color/theme presets.
  const displayModeSec = qxAccSection("Display mode", "brightness_6", "Light, Dark অথবা ডিভাইসের সেটিং অনুসরণ করুন");
  const displayModeOptions = mk("div", "qx-display-mode-options");
  const displayModeButtons = {};
  [["light","Light"],["dark","Dark"],["system","System"]].forEach(([value,label]) => {
    const button = mk("button", "qx-settings-display-mode", label);
    button.type = "button";
    button.setAttribute("aria-pressed", "false");
    button.onclick = () => {
      window.qxSetDisplayMode(value);
      Object.keys(displayModeButtons).forEach(key => {
        const selected = key === value;
        displayModeButtons[key].classList.toggle("on", selected);
        displayModeButtons[key].setAttribute("aria-pressed", selected ? "true" : "false");
      });
    };
    displayModeButtons[value] = button;
    displayModeOptions.appendChild(button);
  });
  displayModeSec.appendChild(displayModeOptions);
  const syncDisplayMode = () => {
    const selected = window.qxGetDisplayMode();
    Object.keys(displayModeButtons).forEach(key => {
      const active = key === selected;
      displayModeButtons[key].classList.toggle("on", active);
      displayModeButtons[key].setAttribute("aria-pressed", active ? "true" : "false");
    });
  };
  syncDisplayMode();
  container.appendChild(displayModeSec);

  // 1B. Theme selection (local presets + theme catalog)
  const themeSec = qxAccSection("রং ও থিম", "palette", "অ্যাপের রং ও থিম বদলান");
  const themeGrid = mk("div", "qx-settings-theme-grid");
  themeSec.appendChild(themeGrid);
  // All themes come from themes.json; only the currently visible themes are shown here.
  const qxThemeApply = (theme, silent) => window.qxThemeApply(theme, silent);
  function qxRenderThemeCard(theme){
    const card = mk("button", "qx-settings-theme-card"); card.type="button"; card.dataset.themeId=theme.id;
    const preview=mk("span","preview");
    const img=theme.preview || theme.illust;
    if(img){ preview.style.backgroundImage="linear-gradient(rgba(255,255,255,.08),rgba(255,255,255,.08)),url('"+(img.startsWith("http")?img:new URL(img.replace(/^\//,""), document.baseURI).href)+"')"; }
    else if(theme.colors && theme.colors["--qx-home-bg"]) preview.style.backgroundColor=theme.colors["--qx-home-bg"];
    card.appendChild(preview); card.appendChild(mk("span","name",theme.name_bn || theme.name));
    card.appendChild(mk("span","qx-theme-check","{{check_circle:f}}"));
    if(theme.season){
      // Shows "New" until the seasonal theme is chosen; it returns next year.
      const seen = lsGet("qx_theme_seen", {}) || {}, key = window.qxThemeSeasonKey(theme.season);
      if(key && seen[theme.id] !== key) card.appendChild(mk("span","qx-theme-new","নতুন"));
    }
    card.onclick=()=>{ qxThemeApply(theme); const nb = card.querySelector(".qx-theme-new"); if(nb) nb.remove(); }; themeGrid.appendChild(card);
  }
  window.qxThemesReady.then(function(themes){
    const available = themes.filter(function(theme){ return window.qxThemeSeasonActive(theme.season); });
    available.forEach(qxRenderThemeCard);
    const selected = lsGet("qx_theme_config", null);
    if(selected && (!themes.some(function(theme){ return theme.id===selected.id; }) || window.qxThemeIsExpired(selected.id))) qxThemeApply(window.qxThemeFallback(), true);
    else if(selected) qxThemeApply(selected, true);
    else {
      const preset = available.find(function(theme){ return theme.id === lsGet("qx_theme","default"); })
        || available.find(function(theme){ return theme.id === "default"; })
        || available[0];
      if(preset) qxThemeApply(preset, true);
    }
  });
  container.appendChild(themeSec);
}

function qxOpenSettingsPopup(kind) {
  const overlay = document.getElementById("gridPopupOverlay"), box = document.getElementById("gridPopupBox");
  if (!overlay || !box) return;
  const dd = document.getElementById("gridDropdown"), gm = document.getElementById("gridMenu");
  if (dd && dd.classList.contains("open") && gm) gm.click();
  const titles = {
    font: "ফন্ট কাস্টমাইজেশন",
    quran: "কুরআন সেটিংস",
    translation: "অনুবাদ পরিবর্তন",
    tafsir: "তাফসির পরিবর্তন",
    audio: "অডিও পরিবর্তন",
    appearance: "রং ও থিম",
    content: "অনুবাদ, তাফসির ও অডিও"
  };
  const draft = {
    uiSize: appPrefs.uiSize || "small",
    fs: Number.isFinite(Number(fs)) ? Number(fs) : 30,
    bnFs: appPrefs.bnFs || 16,
    arFont: appPrefs.arFont || AR_FONTS[0][0],
    bnFont: appPrefs.bnFont || BN_FONTS[0][0],
    edition: currentEdition || "bn.bengali",
    tafsir: (typeof tafsirId !== "undefined" ? tafsirId : 164),
    reciter: currentReciter || "Saood_ash-Shuraym_128kbps"
  };
  const close = function(){ if (typeof window.closeGridPopup === "function") window.closeGridPopup(); else { overlay.classList.remove("open"); box.innerHTML = ""; } };

  function sizeRow(label, getText, onMinus, onPlus, minusText, plusText) {
    // Slider version - converts A-/A+ buttons to slider control
    const row = mk("div", "set-row qx-size-row");
    row.style.cssText = "flex-direction:column;align-items:stretch;gap:10px;padding:12px 0;";
    const top = mk("div", "set-row-top");
    top.style.cssText = "display:flex;justify-content:space-between;align-items:center;width:100%;";
    const lab = mk("span", "set-label", label);
    const val = mk("small", "qx-size-val", getText());
    val.style.cssText = "min-width:64px;text-align:right;font-weight:700;color:var(--qx-main-color);";
    lab.appendChild(val);
    top.appendChild(lab);
    const isArabic = label.includes("আরবি");
    const min = isArabic ? 20 : 13;
    const max = isArabic ? 52 : 24;
    const step = 1;
    const getCurrent = () => isArabic ? draft.fs : draft.bnFs;
    const control = mk("div", "qx-slider-control");
    control.style.cssText = "display:flex;align-items:center;gap:12px;width:100%;";
    const minus = mk("button", "qx-slider-btn", minusText);
    minus.type = "button";
    minus.style.cssText = "width:40px;height:40px;border-radius:50%;border:1px solid var(--qx-border, rgba(127,127,127,.3));background:var(--qx-card-bg);font-weight:800;flex-shrink:0;";
    minus.setAttribute("aria-label", label + " কমান");
    const slider = document.createElement("input");
    slider.type = "range";
    slider.min = String(min);
    slider.max = String(max);
    slider.step = String(step);
    slider.value = String(getCurrent());
    slider.className = "qx-font-slider";
    slider.setAttribute("aria-label", label);
    slider.style.cssText = "flex:1;height:6px;accent-color:var(--qx-main-color);cursor:pointer;";
    const plus = mk("button", "qx-slider-btn", plusText);
    plus.type = "button";
    plus.style.cssText = "width:40px;height:40px;border-radius:50%;border:1px solid var(--qx-border, rgba(127,127,127,.3));background:var(--qx-card-bg);font-weight:800;flex-shrink:0;";
    plus.setAttribute("aria-label", label + " বাড়ান");
    const updateVal = () => { val.textContent = getText(); };
    minus.onclick = () => { onMinus(); slider.value = String(getCurrent()); updateVal(); slider.dispatchEvent(new Event("input", {bubbles:true})); };
    plus.onclick = () => { onPlus(); slider.value = String(getCurrent()); updateVal(); slider.dispatchEvent(new Event("input", {bubbles:true})); };
    slider.oninput = () => {
      const nv = parseInt(slider.value, 10);
      if (isArabic) draft.fs = nv; else draft.bnFs = nv;
      updateVal();
    };
    control.appendChild(minus);
    control.appendChild(slider);
    control.appendChild(plus);
    row.appendChild(top);
    row.appendChild(control);
    return row;
  }
  function choiceField(label, options, isSelected, onChange) {
    const row = mk("div", "set-row set-choice-row");
    row.appendChild(mk("span", "set-label", label));
    const control = mk("span", "set-choice-control");
    const sel = document.createElement("select");
    sel.className = "set-choice-select";
    sel.setAttribute("aria-label", label);
    options.forEach(([val, lbl]) => {
      const o = document.createElement("option"); o.value = val; o.textContent = lbl;
      if (isSelected(val)) o.selected = true;
      sel.appendChild(o);
    });
    sel.onchange = () => onChange(sel.value);
    control.appendChild(sel);
    control.appendChild(mk("span", "ms", "chevron_right"));
    row.appendChild(control);
    return row;
  }

  box.innerHTML = "";
  box.classList.remove("wide", "wide-fixed");
  const header = mk("div", "pp-header");
  header.appendChild(mk("h3", null, titles[kind] || titles.content));
  const x = mk("button", "pp-close", "{{close}}"); x.type = "button"; x.setAttribute("aria-label", "বন্ধ করুন");
  header.appendChild(x);
  box.appendChild(header);

  const body = mk("div", "settings-body");
  const section = mk("div", "set-sec qx-settings-page-section");
  if (kind === "appearance") {
    qxBuildAppearancePanel(section);
    body.appendChild(section);
    const appearanceActions = mk("div", "qx-settings-page-actions");
    const appearanceClose = mk("button", "switch-btn on", "বন্ধ করুন"); appearanceClose.type = "button"; appearanceClose.onclick = close;
    appearanceActions.appendChild(appearanceClose);
    body.appendChild(appearanceActions);
    box.appendChild(body);
    overlay.classList.add("open");
    return;
  }
  if (kind === "quran") {
    const tafsirPage = !!document.querySelector("#app .qx-tfp");
    if (tafsirPage) {
      const fontLinks = mk("div", "qx-settings-links");
      const fontRow = qxRow("text_fields", "ফন্ট নির্বাচন", "আরবি ও বাংলা ফন্ট", function(){ window.qxOpenSettingsPopup("font"); });
      fontRow.classList.add("qx-settings-card");
      fontLinks.appendChild(fontRow);
      section.appendChild(fontLinks);

      if (window.QX_TAFSIR && typeof window.QX_TAFSIR.appendSettings === "function") {
        window.QX_TAFSIR.appendSettings(section);
      }

      // Screen Wake Lock: keep the screen awake while reading tafsir.
      if (window.qxWakeLock) {
        const wakeSupported = window.qxWakeLock.supported();
        const wakeRow = mk("label", "set-row");
        const wakeLab = mk("span", "set-label", "স্ক্রিন জাগ্রত রাখুন");
        wakeLab.appendChild(mk("small", "qx-g-hint", wakeSupported ? "তাফসির পড়ার সময় স্ক্রিন বন্ধ হওয়া ঠেকায়; ব্যাটারি বেশি খরচ হতে পারে" : "এই ব্রাউজারে স্ক্রিন জাগ্রত রাখার সুবিধা সমর্থিত নয়"));
        const wakeSwitch = document.createElement("input");
        wakeSwitch.type = "checkbox";
        wakeSwitch.className = "set-switch";
        wakeSwitch.checked = window.qxWakeLock.enabled();
        wakeSwitch.disabled = !wakeSupported;
        wakeSwitch.setAttribute("aria-label", "স্ক্রিন জাগ্রত রাখুন");
        wakeSwitch.onchange = async function(){
          const held = await window.qxWakeLock.setEnabled(wakeSwitch.checked);
          if (!wakeSwitch.checked) return;
          const inReader = document.body.classList.contains("reader-active");
          showToast(inReader && !held
            ? "এখন স্ক্রিন জাগিয়ে রাখা যায়নি। ব্যাটারি সেভার বন্ধ করে আবার চেষ্টা করুন।"
            : "পড়ার সময় স্ক্রিন জাগ্রত রাখা হবে");
        };
        wakeRow.appendChild(qxSetIco("wb_sunny"));
        wakeRow.appendChild(wakeLab);
        wakeRow.appendChild(wakeSwitch);
        section.appendChild(wakeRow);
      }
    } else {
      const readingLinks = mk("div", "qx-settings-links");
      [
        qxRow("translate", "অনুবাদ নির্বাচন", "বাংলা ও ইংরেজি অনুবাদ", function(){ window.qxOpenSettingsPopup("translation"); }),
        qxRow("auto_stories", "তাফসির নির্বাচন", "পছন্দের তাফসির বেছে নিন", function(){ window.qxOpenSettingsPopup("tafsir"); }),
        qxRow("text_fields", "ফন্ট নির্বাচন", "আরবি ও বাংলা ফন্ট", function(){ window.qxOpenSettingsPopup("font"); })
      ].forEach(function(row){ row.classList.add("qx-settings-card"); readingLinks.appendChild(row); });
      section.appendChild(readingLinks);

      // Screen Wake Lock: preference can be enabled here and is held only inside a reader.
      if (window.qxWakeLock) {
      const wakeSupported = window.qxWakeLock.supported();
      const wakeRow = mk("label", "set-row");
      const wakeLab = mk("span", "set-label", "স্ক্রিন জাগ্রত রাখুন");
      wakeLab.appendChild(mk("small", "qx-g-hint", wakeSupported ? "কুরআন পড়ার সময় স্ক্রিন বন্ধ হওয়া ঠেকায়; ব্যাটারি বেশি খরচ হতে পারে" : "এই ব্রাউজারে স্ক্রিন জাগ্রত রাখার সুবিধা সমর্থিত নয়"));
      const wakeSwitch = document.createElement("input");
      wakeSwitch.type = "checkbox";
      wakeSwitch.className = "set-switch";
      wakeSwitch.checked = window.qxWakeLock.enabled();
      wakeSwitch.disabled = !wakeSupported;
      wakeSwitch.setAttribute("aria-label", "স্ক্রিন জাগ্রত রাখুন");
      wakeSwitch.onchange = async function(){
        const held = await window.qxWakeLock.setEnabled(wakeSwitch.checked);
        if (!wakeSwitch.checked) return;
        const inReader = document.body.classList.contains("reader-active");
        showToast(inReader && !held
          ? "এখন স্ক্রিন জাগিয়ে রাখা যায়নি। ব্যাটারি সেভার বন্ধ করে আবার চেষ্টা করুন।"
          : "কুরআন পড়ার সময় স্ক্রিন জাগ্রত রাখা হবে");
      };
      wakeRow.appendChild(qxSetIco("wb_sunny"));
      wakeRow.appendChild(wakeLab);
      wakeRow.appendChild(wakeSwitch);
      section.appendChild(wakeRow);
      }
    }
  } else if (kind === "font") {
    section.appendChild(choiceField("অ্যাপের সাইজ", [
      ["lite", "Light (সবচেয়ে বড়)"], ["medium", "Medium"], ["small", "Small"]
    ], val => draft.uiSize === val, val => { draft.uiSize = val; }));
    // Arabic size slider + preview
    section.appendChild(sizeRow("আরবি আকার", () => `${toBn(draft.fs)}px`, () => { draft.fs = Math.max(20, draft.fs - 2); }, () => { draft.fs = Math.min(52, draft.fs + 2); }, "A−", "A+"));
    const arSizePreview = mk("div", "qx-font-preview qx-font-preview-ar");
    arSizePreview.style.cssText = "padding:12px 14px;border-radius:12px;background:var(--qx-card-bg, rgba(127,127,127,.08));margin:0 0 12px;font-size:22px;text-align:right;line-height:1.8;transition:font-size .2s, font-family .2s;border:1px solid var(--qx-border, rgba(127,127,127,.15));";
    arSizePreview.setAttribute("lang","ar"); arSizePreview.setAttribute("dir","rtl");
    arSizePreview.textContent = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ - নমুনা";
    arSizePreview.style.fontSize = draft.fs + "px";
    arSizePreview.style.fontFamily = draft.arFont;
    section.appendChild(arSizePreview);
    // Bangla size slider + preview
    section.appendChild(sizeRow("বাংলা আকার", () => `${toBn(draft.bnFs)}px`, () => { draft.bnFs = Math.max(13, draft.bnFs - 1); }, () => { draft.bnFs = Math.min(24, draft.bnFs + 1); }, "অ−", "অ+"));
    const bnSizePreview = mk("div", "qx-font-preview qx-font-preview-bn");
    bnSizePreview.style.cssText = "padding:12px 14px;border-radius:12px;background:var(--qx-card-bg, rgba(127,127,127,.08));margin:0 0 16px;font-size:16px;line-height:1.7;transition:font-size .2s, font-family .2s;border:1px solid var(--qx-border, rgba(127,127,127,.15));";
    bnSizePreview.textContent = "বিসমিল্লাহির রাহমানির রাহিম - নমুনা লেখা, ফন্ট কেমন দেখাবে";
    bnSizePreview.style.fontSize = draft.bnFs + "px";
    bnSizePreview.style.fontFamily = draft.bnFont;
    section.appendChild(bnSizePreview);
    // Arabic font choice with live preview
    const arFontPreview = mk("div", "qx-font-preview qx-font-preview-ar-choice");
    arFontPreview.style.cssText = "padding:12px 14px;border-radius:12px;background:var(--qx-card-bg, rgba(127,127,127,.08));margin:8px 0 16px;font-size:20px;text-align:right;line-height:1.8;border:1px dashed var(--qx-border, rgba(127,127,127,.2));";
    arFontPreview.setAttribute("lang","ar"); arFontPreview.setAttribute("dir","rtl");
    arFontPreview.textContent = "ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ - ফন্ট প্রিভিউ";
    arFontPreview.style.fontFamily = draft.arFont;
    const arFontRow = choiceField("আরবি ফন্ট", AR_FONTS, val => draft.arFont === val, val => { draft.arFont = val; arFontPreview.style.fontFamily = val; arSizePreview.style.fontFamily = val; });
    section.appendChild(arFontRow);
    section.appendChild(arFontPreview);
    // Bangla font choice with live preview
    const bnFontPreview = mk("div", "qx-font-preview qx-font-preview-bn-choice");
    bnFontPreview.style.cssText = "padding:12px 14px;border-radius:12px;background:var(--qx-card-bg, rgba(127,127,127,.08));margin:8px 0;font-size:16px;line-height:1.6;border:1px dashed var(--qx-border, rgba(127,127,127,.2));";
    bnFontPreview.textContent = "আলহামদুলিল্লাহি রাব্বিল আলামিন - বাংলা ফন্ট প্রিভিউ";
    bnFontPreview.style.fontFamily = draft.bnFont;
    const bnFontRow = choiceField("বাংলা ফন্ট", BN_FONTS, val => draft.bnFont === val, val => { draft.bnFont = val; bnFontPreview.style.fontFamily = val; bnSizePreview.style.fontFamily = val; });
    section.appendChild(bnFontRow);
    section.appendChild(bnFontPreview);
    // Link slider updates to previews
    setTimeout(() => {
      const sliders = section.querySelectorAll("input.qx-font-slider");
      sliders.forEach(slider => {
        slider.addEventListener("input", () => {
          arSizePreview.style.fontSize = draft.fs + "px";
          bnSizePreview.style.fontSize = draft.bnFs + "px";
        });
      });
    }, 0);
  } else {
    if (kind === "translation" || kind === "content") {
      section.appendChild(choiceField("অনুবাদ", [
        ["bn.bengali", "মাওলানা মুহিউদ্দীন খান"],
        ["bn.zakaria", "ড. আবু বকর মুহাম্মাদ যাকারিয়া"],
        ["en.sahih", "English · Saheeh International (Online)"],
        ["en.yusufali", "English · Abdullah Yusuf Ali (Online)"],
        ["en.asad", "English · Muhammad Asad (Online)"],
        ["en.pickthall", "English · Marmaduke Pickthall (Offline)"]
      ], val => draft.edition === val, val => { draft.edition = val; }));
    }
    if (kind === "tafsir" || kind === "content") {
      section.appendChild(choiceField("তাফসির", (typeof TAFSIRS !== "undefined" ? TAFSIRS : []), val => String(draft.tafsir) === String(val), val => { draft.tafsir = val; }));
    }
    if (kind === "audio" || kind === "content") {
      section.appendChild(choiceField("তেলাওয়াতকারী (অডিও)", (typeof RECITERS !== "undefined" ? RECITERS : []), val => String(draft.reciter) === String(val), val => { draft.reciter = val; }));
    }
  }
  body.appendChild(section);
  const settingHints = {
    translation: "কিছু অনুবাদ অনলাইনে লোড হয়; অফলাইনে পড়তে আগে ডাউনলোড করুন।",
    tafsir: "তাফসির অফলাইনে পড়তে সংশ্লিষ্ট প্যাকেজ আগে ডাউনলোড করুন।",
    audio: "অডিও শুনতে ইন্টারনেট সংযোগ অথবা আগে ডাউনলোড করা অডিও লাগবে।"
  };
  if (settingHints[kind]) {
    body.appendChild(mk("p", "qx-g-hint qx-settings-page-hint", settingHints[kind]));
  }

  const actions = mk("div", "qx-settings-page-actions");
  const cancel = mk("button", "switch-btn", kind === "quran" ? "বন্ধ করুন" : "বাতিল"); cancel.type = "button"; cancel.onclick = close;
  const done = mk("button", "switch-btn on", "সম্পন্ন"); done.type = "button";
  done.hidden = kind === "quran";
  done.onclick = () => {
    if (kind === "quran") {
      appPrefs.arFont = draft.arFont;
      fs = draft.fs;
      try { localStorage.setItem("fs", String(fs)); } catch (e) {}
      document.documentElement.style.setProperty("--qx-fs-ar-base", fs + "px");
      lsSet("appPrefs", appPrefs);
      applyAppPrefs();

      if (typeof tafsirId !== "undefined") {
        tafsirId = parseInt(draft.tafsir, 10);
        lsSet("tafsirId", tafsirId);
        const tafsirMini = document.getElementById("gTafsirMini");
        const selectedTafsir = (typeof TAFSIRS !== "undefined" ? TAFSIRS : []).find(x => String(x[0]) === String(draft.tafsir));
        if (tafsirMini && selectedTafsir) tafsirMini.textContent = selectedTafsir[1] + " ›";
      }

      currentReciter = draft.reciter;
      lsSet("reciter", currentReciter);
      try { localStorage.setItem("reciter", JSON.stringify(currentReciter)); } catch (e) {}
      const reciterLabel = document.getElementById("audioReciterLabel");
      if (reciterLabel && typeof getReciterName === "function") reciterLabel.textContent = getReciterName(currentReciter);
      if (typeof currentPlayIdx !== "undefined" && currentPlayIdx >= 0 && typeof audioObj !== "undefined" && !audioObj.paused && typeof playAyahAtIndex === "function") playAyahAtIndex(currentPlayIdx);
      const reciterMini = document.getElementById("gReciterMini");
      if (reciterMini && typeof getReciterName === "function") reciterMini.textContent = getReciterName(currentReciter);
      showToast("কুরআন সেটিংস সংরক্ষণ করা হয়েছে");
    } else if (kind === "font") {
      appPrefs.uiSize = draft.uiSize;
      appPrefs.bnFs = draft.bnFs;
      appPrefs.arFont = draft.arFont;
      appPrefs.bnFont = draft.bnFont;
      fs = draft.fs;
      try { localStorage.setItem("fs", String(fs)); } catch (e) {}
      document.documentElement.style.setProperty("--qx-fs-ar-base", fs + "px");
      lsSet("appPrefs", appPrefs);
      applyAppPrefs();
      showToast("ফন্ট সেটিংস সংরক্ষণ করা হয়েছে");
    } else {
      if (kind === "translation" || kind === "content") {
        currentEdition = draft.edition;
        lsSet("edition", currentEdition);
        const trans = document.getElementById("transSel");
        if (trans) { trans.value = currentEdition; trans.dispatchEvent(new Event("change")); }
      }
      if ((kind === "tafsir" || kind === "content") && typeof tafsirId !== "undefined") {
        tafsirId = parseInt(draft.tafsir, 10);
        lsSet("tafsirId", tafsirId);
        const tafsirMini = document.getElementById("gTafsirMini");
        const selectedTafsir = (typeof TAFSIRS !== "undefined" ? TAFSIRS : []).find(x => String(x[0]) === String(draft.tafsir));
        if (tafsirMini && selectedTafsir) tafsirMini.textContent = selectedTafsir[1] + " ›";
      }
      if (kind === "audio" || kind === "content") {
        currentReciter = draft.reciter;
        lsSet("reciter", currentReciter);
        try { localStorage.setItem("reciter", JSON.stringify(currentReciter)); } catch (e) {}
        const reciterLabel = document.getElementById("audioReciterLabel");
        if (reciterLabel && typeof getReciterName === "function") reciterLabel.textContent = getReciterName(currentReciter);
        if (typeof currentPlayIdx !== "undefined" && currentPlayIdx >= 0 && typeof audioObj !== "undefined" && !audioObj.paused && typeof playAyahAtIndex === "function") playAyahAtIndex(currentPlayIdx);
        const reciterMini = document.getElementById("gReciterMini");
        if (reciterMini && typeof getReciterName === "function") reciterMini.textContent = getReciterName(currentReciter) + " ›";
      }
      const messages = {
        translation: "অনুবাদ সেটিংস সংরক্ষণ করা হয়েছে",
        tafsir: "তাফসির সেটিংস সংরক্ষণ করা হয়েছে",
        audio: "অডিও সেটিংস সংরক্ষণ করা হয়েছে",
        content: "অনুবাদ, তাফসির ও অডিও সেটিংস সংরক্ষণ করা হয়েছে"
      };
      showToast(messages[kind] || messages.content);
    }
    close();
  };
  actions.appendChild(cancel);
  actions.appendChild(done);
  body.appendChild(actions);
  box.appendChild(body);
  overlay.classList.add("open");
}
window.qxOpenSettingsPopup = qxOpenSettingsPopup;
// [SETTINGS-POPUP: font / translation / tafsir / audio in a separate popup] end

function openSettingsModal() {
  const dd = document.getElementById("gridDropdown"), gm = document.getElementById("gridMenu");
  if (!dd) return;
  if(dd._qxSettingsKeydown){ document.removeEventListener("keydown", dd._qxSettingsKeydown); dd._qxSettingsKeydown=null; }
  dd.querySelectorAll(".g-settings-panel").forEach(function(el){ el.remove(); });
  if (!dd.classList.contains("open") && gm) gm.click();
  const content = document.createElement("div"); content.className = "g-settings-panel"; content.setAttribute("role", "group"); content.setAttribute("aria-label", "Settings");

  const header = document.createElement("div"); header.className = "settings-modal-header";
  const sTitle = mk("h3", "settings-modal-title", " সেটিংস");
  const gearSrc = dd.querySelector('[data-popup="settings"] .ms');
  if (gearSrc) sTitle.insertBefore(gearSrc.cloneNode(true), sTitle.firstChild);
  header.appendChild(sTitle);
  const close = document.createElement("button"); close.type = "button"; close.className = "close-btn"; close.textContent = "{{close}}";
  const backToMenu = () => { content.remove(); dd.classList.remove("g-settings-view"); };
  const dismissSettings = () => {
    document.removeEventListener("keydown", onSettingsKeydown);
    backToMenu();
    if (dd.classList.contains("open") && gm) gm.click();
  };
  const onSettingsKeydown = (e) => {
    if (e.key === "Escape") { e.preventDefault(); dismissSettings(); }
  };
  dd._qxSettingsKeydown = onSettingsKeydown;
  close.setAttribute("aria-label", "বন্ধ করুন"); close.onclick = dismissSettings;
  header.appendChild(close);
  content.appendChild(header);

  const body = document.createElement("div"); body.className = "settings-body";

  // Select filled from [value, label] pairs.
  function selectEl(label, options, isSelected, onChange) {
    const sel = document.createElement("select");
    sel.className = "set-select";
    sel.setAttribute("aria-label", label);
    options.forEach(([val, lbl]) => {
      const o = document.createElement("option"); o.value = val; o.textContent = lbl;
      if (isSelected(val)) o.selected = true;
      sel.appendChild(o);
    });
    sel.onchange = () => onChange(sel.value);
    return sel;
  }

  // Settings section builder is shared with the appearance popup (qxAccSection).
  const accSection = qxAccSection;

  // At the top of Settings: font, and translation, tafsir and audio (open separate pages).
  const settingsLinks = mk("div", "qx-settings-links");
  const openSettingsItem = kind => {
    dismissSettings();
    if (typeof window.qxOpenSettingsPopup === "function") window.qxOpenSettingsPopup(kind);
  };
  const fontLink = qxRow("text_fields", "ফন্ট পরিবর্তন", "আরবি ও বাংলা ফন্ট", () => openSettingsItem("font"));
  const audioLink = qxRow("headphones", "অডিও পরিবর্তন", "তেলাওয়াতকারী নির্বাচন", () => openSettingsItem("audio"));
  const tafsirLink = qxRow("menu_book", "তাফসির পরিবর্তন", "তাফসির নির্বাচন", () => openSettingsItem("tafsir"));
  const translationLink = qxRow("translate", "অনুবাদ পরিবর্তন", "কুরআনের অনুবাদ নির্বাচন", () => openSettingsItem("translation"));
  const appearanceLink = qxRow("palette", "রং ও থিম", "থিম ও ডিসপ্লে মোড", () => openSettingsItem("appearance"));
  [fontLink, audioLink, tafsirLink, translationLink, appearanceLink].forEach(function(link){ link.classList.add("qx-settings-card"); });
  settingsLinks.append(fontLink, audioLink, tafsirLink, translationLink, appearanceLink);
  body.appendChild(settingsLinks);


  // 2. Interface language preference (translations are not present in source)
  const langSec = accSection("ভাষা", "language");
  langSec.appendChild(mk("small", "qx-g-hint", "ইংরেজি এখনো উপলব্ধ নয়।"));
  const langSelect = selectEl("Interface language", [["bn","বাংলা"],["en","English"]], val => (lsGet("qx_lang","bn")===val), val=>{
    lsSet("qx_lang",val); document.documentElement.setAttribute("lang",val);
  });
  langSec.appendChild(langSelect);
  langSec.hidden = true; langSec.style.display = "none"; // The language block stays built and will be shown once English is ready
  body.appendChild(langSec);

  // 3. Gesture and animation (small switches at the right; gesture rows come from the QX_GESTURES list)
  const gesSec = accSection("জেসচার ও অ্যানিমেশন", "swipe_right", "জেসচার ও অ্যানিমেশন চালু বা বন্ধ করুন", true);
  QX_GESTURES.forEach(g => {
    const row = mk("label", "set-row");
    const lab = mk("span", "set-label", g.label);
    lab.appendChild(mk("small", "qx-g-hint", g.hint));
    const sw = document.createElement("input");
    sw.type = "checkbox"; sw.className = "set-switch"; sw.checked = qxGestureOn(g.id);
    sw.setAttribute("aria-label", g.label);
    sw.onchange = () => qxGestureSet(g.id, sw.checked);
    row.appendChild(qxSetIco(g.icon)); row.appendChild(lab); row.appendChild(sw);
    gesSec.appendChild(row);
  });
  const motionRow = mk("label", "set-row");
  const motionLab = mk("span", "set-label", "অ্যানিমেশন কম");
  motionLab.appendChild(mk("small", "qx-g-hint", "অ্যানিমেশন কমিয়ে কর্মক্ষমতা ও ব্যাটারি সাশ্রয় করুন"));
  motionRow.appendChild(qxSetIco("animation"));
  motionRow.appendChild(motionLab);
  const motionToggle = document.createElement("input");
  motionToggle.type = "checkbox"; motionToggle.className = "set-switch"; motionToggle.checked = !!appPrefs.reducedMotion;
  motionToggle.setAttribute("aria-label", "অ্যানিমেশন কম");
  motionToggle.onchange = () => { appPrefs.reducedMotion = motionToggle.checked; lsSet("appPrefs", appPrefs); applyAppPrefs(); };
  motionRow.appendChild(motionToggle);
  gesSec.appendChild(motionRow);
  body.appendChild(gesSec);

  content.appendChild(body);
  dd.classList.add("g-settings-view");
  dd.appendChild(content);
  dd.scrollTop = 0;
  document.addEventListener("keydown", onSettingsKeydown);
}
// [MODAL: Settings] end




// Android launcher shortcuts reuse the same allowlisted routes as PWA shortcuts.
window.addEventListener("qxNativeShortcut", function(event){
  let payload = event && event.detail;
  if (typeof payload === "string") {
    try { payload = JSON.parse(payload); } catch(e){ payload = null; }
  }
  const action = payload && payload.action;
  if (!action || !Object.prototype.hasOwnProperty.call(QX_LAUNCH_ACTIONS, action)) return;
  try {
    const url = new URL(location.href);
    url.searchParams.set("action", action);
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
    qxHandleLaunchAction();
  } catch(e){ console.error("Quranix Android shortcut failed:", e); }
});
