// [REMINDERS: suhoor, iftar, Quran, dua, dhikr + custom reminders (fixed daily time)] start
/* Daily reminders at a fixed time: suhoor, iftar, Quran recitation, dua, dhikr, plus up to 10 custom ones.
   - The list is stored in window.qxReminders (key "quranix_reminders"); the store, the runner and the page UI are all in this file.
   - Time: a fixed clock time set by the user. Only suhoor and iftar can instead be tied to prayer times (suhoor = shortly before Fajr, iftar = Maghrib, matching the Ramadan page).
   - Checked every 20 seconds; fires once a day if the app is running (or is opened) within 5 minutes of the time.
   - Nothing fires while the app is fully closed or the phone has suspended the browser (a limit of a free, serverless setup).
   - Notification permission is requested only when a switch is turned on; without it, in-app messages still appear.
   - Tapping the notification opens the related page (sw.js notificationclick + ?action=...). */
const QX_REMINDER_WINDOW_MIN = 5;
const QX_REMINDER_FIRED_KEY = "quranix_reminder_fired";
// Array order is the list order
const QX_REMINDER_PRESETS = [
  { id: "quran",  type: "quran",  label: "তিলাওয়াত", time: "06:00", body: "আজকের কুরআন তিলাওয়াতের সময় হয়েছে।",       url: "./?action=resume" },
  { id: "suhoor", type: "suhoor", label: "সেহরি",           time: "03:30", body: "সেহরির সময় হয়েছে।",                         url: "./?action=prayer",
    rel: "fajr", relDefault: -30, relOptions: [[-15, "ফজরের ১৫ মিনিট আগে"], [-30, "ফজরের ৩০ মিনিট আগে"], [-45, "ফজরের ৪৫ মিনিট আগে"], [-60, "ফজরের ৬০ মিনিট আগে"]] },
  { id: "iftar",  type: "iftar",  label: "ইফতার",           time: "17:45", body: "ইফতারের সময় হয়ে আসছে।",                    url: "./?action=prayer",
    rel: "maghrib", relDefault: 0, relOptions: [[0, "মাগরিবের ঠিক সময়ে"], [-10, "মাগরিবের ১০ মিনিট আগে"], [-30, "মাগরিবের ৩০ মিনিট আগে"]] },
  { id: "dua",    type: "dua",    label: "দোয়া",           time: "21:00", body: "দোয়া পড়ার সময় হয়েছে।",                     url: "./?action=dua" },
  { id: "dhikr",  type: "dhikr",  label: "জিকির",           time: "20:00", body: "জিকির ও তাসবিহের সময় হয়েছে।",               url: "./?action=tasbih" }
];
const QX_REMINDER_ACTIONS = { suhoor: "./?action=prayer", iftar: "./?action=prayer", quran: "./?action=resume", dua: "./?action=dua", dhikr: "./?action=tasbih", custom: "./" };
let qxReminderFired = lsGet(QX_REMINDER_FIRED_KEY, {});
if (!qxReminderFired || typeof qxReminderFired !== "object" || Array.isArray(qxReminderFired)) qxReminderFired = {};

// Today's prayer time (Date); null if it cannot be calculated. rel: "fajr" | "maghrib"
function qxPrayerDateToday(rel, now){
  try {
    const t = calcDay(now, loc.lat, loc.lng, asrF)[rel];
    return (t instanceof Date && !isNaN(t)) ? t : null;
  } catch(e){ return null; }
}
// Today's reminder time in minutes of the day. When tied to a prayer, prayer time ± offset;
// if the prayer time is unavailable or the result falls outside the day, falls back to item.time.
function qxReminderMinutes(item, now){
  if (item.rel) {
    const t = qxPrayerDateToday(item.rel, now);
    if (t) {
      const m = t.getHours() * 60 + t.getMinutes() + (item.offset || 0);
      if (m >= 0 && m < 1440) return m;
    }
  }
  const parts = item.time.split(":");
  return Number(parts[0]) * 60 + Number(parts[1]);
}

