/* ===========================================================================
 * [APP-FEATURES] start
 * =========================================================================== */

// [TRANSIENT-PANELS] start
/* The Tajweed legend and the word-by-word hint share the same auto-hide/show behavior. */
(function(){
  var timers = new WeakMap();
  window.qxShowTransientPanel = function(panel, delay){
    if(!panel) return;
    var oldTimer = timers.get(panel);
    if(oldTimer) clearTimeout(oldTimer);
    panel.classList.add('show');
    timers.set(panel, setTimeout(function(){
      panel.classList.remove('show');
      timers.delete(panel);
    }, Number(delay) > 0 ? Number(delay) : 5000));
  };
  window.qxHideTransientPanel = function(panel){
    if(!panel) return;
    var oldTimer = timers.get(panel);
    if(oldTimer) clearTimeout(oldTimer);
    timers.delete(panel);
    panel.classList.remove('show');
  };
})();
// [TRANSIENT-PANELS] end


// [PWA: install + service worker] start
/* ===== PWA: install + service worker ===== */
(function(){
  var deferred = null;
  var mini = document.getElementById('gPwaMini');

  window.quranixInstallAvailable = false;

  var INSTALLED_KEY = 'quranix_installed';

  function inApp(){
    return typeof window.isInApp === 'function'
      ? window.isInApp()
      : ((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true);
  }

  function getInstalledFlag(){
    try { return localStorage.getItem(INSTALLED_KEY) === '1'; }
    catch(e) { return false; }
  }

  function setInstalledFlag(value){
    try {
      if (value) localStorage.setItem(INSTALLED_KEY, '1');
      else localStorage.removeItem(INSTALLED_KEY);
    } catch(e) {}
  }

  // true when inside the app, or (even in a browser) when installed on the device
  function isInstalled(){
    return inApp() || getInstalledFlag();
  }

  function updateMini(){
    if (mini) mini.textContent = inApp() ? '{{chevron_right}}' : (isInstalled() ? 'অ্যাপ খুলুন {{chevron_right}}' : 'ইনস্টল করুন {{chevron_right}}');
  }

  // Try to open the installed app from a browser tab (opens in the app if link capture works).
  function openInstalledApp(){
    if (inApp()) return;
    try { window.open(new URL('./', location.href).href, '_blank'); } catch(e) {}
    setTimeout(function(){
      if (document.visibilityState === 'visible' && typeof showToast === 'function') {
        showToast('অ্যাপ না খুললে হোম স্ক্রিন বা অ্যাপ তালিকা থেকে Quranix খুলুন');
      }
    }, 1500);
  }

  function setInstallAvailability(value){
    window.quranixInstallAvailable = !!value;
  }

  window.addEventListener('beforeinstallprompt', function(event){
    event.preventDefault();
    deferred = event;
    // A prompt means the app is not currently installed (after an uninstall, the old flag is cleared).
    setInstalledFlag(false);
    setInstallAvailability(true);
    updateMini();
  });

  window.addEventListener('appinstalled', function(){
    deferred = null;
    setInstalledFlag(true);
    setInstallAvailability(false);
    updateMini();
    if (typeof showToast === 'function') showToast('Quranix ইনস্টল হয়েছে');
  });


  async function doInstall(){
    if (inApp()) return; // Inside the app nothing is shown or done
    if (isInstalled()) { openInstalledApp(); return; }

    if (deferred) {
      var promptEvent = deferred;
      deferred = null;
      setInstallAvailability(false);
      try {
        await promptEvent.prompt();
        var choice = await promptEvent.userChoice;
        if ((!choice || choice.outcome !== 'accepted') && typeof showToast === 'function') {
          showToast('ইনস্টল বাতিল করা হয়েছে');
        }
      } catch(error) {
        if (typeof showToast === 'function') showToast('ইনস্টল প্রম্পট খোলা যায়নি; ব্রাউজার মেনু ব্যবহার করুন');
      }
      return;
    }

    var isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
    var isAndroid = /Android/i.test(navigator.userAgent);
    if (isIOS) {
      window.qxShowAlert('iPhone বা iPad-এ Safari খুলে Share {{chevron_right}} Add to Home Screen {{chevron_right}} Add নির্বাচন করুন।');
    } else if (isAndroid) {
      window.qxShowAlert('Chrome-এর ⋮ মেনু {{chevron_right}} Install app / Add to Home screen নির্বাচন করুন।');
    } else {
      window.qxShowAlert('PC-তে Chrome বা Edge-এর address bar-এর Install আইকন, অথবা মেনু {{chevron_right}} Install Quranix নির্বাচন করুন।');
    }
  }

  window.quranixInstall = doInstall;
  window.quranixIsInstalled = isInstalled;
  window.quranixOpenApp = openInstalledApp;

  // Check whether it is installed even when in a browser (Chrome Android; manifest needs related_applications).
  if (!inApp() && navigator.getInstalledRelatedApps) {
    navigator.getInstalledRelatedApps().then(function(apps){
      if (apps && apps.length) { setInstalledFlag(true); updateMini(); }
    }).catch(function(){});
  }

  var appUpdateState = { manifest:null, available:false, registration:null, currentVersion:'', targetVersion:'', targetVersionCode:0, error:'', androidAppInfo:null, waitingWorker:null, revisionUpdateInProgress:false };
  var qxReloadOnControllerChange = false;
  var qxControllerReloaded = false;
  function appVersion(){ return appUpdateState.currentVersion || ''; }
  function readWorkerCacheName(worker){
    if (!worker) return Promise.resolve('');
    return new Promise(function(resolve){
      var channel = new MessageChannel();
      var finished = false;
      var timer = setTimeout(function(){ finish(''); }, 1000);
      function finish(cacheName){
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        channel.port1.close();
        resolve(cacheName || '');
      }
      channel.port1.onmessage = function(event){
        finish(event.data && event.data.cache ? String(event.data.cache) : '');
      };
      try {
        worker.postMessage({type:'QX_GET_CACHE'}, [channel.port2]);
      } catch(error) {
        finish('');
      }
    });
  }
  function parseCacheVersion(cacheName){
    var match = String(cacheName || '').match(/v(\d+)\.(\d+)\.(\d+)(?:-r(\d+))?/);
    if (!match) return null;
    return {
      version: match[1] + '.' + match[2] + '.' + match[3],
      revision: Number(match[4] || 0)
    };
  }
  async function findCurrentAppCacheName(waitingCacheName){
    try {
      var names = await caches.keys();
      var appCaches = names.filter(function(name){
        return name.startsWith('quranix-v') && name !== waitingCacheName && !!parseCacheVersion(name);
      });
      return appCaches.length ? appCaches[appCaches.length - 1] : '';
    } catch(error) {
      return '';
    }
  }
  function requestWorkerActivation(worker){
    if (!worker) return false;
    try {
      worker.postMessage({type:'QX_SKIP_WAITING'});
      return true;
    } catch(error) {
      return false;
    }
  }
  async function fetchPublishedVersion(){
    var url = qxIsNativeAndroidApp() ? 'https://raw.githubusercontent.com/quranix/quranix.github.io/main/sw.js' : './sw.js';
    var response = await fetch(url,{cache:'no-store'}); if(!response.ok) throw new Error('sw.js থেকে version পাওয়া যায়নি।');
    var source = await response.text(); var match = source.match(/const\s+CACHE\s*=\s*["']quranix-v(\d+\.\d+\.\d+)(?:-r\d+)?["']/);
    if(!match) throw new Error('sw.js থেকে version পড়া যায়নি।');
    return {version:match[1],versionCode:Number(match[1].split('.').pop())};
  }

  function compareVersions(left, right){
    function parts(value){
      return String(value || '').replace(/^v/i, '').split('.').map(function(part){
        var n = parseInt(part, 10);
        return Number.isFinite(n) ? n : 0;
      });
    }
    var a = parts(left), b = parts(right);
    for (var i = 0; i < Math.max(a.length, b.length); i++) {
      var x = a[i] || 0, y = b[i] || 0;
      if (x !== y) return x > y ? 1 : -1;
    }
    return 0;
  }

  function updateFiles(manifest){
    return Array.isArray(manifest && manifest.files) ? manifest.files : [];
  }

  function updateBytes(manifest){
    var files = updateFiles(manifest);
    var sum = files.reduce(function(total, file){
      var bytes = typeof file === 'string' ? 0 : Number(file && file.bytes);
      return total + (Number.isFinite(bytes) && bytes > 0 ? bytes : 0);
    }, 0);
    var declared = Number(manifest && manifest.size_bytes);
    return Number.isFinite(declared) && declared > 0 ? declared : sum;
  }

  function updateSizeLabel(bytes){
    return (Math.max(0, Number(bytes) || 0) / 1048576).toFixed(2) + ' MB';
  }

  function setAppUpdateMenu(){
    var meta = document.getElementById('qxAppUpdateMeta');
    var grid = document.getElementById('gridMenu');
    var androidMeta = qxIsNativeAndroidApp() && appUpdateState.manifest &&
      appUpdateState.manifest.platforms && appUpdateState.manifest.platforms.android;
    var version = androidMeta && androidMeta.version
      ? androidMeta.version
      : (appUpdateState.manifest && appUpdateState.manifest.version
        ? appUpdateState.manifest.version
        : appUpdateState.currentVersion);
    var bytes = appUpdateState.available ? updateBytes(appUpdateState.manifest) : 0;
    if (meta) meta.textContent = version;
    if (grid) grid.classList.toggle('qx-has-update', !!appUpdateState.available);
    var updateMenuItem = document.querySelector('[data-popup="app-update"]');
    if (updateMenuItem) updateMenuItem.classList.toggle('qx-has-update', !!appUpdateState.available);
    if (updateMenuItem) updateMenuItem.hidden = false;
  }

  function validateUpdateManifest(manifest){
    if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) throw new Error('আপডেট তথ্যের গঠন সঠিক নয়।');
    if (Number(manifest.manifest_version) !== 2) throw new Error('আপডেট manifest version সঠিক নয়।');
    if (!Array.isArray(manifest.files) || !manifest.files.length) throw new Error('আপডেটের file list খালি।');
    var seen = new Set();
    var sum = 0;
    manifest.files.forEach(function(file){
      if (!file || typeof file.url !== 'string' || file.url.indexOf('./') !== 0 || file.url.indexOf('../') !== -1 || file.url.indexOf('?') !== -1 || file.url.indexOf('#') !== -1) throw new Error('আপডেটের file path সঠিক নয়।');
      if (!Number.isSafeInteger(file.bytes) || file.bytes <= 0 || seen.has(file.url)) throw new Error('আপডেটের file entry সঠিক নয়: ' + file.url);
      seen.add(file.url);
      sum += file.bytes;
    });
    if (!Number.isSafeInteger(manifest.size_bytes) || manifest.size_bytes !== sum) throw new Error('আপডেটের মোট file size-এর সঙ্গে manifest মেলে না।');
    return true;
  }

  function qxIsNativeAndroidApp(){
    var cap = window.Capacitor;
    return !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform() &&
      typeof cap.getPlatform === 'function' && cap.getPlatform() === 'android');
  }

  function qxIsWifiOnly(){
    var connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    return !!(connection && (connection.type === 'wifi' || connection.type === 'ethernet'));
  }

  // Only identify cellular data. Wi-Fi, Ethernet and unreported network types are not blocked.
  async function qxIsCellularNetwork(){
    var cap = window.Capacitor;
    var nativePlugin = cap && typeof cap.isPluginAvailable === 'function' &&
      cap.isPluginAvailable('QuranixAudioDownloads') && cap.Plugins && cap.Plugins.QuranixAudioDownloads;
    if(nativePlugin && typeof nativePlugin.getNetworkStatus === 'function'){
      try {
        var status = await nativePlugin.getNetworkStatus();
        if(status && status.connected) return status.type === 'cellular';
        if(status && status.connected === false) return false;
      } catch(error) {}
    }
    var connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    return !!(connection && connection.type === 'cellular');
  }

  function qxCanRegisterServiceWorker(){
    return true;
  }

  async function checkAppUpdate(registration){
    if (await qxIsCellularNetwork()) { appUpdateState.available=false; appUpdateState.error='আপডেট পরীক্ষা করতে মোবাইল ডেটা বন্ধ করে Wi-Fi ব্যবহার করুন।'; setAppUpdateMenu(); return null; }
    try {
      var nativeAndroid=qxIsNativeAndroidApp();
      var manifestUrl=nativeAndroid?'https://raw.githubusercontent.com/quranix/quranix.github.io/main/update.json':'./update.json';
      var results=await Promise.all([fetch(manifestUrl,{cache:'no-store'}),fetchPublishedVersion()]);
      if(!results[0].ok) throw new Error('আপডেটের file list পাওয়া যায়নি (HTTP '+results[0].status+')');
      var manifest=await results[0].json(); validateUpdateManifest(manifest);
      var published=results[1];
      appUpdateState.manifest=manifest; appUpdateState.registration=registration||appUpdateState.registration;
      appUpdateState.targetVersion=published.version; appUpdateState.targetVersionCode=published.versionCode;
      appUpdateState.waitingWorker=null;
      appUpdateState.available=false;
      if(nativeAndroid){
        var android=manifest.platforms&&manifest.platforms.android, cap=window.Capacitor, updater=cap&&cap.Plugins&&cap.Plugins.QuranixAppUpdate;
        if(!android||android.update_mode!=='apk'||android.delivery!=='separate_apk') throw new Error('Android APK update তথ্য পাওয়া যায়নি।');
        if(!updater||typeof updater.getAppInfo!=='function') throw new Error('এই APK-তে native update checker নেই। নতুন APK ইনস্টল করতে হবে।');
        var installed=await updater.getAppInfo();
        if(!installed||installed.packageName!==android.package_name) throw new Error('এই APK-এর package তথ্য মেলে না।');
        appUpdateState.androidAppInfo=installed; appUpdateState.currentVersion=installed.versionName||'';
        appUpdateState.available=published.versionCode>Number(installed.versionCode);
      }else{
        appUpdateState.androidAppInfo=null;
        appUpdateState.currentVersion='';
        var waitingWorker=registration&&(registration.waiting||
          (registration.installing&&registration.installing.state==='installed'?registration.installing:null));
        appUpdateState.waitingWorker=waitingWorker||null;
        if(waitingWorker){
          var waitingCacheName=await readWorkerCacheName(waitingWorker);
          var waitingVersion=parseCacheVersion(waitingCacheName);
          if(waitingCacheName&&waitingVersion){
            var currentCacheName=await findCurrentAppCacheName(waitingCacheName);
            var currentVersion=parseCacheVersion(currentCacheName);
            if(currentVersion){
              appUpdateState.currentVersion=currentVersion.version;
              appUpdateState.targetVersion=waitingVersion.version;
              var versionComparison=compareVersions(waitingVersion.version,currentVersion.version);
              if(versionComparison===0&&waitingCacheName!==currentCacheName&&!appUpdateState.revisionUpdateInProgress){
                appUpdateState.revisionUpdateInProgress=true;
                applyAppUpdate(registration,manifest,false).catch(function(error){
                  console.warn('Quranix cache revision update failed',error);
                }).finally(function(){
                  appUpdateState.revisionUpdateInProgress=false;
                });
              }else if(versionComparison>0){
                appUpdateState.available=true;
              }
            }
          }
        }
      }
      appUpdateState.error=''; setAppUpdateMenu();
      var overlay=document.getElementById('gridPopupOverlay'),box=document.getElementById('gridPopupBox');
      if(overlay&&overlay.classList.contains('open')&&box&&box.querySelector('.qx-app-update')) openAppUpdatePopup();
      return manifest;
    }catch(error){ appUpdateState.available=false; appUpdateState.error=error&&error.message?error.message:'আপডেট তথ্য পাওয়া যায়নি'; setAppUpdateMenu(); return null; }
  }

  function updatePopupHeader(){
    return '<div class="pp-header"><h3>এপ আপডেট</h3><button type="button" class="pp-close" aria-label="বন্ধ করুন"><span class="ms" aria-hidden="true" data-nosnippet>close</span></button></div>';
  }

  function openAppUpdatePopup(){
    var overlay = document.getElementById('gridPopupOverlay');
    var box = document.getElementById('gridPopupBox');
    if (!overlay || !box) return;
    var manifest = appUpdateState.manifest;
    var available = !!appUpdateState.available;
    var known = !!manifest;
    var androidApk = qxIsNativeAndroidApp() && manifest && manifest.platforms && manifest.platforms.android;
    var version = appUpdateState.targetVersion || appVersion();
    var apkBytes = androidApk ? Number(androidApk.size_bytes) || 0 : 0;
    var bytes = available ? (androidApk ? apkBytes : updateBytes(manifest)) : 0;
    var canDownload = androidApk
      ? !!(androidApk.download_url && /^https:\/\//i.test(androidApk.download_url))
      : updateFiles(manifest).length > 0;
    box.classList.remove('wide','wide-fixed','qx-global-search','qx-quran-search');
    box.innerHTML = updatePopupHeader()
      + '<div class="qx-app-update">'
      + '<div class="qx-app-update-summary"><b>' + (available ? 'নতুন আপডেট পাওয়া গেছে' : (known ? 'সর্বশেষ সংস্করণ' : 'আপডেট তথ্য পাওয়া যায়নি')) + '</b>'
      + '<span id="qxAppUpdateVersion"></span></div>'
      + '<p class="qx-app-update-status" id="qxAppUpdateStatus" aria-live="polite"></p>'
      + '<div class="qx-app-update-actions">'
      + '<button type="button" class="qx-app-update-later" id="qxAppUpdateCheck">আপডেট খুঁজুন</button>'
      + '<button type="button" class="qx-app-update-later" id="qxAppUpdateLater">এখন না</button>'
      + '<button type="button" class="pp-btn qx-app-update-button" id="qxAppUpdateNow"' + (available && canDownload ? '' : ' disabled') + '><span class="qx-app-update-button-content">' + (androidApk ? 'APK ডাউনলোড করুন' : 'আপডেট করুন') + '</span></button>'
      + '</div>'
      + '</div>';
    overlay.classList.add('open');
    box.setAttribute('role','dialog');
    box.setAttribute('aria-modal','true');
    box.setAttribute('aria-label','এপ আপডেট');
    var versionLabel = document.getElementById('qxAppUpdateVersion');
    if (versionLabel) versionLabel.textContent = version + (androidApk ? ' · Android APK' + (bytes > 0 ? ' · ' + updateSizeLabel(bytes) : '') : ' · ' + updateSizeLabel(bytes));
    var button = document.getElementById('qxAppUpdateNow');
    if (button) button.addEventListener('click', installAppUpdate);
    var checkButton = document.getElementById('qxAppUpdateCheck');
    if (checkButton) checkButton.addEventListener('click', async function(){
      checkButton.disabled = true;
      checkButton.textContent = 'খোঁজা হচ্ছে…';
      var status = document.getElementById('qxAppUpdateStatus');
      if (status) status.textContent = 'সর্বশেষ আপডেট খোঁজা হচ্ছে…';
      var registration = appUpdateState.registration;
      if (!registration && navigator.serviceWorker) {
        try { registration = await navigator.serviceWorker.getRegistration(); } catch(error) {}
      }
      var latest = await checkAppUpdate(registration);
      openAppUpdatePopup();
      var resultStatus = document.getElementById('qxAppUpdateStatus');
      if (resultStatus) {
        resultStatus.textContent = latest
          ? (appUpdateState.available ? (qxIsNativeAndroidApp() ? 'নতুন APK পাওয়া গেছে। ডাউনলোড করে ইনস্টল করুন।' : 'নতুন আপডেট পাওয়া গেছে। আপডেট করতে পারেন।') : 'আপনি সর্বশেষ সংস্করণ ব্যবহার করছেন।')
          : (appUpdateState.error || 'আপডেট খোঁজা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন।');
      }
    });
    var later = document.getElementById('qxAppUpdateLater');
    if (later) later.addEventListener('click', function(){ overlay.classList.remove('open'); });
  }

  function waitForWaitingWorker(registration){
    if (registration.waiting) return Promise.resolve(registration.waiting);
    return new Promise(function(resolve){
      var finished = false;
      var timer = setTimeout(function(){ finish(registration.waiting || null); }, 20000);
      function finish(worker){
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        registration.removeEventListener('updatefound', onFound);
        resolve(worker || null);
      }
      function watch(worker){
        if (!worker) return;
        if (worker.state === 'installed') { finish(registration.waiting || worker); return; }
        worker.addEventListener('statechange', function(){
          if (worker.state === 'installed' || worker.state === 'redundant') {
            finish(registration.waiting || (worker.state === 'installed' ? worker : null));
          }
        });
      }
      function onFound(){
        watch(registration.installing);
      }
      registration.addEventListener('updatefound', onFound);
      if (registration.installing) watch(registration.installing);
      if (typeof registration.update === 'function') {
        registration.update().then(function(){
          if (!registration.installing && !registration.waiting) finish(null);
        }).catch(function(){});
      }
    });
  }

  function renderAppUpdateProgress(button, loaded, total){
    if (!button) return;
    var hasTotal = Number(total) > 0;
    var ratio = hasTotal ? Math.max(0, Math.min(1, Number(loaded) / Number(total))) : 0;
    var percent = hasTotal ? Math.round(ratio * 100) : null;
    var progress = percent === null ? 4 : percent;
    button.style.setProperty('--qx-update-progress', progress + '%');
    button.innerHTML = '<span class="qx-app-update-button-content">আপডেট হচ্ছে' + (percent === null ? '…' : ' · ' + percent + '%') + '</span>';
    button.setAttribute('aria-label', percent === null ? 'আপডেট হচ্ছে' : 'আপডেট হচ্ছে ' + percent + ' শতাংশ');
  }

  /* Downloads and verifies the new cache before asking the waiting worker to activate. */
  async function applyAppUpdate(registration, manifest, showProgress){
    var worker = await waitForWaitingWorker(registration);
    if (!worker) throw new Error('আপডেট প্রস্তুত হয়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।');
    var files = updateFiles(manifest).map(function(file){
      if (typeof file === 'string') return { url: file, bytes: 0 };
      return file && typeof file.url === 'string' ? { url: file.url, bytes: Math.max(0, Number(file.bytes) || 0) } : null;
    }).filter(function(file){ return !!file && file.url.length > 0; });
    if (!files.length) throw new Error('আপডেটের ফাইল তালিকা খালি।');

    var channel = new MessageChannel();
    var result = await new Promise(function(resolve, reject){
      var timer = setTimeout(function(){ channel.port1.close(); reject(new Error('আপডেটের উত্তর পাওয়া যায়নি।')); }, 120000);
      channel.port1.onmessage = function(event){
        var data = event.data || {};
        if (data.type === 'progress') {
          if (showProgress) {
            renderAppUpdateProgress(document.getElementById('qxAppUpdateNow'), data.loaded, data.totalBytes);
            var progressStatus = document.getElementById('qxAppUpdateStatus');
            if (progressStatus) {
              var fileLabel = data.fileIndex && data.fileCount ? ' · ফাইল ' + data.fileIndex + '/' + data.fileCount : '';
              progressStatus.textContent = fileLabel ? 'ডাউনলোড হচ্ছে' + fileLabel : 'ফাইল ডাউনলোড হচ্ছে…';
            }
          }
          return;
        }
        clearTimeout(timer);
        channel.port1.close();
        resolve(data);
      };
      try {
        worker.postMessage({ type:'QX_INSTALL_UPDATE', files:files, totalBytes:updateBytes(manifest) }, [channel.port2]);
      } catch(error) {
        clearTimeout(timer);
        channel.port1.close();
        reject(error);
      }
    });
    if (!result.ok) throw new Error(result.error || 'আপডেট সম্পন্ন হয়নি। পুরোনো সংস্করণ অক্ষত আছে।');
    if (!requestWorkerActivation(worker)) throw new Error('আপডেট প্রস্তুত, কিন্তু Service Worker সক্রিয় করা যায়নি।');
    if (showProgress) {
      var status = document.getElementById('qxAppUpdateStatus');
      if (status) status.textContent = 'আপডেট সম্পন্ন। অ্যাপ চালু হচ্ছে...';
    }
    return true;
  }

  async function installAppUpdate(){
    var button = document.getElementById('qxAppUpdateNow');
    var status = document.getElementById('qxAppUpdateStatus');
    var manifest = appUpdateState.manifest;
    if (!button || !manifest || !appUpdateState.available) return;
    if (await qxIsCellularNetwork()) {
      if (status) status.textContent = 'আপডেট ডাউনলোড করতে মোবাইল ডেটা বন্ধ করে Wi-Fi সংযোগ ব্যবহার করুন।';
      return;
    }
    if (qxIsNativeAndroidApp()) {
      var android = manifest.platforms && manifest.platforms.android;
      var cap = window.Capacitor;
      var updater = cap && cap.Plugins && cap.Plugins.QuranixAppUpdate;
      if (!android || !android.download_url || !updater || typeof updater.openDownloadPage !== 'function') {
        if (status) status.textContent = 'APK ডাউনলোডের ঠিকানা বা native updater পাওয়া যায়নি।';
        return;
      }
      button.disabled = true;
      if (status) status.textContent = 'APK ডাউনলোড পেজ খোলা হচ্ছে…';
      try {
        await updater.openDownloadPage({ url: android.download_url });
        if (status) status.textContent = 'GitHub Releases খুলেছে। সর্বশেষ APK ডাউনলোড করে ইনস্টল করুন।';
      } catch(error) {
        if (status) status.textContent = error && error.message ? error.message : 'APK ডাউনলোড পেজ খোলা যায়নি।';
      } finally {
        button.disabled = false;
      }
      return;
    }
    button.disabled = true;
    qxReloadOnControllerChange = true;
    if (status) status.textContent = 'ফাইলগুলো ডাউনলোড ও যাচাই করা হচ্ছে।';
    try {
      var registration = appUpdateState.registration;
      if (!registration && navigator.serviceWorker) {
        registration = await navigator.serviceWorker.getRegistration();
      }
      if (!registration) throw new Error('এই ব্রাউজারে অ্যাপ আপডেট সমর্থিত নয়।');
      await applyAppUpdate(registration, manifest, true);
    } catch(error) {
      qxReloadOnControllerChange = false;
      if (status) status.textContent = error && error.message ? error.message : 'আপডেট করা যায়নি।';
      button.disabled = false;
      button.style.setProperty('--qx-update-progress', '0%');
      button.innerHTML = '<span class="qx-app-update-button-content">আবার চেষ্টা করুন</span>';
      button.removeAttribute('aria-label');
    }
  }


  window.qxCheckAppUpdate = checkAppUpdate;
  window.qxOpenAppUpdate = openAppUpdatePopup;

  // Recover first-time Service Worker registration for browser/PWA installs only.
  var qxSwRegistrationPromise = null;
  window.qxEnsureServiceWorkerRegistration = function(){
    if (qxIsNativeAndroidApp()) return Promise.resolve(null);
    if (!('serviceWorker' in navigator) || !window.isSecureContext || location.protocol === 'file:') {
      return Promise.resolve(null);
    }
    if (qxSwRegistrationPromise) return qxSwRegistrationPromise;
    qxSwRegistrationPromise = navigator.serviceWorker.getRegistration().then(function(existing){
      return existing || navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
    }).then(function(registration){
      appUpdateState.registration = registration;
      return registration;
    }).catch(function(error){
      qxSwRegistrationPromise = null;
      console.warn('Quranix Service Worker recovery failed', error);
      return null;
    });
    return qxSwRegistrationPromise;
  };

  // Reload only after the user explicitly accepts an app-version update.
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', function(){
      if (!qxReloadOnControllerChange || qxControllerReloaded) return;
      qxControllerReloaded = true;
      window.location.reload();
    });
  }

  // Existing registrations are only read here; the worker script is checked after the user taps Update.
  if (!qxIsNativeAndroidApp() && 'serviceWorker' in navigator && window.isSecureContext && location.protocol !== 'file:') {
    window.addEventListener('load', function(){
      navigator.serviceWorker.getRegistration().then(function(existing){
        return existing || navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
      }).then(function(registration){
        appUpdateState.registration = registration;
        checkAppUpdate(registration);
        if (registration) qxIsCellularNetwork().then(function(cellular){ if(!cellular) registration.update().catch(function(){}); });
        if (!registration) return;
        registration.addEventListener('updatefound', function(){
          var installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', function(){
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              checkAppUpdate(registration).then(function(){ if(appUpdateState.available) openAppUpdatePopup(); });
            }
          });
        });
      }).catch(function(error){
        console.warn('Quranix service worker registration failed', error);
        checkAppUpdate(null);
      });
    });
  } else {
    checkAppUpdate(null);
  }

  updateMini();
  setAppUpdateMenu();
})();
// [PWA: install + service worker] end


