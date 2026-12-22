// [PERMISSIONS: central device permission status + user-triggered requests] start
// Native Capacitor plugins are optional in the web/PWA build.
function qxNativePlugin(name){
  try {
    const cap = window.Capacitor;
    if (!cap || typeof cap.isNativePlatform !== "function" || !cap.isNativePlatform()) return null;
    return cap.Plugins && cap.Plugins[name] ? cap.Plugins[name] : null;
  } catch(e){ return null; }
}
window.qxGetCurrentPosition = function(options){
  const settings = Object.assign({ timeout: 12000, maximumAge: 600000, enableHighAccuracy: true }, options || {});
  const nativeGeo = qxNativePlugin("Geolocation");
  if (nativeGeo && typeof nativeGeo.getCurrentPosition === "function") {
    return nativeGeo.getCurrentPosition(settings);
  }
  if (!navigator.geolocation) return Promise.reject(new Error("Geolocation unsupported"));
  return new Promise(function(resolve, reject){
    navigator.geolocation.getCurrentPosition(resolve, reject, settings);
  });
};

/* Native scheduled prayer alerts. Permission is requested only from the Prayer Alerts Save button. */
window.qxRequestNotificationPermission = async function(){
  const nativeNotifications = qxNativePlugin("LocalNotifications");
  if (nativeNotifications && typeof nativeNotifications.requestPermissions === "function") {
    const current = typeof nativeNotifications.checkPermissions === "function"
      ? await nativeNotifications.checkPermissions() : { display:"prompt" };
    const result = current.display === "granted" ? current : await nativeNotifications.requestPermissions();
    return result.display === "granted" ? "granted" : (result.display || "denied");
  }
  if (!("Notification" in window)) return "unsupported";
  if (Notification.permission === "default") return await Notification.requestPermission();
  return Notification.permission;
};

// Exact alarms are checked silently on launch and requested only from the user's Save action.
window.qxCheckExactNotificationPermission = async function(){
  const plugin = qxNativePlugin("LocalNotifications");
  if (!plugin || typeof plugin.checkExactNotificationSetting !== "function") return true;
  try {
    const result = await plugin.checkExactNotificationSetting();
    return !!result && result.exact_alarm === "granted";
  } catch(e){ return false; }
};
window.qxRequestExactNotificationPermission = async function(){
  const plugin = qxNativePlugin("LocalNotifications");
  if (!plugin || typeof plugin.checkExactNotificationSetting !== "function" ||
      typeof plugin.changeExactNotificationSetting !== "function") return true;
  try {
    const current = await plugin.checkExactNotificationSetting();
    if (current && current.exact_alarm === "granted") return true;
    const result = await plugin.changeExactNotificationSetting();
    return !!result && result.exact_alarm === "granted";
  } catch(e){ return false; }
};

window.qxHasNativeNotifications = function(){
  return !!qxNativePlugin("LocalNotifications");
};

