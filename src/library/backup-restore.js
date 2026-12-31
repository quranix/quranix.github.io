// [BACKUP-RESTORE: export, import, reset] start
function qxBuildBackupData(){
  const mushafLayout = String(localStorage.getItem("qx_mushaf_layout") || "").replace(/^"|"$/g, "") === "madina15" ? "madina15" : "indopak15";
  const mushafMaxPage = mushafLayout === "madina15" ? 604 : 610;
  const savedMushafPage = parseInt(localStorage.getItem("qx_mushaf_page"), 10);
  const mushafPage = Number.isInteger(savedMushafPage) && savedMushafPage >= 1 && savedMushafPage <= mushafMaxPage ? savedMushafPage : 1;
  return {
    app: "Quranix",
    version: QX_BACKUP_SCHEMA_VERSION,
    exportedAt: getLocalISO(),
    exportedAtUTC: new Date().toISOString(),
    tz: (typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : ''),
    tzOffsetMinutes: -new Date().getTimezoneOffset(),
    data: {
      saved: lsGet("saved", null),
      last: lsGet("last", null),
      notes: lsGet("notes", {}),
      highlights: lsGet("highlights", {}),
      readingHistory: lsGet("readingHistory", []),
      reading: lsGet("reading", null),
      qx_last_audio: lsGet("qx_last_audio", null),
      qx_audio_speed: lsGet("qx_audio_speed", 1),
      qx_audio_range: lsGet("qx_audio_range", null),
      qx_search_history: lsGet("qx_search_history", []),
      qx_search_fav: lsGet("qx_search_fav", []),
      qx_nav_history: lsGet("qx_nav_history", []),
      qx_reader_mode: lsGet("qx_reader_mode", "normal"),
      studyCollections: lsGet("studyCollections", []),
      flashcards: lsGet("flashcards", []),
      qx_reading_typography: lsGet("qx_reading_typography", null),
      goal: lsGet("goal", null),
      tasbih: lsGet("tasbih", null),
      loc: lsGet("loc", null),
      asr: lsGet("asr", 2),
      calcMethod: lsGet("calcMethod", "karachi"),
      tzMode: lsGet("tzMode", "auto"),
      dstAdd: lsGet("dstAdd", 0),
      prayerAlerts: lsGet("prayerAlerts", null),
      reminders: lsGet("quranix_reminders", null),
      tracker: lsGet("quranix_tracker", null),
      hifzMem: lsGet("quranix_hifz_mem", {}),
      hadithMem: lsGet("quranix_hadith_mem", {}),
      hadithRead: lsGet("quranix_hadith_read", {}),
      hadithBookmarks: lsGet("quranix_hadith_bookmarks", []),
      khatam: lsGet("quranix_khatam", null),
      edition: lsGet("edition", "bn.bengali"),
      reciter: lsGet("reciter", "Saood_ash-Shuraym_128kbps"),
      fs: parseInt(localStorage.getItem("fs")) || 30,
      theme: lsGet("theme", null),
      themeId: lsGet("qx_theme", "default"),
      gestures: qxGestureCfg(),
      trackerCard: lsGet("quranix_tracker_card_cfg", null),
      appPrefs,
      library: lsGet("qx_library", []),
      libraryBookmarks: lsGet("qx_library_bookmarks", {}),
      libraryNotes: lsGet("qx_library_notes", {}),
      libraryProgress: lsGet("qx_library_progress", {}),
      libraryCollections: lsGet("qx_library_collections", []),
      // Personal preferences and progress not covered by the earlier backup schema.
      asmaFav: lsGet("quranix_asma_fav", {}),
      asmaCount: lsGet("quranix_asma_count", {}),
      hadithDisplayOpts: lsGet("qx_hadith_display_opts", {ar:true,bn:true,en:true}),
      readerPrefs: qxReaderPrefsFromStorage(),
      mushafLayout: mushafLayout,
       mushafPage: mushafPage,
      autoScrollSpeed: (function(){
        const saved = lsGet("qx_reader_auto_scroll", {});
        const speed = Number(saved && saved.speed);
        return [18,24,30,36,48].includes(speed) ? speed : 24;
      })(),
      docFontSize: (function(){
        const size = parseInt(localStorage.getItem("qx_doc_font_size"), 10);
        return size >= 12 && size <= 32 ? size : null;
      })()
    }
  };
}
window.qxGetBackupJson = function(){ return JSON.stringify(qxBuildBackupData(), null, 2); };
// Data-only signature for auto-backup change checks (skips pretty-print and re-parse)
window.qxGetBackupDataSignature = function(){ return JSON.stringify(qxBuildBackupData().data); };

