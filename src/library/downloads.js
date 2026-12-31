
// Download, offline and cache helpers
function qxP7DownloadHelpers(){
  // Offline badge: online/offline status
  function updateOfflineBadge(){
    const badge = document.querySelector('.offline-badge');
    if(!badge) return;
    const online = navigator.onLine;
    badge.classList.toggle('offline', !online);
    badge.innerHTML = '<span class="ms" data-nosnippet>' + (online ? 'wifi' : 'wifi_off') + '</span>' + (online ? 'অনলাইন' : 'অফলাইন — সংরক্ষিত');
  }
  window.addEventListener('online', updateOfflineBadge);
  window.addEventListener('offline', updateOfflineBadge);
  setTimeout(updateOfflineBadge, 500);
  // Download retry: if package failed, allow retry via existing runPackage
  document.addEventListener('click', (e) => {
    const retryBtn = e.target.closest('[data-qx-retry-package]');
    if(retryBtn){
      const type = retryBtn.dataset.qxRetryPackage;
      const id = retryBtn.dataset.qxRetryId;
      const label = retryBtn.dataset.qxRetryLabel || '';
      if(typeof runPackage === 'function') runPackage(type, id, label);
    }
    const cancelBtn = e.target.closest('[data-qx-cancel-package]');
    if(cancelBtn){
      const jobKey = cancelBtn.dataset.qxCancelPackage;
      // Cancel via jobPause / job cancel if available
      try{
        if(window._activeDownloadJobs && window._activeDownloadJobs[jobKey]){
          window._activeDownloadJobs[jobKey].cancelled = true;
        }
      }catch(err){}
    }
  });
  // Cache status: show sw.js version
  try{
    if('serviceWorker' in navigator){
      navigator.serviceWorker.getRegistration().then(reg => {
        const el = document.querySelector('.cache-status-version');
        if(el && reg) el.textContent = 'Cache: ' + (reg.active ? 'সক্রিয়' : 'প্রস্তুত');
      });
    }
  }catch(e){}
}
try{ qxP7DownloadHelpers(); }catch(e){}

/* [QURAN-PAGES] end */

/* ==========================================================================
 * Quranix Download Manager — component styles
 * Kept with the component so its UI and logic can be maintained together.
 * ========================================================================== */
(function () {
  'use strict';
  if (document.getElementById('qx-download-manager-styles')) return;
  var style = document.createElement('style');
  style.id = 'qx-download-manager-styles';
  style.textContent = `
.qx-dm-page { position:fixed; inset:0; z-index:99000; display:none; justify-content:center; background:var(--qx-bg); color:var(--qx-text-color); }
.qx-dm-page.is-open { display:flex; }
.qx-dm-shell { display:flex; flex-direction:column; width:100%; max-width:720px; height:100%; min-height:0; background:var(--qx-bg); color:var(--qx-text-color); }
.qx-dm-body { flex:1 1 auto; min-height:0; display:flex; flex-direction:column; gap:12px; padding:12px 12px calc(12px + env(safe-area-inset-bottom)); box-sizing:border-box; overflow-y:auto; overflow-x:hidden; -webkit-overflow-scrolling:touch; overscroll-behavior:contain; scrollbar-width:thin; }
.qx-dm-toast { position:fixed; left:50%; bottom:calc(24px + env(safe-area-inset-bottom)); transform:translateX(-50%); z-index:99500; max-width:calc(100% - 32px); box-sizing:border-box; padding:10px 16px; border:1px solid var(--qx-border); border-radius:var(--qx-radius-pill); background:var(--qx-card-bg); color:var(--qx-text-color); font-size:var(--qx-fs-sm); line-height:1.5; text-align:center; box-shadow:0 6px 20px rgba(0,0,0,.25); }
.qx-file-toolbar { display:flex; flex-wrap:nowrap; align-items:center; justify-content:space-between; gap:12px; margin:0 0 14px; }
.qx-file-path { display:flex; align-items:center; gap:9px; min-width:0; color:var(--qx-text-color); }
.qx-file-back { width:36px; height:36px; display:grid; place-items:center; border:1px solid var(--qx-border); border-radius:10px; background:var(--qx-card-bg); color:var(--qx-text-color); cursor:pointer; flex:none; }
.qx-file-view { flex:none; width:36px; height:36px; padding:0; border:1px solid var(--qx-border); border-radius:10px; background:var(--qx-card-bg); color:var(--qx-text-color); display:grid; place-items:center; cursor:pointer; }
.qx-file-chevron { position:absolute; right:10px; top:50%; transform:translateY(-50%); color:var(--qx-meta-color); font-size:20px; }
.qx-file-folders [data-qx-folder] { position:relative; }
.qx-file-folder.is-active { border-color:var(--qx-folder-accent,var(--qx-main-color)); background:color-mix(in srgb,var(--qx-folder-accent,var(--qx-main-color)) 12%,var(--qx-card-bg)); }
.qx-file-list { display:none; min-width:0; }
.qx-file-folders { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; margin:0 0 14px; }
.qx-file-list .dl-item { display:flex; align-items:center; justify-content:space-between; gap:12px; width:100%; box-sizing:border-box; text-align:left; background:var(--qx-card-bg); color:var(--qx-text-color); }
.qx-file-section-title { color:var(--qx-main-color); font-size:var(--qx-fs-md); font-weight:700; grid-column:1/-1; }
.qx-file-folder { position:relative; display:flex; flex-direction:row; align-items:center; gap:10px; min-width:0; width:100%; padding:13px 38px 13px 13px; border:1px solid var(--qx-border); border-radius:var(--qx-radius-lg); background:var(--qx-card-bg); color:var(--qx-text-color); text-align:left; cursor:pointer; transition:transform .12s ease, border-color .2s ease, background .2s ease; }
.qx-file-folder:active { transform:scale(.98); }
.qx-file-folder:focus-visible { outline:2px solid var(--qx-folder-accent,var(--qx-main-color)); outline-offset:2px; }
.qx-file-folder[data-qx-folder="translation"] { --qx-folder-accent:#3b82c4; }
.qx-file-folder[data-qx-folder="tafsir"] { --qx-folder-accent:#8a63c9; }
.qx-file-folder[data-qx-folder="audio"] { --qx-folder-accent:#d9822b; }
.qx-file-folder[data-qx-folder="mushaf"] { --qx-folder-accent:#b8913a; }
.qx-file-folder-text { display:flex; flex-direction:column; align-items:flex-start; gap:2px; min-width:0; }
.qx-file-folder b { font-size:var(--qx-fs-sm); line-height:1.4; }
.qx-file-folder small { color:var(--qx-meta-color); font-size:var(--qx-fs-xs); }
.qx-file-folder > .ms { width:42px; height:42px; display:grid; place-items:center; border-radius:12px; background:color-mix(in srgb,var(--qx-folder-accent,var(--qx-main-color)) 16%,transparent); color:var(--qx-folder-accent,var(--qx-main-color)); font-size:24px; flex:0 0 42px; }
.qx-file-storage { grid-column:1/-1; min-width:0; padding:16px; margin:0 0 4px; border:1px solid color-mix(in srgb,var(--qx-main-color) 28%,var(--qx-border)); border-radius:calc(var(--qx-radius-lg) + 4px); background:linear-gradient(135deg,var(--qx-main-soft),transparent 70%),var(--qx-card-bg); }
.qx-file-storage-head { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; margin-bottom:12px; }
.qx-file-storage-copy { display:flex; flex-direction:column; gap:2px; min-width:0; }
.qx-file-storage-label { color:var(--qx-meta-color); font-size:var(--qx-fs-xs); }
.qx-file-storage-used { color:var(--qx-text-color); font-size:var(--qx-fs-xl,22px); font-weight:800; line-height:1.25; }
.qx-file-storage-pct { flex:none; padding:4px 10px; border-radius:var(--qx-radius-pill); background:var(--qx-main-soft); color:var(--qx-main-color); font-size:var(--qx-fs-xs); font-weight:700; }
.qx-file-storage-pct:empty { display:none; }
.qx-file-storage-note { display:block; margin-top:8px; color:var(--qx-meta-color); font-size:var(--qx-fs-xs); }
.qx-file-storage-track { height:10px; overflow:hidden; border-radius:var(--qx-radius-pill); background:var(--qx-border); }
.qx-file-storage-track span { display:block; width:0; height:100%; border-radius:inherit; background:linear-gradient(90deg,color-mix(in srgb,var(--qx-main-color) 65%,transparent),var(--qx-main-color)); transition:width .4s ease; }
.qx-file-storage-track span.is-high { background:linear-gradient(90deg,#e0a030,#d96a2b); }
.qx-file-list .dl-item > div:first-child { flex:1 1 auto; min-width:0; }
.qx-file-list .dl-item b { display:block; color:var(--qx-text-color); font-size:var(--qx-fs-sm); line-height:1.5; }
.qx-file-list .dl-item small { display:block; color:var(--qx-meta-color); font-size:var(--qx-fs-xs); line-height:1.5; }
.qx-file-item-actions { display:flex; flex:0 1 auto; align-items:center; justify-content:flex-end; flex-wrap:wrap; gap:6px; }
.qx-file-list [data-qx-all-section] { margin:16px 0 8px; }
.qx-dl-empty { display:flex; flex-direction:column; align-items:center; gap:6px; padding:22px 16px; margin:0 0 8px; border:1px dashed var(--qx-border); border-radius:var(--qx-radius-lg); color:var(--qx-meta-color); text-align:center; }
.qx-dl-empty > .ms { font-size:30px; color:var(--qx-main-color); }
.qx-dl-empty b { color:var(--qx-text-color); font-size:var(--qx-fs-sm); }
.qx-dl-empty small { font-size:var(--qx-fs-xs); line-height:1.5; }
.qx-file-list .dl-item > * { text-align:left; }
.qx-file-list .dl-item .ms { flex:0 0 auto; }
.qx-dl-card { position:relative; overflow:hidden; display:flex; align-items:center; gap:12px; width:100%; box-sizing:border-box; padding:12px 12px 12px 15px; margin:0 0 8px; border:1px solid var(--qx-border); border-radius:var(--qx-radius-lg); background:var(--qx-card-bg); color:var(--qx-text-color); text-align:left; transition:border-color .2s ease, background .2s ease; }
.qx-dl-card::before { content:''; position:absolute; top:0; bottom:0; left:0; width:3px; background:transparent; transition:background .2s ease; }
.qx-dl-card:has(.qx-dl-state.is-done) { border-color:color-mix(in srgb,var(--qx-main-color) 38%,var(--qx-border)); }
.qx-dl-card:has(.qx-dl-state.is-done)::before { background:var(--qx-main-color); }
.qx-dl-card:has(.qx-dl-progress.is-active) { border-color:var(--qx-main-color); background:linear-gradient(90deg,var(--qx-main-soft),transparent 60%),var(--qx-card-bg); }
.qx-dl-card:has(.qx-dl-progress.is-active)::before { background:var(--qx-main-color); }
.qx-dl-ico { position:relative; flex:0 0 42px; width:42px; height:42px; display:grid; place-items:center; border-radius:12px; background:var(--qx-border); color:var(--qx-meta-color); transition:background .2s ease, color .2s ease; }
.qx-dl-card:has(.qx-dl-state.is-done) .qx-dl-ico, .qx-dl-card:has(.qx-dl-progress.is-active) .qx-dl-ico { background:var(--qx-main-soft); color:var(--qx-main-color); }
.qx-dl-card:has(.qx-dl-state.is-done) .qx-dl-ico::after { content:'\\2713'; position:absolute; right:-4px; bottom:-4px; width:17px; height:17px; display:grid; place-items:center; border:2px solid var(--qx-card-bg); border-radius:50%; background:var(--qx-main-color); color:var(--qx-card-bg); font-size:10px; font-weight:800; line-height:1; box-sizing:content-box; }
.qx-dl-card:has(.qx-dl-progress.is-active) .qx-dl-ico { animation:qx-dl-pulse 1.4s ease-in-out infinite; }
@keyframes qx-dl-in { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:none; } }
@keyframes qx-dl-pop { 0% { transform:scale(.4); } 70% { transform:scale(1.25); } 100% { transform:scale(1); } }
.qx-dl-card { animation:qx-dl-in .25s ease both; }
.qx-dl-card:has(.qx-dl-state.is-done) .qx-dl-ico::after { animation:qx-dl-pop .3s ease; }
@keyframes qx-dl-pulse { 0%,100% { transform:scale(1); } 50% { transform:scale(1.07); } }
@media (prefers-reduced-motion:reduce) { .qx-dl-card, .qx-dl-card:has(.qx-dl-state.is-done) .qx-dl-ico::after, .qx-dl-card:has(.qx-dl-progress.is-active) .qx-dl-ico { animation:none; } }
.qx-dl-ico .ms { font-size:24px; }
.qx-dl-body { flex:1 1 auto; min-width:0; display:flex; flex-direction:column; gap:3px; }
.qx-dl-title { font-size:var(--qx-fs-sm); font-weight:700; line-height:1.45; color:var(--qx-text-color); overflow-wrap:anywhere; }
.qx-dl-sub { font-size:var(--qx-fs-xs); line-height:1.45; color:var(--qx-meta-color); overflow-wrap:anywhere; }
.qx-dl-state { display:inline-flex; align-items:center; gap:6px; font-size:var(--qx-fs-xs); line-height:1.4; color:var(--qx-meta-color); }
.qx-dl-state::before { content:''; width:7px; height:7px; border-radius:50%; background:currentColor; flex:none; }
.qx-dl-state.is-done { color:var(--qx-main-color); }
.qx-dl-act { display:flex; align-items:center; gap:6px; flex:0 0 auto; }
.qx-dl-act button { display:inline-flex; align-items:center; justify-content:center; gap:5px; width:auto; min-width:0; min-height:38px; margin:0; padding:8px 14px; border:1px solid var(--qx-border); border-radius:var(--qx-radius-pill); background:transparent; color:var(--qx-text-color); font:inherit; font-size:var(--qx-fs-xs); font-weight:700; line-height:1.3; white-space:nowrap; cursor:pointer; transition:background .15s ease, color .15s ease, border-color .15s ease; }
.qx-dl-act button .ms { font-size:17px; line-height:1; }
.qx-dl-act button.qx-dl-progress-button { border-color:var(--qx-main-color); background:linear-gradient(90deg,var(--qx-main-soft) 0 var(--qx-dl-progress,0%),transparent var(--qx-dl-progress,0%)); }
.qx-dl-progress { display:none; width:100%; height:6px; margin-top:6px; overflow:hidden; border-radius:var(--qx-radius-pill); background:var(--qx-border); }
.qx-dl-progress.is-active { display:block; }
.qx-dl-progress span { display:block; width:0; height:100%; border-radius:inherit; background:linear-gradient(90deg,color-mix(in srgb,var(--qx-main-color) 65%,transparent),var(--qx-main-color)); transition:width .3s ease; }
.qx-audio-all-button { display:flex; align-items:center; justify-content:flex-start; gap:12px; width:100%; min-height:62px; padding:10px 14px; margin:0 0 8px; border:1px solid color-mix(in srgb,var(--qx-main-color) 55%,var(--qx-border)); border-radius:calc(var(--qx-radius-lg) + 2px); background:linear-gradient(135deg,var(--qx-main-soft),transparent 75%),var(--qx-card-bg); color:var(--qx-text-color); font:inherit; text-align:left; cursor:pointer; transition:transform .12s ease, border-color .2s ease; }
.qx-audio-all-button:active { transform:scale(.99); }
.qx-audio-all-button:focus-visible { outline:2px solid var(--qx-main-color); outline-offset:2px; }
.qx-audio-all-button[data-qx-stop="1"] { border-color:#d96a2b; }
.qx-audio-all-icon { width:42px; height:42px; display:grid; place-items:center; border-radius:12px; background:var(--qx-main-color); color:var(--qx-card-bg); flex:none; }
.qx-audio-all-end { margin-left:auto; display:grid; place-items:center; color:var(--qx-main-color); flex:none; }
.qx-audio-all-button svg { width:24px; height:24px; }
.qx-audio-all-row { display:flex; align-items:stretch; gap:8px; margin:0 0 8px; }
.qx-audio-all-row .qx-audio-all-button { flex:1; min-width:0; margin:0; }
.qx-audio-all-delete { flex:0 0 52px; display:grid; place-items:center; border:1px solid #e5534b; border-radius:calc(var(--qx-radius-lg) + 2px); background:transparent; color:#e5534b; cursor:pointer; }
.qx-audio-all-delete[hidden] { display:none; }
.qx-audio-all-delete svg { width:22px; height:22px; }
.qx-dl-delete svg { width:16px; height:16px; flex:none; }
.qx-dl-act button.qx-dl-icon { flex:0 0 40px; width:40px; height:40px; min-height:40px; padding:0; }
.qx-dl-icon svg { width:20px; height:20px; }
.qx-job-min { flex:0 0 36px; width:36px; height:36px; display:grid; place-items:center; padding:0; border:1px solid var(--qx-border); border-radius:50%; background:transparent; color:var(--qx-text-color); cursor:pointer; }
.qx-job-min svg { width:18px; height:18px; }
.qx-audio-all-copy { display:flex; flex-direction:column; align-items:flex-start; gap:2px; min-width:0; }
.qx-audio-all-copy b { font-size:var(--qx-fs-sm); line-height:1.4; }
.qx-audio-all-copy small { color:var(--qx-meta-color); font-size:var(--qx-fs-xs); }
.qx-dl-act button.is-primary { border-color:var(--qx-main-color); background:var(--qx-main-color); color:var(--qx-card-bg); }
.qx-dl-act button.is-quiet { border-color:transparent; color:var(--qx-meta-color); }
.qx-dl-act button.is-quiet:hover, .qx-dl-act button.is-quiet:focus-visible { border-color:var(--qx-border); color:var(--qx-text-color); }
.qx-dl-act button.qx-dl-delete, .qx-dl-act button.qx-dl-delete:hover { gap:6px; color:#e5534b; }
.qx-dl-act button:focus-visible { outline:2px solid var(--qx-main-color); outline-offset:2px; }
.qx-file-path b { font-size:var(--qx-fs-lg); }
.qx-file-path small { color:var(--qx-meta-color); font-size:var(--qx-fs-xs); }
.qx-file-view.is-active { color:var(--qx-main-color); border-color:var(--qx-main-color); background:var(--qx-main-soft); }
.qx-file-path > .ms { color:var(--qx-main-color); font-size:22px; }
.qx-file-list .dl-item.qx-set-row > button { flex:0 0 auto; display:flex; align-items:center; gap:8px; width:auto; min-height:44px; align-self:center; margin:0; padding:0; border:0; background:transparent; color:var(--qx-meta-color); font:inherit; font-size:var(--qx-fs-xs); font-weight:700; white-space:nowrap; cursor:pointer; }
.qx-switch-track { position:relative; width:44px; height:24px; border-radius:12px; background:var(--qx-border); transition:background .15s ease; }
.qx-switch-track::after { content:""; position:absolute; top:3px; left:3px; width:18px; height:18px; border-radius:50%; background:#fff; box-shadow:0 1px 3px rgba(0,0,0,.35); transition:transform .15s ease; }
.qx-set-row > button[aria-checked="true"] { color:var(--qx-main-color); }
.qx-set-row > button[aria-checked="true"] .qx-switch-track { background:var(--qx-main-color); }
.qx-set-row > button[aria-checked="true"] .qx-switch-track::after { transform:translateX(20px); }
.qx-net-card { display:flex; flex-direction:column; gap:10px; padding:14px; margin:0 0 8px; border:1px solid var(--qx-border); border-radius:var(--qx-radius-lg); background:var(--qx-card-bg); }
.qx-net-card b { color:var(--qx-text-color); font-size:var(--qx-fs-sm); }
.qx-net-card small { color:var(--qx-meta-color); font-size:var(--qx-fs-xs); line-height:1.6; }
.qx-net-seg { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:8px; }
.qx-net-seg button { display:flex; align-items:center; gap:12px; min-width:0; min-height:56px; margin:0; padding:10px 12px; border:1px solid var(--qx-border); border-radius:var(--qx-radius-lg); background:transparent; color:var(--qx-text-color); font:inherit; text-align:left; line-height:1.4; cursor:pointer; transition:background .15s ease, border-color .15s ease; }
.qx-net-seg button svg { flex:0 0 22px; width:22px; height:22px; color:var(--qx-meta-color); }
.qx-net-text { display:flex; flex:1; flex-direction:column; min-width:0; }
.qx-net-dot { flex:0 0 18px; width:18px; height:18px; box-sizing:border-box; border:2px solid var(--qx-meta-color); border-radius:50%; }
.qx-net-seg button.is-active { border-color:var(--qx-main-color); background:var(--qx-main-soft); }
.qx-net-seg button.is-active svg { color:var(--qx-main-color); }
.qx-net-seg button.is-active .qx-net-dot { border:6px solid var(--qx-main-color); }
.qx-net-seg button:focus-visible { outline:2px solid var(--qx-main-color); outline-offset:2px; }
@media(max-width:599px) {
  .qx-file-folder { padding:11px 34px 11px 11px; }
  .qx-file-toolbar { align-items:center; }
  .qx-file-list.is-grid { grid-template-columns:1fr; }
}
  `;
  document.head.appendChild(style);
})();
 