function qxFireReminder(item){
  const preset = QX_REMINDER_PRESETS.find(function(p){ return p.id === item.id; });
  const label = item.label || (preset ? preset.label : "রিমাইন্ডার");
  let body = preset ? preset.body : "আপনার রিমাইন্ডারের সময় হয়েছে।";
  // Saying "N minutes left" after falling back to the fixed time would be wrong, so a plain message is used then.
  if (preset && item.rel && qxPrayerDateToday(item.rel, new Date())) {
    if (item.offset < 0) body = (item.type === "suhoor" ? "সেহরি শেষ হতে আর " : "ইফতারের আর ") + toBn(-item.offset) + " মিনিট বাকি।";
    else if (item.type === "iftar") body = "ইফতারের সময় হয়েছে।";
  }
  showToast(label + ": " + body);
  qxShowNotification("Quranix · " + label, {
    body: body,
    tag: "reminder-" + item.id,
    url: QX_REMINDER_ACTIONS[item.type] || "./"
  });
  if (document.hidden && window.qxAppBadge) window.qxAppBadge.show();
}

// APK schedules native notifications ahead of time, so the in-page timers can idle while the app is hidden.
function qxNativeBackground(){
  const cap = window.Capacitor;
  return !!(document.hidden && cap && typeof cap.isNativePlatform === "function" && cap.isNativePlatform());
}

function qxCheckReminders(){
  if (qxNativeBackground()) return;
  if (!window.qxReminders) return;
  const config = window.qxReminders.get();
  if (!config.items.length) return;
  const now = new Date();
  const today = todayStr();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  let changed = false;
  config.items.forEach(function(item){
    if (!item.on) return;
    const diff = nowMin - qxReminderMinutes(item, now);
    if (diff < 0 || diff >= QX_REMINDER_WINDOW_MIN) return;
    if (qxReminderFired[item.id] === today) return;
    qxReminderFired[item.id] = today;
    changed = true;
    try { qxFireReminder(item); } catch(e){ console.error("Quranix reminder failed:", e); }
  });
  if (changed) {
    Object.keys(qxReminderFired).forEach(function(id){ if (qxReminderFired[id] !== today) delete qxReminderFired[id]; });
    lsSet(QX_REMINDER_FIRED_KEY, qxReminderFired);
  }
}
setInterval(qxCheckReminders, 20000);

// ---- Reminder save/delete/permission: used by both preset and custom rows ----
const QX_CUSTOM_REMINDER_MAX = 10;
async function qxReminderAskNotify(){
  if (!window.qxPermissions) return;
  const state = await window.qxPermissions.request("notifications");
  if (state === "denied" || state === "unsupported") {
    showToast("নোটিফিকেশন বন্ধ আছে; শুধু অ্যাপের ভেতরে বার্তা আসবে");
    return;
  }
  // Reminders also need exact alarms, or Android may delay them while the phone is idle.
  if (window.qxHasNativeNotifications && window.qxHasNativeNotifications() &&
      typeof window.qxRequestExactNotificationPermission === "function") {
    const exactOk = await window.qxRequestExactNotificationPermission();
    if (!exactOk) showToast("সঠিক সময়ের জন্য Android-এর Alarms & reminders অনুমতি দিন; নইলে রিমাইন্ডার দেরিতে আসতে পারে");
  }
  if (typeof window.qxSyncReminderNotifications === "function") {
    const scheduled = await window.qxSyncReminderNotifications();
    if (!scheduled && window.qxHasNativeNotifications && window.qxHasNativeNotifications()) {
      showToast("রিমাইন্ডার সংরক্ষিত; নোটিফিকেশন সময়সূচি তৈরি হয়নি");
    }
  }
}
// If the id already exists the item is replaced in place (order kept); otherwise it is appended. Returns true on success.
function qxReminderUpsert(item){
  const list = window.qxReminders.get().items.slice();
  const at = list.findIndex(function(i){ return i.id === item.id; });
  if (at === -1) list.push(item); else list[at] = item;
  const ok = window.qxReminders.set({ version: 1, items: list });
  if (!ok) showToast("রিমাইন্ডার সংরক্ষণ করা যায়নি");
  return ok;
}
function qxReminderRemove(id){
  const list = window.qxReminders.get().items.filter(function(i){ return i.id !== id; });
  return window.qxReminders.set({ version: 1, items: list });
}
function qxNewReminderId(){
  return "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
}

