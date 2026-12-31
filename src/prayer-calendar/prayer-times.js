// [PRAYER-CALC: methods, cities, times, adhan, alerts] start
/* --- Prayer times and utilities --- */
const D2R = Math.PI / 180;
const dsin = d => Math.sin(d*D2R), dcos = d => Math.cos(d*D2R), dtan = d => Math.tan(d*D2R);
const darcsin = x => Math.asin(x)/D2R, darccos = x => Math.acos(x)/D2R;
const darctan2 = (y,x) => Math.atan2(y,x)/D2R, darccot = x => Math.atan(1/x)/D2R;
const fixA = a => a - 360*Math.floor(a/360), fixH = a => a - 24*Math.floor(a/24);

/* Calculation methods */
const CALC_METHODS = {
  karachi: { name: "করাচি (ইসলামিক সায়েন্সেস বিশ্ববিদ্যালয়)", fajr: 18, isha: 18, ishaMin: 0 },
  mwl:     { name: "মুসলিম ওয়ার্ল্ড লীগ (MWL)", fajr: 18, isha: 17, ishaMin: 0 },
  isna:    { name: "ইসনা (ISNA - উত্তর আমেরিকা)", fajr: 15, isha: 15, ishaMin: 0 },
  egypt:   { name: "মিশরীয় জেনারেল অথরিটি", fajr: 19.5, isha: 17.5, ishaMin: 0 },
  makkah:  { name: "উম্মুল কুরা (মক্কা)", fajr: 18.5, isha: 0, ishaMin: 90 }
};

let calcMethodKey = lsGet("calcMethod", "karachi");
if (!CALC_METHODS[calcMethodKey]) calcMethodKey = "karachi";
let tzMode = lsGet("tzMode", "auto"); // "auto" or numeric offset e.g. 6, 5.5, 0
let dstAdd = lsGet("dstAdd", 0); // 0 or 1 hour
let prayerSubTab = "learn"; // "learn" | "times" | "qibla" | "alerts"
let qxPrayerCfgOpen = false; // location and calculation card on the times tab

/* Prayer notification and adhan settings */
let alertCfg = lsGet("prayerAlerts", {
  enabled: false,
  sound: "adhan", // "adhan" | "beep" | "silent"
  prayers: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true }
});
alertCfg = alertCfg && typeof alertCfg === "object" ? alertCfg : {};
alertCfg.enabled = alertCfg.enabled === true;
alertCfg.sound = ["adhan", "beep", "silent"].includes(alertCfg.sound) ? alertCfg.sound : "adhan";
alertCfg.prayers = Object.assign(
  { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
  alertCfg.prayers && typeof alertCfg.prayers === "object" ? alertCfg.prayers : {}
);
Object.keys(alertCfg.prayers).forEach(k => { alertCfg.prayers[k] = alertCfg.prayers[k] !== false; });
// Kept in storage so a reopened app does not ring the same prayer twice
let lastTriggeredKey = lsGet("quranix_lastPrayerAlert", "");

function playAdhanTone(type){
  if (type === "silent") return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = type === "adhan"
      ? [[440, 0, 0.55], [493.88, 0.6, 0.55], [523.25, 1.2, 0.9], [493.88, 2.2, 0.55], [440, 2.8, 1.1]]
      : [[587.33, 0, 0.25], [880, 0.3, 0.45]];
    notes.forEach(([freq, start, dur]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === "adhan" ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + dur + 0.05);
    });
  } catch(e){}
}

/* A single list of what the device/browser supports. It only checks; it does not enable anything.
   Permission state is separate: window.qxPermissions.status(...) (src/core/permissions.js). */
function qxCapabilities(){
  return {
    notifications: "Notification" in window,
    serviceWorker: "serviceWorker" in navigator && window.isSecureContext === true,
    geolocation: !!navigator.geolocation,
    motion: typeof DeviceOrientationEvent !== "undefined",
    vibrate: typeof navigator.vibrate === "function",
    badge: typeof navigator.setAppBadge === "function",
    wakeLock: "wakeLock" in navigator
  };
}
window.qxCapabilities = qxCapabilities;

/* The single place that shows notifications. Does nothing without permission (permission is not requested here).
   Tries the service worker first (the only way that works on Android), then falls back to a plain Notification.
   If options.url is given it is stored in the notification data so sw.js can open that page on click.
   Returns true on success, false otherwise. */
async function qxShowNotification(title, options){
  if (!("Notification" in window) || Notification.permission !== "granted") return false;
  const opts = options || {};
  const base = { body: opts.body || "", tag: opts.tag || undefined, lang: "bn", icon: "assets/icons/icon-192x192.png" };
  try {
    if ("serviceWorker" in navigator && window.isSecureContext) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === "function") {
        await reg.showNotification(title, Object.assign({}, base, { data: { url: opts.url || "./" } }));
        return true;
      }
    }
  } catch(e){}
  try { new Notification(title, base); return true; } catch(e){ return false; }
}
window.qxShowNotification = qxShowNotification;

function triggerPrayerAlert(prayerKey, prayerLabel, timeText){
  const trigId = todayStr() + ":" + prayerKey;
  if (lastTriggeredKey === trigId) return;
  lastTriggeredKey = trigId;
  lsSet("quranix_lastPrayerAlert", trigId);
  playAdhanTone(alertCfg.sound);
  showToast(`এখন ${prayerLabel} নামাজের ওয়াক্ত (${timeText})`);
  qxShowNotification(`Quranix · ${prayerLabel} নামাজের সময়`, {
    body: `${loc.n} — এখন ${prayerLabel} নামাজের ওয়াক্ত শুরু হয়েছে (${timeText})।`,
    tag: "prayer-" + prayerKey,
    url: "./?action=prayer"
  });
  if (document.hidden && window.qxAppBadge) window.qxAppBadge.show();
}

function julian(y,m,d){ if (m <= 2) { y -= 1; m += 12; } const A = Math.floor(y/100), B = 2 - A + Math.floor(A/4); return Math.floor(365.25*(y+4716)) + Math.floor(30.6001*(m+1)) + d + B - 1524.5; }
function sunPos(jd){
  const D = jd - 2451545.0, g = fixA(357.529 + 0.98560028*D), q = fixA(280.459 + 0.98564736*D);
  const L = fixA(q + 1.915*dsin(g) + 0.020*dsin(2*g)), e = 23.439 - 0.00000036*D;
  const RA = darctan2(dcos(e)*dsin(L), dcos(L))/15;
  return { eqt: q/15 - fixH(RA), decl: darcsin(dsin(e)*dsin(L)) };
}
function getEffectiveTz(date){
  const baseTz = tzMode === "auto" ? (-date.getTimezoneOffset()/60) : Number(tzMode);
  const dst = tzMode !== "auto" && qxPrayerLocationHasDst() ? (Number(dstAdd) || 0) : 0;
  return baseTz + dst;
}
function calcDay(date, lat, lng, asrF){
  const m = CALC_METHODS[calcMethodKey] || CALC_METHODS.karachi;
  const tz = getEffectiveTz(date);
  const jd = julian(date.getFullYear(), date.getMonth()+1, date.getDate()) - lng/360;
  const pos = t => sunPos(jd + t), mid = t => fixH(12 - pos(t).eqt);
  const ang = (a, t, ccw) => {
    const p = pos(t), x = (-dsin(a) - dsin(p.decl)*dsin(lat)) / (dcos(p.decl)*dcos(lat));
    if (x > 1 || x < -1) return NaN;
    const v = darccos(x)/15; return mid(t) + (ccw ? -v : v);
  };
  const asr = t => ang(-darccot(asrF + dtan(Math.abs(lat - pos(t).decl))), t, false);
  const maghribH = ang(0.833, 18/24, false);
  const ishaH = m.ishaMin > 0 ? (maghribH + m.ishaMin/60) : ang(m.isha, 18/24, false);
  const raw = {
    fajr: ang(m.fajr, 5/24, true),
    sunrise: ang(0.833, 6/24, true),
    dhuhr: mid(12/24) + 1/60,
    asr: asr(13/24),
    maghrib: maghribH,
    isha: ishaH
  };
  const base = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime(), out = {};
  for (const k in raw) { const h = raw[k] + tz - lng/15; out[k] = isNaN(h) ? null : new Date(Math.round((base + h*3600000)/60000)*60000); }
  return out;
}

