/* Quranix tracker store.
   One data layer for the single QX tracker (prayer, dhikr, roza and habits).
   Everything lives in localStorage key "quranix_tracker" (schema v2):
   {
     v: 2,
     namaz: {"YYYY-MM-DD": {fajr:1, ...}},
     dhikr: {"YYYY-MM-DD": {morning:1, ...}},
     roza:  {"YYYY-MM-DD": 1},
     habits: [{id, name, icon, color, days:{"YYYY-MM-DD":1}, goal, track, trackVal, trackUnit,
               repeatType, repeatConfig, reminders:["HH:MM"], endAt:{type,date}, startDate, weekDays:[0-6]}],
     settings: {weekStart, haptics, celebration},
     iron: {start, lapses:[{at,start,end}], goalDays, theme}
   }
   Dates are always LOCAL calendar dates (never toISOString/UTC).
   The old keys (disciplined_*, iron_will_*) are read once for migration and are never deleted here. */
(function(){
  "use strict";

  var KEY = "quranix_tracker";
  var MIGRATED_KEY = "quranix_tracker_migrated_v2";
  var MAX_HABITS = 100;
  var MAX_DAYS = 5000;
  var WEEK_START = ["friday", "saturday", "sunday", "monday"];
  var REPEAT_TYPES = ["weekdays", "fewdays", "weekly", "monthly", "multiple"];
  var TRACK_TYPES = ["task", "amount", "time"];

  function pad(n){ return String(n).padStart(2, "0"); }
  function dateKey(d){ d = d || new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseKey(s){
    var p = String(s).split("-").map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }
  function validDateKey(key){
    if (typeof key !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
    var p = key.split("-").map(Number), y = p[0], m = p[1], d = p[2];
    if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return false;
    var dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }
  function isObj(x){ return !!x && typeof x === "object" && !Array.isArray(x); }
  function toInt(v, min, max, fallback){
    var n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    n = Math.round(n);
    return n < min || n > max ? fallback : n;
  }

  function cleanDayFlags(raw, allowed){
    var out = {};
    if (!isObj(raw)) return out;
    Object.keys(raw).slice(0, MAX_DAYS).forEach(function(date){
      if (!validDateKey(date) || !isObj(raw[date])) return;
      var day = {};
      allowed.forEach(function(k){ if (raw[date][k] === true || raw[date][k] === 1) day[k] = 1; });
      if (Object.keys(day).length) out[date] = day;
    });
    return out;
  }
  function cleanFlagMap(raw){
    var out = {};
    if (!isObj(raw)) return out;
    Object.keys(raw).slice(0, MAX_DAYS).forEach(function(date){
      if (validDateKey(date) && (raw[date] === true || raw[date] === 1)) out[date] = 1;
    });
    return out;
  }

  function cleanHabit(h, index, ids){
    if (!isObj(h) || typeof h.name !== "string") return null;
    var name = Array.from(h.name.trim()).slice(0, 40).join("");
    if (!name) return null;
    var id = (typeof h.id === "number" && Number.isFinite(h.id)) ? String(h.id) :
      (typeof h.id === "string" && /^[\w-]{1,80}$/.test(h.id) ? h.id : "habit-" + index);
    if (ids[id]) return null;
    ids[id] = 1;
    var out = { id: id, name: name, days: cleanFlagMap(h.days) };
    var icon = typeof h.icon === "string" ? h.icon : (typeof h.ic === "string" ? h.ic : "");
    if (icon && /^[^<>&"'\\\s]{1,40}$/u.test(icon)) out.icon = icon;
    if (typeof h.color === "string" && /^#[0-9a-fA-F]{3,8}$/.test(h.color)) out.color = h.color;
    var goal = toInt(h.goal, 1, 7, 0);
    if (goal) out.goal = goal;
    if (TRACK_TYPES.indexOf(h.track) >= 0) out.track = h.track;
    if (typeof h.trackVal === "string" && h.trackVal.length <= 20) out.trackVal = h.trackVal;
    if (typeof h.trackUnit === "string" && h.trackUnit.length <= 10) out.trackUnit = h.trackUnit;
    if (REPEAT_TYPES.indexOf(h.repeatType) >= 0) out.repeatType = h.repeatType;
    if (isObj(h.repeatConfig)) {
      var rc = {}, c = h.repeatConfig;
      var every = toInt(c.every, 1, 365, 0), ew = toInt(c.everyWeek, 1, 52, 0), day = toInt(c.day, 0, 31, -1), days = toInt(c.days, 1, 31, 0);
      if (every) rc.every = every;
      if (ew) rc.everyWeek = ew;
      if (day >= 0) rc.day = day;
      if (days) rc.days = days;
      if (c.period === "week" || c.period === "month") rc.period = c.period;
      out.repeatConfig = rc;
    }
    if (Array.isArray(h.reminders)) {
      var seen = {}, rem = [];
      h.reminders.slice(0, 10).forEach(function(t){
        if (typeof t === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(t) && !seen[t]) { seen[t] = 1; rem.push(t); }
      });
      out.reminders = rem;
    }
    if (isObj(h.endAt)) {
      var type = h.endAt.type === "date" ? "date" : "never";
      out.endAt = { type: type, date: (type === "date" && validDateKey(h.endAt.date)) ? h.endAt.date : null };
    }
    if (validDateKey(h.startDate)) out.startDate = h.startDate;
    if (Array.isArray(h.weekDays)) {
      var wd = [];
      h.weekDays.slice(0, 7).forEach(function(n){ n = toInt(n, 0, 6, -1); if (n >= 0 && wd.indexOf(n) < 0) wd.push(n); });
      out.weekDays = wd;
    }
    return out;
  }

  function cleanIron(raw){
    var out = { start: null, lapses: [], goalDays: 10, theme: "black" };
    if (!isObj(raw)) return out;
    var start = Number(raw.start);
    if (Number.isFinite(start) && start > 0 && start < Date.now() + 86400000) out.start = Math.round(start);
    if (Array.isArray(raw.lapses)) {
      raw.lapses.slice(-1000).forEach(function(l){
        if (!isObj(l)) return;
        var s = Number(l.start), e = Number(l.end);
        if (!Number.isFinite(s) || !Number.isFinite(e) || s <= 0 || e <= 0) return;
        var at = typeof l.at === "string" && l.at.length <= 40 ? l.at : new Date(e).toISOString();
        out.lapses.push({ at: at, start: Math.round(s), end: Math.round(e) });
      });
    }
    out.goalDays = toInt(raw.goalDays, 1, 3650, 10);
    if (typeof raw.theme === "string" && /^[a-z0-9_-]{1,20}$/i.test(raw.theme)) out.theme = raw.theme;
    return out;
  }

  function cleanSettings(raw){
    var out = { weekStart: "friday", haptics: true, celebration: true };
    if (!isObj(raw)) return out;
    if (WEEK_START.indexOf(raw.weekStart) >= 0) out.weekStart = raw.weekStart;
    if (typeof raw.haptics === "boolean") out.haptics = raw.haptics;
    if (typeof raw.celebration === "boolean") out.celebration = raw.celebration;
    return out;
  }

  /* Validate and normalise any tracker object (stored data, backup file, old schema v1). */
  function clean(source){
    if (!isObj(source)) return undefined;
    var habits = [], ids = {};
    if (Array.isArray(source.habits)) {
      source.habits.slice(0, MAX_HABITS).forEach(function(h, i){
        var c = cleanHabit(h, i, ids);
        if (c) habits.push(c);
      });
    }
    return {
      v: 2,
      namaz: cleanDayFlags(source.namaz, ["fajr", "dhuhr", "asr", "maghrib", "isha"]),
      roza: cleanFlagMap(source.roza),
      dhikr: cleanDayFlags(source.dhikr, ["morning", "evening", "sleep", "durud"]),
      habits: habits,
      settings: cleanSettings(source.settings),
      iron: cleanIron(source.iron)
    };
  }

  function readRaw(key){
    try { var s = localStorage.getItem(key); return s == null ? null : JSON.parse(s); } catch (e) { return null; }
  }

  /* One-time import of the old standalone habit tracker data into the unified schema.
     Old completions were {date:[habitId,...]} - they become per-habit days maps. Old keys stay untouched. */
  function migrate(){
    try { if (localStorage.getItem(MIGRATED_KEY) === "1") return; } catch (e) { return; }
    var cur = clean(readRaw(KEY)) || clean({});
    cur.habits.forEach(function(h){ if (!h.repeatType && !h.weekDays && !h.goal) { h.repeatType = "weekdays"; h.weekDays = [0,1,2,3,4,5,6]; h.goal = 7; } });
    var oldHabits = readRaw("disciplined_habits_v2");
    var completions = readRaw("disciplined_completions_v2");
    var oldSettings = readRaw("disciplined_settings_v2");
    if (Array.isArray(oldHabits)) {
      var byId = {};
      cur.habits.forEach(function(h){ byId[h.id] = h; });
      oldHabits.forEach(function(oh){
        if (!isObj(oh) || typeof oh.id !== "string") return;
        var target = byId[oh.id];
        if (!target) {
          var added = cleanHabit(oh, cur.habits.length, {});
          if (!added || cur.habits.length >= MAX_HABITS) return;
          cur.habits.push(added);
          byId[added.id] = added;
        }
      });
      if (isObj(completions)) {
        Object.keys(completions).forEach(function(date){
          if (!validDateKey(date) || !Array.isArray(completions[date])) return;
          completions[date].forEach(function(id){
            if (byId[id]) byId[id].days[date] = 1;
          });
        });
      }
    }
    if (isObj(oldSettings)) {
      var s = cleanSettings(oldSettings);
      cur.settings.weekStart = s.weekStart;
      cur.settings.haptics = s.haptics;
      cur.settings.celebration = s.celebration;
    }
    var start = Number(localStorage.getItem("iron_will_start"));
    if (Number.isFinite(start) && start > 0 && !cur.iron.start) cur.iron.start = start;
    var lapses = readRaw("iron_will_lapses");
    if (Array.isArray(lapses) && !cur.iron.lapses.length) cur.iron.lapses = cleanIron({ lapses: lapses }).lapses;
    var goal = toInt(localStorage.getItem("iron_will_goal_days"), 1, 3650, 0);
    if (goal) cur.iron.goalDays = goal;
    var theme = localStorage.getItem("iron_will_theme");
    if (theme) cur.iron.theme = cleanIron({ theme: theme }).theme;
    var out = clean(cur);
    try {
      localStorage.setItem(KEY, JSON.stringify(out));
      localStorage.setItem(MIGRATED_KEY, "1");
    } catch (e) { /* storage full: try again next start */ }
  }


  /* Friday-based week start (the tracker week runs Fri..Thu). */
  function weekStartFri(d){
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() - ((x.getDay() - 5 + 7) % 7));
    return x;
  }
  var FRI_IDX = { 5: 0, 6: 1, 0: 2, 1: 3, 2: 4, 3: 5, 4: 6 };

  /* Is this habit scheduled on the given local date ("YYYY-MM-DD")? Same rules as the habit list.
     A habit with no schedule fields at all is a plain daily habit. */
  function isDue(h, ds){
    if (!h || !validDateKey(ds)) return false;
    var sel = parseKey(ds);
    if (h.startDate && sel < parseKey(h.startDate)) return false;
    if (h.endAt && h.endAt.type === "date" && h.endAt.date && sel > parseKey(h.endAt.date)) return false;
    if (!h.repeatType && !h.weekDays && !h.goal) return true;
    var rt = h.repeatType || "weekdays", rc = h.repeatConfig || {};
    var start = parseKey(h.startDate || ds);
    var diffWeeks = function(){ return Math.round((weekStartFri(sel) - weekStartFri(start)) / (7 * 86400000)); };
    if (rt === "weekdays") {
      var idx = FRI_IDX[sel.getDay()];
      if (Array.isArray(h.weekDays)) { if (h.weekDays.indexOf(idx) < 0) return false; }
      else if (idx >= (h.goal || 5)) return false;
      var iv = rc.everyWeek || 1;
      return iv <= 1 || diffWeeks() % iv === 0;
    }
    if (rt === "fewdays") return Math.round((sel - start) / 86400000) % (rc.every || 2) === 0;
    if (rt === "weekly") {
      var day = rc.day == null ? 5 : rc.day;
      return sel.getDay() === day && diffWeeks() % (rc.every || 1) === 0;
    }
    if (rt === "monthly") return sel.getDate() === (rc.day || 20);
    if (rt === "multiple") {
      if (h.days && h.days[ds]) return true;
      var need = rc.days || 3, a, b;
      if ((rc.period || "week") === "week") { a = weekStartFri(sel); b = new Date(a); b.setDate(b.getDate() + 6); }
      else { a = new Date(sel.getFullYear(), sel.getMonth(), 1); b = new Date(sel.getFullYear(), sel.getMonth() + 1, 0); }
      var n = 0;
      for (var d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) if (h.days && h.days[dateKey(d)]) n++;
      return n < need;
    }
    return true;
  }

  /* Always reads fresh from localStorage, so two open views never work on stale data. */
  function get(){
    migrate();
    return clean(readRaw(KEY)) || clean({});
  }

  /* Read-modify-write. fn receives a clean copy and may change it in place. Returns true on success. */
  function update(fn){
    var draft = get();
    try { fn(draft); } catch (e) { return false; }
    var out = clean(draft);
    if (!out) return false;
    try { localStorage.setItem(KEY, JSON.stringify(out)); return true; }
    catch (e) {
      if (typeof window.showToast === "function") window.showToast("ডিভাইসের স্টোরেজ পূর্ণ — ট্র্যাকার সংরক্ষণ হয়নি");
      return false;
    }
  }

  window.qxTrackerStore = {
    KEY: KEY,
    dateKey: dateKey,
    parseKey: parseKey,
    validDateKey: validDateKey,
    clean: clean,
    get: get,
    update: update,
    isDue: isDue,
    migrate: migrate
  };
})();