// The "Reminders" card at the bottom of the adhan alert page. Returns null if the reminder store is missing (store not loaded).
// [REMINDER-TIMELINE] start
// Wraps one reminder row as a timeline item (time, rail, row); CSS order keeps the list sorted by time.
function qxTimelineItem(row, id, custom){
  const wrap = mk("div", "qx-rem-tl-item" + (custom ? " is-custom" : ""));
  wrap.dataset.id = id;
  const time = mk("div", "qx-rem-tl-time");
  time.appendChild(mk("b", null, ""));
  time.appendChild(mk("small", null, ""));
  wrap.appendChild(time);
  wrap.appendChild(mk("div", "qx-rem-tl-rail"));
  const body = mk("div", "qx-rem-tl-body");
  body.appendChild(row);
  wrap.appendChild(body);
  return wrap;
}
function qxTimelineSync(timeline){
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const stored = window.qxReminders ? window.qxReminders.get().items : [];
  const info = qxReminderNextInfo(now);
  Array.prototype.forEach.call(timeline.children, function(wrap){
    const id = wrap.dataset.id;
    let item = stored.find(function(i){ return i.id === id; });
    if (!item) {
      const preset = QX_REMINDER_PRESETS.find(function(p){ return p.id === id; });
      if (!preset) return;
      item = { id: id, time: preset.time, rel: preset.rel, offset: preset.relDefault, on: false };
    }
    const m = qxReminderMinutes(item, now);
    const parts = fmtTime(new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, m)).split(" ");
    wrap.firstChild.firstChild.textContent = parts[0];
    wrap.firstChild.lastChild.textContent = parts[1] || "";
    // Presets keep a fixed order; the user's own reminders follow, sorted by time
    const rank = QX_REMINDER_PRESETS.findIndex(function(p){ return p.id === id; });
    wrap.style.order = String(rank >= 0 ? rank : QX_REMINDER_PRESETS.length + m);
    wrap.classList.toggle("is-off", item.on !== true);
    wrap.classList.toggle("is-past", item.on === true && m <= nowMin);
    wrap.classList.toggle("is-next", !!info && info.item.id === id);
  });
}
// [REMINDER-TIMELINE] end