/* BD_DISTRICTS and BD_THANAS (division → district → thana/upazila) live in data/district.js. */


const CITIES = [
  ["ঢাকা",23.8103,90.4125],
  ["চট্টগ্রাম",22.3569,91.7832],
  ["সিলেট",24.8949,91.8687],
  ["রাজশাহী",24.3745,88.6042],
  ["খুলনা",22.8456,89.5403],
  ["বরিশাল",22.7010,90.3535],
  ["রংপুর",25.7439,89.2752],
  ["ময়মনসিংহ",24.7471,90.4203],
  ["মক্কা",21.4225,39.8262],
  ["মদিনা",24.4672,39.6111],
  ["কলকাতা",22.5726,88.3639],
  ["লন্ডন",51.5072,-0.1276],
  ["নিউ ইয়র্ক",40.7128,-74.0060],
  ["রিয়াদ",24.7136,46.6753],
  ["জেদ্দা",21.4858,39.1925],
  ["দাম্মাম",26.4207,50.0888],
  ["দুবাই",25.2048,55.2708],
  ["আবুধাবি",24.4539,54.3773],
  ["দোহা",25.2854,51.531],
  ["কুয়েত সিটি",29.3759,47.9774],
  ["মাস্কাট",23.588,58.3829],
  ["মানামা",26.2285,50.586],
  ["কুয়ালালামপুর",3.139,101.6869],
  ["সিঙ্গাপুর",1.3521,103.8198],
  ["রোম",41.9028,12.4964],
  ["টরন্টো",43.6532,-79.3832],
];
const BD_DIVISION_NAMES = new Set(Object.keys(BD_DISTRICTS));
const BD_DISTRICT_NAMES = new Set(Object.values(BD_DISTRICTS).flat().map(d => d[0]));
const BD_LOCATION_NAMES = new Set([...BD_DIVISION_NAMES, ...BD_DISTRICT_NAMES]);
const GENERAL_CITIES = CITIES.filter(c => !BD_LOCATION_NAMES.has(c[0]));
function qxIsBangladeshPlace(place){
  if(!place) return false;
  if(place.div && BD_DISTRICTS[place.div]) return true;
  if(BD_DISTRICTS[place.n]) return true;
  return Object.keys(BD_DISTRICTS).some(div=>BD_DISTRICTS[div].some(d=>d[0]===place.n));
}
const PRAYERS = [["fajr","ফজর"],["sunrise","সূর্যোদয়"],["dhuhr","যোহর"],["asr","আসর"],["maghrib","মাগরিব"],["isha","এশা"]];
let loc = lsGet("loc", { n:"ঢাকা", lat:23.8103, lng:90.4125 });
const QX_PRAYER_TIME_ZONES = {
  "ঢাকা":"Asia/Dhaka", "চট্টগ্রাম":"Asia/Dhaka", "সিলেট":"Asia/Dhaka",
  "রাজশাহী":"Asia/Dhaka", "খুলনা":"Asia/Dhaka", "বরিশাল":"Asia/Dhaka",
  "রংপুর":"Asia/Dhaka", "ময়মনসিংহ":"Asia/Dhaka", "কুমিল্লা":"Asia/Dhaka",
  "Dhaka":"Asia/Dhaka", "Chittagong":"Asia/Dhaka", "Chattogram":"Asia/Dhaka",
  "Sylhet":"Asia/Dhaka", "Rajshahi":"Asia/Dhaka", "Khulna":"Asia/Dhaka",
  "Barishal":"Asia/Dhaka", "Barisal":"Asia/Dhaka", "Rangpur":"Asia/Dhaka",
  "Mymensingh":"Asia/Dhaka", "Cumilla":"Asia/Dhaka", "Comilla":"Asia/Dhaka",
  "মক্কা":"Asia/Riyadh", "মদিনা":"Asia/Riyadh", "রিয়াদ":"Asia/Riyadh",
  "জেদ্দা":"Asia/Riyadh", "দাম্মাম":"Asia/Riyadh",
  "Makkah":"Asia/Riyadh", "Mecca":"Asia/Riyadh", "Madinah":"Asia/Riyadh",
  "Medina":"Asia/Riyadh", "Riyadh":"Asia/Riyadh", "Jeddah":"Asia/Riyadh", "Dammam":"Asia/Riyadh",
  "কলকাতা":"Asia/Kolkata", "লন্ডন":"Europe/London", "নিউ ইয়র্ক":"America/New_York",
  "দুবাই":"Asia/Dubai", "আবুধাবি":"Asia/Dubai", "দোহা":"Asia/Qatar",
  "কুয়েত সিটি":"Asia/Kuwait", "মাস্কাট":"Asia/Muscat", "মানামা":"Asia/Bahrain",
  "কুয়ালালামপুর":"Asia/Kuala_Lumpur", "সিঙ্গাপুর":"Asia/Singapore",
  "রোম":"Europe/Rome", "টরন্টো":"America/Toronto",
  "Kolkata":"Asia/Kolkata", "London":"Europe/London", "New York":"America/New_York",
  "New York City":"America/New_York", "Dubai":"Asia/Dubai", "Abu Dhabi":"Asia/Dubai",
  "Doha":"Asia/Qatar", "Kuwait City":"Asia/Kuwait", "Muscat":"Asia/Muscat",
  "Manama":"Asia/Bahrain", "Kuala Lumpur":"Asia/Kuala_Lumpur", "Singapore":"Asia/Singapore",
  "Rome":"Europe/Rome", "Toronto":"America/Toronto"
};
function qxDeviceTimeZone(){
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch(e){ return null; }
}
function qxTimeZoneForPlaceName(name){
  const value = String(name || "").trim().toLocaleLowerCase();
  const key = Object.keys(QX_PRAYER_TIME_ZONES).find(city => {
    const candidate = city.toLocaleLowerCase();
    return value === candidate || value.startsWith(candidate + ",");
  });
  return key ? QX_PRAYER_TIME_ZONES[key] : null;
}
function qxPrayerTimeZone(){
  if (loc && typeof loc.timeZone === "string" && loc.timeZone) return loc.timeZone;
  if (loc && (loc.div || qxIsBangladeshPlace(loc))) return "Asia/Dhaka";
  return qxTimeZoneForPlaceName(loc && loc.n) || (loc && loc.gps ? qxDeviceTimeZone() : null);
}
function qxTimeZoneOffset(date, timeZone){
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone, year:"numeric", month:"2-digit", day:"2-digit",
      hour:"2-digit", minute:"2-digit", second:"2-digit", hourCycle:"h23"
    }).formatToParts(date).reduce((out, part) => {
      if (part.type !== "literal") out[part.type] = Number(part.value);
      return out;
    }, {});
    return (Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second) - date.getTime()) / 60000;
  } catch(e){ return null; }
}
function qxPrayerLocationHasDst(){
  const timeZone = qxPrayerTimeZone();
  if (!timeZone) return false;
  const year = new Date().getUTCFullYear();
  const winter = qxTimeZoneOffset(new Date(Date.UTC(year, 0, 15, 12)), timeZone);
  const summer = qxTimeZoneOffset(new Date(Date.UTC(year, 6, 15, 12)), timeZone);
  return winter !== null && summer !== null && winter !== summer;
}
// Invalidates image callbacks whenever the prayer view is rendered again.
let qxPrayerHeroImageRequest = 0;
let asrF = lsGet("asr", 2);
function fmtTime(d){ if (!d) return "—"; let h = d.getHours(); const m = d.getMinutes(), ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return toBn(String(h).padStart(2,"0") + ":" + String(m).padStart(2,"0")) + " " + ap; }
function fmtCd(ms){ const s = Math.max(0, Math.floor(ms/1000)); return toBn([Math.floor(s/3600), Math.floor(s%3600/60), s%60].map(v => String(v).padStart(2,"0")).join(":")); }
// Flip clock: hours, minutes and seconds in separate cells.
function fmtCdFlip(ms){
  const s = Math.max(0, Math.floor(ms/1000));
  const hh = String(Math.floor(s/3600)).padStart(2,"0");
  const mm = String(Math.floor(s%3600/60)).padStart(2,"0");
  const ss = String(s%60).padStart(2,"0");
  return { hh: toBn(hh), mm: toBn(mm), ss: toBn(ss), raw: hh+":"+mm+":"+ss };
}
function qxRenderFlipClock(el, ms){
  if(!el) return;
  const t = fmtCdFlip(ms);
  const boxes = el.querySelectorAll('.flip-box b');
  if(boxes.length >= 3){
    if(boxes[0].textContent !== t.hh){ boxes[0].textContent = t.hh; boxes[0].parentElement.classList.remove('flip'); void boxes[0].offsetWidth; boxes[0].parentElement.classList.add('flip'); }
    if(boxes[1].textContent !== t.mm){ boxes[1].textContent = t.mm; boxes[1].parentElement.classList.remove('flip'); void boxes[1].offsetWidth; boxes[1].parentElement.classList.add('flip'); }
    if(boxes[2].textContent !== t.ss){ boxes[2].textContent = t.ss; boxes[2].parentElement.classList.remove('flip'); void boxes[2].offsetWidth; boxes[2].parentElement.classList.add('flip'); }
  } else {
    el.innerHTML = '<div class="flip-box"><b>'+t.hh+'</b><small>ঘণ্টা</small></div><div class="flip-box"><b>'+t.mm+'</b><small>মিনিট</small></div><div class="flip-box"><b>'+t.ss+'</b><small>সেকেন্ড</small></div>';
  }
}
function nextPrayer(now){
  const t = calcDay(now, loc.lat, loc.lng, asrF);
  for (const [k,l] of PRAYERS) { if (k !== "sunrise" && t[k] && t[k] > now) return { k, l, at:t[k], today:true }; }
  const t2 = calcDay(new Date(now.getFullYear(), now.getMonth(), now.getDate()+1), loc.lat, loc.lng, asrF);
  return { k:"fajr", l:"ফজর", at:t2.fajr, today:false };
}
function addOpt(sel, v, text){ const o = document.createElement("option"); o.value = String(v); o.textContent = text; sel.appendChild(o); }
/* Uses the GPS position to find the nearest divisional city, district seat or thana/upazila.
   Returns null if nothing is within 150 km (outside Bangladesh). */
