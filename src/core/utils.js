/* --- Bengali surah names used in Quran lists and navigation --- */
/* Shared Bengali digit conversion; quran.js loads before quran-reader.js. */
function toBn(n){ return String(n).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]); }

/* Shared HTML escape; loads before every caller. */
function qxEscapeHtml(str){
  return String(str??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\"/g,'&quot;').replace(/'/g,'&#39;');
}

window.QX_BN_SURAH = (Array.isArray(window.QX_BN_SURAH) && window.QX_BN_SURAH.length === 114)
  ? window.QX_BN_SURAH
  : [
  "ফাতিহা",
  "আল বাকারা",
  "আল ইমরান",
  "আন নিসা",
  "আল মায়িদাহ",
  "আল আনাম",
  "আল আরাফ",
  "আল আনফাল",
  "আত তাওবাহ্",
  "ইউনুস",
  "হুদ",
  "ইউসুফ",
  "আর রা’দ",
  "ইব্রাহিম",
  "আল হিজর",
  "আন নাহল",
  "বনী-ইসরাঈল",
  "আল কাহফ",
  "মারইয়াম",
  "ত্বোয়া-হা",
  "আল আম্বিয়া",
  "আল হাজ্জ",
  "আল মূমিনূন",
  "আন নূর",
  "আল ফুরকান",
  "আশ শুআরা",
  "আন নামল",
  "আল কাসাস",
  "আল আনকাবূত",
  "আর রুম",
  "লোকমান",
  "আস সেজদাহ্",
  "আল আহযাব",
  "সাবা",
  "ফাতির",
  "ইয়াসিন",
  "আস ছাফ্ফাত",
  "ছোয়াদ",
  "আয্-যুমার",
  "আল মুমিন",
  "ফুসিলাত",
  "আশ্-শূরা",
  "আয্-যুখরুফ",
  "আদ-দোখান",
  "আল জাসিয়াহ",
  "আল আহক্বাফ",
  "মুহাম্মদ",
  "আল ফাতহ",
  "আল হুজুরাত",
  "ক্বাফ",
  "আয-যারিয়াত",
  "আত তুর",
  "আন-নাজম",
  "আল ক্বামার",
  "আর রহমান",
  "আল ওয়াক্বিয়াহ",
  "আল হাদীদ",
  "আল মুজাদালাহ",
  "আল হাশর",
  "আল মুম্তাহিনাহ্",
  "আস সাফ",
  "আল জুমুয়াহ",
  "আল মুনাফিকুন",
  "আত তাগাবুন",
  "আত ত্বালাক",
  "আত তাহরীম",
  "আল মুলক",
  "আল ক্বলম",
  "আল হাক্কাহ",
  "আল মাআরিজ",
  "নূহ",
  "আল জ্বিন",
  "আল মুয্যাম্মিল",
  "আল মুদ্দাসসির",
  "আল ক্বিয়ামাহ",
  "আদ দাহর",
  "আল মুরসালাত",
  "আন্ নাবা",
  "আন নাযিয়াত",
  "আবাসা",
  "আল তাকভীর",
  "আল ইনফিতার",
  "আল মুতাফফিফীন",
  "আল ইনশিকাক",
  "আল বুরুজ",
  "আত তারিক",
  "আল আলা",
  "আল গাশিয়াহ",
  "আল ফাজর",
  "আল বালাদ",
  "আল শামস",
  "আল লাইল",
  "আদ দোহা",
  "আল ইনশিরাহ",
  "আত ত্বীন",
  "আল আলাক",
  "আল ক্বাদর",
  "আল বাইয়্যিনাহ",
  "আল যিলযাল",
  "আল আদিয়াত",
  "আল ক্বারিয়াহ",
  "আত তাকাসুর",
  "আল আছর",
  "আল হুমাযাহ",
  "আল ফিল",
  "কুরাইশ",
  "আল মাউন",
  "আল কাউছার",
  "আল কাফিরুন",
  "আন নাসর",
  "আল লাহাব",
  "আল ইখলাস",
  "আল ফালাক",
  "আন নাস"
];
function qxSurahBanglaName(surah) {
  const number = typeof surah === "number" ? surah : Number(surah && surah.number);
  return (window.QX_BN_SURAH && window.QX_BN_SURAH[number - 1]) || ("সূরা " + toBn(number));
}

/* [ICON-TOKENS] start */
/* {{icon}} / {{icon:f}} tokens in any text become Material icon spans (also for dynamically added text) */
(function(){
  var RX=/\{\{([a-z_0-9]+)(:f)?\}\}/g, SKIP={OPTION:1,TITLE:1,TEXTAREA:1}, NOCONV={SCRIPT:1,STYLE:1};
  function conv(n){
    var s=n.nodeValue; if(!s||s.indexOf('{{')<0) return;
    var p=n.parentNode; if(!p||NOCONV[p.nodeName]) return;
    if(SKIP[p.nodeName]){ n.nodeValue=s.replace(RX,'').replace(/^\s+/,''); return; }
    var f=document.createDocumentFragment(), last=0, m; RX.lastIndex=0;
    while((m=RX.exec(s))){
      if(m.index>last) f.appendChild(document.createTextNode(s.slice(last,m.index)));
      var i=document.createElement('span'); i.className='ms'+(m[1].indexOf('i_')===0?' qi':m[1].indexOf('q_')===0?' qxi':'')+(m[2]?' f':''); i.setAttribute('aria-hidden','true'); i.setAttribute('data-nosnippet',''); if(/^[iq]_/.test(m[1])) i.setAttribute('data-i',m[1].slice(2)); else i.textContent=m[1]; f.appendChild(i);
      last=RX.lastIndex;
    }
    if(last<s.length) f.appendChild(document.createTextNode(s.slice(last)));
    p.replaceChild(f,n);
  }
  function walk(r){
    if(r.nodeType===3){ conv(r); return; }
    if(r.nodeType!==1||r.nodeName==='SCRIPT'||r.nodeName==='STYLE') return;
    var w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT,null), a=[], x;
    while((x=w.nextNode())) if(x.nodeValue.indexOf('{{')>=0) a.push(x);
    a.forEach(conv);
  }
  walk(document.body);
  new MutationObserver(function(ms){
    ms.forEach(function(m){
      if(m.type==='characterData') conv(m.target);
      else m.addedNodes.forEach(walk);
    });
  }).observe(document.body,{childList:true,subtree:true,characterData:true});
})();
/* [ICON-TOKENS] end */

