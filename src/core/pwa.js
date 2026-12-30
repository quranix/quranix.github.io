// [APP-BADGE: plain dot on the installed app icon (no number)] start
/* Numberless dot on the installed app icon (navigator.setAppBadge() without an argument).
   - Only where the browser supports it (installed Chrome and Edge apps on Windows/macOS); otherwise nothing is shown.
   - Android has no such API; there the OS shows the icon dot itself, only when a notification exists.
   - No separate setting; it works automatically when the API is supported.
   - The dot appears when a prayer alert rings while the app is hidden or in the background, and clears when the user returns.
   - No permission is needed; nothing is stored or sent anywhere. */
window.qxAppBadge = (function(){
  const KEY = "quranix_badge_on";
  function supported(){ return typeof navigator.setAppBadge === "function"; }
  function enabled(){ return supported(); }
  function clear(){
    if (!supported() || typeof navigator.clearAppBadge !== "function") return;
    try { navigator.clearAppBadge().catch(function(){}); } catch(e){}
  }
  function show(){
    if (!enabled() || !supported()) return;
    try { navigator.setAppBadge().catch(function(){}); } catch(e){}
  }
  function setEnabled(value){
    lsSet(KEY, !!value);
    if (!value) clear();
  }
  document.addEventListener("visibilitychange", function(){ if (!document.hidden) clear(); });
  window.addEventListener("focus", clear);
  return { supported: supported, enabled: enabled, setEnabled: setEnabled, show: show, clear: clear };
})();

// [APP-BADGE: plain dot on the installed app icon (no number)] end
// [PWA-FILE-HANDLING: PDF, EPUB, audio, TXT and MD files opened with the installed app (launchQueue) or the file picker] start
/* With manifest.json file_handlers, "Open with -> Quranix" on a PDF, EPUB, TXT, MD or audio file on a computer
   delivers the file here. The file stays on the device; it is neither uploaded nor saved automatically.
   Without launchQueue (for example on a phone), window.qxPickDocFile() can pick and open a file.
   - Audio: opens in the standard player (does not auto-play; the user presses play).
   - PDF, TXT, MD: src/study/doqx.js is lazy-loaded first (window.QXDoc.open({file, handle, kind})).
     If doqx.js fails to load or is missing, the standard viewer is used: PDF in the browser's own viewer,
     TXT and MD as plain read-only text (HTML is not executed).
   - The file type is detected from the extension first; the MIME type is checked only when there is no extension.
   - The file handle is passed to doqx.js for a future Save; nothing is written here.
   - If several files arrive together, only the first is opened.
   - When the file is closed, the blob link is revoked. */
