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
  ['"Noto Serif Bengali",serif', "নোটো সেরিফ বাংলা"],
  ['"Hind Siliguri",sans-serif', "হিন্দ শিলিগুড়ি"],
  ['"Kalpurush",sans-serif', "কালপুরুষ"]
];

let appPrefs = lsGet("appPrefs", {
  arFont: AR_FONTS[0][0],
  bnFont: '"Noto Serif Bengali",serif',
  bnFs: 16,
  uiSize: "small",
  onboarded: false,
  highContrast: false,
  reducedMotion: false
});
if (!BN_FONTS.some(function(f){ return f[0] === appPrefs.bnFont; })) appPrefs.bnFont = BN_FONTS[0][0];

/* After the selected Bengali font, append the other Bengali fonts as fallbacks (Bengali still renders if a font file fails to load) */
function qxFontStack(v){
  v=String(v||'');
  var m=v.match(/,\s*(sans-serif|serif)\s*$/), g=m?m[1]:'sans-serif';
  v=v.replace(/,\s*(sans-serif|serif)\s*$/,'');
  v='"QX Bengali Digits",'+v;
  ['"Noto Serif Bengali"','"Hind Siliguri"','"Kalpurush"','"Noto Sans Bengali"'].forEach(function(f){ if(v.indexOf(f)<0) v+=','+f; });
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




// Guide page: page > place > button > result. Advanced items are kept in their own last section.
const QX_GUIDE = [
  ["হোম", [
    ["উপরে → অ্যাপ সার্চ", "পুরো অ্যাপে খোঁজা"],
    ["উপরে → মেনু (চার ঘর)", "বাংলা কুরআন, হিজরি, ডাউনলোড, সেটিংস ইত্যাদি"],
    ["মাঝে → দ্রুত প্রবেশ", "মুসহাফ, হাদিস, তাফসির"],
    ["নিচে → আরও ব্যবহার করুন", "ট্র্যাকার, রমজান, হিজরি, আসমাউল হুসনা"],
    ["নিচের বার", "হোম, নামাজ, কুরআন, দোয়া ও তাসবিহ, লাইব্রেরি"]
  ]],
  ["কুরআন", [
    ["উপরের tab", "সূরা, শব্দার্থ, বিষয়, পারা, মুসহাফ, তাফসির"],
    ["উপরে → পড়ার সেটিংস", "অনুবাদ, তাফসির, ফন্ট, তাজভিদ, শব্দে শব্দে, হিফজ"],
    ["আয়াত → প্লে বাটন", "তেলাওয়াত শোনা"],
    ["আয়াত → তারা বাটন", "আয়াত সংরক্ষণ"],
    ["আয়াত → তিন ডট", "শেয়ার, কপি, ছবি, তাফসির, মুখস্থ, হাইলাইট, নোট"],
    ["পড়ার নিচের বার", "সূরার শুরুতে, অটো স্ক্রল, ফোকাস, হোম"]
  ]],
  ["অডিও", [
    ["ছোট প্লেয়ার → উপরের তীর", "বড় প্লেয়ার"],
    ["বড় প্লেয়ার → নিচের তীর", "ছোট প্লেয়ারে ফেরা"],
    ["বড় প্লেয়ার → গতি (১×)", "দ্রুত বা ধীরে শোনা"],
    ["মেনু → বাংলা কুরআন → সূরা তালিকা", "অর্থসহ পুরো সূরা শোনা"]
  ]],
  ["নামাজ", [
    ["শিক্ষা tab", "ধাপে ধাপে নামাজ শিক্ষা"],
    ["সময় tab → ঘণ্টা icon", "ওয়াক্তের অ্যালার্ট চালু বা বন্ধ"],
    ["সময় tab → জায়গার নাম", "লোকেশন বদলানো"],
    ["সময় tab → কিবলার দিক দেখুন", "কিবলা কম্পাস"],
    ["রিমাইন্ডার tab", "রিমাইন্ডার"]
  ]],
  ["দোয়া ও তাসবিহ", [
    ["দোয়া tab → বিভাগ বাটন", "বিভাগ ধরে দোয়া"],
    ["তাসবিহ tab → বড় গোল ঘর", "চাপলে গণনা"],
    ["তাসবিহ tab → ৩৩ / ৯৯ / ১০০ / ∞", "লক্ষ্য বাছাই"],
    ["তাসবিহ → জিকির নির্বাচন", "অন্য জিকির"],
    ["তাসবিহ → গণনার শব্দ ও কম্পন", "শব্দ ও vibration"]
  ]],
  ["হাদিস", [
    ["হোম → হাদিস", "হাদিসগ্রন্থ ও অধ্যায়"],
    ["হাদিসের card", "সংরক্ষণ, কপি, মুখস্থ"],
    ["উপরে → হাদিসের গ্রেড", "গ্রেড সম্পর্কে জানা"]
  ]],
  ["লাইব্রেরি", [
    ["কিউবুক → ফাইল যোগ", "নিজের PDF, EPUB, লেখা পড়া"],
    ["সংরক্ষিত", "বুকমার্ক, পড়া, মুখস্থ, হাইলাইট"],
    ["কিউবাজ", "নোট ও ফ্ল্যাশকার্ড"],
    ["পাঠের অগ্রগতি", "অগ্রগতি ও ইতিহাস"],
    ["খতম প্ল্যান", "খতমের পরিকল্পনা"],
    ["আমল ট্র্যাকার", "প্রতিদিনের আমল"]
  ]],
  ["ট্র্যাকার", [
    ["তালিকার আমল", "চাপলে সম্পন্ন চিহ্ন"],
    ["নিচে → + বাটন", "নতুন আমল যোগ"],
    ["নিচে → পরিসংখ্যান", "অগ্রগতির হিসাব"],
    ["নিচে → ইসলাহ", "বদভ্যাস ছাড়ার হিসাব"]
  ]],
  ["মেনু ও সেটিংস", [
    ["মেনু → হিজরি ক্যালেন্ডার", "হিজরি তারিখ ও বিশেষ দিন"],
    ["মেনু → ডাউনলোড ম্যানেজার", "অফলাইনের জন্য নামানো"],
    ["মেনু → Quranix অ্যাপ", "ইনস্টল, উৎস, গোপনীয়তা"],
    ["সেটিংস → অডিও, তাফসির, অনুবাদ", "card থেকেই বাছাই"],
    ["সেটিংস → ফন্ট কাস্টমাইজেশন", "ফন্ট ও লেখার আকার"],
    ["সেটিংস → রং ও থিম", "Light, Dark, থিম"]
  ]],
  ["অ্যাডভান্সড", [
    ["হোম → ড্যাশবোর্ড সাজান", "card সাজানো, যোগ ও সরানো"],
    ["আয়াতে ডাবল ট্যাপ", "আয়াত সংরক্ষণ"],
    ["আয়াত চেপে ধরা", "অতিরিক্ত অপশন"],
    ["সেটিংস → জেসচার ও অ্যানিমেশন", "সোয়াইপ, ট্যাপ, অ্যানিমেশন চালু বা বন্ধ"],
    ["বড় প্লেয়ার → রিপিট", "আয়াতের রেঞ্জ বারবার শোনা"],
    ["বড় প্লেয়ার → চাঁদ icon", "স্লিপ টাইমার"],
    ["নামাজ → সময় → উন্নত হিসাব সেটিংস", "হিসাব পদ্ধতি, মাযহাব, সময় অঞ্চল"],
    ["ট্র্যাকার → সেটিংস → লোকাল ব্যাকআপ", "JSON ফাইলে ব্যাকআপ ও Restore"],
    ["ট্র্যাকার → সেটিংস → Cloud Sync", "Google অ্যাকাউন্টে ব্যাকআপ"],
    ["Quranix অ্যাপ → সমস্যা জানান", "সমস্যার ফাইল নামান"]
  ]]
];

function renderGuidePage(host) {
  const guide = mk("div", "qx-guide");
  QX_GUIDE.forEach(([page, rows]) => {
    const section = mk("section", "qx-guide-sec" + (page === "অ্যাডভান্সড" ? " is-advanced" : ""));
    section.appendChild(mk("h3", null, page));
    const list = mk("ul");
    rows.forEach(([where, what]) => {
      const row = mk("li");
      row.append(mk("b", null, where), mk("span", null, what));
      list.appendChild(row);
    });
    section.appendChild(list);
    guide.appendChild(section);
  });
  host.appendChild(guide);
}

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
    ["{{tune}}", "সেটিংস", "সেটিংস থেকে থিম, রং, জেসচার ও অ্যানিমেশন পরিবর্তন করুন। অনুবাদ, তাফসির ও অডিও বেছে নিলেই সেভ হয়। ফন্ট বদলালে পরিবর্তন সঙ্গে সঙ্গে সংরক্ষিত হয়; আলাদা করে সংরক্ষণ বা বাতিল করতে হয় না।"],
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

// [PAGE: Settings] start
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
  row.appendChild(control);
  return row;
}