let qxPrayerNotificationQueue = Promise.resolve();
async function qxRunPrayerNotificationSync(){
  const plugin = qxNativePlugin("LocalNotifications");
  if (!plugin || typeof plugin.schedule !== "function" || typeof plugin.cancel !== "function") return false;
  const firstId = 120000, count = 300;
  try {
    if (!alertCfg || !alertCfg.enabled) {
      await plugin.cancel({ notifications:Array.from({length:count},(_,i)=>({id:firstId+i})) });
      return true;
    }
    const permission = typeof plugin.checkPermissions === "function"
      ? await plugin.checkPermissions() : { display:"prompt" };
    if (!permission || permission.display !== "granted") return false;
    if (!loc || !Number.isFinite(Number(loc.lat)) || !Number.isFinite(Number(loc.lng))) return false;
    if (typeof calcDay !== "function") return false;
    const exactAllowed = typeof plugin.checkExactNotificationSetting === "function"
      ? await window.qxCheckExactNotificationPermission() : true;
    if (typeof plugin.createChannel === "function") {
      try {
        await plugin.createChannel({
          id:"qx-prayer-alerts",
          name:"নামাজের অ্যালার্ট",
          description:"নির্বাচিত নামাজের সময়ের নোটিফিকেশন",
          importance:4,
          visibility:1
        });
      } catch(channelError){}
    }
    const prayers = [
      ["fajr","ফজর"],["dhuhr","যোহর"],["asr","আসর"],
      ["maghrib","মাগরিব"],["isha","এশা"]
    ];
    const now = new Date();
    const notifications = [];
    for (let day=0; day<30; day++) {
      const date = new Date(now.getFullYear(),now.getMonth(),now.getDate()+day,12,0,0,0);
      const times = calcDay(date,loc.lat,loc.lng,asrF);
      prayers.forEach(function(item,index){
        const key=item[0], label=item[1], at=times[key];
        if (alertCfg.prayers && alertCfg.prayers[key] === false) return;
        if (!(at instanceof Date) || !Number.isFinite(at.getTime()) || at.getTime() <= now.getTime()+5000) return;
        notifications.push({
          id:firstId+day*10+index,
          title:"Quranix · "+label+" নামাজের সময়",
          body:(loc.n || "আপনার অবস্থান")+" — "+label+" নামাজের ওয়াক্ত শুরু হয়েছে।",
          schedule:{ at:at, allowWhileIdle:true },
          isExactNotification: exactAllowed,
          channelId:"qx-prayer-alerts",
          extra:{ url:"./?action=prayer", prayer:key }
        });
      });
    }
    if (notifications.length) {
      // Schedule the replacement set before cancelling stale IDs. If scheduling
      // fails, the previously queued prayer alerts remain available.
      await plugin.schedule({ notifications:notifications });
      const activeIds = new Set(notifications.map(item => item.id));
      const stale = Array.from({length:count},(_,i)=>firstId+i)
        .filter(id => !activeIds.has(id))
        .map(id => ({id}));
      if (stale.length) await plugin.cancel({ notifications:stale });
    } else {
      await plugin.cancel({ notifications:Array.from({length:count},(_,i)=>({id:firstId+i})) });
    }
    return true;
  } catch(error) {
    console.warn("Quranix native prayer notification scheduling failed",error);
    return false;
  }
};

window.qxSyncPrayerNotifications = function(){
  const next = qxPrayerNotificationQueue.then(qxRunPrayerNotificationSync, qxRunPrayerNotificationSync);
  qxPrayerNotificationQueue = next.then(function(){}, function(){});
  return next;
};