// Save a file into the phone's Downloads folder (APK only). Returns true when saved.
window.qxSaveToDownloads = async function(name, mime, data, isBase64){
  const cap = window.Capacitor, P = cap && cap.Plugins;
  if (!P || !P.Filesystem || !P.QuranixFileSave || typeof cap.isPluginAvailable !== "function" ||
      !cap.isPluginAvailable("QuranixFileSave")) return false;
  try {
    const opts = { path: name, data: data, directory: "CACHE" };
    if (!isBase64) opts.encoding = "utf8";
    const saved = await P.Filesystem.writeFile(opts);
    await P.QuranixFileSave.saveToDownloads({ uri: saved.uri, name: name, mime: mime });
    return true;
  } catch(e) { return false; }
};
window.qxBlobToBase64 = function(blob){
  return new Promise(function(resolve, reject){
    const reader = new FileReader();
    reader.onload = function(){ resolve(String(reader.result || "").split(",")[1] || ""); };
    reader.onerror = function(){ reject(reader.error || new Error("read failed")); };
    reader.readAsDataURL(blob);
  });
};

// Safety copy of current data, kept before a restore so it can be undone.
const QX_PRE_RESTORE_KEY = "quranix_pre_restore_snapshot"; // quranix_ prefix: cleared by full reset
const QX_LAST_BACKUP_KEY = "quranix_last_backup_at";
const QX_PRE_RESTORE_MAX = 600 * 1024; // chars; small so the restore itself never runs out of space
function qxClearRestoreSnapshot(){ try{ localStorage.removeItem(QX_PRE_RESTORE_KEY); }catch(e){} }
function qxSaveRestoreSnapshot(){
  try{
    const text = window.qxGetBackupJson();
    if(text.length > QX_PRE_RESTORE_MAX){ qxClearRestoreSnapshot(); return false; }
    localStorage.setItem(QX_PRE_RESTORE_KEY, JSON.stringify({ text: text }));
    return true;
  }catch(e){ qxClearRestoreSnapshot(); return false; }
}
// Last successful backup time (file export or Drive upload).
window.qxMarkBackupDone = function(){ try{ localStorage.setItem(QX_LAST_BACKUP_KEY, String(Date.now())); }catch(e){} };
window.qxLastBackupInfo = function(){
  try{
    const ts = parseInt(localStorage.getItem(QX_LAST_BACKUP_KEY), 10);
    if(!Number.isFinite(ts) || ts <= 0 || ts > Date.now() + 864e5) return null;
    const days = Math.floor((Date.now() - ts) / 864e5);
    const date = new Date(ts).toLocaleDateString("bn-BD", { day:"numeric", month:"long", year:"numeric" });
    return { ts: ts, days: days, date: date };
  }catch(e){ return null; }
};
window.qxPreRestoreInfo = function(){
  try{
    const r = JSON.parse(localStorage.getItem(QX_PRE_RESTORE_KEY) || "null");
    if(!r || typeof r.text !== "string") return null;
    const p = JSON.parse(r.text);
    return { text: r.text, at: String((p && p.exportedAt) || "").slice(0, 16).replace("T", " ") };
  }catch(e){ return null; }
};
window.qxUndoLastRestore = function(onDone){
  const info = window.qxPreRestoreInfo();
  if(!info){ showToast("আগের অবস্থার কপি পাওয়া যায়নি।"); return; }
  const file = new File([info.text], "quranix-pre-restore.json", { type: "application/json" });
  importUserBackup(file, function(){ qxClearRestoreSnapshot(); if(onDone) onDone(); }, null, { preview: true, undo: true, noSnapshot: true });
};
// Short summary shown before a restore is applied.
function qxBackupSummary(parsed, undo){
  const d = parsed.data || {};
  const n = v => Number(v || 0).toLocaleString("bn-BD");
  const sv = qxSavedFromBackup(d);
  const bm = sv && Array.isArray(sv.items) ? sv.items.length : 0;
  const notes = d.notes && typeof d.notes === "object" ? Object.keys(d.notes).length : 0;
  const when = String(parsed.exportedAt || "").slice(0, 16).replace("T", " ") || "অজানা";
  return (undo ? "আগের অবস্থার কপি" : "ব্যাকআপ") + "ের তারিখ: " + when
    + " · বুকমার্ক: " + n(bm) + " · নোট: " + n(notes) + "। এই ডেটা বর্তমান ডেটার জায়গায় বসবে।"
    + (undo ? "" : " Restore-এর আগে বর্তমান ডেটার একটি safety copy রাখা হবে, ভুল হলে Backup মেনু থেকে আগের অবস্থায় ফিরতে পারবেন।")
    + " Library-এর মূল ফাইল ও ডাউনলোড করা প্যাকেজ ব্যাকআপে থাকে না।";
}