const QX_EDITIONS = [
      ["bn.bengali", "মাওলানা মুহিউদ্দীন খান"],
      ["bn.zakaria", "ড. আবু বকর মুহাম্মাদ যাকারিয়া"],
      ["en.sahih", "English · Saheeh International (Online)"],
      ["en.yusufali", "English · Abdullah Yusuf Ali (Online)"],
      ["en.asad", "English · Muhammad Asad (Online)"],
      ["en.pickthall", "English · Marmaduke Pickthall (Offline)"]
    ];

function applyEdition(val) {
  currentEdition = val;
  lsSet("edition", currentEdition);
  const trans = document.getElementById("transSel");
  if (trans) { trans.value = currentEdition; trans.dispatchEvent(new Event("change")); }
}

function applyTafsir(val) {
  if (typeof tafsirId === "undefined") return;
  tafsirId = parseInt(val, 10);
  lsSet("tafsirId", tafsirId);
  const tafsirMini = document.getElementById("gTafsirMini");
  const selected = (typeof TAFSIRS !== "undefined" ? TAFSIRS : []).find(x => String(x[0]) === String(val));
  if (tafsirMini && selected) tafsirMini.textContent = selected[1] + " ›";
}

/* Picker shown directly in a settings list; saves on change. */
function pickCard(icon, label, options, current, apply, message, hint) {
  const row = choiceField(label, options, val => String(val) === String(current), val => { apply(val); showToast(message); });
  row.classList.add("qx-settings-card", "qx-settings-pick");
  row.insertBefore(qxSetIco(icon), row.firstChild);
  row.querySelector(".set-label").appendChild(mk("small", "qx-g-hint", hint));
  return row;
}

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
  const themeSec = mk("div", "set-sec qx-settings-card");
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
  if (kind === "font") { openSettingsModal("font"); return; }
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
    gestures: "জেসচার ও অ্যানিমেশন",
    gestures: "জেসচার ও অ্যানিমেশন",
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
  box.innerHTML = "";
  box.classList.remove("wide", "wide-fixed");
  const header = mk("div", "pp-header");
  const tafsirSheet = kind === "quran" && !!document.querySelector("#app .qx-tfp");
  header.appendChild(mk("h3", null, tafsirSheet ? "তাফসির সেটিংস" : (titles[kind] || titles.content)));
  const x = mk("button", "pp-close", "{{close}}"); x.type = "button"; x.setAttribute("aria-label", "বন্ধ করুন");
  header.appendChild(x);
  box.appendChild(header);

  const body = mk("div", "settings-body");
  const section = mk("div", "set-sec qx-settings-page-section");
  if (kind === "appearance") {
    qxBuildAppearancePanel(section);
    body.appendChild(section);
    box.appendChild(body);
    overlay.classList.add("open");
    return;
  }
  if (kind === "quran") {
    if (tafsirSheet) {
      let tafsirWakeRow = null;

      // Screen Wake Lock: keep the screen awake while reading tafsir.
      if (window.qxWakeLock) {
        const wakeSupported = window.qxWakeLock.supported();
        const wakeRow = mk("label", "set-row qx-tfs-row");
        const wakeLab = mk("span", "set-label", "স্ক্রিন জাগ্রত রাখুন");
        if (!wakeSupported) wakeLab.appendChild(mk("small", "qx-g-hint", "এই ব্রাউজারে স্ক্রিন জাগ্রত রাখার সুবিধা সমর্থিত নয়"));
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
        tafsirWakeRow = wakeRow;
      }
      if (window.QX_TAFSIR && typeof window.QX_TAFSIR.appendSettings === "function") {
        window.QX_TAFSIR.appendSettings(section, { wakeRow: tafsirWakeRow });
      }
    } else {
      const readingLinks = mk("div", "qx-settings-links");
      [
        pickCard("translate", "অনুবাদ", QX_EDITIONS, draft.edition, applyEdition, "অনুবাদ সেটিংস সংরক্ষণ করা হয়েছে", "অফলাইনে পড়তে আগে ডাউনলোড করুন"),
        pickCard("auto_stories", "তাফসির", (typeof TAFSIRS !== "undefined" ? TAFSIRS : []), draft.tafsir, applyTafsir, "তাফসির সেটিংস সংরক্ষণ করা হয়েছে", "অফলাইনে পড়তে আগে ডাউনলোড করুন"),
        qxRow("text_fields", "ফন্ট নির্বাচন", "আরবি ও বাংলা ফন্ট", function(){ window.qxOpenSettingsPopup("font"); })
      ].forEach(function(row){ row.classList.add("qx-settings-card"); readingLinks.appendChild(row); });
      section.appendChild(readingLinks);

      // Reading toggles: each switch drives the real button in #gQuick
      [["tajweedToggle", "palette", "তাজভিদ কালার"], ["wwToggle", "abc", "শব্দে শব্দে"], ["hifzToggle", "psychology", "হিফজ"]].forEach(function(item){
        const src = document.getElementById(item[0]);
        if (!src) return;
        const row = mk("label", "set-row qx-settings-card");
        const sw = document.createElement("input");
        sw.type = "checkbox";
        sw.className = "set-switch";
        sw.checked = src.classList.contains("on");
        sw.setAttribute("aria-label", item[2]);
        sw.onchange = function(){ src.click(); setTimeout(function(){ sw.checked = src.classList.contains("on"); }, 60); };
        row.append(qxSetIco(item[1]), mk("span", "set-label", item[2]), sw);
        section.appendChild(row);
      });

      // Screen Wake Lock: preference can be enabled here and is held only inside a reader.
      if (window.qxWakeLock) {
      const wakeSupported = window.qxWakeLock.supported();
      const wakeRow = mk("label", "set-row qx-settings-card qx-wake-card");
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
  } else {
    const addChoices = (icon, options, selected, apply, message) => {
      options.forEach(([value, label]) => {
        const active = String(value) === String(selected);
        const row = qxRow(icon, label, "", () => {
          apply(value);
          showToast(message);
          section.querySelectorAll(".qx-settings-choice").forEach(other => {
            const on = other === row;
            other.setAttribute("aria-pressed", String(on));
            other.querySelector(".qx-row-go").innerHTML = on ? "{{check}}" : "";
          });
        });
        row.classList.add("qx-settings-card", "qx-settings-choice");
        row.setAttribute("aria-pressed", String(active));
        row.querySelector(".qx-row-go").innerHTML = active ? "{{check}}" : "";
        section.appendChild(row);
      });
    };
    if (kind === "translation") addChoices("translate", QX_EDITIONS, draft.edition, applyEdition, "অনুবাদ সেটিংস সংরক্ষণ করা হয়েছে");
    if (kind === "tafsir") addChoices("auto_stories", typeof TAFSIRS !== "undefined" ? TAFSIRS : [], draft.tafsir, applyTafsir, "তাফসির সেটিংস সংরক্ষণ করা হয়েছে");
    if (kind === "audio") addChoices("headphones", typeof RECITERS !== "undefined" ? RECITERS : [], draft.reciter, applyReciter, "অডিও সেটিংস সংরক্ষণ করা হয়েছে");
    if (kind === "gestures") {
      QX_GESTURES.forEach(g => {
        const row = mk("label", "set-row qx-settings-card");
        const lab = mk("span", "set-label", g.label);
        lab.appendChild(mk("small", "qx-g-hint", g.hint));
        const sw = document.createElement("input");
        sw.type = "checkbox"; sw.className = "set-switch"; sw.checked = qxGestureOn(g.id);
        sw.setAttribute("aria-label", g.label);
        sw.onchange = () => qxGestureSet(g.id, sw.checked);
        row.append(qxSetIco(g.icon), lab, sw);
        section.appendChild(row);
      });
      const motionRow = mk("label", "set-row qx-settings-card");
      const motionLab = mk("span", "set-label", "অ্যানিমেশন কম");
      motionLab.appendChild(mk("small", "qx-g-hint", "অ্যানিমেশন কমিয়ে কর্মক্ষমতা ও ব্যাটারি সাশ্রয় করুন"));
      const motionToggle = document.createElement("input");
      motionToggle.type = "checkbox"; motionToggle.className = "set-switch"; motionToggle.checked = !!appPrefs.reducedMotion;
      motionToggle.setAttribute("aria-label", "অ্যানিমেশন কম");
      motionToggle.onchange = () => { appPrefs.reducedMotion = motionToggle.checked; lsSet("appPrefs", appPrefs); applyAppPrefs(); };
      motionRow.append(qxSetIco("animation"), motionLab, motionToggle);
      section.appendChild(motionRow);
    }
  }
  body.appendChild(section);
  if (["translation", "tafsir", "audio", "gestures"].includes(kind)) {
    box.appendChild(body);
    overlay.classList.add("open");
    return;
  }
  if (tafsirSheet) {
    // Tafsir settings apply instantly; the header X closes the sheet.
    box.appendChild(body);
    overlay.classList.add("open");
    return;
  }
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
    } else {
      if (kind === "translation" || kind === "content") applyEdition(draft.edition);
      if (kind === "tafsir" || kind === "content") applyTafsir(draft.tafsir);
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

// Settings and its sub-pages are full pages; every entry point goes through here.
const QX_SETTINGS_SUBS = {
  font: "ফন্ট কাস্টমাইজেশন", tafsir: "তাফসির", audio: "অডিও", help: "ব্যবহার নির্দেশিকা",
  privacy: "গোপনীয়তা নীতি", sources: "উৎস ও তথ্যসূত্র",
  backup: "ব্যাকআপ ও রিস্টোর", "backup-local": "লোকাল ব্যাকআপ", "backup-cloud": "Cloud Sync"
};
function openSettingsModal(sub) {
  if (mode !== "settings") {
    window.qxSettingsFrom = qxCapturePageState();
    window.qxSettingsDirect = !!sub; // opened straight to a sub-page from outside
  }
  if (mode === "settings") {
    // Same mode, so add the history entry here to make system Back work.
    qxNav.pushMode();
    window.qxSettingsSub = sub || null;
    renderSettingsPage();
    qxNav.commitCurrentPageState();
  } else {
    window.qxSettingsSub = sub || null;
    setMode("settings");
  }
  window.scrollTo(0, 0);
}

function applyReciter(val) {
  currentReciter = val;
  lsSet("reciter", currentReciter);
  const reciterLabel = document.getElementById("audioReciterLabel");
  if (reciterLabel && typeof getReciterName === "function") reciterLabel.textContent = getReciterName(currentReciter);
  if (typeof currentPlayIdx !== "undefined" && currentPlayIdx >= 0 && typeof audioObj !== "undefined" && !audioObj.paused && typeof playAyahAtIndex === "function") playAyahAtIndex(currentPlayIdx);
  const reciterMini = document.getElementById("gReciterMini");
  if (reciterMini && typeof getReciterName === "function") reciterMini.textContent = getReciterName(currentReciter);
}

// One selectable row per option; a tap saves at once and stays on the page.
function qxSettingsChoiceList(icon, options, current, apply, message) {
  const list = mk("div", "qx-settings-links");
  options.forEach(function([val, label]) {
    const on = String(val) === String(current);
    const row = qxRow(icon, label, "", function() {
      apply(val);
      showToast(message);
      const y = window.scrollY;
      renderSettingsPage();
      window.scrollTo(0, y);
    });
    row.classList.add("qx-settings-card");
    row.setAttribute("aria-pressed", String(on));
    row.querySelector(".qx-row-go").innerHTML = on ? "{{check}}" : "";
    list.appendChild(row);
  });
  return list;
}

function renderFontSettingsPage(host) {
  const sample = mk("div", "qx-font-sample");
  const ar = mk("div", "qx-font-sample-ar", "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ");
  ar.setAttribute("lang", "ar"); ar.setAttribute("dir", "rtl");
  const bn = mk("div", "qx-font-sample-bn", "বিসমিল্লাহির রাহমানির রাহিম — নমুনা লেখা");
  sample.append(ar, bn);
  host.appendChild(sample);

  const paint = () => {
    ar.style.fontFamily = appPrefs.arFont;
    ar.style.fontSize = fs + "px";
    bn.style.fontFamily = appPrefs.bnFont;
    bn.style.fontSize = (appPrefs.bnFs || 16) + "px";
  };
  const save = () => {
    lsSet("appPrefs", appPrefs);
    try { localStorage.setItem("fs", String(fs)); } catch (e) {}
    document.documentElement.style.setProperty("--qx-fs-ar-base", fs + "px");
    applyAppPrefs();
    paint();
  };
  const group = (label, options, key) => {
    const wrap = mk("section", "qx-font-page-group");
    wrap.appendChild(mk("h3", "qx-font-page-heading", label));
    options.forEach(([value, name]) => {
      const row = qxRow("text_fields", name, "", () => {
        appPrefs[key] = value;
        save();
        wrap.querySelectorAll(".qx-font-option").forEach(item => {
          const on = item.dataset.value === String(value);
          item.classList.toggle("on", on);
          item.setAttribute("aria-pressed", String(on));
          item.querySelector(".qx-row-go").innerHTML = on ? "{{check}}" : "";
        });
      });
      row.classList.add("qx-settings-card", "qx-font-option");
      row.dataset.value = String(value);
      const on = String(appPrefs[key]) === String(value);
      row.classList.toggle("on", on);
      row.setAttribute("aria-pressed", String(on));
      row.querySelector(".qx-row-go").innerHTML = on ? "{{check}}" : "";
      wrap.appendChild(row);
    });
    host.appendChild(wrap);
  };

  group("অ্যাপের সাইজ", [["lite", "বড়"], ["medium", "মাঝারি"], ["small", "ছোট"]], "uiSize");
  group("আরবি ফন্ট", AR_FONTS, "arFont");
  group("বাংলা ফন্ট", BN_FONTS, "bnFont");

  const sizeGroup = mk("section", "qx-font-page-group");
  sizeGroup.appendChild(mk("h3", "qx-font-page-heading", "লেখার আকার"));
  const sizeRow = (label, key, min, max) => {
    const row = mk("div", "qx-font-page-size");
    const value = mk("strong", "qx-font-size-value", toBn(key === "ar" ? fs : (appPrefs.bnFs || 16)));
    const title = mk("span", "set-label", label);
    const minus = mk("button", "qx-font-size-btn", "A−");
    const plus = mk("button", "qx-font-size-btn", "A+");
    minus.type = plus.type = "button";
    minus.setAttribute("aria-label", label + " কমান");
    plus.setAttribute("aria-label", label + " বাড়ান");
    const update = delta => {
      if (key === "ar") fs = Math.max(min, Math.min(max, fs + delta));
      else appPrefs.bnFs = Math.max(min, Math.min(max, (appPrefs.bnFs || 16) + delta));
      value.textContent = toBn(key === "ar" ? fs : appPrefs.bnFs);
      save();
    };
    minus.onclick = () => update(-1);
    plus.onclick = () => update(1);
    row.append(title, minus, value, plus);
    return row;
  };
  sizeGroup.append(
    sizeRow("আরবি লেখার আকার", "ar", 20, 52),
    sizeRow("বাংলা লেখার আকার", "bn", 13, 24)
  );
  host.appendChild(sizeGroup);
  paint();
}
/* The text stays in privacy.html so that the public link keeps working. */
function renderPrivacyPage(host) {
  const doc = mk("div", "qx-inner-doc");
  doc.appendChild(mk("p", null, "লোড হচ্ছে…"));
  host.appendChild(doc);
  fetch("./privacy.html").then(function(response) {
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response.text();
  }).then(function(html) {
    const body = new DOMParser().parseFromString(html, "text/html").body;
    // The app header already shows the title and Back.
    body.querySelectorAll("h1, script, style").forEach(node => node.remove());
    body.querySelectorAll("*").forEach(node => { Array.prototype.slice.call(node.attributes).forEach(attr => { const name = attr.name.toLowerCase(); if (name.indexOf("on") === 0 || ((name === "href" || name === "src" || name === "xlink:href") && /^\s*javascript:/i.test(attr.value))) node.removeAttribute(attr.name); }); });
    body.querySelectorAll('a[href="./index.html"]').forEach(link => (link.closest("p") || link).remove());
    body.querySelectorAll('a[href^="http"]').forEach(link => { link.target = "_blank"; link.rel = "noopener"; });
    doc.textContent = "";
    doc.append(...body.childNodes);
  }).catch(function() {
    doc.textContent = "লেখাটি আনা যায়নি। একবার পেছনে গিয়ে আবার খুলুন।";
  });
}

function renderSettingsSubPage(sub, host) {
  if (sub === "help") return renderGuidePage(host);
  if (sub === "font") return renderFontSettingsPage(host);
  if (sub === "privacy") return renderPrivacyPage(host);
  if (sub === "sources") {
    const doc = mk("div", "qx-inner-doc");
    doc.innerHTML = window.qxSourcesHtml();
    host.appendChild(doc);
    return;
  }
  if (sub === "tafsir") {
    host.appendChild(mk("p", "qx-pf-hint", "অফলাইনে পড়তে আগে ডাউনলোড করুন"));
    host.appendChild(qxSettingsChoiceList("auto_stories", typeof TAFSIRS !== "undefined" ? TAFSIRS : [], tafsirId, applyTafsir, "তাফসির সেটিংস সংরক্ষণ করা হয়েছে"));
  } else if (sub === "audio") {
    host.appendChild(qxSettingsChoiceList("headphones", typeof RECITERS !== "undefined" ? RECITERS : [], currentReciter, applyReciter, "অডিও সেটিংস সংরক্ষণ করা হয়েছে"));
  } else if (window.qxRenderBackupInto) {
    window.qxRenderBackupInto(host, sub.split("-")[1] || "");
  }
}

function renderSettingsPage() {
  const sub = QX_SETTINGS_SUBS[window.qxSettingsSub] ? window.qxSettingsSub : null;
  showOther(sub ? QX_SETTINGS_SUBS[sub] : "সেটিংস");
  app.textContent = "";
  const content = mk("div", "g-settings-panel");
  if (sub) {
    app.appendChild(content);
    renderSettingsSubPage(sub, content);
    return;
  }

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

  // Font is a page; all other settings open a bottom sheet.
  const settingsLinks = mk("div", "qx-settings-links");
  const openSettingsItem = kind => window.qxOpenSettingsPopup(kind);
  const arabicFontName = AR_FONTS.find(item => item[0] === appPrefs.arFont)?.[1] || AR_FONTS[0][1];
  const bengaliFontName = BN_FONTS.find(item => item[0] === appPrefs.bnFont)?.[1] || BN_FONTS[0][1];
  const savedTheme = lsGet("qx_theme_config", null);
  const themeName = savedTheme && (savedTheme.name_bn || savedTheme.name) || (savedTheme && savedTheme.id === "default" ? "Quranix" : "ডিফল্ট থিম");
  const displayNames = { light: "Light", dark: "Dark", system: "System" };
  const displayName = displayNames[window.qxGetDisplayMode()] || "System";
  const gestureCount = QX_GESTURES.filter(item => qxGestureOn(item.id)).length;
  const gestureSummary = gestureCount + "/" + QX_GESTURES.length + " জেসচার চালু · " + (appPrefs.reducedMotion ? "অ্যানিমেশন কম" : "স্বাভাবিক অ্যানিমেশন");
  const fontLink = qxRow("format_size", "ফন্ট কাস্টমাইজেশন", arabicFontName + " · " + bengaliFontName, () => openSettingsModal("font"));
  // Audio, tafsir and translation are picked from a dropdown on the card itself.
  const audioLink = pickCard("headphones", "অডিও", typeof RECITERS !== "undefined" ? RECITERS : [], currentReciter, applyReciter, "অডিও সেটিংস সংরক্ষণ করা হয়েছে", "তেলাওয়াতকারী");
  const tafsirLink = pickCard("auto_stories", "তাফসির", typeof TAFSIRS !== "undefined" ? TAFSIRS : [], tafsirId, applyTafsir, "তাফসির সেটিংস সংরক্ষণ করা হয়েছে", "অফলাইনে পড়তে আগে ডাউনলোড করুন");
  const translationLink = pickCard("translate", "অনুবাদ", QX_EDITIONS, currentEdition || "bn.bengali", applyEdition, "অনুবাদ সেটিংস সংরক্ষণ করা হয়েছে", "অফলাইনে পড়তে আগে ডাউনলোড করুন");
  const appearanceLink = qxRow("palette", "রং ও থিম", themeName + " · " + displayName, () => openSettingsItem("appearance"));
  const gestureLink = qxRow("swipe_right", "জেসচার ও অ্যানিমেশন", gestureSummary, () => openSettingsItem("gestures"));
  [fontLink, audioLink, tafsirLink, translationLink, appearanceLink, gestureLink].forEach(link => link.classList.add("qx-settings-card"));
  settingsLinks.append(fontLink, audioLink, tafsirLink, translationLink, appearanceLink, gestureLink);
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

  // Gesture and animation controls are available in their own bottom sheet.

  content.appendChild(body);
  app.appendChild(content);
}
// [PAGE: Settings] end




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