let qxReminderNotificationQueue = Promise.resolve();
async function qxRunReminderNotificationSync(){
  const plugin=qxNativePlugin("LocalNotifications");
  if(!plugin || typeof plugin.schedule!=="function" || typeof plugin.cancel!=="function" || !window.qxReminders) return false;
  const firstId=130000, count=1500;
  try{
    const items=window.qxReminders.get().items.filter(function(item){return item.on===true;});
    if(!items.length){
      await plugin.cancel({notifications:Array.from({length:count},(_,i)=>({id:firstId+i}))});
      return true;
    }
    const permission=typeof plugin.checkPermissions==="function" ? await plugin.checkPermissions() : {display:"prompt"};
    if(!permission || permission.display!=="granted") return false;
    if(!loc || !Number.isFinite(Number(loc.lat)) || !Number.isFinite(Number(loc.lng))) return false;
    const exactAllowed = typeof plugin.checkExactNotificationSetting === "function"
      ? await window.qxCheckExactNotificationPermission() : true;
    if(typeof plugin.createChannel==="function"){
      try{
        await plugin.createChannel({
          id:"qx-prayer-alerts",
          name:"Quranix রিমাইন্ডার",
          description:"নামাজ ও দৈনিক রিমাইন্ডার",
          importance:4,
          visibility:1
        });
      }catch(channelError){}
    }
    const notifications=[];
    const actions={suhoor:"./?action=prayer",iftar:"./?action=prayer",quran:"./?action=resume",dua:"./?action=dua",dhikr:"./?action=tasbih",custom:"./"};
    const now=new Date();
    for(let day=0;day<30;day++){
      const date=new Date(now.getFullYear(),now.getMonth(),now.getDate()+day,12,0,0,0);
      const prayerTimes=items.some(function(item){return !!item.rel;}) && typeof calcDay==="function"
        ? calcDay(date,loc.lat,loc.lng,asrF) : null;
      items.forEach(function(item,index){
        let at;
        if(item.rel && prayerTimes && prayerTimes[item.rel] instanceof Date){
          at=new Date(prayerTimes[item.rel].getTime()+(Number(item.offset)||0)*60000);
        }else{
          const parts=String(item.time||"").split(":").map(Number);
          if(parts.length!==2 || !Number.isInteger(parts[0]) || !Number.isInteger(parts[1])) return;
          at=new Date(date.getFullYear(),date.getMonth(),date.getDate(),parts[0],parts[1],0,0);
        }
        if(!Number.isFinite(at.getTime()) || at.getTime()<=now.getTime()+5000) return;
        const label=item.label || "রিমাইন্ডার";
        let body="আপনার রিমাইন্ডারের সময় হয়েছে।";
        if(item.type==="suhoor") body="সেহরির সময় হয়েছে।";
        else if(item.type==="iftar") body="ইফতারের সময় হয়েছে।";
        else if(item.type==="quran") body="আজকের কুরআন তিলাওয়াতের সময় হয়েছে।";
        else if(item.type==="dua") body="দোয়া পড়ার সময় হয়েছে।";
        else if(item.type==="dhikr") body="জিকির ও তাসবিহের সময় হয়েছে।";
        notifications.push({
          id:firstId+day*50+index,
          title:"Quranix · "+label,
          body:body,
          schedule:{at:at,allowWhileIdle:true},
          isExactNotification:exactAllowed,
          channelId:"qx-prayer-alerts",
          extra:{url:actions[item.type]||"./"}
        });
      });
    }
    if(notifications.length){
      // Keep the previous reminder queue intact if the replacement schedule fails.
      await plugin.schedule({notifications:notifications});
      const activeIds=new Set(notifications.map(function(item){return item.id;}));
      const stale=Array.from({length:count},(_,i)=>firstId+i)
        .filter(function(id){return !activeIds.has(id);})
        .map(function(id){return {id:id};});
      if(stale.length) await plugin.cancel({notifications:stale});
    }else{
      await plugin.cancel({notifications:Array.from({length:count},(_,i)=>({id:firstId+i}))});
    }
    return true;
  }catch(error){
    console.warn("Quranix native reminder scheduling failed",error);
    return false;
  }
}

window.qxSyncReminderNotifications = function(){
  const next = qxReminderNotificationQueue.then(qxRunReminderNotificationSync, qxRunReminderNotificationSync);
  qxReminderNotificationQueue = next.then(function(){}, function(){});
  return next;
};

(function(){
  const plugin=qxNativePlugin("LocalNotifications");
  if(!plugin || typeof plugin.addListener!=="function" || window.__qxLocalNotificationListener) return;
  window.__qxLocalNotificationListener=true;
  plugin.addListener("localNotificationActionPerformed",function(event){
    const target=event && event.notification && event.notification.extra && event.notification.extra.url;
    if(target) window.location.href=target;
  });
})();

/* Central permission management (notifications, location, compass sensor).
   Rules:
   1. status() only reads the state and never asks for permission.
   2. request() must be called only in response to a user button press; no code calls it on its own.
   3. State values: "granted" | "prompt" | "denied" | "unknown" | "unsupported"
      ("unknown" = the browser could not confirm the state; "granted" is never shown by mistake then)
   4. When permission is "denied" the browser does not ask again; the user must enable it in the browser's site settings. */