function gpsNearestPlace(lat, lng){
  const R = 6371, rad = Math.PI / 180;
  const km = (la, ln) => {
    const a = Math.sin((la - lat) * rad / 2) ** 2 + Math.cos(lat * rad) * Math.cos(la * rad) * Math.sin((ln - lng) * rad / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  };
  let best = null;
  const take = (d, o) => { if (!best || d < best.km) best = Object.assign({ km: d }, o); };
  for (const dn in BD_DISTRICTS) {
    const dc = CITIES.find(c => c[0] === dn);
    if (dc) take(km(dc[1], dc[2]), { div: dn });
    BD_DISTRICTS[dn].forEach(d => {
      take(km(d[1], d[2]), { div: dn, dist: d[0] });
      (BD_THANAS[d[0]] || []).forEach(t => take(km(t[1], t[2]), { div: dn, dist: d[0], thana: t[0] }));
    });
  }
  return (best && best.km <= 150) ? best : null;
}
// Show one clear GPS failure message (note + toast) and reset the location select.
function qxGpsFail(status, err){
  const raw = String((err && (err.message || err.errorMessage)) || err || "");
  let msg;
  if ((err && err.code === 1) || /denied|permission/i.test(raw)) msg = "লোকেশনের অনুমতি দেওয়া হয়নি। ফোনের সেটিংসে অ্যাপের অনুমতি থেকে লোকেশন চালু করুন, অথবা তালিকা থেকে শহর বেছে নিন।";
  else if (/timeout|timed out|expired/i.test(raw)) msg = "লোকেশন পেতে বেশি সময় লাগছে। GPS চালু আছে কিনা দেখে আবার চেষ্টা করুন।";
  else msg = "লোকেশন পাওয়া যায়নি। GPS চালু আছে কিনা দেখুন বা ম্যানুয়াল লোকেশন ব্যবহার করুন।";
  if (status) status.textContent = msg;
  if (typeof showToast === "function") showToast(msg);
  renderPrayerSelectReset();
}
function useGps(status){
  if (typeof window.qxGetCurrentPosition !== "function" && !navigator.geolocation) {
    if (status) status.textContent = "এই ডিভাইসে লোকেশন সাপোর্ট নেই। তালিকা থেকে শহর বেছে নিন.";
    return;
  }
  if (status) status.textContent = "লোকেশন খোঁজা হচ্ছে…";
  const getPosition = typeof window.qxGetCurrentPosition === "function"
    ? window.qxGetCurrentPosition({ timeout:12000, maximumAge:600000, enableHighAccuracy:true })
    : new Promise((resolve,reject) => navigator.geolocation.getCurrentPosition(resolve,reject,{ timeout:12000, maximumAge:600000 }));
  // Guard against a native permission prompt that never answers.
  const guarded = Promise.race([getPosition, new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 20000))]);
  guarded.then(p => {
    const lat = Number(p.coords.latitude.toFixed(4)), lng = Number(p.coords.longitude.toFixed(4));
    loc = { n:"আপনার অবস্থান (GPS)", lat:lat, lng:lng, gps:true, timeZone:qxDeviceTimeZone() };
    // In Bangladesh the division, district and thana/upazila fields fill in automatically; prayer times are still calculated from the real GPS position.
    const place = gpsNearestPlace(lat, lng);
    if (place) {
      loc.div = place.div;
      if (place.dist) loc.dist = place.dist;
      if (place.thana) loc.thana = place.thana;
      loc.n = (place.thana || place.dist || place.div) + " (GPS)";
    }
    lsSet("loc", loc); renderPrayer();
    if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications();
    if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications();
  }).catch(err => qxGpsFail(status, err));
}
let prayerSel = null;
function renderPrayerSelectReset(){
  if (!prayerSel) return;
  if (loc.gps) prayerSel.value = "cur";
  else if (loc.manual) prayerSel.value = "manual";
  else if (qxIsBangladeshPlace(loc)) prayerSel.value = "bd";
  else prayerSel.value = String(Math.max(0, GENERAL_CITIES.findIndex(c => c[0] === loc.n)));
}
// [PRAYER-CALC: methods, cities, times, adhan, alerts] end
// [PAGE: Prayer Alerts] start
// Asks for notification (and exact alarm) permission; used by the alerts Save button and the bells in the times list.
async function qxAlertAskPermission(){
  let denied = false, exactDenied = false;
  try {
    if (typeof window.qxRequestNotificationPermission === "function") {
      denied = (await window.qxRequestNotificationPermission()) !== "granted";
    } else if ("Notification" in window && Notification.permission === "default") {
      denied = (await Notification.requestPermission()) !== "granted";
    } else if ("Notification" in window && Notification.permission === "denied") denied = true;
    if (!denied && typeof window.qxHasNativeNotifications === "function" &&
        window.qxHasNativeNotifications() && typeof window.qxRequestExactNotificationPermission === "function") {
      exactDenied = !(await window.qxRequestExactNotificationPermission());
    }
  } catch(e) { denied = true; }
  return { denied: denied, exactDenied: exactDenied };
}
function renderAlertsView(){
  // Prayer notifications are configured from the Settings control on the Times tab.
  // This tab is reserved for the per-prayer reminder timeline.
  const remindersCard = qxBuildRemindersCard();
  if (remindersCard) app.appendChild(remindersCard);
}
// [PAGE: Prayer Alerts] end
// [PRAYER-FLIP-CLOCK + tick sound] start
/* --- Prayer times: flip clock (Bangla digits) and per-second tick sound --- */
let qxTickCtx = null, qxTickOn = false, qxTickPhase = 0, qxCdTok = 0;
// Off by default; only an explicit "1" turns it on.
try{ qxTickOn = localStorage.getItem("qxTick") === "1"; }catch(e){}
function qxTickUnlock(){
  try{
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!qxTickCtx) qxTickCtx = new AC();
    if (qxTickCtx.state === "suspended") qxTickCtx.resume();
  }catch(e){}
}
/* Browsers need a first touch/click before playing sound, so audio is enabled on the first interaction. */
["pointerdown","keydown","touchstart"].forEach(ev => document.addEventListener(ev, qxTickUnlock, { once:true, passive:true }));
function qxTick(){
  if (!qxTickOn || document.hidden || !qxTickCtx || qxTickCtx.state !== "running") return;
  try{
    const ctx = qxTickCtx, t0 = ctx.currentTime, dur = 0.045;
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 2.2;
    bp.frequency.value = (qxTickPhase++ % 2) ? 1900 : 2600;   // tick, tock
    const g = ctx.createGain(); g.gain.value = 0.9;
    src.connect(bp); bp.connect(g); g.connect(ctx.destination);
    src.start(t0);
  }catch(e){}
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && typeof window.qxCdResync === "function") window.qxCdResync(); });
function qxFlipBuild(){
  const el = mk("div", "qx-flip"); el.setAttribute("role", "timer");
  [["ঘণ্টা"], ["মিনিট"], ["সেকেন্ড"]].forEach(([lb], i) => {
    if (i) el.appendChild(mk("div", "qx-flip-colon", ":"));
    const grp = mk("div", "qx-flip-grp"), digs = mk("div", "qx-flip-digs");
    for (let k = 0; k < 2; k++){ const fd = mk("span", "qx-fd"); fd.appendChild(mk("b", null, "০")); digs.appendChild(fd); }
    grp.appendChild(digs); grp.appendChild(mk("small", null, lb));
    el.appendChild(grp);
  });
  return el;
}
function qxFlipSet(el, ms, noAnim){
  const s = Math.max(0, Math.floor(ms / 1000));
  const str = [Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60].map(v => String(v).padStart(2, "0")).join("");
  const boxes = el.querySelectorAll(".qx-fd");
  for (let i = 0; i < boxes.length && i < str.length; i++){
    const b = boxes[i].firstChild, v = toBn(str[i]);
    if (b.textContent !== v){
      b.textContent = v;
      if (!noAnim){ boxes[i].classList.remove("flip"); void boxes[i].offsetWidth; boxes[i].classList.add("flip"); }
    }
  }
  el.setAttribute("aria-label", "আর " + fmtCd(ms) + " বাকি");
}
// [PRAYER-FLIP-CLOCK + tick sound] end
// [PAGE: Prayer] start
// [ALERT-SETTINGS] start
// Alert settings sheet, opened from the header button; every change saves at once.
function qxAlertResultText(res, turnOn, okText){
  if (res.perm.denied) return "সংরক্ষিত; তবে নোটিফিকেশন অনুমতি বন্ধ";
  if (res.perm.exactDenied) return "সংরক্ষিত; সঠিক সময়ের জন্য Alarms & reminders অনুমতি দিন";
  if (!res.scheduled && turnOn) return "সংরক্ষিত; ডিভাইসের অনুমতি বা সময়সূচি যাচাই করুন";
  return okText;
}
async function qxAlertApply(askPermission){
  const perm = askPermission ? await qxAlertAskPermission() : { denied: false, exactDenied: false };
  let scheduled = true;
  if (typeof window.qxSyncPrayerNotifications === "function") scheduled = await window.qxSyncPrayerNotifications();
  return { perm: perm, scheduled: scheduled };
}
window.qxOpenAlertSettings = function(){
  qxSheet("অ্যালার্ট সেটিংস", function(box){
    const keys = ["fajr","dhuhr","asr","maghrib","isha"];
    const row = mk("div", "qx-al-row");
    const tx = mk("div", "qx-al-row-tx");
    const state = mk("small", null, "");
    tx.append(mk("b", null, "আজান অ্যালার্ট"), state);
    const sw = mk("button", "qx-al-switch"); sw.type = "button";
    sw.setAttribute("role", "switch");
    sw.setAttribute("aria-label", "আজান অ্যালার্ট চালু বা বন্ধ");
    sw.appendChild(mk("span", "qx-al-knob"));
    const syncSwitch = () => {
      const on = alertCfg.enabled === true;
      const n = keys.filter(k => alertCfg.prayers && alertCfg.prayers[k]).length;
      sw.classList.toggle("on", on);
      sw.setAttribute("aria-checked", String(on));
      state.textContent = on ? "চালু · " + toBn(n) + "টি ওয়াক্ত" : "বন্ধ";
    };
    sw.onclick = async () => {
      const turnOn = alertCfg.enabled !== true;
      alertCfg.prayers = Object.assign({}, alertCfg.prayers);
      // Turning on with nothing chosen selects all five prayers.
      if (turnOn && !keys.some(k => alertCfg.prayers[k])) keys.forEach(k => { alertCfg.prayers[k] = true; });
      alertCfg.enabled = turnOn;
      lsSet("prayerAlerts", alertCfg);
      syncSwitch();
      const res = await qxAlertApply(turnOn);
      showToast(qxAlertResultText(res, turnOn, turnOn ? "অ্যালার্ট চালু হয়েছে" : "অ্যালার্ট বন্ধ হয়েছে"));
    };
    row.append(tx, sw);
    box.appendChild(row);
    syncSwitch();

    box.appendChild(mk("div", "qx-al-label", "অ্যালার্টের শব্দ"));
    const chips = mk("div", "qx-al-chips"); chips.setAttribute("role", "group"); chips.setAttribute("aria-label", "অ্যালার্টের শব্দ");
    const sounds = [["adhan", "আজান সুর"], ["beep", "টোন"], ["silent", "নিঃশব্দ"]];
    const syncChips = () => { Array.prototype.forEach.call(chips.children, (c, n) => { const on = alertCfg.sound === sounds[n][0]; c.classList.toggle("on", on); c.setAttribute("aria-pressed", String(on)); }); };
    sounds.forEach(([val, label]) => {
      const c = mk("button", "qx-al-chip", label); c.type = "button";
      c.onclick = async () => {
        alertCfg.sound = val;
        lsSet("prayerAlerts", alertCfg);
        syncChips();
        const res = await qxAlertApply(false);
        showToast(qxAlertResultText(res, false, "শব্দ বদলানো হয়েছে"));
      };
      chips.appendChild(c);
    });
    box.appendChild(chips);
    syncChips();

    const testBtn = mk("button", "qx-azan-test-btn", "▶ টেস্ট অ্যালার্ট");
    testBtn.type = "button";
    testBtn.onclick = () => { playAdhanTone(alertCfg.sound === "silent" ? "adhan" : alertCfg.sound); };
    box.appendChild(testBtn);

  // Tell the user in advance what happens when notifications are unavailable or blocked (sound and in-app message still work).
  const nativeNotifications = typeof window.qxHasNativeNotifications === "function" && window.qxHasNativeNotifications();
  const notifyIssue = !nativeNotifications && !("Notification" in window)
    ? "এই ব্রাউজারে নোটিফিকেশন সাপোর্ট নেই। অ্যালার্টে শুধু শব্দ ও বার্তা আসবে।"
    : (!nativeNotifications && Notification.permission === "denied"
      ? "নোটিফিকেশনের অনুমতি বন্ধ আছে। অ্যালার্টে শুধু শব্দ ও বার্তা আসবে। ব্রাউজারের সাইট সেটিংস থেকে অনুমতি চালু করুন।"
      : "");
  if (notifyIssue) {
    const issueNote = mk("div", "note-box qx-azan-note");
    issueNote.append(mk("span", "qx-azan-note-mark", "*"), mk("span", "qx-azan-note-text", notifyIssue));
    box.appendChild(issueNote);
  }
  const alertNote = mk("div", "note-box qx-azan-note");
  const noteMark = mk("span", "qx-azan-note-mark", "*");
  const nativePrayerAlerts = typeof window.qxHasNativeNotifications === "function" && window.qxHasNativeNotifications();
  const noteText = mk("span", "qx-azan-note-text", nativePrayerAlerts
    ? "Android-এ Notifications ও Alarms & reminders অনুমতি দিলে পরবর্তী ৩০ দিনের নির্বাচিত নামাজের অ্যালার্ট অ্যাপ বন্ধ থাকলেও নির্ধারিত সময়ে আসবে। সময়, লোকেশন বা হিসাব পদ্ধতি বদলালে সময়সূচি আপডেট হবে; exact-alarm অনুমতি না থাকলে অ্যালার্ট দেরিতে আসতে পারে।"
    : "ব্রাউজার/PWA-তে অ্যাপ খোলা থাকা অবস্থায় অ্যালার্ট কাজ করে। অ্যাপ বন্ধ বা ফোন ঘুমিয়ে থাকলে ব্রাউজারের সীমাবদ্ধতায় অ্যালার্ট নাও আসতে পারে।");
  alertNote.append(noteMark, noteText);
  box.appendChild(alertNote);
  });
};
// [ALERT-SETTINGS] end