// PHASE 1 - Reliability Fixes (matching only)
// [FULL-RESET (qxFullReset)] start
(function(){
  // 1.1 Full Reset: remove Quranix-owned data only; leave unrelated origin data intact.
  window.qxFullReset = async function(){
    let complete = true;
    if(typeof window.qxCancelActivePackageJob === 'function') window.qxCancelActivePackageJob();
    if(typeof window.qxCloseOfflineAudioConnections === 'function') window.qxCloseOfflineAudioConnections();
    if(typeof window.qxCloseOfflineContentConnections === 'function') window.qxCloseOfflineContentConnections();

    const dbs = ['quranix-audio','quranix-content'];
    for(const name of dbs){
      try{
        if(window.indexedDB && indexedDB.deleteDatabase){
          await new Promise((resolve,reject) => {
            const request = indexedDB.deleteDatabase(name);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error || new Error('IndexedDB delete failed'));
            request.onblocked = () => reject(new Error('IndexedDB delete blocked'));
          });
        }
      }catch(e){
        complete = false;
      }
    }

    // Quranix's named settings/progress keys plus its namespaced caches.
    const quranixKeys = new Set([
      'bm','saved','last','notes','goal','tasbih','loc','asr','calcMethod','tzMode','dstAdd',
      'prayerAlerts','edition','reciter','fs','theme','appPrefs','audioSpeedIdx',
      'autoPlayNext','tafsirId'
    ]);
    try{
      const keys = [];
      for(let i = 0; i < localStorage.length; i++){
        const key = localStorage.key(i);
        if(key && (quranixKeys.has(key) || key.startsWith('quranix_') || key.startsWith('c:') || key.startsWith('ww:'))){
          keys.push(key);
        }
      }
      for(const key of keys) localStorage.removeItem(key);
    }catch(e){
      complete = false;
    }

    // No Quranix code uses sessionStorage today; remove only future/past namespaced entries.
    try{
      const keys = [];
      for(let i = 0; i < sessionStorage.length; i++){
        const key = sessionStorage.key(i);
        if(key && key.startsWith('quranix_')) keys.push(key);
      }
      for(const key of keys) sessionStorage.removeItem(key);
    }catch(e){
      complete = false;
    }

    // Preserve caches belonging to other apps on the same origin.
    if(window.caches){
      try{
        const keys = await caches.keys();
        for(const key of keys){
          if(!/^quranix(?:[-_]|$)/i.test(key)) continue;
          try{
            const deleted = await caches.delete(key);
            if(!deleted) complete = false;
          }catch(e){
            complete = false;
          }
        }
      }catch(e){
        complete = false;
      }
    }
    return complete;
  };

  // 1.5 Home search controls stay hidden; the header search button opens the search popup (grid popup script).
  try{
    const header = document.querySelector('header');
    const qEl = document.getElementById('q');
    const controls = document.getElementById('controls');
    if(header && controls && header.contains(controls)) header.parentNode.insertBefore(controls, header.nextSibling);
    if(header && qEl && header.contains(qEl) && controls) controls.prepend(qEl);
    if(controls) controls.style.display = 'none';
  }catch(e){}

  // 1.6 Icon font: when loaded, show icons; otherwise show a Unicode symbol instead of the raw .ms text.
  try{
    var QX_IC_FB={abc:'Ab',chevron_left:'',chevron_right:'',keyboard_arrow_up:'',keyboard_arrow_down:'',auto_awesome:'\u2728',auto_stories:'\uD83D\uDCD6',bar_chart:'\uD83D\uDCCA',bedtime:'\uD83C\uDF19',
      bubble_chart:'\u25CC',calendar_month:'\uD83D\uDCC5',calendar_today:'\uD83D\uDCC5',event:'\uD83D\uDCC5',check:'\u2713',done:'\u2713',done_all:'\u2713',check_circle:'\u2714',
      close:'\u2715',cancel:'\u2715',content_copy:'\u29C9',crop_portrait:'\u25AF',crop_square:'\u25A2',dark_mode:'\uD83C\uDF19',nightlight:'\uD83C\uDF19',nights_stay:'\uD83C\uDF19',
      delete:'\uD83D\uDDD1',download:'\u2B07',edit:'\u270E',edit_note:'\uD83D\uDCDD',explore:'\uD83E\uDDED',filter_list:'\u2261',folder_open:'\uD83D\uDCC2',
      front_hand:'\uD83E\uDD32',grid_view:'\u25A6',list_alt:'\u2630',headphones:'\uD83C\uDFA7',history:'\u27F2',history_edu:'\uD83D\uDCDC',home:'\uD83C\uDFE0',hourglass_top:'\u23F3',
      image:'\uD83D\uDDBC',library_books:'\uD83D\uDCD6',info:'\u2139',light_mode:'\u2600',wb_sunny:'\u2600',lightbulb:'\uD83D\uDCA1',place:'\uD83D\uDCCD',menu_book:'\uD83D\uDCD6',
      more_horiz:'\u22EF',menu_open:'\u2630',mosque:'\uD83D\uDD4C',no_meals:'\u26D4',notifications:'\uD83D\uDD14',palette:'\uD83C\uDFA8',pause:'\u23F8',play_arrow:'\u25B6',
      public:'\uD83C\uDF10',psychology:'\uD83E\uDDE0',push_pin:'\uD83D\uDCCC',radio_button_unchecked:'\u25CB',refresh:'\u27F3',sync:'\u27F3',save:'\uD83D\uDCBE',search:'\uD83D\uDD0D',
      share:'\u21EA',mobile:'\uD83D\uDCF1',star:'\u2605',stars:'\u2605',target:'\u25CE',timer:'\u23F1',self_improvement:'\uD83E\uDDD8',text_fields:'T',toll:'\u25C9',topic:'\uD83D\uDCD1',translate:'\u6587',
      view_in_ar:'\u25C8',view_list:'\u2630',menu:'\u2630',visibility:'\uD83D\uDC41',volume_up:'\uD83D\uDD0A',warning:'\u26A0',wb_twilight:'\uD83C\uDF06',
      add:'+',remove:'\u2212',favorite:'\u2665',bookmark:'\uD83D\uDD16',
      bookmarks:'\uD83D\uDD16',settings:'\u2699',tune:'\u2699',schedule:'\uD83D\uDD52',help:'?',lock:'\uD83D\uDD12',skip_next:'\u23ED',skip_previous:'\u23EE',
      repeat:'\u27F3',format_size:'Aa',vibration:'\uD83D\uDCF3'};
    function qxFbFix(el){
      var n=(el.textContent||'').trim();
      if(el.getAttribute('data-n')===n) return;
      el.setAttribute('data-n',n);
      el.setAttribute('data-g',Object.prototype.hasOwnProperty.call(QX_IC_FB,n)?QX_IC_FB[n]:'\u2022');
    }
    function qxFbScan(r){
      if(r.nodeType===3){ var p=r.parentNode; if(p && p.classList && p.classList.contains('ms')) qxFbFix(p); return; }
      if(r.nodeType!==1) return;
      if(r.classList.contains('ms')) qxFbFix(r);
      if(r.querySelectorAll) r.querySelectorAll('.ms').forEach(qxFbFix);
    }
    var qxFbOn=false;
    window.qxIconFallbackOn=function(){
      if(qxFbOn) return; qxFbOn=true;
      document.body.classList.add('no-icon-font');
      qxFbScan(document.body);
      new MutationObserver(function(ms){
        ms.forEach(function(m){
          if(m.type==='characterData'){ qxFbScan(m.target); return; }
          m.addedNodes.forEach(qxFbScan);
          if(m.target && m.target.classList && m.target.classList.contains('ms')) qxFbFix(m.target);
        });
      }).observe(document.body,{childList:true,subtree:true,characterData:true});
    };
    var qxIconsReady=function(){ document.documentElement.classList.remove('icons-pending'); };
    var qxIconsFail=function(){ window.qxIconFallbackOn(); qxIconsReady(); };
    if(document.fonts && typeof document.fonts.load === 'function'){
      document.fonts.load('200 20px "MSLocal"', 'search').then(function(fontList){
        if(fontList.length>0 && document.fonts.check('200 20px "MSLocal"', 'search')) qxIconsReady(); else qxIconsFail();
      }).catch(qxIconsFail);
    } else { qxIconsReady(); }
  }catch(e){ document.documentElement.classList.remove('icons-pending'); }

})();
// [FULL-RESET (qxFullReset)] end


// PHASE 3 - Accessibility + Responsive
// [KEYBOARD: Escape closes overlays] start
(function(){
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape'){
      const dd = document.getElementById('gridDropdown');
      if (dd) dd.style.display = 'none';
    }
  });
  try{
    const motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const syncReducedMotion = function(){
      const userPreference = typeof appPrefs !== 'undefined' && !!appPrefs.reducedMotion;
      document.documentElement.toggleAttribute('data-reduced-motion', userPreference || !!(motionQuery && motionQuery.matches));
    };
    syncReducedMotion();
    if(motionQuery){
      if(typeof motionQuery.addEventListener === 'function') motionQuery.addEventListener('change', syncReducedMotion);
      else if(typeof motionQuery.addListener === 'function') motionQuery.addListener(syncReducedMotion);
    }
    window.qxSyncReducedMotion = syncReducedMotion;
  }catch(e){}
  document.querySelectorAll('.ar, .ar-name, .aotd-ar').forEach(function(el){
    if (!el.getAttribute('dir')) el.setAttribute('dir','rtl');
    if (!el.getAttribute('lang')) el.setAttribute('lang','ar');
  });
  const logo = document.querySelector('.app-logo');
  if (logo && !logo.getAttribute('alt')) logo.setAttribute('alt','Quranix লোগো');
})();
// [KEYBOARD: Escape closes overlays] end


