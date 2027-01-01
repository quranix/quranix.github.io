let goalData = lsGet("goal", { target: 10, date: todayStr(), readKeys: [] });
if (goalData.date !== todayStr()) {
  goalData = { target: goalData.target || 10, date: todayStr(), readKeys: [] };
  lsSet("goal", goalData);
}

function toggleReadAyah(k){
  if (goalData.date !== todayStr()) {
    goalData = { target: goalData.target || 10, date: todayStr(), readKeys: [] };
  }
  const idx = goalData.readKeys.indexOf(k);
  let marked = false;
  if (idx >= 0) {
    goalData.readKeys.splice(idx, 1);
  } else {
    goalData.readKeys.push(k);
    marked = true;
  }
  lsSet("goal", goalData);
  try { if (window.qxKhatamOnRead) window.qxKhatamOnRead(k, marked); } catch(e) {}
  return marked;
}

// [CARD: Reading Goal] start
// Daily ayah target, shared by the goal card and the Tracker
function qxOpenReadGoal(onSave){
  window.qxShowPrompt(
    "প্রতিদিন কয়টি আয়াত পড়বেন? বেছে নিন বা নিজের সংখ্যা লিখুন (১–৬২৩৬)।",
    String(goalData.target || 10),
    function(val){
      if (val === null) return;
      const raw = String(val).trim().replace(/[০-৯]/g, d => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
      const num = /^\d+$/.test(raw) ? parseInt(raw, 10) : NaN;
      if (!Number.isInteger(num) || num < 1 || num > 6236) {
        showToast("১ থেকে ৬২৩৬ এর মধ্যে সংখ্যা দিন");
        return;
      }
      goalData.target = num;
      lsSet("goal", goalData);
      onSave();
    },
    { title: "লক্ষ্য পরিবর্তন", okLabel: "সংরক্ষণ", suggestions: [
      { v: "5", t: "৫ আয়াত" }, { v: "10", t: "১০ আয়াত" }, { v: "20", t: "২০ আয়াত" }
    ] }
  );
}

function buildGoalCard(){
  if (goalData.date !== todayStr()) {
    goalData = { target: goalData.target || 10, date: todayStr(), readKeys: [] };
    lsSet("goal", goalData);
  }
  const count = goalData.readKeys.length;
  const target = goalData.target || 10;
  const pct = Math.min(100, Math.round((count / target) * 100));

  const box = document.createElement("div");
  box.className = "goal-bar qx-goal-v2";

  const title = document.createElement("div");
  title.className = "qx-goal-title";
  title.textContent = "আজকের লক্ষ্য";
  title.style.cssText = "font-weight:700;font-size:var(--qx-fs-md);margin-bottom:8px;";

  const top = document.createElement("div");
  top.className = "goal-top";
  const left = document.createElement("span");
  left.innerHTML = `<b>${toBn(count)} / ${toBn(target)}</b> আয়াত (${toBn(pct)}%)`;

  const editBtn = document.createElement("button");
  editBtn.textContent = "লক্ষ্য পরিবর্তন";
  editBtn.className = "qx-goal-edit-btn";
  editBtn.style.cssText = "padding:6px 12px;font-size:var(--qx-fs-xs);border-radius:999px;border:1px solid var(--qx-border);background:var(--qx-card-bg);cursor:pointer;white-space:nowrap;transform:translateY(-6px);";

  editBtn.onclick = () => qxOpenReadGoal(() => box.replaceWith(buildGoalCard()));

  top.appendChild(left);
  top.appendChild(editBtn);

  const track = document.createElement("div");
  track.className = "goal-track";
  const fill = document.createElement("div");
  fill.className = "goal-fill";
  fill.style.width = pct + "%";
  track.appendChild(fill);

  box.appendChild(title);
  box.appendChild(top);
  box.appendChild(track);
  return box;
}
// [CARD: Reading Goal] end
// [TRACKER-STORE] start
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
    var out = { weekStart: "friday", haptics: true, celebration: true, hidden: [] };
    if (!isObj(raw)) return out;
    if (WEEK_START.indexOf(raw.weekStart) >= 0) out.weekStart = raw.weekStart;
    if (typeof raw.haptics === "boolean") out.haptics = raw.haptics;
    if (typeof raw.celebration === "boolean") out.celebration = raw.celebration;
    if (Array.isArray(raw.hidden)) out.hidden = raw.hidden.filter(function(k){ return ["namaz","dhikr","roza","quran","habits"].indexOf(k) >= 0; });
    return out;
  }

  function cleanStudyPlan(raw){
    if (!isObj(raw) || !validDateKey(raw.startDate)) return null;
    var days=toInt(raw.days,1,730,0), dailyTarget=toInt(raw.dailyTarget,1,6236,0);
    return days && dailyTarget ? {startDate:raw.startDate,days:days,dailyTarget:dailyTarget} : null;
  }
  function cleanStudyPlans(raw){
    return {quran:cleanStudyPlan(raw&&raw.quran),hifz:cleanStudyPlan(raw&&raw.hifz)};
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
      iron: cleanIron(source.iron),
      plans: cleanStudyPlans(source.plans)
    };
  }

  function readRaw(key){
    try { var s = localStorage.getItem(key); return s == null ? null : JSON.parse(s); } catch (e) { return null; }
  }
  function readLegacyValue(key){
    try { return localStorage.getItem(key); } catch (e) { return null; }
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
    var start = Number(readLegacyValue("iron_will_start"));
    if (Number.isFinite(start) && start > 0 && !cur.iron.start) cur.iron.start = start;
    var lapses = readRaw("iron_will_lapses");
    if (Array.isArray(lapses) && !cur.iron.lapses.length) cur.iron.lapses = cleanIron({ lapses: lapses }).lapses;
    var goal = toInt(readLegacyValue("iron_will_goal_days"), 1, 3650, 0);
    if (goal) cur.iron.goalDays = goal;
    var theme = readLegacyValue("iron_will_theme");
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

// [TRACKER-STORE] end

// [TRACKER-BACKUP] start
function qxCleanTrackerCardCfg(source){
  if(!source || typeof source!=="object" || Array.isArray(source)) return undefined;
  const goal=Number.isFinite(source.goal)?source.goal:80;
  return {
    goal:Math.max(1,Math.min(100,Math.round(goal))),
    color:typeof source.color==="string" && /^#[0-9a-fA-F]{6}$/.test(source.color)?source.color:"#16a34a"
  };
}
/* Backup helper: validate a tracker object from a backup file. */
function qxCleanTracker(source){
  if(!source || typeof source!=="object" || Array.isArray(source)) return undefined;
  return window.qxTrackerStore.clean(source);
}
// [TRACKER-BACKUP] end

// [TRACKER] start
function trkToday(){ var d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function trkLoad(){
  var empty={namaz:{},roza:{},dhikr:{},habits:[]};
  if(window.qxTrackerStore){ try{ return window.qxTrackerStore.get(); }catch(e){ return empty; } }
  try{
    var d=JSON.parse(localStorage.getItem('quranix_tracker')||'null');
    if(!d || typeof d!=='object' || Array.isArray(d)) return empty;
    return {
      namaz:d.namaz && typeof d.namaz==='object' && !Array.isArray(d.namaz) ? d.namaz : {},
      roza:d.roza && typeof d.roza==='object' && !Array.isArray(d.roza) ? d.roza : {},
      dhikr:d.dhikr && typeof d.dhikr==='object' && !Array.isArray(d.dhikr) ? d.dhikr : {},
      habits:Array.isArray(d.habits) ? d.habits.filter(function(h){return h && typeof h==='object' && typeof h.name==='string';}).slice(0,100) : []
    };
  }catch(e){ return empty; }
}
function trkSave(d){
  if(window.qxTrackerStore){ return window.qxTrackerStore.update(function(x){ x.namaz=d.namaz; x.roza=d.roza; x.dhikr=d.dhikr; x.habits=d.habits; }); }
  try{ localStorage.setItem('quranix_tracker', JSON.stringify(d)); return true; }
  catch(e){ if(typeof showToast==='function') showToast('ডিভাইসের স্টোরেজ পূর্ণ — ট্র্যাকার সংরক্ষণ হয়নি'); return false; }
}
function trkDateOffset(n){ var d=new Date(); d.setDate(d.getDate()+n); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function trkBn(n){ return (typeof toBn==='function'?toBn(n):String(n)); }
function qxHifzDateAdd(ds,n){
  var d=new Date(ds+'T00:00:00');d.setDate(d.getDate()+n);
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function qxHifzDateDiff(a,b){ return Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/86400000); }
function qxHifzMeta(){ return Array.isArray(window.SURAH_META)&&window.SURAH_META.length===114?window.SURAH_META:null; }
function qxHifzToGlobal(s,a){
  var meta=qxHifzMeta(),offset=0;
  if(!meta)return -1;
  for(var i=0;i<meta.length;i++){
    var n=Number(meta[i].n),count=Number(meta[i].ayahs);
    if(n===s)return Number.isInteger(a)&&a>=1&&a<=count?offset+a-1:-1;
    offset+=count;
  }
  return -1;
}
function qxHifzVerse(index){
  var meta=qxHifzMeta(),offset=0;
  if(!meta||!Number.isInteger(index)||index<0||index>=6236)return null;
  for(var i=0;i<meta.length;i++){
    var count=Number(meta[i].ayahs);
    if(index<offset+count)return {surah:Number(meta[i].n),ayah:index-offset+1,name:meta[i].bn||meta[i].name||('সূরা '+meta[i].n)};
    offset+=count;
  }
  return null;
}
function qxHifzPlanLoad(){
  var raw;
  try{raw=JSON.parse(localStorage.getItem('quranix_hifz_plan_v1')||'null');}catch(e){return null;}
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
  var start=Number(raw.startGlobal),daily=Number(raw.dailyNew),date=String(raw.startDate||''),parsed=new Date(date+'T00:00:00');
  if(!Number.isInteger(start)||start<0||start>=6236||!Number.isInteger(daily)||daily<1||daily>50||!/^\d{4}-\d{2}-\d{2}$/.test(date)||isNaN(parsed.getTime())||parsed.getFullYear()+'-'+String(parsed.getMonth()+1).padStart(2,'0')+'-'+String(parsed.getDate()).padStart(2,'0')!==date)return null;
  var counts={},mistakes={};
  if(raw.counts&&typeof raw.counts==='object'&&!Array.isArray(raw.counts)){
    Object.keys(raw.counts).forEach(function(key){
      var index=Number(key),count=Number(raw.counts[key]);
      if(Number.isInteger(index)&&index>=0&&index<6236&&Number.isInteger(count)&&count>=0&&count<=20)counts[index]=count;
    });
  }
  if(raw.mistakes&&typeof raw.mistakes==='object'&&!Array.isArray(raw.mistakes)){
    Object.keys(raw.mistakes).forEach(function(key){
      var index=Number(key),item=raw.mistakes[key],due=String(item&&item.due||''),dateObj=new Date(due+'T00:00:00');
      if(!Number.isInteger(index)||index<0||index>=6236||!item||typeof item!=='object'||!/^\d{4}-\d{2}-\d{2}$/.test(due)||isNaN(dateObj.getTime())||dateObj.getFullYear()+'-'+String(dateObj.getMonth()+1).padStart(2,'0')+'-'+String(dateObj.getDate()).padStart(2,'0')!==due)return;
      var group=['new','sabak','amukhta'].indexOf(item.group)>=0?item.group:'sabak';
      mistakes[index]={due:due,group:group};
    });
  }
  return {v:1,startGlobal:start,dailyNew:daily,startDate:date,counts:counts,mistakes:mistakes};
}
function qxHifzPlanSave(plan){
  try{localStorage.setItem('quranix_hifz_plan_v1',JSON.stringify(plan));return true;}
  catch(e){if(typeof showToast==='function')showToast('হিফজ প্ল্যান সংরক্ষণ করা যায়নি');return false;}
}
function qxHifzSections(plan){
  var today=trkToday(),dayNo=Math.max(1,qxHifzDateDiff(plan.startDate,today)+1),from=plan.startGlobal+(dayNo-1)*plan.dailyNew,to=Math.min(6236,from+plan.dailyNew);
  var fresh=[],sabak=[],amukhta=[],recentStart=Math.max(1,dayNo-7),oldEnd=plan.startGlobal+(recentStart-1)*plan.dailyNew;
  for(var i=from;i<to;i++)fresh.push(i);
  for(var day=Math.max(1,dayNo-7);day<dayNo;day++){
    var a=plan.startGlobal+(day-1)*plan.dailyNew,b=Math.min(6236,a+plan.dailyNew);
    for(var j=a;j<b;j++)sabak.push(j);
  }
  var old=[];
  for(var k=plan.startGlobal;k<Math.min(oldEnd,6236);k++)if(Number(plan.counts[k])>=20)old.push(k);
  // Existing Quran Hifz marks remain the source of older memorized ayahs.
  var legacyMem={};
  try{legacyMem=JSON.parse(localStorage.getItem('quranix_hifz_mem')||'{}');}catch(e){}
  if(legacyMem&&typeof legacyMem==='object'&&!Array.isArray(legacyMem)){
    Object.keys(legacyMem).forEach(function(key){
      var parts=key.split(':'),index=parts.length===2?qxHifzToGlobal(Number(parts[0]),Number(parts[1])):-1;
      if(index>=0&&old.indexOf(index)<0&&fresh.indexOf(index)<0&&sabak.indexOf(index)<0)old.push(index);
    });
  }
  if(old.length){
    var offset=((dayNo-1)*10)%old.length;
    for(var n=0;n<Math.min(10,old.length);n++)amukhta.push(old[(offset+n)%old.length]);
  }
  Object.keys(plan.mistakes).forEach(function(key){
    var index=Number(key),item=plan.mistakes[key];
    if(item.due>today)return;
    var list=item.group==='new'?fresh:item.group==='amukhta'?amukhta:sabak;
    if(list.indexOf(index)<0)list.push(index);
  });
  return {dayNo:dayNo,fresh:fresh,sabak:sabak,amukhta:amukhta};
}
function qxHifzOpenVerse(index,close){
  var verse=qxHifzVerse(index);
  if(!verse)return;
  close();
  if(typeof setMode==='function')setMode('quran');
  if(typeof window.openSurah==='function')window.openSurah(verse.surah,0,verse.ayah);
}
function qxHifzOpenPlan(root){
  qxSheet('হিফজ প্ল্যান',function(box,close){
    var content=mk('div','qx-hifz-content');box.appendChild(content);
    function setup(plan){
      content.textContent='';
      var meta=qxHifzMeta();
      if(!meta){content.appendChild(mk('p','qx-hifz-empty','সূরার তালিকা লোড হয়নি। পরে আবার চেষ্টা করুন।'));return;}
      content.appendChild(mk('p','qx-hifz-intro',plan?'শুরুর সূরা-আয়াত ও দৈনিক নতুন আয়াত ঠিক করুন। আগের পুনরাবৃত্তির হিসাব অক্ষত থাকবে।':'শুরুর সূরা-আয়াত বেছে নিন। প্রতিদিন নতুন ৩টি আয়াত দিয়ে শুরু হবে।'));
      var surah=mk('select','qx-input');
      meta.forEach(function(item){var op=mk('option','',(item.bn||item.name||('সূরা '+item.n))+' · '+trkBn(item.n));op.value=String(item.n);surah.appendChild(op);});
      var ayah=mk('input','qx-input');ayah.type='number';ayah.min='1';ayah.max=String(meta[0].ayahs);ayah.value='1';ayah.inputMode='numeric';
      var daily=mk('input','qx-input');daily.type='number';daily.min='1';daily.max='50';daily.value=String(plan?plan.dailyNew:3);daily.inputMode='numeric';
      if(plan){var v=qxHifzVerse(plan.startGlobal);if(v){surah.value=String(v.surah);ayah.value=String(v.ayah);}}
      function syncAyah(){var item=meta.find(function(x){return Number(x.n)===Number(surah.value);});ayah.max=String(item?item.ayahs:1);if(Number(ayah.value)>Number(ayah.max))ayah.value=ayah.max;}
      surah.onchange=syncAyah;
      [['শুরুর সূরা',surah],['শুরুর আয়াত',ayah],['দৈনিক নতুন আয়াত',daily]].forEach(function(item){content.append(mk('label','qx-hifz-label',item[0]),item[1]);});
      var save=mk('button','qx-btn qx-hifz-save','প্ল্যান সংরক্ষণ করুন');save.type='button';
      save.onclick=function(){
        var start=qxHifzToGlobal(Number(surah.value),Number(ayah.value)),count=Number(daily.value);
        if(start<0){ayah.focus();showToast('সূরা ও আয়াত ঠিক করুন');return;}
        if(!Number.isInteger(count)||count<1||count>50){daily.focus();showToast('দৈনিক নতুন আয়াত ১–৫০-এর মধ্যে দিন');return;}
        var next=plan||{v:1,counts:{},mistakes:{}};
        next.startGlobal=start;next.dailyNew=count;next.startDate=trkToday();
        if(qxHifzPlanSave(next))draw();
      };
      content.appendChild(save);
    }
    function draw(){
      var plan=qxHifzPlanLoad();
      if(!plan){setup(null);return;}
      content.textContent='';
      var sections=qxHifzSections(plan),today=trkToday();
      var start=qxHifzVerse(plan.startGlobal),totalDone=Object.keys(plan.counts).filter(function(key){return Number(plan.counts[key])>=20;}).length;
      content.appendChild(mk('div','qx-hifz-summary','দিন '+trkBn(sections.dayNo)+' · শুরু '+(start?start.name+' '+trkBn(start.ayah):'')+' · দৈনিক '+trkBn(plan.dailyNew)+' নতুন আয়াত'));
      content.appendChild(mk('div','qx-hifz-total','২০ বার পূর্ণ: '+trkBn(totalDone)+'টি আয়াত'));
      var edit=mk('button','qx-hifz-edit','পরিকল্পনা বদলান');edit.type='button';edit.onclick=function(){setup(plan);};content.appendChild(edit);
      function renderList(title,subtitle,items,isNew,group){
        var section=mk('section','qx-hifz-section');
        section.append(mk('h4','',title),mk('p','qx-hifz-sub',subtitle));
        if(!items.length)section.appendChild(mk('p','qx-hifz-empty','এখনো কোনো আয়াত নেই।'));
        items.forEach(function(index){
          var verse=qxHifzVerse(index);if(!verse)return;
          var row=mk('div','qx-hifz-row'),open=mk('button','qx-hifz-verse',verse.name+' · '+trkBn(verse.ayah));
          open.type='button';open.onclick=function(){qxHifzOpenVerse(index,close);};row.appendChild(open);
          if(isNew){
            var counter=mk('div','qx-hifz-counter'),value=mk('b','',trkBn(plan.counts[index]||0)+'/২০');
            var minus=mk('button','','−'),plus=mk('button','','+');minus.type=plus.type='button';minus.disabled=!(plan.counts[index]>0);minus.setAttribute('aria-label','একবার কমান');plus.setAttribute('aria-label','একবার বাড়ান');
            minus.onclick=function(){var p=qxHifzPlanLoad();p.counts[index]=Math.max(0,(p.counts[index]||0)-1);qxHifzPlanSave(p);draw();};
            plus.onclick=function(){var p=qxHifzPlanLoad();p.counts[index]=Math.min(20,(p.counts[index]||0)+1);qxHifzPlanSave(p);draw();};
            counter.append(minus,value,plus);row.appendChild(counter);
          }
          var mistake=plan.mistakes[index],due=mistake&&mistake.due<=today;
          var wrong=mk('button','qx-hifz-mistake',due?'ঠিক হয়েছে':'ভুল হয়েছে');wrong.type='button';wrong.setAttribute('aria-pressed',due?'true':'false');
          wrong.onclick=function(){
            var p=qxHifzPlanLoad();
            if(p.mistakes[index]&&p.mistakes[index].due<=trkToday())delete p.mistakes[index];
            else p.mistakes[index]={due:qxHifzDateAdd(trkToday(),1),group:group};
            qxHifzPlanSave(p);draw();
          };
          row.appendChild(wrong);section.appendChild(row);
        });
        content.appendChild(section);
      }
      renderList('সবক','আজকের নতুন আয়াত · প্রতিটি আয়াত ২০ বার পড়ুন',sections.fresh,true,'new');
      renderList('সাত সবক','গত সাত দিনের পড়া',sections.sabak,false,'sabak');
      renderList('আমুখতা','পুরনো মুখস্থ · প্রতিদিন পালা করে সর্বোচ্চ ১০টি',sections.amukhta,false,'amukhta');
    }
    draw();
  });
}

function trkBars(vals, color){
  var labels=['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'], h='';
  for (var i=-6;i<=0;i++){
    var v=vals[i+6]||0, d=new Date(trkDateOffset(i)+'T00:00:00');
    h+='<div class="trk-bar'+(i===0?' today':'')+'"><div class="trk-bar-col"><i style="height:'+Math.max(5,Math.round(v*100))+'%;background:'+(v>0?color:'var(--qx-border)')+'"></i></div><span>'+(i===0?'আজ':labels[d.getDay()])+'</span></div>';
  }
  return '<div class="trk-bars">'+h+'</div>';
}
function trkCardCfgLoad(){
  var base={goal:80,color:'#16a34a'};
  try{ var x=JSON.parse(localStorage.getItem('quranix_tracker_card_cfg')||'null'); if(x&&typeof x==='object'){ var g=Number(x.goal); if(Number.isFinite(g)) base.goal=Math.max(1,Math.min(100,Math.round(g))); if(/^#[0-9a-fA-F]{6}$/.test(x.color||'')) base.color=x.color; } }catch(e){}
  return base;
}
function trkCardCfgSave(cfg){ try{ localStorage.setItem('quranix_tracker_card_cfg',JSON.stringify(cfg)); return true; }catch(e){ if(typeof showToast==='function') showToast('সেটিং সংরক্ষণ করা যায়নি'); return false; } }
function trkOpenCardCustomize(){
  var cfg=trkCardCfgLoad(), colors=[['#16a34a','সবুজ'],['#0d9488','টিল'],['#2563eb','নীল'],['#7c3aed','বেগুনি'],['#d97706','কমলা'],['#db2777','গোলাপি']];
  qxSheet('ট্র্যাকার কার্ড সাজান',function(box,close){
    var label=mk('label','','দৈনিক লক্ষ্য (%)'); label.style.cssText='display:block;margin:10px 0 5px;color:var(--qx-meta-color)';
    var goal=mk('input','qx-input'); goal.type='number'; goal.min='1'; goal.max='100'; goal.value=cfg.goal; goal.inputMode='numeric';
    box.append(label,goal);
    var ctitle=mk('div','','প্রগ্রেসের রং'); ctitle.style.cssText='margin:12px 0 6px;font-weight:700'; box.appendChild(ctitle);
    var palette=mk('div'); palette.style.cssText='display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px';
    colors.forEach(function(c){ var b=mk('button'); b.type='button'; b.title=c[1]; b.setAttribute('aria-label',c[1]); b.style.cssText='width:36px;height:36px;border-radius:50%;border:3px solid '+(cfg.color===c[0]?'var(--qx-text-color)':'var(--qx-border)')+';background:'+c[0]+';cursor:pointer'; b.onclick=function(){cfg.color=c[0]; palette.querySelectorAll('button').forEach(function(z){z.style.borderColor='var(--qx-border)'}); b.style.borderColor='var(--qx-text-color)';}; palette.appendChild(b); }); box.appendChild(palette);
    var save=mk('button','qx-btn','সংরক্ষণ করুন'); save.type='button'; save.style.width='100%'; save.onclick=function(){ var g=Number(goal.value); if(!Number.isFinite(g)||g<1||g>100){goal.focus(); if(typeof showToast==='function') showToast('লক্ষ্য ১–১০০% এর মধ্যে দিন'); return;} cfg.goal=Math.round(g); if(trkCardCfgSave(cfg)){close(); if(typeof showToast==='function') showToast('ট্র্যাকার কার্ড সেটিং সেভ হয়েছে'); if(typeof renderHome==='function') renderHome(); else if(typeof buildTrackerCard==='function'){var old=document.querySelector('.khatam-card'); if(old) old.replaceWith(buildTrackerCard());} } };
    box.appendChild(save);
  });
}
function buildTrackerCard(){
  var d=trkLoad(); var td=trkToday(), cfg=trkCardCfgLoad();
  var nm=d.namaz[td]||{}; var nDone=Object.keys(nm).filter(function(k){return nm[k]}).length;
  var dh=d.dhikr[td]||{}; var dhDone=['morning','evening'].filter(function(k){return dh[k]}).length;
  var box=document.createElement('div'); box.className='khatam-card qx-tracker-home-card';
  var score=trkDayStat(d,td).pct;
  var bar=Math.min(100,Math.round(score/cfg.goal*100));
  box.innerHTML='<div class="khatam-row"><b>{{bar_chart}} আজকের ট্র্যাকার</b><span>'+trkBn(score)+'% · লক্ষ্য '+trkBn(cfg.goal)+'%</span></div>'
    +'<div class="khatam-row"><span>{{i_mosque}} নামাজ '+trkBn(nDone)+'/৫</span><span>{{i_ramadan}} রোজা '+(d.roza[td]?'{{check_circle:f}}':'{{hourglass_top}}')+'</span><span>{{q_tasbih}} জিকির '+trkBn(dhDone)+'/২'
    +'<div class="qx-tracker-home-ring" style="--p:'+bar+'%;--c:'+cfg.color+'"><span>'+trkBn(score)+'%</span></div>'
    +'<div class="khatam-row"><span class="qx-tracker-open-label">ট্র্যাকার খোলো {{chevron_right}}</span><span>সব ক্যাটাগরি এক জায়গায়</span></div>';
  var edit=mk('button','qx-tracker-card-edit','সাজান'); edit.type='button'; edit.innerHTML='{{edit}} সাজান'; edit.onclick=function(e){e.stopPropagation();trkOpenCardCustomize();}; box.appendChild(edit);
  box.onclick=function(){ if(typeof setMode==='function') setMode('tracker'); };
  return box;
}
/* ===== TRACKER v2 (phase 1): day strip, summary hero, compact checklists ===== */
var TRK_PRAYERS=[['fajr','ফজর','wb_twilight'],['dhuhr','যোহর','wb_sunny'],['asr','আসর','light_mode'],['maghrib','মাগরিব','nights_stay'],['isha','এশা','bedtime']];
var TRK_DHIKR=[['morning','সকালের জিকির','wb_twilight'],['evening','সন্ধ্যার জিকির','nights_stay']];
var trkSel=null;
/* Habit icons are Material icon names; older entries may be emoji. */
function trkIcon(h){
  if(!h.icon) return '{{star:f}}';
  return /^[a-z_]+$/.test(h.icon)?'{{'+h.icon+'}}':qxEscapeHtml(h.icon);
}
function trkKey(dt){ return dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0'); }
function trkShift(ds,n){ var dt=new Date(ds+'T00:00:00'); dt.setDate(dt.getDate()+n); return trkKey(dt); }
function trkFmtDate(ds){ return new Date(ds+'T00:00:00').toLocaleDateString('bn-BD',{weekday:'long',day:'numeric',month:'long',year:'numeric'}); }
function trkCountKeys(obj,list){ obj=obj||{}; return list.filter(function(x){ return obj[x[0]]; }).length; }
/* Habits scheduled on a date (a habit with no schedule is a plain daily one; rules live in qxTrackerStore.isDue). */
function trkDueHabits(d,ds){
  var S=window.qxTrackerStore;
  return d.habits.filter(function(x){ return !S || S.isDue(x,ds); });
}
/* Streak counts consecutive scheduled days; days a habit is not scheduled do not break it. */
function trkHabitStreak(h,ds){
  var S=window.qxTrackerStore, c=0;
  for(var j=0;j<365;j++){
    var k=trkShift(ds,-j);
    if(h.days && h.days[k]){ c++; continue; }
    if(j===0) continue;
    if(S && !S.isDue(h,k)) continue;
    break;
  }
  return c;
}
function trkDayStat(d,ds){
  var n=trkCountKeys(d.namaz[ds],TRK_PRAYERS), z=trkCountKeys(d.dhikr[ds],TRK_DHIKR);
  var due=trkDueHabits(d,ds), h=due.filter(function(x){ return x.days && x.days[ds]; }).length;
  var total=TRK_PRAYERS.length+TRK_DHIKR.length+due.length, done=n+z+h;
  return {n:n,z:z,h:h,done:done,total:total,pct:total?Math.round(done/total*100):0};
}
function trkNamazStreak(d){
  var ds=trkToday(), c=0;
  if(trkCountKeys(d.namaz[ds],TRK_PRAYERS)<TRK_PRAYERS.length) ds=trkShift(ds,-1);
  for(var i=0;i<365;i++){
    if(trkCountKeys(d.namaz[ds],TRK_PRAYERS)===TRK_PRAYERS.length){ c++; ds=trkShift(ds,-1); } else break;
  }
  return c;
}
function trkToggle(d,bucket,ds,key,on){
  d[bucket][ds]=d[bucket][ds]||{};
  if(on) d[bucket][ds][key]=1; else delete d[bucket][ds][key];
  if(!Object.keys(d[bucket][ds]).length) delete d[bucket][ds];
}
function trkItem(iconHtml,label,sub,done,onToggle,onDelete){
  var wrap=document.createElement('div'); wrap.className='trk2-item';
  var b=document.createElement('button'); b.type='button'; b.className='trk2-row'+(done?' on':'');
  b.setAttribute('role','switch'); b.setAttribute('aria-checked',done?'true':'false');
  b.innerHTML='<span class="trk2-ico">'+iconHtml+'</span><span class="trk2-txt"><b>'+label+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span><span class="trk2-chk">{{check}}</span>';
  b.onclick=function(){ onToggle(!done); };
  wrap.appendChild(b);
  if(onDelete){
    var del=document.createElement('button'); del.type='button'; del.className='trk2-del'; del.setAttribute('aria-label','মুছে ফেলুন'); del.innerHTML='{{delete}}';
    del.onclick=onDelete; wrap.appendChild(del);
  }
  return wrap;
}
function trkCard(sec,iconTok,title,count,sub){
  var c=document.createElement('section'); c.className='trk2-card'; c.setAttribute('data-trk-sec',sec);
  var h=document.createElement('div'); h.className='trk2-card-h';
  h.innerHTML='<span class="trk2-card-ico">'+iconTok+'</span><h3>'+title+'</h3>'+(count?'<span class="trk2-cnt">'+count+'</span>':'');
  c.appendChild(h);
  if(sub){ var s=document.createElement('div'); s.className='trk2-card-sub'; s.textContent=sub; c.appendChild(s); }
  return c;
}
function trkBuildStrip(d,root){
  var strip=document.createElement('div'); strip.className='trk2-strip'; strip.setAttribute('role','group'); strip.setAttribute('aria-label','দিন বাছাই করুন');
  var labels=['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'], td=trkToday();
  for(var i=-6;i<=0;i++){
    // An older picked date takes the first slot so it stays visible
    var ds=(i===-6 && trkSel<trkShift(td,-6))?trkSel:trkShift(td,i), dt=new Date(ds+'T00:00:00'), st=trkDayStat(d,ds);
    var b=document.createElement('button'); b.type='button';
    b.className='trk2-day'+(ds===trkSel?' sel':'')+(ds===td?' today':'');
    b.setAttribute('aria-pressed',ds===trkSel?'true':'false');
    b.setAttribute('aria-label',trkFmtDate(ds)+', '+trkBn(st.pct)+'% সম্পন্ন');
    b.innerHTML='<small>'+(ds===td?'আজ':labels[dt.getDay()])+'</small><span class="trk2-day-ring" style="--p:'+st.pct+'"><b>'+trkBn(dt.getDate())+'</b></span>';
    (function(k){ b.onclick=function(){ trkSel=k; trkPaint(root); }; })(ds);
    strip.appendChild(b);
  }
  return strip;
}
/* Add sheet: one place for suggestions, the amal / habit choice, name, icon and (for habits) the weekdays. */
function trkAddHabit(d,root){
  var SUGGEST=[['spa','পানি খাওয়া'],['fitness_center','ব্যায়াম'],['self_improvement','সকালের দোয়া'],['menu_book','কুরআন পড়া']];
  var ICONS=['auto_stories','language','menu_book','calculate','self_care','work','category','quiz','translate','favorite','self_improvement','fitness_center','exercise','timer','airwave','air','accessibility_new','directions_run','school','book','star','bolt','spa','sports_gymnastics'];
  var COLORS=['#3B9DFF','#8B5CF6','#3B82F6','#06B6D4','#F59E0B','#10B981','#EF4444','#EC4899','#14B8A6','#F97316','#6366F1','#A855F7'];
  var WEEK=['শুক্র','শনি','রবি','সোম','মঙ্গল','বুধ','বৃহ'];
  var pick={icon:'auto_stories',color:'#3B9DFF',days:[0,1,2,3,4,5,6]};
  var taken=trkLoad().habits.map(function(h){ return h.name; });
  qxSheet('নতুন যোগ করুন',function(box,close){
    var free=SUGGEST.filter(function(x){ return taken.indexOf(x[1])<0; });
    var inp=mk('input','qx-input'); inp.type='text'; inp.maxLength=40; inp.placeholder='নাম লিখুন'; inp.setAttribute('aria-label','নাম');
    if(free.length){
      box.appendChild(mk('div','trk2-lbl','সাজেশন'));
      var sug=mk('div','trk2-sugg');
      free.forEach(function(x){
        var b=mk('button','trk2-sug'); b.type='button'; b.innerHTML='{{'+x[0]+'}} '+x[1];
        b.onclick=function(){ inp.value=x[1]; pick.icon=x[0]; paintIcons(); inp.focus(); };
        sug.appendChild(b);
      });
      box.appendChild(sug);
    }
    function select(list){ var x=mk('select','qx-input'); list.forEach(function(o){ var op=mk('option','',o[1]); op.value=o[0]; x.appendChild(op); }); return x; }
    var track=select([['task','কাজ'],['amount','পরিমাণ'],['time','সময় (মিনিট)']]); track.setAttribute('aria-label','ট্র্যাক');
    var nameRow=mk('div','trk2-name-row'); nameRow.append(inp,track); box.appendChild(nameRow);

    // Icon and color grids stay closed; only one is open at a time
    var open='';
    var pickRow=mk('div','trk2-pick-row');
    var iconBtn=trkBtn('qx-input trk2-pick','',function(){ toggle('icon'); });
    var colorBtn=trkBtn('qx-input trk2-pick','',function(){ toggle('color'); });
    pickRow.append(iconBtn,colorBtn); box.appendChild(pickRow);
    var icons=mk('div','trk2-icons'), color=mk('div','trk2-colors'); box.append(icons,color);
    function paintOpen(){
      icons.hidden=open!=='icon'; color.hidden=open!=='color';
      iconBtn.setAttribute('aria-expanded',String(open==='icon'));
      colorBtn.setAttribute('aria-expanded',String(open==='color'));
    }
    function toggle(which){ open=open===which?'':which; paintOpen(); }
    function paintIcons(){
      iconBtn.innerHTML='<span class="trk2-pick-ico">{{'+pick.icon+'}}</span><span>আইকন</span><span class="trk2-pick-arrow">{{expand_more}}</span>';
      icons.textContent='';
      ICONS.forEach(function(ic){
        var b=mk('button','trk2-ic'+(pick.icon===ic?' on':'')); b.type='button'; b.innerHTML='{{'+ic+'}}'; b.setAttribute('aria-label',ic); b.setAttribute('aria-pressed',pick.icon===ic?'true':'false');
        b.onclick=function(){ pick.icon=ic; open=''; paintIcons(); paintOpen(); };
        icons.appendChild(b);
      });
    }
    function paintColors(){
      colorBtn.innerHTML='<i class="trk2-pick-dot" style="background:'+pick.color+'"></i><span>রং</span><span class="trk2-pick-arrow">{{expand_more}}</span>';
      color.textContent='';
      COLORS.forEach(function(c){
        var b=trkBtn(pick.color===c?'on':'','',function(){ pick.color=c; open=''; paintColors(); paintOpen(); },'রং '+c);
        b.style.background=c; b.setAttribute('aria-pressed',pick.color===c?'true':'false'); color.appendChild(b);
      });
    }

    var wdWrap=mk('div'); wdWrap.appendChild(mk('div','trk2-lbl','কোন কোন বার'));
    var wd=mk('div','trk2-wd');
    function paintWeek(){
      wd.textContent='';
      WEEK.forEach(function(name,k){
        var on=pick.days.indexOf(k)>=0;
        var b=mk('button','trk2-wdb'+(on?' on':''),name); b.type='button'; b.setAttribute('aria-pressed',on?'true':'false');
        b.onclick=function(){ pick.days=on?pick.days.filter(function(x){ return x!==k; }):pick.days.concat(k); paintWeek(); };
        wd.appendChild(b);
      });
    }
    wdWrap.appendChild(wd); box.appendChild(wdWrap);

    var more=mk('div'); box.appendChild(more);
    function field(label,el,parent){ el.setAttribute('aria-label',label); (parent||more).append(mk('div','trk2-lbl',label),el); return el; }
    function input(type,value){ var x=mk('input','qx-input'); x.type=type; if(value!=null) x.value=value; return x; }
    var amount=input('number',1); amount.min='1'; amount.max='100000';
    var unit=input('text',''); unit.maxLength=10; unit.placeholder='একক (যেমন গ্লাস)';
    var target=mk('div','trk2-two'); target.append(amount,unit); field('লক্ষ্য',target);
    var repeat=field('পুনরাবৃত্তি',select([['weekdays','নির্বাচিত বার'],['fewdays','কয়েক দিন পরপর'],['weekly','সাপ্তাহিক'],['monthly','মাসিক'],['multiple','সপ্তাহ/মাসে কয়েক দিন']]));
    var num=input('number',1); num.min='1';
    var numWrap=mk('div'); more.appendChild(numWrap); field('সংখ্যা',num,numWrap);
    var weekDay=select(['রবি','সোম','মঙ্গল','বুধ','বৃহস্পতি','শুক্র','শনি'].map(function(n,k){ return [k,n+'বার']; })); weekDay.value='5';
    var dayWrap=mk('div'); more.appendChild(dayWrap); field('কোন বার',weekDay,dayWrap);
    var period=select([['week','প্রতি সপ্তাহে'],['month','প্রতি মাসে']]);
    var perWrap=mk('div'); more.appendChild(perWrap); field('সময়কাল',period,perWrap);
    var start=field('শুরুর তারিখ',input('date',trkToday()));
    var end=field('শেষ তারিখ (খালি রাখলে চলতে থাকবে)',input('date',''));
    start.classList.add('trk2-date'); end.classList.add('trk2-date');
    var NUM={weekdays:['কত সপ্তাহ পরপর',1,52],fewdays:['কত দিন পরপর',2,365],weekly:['কত সপ্তাহ পরপর',1,52],monthly:['মাসের কত তারিখে',1,31],multiple:['কয় দিন',3,31]};
    function paintRepeat(reset){
      var r=repeat.value, c=NUM[r];
      numWrap.firstChild.textContent=c[0]; num.setAttribute('aria-label',c[0]); num.max=c[2]; if(reset) num.value=c[1];
      wdWrap.hidden=r!=='weekdays'; dayWrap.hidden=r!=='weekly'; perWrap.hidden=r!=='multiple';
      target.hidden=target.previousSibling.hidden=track.value==='task';
      unit.hidden=track.value==='time';
    }
    repeat.onchange=function(){ paintRepeat(true); };
    track.onchange=function(){ paintRepeat(false); };

    var save=mk('button','qx-btn trk2-sheet-save','সংরক্ষণ করুন'); save.type='button';
    save.onclick=function(){
      var name=inp.value.trim();
      if(!name){ inp.focus(); return; }
      if(name.length>40){ showToast('নামের সর্বোচ্চ ৪০ অক্ষর'); return; }
      var fresh=trkLoad();
      if(fresh.habits.length>=100){ showToast('সর্বোচ্চ ১০০টি যোগ করা যাবে'); return; }
      if(fresh.habits.some(function(h){ return h.name===name; })){ showToast('এটি আগে থেকেই আছে'); return; }
      var item={id:Date.now(),name:name,icon:pick.icon,days:{}};
      {
        var r=repeat.value, n=Number(num.value);
        if(r==='weekdays' && !pick.days.length){ showToast('অন্তত একটা বার বেছে নিন'); return; }
        if(!Number.isInteger(n) || n<1 || n>NUM[r][2]){ showToast('সঠিক সংখ্যা দিন'); num.focus(); return; }
        if(!start.value || (end.value && end.value<start.value)){ showToast('তারিখ ঠিক করুন'); return; }
        item.repeatType=r; item.startDate=start.value; item.color=pick.color;
        item.endAt=end.value?{type:'date',date:end.value}:{type:'never'};
        item.repeatConfig=r==='weekdays'?{everyWeek:n}:r==='fewdays'?{every:n}:r==='weekly'?{every:n,day:Number(weekDay.value)}:r==='monthly'?{day:n}:{days:n,period:period.value};
        if(r==='weekdays'){ item.weekDays=pick.days.slice().sort(function(a,b){ return a-b; }); item.goal=item.weekDays.length; }
        item.track=track.value;
        if(track.value!=='task'){
          if(!(Number(amount.value)>0)){ showToast('লক্ষ্য দিন'); amount.focus(); return; }
          item.trackVal=String(amount.value); item.trackUnit=track.value==='time'?'মিনিট':unit.value.trim();
        }
      }
      fresh.habits.push(item);
      if(trkSave(fresh)){ close(); trkPaint(root); }
    };
    inp.onkeydown=function(e){ if(e.key==='Enter') save.onclick(); };
    var actions=mk('div','trk2-actions'), cancel=mk('button','qx-btn ghost','বাতিল');
    cancel.type='button'; cancel.onclick=close;
    actions.append(cancel,save); box.appendChild(actions);
    paintIcons(); paintColors(); paintOpen(); paintWeek(); paintRepeat(false);
  });
}
/* Top row: calendar, day streak, month. */
function trkBtn(cls,html,fn,label){
  var b=mk('button',cls); b.type='button'; b.innerHTML=html; b.onclick=fn;
  if(label) b.setAttribute('aria-label',label);
  return b;
}
/* Consecutive days with at least one completed item; an empty today does not break it. */
function trkDayStreak(d){
  var td=trkToday(), c=0;
  for(var i=0;i<365;i++){
    if(trkDayStat(d,trkShift(td,-i)).done) c++;
    else if(i) break;
  }
  return c;
}
function trkOpenCalendar(d,root,ym){
  qxSheet('তারিখ বাছাই করুন',function(box,close){
    var td=trkToday(), first=new Date(ym+'-01T00:00:00');
    var startDay={sunday:0,monday:1,friday:5,saturday:6}[(d.settings||{}).weekStart||'friday'];
    var go=function(n){ var m=new Date(first.getFullYear(),first.getMonth()+n,1); close(); trkOpenCalendar(d,root,trkKey(m).slice(0,7)); };
    var nav=mk('div','trk2-cal-nav');
    var next=trkBtn('trk2-top-btn','{{chevron_right}}',function(){ go(1); },'পরের মাস'); next.disabled=ym>=td.slice(0,7);
    nav.append(trkBtn('trk2-top-btn','{{chevron_left}}',function(){ go(-1); },'আগের মাস'),
      mk('b','',first.toLocaleDateString('bn-BD',{month:'long',year:'numeric'})),next);
    var grid=mk('div','trk2-cal'), names=['র','সো','ম','বু','বৃ','শু','শ'];
    for(var i=0;i<7;i++) grid.appendChild(mk('small','',names[(startDay+i)%7]));
    for(var j=0;j<(first.getDay()-startDay+7)%7;j++) grid.appendChild(mk('span'));
    var last=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
    for(var n=1;n<=last;n++){
      (function(ds,n){
        var b=trkBtn(ds===trkSel?'sel':'',trkBn(n),function(){ trkSel=ds; close(); trkPaint(root); });
        b.disabled=ds>td; grid.appendChild(b);
      })(ym+'-'+String(n).padStart(2,'0'),n);
    }
    box.append(nav,grid);
  });
}
/* Bottom bar: stats, add, iron will, settings. */
function trkBuildBar(d,root){
  var bar=mk('div','trk2-bar');
  bar.append(
    trkBtn('','{{home}}<small>হোম</small>',function(){ if(typeof setMode==='function') setMode('home'); }),
    trkBtn(trkView==='stats'?'on':'','{{q_stats}}<small>পরিসংখ্যান</small>',function(){ if(trkView==='stats') trkCloseStats(root); else trkOpenStats(); }),
    trkBtn('trk2-bar-add','{{add}}',function(){ trkAddHabit(d,root); },'নতুন যোগ করুন'),
    trkBtn('trk2-bar-islah'+(trkView==='islah'?' on':''),'{{military_tech}}<small>ইসলাহ</small>',function(){ trkView=trkView==='islah'?'main':'islah'; trkPaint(root); }),
    trkBtn('','{{settings}}<small>সেটিংস</small>',function(){ trkOpenSettings(root); }));
  return bar;
}
function trkOpenSettings(root){
  qxSheet('ট্র্যাকার সেটিংস',function(box,close){
    var set=trkLoad().settings;
    var WEEK=[['friday','শুক্র'],['saturday','শনি'],['sunday','রবি'],['monday','সোম']];
    var save=function(k,v){ window.qxTrackerStore.update(function(x){ x.settings[k]=v; }); set=trkLoad().settings; trkPaint(root); };
    var group=function(title){ box.appendChild(mk('h4','trk-rep-h',title)); var g=mk('div','trk2-sg'); box.appendChild(g); return g; };
    // Switch row; get/flip read and change the stored value
    var sw=function(g,title,sub,get,flip){
      var b=mk('button','trk2-srow'); b.type='button'; b.setAttribute('role','switch');
      b.innerHTML='<span class="trk2-st"><b>'+title+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span><i class="trk2-sw"></i>';
      var sync=function(){ b.setAttribute('aria-checked',get()?'true':'false'); b.classList.toggle('on',!!get()); };
      b.onclick=function(){ flip(); sync(); }; sync(); g.appendChild(b);
    };
    var link=function(g,title,sub,fn,cls){
      var b=mk('button','trk2-srow'+(cls?' '+cls:'')); b.type='button';
      b.innerHTML='<span class="trk2-st"><b>'+title+'</b><small>'+sub+'</small></span>{{chevron_right}}';
      b.onclick=fn; g.appendChild(b);
    };
    var openApp=function(type){ close(); if(window.openGridPopup) window.openGridPopup(type); };

    var g1=group('কী কী দেখাবেন');
    [['namaz','নামাজ'],['dhikr','জিকির ও দোয়া'],['roza','রোজা'],['quran','কুরআন, খতম, হিফজ'],['habits','আমল ও হ্যাবিট']].forEach(function(c){
      var shown=function(){ return (set.hidden||[]).indexOf(c[0])<0; };
      sw(g1,c[1],'',shown,function(){
        var h=set.hidden||[];
        save('hidden',shown()?h.concat(c[0]):h.filter(function(k){ return k!==c[0]; }));
      });
    });

    var g2=group('আচরণ');
    sw(g2,'সেলিব্রেশন ইফেক্ট','সব আমল শেষ হলে',function(){ return set.celebration; },function(){ save('celebration',!set.celebration); });
    sw(g2,'ভাইব্রেশন','টিক দিলে হালকা কাঁপুনি',function(){ return set.haptics; },function(){ save('haptics',!set.haptics); });
    var wk=mk('div','trk2-srow-col'); wk.appendChild(mk('div','trk2-st')).innerHTML='<b>সপ্তাহ শুরু</b><small>ক্যালেন্ডারে প্রথম দিন</small>';
    var seg=mk('div','trk2-seg w4'); wk.appendChild(seg);
    WEEK.forEach(function(w){
      var b=mk('button',set.weekStart===w[0]?'on':'',w[1]); b.type='button';
      b.onclick=function(){ save('weekStart',w[0]); seg.querySelectorAll('button').forEach(function(x){ x.classList.toggle('on',x===b); }); };
      seg.appendChild(b);
    });
    g2.appendChild(wk);

    var g3=group('আরও');
    link(g3,'হোম কার্ডের লক্ষ্য','লক্ষ্য % ও রঙ',function(){ close(); trkOpenCardCustomize(); });
    link(g3,'রিমাইন্ডার','প্রতিদিনের সময় ঠিক করুন',function(){ close(); var card=typeof qxBuildRemindersCard==='function'&&qxBuildRemindersCard(); if(card) qxSheet('রিমাইন্ডার',function(b){ b.appendChild(card); }); });
    link(g3,'লোকাল ব্যাকআপ','JSON ফাইলে ব্যাকআপ ও রিস্টোর',function(){ openApp('backup-local'); });
    link(g3,'Cloud Sync','Google Account দিয়ে ব্যাকআপ',function(){ openApp('backup-cloud'); });

    var g4=group('বিপজ্জনক');
    link(g4,'ট্র্যাকার রিসেট','নামাজ, রোজা, জিকির ও হ্যাবিট মুছুন',function(){
      close(); window.qxShowConfirm('ট্র্যাকারের সব হিসাব ও হ্যাবিট মুছে যাবে। নিশ্চিত?',function(){ window.qxTrackerStore.update(function(x){ x.namaz={}; x.roza={}; x.dhikr={}; x.habits=[]; }); trkPaint(root); },null,{title:'ট্র্যাকার রিসেট',okLabel:'মুছে ফেলুন',danger:true});
    },'danger');
  });
}
/* Confetti once per day when everything due today is done. */
// Last seen done state per date, so only a live incomplete to complete change celebrates
var trkSeen={};
function trkCelebrate(d,st){
  var done=st.pct>=100, was=trkSeen[trkSel];
  trkSeen[trkSel]=done;
  if(!done || was!==false || !d.settings || !d.settings.celebration || !document.body.animate) return;
  for(var i=0;i<24;i++){
    var p=mk('i','trk2-confetti'); p.textContent=['🎉','✨','⭐'][i%3]; p.style.left=(Math.random()*96)+'vw';
    document.body.appendChild(p);
    p.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(90vh) rotate(360deg)',opacity:0}],{duration:1200+Math.random()*900,easing:'ease-in'}).onfinish=(function(el){ return function(){ el.remove(); }; })(p);
  }
}
var trkView='main', trkStatsTab=0;
function trkPaint(root){
  if(trkView==='islah'){ trkPaintIslah(root); return; }
  if(trkView==='stats'){ trkPaintStats(root); return; }
  var y=window.scrollY, d=trkLoad(), td=trkToday();
  if(!trkSel || trkSel>td) trkSel=td;
  var ds=trkSel, isToday=(ds===td), st=trkDayStat(d,ds), streak=trkNamazStreak(d);
  root.textContent='';

  // Hero: text on the left, progress ring on the right
  var head=document.createElement('div'); head.className='trk-head';
  var sum=mk('div','trk2-hero-sum');
  sum.innerHTML='<div class="trk2-hero-txt"><small>'+trkFmtDate(ds)+'</small>'
    +'<div class="trk2-hero-big">'+trkBn(st.done)+'/'+trkBn(st.total)+'</div>'
    +'<div class="trk2-hero-meta">'+(isToday?'আজকের আমল':'আগের দিনের আমল')+' সম্পন্ন</div></div>'
    +'<div class="trk2-hero-ring" style="--p:'+st.pct+'%"><span>'+trkBn(st.pct)+'%</span></div>';
  var chips=document.createElement('div'); chips.className='trk2-hero-chips';
  chips.innerHTML='<span class="trk2-chip">🔥 '+trkBn(trkDayStreak(d))+' দিন</span>'
    +'<span class="trk2-chip">{{i_mosque}} নামাজ '+trkBn(streak)+' দিন</span>';
  if(!isToday){
    var back=document.createElement('button'); back.type='button'; back.className='trk2-chip trk2-chip-btn'; back.innerHTML='{{restart_alt}} আজকে ফিরুন';
    back.onclick=function(){ trkSel=td; trkPaint(root); }; chips.appendChild(back);
  }
  sum.firstChild.appendChild(chips);
  head.appendChild(sum); root.appendChild(head);

  // Day strip
  root.appendChild(trkBuildStrip(d,root));

  // Namaz
  var last7=0; for(var i=0;i<7;i++){ last7+=trkCountKeys(d.namaz[trkShift(ds,-i)],TRK_PRAYERS); }
  var nc=trkCard('namaz','{{i_mosque}}','নামাজ',trkBn(st.n)+'/'+trkBn(TRK_PRAYERS.length),'গত ৭ দিনে মোট '+trkBn(last7)+' ওয়াক্ত');
  TRK_PRAYERS.forEach(function(p){
    nc.appendChild(trkItem('{{'+p[2]+'}}',p[1],'',!!(d.namaz[ds]||{})[p[0]],function(v){ trkToggle(d,'namaz',ds,p[0],v); trkSave(d); trkPaint(root); }));
  });
  root.appendChild(nc);

  // Fasting: its own prominent card right after namaz
  var monthKey=ds.slice(0,7), monthCount=0, rozaAll=0;
  Object.keys(d.roza).forEach(function(k){ if(d.roza[k]){ rozaAll++; if(k.slice(0,7)===monthKey) monthCount++; } });
  var rozaOn=!!d.roza[ds];
  var rc=document.createElement('section'); rc.className='trk2-card trk2-roza'+(rozaOn?' on':''); rc.setAttribute('data-trk-sec','roza');
  rc.innerHTML='<div class="trk2-card-h"><span class="trk2-card-ico">{{i_ramadan}}</span><h3>রোজা</h3><span class="trk2-cnt">এই মাসে '+trkBn(monthCount)+'টি</span></div>';
  var rb=document.createElement('button'); rb.type='button'; rb.className='trk2-roza-btn';
  rb.setAttribute('role','switch'); rb.setAttribute('aria-checked',rozaOn?'true':'false');
  rb.innerHTML='<span>'+(rozaOn?'রোজা রেখেছি, আলহামদুলিল্লাহ':'রোজা রেখেছি')+'</span><span class="trk2-chk">{{check}}</span>';
  rb.onclick=function(){ if(rozaOn) delete d.roza[ds]; else d.roza[ds]=1; trkSave(d); trkPaint(root); };
  rc.appendChild(rb);
  var rs=document.createElement('div'); rs.className='trk2-card-sub'; rs.textContent='মোট '+trkBn(rozaAll)+'টি রোজা · নফল ও কাজা'; rc.appendChild(rs);
  root.appendChild(rc);

  // Dhikr
  var zc=trkCard('dhikr','{{q_tasbih}}','জিকির ও দোয়া',trkBn(st.z)+'/'+trkBn(TRK_DHIKR.length),'');
  TRK_DHIKR.forEach(function(z){
    zc.appendChild(trkItem('{{'+z[2]+'}}',z[1],'',!!(d.dhikr[ds]||{})[z[0]],function(v){ trkToggle(d,'dhikr',ds,z[0],v); trkSave(d); trkPaint(root); }));
  });
  root.appendChild(zc);


  // Quran, Khatam and Hifz: one card, three equal tiles (only today: reading goal data belongs to today)
  if(isToday){
    var rd=0, tg=10; try{ if(typeof goalData!=='undefined'){ if(goalData.date===td) rd=goalData.readKeys?goalData.readKeys.length:0; tg=goalData.target||10; } }catch(e){}
    var mem={}; try{ mem=JSON.parse(localStorage.getItem('quranix_hifz_mem')||'{}'); }catch(e){}
    var kh=null; try{ kh=JSON.parse(localStorage.getItem('quranix_khatam')||'null'); }catch(e){}
    var goQuran=function(){ if(typeof setMode==='function') setMode('quran'); };
    var readPct=tg>0?Math.min(100,Math.round(rd/tg*100)):0;
    var mkTile=function(icon,title,val,pct,fn){
      var t=document.createElement('button'); t.type='button'; t.className='trk2-tile';
      var value=Math.max(0,Math.min(100,Number(pct)||0));
      t.innerHTML='<span class="trk2-tile-ico">'+icon+'</span><b>'+title+'</b><small>'+val+'</small>'
        +'<span class="trk2-prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+value+'"><i style="width:'+value+'%"></i></span>';
      t.onclick=fn; return t;
    };
    var qc=trkCard('quran','{{menu_book}}','কুরআন','','');
    var tiles=document.createElement('div'); tiles.className='trk2-tiles';
    tiles.appendChild(mkTile('{{menu_book}}','কুরআন পড়া',trkBn(rd)+'/'+trkBn(tg)+' আয়াত',readPct,goQuran));
    var khDone=(kh&&typeof kh.bits==='string'&&/^[01]{6236}$/.test(kh.bits))?(kh.bits.match(/1/g)||[]).length:0;
    var meta=window.SURAH_META||[];
    var memCount=Object.keys(mem).filter(function(key){
      var parts=key.split(':'),surah=Number(parts[0]),ayah=Number(parts[1]),info=meta[surah-1];
      return parts.length===2&&info&&Number(info.n)===surah&&Number.isInteger(ayah)&&ayah>=1&&ayah<=Number(info.ayahs);
    }).length;
    var ofAll=function(n){ return Math.min(100,Math.round(n/6236*100)); };
    tiles.appendChild(mkTile('{{calendar_month}}','খতম প্ল্যান',(kh&&kh.days)?trkBn(kh.days)+' দিনের প্ল্যান':'প্ল্যান নেই',ofAll(khDone),function(){ if(typeof window.renderKhatamPopup==='function') window.renderKhatamPopup(); else goQuran(); }));
    var hifzPlan=qxHifzPlanLoad();
    var hifzLabel=hifzPlan?trkBn(hifzPlan.dailyNew)+' নতুন/দিন · '+trkBn(memCount)+'টি মুখস্থ':'প্ল্যান তৈরি করুন';
    tiles.appendChild(mkTile('{{psychology}}','হিফজ',hifzLabel,ofAll(memCount),function(){qxHifzOpenPlan(root);}));
    qc.appendChild(tiles);
    var goalBtn=document.createElement('button'); goalBtn.type='button'; goalBtn.className='trk2-goal-btn';
    goalBtn.textContent='দিনে কত আয়াত পড়বেন: '+trkBn(tg);
    goalBtn.onclick=function(){ qxOpenReadGoal(function(){ trkPaint(root); }); };
    qc.appendChild(goalBtn);
    var readBtn=document.createElement('button');readBtn.type='button';readBtn.className='trk2-read-today';
    readBtn.textContent='আজকের পড়া দেখুন';
    readBtn.onclick=function(){ if(typeof window.qxOpenKhatamPage==='function') window.qxOpenKhatamPage(); else if(typeof window.renderKhatamPopup==='function') window.renderKhatamPopup(); };
    qc.appendChild(readBtn);root.appendChild(qc);
  }

  // Amal and habits (daily ones always; weekday habits only on their days)
  var dueH=trkDueHabits(d,ds).sort(function(a,b){ return Number(!!(a.days&&a.days[ds]))-Number(!!(b.days&&b.days[ds])); }); // pending first
  var hc=trkCard('habits','{{star:f}}','আমল ও হ্যাবিট',dueH.length?trkBn(st.h)+'/'+trkBn(dueH.length):'','');
  if(!dueH.length){ var e=document.createElement('div'); e.className='trk2-empty'; e.textContent=d.habits.length?'এই দিনে কোনো হ্যাবিট নির্ধারিত নেই':'এখনো কিছু যোগ করা হয়নি'; hc.appendChild(e); }
  dueH.forEach(function(h){
    var row=trkItem(trkIcon(h),qxEscapeHtml(h.name),'স্ট্রিক: '+trkBn(trkHabitStreak(h,ds))+' দিন'+(h.trackVal&&h.track!=='task'?' · লক্ষ্য '+trkBn(h.trackVal)+' '+qxEscapeHtml(h.trackUnit||''):''),!!(h.days&&h.days[ds]),
      function(v){ h.days=h.days||{}; if(v) h.days[ds]=1; else delete h.days[ds]; trkSave(d); trkPaint(root); },
      function(){ window.qxShowConfirm('“'+h.name+'” মুছে ফেলতে চান?',function(){ d.habits=d.habits.filter(function(x){ return x.id!==h.id; }); trkSave(d); trkPaint(root); },null,{ title:'মুছে ফেলুন', okLabel:'মুছে ফেলুন', danger:true }); });
    if(h.color) row.querySelector('.trk2-ico').style.boxShadow='inset 0 0 0 2px '+h.color;
    hc.appendChild(row);
  });
  root.appendChild(hc);

  // Keep the requested groups in Quran, dhikr, and habits order.
  if(isToday && typeof qc!=='undefined') root.insertBefore(qc,nc);
  root.insertBefore(zc,nc);
  root.insertBefore(hc,nc);

  var note=document.createElement('div'); note.className='note'; note.style.textAlign='center';
  note.textContent='ট্র্যাকার ডিভাইসে স্বয়ংক্রিয়ভাবে সেভ হয় এবং Quranix JSON ব্যাকআপের সাথেও সংরক্ষিত থাকে।';
  root.appendChild(note);
  var bar=trkBuildBar(d,root), hidden=d.settings.hidden||[];
  root.querySelectorAll('[data-trk-sec]').forEach(function(c){ if(hidden.indexOf(c.getAttribute('data-trk-sec'))>=0) c.remove(); });
  root.appendChild(bar);
  if(isToday) trkCelebrate(d,st);

  window.scrollTo(0,y);
}
function renderTracker(){
  if(typeof showOther==='function') showOther('{{bar_chart}} ট্র্যাকার');
  trkSel=trkToday(); trkView='main'; trkStatsTab=0;
  var appEl=document.getElementById('app');
  var root=document.createElement('div'); root.className='trk2';
  appEl.appendChild(root);
  trkPaint(root);
}
/* ===== TRACKER v2 (phase 2): statistics page built from real data ===== */
function trkLongestNamazStreak(d,td){
  var best=0, cur=0;
  for(var i=364;i>=0;i--){
    if(trkCountKeys(d.namaz[trkShift(td,-i)],TRK_PRAYERS)===TRK_PRAYERS.length){ cur++; if(cur>best) best=cur; } else cur=0;
  }
  return best;
}
/* Statistics is its own tracker view, so Back returns to the tracker. */
function trkOpenStats(){
  var root=document.querySelector('.trk2'); if(!root) return;
  trkView='stats';
  // One history entry only, also when coming from the Islah view
  if(window.qxNav && !(history.state && history.state.qx==='subpage')) window.qxNav.pushSubPage(function(){ trkView='main'; trkPaint(root); },'tracker:stats');
  trkPaint(root); window.scrollTo(0,0);
}
function trkCloseStats(root){
  if(window.qxNav && history.state && history.state.qx==='subpage'){ history.back(); return; }
  trkView='main'; trkPaint(root); window.scrollTo(0,0);
}
/* Last 12 months, oldest first; each bar is that month's average daily completion. */
function trkYearChart(d,td){
  var names=['জানু','ফেব','মার্চ','এপ্রি','মে','জুন','জুল','আগ','সেপ','অক্ট','নভে','ডিসে'];
  var y=Number(td.slice(0,4)), m=Number(td.slice(5,7))-1, h='';
  for(var i=11;i>=0;i--){
    var first=new Date(y,m-i,1), ym=trkKey(first).slice(0,7), sum=0, n=0;
    var len=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
    for(var day=1;day<=len;day++){
      var k=ym+'-'+String(day).padStart(2,'0'); if(k>td) break;
      sum+=trkDayStat(d,k).pct; n++;
    }
    var pct=n?Math.round(sum/n):0, label=names[first.getMonth()];
    h+='<div class="trk-bar'+(i===0?' today':'')+'" aria-label="'+label+' '+trkBn(first.getFullYear())+', '+trkBn(pct)+'%"><span>'+trkBn(pct)+'</span><div class="trk-bar-col"><i style="height:'+Math.max(2,pct)+'%;background:'+(pct?'var(--qx-main-color)':'var(--qx-border)')+'"></i></div><span>'+label+'</span></div>';
  }
  return '<h4 class="trk-rep-h">শেষ ১২ মাসের গড় (%)</h4><div class="trk-bars trk2-year">'+h+'</div>';
}
function trkPaintStats(root){
  var y=window.scrollY, d=trkLoad(), td=trkToday(), days=[], i;
  for(i=29;i>=0;i--){ var k=trkShift(td,-i); days.push({ds:k,st:trkDayStat(d,k)}); }
  var avg=function(list){ var s=0; list.forEach(function(x){ s+=x.st.pct; }); return list.length?Math.round(s/list.length):0; };
  var avg7=avg(days.slice(-7)), avg30=avg(days), longest=trkLongestNamazStreak(d,td);
  var fullNamaz=0, prayers=0, fullDhikr=0;
  days.forEach(function(x){ prayers+=x.st.n; if(x.st.n===TRK_PRAYERS.length) fullNamaz++; if(x.st.z===TRK_DHIKR.length) fullDhikr++; });
  var monthKey=td.slice(0,7), rozaMonth=0, rozaAll=0;
  Object.keys(d.roza).forEach(function(k){ if(d.roza[k]){ rozaAll++; if(k.slice(0,7)===monthKey) rozaMonth++; } });
  var week=days.slice(-7).map(function(x){ return x.st.pct/100; });
  var heat=days.map(function(x){
    var dn=Number(x.ds.slice(8,10));
    return '<span class="trk2-heat'+(x.ds===td?' today':'')+'" style="--a:'+(x.st.pct/100)+'" title="'+trkFmtDate(x.ds)+' — '+trkBn(x.st.pct)+'%" aria-label="'+trkFmtDate(x.ds)+', '+trkBn(x.st.pct)+'% সম্পন্ন">'+trkBn(dn)+'</span>';
  }).join('');
  var kv=function(l,v){ return '<div class="trk2-kv"><span>'+l+'</span><b>'+v+'</b></div>'; };
  var total=0, tracked={}, mins=0;
  d.habits.forEach(function(h){
    var keys=Object.keys(h.days||{}); total+=keys.length;
    keys.forEach(function(k){ tracked[k]=(tracked[k]||0)+1; });
    if(h.track==='time') mins+=keys.length*(Number(h.trackVal)||0);
  });
  var bestDay=Object.keys(tracked).sort(function(a,b){ return tracked[b]-tracked[a]; })[0];
  var cell=function(v,l){ return '<div class="trk2-stat"><b>'+v+'</b><span>'+l+'</span></div>'; };
  // Summary: similar figures sit together under one heading
  var group=function(t){ return '<h4 class="trk-rep-h">'+t+'</h4>'; };
  var html='<section data-pane="0">'
    +group('গড়')+'<div class="trk2-stats">'+cell(trkBn(avg7)+'%','৭ দিনের গড়')+cell(trkBn(avg30)+'%','৩০ দিনের গড়')+'</div>'
    +group('গত ৭ দিন')+trkBars(week,'var(--qx-main-color)')
    +group('স্ট্রিক')+'<div class="trk2-stats">'+cell(trkBn(trkDayStreak(d)),'বর্তমান স্ট্রিক')+cell(trkBn(longest),'সেরা নামাজ স্ট্রিক (দিন)')+'</div>'
    +group('হ্যাবিট')+'<div class="trk2-stats trk2-stats3">'
    +cell(trkBn(total),'হ্যাবিট সম্পন্ন (মোট)')+cell(trkBn(d.habits.length),'সক্রিয় হ্যাবিট')+cell(trkBn(Object.keys(tracked).length),'হ্যাবিট সম্পন্নের দিন')
    +cell(bestDay?trkFmtDate(bestDay):'-','সবচেয়ে বেশি হ্যাবিট সম্পন্নের দিন')+cell(trkBn(Math.floor(mins/60))+'ঘ '+trkBn(mins%60)+'মি','সময়-লক্ষ্য ধরে আনুমানিক')
    +'</div>'
    +'</section><section data-pane="1"><h4 class="trk-rep-h">গত ৩০ দিন</h4><div class="trk2-heatgrid">'+heat+'</div>'
    +'<h4 class="trk-rep-h">৩০ দিনের হিসাব</h4>'
    +kv('পাঁচ ওয়াক্ত পূর্ণ হওয়া দিন',trkBn(fullNamaz)+'/'+trkBn(30))
    +kv('মোট নামাজ পড়া',trkBn(prayers)+'/'+trkBn(30*TRK_PRAYERS.length))
    +kv('জিকির পূর্ণ হওয়া দিন',trkBn(fullDhikr)+'/'+trkBn(30))
    +kv('এই মাসের রোজা',trkBn(rozaMonth)+'টি')
    +kv('মোট রোজা (সব সময়)',trkBn(rozaAll)+'টি');
  html+='</section>';
  var habitHtml='';
  root.textContent='';
  var wrap=mk('div','trk2-statpage'); wrap.innerHTML=html;
  if(d.habits.length){
    d.habits.forEach(function(h){
      var c30=0, streak, j;
      for(j=0;j<30;j++){ if(h.days && h.days[trkShift(td,-j)]) c30++; }
      streak=trkHabitStreak(h,td);
      habitHtml+=kv(trkIcon(h)+' '+qxEscapeHtml(h.name),trkBn(c30)+'/'+trkBn(30)+' · স্ট্রিক '+trkBn(streak));
    });
  }
  if(!d.habits.length) habitHtml+='<div class="trk2-empty">এখনো কোনো হ্যাবিট যোগ করা হয়নি</div>';
  wrap.querySelector('[data-pane="0"]').insertAdjacentHTML('beforeend',habitHtml);
  var year=mk('section'); year.setAttribute('data-pane','2'); year.innerHTML=trkYearChart(d,td);
  wrap.appendChild(year);
  var tabs=mk('div','qx-trk-tabs'), panes=wrap.querySelectorAll('[data-pane]');
  var show=function(n){ trkStatsTab=n; panes.forEach(function(p,i){ p.hidden=i!==n; }); Array.prototype.forEach.call(tabs.children,function(t,i){ t.classList.toggle('on',i===n); }); };
  ['সারাংশ','৩০ দিন','বছর'].forEach(function(label,i){ tabs.appendChild(trkBtn('',label,function(){ show(i); })); });
  root.append(mk('h3','trk2-stat-title','ট্র্যাকার পরিসংখ্যান'),tabs,wrap,trkBuildBar(d,root));
  show(trkStatsTab);
  window.scrollTo(0,y);
}
window.trkOpenStats=trkOpenStats;
window.renderTracker=renderTracker; window.buildTrackerCard=buildTrackerCard;
// [TRACKER] end

// [ISLAH] start
/* Streak timer, goal, history and report; data lives in qxTrackerStore.iron. */
var QX_ISLAH_QUOTES=['একটি পরাজয়কে কখনো চূড়ান্ত পরাজয় ভেবো না।','প্রতিটি পরিষ্কার দিনই একটি বিজয়।','ভবিষ্যতের তুমি তোমাকে দেখছে।','অনুপ্রেরণার চেয়ে শৃঙ্খলা বড়।','একবারে একটি দিন। শক্ত থাকো।','তুমি তোমার তাড়নার চেয়ে শক্তিশালী।'];
var QX_ISLAH_DAY=86400000;
var qxIslahCache=null;
/* Cached so the 1s tick does not re-parse the whole tracker store. */
function qxIslahLoad(){
  if(qxIslahCache) return qxIslahCache;
  var S=window.qxTrackerStore, iron=S.get().iron;
  if(!iron.start){ S.update(function(x){ if(!x.iron.start) x.iron.start=Date.now(); }); iron=S.get().iron; }
  qxIslahCache=iron;
  return iron;
}
function qxIslahSave(fn){
  window.qxTrackerStore.update(function(x){ fn(x.iron); });
  qxIslahCache=null;
}
function qxIslahParts(ms){
  var s=Math.max(0,Math.floor(ms/1000));
  return {d:Math.floor(s/86400),h:Math.floor(s%86400/3600),m:Math.floor(s%3600/60),s:s%60};
}
function qxIslahPad(n){ return trkBn(String(n).padStart(2,'0')); }
function qxIslahCurDays(iron){ return Math.floor((Date.now()-iron.start)/QX_ISLAH_DAY); }
function qxIslahLongest(iron){
  var best=qxIslahCurDays(iron);
  iron.lapses.forEach(function(l){ var n=Math.floor((l.end-l.start)/QX_ISLAH_DAY); if(n>best) best=n; });
  return best;
}
/* Aggregate clean time, the last seven local days, and the current streak. */
function qxIslahStats(iron,now){
  now=now||Date.now();
  var start=Number(iron.start)||now, ranges=[];
  (iron.lapses||[]).forEach(function(l){
    var a=Number(l.start), b=Number(l.end);
    if(Number.isFinite(a)&&Number.isFinite(b)&&b>a){
      start=Math.min(start,a);
      ranges.push({start:a,end:b});
    }
  });
  ranges.sort(function(a,b){ return a.start-b.start; });
  var merged=[];
  ranges.forEach(function(r){
    r.start=Math.max(start,r.start); r.end=Math.min(now,r.end);
    if(r.end<=r.start) return;
    var last=merged[merged.length-1];
    if(last&&r.start<=last.end) last.end=Math.max(last.end,r.end);
    else merged.push({start:r.start,end:r.end});
  });
  var elapsed=Math.max(0,now-start), lapseMs=0;
  merged.forEach(function(r){ lapseMs+=r.end-r.start; });
  var cleanMs=Math.max(0,elapsed-lapseMs), week=0;
  var midnight=new Date(now); midnight.setHours(0,0,0,0);
  for(var i=6;i>=0;i--){
    var dayStart=midnight.getTime()-i*QX_ISLAH_DAY, dayEnd=dayStart+QX_ISLAH_DAY;
    var from=Math.max(dayStart,start), to=Math.min(dayEnd,now);
    if(to<=from) continue;
    var interrupted=merged.some(function(r){ return r.start<to&&r.end>from; });
    if(!interrupted) week++;
  }
  return {
    total:Math.floor(cleanMs/QX_ISLAH_DAY),
    week:week,
    streak:Math.max(0,Math.floor((now-(Number(iron.start)||now))/QX_ISLAH_DAY)),
    percent:elapsed?Math.round(cleanMs/elapsed*100):0
  };
}
function qxIslahReset(){
  qxIslahSave(function(iron){
    var now=Date.now();
    if(iron.start) iron.lapses.push({at:new Date(now).toISOString(),start:iron.start,end:now});
    iron.start=now;
  });
  if(window.qxTrackerStore.get().settings.haptics && navigator.vibrate) navigator.vibrate(40);
}
/* Write text only when it changed, to avoid needless DOM work every second. */
function qxIslahText(el,t){ if(el.textContent!==t) el.textContent=t; }
/* Ring colors live in CSS; JS only sets the sweep angle, and only when it changes. */
function qxIslahArc(el,pct){
  var deg=pct<=0?6:Math.round(Math.min(100,pct)/100*300);
  if(el.dataset.deg===String(deg)) return;
  el.dataset.deg=deg;
  el.style.setProperty('--qx-deg',deg+'deg');
}
function qxIslahSetGoal(done){
  qxSheet('লক্ষ্য ঠিক করুন',function(box,close){
    var p=mk('p','','কত দিন পরিষ্কার থাকতে চাও?'); p.style.color='var(--qx-meta-color)';
    var inp=mk('input','qx-input'); inp.type='number'; inp.min='1'; inp.max='3650'; inp.inputMode='numeric'; inp.value=qxIslahLoad().goalDays;
    var save=mk('button','qx-btn','সংরক্ষণ করুন'); save.type='button';
    save.onclick=function(){
      var v=Math.round(Number(inp.value));
      if(!Number.isFinite(v)||v<1||v>3650){ inp.focus(); if(typeof showToast==='function') showToast('১ থেকে ৩৬৫০ এর মধ্যে দিন'); return; }
      qxIslahSave(function(iron){ iron.goalDays=v; });
      close(); done();
    };
    box.append(p,inp,save);
  });
}
function qxIslahPaintReport(target){
  var periods=[['সাপ্তাহিক',7],['মাসিক',30],['ত্রৈমাসিক',90],['ছয় মাস',182]],cur=0;
  var tabs=mk('div','qx-trk-tabs qx-islah-period-tabs'),out=mk('div','qx-islah-report');
  function paint(){
    var iron=qxIslahLoad(),days=periods[cur][1],now=Date.now(),from=now-days*QX_ISLAH_DAY;
    var laps=iron.lapses.filter(function(l){return l.end>=from&&l.end<=now;}).length;
    var streak=qxIslahCurDays(iron),clean=Math.max(0,Math.min(streak,days)),pct=Math.round(clean/days*100);
    out.textContent='';
    var summary=mk('p','','পরিষ্কার দিন: '+trkBn(clean)+' · পদস্খলন: '+trkBn(laps)+' · বর্তমান স্ট্রিক: '+trkBn(streak)+' দিন');
    var track=mk('div','qx-islah-rbar'),fill=mk('i');fill.style.width=pct+'%';track.appendChild(fill);
    out.append(mk('b','','গত '+trkBn(days)+' দিন'),summary,track,mk('small','',trkBn(pct)+'% সফল'));
    Array.prototype.forEach.call(tabs.children,function(button,i){button.classList.toggle('on',i===cur);});
  }
  periods.forEach(function(period,i){tabs.appendChild(trkBtn('',period[0],function(){cur=i;paint();}));});
  target.append(tabs,out);paint();return paint;
}
function trkPaintIslah(root){
  qxIslahCache=null;
  var main=mk('div','qx-islah-main'), tick=null, sheetTick=null, sheetBox=null, closeSheet=null, qi=0, histYm=trkToday().slice(0,7);
  /* Each painter draws into the given target and may return a 1s tick function. */
  function paintHome(target){
    var progress=mk('section','qx-islah-progress'), progressHead=mk('div','qx-islah-progress-head');
    var progressLabel=mk('b','','লক্ষ্যের অগ্রগতি'), progressValue=mk('span');
    progressHead.append(progressLabel,progressValue);
    var progressBar=mk('div','qx-islah-progress-bar');
    var cleanBar=mk('i','clean'), lapseBar=mk('i','lapse'), remainingBar=mk('i','remaining');
    progressBar.append(cleanBar,lapseBar,remainingBar);
    var legend=mk('div','qx-islah-progress-legend');
    var cleanLabel=mk('span'), lapseLabel=mk('span'), remainingLabel=mk('span');
    [[cleanLabel,'clean'],[lapseLabel,'lapse'],[remainingLabel,'remaining']].forEach(function(item){
      var dot=mk('i',item[1]);legend.append(dot,item[0]);
    });
    progress.append(progressHead,progressBar,legend);
    var quote=mk('div','qx-islah-quote',QX_ISLAH_QUOTES[qi]);
    var overview=mk('div','qx-islah-overview');
    var metric=function(label,meta){
      var card=mk('div','qx-islah-stat-card'), value=mk('b'), caption=mk('small','',label);
      card.append(caption,value,mk('span','',meta)); overview.appendChild(card); return value;
    };
    var totalValue=metric('মোট','পরিষ্কার দিন'), weekValue=metric('এই সপ্তাহ','গত ৭ দিনে পরিষ্কার দিন');
    var streakValue=metric('ধারাবাহিকতা','বর্তমান স্ট্রিক · দিন'), percentValue=metric('শতাংশ','মোট সময়ের মধ্যে');
    target.append(progress,quote,overview);
    var n=0;
    return function(){
      var iron=qxIslahLoad(),clean=qxIslahCurDays(iron),summary=qxIslahStats(iron,Date.now()),seen=Object.create(null);
      qxIslahText(totalValue,trkBn(summary.total));
      qxIslahText(weekValue,trkBn(summary.week)+'/৭');
      qxIslahText(streakValue,trkBn(summary.streak));
      qxIslahText(percentValue,trkBn(summary.percent)+'%');
      iron.lapses.forEach(function(l){var date=new Date(Number(l.end));if(Number.isFinite(date.getTime()))seen[trkKey(date)]=1;});
      var lapseDays=Object.keys(seen).length, remaining=Math.max(0,Number(iron.goalDays||0)-clean), total=Math.max(1,clean+lapseDays+remaining);
      qxIslahText(progressValue,trkBn(clean)+' / '+trkBn(iron.goalDays)+' দিন');
      [[cleanBar,clean],[lapseBar,lapseDays],[remainingBar,remaining]].forEach(function(item){item[0].style.flexGrow=String(item[1]);});
      qxIslahText(cleanLabel,'পরিষ্কার '+trkBn(clean)+' দিন');qxIslahText(lapseLabel,'পদস্খলন '+trkBn(lapseDays)+' দিন');qxIslahText(remainingLabel,'বাকি '+trkBn(remaining)+' দিন');
      progressBar.setAttribute('aria-label','পরিষ্কার '+clean+' দিন, পদস্খলন '+lapseDays+' দিন, বাকি '+remaining+' দিন');
      progressBar.style.setProperty('--qx-islah-total',String(total));
      if(++n%8===0){ quote.classList.add('out'); setTimeout(function(){ qi=(qi+1)%QX_ISLAH_QUOTES.length; quote.textContent=QX_ISLAH_QUOTES[qi]; quote.classList.remove('out'); },450); }
    };
  }
  function paintGoal(target){
    var rings=mk('div','qx-islah-arcs'), nums=mk('div','qx-islah-gtime'), list=mk('div','qx-islah-glist');
    var o=mk('div','qx-islah-arc outer'), m=mk('div','qx-islah-arc mid'), c=mk('div','qx-islah-arc inner');
    [o,m,c].forEach(function(r){ qxIslahArc(r,0); });
    var reset=trkBtn('qx-islah-reset','{{restart_alt}}',function(){
      qxConfirm('টাইমার রিসেট করবেন? বর্তমান স্ট্রিক শেষ হয়ে ০ থেকে শুরু হবে।','রিসেট করুন',function(){ qxIslahReset(); paint(); });
    },'রিসেট');
    rings.append(o,m,c,nums,reset);
    var specs=[['flag','লক্ষ্য'],['military_tech','সর্বোচ্চ'],['local_fire_department','বর্তমান স্ট্রিক']];
    var rows=specs.map(function(spec){
      var card=mk('div','qx-islah-stat-card'), icon=mk('span','qx-islah-stat-icon'), label=mk('small','',spec[1]), val=mk('b'), meta=mk('span');
      icon.innerHTML='{{'+spec[0]+'}}';card.append(icon,label,val,meta);list.appendChild(card);
      return {value:val,meta:meta};
    });
    target.append(rings,list,trkBtn('qx-btn qx-islah-goalbtn','লক্ষ্য ঠিক করুন',function(){
      qxIslahSetGoal(function(){ paint(); });
    }));
    return function(){
      var it=qxIslahLoad(), p=qxIslahParts(Date.now()-it.start), g=Math.max(1,Number(it.goalDays)||1), l=qxIslahLongest(it), scale=Math.max(g,l,p.d,1);
      var gp=Math.min(100,Math.round(p.d/g*100)), lp=Math.min(100,Math.round(l/g*100));
      qxIslahText(nums,trkBn(p.d)+' দিন\n'+qxIslahPad(p.h)+':'+qxIslahPad(p.m)+':'+qxIslahPad(p.s));
      qxIslahArc(o,l/scale*100);qxIslahArc(m,g/scale*100);qxIslahArc(c,p.d/scale*100);
      qxIslahText(rows[0].value,trkBn(g)+' দিন');qxIslahText(rows[0].meta,'১০০% লক্ষ্য');
      qxIslahText(rows[1].value,trkBn(l)+' দিন');qxIslahText(rows[1].meta,trkBn(lp)+'% লক্ষ্যের তুলনায়');
      qxIslahText(rows[2].value,trkBn(p.d)+' দিন');qxIslahText(rows[2].meta,trkBn(gp)+'% লক্ষ্য পূরণ');
    };
  }
  function paintHistory(target){
    target.textContent='';
    var iron=qxIslahLoad(), first=new Date(histYm+'-01T00:00:00'), td=trkToday(), lapseDays={};
    iron.lapses.forEach(function(l){ lapseDays[trkKey(new Date(l.end))]=1; });
    var shift=function(n){ histYm=trkKey(new Date(first.getFullYear(),first.getMonth()+n,1)).slice(0,7); paintHistory(target); };
    var nav2=mk('div','trk2-cal-nav'), detail=mk('p','qx-islah-detail');
    var nx=trkBtn('trk2-top-btn','{{chevron_right}}',function(){ shift(1); },'পরের মাস'); nx.disabled=histYm>=td.slice(0,7);
    nav2.append(trkBtn('trk2-top-btn','{{chevron_left}}',function(){ shift(-1); },'আগের মাস'),
      mk('b','',first.toLocaleDateString('bn-BD',{month:'long',year:'numeric'})),nx);
    var grid=mk('div','trk2-cal'), names=['র','সো','ম','বু','বৃ','শু','শ'];
    names.forEach(function(n){ grid.appendChild(mk('small','',n)); });
    for(var j=0;j<first.getDay();j++) grid.appendChild(mk('span'));
    var last=new Date(first.getFullYear(),first.getMonth()+1,0).getDate(), month=0;
    for(var n=1;n<=last;n++){
      (function(ds,n){
        var lapse=!!lapseDays[ds]; if(lapse) month++;
        var b=trkBtn((lapse?'lapse ':'')+(ds===td?'today':''),trkBn(n),function(){ detail.textContent=trkFmtDate(ds)+(lapse?' — এই দিনে স্ট্রিক রিসেট হয়েছে':' — পরিষ্কার দিন ✓'); });
        b.disabled=ds>td; grid.appendChild(b);
      })(histYm+'-'+String(n).padStart(2,'0'),n);
    }
    detail.textContent=iron.lapses.length?'এই মাসে '+trkBn(month)+'টি · মোট '+trkBn(iron.lapses.length)+'টি পদস্খলন':'এখনো কোনো পদস্খলন নেই। পদস্খলন হলে ক্যালেন্ডারে লাল চিহ্ন দেখাবে।';
    target.append(nav2,grid,detail);
    return null;
  }
  function openSheet(title,painter){
    qxSheet(title,function(box,close){
      var view=mk('div'); box.appendChild(view);
      closeSheet=close; sheetBox=view; sheetTick=painter(view)||null;
      if(sheetTick) sheetTick();
    });
  }
  var goalTick=null,reportTick=null;
  function paint(){
    main.textContent='';
    var homeTick=paintHome(main);
    goalTick=paintGoal(main);
    reportTick=qxIslahPaintReport(main);
    tick=function(){homeTick();if(goalTick)goalTick();if(reportTick)reportTick();};
    tick();
    var tabs=mk('div','qx-trk-tabs qx-islah-tabs');
    tabs.append(trkBtn('','ইতিহাস',function(){openSheet('ইতিহাস',paintHistory);}));
    main.appendChild(tabs);
  }
  root.textContent='';
  var bar=trkBuildBar(trkLoad(),root);
  root.append(main,bar);
  var fit=function(){
    main.style.setProperty('--qx-islah-top',Math.round(main.getBoundingClientRect().top+window.scrollY)+'px');
    main.style.setProperty('--qx-islah-bar',bar.offsetHeight+'px');
  };
  requestAnimationFrame(fit);
  paint();
  var timer=setInterval(function(){
    if(!document.body.contains(main)){ clearInterval(timer); return; }
    fit();
    tick();
    if(sheetTick){ if(document.body.contains(sheetBox)) sheetTick(); else sheetTick=null; }
  },1000);
  window.scrollTo(0,0);
}
// [ISLAH] end
