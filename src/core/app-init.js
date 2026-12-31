// [APP-INIT (restore view/nav)] start
(async function init(){
  qxRestoreView();
  qxRestoreNav();
  qxNavHighlight(mode);
  renderTabs();
  msg("লোড হচ্ছে…");
  try {
    surahs = await loadSurahList();
    initQuickJump();
    renderHome();
    if (typeof window.qxRestoreCurrentPage==="function") window.qxRestoreCurrentPage();
    document.body.classList.remove("qx-restoring");
    if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications();
    if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications();
    qxHandleLaunchAction() || qxHandleSurahLink() || qxHandleShareTarget();
    window.qxNativeShortcutReady = true;
    if (!appPrefs.onboarded) {
      setTimeout(() => openHelpModal(true), 400);
    }
  } catch(e) {
    console.error("[Quranix] App startup failed", e);
    if (window.qxErrorLog && typeof window.qxErrorLog.record === "function") window.qxErrorLog.record(e, "startup", "app-init");
    document.body.classList.remove("qx-restoring");
    msg("সূরার তালিকা লোড করা যায়নি। ইন্টারনেট চেক করুন।");
  }
})();
// [APP-INIT (restore view/nav)] end