async function exportUserBackup(){
  const text = window.qxGetBackupJson();
  if(new Blob([text]).size > QX_BACKUP_MAX_BYTES){
    showToast("ব্যাকআপ ৫ MB-এর বেশি। অপ্রয়োজনীয় নোট/ডেটা কমিয়ে আবার Export করুন।");
    return;
  }
  const fname = `quranix-backup-${todayStr()}.json`;
  if (await window.qxSaveToDownloads(fname, "application/json", text, false)) {
    window.qxMarkBackupDone();
    showToast("ব্যাকআপ Downloads ফোল্ডারে সংরক্ষিত: " + fname);
    return;
  }
  const CapP = window.Capacitor && window.Capacitor.Plugins;
  if (CapP && CapP.Filesystem && CapP.Share) {
    try {
      const saved = await CapP.Filesystem.writeFile({ path: fname, data: text, directory: "CACHE", encoding: "utf8" });
      await CapP.Share.share({ title: fname, files: [saved.uri], dialogTitle: "Quranix ব্যাকআপ সংরক্ষণ করুন" });
      window.qxMarkBackupDone();
      showToast("ব্যাকআপ ফাইল তৈরি হয়েছে");
      return;
    } catch(e) {
      if (/cancel/i.test(String((e && e.message) || e))) return;
    }
  }
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fname;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  window.qxMarkBackupDone();
  showToast("ব্যাকআপ ফাইল ডাউনলোড হয়েছে");
}

function qxCleanAsmaBackupMap(value, counts){
  if(!value || typeof value !== "object" || Array.isArray(value)) return null;
  const clean = {};
  Object.keys(value).forEach(function(key){
    if(!/^(?:[0-9]|[1-8][0-9]|9[0-8])$/.test(key)) return;
    const item = value[key];
    if(counts){
      if(Number.isSafeInteger(item) && item >= 0 && item <= 1000000000) clean[key] = item;
    }else if(item === true || item === 1){
      clean[key] = 1;
    }
  });
  return clean;
}

// Reader toggles that live outside appPrefs; invalid fields are dropped.
function qxReaderPrefsFromStorage(){
  const flag = key => localStorage.getItem(key) === "1";
  const font = Number(lsGet("tfpFont", 17));
  return {
    tafsirId: Number(lsGet("tafsirId", 164)),
    tajweed: flag("quranix_tajweed"),
    wordByWord: flag("quranix_ww"),
    autoPlayNext: lsGet("autoPlayNext", true) !== false,
    fullAudioRepeat: flag("qx_fa_repeat"),
    listView: lsGet("qxListView", "grid") === "list" ? "list" : "grid",
    tafsirFont: font >= 14 && font <= 26 ? Math.round(font) : 17,
    tafsirRoomy: !!lsGet("tfpRoomy", false)
  };
}
function qxCleanReaderPrefs(value){
  if(!value || typeof value !== "object" || Array.isArray(value)) return null;
  const clean = {};
  if(Number.isInteger(value.tafsirId) && TAFSIRS.some(t => Number(t[0]) === value.tafsirId)) clean.tafsirId = value.tafsirId;
  ["tajweed", "wordByWord", "autoPlayNext", "fullAudioRepeat", "tafsirRoomy"].forEach(function(key){
    if(typeof value[key] === "boolean") clean[key] = value[key];
  });
  if(value.listView === "grid" || value.listView === "list") clean.listView = value.listView;
  if(Number.isFinite(value.tafsirFont) && value.tafsirFont >= 14 && value.tafsirFont <= 26) clean.tafsirFont = Math.round(value.tafsirFont);
  return clean;
}

function qxCleanHadithDisplayBackup(value){
  if(!value || typeof value !== "object" || Array.isArray(value)) return null;
  const clean = {};
  ["ar","bn","en"].forEach(function(key){
    if(typeof value[key] === "boolean") clean[key] = value[key];
  });
  if(!Object.keys(clean).length) return null;
  if(!clean.ar && !clean.bn && !clean.en) clean.bn = true;
  return clean;
}