/* --- Daily reading goal and progress --- */
function todayStr(){
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
}


/* Smooth scrolling is off when the system setting or the app's "reduce animation" option is on. */
function qxScrollBehavior(){
  const rm = document.documentElement.hasAttribute("data-reduced-motion") || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return rm ? "auto" : "smooth";
}
function lsGet(k,d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } }
function lsSet(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
// fetch with a time limit (until the response starts) so weak networks do not hang the UI
function qxFetch(url, opts, ms){
  if (typeof AbortController !== "function") return fetch(url, opts);
  const ctl = new AbortController();
  const id = setTimeout(function(){ ctl.abort(); }, ms || 15000);
  return fetch(url, Object.assign({}, opts, { signal: ctl.signal })).then(
    function(r){ clearTimeout(id); return r; },
    function(e){ clearTimeout(id); throw (ctl.signal.aborted ? new Error("Request timed out") : e); }
  );
}

/* HTML allowlist sanitizer for tafsir text (no library, works offline).
   Only the tags listed below are kept, and no attributes. Dangerous tags are removed together with their text;
   other unknown tags are unwrapped and their inner text is kept. */
const QX_SAFE_TAGS = new Set(["p","br","b","strong","i","em","u","ul","ol","li","blockquote","span","div","sub","sup","small","h1","h2","h3","h4","h5","h6"]);
const QX_DROP_TAGS = new Set(["script","style","iframe","object","embed","link","meta","form","input","button","textarea","select","svg","math","template","noscript","title"]);
function safeHtml(html){
  const doc = new DOMParser().parseFromString(String(html == null ? "" : html), "text/html");
  const out = document.createElement("div");
  (function walk(src, dst){
    src.childNodes.forEach(n => {
      if (n.nodeType === 3) { dst.appendChild(document.createTextNode(n.nodeValue)); return; }
      if (n.nodeType !== 1) return;
      const t = n.tagName.toLowerCase();
      if (QX_DROP_TAGS.has(t)) return;
      if (QX_SAFE_TAGS.has(t)) { const e = document.createElement(t); walk(n, e); dst.appendChild(e); }
      else walk(n, dst);
    });
  })(doc.body, out);
  return out.innerHTML;
}

/* Sources & references: one list used by the settings sheet and the menu popup. */
window.qxSourcesHtml = function(){
  const A = (u, t) => '<a href="' + u + '" target="_blank" rel="noopener">' + (t || u.replace(/^https:\/\//, '')) + '</a>';
  const SECTIONS = [
    ['কুরআনের পাঠ ও অনুবাদ', [
      'আরবি পাঠ: Tanzil Project, AlQuran Cloud-এর মাধ্যমে · ' + A('https://tanzil.net') + ' · ' + A('https://alquran.cloud') + ' · অ্যাপের সাথে অফলাইন',
      'বাংলা অনুবাদ (মাওলানা মুহিউদ্দীন খান): AlQuran Cloud সংস্করণ bn.bengali · অ্যাপের সাথে অফলাইন',
      '<a href="./src/quran/translation-report.html">অনুবাদের প্রস্তাবিত বানান সংশোধন</a>',
      'বাংলা অনুবাদ (ড. আবু বকর মুহাম্মাদ যাকারিয়া): প্রকাশক King Fahd Glorious Quran Printing Complex, উৎস ' + A('https://quranenc.com') + ' · সংস্করণ V1.1.1 · ডাউনলোড করে অফলাইনে ব্যবহার করা যায়',
      'ইংরেজি অনুবাদ (Saheeh International, Yusuf Ali, Muhammad Asad): AlQuran Cloud API · ' + A('https://alquran.cloud') + ' · অনলাইন সংস্করণ',
      'ইংরেজি অনুবাদ (Marmaduke Pickthall, 1930): en.pickthall · AlQuran Cloud API · ডাউনলোড করে অ্যাপের স্টোরেজে অফলাইনে রাখা যায়; মূল ১৯৩০ সংস্করণ পাবলিক ডোমেইন হিসেবে নথিভুক্ত ' + A('https://en.wikisource.org/wiki/The_Meaning_of_the_Glorious_Koran'),
      'শব্দে শব্দে অর্থ ও উচ্চারণ: Quran.com API v4 · ' + A('https://quran.com') + ' · ইন্টারনেট প্রয়োজন'
    ]],
    ['তাফসির', [
      'তাফসির ইবনে কাসীর (বাংলা): তাওহীদ পাবলিকেশন্স · Quran.com রিসোর্স ১৬৪ · ডিফল্ট তাফসির; ইন্টারনেট পেলে নিজে থেকে ডাউনলোড হয়ে অফলাইনে থাকে',
      'ডেটা-উৎস: spa5k/tafsir_api (MIT লাইসেন্স) · ' + A('https://github.com/spa5k/tafsir_api')
    ]],
    ['হাদিস', [
      'ছয় হাদিসগ্রন্থের বাংলা ও আরবি ডেটা: KafelaNetwork Hadith API (কমিউনিটি GitHub ডেটাসেট, অফিসিয়াল প্রকাশকের API নয়) · ' + A('https://github.com/kafelanetwork/hadith-api'),
      'অ্যাপে বিল্ট-ইন হাদিস, ৯৯ নাম ও দোয়া: প্রতিটির সাথে দেওয়া রেফারেন্স মূল গ্রন্থে মিলিয়ে নিন'
    ]],
    ['বিষয়ভিত্তিক আয়াত ও শব্দার্থ', [
      'ধাতু (Root), শব্দের সংখ্যা ও আয়াতের তালিকা: Quranic Arabic Corpus (Morphology v0.4) · ' + A('https://corpus.quran.com') + ' · ধাতু ধরে গণনা, তাই সংখ্যা চূড়ান্ত হিসাব নয়'
    ]],
    ['অডিও তিলাওয়াত', [
      'EveryAyah.com থেকে (অনলাইন, অথবা ডাউনলোড করে অফলাইন) · ' + A('https://everyayah.com'),
      'কারি: সৌদ আশ-শুরাইম (ডিফল্ট), মিশারি আল-আফাসি, আব্দুল বাসিত (মুরাত্তাল), আব্দুর রহমান আস-সুদাইস, মাহের আল-মুআইকলি',
      'প্রতিটি কারির সম্পূর্ণ অডিও ডাউনলোড ম্যানেজার থেকে আলাদাভাবে ডাউনলোড করা যায়'
        ]],
    ['ডাউনলোড করা ডেটা', [
      'ডাউনলোড করা অনুবাদ, তাফসির, হাদিস ও অডিও শুধু এই ডিভাইসের অ্যাপ/ব্রাউজার স্টোরেজে থাকে। ডাউনলোড ম্যানেজার থেকে যেকোনো সময় মুছে ফেলা যায়।'
    ]],
    ['নামাজের সময়ের এলাকা', [
      'উপজেলার আনুমানিক স্থানাঙ্ক: nuhil/bangladesh-geocode (MIT লাইসেন্স) · ' + A('https://github.com/nuhil/bangladesh-geocode') + ' · অ্যাপের সাথে অফলাইন'
    ]],
    ['ফন্ট ও আইকন', [
      'Hind Siliguri (Indian Type Foundry, SIL Open Font License 1.1) — অ্যাপের সাথেই সংরক্ষিত, অফলাইনে চলে',
      'Noto Naskh Arabic (The Noto Project Authors, SIL Open Font License 1.1) — আরবি ডিফল্ট ফন্ট, অ্যাপের সাথে সংরক্ষিত',
      'Material Symbols Rounded (Google)'
    ]]
  ];
  return SECTIONS.map(s => '<div class="src-sec"><b>' + s[0] + '</b>' + s[1].map(x => '<div class="src-item">• ' + x + '</div>').join('') + '</div>').join('') +
    '<div class="src-note">তৃতীয় পক্ষের ডেটাসেটে ভুল বা অসম্পূর্ণতা থাকতে পারে। ধর্মীয় সিদ্ধান্তের আগে মূল গ্রন্থ বা যোগ্য আলেমের কাছে যাচাই করুন।</div>';
};

async function shareTextOrCopy(text, title, copyMessage){
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title: title || "Quranix", text: text });
      return true;
    } catch (error) {
      // A user-cancelled share is not a failure; do not unexpectedly copy instead.
      if (error && error.name === "AbortError") return false;
      if (typeof copyText === "function") {
        return await copyText(text, copyMessage || "শেয়ার করা যায়নি, টেক্সট কপি করা হয়েছে!");
      }
      return false;
    }
  }
  if (typeof copyText === "function") {
    return await copyText(text, copyMessage || "শেয়ার সমর্থিত নয়, টেক্সট কপি করা হয়েছে!");
  }
  return false;
}