window.qxPermissions = (function(){
  const NAMES = ["notifications", "geolocation", "motion"];
  const LABELS = {
    notifications: { title: "নোটিফিকেশন", sub: "নামাজের অ্যালার্ট ও রিমাইন্ডারের জন্য", icon: "notifications_active" },
    geolocation:   { title: "অবস্থান (GPS)", sub: "নামাজের সময় ও কিবলার জন্য", icon: "place" },
    motion:        { title: "কম্পাস সেন্সর", sub: "কিবলা কম্পাসের জন্য", icon: "explore" }
  };
  const STATE_TEXT = {
    granted: "অনুমতি দেওয়া আছে",
    prompt: "এখনো চাওয়া হয়নি",
    denied: "বন্ধ করা আছে",
    unsupported: "এই ডিভাইসে নেই",
    unknown: "সেন্সরের সাড়া পাওয়া যায়নি"
  };

  // Listen briefly to check that the sensor really sends data (a null value means the sensor is missing or off).
  function probeMotion(ms){
    return new Promise(function(resolve){
      let done = false, timer = null;
      function finish(v){
        if (done) return; done = true; clearTimeout(timer);
        window.removeEventListener("deviceorientation", onEvt, true);
        window.removeEventListener("deviceorientationabsolute", onEvt, true);
        resolve(v);
      }
      function onEvt(e){
        if ([e.alpha, e.beta, e.gamma].some(function(n){ return typeof n === "number" && isFinite(n); })) finish(true);
      }
      window.addEventListener("deviceorientation", onEvt, true);
      window.addEventListener("deviceorientationabsolute", onEvt, true);
      timer = setTimeout(function(){ finish(false); }, ms);
    });
  }

  async function status(name){
    try {
      if (name === "notifications") {
        const nativeNotifications = qxNativePlugin("LocalNotifications");
        if (nativeNotifications && typeof nativeNotifications.checkPermissions === "function") {
          const result = await nativeNotifications.checkPermissions();
          return result.display === "granted" ? "granted" :
            (result.display === "denied" ? "denied" : "prompt");
        }
        if (!("Notification" in window)) return "unsupported";
        return Notification.permission === "default" ? "prompt" : Notification.permission;
      }
      if (name === "geolocation") {
        const nativeGeo = qxNativePlugin("Geolocation");
        if (nativeGeo && typeof nativeGeo.checkPermissions === "function") {
          const result = await nativeGeo.checkPermissions();
          return result.location || result.coarseLocation || "prompt";
        }
        if (!navigator.geolocation) return "unsupported";
        if (navigator.permissions && typeof navigator.permissions.query === "function") {
          const result = await navigator.permissions.query({ name: "geolocation" });
          return result.state;
        }
        return "prompt";
      }
      if (name === "motion") {
        if (typeof DeviceOrientationEvent === "undefined") return "unsupported";
        // iOS: the state cannot be read; permission can only be requested when a button is pressed.
        if (typeof DeviceOrientationEvent.requestPermission === "function") return "prompt";
        // Android Chrome: if "Motion sensors" is off in site settings, one of the sensors reports "denied".
        if (navigator.permissions && typeof navigator.permissions.query === "function") {
          const sensors = ["magnetometer", "accelerometer", "gyroscope"];
          for (let i = 0; i < sensors.length; i++) {
            try {
              const result = await navigator.permissions.query({ name: sensors[i] });
              if (result.state === "denied") return "denied";
            } catch(e){}
          }
        }
        // Even if not "denied", "granted" cannot be reported unless real sensor data arrives.
        return (await probeMotion(1200)) ? "granted" : "unknown";
      }
    } catch(e){ return "prompt"; }
    return "unsupported";
  }

  // Call only in response to a user button press.
  async function request(name){
    const current = await status(name);
    if (current !== "prompt") return current;
    try {
      if (name === "notifications") {
        return await window.qxRequestNotificationPermission();
      }
      if (name === "geolocation") {
        // Permission is requested only after the user presses the permission button.
        const nativeGeo = qxNativePlugin("Geolocation");
        if (nativeGeo && typeof nativeGeo.requestPermissions === "function") {
          const result = await nativeGeo.requestPermissions();
          return result.location || result.coarseLocation || "prompt";
        }
        return await new Promise(function(resolve){
          navigator.geolocation.getCurrentPosition(
            function(){ resolve("granted"); },
            function(error){ resolve(error && error.code === 1 ? "denied" : "prompt"); },
            { timeout: 12000, maximumAge: 600000 }
          );
        });
      }
      if (name === "motion" && typeof DeviceOrientationEvent !== "undefined" &&
          typeof DeviceOrientationEvent.requestPermission === "function") {
        const answer = await DeviceOrientationEvent.requestPermission();
        return answer === "granted" ? "granted" : "denied";
      }
    } catch(e){ return "denied"; }
    return status(name);
  }

  return { names: NAMES, labels: LABELS, stateText: STATE_TEXT, status: status, request: request };
})();