// [PRAYER-BELL] start
// Alert switch for one prayer in the times list; saves at once, like the reminders.
function qxPrayerBell(k, label){
  const btn = mk("button", "qx-pt-bell"); btn.type = "button";
  const ic = mk("span", "ms"); ic.setAttribute("aria-hidden", "true"); ic.setAttribute("data-nosnippet", "");
  btn.appendChild(ic);
  const isOn = () => alertCfg.enabled === true && !!(alertCfg.prayers && alertCfg.prayers[k]);
  const sync = () => {
    const on = isOn();
    ic.textContent = on ? "notifications_active" : "notifications_off";
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-pressed", String(on));
    btn.setAttribute("aria-label", label + " অ্যালার্ট " + (on ? "চালু" : "বন্ধ"));
  };
  sync();
  btn.qxSync = sync;
  btn.onclick = async () => {
    const turnOn = !isOn();
    const keys = ["fajr","dhuhr","asr","maghrib","isha"];
    alertCfg.prayers = Object.assign({}, alertCfg.prayers);
    // With the master switch off, a bell starts a fresh choice: only this prayer.
    if (turnOn && alertCfg.enabled !== true) keys.forEach(x => { alertCfg.prayers[x] = false; });
    alertCfg.prayers[k] = turnOn;
    // The master switch follows: any prayer on turns it on, none left turns it off.
    alertCfg.enabled = keys.some(x => alertCfg.prayers[x]);
    lsSet("prayerAlerts", alertCfg);
    // Other bells may have been reset above, so refresh them all.
    document.querySelectorAll(".qx-pt-bell").forEach(x => { if (x.qxSync) x.qxSync(); });
    const res = await qxAlertApply(turnOn);
    showToast(qxAlertResultText(res, turnOn, label + " অ্যালার্ট " + (turnOn ? "চালু হয়েছে" : "বন্ধ হয়েছে")));
  };
  return btn;
}
// [PRAYER-BELL] end