(function(){
  var QX_DOC_LOADER = { src: "src/study/doqx.js", promise: null };
  var QX_DOC_MAX_TEXT = 5 * 1024 * 1024;

  function fileKind(file){
    const name = String(file.name || "");
    const type = String(file.type || "").toLowerCase();
    if (/\.pdf$/i.test(name)) return "pdf";
    if (/\.epub$/i.test(name)) return "epub";
    if (/\.(mp3|m4a|aac|ogg|oga|wav|flac|weba)$/i.test(name)) return "audio";
    if (/\.txt$/i.test(name)) return "txt";
    if (/\.(md|markdown)$/i.test(name)) return "md";
    if (/\.[^.\/\\]+$/.test(name)) return "";
    if (type === "application/pdf") return "pdf";
    if (type === "application/epub+zip" || type === "application/epub" || type.indexOf("epub")>=0) return "epub";
    if (type.indexOf("audio/") === 0) return "audio";
    if (type === "text/plain") return "txt";
    if (type === "text/markdown") return "md";
    return "";
  }

  window.qxFileKind = fileKind;

  function toastMsg(text){ if (typeof showToast === "function") showToast(text); }

  function loadScriptOnce(src){
    return new Promise(function(resolve, reject){
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = function(){ resolve(); };
      script.onerror = function(){ script.remove(); reject(new Error("script load failed: " + src)); };
      document.head.appendChild(script);
    });
  }

  // doqx.js loads only once. If it fails, the next call can try again.
  window.qxLoadDocs = function(){
    if (window.QXDoc && typeof window.QXDoc.open === "function") return Promise.resolve(window.QXDoc);
    if (!QX_DOC_LOADER.promise) {
      QX_DOC_LOADER.promise = loadScriptOnce(QX_DOC_LOADER.src).then(function(){
        if (!window.QXDoc || typeof window.QXDoc.open !== "function") throw new Error("QXDoc missing after load");
        return window.QXDoc;
      }).catch(function(err){
        QX_DOC_LOADER.promise = null;
        throw err;
      });
    }
    return QX_DOC_LOADER.promise;
  };

  // Opened from outside (file manager): closing the reader goes back there, not to Home.
  function leaveToFileManager(){
    const cap = window.Capacitor;
    if (cap && typeof cap.isNativePlatform === "function" && cap.isNativePlatform()) {
      const app = cap.Plugins && cap.Plugins.App;
      if (app && typeof app.minimizeApp === "function") app.minimizeApp();
      return;
    }
    if (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) {
      try { window.close(); } catch(e){}
    }
  }

  window.qxLeaveToFileManager = leaveToFileManager;

  function watchExternalClose(overlay){
    if (!overlay) return;
    const watcher = new MutationObserver(function(){
      if (overlay.isConnected) return;
      watcher.disconnect();
      // A newer reader may have replaced this one; leave only when none is open.
      setTimeout(function(){
        if (window.qxStayInApp || document.querySelector(".qx-doc-overlay,[data-qx-external-viewer]")) return;
        leaveToFileManager();
      }, 150);
    });
    watcher.observe(document.body, { childList: true });
  }

  function openFileViewer(file, kind, external){
    const isBlob = kind === "pdf" || kind === "audio";
    const url = isBlob ? URL.createObjectURL(file) : "";
    const overlay = mk("div", "modal-overlay");
    const content = mk("div", "modal-content");
    content.setAttribute("role", "dialog");
    content.setAttribute("aria-modal", "true");
    content.tabIndex = -1;
    if (kind !== "audio") content.style.cssText = "width:min(960px,96vw);max-width:96vw";

    const fallbackNames = { pdf: "PDF ফাইল", audio: "অডিও ফাইল", txt: "টেক্সট ফাইল", md: "Markdown ফাইল" };
    const header = mk("div", "modal-header");
    const title = mk("h3", "", file.name || fallbackNames[kind]);
    header.appendChild(title);
    const close = mk("button", "close-btn", "{{close}}");
    close.type = "button";
    close.setAttribute("aria-label", "বন্ধ করুন");
    close.onclick = function(){ overlay.remove(); };
    header.appendChild(close);
    content.appendChild(header);

    if (kind === "pdf") {
      const frame = document.createElement("iframe");
      frame.src = url;
      frame.title = file.name || fallbackNames.pdf;
      frame.style.cssText = "width:100%;height:72vh;border:0;border-radius:8px";
      content.appendChild(frame);
    } else if (kind === "audio") {
      const audio = document.createElement("audio");
      audio.src = url;
      audio.controls = true;
      audio.preload = "metadata";
      audio.style.cssText = "width:100%;margin-top:8px";
      content.appendChild(audio);
      const keepAudio = document.createElement("button");
      keepAudio.type = "button";
      keepAudio.className = "qx-btn";
      keepAudio.textContent = "লাইব্রেরিতে রাখুন";
      keepAudio.style.cssText = "margin-top:12px";
      keepAudio.onclick = function(){
        if (typeof window.qxLibraryAddFile !== "function") {
          toastMsg("লাইব্রেরি এখনো প্রস্তুত নয়।");
          return;
        }
        keepAudio.disabled = true;
        Promise.resolve(window.qxLibraryAddFile(file, "audio")).then(function(){
          keepAudio.textContent = "লাইব্রেরিতে রাখা হয়েছে";
        }).catch(function(){
          keepAudio.disabled = false;
          toastMsg("লাইব্রেরিতে রাখা যায়নি।");
        });
      };
      content.appendChild(keepAudio);
    } else {
      // TXT and MD: plain read-only text (textContent), never executed as HTML.
      const pre = document.createElement("pre");
      pre.style.cssText = "white-space:pre-wrap;word-break:break-word;max-height:72vh;overflow:auto;margin:8px 0 0;font:inherit";
      if (file.size > QX_DOC_MAX_TEXT) {
        pre.textContent = "ফাইলটি অনেক বড় (৫ MB-এর বেশি), তাই দেখানো যাচ্ছে না।";
      } else {
        pre.textContent = "লোড হচ্ছে…";
        file.text().then(function(text){ pre.textContent = text; }).catch(function(){ pre.textContent = "ফাইলটি পড়া যায়নি।"; });
      }
      content.appendChild(pre);
    }

    overlay.appendChild(content);
    overlay.onclick = function(e){ if (e.target === overlay) overlay.remove(); };
    document.body.appendChild(overlay);

    // When the file closes (button, outside tap or Back), the blob link is revoked to free memory.
    const watcher = new MutationObserver(function(){
      if (!overlay.isConnected) { if (url) URL.revokeObjectURL(url); watcher.disconnect(); }
    });
    watcher.observe(document.body, { childList: true });
    if (external) {
      overlay.setAttribute("data-qx-external-viewer", "1");
      watchExternalClose(overlay);
    }
    content.focus();
  }

  // Detects the file type and routes it to the right viewer. Returns true if opened, false if unsupported.
  function openDocFile(file, handle, extra){
    const kind = fileKind(file);
    const external = !!(extra && extra.external);
    if (!kind) {
      toastMsg("এই ধরনের ফাইল খোলা যাবে না। সমর্থিত: PDF, EPUB, TXT, MD ও অডিও।");
      return Promise.resolve(false);
    }
    if (kind === "audio") { openFileViewer(file, kind, external); return Promise.resolve(true); }
    if (kind === "epub" && typeof window.qxOpenEpubFile === "function") {
      window.qxOpenEpubFile(file);
      return Promise.resolve(true);
    }
    return window.qxLoadDocs().then(function(doc){
      return doc.open({ file: file, handle: handle || null, kind: kind, library: (extra && extra.library) || null });
    }).then(function(){
      if (external) watchExternalClose(document.querySelector(".qx-doc-overlay"));
      return true;
    }).catch(function(err){
      console.warn("Quranix doqx.js unavailable, using basic viewer:", err);
      if (kind === "epub") {
        toastMsg("EPUB খোলা গেল না: ডক ভিউয়ার লোড হয়নি।");
        return false;
      }
      openFileViewer(file, kind, external);
      return true;
    });
  }
  window.qxOpenDocFile = openDocFile;

  window.addEventListener("qxNativeFileOpen", function(event){
    let payload = event && event.detail;
    if (typeof payload === "string") {
      try { payload = JSON.parse(payload); } catch(e){ payload = null; }
    }
    if (!payload || typeof payload.uri !== "string") return;
    const cap = window.Capacitor;
    if (!cap || typeof cap.convertFileSrc !== "function") {
      toastMsg("শেয়ার করা ফাইলটি খোলা যায়নি।");
      return;
    }
    fetch(cap.convertFileSrc(payload.uri)).then(function(response){
      if (!response.ok) throw new Error("ফাইল পড়া যায়নি");
      return response.blob();
    }).then(function(blob){
      const file = new File([blob], payload.name || "shared-file", {
        type: payload.type || blob.type || "application/octet-stream",
        lastModified: Date.now()
      });
      const isBackup = /\.json$/i.test(file.name) ||
        /^(application\/json|text\/json)$/i.test(file.type);
      if (isBackup) {
        if (typeof window.importUserBackup !== "function" || typeof window.qxShowConfirm !== "function") {
          toastMsg("ব্যাকআপ ফাইলটি পাওয়া গেছে, কিন্তু Restore dialog প্রস্তুত নয়। অ্যাপের Backup থেকে Restore ব্যবহার করুন।");
          return false;
        }
        window.qxShowConfirm(
          "এই JSON ফাইলটি Quranix backup হিসেবে যাচাই করে Restore করা হবে। ব্যাকআপে থাকা সংশ্লিষ্ট ডেটা বর্তমান ডেটার জায়গায় বসতে পারে। Restore-এর আগে বর্তমান ডেটার আলাদা Backup রাখুন।",
          function(){ window.importUserBackup(file); },
          null,
          { title:"ব্যাকআপ Restore করবেন?", okLabel:"Restore", danger:true }
        );
        return true;
      }
      return window.qxOpenDocFile(file, null, { external: true });
    }).catch(function(error){
      console.warn("Quranix Android file open failed", error);
      toastMsg("শেয়ার করা ফাইলটি খোলা যায়নি।");
    });
  });
  window.qxNativeFileOpenReady = true;

  function pickWithInput(){
    return new Promise(function(resolve){
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".pdf,.epub,.txt,.md,.markdown,.mp3,.m4a,.aac,.ogg,.oga,.wav,.flac,.weba,audio/*";
      input.style.display = "none";
      function done(){ input.remove(); }
      input.addEventListener("change", function(){
        const file = input.files && input.files[0];
        done();
        if (!file) { resolve(false); return; }
        window.qxOpenDocFile(file, null).then(resolve);
      });
      input.addEventListener("cancel", function(){ done(); resolve(false); });
      document.body.appendChild(input);
      input.click();
    });
  }

  // File pick on user action. When a handle is available (Chromium) it is later used for Save.
  window.qxPickDocFile = function(){
    if (typeof window.showOpenFilePicker !== "function") return pickWithInput();
    return window.showOpenFilePicker({
      multiple: false,
      types: [{
        description: "ডকুমেন্ট ও অডিও",
        accept: {
          "application/pdf": [".pdf"],
          "application/epub+zip": [".epub"],
          "text/plain": [".txt"],
          "text/markdown": [".md", ".markdown"],
          "audio/*": [".mp3", ".m4a", ".aac", ".ogg", ".oga", ".wav", ".flac", ".weba"]
        }
      }]
    }).then(function(handles){
      const handle = handles[0];
      return handle.getFile().then(function(file){ return window.qxOpenDocFile(file, handle); });
    }).catch(function(err){
      if (err && err.name === "AbortError") return false;
      console.warn("Quranix file picker failed, using input fallback:", err);
      return pickWithInput();
    });
  };

  if ("launchQueue" in window && typeof window.launchQueue.setConsumer === "function") {
    window.launchQueue.setConsumer(async function(launchParams){
      if (!launchParams || !launchParams.files || !launchParams.files.length) return;
      try {
        const handle = launchParams.files[0];
        const file = await handle.getFile();
        const opened = await window.qxOpenDocFile(file, handle, { external: true });
        if (opened && launchParams.files.length > 1) toastMsg("একাধিক ফাইল থেকে শুধু প্রথমটি খোলা হয়েছে।");
      } catch(e){
        console.error("Quranix file handling failed:", e);
        toastMsg("ফাইলটি খোলা যায়নি।");
      }
    });
  }
})();
// [PWA-FILE-HANDLING: PDF, audio, TXT and MD files opened with the installed app (launchQueue) or the file picker] end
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

  var appUpdateState = { manifest:null, available:false, registration:null, currentVersion:'', targetVersion:'', targetVersionCode:0, error:'', androidAppInfo:null, revisionUpdateInProgress:false };
  function appVersion(){ return appUpdateState.currentVersion || ''; }
  function readWorkerVersion(worker){
    if (!worker) return Promise.resolve('');
    return new Promise(function(resolve){
      var channel = new MessageChannel();
      var timer = setTimeout(function(){ channel.port1.close(); resolve(''); }, 2500);
      channel.port1.onmessage = function(event){ clearTimeout(timer); channel.port1.close(); resolve(event.data && event.data.version ? String(event.data.version).replace(/^v/,'') : ''); };
      try { worker.postMessage({type:'QX_GET_VERSION'}, [channel.port2]); } catch(error){ clearTimeout(timer); channel.port1.close(); resolve(''); }
    });
  }
  async function fetchPublishedVersion(){
    var url = qxIsNativeAndroidApp() ? 'https://raw.githubusercontent.com/quranix/quranix.github.io/main/sw.js' : './sw.js';
    var response = await fetch(url,{cache:'no-store'}); if(!response.ok) throw new Error('sw.js থেকে version পাওয়া যায়নি।');
    var source = await response.text(); var match = source.match(/const\s+CACHE\s*=\s*["']quranix-v(\d+\.\d+\.\d+)(?:-r\d+)?["']/);
    if(!match) throw new Error('sw.js থেকে version পড়া যায়নি।');
    var versionParts=match[1].split('.').map(Number); return {version:match[1],versionCode:versionParts[0]*1000000+versionParts[1]*1000+versionParts[2]};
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
    // Browser/PWA show the side button only while an update is pending.
    var side = document.getElementById('navUpdate');
    if (side) side.style.display = qxIsNativeAndroidApp() || appUpdateState.available ? '' : 'none';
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
    if (updateMenuItem) updateMenuItem.hidden = !(qxIsNativeAndroidApp() || appUpdateState.available);
    var side = document.getElementById('navUpdate');
    if (side) {
      var label = appUpdateState.available ? 'আপডেট আছে' : 'অ্যাপ আপডেট';
      side.classList.toggle('qx-has-update', !!appUpdateState.available);
      side.lastElementChild.textContent = label;
      side.setAttribute('aria-label', label);
      // Installed version tag, drawn by CSS on the wide sidebar
      if (appVersion()) side.dataset.version = 'v' + appVersion();
      side.title = appVersion() ? label + ' (v' + appVersion() + ')' : label;
    }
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

  function qxCanRegisterServiceWorker(){
    return true;
  }

  function qxUpdateAllowed(bytes){
    return window.qxNetworkAllowed ? window.qxNetworkAllowed({ bytes: bytes }) : Promise.resolve(false);
  }

  async function checkAppUpdate(registration){
    try {
      var nativeAndroid=qxIsNativeAndroidApp();
      var manifestUrl=nativeAndroid?'https://raw.githubusercontent.com/quranix/quranix.github.io/main/update.json':'./update.json';
      var results=await Promise.all([fetch(manifestUrl,{cache:'no-store'}),fetchPublishedVersion()]);
      if(!results[0].ok) throw new Error('আপডেটের file list পাওয়া যায়নি (HTTP '+results[0].status+')');
      var manifest=await results[0].json(); validateUpdateManifest(manifest);
      var published=results[1];
      appUpdateState.manifest=manifest; appUpdateState.registration=registration||appUpdateState.registration;
      appUpdateState.targetVersion=published.version; appUpdateState.targetVersionCode=published.versionCode;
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
        appUpdateState.currentVersion=await readWorkerVersion(registration&&registration.active);
        // Browser/PWA update themselves, subject to the network rule. No forced reload.
        // The Update button appears only when the automatic update is stuck.
        var behind=!!(appUpdateState.currentVersion &&
          compareVersions(appUpdateState.currentVersion,published.version)<0);
        if(behind && registration && !registration.waiting && !registration.installing){
          try{ await registration.update(); }catch(error){}
        }
        var installing=registration&&registration.installing;
        var waitingWorker=registration&&(registration.waiting||
          (installing&&installing.state==='installed'));
        appUpdateState.available=behind && !waitingWorker && !installing;
        // Declined once: keep the Update button and do not ask again this session.
        var declinedKey='qx_update_declined_'+published.version, declined=false;
        try{ declined=!!sessionStorage.getItem(declinedKey); }catch(error){}
        if(waitingWorker && declined) appUpdateState.available=true;
        if(waitingWorker && !declined && appUpdateState.currentVersion &&
            !appUpdateState.revisionUpdateInProgress){
          appUpdateState.revisionUpdateInProgress=true;
          qxUpdateAllowed(updateBytes(manifest)).then(function(ok){
            // Declined or waiting for Wi-Fi: show the Update button.
            if(!ok){
              try{ sessionStorage.setItem(declinedKey,'1'); }catch(error){}
              appUpdateState.available=true; setAppUpdateMenu(); return;
            }
            return applyAppUpdate(registration,manifest,true).then(function(){
              appUpdateState.available=false; setAppUpdateMenu();
              if(typeof window.showToast==='function') window.showToast('আপডেট হয়েছে। অ্যাপ আবার খুললে দেখা যাবে।');
            });
          }).catch(function(error){
            console.warn('Quranix auto update failed',error);
            appUpdateState.available=true; setAppUpdateMenu();
          }).finally(function(){
            appUpdateState.revisionUpdateInProgress=false;
          });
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

  // Early Access: a hidden card, opened by tapping the version line 7 times.
  var QX_DEV_KEY = 'qxDevCard';
  var QX_EARLY_BACKUP = 'quranix-backup-early';
  var qxVersionTaps = 0, qxLastTap = 0;

  function qxEarlySupported(){
    return !qxIsNativeAndroidApp() && 'serviceWorker' in navigator && !!window.caches && location.protocol !== 'file:';
  }
  function qxDevOpen(){ try { return localStorage.getItem(QX_DEV_KEY) === '1'; } catch(error) { return false; } }
  function qxSetDevOpen(open){ try { localStorage.setItem(QX_DEV_KEY, open ? '1' : '0'); } catch(error) {} }

  // cloud-sync.js reads this flag and pauses Drive uploads.
  function qxSetEarlyFlag(on){ try { localStorage.setItem('qxEarlyOn', on ? '1' : '0'); } catch(error) {} }

  async function qxEarlyMessage(type, on, onProgress){
    var registration = await window.qxEnsureServiceWorkerRegistration();
    var worker = navigator.serviceWorker.controller || (registration && registration.active);
    if (!worker) throw new Error('অ্যাপ একবার বন্ধ করে আবার খুলুন।');
    return new Promise(function(resolve, reject){
      var channel = new MessageChannel();
      var timer;
      // The limit counts silence only; every progress message restarts it.
      function arm(){
        clearTimeout(timer);
        timer = setTimeout(function(){ reject(new Error('সাড়া পাওয়া যায়নি। নেট দেখুন বা আগে অ্যাপ আপডেট করুন।')); }, 60000);
      }
      arm();
      channel.port1.onmessage = function(event){
        if (event.data && event.data.type === 'progress') {
          arm();
          if (onProgress) onProgress(event.data.percent);
          return;
        }
        clearTimeout(timer);
        if (event.data && event.data.ok) { qxSetEarlyFlag(event.data.on); resolve(event.data); }
        else reject(new Error((event.data && event.data.error) || 'Early Access কাজ করেনি।'));
      };
      worker.postMessage({ type: type, on: on }, [channel.port2]);
    });
  }

  // Kept outside the early caches so that turning Early Access off keeps it.
  async function qxSaveEarlyBackup(){
    if (typeof window.qxGetBackupJson !== 'function') throw new Error('Backup তৈরি করা যায়নি, তাই চালু করা হয়নি।');
    var cache = await caches.open(QX_EARLY_BACKUP);
    var last = await cache.match('./__early_backup__');
    var data = window.qxGetBackupJson();
    // Keep the two latest copies, so turning on again cannot erase the only good one.
    if (last) await cache.put('./__early_backup_old__', last);
    await cache.put('./__early_backup__', new Response(data));
  }

  async function qxDownloadEarlyBackup(){
    var cache = await caches.open(QX_EARLY_BACKUP);
    var copies = [['./__early_backup__', 'quranix-before-early.json'], ['./__early_backup_old__', 'quranix-before-early-old.json']];
    for (const [key, name] of copies) {
      const saved = await cache.match(key);
      if (!saved) continue;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(await saved.blob());
      link.download = name;
      link.click();
      setTimeout(function(){ URL.revokeObjectURL(link.href); }, 1000);
    }
  }

  function qxRenderDevCard(){
    var host = document.querySelector('#gridPopupBox .qx-app-update');
    if (!host || !qxEarlySupported() || !qxDevOpen()) return;
    var card = document.createElement('div');
    card.className = 'qx-app-update-summary qx-dev-card';
    card.innerHTML = '<b>Developer</b><span class="qx-dev-running">চলছে: v' + appVersion() + ' · Stable</span>'
      + '<label class="qx-dev-row"><b>Early Access</b><input type="checkbox" role="switch" class="qx-dev-switch"></label>'
      + '<p class="qx-app-update-status" aria-live="polite">পরীক্ষামূলক সংস্করণ। বাগ থাকতে পারে।</p>'
      + '<div class="qx-app-update-actions"><button type="button" class="qx-app-update-later qx-dev-backup" hidden>Backup নামান</button>'
      + '<button type="button" class="qx-app-update-later qx-dev-hide">লুকাও</button></div>';
    host.appendChild(card);
    var running = card.querySelector('.qx-dev-running');
    var toggle = card.querySelector('.qx-dev-switch');
    var note = card.querySelector('.qx-app-update-status');
    var backup = card.querySelector('.qx-dev-backup');

    function show(state){
      toggle.checked = !!state.on;
      running.textContent = 'চলছে: v' + (state.version || appVersion()) + (state.version ? ' · Early' : ' · Stable');
      if (state.broken) note.textContent = 'Early সংস্করণ ঠিকমতো খোলেনি, তাই Stable চলছে।';
      else if (state.pending) note.textContent = 'v' + state.pending + ' তৈরি · পরের বার খুললে চালু হবে।';
      else if (state.on) note.textContent = 'চালুর আগে আপনার ডেটার backup রাখা হয়েছে।';
    }
    caches.has(QX_EARLY_BACKUP).then(function(has){ backup.hidden = !has; });
    qxEarlyMessage('QX_EARLY_STATUS').then(show).catch(function(error){ note.textContent = error.message; });

    toggle.addEventListener('change', async function(){
      var on = toggle.checked;
      toggle.disabled = true;
      note.textContent = on ? 'Backup নিয়ে early ফাইল নামানো হচ্ছে…' : 'Stable-এ ফেরা হচ্ছে…';
      try {
        if (on) { await qxSaveEarlyBackup(); backup.hidden = false; }
        if (on) qxSetEarlyFlag(true);
        var state = await qxEarlyMessage('QX_EARLY_SET', on, function(percent){ note.textContent = 'early ফাইল নামানো হচ্ছে · ' + percent + '%'; });
        if (!on) { location.reload(); return; }
        show(state);
        if (!state.pending && !state.version) note.textContent = 'নতুন early সংস্করণ এখনো নেই।';
      } catch(error) {
        note.textContent = error.message;
        qxEarlyMessage('QX_EARLY_STATUS').then(function(state){ toggle.checked = !!state.on; }).catch(function(){ toggle.checked = !on; });
      }
      toggle.disabled = false;
    });
    backup.addEventListener('click', qxDownloadEarlyBackup);
    card.querySelector('.qx-dev-hide').addEventListener('click', function(){ qxSetDevOpen(false); card.remove(); });
  }

  function qxCountVersionTap(){
    var now = Date.now();
    qxVersionTaps = now - qxLastTap < 2000 ? qxVersionTaps + 1 : 1;
    qxLastTap = now;
    if (qxVersionTaps >= 7 && qxEarlySupported() && !qxDevOpen()) { qxSetDevOpen(true); qxRenderDevCard(); }
  }

  // Tells the worker that this page started, then looks for a newer early build.
  if (qxEarlySupported()) {
    window.addEventListener('load', function(){
      setTimeout(function(){
        var controller = navigator.serviceWorker.controller;
        if (!controller) return;
        if (typeof window.qxGetBackupJson === 'function') controller.postMessage({ type: 'QX_EARLY_BOOT_OK' });
        controller.postMessage({ type: 'QX_EARLY_CHECK' });
      }, 1000);
    });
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
      + '<span id="qxAppUpdateVersion"></span>'
      + '<button type="button" class="qx-app-update-later qx-app-update-check" id="qxAppUpdateCheck">খুঁজুন</button></div>'
      + '<p class="qx-app-update-status" id="qxAppUpdateStatus" aria-live="polite"></p>'
      + '<div class="qx-app-update-actions qx-app-update-main-actions"' + (available ? '' : ' hidden') + '>'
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
    if (versionLabel) versionLabel.addEventListener('click', qxCountVersionTap);
    qxRenderDevCard();
    var button = document.getElementById('qxAppUpdateNow');
    if (button) button.addEventListener('click', installAppUpdate);
    var checkButton = document.getElementById('qxAppUpdateCheck');
    if (checkButton) checkButton.addEventListener('click', async function(){
      checkButton.disabled = true;
      checkButton.textContent = 'খোঁজা…';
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
        // No new worker found: the new one may already be active (app was closed before Update).
        registration.update().then(function(){
          if (!registration.installing && !registration.waiting) finish(registration.active);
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

  /* Sends the file list to the waiting worker and reloads when the new version activates; throws an error on failure */
  async function applyAppUpdate(registration, manifest, silent){
    var worker = await waitForWaitingWorker(registration);
    if (!worker) throw new Error('আপডেট প্রস্তুত হয়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।');
    var files = updateFiles(manifest).map(function(file){
      if (typeof file === 'string') return { url: file, bytes: 0 };
      return file && typeof file.url === 'string' ? { url: file.url, bytes: Math.max(0, Number(file.bytes) || 0) } : null;
    }).filter(function(file){ return !!file && file.url.length > 0; });
    if (!files.length) throw new Error('আপডেটের ফাইল তালিকা খালি।');

    var controllerChanged = worker.state === 'activated' ? Promise.resolve() : new Promise(function(resolve){
      navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true });
    });
    var channel = new MessageChannel();
    var result = await new Promise(function(resolve, reject){
      var timer = setTimeout(function(){ channel.port1.close(); reject(new Error('আপডেটের উত্তর পাওয়া যায়নি।')); }, 120000);
      channel.port1.onmessage = function(event){
        var data = event.data || {};
        if (data.type === 'progress') {
          renderAppUpdateProgress(document.getElementById('qxAppUpdateNow'), data.loaded, data.totalBytes);
          var progressStatus = document.getElementById('qxAppUpdateStatus');
          if (progressStatus) {
            var fileLabel = data.fileIndex && data.fileCount ? ' · ফাইল ' + data.fileIndex + '/' + data.fileCount : '';
            progressStatus.textContent = fileLabel ? 'ডাউনলোড হচ্ছে' + fileLabel : 'ফাইল ডাউনলোড হচ্ছে…';
          }
          return;
        }
        clearTimeout(timer);
        channel.port1.close();
        resolve(data);
      };
      try {
        worker.postMessage({ type: 'QX_INSTALL_UPDATE', files: files, totalBytes: updateBytes(manifest) }, [channel.port2]);
      } catch(error) {
        clearTimeout(timer);
        channel.port1.close();
        reject(error);
      }
    });
    if (!result.ok) throw new Error(result.error || 'আপডেট সম্পন্ন হয়নি। পুরোনো সংস্করণ অক্ষত আছে।');
    var status = document.getElementById('qxAppUpdateStatus');
    if (status) status.textContent = 'আপডেট সম্পন্ন। অ্যাপ চালু হচ্ছে...';
    await Promise.race([controllerChanged, new Promise(function(resolve){ setTimeout(resolve, 10000); })]);
    if (!silent) window.location.reload();
  }

  async function installAppUpdate(){
    var button = document.getElementById('qxAppUpdateNow');
    var status = document.getElementById('qxAppUpdateStatus');
    var manifest = appUpdateState.manifest;
    if (!button || !manifest || !appUpdateState.available) return;
    var bytes = qxIsNativeAndroidApp() ? Number(((manifest.platforms || {}).android || {}).size_bytes) || 0 : updateBytes(manifest);
    if (!(await qxUpdateAllowed(bytes))) {
      if (status) status.textContent = 'নেটওয়ার্ক অনুমতি না থাকায় আপডেট শুরু হয়নি।';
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
    renderAppUpdateProgress(button, 0, 0);
    if (status) status.textContent = 'ফাইলগুলো ডাউনলোড ও যাচাই করা হচ্ছে।';
    try {
      var registration = appUpdateState.registration;
      if (!registration && navigator.serviceWorker) {
        registration = await navigator.serviceWorker.getRegistration();
      }
      if (!registration) throw new Error('এই ব্রাউজারে অ্যাপ আপডেট সমর্থিত নয়।');
      await applyAppUpdate(registration, manifest);
    } catch(error) {
      if (status) status.textContent = error && error.message ? error.message : 'আপডেট করা যায়নি।';
      button.disabled = false;
      button.style.setProperty('--qx-update-progress', '0%');
      button.innerHTML = '<span class="qx-app-update-button-content">আবার চেষ্টা করুন</span>';
      button.removeAttribute('aria-label');
    }
  }


  window.qxCheckAppUpdate = checkAppUpdate;
  window.qxOpenAppUpdate = openAppUpdatePopup;
  var sideUpdate = document.getElementById('navUpdate');
  if (sideUpdate) sideUpdate.addEventListener('click', openAppUpdatePopup);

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

  // Checking sw.js is tiny; files download only through the network rule.
  if (!qxIsNativeAndroidApp() && 'serviceWorker' in navigator && window.isSecureContext && location.protocol !== 'file:') {
    window.addEventListener('load', function(){
      navigator.serviceWorker.getRegistration().then(function(existing){
        return existing || navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
      }).then(function(registration){
        appUpdateState.registration = registration;
        checkAppUpdate(registration);
        if (registration) registration.update().catch(function(){});
        if (!registration) return;
        registration.addEventListener('updatefound', function(){
          var installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', function(){
            if ((installing.state === 'installed' || installing.state === 'redundant') && navigator.serviceWorker.controller) {
              checkAppUpdate(registration);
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