async function copyText(text, okMsg){
  const notify = function(message){
    if (typeof showToast === "function") showToast(message);
  };
  const done = function(){ if (okMsg !== false) notify(okMsg || "কপি হয়েছে!"); return true; };
  const manualCopy = function(){
    try {
      window.qxShowAlert("স্বয়ংক্রিয়ভাবে কপি করা যায়নি। নিচের লেখাটি ম্যানুয়ালি কপি করুন:\n\n"+String(text).slice(0,500), function(){
        notify("টেক্সটটি নির্বাচন করে কপি করুন।");
      });
      return true;
    } catch(e) {}
    notify("কপি করা যায়নি।");
    return false;
  };
  const legacyCopy = function(){
    let field = null;
    try {
      field = document.createElement("textarea");
      field.value = String(text);
      field.setAttribute("readonly", "");
      field.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;opacity:0;";
      document.body.appendChild(field);
      field.focus();
      field.select();
      field.setSelectionRange(0, field.value.length);
      if (document.execCommand("copy")) return done();
    } catch(e) {
      // Continue to the visible manual-copy fallback.
    } finally {
      if (field && field.parentNode) field.parentNode.removeChild(field);
    }
    return manualCopy();
  };
  if (navigator.clipboard && window.isSecureContext && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(String(text));
      return done();
    } catch(e) {
      return legacyCopy();
    }
  }
  return legacyCopy();
}