// [REMINDER-NEXT] start
// Next enabled reminder with a ring and an HH:MM countdown.
function qxReminderNextInfo(now){
  const items = window.qxReminders ? window.qxReminders.get().items.filter(function(i){ return i.on === true; }) : [];
  if (!items.length) return null;
  const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const nowMs = now.getTime();
  let next = null, prevMs = dayStart;
  items.forEach(function(item){
    let t = dayStart + qxReminderMinutes(item, now) * 60000;
    if (t <= nowMs) { prevMs = Math.max(prevMs, t); t += 86400000; }
    if (!next || t < next.t) next = { item: item, t: t };
  });
  const span = next.t - prevMs;
  const ratio = span > 0 ? Math.max(0, Math.min(1, (nowMs - prevMs) / span)) : 0;
  return { item: next.item, t: next.t, ratio: ratio, left: Math.max(0, Math.ceil((next.t - nowMs) / 60000)) };
}
function qxBuildReminderNext(card){
  const box = mk("div", "qx-rem-next");
  const text = mk("div", "qx-rem-next-text");
  const cap = mk("small", null, "পরবর্তী রিমাইন্ডার");
  const name = mk("b", "qx-rem-next-name", "");
  const when = mk("span", "qx-rem-next-when", "");
  text.appendChild(cap); text.appendChild(name); text.appendChild(when);
  const ring = mk("div", "qx-rem-ring");
  ring.setAttribute("role", "img");
  const num = mk("b", null, "");
  const left = mk("small", null, "বাকি");
  ring.appendChild(num); ring.appendChild(left);
  box.appendChild(text); box.appendChild(ring);
  function refresh(){
    const now = new Date();
    const info = qxReminderNextInfo(now);
    box.hidden = !info;
    if (!info) return;
    const preset = QX_REMINDER_PRESETS.find(function(p){ return p.id === info.item.id; });
    const label = info.item.label || (preset ? preset.label : "রিমাইন্ডার");
    const tomorrow = new Date(info.t).getDate() !== now.getDate();
    name.textContent = label;
    when.textContent = (tomorrow ? "আগামীকাল " : "আজ ") + fmtTime(new Date(info.t));
    num.textContent = toBn(String(Math.floor(info.left / 60)).padStart(2, "0") + ":" + String(info.left % 60).padStart(2, "0"));
    ring.style.setProperty("--qx-deg", Math.round(info.ratio * 360) + "deg");
    ring.setAttribute("aria-label", label + "-এর আর " + toBn(Math.floor(info.left / 60)) + " ঘণ্টা " + toBn(info.left % 60) + " মিনিট বাকি");
  }
  refresh();
  const timer = setInterval(function(){
    if (!card.isConnected) { clearInterval(timer); return; }
    if (!document.hidden) refresh();
  }, 30000);
  document.addEventListener("visibilitychange", function onVis(){
    if (!card.isConnected) { document.removeEventListener("visibilitychange", onVis); return; }
    if (!document.hidden) refresh();
  });
  // Toggles and edits inside the card change the next reminder.
  card.addEventListener("click", function(){ setTimeout(refresh, 0); });
  card.addEventListener("change", function(){ setTimeout(refresh, 0); });
  return box;
}
// [REMINDER-NEXT] end

// [REMINDER-ROW] start
// Row parts for the reminder timeline: icon, tap-to-edit chip (a transparent native control sits on top), switch.
const QX_REMINDER_ICONS = { quran: "menu_book", custom: "notifications_active" };
// Types drawn with the app's Islamic icon font (icon-map.css)
const QX_REMINDER_QI = { suhoor: "suhoor", iftar: "iftar", dua: "dua" };
// Types drawn with the QuranixIcons font
const QX_REMINDER_QXI = { dhikr: "tasbih" };
function qxRemIcon(type){
  const box = mk("span", "qx-rem-ic");
  const g = document.createElement("span");
  g.className = "ms";
  g.setAttribute("data-nosnippet", "");
  g.setAttribute("aria-hidden", "true");
  if (QX_REMINDER_QI[type]) {
    g.classList.add("qi");
    g.setAttribute("data-i", QX_REMINDER_QI[type]);
  } else if (QX_REMINDER_QXI[type]) {
    g.classList.add("qxi");
    g.setAttribute("data-i", QX_REMINDER_QXI[type]);
  } else {
    g.textContent = QX_REMINDER_ICONS[type] || QX_REMINDER_ICONS.custom;
  }
  box.appendChild(g);
  return box;
}
function qxRemSwitch(){
  const b = mk("button", "qx-al-switch");
  b.type = "button";
  b.setAttribute("role", "switch");
  b.appendChild(mk("span", "qx-al-knob"));
  return b;
}
function qxRemChip(label, control){
  const chip = mk("span", "qx-rem-chip");
  const tx = mk("span", null, label);
  const arrow = mk("span", "qx-rem-chip-arrow", "▾");
  arrow.setAttribute("aria-hidden", "true");
  chip.append(tx, arrow, control);
  chip.setText = function(v){ tx.textContent = v; };
  return chip;
}
// [REMINDER-ROW] end

