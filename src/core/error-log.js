/* Local error log: keeps the last few JS errors on this device and exports them as a text file on request. */
(function () {
  "use strict";
  var KEY = "qx_error_log_v1";
  var MAX_ENTRIES = 40;

  function clip(s, n) { s = String(s == null ? "" : s); return s.length > n ? s.slice(0, n) + "…" : s; }
  // Drop query/hash so no tokens or personal data end up in the log.
  function cleanUrl(u) { return clip(String(u || "").split("#")[0].split("?")[0], 160); }
  function read() {
    try { var a = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function write(list) { try { localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX_ENTRIES))); } catch (e) {} }

  function add(kind, message, where, stack) {
    var list = read();
    var msg = clip(message, 300);
    var last = list[list.length - 1];
    if (last && last.m === msg && last.w === where) { last.n = (last.n || 1) + 1; last.t = Date.now(); write(list); return; }
    list.push({ t: Date.now(), k: kind, m: msg, w: where, s: clip(stack, 600), n: 1 });
    write(list);
  }

  window.addEventListener("error", function (e) {
    if (!e || (!e.message && !e.error)) return; // resource load errors carry no message
    add("error", e.message || (e.error && e.error.message), cleanUrl(e.filename) + ":" + (e.lineno || 0) + ":" + (e.colno || 0), e.error && e.error.stack);
  });
  window.addEventListener("unhandledrejection", function (e) {
    var r = e && e.reason;
    add("promise", (r && r.message) || r, "", r && r.stack);
  });

  async function appVersion() {
    try {
      var keys = await caches.keys();
      var k = keys.filter(function (x) { return /^quranix-v\d/.test(x); }).sort().pop();
      return k ? k.replace("quranix-", "") : "unknown";
    } catch (e) { return "unknown"; }
  }

  async function buildReport() {
    var cap = window.Capacitor, native = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
    var head = [
      "Quranix error log",
      "App: " + (await appVersion()) + (native ? " (Android app)" : " (web/PWA)"),
      "Device: " + clip(navigator.userAgent, 220),
      "Online: " + navigator.onLine,
      "Created: " + new Date().toISOString(),
      ""
    ];
    var body = read().map(function (x) {
      return [new Date(x.t).toISOString() + " [" + x.k + "]" + (x.n > 1 ? " x" + x.n : ""), x.m, x.w, x.s].filter(Boolean).join("\n");
    });
    return head.join("\n") + "\n" + (body.length ? body : ["(no errors recorded)"]).join("\n\n");
  }

  // Opens the share sheet once for a saved log. Cancel or no support: nothing else happens.
  async function shareNative(P, name, text) {
    var saved = await P.Filesystem.writeFile({ path: name, data: text, directory: "CACHE", encoding: "utf8" });
    await P.Share.share({ title: name, files: [saved.uri], dialogTitle: "Quranix error log" });
  }

  async function shareWeb(name, text) {
    try {
      var file = new File([text], name, { type: "text/plain" });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ title: name, files: [file] });
      }
    } catch (e) {}
  }

  async function writeLog() {
    var text = await buildReport();
    var stamp = new Date().toISOString().slice(0, 19).replace("T", "_").replace(/:/g, "-");
    var name = "quranix-error-log-" + stamp + ".txt";
    var P = window.Capacitor && window.Capacitor.Plugins;
    var canShareNative = !!(P && P.Filesystem && P.Share);
    if (typeof window.qxSaveToDownloads === "function" && await window.qxSaveToDownloads(name, "text/plain", text, false)) {
      if (canShareNative) { try { await shareNative(P, name, text); } catch (e) {} }
      return "saved";
    }
    if (canShareNative) {
      try { await shareNative(P, name, text); return "shared"; }
      catch (e) { if (/cancel/i.test(String((e && e.message) || e))) return "cancelled"; }
    }
    var url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    var a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { try { document.body.removeChild(a); } catch (e) {} URL.revokeObjectURL(url); }, 800);
    await shareWeb(name, text);
    return "downloaded";
  }

  // Only one export runs at a time; a call made meanwhile does nothing.
  var exporting = false;
  async function exportLog() {
    if (exporting) return "busy";
    exporting = true;
    try { return await writeLog(); }
    finally { exporting = false; }
  }

  window.qxErrorLog = {
    count: function () { return read().length; },
    clear: function () { try { localStorage.removeItem(KEY); } catch (e) {} },
    buildReport: buildReport,
    record: function (error, kind, where) {
      var message = error && error.message ? error.message : error;
      add(kind || "error", message, where || "", error && error.stack);
    },
    export: exportLog
  };
})();