function item(n, name, sub, arName, onClick){
  const d = document.createElement("div"); d.className = "item";
  d.setAttribute("role", "button");
  d.tabIndex = 0;
  d.addEventListener("keydown", function(e){
    if(e.target !== d || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    if(typeof onClick === "function") onClick(e);
  });
  const num = document.createElement("div"); num.className = "num"; num.textContent = n;
  const mid = document.createElement("div"); mid.className = "mid";
  const b = document.createElement("b"); b.textContent = name;
  const sm = document.createElement("small"); sm.textContent = sub;
  mid.appendChild(b); mid.appendChild(sm);
  d.appendChild(num); d.appendChild(mid);
  if (arName) { const a = document.createElement("div"); a.className = "ar-name"; a.textContent = arName; d.appendChild(a); }
  d.onclick = onClick;
  return d;
}

// A small pop animation on click (instead of a toast); does nothing when prefers-reduced-motion is on.
function qxClickFx(el){
  try{
    if(!el || typeof el.animate !== "function") return;
    if(document.documentElement.hasAttribute("data-reduced-motion") || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    el.animate([{transform:"scale(1)"},{transform:"scale(1.3)"},{transform:"scale(1)"}], {duration:260, easing:"ease-out"});
  }catch(e){}
}
function showToast(msg){
  const t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
  t.setAttribute("aria-hidden", "true"); // announced through the live region below
  document.body.appendChild(t);
  // Persistent live region: screen readers announce text changes in it.
  let live = document.getElementById("qxLive");
  if (!live) {
    live = document.createElement("div"); live.id = "qxLive"; live.className = "qx-sr-only";
    live.setAttribute("role", "status"); live.setAttribute("aria-live", "polite");
    document.body.appendChild(live);
  }
  live.textContent = "";
  setTimeout(() => { live.textContent = msg; }, 60);
  setTimeout(() => t.remove(), 2000);
}

// [UTILS: escape, clean data, timezone, ISO date] start
function safeHtmlAllowIcons(str){
  const tmp=String(str??'').replace(/\{\{([a-z_0-9]+)(:f)?\}\}/g, (_,n,f)=>'%%QXICO_'+n+(f||'')+'%%');
  const esc=qxEscapeHtml(tmp);
  return esc.replace(/%%QXICO_([a-z_0-9]+)(:f)?%%/g, (_,n,f)=>{ try{ return qxIco(n,f); }catch(e){ return ''; } });
}

/* Backup validation and cleanup */
const QX_BACKUP_MAX_BYTES = 5 * 1024 * 1024;
// Version 6 is the current export schema; older/legacy backups remain importable.
const QX_BACKUP_SCHEMA_VERSION = 6;
// Keys stored as plain "1"/"0" strings, not JSON.
const QX_RAW_BACKUP_KEYS = new Set(["qx_mushaf_layout", "quranix_tajweed", "quranix_ww", "qx_fa_repeat"]);
/* tzMode: "auto" or a number from -12 to 14. Stored as a string, like a select value ("6", "5.5") */
function qxNormTz(v){
  if (v === "auto") return "auto";
  if (typeof v !== "string" && typeof v !== "number") return null;
  if (typeof v === "string" && v.trim() === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < -12 || n > 14) return null;
  return String(n);
}
/* Notes: key is "surah:ayah", value is a string. Invalid entries are dropped, the rest are kept */
function qxCleanNotes(n){
  if (!n || typeof n !== "object" || Array.isArray(n)) return undefined;
  const out = {};
  let c = 0;
  for (const k of Object.keys(n)) {
    if (!/^\d{1,3}:\d{1,3}$/.test(k)) continue;
    if (typeof n[k] !== "string") continue;
    const t = n[k].trim().slice(0, 50000);
    if (!t) continue;
    out[k] = t;
    if (++c >= 7000) break;
  }
  return out;
}
/* Goal: if readKeys is not an array of strings, the whole goal is dropped (as before) */
function qxCleanGoal(g){
  if (!g || typeof g !== "object" || Array.isArray(g) || !Array.isArray(g.readKeys)) return undefined;
  const seen = new Set();
  const keys = [];
  for (const k of g.readKeys) {
    if (typeof k !== "string" || k.length > 20 || seen.has(k)) continue;
    seen.add(k);
    keys.push(k);
    if (keys.length >= 7000) break;
  }
  const target = Number.isFinite(g.target) && g.target >= 1 && g.target <= 1000 ? Math.floor(g.target) : 10;
  const date = typeof g.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(g.date) ? g.date : todayStr();
  return { target: target, date: date, readKeys: keys };
}
/* Prayer alerts: normalized the same way as at app start */
function qxCleanAlerts(x){
  if (!x || typeof x !== "object" || Array.isArray(x)) return undefined;
  if (!x.prayers || typeof x.prayers !== "object" || Array.isArray(x.prayers)) return undefined;
  const p = {};
  ["fajr", "dhuhr", "asr", "maghrib", "isha"].forEach(k => { p[k] = x.prayers[k] !== false; });
  return {
    enabled: x.enabled === true,
    sound: ["adhan", "beep", "silent"].includes(x.sound) ? x.sound : "adhan",
    prayers: p
  };
}

function qxCleanHifzMem(source){
  if(!source || typeof source!=="object" || Array.isArray(source)) return undefined;
  const out={};
  Object.keys(source).slice(0,10000).forEach(function(key){
    if(!key || key.length>160 || ["__proto__","prototype","constructor"].includes(key)) return;
    if(source[key]===true || source[key]===1) out[key]=1;
  });
  return out;
}
function qxCleanHadithMem(source){
  if(!source || typeof source!=="object" || Array.isArray(source)) return undefined;
  const out={};
  Object.keys(source).slice(0,10000).forEach(function(key){
    if(!/^(nawawi|qudsi|short):\d{1,4}$/.test(key)) return;
    if(source[key]===true || source[key]===1) out[key]=1;
  });
  return out;
}
function qxCleanHadithRead(source){
  if(!source || typeof source!=="object" || Array.isArray(source)) return undefined;
  const allowed=new Set(["Bukhari","Muslim","AbuDaud","At-tirmizi","Al-Nasai","Ibne-Mazah"]);
  const out={};
  Object.keys(source).slice(0,10000).forEach(function(key){
    const parts=key.split("|");
    if(parts.length!==3 || parts[0]!=="hadith" || !allowed.has(parts[1]) ||
       !/^[A-Za-z0-9_-]{1,40}$/.test(parts[2])) return;
    const value=source[key];
    if(value===true || value===1){ out[key]=1; return; }
    if(!value || typeof value!=="object" || Array.isArray(value)) return;
    const clean={};
    ["title","book","ar","bn","en","ref"].forEach(function(field){
      if(typeof value[field]==="string") clean[field]=value[field].slice(0,field==="ar"||field==="bn"?50000:1000);
    });
    clean.ts=Number.isFinite(value.ts)&&value.ts>=0?value.ts:0;
    out[key]=clean;
  });
  return out;
}

function qxCleanTasbih(source){
  if(!source || typeof source!=="object" || Array.isArray(source) ||
     !source.c || typeof source.c!=="object" || Array.isArray(source.c)) return undefined;
  const keys=["sub","ham","akb","free"], counts={};
  keys.forEach(function(key){
    const value=source.c[key];
    counts[key]=Number.isFinite(value)&&value>=0?Math.min(1000000000,Math.floor(value)):0;
  });
  return {
    k:keys.includes(source.k)?source.k:"sub",
    c:counts,
    t:[0,33,99,100].includes(source.t)?source.t:33,
    sound:source.sound===true,
    vibration:source.vibration!==false
  };
}

const QX_BACKUP_EDITIONS=["bn.bengali","bn.zakaria","en.sahih","en.yusufali","en.asad","en.pickthall"];
function qxCleanGestures(source){
  if(!source || typeof source!=="object" || Array.isArray(source)) return undefined;
  const out={};
  QX_GESTURES.forEach(function(item){
    if(typeof source[item.id]==="boolean") out[item.id]=source[item.id];
  });
  return out;
}
function qxCleanLast(source){
  if(!source || typeof source!=="object" || Array.isArray(source) || !Number.isInteger(source.n)) return undefined;
  if(source.t==="m"){
    if(source.m!=="indopak15" && source.m!=="madina15") return undefined;
    const max=source.m==="madina15"?604:610;
    if(source.n<1 || source.n>max) return undefined;
    return {t:"m",n:source.n,m:source.m};
  }
  if(source.t!=="s" && source.t!=="j") return undefined;
  const max=source.t==="s"?114:30;
  if(source.n<1 || source.n>max) return undefined;
  return {t:source.t,n:source.n};
}

// The "reading" key stores a resumable position, not the compact "last" bookmark.
// Preserve its scroll offset and ayah anchor when sanitizing backup data.
function qxCleanReadingPosition(source){
  if(source === null || source === undefined) return null;
  const clean = qxCleanLast(source);
  if(!clean) return undefined;
  if(Number.isFinite(source.y) && source.y >= 0 && source.y <= 10000000) clean.y = source.y;
  if(Number.isInteger(source.ayah) && source.ayah >= 1 && source.ayah <= 6236) clean.ayah = source.ayah;
  return clean;
}
function qxCleanReadingTypography(source){
  if(!source || typeof source!=="object" || Array.isArray(source)) return undefined;
  const defaults={arLh:2.1,bnLh:1.9,contentMax:720,paraGap:12,letterSp:0};
  const ranges={arLh:[1.6,3],bnLh:[1.4,2.6],contentMax:[600,960],paraGap:[4,32],letterSp:[0,2]};
  const clean={};
  for(const key of Object.keys(defaults)){
    const value=source[key]===undefined?defaults[key]:source[key];
    if(typeof value!=="number" || !Number.isFinite(value) || value<ranges[key][0] || value>ranges[key][1]) return undefined;
    clean[key]=value;
  }
  return clean;
}
function qxCleanLocation(source){
  if(!source || typeof source!=="object" || Array.isArray(source) ||
     !Number.isFinite(source.lat) || !Number.isFinite(source.lng) ||
     source.lat < -90 || source.lat > 90 || source.lng < -180 || source.lng > 180 ||
     typeof source.n!=="string" || source.n.length>120) return undefined;
  return {lat:source.lat,lng:source.lng,n:source.n};
}

function qxCleanHadithBookmarks(source){
  if(!Array.isArray(source) || source.length>10000) return undefined;
  const collections=new Set(["Bukhari","Muslim","AbuDaud","At-tirmizi","Al-Nasai","Ibne-Mazah"]);
  const seen=new Set(), out=[];
  source.forEach(function(item){
    if(!item || typeof item!=="object" || Array.isArray(item) ||
       !["book","chapter","hadith"].includes(item.type) || !collections.has(item.col)) return;
    const clean={type:item.type,col:item.col};
    if(typeof item.colName==="string") clean.colName=item.colName.slice(0,120);
    if(typeof item.title==="string") clean.title=item.title.slice(0,200);
    if(typeof item.chapterTitle==="string") clean.chapterTitle=item.chapterTitle.slice(0,200);
    if(item.type==="chapter" || item.type==="hadith"){
      const chapter=Number(item.chapter);
      if(!Number.isInteger(chapter) || chapter<0 || chapter>100) return;
      clean.chapter=chapter;
    }
    if(item.type==="hadith"){
      const hid=String(item.hid==null?"":item.hid);
      if(!/^[A-Za-z0-9_-]{1,40}$/.test(hid)) return;
      clean.hid=hid;
    }
    clean.id=item.type==="book" ? "book|"+clean.col :
      item.type==="chapter" ? "chapter|"+clean.col+"|"+clean.chapter :
      "hadith|"+clean.col+"|"+clean.hid;
    clean.ts=Number.isFinite(item.ts) && item.ts>=0 ? item.ts : 0;
    if(seen.has(clean.id)) return;
    seen.add(clean.id);
    out.push(clean);
  });
  return out;
}

function qxCleanKhatam(source){
  const total=6236;
  if(!source || typeof source!=="object" || Array.isArray(source)) return undefined;
  const days=Number(source.days);
  const start=typeof source.start==="string" && /^\d{4}-\d{2}-\d{2}$/.test(source.start) ? source.start : "";
  if(!Number.isInteger(days) || days<1 || days>730 || !start) return undefined;
  const dateParts=start.split("-").map(Number), startDate=new Date(Date.UTC(dateParts[0],dateParts[1]-1,dateParts[2]));
  if(startDate.getUTCFullYear()!==dateParts[0] || startDate.getUTCMonth()!==dateParts[1]-1 || startDate.getUTCDate()!==dateParts[2]) return undefined;
  let bits;
  if(typeof source.bits==="string" && source.bits.length===total && /^[01]{6236}$/.test(source.bits)) bits=source.bits;
  else {
    const current=Number.isInteger(source.current) ? Math.max(0,Math.min(total,source.current)) : 0;
    bits="1".repeat(current)+"0".repeat(total-current);
  }
  const log={};
  if(source.log && typeof source.log==="object" && !Array.isArray(source.log)){
    Object.keys(source.log).slice(0,1000).forEach(function(date){
      if(!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
      const p=date.split("-").map(Number), d=new Date(Date.UTC(p[0],p[1]-1,p[2]));
      if(p[0]<1900 || p[0]>2100 || d.getUTCFullYear()!==p[0] || d.getUTCMonth()!==p[1]-1 || d.getUTCDate()!==p[2]) return;
      const n=source.log[date];
      if(Number.isFinite(n) && n>=0 && n<=total) log[date]=Math.floor(n);
    });
  }
  const ticks={};
  if(source.ticks && typeof source.ticks==="object" && !Array.isArray(source.ticks)){
    Object.keys(source.ticks).slice(0,730).forEach(function(key){
      if(!/^\d{1,3}$/.test(key)) return;
      const day=Number(key), tick=source.ticks[key];
      if(!Number.isInteger(day) || day<1 || day>days || !tick || typeof tick!=="object" || Array.isArray(tick) || !Array.isArray(tick.runs) || tick.runs.length>total) return;
      let previousEnd=-1, moved=0, valid=true;
      const runs=[];
      for(const run of tick.runs){
        if(!Array.isArray(run) || run.length!==2 || !Number.isInteger(run[0]) || !Number.isInteger(run[1]) ||
           run[0]<0 || run[1]<=run[0] || run[1]>total || run[0]<previousEnd){ valid=false; break; }
        runs.push([run[0],run[1]]); moved+=run[1]-run[0]; previousEnd=run[1];
      }
      if(!valid || (tick.n!==undefined && (!Number.isInteger(tick.n) || tick.n<0 || tick.n>total))) return;
      ticks[day]={n:Number.isInteger(tick.n)?tick.n:moved,runs:runs};
    });
  }
  const created=typeof source.created==="string" && /^\d{4}-\d{2}-\d{2}$/.test(source.created) ? source.created : start;
  return {days:days,start:start,created:created,log:log,bits:bits,ticks:ticks};
}

function qxCleanAppPrefs(source){
  if(!source || typeof source!=="object" || Array.isArray(source)) return undefined;
  const out={};
  if(Array.isArray(AR_FONTS) && AR_FONTS.some(function(item){return item[0]===source.arFont;})) out.arFont=source.arFont;
  if(Array.isArray(BN_FONTS) && BN_FONTS.some(function(item){return item[0]===source.bnFont;})) out.bnFont=source.bnFont;
  if(Number.isFinite(source.bnFs) && source.bnFs>=13 && source.bnFs<=24) out.bnFs=Math.round(source.bnFs);
  if(["small","medium","lite"].includes(source.uiSize)) out.uiSize=source.uiSize;
  ["onboarded","highContrast","reducedMotion"].forEach(function(key){
    if(typeof source[key]==="boolean") out[key]=source[key];
  });
  return out;
}

function qxCleanHighlights(src){
  if(!src || typeof src!=="object" || Array.isArray(src)) return undefined;
  const out={}; let c=0;
  for(const k of Object.keys(src)){
    if(!/^\d{1,3}:\d{1,3}$/.test(k)) continue;
    const v=src[k];
    if(v===true || v===1 || v==="yellow" || v==="green" || v==="blue" || v==="pink" || (typeof v==="object" && v!==null)){
      out[k]= (typeof v==="object"? {color: typeof v.color==="string"? v.color.slice(0,20): undefined, at: Number.isFinite(v.at)? v.at: Date.now()} : (typeof v==="string"? v : 1));
      if(++c>=5000) break;
    }
  }
  return out;
}
function qxCleanReadingHistory(src){
  if(!Array.isArray(src)) return undefined;
  const out=[]; const seen=new Set();
  for(const item of src.slice(0,200)){
    if(!item || typeof item!=="object" || !["s","j","m","page"].includes(item.t) || !Number.isFinite(item.n)) continue;
    const key=item.t+":"+item.n+":"+(item.ayah||"");
    if(seen.has(key)) continue;
    seen.add(key);
    out.push({t:item.t, n:item.n, y: Number.isFinite(item.y)? item.y:0, ayah: item.ayah? String(item.ayah).slice(0,20): undefined, at: Number.isFinite(item.at)? item.at: Date.now()});
  }
  return out;
}
function qxCleanAudioLast(src){
  if(!src || typeof src!=="object" || Array.isArray(src)) return undefined;
  if(!Number.isFinite(src.s) || !Number.isFinite(src.a) || src.s<1 || src.s>114 || src.a<1 || src.a>300) return undefined;
  return {s: Math.floor(src.s), a: Math.floor(src.a), at: Number.isFinite(src.at)? src.at: Date.now()};
}
function qxCleanAudioRange(src){
  if(!src || typeof src!=="object" || Array.isArray(src)) return undefined;
  if(!Number.isFinite(src.start) || !Number.isFinite(src.end)) return undefined;
  const st=Math.floor(src.start), en=Math.floor(src.end);
  if(st<1 || en<1 || st>300 || en>300 || st>en) return undefined;
  return {start: st, end: en, repeat: Number.isFinite(src.repeat)? Math.min(100, Math.max(1, Math.floor(src.repeat))): 1};
}
function qxCleanSearchHistory(src){
  if(!Array.isArray(src)) return undefined;
  const out=[]; const seen=new Set();
  for(const it of src.slice(0,100)){
    const q = it && typeof it==="object" ? it.q : (typeof it==="string"? it: null);
    if(!q || typeof q!=="string" || q.trim().length<2 || q.length>120) continue;
    if(seen.has(q)) continue;
    seen.add(q);
    out.push({q: q.slice(0,120), at: Number.isFinite(it.at)? it.at: Date.now()});
  }
  return out;
}
function qxCleanSearchFav(src){
  if(!Array.isArray(src)) return undefined;
  const out=[]; const seen=new Set();
  for(const q of src.slice(0,100)){
    if(typeof q!=="string" || q.trim().length<2 || q.length>120) continue;
    if(seen.has(q)) continue;
    seen.add(q);
    out.push(q.slice(0,120));
  }
  return out;
}
function qxCleanNavHistory(src){
  if(!Array.isArray(src)) return undefined;
  const out=[];
  for(const it of src.slice(0,100)){
    if(!it || typeof it!=="object" || !["s","j","m","page"].includes(it.t) || !Number.isFinite(it.n)) continue;
    out.push({t:it.t, n:it.n, y: Number.isFinite(it.y)? it.y:0, ayah: it.ayah? String(it.ayah).slice(0,20): undefined, at: Number.isFinite(it.at)? it.at: Date.now()});
  }
  return out;
}
function qxCleanStudyCollections(src){
  if(!Array.isArray(src)) return undefined;
  const out=[];
  for(const c of src.slice(0,200)){
    if(!c || typeof c!=="object" || typeof c.name!=="string" || !c.name.trim() || c.name.length>80) continue;
    const items = Array.isArray(c.items)? c.items.slice(0,200).filter(id=> typeof id==="string" && /^\d{1,3}:\d{1,3}$/.test(id)) : [];
    out.push({id: typeof c.id==="string"? c.id.slice(0,40): ("col_"+Date.now()+"_"+out.length), name: c.name.trim().slice(0,80), items: items, createdAt: Number.isFinite(c.createdAt)? c.createdAt: Date.now()});
  }
  return out;
}
function qxCleanFlashcards(src){
  if(!Array.isArray(src)) return undefined;
  const out=[];
  for(const f of src.slice(0,1000)){
    if(!f || typeof f!=="object" || typeof f.key!=="string" || !/^\d{1,3}:\d{1,3}$/.test(f.key)) continue;
    out.push({key:f.key, box: Number.isFinite(f.box)? Math.min(5, Math.max(0, Math.floor(f.box))):0, due: Number.isFinite(f.due)? f.due: Date.now(), interval: Number.isFinite(f.interval)? f.interval:0});
  }
  return out;
}
function qxCleanReaderMode(src){
  if(typeof src!=="string") return undefined;
  if(["normal","focus","mushaf","study"].includes(src)) return src;
  return undefined;
}


function getLocalISO(){
  const d = new Date();
  const tzOffset = -d.getTimezoneOffset();
  const sign = tzOffset >= 0 ? '+' : '-';
  const pad = n => String(Math.floor(Math.abs(n))).padStart(2,'0');
  const hh = pad(tzOffset/60), mm = pad(tzOffset%60);
  return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds())+sign+hh+':'+mm;
}
// [UTILS: escape, clean data, timezone, ISO date] end
/* Banner images by hero kind: [file, height]. All are 1024px wide. */
const QX_HERO_IMAGES = {
  quran: ["mihrab-quran-arch", 438],
  tafsir: ["tafsir-search", 341],
  dua: ["quran-tasbih", 341],
  tasbih: ["prayer-mat-tasbih", 341],
  library: ["study-desk-bookshelf", 438],
  saved: ["ribbons-bookmarks", 438],
  tracker: ["daily-amal-tracker", 438],
  hijri: ["hijri-calendar", 341],
  audio: ["audio-recitation", 341]
};
/* Page hero: a banner image if one is mapped, else a text card with a pattern background. */
function qxPageHero(kind, icon, title, sub, btnText, onClick){
  const make = function(tag, cls, text){
    const el = document.createElement(tag);
    el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  const addButton = function(parent){
    if (!btnText) return;
    const btn = make("button", "qx-page-hero-btn", btnText);
    btn.type = "button";
    btn.onclick = onClick;
    parent.appendChild(btn);
  };
  const image = QX_HERO_IMAGES[kind];
  if (image) {
    const banner = make("section", "qx-hero-banner");
    const img = make("img", "qx-hero-banner-img");
    img.src = "assets/images/hero-" + image[0] + ".webp";
    img.alt = title;
    img.width = 1024;
    img.height = image[1];
    banner.appendChild(img);
    if (btnText) {
      const foot = make("div", "qx-hero-banner-foot");
      foot.appendChild(make("p", "qx-page-hero-sub", sub));
      addButton(foot);
      banner.appendChild(foot);
    }
    return banner;
  }
  const hero = make("section", "qx-page-hero qx-page-hero-" + kind);
  const head = make("h2", "qx-page-hero-title");
  const ic = make("span", "ms", icon);
  ic.setAttribute("aria-hidden", "true");
  head.appendChild(ic);
  head.appendChild(document.createTextNode(title));
  hero.appendChild(head);
  if (sub) hero.appendChild(make("p", "qx-page-hero-sub", sub));
  addButton(hero);
  return hero;
}