function qxSafeParseBackup(raw){
  try{
    const parsed = JSON.parse(raw);
    if(!parsed || parsed.app !== "Quranix" || !parsed.data || typeof parsed.data !== "object" || Array.isArray(parsed.data)) return null;
    // Missing version is accepted for legacy exports; reject malformed and newer schemas
    // rather than silently restoring fields with semantics this app does not understand.
    if(parsed.version !== undefined && (!Number.isInteger(parsed.version) || parsed.version < 1 || parsed.version > QX_BACKUP_SCHEMA_VERSION)) return null;
    const d = parsed.data;
    if ((d.saved !== undefined || d.bm !== undefined) && !qxSavedFromBackup(d)) return null;
    if(d.bm !== undefined && !Array.isArray(d.bm)) return null;
    if(d.notes !== undefined && (!d.notes || typeof d.notes !== "object" || Array.isArray(d.notes))) return null;
    if(d.hifzMem !== undefined) d.hifzMem=qxCleanHifzMem(d.hifzMem);
    if(d.hadithMem !== undefined) d.hadithMem=qxCleanHadithMem(d.hadithMem);
    if(d.hadithRead !== undefined) d.hadithRead=qxCleanHadithRead(d.hadithRead);
    if(d.hadithBookmarks !== undefined && !Array.isArray(d.hadithBookmarks)) return null;
    if(d.hadithBookmarks && d.hadithBookmarks.length > 10000) return null;
    if(d.khatam !== undefined && d.khatam !== null && (!d.khatam || typeof d.khatam !== "object" || Array.isArray(d.khatam))) return null;
    if(d.tzMode !== undefined){ const tzN = qxNormTz(d.tzMode); if(tzN === null) return null; d.tzMode = tzN; }
    if(d.dstAdd !== undefined && !Number.isFinite(d.dstAdd)) return null;
    if(d.fs !== undefined && (!Number.isFinite(d.fs) || d.fs < 20 || d.fs > 48)) return null;
    if(d.theme !== undefined && d.theme !== null && d.theme !== "dark" && d.theme !== "light" && d.theme !== "system") return null;
    if(d.themeId !== undefined && (typeof d.themeId !== "string" || !d.themeId.trim() || d.themeId.length > 64)) return null;
    if(d.gestures !== undefined && (!d.gestures || typeof d.gestures !== "object" || Array.isArray(d.gestures))) return null;
    if(d.trackerCard !== undefined && d.trackerCard !== null && (typeof d.trackerCard !== "object" || Array.isArray(d.trackerCard))) return null;
    if(d.appPrefs !== undefined && (!d.appPrefs || typeof d.appPrefs !== "object" || Array.isArray(d.appPrefs))) return null;
    if(d.asmaFav !== undefined){ d.asmaFav = qxCleanAsmaBackupMap(d.asmaFav, false); if(!d.asmaFav) return null; }
    if(d.asmaCount !== undefined){ d.asmaCount = qxCleanAsmaBackupMap(d.asmaCount, true); if(!d.asmaCount) return null; }
    if(d.hadithDisplayOpts !== undefined){ d.hadithDisplayOpts = qxCleanHadithDisplayBackup(d.hadithDisplayOpts); if(!d.hadithDisplayOpts) return null; }
    if(d.readerPrefs !== undefined){ d.readerPrefs = qxCleanReaderPrefs(d.readerPrefs); if(!d.readerPrefs) return null; }
    if(d.mushafLayout !== undefined && d.mushafLayout !== "indopak15" && d.mushafLayout !== "madina15") return null;
    const mushafPageLimit = d.mushafLayout === "madina15" ? 604 : 610;
    if(d.mushafPage !== undefined && (!Number.isInteger(d.mushafPage) || d.mushafPage < 1 || d.mushafPage > mushafPageLimit)) return null;
    if(d.autoScrollSpeed !== undefined && ![18,24,30,36,48].includes(d.autoScrollSpeed)) return null;
    if(d.docFontSize !== undefined && d.docFontSize !== null && (!Number.isInteger(d.docFontSize) || d.docFontSize < 12 || d.docFontSize > 32)) return null;
    if(d.notes !== undefined) d.notes = qxCleanNotes(d.notes);
    if(d.highlights !== undefined) d.highlights = qxCleanHighlights(d.highlights);
    if(d.readingHistory !== undefined) d.readingHistory = qxCleanReadingHistory(d.readingHistory);
    if(d.last !== undefined) d.last = qxCleanLast(d.last) || null;
    if(d.reading !== undefined) {
      const cleanReading = qxCleanReadingPosition(d.reading);
      if(cleanReading === undefined) return null;
      d.reading = cleanReading;
    }
    if(d.qx_reading_typography !== undefined && d.qx_reading_typography !== null) {
      const cleanTypography = qxCleanReadingTypography(d.qx_reading_typography);
      if(cleanTypography === undefined) return null;
      d.qx_reading_typography = cleanTypography;
    }
    if(d.qx_last_audio !== undefined) d.qx_last_audio = qxCleanAudioLast(d.qx_last_audio);
    if(d.qx_audio_speed !== undefined && (!Number.isFinite(d.qx_audio_speed) || d.qx_audio_speed < 0.25 || d.qx_audio_speed > 2)) d.qx_audio_speed = undefined;
    if(d.qx_audio_range !== undefined) d.qx_audio_range = qxCleanAudioRange(d.qx_audio_range);
    if(d.qx_search_history !== undefined) d.qx_search_history = qxCleanSearchHistory(d.qx_search_history);
    if(d.qx_search_fav !== undefined) d.qx_search_fav = qxCleanSearchFav(d.qx_search_fav);
    if(d.qx_nav_history !== undefined) d.qx_nav_history = qxCleanNavHistory(d.qx_nav_history);
    if(d.qx_reader_mode !== undefined) d.qx_reader_mode = qxCleanReaderMode(d.qx_reader_mode);
    if(d.studyCollections !== undefined) d.studyCollections = qxCleanStudyCollections(d.studyCollections);
    if(d.flashcards !== undefined) d.flashcards = qxCleanFlashcards(d.flashcards);
    if(d.goal !== undefined) d.goal = qxCleanGoal(d.goal);
    if(d.prayerAlerts !== undefined) d.prayerAlerts = qxCleanAlerts(d.prayerAlerts);
    if(d.reminders !== undefined) d.reminders = qxCleanReminders(d.reminders);
    if(d.tracker !== undefined) d.tracker = qxCleanTracker(d.tracker);
    if(d.hadithBookmarks !== undefined) d.hadithBookmarks = qxCleanHadithBookmarks(d.hadithBookmarks);
    if(d.khatam !== undefined) d.khatam = qxCleanKhatam(d.khatam);
    if(d.tasbih !== undefined) d.tasbih = qxCleanTasbih(d.tasbih);
    if(d.gestures !== undefined) d.gestures = qxCleanGestures(d.gestures);
    if(d.trackerCard !== undefined) d.trackerCard = qxCleanTrackerCardCfg(d.trackerCard);
    if(d.last !== undefined) d.last = qxCleanLast(d.last);
    if(d.loc !== undefined) d.loc = qxCleanLocation(d.loc);
    if(d.appPrefs !== undefined) d.appPrefs = qxCleanAppPrefs(d.appPrefs);
    return parsed;
  }catch(e){
    return null;
  }
}
window.qxSafeParseBackup = qxSafeParseBackup;