function qxBuildRemindersCard(){
  if (!window.qxReminders) return null;
  const card = mk("section", "qx-rem-page");
  card.appendChild(qxBuildReminderNext(card));
  const stored = window.qxReminders.get().items;
  const customHead = mk("div", "qx-rem-head");
  const countEl = mk("span", "qx-rem-count", "");
  customHead.appendChild(mk("b", null, "আজকের সময়রেখা"));
  const headEnd = mk("div", "qx-rem-head-end");
  const infoBtn = mk("button", "qx-rem-help");
  infoBtn.type = "button";
  infoBtn.setAttribute("aria-label", "রিমাইন্ডার কখন আসবে");
  infoBtn.setAttribute("aria-expanded", "false");
  const infoIcon = mk("span", "ms", "info");
  infoIcon.setAttribute("data-nosnippet", "");
  infoIcon.setAttribute("aria-hidden", "true");
  infoBtn.appendChild(infoIcon);
  headEnd.append(countEl, infoBtn);
  customHead.appendChild(headEnd);
  card.appendChild(customHead);
  const timeline = mk("div", "qx-rem-timeline");
  card.appendChild(timeline);

  QX_REMINDER_PRESETS.forEach(function(preset){
    const saved = stored.find(function(i){ return i.id === preset.id; });
    let on = !!(saved && saved.on);
    let time = saved ? saved.time : preset.time;
    // Tied-to-prayer mode (suhoor/iftar only): offset = minutes; null = fixed time.
    // Items saved earlier without rel keep their fixed time; new items default to tied mode.
    let offset = null;
    if (preset.rel) offset = saved ? (saved.rel === preset.rel ? saved.offset : null) : preset.relDefault;

    function save(){
      const current = window.qxReminders.get().items.filter(function(i){ return i.id !== preset.id; });
      const item = { id: preset.id, type: preset.type, time: time, on: on, label: preset.label };
      if (preset.rel && offset !== null) { item.rel = preset.rel; item.offset = offset; }
      current.push(item);
      if (!window.qxReminders.set({ version: 1, items: current })) showToast("রিমাইন্ডার সংরক্ষণ করা যায়নি");
    }

    const row = mk("div", "qx-rem-row");
    const info = mk("div", "qx-rem-info");
    info.appendChild(mk("b", null, preset.label));
    const timeInput = document.createElement("input");
    timeInput.type = "time";
    timeInput.value = time;
    timeInput.setAttribute("aria-label", preset.label + " রিমাইন্ডারের সময়");
    timeInput.onchange = function(){
      if (/^([01]\d|2[0-3]):[0-5]\d$/.test(timeInput.value)) { time = timeInput.value; save(); }
      else timeInput.value = time;
    };
    const chips = mk("div", "qx-rem-chips");
    const timeChip = qxRemChip("প্রতিদিন", timeInput);
    const relText = mk("small", "qx-rem-note", "");
    let relChip = null, relSelect = null;
    function refreshRel(){
      const fixed = offset === null;
      timeChip.hidden = !!preset.rel && !fixed;
      relText.hidden = true;
      if (relChip) relChip.setText(relSelect.options[relSelect.selectedIndex].text);
      if (fixed) return;
      if (!qxPrayerDateToday(preset.rel, new Date())) {
        relText.hidden = false;
        relText.textContent = "নামাজের সময় পাওয়া যায়নি; " + toBn(time) + " ব্যবহার হবে";
      }
    }
    if (preset.rel) {
      relSelect = document.createElement("select");
      relSelect.setAttribute("aria-label", preset.label + " রিমাইন্ডার কখন আসবে");
      preset.relOptions.forEach(function(o){ addOpt(relSelect, o[0], o[1]); });
      // Keeps the select from looking empty when a value from a backup is not in the list.
      if (offset !== null && !preset.relOptions.some(function(o){ return o[0] === offset; })) {
        const base = preset.rel === "fajr" ? "ফজরের " : "মাগরিবের ";
        addOpt(relSelect, offset, offset === 0 ? base + "ঠিক সময়ে" : base + toBn(Math.abs(offset)) + " মিনিট " + (offset < 0 ? "আগে" : "পরে"));
      }
      addOpt(relSelect, "fixed", "নির্দিষ্ট সময়");
      relSelect.value = offset === null ? "fixed" : String(offset);
      relSelect.onchange = function(){
        offset = relSelect.value === "fixed" ? null : Number(relSelect.value);
        refreshRel();
        save();
      };
      relChip = qxRemChip("", relSelect);
      chips.appendChild(relChip);
    }
    chips.appendChild(timeChip);
    info.appendChild(chips);
    info.appendChild(relText);
    refreshRel();

    const toggle = qxRemSwitch();
    const syncToggle = function(){
      toggle.classList.toggle("on", on);
      toggle.setAttribute("aria-checked", String(on));
      toggle.setAttribute("aria-label", preset.label + " রিমাইন্ডার চালু বা বন্ধ");
    };
    syncToggle();
    toggle.onclick = async function(){
      on = !on;
      syncToggle();
      save();
      // Notification permission is requested only when turning on, and only from the user's own tap.
      if (on) await qxReminderAskNotify();
    };
    row.append(qxRemIcon(preset.type), info, toggle);
    timeline.appendChild(qxTimelineItem(row, preset.id, false));
  });

  // ---- Custom reminders: add with a name and time, turn on/off, delete ----
  const customList = timeline;
  function buildCustomRow(item){
    let on = !!item.on;
    let time = item.time;
    const label = item.label || "রিমাইন্ডার";
    const row = mk("div", "qx-rem-row");
    const info = mk("div", "qx-rem-info");
    info.appendChild(mk("b", null, label));
    const timeInput = document.createElement("input");
    timeInput.type = "time";
    timeInput.value = time;
    timeInput.setAttribute("aria-label", label + " রিমাইন্ডারের সময়");
    timeInput.onchange = function(){
      if (/^([01]\d|2[0-3]):[0-5]\d$/.test(timeInput.value)) {
        time = timeInput.value;
        qxReminderUpsert({ id: item.id, type: "custom", time: time, on: on, label: item.label });
      } else timeInput.value = time;
    };
    const chips = mk("div", "qx-rem-chips");
    chips.appendChild(qxRemChip("প্রতিদিন", timeInput));
    info.appendChild(chips);

    const toggle = qxRemSwitch();
    const syncToggle = function(){
      toggle.classList.toggle("on", on);
      toggle.setAttribute("aria-checked", String(on));
      toggle.setAttribute("aria-label", label + " রিমাইন্ডার চালু বা বন্ধ");
    };
    syncToggle();
    toggle.onclick = async function(){
      on = !on;
      syncToggle();
      qxReminderUpsert({ id: item.id, type: "custom", time: time, on: on, label: item.label });
      if (on) await qxReminderAskNotify();
    };

    const del = mk("button", "qx-rem-del");
    del.type = "button";
    const delIcon = document.createElement("span");
    delIcon.className = "ms";
    delIcon.setAttribute("data-nosnippet", "");
    delIcon.setAttribute("aria-hidden", "true");
    delIcon.textContent = "delete";
    del.appendChild(delIcon);
    del.setAttribute("aria-label", label + " মুছুন");
    del.onclick = function(){
      qxReminderRemove(item.id);
      renderCustomList();
      showToast("রিমাইন্ডার মুছে ফেলা হয়েছে");
    };

    row.append(qxRemIcon("custom"), info, toggle, del);
    return row;
  }
  function renderCustomList(){
    Array.prototype.slice.call(customList.querySelectorAll(".qx-rem-tl-item.is-custom")).forEach(function(el){ el.remove(); });
    window.qxReminders.get().items.filter(function(i){ return i.type === "custom"; })
      .forEach(function(item){ customList.appendChild(qxTimelineItem(buildCustomRow(item), item.id, true)); });
    const customTotal = window.qxReminders.get().items.filter(function(i){ return i.type === "custom"; }).length;
    countEl.textContent = "নিজের " + toBn(customTotal) + "/" + toBn(QX_CUSTOM_REMINDER_MAX);
    addOpen.disabled = customTotal >= QX_CUSTOM_REMINDER_MAX;
    countEl.setAttribute("aria-label", "সর্বোচ্চ " + toBn(QX_CUSTOM_REMINDER_MAX) + "টির মধ্যে " + toBn(customTotal) + "টি");
    qxTimelineSync(timeline);
  }
  // Toggles and edits re-sort the list; the minute tick moves the past/next marks.
  card.addEventListener("click", function(){ setTimeout(function(){ qxTimelineSync(timeline); }, 0); });
  card.addEventListener("change", function(){ setTimeout(function(){ qxTimelineSync(timeline); }, 0); });
  const tlTimer = setInterval(function(){
    if (!card.isConnected) { clearInterval(tlTimer); return; }
    if (!document.hidden) qxTimelineSync(timeline);
  }, 30000);

  const addRow = mk("div", "qx-azan-prayer-row qx-rem-add-form");
  const addInfo = mk("div", "qx-azan-prayer-info");
  const nameInput = document.createElement("input");
  nameInput.type = "text";
  nameInput.maxLength = 40;
  nameInput.placeholder = "নাম, যেমন: সূরা কাহফ পড়া";
  nameInput.className = "qx-azan-sound-select";
  nameInput.setAttribute("aria-label", "নতুন রিমাইন্ডারের নাম");
  const addTime = document.createElement("input");
  addTime.type = "time";
  addTime.value = "09:00";
  addTime.className = "qx-azan-sound-select";
  addTime.setAttribute("aria-label", "নতুন রিমাইন্ডারের সময়");
  addInfo.appendChild(nameInput);
  addInfo.appendChild(addTime);
  const addBtn = mk("button", "qx-azan-test-btn", "+ যোগ করুন");
  addBtn.type = "button";
  addBtn.onclick = async function(){
    const label = nameInput.value.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
    if (!label) { showToast("রিমাইন্ডারের একটা নাম লিখুন"); return; }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(addTime.value)) { showToast("সময় ঠিকভাবে বাছুন"); return; }
    const customCount = window.qxReminders.get().items.filter(function(i){ return i.type === "custom"; }).length;
    if (customCount >= QX_CUSTOM_REMINDER_MAX) { showToast("সর্বোচ্চ " + toBn(QX_CUSTOM_REMINDER_MAX) + "টি নিজের রিমাইন্ডার রাখা যায়"); return; }
    if (!qxReminderUpsert({ id: qxNewReminderId(), type: "custom", time: addTime.value, on: true, label: label })) return;
    nameInput.value = "";
    renderCustomList();
    addRow.hidden = true;
    addOpen.setAttribute("aria-expanded", "false");
    showToast("রিমাইন্ডার যোগ হয়েছে");
    await qxReminderAskNotify();
  };
  addRow.appendChild(addInfo);
  addRow.appendChild(addBtn);
  // The form opens from the dashed button and closes after a successful add.
  addRow.hidden = true;
  const addOpen = mk("button", "qx-rem-add-toggle");
  addOpen.type = "button";
  addOpen.setAttribute("aria-expanded", "false");
  const addIcon = document.createElement("span");
  addIcon.className = "ms";
  addIcon.setAttribute("data-nosnippet", "");
  addIcon.setAttribute("aria-hidden", "true");
  addIcon.textContent = "add";
  // Label on the left, "+" on the right
  addOpen.appendChild(document.createTextNode("নিজের রিমাইন্ডার যোগ করুন"));
  addOpen.appendChild(addIcon);
  addOpen.onclick = function(){
    addRow.hidden = !addRow.hidden;
    addOpen.setAttribute("aria-expanded", String(!addRow.hidden));
    if (!addRow.hidden) nameInput.focus();
  };
  card.appendChild(addOpen);
  card.appendChild(addRow);
  // Runs after the "+" button exists, because it also sets its disabled state
  renderCustomList();

  // Floating note under the header info button; closes on an outside tap or Escape
  const native = typeof window.qxHasNativeNotifications === "function" && window.qxHasNativeNotifications();
  const note = mk("div", "qx-rem-pop", native
    ? "অ্যাপ বন্ধ থাকলেও রিমাইন্ডার পেতে নোটিফিকেশনের অনুমতি দিন। সময় বা অবস্থান পরিবর্তন করলে সময়সূচি স্বয়ংক্রিয়ভাবে হালনাগাদ হবে।"
    : "ওয়েব সংস্করণে রিমাইন্ডার পেতে অ্যাপটি খোলা রাখতে হয়। নিয়মিত ও নির্ভরযোগ্য রিমাইন্ডারের জন্য Android অ্যাপ ব্যবহার করুন।");
  note.setAttribute("role", "note");
  note.hidden = true;
  const onOutside = function(e){
    if (e.type === "keydown" ? e.key === "Escape" : !headEnd.contains(e.target)) showNote(false);
  };
  const showNote = function(open){
    note.hidden = !open;
    infoBtn.setAttribute("aria-expanded", String(open));
    ["click", "keydown"].forEach(function(type){
      document[open ? "addEventListener" : "removeEventListener"](type, onOutside, true);
    });
  };
  infoBtn.onclick = function(){ showNote(note.hidden); };
  headEnd.appendChild(note);
  return card;
}
// [REMINDERS: suhoor, iftar, Quran, dua, dhikr + custom reminders (fixed daily time)] end
// [REMINDER-STORE: reminder list saved in one localStorage key] start
/* The reminder list lives under a single key: "quranix_reminders" -> { version: 1, items: [...] }
   Each item: { id, type, time: "HH:MM", on: true/false, label }
   Optional (only for suhoor/iftar tied to prayer times): rel: "fajr" | "maghrib", offset: minutes (-180..180)
   type: suhoor | iftar | quran | dua | dhikr | custom
   - Prayer alerts are separate, under the "prayerAlerts" key (already part of backups).
   - The key starts with "quranix_", so Full Reset removes it automatically.
   - Backup restore data is also validated with qxCleanReminders.
   - This block only saves and reads; when and how alerts ring is handled by the prayer-times module. */