/* [DOWNLOAD-MANAGER] start
 * Restores offline audio storage, offline content storage,
 * quranixPackageStore and the Download Manager popup.
 *
 * No background/default downloads. Every download starts only
 * after a direct user click.
 */
(function () {
  'use strict';

  // A previous partial initialization must not block a clean retry.
  if (window.__qxDownloadManagerLoaded && typeof window.renderDownloadsPopup === 'function') return;
  window.__qxDownloadManagerLoaded = true;

  var AUDIO_DB = 'quranix-audio';
  var AUDIO_STORE = 'audio';
  var CONTENT_DB = 'quranix-content';
  var CONTENT_STORE = 'chapters';

  var audioConnections = new Set();
  var contentConnections = new Set();
  var activeJob = null;
  var startingJob = false;
  var surahBatch = null; // the running "download all surahs" loop
  var renderSequence = 0;
  var currentFolder = null;
  var settingsOpen = false;
  var jobMinimized = false;
  var pageEl = null;
  var pageNavUp = null;
  var prevBodyOverflow = '';
  var fullAudioPollTimer = null;
  var fullAudioRenderToken = 0;
  var fullAudioStatusesCache = [];
  var refreshRowsNow = null;

  function safeJsonParse(value, fallback) {
    try {
      var parsed = JSON.parse(value);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function readAudioMeta() {
    try {
      return safeJsonParse(localStorage.getItem('quranix_dl_meta') || '{}', {});
    } catch (error) {
      return {};
    }
  }

  function writeAudioMeta(value) {
    localStorage.setItem('quranix_dl_meta', JSON.stringify(value || {}));
  }

  function readPackageMeta() {
    try {
      return safeJsonParse(localStorage.getItem('quranix_content_packages') || '{}', {});
    } catch (error) {
      return {};
    }
  }

  function writePackageMeta(value) {
    localStorage.setItem('quranix_content_packages', JSON.stringify(value || {}));
  }

  var SETTINGS_KEY = 'quranix_dm_settings';

  // networkMode: 'wifi' (Wi-Fi only), 'mobile' (any network) or 'ask' (ask on cellular/unknown networks).
  // The old boolean mobileData is still written (mobileData = networkMode === 'mobile')
  // and read as a fallback, because the app modules fall back to it.
  function readSettings() {
    var defaults = { confirmAudio: true, networkMode: 'ask' };
    try {
      var stored = safeJsonParse(localStorage.getItem(SETTINGS_KEY) || '{}', {});
      var merged = Object.assign(defaults, stored);
      if (['wifi', 'mobile', 'ask'].indexOf(stored.networkMode) < 0) {
        merged.networkMode = stored.mobileData ? 'mobile' : 'ask';
      }
      return merged;
    } catch (error) {
      return defaults;
    }
  }

  function writeSettings(patch) {
    try {
      var next = Object.assign(readSettings(), patch);
      next.mobileData = next.networkMode === 'mobile';
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    } catch (error) {}
  }

  // 'ask' mode: set when the person approves a download on cellular data.
  // Set when the person approves the prompt. It covers only the download that asked.
  var lastGrant = false;
  var webSurahGrant = false;
  // True when this download must not use the current network without approval.
  function jobBlocked(item, kind) {
    if (kind === 'none') return true;
    if (kind === 'wifi') return false;
    var mode = networkMode();
    if (mode === 'mobile') return !!(item && item.large && !item.metered);
    if (mode === 'wifi' && kind === 'cellular') return true;
    return !(item && item.metered);
  }

  function packageKey(type, id) {
    return String(type) + '|' + String(id);
  }

  function pad3(value) {
    return String(value).padStart(3, '0');
  }

  function audioKey(reciter, surah, ayah) {
    return String(reciter) + '/' + pad3(surah) + pad3(ayah);
  }

  function audioUrl(reciter, surah, ayah) {
    return 'https://everyayah.com/data/' + encodeURIComponent(reciter) +
      '/' + pad3(surah) + pad3(ayah) + '.mp3';
  }

  function getCurrentReciter() {
    return typeof currentReciter !== 'undefined'
      ? currentReciter
      : 'Saood_ash-Shuraym_128kbps';
  }

  function openDb(name, version, storeName, connectionSet) {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) {
        reject(new Error('এই browser-এ IndexedDB সমর্থিত নয়'));
        return;
      }

      var request;
      try {
        request = indexedDB.open(name, version);
      } catch (error) {
        reject(error);
        return;
      }

      request.onupgradeneeded = function () {
        var db = request.result;
        if (!db.objectStoreNames.contains(storeName)) {
          db.createObjectStore(storeName);
        }
      };

      request.onsuccess = function () {
        var db = request.result;
        connectionSet.add(db);
        db.onversionchange = function () {
          try { db.close(); } catch (error) {}
          connectionSet.delete(db);
        };
        resolve(db);
      };

      request.onerror = function () {
        reject(request.error || new Error('Database খুলতে সমস্যা হয়েছে'));
      };

      request.onblocked = function () {
        reject(new Error('Database অন্য tab-এ ব্যবহৃত হচ্ছে; অন্য tab বন্ধ করে আবার চেষ্টা করুন'));
      };
    });
  }

  function closeDb(db, connectionSet) {
    if (!db) return;
    connectionSet.delete(db);
    try { db.close(); } catch (error) {}
  }

  function dbRequest(db, storeName, mode, operation) {
    return new Promise(function (resolve, reject) {
      var transaction;
      var request;

      try {
        transaction = db.transaction(storeName, mode);
        request = operation(transaction.objectStore(storeName));
      } catch (error) {
        closeDb(db, storeName === AUDIO_STORE ? audioConnections : contentConnections);
        reject(error);
        return;
      }

      if (request) {
        request.onsuccess = function () {
          var result = request.result;
          if (mode === 'readonly') {
            closeDb(db, storeName === AUDIO_STORE ? audioConnections : contentConnections);
            resolve(result === undefined ? null : result);
          }
        };
        request.onerror = function () {
          var set = storeName === AUDIO_STORE ? audioConnections : contentConnections;
          closeDb(db, set);
          reject(request.error || transaction.error || new Error('Database request ব্যর্থ'));
        };
      }

      if (mode === 'readwrite') {
        transaction.oncomplete = function () {
          closeDb(db, storeName === AUDIO_STORE ? audioConnections : contentConnections);
          resolve(true);
        };
        transaction.onerror = function () {
          var set = storeName === AUDIO_STORE ? audioConnections : contentConnections;
          closeDb(db, set);
          reject(transaction.error || new Error('Database transaction ব্যর্থ'));
        };
        transaction.onabort = function () {
          var set = storeName === AUDIO_STORE ? audioConnections : contentConnections;
          closeDb(db, set);
          reject(transaction.error || new Error('Database transaction বাতিল হয়েছে'));
        };
      }
    });
  }

  function audioDb() {
    return openDb(AUDIO_DB, 1, AUDIO_STORE, audioConnections);
  }

  function contentDb() {
    return openDb(CONTENT_DB, 1, CONTENT_STORE, contentConnections);
  }

  async function audioGet(key) {
    var db = await audioDb();
    return dbRequest(db, AUDIO_STORE, 'readonly', function (store) {
      return store.get(key);
    });
  }

  async function audioPut(key, value) {
    var db = await audioDb();
    return dbRequest(db, AUDIO_STORE, 'readwrite', function (store) {
      return store.put(value, key);
    });
  }

  async function audioDelete(key) {
    var db = await audioDb();
    return dbRequest(db, AUDIO_STORE, 'readwrite', function (store) {
      return store.delete(key);
    });
  }

  async function audioKeys() {
    var db = await audioDb();
    return dbRequest(db, AUDIO_STORE, 'readonly', function (store) {
      return store.getAllKeys();
    });
  }

  async function contentGet(key) {
    var db = await contentDb();
    return dbRequest(db, CONTENT_STORE, 'readonly', function (store) {
      return store.get(key);
    });
  }

  async function contentPut(key, value) {
    var db = await contentDb();
    return dbRequest(db, CONTENT_STORE, 'readwrite', function (store) {
      return store.put(value, key);
    });
  }

  async function contentDelete(key) {
    var db = await contentDb();
    return dbRequest(db, CONTENT_STORE, 'readwrite', function (store) {
      return store.delete(key);
    });
  }

  function closeAudioConnections() {
    Array.from(audioConnections).forEach(function (db) {
      closeDb(db, audioConnections);
    });
  }

  function closeContentConnections() {
    Array.from(contentConnections).forEach(function (db) {
      closeDb(db, contentConnections);
    });
  }

  window.qxCloseOfflineAudioConnections = closeAudioConnections;
  window.qxCloseOfflineContentConnections = closeContentConnections;

  window.qxAudioDb = {
    get: audioGet,
    put: audioPut,
    del: audioDelete,
    keys: audioKeys,
    keyFor: audioKey,
    urlFor: audioUrl,
    reciterNow: getCurrentReciter
  };

  // Full-surah audio is stored in Android's public Download/Quranix folder.
  // Browsers keep their offline copy in Cache Storage because they cannot
  // silently write into the device's public Downloads directory.
  var FULL_AUDIO_CACHE = 'quranix-full-surah-audio-v1';
  var FULL_AUDIO_MANIFEST = 'https://quranix.github.io/quranix-audio/audio/surah-audio-manifest.json';
  var fullAudioManifestPromise = null;
  // Browser downloads in progress: surah number -> bytes so far and a way to stop.
  var webDownloads = new Map();

  function stopWebSurahDownloads() {
    if (surahBatch) surahBatch.stopped = true;
    webDownloads.forEach(function (job) { job.controller.abort(); });
    webDownloads.clear();
  }

  function webDownloadStatus(number, fileName) {
    var job = webDownloads.get(Number(number));
    if (!job) return null;
    return {
      number: Number(number),
      fileName: fileName,
      status: 'running',
      bytesDownloaded: job.received,
      totalBytes: job.total
    };
  }

  function fullAudioNativePlugin() {
    var cap = window.Capacitor;
    if (!cap || typeof cap.isPluginAvailable !== 'function' ||
        !cap.isPluginAvailable('QuranixAudioDownloads')) return null;
    return cap.Plugins && cap.Plugins.QuranixAudioDownloads
      ? cap.Plugins.QuranixAudioDownloads
      : null;
  }

  function fullAudioUrl(fileName) {
    // Surah audio lives in the separate quranix-audio repository.
    var base = 'https://quranix.github.io/quranix-audio/';
    return new URL('audio/' + encodeURIComponent(fileName), base).href;
  }

  function loadFullAudioManifest() {
    if (fullAudioManifestPromise) return fullAudioManifestPromise;
    fullAudioManifestPromise = fetch(FULL_AUDIO_MANIFEST, { cache: 'no-store' })
      .then(function (response) {
        if (!response.ok) throw new Error('সূরা অডিওর তালিকা পাওয়া যায়নি');
        return response.text();
      })
      .then(function (text) {
        if (!text || !text.trim()) {
          throw new Error('সূরা অডিওর তালিকা খালি পাওয়া গেছে');
        }

        var rows;
        try {
          rows = JSON.parse(text);
        } catch (error) {
          throw new Error('সূরা অডিওর তালিকার JSON সঠিক নয়');
        }

        if (!Array.isArray(rows) || rows.length !== 114) {
          throw new Error('সূরা অডিওর তালিকায় ১১৪টি ফাইল নেই');
        }

        var seen = {};
        var normalized = rows.map(function (item) {
          var number = Number(item && item.number);
          var file = String(item && item.file || '').trim();
          if (!Number.isInteger(number) || number < 1 || number > 114 || !file || seen[number]) {
            throw new Error('সূরা অডিওর তালিকায় ভুল বা ডুপ্লিকেট তথ্য রয়েছে');
          }
          seen[number] = true;
          return { number: number, file: file, bytes: Number(item && item.bytes) || 0 };
        }).sort(function (a, b) { return a.number - b.number; });

        if (normalized.some(function (item, index) { return item.number !== index + 1; })) {
          throw new Error('সূরা অডিওর তালিকায় ১১৪টি সূরার ক্রম সঠিক নয়');
        }
        try {
          localStorage.setItem('qx_full_surah_audio_manifest', JSON.stringify(normalized));
        } catch (error) {}
        return normalized;
      })
      .catch(function (error) {
        try {
          var cached = JSON.parse(localStorage.getItem('qx_full_surah_audio_manifest') || 'null');
          if (Array.isArray(cached) && cached.length === 114) {
            var cachedSeen = {};
            var fallback = cached.map(function (item) {
              var number = Number(item && item.number);
              var file = String(item && item.file || '').trim();
              if (!Number.isInteger(number) || number < 1 || number > 114 || !file || cachedSeen[number]) {
                throw new Error('Cached audio manifest is invalid');
              }
              cachedSeen[number] = true;
              return { number: number, file: file, bytes: Number(item && item.bytes) || 0 };
            }).sort(function (a, b) { return a.number - b.number; });
            if (fallback.every(function (item, index) { return item.number === index + 1; })) {
              return fallback;
            }
          }
        } catch (cacheError) {}
        fullAudioManifestPromise = null;
        throw error;
      });
    return fullAudioManifestPromise;
  }

  async function getFullAudioStatus(number, fileName) {
    var native = fullAudioNativePlugin();
    if (native) return native.getUri({ number: Number(number) });

    var rows = await loadFullAudioManifest();
    var item = rows.find(function (row) { return row.number === Number(number); });
    var file = fileName || (item && item.file);
    var running = webDownloadStatus(number, file);
    if (running) return running;
    if (!file || !window.caches) {
      return { number: Number(number), fileName: file || '', status: 'not_downloaded' };
    }
    var cache = await caches.open(FULL_AUDIO_CACHE);
    var response = await cache.match(fullAudioUrl(file));
    return {
      number: Number(number),
      fileName: file,
      status: response ? 'complete' : 'not_downloaded',
      bytesDownloaded: 0,
      totalBytes: 0
    };
  }

  async function getAllFullAudioStatuses() {
    var native = fullAudioNativePlugin();
    if (native) {
      var result = await native.getAll();
      return result && Array.isArray(result.items) ? result.items : [];
    }

    var rows = await loadFullAudioManifest();
    var cache = window.caches ? await caches.open(FULL_AUDIO_CACHE) : null;
    var statuses = [];
    for (var i = 0; i < rows.length; i++) {
      var response = cache ? await cache.match(fullAudioUrl(rows[i].file)) : null;
      statuses.push(webDownloadStatus(rows[i].number, rows[i].file) || {
        number: rows[i].number,
        fileName: rows[i].file,
        status: response ? 'complete' : 'not_downloaded',
        bytesDownloaded: 0,
        totalBytes: 0
      });
    }
    return statuses;
  }

  async function downloadFullSurahAudio(number, fileName) {
    var rows = await loadFullAudioManifest();
    var item = rows.find(function (row) { return row.number === Number(number); });
    var file = fileName || (item && item.file);
    if (!item || !file) throw new Error('সূরার অডিও ফাইল পাওয়া যায়নি');

    var native = fullAudioNativePlugin();
    if (native) {
      return native.enqueue({
        number: Number(number),
        url: fullAudioUrl(file),
        fileName: file,
        allowMetered: !jobBlocked(surahBatch || { metered: lastGrant }, 'cellular'),
        expectedBytes: item.bytes
      });
    }

    if (!window.caches) throw new Error('এই browser-এ offline storage সমর্থিত নয়');
    keepStorage();
    webSurahGrant = surahBatch ? surahBatch.metered : lastGrant;
    var key = Number(number);
    var running = webDownloadStatus(key, file);
    if (running) return running;

    var job = { received: 0, total: 0, controller: new AbortController() };
    webDownloads.set(key, job);
    try {
      var response = await fetch(fullAudioUrl(file), { cache: 'no-store', signal: job.controller.signal });
      if (!response.ok) throw new Error('সূরা ' + number + ' অডিও পাওয়া যায়নি (HTTP ' + response.status + ')');
      job.total = Number(response.headers.get('content-length')) || 0;

      // Read in pieces so the progress ring can show how much has arrived.
      var reader = response.body.getReader();
      var chunks = [];
      while (true) {
        var part = await reader.read();
        if (part.done) break;
        chunks.push(part.value);
        job.received += part.value.byteLength;
      }
      if (job.total && !response.headers.get('content-encoding') && job.received !== job.total) {
        throw new Error('ডাউনলোডের আকার সার্ভারের তথ্যের সঙ্গে মেলেনি; আবার চেষ্টা করুন');
      }
      if (item.bytes > 0 && job.received !== item.bytes) {
        throw new Error('অডিও ফাইলের আকার manifest-এর সঙ্গে মেলেনি; অসম্পূর্ণ বা পরিবর্তিত ফাইল সংরক্ষণ করা হয়নি');
      }

      var cache = await caches.open(FULL_AUDIO_CACHE);
      if (job.controller.signal.aborted) return { number: key, fileName: file, status: 'not_downloaded' };
      var type = response.headers.get('content-type') || 'audio/mpeg';
      await cache.put(fullAudioUrl(file), new Response(new Blob(chunks, { type: type }), {
        headers: { 'Content-Type': type, 'Content-Length': String(job.received) }
      }));
    } catch (error) {
      if (job.controller.signal.aborted) return { number: key, fileName: file, status: 'not_downloaded' };
      throw error;
    } finally {
      if (webDownloads.get(key) === job) webDownloads.delete(key);
    }
    return { number: key, fileName: file, status: 'complete' };
  }

  async function removeFullSurahAudio(number, fileName) {
    var native = fullAudioNativePlugin();
    if (native) return native.remove({ number: Number(number) });

    var job = webDownloads.get(Number(number));
    if (job) {
      job.controller.abort();
      webDownloads.delete(Number(number));
      return { removed: true };
    }

    var rows = await loadFullAudioManifest();
    var item = rows.find(function (row) { return row.number === Number(number); });
    var file = fileName || (item && item.file);
    if (!file || !window.caches) return { removed: false };
    var cache = await caches.open(FULL_AUDIO_CACHE);
    return { removed: await cache.delete(fullAudioUrl(file)) };
  }

  async function getFullSurahAudioSource(number, fileName) {
    var status = await getFullAudioStatus(number, fileName);
    if (status.status !== 'complete') return null;

    if (status.uri) {
      var cap = window.Capacitor;
      return cap && typeof cap.convertFileSrc === 'function'
        ? cap.convertFileSrc(status.uri)
        : status.uri;
    }

    var rows = await loadFullAudioManifest();
    var item = rows.find(function (row) { return row.number === Number(number); });
    var file = fileName || (item && item.file);
    if (!file || !window.caches) return null;
    var cache = await caches.open(FULL_AUDIO_CACHE);
    var response = await cache.match(fullAudioUrl(file));
    if (!response) return null;
    return URL.createObjectURL(await response.blob());
  }

  window.qxSurahAudioDownloads = {
    isNative: function () { return !!fullAudioNativePlugin(); },
    manifest: loadFullAudioManifest,
    urlFor: fullAudioUrl,
    getStatus: getFullAudioStatus,
    getAll: getAllFullAudioStatuses,
    download: downloadFullSurahAudio,
    remove: removeFullSurahAudio,
    getSource: getFullSurahAudioSource
  };

  function pageIsOpen() {
    return !!(pageEl && pageEl.classList.contains('is-open'));
  }

  var wideScreen = window.matchMedia('(min-width:900px)');

  // Keep the bottom navigation visible around the page; wide screens keep the app header and sidebar too.
  function fitPage() {
    var open = pageIsOpen();
    var wide = wideScreen.matches && open;
    document.body.classList.toggle('qx-dm-wide', wide);
    document.body.classList.toggle('qx-dm-open', open);
    if (!open) return;
    document.body.classList.remove('bars-hidden');
    var header = document.querySelector('body > header');
    var nav = document.getElementById('nav');
    // offsetHeight ignores the hide/show transform; a sidebar is tall and takes no space at the bottom.
    var height = nav ? nav.offsetHeight : 0;
    pageEl.style.setProperty('--qx-dm-top', (wide && header ? header.offsetHeight : 0) + 'px');
    pageEl.style.bottom = (height < innerHeight / 2 ? height : 0) + 'px';
  }

  // Using the header or navigation leaves the download page first; the click then works as usual.
  document.addEventListener('click', function (event) {
    if (!pageIsOpen() || !event.target.closest) return;
    if (!event.target.closest(wideScreen.matches ? 'body > header, #nav' : '#nav')) return;
    if (event.target.closest('#back')) {
      event.preventDefault();
      event.stopPropagation();
      window.qxDownloadsBack(false);
      return;
    }
    hidePage();
  }, true);

  window.addEventListener('resize', function () { if (pageIsOpen()) fitPage(); });
  if (wideScreen.addEventListener) wideScreen.addEventListener('change', function () {
    if (!pageIsOpen()) return;
    fitPage();
    renderDownloadsPopup('refresh');
  });

  function showPage() {
    if (!pageEl) {
      pageEl = document.createElement('div');
      pageEl.id = 'qxDmPage';
      pageEl.className = 'qx-dm-page';
      document.body.appendChild(pageEl);
    }
    if (!pageEl.classList.contains('is-open')) {
      var legacy = document.getElementById('gridPopupOverlay');
      if (legacy) legacy.classList.remove('open');
      pageEl.classList.add('is-open');
      prevBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      try { history.pushState({ qxDm: true }, ''); } catch (error) {}
      fitPage();
    }
    return pageEl;
  }

  function hidePage() {
    if (!pageEl) return;
    if (fullAudioPollTimer) { window.clearInterval(fullAudioPollTimer); fullAudioPollTimer = null; }
    fullAudioRenderToken++;
    pageEl.classList.remove('is-open');
    pageEl.replaceChildren();
    document.body.classList.remove('qx-dm-wide', 'qx-dm-open');
    document.body.style.overflow = prevBodyOverflow;
    currentFolder = null;
    settingsOpen = false;
    pageNavUp = null;
  }

  window.qxDownloadsBack = function (fromPopstate) {
    if (!pageIsOpen()) return false;
    if (typeof pageNavUp === 'function' && pageNavUp()) {
      if (fromPopstate) {
        try { history.pushState({ qxDm: true }, ''); } catch (error) {}
      }
      return true;
    }
    hidePage();
    return true;
  };

  window.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape' || !pageIsOpen()) return;
    if (document.querySelector('.qx-dm-confirm')) return;
    if (window.qxNav && qxNav.overlays().length) return;
    event.preventDefault();
    event.stopPropagation();
    if (history.state && history.state.qxDm) {
      window.__qxSkipDownloadPopstate = true;
      hidePage();
      history.back();
    } else hidePage();
  });

  window.addEventListener('popstate', function () {
    if (window.__qxSkipDownloadPopstate) {
      window.__qxSkipDownloadPopstate = false;
      return;
    }
    if (!pageIsOpen() || document.querySelector('.qx-dm-confirm')) return;
    window.qxDownloadsBack(true);
  });

  function pageToast(message) {
    Array.from(document.querySelectorAll('.qx-dm-toast')).forEach(function (el) { el.remove(); });
    var el = document.createElement('div');
    el.className = 'qx-dm-toast';
    el.textContent = message;
    document.body.appendChild(el);
    window.setTimeout(function () { el.remove(); }, 3200);
  }

  function toast(message) {
    if (pageIsOpen()) {
      pageToast(message);
      return;
    }
    if (typeof window.showToast === 'function') {
      window.showToast(message);
    } else {
      console.info('[Quranix Download Manager]', message);
    }
  }

  // The app's confirm dialog can open behind this full-screen page (z-index 99000),
  // which makes every button that asks first look dead. So the page has its own.
  function confirmAction(message) {
    return new Promise(function (resolve) {
      var wrap = document.createElement('div');
      wrap.className = 'qx-dm-confirm';
      wrap.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;background:rgba(0,0,0,.55);';
      var card = document.createElement('div');
      card.setAttribute('role', 'alertdialog');
      card.setAttribute('aria-modal', 'true');
      card.style.cssText = 'width:100%;max-width:340px;box-sizing:border-box;padding:18px;border:1px solid var(--qx-border);border-radius:var(--qx-radius-lg);background:var(--qx-card-bg);color:var(--qx-text-color);display:flex;flex-direction:column;gap:12px;';
      var title = document.createElement('b');
      title.style.cssText = 'font-size:var(--qx-fs-md);';
      title.textContent = 'নিশ্চিত করুন';
      var note = document.createElement('div');
      note.style.cssText = 'font-size:var(--qx-fs-sm);line-height:1.6;';
      note.textContent = message;
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:8px;';
      function done(value) {
        window.removeEventListener('popstate', onBack);
        window.removeEventListener('keydown', onKey);
        wrap.remove();
        resolve(value);
      }
      function onBack() {
        done(false);
        try { history.pushState({ qxDm: true }, ''); } catch (error) {}
      }
      function onKey(event) {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        done(false);
      }
      function btn(text, primary, value) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.style.cssText = 'flex:1 1 0;min-width:0;padding:10px 8px;border-radius:var(--qx-radius-pill);font:inherit;font-size:var(--qx-fs-sm);font-weight:700;cursor:pointer;border:1px solid ' +
          (primary ? 'var(--qx-main-color);background:var(--qx-main-soft);color:var(--qx-main-color);' : 'var(--qx-border);background:transparent;color:var(--qx-text-color);');
        b.onclick = function () { done(value); };
        return b;
      }
      row.append(btn('না', false, false), btn('হ্যাঁ', true, true));
      card.append(title, note, row);
      wrap.appendChild(card);
      wrap.addEventListener('click', function (event) { if (event.target === wrap) done(false); });
      window.addEventListener('keydown', onKey);
      window.addEventListener('popstate', onBack);
      document.body.appendChild(wrap);
    });
  }

  // ---- Network: native Android detection, browser fallback ----
  var latestNativeNetworkStatus = null;

  function connectionKind() {
    if (navigator.onLine === false) return 'none';
    var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    var t = c && c.type;
    if (t === 'wifi' || t === 'ethernet') return 'wifi';
    if (t === 'cellular') return 'cellular';
    return 'unknown';
  }

  function networkKindFromStatus(status) {
    if (!status || !status.connected) return 'none';
    if (status.type === 'wifi' || status.type === 'ethernet') return 'wifi';
    if (status.type === 'cellular') return 'cellular';
    return 'unknown';
  }

  async function getConnectionKind() {
    var native = fullAudioNativePlugin();
    if (native && typeof native.getNetworkStatus === 'function') {
      try {
        latestNativeNetworkStatus = await native.getNetworkStatus();
        return networkKindFromStatus(latestNativeNetworkStatus);
      } catch (error) {}
    }
    return connectionKind();
  }

  function handleNetworkChange(status) {
    latestNativeNetworkStatus = status || latestNativeNetworkStatus;
    var kind = networkKindFromStatus(status);
    // Web surah downloads stop as a group; they share the last approval.
    var surah = surahBatch || { metered: webSurahGrant };
    if (jobBlocked(surah, kind) && (webDownloads.size || (surahBatch && !fullAudioNativePlugin()))) {
      stopWebSurahDownloads();
      toast(kind === 'none'
        ? 'ইন্টারনেট বিচ্ছিন্ন হওয়ায় সূরার অডিও ডাউনলোড বন্ধ করা হয়েছে'
        : 'অনুমোদিত নেটওয়ার্ক না থাকায় সূরার অডিও ডাউনলোড বন্ধ করা হয়েছে');
    }
    var job = activeJob;
    if (!job || job.finished || job.paused || !jobBlocked(job, kind)) return;
    job.paused = true;
    job.pausedByNet = true;
    setProgress(job, kind === 'none' ? 'বিরতিতে আছে · ইন্টারনেট সংযোগ নেই' : 'বিরতিতে আছে · অনুমোদিত নেটওয়ার্ক নেই');
    syncPauseButton();
    if (kind !== 'none' && !(networkMode() === 'wifi' && kind === 'cellular')) {
      askDownloadNetwork(kind).then(function (ok) {
        if (!ok || activeJob !== job || job.cancelled || !job.paused) return;
        job.metered = true;
        job.paused = false;
        job.pausedByNet = false;
        setProgress(job, 'ডাউনলোড হচ্ছে');
        syncPauseButton();
      });
      return;
    }
    toast(kind === 'none'
      ? 'ইন্টারনেট বিচ্ছিন্ন হওয়ায় ডাউনলোড বিরতিতে রাখা হয়েছে'
      : kind === 'unknown'
        ? 'নেটওয়ার্কের ধরন শনাক্ত করা যায়নি। অনুমতি না দেওয়া পর্যন্ত ডাউনলোড বিরতিতে থাকবে'
        : 'অনুমোদিত নেটওয়ার্ক না থাকায় ডাউনলোড বিরতিতে রাখা হয়েছে');
  }

  (function watchConnection() {
    // Network monitoring is optional: a bridge/browser API failure must never
    // prevent the Download Manager itself from being exported.
    try {
      var native = fullAudioNativePlugin();
      if (native && typeof native.addListener === 'function') {
        try {
          var listener = native.addListener('networkStatusChange', handleNetworkChange);
          if (listener && typeof listener.catch === 'function') listener.catch(function () {});
        } catch (error) {
          console.warn('[Quranix Download Manager] Native network listener unavailable', error);
        }
      }
      var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      function currentBrowserNetworkStatus() {
        return {
          connected: navigator.onLine !== false,
          type: c && (c.type === 'wifi' || c.type === 'ethernet') ? c.type
            : c && c.type === 'cellular' ? 'cellular' : 'unknown'
        };
      }
      if (c && c.addEventListener) {
        c.addEventListener('change', function () {
          handleNetworkChange(currentBrowserNetworkStatus());
        });
      }
      window.addEventListener('offline', function(){
        handleNetworkChange({ connected: false, type: 'unknown' });
      });
      window.addEventListener('online', function(){
        handleNetworkChange(currentBrowserNetworkStatus());
      });
    } catch (error) {
      console.warn('[Quranix Download Manager] Network monitoring unavailable', error);
    }
  })();

  function askChoice(titleText, noteText, noLabel, yesLabel, checkText, onCheck) {
    return new Promise(function (resolve) {
      var wrap = document.createElement('div');
      wrap.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;background:rgba(0,0,0,.55);';
      var card = document.createElement('div');
      card.style.cssText = 'width:100%;max-width:340px;box-sizing:border-box;padding:18px;border:1px solid var(--qx-border);border-radius:var(--qx-radius-lg);background:var(--qx-card-bg);color:var(--qx-text-color);display:flex;flex-direction:column;gap:10px;';
      var title = document.createElement('b');
      title.style.cssText = 'font-size:var(--qx-fs-md);';
      title.textContent = titleText;
      var note = document.createElement('div');
      note.style.cssText = 'font-size:var(--qx-fs-sm);line-height:1.6;color:var(--qx-meta-color);';
      note.textContent = noteText;
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:8px;margin-top:6px;';
      var check = null;
      function done(value) {
        if (value && check && check.checked) onCheck();
        wrap.remove();
        resolve(value);
      }
      function btn(text, primary, value) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.style.cssText = 'flex:1 1 0;min-width:0;padding:10px 8px;border-radius:var(--qx-radius-pill);font:inherit;font-size:var(--qx-fs-sm);font-weight:700;cursor:pointer;border:1px solid ' +
          (primary ? 'var(--qx-main-color);background:var(--qx-main-soft);color:var(--qx-main-color);' : 'var(--qx-border);background:transparent;color:var(--qx-text-color);');
        b.onclick = function () { done(value); };
        return b;
      }
      row.append(btn(noLabel, false, false), btn(yesLabel, true, true));
      card.append(title, note);
      if (checkText) {
        var label = document.createElement('label');
        label.style.cssText = 'display:flex;gap:8px;align-items:flex-start;font-size:var(--qx-fs-sm);line-height:1.5;cursor:pointer;';
        check = document.createElement('input');
        check.type = 'checkbox';
        check.style.cssText = 'flex:none;width:18px;height:18px;margin:2px 0 0;accent-color:var(--qx-main-color);';
        var text = document.createElement('span');
        text.textContent = checkText;
        label.append(check, text);
        card.appendChild(label);
      }
      card.appendChild(row);
      wrap.appendChild(card);
      wrap.addEventListener('click', function (event) { if (event.target === wrap) done(false); });
      document.body.appendChild(wrap);
    });
  }

  // 'ask' mode: shown before a download only when the person is on mobile data (or the network is unknown); never on Wi-Fi.
  function askDownloadNetwork(kind, bytes) {
    var size = bytes > 0 ? ' (' + (bytes / 1048576).toFixed(1) + ' MB)' : '';
    var note = kind === 'cellular'
      ? 'আপনি বর্তমানে মোবাইল ডেটা ব্যবহার করছেন। এই ডাউনলোডে আপনার ডেটা প্যাকেজ থেকে ডেটা খরচ হবে। চালিয়ে যেতে চান?'
      : 'নেটওয়ার্কের ধরন শনাক্ত করা যায়নি। মোবাইল ডেটা হলে আপনার ডেটা প্যাকেজ থেকে ডেটা খরচ হতে পারে। চালিয়ে যেতে চান?';
    return askChoice((kind === 'cellular' ? 'মোবাইল ডেটায় ডাউনলোড' : 'অজানা নেটওয়ার্কে ডাউনলোড') + size, note, 'বাতিল', 'চালিয়ে যান',
      // Only "ask" mode offers this; Wi-Fi only must not be switched from a prompt.
      networkMode() === 'ask' ? 'আর জিজ্ঞাসা করবেন না (১০০ MB-এর বেশি হলে তবুও করা হবে)' : '',
      function () { writeSettings({ networkMode: 'mobile' }); });
  }

  // Runs silently, so there is no settings row for it.
  function keepStorage() {
    try {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    } catch (error) {}
  }

  var packagesChecked = false;
  function checkPackagesInBackground() {
    if (packagesChecked || (activeJob && !activeJob.finished)) return;
    packagesChecked = true;
    verifyPackages().then(function (result) {
      if (result && result.fixed) renderDownloadsPopup('refresh');
    }).catch(function () { packagesChecked = false; });
  }

  // Shared by downloads and app updates. opts.bytes: size when known; opts.large: big but size unknown.
  var LARGE_BYTES = 100 * 1024 * 1024;
  async function networkAllowed(opts) {
    opts = opts || {};
    keepStorage();
    lastGrant = false;
    var mode = networkMode();
    var kind = await getConnectionKind();
    if (kind === 'none') {
      toast('ইন্টারনেট সংযোগ নেই');
      return false;
    }
    var large = !!opts.large || opts.bytes > LARGE_BYTES;
    if (kind === 'wifi' || kind === 'ethernet') return true;
    if (kind === 'cellular' && mode === 'wifi') {
      toast('মোবাইল ডেটায় করতে ডাউনলোড সেটিংসে নেটওয়ার্ক পছন্দ বদলান');
      return false;
    }
    // Any network: only large downloads need approval.
    if (mode === 'mobile' && !large) return true;
    // Unknown type with Wi-Fi only also asks, so the person decides.
    if (!(await askDownloadNetwork(kind, opts.bytes))) return false;
    lastGrant = true;
    return true;
  }

  function syncPauseButton() {
    var btn = document.getElementById('qxPauseBtn');
    if (btn && activeJob) btn.textContent = activeJob.paused ? 'চালিয়ে যান' : 'বিরতি';
  }

  function getSurahList() {
    if (typeof surahs !== 'undefined' && Array.isArray(surahs) && surahs.length === 114) {
      return Promise.resolve(surahs);
    }
    if (Array.isArray(window.surahs) && window.surahs.length === 114) {
      return Promise.resolve(window.surahs);
    }
    return Promise.reject(new Error('সূরার তালিকা পাওয়া যায়নি'));
  }

  function getReciterLabel(id) {
    var list = typeof RECITERS !== 'undefined' ? RECITERS : [];
    var item = list.find(function (entry) { return entry[0] === id; });
    return item ? item[1] : id;
  }

  function getTafsirLabel(id) {
    var list = typeof TAFSIRS !== 'undefined' ? TAFSIRS : [];
    var item = list.find(function (entry) {
      return Number(entry[0]) === Number(id);
    });
    return item ? item[1] : 'তাফসির ' + id;
  }

  function getPackageStatus(type, id) {
    return readPackageMeta()[packageKey(type, id)] || null;
  }

  function updatePackageRecord(key, patch) {
    var all = readPackageMeta();
    all[key] = Object.assign({}, all[key] || {}, patch);
    writePackageMeta(all);
  }

  // APK: a foreground service keeps the app alive while a package downloads.
  function syncDownloadService(job) {
    var plugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.QuranixDownloadService;
    if (!plugin) return;
    // Stop when done or paused by hand; a network pause keeps it for auto resume.
    var stop = !job || job.finished || job.cancelled || (job.paused && !job.pausedByNet);
    var percent = !stop && job.total ? Math.min(100, Math.round(job.done / job.total * 100)) : 0;
    var state = stop ? 'stop' : job.label + '|' + percent;
    if (state === syncDownloadService.last) return;
    syncDownloadService.last = state;
    var call = stop ? plugin.stop() : plugin.update({ title: job.label, percent: percent });
    call.catch(function () { syncDownloadService.last = ''; });
  }

  function setProgress(job, message) {
    if (!job || activeJob !== job) return;
    syncDownloadService(job);

    var percent = job.total ? Math.min(100, Math.round(job.done / job.total * 100)) : 0;
    var status = document.getElementById('qxPackageStatus');
    var pct = document.getElementById('qxPackagePct');
    var bar = document.getElementById('qxPackageProgressBar');

    if (status && message) status.textContent = message;
    if (pct) pct.textContent = bnDigits(percent) + '%';
    if (bar) bar.style.width = percent + '%';
  }

  function waitIfPaused(job) {
    return new Promise(function (resolve, reject) {
      function check() {
        if (job.cancelled) {
          reject(new Error('cancelled'));
          return;
        }
        if (!job.paused) {
          resolve();
          return;
        }
        window.setTimeout(check, 200);
      }
      check();
    });
  }

  async function downloadTranslation(id, job) {
    if (typeof loadSurahAyahs !== 'function') {
      throw new Error('বর্তমান Quran reader-এর loadSurahAyahs() পাওয়া যায়নি');
    }

    // An older loadSurahAyahs(n) ignores the edition and would save the wrong text.
    if (loadSurahAyahs.length < 2) {
      throw new Error('loadSurahAyahs() আপডেট করা হয়নি');
    }

    var list = await getSurahList();

    for (var surahNo = 1; surahNo <= 114; surahNo++) {
      await waitIfPaused(job);

      var key = 'translation|' + id + '|' + surahNo;
      var cached = await contentGet(key);
      var expected = Number(list[surahNo - 1].numberOfAyahs || 0);

      if (!Array.isArray(cached) || cached.length !== expected ||
          !cached.every(function (row, index) {
            return Number(row.no) === index + 1 &&
              String(row.ar || '').trim() &&
              String(row.bn || '').trim();
          })) {
        await contentDelete(key);
        var rows = await loadSurahAyahs(surahNo, String(id));
        if (!Array.isArray(rows) || rows.length !== expected ||
            !rows.every(function (row) {
              return String(row.ar || '').trim() && String(row.bn || '').trim();
            })) {
          throw new Error('অনুবাদের তথ্য অসম্পূর্ণ: সূরা ' + surahNo);
        }

        cached = rows.map(function (row, index) {
          return {
            no: Number(row.no || index + 1),
            ar: String(row.ar || ''),
            bn: String(row.bn || '')
          };
        });

        await contentPut(key, cached);
      }

      job.done = surahNo;
      job.bytes += new Blob([JSON.stringify(cached)]).size;
      setProgress(job, 'অনুবাদ ডাউনলোড হচ্ছে');
      updatePackageRecord(job.key, {
        done: job.done,
        bytes: job.bytes,
        updated: new Date().toISOString()
      });
    }
  }

  async function fetchTafsirAyah(slug, surahNo, ayahNo) {
    var bases = [TAFSIR_CDN];
    if (typeof TAFSIR_CDN_MAIN !== 'undefined' && TAFSIR_CDN_MAIN !== TAFSIR_CDN) bases.push(TAFSIR_CDN_MAIN);
    if (typeof TAFSIR_RAW_CDN !== 'undefined' && TAFSIR_RAW_CDN) bases.push(TAFSIR_RAW_CDN);
    var lastError = null;
    var allNotFound = true;
    for (var b = 0; b < bases.length; b++) {
      for (var attempt = 0; attempt < 3; attempt++) {
        var response;
        try {
          response = await fetch(bases[b] + slug + '/' + surahNo + '/' + ayahNo + '.json');
        } catch (error) {
          allNotFound = false;
          lastError = error;
          if (attempt < 2) await new Promise(function (resolve) { setTimeout(resolve, 350 * Math.pow(2, attempt)); });
          continue;
        }
        if (response.status === 404) break;
        allNotFound = false;
        if (response.ok) return response;
        if (response.status === 408 || response.status === 429 || response.status >= 500) {
          lastError = new Error('HTTP ' + response.status);
          if (attempt < 2) await new Promise(function (resolve) { setTimeout(resolve, 500 * Math.pow(2, attempt)); });
          continue;
        }
        lastError = new Error('HTTP ' + response.status);
        break;
      }
    }
    if (allNotFound) return null;
    if (lastError) throw new Error('তাফসির source সাময়িকভাবে পাওয়া যাচ্ছে না · ' + surahNo + ':' + ayahNo + ' · ' + lastError.message);
    return null;
  }

  async function downloadTafsir(id, job) {
    if (typeof getTafsirSlug !== 'function' ||
        typeof TAFSIR_CDN === 'undefined') {
      throw new Error('তাফসিরের source configuration পাওয়া যায়নি');
    }

    var slug = getTafsirSlug(id);
    if (!slug) throw new Error('নির্বাচিত তাফসিরের slug পাওয়া যায়নি');

    var list = await getSurahList();
    job.total = list.reduce(function (sum, item) {
      return sum + Number(item.numberOfAyahs || 0);
    }, 0);

    for (var surahNo = 1; surahNo <= list.length; surahNo++) {
      var key = 'tafsir|' + id + '|' + surahNo;
      var rows = await contentGet(key);
      var byNumber = {};

      if (Array.isArray(rows)) {
        rows.forEach(function (row) {
          if (row && Number(row.verse_number) > 0) {
            byNumber[Number(row.verse_number)] = String(row.text || '');
          }
        });
      }

      var expected = Number(list[surahNo - 1].numberOfAyahs || 0);
      for (var ayahNo = 1; ayahNo <= expected; ayahNo++) {
        await waitIfPaused(job);

        if (!Object.prototype.hasOwnProperty.call(byNumber, ayahNo)) {
          var response = await fetchTafsirAyah(slug, surahNo, ayahNo);
          if (!response) {
            byNumber[ayahNo] = '';
          } else {
            var payload = await response.json();
            byNumber[ayahNo] = String(payload && payload.text || '');
          }
        }

        job.done++;
        if (job.done % 20 === 0 || job.done === job.total) {
          rows = Object.keys(byNumber).map(Number).sort(function (x, y) {
            return x - y;
          }).map(function (number) {
            return {
              verse_number: number,
              verse_key: surahNo + ':' + number,
              text: byNumber[number]
            };
          });
          await contentPut(key, rows);
          setProgress(job, 'তাফসির ডাউনলোড হচ্ছে');
          updatePackageRecord(job.key, {
            done: job.done,
            bytes: job.bytes,
            updated: new Date().toISOString()
          });
        }
      }

      rows = Object.keys(byNumber).map(Number).sort(function (x, y) {
        return x - y;
      }).map(function (number) {
        return {
          verse_number: number,
          verse_key: surahNo + ':' + number,
          text: byNumber[number]
        };
      });
      await contentPut(key, rows);
      job.bytes += new Blob([JSON.stringify(rows)]).size;
    }
  }

  async function downloadMushaf(id, job) {
    if (String(id) !== 'madina-15') throw new Error('এই মুসহাফ package সমর্থিত নয়');
    await waitIfPaused(job);

    var dataResponse = await fetch('./data/mushaf-madina-15.json', { cache: 'no-store' });
    if (!dataResponse.ok) throw new Error('মাদানি মুসহাফের টেক্সট পাওয়া যায়নি');
    var pages = await dataResponse.json();
    if (!Array.isArray(pages) || pages.length !== 604 ||
        pages.some(function (page) {
          return !Array.isArray(page) || page.length < 8 || page.length > 15 ||
            page.some(function (line) { return typeof line !== 'string' || !line.trim(); });
        })) {
      throw new Error('মাদানি মুসহাফের পৃষ্ঠা-তথ্য যাচাই করা যায়নি');
    }

    job.done = 1;
    job.bytes += new Blob([JSON.stringify(pages)]).size;
    await contentPut('mushaf|madina-15|data', pages);
    setProgress(job, 'মাদানি মুসহাফের টেক্সট সংরক্ষণ হচ্ছে');

    await waitIfPaused(job);
    var fontResponse = await fetch('./assets/fonts/digitalkhatt-new-madina-vf.woff2', { cache: 'no-store' });
    if (!fontResponse.ok) throw new Error('মাদানি মুসহাফের ফন্ট পাওয়া যায়নি');
    var fontBlob = await fontResponse.blob();
    if (!fontBlob || fontBlob.size < 1000) throw new Error('মাদানি মুসহাফের ফন্ট ফাইল অসম্পূর্ণ');
    var signature = new Uint8Array(await fontBlob.slice(0, 4).arrayBuffer());
    if (String.fromCharCode.apply(null, signature) !== 'wOF2') {
      throw new Error('মাদানি মুসহাফের ফন্ট ফাইল সঠিক WOFF2 নয়');
    }
    await contentPut('mushaf|madina-15|font', fontBlob);
    job.done = 2;
    job.bytes += fontBlob.size;
    setProgress(job, 'মাদানি মুসহাফ সংরক্ষণ হচ্ছে');
    updatePackageRecord(job.key, {
      done: job.done,
      bytes: job.bytes,
      updated: new Date().toISOString()
    });
  }

  // [AUDIO-RETRY] start
  // One ayah file: up to 3 tries. Network errors and server errors (5xx, 408, 429) are retried;
  // other HTTP errors (for example 404) will not get better, so they fail at once.
  async function fetchAyahAudio(url, job) {
    var lastError = null;
    for (var attempt = 1; attempt <= 3; attempt++) {
      if (job.cancelled) throw new Error('cancelled');
      try {
        var response = await fetch(url);
        if (!response.ok) {
          var httpError = new Error('HTTP ' + response.status);
          httpError.permanent = response.status >= 400 && response.status < 500 &&
            response.status !== 408 && response.status !== 429;
          throw httpError;
        }
        var blob = await response.blob();
        if (!blob || !blob.size) throw new Error('empty audio file');
        return blob;
      } catch (error) {
        if (job.cancelled || error.name === 'AbortError') throw error;
        lastError = error;
        if (error.permanent || attempt === 3) break;
        await new Promise(function (resolve) { setTimeout(resolve, 800 * attempt); });
      }
    }
    throw lastError || new Error('audio download failed');
  }
  // [AUDIO-RETRY] end

  async function downloadAudio(reciter, job) {
    var failed = [];
    var failStreak = 0;
    var list = await getSurahList();
    job.total = list.reduce(function (sum, item) {
      return sum + Number(item.numberOfAyahs || 0);
    }, 0);

    for (var si = 0; si < list.length; si++) {
      var surah = list[si];

      for (var ayahNo = 1; ayahNo <= Number(surah.numberOfAyahs); ayahNo++) {
        await waitIfPaused(job);

        var key = audioKey(reciter, surah.number, ayahNo);
        var blob = await audioGet(key);

        if (!blob) {
          try {
            blob = await fetchAyahAudio(audioUrl(reciter, surah.number, ayahNo), job);
            await audioPut(key, blob);
            failStreak = 0;
          } catch (error) {
            if (job.cancelled || error.message === 'cancelled' || error.name === 'AbortError') throw error;
            // This file failed after its retries: note it and go on with the rest.
            failed.push(surah.number + ':' + ayahNo);
            failStreak++;
            // Many failures in a row means the connection itself is gone; stop instead of trying thousands more.
            if (failStreak >= 5) {
              throw new Error('ইন্টারনেট সংযোগে সমস্যা; আবার চেষ্টা করলে বাকি ফাইল থেকে শুরু হবে');
            }
            continue;
          }
        }

        job.done++;
        job.bytes += blob.size || 0;

        if (job.done % 5 === 0 || job.done === job.total) {
          setProgress(job, 'অডিও ডাউনলোড হচ্ছে');
        }
        if (job.done % 20 === 0) {
          updatePackageRecord(job.key, {
            done: job.done,
            bytes: job.bytes,
            updated: new Date().toISOString()
          });
        }
      }
    }

    if (failed.length) {
      throw new Error(failed.length + 'টি আয়াতের অডিও নামানো যায়নি (' + failed[0] +
        '); আবার চেষ্টা করলে শুধু বাকিগুলো নামবে');
    }
  }

  async function runPackage(type, id, label) {
    // startingJob covers the awaits (network check, confirm) before activeJob is set.
    if (startingJob || (activeJob && !activeJob.finished)) {
      toast('আগের ডাউনলোডটি আগে শেষ বা বাতিল করুন');
      return;
    }

    var job = null;
    startingJob = true;
    try {
      job = await prepareJob(type, id, label);
      if (job) activeJob = job;
    } catch (error) {
      toast('ডাউনলোড শুরু করা যায়নি: ' + (error && error.message ? error.message : 'অজানা সমস্যা'));
      return;
    } finally {
      startingJob = false;
    }
    if (job) await executeJob(job);
  }

  async function prepareJob(type, id, label) {
    if (!navigator.onLine) {
      toast('ডাউনলোড করতে ইন্টারনেট সংযোগ প্রয়োজন');
      return;
    }

    if (type !== 'translation' && type !== 'tafsir' && type !== 'audio' && type !== 'mushaf') {
      toast('এই package type এই recovery version-এ সমর্থিত নয়');
      return;
    }

    if (!(await networkAllowed({ large: type === 'audio' }))) return;

    if (type === 'audio' && readSettings().confirmAudio) {
      var approved = await confirmAction(
        'সম্পূর্ণ কুরআনের অডিও ডাউনলোড হবে। এতে অনেক ডেটা ও স্টোরেজ লাগতে পারে। চালিয়ে যাবেন?'
      );
      if (!approved) return;
    }

    if (navigator.storage && navigator.storage.estimate) {
      try {
        var estimate = await navigator.storage.estimate();
        if (estimate.quota && estimate.usage / estimate.quota > 0.95) {
          toast('ডিভাইসের storage প্রায় পূর্ণ। আগে জায়গা খালি করুন।');
          return;
        }
      } catch (error) {}
    }

    var job = {
      type: type,
      id: String(id),
      label: String(label || id),
      key: packageKey(type, id),
      large: type === 'audio' || PACKAGE_MB[type + '|' + id] > 100,
      metered: lastGrant,
      done: 0,
      total: type === 'mushaf' ? 2 : ((type === 'audio' || type === 'tafsir') ? 6236 : 114),
      bytes: 0,
      paused: false,
      cancelled: false,
      finished: false
    };

    return job;
  }

  async function executeJob(job) {
    var type = job.type;
    var id = job.id;

    try {
      updatePackageRecord(job.key, {
        type: type,
        id: String(id),
        label: job.label,
        status: 'downloading',
        done: 0,
        total: job.total,
        updated: new Date().toISOString()
      });

      await renderDownloadsPopup('refresh');

      syncDownloadService(job);
      if (type === 'translation') await downloadTranslation(id, job);
      if (type === 'tafsir') await downloadTafsir(id, job);
      if (type === 'audio') await downloadAudio(id, job);
      if (type === 'mushaf') await downloadMushaf(id, job);

      if (job.cancelled) throw new Error('cancelled');

      updatePackageRecord(job.key, {
        type: type,
        id: String(id),
        label: job.label,
        status: 'complete',
        done: job.total,
        total: job.total,
        bytes: job.bytes,
        updated: new Date().toISOString()
      });
      toast(job.label + ' ডাউনলোড সম্পন্ন হয়েছে');
    } catch (error) {
      var cancelled = job.cancelled || error.message === 'cancelled' ||
        error.name === 'AbortError';

      try {
        updatePackageRecord(job.key, {
          status: cancelled ? 'paused' : 'incomplete',
          done: job.done,
          total: job.total,
          bytes: job.bytes,
          updated: new Date().toISOString()
        });
      } catch (storageError) {
        console.warn('[QX Download Manager] Could not save incomplete package state:', storageError);
      }

      toast(cancelled ? 'ডাউনলোড থামানো হয়েছে' :
        'ডাউনলোড সম্পূর্ণ হয়নি: ' + (error.message || 'অজানা সমস্যা'));
    } finally {
      job.finished = true;
      syncDownloadService(job);
      if (activeJob === job) activeJob = null;
      try {
        await renderDownloadsPopup('refresh');
      } catch (renderError) {
        console.warn('[QX Download Manager] Could not refresh download list:', renderError);
      }
    }
  }

  function jobBusy() {
    if (activeJob && !activeJob.finished) {
      toast('আগে চলমান ডাউনলোড শেষ বা বাতিল করুন');
      return true;
    }
    return false;
  }

  async function removePackageData(type, id) {
    if (type === 'translation' || type === 'tafsir') {
      for (var n = 1; n <= 114; n++) {
        await contentDelete(type + '|' + id + '|' + n);
      }
    } else if (type === 'mushaf') {
      await contentDelete('mushaf|' + id + '|data');
      await contentDelete('mushaf|' + id + '|font');
    } else if (type === 'audio') {
      var keys = await audioKeys();
      var prefix = String(id) + '/';
      for (var ki = 0; ki < keys.length; ki++) {
        if (String(keys[ki]).indexOf(prefix) === 0) {
          await audioDelete(keys[ki]);
        }
      }
    }
  }

  async function deletePackage(type, id) {
    var key = packageKey(type, id);
    if (activeJob && !activeJob.finished && activeJob.key === key) {
      toast('এই ডাউনলোড চলছে; আগে বাতিল করুন');
      return;
    }
    var all = readPackageMeta();
    var record = all[key];
    if (!record) return;

    var approved = await confirmAction(
      '“' + (record.label || 'ডাউনলোড') + '” মুছে ফেলবেন?'
    );
    if (!approved) return;

    toast('মুছে ফেলা হচ্ছে…');
    try {
      await removePackageData(type, id);
    } catch (error) {
      toast('মুছে ফেলা যায়নি: ' + (error.message || 'অজানা সমস্যা'));
      return;
    }

    all = readPackageMeta();
    delete all[key];
    writePackageMeta(all);
    toast('ডাউনলোড মুছে ফেলা হয়েছে');
    await renderDownloadsPopup('refresh');
  }

  async function verifyPackages() {
    if (jobBusy()) return null;

    var all = readPackageMeta();
    var list = await getSurahList();
    var totalAyahs = list.reduce(function (sum, item) {
      return sum + Number(item.numberOfAyahs || 0);
    }, 0);
    var audioKeyList = null;
    var result = { total: 0, ok: 0, fixed: 0, skipped: 0 };

    var keys = Object.keys(all).filter(function (key) {
      return all[key] && all[key].status === 'complete';
    });

    for (var i = 0; i < keys.length; i++) {
      var record = all[keys[i]];
      var type = record.type || keys[i].split('|')[0];
      var id = record.id || keys[i].split('|')[1];
      var good = false;
      result.total++;

      try {
        if (type === 'translation' || type === 'tafsir') {
          good = true;
          for (var n = 1; n <= 114; n++) {
            var rows = await contentGet(type + '|' + id + '|' + n);
            var expected = Number(list[n - 1].numberOfAyahs || 0);
            if (!Array.isArray(rows) || rows.length !== expected) {
              good = false;
              break;
            }
            var validRows = rows.every(function(row, index){
              if (!row || typeof row !== 'object') return false;
              if (type === 'translation') {
                return Number(row.no) === index + 1 &&
                  String(row.ar || '').trim().length > 0 &&
                  String(row.bn || '').trim().length > 0;
              }
              return Number(row.verse_number) === index + 1 &&
                row.verse_key === n + ':' + (index + 1) &&
                typeof row.text === 'string';
            });
            if (!validRows) {
              good = false;
              break;
            }
          }
        } else if (type === 'mushaf') {
          var pages = await contentGet('mushaf|' + id + '|data');
          var font = await contentGet('mushaf|' + id + '|font');
          good = Array.isArray(pages) && pages.length === 604 &&
            font instanceof Blob && font.size > 1000;
        } else if (type === 'audio') {
          if (!audioKeyList) audioKeyList = await audioKeys();
          var prefix = String(id) + '/';
          var count = audioKeyList.filter(function (key) {
            return String(key).indexOf(prefix) === 0;
          }).length;
          good = count >= totalAyahs;
        } else {
          result.skipped++;
          result.total--;
          continue;
        }
      } catch (error) {
        result.skipped++;
        result.total--;
        continue;
      }

      if (good) {
        result.ok++;
      } else {
        updatePackageRecord(keys[i], {
          status: 'incomplete',
          updated: new Date().toISOString()
        });
        result.fixed++;
      }
    }

    return result;
  }

  function bnDigits(value) {
    return String(value).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; });
  }

  function bytesLabel(value) {
    var bytes = Number(value || 0);
    if (!bytes) return '—';
    var units = ['B', 'KB', 'MB', 'GB'];
    var index = 0;
    while (bytes >= 1024 && index < units.length - 1) {
      bytes /= 1024;
      index++;
    }
    return bytes.toFixed(index ? 1 : 0) + ' ' + units[index];
  }

  async function storageSummary() {
    if (!navigator.storage || !navigator.storage.estimate) {
      return 'Storage usage browser থেকে পাওয়া যাচ্ছে না';
    }
    try {
      var estimate = await navigator.storage.estimate();
      return bytesLabel(estimate.usage) + ' ব্যবহৃত' +
        (estimate.quota ? ' · ' + bytesLabel(estimate.quota) + ' available quota' : '');
    } catch (error) {
      return 'Storage usage পাওয়া যায়নি';
    }
  }

  function createButton(text, action, className) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = className || 'dl-btn';
    button.textContent = text;
    button.addEventListener('click', action);
    return button;
  }

  function lineIcon(path) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  }
  var ICON_DOWNLOAD = lineIcon('<path d="M12 4v11m-5-4 5 5 5-5M5 20h14"/>');
  var ICON_CLOSE = lineIcon('<path d="M6 6l12 12M18 6 6 18"/>');
  var ICON_DONE = lineIcon('<path d="M5 13l4 4L19 7"/>');
  var ICON_AUDIO = lineIcon('<path d="M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H4zM17 15h3v5h-3z"/>');
  var ICON_BIN = lineIcon('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>');

  function deleteButton(action) {
    var button = createButton('', action, 'is-quiet');
    button.classList.add('qx-dl-delete');
    button.innerHTML = ICON_BIN + '<span>মুছুন</span>';
    return button;
  }

  // Download sizes in MB. Translations are estimates; the rest are measured from the source files.
  var PACKAGE_MB = {
    'mushaf|madina-15': 1.6, 'translation|bn.zakaria': 3, 'translation|en.pickthall': 2.5,
    'tafsir|164': 86, 'tafsir|32': 9, 'tafsir|33': 13
  };
  function packageSize(type, id) {
    var mb = PACKAGE_MB[type + '|' + id];
    if (!mb) return '';
    return (type === 'translation' ? 'প্রায় ' : '') + mb + ' MB';
  }

  var TYPE_ICON = { translation: 'translate', tafsir: 'menu_book', audio: 'headphones', mushaf: 'auto_stories' };
  var TYPE_SUB = { tafsir: 'সব সূরার তাফসির' };

  function splitLabel(label, type) {
    var text = String(label || '');
    var parts = text.split(' · ');
    if (type === 'audio' && parts.length > 1 && parts[0] === 'অডিও') {
      return { title: parts.slice(1).join(' · '), sub: TYPE_SUB.audio };
    }
    if (parts.length > 1) {
      return { title: parts[0], sub: parts.slice(1).join(' · ') };
    }
    return { title: text, sub: TYPE_SUB[type] || '' };
  }

  function makeCard(type, label, stateText, stateDone, actionEls) {
    var parts = splitLabel(label, type);
    var card = document.createElement('div');
    card.className = 'qx-dl-card';

    var ico = document.createElement('div');
    ico.className = 'qx-dl-ico';
    var glyph = document.createElement('span');
    glyph.className = 'ms';
    glyph.textContent = TYPE_ICON[type] || 'description';
    ico.appendChild(glyph);

    var body = document.createElement('div');
    body.className = 'qx-dl-body';
    var title = document.createElement('div');
    title.className = 'qx-dl-title';
    title.textContent = parts.title;
    body.appendChild(title);
    if (parts.sub) {
      var sub = document.createElement('div');
      sub.className = 'qx-dl-sub';
      sub.textContent = parts.sub;
      body.appendChild(sub);
    }
    if (stateText) {
      var state = document.createElement('div');
      state.className = 'qx-dl-state' + (stateDone ? ' is-done' : '');
      state.textContent = stateText;
      body.appendChild(state);
    }

    var actions = document.createElement('div');
    actions.className = 'qx-dl-act';
    actionEls.forEach(function (el) { actions.appendChild(el); });

    card.append(ico, body, actions);
    return card;
  }

  function createPackageRow(record, key) {
    var type = record.type || key.split('|')[0];
    var percent = record.total ? Math.min(100, Math.round(Number(record.done || 0) / record.total * 100)) : 0;
    var stateText = record.status === 'complete'
      ? 'অফলাইনে ব্যবহারযোগ্য'
      : (record.status === 'paused' ? 'বিরতিতে আছে' : 'অসম্পূর্ণ') + (percent ? ' · ' + bnDigits(percent) + '%' : '');

    var actions = [];
    if (record.status !== 'complete') {
      actions.push(createButton('চালিয়ে যান', function () {
        runPackage(record.type, record.id, record.label);
      }, 'is-primary'));
    }
    actions.push(deleteButton(function () {
      deletePackage(type, record.id || key.split('|')[1]);
    }));

    var size = packageSize(type, record.id || key.split('|')[1]);
    if (size) stateText += ' · ' + size;

    var row = makeCard(type, record.label || key, stateText, record.status === 'complete', actions);
    row.dataset.qxCategory = type;
    return row;
  }

  async function renderDownloadsPopup(opener) {
    if (opener === 'refresh' && !pageIsOpen()) return;
    var thisRender = ++renderSequence;
    var wasOpen = pageIsOpen();
    if (!wasOpen) { currentFolder = null; settingsOpen = false; }
    var page = showPage();
    if (!wasOpen) checkPackagesInBackground();
    var oldBody = page.querySelector('.qx-dm-body');
    var prevScroll = (wasOpen && oldBody) ? oldBody.scrollTop : 0;
    var pageBody = null;

    var shell = document.createElement('div');
    shell.id = 'qxDlMarker';
    shell.className = 'qx-fm-root qx-dm-shell';

    function closePopup() {
      if (history.state && history.state.qxDm) history.back();
      else hidePage();
    }

    // HEADER
    var header = document.createElement('div');
    header.className = 'qx-file-toolbar';
    header.style.cssText = 'flex:none;margin:0;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;background:var(--qx-card-bg);border-bottom:1px solid var(--qx-border);';
    var titleWrap = document.createElement('div');
    titleWrap.className = 'qx-file-path';
    titleWrap.style.cssText = 'flex:1;min-width:0;';
    var backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'qx-file-back';
    backBtn.setAttribute('aria-label', 'বন্ধ করুন');
    backBtn.textContent = '←';
    backBtn.onclick = function () {
      if (!navUp()) closePopup();
    };
    var heading = document.createElement('div');
    heading.style.cssText = 'min-width:0;display:flex;flex-direction:column;gap:2px;';
    var headingTitle = document.createElement('b');
    headingTitle.textContent = 'ডাউনলোড ম্যানেজার';
    var headingSub = document.createElement('small');
    headingSub.textContent = 'অফলাইন ফাইল ও প্যাকেজ';
    heading.append(headingTitle, headingSub);
    titleWrap.append(backBtn, heading);
    var settingsBtn = document.createElement('button');
    settingsBtn.type = 'button';
    settingsBtn.className = 'qx-file-view';
    settingsBtn.setAttribute('aria-label', 'সেটিংস');
    var settingsIcon = document.createElement('span');
    settingsIcon.className = 'ms';
    settingsIcon.textContent = 'settings';
    settingsBtn.appendChild(settingsIcon);
    settingsBtn.onclick = function () {
      settingsOpen = !settingsOpen;
      renderView();
    };
    header.append(titleWrap, settingsBtn);

    // STORAGE
    var storage = document.createElement('section');
    storage.className = 'qx-file-storage';
    var storageHead = document.createElement('div');
    storageHead.className = 'qx-file-storage-head';
    var storageCopy = document.createElement('div');
    storageCopy.className = 'qx-file-storage-copy';
    var storageTitle = document.createElement('small');
    storageTitle.className = 'qx-file-storage-label';
    storageTitle.textContent = 'স্টোরেজ ব্যবহার';
    var storageUsedEl = document.createElement('b');
    storageUsedEl.className = 'qx-file-storage-used';
    storageUsedEl.id = 'qxStorageUsed';
    storageUsedEl.textContent = 'হিসাব হচ্ছে…';
    storageCopy.append(storageTitle, storageUsedEl);
    var storagePct = document.createElement('span');
    storagePct.className = 'qx-file-storage-pct';
    storagePct.id = 'qxStoragePct';
    storageHead.append(storageCopy, storagePct);
    var storageTrack = document.createElement('div');
    storageTrack.className = 'qx-file-storage-track';
    var storageFill = document.createElement('span');
    storageFill.id = 'qxStorageFill';
    storageTrack.appendChild(storageFill);
    var storageTextLeft = document.createElement('small');
    storageTextLeft.className = 'qx-file-storage-note';
    storageTextLeft.id = 'qxStorageText';
    storage.append(storageHead, storageTrack, storageTextLeft);

    // SEARCH
    var search = document.createElement('input');
    search.type = 'search';
    search.className = 'pp-input';
    search.placeholder = 'ফাইল বা প্যাকেজ খুঁজুন…';
    search.setAttribute('aria-label', 'ফাইল বা প্যাকেজ খুঁজুন');
    search.style.cssText = 'width:100%;min-width:0;box-sizing:border-box;padding:10px 12px;border:1px solid var(--qx-border);border-radius:var(--qx-radius);background:var(--qx-card-bg);color:var(--qx-text-color);font:inherit;';

    // FOLDERS
    var folders = document.createElement('div');
    folders.className = 'qx-file-folders';
    var titleMap = { translation: 'অনুবাদ', tafsir: 'তাফসির', audio: 'অডিও', mushaf: 'মুসহাফ' };
    var folderNames = [
      ['translation', 'অনুবাদ', 'translate'],
      ['tafsir', 'তাফসির', 'menu_book'],
      ['audio', 'অডিও', 'headphones'],
      ['mushaf', 'মুসহাফ', 'auto_stories']
    ];
    var activeFolder = currentFolder;
    var rows = [];
    var packages = readPackageMeta();

    function folderCount(type) {
      if (type === 'audio') {
        return fullAudioStatusesCache.filter(function (item) {
          return item && item.status === 'complete';
        }).length;
      }
      return Object.keys(packages).filter(function (key) {
        var record = packages[key];
        return record && record.status && record.type === type;
      }).length;
    }

    function renderFoldersUI() {
      folders.replaceChildren();
      folderNames.forEach(function (entry) {
        var key = entry[0];
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'qx-file-folder' + (activeFolder === key ? ' is-active' : '');
        btn.dataset.qxFolder = key;
        btn.setAttribute('aria-pressed', activeFolder === key ? 'true' : 'false');
        var icon = document.createElement('span');
        icon.className = 'ms';
        icon.textContent = entry[2];
        var name = document.createElement('b');
        name.textContent = entry[1];
        var count = document.createElement('small');
        count.textContent = folderCount(key) + 'টি ফাইল';
        var chevron = document.createElement('span');
        chevron.className = 'qx-file-chevron';
        chevron.textContent = '›';
        var text = document.createElement('span');
        text.className = 'qx-file-folder-text';
        text.append(name, count);
        btn.append(icon, text, chevron);
        btn.onclick = function () { goFolder(key); };
        folders.appendChild(btn);
      });
    }

    function updateHeader() {
      if (settingsOpen) {
        headingTitle.textContent = 'সেটিংস';
        headingSub.textContent = 'ডাউনলোড ম্যানেজার';
        backBtn.setAttribute('aria-label', 'পেছনে যান');
      } else {
        headingTitle.textContent = activeFolder ? titleMap[activeFolder] : 'ডাউনলোড ম্যানেজার';
        headingSub.textContent = activeFolder
          ? folderCount(activeFolder) + 'টি ফাইল ডাউনলোড করা'
          : 'অফলাইন ফাইল ও প্যাকেজ';
        backBtn.setAttribute('aria-label', activeFolder ? 'ফোল্ডার তালিকায় ফিরুন' : 'বন্ধ করুন');
      }
      settingsBtn.classList.toggle('is-active', settingsOpen);
    }

    var side = document.createElement('aside');
    side.className = 'qx-dm-side';
    var SUGGESTED = [
      ['mushaf', 'madina-15', 'মাদানি মুসহাফ (৬০৪ পৃষ্ঠা)'],
      ['translation', 'bn.zakaria', 'বাংলা অনুবাদ · ড. আবু বকর মুহাম্মাদ যাকারিয়া'],
      ['translation', 'en.pickthall', 'English · Marmaduke Pickthall']
    ].concat((typeof TAFSIRS !== 'undefined' ? TAFSIRS : []).map(function (item) { return ['tafsir', item[0], item[1]]; }));

    function sideCard(title) {
      var card = document.createElement('section');
      card.className = 'qx-dm-card';
      var head = document.createElement('b');
      head.textContent = title;
      card.appendChild(head);
      return card;
    }

    async function renderSummary(card) {
      var totals = { audio: 0, tafsir: 0, mushaf: 0, translation: 0 };
      var counts = { audio: 0, tafsir: 0, mushaf: 0, translation: 0 };
      Object.keys(packages).forEach(function (key) {
        var record = packages[key];
        if (!record || !record.status || !(record.type in totals)) return;
        totals[record.type] += Number(record.bytes || 0);
        counts[record.type]++;
      });
      var usage = 0;
      try {
        var api = window.qxSurahAudioDownloads;
        if (api) {
          var result = await Promise.all([api.getAll(), api.manifest()]);
          var sizes = new Map(result[1].map(function (item) { return [Number(item.number), Number(item.bytes || 0)]; }));
          result[0].forEach(function (item) {
            if (item.status !== 'complete') return;
            totals.audio += sizes.get(Number(item.number)) || 0;
            counts.audio++;
          });
        }
        if (navigator.storage && navigator.storage.estimate) usage = Number((await navigator.storage.estimate()).usage || 0);
      } catch (error) {
        console.warn('[QX Download Manager] Storage summary failed', error);
      }
      if (!card.isConnected) return;
      var parts = [['audio', 'অডিও'], ['tafsir', 'তাফসির'], ['mushaf', 'মুসহাফ'], ['translation', 'অনুবাদ']].map(function (entry) {
        return { type: entry[0], name: entry[1], bytes: totals[entry[0]], count: counts[entry[0]] };
      });
      var known = parts.reduce(function (sum, part) { return sum + part.bytes; }, 0);
      parts.push({ type: 'other', name: 'অ্যাপ ও অন্যান্য', bytes: Math.max(0, usage - known), count: 0 });
      var whole = parts.reduce(function (sum, part) { return sum + part.bytes; }, 0);

      var donut = document.createElement('div');
      donut.className = 'qx-dm-donut';
      var angle = 0;
      var stops = parts.filter(function (part) { return part.bytes; }).map(function (part) {
        var from = angle;
        angle += part.bytes / whole * 360;
        return 'var(--qx-dm-' + part.type + ') ' + from + 'deg ' + angle + 'deg';
      });
      if (stops.length) donut.style.background = 'conic-gradient(' + stops.join(',') + ')';
      var center = document.createElement('span');
      center.textContent = bytesLabel(whole);
      donut.appendChild(center);

      var legend = parts.map(function (part) {
        var row = document.createElement('div');
        row.className = 'qx-dm-legend';
        row.style.setProperty('--qx-dm-dot', 'var(--qx-dm-' + part.type + ')');
        var name = document.createElement('span');
        name.textContent = part.name;
        var value = document.createElement('small');
        value.textContent = (part.bytes ? bytesLabel(part.bytes) : '') +
          (part.count ? (part.bytes ? ' · ' : '') + bnDigits(part.count) + 'টি' : '') || '—';
        row.append(name, value);
        return row;
      });
      card.append.apply(card, [donut].concat(legend));
    }

    function renderSide() {
      side.replaceChildren();
      var summary = sideCard('স্টোরেজ ও ডাউনলোড সারাংশ');
      side.appendChild(summary);
      renderSummary(summary);
      var suggested = sideCard('প্রস্তাবিত ডাউনলোড');
      var list = makeListContainer();
      SUGGESTED.filter(function (item) {
        var record = packages[packageKey(item[0], item[1])];
        return !(record && record.status);
      }).slice(0, 3).forEach(function (item) {
        addDownloadChoice(list, item[2], 'ডাউনলোড', item[0], item[1], item[0]);
      });
      if (!list.children.length) return;
      suggested.appendChild(list);
      side.appendChild(suggested);
    }

    // Full-surah audio downloads that are running, shown on the main page of wide screens.
    function renderActiveAudio() {
      var box = document.createElement('div');
      content.appendChild(box);
      var lastSignature = '';
      var refresh = async function () {
        var api = window.qxSurahAudioDownloads;
        if (!api || !box.isConnected || document.hidden) return;
        try {
          var active = (await api.getAll()).filter(isActiveStatus);
          var signature = active.map(function (item) { return item.number + ':' + item.bytesDownloaded + ':' + item.status; }).join();
          if (!box.isConnected || signature === lastSignature) return;
          lastSignature = signature;
          box.replaceChildren();
          if (!active.length) return;
          box.appendChild(makeSectionHeader('চলমান অডিও', active.length));
          active.forEach(function (item) {
            var meta = window.SURAH_META && window.SURAH_META.find(function (m) { return Number(m.n) === Number(item.number); });
            var total = Number(item.totalBytes || 0);
            var state = total ? bnDigits(Math.min(100, Math.round(Number(item.bytesDownloaded || 0) / total * 100))) + '%' : 'ডাউনলোড হচ্ছে';
            box.appendChild(makeCard('audio', meta ? meta.bn : 'সূরা ' + bnDigits(item.number), state, false, [
              createButton('বাতিল', async function () {
                try { await api.remove(item.number); } catch (error) { toast('ডাউনলোড বাতিল করা যায়নি'); }
                lastSignature = '';
                refresh();
              }, 'is-quiet')
            ]));
          });
        } catch (error) {}
      };
      refresh();
      fullAudioPollTimer = window.setInterval(refresh, 1000);
    }

    function renderView() {
      if (pageBody) pageBody.scrollTop = 0;
      updateHeader();
      var searching = !settingsOpen && !activeFolder && !!search.value.trim();
      var rootView = !settingsOpen && !activeFolder;
      storage.style.display = rootView ? '' : 'none';
      search.style.display = rootView ? '' : 'none';
      folders.style.display = (settingsOpen || activeFolder || searching) ? 'none' : '';
      var wideRoot = wideScreen.matches && rootView && !searching;
      side.style.display = wideRoot ? '' : 'none';
      if (!settingsOpen && !activeFolder && !searching) renderFoldersUI();
      renderFolderContent();
      if (wideRoot) renderSide();
    }

    function goFolder(key) {
      activeFolder = key;
      currentFolder = key;
      search.value = '';
      renderView();
    }

    // FILE LIST
    var content = document.createElement('div');
    content.className = 'qx-file-list';
    content.style.cssText = 'display:flex;flex-direction:column;min-width:0;';

    function makeSectionHeader(title, count) {
      var h = document.createElement('div');
      h.className = 'qx-file-section-title';
      h.dataset.qxAllSection = 'true';
      h.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:8px 2px 2px;';
      var label = document.createElement('span');
      label.textContent = title;
      h.appendChild(label);
      if (typeof count === 'number') {
        var total = document.createElement('small');
        total.textContent = String(count);
        h.appendChild(total);
      }
      return h;
    }

    function makeEmptyNote(title, hint) {
      var box = document.createElement('div');
      box.className = 'qx-dl-empty';
      var icon = document.createElement('span');
      icon.className = 'ms';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = 'download';
      var head = document.createElement('b');
      head.textContent = title;
      var note = document.createElement('small');
      note.textContent = hint;
      box.append(icon, head, note);
      return box;
    }

    function makeListContainer() {
      var list = document.createElement('div');
      list.style.cssText = 'display:flex;flex-direction:column;min-width:0;';
      return list;
    }

    function makeSettingRow(title, desc, control) {
      var row = document.createElement('div');
      row.className = 'dl-item qx-set-row';
      var info = document.createElement('div');
      info.style.cssText = 'display:flex;flex-direction:column;gap:3px;min-width:0;';
      var name = document.createElement('b');
      name.textContent = title;
      var note = document.createElement('small');
      note.textContent = desc;
      info.append(name, note);
      row.appendChild(info);
      if (control) row.appendChild(control);
      return row;
    }

    function refreshAfter() {
      return renderDownloadsPopup('refresh');
    }

    function renderSettingsPanel() {
      // Downloads
      content.appendChild(makeSectionHeader('ডাউনলোড'));
      var downloadList = makeListContainer();
      var svg = function (path) {
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
      };
      var NET_OPTIONS = [
        ['wifi', 'শুধু Wi-Fi', 'মোবাইল ডেটায় ডাউনলোড হবে না',
          svg('<path d="M3 9a14 14 0 0 1 18 0M6 12.5a9 9 0 0 1 12 0M9 16a4.5 4.5 0 0 1 6 0M12 19.5h.01"/>')],
        ['mobile', 'যেকোনো নেটওয়ার্ক', '১০০ MB-এর বেশি হলে অনুমতি লাগবে',
          svg('<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>')],
        ['ask', 'প্রতিবার জিজ্ঞাসা', 'Wi-Fi-তে সরাসরি, অন্য নেটে অনুমতি নিয়ে',
          svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>')]
      ];
      var netCard = document.createElement('div');
      netCard.className = 'qx-net-card';
      var netTitle = document.createElement('b');
      netTitle.textContent = 'ডাউনলোডের নেটওয়ার্ক';
      var netDesc = document.createElement('small');
      var netSeg = document.createElement('div');
      netSeg.className = 'qx-net-seg';
      netSeg.setAttribute('role', 'radiogroup');
      netSeg.setAttribute('aria-label', 'ডাউনলোডের নেটওয়ার্ক');
      var netButtons = NET_OPTIONS.map(function (option) {
        var optionBtn = document.createElement('button');
        optionBtn.type = 'button';
        optionBtn.setAttribute('role', 'radio');
        optionBtn.dataset.qxMode = option[0];
        optionBtn.innerHTML = option[3] + '<span class="qx-net-text"><b></b><small></small></span><span class="qx-net-dot"></span>';
        optionBtn.querySelector('b').textContent = option[1];
        optionBtn.querySelector('small').textContent = option[2];
        optionBtn.onclick = function () {
          if (option[0] === networkMode()) return;
          if (option[0] === 'mobile') {
            confirmAction('মোবাইল ডেটায় ডাউনলোড চালু করলে ডেটা দ্রুত শেষ হয়ে যেতে পারে। চালু করবেন?').then(function (ok) {
              if (!ok) return;
              writeSettings({ networkMode: 'mobile' });
              refreshNetwork();
            });
            return;
          }
          writeSettings({ networkMode: option[0] });
          refreshNetwork();
        };
        netSeg.appendChild(optionBtn);
        return optionBtn;
      });
      function refreshNetwork() {
        var mode = networkMode();
        netButtons.forEach(function (optionBtn) {
          var on = optionBtn.dataset.qxMode === mode;
          optionBtn.classList.toggle('is-active', on);
          optionBtn.setAttribute('aria-checked', on ? 'true' : 'false');
        });
        netDesc.textContent = 'নেটওয়ার্ক যাচাই করা হচ্ছে…';
        getConnectionKind().then(function (kind) {
          if (!netDesc.isConnected) return;
          netDesc.textContent = kind === 'wifi' ? 'এখন সংযুক্ত: Wi-Fi'
            : kind === 'cellular' ? 'এখন সংযুক্ত: মোবাইল ডেটা'
            : kind === 'none' ? 'ইন্টারনেট সংযোগ নেই'
            : mode === 'mobile' ? 'নেটওয়ার্কের ধরন জানা যাচ্ছে না'
            : 'নেটওয়ার্কের ধরন জানা যাচ্ছে না, ডাউনলোডের আগে জিজ্ঞাসা করা হবে';
        }).catch(function () {});
      }
      netCard.append(netTitle, netDesc, netSeg);
      refreshNetwork();
      downloadList.appendChild(netCard);

      var audioToggle = createButton('', function () {
        writeSettings({ confirmAudio: !readSettings().confirmAudio });
        syncAudioToggle();
      }, 'qx-switch');
      audioToggle.setAttribute('role', 'switch');
      audioToggle.setAttribute('aria-label', 'অডিও ডাউনলোডের আগে সতর্কবার্তা');
      function syncAudioToggle() {
        var on = !!readSettings().confirmAudio;
        audioToggle.setAttribute('aria-checked', on ? 'true' : 'false');
        audioToggle.innerHTML = '<span>' + (on ? 'চালু' : 'বন্ধ') + '</span><span class="qx-switch-track"></span>';
      }
      syncAudioToggle();
      downloadList.appendChild(makeSettingRow(
        'অডিও ডাউনলোডের আগে সতর্কবার্তা',
        'পুরো কুরআনের অডিও ডাউনলোডের আগে নিশ্চিত করতে জিজ্ঞাসা করবে',
        audioToggle
      ));
      content.appendChild(downloadList);
    }

    function addPackageRow(record, key, parent) {
      var row = createPackageRow(record, key);
      row.dataset.qxCategory = record.type || key.split('|')[0];
      rows.push(row);
      parent.appendChild(row);
    }

    function addDownloadChoice(parent, title, buttonLabel, type, id, category) {
      var record = packages[packageKey(type, id)];
      if (record && record.status) return;
      var btn = createButton(buttonLabel, function () { runPackage(type, id, title); }, 'is-primary');
      var row = makeCard(type, title, packageSize(type, id), false, [btn]);
      row.dataset.qxCategory = category;
      rows.push(row);
      parent.appendChild(row);
    }

    function filterRows() {
      var query = search.value.trim().toLocaleLowerCase();
      var visible = 0;
      rows.forEach(function (row) {
        var category = row.dataset.qxCategory || '';
        var matchesFolder = !activeFolder || category === activeFolder;
        var matchesQuery = !query || row.textContent.toLocaleLowerCase().indexOf(query) >= 0;
        var show = matchesFolder && matchesQuery;
        row.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      var empty = content.querySelector('#qxEmptyState');
      if (empty) empty.style.display = visible ? 'none' : 'block';
    }

    function isActiveStatus(item) {
      return item.status === 'running' || item.status === 'pending' || item.status === 'paused';
    }

    function formatFileSize(bytes) {
      var value = Math.max(0, Number(bytes) || 0);
      if (!value) return 'সাইজ অজানা';
      return (value / 1048576).toFixed(1) + ' MB';
    }

    var manifestTotalBytes = 0;

    function syncBatchButton(stop, allDone) {
      var btn = document.getElementById('qxAudioAllBtn');
      if (!btn) return;
      var done = !stop && !!allDone;
      btn.dataset.qxStop = stop ? '1' : '';
      btn.dataset.qxDone = done ? '1' : '';
      btn.querySelector('.qx-audio-all-icon').innerHTML = done ? ICON_DONE : ICON_AUDIO;
      btn.querySelector('.qx-audio-all-end').innerHTML = stop ? ICON_CLOSE : done ? '' : ICON_DOWNLOAD;
      btn.querySelector('.qx-audio-all-label').textContent = stop ? 'সব ডাউনলোড বন্ধ করুন' : done ? 'সব ১১৪টি ডাউনলোড সম্পন্ন' : 'সব ১১৪টি ডাউনলোড';
      btn.querySelector('.qx-audio-all-size').textContent = stop ? 'চলমান ডাউনলোড বাতিল করুন' : 'মোট ফাইল · ' + formatFileSize(manifestTotalBytes);
      var remove = document.getElementById('qxAudioAllDelete');
      if (remove) remove.hidden = !done;
    }

    async function deleteAllSurahAudio() {
      if (!(await confirmAction('ডাউনলোড করা ১১৪টি সূরার অডিও সব মুছে ফেলবেন?'))) return;
      var api = window.qxSurahAudioDownloads;
      try {
        var manifest = await api.manifest();
        for (var i = 0; i < manifest.length; i++) await api.remove(manifest[i].number, manifest[i].file);
        toast('সব সূরার অডিও মুছে ফেলা হয়েছে');
      } catch (error) {
        toast('সব ফাইল মুছে ফেলা যায়নি');
      }
      refreshVisibleSurahRows();
    }

    function refreshVisibleSurahRows() {
      if (refreshRowsNow) refreshRowsNow().catch(function () {});
    }

    async function stopAllSurahDownloads() {
      if (!(await confirmAction('চলমান সব সূরার ডাউনলোড বন্ধ করবেন?'))) return;
      var api = window.qxSurahAudioDownloads;
      if (surahBatch) surahBatch.stopped = true;
      try {
        if (api.isNative()) {
          var active = (await api.getAll()).filter(isActiveStatus);
          for (var i = 0; i < active.length; i++) await api.remove(active[i].number);
        } else {
          stopWebSurahDownloads();
        }
        toast('ডাউনলোড বন্ধ করা হয়েছে');
      } catch (error) {
        toast('সব ডাউনলোড বন্ধ করা যায়নি');
      }
      refreshVisibleSurahRows();
    }

    async function renderSurahAudioFolder() {
      var token = ++fullAudioRenderToken;
      if (fullAudioPollTimer) { window.clearInterval(fullAudioPollTimer); fullAudioPollTimer = null; }
      content.replaceChildren();
      content.style.display = 'flex';

      var heading = makeSectionHeader('১১৪টি পূর্ণ সূরার অডিও');
      content.appendChild(heading);
      var toolbar = makeListContainer();
      var downloadAllBtn = createButton('সব ১১৪টি ডাউনলোড', async function () {
        if (downloadAllBtn.dataset.qxStop) { await stopAllSurahDownloads(); return; }
        if (surahBatch || downloadAllBtn.dataset.qxDone) return; // still starting, or nothing left
        var batch = surahBatch = { stopped: false };
        try {
          if (!navigator.onLine) { toast('ডাউনলোড করতে ইন্টারনেট সংযোগ প্রয়োজন'); return; }
          var api = window.qxSurahAudioDownloads;
          var manifest = await api.manifest();
          manifestTotalBytes = manifest.reduce(function (sum, item) { return sum + Number(item.bytes || 0); }, 0);
          batch.large = manifestTotalBytes > LARGE_BYTES;
          if (!(await networkAllowed({ bytes: manifestTotalBytes }))) return;
          batch.metered = lastGrant;
          if (readSettings().confirmAudio) {
            var approved = await confirmAction('১১৪টি পূর্ণ সূরার অডিও ডাউনলোড হবে। মোট ফাইলের আকার প্রায় ' + formatFileSize(manifestTotalBytes) + '। চালিয়ে যাবেন?');
            if (!approved) return;
          }
          syncBatchButton(true);
          var existing = await api.getAll();
          var stateByNumber = new Map(existing.map(function (item) { return [Number(item.number), item.status]; }));
          var queued = 0;
          for (var i = 0; i < manifest.length && !batch.stopped; i++) {
            var item = manifest[i];
            var state = stateByNumber.get(Number(item.number));
            if (state === 'complete' || state === 'pending' || state === 'running' || state === 'paused') continue;
            // Browsers without connection events still get checked between surahs.
            if (!api.isNative() && jobBlocked(batch, await getConnectionKind())) {
              batch.stopped = true;
              toast('মোবাইল ডেটায় যাওয়ায় সূরার অডিও ডাউনলোড বন্ধ করা হয়েছে');
              break;
            }
            if (batch.stopped) break;
            var pending = api.download(item.number, item.file);
            if (!api.isNative()) {
              window.setTimeout(function () { refreshVisibleSurahRows(); }, 300);
            }
            await pending;
            // Stop was pressed while this one was being queued on Android.
            if (batch.stopped && api.isNative()) await api.remove(item.number, item.file);
            else queued++;
          }
          if (!batch.stopped) {
            toast(queued ? (queued + 'টি সূরার ডাউনলোড শুরু হয়েছে') : 'সব সূরার অডিও আগে থেকেই ডাউনলোড করা আছে বা ডাউনলোড হচ্ছে');
          }
        } catch (error) {
          toast('অডিও ডাউনলোড শুরু করা যায়নি: ' + (error.message || 'অজানা সমস্যা'));
        } finally {
          surahBatch = null;
          refreshVisibleSurahRows();
        }
      }, 'is-primary');
      downloadAllBtn.id = 'qxAudioAllBtn';
      downloadAllBtn.className = 'qx-audio-all-button';
      downloadAllBtn.innerHTML = '<span class="qx-audio-all-icon">' + ICON_AUDIO + '</span><span class="qx-audio-all-copy"><b class="qx-audio-all-label">সব ১১৪টি ডাউনলোড</b><small class="qx-audio-all-size">মোট ফাইল · হিসাব হচ্ছে…</small></span><span class="qx-audio-all-end">' + ICON_DOWNLOAD + '</span>';
      var allRow = document.createElement('div');
      allRow.className = 'qx-audio-all-row';
      var allDelete = createButton('', deleteAllSurahAudio, 'qx-audio-all-delete');
      allDelete.id = 'qxAudioAllDelete';
      allDelete.hidden = true;
      allDelete.setAttribute('aria-label', 'সব অডিও মুছুন');
      allDelete.innerHTML = ICON_BIN;
      allRow.append(downloadAllBtn, allDelete);
      toolbar.appendChild(allRow);
      content.appendChild(toolbar);
      window.qxSurahAudioDownloads.manifest().then(function (items) {
        manifestTotalBytes = items.reduce(function (sum, item) { return sum + Number(item.bytes || 0); }, 0);
        syncBatchButton(!!surahBatch, !!downloadAllBtn.dataset.qxDone);
      }).catch(function () {});

      var list = makeListContainer();
      content.appendChild(makeSectionHeader('সূরাভিত্তিক ডাউনলোড', 114));
      content.appendChild(list);

      var surahRows = new Map();   // surah number -> { row, title, mode, stateText }

      function paintPlayButton(button) {
        var state = window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState() : {};
        var playing = state.number === Number(button.dataset.qxPlay) && state.playing;
        if (button.dataset.qxPlaying === String(playing)) return;
        button.dataset.qxPlaying = String(playing);
        button.innerHTML = '<span class="ms" aria-hidden="true">' + (playing ? 'pause' : 'play_arrow') + '</span>';
        button.setAttribute('aria-label', playing ? 'পজ করুন' : 'চালু করুন');
      }
      function syncPlayButtons() {
        list.querySelectorAll('button[data-qx-play]').forEach(paintPlayButton);
      }
      var playTimer = window.setInterval(function () {
        if (!list.isConnected) { window.clearInterval(playTimer); return; }
        syncPlayButtons();
      }, 500);

      function surahAudioActions(item, title, status, complete, percent) {
        var actions = [];
        if (complete) {
          var playButton = createButton('', async function () {
            if (typeof window.qxPlayFullSurahFromStart !== 'function') {
              toast('পূর্ণ সূরা অডিও প্লেয়ার পাওয়া যায়নি');
              return;
            }
            var number = Number(item.number);
            var state = window.qxGetFullSurahAudioState();
            // Same surah: pause or resume. Another one: start it.
            if (state.number === number) await window.qxToggleFullSurahAudio(number);
            else await window.qxPlayFullSurahFromStart(number);
            syncPlayButtons();
          }, 'is-primary');
          playButton.classList.add('qx-dl-icon');
          playButton.dataset.qxPlay = item.number;
          paintPlayButton(playButton);
          actions.push(playButton);
          var removeButton = deleteButton(async function () {
            var approved = await confirmAction('“' + title + '” Download folder থেকে মুছে ফেলবেন?');
            if (!approved) return;
            try {
              await window.qxSurahAudioDownloads.remove(item.number, item.file);
              await refreshSurahAudioRows();
            } catch (error) {
              toast('ফাইল মুছে ফেলা যায়নি');
            }
          });
          removeButton.classList.add('qx-dl-icon');
          removeButton.setAttribute('aria-label', 'মুছুন');
          removeButton.innerHTML = ICON_BIN;
          actions.push(removeButton);
        } else if (status.status === 'running' || status.status === 'pending' || status.status === 'paused') {
          var cancelButton = createButton('বাতিল', async function () {
            var approved = await confirmAction('“' + title + '” এর চলমান ডাউনলোড বাতিল করবেন?');
            if (!approved) return;
            try {
              await window.qxSurahAudioDownloads.remove(item.number, item.file);
              await refreshSurahAudioRows();
            } catch (error) {
              toast('ডাউনলোড বাতিল করা যায়নি');
            }
          }, 'is-quiet');
          cancelButton.classList.add('qx-dl-progress-button');
          cancelButton.style.setProperty('--qx-dl-progress', Math.max(0, Math.min(100, Number(percent) || 0)) + '%');
          actions.push(cancelButton);
        } else {
          var getButton = createButton('', async function () {
            if (!navigator.onLine) { toast('ডাউনলোড করতে ইন্টারনেট সংযোগ প্রয়োজন'); return; }
            if (!(await networkAllowed({ bytes: item.bytes }))) return;
            try {
              var pending = window.qxSurahAudioDownloads.download(item.number, item.file);
              window.setTimeout(function () { refreshSurahAudioRows().catch(function () {}); }, 300);
              await pending;
              await refreshSurahAudioRows();
            } catch (error) {
              toast('ডাউনলোড শুরু করা যায়নি: ' + (error.message || 'অজানা সমস্যা'));
            }
          }, 'is-primary');
          getButton.classList.add('qx-dl-icon');
          getButton.setAttribute('aria-label', 'ডাউনলোড');
          getButton.innerHTML = ICON_DOWNLOAD;
          actions.push(getButton);
        }
        return actions;
      }
      refreshRowsNow = refreshSurahAudioRows;

      // Updates the existing rows in place. Only a row whose state changed is touched, so a running
      // download does not rebuild the list (no flicker, no scroll jump, buttons stay tappable).
      async function refreshSurahAudioRows() {
        if (token !== fullAudioRenderToken || activeFolder !== 'audio' || !pageIsOpen()) return;
        var manifest = await window.qxSurahAudioDownloads.manifest();
        var statuses = await window.qxSurahAudioDownloads.getAll();
        if (token !== fullAudioRenderToken) return;
        fullAudioStatusesCache = statuses;
        var stateByNumber = new Map(statuses.map(function (item) {
          return [Number(item.number), item];
        }));
        syncBatchButton(!!surahBatch || statuses.some(isActiveStatus), manifest.length > 0 && manifest.every(function (item) {
          return (stateByNumber.get(Number(item.number)) || {}).status === 'complete';
        }));
        var changed = false;
        var polling = false;

        manifest.forEach(function (item) {
          var status = stateByNumber.get(Number(item.number)) || { status: 'not_downloaded' };
          var complete = status.status === 'complete';
          var active = status.status === 'running' || status.status === 'pending' || status.status === 'paused';
          if (active) polling = true;
          var totalBytes = Number(status.totalBytes) || Number(item.bytes) || 0;
          var percent = totalBytes > 0
            ? Math.min(100, Math.round((Number(status.bytesDownloaded) || 0) / totalBytes * 100))
            : 0;
          var sizeLabel = formatFileSize(Number(item.bytes) || totalBytes);
          var stateText = complete ? ''
            : status.status === 'running' ? 'ডাউনলোড হচ্ছে · ' + bnDigits(percent) + '%'
            : status.status === 'pending' ? 'ডাউনলোডের অপেক্ষায়'
            : status.status === 'paused' ? 'ডাউনলোড বিরতিতে আছে'
            : status.status === 'failed' ? 'ডাউনলোড ব্যর্থ · আবার চেষ্টা করুন'
            : status.status === 'missing' ? 'ফাইল পাওয়া যায়নি · আবার ডাউনলোড করুন'
            : '';
          // Idle and downloaded rows show the ayah count, so both have the same height.
          if (!stateText && window.SURAH_META) {
            var info = window.SURAH_META.find(function (m) { return Number(m.n) === Number(item.number); });
            if (info) stateText = bnDigits(info.ayahs) + ' আয়াত';
          }
          stateText += (stateText ? ' · ' : '') + sizeLabel;
          var mode = complete ? 'complete' : (active ? 'active' : 'idle');
          var entry = surahRows.get(Number(item.number));

          if (!entry) {
          var meta = Array.isArray(window.SURAH_META)
            ? window.SURAH_META.find(function (entry) { return Number(entry.n) === Number(item.number); })
            : null;
          var title = bnDigits(item.number) + '. ' +
            (meta && meta.bn ? meta.bn : ('সূরা ' + bnDigits(item.number)));
            var row = makeCard('audio', title, stateText, complete, surahAudioActions(item, title, status, complete, percent));
            row.dataset.qxCategory = 'audio';
            var progressTrack = document.createElement('div');
            progressTrack.className = 'qx-dl-progress';
            var progressFill = document.createElement('span');
            progressTrack.appendChild(progressFill);
            var body = row.querySelector('.qx-dl-body');
            if (body) body.appendChild(progressTrack);
            progressTrack.classList.toggle('is-active', active);
            progressFill.style.width = percent + '%';
            surahRows.set(Number(item.number), { row: row, title: title, mode: mode, stateText: stateText, progressTrack: progressTrack, progressFill: progressFill });
            rows.push(row);
            list.appendChild(row);
            changed = true;
            return;
          }

          if (entry.stateText !== stateText) {
            var stateEl = entry.row.querySelector('.qx-dl-state');
            if (stateEl) {
              stateEl.textContent = stateText;
              stateEl.classList.toggle('is-done', complete);
            }
            entry.stateText = stateText;
            changed = true;
          }
          if (entry.progressTrack) {
            entry.progressTrack.classList.toggle('is-active', active);
            if (entry.progressFill) entry.progressFill.style.width = percent + '%';
          }
          if (active) {
            var progressButton = entry.row.querySelector('.qx-dl-progress-button');
            if (progressButton) progressButton.style.setProperty('--qx-dl-progress', percent + '%');
          }
          if (entry.mode !== mode) {
            var actionBox = entry.row.querySelector('.qx-dl-act');
            if (actionBox) {
              actionBox.replaceChildren.apply(actionBox, surahAudioActions(item, entry.title, status, complete, percent));
            }
            entry.mode = mode;
            changed = true;
          }
        });

        if (changed) {
          updateHeader();
          renderFoldersUI();
        }
        if (window.qxRefreshSurahAudioBadges) window.qxRefreshSurahAudioBadges(statuses);

        // Poll only while something is downloading; stop when idle or when the page is hidden.
        if (polling && !fullAudioPollTimer) {
          fullAudioPollTimer = window.setInterval(function () {
            if (document.hidden) return;
            refreshSurahAudioRows().catch(function () {});
          }, 1500);
        } else if (!polling && fullAudioPollTimer) {
          window.clearInterval(fullAudioPollTimer);
          fullAudioPollTimer = null;
        }
      }

      try {
        await refreshSurahAudioRows();
      } catch (error) {
        content.appendChild(makeSectionHeader('অডিও তালিকা লোড করা যায়নি'));
        toast(error.message || 'অডিও তালিকা পাওয়া যায়নি');
      }
    }

    function renderFolderContent() {
      rows = [];
      content.replaceChildren();
      if ((settingsOpen || activeFolder !== 'audio') && fullAudioPollTimer) {
        window.clearInterval(fullAudioPollTimer);
        fullAudioPollTimer = null;
        fullAudioRenderToken++;
      }
      if (settingsOpen) {
        content.style.display = 'flex';
        renderSettingsPanel();
        return;
      }
      var wideRoot = wideScreen.matches && !activeFolder && !search.value.trim();
      if (!activeFolder && !search.value.trim() && !wideRoot) {
        content.style.display = 'none';
        return;
      }
      content.style.display = 'flex';
      if (activeFolder === 'audio') {
        renderSurahAudioFolder();
        return;
      }
      var list = makeListContainer();
      var keys = Object.keys(packages).sort(function (a, b) {
        var ra = packages[a], rb = packages[b];
        return (rb.updated || '').localeCompare(ra.updated || '');
      });

      if (!activeFolder) {
        var completed = keys.filter(function (key) {
          return packages[key] && packages[key].status === 'complete';
        });
        var pending = keys.filter(function (key) {
          return packages[key] && ['incomplete', 'paused', 'downloading'].includes(packages[key].status) &&
            // The running package has its own progress card on wide screens.
            !(wideRoot && activeJob && !activeJob.finished && activeJob.key === key);
        });
        if (wideRoot) renderActiveAudio();

        content.appendChild(makeSectionHeader('ডাউনলোড সম্পন্ন', completed.length));
        completed.forEach(function (key) { addPackageRow(packages[key], key, list); });
        content.appendChild(list);

        var pendingList = makeListContainer();
        content.appendChild(makeSectionHeader('অসম্পূর্ণ / চলমান', pending.length));
        pending.forEach(function (key) { addPackageRow(packages[key], key, pendingList); });
        content.appendChild(pendingList);

        var available = makeListContainer();
        var availableHeader = makeSectionHeader('ডাউনলোডের জন্য উপলভ্য');
        content.appendChild(availableHeader);
        addDownloadChoice(available, 'মাদানি মুসহাফ (৬০৪ পৃষ্ঠা)', 'ডাউনলোড', 'mushaf', 'madina-15', 'mushaf');
        addDownloadChoice(available, 'বাংলা অনুবাদ · ড. আবু বকর মুহাম্মাদ যাকারিয়া', 'ডাউনলোড', 'translation', 'bn.zakaria', 'translation');
        addDownloadChoice(available, 'English · Marmaduke Pickthall', 'ডাউনলোড', 'translation', 'en.pickthall', 'translation');
        (typeof TAFSIRS !== 'undefined' ? TAFSIRS : []).forEach(function (item) {
          addDownloadChoice(available, item[1], 'ডাউনলোড', 'tafsir', item[0], 'tafsir');
        });
        content.appendChild(available);
        // Wide screens show suggestions in the side column instead of this list.
        if (!available.children.length || wideRoot) { availableHeader.remove(); available.remove(); }

        var empty = document.createElement('div');
        empty.id = 'qxEmptyState';
        empty.style.cssText = 'display:none;padding:12px 2px;color:var(--qx-meta-color);font-size:var(--qx-fs-sm);';
        empty.textContent = 'কিছু পাওয়া যায়নি।';
        content.appendChild(empty);
      } else {
        var filtered = keys.filter(function (key) {
          var record = packages[key];
          return record && record.type === activeFolder &&
            ['complete', 'incomplete', 'paused', 'downloading'].includes(record.status);
        });
        content.appendChild(makeSectionHeader('ডাউনলোড করা ফাইল', filtered.length));
        filtered.forEach(function (key) { addPackageRow(packages[key], key, list); });
        if (!filtered.length) {
          content.appendChild(makeEmptyNote('এখনো কিছু ডাউনলোড করা হয়নি', 'নিচের তালিকা থেকে ডাউনলোড করলে ফাইল অফলাইনে পাবেন।'));
        }
        content.appendChild(list);

        var availableList = makeListContainer();
        var moreHeader = makeSectionHeader('আরও ' + (titleMap[activeFolder] || activeFolder) + ' ডাউনলোড');
        content.appendChild(moreHeader);
        if (activeFolder === 'translation') {
          addDownloadChoice(availableList, 'বাংলা অনুবাদ · ড. আবু বকর মুহাম্মাদ যাকারিয়া', 'ডাউনলোড', 'translation', 'bn.zakaria', 'translation');
          addDownloadChoice(availableList, 'English · Marmaduke Pickthall', 'ডাউনলোড', 'translation', 'en.pickthall', 'translation');
        } else if (activeFolder === 'tafsir') {
          (typeof TAFSIRS !== 'undefined' ? TAFSIRS : []).forEach(function (item) {
            addDownloadChoice(availableList, item[1], 'ডাউনলোড', 'tafsir', item[0], 'tafsir');
          });
        } else if (activeFolder === 'audio') {
          // Full-surah downloads are rendered separately above.
        } else if (activeFolder === 'mushaf') {
          addDownloadChoice(availableList, 'মাদানি মুসহাফ (৬০৪ পৃষ্ঠা)', 'ডাউনলোড', 'mushaf', 'madina-15', 'mushaf');
        }
        content.appendChild(availableList);
        if (!availableList.children.length) moreHeader.remove();
      }
      filterRows();
    }

    search.addEventListener('input', renderView);

    var progressBox = document.createElement('div');
    progressBox.style.cssText = 'padding:12px;margin:0 12px calc(36px + env(safe-area-inset-bottom));border:1px solid var(--qx-border);border-radius:var(--qx-radius-lg);display:none;flex-shrink:0;background:var(--qx-card-bg);';
    if (activeJob && !activeJob.finished) {
      progressBox.style.display = 'block';
      var progressTitle = document.createElement('div');
      progressTitle.id = 'qxPackageStatus';
      progressTitle.style.cssText = 'font-size:var(--qx-fs-sm);color:var(--qx-text-color);font-weight:700;flex:1;min-width:0;';
      progressTitle.textContent = activeJob.paused ? 'বিরতিতে আছে' : 'ডাউনলোড হচ্ছে';
      var progressBar = document.createElement('div');
      progressBar.className = 'qx-file-storage-track';
      var progressFill = document.createElement('span');
      progressFill.id = 'qxPackageProgressBar';
      progressBar.appendChild(progressFill);
      var progressPct = document.createElement('div');
      progressPct.id = 'qxPackagePct';
      progressPct.style.cssText = 'font-size:var(--qx-fs-xs);color:var(--qx-meta-color);';
      progressPct.textContent = '০%';
      var actions = document.createElement('div');
      actions.style.cssText = 'display:flex;gap:8px;margin-top:10px;';
      var pauseBtn = document.createElement('button');
      pauseBtn.type = 'button';
      pauseBtn.className = 'qx-btn ghost';
      pauseBtn.id = 'qxPauseBtn';
      pauseBtn.textContent = activeJob.paused ? 'চালিয়ে যান' : 'বিরতি';
      pauseBtn.onclick = async function () {
        if (activeJob.paused) {
          var resumeKind = await getConnectionKind();
          if (resumeKind === 'none') {
            toast('ইন্টারনেট সংযোগ না থাকায় ডাউনলোড চালানো যাচ্ছে না');
            return;
          }
          if (jobBlocked(activeJob, resumeKind)) {
            if (networkMode() === 'wifi' && resumeKind === 'cellular') {
              toast('Wi-Fi ছাড়া চালিয়ে যাওয়া যাবে না। ডাউনলোড সেটিংসে নেটওয়ার্ক পছন্দ বদলান');
              return;
            }
            if (!(await askDownloadNetwork(resumeKind))) {
              toast('অনুমতি না দেওয়ায় ডাউনলোড পুনরায় শুরু করা হয়নি।');
              return;
            }
            activeJob.metered = true;
          }
          activeJob.paused = false;
          activeJob.pausedByNet = false;
        } else {
          activeJob.paused = true;
        }
        setProgress(activeJob, activeJob.paused ? 'বিরতিতে আছে' : 'ডাউনলোড হচ্ছে');
        syncPauseButton();
      };
      var cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'qx-btn ghost';
      cancelBtn.textContent = 'বাতিল';
      cancelBtn.onclick = function () { activeJob.cancelled = true; };
      actions.append(pauseBtn, cancelBtn);
      var head = document.createElement('div');
      head.style.cssText = 'display:flex;align-items:center;gap:8px;margin-bottom:8px;';
      var minBtn = createButton('', function () {
        jobMinimized = !jobMinimized;
        syncMinimized();
      }, 'qx-job-min');
      function syncMinimized() {
        actions.style.display = jobMinimized ? 'none' : 'flex';
        head.style.marginBottom = jobMinimized ? '4px' : '8px';
        minBtn.innerHTML = lineIcon(jobMinimized ? '<path d="M6 15l6-6 6 6"/>' : '<path d="M6 9l6 6 6-6"/>');
        minBtn.setAttribute('aria-label', jobMinimized ? 'বড় করুন' : 'ছোট করুন');
      }
      syncMinimized();
      head.append(progressTitle, progressPct, minBtn);
      progressBox.append(head, progressBar, actions);
    }

    function navUp() {
      if (settingsOpen) {
        settingsOpen = false;
        renderView();
        return true;
      }
      if (activeFolder) {
        goFolder(null);
        return true;
      }
      return false;
    }
    pageNavUp = navUp;

    pageBody = document.createElement('div');
    pageBody.className = 'qx-dm-body';
    if (wideScreen.matches) {
      progressBox.style.margin = '0';
      pageBody.append(storage, search, folders, progressBox, content, side);
      shell.append(header, pageBody);
    } else {
      pageBody.append(storage, search, folders, content);
      shell.append(header, pageBody, progressBox);
    }
    page.replaceChildren(shell);
    renderView();
    pageBody.scrollTop = prevScroll;
    if (!activeFolder && window.qxSurahAudioDownloads) {
      window.qxSurahAudioDownloads.getAll().then(function (items) {
        if (thisRender !== renderSequence) return;
        fullAudioStatusesCache = items;
        if (!activeFolder && pageIsOpen()) renderFoldersUI();
      }).catch(function () {});
    }

    if (navigator.storage && navigator.storage.estimate) {
      try {
        var estimate = await navigator.storage.estimate();
        if (thisRender !== renderSequence) return;
        var used = Number(estimate.usage || 0);
        var quota = Number(estimate.quota || 0);
        var textEl = document.getElementById('qxStorageText');
        var usedEl = document.getElementById('qxStorageUsed');
        var pctEl = document.getElementById('qxStoragePct');
        var fillEl = document.getElementById('qxStorageFill');
        var pct = quota ? Math.min(100, used / quota * 100) : 0;
        if (usedEl) usedEl.textContent = bytesLabel(used) + ' ব্যবহৃত';
        if (textEl) textEl.textContent = quota ? 'মোট বরাদ্দ ' + bytesLabel(quota) : '';
        if (pctEl) pctEl.textContent = quota ? (pct > 0 && pct < 1 ? '১%-এর কম' : bnDigits(Math.round(pct)) + '%') : '';
        if (fillEl && quota) {
          fillEl.style.width = pct + '%';
          fillEl.classList.toggle('is-high', pct >= 85);
        }
      } catch (e) {
        var usedError = document.getElementById('qxStorageUsed');
        if (usedError) usedError.textContent = 'স্টোরেজের হিসাব পাওয়া যায়নি';
      }
    }
  }

  window.renderDownloadsPopup = renderDownloadsPopup;

  window.runPackage = runPackage;
  // Prayer hero images use a silent gate: never show the Download Manager's approval popup.
  async function heroImageNetworkAllowed() {
    try {
      var connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (connection && connection.saveData) return false;
      var mode = networkMode();
      var kind = await getConnectionKind();
      if (kind === 'none') return false;
      if (kind === 'wifi' || kind === 'ethernet') return true;
      // Cellular or unknown networks are silent opt-out unless the user chose unrestricted mobile data.
      return mode === 'mobile';
    } catch (error) {
      return false;
    }
  }

  window.qxHeroImageNetworkAllowed = heroImageNetworkAllowed;
  window.qxNetworkAllowed = networkAllowed;
  window.packageMeta = readPackageMeta;

  window.qxCancelActivePackageJob = function () {
    if (activeJob && !activeJob.finished) {
      activeJob.cancelled = true;
    }
  };

  window.quranixPackageStore = {
    getTranslation: function (edition, surah) {
      return contentGet('translation|' + edition + '|' + surah);
    },

    getTafsir: async function (id, surah, ayah) {
      var rows = await contentGet('tafsir|' + id + '|' + surah);
      if (!Array.isArray(rows)) return null;

      var row = rows.find(function (item) {
        return Number(item.verse_number) === Number(ayah) ||
          item.verse_key === surah + ':' + ayah;
      });

      return row ? (row.text || '') : null;
    },

    getHadithChapter: function (id, chapter) {
      return contentGet('hadith|' + id + '|' + chapter);
    },

    getHadithMeta: function (id) {
      return contentGet('hadith-meta|' + id);
    },

    getLocalHadith: function (book, chapter) {
      return contentGet('hadith-local|' + book + '|' + chapter);
    },

    getLocalHadithChapters: function (book) {
      return contentGet('hadith-local-chapters|' + book);
    },

    getMushafData: async function (layout) {
      if (layout === 'indopak15') {
        return fetch('./data/mushaf-indopak-15.json').then(function (response) {
          if (!response.ok) throw new Error('ইন্দোপাক মুসহাফ পাওয়া যায়নি');
          return response.json();
        });
      }

      // Use the downloaded local copy when present; otherwise read from the server (online only).
      var savedPages = await contentGet('mushaf|madina-15|data');
      if (Array.isArray(savedPages) && savedPages.length === 604) return savedPages;
      try {
        var response = await fetch('./data/mushaf-madina-15.json', { cache: 'no-store' });
        if (!response.ok) return null;
        var pages = await response.json();
        return Array.isArray(pages) && pages.length === 604 ? pages : null;
      } catch (error) {
        return null;
      }
    },

    getMushafFont: async function () {
      var savedFont = await contentGet('mushaf|madina-15|font');
      if (savedFont instanceof Blob && savedFont.size > 1000) return savedFont;
      // Fetch the font temporarily for online reading; it is not saved to IndexedDB.
      try {
        var response = await fetch('./assets/fonts/digitalkhatt-new-madina-vf.woff2', { cache: 'no-store' });
        if (!response.ok) return null;
        var fontBlob = await response.blob();
        if (!fontBlob || fontBlob.size < 1000) return null;
        var signature = new Uint8Array(await fontBlob.slice(0, 4).arrayBuffer());
        return String.fromCharCode.apply(null, signature) === 'wOF2' ? fontBlob : null;
      } catch (error) {
        return null;
      }
    }
  };

  window.quranixOffline = {
    refresh: function () {
      var event = new Event('qx-offline-refresh');
      document.dispatchEvent(event);
    },
    download: function () {
      var button = document.getElementById('dlBtn');
      if (button) button.click();
    }
  };

  // The Download Manager is rendered on demand by the settings module.
  // No load event, timer, default install, or automatic download is registered.
})();
/* [DOWNLOAD-MANAGER] end */