window.importUserBackup = importUserBackup;

function importUserBackup(file, onDone, onFail, opts){
  // onFail is called on every path where nothing was restored, so callers awaiting onDone never hang.
  const fail = () => { if(onFail) onFail(); };
  if(!file){ fail(); return; }
  if(file.size > QX_BACKUP_MAX_BYTES){
    showToast("ব্যাকআপ ফাইল অনেক বড় (সর্বোচ্চ ৫ MB)। সঠিক Quranix ব্যাকআপ দিন।");
    fail();
    return;
  }
  let reader;
  try { reader = new FileReader(); }
  catch(e){
    showToast("ব্যাকআপ ফাইল পড়ার ব্যবস্থা চালু করা যায়নি।");
    fail();
    return;
  }
  reader.onload = async () => {
    let backupText;
    try {
      backupText = new TextDecoder("utf-8", {fatal:true}).decode(reader.result);
    } catch(e) {
      showToast("ব্যাকআপ ফাইলের UTF-8 encoding সঠিক নয়।");
      fail();
      return;
    }
    const parsed = qxSafeParseBackup(backupText);
    if(!parsed){
      showToast("ফাইলটি পড়া যায়নি। সঠিক Quranix JSON ব্যাকআপ দিন।");
      fail();
      return;
    }

    // Optional preview: show what will be restored before touching any data.
    if(opts && opts.preview){
      const ok = await window.qxConfirmAsync(qxBackupSummary(parsed, !!opts.undo), {
        title: opts.undo ? "আগের অবস্থায় ফিরবেন?" : "ব্যাকআপ Restore করবেন?",
        okLabel: opts.undo ? "ফিরে যান" : "Restore", danger: true });
      if(!ok){ if(opts.onCancel) opts.onCancel(); else fail(); return; }
    }

    const d = parsed.data;
    const entries = [];
    const add = (key, value) => entries.push([key, value]);

    { const sv = qxSavedFromBackup(d); if(sv) add("saved", sv); }
    if(d.last) add("last", d.last);
    if(d.reading && typeof d.reading === "object") add("reading", d.reading);
    if(d.notes && typeof d.notes === "object" && !Array.isArray(d.notes)) add("notes", d.notes);
    if(d.highlights && typeof d.highlights === "object") add("highlights", d.highlights);
    if(Array.isArray(d.readingHistory)) add("readingHistory", d.readingHistory);
    if(d.qx_last_audio && typeof d.qx_last_audio === "object") add("qx_last_audio", d.qx_last_audio);
    if(Number.isFinite(d.qx_audio_speed)) add("qx_audio_speed", d.qx_audio_speed);
    if(d.qx_audio_range && typeof d.qx_audio_range === "object") add("qx_audio_range", d.qx_audio_range);
    if(Array.isArray(d.qx_search_history)) add("qx_search_history", d.qx_search_history);
    if(Array.isArray(d.qx_search_fav)) add("qx_search_fav", d.qx_search_fav);
    if(Array.isArray(d.qx_nav_history)) add("qx_nav_history", d.qx_nav_history);
    if(typeof d.qx_reader_mode === "string") add("qx_reader_mode", d.qx_reader_mode);
    if(Array.isArray(d.studyCollections)) add("studyCollections", d.studyCollections);
    if(Array.isArray(d.flashcards)) add("flashcards", d.flashcards);
    if(d.qx_reading_typography && typeof d.qx_reading_typography === "object") add("qx_reading_typography", d.qx_reading_typography);
    if(d.goal && Array.isArray(d.goal.readKeys)) add("goal", d.goal);
    if(d.tasbih && d.tasbih.c && typeof d.tasbih.c === "object") add("tasbih", d.tasbih);
    if(d.gestures && typeof d.gestures === "object") add("qxGestures", d.gestures);
    if(d.trackerCard && typeof d.trackerCard === "object") add("quranix_tracker_card_cfg", d.trackerCard);
    if(d.themeId && typeof d.themeId === "string") add("qx_theme", d.themeId);
    if(d.loc && Number.isFinite(d.loc.lat) && Number.isFinite(d.loc.lng) && typeof d.loc.n === "string") add("loc", d.loc);
    if(d.asr === 1 || d.asr === 2) add("asr", d.asr);
    if(d.calcMethod && CALC_METHODS[d.calcMethod]) add("calcMethod", d.calcMethod);
    if(typeof d.tzMode === "string") add("tzMode", d.tzMode);
    if(Number.isFinite(d.dstAdd)) add("dstAdd", d.dstAdd);
    if(d.prayerAlerts && d.prayerAlerts.prayers && typeof d.prayerAlerts.prayers === "object") add("prayerAlerts", d.prayerAlerts);
    if(d.reminders && Array.isArray(d.reminders.items)) add("quranix_reminders", d.reminders);
    if(d.hifzMem && typeof d.hifzMem === "object" && !Array.isArray(d.hifzMem)) add("quranix_hifz_mem", d.hifzMem);
    if(d.hadithMem && typeof d.hadithMem === "object" && !Array.isArray(d.hadithMem)) add("quranix_hadith_mem", d.hadithMem);
    if(d.hadithRead && typeof d.hadithRead === "object" && !Array.isArray(d.hadithRead)) add("quranix_hadith_read", d.hadithRead);
    if(Array.isArray(d.hadithBookmarks)) add("quranix_hadith_bookmarks", d.hadithBookmarks);
    if(d.khatam && typeof d.khatam === "object" && !Array.isArray(d.khatam)) add("quranix_khatam", d.khatam);
    if(d.tracker && typeof d.tracker === "object" && !Array.isArray(d.tracker)) add("quranix_tracker", d.tracker);
    if(d.edition && QX_BACKUP_EDITIONS.includes(d.edition)) add("edition", d.edition);
    if(d.reciter && RECITERS.some(r => r[0] === d.reciter)) add("reciter", d.reciter);
    if(Number.isFinite(d.fs) && d.fs >= 20 && d.fs <= 48) add("fs", d.fs);
    if(d.theme === "dark" || d.theme === "light" || d.theme === "system") add("theme", d.theme);
    if(d.appPrefs && typeof d.appPrefs === "object" && !Array.isArray(d.appPrefs)) add("appPrefs", { ...appPrefs, ...d.appPrefs });
    if(Array.isArray(d.library)) add("qx_library", d.library);
    if(d.libraryBookmarks && typeof d.libraryBookmarks === "object") add("qx_library_bookmarks", d.libraryBookmarks);
    if(d.libraryNotes && typeof d.libraryNotes === "object") add("qx_library_notes", d.libraryNotes);
    if(d.libraryProgress && typeof d.libraryProgress === "object") add("qx_library_progress", d.libraryProgress);
    if(Array.isArray(d.libraryCollections)) add("qx_library_collections", d.libraryCollections);
    if(d.asmaFav && typeof d.asmaFav === "object") add("quranix_asma_fav", d.asmaFav);
    if(d.asmaCount && typeof d.asmaCount === "object") add("quranix_asma_count", d.asmaCount);
    if(d.hadithDisplayOpts && typeof d.hadithDisplayOpts === "object") add("qx_hadith_display_opts", d.hadithDisplayOpts);
    const rp = d.readerPrefs;
    if(rp){
      if(rp.tafsirId !== undefined) add("tafsirId", rp.tafsirId);
      if(typeof rp.tajweed === "boolean") add("quranix_tajweed", rp.tajweed ? "1" : "0");
      if(typeof rp.wordByWord === "boolean") add("quranix_ww", rp.wordByWord ? "1" : "0");
      if(typeof rp.autoPlayNext === "boolean") add("autoPlayNext", rp.autoPlayNext);
      if(typeof rp.fullAudioRepeat === "boolean") add("qx_fa_repeat", rp.fullAudioRepeat ? "1" : "0");
      if(rp.listView) add("qxListView", rp.listView);
      if(rp.tafsirFont !== undefined) add("tfpFont", rp.tafsirFont);
      if(typeof rp.tafsirRoomy === "boolean") add("tfpRoomy", rp.tafsirRoomy);
    }
    if(d.mushafLayout === "indopak15" || d.mushafLayout === "madina15") {
      add("qx_mushaf_layout", d.mushafLayout);
      const maxMushafPage = d.mushafLayout === "madina15" ? 604 : 610;
      if(Number.isInteger(d.mushafPage) && d.mushafPage >= 1 && d.mushafPage <= maxMushafPage) {
        add("qx_mushaf_page", d.mushafPage);
      }
    }
    if([18,24,30,36,48].includes(d.autoScrollSpeed)) add("qx_reader_auto_scroll", {enabled:false,speed:d.autoScrollSpeed});
    if(Number.isInteger(d.docFontSize) && d.docFontSize >= 12 && d.docFontSize <= 32) add("qx_doc_font_size", d.docFontSize);

    const previousValues = new Map();
    // Snapshot every target key before changing anything. If a read fails, do not
    // enter rollback: some keys may not have a known previous value yet.
    try{
      entries.forEach(([key]) => previousValues.set(key, localStorage.getItem(key)));
    }catch(e){
      showToast("ব্যাকআপ রিস্টোরের আগে ডেটা যাচাই করা যায়নি। স্টোরেজ অনুমতি পরীক্ষা করুন।");
      fail();
      return;
    }
    const snapSaved = (opts && opts.noSnapshot) ? false : qxSaveRestoreSnapshot();
    if(!(opts && opts.noSnapshot) && !snapSaved){
      showToast("আগের ডেটার নিরাপদ কপি রাখা যায়নি। স্টোরেজে জায়গা করে আবার Restore করুন।");
      fail();
      return;
    }
    try{
      // Raw keys are plain strings in their own modules, so they must not be JSON-quoted.
      entries.forEach(([key, value]) => localStorage.setItem(key, QX_RAW_BACKUP_KEYS.has(key) ? String(value) : JSON.stringify(value)));
    }catch(e){
      qxClearRestoreSnapshot();
      // All old values are known; remove the partial import, then restore and verify snapshots.
      let rollbackComplete = true;
      entries.forEach(([key]) => {
        try{ localStorage.removeItem(key); }catch(rollbackError){ rollbackComplete = false; }
      });
      previousValues.forEach((value, key) => {
        if(value !== null){
          try{ localStorage.setItem(key, value); }catch(rollbackError){ rollbackComplete = false; }
        }
      });
      previousValues.forEach((value, key) => {
        try{
          if(localStorage.getItem(key) !== value) rollbackComplete = false;
        }catch(rollbackError){ rollbackComplete = false; }
      });
      if(!rollbackComplete){
        window.qxShowAlert("রিস্টোর ব্যর্থ হয়েছে এবং আগের সব ডেটা পুরোপুরি ফিরিয়ে আনা যায়নি। এই ডিভাইসে আর কোনো পরিবর্তন না করে আগে থাকা/ডাউনলোড করা ব্যাকআপ থেকে ডেটা পুনরুদ্ধার করুন।");
      }else if(e && (e.name === "QuotaExceededError" || e.name === "NS_ERROR_DOM_QUOTA_REACHED")){
        window.qxShowAlert("স্টোরেজ পূর্ণ — ব্যাকআপ রিস্টোর করা যায়নি। কিছু ডাটা/অফলাইন প্যাকেজ মুছে আবার চেষ্টা করুন।");
      }else{
        showToast("ব্যাকআপ রিস্টোর করা যায়নি। স্টোরেজ অনুমতি পরীক্ষা করুন।");
      }
      fail();
      return;
    }

    // Update in-memory state only after every storage write has succeeded.
    if(d.hifzMem && window.quranixHifz && typeof window.quranixHifz.setMem === "function") {
      window.quranixHifz.setMem(d.hifzMem);
    }
    { const sv = qxSavedFromBackup(d); if(sv) saved = sv; }
    if(d.last) last = d.last;
    if(d.notes && typeof d.notes === "object" && !Array.isArray(d.notes)) ayahNotes = d.notes;
    if(d.goal && Array.isArray(d.goal.readKeys)) goalData = d.goal;
    if(d.tasbih && d.tasbih.c && typeof d.tasbih.c === "object") ts = d.tasbih;
    if(d.loc && Number.isFinite(d.loc.lat) && Number.isFinite(d.loc.lng) && typeof d.loc.n === "string") loc = d.loc;
    if(d.asr === 1 || d.asr === 2) asrF = d.asr;
    if(d.calcMethod && CALC_METHODS[d.calcMethod]) calcMethodKey = d.calcMethod;
    if(typeof d.tzMode === "string") tzMode = d.tzMode;
    if(Number.isFinite(d.dstAdd)) dstAdd = d.dstAdd;
    if(d.prayerAlerts && d.prayerAlerts.prayers && typeof d.prayerAlerts.prayers === "object") alertCfg = d.prayerAlerts;
    if(d.edition && QX_BACKUP_EDITIONS.includes(d.edition)){
      currentEdition = d.edition;
      const trSel = document.getElementById("transSel");
      if(trSel) trSel.value = currentEdition;
    }
    if(d.reciter && RECITERS.some(r => r[0] === d.reciter)) currentReciter = d.reciter;
    if(Number.isFinite(d.fs) && d.fs >= 20 && d.fs <= 48){
      fs = d.fs;
      document.documentElement.style.setProperty("--qx-fs-ar-base", fs + "px");
    }
    if(d.theme === "dark" || d.theme === "light" || d.theme === "system"){
      window.qxSetDisplayMode(d.theme);
    }
    if(d.gestures && typeof d.gestures === "object") qxGestureApply();
    if(d.themeId && typeof d.themeId === "string" && window.qxThemesReady){
      window.qxThemesReady.then(function(themes){
        const selected=themes.find(function(item){ return item.id===d.themeId; });
        if(selected && !window.qxThemeIsExpired(d.themeId)) window.qxThemeApply(selected,true);
        else {
          const fallback=window.qxThemeFallback() || themes.find(function(item){ return item.id==="default"; }) || themes[0];
          if(fallback) window.qxThemeApply(fallback,true);
        }
      });
    }
    if(d.appPrefs && typeof d.appPrefs === "object" && !Array.isArray(d.appPrefs)){
      appPrefs = { ...appPrefs, ...d.appPrefs };
      applyAppPrefs();
    }

    // A restored backup may change prayer alerts, reminders, location, timezone,
    // or calculation settings. Refresh native schedules now instead of waiting
    // for the next app launch; disabled alerts must also cancel their old IDs.
    const notificationSyncs = [];
    if(typeof window.qxSyncPrayerNotifications === "function") {
      notificationSyncs.push(Promise.resolve().then(() => window.qxSyncPrayerNotifications()));
    }
    if(typeof window.qxSyncReminderNotifications === "function") {
      notificationSyncs.push(Promise.resolve().then(() => window.qxSyncReminderNotifications()));
    }
    const notificationResults = notificationSyncs.length
      ? await Promise.allSettled(notificationSyncs) : [];
    const notificationSyncFailed = notificationResults.some(function(result){
      return result.status !== "fulfilled" || result.value === false;
    });

    if(notificationSyncFailed && window.qxHasNativeNotifications && window.qxHasNativeNotifications()) {
      showToast("ব্যাকআপ রিস্টোর হয়েছে; তবে নোটিফিকেশন সময়সূচি আপডেট হয়নি। অনুমতি/Alarms & reminders সেটিংস পরীক্ষা করুন।");
    } else {
      showToast(snapSaved ? "ব্যাকআপ রিস্টোর হয়েছে! ভুল হলে Backup মেনু থেকে আগের অবস্থায় ফিরতে পারবেন।" : "ব্যাকআপ সফলভাবে রিস্টোর হয়েছে!");
    }
    if(onDone) onDone();
    renderHome();
    // Reader toggles are read once at module load, so reload to apply them.
    if(rp && Object.keys(rp).length) setTimeout(() => location.reload(), 900);
  };
  reader.onerror = () => { showToast("ব্যাকআপ ফাইলটি পড়া যায়নি। আবার চেষ্টা করুন।"); fail(); };
  reader.onabort = () => { showToast("ব্যাকআপ ফাইল পড়া বাতিল হয়েছে। আবার চেষ্টা করুন।"); fail(); };
  try { reader.readAsArrayBuffer(file); }
  catch(e){ showToast("ব্যাকআপ ফাইল পড়া শুরু করা যায়নি। আবার চেষ্টা করুন।"); fail(); }
}

async function resetAllAppData(){
  var _ok = await window.qxConfirmAsync("আপনি কি নিশ্চিত? আপনার বুকমার্ক, নোট, সেটিংস, অফলাইন অডিও ও ডাউনলোড করা কনটেন্ট মুছে যাবে।", { title:"সব ডেটা মুছে ফেলুন", okLabel:"মুছে ফেলুন", danger:true }); if(!_ok) return;
  if(typeof window.qxFullReset !== "function"){
    showToast("রিসেট ফাংশন পাওয়া যায়নি। পেজ রিফ্রেশ করে আবার চেষ্টা করুন।");
    return;
  }
  const resetComplete = await window.qxFullReset();
  if(!resetComplete){
    showToast("সব ডেটা মুছতে পারেনি। অন্য Quranix ট্যাব বন্ধ করে আবার চেষ্টা করুন।");
    return;
  }
  showToast("Quranix-এর সব স্থানীয় ডেটা রিসেট হয়েছে");
  setTimeout(() => location.reload(), 600);
}
// [BACKUP-RESTORE: export, import, reset] end