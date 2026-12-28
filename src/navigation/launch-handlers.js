/* PWA launch handlers: shortcuts, public surah links and share target.
 * Loaded after navigation.js and before app-init.js, which invokes these handlers.
 */

// [PWA-SHORTCUTS: launch action from manifest shortcuts (?action=...)] start
/* Opening the app from manifest.json shortcuts or from a notification puts ?action=name in the URL (for example ./?action=qibla).
   Only the names in the list below work; any other value is ignored.
   No permission is needed and no device feature turns on by itself:
   the page that opens is the one the user would have opened from the bottom menu.
   To add a shortcut, add its name to this list and add a shortcut with the same name in manifest.json. */
var QX_LAUNCH_ACTIONS = {
  quran:   function(){ tab = "all"; renderTabs(); setMode("quran"); },
  resume:  function(){
    tab = "all"; renderTabs(); setMode("quran");
    if (typeof last === "undefined" || !last) return;
    const n = Number(last.n);
    if (last.t === "s" && n >= 1 && n <= 114) openSurah(n, last.y, last.ayah || 0);
    else if (last.t === "j" && n >= 1 && n <= 30) openJuz(n, last.y);
    else if (last.t === "m" && n >= 1 && n <= 610) {
      // Mushaf position: restore its layout first (stored as a plain string), then open that page.
      if (last.m === "indopak15" || last.m === "madina15") { try { localStorage.setItem("qx_mushaf_layout", last.m); } catch(e){} }
      if (typeof window.qxShowMushafPage === "function") window.qxShowMushafPage(n);
    }
  },
  prayer:  function(){ prayerSubTab = "times"; setMode("prayer"); },
  qibla:   function(){ prayerSubTab = "qibla"; setMode("prayer"); },
  audio:   function(){ if(typeof window.qxOpenFullSurahAudioPage === "function") window.qxOpenFullSurahAudioPage(); },
  tasbih:  function(){ setMode("tasbih"); },
  dua:     function(){ setMode("dua"); },
  hadith:  function(){ setMode("hadith"); },
  tracker: function(){ setMode("tracker"); },
  hijri:   function(){ setMode("hijri"); },
  library: function(){ try{ if(typeof setMode==="function") setMode("library"); else if(window.qxOpenLibrary) window.qxOpenLibrary(); else setMode("more"); }catch(e){ try{ setMode("more"); }catch(_){} } }
};
function qxHandleLaunchAction(){
  let action = "";
  try { action = new URLSearchParams(location.search).get("action") || ""; } catch(e){ return false; }
  if (!action) return false;
  const run = Object.prototype.hasOwnProperty.call(QX_LAUNCH_ACTIONS, action) ? QX_LAUNCH_ACTIONS[action] : null;
  // On refresh, remove ?action from the URL so the same action does not run again.
  try {
    const url = new URL(location.href);
    url.searchParams.delete("action");
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
  } catch(e){}
  if (!run) return false;
  try { run(); return true; } catch(e){ console.error("Quranix launch action failed:", e); return false; }
}
// [PWA-SHORTCUTS: launch action from manifest shortcuts (?action=...)] end
// [SURAH-DEEP-LINK: ?surah=N&ayah=M from the public surah pages opens that surah] start
/* Only whole numbers are accepted: surah 1-114, ayah 1-286. Anything else is ignored.
   The parameters are removed from the URL so a refresh does not open the surah again. */
function qxHandleSurahLink(){
  let params;
  try { params = new URLSearchParams(location.search); } catch(e){ return false; }
  if (!params.has("surah")) return false;
  const rawSurah = params.get("surah") || "";
  const rawAyah = params.get("ayah") || "";
  try {
    const url = new URL(location.href);
    url.searchParams.delete("surah");
    url.searchParams.delete("ayah");
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
  } catch(e){}
  if (!/^\d{1,3}$/.test(rawSurah)) return false;
  const n = Number(rawSurah);
  if (n < 1 || n > 114) return false;
  const ayah = /^\d{1,3}$/.test(rawAyah) && Number(rawAyah) >= 1 && Number(rawAyah) <= 286 ? Number(rawAyah) : 0;
  try {
    tab = "all"; renderTabs(); setMode("quran");
    openSurah(n, 0, ayah);
    return true;
  } catch(e){ console.error("Quranix surah link failed:", e); return false; }
}
// [SURAH-DEEP-LINK: ?surah=N&ayah=M from the public surah pages opens that surah] end
// [PWA-SHARE-TARGET: text shared from other apps (?share_text=...) opens global search] start
/* When the user shares to Quranix from another app, manifest.json share_target (GET) sends the text in the URL:
   ./?share_title=...&share_text=...&share_url=...
   The shared text is put into the global search box and the search runs.
   - text is used for the search, falling back to title; a link alone (no text) searches nothing.
   - At most 120 characters are used; nothing is stored or sent anywhere.
   - No permission is needed and no device feature turns on. */
function qxHandleShareTarget(){
  let params;
  try { params = new URLSearchParams(location.search); } catch(e){ return false; }
  if (!params.has("share_text") && !params.has("share_title") && !params.has("share_url")) return false;
  // Support both text and url, prefer text then title then url
  let raw = params.get("share_text") || params.get("share_title") || params.get("share_url") || "";
  // Clean URL params from location to avoid repeat on refresh
  try {
    const url = new URL(location.href);
    ["share_title", "share_text", "share_url"].forEach(function(k){ url.searchParams.delete(k); });
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
  } catch(e){}
  // If shared content is a URL with text, extract text part
  let text = raw.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);
  if (!text) return false;
  // Allow URL as search query (previously blocked) - show in global search
  const isUrlOnly = /^https?:\/\/\S+$/i.test(text);
  try {
    // Ensure Quran mode and global search popup open
    if (typeof QX_LAUNCH_ACTIONS !== "undefined" && QX_LAUNCH_ACTIONS.quran) QX_LAUNCH_ACTIONS.quran();
    else if (typeof setMode === "function") setMode("quran");
    if (typeof window.openGridPopup !== "function") {
      // Fallback: set search input directly if popup function missing
      const fallbackInput = document.getElementById("q") || document.getElementById("ppWordInput");
      if (fallbackInput) {
        fallbackInput.value = text;
        fallbackInput.dispatchEvent(new Event("input"));
        return true;
      }
      return false;
    }
    window.openGridPopup("search");
    const input = document.getElementById("ppWordInput");
    if (!input) return false;
    input.value = text;
    input.dispatchEvent(new Event("input"));
    if (isUrlOnly && typeof showToast === "function") showToast("লিংক শেয়ার হয়েছে, সার্চে দেখানো হচ্ছে");
    return true;
  } catch(e){ console.error("Quranix share target failed:", e); return false; }
}
// [PWA-SHARE-TARGET: text shared from other apps (?share_text=...) opens global search] end