// [READER-PROGRESS bar placement] start
(function(){
  var rp = document.getElementById("readerProgress");
  if(rp && rp.parentNode !== document.body) document.body.appendChild(rp);
  var homeBtn = document.getElementById("navHome");
  if(homeBtn) homeBtn.addEventListener("click", function(){
    if(typeof window.goHome === "function") window.goHome();
  });
})();
// [READER-PROGRESS bar placement] end


// [READ-WIDTH toggle (widthToggle)] start
(function(){
  var K='quranix_readwide', b=document.body, btn=document.getElementById('widthToggle');
  if(!btn) return;
  function apply(w){ b.classList.toggle('read-wide', w); btn.setAttribute('aria-pressed', w?'true':'false'); }
  var w=false; try{ w = localStorage.getItem(K)==='1'; }catch(e){}
  apply(w);
  btn.onclick=function(){ w=!w; apply(w); try{ localStorage.setItem(K, w?'1':'0'); }catch(e){} };
})();
// [READ-WIDTH toggle (widthToggle)] end

// [QUICK-ACTIONS-BN: Bengali names + DOMContentLoaded apply] start
// Quick Actions Bengali names (grid/list, Home customization and dashboard edit now live in the Home and My Space page toolbar: qxPageTools)
window.QX_QUICK_ACTIONS_BN = {
  "hijri": "হিজরি ক্যালেন্ডার",
  "downloads": "ডাউনলোড",
  "source": "উৎস ও তথ্যসূত্র",
  "backup": "ব্যাকআপ ও রিস্টোর",
  "pwa": "Quranix অ্যাপ",
  "settings": "Settings",
  "font": "ফন্ট কাস্টমাইজেশন",
  "content-settings": "অনুবাদ, তাফসির ও অডিও",
  "prayer": "নামাজের সময়",
  "qibla": "কিবলা",
  "tasbih": "তাসবিহ",
  "tracker": "ট্র্যাকার",
  "khatm": "খতম"
};
function qxApplyQuickActionsBN(){
  try{
    document.querySelectorAll('.g-quick-btn').forEach(btn => {
      const key = btn.dataset.popup || btn.dataset.type || btn.textContent.trim().toLowerCase();
      const bn = window.QX_QUICK_ACTIONS_BN[key];
      if(bn){
        const label = btn.querySelector('.g-quick-label') || btn.querySelector('span:last-child');
        if(label) label.textContent = bn;
      }
    });
    document.querySelectorAll('.g-menu-item').forEach(item => {
      const key = item.dataset.popup;
      const bn = window.QX_QUICK_ACTIONS_BN[key];
      if(bn){
        // Keep existing Bengali text - already Bengali in HTML, ensure no English remains
      }
    });
  }catch(e){}
}
document.addEventListener('DOMContentLoaded', () => {
  try{ qxApplyQuickActionsBN(); }catch(e){}
});
setTimeout(() => { try{ qxApplyQuickActionsBN(); }catch(e){} }, 800);
// [QUICK-ACTIONS-BN: Bengali names + DOMContentLoaded apply] end