const QX_REMINDER_KEY = "quranix_reminders";
const QX_REMINDER_TYPES = ["suhoor", "iftar", "quran", "dua", "dhikr", "custom"];
const QX_REMINDER_RELS = ["fajr", "maghrib"];
function qxCleanReminders(x){
  if (!x || typeof x !== "object" || Array.isArray(x)) return undefined;
  const items = [], seen = new Set();
  (Array.isArray(x.items) ? x.items : []).slice(0, 50).forEach(function(it){
    if (!it || typeof it !== "object") return;
    const type = QX_REMINDER_TYPES.indexOf(it.type) !== -1 ? it.type : null;
    const id = typeof it.id === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(it.id) ? it.id : null;
    const time = typeof it.time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(it.time) ? it.time : null;
    if (!type || !id || !time || seen.has(id)) return;
    seen.add(id);
    const label = typeof it.label === "string" ? it.label.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, 60) : "";
    const clean = { id: id, type: type, time: time, on: it.on === true, label: label };
    // Optional: tied to a prayer time (rel = fajr/maghrib, offset = minutes; negative means before).
    // In that case time is only the fallback used when the prayer time is unavailable or on older versions.
    if (QX_REMINDER_RELS.indexOf(it.rel) !== -1) {
      const offset = Number(it.offset);
      clean.rel = it.rel;
      clean.offset = Number.isInteger(offset) && offset >= -180 && offset <= 180 ? offset : 0;
    }
    items.push(clean);
  });
  return { version: 1, items: items };
}
window.qxReminders = {
  key: QX_REMINDER_KEY,
  types: QX_REMINDER_TYPES.slice(),
  get: function(){ return qxCleanReminders(lsGet(QX_REMINDER_KEY, null)) || { version: 1, items: [] }; },
  // true when saved, false on failure (storage full or disabled).
  set: function(value){
    const clean = qxCleanReminders(value);
    if (!clean) return false;
    try {
      localStorage.setItem(QX_REMINDER_KEY, JSON.stringify(clean));
      if (typeof window.qxSyncReminderNotifications === "function") window.qxSyncReminderNotifications();
      return true;
    } catch(e){ return false; }
  }
};
// [REMINDER-STORE: reminder list saved in one localStorage key] end