function qxSetPrayerSubTab(nextTab){
  if (!["learn", "times", "qibla", "alerts"].includes(nextTab) || nextTab === prayerSubTab) return;
  if (!window.qxRestoringBack && window.qxNav && typeof window.qxNav.pushEntry === "function") {
    window.qxNav.pushEntry("subpage");
  }
  prayerSubTab = nextTab;
  renderPrayer();
}

function renderPrayer(){
  const heroImageRequest = ++qxPrayerHeroImageRequest;
  window.qxCdResync = null;
  stopCompass();
  showOther("নামাজ ও কিবলা");
  // Sub-navigation tabs for Prayer Times and Qibla Compass
  const subTabs = mk("div", "p3-tabs");
  [["learn","{{i_learn}} শিক্ষা"],["times","{{i_mosque}} সময়"],["alerts","{{notifications_active}} রিমাইন্ডার"]].forEach(([k, label]) => {
    const b = mk("button", prayerSubTab === k ? "on" : "", label);
    b.onclick = () => qxSetPrayerSubTab(k);
    subTabs.appendChild(b);
  });
  app.appendChild(subTabs);

  if (prayerSubTab === "learn") return renderPrayerLearnView();
  if (prayerSubTab === "qibla") return renderQiblaView();
  if (prayerSubTab === "alerts") return renderAlertsView();

  const now = new Date(), t = calcDay(now, loc.lat, loc.lng, asrF), nx = nextPrayer(now);
  let ds = ""; try { ds = now.toLocaleDateString("bn-BD", { weekday:"long", day:"numeric", month:"long", year:"numeric" }); } catch(e){}
  const hero = mk("div","hero");
  hero.appendChild(mk("small", null, "পরবর্তী নামাজ · " + loc.n));
  hero.appendChild(mk("div","big", nx.l + (nx.at ? " · " + fmtTime(nx.at) : "")));
  const cd = qxFlipBuild();
  if (nx.at) qxFlipSet(cd, (Math.floor(nx.at.getTime() / 1000) - Math.floor(now.getTime() / 1000)) * 1000, true); else cd.style.display = "none";
  hero.appendChild(cd);
  // The hero colour follows the next prayer (see .hero[data-prayer] in features.css).
  hero.dataset.prayer = nx.k;
  // Prefer the selected district; use a division image only when no district is selected.
  // Division images and the Android-bundled district subset are available by relative path.
  const heroPic = loc.dist ? getDistrictImage(loc.dist) : (loc.div ? getDivisionImage(loc.div) : "");
  app.appendChild(hero);
  if (heroPic) {
    const bundledDistrictImages = new Set([
      "dhaka_lalbagh_fort.webp", "chattogram_port.webp",
      "rajshahi_puthia_temple_mango_silk.webp", "khulna_sundarbans.webp",
      "barishal.webp", "sylhet.webp", "rangpur.webp", "mymensingh.webp"
    ]);
    const isAndroidNative = !!(
      window.Capacitor &&
      typeof window.Capacitor.isNativePlatform === "function" &&
      window.Capacitor.isNativePlatform() &&
      typeof window.Capacitor.getPlatform === "function" &&
      window.Capacitor.getPlatform() === "android"
    );
    const isDistrictImage = !!loc.dist;
    const districtFile = heroPic.slice(heroPic.lastIndexOf("/") + 1);
    const imagePath = isAndroidNative && isDistrictImage && !bundledDistrictImages.has(districtFile)
      ? "https://quranix.github.io/" + heroPic
      : heroPic;
    const preload = new Image();
    preload.onload = () => {
      if (heroImageRequest !== qxPrayerHeroImageRequest || !hero.isConnected) return;
      hero.classList.add("has-pic");
      hero.style.setProperty("--qx-hero-pic", 'url("' + new URL(imagePath, document.baseURI).href + '")');
      hero.appendChild(mk("span", "qx-hero-ai", "AI দিয়ে তৈরি ছবি"));
    };
    preload.onerror = () => {
      // Keep the patterned hero and omit the AI notice when the image is unavailable.
    };
    const startHeroImageLoad = () => {
      if (heroImageRequest !== qxPrayerHeroImageRequest || !hero.isConnected) return;
      preload.src = new URL(imagePath, document.baseURI).href;
    };
    const isOnlineDistrictImage = isDistrictImage && !(isAndroidNative && bundledDistrictImages.has(districtFile));
    if (isOnlineDistrictImage) {
      // Reuse an existing Service Worker cache entry before applying the network gate.
      const imageUrl = new URL(imagePath, document.baseURI).href;
      const cachedImage = window.caches && typeof window.caches.match === "function"
        ? window.caches.match(imageUrl).catch(() => null)
        : Promise.resolve(null);
      Promise.resolve(cachedImage).then(cached => {
        if (cached) {
          startHeroImageLoad();
          return;
        }
        // Online district artwork follows Download Manager settings without ever prompting.
        if (typeof window.qxHeroImageNetworkAllowed === "function") {
          return window.qxHeroImageNetworkAllowed().then(allowed => {
            if (allowed) startHeroImageLoad();
          });
        }
      }).catch(() => {});
    } else {
      // Division artwork and the eight Android-bundled district images are not network-gated.
      startHeroImageLoad();
    }
  }

  // Today's times come first; location and calculation settings sit in one collapsible card below them.
  const listHost = mk("section", "qx-pt");
  app.appendChild(listHost);
  const activeMethod = CALC_METHODS[calcMethodKey] || CALC_METHODS.karachi;
  const cfgCard = mk("section", "qx-pt-cfg" + (qxPrayerCfgOpen ? " open" : ""));
  const cfgBtn = mk("button", "qx-pt-cfg-btn"); cfgBtn.type = "button";
  cfgBtn.setAttribute("aria-expanded", qxPrayerCfgOpen ? "true" : "false");
  const cfgIc = mk("span", "qx-pt-cfg-ic"); cfgIc.innerHTML = qxIco("place");
  const cfgTx = mk("span", "qx-pt-cfg-tx");
  cfgTx.append(mk("strong", "", loc.n), mk("small", "", (asrF === 1 ? "মাযহাব: শাফেয়ি" : "মাযহাব: হানাফি") + " · " + activeMethod.name.split(" (")[0]));
  const cfgGo = mk("span", "qx-pt-cfg-go"); cfgGo.innerHTML = qxIco("expand_more");
  cfgBtn.append(cfgIc, cfgTx, cfgGo);
  const cfgBody = mk("div", "qx-pt-cfg-body");
  cfgBtn.onclick = () => {
    qxPrayerCfgOpen = !qxPrayerCfgOpen;
    cfgCard.classList.toggle("open", qxPrayerCfgOpen);
    cfgBtn.setAttribute("aria-expanded", qxPrayerCfgOpen ? "true" : "false");
  };
  cfgCard.append(cfgBtn, cfgBody);
  app.appendChild(cfgCard);
  const qiblaGo = mk("button", "qx-pt-qibla"); qiblaGo.type = "button";
  qiblaGo.innerHTML = qxIco("i_qibla") + "<span>কিবলার দিক দেখুন</span>" + qxIco("chevron_right");
  qiblaGo.onclick = () => qxSetPrayerSubTab("qibla");
  app.appendChild(qiblaGo);

  // Location & Asr method row
  const row = mk("div","row2");
  const sel = document.createElement("select"); prayerSel = sel;
  sel.setAttribute("aria-label", "নামাজের সময়ের জন্য অবস্থান নির্বাচন");
  if (loc.gps) addOpt(sel, "cur", "আপনার অবস্থান (GPS)");
  if (loc.manual) addOpt(sel, "manual", "" + loc.n);
  else if (qxIsBangladeshPlace(loc)) addOpt(sel, "bd", "বাংলাদেশ · বিভাগ/জেলা");
  GENERAL_CITIES.forEach((c,i) => addOpt(sel, i, c[0]));
  addOpt(sel, "gps", "GPS দিয়ে খুঁজুন");
  addOpt(sel, "set_manual", "ম্যানুয়াল লোকেশন দিন");
  const status = mk("div","note");
  sel.onchange = () => {
    const v = sel.value;
    if (v === "gps") return useGps(status);
    if (v === "set_manual") {
      const box = document.getElementById("manualLocBox");
      if (box) box.style.display = "block";
      return;
    }
    if (v === "cur" || v === "manual" || v === "bd") return;
    const c = GENERAL_CITIES[+v]; if (!c) return; loc = { n:c[0], lat:c[1], lng:c[2], timeZone:QX_PRAYER_TIME_ZONES[c[0]] || null };
    if (BD_DISTRICTS[c[0]]) loc.div = c[0];
    lsSet("loc", loc); renderPrayer();
    if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications();
    if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications();
  };
  const as = document.createElement("select");
  as.setAttribute("aria-label", "মাযহাব নির্বাচন (আসরের শুরু ও এশার শেষ সময়)");
  addOpt(as, 2, "মাযহাব: হানাফি"); addOpt(as, 1, "মাযহাব: শাফেয়ি");
  as.value = String(asrF);
  as.onchange = () => { asrF = +as.value; lsSet("asr", asrF); renderPrayer(); if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications(); if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications(); };
  row.appendChild(sel);
  cfgBody.appendChild(row);

  // District & Thana/Upazila (Bangladesh): shown for divisional cities, Cumilla, GPS and manual entry alike.
  let pDiv = (loc.div && BD_DISTRICTS[loc.div]) ? loc.div : null, pDist = loc.dist || null;
  if (!pDiv && !loc.gps && !loc.manual) {
    for (const dn in BD_DISTRICTS) {
      if (BD_DISTRICTS[dn].some(d => d[0] === loc.n)) { pDiv = dn; if (dn !== loc.n) pDist = loc.n; break; }
    }
  }
  if (pDiv || loc.gps || loc.manual) {
    const dists = pDiv ? BD_DISTRICTS[pDiv] : [];
    const divC = pDiv ? CITIES.find(c => c[0] === pDiv) : null;
    const row3 = mk("div", "row2");
    const divSel = document.createElement("select");
    divSel.setAttribute("aria-label", "বিভাগ নির্বাচন");
    if (!pDiv) addOpt(divSel, "", "বিভাগ: বাছুন");
    Object.keys(BD_DISTRICTS).forEach(function(dn){ addOpt(divSel, dn, "বিভাগ: "+dn); });
    divSel.value = pDiv || "";
    divSel.onchange = () => {
      const dn = divSel.value;
      if (!dn) return;
      const cc = CITIES.find(c => c[0] === dn);
      if (cc) { loc = { n: cc[0], lat: cc[1], lng: cc[2], div: dn }; lsSet("loc", loc); renderPrayer(); }
    if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications();
    if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications();
    };
    row3.appendChild(divSel);
    const dSel = document.createElement("select");
    dSel.setAttribute("aria-label", "জেলা নির্বাচন");
    const tSel = document.createElement("select");
    tSel.setAttribute("aria-label", "থানা বা উপজেলা নির্বাচন");
    if (pDiv) {
      addOpt(dSel, "", "জেলা: বিভাগীয় সদর");
      dists.forEach((d, i) => addOpt(dSel, i, d[0]));
      dSel.value = pDist ? String(dists.findIndex(d => d[0] === pDist)) : "";
      dSel.onchange = () => {
        if (dSel.value === "") loc = { n: divC[0], lat: divC[1], lng: divC[2], div: pDiv };
        else { const d = dists[+dSel.value]; loc = { n: d[0], lat: d[1], lng: d[2], div: pDiv, dist: d[0] }; }
        lsSet("loc", loc); renderPrayer();
    if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications();
    if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications();
      };
    } else {
      addOpt(dSel, "", "জেলা: আগে বিভাগ বাছুন");
      dSel.disabled = true;
    }
    const ths = pDist ? BD_THANAS[pDist] : null;
    if (ths) {
      addOpt(tSel, "", "থানা/উপজেলা: জেলা সদর");
      ths.forEach((t, i) => addOpt(tSel, i, t[0]));
      tSel.value = loc.thana ? String(ths.findIndex(t => t[0] === loc.thana)) : "";
      tSel.onchange = () => {
        const dd0 = dists.find(d => d[0] === pDist);
        if (tSel.value === "") loc = { n: dd0[0], lat: dd0[1], lng: dd0[2], div: pDiv, dist: pDist };
        else { const t = ths[+tSel.value]; loc = { n: t[0], lat: t[1], lng: t[2], div: pDiv, dist: pDist, thana: t[0] }; }
        lsSet("loc", loc); renderPrayer();
    if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications();
    if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications();
      };
    } else {
      addOpt(tSel, "", pDist ? "থানা/উপজেলা: তথ্য নেই" : "থানা/উপজেলা: আগে জেলা বাছুন");
      tSel.disabled = true;
    }
    row3.appendChild(dSel); row3.appendChild(tSel);
    cfgBody.appendChild(row3);
  }

  // Separate GPS option, independent of the dropdown above: tapping it fills division, district and thana/upazila from the current location.
  const gpsBtn = mk("button", "qx-gps-btn", "{{place}} GPS দিয়ে লোকেশন শনাক্ত করুন");
  gpsBtn.type = "button";
  const gpsNote = mk("div", "note");
  gpsBtn.onclick = () => { if (!gpsNote.parentNode) gpsBtn.insertAdjacentElement("afterend", gpsNote); useGps(gpsNote); };
  cfgBody.appendChild(gpsBtn);
  renderPrayerSelectReset();

  // Manual Location input box (hidden by default unless selected)
  const manualBox = mk("div", "p3-card");
  manualBox.id = "manualLocBox";
  manualBox.style.display = loc.manual ? "block" : "none";
  manualBox.innerHTML = `<b>{{push_pin}} ম্যানুয়াল লোকেশন সেট করুন</b>`;
  const mGrid = mk("div", "p3-grid");
  const mkField = (id, lbl, type, val, ph, full) => {
    const lb = document.createElement("label");
    if (full) lb.style.gridColumn = "1/-1";
    lb.appendChild(document.createTextNode(lbl + " "));
    const inp = document.createElement("input");
    inp.id = id; inp.type = type;
    if (type === "number") inp.step = "0.0001";
    inp.value = String(val);
    if (ph) inp.placeholder = ph;
    lb.appendChild(inp);
    return lb;
  };
  mGrid.appendChild(mkField("mLocName", "স্থানের নাম", "text", loc.n, "যেমন: কুমিল্লা / টোকিও", true));
  mGrid.appendChild(mkField("mLocLat", "অক্ষাংশ", "number", loc.lat));
  mGrid.appendChild(mkField("mLocLng", "দ্রাঘিমাংশ", "number", loc.lng));
  const mSave = mk("button", null, "লোকেশন সংরক্ষণ করুন");
  mSave.style.cssText = "margin-top:8px;width:100%;background:var(--qx-main-color);color:var(--qx-on-main);border-color:var(--qx-main-color);font-weight:600;";
  mSave.onclick = () => {
    const nm = document.getElementById("mLocName").value.trim() || "কাস্টম অবস্থান";
    const la = parseFloat(document.getElementById("mLocLat").value);
    const ln = parseFloat(document.getElementById("mLocLng").value);
    if (isNaN(la) || isNaN(ln) || la < -90 || la > 90 || ln < -180 || ln > 180) {
      showToast("সঠিক Latitude (-90 থেকে 90) ও Longitude (-180 থেকে 180) দিন");
      return;
    }
    loc = { n: nm, lat: la, lng: ln, manual: true, timeZone:qxTimeZoneForPlaceName(nm) };
    lsSet("loc", loc);
    if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications();
    if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications();
    renderPrayer();
    showToast("ম্যানুয়াল লোকেশন সংরক্ষিত হয়েছে");
  };
  manualBox.appendChild(mGrid);
  manualBox.appendChild(mSave);
  cfgBody.appendChild(manualBox);

  // Advanced calculation options stay collapsed unless the user opens them.
  const advanced = mk("details", "qx-pt-advanced");
  // Stay open across the re-render that follows a change
  advanced.open = !!window.qxPrayerAdvancedOpen;
  advanced.addEventListener("toggle", () => { if (advanced.isConnected) window.qxPrayerAdvancedOpen = advanced.open; });
  const advancedTitle = mk("summary", "", "উন্নত হিসাব সেটিংস");
  advanced.appendChild(advancedTitle);
  const settingsCard = mk("div", "p3-card");
  const mRow = mk("div", "p3-grid");
  mRow.style.marginTop = "0";

  const mLabel = document.createElement("label");
  mLabel.style.gridColumn = "1/-1";
  mLabel.textContent = "নামাজের হিসাব পদ্ধতি";
  const mSel = document.createElement("select");
  Object.entries(CALC_METHODS).forEach(([k, v]) => addOpt(mSel, k, v.name));
  mSel.value = calcMethodKey;
  mSel.onchange = () => { calcMethodKey = mSel.value; lsSet("calcMethod", calcMethodKey); renderPrayer(); if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications(); if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications(); };
  const methodHead = mk("div","qx-pt-method-head");
  const methodTitle = mk("span","","নামাজের হিসাব পদ্ধতি");
  const methodInfo = mk("button","qx-pt-info");
  methodInfo.type="button";methodInfo.setAttribute("aria-label","করাচি পদ্ধতি সম্পর্কে তথ্য");methodInfo.innerHTML=qxIco("info");
  methodInfo.onclick=()=>{
    const existing=settingsCard.querySelector(".qx-pt-info-popup");
    if(existing){existing.remove();return;}
    const popup=mk("div","qx-pt-info-popup");
    popup.setAttribute("role","dialog");
    popup.setAttribute("aria-label","করাচি হিসাব পদ্ধতির তথ্য");
    popup.appendChild(mk("strong","","করাচি হিসাব পদ্ধতি"));
    popup.appendChild(mk("p","","ইসলামিক সায়েন্সেস বিশ্ববিদ্যালয়, করাচির পদ্ধতিতে ফজরের হিসাব সূর্যোদয়ের আগে ১৮° এবং এশার হিসাব সূর্যাস্তের পরে ১৮° সূর্য-অবনমন ধরে করা হয়। হিসাব ডিভাইসেই সম্পন্ন হয়; স্থানীয় মসজিদের সময়সূচির সঙ্গে কয়েক মিনিট পার্থক্য হতে পারে। জামাতের সময়ের জন্য স্থানীয় মসজিদের সূচি অনুসরণ করুন।"));
    const closeInfo=mk("button","qx-pt-info-close","বন্ধ");
    closeInfo.type="button";closeInfo.onclick=()=>popup.remove();popup.appendChild(closeInfo);settingsCard.appendChild(popup);
  };
  if(calcMethodKey==="karachi") methodHead.append(methodInfo,methodTitle);
  else methodHead.appendChild(methodTitle);
  mLabel.textContent="";
  mLabel.append(methodHead,mSel);
  mRow.appendChild(mLabel);

  const asrLabel=document.createElement("label");
  asrLabel.textContent="আসরের হিসাব (মাযহাব)";
  asrLabel.appendChild(as);
  mRow.appendChild(asrLabel);

  const tzLabel = document.createElement("label");
  tzLabel.textContent = "সময় অঞ্চল";
  const tzSel = document.createElement("select");
  addOpt(tzSel, "auto", `অটো (UTC${-new Date().getTimezoneOffset()/60 >= 0 ? "+" : ""}${-new Date().getTimezoneOffset()/60})`);
  [-8,-5,-4,0,1,2,3,3.5,4,5,5.5,6,6.5,7,8,9,10].forEach(z => addOpt(tzSel, String(z), `UTC${z >= 0 ? "+" : ""}${z}`));
  tzSel.value = String(tzMode);
  tzSel.onchange = () => { tzMode = tzSel.value; lsSet("tzMode", tzMode); renderPrayer(); if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications(); if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications(); };
  tzLabel.appendChild(tzSel);
  mRow.appendChild(tzLabel);

  const dstLabel = document.createElement("label");
  dstLabel.textContent = "ডে-লাইট সেভিংস";
  const dstSel = document.createElement("select");
  addOpt(dstSel, "0", "বন্ধ (০ ঘণ্টা)");
  addOpt(dstSel, "1", "চালু (+১ ঘণ্টা)");
  const dstEligible = qxPrayerLocationHasDst();
  if (!dstEligible && Number(dstAdd) !== 0) { dstAdd = 0; lsSet("dstAdd", 0); }
  dstSel.value = String(dstAdd);
  dstSel.disabled = tzMode === "auto" || !dstEligible;
  if (!dstEligible) dstSel.title = "এই লোকেশনে ডে-লাইট সেভিংস প্রযোজ্য নয়";
  dstSel.onchange = () => { dstAdd = Number(dstSel.value); lsSet("dstAdd", dstAdd); renderPrayer(); if (alertCfg.enabled && typeof window.qxSyncPrayerNotifications === "function") window.qxSyncPrayerNotifications(); if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications(); };
  dstLabel.appendChild(dstSel);
  mRow.appendChild(dstLabel);

  settingsCard.appendChild(mRow);
  advanced.appendChild(settingsCard);
  app.appendChild(advanced);

  // Countdown tick sound switch
  const tickRow = mk("div", "qx-pt-tick");
  tickRow.appendChild(mk("span", "", "কাউন্টডাউনের টিক শব্দ"));
  const tickBtn = mk("button", "qx-azan-toggle"); tickBtn.type = "button";
  const tickIc = mk("span", "ms"); tickIc.setAttribute("aria-hidden", "true"); tickIc.setAttribute("data-nosnippet", "");
  const tickSync = () => {
    tickIc.textContent = qxTickOn ? "volume_up" : "volume_off";
    tickBtn.classList.toggle("on", qxTickOn);
    tickBtn.setAttribute("aria-pressed", String(qxTickOn));
    tickBtn.setAttribute("aria-label", qxTickOn ? "টিক শব্দ বন্ধ করুন" : "টিক শব্দ চালু করুন");
  };
  tickSync();
  tickBtn.appendChild(tickIc);
  tickBtn.onclick = () => {
    qxTickUnlock(); qxTickOn = !qxTickOn;
    try{ localStorage.setItem("qxTick", qxTickOn ? "1" : "0"); }catch(e){}
    tickSync(); if (qxTickOn) qxTick();
  };
  tickRow.appendChild(tickBtn);
  cfgBody.appendChild(tickRow);

  const listHead = mk("div", "qx-pt-head");
  listHead.append(mk("h3", "qx-pt-title", "আজকের নামাজের সময়"), mk("small", "qx-pt-date", ds));
  listHost.appendChild(listHead);
  const ICONS = { fajr:"clear_night", sunrise:"wb_twilight", dhuhr:"light_mode", asr:"wb_sunny", maghrib:"partly_cloudy_night", isha:"bedtime" };
  const list = mk("div", "qx-pt-list"); list.setAttribute("role", "list");
  // End of each prayer time. Isha ends at Fajr (Hanafi) or at midnight, the middle of sunset and Fajr (Shafi'i).
  const tomorrow = calcDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), loc.lat, loc.lng, asrF);
  const midnight = (t.maghrib && tomorrow.fajr) ? new Date(Math.round((t.maghrib.getTime() + tomorrow.fajr.getTime()) / 120000) * 60000) : null;
  const ends = { fajr: t.sunrise, dhuhr: t.asr, asr: t.maghrib, maghrib: t.isha, isha: asrF === 1 ? midnight : tomorrow.fajr };
  PRAYERS.forEach(([k, l]) => {
    const isSun = k === "sunrise";
    const isNext = !isSun && nx.today && nx.k === k;
    const passed = !isNext && !!t[k] && t[k] <= now;
    const row = mk("div", "qx-pt-row" + (isNext ? " next" : "") + (passed ? " past" : "") + (isSun ? " minor" : ""));
    row.setAttribute("role", "listitem");
    const endText = ends[k] ? "শেষ " + fmtTime(ends[k]) + (k === "isha" ? (asrF === 1 ? " (মধ্যরাত)" : " (ফজর)") : "") : "";
    row.setAttribute("aria-label", l + " : " + fmtTime(t[k]) + (endText ? " · " + endText : "") + (isNext ? " · পরবর্তী নামাজ" : ""));
    if (isNext) row.setAttribute("aria-current", "time");
    const parts = fmtTime(t[k]).split(" ");
    const when = mk("div", "qx-pt-when");
    when.append(mk("strong", "qx-pt-time", parts[0]), mk("small", "", parts[1] || ""));
    const card = mk("div", "qx-pt-card");
    const ic = mk("span", "qx-pt-ic"); ic.innerHTML = qxIco(ICONS[k]);
    const nm = mk("span", "qx-pt-name"); nm.appendChild(mk("b", "", l));
    if (isSun) nm.appendChild(mk("small", "", "ফজরের ওয়াক্ত শেষ"));
    else nm.appendChild(mk("small", "", (isNext ? "পরবর্তী নামাজ · " : "") + endText));
    card.append(ic, nm);
    if (!isSun) card.appendChild(qxPrayerBell(k, l));
    row.append(when, mk("div", "qx-pt-rail"), card);
    list.appendChild(row);
  });
  listHost.appendChild(list);
  cfgBody.appendChild(status);


  /* The countdown is aligned to the device clock's seconds: each tick runs exactly when the second changes, so delay does not build up.
     When the app returns from the background it snaps to the clock time immediately. */
  if (nx.at) {
    const tok = ++qxCdTok;
    const secLeft = () => Math.floor(nx.at.getTime() / 1000) - Math.floor(Date.now() / 1000);
    const step = () => {
      if (tok !== qxCdTok) return;
      if (new Date() >= nx.at) { renderPrayer(); return; }
      qxFlipSet(cd, secLeft() * 1000);
      qxTick();
    };
    const arm = () => {
      tmr = setTimeout(() => { step(); if (tok === qxCdTok && cd.isConnected) arm(); }, 1000 - (Date.now() % 1000) + 5);
    };
    window.qxCdResync = () => {
      if (tok !== qxCdTok || !cd.isConnected) return;
      clearTimeout(tmr);
      if (new Date() >= nx.at) { renderPrayer(); return; }
      qxFlipSet(cd, secLeft() * 1000, true);
      arm();
    };
    arm();
  }
}
// [PAGE: Prayer] end
// [PRAYER-ALERT-CHECK (+ 5s timer)] start
function checkPrayerAlerts(){
  if (!alertCfg.enabled || qxNativeBackground()) return;
  const n = new Date(), t = calcDay(n, loc.lat, loc.lng, asrF);
  for (const [pk, pl] of PRAYERS) {
    if (pk === "sunrise" || !alertCfg.prayers[pk] || !t[pk]) continue;
    const diff = n.getTime() - t[pk].getTime();
    if (diff >= 0 && diff < QX_REMINDER_WINDOW_MIN * 60000) triggerPrayerAlert(pk, pl, fmtTime(t[pk]));
  }
}
setInterval(checkPrayerAlerts, 5000);
// Hidden tabs throttle timers, so catch up as soon as the app is visible again.
document.addEventListener("visibilitychange", function(){
  if (document.hidden) return;
  checkPrayerAlerts();
  qxCheckReminders();
});
// [PRAYER-ALERT-CHECK (+ 5s timer)] end