// [FULL-SURAH-AUDIO-PAGE] start
(function(){
  "use strict";
  let activeFilter = "";
  let pageMode = "player";
  let selectedSurah = 0;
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
  function renderPage(surahNumber){
    if (downloadStatusTimer) { window.clearInterval(downloadStatusTimer); downloadStatusTimer = null; }
    if (Number.isInteger(Number(surahNumber)) && Number(surahNumber) >= 1 && Number(surahNumber) <= 114) selectedSurah = Number(surahNumber);
    window.qxFullAudioPageOpen = true;
    pageMode = "player";
    const pageAlreadyOpen = !!document.querySelector(".qx-full-audio-page");
    if (!pageAlreadyOpen && typeof qxNav !== "undefined" && qxNav.pushMode) qxNav.pushMode();
    showOther("বাংলা কুরআন");
    const page = document.createElement("section");
    page.className = "qx-full-audio-page";
    page.innerHTML = `
      <div class="qx-fa-current-row">
        <button type="button" id="qxFaCurrentPlay" class="qx-surah-audio-btn qx-fa-current-play" data-surah="0" aria-label="বর্তমান সূরা চালান"><span class="ms" data-nosnippet>play_arrow</span></button>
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
          <button type="button" id="qxFaSleep" aria-label="স্লিপ টাইমার" title="স্লিপ টাইমার"><span class="ms" data-nosnippet>bedtime</span><small id="qxFaSleepLabel"></small></button>
        </div>
      </section>`;
    app.appendChild(page);
    if(typeof window.qxHideSharedAudioFloat === "function") window.qxHideSharedAudioFloat();
    page.querySelector("#qxFaOpenList").addEventListener("click", renderListPage);
    page.querySelector("#qxFaPrev").addEventListener("click", () => { const st = window.qxGetFullSurahAudioState(); const n = st.number || selectedSurah; if (!st.number) { if (n > 1) { selectedSurah = n - 1; window.qxToggleFullSurahAudio(selectedSurah); } return; } window.qxFullSurahBackward(); selectedSurah = window.qxGetFullSurahAudioState().number; });
    page.querySelector("#qxFaNext").addEventListener("click", () => { const n = selectedSurah || (window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState().number : 0); if (n > 0 && n < 114) { selectedSurah = n + 1; window.qxToggleFullSurahAudio(selectedSurah); } });
    page.querySelector("#qxFaPlay").addEventListener("click", () => { const state = window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState() : null; const n = selectedSurah || (state && state.number) || 1; selectedSurah = n; window.qxToggleFullSurahAudio(n); });
    page.querySelector("#qxFaCurrentPlay").addEventListener("click", () => { const state = window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState() : null; const n = selectedSurah || (state && state.number) || 1; selectedSurah = n; window.qxToggleFullSurahAudio(n); });
    page.querySelector("#qxFaSeek").addEventListener("input", e => { if (window.qxSeekFullSurahAudio) window.qxSeekFullSurahAudio(Number(e.target.value) / 1000); });
    page.querySelector("#qxFaRepeat").addEventListener("click", () => { if (window.qxToggleFullSurahRepeat) window.qxToggleFullSurahRepeat(); });
    page.querySelector("#qxFaSleep").addEventListener("click", () => { if (window.qxCycleFullSurahSleep) window.qxCycleFullSurahSleep(); });
    updatePlayer();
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
      action.innerHTML = '<span class="ms" data-nosnippet>download</span>';
      action.title = "এই সূরার অডিও ডাউনলোড করুন";
      action.setAttribute("aria-label", "সূরা " + bnNumber(number) + " ডাউনলোড করুন");
    }
  }

  function renderListPage(){
    const page = document.querySelector(".qx-full-audio-page");
    if (!page) return;
    pageMode = "list";
    page.innerHTML = `
      <header class="qx-fa-topbar">
        <button type="button" class="qx-fa-back" id="qxFaListBack" aria-label="প্লেয়ারে ফিরে যান"><span class="ms" data-nosnippet>chevron_left</span></button>
        <div class="qx-fa-brand"><strong>বাংলা কুরআন</strong><small>সূরার নাম, অর্থ ও আয়াত সূচি</small></div>
        <span class="qx-fa-headphones ms" aria-hidden="true">headphones</span>
      </header>
      <div class="qx-fa-list-head"><h3>সূরার তালিকা <span id="qxFaCount">১১৪টি</span></h3><label class="qx-fa-search"><span class="ms" data-nosnippet>search</span><input id="qxFaSearch" type="search" placeholder="সূরা খুঁজুন…" autocomplete="off"></label></div>
      <div class="qx-fa-list" id="qxFaList"></div>`;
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
        action.innerHTML = '<span class="ms" data-nosnippet>download</span>';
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
              if (!(await window.qxNetworkAllowed())) { const handled = new Error(""); handled.qxHandled = true; throw handled; }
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
            action.innerHTML = '<span class="ms" aria-hidden="true" data-nosnippet>download</span>';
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
    search.addEventListener("input", renderList);
    search.addEventListener("search", renderList);
    search.addEventListener("keyup", renderList);
    page.querySelector("#qxFaListBack").addEventListener("click", renderPage);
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
  }
  const HERO_ICONS = ["quran", "learn", "hadith", "asma", "kalima", "dua"];
  function updatePlayer(){
    const page = document.querySelector(".qx-full-audio-page");
    if (!page || !window.qxGetFullSurahAudioState) return;
    const state = window.qxGetFullSurahAudioState();
    const displayNumber = selectedSurah || state.number;
    const s = displayNumber ? getSurah(displayNumber) : null;
    if (pageMode === "player") {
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
  window.qxOpenFullSurahAudioPage = renderPage;
})();
// [FULL-SURAH-AUDIO-PAGE] end

// [FULL-SURAH-AUDIO-PLAYER] start
(function(){
  "use strict";

  const CACHE_NAME = "quranix-full-surah-audio-v1";
  const audio = new Audio();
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

  function audioUrl(file){
    const base = window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform()
      ? "https://quranix.github.io/"
      : document.baseURI;
    return new URL("audio/" + encodeURIComponent(file), base).href;
  }

  function releaseObjectUrl(){
    if (objectUrl) {
      try { URL.revokeObjectURL(objectUrl); } catch(e) {}
      objectUrl = null;
    }
  }

  function syncButtons(){
    const isPlaying = (!audio.paused && !audio.ended) || loading;
    if(currentSurah > 0 && typeof window.qxShowSharedAudioFloat === "function") window.qxShowSharedAudioFloat("full");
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

  window.qxPlayFullSurahFromStart = async function(number){
    number = Number(number);
    if (!Number.isInteger(number) || number < 1 || number > 114) return;
    if (typeof window.stopAudio === "function") window.stopAudio();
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
    if (typeof window.stopAudio === "function") window.stopAudio();
    await startSurah(number, resume);
  };

  window.qxStopFullSurahAudio = function(){
    // A "stop after this surah" or minutes timer belongs to this playback; it must not stay armed for the next one.
    if (currentSurah > 0 || loading) clearSleep();
    savePosition();
    loadedSurah = 0;
    writeJson(LAST_KEY, null);
    ++requestToken;
    currentSurah = 0;
    loading = false;
    try { audio.pause(); } catch(e) {}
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
  audio.addEventListener("play", function(){ savePlaybackSession(); activateFullSurahMediaSession(); syncButtons(); });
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


/* [ONLINE-UPDATE-CHECK] start */
// When the network returns, check only the small update.json; app files and the SW script are not downloaded.
(function () {
  window.addEventListener('online', function () {
    var ensureRegistration = window.qxEnsureServiceWorkerRegistration;
    var registrationPromise = typeof ensureRegistration === 'function'
      ? ensureRegistration()
      : Promise.resolve(null);
    registrationPromise.then(function(registration){
      if (registration && typeof registration.update === 'function') {
        registration.update().catch(function(){});
      }
      if (typeof window.qxCheckAppUpdate === 'function') {
        window.qxCheckAppUpdate(registration || undefined);
      }
    }).catch(function(){
      if (typeof window.qxCheckAppUpdate === 'function') window.qxCheckAppUpdate();
    });
  });
})();
/* [ONLINE-UPDATE-CHECK] end */

// [SURAH-NAMES-BN] start
// In the Quran surah list, show the Bengali name in place of the English name (applied whenever the list renders).
(function(){
  "use strict";
  var FALLBACK = ['আল-ফাতিহা','আল-বাকারা','আলে ইমরান','আন-নিসা','আল-মায়িদা','আল-আনআম','আল-আরাফ','আল-আনফাল','আত-তাওবা','ইউনুস','হুদ','ইউসুফ','আর-রাদ','ইবরাহীম','আল-হিজর','আন-নাহল','বনি ইসরাঈল','আল-কাহফ','মারইয়াম','ত্বা-হা','আল-আম্বিয়া','আল-হাজ্জ','আল-মুমিনুন','আন-নূর','আল-ফুরকান','আশ-শুআরা','আন-নামল','আল-কাসাস','আল-আনকাবুত','আর-রূম','লুকমান','আস-সাজদা','আল-আহযাব','সাবা','ফাতির','ইয়াসীন','আস-সাফফাত','সোয়াদ','আয-যুমার','গাফির','ফুসসিলাত','আশ-শূরা','আয-যুখরুফ','আদ-দুখান','আল-জাসিয়া','আল-আহকাফ','মুহাম্মাদ','আল-ফাতহ','আল-হুজুরাত','ক্বাফ','আয-যারিয়াত','আত-তূর','আন-নাজম','আল-ক্বামার','আর-রাহমান','আল-ওয়াকিয়া','আল-হাদীদ','আল-মুজাদালা','আল-হাশর','আল-মুমতাহিনা','আস-সাফ','আল-জুমুআ','আল-মুনাফিকুন','আত-তাগাবুন','আত-তালাক','আত-তাহরীম','আল-মুলক','আল-কালাম','আল-হাক্কাহ','আল-মাআরিজ','নূহ','আল-জিন','আল-মুয্যাম্মিল','আল-মুদ্দাসসির','আল-কিয়ামাহ','আদ-দাহর','আল-মুরসালাত','আন-নাবা','আন-নাযিআত','আবাসা','আত-তাকউীর','আল-ইনফিতার','আল-মুতাফফিফীন','আল-ইনশিক্বাক','আল-বুরূজ','আত-তারিক','আল-আ\'লা','আল-গাশিয়া','আল-ফাজর','আল-বালাদ','আশ-শামস','আল-লাইল','আদ-দুহা','আল-ইনশিরাহ','আত-তীন','আল-আলাক','আল-কদর','আল-বাইয়্যিনাহ','আয-যিলযাল','আল-আদিয়াত','আল-কারিআ','আত-তাকাসুর','আল-আসর','আল-হুমাযাহ','আল-ফীল','কুরাইশ','আল-মাউন','আল-কাউসার','আল-কাফিরুন','আন-নাসর','আল-মাসাদ','আল-ইখলাস','আল-ফালাক','আন-নাস'];
  function names(){ return (window.QX_BN_SURAH && window.QX_BN_SURAH.length === 114) ? window.QX_BN_SURAH : FALLBACK; }
  // Expose the Bengali surah names for other UI, including Juz boundaries.
  if (!window.QX_BN_SURAH || window.QX_BN_SURAH.length !== 114) window.QX_BN_SURAH = FALLBACK;
  // Surah list, audio player and download manager read the Bengali names from here.
  // Built on first read after the Quran data has loaded (it is still empty when this script runs).
  if (!window.SURAH_META) {
    var surahMetaCache = null;
    Object.defineProperty(window, 'SURAH_META', {
      configurable: true,
      get: function () {
        if (surahMetaCache) return surahMetaCache;
        if (typeof surahs === 'undefined' || surahs.length !== 114) return undefined;
        surahMetaCache = surahs.map(function (s) {
          return { n: s.number, bn: names()[s.number - 1], ayahs: s.numberOfAyahs, name: s.englishName };
        });
        return surahMetaCache;
      }
    });
  }
  function parseNum(text){
    var map = {"০":0,"১":1,"২":2,"৩":3,"৪":4,"৫":5,"৬":6,"৭":7,"৮":8,"৯":9}, out = "";
    String(text || "").split("").forEach(function(ch){ if (ch in map) out += map[ch]; else if (/\d/.test(ch)) out += ch; });
    return parseInt(out, 10) || 0;
  }
  function apply(root){
    var list = names();
    (root || document).querySelectorAll(".surah-item").forEach(function(item){
      // Quran surah cards only (they have Makki/Madani and ayah-count chips); not Namaz chapter cards.
      if (!item.querySelector(".surah-revelation, .surah-ayah-count")) return;
      var numEl = item.querySelector(".num"), title = item.querySelector(".mid b");
      if (!numEl || !title) return;
      var n = parseNum(numEl.textContent);
      if (n < 1 || n > 114) return;
      if (title.textContent !== list[n - 1]) title.textContent = list[n - 1];
    });
  }
  var queued = false;
  function schedule(){
    if (queued) return;
    queued = true;
    requestAnimationFrame(function(){ queued = false; apply(); });
  }
  function hasSurahItem(node){
    return node.nodeType === 1 && ((node.matches && node.matches(".surah-item")) || (node.querySelector && node.querySelector(".surah-item")));
  }
  function start(){
    var target = document.getElementById("app") || document.body;
    new MutationObserver(function(muts){
      for (var i = 0; i < muts.length; i++) {
        var added = muts[i].addedNodes;
        for (var j = 0; j < added.length; j++) { if (hasSurahItem(added[j])) { schedule(); return; } }
      }
    }).observe(target, { childList: true, subtree: true });
    apply();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
// [SURAH-NAMES-BN] end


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
    span.textContent = icon;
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

  function openPageControl(selector, message){
    var target = document.querySelector(selector);
    if (!target) { showToast(message || "এই নিয়ন্ত্রণটি পাওয়া যায়নি"); return; }
    scrollToElement(target);
    try { target.focus(); } catch(e) {}
    try { if (typeof target.showPicker === "function") target.showPicker(); else target.click(); } catch(e) {}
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
  makeButton("qxHeaderTasbihDhikrBtn", "self_improvement", "জিকির নির্বাচন", "জিকির বাছাই", function(){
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

  // Prayer: location and Asr-method selection on the current prayer-times page.
  makeButton("qxHeaderPrayerLocationBtn", "place", "নামাজের অবস্থান", "অবস্থান নির্বাচন", function(){
    openPageControl("#app select[aria-label='নামাজের সময়ের জন্য অবস্থান নির্বাচন']", "অবস্থান নির্বাচন পাওয়া যায়নি");
  });
  makeButton("qxHeaderPrayerAsrBtn", "schedule", "আসরের হিসাব পদ্ধতি", "আসরের পদ্ধতি", function(){
    openPageControl("#app select[aria-label='আসরের হিসাব পদ্ধতি নির্বাচন']", "আসরের হিসাব পদ্ধতি পাওয়া যায়নি");
  });
  makeButton("qxHeaderPrayerAlertsBtn", "notifications_active", "আজান অ্যালার্ট", "আজান অ্যালার্ট", function(){
    if (typeof window.qxTogglePrayerAlerts === "function") window.qxTogglePrayerAlerts();
    else showToast("আজান অ্যালার্ট এখন খোলা যাচ্ছে না");
  });

  // Hadith: category bar on the main package page; local search input inside a package.
  makeButton("qxHeaderHadithCategoryBtn", "category", "হাদিসের বিভাগ", "হাদিসের বিভাগ", function(){
    openCategorySheet("#app .qx-hadith-headerbar .qx-page-header-categories", "হাদিসের বিভাগ", "হাদিসের বিভাগ পাওয়া যায়নি");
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
  makeButton("qxHeaderRamadanCalendarBtn", "calendar_month", "রমজান ক্যালেন্ডার", "রমজান ক্যালেন্ডার - আলাদা ভিউ", function(){
    openRamadanCalendarView();
  });
  makeButton("qxHeaderRamadanTimesBtn", "schedule", "সেহরি ও ইফতারের সময়", "সেহরি ও ইফতার - আলাদা ভিউ", function(){
    openRamadanTimesView();
  });

  makeButton("qxHeaderTrackerCalendarBtn", "calendar_month", "ক্যালেন্ডার", "তারিখ বাছাই করুন", function(){
    var root = document.querySelector("#app .trk2");
    if (!root || typeof trkOpenCalendar !== "function") { showToast("ক্যালেন্ডার পাওয়া যায়নি"); return; }
    trkOpenCalendar(trkLoad(), root, trkSel.slice(0, 7));
  });

  // Dictionary: existing word-type filter and existing search field.
  makeButton("qxHeaderDictTypeBtn", "category", "শব্দের ধরন বাছাই", "শব্দের ধরন", function(){
    var sortButton = document.querySelector("#app .qx-topic-sort button[aria-label^='শব্দের ধরন']");
    if (sortButton) sortButton.click();
    else showToast("শব্দের ধরন বাছাই এখন পাওয়া যাচ্ছে না");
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
      dict: hasPageElement(".qx-search input")
    };
    var searchAllowed = pageSearchReady[activeMode] === true;
    if (searchBtn) searchBtn.hidden = !searchAllowed;
    if (quranSettingsBtn) quranSettingsBtn.hidden = !(isQuranHome || isQuranPage);
    var gridMenu = document.getElementById("gridMenu");
    if (gridMenu) gridMenu.hidden = !(isHomeDashboard || activeMode === "more");

    if (activeMode === "prayer" && hasPageElement(".p3-tabs")) {
      buttons.qxHeaderPrayerAlertsBtn.hidden = false;
      var prayerAlertsOpen = hasPageElement(".qx-azan-head");
      buttons.qxHeaderPrayerAlertsBtn.setAttribute("aria-label", prayerAlertsOpen ? "নামাজের সময়সূচিতে ফিরুন" : "আজান অ্যালার্ট খুলুন");
      buttons.qxHeaderPrayerAlertsBtn.title = prayerAlertsOpen ? "সময়সূচিতে ফিরুন" : "আজান অ্যালার্ট";
      if (buttons.qxHeaderPrayerAlertsBtn.firstChild) buttons.qxHeaderPrayerAlertsBtn.firstChild.textContent = prayerAlertsOpen ? "schedule" : "notifications_active";
      if (hasPageElement("select[aria-label='নামাজের সময়ের জন্য অবস্থান নির্বাচন']") &&
          hasPageElement("select[aria-label='আসরের হিসাব পদ্ধতি নির্বাচন']")) {
        buttons.qxHeaderPrayerLocationBtn.hidden = false;
        buttons.qxHeaderPrayerAsrBtn.hidden = false;
      }
    } else if (activeMode === "more" && hasPageElement(".qx-more-group")) {
      buttons.qxHeaderMoreProfileBtn.hidden = false;
    } else if (activeMode === "dua" && hasPageElement(".qx-dua-headerbar")) {
      buttons.qxHeaderDuaCategoryBtn.hidden = false;
    } else if (activeMode === "tasbih") {
      buttons.qxHeaderTasbihDhikrBtn.hidden = false;
      buttons.qxHeaderTasbihSettingsBtn.hidden = false;
    } else if (activeMode === "hadith" && hasPageElement(".qx-hadith-headerbar")) {
      buttons.qxHeaderHadithCategoryBtn.hidden = false;
      if (buttons.qxHeaderHadithGradeBtn) buttons.qxHeaderHadithGradeBtn.hidden = false;
    } else if (activeMode === "ramadan" && hasPageElement(".qx-rm-calendar")) {
      buttons.qxHeaderRamadanCalendarBtn.hidden = false;
      buttons.qxHeaderRamadanTimesBtn.hidden = false;
    } else if (activeMode === "tracker" && hasPageElement(".trk-head")) {
      buttons.qxHeaderTrackerCalendarBtn.hidden = false;
    } else if (activeMode === "dict" && hasPageElement(".qx-topic-sort")) {
      buttons.qxHeaderDictTypeBtn.hidden = false;
    }
  }

  if (searchBtn) {
    var previousSearchHandler = searchBtn.onclick;
    searchBtn.onclick = function(e){
      if (activeMode === "dua") {
        e.preventDefault(); e.stopPropagation();
        focusPageSearch("#app .qx-dua-headerbar .qx-page-header-search", "দোয়ার সার্চ বক্স পাওয়া যায়নি");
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
      if (typeof previousSearchHandler === "function") previousSearchHandler.call(this, e);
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
/* [READER-PLAYER-MINIMIZE-ON-EXIT] start
 * When leaving the Surah/Juz reader, keep the active ayah audio running
 * and move its visible player bar into the shared floating audio button.
 */
(function(){
  "use strict";
  var wasReaderActive = document.body.classList.contains("reader-active");
  if (typeof MutationObserver === "undefined") return;
  var observer = new MutationObserver(function(){
    var isReaderActive = document.body.classList.contains("reader-active");
    if (wasReaderActive && !isReaderActive) {
      var bar = document.getElementById("audioBar");
      var floatEl = document.getElementById("audioFloat");
      var fullPageOpen = !!window.qxFullAudioPageOpen || !!document.querySelector(".qx-full-audio-page");
      if (!fullPageOpen && bar && bar.style.display === "block" && floatEl) {
        bar.style.display = "none";
        document.documentElement.classList.remove("qx-audio-open");
        document.body.classList.remove("qx-audio-open");
        floatEl.dataset.player = "ayah";
        if (typeof window.qxShowSharedAudioFloat === "function") window.qxShowSharedAudioFloat("ayah");
      }
    }
    wasReaderActive = isReaderActive;
  });
  observer.observe(document.body, { attributes:true, attributeFilter:["class"] });
})();
 /* [READER-PLAYER-MINIMIZE-ON-EXIT] end */
/* [PAGE-HEADER-CONTROLS] end */


// [HIFZ-MODE] start
/* ===== STEP 1: HIFZ MODE ===== */
(function(){
  var MODE = localStorage.getItem('quranix_hifz_mode') === 'off' ? 'off' : (localStorage.getItem('quranix_hifz_mode') ? 'bn' : 'off'); // off | bn (all translations hidden)
  var MEM = {}; try{ MEM = JSON.parse(localStorage.getItem('quranix_hifz_mem')||'{}'); }catch(e){ MEM={}; }
  function save(){ localStorage.setItem('quranix_hifz_mode', MODE); localStorage.setItem('quranix_hifz_mem', JSON.stringify(MEM)); }
  function applyMode(){
    document.body.classList.toggle('hifz-on', MODE!=='off');
    const t = document.getElementById('hifzToggle'); if(t) { t.classList.toggle('on', MODE!=='off'); t.setAttribute('aria-pressed', MODE!=='off' ? 'true' : 'false'); }
    document.querySelectorAll('.ayah').forEach(applyToCard);
    updateProgress();
  }
  function clearOv(){ document.querySelectorAll('.ayah[data-hifz-bn]').forEach(function(x){ delete x.dataset.hifzBn; }); }
  // Hifz mode applies to Quran ayahs only. It does not apply to hadith cards (even if they carry the .ayah class);
  // hadith translation hiding has its own setting.
  function isHadithCard(card){ return card.classList.contains('hadith-local') || card.classList.contains('hadith-card'); }
  function applyToCard(card){
    if(isHadithCard(card)){
      card.classList.remove('hifz-memorized');
      card.querySelectorAll('.hifz-hide').forEach(function(el){ el.classList.remove('hifz-hide', 'revealed'); });
      return;
    }
    var ar=card.querySelector('.ar'), bn=card.querySelector('.bn'), key=card.dataset.key||'';
    if(ar) ar.classList.remove('hifz-hide', 'revealed');
    card.querySelectorAll('.bn, .en, .translation, .trans, .translation-text').forEach(function(el){
      el.classList.toggle('hifz-hide', MODE!=='off');
    });
    card.classList.toggle('hifz-memorized', !!(key && MEM[key]));
    // With blurred Arabic, tap to reveal (Bengali is fully hidden, so there is no tap; it can be shown from the ⋯ menu).
    if(ar && !ar.dataset.hifzBound){ ar.dataset.hifzBound='1';
      ar.addEventListener('click', function(e){ if(!ar.classList.contains('hifz-hide')) return; e.stopPropagation(); ar.classList.toggle('revealed'); });
    }
  }
  // Adds two Hifz options to the ayah card ⋯ menu (called by ayahCard).
  window.qxHifzMenuItems=function(card, items){
    var key=card.dataset.key||''; if(!key) return;
    items.push([function(){ return MEM[key] ? '{{psychology:f}} মুখস্থ' : '{{psychology}} মুখস্থ'; }, function(){
      if(MEM[key]) delete MEM[key]; else MEM[key]=1;
      save(); applyToCard(card); updateProgress();
      if(typeof showToast==='function') showToast(MEM[key] ? 'মুখস্থ হিসেবে চিহ্নিত' : 'মুখস্থ চিহ্ন সরানো হয়েছে');
    }]);
  };
  window.qxHifzList = function(){ return Object.keys(MEM); };
  window.qxHifzRemove = function(key){ delete MEM[key]; save(); updateProgress(); };
  function updateProgress(){
    const el = document.getElementById('hifzProgress'); if(!el) return;
    var cards=document.querySelectorAll('.ayah:not(.hadith-local):not(.hadith-card)').length;
    var done=Object.keys(MEM).length;
    el.textContent = cards ? ('এই পেজে '+cards+' আয়াত · মোট মুখস্থ '+done+'টি') : ('মোট মুখস্থ '+done+'টি');
  }
  // Header toggle button
  function addToggle(){
    const tools = document.getElementById('gQuick') || document.getElementById('quranFeatureControls'); if(!tools||document.getElementById('hifzToggle')) return;
    var b=document.createElement('button'); b.id='hifzToggle'; b.className='g-quick-btn'; b.title='হিফজ মোড'; b.innerHTML='{{psychology}}<span>হিফজ</span>';
    b.setAttribute('aria-pressed', MODE!=='off' ? 'true' : 'false');
    b.onclick=function(){ MODE = (MODE==='off' ? 'bn' : 'off'); clearOv(); save(); applyMode(); };
    tools.appendChild(b);
  }
  // Watch for new ayah cards (Surah / Juz load)
  var obs=new MutationObserver(function(){ applyMode(); });
  obs.observe(document.getElementById('app')||document.body, {childList:true, subtree:true});
  // Also re-apply after any click that opens a surah (delayed render)
  document.addEventListener('click', function(){ setTimeout(applyMode, 350); });
  addToggle(); setTimeout(addToggle, 500); applyMode();
  window.quranixHifz = {
    getMode:function(){ return MODE; },
    setMode:function(m){ MODE=m; save(); applyMode(); },
    setMem:function(mem){
      MEM = mem && typeof mem==='object' && !Array.isArray(mem) ? mem : {};
      save();
      applyMode();
    }
  };
})();
// [HIFZ-MODE] end

// [TAJWEED] start
/* ===== TAJWEED COLOR CODE ===== */
(function(){
  var ON = localStorage.getItem('quranix_tajweed')==='1';
  window.tajweedOn = ON;
  function isComb(ch){ var c=ch.charCodeAt(0); return (c>=0x064B && c<=0x0652) || c===0x0670 || c===0x0653 || c===0x0654 || c===0x0655; }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  // Split into clusters: base char + following combining marks
  function clusters(text){
    var out=[]; var cur='';
    for (let i=0;i<text.length;i++){ var ch=text[i]; if(isComb(ch) && cur){ cur+=ch; } else { if(cur) out.push(cur); cur=ch; } }
    if(cur) out.push(cur); return out;
  }
  function baseOf(cl){ return cl[0]; }
  function has(cl, code){ return cl.indexOf(code)>=0; }
  function renderTajweed(text){
    if(!text) return '';
    var cls=clusters(text);
    var IKHFA=['ت','ث','ج','د','ذ','ز','س','ش','ص','ض','ط','ظ','ف','ق','ك'];
    var IDGHAM=['ي','ر','م','ل','و','ن'];
    var QAL=['ق','ط','ب','ج','د'];
    var out='';
    for (let i=0;i<cls.length;i++){
      var cl=cls[i]; var b=baseOf(cl); var next = cls[i+1] ? baseOf(cls[i+1]) : '';
      var hasSukun = has(cl, '\u0652');
      var hasTanween = has(cl,'\u064B')||has(cl,'\u064C')||has(cl,'\u064D');
      var hasShadda = has(cl,'\u0651');
      var hasMadd = has(cl,'\u0653')||has(cl,'\u0670');
      var klass='';
      // Madd: madda sign OR long vowel with superscript alef
      if(hasMadd) klass='tj-madd';
      // Ghunnah: nun/mim mushaddad
      else if(hasShadda && (b==='ن'||b==='م')) klass='tj-ghunnah';
      // Qalqalah: qalb letters with sukun
      else if(hasSukun && QAL.indexOf(b)>=0) klass='tj-qalqalah';
      // Nun sakinah / tanween rules - look at next base letter
      else if((hasSukun||hasTanween) && b==='ن'){
        if(next==='ب') klass='tj-iqlab';
        else if(IDGHAM.indexOf(next)>=0) klass='tj-idgham';
        else if(IKHFA.indexOf(next)>=0) klass='tj-ikhfa';
      }
      // Tanween on other letters (e.g. ً on ا/ت etc) - same nun rules
      else if(hasTanween && next){
        if(next==='ب') klass='tj-iqlab';
        else if(IDGHAM.indexOf(next)>=0) klass='tj-idgham';
        else if(IKHFA.indexOf(next)>=0) klass='tj-ikhfa';
      }
      // Mim sakinah + ba = ikhfa shafawi (pink-ish: use ikhfa)
      else if(hasSukun && b==='م' && next==='ب') klass='tj-ikhfa';
      // Lam of Allah? keep default - skip to avoid false positives
      if(klass) out+='<span class="'+klass+'">'+esc(cl)+'</span>'; else out+=esc(cl);
    }
    return out;
  }
  window.renderTajweed=renderTajweed;
  function apply(showLegend){
    window.tajweedOn=ON;
    localStorage.setItem('quranix_tajweed', ON?'1':'0');
    document.querySelectorAll('.ayah .ar').forEach(function(el){
      var raw=el.dataset.raw||el.textContent;
      el.dataset.raw=raw;
      if(ON) el.innerHTML=renderTajweed(raw); else el.textContent=raw;
    });
    const leg = document.getElementById('tajweedLegend');
    if(leg){
      var legendVisible=localStorage.getItem('quranix_tajweed_legend')!=='0';
      if(ON && legendVisible && showLegend) window.qxShowTransientPanel(leg, 5000);
      else window.qxHideTransientPanel(leg);
    }
    const tg = document.getElementById('tajweedToggle'); if(tg) tg.classList.toggle('on', ON);
    const mini = document.getElementById('gTajweedMini'); if(mini) mini.textContent=ON?'চালু {{chevron_right}}':'বন্ধ {{chevron_right}}';
  }
  window.toggleTajweed=function(){ ON=!ON; apply(true); };
  window.setTajweed=function(v){ ON=!!v; apply(); };
  // Tajweed Color shortcut is placed in the first quick-grid row.
  function addTajweedQuick(){
    const tools = document.getElementById('gQuick') || document.getElementById('quranFeatureControls');
    if(!tools || document.getElementById('tajweedToggle')) return;
    var b=document.createElement('button');
    b.id='tajweedToggle'; b.className='g-quick-btn'; b.title='তাজভিদ কালার';
    b.innerHTML='{{palette}}<span>তাজভিদ কালার</span>';
    b.onclick=function(){ window.toggleTajweed(); };
    tools.appendChild(b);
    b.classList.toggle('on', ON);
  }
  addTajweedQuick(); setTimeout(addTajweedQuick, 700);
  // Tajweed color remains active when its information panel auto-hides.
  // Apply after surah loads (ayahCards render later)
  function revealLegend(){
    if(!ON) return;
    var leg=document.getElementById('tajweedLegend');
    if(!leg) return;
    localStorage.setItem('quranix_tajweed_legend','1');
    window.qxShowTransientPanel(leg, 5000);
  }
  document.addEventListener('click', function(e){
    if(e.target.closest('#tajweedToggle')) { localStorage.setItem('quranix_tajweed_legend','1'); return; }
    if(e.target.closest('#tajweedLegend')) { revealLegend(); return; }
    if(e.target.closest('#app .surah-item, #app .home-tile, #app .home-quick-btn')) setTimeout(apply, 400);
  });
  document.addEventListener('touchstart', function(e){
    if(e.target.closest('#tajweedToggle, #tajweedLegend')) revealLegend();
  }, {passive:true});
  setTimeout(apply, 800);
})();
// [TAJWEED] end

// [WORD-BY-WORD] start
/* ===== WORD-BY-WORD TRANSLATION ===== */
(function(){
  var ON = localStorage.getItem('quranix_ww')==='1';
  window.wwOn = ON;
  // Common words fallback dictionary (word without diacritics -> meaning)
  var DICT = {
    'الله':'আল্লাহ','الرحمن':'পরম করুণাময়','الرحيم':'অতি দয়ালু','رب':'প্রতিপালক','العالمين':'সব জগতের','مالك':'মালিক','يوم':'দিন','الدين':'বিচার / প্রতিদান','إياك':'শুধু তোমারই','نعبد':'আমরা ইবাদত করি','نستعين':'আমরা সাহায্য চাই','اهدنا':'আমাদের পথ দেখাও','الصراط':'পথ','المستقيم':'সোজা, সরল','أنعمت':'তুমি অনুগ্রহ করেছ','عليهم':'তাদের উপর','المغضوب':'ক্রোধপ্রাপ্ত','الضالين':'পথভ্রষ্ট','قل':'বলো','هو':'তিনি','أحد':'এক, অদ্বিতীয়','الصمد':'অমুখাপেক্ষী','لم':'না, কখনো না','يلد':'জন্ ্ম দেন','يولد':'জন্ম নেন','كفوا':'সমকক্ষ','من':'থেকে / যে','خلق':'সৃষ্টি করেছেন','الفلق':'ভোর / ফেটে ওঠা','الناس':'মানুষ','ملك':'বাদশাহ','إله':'ইলাহ, উপাস্য','الوسواس':'কুমন্ত্রণাদাতা','الخناس':'আত্মগোপনকারী','صدور':'বুকসমূহ','الجنة':'জিন','الحمد':'সব প্রশংসা','لله':'আল্লাহর জন্য','الذي':'যিনি','ما':'যা / না','في':'মধ্যে','إلى':'দিকে','على':'উপর','إن':'নিশ্চয়ই','أن':'যে','لا':'না','قد':'নিশ্চয়ই','كل':'সব','هذا':'এই','ذلك':'ওই','كان':'ছিল','قال':'বললেন','آمنوا':'ঈমান এনেছে','كفروا':'কুফরি করেছে','الذين':'যারা','رسول':'রাসূল','كتاب':'কিতাব','آية':'আয়াত / নিদর্শন','سماء':'আসমান','أرض':'জমিন','نار':'আগুন','جنة':'জান্নাত','ماء':'পানি','نور':'আলো','ظلمات':'অন্ধকার','حق':'সত্য','باطل':'মিথ্যা','صبر':'ধৈর্য','صلاة':'নামাজ','زكاة':'যাকাত','صوم':'রমজান','حج':'হজ','مؤمن':'মুমিন','كافر':'কাফের','ظالم':'জালিম','متقون':'মুত্তাকি','رحمة':'রহমত, দয়া','عذاب':'শাস্তি','مغفرة':'ক্ষমা','توبة':'তওবা','دعاء':'দোয়া','شكر':'কৃতজ্ঞতা','خير':'কল্যাণ','شر':'অকল্যাণ','حياة':'জীবন','موت':'মৃত্যু','آخرة':'আখিরাত','دنيا':'দুনিয়া','قلب':'অন্তর','علم':'জ্ঞান','عمل':'আমল','نفس':'আত্মা','روح':'রূহ'
  };
  function stripDiacritics(s){ return s.replace(/\u0671/g,'\u0627').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,'').replace(/[\u0640]/g,'').trim(); }
  function dictLookup(word){
    var clean=stripDiacritics(word);
    if(DICT[clean]) return DICT[clean];
    // Try common stacked Arabic prefixes, but only accept an exact dictionary hit.
    var queue=[clean], seen=Object.create(null);
    while(queue.length){
      var candidate=queue.shift();
      if(seen[candidate]) continue;
      seen[candidate]=true;
      if(DICT[candidate]) return DICT[candidate];
      if(candidate.length<3) continue;
      if(candidate.indexOf('لل')===0) queue.push('ال'+candidate.slice(2));
      ['و','ف','ب','ل'].forEach(function(prefix){
        if(candidate.indexOf(prefix)===0) queue.push(candidate.slice(1));
      });
      if(candidate.indexOf('ال')===0) queue.push(candidate.slice(2));
      if(candidate.indexOf('من')===0) queue.push(candidate.slice(2));
    }
    return null;
  }
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  // Cache: ww:Surah:Ayah -> [{word, translit, meaning}]
  function cacheGet(s,a){ try{ return JSON.parse(localStorage.getItem('ww:'+s+':'+a)||'null'); }catch(e){ return null; } }
  function cacheSet(s,a,v){ try{ localStorage.setItem('ww:'+s+':'+a, JSON.stringify(v)); }catch(e){} }
  async function fetchWords(s,a){
    var cached=cacheGet(s,a); if(cached) return cached;
    try{
      var url='https://api.quran.com/api/v4/verses/by_key/'+s+':'+a+'?words=true&language=bn&word_fields=text_uthmani,transliteration';
      var r=await fetch(url); if(!r.ok) throw new Error('HTTP '+r.status);
      var j=await r.json(); var verse=j.verse||j;
      var words=verse.words||[];
      // Filter out end markers / pauses, keep real words
      var out=words.filter(function(w){ return w.char_type_name==='word'; }).map(function(w){
        var tr=''; if(w.transliteration) tr=w.transliteration.text||'';
        var mean=''; if(w.translation) mean=w.translation.text||'';
        // Quran.com word translation is often English when language=bn fails - keep it, fallback dict will override if English-looking? Keep as is
        return {word:w.text_uthmani||w.text, translit:tr, meaning:mean};
      });
      if(out.length) cacheSet(s,a,out);
      return out;
    }catch(e){ return null; }
  }
  window.quranixFetchWords=fetchWords;
  function renderAyahArabic(ar, surah, ayah){
    var base = (window.tajweedOn && window.renderTajweed) ? window.renderTajweed(ar) : esc(ar);
    // Word-by-word applies only to Quran ayahs (surah + ayah known). Hadith and dua text stays plain.
    if(!ON || !surah || !ayah) return base;
    // Split original Arabic by spaces, apply tajweed per word if on, wrap each word
    var words=String(ar).split(/\s+/);
    var html=words.map(function(w,i){
      var inner = (window.tajweedOn && window.renderTajweed) ? window.renderTajweed(w) : esc(w);
      return '<span class="ww-word" data-w="'+i+'" data-s="'+surah+'" data-a="'+ayah+'">'+inner+'</span>';
    }).join(' ');
    return html;
  }
  window.renderAyahArabic=renderAyahArabic;
  function apply(showHint){
    window.wwOn=ON; localStorage.setItem('quranix_ww', ON?'1':'0');
    document.body.classList.toggle('ww-on', ON);
    const tg = document.getElementById('wwToggle'); if(tg) tg.classList.toggle('on', ON);
    const mini = document.getElementById('gWwMini'); if(mini) mini.textContent=ON?'চালু {{chevron_right}}':'বন্ধ {{chevron_right}}';
    document.querySelectorAll('.ayah .ar').forEach(function(el){
      var raw=el.dataset.raw||el.textContent; el.dataset.raw=raw;
      el.innerHTML=renderAyahArabic(raw, parseInt(el.dataset.surah||0,10), parseInt(el.dataset.ayah||0,10));
    });
  }
  window.toggleWordMode=function(){ ON=!ON; apply(true); };
  // Click delegation for words
  document.addEventListener('click', function(e){
    var w=e.target.closest('.ww-word'); if(!w) return;
    if(!ON) return;
    e.stopPropagation(); e.preventDefault();
    openWordSheet(w);
  });
  async function openWordSheet(el){
    var s=parseInt(el.dataset.s||0,10), a=parseInt(el.dataset.a||0,10), idx=parseInt(el.dataset.w||0,10);
    var wordText=el.textContent.trim();
    // Keep the ayah card now: the word spans inside it are rebuilt whenever the ayah text re-renders.
    var card=el.closest('.ayah');
    // close existing
    var old=document.querySelector('.ww-sheet'); if(old) old.remove();
    var sheet=document.createElement('div'); sheet.className='ww-sheet';
    sheet.innerHTML='<button class="ww-close" id="wwX">{{close}}</button><div class="ww-meta">সূরা '+s+' · আয়াত '+a+' · শব্দ '+(idx+1)+'</div><div id="wwBody" class="ww-body"><div class="ww-loading">লোড হচ্ছে...</div></div>';
    document.body.appendChild(sheet);
    sheet.querySelector('#wwX').onclick=function(){ sheet.remove(); };
    var body=sheet.querySelector('#wwBody');
    // Try API first (has transliteration + meaning)
    var words= (s&&a) ? await fetchWords(s,a) : null;
    var entry = words && words[idx] ? words[idx] : null;
    var dictMean=dictLookup(wordText);
    var translit=entry&&entry.translit?entry.translit:'';
    var meaning=entry&&entry.meaning?entry.meaning:'';
    // If API meaning looks like English or empty, prefer dict
    if(!meaning || /^[A-Za-z]/.test(meaning)) { if(dictMean) meaning=dictMean; }
    if(!meaning) meaning='এই শব্দের বাংলা অর্থ ডাটাবেসে পাওয়া যায়নি — পুরো আয়াতের অনুবাদ দেখো।';
    var html='<div class="ww-detail"><div class="ww-meaning">'+esc(meaning)+'</div><div class="ww-ar">'+esc(wordText)+'</div></div>';
    if(translit) html+='<div class="ww-pronunciation"><span>উচ্চারণ</span><strong>'+esc(translit)+'</strong></div>';
    html+='<div style="margin-top:12px;display:flex;gap:8px;justify-content:space-between"><button class="ac-btn ghost" id="wwPrev">{{chevron_left}} আগের শব্দ</button><button class="ac-btn" id="wwNext">পরের শব্দ {{chevron_right}}</button></div>';
    body.innerHTML=html;
    var prevBtn=body.querySelector('#wwPrev'), nextBtn=body.querySelector('#wwNext');
    // Find the neighbour word live inside the same ayah card (the card stays; its word spans are replaced on re-render)
    var wordAt=function(i){ return card ? card.querySelector('.ww-word[data-w="'+i+'"]') : null; };
    if(prevBtn){
      prevBtn.disabled=!wordAt(idx-1); if(prevBtn.disabled) prevBtn.style.opacity='0.45';
      prevBtn.onclick=function(){ var t=wordAt(idx-1); if(!t) return; sheet.remove(); openWordSheet(t); };
    }
    if(nextBtn){
      nextBtn.disabled=!wordAt(idx+1); if(nextBtn.disabled) nextBtn.style.opacity='0.45';
      nextBtn.onclick=function(){ var t=wordAt(idx+1); if(!t) return; sheet.remove(); openWordSheet(t); };
    }
  }
  function addBtn(){
    const tools = document.getElementById('gQuick') || document.getElementById('quranFeatureControls'); if(!tools||document.getElementById('wwToggle')) return;
    var b=document.createElement('button'); b.id='wwToggle'; b.className='g-quick-btn'; b.title='শব্দে শব্দে অনুবাদ'; b.innerHTML='{{abc}}<span>শব্দে শব্দে</span>';
    b.onclick=function(){ window.toggleWordMode(); };
    tools.appendChild(b);
  }
  addBtn(); setTimeout(addBtn, 600);
  document.addEventListener('click', function(){
    setTimeout(function(){ if(ON) apply(false); }, 400);
  });
  setTimeout(function(){ apply(true); }, 800);
})();
// [WORD-BY-WORD] end

// [AYAH-IMAGE-CARD] start
/* ===== STEP 4: AYAH IMAGE CARD ===== */
window.openAyahCard = function(label, ar, bn){
  const THEMES =[
    {name:'সবুজ', bg:'#0f766e', bg2:'#0b5c56', ar:'#ffffff', bn:'#e8f5ee', muted:'#bfe3d0', accent:'#ffd98a'},
    {name:'ক্রিম', bg:'#faf6ec', bg2:'#f0e6cc', ar:'#0b5c56', bn:'#3a3a32', muted:'#7a7a68', accent:'#0f766e'},
    {name:'মধ্যরাত', bg:'#101820', bg2:'#1d2f3a', ar:'#ffffff', bn:'#cfe3e8', muted:'#8fa8b0', accent:'#ffd98a'},
    {name:'গোলাপি', bg:'#3b1f3a', bg2:'#5a2d57', ar:'#ffffff', bn:'#f5d9e8', muted:'#d9a8c8', accent:'#ffd98a'},
    {name:'নীল', bg:'#1e3a5f', bg2:'#152c4a', ar:'#ffffff', bn:'#d6e6f5', muted:'#9fb8d0', accent:'#ffd98a'},
  ];
  var state={theme:0, aspect:'4:5', showBn:true, showRef:true};
  var watermark=new Image();
  watermark.src='icons/icon-192x192.png';
  var ov=document.createElement('div'); ov.className='ac-ov';
  var box=document.createElement('div'); box.className='ac-box';
  box.innerHTML='<div class="ac-head"><span>{{image}} আয়াতের ছবি</span><button id="acClose">{{close}}</button></div>'
    +'<canvas id="acCanvas" class="ac-canvas"></canvas>'
    +'<div class="ac-chips" id="acThemes"></div>'
    +'<div class="ac-chips" id="acAspects"><button class="ac-chip" data-a="1:1"><span class="ac-plat">f</span> Facebook</button><button class="ac-chip on" data-a="4:5">{{mobile}} WhatsApp</button><button class="ac-chip" data-a="9:16">{{image}} Story</button></div>'
    +'<div class="ac-chips" id="acToggles"><button class="ac-chip on" id="acBn">{{translate}} অনুবাদ</button><button class="ac-chip on" id="acRef">{{bookmark}} রেফারেন্স</button></div>'
    +'<div class="ac-row"><button class="ac-btn ghost" id="acDl">{{download}} ডাউনলোড</button><button class="ac-btn" id="acShare">{{share}} শেয়ার করো</button></div>'
    ;
  ov.appendChild(box); document.body.appendChild(ov);
  var canvas=box.querySelector('#acCanvas'); var ctx=canvas.getContext('2d');
  function sizes(){ if(state.aspect==='1:1') return [1080,1080]; if(state.aspect==='9:16') return [1080,1920]; return [1080,1350]; }
  function wrap(ctx, text, maxW){
    var words=String(text||'').split(/\s+/); var lines=[], line='';
    words.forEach(function(w){ var test=line?line+' '+w:w; if(ctx.measureText(test).width>maxW && line){ lines.push(line); line=w; } else line=test; });
    if(line) lines.push(line); return lines;
  }
  function draw(){
    var th=THEMES[state.theme]; var sz=sizes(), W=sz[0], H=sz[1]; canvas.width=W; canvas.height=H;
    var g=ctx.createLinearGradient(0,0,W,H); g.addColorStop(0,th.bg); g.addColorStop(1,th.bg2);
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    // Quranix logo watermark at 2.5% opacity, behind the verse text.
    if(watermark.complete && watermark.naturalWidth){
      var markSize=Math.round(Math.min(W,H)*0.24);
      ctx.save();
      ctx.globalAlpha=0.025;
      ctx.drawImage(watermark,(W-markSize)/2,(H-markSize)/2,markSize,markSize);
      ctx.restore();
    }
    // border + corner ornaments
    ctx.strokeStyle=th.accent; ctx.globalAlpha=.55; ctx.lineWidth=3; ctx.strokeRect(36,36,W-72,H-72);
    ctx.globalAlpha=.25; ctx.strokeRect(52,52,W-104,H-104); ctx.globalAlpha=1;
    ctx.fillStyle=th.accent; ctx.font='600 34px "Hind Siliguri", sans-serif'; ctx.textAlign='center';
    ctx.fillText('—  Quranix  —', W/2, 108);
    var sidePadding=Math.round(W*0.16);
    var textWidth=W-(sidePadding*2);
    var topPadding=Math.round(H*0.18);
    var footerSpace=state.showRef ? 178 : 112;
    var maxTextHeight=H-topPadding-footerSpace;
    var arSize=ar.length>220 ? 62 : ar.length>120 ? 72 : 84;
    var bnSize=28;
    var arLines=[], bnLines=[];
    var arLineHeight, bnLineHeight;
    function measureTextBlocks(){
      ctx.direction='rtl'; ctx.textAlign='right';
      ctx.font=arSize+'px "Noto Naskh Arabic", serif';
      arLines=wrap(ctx, ar, textWidth);
      arLineHeight=arSize*1.72;
      ctx.direction='ltr'; ctx.textAlign='center';
      ctx.font=bnSize+'px "Hind Siliguri", sans-serif';
      bnLines=state.showBn ? wrap(ctx, bn, textWidth) : [];
      bnLineHeight=bnSize*1.58;
    }
    measureTextBlocks();
    while(arSize>42 && arLines.length*arLineHeight + (state.showBn ? 54+bnLines.length*bnLineHeight : 0) > maxTextHeight){
      arSize-=2;
      if(bnSize>21) bnSize=Math.max(21,bnSize-1);
      measureTextBlocks();
    }
    var y=topPadding+arSize;
    ctx.direction='rtl'; ctx.textAlign='right';
    ctx.font=arSize+'px "Noto Naskh Arabic", serif'; ctx.fillStyle=th.ar;
    arLines.forEach(function(l){ ctx.fillText(l, W-sidePadding, y); y+=arLineHeight; });
    ctx.direction='ltr'; ctx.textAlign='center';
    if(state.showBn){
      y+=Math.max(24,Math.round(H*0.035));
      ctx.fillStyle=th.accent; ctx.fillRect(W/2-60, y, 120, 3);
      y+=Math.max(34,Math.round(H*0.045));
      ctx.font=bnSize+'px "Hind Siliguri", sans-serif'; ctx.fillStyle=th.bn;
      bnLines.forEach(function(l){ ctx.fillText(l, W/2, y); y+=bnLineHeight; });
    }
    if(state.showRef){
      ctx.font='600 30px "Hind Siliguri", sans-serif'; ctx.fillStyle=th.muted; ctx.fillText(label, W/2, H-110);
    }
    ctx.font='24px "Hind Siliguri", sans-serif'; ctx.fillStyle=th.muted; ctx.fillText('Quranix', W/2, H-68);
  }
  function renderChips(){
    var tw=box.querySelector('#acThemes'); tw.innerHTML='';
    THEMES.forEach(function(th,i){ var b=document.createElement('button'); b.type='button'; b.className='ac-dot'+(i===state.theme?' on':''); b.style.background=th.bg; b.setAttribute('aria-label', th.name); b.title=th.name; b.onclick=function(){ state.theme=i; renderChips(); draw(); }; tw.appendChild(b); });
    box.querySelectorAll('#acAspects .ac-chip').forEach(function(b){ b.classList.toggle('on', b.dataset.a===state.aspect); b.onclick=function(){ state.aspect=b.dataset.a; box.querySelectorAll('#acAspects .ac-chip').forEach(function(x){x.classList.remove('on')}); b.classList.add('on'); draw(); }; });
  }
  box.querySelector('#acBn').onclick=function(){ state.showBn=!state.showBn; this.classList.toggle('on', state.showBn); draw(); };
  box.querySelector('#acRef').onclick=function(){ state.showRef=!state.showRef; this.classList.toggle('on', state.showRef); draw(); };
  box.querySelector('#acClose').onclick=function(){ ov.remove(); };
  ov.onclick=function(e){ if(e.target===ov) ov.remove(); };
  async function toBlob(){ return new Promise(function(res){ canvas.toBlob(res, 'image/png'); }); }
  box.querySelector('#acDl').onclick=async function(){ var blob=await toBlob(); if(!blob){ if(typeof showToast==='function') showToast('ছবি তৈরি হয়নি'); return; } try{ var b64=await window.qxBlobToBase64(blob); if(b64 && await window.qxSaveToDownloads('quranix-ayah-'+Date.now()+'.png','image/png',b64,true)){ if(typeof showToast==='function') showToast('ছবি Downloads ফোল্ডারে সংরক্ষিত'); return; } }catch(e){} var url=URL.createObjectURL(blob); var a=document.createElement('a'); a.href=url; a.download='quranix-ayah.png'; document.body.appendChild(a); a.click(); setTimeout(function(){ try{ document.body.removeChild(a); }catch(e){} URL.revokeObjectURL(url); }, 800); if(typeof showToast==='function') showToast('ছবি ডাউনলোড হয়েছে'); };
  box.querySelector('#acShare').onclick=async function(){
    var blob=await toBlob();
    if(!blob){ if(typeof showToast==='function') showToast('ছবি তৈরি হয়নি'); return; }
    var capPlugins=window.Capacitor && window.Capacitor.Plugins;
    if(capPlugins && capPlugins.Filesystem && capPlugins.Share &&
       typeof capPlugins.Filesystem.writeFile==="function" && typeof capPlugins.Share.share==="function"){
      var fileName='quranix-ayah-'+Date.now()+'.png';
      try{
        var dataUrl=await new Promise(function(resolve,reject){
          var reader=new FileReader();
          reader.onload=function(){ resolve(String(reader.result||'')); };
          reader.onerror=function(){ reject(reader.error||new Error('ছবি পড়া যায়নি')); };
          reader.readAsDataURL(blob);
        });
        var base64=dataUrl.split(',')[1];
        if(!base64) throw new Error('ছবির ডেটা পাওয়া যায়নি');
        var saved=await capPlugins.Filesystem.writeFile({path:fileName,data:base64,directory:"CACHE"});
        await capPlugins.Share.share({title:label,text:'['+label+']\n'+bn+'\n— Quranix',files:[saved.uri],dialogTitle:'আয়াতের ছবি শেয়ার করুন'});
        return;
      }catch(nativeShareError){
        if(nativeShareError && (nativeShareError.name==='AbortError' || /cancel/i.test(String(nativeShareError.message||nativeShareError)))) return;
      }
    }
    var file=new File([blob], 'quranix-ayah.png', {type:'image/png'});
    if(navigator.share && navigator.canShare && navigator.canShare({files:[file]})){
      try{
        await navigator.share({title:label, text:'['+label+']\n'+bn+'\n— Quranix', files:[file]});
        return;
      }catch(e){
        // Do not download a duplicate file when the user explicitly cancels sharing.
        if(e && e.name==='AbortError') return;
      }
    }
    // Fallback: download the image when file sharing is unavailable or fails.
    var a=document.createElement('a');
    var imageUrl=URL.createObjectURL(blob);
    a.href=imageUrl;
    a.download='quranix-ayah.png';
    a.click();
    setTimeout(function(){ URL.revokeObjectURL(imageUrl); }, 1000);
  };
  renderChips();
  // Redraw when the local Quranix logo has loaded, then wait for Arabic fonts.
  watermark.onload=function(){ draw(); };
  if(document.fonts && document.fonts.load){ Promise.all([document.fonts.load('84px "Noto Naskh Arabic"'),document.fonts.load('28px "Hind Siliguri"'),document.fonts.load('600 34px "Hind Siliguri"')]).catch(function(){}).finally(function(){ draw(); setTimeout(draw, 300); }); }
  draw();
};
// [AYAH-IMAGE-CARD] end

// [KHATAM-PLANNER] start
/* ===== STEP 2: KHATAM PLANNER ===== */
(function(){
  var KEY='quranix_khatam', TOTAL=6236;
  function bn(x){ return window.toBn ? window.toBn(x) : x; }
  function load(){ try{ return JSON.parse(localStorage.getItem(KEY)||'null')||null; }catch(e){ return null; } }
  function save(p){ try{ localStorage.setItem(KEY, JSON.stringify(p)); }catch(e){} }
  function pad(n){ return String(n).padStart(2,'0'); }
  function ymd(d){ return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
  function todayStr2(){ return ymd(new Date()); }
  function parse(s){ var a=String(s||'').split('-'); if(a.length<3) return null; var d=new Date(+a[0],(+a[1])-1,+a[2]); return isNaN(d.getTime())?null:d; }
  function daysBetween(a,b){ var x=parse(a), y=parse(b); if(!x||!y) return 0; return Math.round((y-x)/86400000); }
  function addDays(s,n){ var d=parse(s)||new Date(); d.setDate(d.getDate()+n); return ymd(d); }
  function fmtDate(s){ var d=parse(s); if(!d) return '—'; try{ return d.toLocaleDateString('bn-BD',{day:'numeric',month:'long',year:'numeric'}); }catch(e){ return s; } }

  /* Surah info from SURAH_META: Bengali name and ayah count */
  function meta(){ return (window.SURAH_META && window.SURAH_META.length===114) ? window.SURAH_META : null; }
  function fromGlobal(idx){
    idx=Math.max(0,Math.min(TOTAL-1,idx));
    var M=meta(); if(!M) return {s:1,a:idx+1,name:'সূরা'};
    var acc=0;
    for(var i=0;i<M.length;i++){ var n=M[i].ayahs; if(idx<acc+n) return {s:M[i].n,a:idx-acc+1,name:M[i].bn||M[i].name}; acc+=n; }
    return {s:114,a:6,name:M[113].bn||M[113].name};
  }
  function toGlobal(s,a){
    var M=meta(); if(!M) return -1;
    var acc=0;
    for(var i=0;i<M.length;i++){ if(M[i].n===s) return (a>=1&&a<=M[i].ayahs)?acc+a-1:-1; acc+=M[i].ayahs; }
    return -1;
  }
  /* Splits the global index range [from,to) into per-surah pieces: which surah, from where to where, how many ayahs */
  function segments(from,to){
    var out=[], M=meta(); if(!M||to<=from) return out;
    var acc=0;
    for(var i=0;i<M.length;i++){
      var s0=acc, s1=acc+M[i].ayahs; acc=s1;
      if(s1<=from) continue; if(s0>=to) break;
      var a=Math.max(from,s0)-s0+1, b=Math.min(to,s1)-s0;
      out.push({s:M[i].n,name:M[i].bn||M[i].name,from:a,to:b,count:b-a+1});
    }
    return out;
  }
  function segLines(segs){
    return segs.map(function(g){
      return g.name+' · আয়াত '+bn(g.from)+(g.to>g.from?'–'+bn(g.to):'')+' ('+bn(g.count)+'টি)';
    });
  }

  /* Reading record: bits = a 6236-character string of 0/1, whether each ayah has been read */
  function ensure(p){
    if(typeof p.bits!=='string' || p.bits.length!==TOTAL){
      var c=Math.max(0,Math.min(TOTAL,p.current||0));
      p.bits=new Array(c+1).join('1')+new Array(TOTAL-c+1).join('0');
    }
    if(!p.log) p.log={};
    if(!p.ticks || typeof p.ticks!=='object') p.ticks={};   // day number -> {n: ayahs added, runs: [[from,to)...]}
    return p;
  }
  function countOnes(bits,a,b){ var n=0; for(var i=a;i<b;i++) if(bits.charCodeAt(i)===49) n++; return n; }
  function firstZero(bits){ var i=bits.indexOf('0'); return i<0?TOTAL:i; }
  function getPlan(){ var p=load(); return p?ensure(p):null; }
  function addLog(p,delta){ var t=todayStr2(); p.log[t]=Math.max(0,(p.log[t]||0)+delta); }

  /* Splits n ayahs evenly over k days (extra ayahs go one each to the first days) */
  function split(n,k){
    var o=[]; if(k<=0) return o;
    var b=Math.floor(n/k), x=n%k;
    for(var i=0;i<k;i++) o.push(b+(i<x?1:0));
    return o;
  }
  /* Base plan: 6236 ayahs split evenly over p.days days; i = 1-based day number */
  function origSize(p,i){ var d=p.days||30, b=Math.floor(TOTAL/d), x=TOTAL%d; return b+((i-1)<x?1:0); }
  function origCum(p,n){ var d=p.days||30, b=Math.floor(TOTAL/d), x=TOTAL%d; n=Math.max(0,Math.min(d,n)); return b*n+Math.min(n,x); }
  /* Whether a past day is complete: ticked, or reading that day met or exceeded the base target */
  function dayDone(p,i){
    if(p.ticks[i]) return true;
    return (p.log[addDays(p.start,i-1)]||0) >= origSize(p,i);
  }

  function planStats(p){
    ensure(p);
    var today=todayStr2(), days=p.days||30;
    var elapsed=daysBetween(p.start,today);
    var notStarted=elapsed<0, over=elapsed>=days;
    var dayNo=Math.max(1,Math.min(days,elapsed+1));
    var done=countOnes(p.bits,0,TOTAL), next=firstZero(p.bits);
    var endDate=addDays(p.start,days-1);
    var remain=Math.max(0,daysBetween(today,endDate)+1);
    var readToday=notStarted?0:(p.log[today]||0);
    var remainNow=TOTAL-done;
    /* Ayahs remaining this morning (including today's reading), which keeps today's target fixed during the day */
    var remainBase=Math.min(TOTAL,remainNow+readToday);
    var remDays=notStarted?days:(over?0:days-dayNo+1);          // Days left, including today
    var ticked=!notStarted && !!p.ticks[dayNo];
    var target, needToday, todayDone, perDay;
    if(notStarted){
      target=split(TOTAL,days)[0]; needToday=0; todayDone=false; perDay=target;
    } else if(over){
      target=remainNow; needToday=remainNow; todayDone=(remainNow===0); perDay=0;
    } else {
      target=split(remainBase,remDays)[0]||0;
      needToday=Math.max(0,target-readToday);
      todayDone=(ticked || needToday===0);
      if(todayDone) needToday=0;
      perDay = todayDone ? (remDays>1 ? (split(remainNow,remDays-1)[0]||0) : 0) : target;
    }
    var behind=(notStarted||over)?0:Math.max(0,origCum(p,dayNo-1)-(done-readToday));
    var missed=0;
    if(!notStarted){ var lim=over?days:dayNo-1; for(var i=1;i<=lim;i++){ if(!dayDone(p,i)) missed++; } }
    var state = notStarted?'future' : (done>=TOTAL?'finished' : (over?'over' : (todayDone?'ok' : (behind>0?'behind' : (readToday>0?'part':'todo')))));
    return {total:TOTAL,done:done,next:next,perDay:perDay,target:target,dayNo:dayNo,
            endDate:endDate,remain:remain,remDays:remDays,remainNow:remainNow,pct:Math.round(done/TOTAL*100),
            needToday:needToday,todayDone:todayDone,behind:behind,missed:missed,
            readToday:readToday,state:state,notStarted:notStarted,over:over,days:days};
  }

  /* From the left, takes the first unread ayahs as read, n of them; returns which ranges changed */
  function fillForward(p,n){
    var arr=p.bits.split(''), runs=[], moved=0, i=firstZero(p.bits), run=null;
    while(moved<n && i<TOTAL){
      if(arr[i]!=='1'){
        arr[i]='1'; moved++;
        if(run && run[1]===i) run[1]=i+1; else { run=[i,i+1]; runs.push(run); }
      }
      i++;
    }
    p.bits=arr.join('');
    return {moved:moved,runs:runs};
  }

  /* Tick on a day cell: completes that day's target; pressing again removes only the ayahs the tick added */
  function tickDay(p,i){
    ensure(p);
    var ds=addDays(p.start,i-1), st=planStats(p), r;
    if(p.ticks[i]){
      var t=p.ticks[i], moved=0, arr=p.bits.split('');
      (t.runs||[]).forEach(function(rg){ for(var j=rg[0];j<rg[1];j++){ if(arr[j]==='1'){ arr[j]='0'; moved++; } } });
      p.bits=arr.join('');
      p.log[ds]=Math.max(0,(p.log[ds]||0)-moved);
      delete p.ticks[i];
      return {ticked:false,moved:moved};
    }
    var need;
    if(!st.notStarted && !st.over && i===st.dayNo) need=st.needToday;               // Today: what is left for today
    else need=Math.max(0,origSize(p,i)-(p.log[ds]||0));                              // Past day: that day's original share
    need=Math.min(need,st.remainNow);
    r=fillForward(p,need);
    p.log[ds]=(p.log[ds]||0)+r.moved;
    p.ticks[i]={n:r.moved,runs:r.runs};
    return {ticked:true,moved:r.moved};
  }

  function targetRow(st){
    var s='<div class="khatam-row"><span>আজকের লক্ষ্য</span><b>'+(st.over?'বাকি সব ':'')+bn(st.target)+' আয়াত'
         +(st.needToday>0?' · বাকি '+bn(st.needToday):' · পূর্ণ')+'</b></div>';
    if(st.missed>0 && !st.over) s+='<div class="khatam-row"><span>মিস হওয়া দিন</span><b>'+bn(st.missed)+'টি · বাকি দিনে ভাগ হয়েছে</b></div>';
    return s;
  }
  function statusHtml(st){
    switch(st.state){
      case 'future':   return '{{hourglass_top}} শুরু হয়নি';
      case 'finished': return '{{check_circle:f}} খতম সম্পন্ন';
      case 'over':     return '{{warning}} মেয়াদ শেষ';
      case 'ok':       return '{{check_circle:f}} আজকের লক্ষ্য পূর্ণ';
      case 'behind':   return '{{warning}} পিছিয়ে '+bn(st.behind)+' আয়াত';
      case 'part':     return '{{hourglass_top}} আজ চলছে';
      default:         return '{{hourglass_top}} আজ বাকি';
    }
  }
  function resumeSegs(st){
    if(st.notStarted || st.state==='finished') return [];
    var to = st.over ? TOTAL : Math.min(TOTAL, st.next+st.needToday);
    return (st.needToday>0 && st.next<to) ? segments(st.next,to) : [];
  }
  function openAtNext(st){
    var r=fromGlobal(Math.min(st.next,TOTAL-1));
    if(typeof openSurah==='function') openSurah(r.s,0,r.a);
  }

  function buildKhatamCard(){
    var box=document.createElement('div'); box.className='khatam-card';
    var p=getPlan();
    if(!p){
      box.innerHTML='<b>{{calendar_month}} খতম প্ল্যান</b><div class="khatam-row"><span>এখনো কোনো প্ল্যান নেই — ৩০ দিন / রমজান / ১ বছরে পুরো কুরআন শেষ করুন</span></div><div class="khatam-row"><span style="color:var(--qx-main-color);font-weight:700">+ প্ল্যান বানান {{chevron_right}}</span><span>৬,২৩৬ আয়াত</span></div>';
      box.onclick=function(){ renderKhatamPopup(); };
      return box;
    }
    var st=planStats(p), segs=resumeSegs(st);
    var h='<div class="khatam-row"><b>{{calendar_month}} খতম প্ল্যান — '+bn(st.dayNo)+' / '+bn(st.days)+' দিন</b><span>'+statusHtml(st)+'</span></div>';
    if(st.state==='finished'){
      h+='<div class="khatam-row"><span>মাশাআল্লাহ! পুরো কুরআন শেষ হয়েছে</span></div>';
    } else if(st.state==='future'){
      h+='<div class="khatam-row"><span>শুরু</span><b>'+fmtDate(p.start)+'</b></div>';
    } else {
      h+=targetRow(st);
      if(segs.length) h+='<div class="khatam-row"><span>আজকের পড়া</span><b style="text-align:right">'+segLines(segs).join('<br>')+'</b></div>';
    }
    h+='<div class="khatam-row"><span>শেষ হবে</span><b>'+fmtDate(st.endDate)+' · আর '+bn(st.remain)+' দিন</b></div>'
     + '<div class="goal-track" style="margin:8px 0"><div class="goal-fill" style="width:'+st.pct+'%"></div></div>'
     + '<div class="khatam-row"><span>'+bn(st.done)+' / '+bn(st.total)+' আয়াত ('+bn(st.pct)+'%)</span><span>আজ পড়া '+bn(st.readToday)+' আয়াত</span></div>'
     + '<div class="khatam-row"><span style="color:var(--qx-main-color);font-weight:700">'+(st.state==='finished'?'প্ল্যান দেখুন':'আজকের পড়া শুরু করুন {{chevron_right}}')+'</span><span>প্ল্যান দেখুন</span></div>';
    box.innerHTML=h;
    box.onclick=function(){ if(st.state==='finished'||st.state==='future') renderKhatamPopup(); else openAtNext(st); };
    return box;
  }
  window.buildKhatamCard=buildKhatamCard;

  function closeBtn(){ return '<button type="button" class="pp-close" aria-label="বন্ধ করুন" onclick="document.getElementById(\'gridPopupOverlay\').classList.remove(\'open\')">{{close}}</button>'; }
  function refreshHome(){ if(typeof renderHome==='function') renderHome(); }
  function toast(t){ if(typeof showToast==='function') showToast(t); }

  function renderKhatamPopup(){
    var box=document.getElementById('gridPopupBox'), overlay=document.getElementById('gridPopupOverlay');
    if(!box||!overlay) return;
    overlay.classList.add('open');
    var p=getPlan();
    if(!p){ renderSetup(box,overlay); return; }
    renderPlan(box,overlay,p);
  }
  window.renderKhatamPopup=renderKhatamPopup;

  function renderSetup(box,overlay){
    box.innerHTML='<div class="pp-header"><h3>{{calendar_month}} খতম প্ল্যান বানান</h3>'+closeBtn()+'</div>'
      +'<div class="khatam-setup"><label>কত দিনে শেষ করবেন?</label>'
      +'<div class="pp-tabs wrap" id="khDays"><button data-d="30" class="on">৩০ দিন</button><button data-d="60">৬০ দিন</button><button data-d="90">৯০ দিন</button><button data-d="365">১ বছর</button><button data-d="custom">কাস্টম</button></div>'
      +'<div id="khCustomWrap" style="display:none"><label>কত দিন? (১ থেকে ৭৩০)</label><input type="number" inputmode="numeric" min="1" max="730" class="pp-input" id="khCustom" placeholder="যেমন: ১৫"></div>'
      +'<label>শুরুর তারিখ</label><input type="date" class="pp-input" id="khStart" value="'+todayStr2()+'">'
      +'<div class="pp-mini" id="khPreview"></div>'
      +'<button class="pp-btn" id="khCreate">{{check_circle:f}} প্ল্যান শুরু করুন</button></div>';
    var days=30, custom=false;
    var startEl=document.getElementById('khStart'), customEl=document.getElementById('khCustom'), prevEl=document.getElementById('khPreview');
    function getDays(){
      if(!custom) return days;
      var v=parseInt(customEl.value,10);
      return (v>=1&&v<=730)?v:0;
    }
    function upd(){
      var d=getDays();
      if(!d){ prevEl.textContent='দিনের সংখ্যা লিখুন (১ থেকে ৭৩০)'; return; }
      var start=startEl.value||todayStr2(), per=Math.ceil(TOTAL/d), end=addDays(start,d-1), diff=daysBetween(todayStr2(),start);
      var h;
      if(diff<0){
        var gone=-diff, rem=d-gone;
        if(rem>0){
          h='আজ প্ল্যানের <b>'+bn(gone+1)+' নম্বর দিন</b> (শুরুর তারিখ '+bn(gone)+' দিন আগের)<br>'
           +'আজ থেকে প্রতিদিন প্রায় <b>'+bn(Math.ceil(TOTAL/rem))+' আয়াত</b> · শেষ হবে <b>'+fmtDate(end)+'</b>'
           +'<br><span style="opacity:.85">মূল ভাগ ছিল প্রতিদিন '+bn(per)+' আয়াত। আগের দিনগুলোতে পড়া থাকলে প্ল্যান বানিয়ে সেই দিনের ঘরে টিক দিন, বাকি দিনের সংখ্যা কমে যাবে।</span>';
        } else {
          h='এই তারিখ থেকে শুরু করলে প্ল্যানের মেয়াদ ('+bn(d)+' দিন) আগেই শেষ হয়ে যায়';
        }
      } else {
        h='প্রতিদিন প্রায় <b>'+bn(per)+' আয়াত</b> · শেষ হবে <b>'+fmtDate(end)+'</b>';
        if(diff>0) h+='<br>শুরু হবে '+bn(diff)+' দিন পরে';
      }
      prevEl.innerHTML=h;
    }
    document.querySelectorAll('#khDays button').forEach(function(b){
      b.onclick=function(){
        document.querySelectorAll('#khDays button').forEach(function(x){ x.classList.remove('on'); });
        b.classList.add('on');
        custom=(b.dataset.d==='custom');
        document.getElementById('khCustomWrap').style.display=custom?'block':'none';
        if(custom){ customEl.focus(); } else { days=parseInt(b.dataset.d,10); }
        upd();
      };
    });
    customEl.oninput=upd; startEl.onchange=upd; startEl.oninput=upd; upd();
    document.getElementById('khCreate').onclick=function(){
      var d=getDays(); if(!d){ toast('দিনের সংখ্যা ঠিক করুন (১ থেকে ৭৩০)'); return; }
      var np={days:d, start:startEl.value||todayStr2(), created:todayStr2(), log:{}, bits:new Array(TOTAL+1).join('0')};
      save(np); overlay.classList.remove('open');
      refreshHome();
    };
  }

  function renderPlan(box,overlay,p){
    var st=planStats(p), segs=resumeSegs(st);
    var dots='', bars='';
    for(var i=1;i<=p.days;i++){
      var ds=addDays(p.start,i-1), st2='', tit='';
      var tk=!!p.ticks[i], lg=p.log[ds]||0, sz=origSize(p,i);
      var isToday=(!st.notStarted && !st.over && i===st.dayNo);
      var isFuture=(st.notStarted || (!st.over && i>st.dayNo));
      if(tk){ st2=' done ticked'; tit='টিক দেওয়া'; }
      else if(isFuture){ tit='আসছে'; }
      else if(isToday){
        if(st.todayDone){ st2=' done'; tit='আজকের লক্ষ্য পূর্ণ'; }
        else if(st.readToday>0){ st2=' part'; tit='আংশিক'; }
        else tit='আজ বাকি';
      } else {
        if(lg>=sz){ st2=' done'; tit='পূর্ণ'; }
        else if(lg>0){ st2=' part miss'; tit='আংশিক পড়া'; }
        else { st2=' miss'; tit='মিস'; }
      }
      if(isToday) st2+=' today';
      var ttl=fmtDate(ds)+' · '+tit;
      dots+='<span class="khatam-dot'+st2+'" role="button" tabindex="0" data-i="'+i+'" title="'+ttl+'">'+bn(i)+'</span>';
      bars+='<i class="kh-bar'+st2+'" title="'+ttl+'"></i>';
    }
    var first=segs[0], last=segs[segs.length-1], open=!!window.__khOpen;
    function tile(cls,l,v,sub){ return '<div class="kh-tile'+(cls?' '+cls:'')+'"><small>'+l+'</small><b>'+v+'</b><span>'+sub+'</span></div>'; }
    function pos(g){ return 'আয়াত '+bn(g.from); }
    var ring=Math.round(194.8*(1-Math.min(100,st.pct)/100)*10)/10;
    var h='<div class="pp-header"><h3>{{calendar_month}} খতম প্ল্যান</h3><div class="kh-hd-r"><button type="button" class="pp-close" id="khReset" aria-label="প্ল্যান মুছে ফেলুন">{{delete}}</button>'+closeBtn()+'</div></div>'
      +'<div class="kh-hero"><div><small>দিন '+bn(st.dayNo)+' / '+bn(st.days)+'</small><div class="kh-pct">'+bn(st.pct)+'%</div><small>'+bn(st.done)+' / ৬,২৩৬ আয়াত</small><small>শেষ: '+fmtDate(st.endDate)+'</small></div>'
      +'<svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="31" class="kh-ring-bg"/><circle cx="38" cy="38" r="31" class="kh-ring" stroke-dasharray="194.8" stroke-dashoffset="'+ring+'" transform="rotate(-90 38 38)"/></svg></div>'
      +'<div class="kh-tiles">';
    if(st.state==='finished') h+=tile('ok','অবস্থা','খতম সম্পন্ন','মাশাআল্লাহ');
    else if(st.state==='future') h+=tile('','শুরু হবে',fmtDate(p.start),'');
    else h+=tile(st.todayDone?'ok':'','আজকের লক্ষ্য',(st.over?'বাকি সব ':'')+bn(st.target)+' আয়াত','পড়া হয়েছে '+bn(st.readToday));
    if(st.behind>0 && st.state!=='over') h+=tile('bad','পিছিয়ে',bn(st.behind)+' আয়াত','মিস '+bn(st.missed)+' দিন');
    else if(st.over && st.state!=='finished') h+=tile('bad','মেয়াদ শেষ',bn(st.remainNow)+' আয়াত','বাকি আছে');
    else if(st.state!=='future') h+=tile('ok','অবস্থা','ঠিক আছে','পিছিয়ে নেই');
    if(first) h+=tile('','আজ শুরু',first.name,pos(first))+tile('','আজ শেষ',last.name,pos({from:last.to}));
    h+='</div>';
    if(st.state!=='finished'){
      h+='<div class="kh-act"><button class="pp-btn" id="khGo">{{play_arrow}} আজকের পড়া শুরু করুন</button>'
        +(st.needToday>0 && !st.over?'<button type="button" class="kh-sq" id="khDone" aria-label="আজকের বাকি পড়া শেষ করেছি" title="আজকের বাকি পড়া শেষ করেছি">{{check_circle:f}}</button>':'')+'</div>';
    }
    h+='<div class="kh-quick"><button type="button" data-n="5">+৫</button><button type="button" data-n="10">+১০</button><button type="button" data-n="20">+২০</button><button type="button" id="khPen" aria-label="নিজে লিখুন">{{edit}}</button></div>'
      +'<div class="kh-custom" id="khCustom" hidden><input type="number" inputmode="numeric" class="pp-input" id="khAddN" placeholder="আয়াত সংখ্যা (কমাতে মাইনাস)"><button class="pp-btn" id="khAdd">যোগ</button></div>'
      +'<div class="kh-days"><button type="button" class="kh-days-h" id="khTog" aria-expanded="'+open+'"><b>'+bn(p.days)+' দিনের ছবি</b><span>'+(open?'লুকান':'সব দেখুন')+' <i class="kh-chev'+(open?' up':'')+'">{{chevron_right}}</i></span></button>'
      +(open?'<div class="khatam-dots" id="khDots">'+dots+'</div>':'<div class="kh-strip" id="khStrip">'+bars+'</div>')
      +'<div class="kh-leg"><span class="ok">■ পূর্ণ</span><span class="pt">■ আংশিক</span><span class="bd">■ মিস</span><span>□ আসছে</span></div></div>';
    box.innerHTML=h;
    var mini=document.getElementById('gKhatamMini'); if(mini) mini.textContent=bn(st.pct)+'% {{chevron_right}}';

    function rerender(){
      var sb=box.scrollTop, so=overlay.scrollTop;
      save(p); renderPlan(box,overlay,p); refreshHome();
      box.scrollTop=sb; overlay.scrollTop=so;
    }
    function onDot(i){
      var s2=planStats(p);
      if(s2.notStarted || (!s2.over && i>s2.dayNo)){ toast('আগামী দিনে টিক দেওয়া যায় না'); return; }
      var r=tickDay(p,i);
      if(r.ticked) toast(r.moved>0 ? 'দিন '+bn(i)+' টিক · '+bn(r.moved)+' আয়াত যোগ হয়েছে' : 'দিন '+bn(i)+' টিক দেওয়া হলো');
      else toast('দিন '+bn(i)+'-এর টিক তুলে নেওয়া হলো'+(r.moved>0?' · '+bn(r.moved)+' আয়াত কমেছে':''));
      rerender();
    }
    var dotsEl=document.getElementById('khDots');
    if(dotsEl){
      dotsEl.onclick=function(e){ var t=e.target.closest ? e.target.closest('.khatam-dot') : null; if(t) onDot(parseInt(t.dataset.i,10)); };
      dotsEl.onkeydown=function(e){
        if(e.key==='Enter' || e.key===' '){ var t=e.target.closest ? e.target.closest('.khatam-dot') : null; if(t){ e.preventDefault(); onDot(parseInt(t.dataset.i,10)); } }
      };
    }

    var go=document.getElementById('khGo');
    if(go) go.onclick=function(){ overlay.classList.remove('open'); openAtNext(st); };

    function addN(n){
      if(!n){ toast('আয়াতের সংখ্যা লিখুন'); return; }
      var arr=p.bits.split(''), moved=0, i;
      if(n>0){
        i=firstZero(p.bits);
        while(moved<n && i<TOTAL){ if(arr[i]!=='1'){ arr[i]='1'; moved++; } i++; }
        p.bits=arr.join(''); addLog(p,moved);
        toast(bn(moved)+' আয়াত যোগ হয়েছে');
      } else {
        i=firstZero(p.bits)-1;
        while(moved<-n && i>=0){ if(arr[i]==='1'){ arr[i]='0'; moved++; } i--; }
        p.bits=arr.join(''); addLog(p,-moved);
        toast(bn(moved)+' আয়াত কমানো হয়েছে');
      }
      rerender();
    }
    document.getElementById('khAdd').onclick=function(){ addN(parseInt(document.getElementById('khAddN').value,10)); };
    box.querySelectorAll('.kh-quick [data-n]').forEach(function(b){ b.onclick=function(){ addN(parseInt(b.dataset.n,10)); }; });
    document.getElementById('khPen').onclick=function(){ var c=document.getElementById('khCustom'); c.hidden=!c.hidden; if(!c.hidden) document.getElementById('khAddN').focus(); };
    document.getElementById('khTog').onclick=function(){ window.__khOpen=!window.__khOpen; rerender(); };
    var done=document.getElementById('khDone');
    if(done) done.onclick=function(){
      var r=tickDay(p,st.dayNo);
      toast(r.moved>0 ? 'আজকের পড়া সম্পন্ন · '+bn(r.moved)+' আয়াত যোগ হয়েছে' : 'আজকের পড়া সম্পন্ন');
      rerender();
    };
    document.getElementById('khReset').onclick=function(){
      window.qxShowConfirm('এই প্ল্যানটা মুছে ফেলতে চান?', function(){ try{ localStorage.removeItem(KEY); }catch(e){} overlay.classList.remove('open'); refreshHome(); }, null, { title:'প্ল্যান মুছে ফেলুন', okLabel:'মুছে ফেলুন', danger:true });
    };
  }

  /* Marking an ayah read/unread in the reader is also counted in the Khatam plan */
  window.qxKhatamOnRead=function(k,marked){
    try{
      var p=getPlan(); if(!p) return;
      var a=String(k).split(':'), g=toGlobal(parseInt(a[0],10),parseInt(a[1],10));
      if(g<0) return;
      var has=p.bits.charCodeAt(g)===49;
      if(!!marked===has) return;
      p.bits=p.bits.slice(0,g)+(marked?'1':'0')+p.bits.slice(g+1);
      addLog(p,marked?1:-1); save(p);
    }catch(e){}
  };
})();
// [KHATAM-PLANNER] end

// [HIJRI-CALENDAR] start
/* ===== HIJRI CALENDAR ===== */
(function(){
  var MONTHS_BN=['মুহাররম','সফর','রবিউল আউয়াল','রবিউল আখির','জুমাদাল উলা','জুমাদাল আখিরা','রজব','শাবান','রমজান','শাওয়াল','জিলকদ','জিলহজ'];
  var MONTHS_AR=['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];
  function hijriParts(date){
    try{
      var fmt=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'});
      var parts={}; fmt.formatToParts(date).forEach(function(p){ parts[p.type]=p.value; });
      return {day:parseInt(parts.day,10), month:parseInt(parts.month,10), year:parseInt(parts.year,10)};
    }catch(e){
      try{
        var fmt2=new Intl.DateTimeFormat('en-u-ca-islamic',{day:'numeric',month:'numeric',year:'numeric'});
        var p2={}; fmt2.formatToParts(date).forEach(function(p){ p2[p.type]=p.value; });
        return {day:parseInt(p2.day,10), month:parseInt(p2.month,10), year:parseInt(p2.year,10)};
      }catch(e2){ return null; }
    }
  }
  window.quranixHijriParts=hijriParts;
  function bnNum(n){ return (typeof toBn==='function'?toBn(n):String(n)); }
  function fmtGreg(d){ return d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}); }
  function hijriStr(date){ var h=hijriParts(date); if(!h) return '—'; return bnNum(h.day)+' '+MONTHS_BN[h.month-1]+' '+bnNum(h.year)+' হিজরি'; }
  function findNextHijri(m, day){
    var today=new Date(); today.setHours(0,0,0,0);
    for (let i=0;i<400;i++){
      var d=new Date(today); d.setDate(d.getDate()+i);
      var h=hijriParts(d); if(h && h.month===m && h.day===day) return {date:d, days:i};
    }
    return null;
  }
  var EVENTS=[
    {m:1,d:1,ic:'i_hijri',name:'হিজরি নববর্ষ',desc:'নতুন হিজরি বছরের শুরু'},
    {m:1,d:10,ic:'wb_twilight',name:'আশুরা',desc:'মুহাররমের ১০ তারিখ — রোজা রাখা সুন্নত'},
    {m:3,d:12,ic:'auto_awesome',name:'মিলাদুন্নবী ﷺ',desc:'নবী ﷺ-এর জন্মস্মরণ — জন্মতারিখ নিয়ে ঐতিহাসিক মতভেদ আছে'},
    {m:7,d:27,ic:'bedtime',name:'লাইলাতুল মেরাজ',desc:'ইসরা ও মেরাজের স্মরণ — ২৭ রজব তারিখটি প্রমাণিত নয়'},
    {m:8,d:15,ic:'bedtime',name:'লাইলাতুল বরাত',desc:'১৫ শাবানের রাত — এর বিশেষ ফজিলত ও আমল নিয়ে আলেমদের মতভেদ আছে'},
    {m:9,d:1,ic:'i_ramadan',name:'রমজান শুরু',desc:'রহমত, মাগফিরাত, নাজাতের মাস'},
    {m:9,d:27,ic:'stars',name:'লাইলাতুল কদর',desc:'শেষ দশকের বেজোড় রাতগুলোতে খুঁজুন — ২৭ তারিখ নিশ্চিত নয়'},
    {m:10,d:1,ic:'star',name:'ঈদুল ফিতর',desc:'রমজান শেষে ঈদ'},
    {m:12,d:9,ic:'wb_sunny',name:'আরাফার দিন',desc:'হজের মূল দিন — হিজরি ৯ জিলহজ'},
    {m:12,d:10,ic:'volunteer_activism',name:'ঈদুল আজহা',desc:'কুরবানির ঈদ'},
  ];
  // Concise, source-based notes. Where a date/virtue is disputed, the popup says so explicitly.
  var EVENT_INFO={
    'হিজরি নববর্ষ':{
      about:'১ মুহাররম হিজরি বর্ষপঞ্জির প্রথম দিন। এটি নতুন চন্দ্রবর্ষের সূচনা; দিনটিকে ঘিরে নির্দিষ্ট বিশেষ নামাজ, রোজা বা দোয়া সহিহ সূত্রে নির্ধারিত নয়।',
      quran:'আল্লাহর কাছে মাসের সংখ্যা বারো — সূরা আত-তাওবা ৯:৩৬।',
      hadith:'বছরের চারটি মাস সম্মানিত — সহিহ আল-বুখারি, ৪৬৬২; সহিহ মুসলিম, ১৬৭৯। তবে ১ মুহাররমের জন্য আলাদা ইবাদত নির্দিষ্ট করা হয়নি।',
      source:'কুরআন: আত-তাওবা ৯:৩৬। হাদিস: সহিহ আল-বুখারি ৪৬৬২; সহিহ মুসলিম ১৬৭৯।'
    },
    'আশুরা':{
      about:'১০ মুহাররমকে আশুরা বলা হয়। মূসা (আ.) ও বনী ইসরাঈলকে ফিরআউনের হাত থেকে মুক্তি দেওয়ার ঘটনার কৃতজ্ঞতায় রাসূল ﷺ এ দিনে রোজা রেখেছেন।',
      quran:'মূসা (আ.)-কে তাঁর সম্প্রদায়সহ সমুদ্র পার করানোর ঘটনা — সূরা আল-বাকারা ২:৫০; সূরা ইউনুস ১০:৯০–৯২। আয়াতগুলো ঘটনাটি বর্ণনা করে; আশুরার রোজার নির্দেশ হাদিসে এসেছে।',
      hadith:'আশুরার রোজায় আগের বছরের গুনাহ মোচনের আশা — সহিহ মুসলিম, ১১৬২। পরের বছর বেঁচে থাকলে ৯ তারিখেও রোজা রাখার ইচ্ছা রাসূল ﷺ প্রকাশ করেছিলেন — সহিহ মুসলিম, ১১৩৪।',
      source:'কুরআন: আল-বাকারা ২:৫০; ইউনুস ১০:৯০–৯২। হাদিস: সহিহ মুসলিম ১১৬২, ১১৩৪; সহিহ আল-বুখারি ২০০৪।'
    },
    'মিলাদুন্নবী ﷺ':{
      about:'এ দিনটি অনেক মুসলিম নবী মুহাম্মদ ﷺ-এর জন্মস্মরণে পালন করেন। তবে ১২ রবিউল আউয়াল জন্মতারিখ হিসেবে সর্বসম্মতভাবে প্রমাণিত নয়; ঐতিহাসিক মতভেদ রয়েছে। এ উপলক্ষে নির্দিষ্ট বার্ষিক উৎসব পালনের নির্দেশ কুরআন বা সহিহ হাদিসে নেই।',
      quran:'রাসূল ﷺ-কে সমগ্র জগতের জন্য রহমত হিসেবে পাঠানো হয়েছে — সূরা আল-আম্বিয়া ২১:১০৭।',
      hadith:'সোমবারের রোজা সম্পর্কে রাসূল ﷺ বলেছেন, এ দিনেই তিনি জন্মগ্রহণ করেছেন এবং তাঁর ওপর ওহি নাজিল হয়েছে — সহিহ মুসলিম, ১১৬২। হাদিসটি সোমবারের রোজার প্রসঙ্গে; বার্ষিক জন্মোৎসবের নির্দেশ নয়।',
      source:'কুরআন: আল-আম্বিয়া ২১:১০৭। হাদিস: সহিহ মুসলিম ১১৬২।'
    },
    'লাইলাতুল মেরাজ':{
      about:'ইসরা হলো মসজিদুল হারাম থেকে মসজিদুল আকসা পর্যন্ত রাতের সফর; মেরাজে ঊর্ধ্বলোকে আরোহণের বিষয়টি মুসলিম ঐতিহ্যে বর্ণিত। ২৭ রজব তারিখটি নির্ভরযোগ্য সহিহ দলিলে নির্দিষ্ট নয়।',
      quran:'রাতের সফরের উল্লেখ — সূরা আল-ইসরা ১৭:১।',
      hadith:'মেরাজের ঘটনায় পাঁচ ওয়াক্ত সালাত ফরজ হওয়ার বিবরণ — সহিহ আল-বুখারি, ৩৪৯; সহিহ মুসলিম, ১৬২।',
      source:'কুরআন: আল-ইসরা ১৭:১। হাদিস: সহিহ আল-বুখারি ৩৪৯; সহিহ মুসলিম ১৬২।'
    },
    'লাইলাতুল বরাত':{
      about:'১৫ শাবানের রাতকে অনেকে লাইলাতুল বরাত বলেন। এ রাতের বিশেষ ফজিলত সম্পর্কে কিছু বর্ণনা আছে, কিন্তু সেগুলোর গ্রহণযোগ্যতা ও এ রাতে নির্দিষ্ট ইবাদতের বিধান নিয়ে মুহাদ্দিস ও আলেমদের মধ্যে মতভেদ রয়েছে।',
      quran:'কুরআনে ১৫ শাবানের রাতকে লাইলাতুল বরাত নামে নির্দিষ্ট করা হয়নি। সূরা আদ-দুখান ৪৪:৩-কে এ রাতের সঙ্গে যুক্ত করার ব্যাখ্যা প্রচলিত, তবে বহু মুফাসসির আয়াতটিকে লাইলাতুল কদরের সঙ্গে সম্পর্কিত করেছেন।',
      hadith:'১৫ শাবানের রাতের বর্ণনা — সুনান ইবন মাজাহ, ১৩৯০; এ বর্ণনার সনদ ও গ্রহণযোগ্যতা নিয়ে আলেমদের মতভেদ রয়েছে। এ রাতে নির্দিষ্ট ১০০ রাকাত বা বিশেষ পদ্ধতির নামাজের সহিহ প্রমাণ নেই।',
      source:'কুরআন: আদ-দুখান ৪৪:৩ (ব্যাখ্যায় মতভেদ)। হাদিস: সুনান ইবন মাজাহ ১৩৯০ (গ্রেডিং বিষয়ে মতভেদ)।'
    },
    'রমজান শুরু':{
      about:'রমজান ইসলামের নবম মাস। এ মাসে প্রাপ্তবয়স্ক, সক্ষম মুসলিমদের ওপর রোজা ফরজ; কুরআন নাজিলের সূচনাও এ মাসের সঙ্গে সম্পর্কিত।',
      quran:'রমজান মাসেই কুরআন নাজিল করা হয়েছে এবং তোমাদের মধ্যে যে এ মাস পাবে সে যেন রোজা রাখে — সূরা আল-বাকারা ২:১৮৩–১৮৫।',
      hadith:'ঈমান ও সওয়াবের আশায় রমজানের রোজা রাখলে পূর্বের গুনাহ ক্ষমার আশা — সহিহ আল-বুখারি, ১৯০১; সহিহ মুসলিম, ৭৬০।',
      source:'কুরআন: আল-বাকারা ২:১৮৩–১৮৫। হাদিস: সহিহ আল-বুখারি ১৯০১; সহিহ মুসলিম ৭৬০।'
    },
    'লাইলাতুল কদর':{
      about:'লাইলাতুল কদর এমন এক মহিমান্বিত রাত, যা হাজার মাসের চেয়েও উত্তম। এটি রমজানের শেষ দশকে খুঁজতে বলা হয়েছে; ২৭তম রাতেই নিশ্চিত—এমন কথা বলা যায় না।',
      quran:'লাইলাতুল কদর হাজার মাসের চেয়ে উত্তম — সূরা আল-কদর ৯৭:১–৫।',
      hadith:'রমজানের শেষ দশকের বেজোড় রাতগুলোতে লাইলাতুল কদর খুঁজতে নির্দেশ — সহিহ আল-বুখারি, ২০১৭; সহিহ মুসলিম, ১১৬৯।',
      source:'কুরআন: আল-কদর ৯৭:১–৫। হাদিস: সহিহ আল-বুখারি ২০১৭; সহিহ মুসলিম ১১৬৯।'
    },
    'ঈদুল ফিতর':{
      about:'১ শাওয়াল হলো রমজানের রোজা শেষের ঈদুল ফিতর। এ দিন মুসলিমরা ঈদের সালাত আদায় করেন এবং আল্লাহর দেওয়া রোজা পালনের তাওফিকের জন্য কৃতজ্ঞতা প্রকাশ করেন।',
      quran:'রোজার নির্ধারিত দিন পূর্ণ করা এবং আল্লাহর মহিমা ঘোষণা করার নির্দেশ — সূরা আল-বাকারা ২:১৮৫।',
      hadith:'ঈদের সালাতে যাওয়ার আগে রাসূল ﷺ বিজোড় সংখ্যক খেজুর খেতেন — সহিহ আল-বুখারি, ৯৫৩। ফিতরা ঈদের সালাতের আগে আদায়ের নির্দেশ — সহিহ আল-বুখারি, ১৫০৩।',
      source:'কুরআন: আল-বাকারা ২:১৮৫। হাদিস: সহিহ আল-বুখারি ৯৫৩, ১৫০৩।'
    },
    'আরাফার দিন':{
      about:'৯ জিলহজ হজের গুরুত্বপূর্ণ দিন। হাজিরা আরাফার ময়দানে অবস্থান করেন। যারা হজে নেই, তাদের জন্য এ দিনের রোজার বিশেষ ফজিলত বর্ণিত হয়েছে।',
      quran:'হজের বিধান ও আরাফা থেকে ফিরে আল্লাহকে স্মরণের উল্লেখ — সূরা আল-বাকারা ২:১৯৮।',
      hadith:'আরাফার দিনের রোজা আগের ও পরের বছরের গুনাহ মোচনের কারণ হবে বলে আশা — সহিহ মুসলিম, ১১৬২।',
      source:'কুরআন: আল-বাকারা ২:১৯৮। হাদিস: সহিহ মুসলিম ১১৬২।'
    },
    'ঈদুল আজহা':{
      about:'১০ জিলহজ ঈদুল আজহা। এ দিন ঈদের সালাতের পর সামর্থ্যবান মুসলিমরা কুরবানি করেন; এটি ইবরাহিম (আ.)-এর আনুগত্য ও আল্লাহর সন্তুষ্টির জন্য ত্যাগের স্মারক।',
      quran:'কুরবানির পশুর রক্ত-মাংস নয়, আল্লাহর কাছে পৌঁছে তাকওয়া — সূরা আল-হজ ২২:৩৪–৩৭।',
      hadith:'ঈদের সালাতের আগে কুরবানি করলে তা যথাযথ কুরবানি হয় না; সালাতের পর করলে সুন্নাহ অনুযায়ী হয় — সহিহ আল-বুখারি, ৫৫৪৫।',
      source:'কুরআন: আল-হজ ২২:৩৪–৩৭। হাদিস: সহিহ আল-বুখারি ৫৫৪৫।'
    }
  };
  var EVENT_LABELS={
    'হিজরি নববর্ষ':['পরিচিতি','কুরআনের আলোকে','হাদিসের বর্ণনা'],
    'আশুরা':['আশুরার তাৎপর্য','কুরআনে ঘটনার উল্লেখ','রাসূল ﷺ-এর সুন্নাহ'],
    'মিলাদুন্নবী ﷺ':['দিনটির পরিচয়','কুরআনের দিকনির্দেশ','হাদিসে যা পাওয়া যায়'],
    'লাইলাতুল মেরাজ':['ইসরা ও মেরাজ','কুরআনের প্রমাণ','হাদিসের বিবরণ'],
    'লাইলাতুল বরাত':['রাতটির পরিচয়','কুরআনের ব্যাখ্যা','বর্ণিত হাদিস'],
    'রমজান শুরু':['রমজানের মাহাত্ম্য','কুরআনের নির্দেশ','নবী ﷺ-এর বাণী'],
    'লাইলাতুল কদর':['মহিমান্বিত রাত','কুরআনে লাইলাতুল কদর','হাদিসের নির্দেশনা'],
    'ঈদুল ফিতর':['ঈদের পরিচয়','কুরআনের নির্দেশনা','ঈদসংক্রান্ত হাদিস'],
    'আরাফার দিন':['আরাফার গুরুত্ব','কুরআনের উল্লেখ','রোজার ফজিলত'],
    'ঈদুল আজহা':['কুরবানির ঈদ','কুরআনের শিক্ষা','সুন্নাহর নির্দেশ']
  };
  var infoOverlay=null;
  function closeEventInfo(){ if(infoOverlay) infoOverlay.classList.remove('open'); }
  function ensureEventInfo(){
    if(infoOverlay) return infoOverlay;
    infoOverlay=document.createElement('div'); infoOverlay.className='hijri-info-overlay'; infoOverlay.setAttribute('role','presentation');
    infoOverlay.innerHTML='<section class="hijri-info-box" role="dialog" aria-modal="true" aria-labelledby="hijriInfoTitle"><button type="button" class="hijri-info-close" aria-label="বন্ধ করুন">×</button><div class="hijri-info-content"></div></section>';
    document.body.appendChild(infoOverlay);
    infoOverlay.addEventListener('click',function(e){ if(e.target===infoOverlay) closeEventInfo(); });
    infoOverlay.querySelector('.hijri-info-close').addEventListener('click',closeEventInfo);
    document.addEventListener('keydown',function(e){ if(e.key==='Escape' && infoOverlay.classList.contains('open')) closeEventInfo(); });
    return infoOverlay;
  }
  function openEventInfo(ev,date){
    var data=EVENT_INFO[ev.name]; if(!data) return;
    var ov=ensureEventInfo(), content=ov.querySelector('.hijri-info-content');
    content.innerHTML='';
    function section(label,value,cls){ var wrap=document.createElement('div'); wrap.className='hijri-info-section'; var b=document.createElement('b'); b.textContent=label; var p=document.createElement('p'); if(cls) p.className=cls; p.textContent=value; wrap.appendChild(b); wrap.appendChild(p); content.appendChild(wrap); }
    var title=document.createElement('div'); title.className='hijri-info-title'; title.id='hijriInfoTitle'; title.textContent=ev.name; content.appendChild(title);
    var dt=document.createElement('div'); dt.className='hijri-info-date'; dt.textContent=(date?fmtGreg(date)+' · ':'')+bnNum(ev.d)+' '+MONTHS_BN[ev.m-1]; content.appendChild(dt);
    var labels=EVENT_LABELS[ev.name]||['পরিচিতি','কুরআনের উল্লেখ','হাদিসের বর্ণনা'];
    section(labels[0],data.about);
    section(labels[1],data.quran);
    section(labels[2],data.hadith);
    section('তথ্যসূত্র',data.source,'hijri-info-source');
    ov.classList.add('open');
    var close=ov.querySelector('.hijri-info-close'); if(close) close.focus();
  }
  function nextEvent(){
    var best=null;
    EVENTS.forEach(function(ev){
      var f=findNextHijri(ev.m, ev.d);
      if(f && (!best || f.days<best.days)) best={ev:ev, date:f.date, days:f.days};
    });
    return best;
  }
  function buildHijriCard(){
    var h=hijriParts(new Date()); var ne=nextEvent();
    var box=document.createElement('div'); box.className='khatam-card';
    box.innerHTML='<div class="khatam-row"><b>{{i_hijri}} হিজরি ক্যালেন্ডার</b><span>আজ</span></div>'
      +'<div style="text-align:center;font-size:var(--qx-fs-xl);font-weight:700;color:var(--qx-main-color)">'+(h?hijriStr(new Date()):'—')+'</div>'
      +(ne?'<div class="khatam-row"><span>{{hourglass_top}} পরের ইভেন্ট: <b>'+ne.ev.name+'</b></span><span>'+(ne.days===0?'আজই!':bnNum(ne.days)+' দিন বাকি')+'</span></div>':'')
      +'<div class="khatam-row"><span style="color:var(--qx-main-color);font-weight:700">হিজরি ক্যালেন্ডার দেখো {{chevron_right}}</span><span>রমজান / ঈদ কবে?</span></div>';
    box.onclick=function(){ if(typeof setMode==='function') setMode('hijri'); };
    return box;
  }
  function renderHijri(){
    if(typeof showOther==='function') showOther('{{i_hijri}} হিজরি ক্যালেন্ডার');
    const appEl = document.getElementById('app');
    var h=hijriParts(new Date());
    if(!h){
      var unavailable=document.createElement('div'); unavailable.className='hijri-top';
      unavailable.textContent='এই ব্রাউজারে হিজরি ক্যালেন্ডার গণনা সমর্থিত নয়। আপডেটেড Chrome বা অন্য আধুনিক ব্রাউজারে চেষ্টা করুন।';
      appEl.appendChild(unavailable);
      return;
    }
    var top=document.createElement('div'); top.className='hijri-top';
    top.innerHTML='<small>আজ · '+fmtGreg(new Date())+'</small><div class="big">{{i_hijri}} '+hijriStr(new Date())+'</div>';
    appEl.appendChild(top);
    // Next event
    var ne=nextEvent();
    if(ne){
      var nx=document.createElement('div'); nx.className='hijri-event next hijri-upcoming';
      var C2=119.38, frac2=Math.min(ne.days,354)/354;
      var enNext = ne.date ? ne.date.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}) : '—';
      nx.innerHTML='<div class="he-side"><span class="he-ic">{{'+ne.ev.ic+'}}</span></div>'
        +'<div class="he-main"><b class="he-name">'+ne.ev.name+'</b><div class="trk-mini">'+ne.ev.desc+'</div><div class="he-date-en">'+enNext+'</div></div>'
        +'<div class="he-side"><div class="he-ring"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="he-track" cx="22" cy="22" r="19"/><circle class="he-arc" cx="22" cy="22" r="19" transform="translate(44,0) scale(-1,1) rotate(-90 22 22)" stroke-dasharray="'+C2+'" stroke-dashoffset="'+(C2*(1-frac2)).toFixed(2)+'"/></svg>'
        +'<span class="he-days">'+(ne.days===0?'আজই!':'<b>'+bnNum(ne.days)+'</b><small>দিন বাকি</small>')+'</span></div></div>';
      appEl.appendChild(nx);
    }
    // Month calendar
    var calHead=document.createElement('h3'); calHead.style.cssText='margin:14px 0 4px;color:var(--qx-main-color)'; calHead.textContent='{{i_hijri}} হিজরি মাস: '+MONTHS_BN[h.month-1]+' '+bnNum(h.year);
    appEl.appendChild(calHead);
    var cal=document.createElement('div'); cal.className='hijri-cal';
    var wd=['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'];
    wd.forEach(function(w){ var d=document.createElement('div'); d.className='trk-mini'; d.style.textAlign='center'; d.textContent=w; cal.appendChild(d); });
    // Find start of Hijri month
    var start=new Date(); start.setHours(0,0,0,0);
    for (let i=0;i<35;i++){ var hh=hijriParts(start); if(hh && hh.day===1) break; start.setDate(start.getDate()-1); }
    // Offset for weekday
    var offset=start.getDay();
    for (let k=0;k<offset;k++){ cal.appendChild(document.createElement('div')); }
    // Days of month (until next month starts, max 30)
    var cur=new Date(start);
    for (let dnum=1; dnum<=30; dnum++){
      var hh2=hijriParts(cur); if(!hh2 || hh2.month!==h.month || hh2.year!==h.year) break;
      var cell=document.createElement('div'); cell.className='hijri-day'+(hh2.day===h.day?' today':'');
      var evToday=EVENTS.filter(function(ev){ return ev.m===hh2.month && ev.d===hh2.day; });
      if(evToday.length) cell.classList.add('event');
      cell.innerHTML='<div class="hnum">'+bnNum(hh2.day)+'</div><div style="margin-top:2px">'+cur.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+'</div>'+(evToday.length?'<div style="font-size:9px;color:var(--qx-event)">● '+evToday[0].name+'</div>':'');
      (function(evList, date){ if(evList.length){ cell.setAttribute('role','button'); cell.setAttribute('tabindex','0'); cell.setAttribute('aria-label',evList[0].name+' সম্পর্কে জানুন'); cell.onclick=function(){ openEventInfo(evList[0],date); }; cell.onkeydown=function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openEventInfo(evList[0],date); } }; } })(evToday, new Date(cur));
      cal.appendChild(cell);
      cur.setDate(cur.getDate()+1);
    }
    appEl.appendChild(cal);
    var note=document.createElement('div'); note.className='note'; note.style.textAlign='center'; note.textContent='আরবি মাসের তারিখ চাঁদ দেখার উপর নির্ভরশীল — রমজান / ঈদের চূড়ান্ত তারিখের জন্য স্থানীয় ঘোষণা দেখো।';
    appEl.appendChild(note);
    // All events sorted
    var evHead=document.createElement('h3'); evHead.style.cssText='margin:14px 0 4px;color:var(--qx-main-color)'; evHead.textContent='{{event}} গুরুত্বপূর্ণ আগামী দিনগুলো';
    appEl.appendChild(evHead);
    var sorted=EVENTS.map(function(ev){ var f=findNextHijri(ev.m, ev.d); return {ev:ev, date:f?f.date:null, days:f?f.days:999}; }).sort(function(a,b){ return a.days-b.days; });
    sorted.forEach(function(it){
      var row=document.createElement('div'); row.className='hijri-event hijri-upcoming'+(it.days===0?' next':'');
      var C=119.38, frac=Math.min(it.days,354)/354;
      var enDate = it.date ? it.date.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}) : '—';
      row.innerHTML='<div class="he-side"><span class="he-ic">{{'+it.ev.ic+'}}</span></div>'
        +'<div class="he-main"><b class="he-name">'+it.ev.name+'</b><div class="trk-mini">'+it.ev.desc+'</div><div class="he-date-en">'+enDate+'</div></div>'
        +'<div class="he-side"><div class="he-ring"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="he-track" cx="22" cy="22" r="19"/><circle class="he-arc" cx="22" cy="22" r="19" transform="translate(44,0) scale(-1,1) rotate(-90 22 22)" stroke-dasharray="'+C+'" stroke-dashoffset="'+(C*(1-frac)).toFixed(2)+'"/></svg>'
        +'<span class="he-days">'+(it.days===0?'আজই!':'<b>'+bnNum(it.days)+'</b><small>দিন বাকি</small>')+'</span></div></div>';
      row.setAttribute('role','button'); row.setAttribute('tabindex','0'); row.setAttribute('aria-label',it.ev.name+' সম্পর্কে জানুন');
      row.onclick=function(){ openEventInfo(it.ev,it.date); };
      row.onkeydown=function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openEventInfo(it.ev,it.date); } };
      appEl.appendChild(row);
    });
    const mini = document.getElementById('gHijriMini'); if(mini) mini.textContent=h?hijriStr(new Date()).slice(0,12)+' {{chevron_right}}':'{{chevron_right}}';
  }
  window.renderHijri=renderHijri; window.buildHijriCard=buildHijriCard; window.quranixHijri={hijriStr:hijriStr, nextEvent:nextEvent};
})();
// [HIJRI-CALENDAR] end

/* [APP-FEATURES] end */
