/* js/quran-core.js - PART 1/3 of original quran.js
   WHAT IT IS: Core constants, API loader, dialogs, offline audio/content DBs, package manager
   ORIGINAL: js/quran.js (lines 1-1272)
   LOADS AFTER: quran-data.js, data/topics.js, data/dictionary.js, data/district.js
   LOADS BEFORE: js/quran-cards.js, js/quran-pages.js, js/apps.js
   EDIT RULES same as original.
*/
/* js/quran.js
   WHAT IT IS: the main part of the app. Home screen, surah list, reader, audio, offline audio,
   99 names, hadith, notes, bookmarks, and the screens for the topics tab and the word-meaning tab.
   LOADS AFTER:  quran-data.js, data/topics.js, data/dictionary.js, data/district.js
   LOADS BEFORE: js/apps.js (apps.js uses many names from this file)

   EDIT RULES
   1. Keep the code formatted and readable. Do not minify.
   2. Change a function where it is. Do not keep the old one and add a new one with the same name.
   3. Before you rename a function or a window.* name, search js/apps.js too. It may use it.
   4. Put big new data lists in the data/ folder, not here.
   5. After any change, raise the CACHE number in sw.js (example: quranix-v2.0.32 to quranix-v2.0.33).

   LOAD ORDER: quran-data.js, data/topics.js, data/dictionary.js, data/district.js, js/quran.js, js/apps.js
*/

// SECTION INDEX (search: "[NAME] start")
//   [CARD: Asma of the Day]
//   [PAGE: Asma ul Husna]
//   [PAGE: Asma Detail]
//   [CARD: Hadith of the Day]
//   [CARD: Hadith/Ayah card]
//   [PAGE: Hadith Offline Collections list]
//   [PAGE: Hadith Offline Collection Detail]
//   [PAGE: Hadith]
//   [PAGE: Hadith List]
//   [PAGE: Hadith Detail]
//   [SHEET: Ayah Note Editor]
//   [CARD: Reading Goal]
//   [MENU: Quick Jump (surah/ayah)]
//   [CARD: Ayah of the Day]
//   [SHEET: Tafseer]
//   [TABS: Quran tab bar]
//   [ROUTER: renderHome (mode -> page)]
//   [PAGE: Topics]
//   [PAGE: Dictionary (More page wrapper)]
//   [PAGE: Dictionary (tab)]
//   [PAGE: Dictionary List]
//   [PAGE: Dictionary Detail]
//   [PAGE: Topic Detail]
//   [PAGE: Quran Home]
//   [SHEET: Today]
//   [PAGE: Reader shell]
//   [PAGE: Surah Reader]
//   [PAGE: Juz Reader]

/* ===== সূরা ===== */
// সব সূরা + বাংলা অনুবাদ
// API: https://api.alquran.cloud/v1 - LOCAL = window.QURAN thakle offline use kore

const SURAH_META = [
  {n:1, name:"Al-Fatiha", bn:"আল-ফাতিহা", ayahs:7, type:"Makki"},
  {n:2, name:"Al-Baqarah", bn:"আল-বাকারা", ayahs:286, type:"Madani"},
  {n:3, name:"Aal-e-Imran", bn:"আলে ইমরান", ayahs:200, type:"Madani"},
  {n:4, name:"An-Nisa", bn:"আন-নিসা", ayahs:176, type:"Madani"},
  {n:5, name:"Al-Ma'idah", bn:"আল-মায়িদাহ", ayahs:120, type:"Madani"},
  {n:6, name:"Al-An'am", bn:"আল-আনআম", ayahs:165, type:"Makki"},
  {n:7, name:"Al-A'raf", bn:"আল-আরাফ", ayahs:206, type:"Makki"},
  {n:8, name:"Al-Anfal", bn:"আল-আনফাল", ayahs:75, type:"Madani"},
  {n:9, name:"At-Tawbah", bn:"আত-তাওবাহ", ayahs:129, type:"Madani"},
  {n:10, name:"Yunus", bn:"ইউনুস", ayahs:109, type:"Makki"},
  {n:11, name:"Hud", bn:"হুদ", ayahs:123, type:"Makki"},
  {n:12, name:"Yusuf", bn:"ইউসুফ", ayahs:111, type:"Makki"},
  {n:13, name:"Ar-Ra'd", bn:"আর-রাদ", ayahs:43, type:"Madani"},
  {n:14, name:"Ibrahim", bn:"ইবরাহিম", ayahs:52, type:"Makki"},
  {n:15, name:"Al-Hijr", bn:"আল-হিজর", ayahs:99, type:"Makki"},
  {n:16, name:"An-Nahl", bn:"আন-নাহল", ayahs:128, type:"Makki"},
  {n:17, name:"Al-Isra", bn:"আল-ইসরা", ayahs:111, type:"Makki"},
  {n:18, name:"Al-Kahf", bn:"আল-কাহফ", ayahs:110, type:"Makki"},
  {n:19, name:"Maryam", bn:"মারইয়াম", ayahs:98, type:"Makki"},
  {n:20, name:"Taha", bn:"ত্ব-হা", ayahs:135, type:"Makki"},
  {n:21, name:"Al-Anbiya", bn:"আল-আম্বিয়া", ayahs:112, type:"Makki"},
  {n:22, name:"Al-Hajj", bn:"আল-হাজ্জ", ayahs:78, type:"Madani"},
  {n:23, name:"Al-Mu'minun", bn:"আল-মুমিনুন", ayahs:118, type:"Makki"},
  {n:24, name:"An-Nur", bn:"আন-নূর", ayahs:64, type:"Madani"},
  {n:25, name:"Al-Furqan", bn:"আল-ফুরকান", ayahs:77, type:"Makki"},
  {n:26, name:"Ash-Shu'ara", bn:"আশ-শুআরা", ayahs:227, type:"Makki"},
  {n:27, name:"An-Naml", bn:"আন-নামল", ayahs:93, type:"Makki"},
  {n:28, name:"Al-Qasas", bn:"আল-কাসাস", ayahs:88, type:"Makki"},
  {n:29, name:"Al-Ankabut", bn:"আল-আনকাবুত", ayahs:69, type:"Makki"},
  {n:30, name:"Ar-Rum", bn:"আর-রুম", ayahs:60, type:"Makki"},
  {n:31, name:"Luqman", bn:"লুকমান", ayahs:34, type:"Makki"},
  {n:32, name:"As-Sajdah", bn:"আস-সাজদাহ", ayahs:30, type:"Makki"},
  {n:33, name:"Al-Ahzab", bn:"আল-আহযাব", ayahs:73, type:"Madani"},
  {n:34, name:"Saba", bn:"সাবা", ayahs:54, type:"Makki"},
  {n:35, name:"Fatir", bn:"ফাতির", ayahs:45, type:"Makki"},
  {n:36, name:"Ya-Sin", bn:"ইয়াসিন", ayahs:83, type:"Makki"},
  {n:37, name:"As-Saffat", bn:"আস-সাফফাত", ayahs:182, type:"Makki"},
  {n:38, name:"Sad", bn:"সাদ", ayahs:88, type:"Makki"},
  {n:39, name:"Az-Zumar", bn:"আয-যুমার", ayahs:75, type:"Makki"},
  {n:40, name:"Ghafir", bn:"গাফির", ayahs:85, type:"Makki"},
  {n:41, name:"Fussilat", bn:"ফুসসিলাত", ayahs:54, type:"Makki"},
  {n:42, name:"Ash-Shura", bn:"আশ-শূরা", ayahs:53, type:"Makki"},
  {n:43, name:"Az-Zukhruf", bn:"আয-যুখরুফ", ayahs:89, type:"Makki"},
  {n:44, name:"Ad-Dukhan", bn:"আদ-দুখান", ayahs:59, type:"Makki"},
  {n:45, name:"Al-Jathiyah", bn:"আল-জাসিয়া", ayahs:37, type:"Makki"},
  {n:46, name:"Al-Ahqaf", bn:"আল-আহকাফ", ayahs:35, type:"Makki"},
  {n:47, name:"Muhammad", bn:"মুহাম্মদ", ayahs:38, type:"Madani"},
  {n:48, name:"Al-Fath", bn:"আল-ফাতহ", ayahs:29, type:"Madani"},
  {n:49, name:"Al-Hujurat", bn:"আল-হুজুরাত", ayahs:18, type:"Madani"},
  {n:50, name:"Qaf", bn:"কাফ", ayahs:45, type:"Makki"},
  {n:51, name:"Adh-Dhariyat", bn:"আয-যারিয়াত", ayahs:60, type:"Makki"},
  {n:52, name:"At-Tur", bn:"আত-তূর", ayahs:49, type:"Makki"},
  {n:53, name:"An-Najm", bn:"আন-নাজম", ayahs:62, type:"Makki"},
  {n:54, name:"Al-Qamar", bn:"আল-কামার", ayahs:55, type:"Makki"},
  {n:55, name:"Ar-Rahman", bn:"আর-রহমান", ayahs:78, type:"Madani"},
  {n:56, name:"Al-Waqi'ah", bn:"আল-ওয়াকিয়াহ", ayahs:96, type:"Makki"},
  {n:57, name:"Al-Hadid", bn:"আল-হাদিদ", ayahs:29, type:"Madani"},
  {n:58, name:"Al-Mujadila", bn:"আল-মুজাদিলা", ayahs:22, type:"Madani"},
  {n:59, name:"Al-Hashr", bn:"আল-হাশর", ayahs:24, type:"Madani"},
  {n:60, name:"Al-Mumtahanah", bn:"আল-মুমতাহিনাহ", ayahs:13, type:"Madani"},
  {n:61, name:"As-Saff", bn:"আস-সাফ", ayahs:14, type:"Madani"},
  {n:62, name:"Al-Jumu'ah", bn:"আল-জুমুআহ", ayahs:11, type:"Madani"},
  {n:63, name:"Al-Munafiqun", bn:"আল-মুনাফিকুন", ayahs:11, type:"Madani"},
  {n:64, name:"At-Taghabun", bn:"আত-তাগাবুন", ayahs:18, type:"Madani"},
  {n:65, name:"At-Talaq", bn:"আত-তালাক", ayahs:12, type:"Madani"},
  {n:66, name:"At-Tahrim", bn:"আত-তাহরিম", ayahs:12, type:"Madani"},
  {n:67, name:"Al-Mulk", bn:"আল-মুলক", ayahs:30, type:"Makki"},
  {n:68, name:"Al-Qalam", bn:"আল-কলম", ayahs:52, type:"Makki"},
  {n:69, name:"Al-Haqqah", bn:"আল-হাক্কাহ", ayahs:52, type:"Makki"},
  {n:70, name:"Al-Ma'arij", bn:"আল-মাআরিজ", ayahs:44, type:"Makki"},
  {n:71, name:"Nuh", bn:"নূহ", ayahs:28, type:"Makki"},
  {n:72, name:"Al-Jinn", bn:"আল-জিন", ayahs:28, type:"Makki"},
  {n:73, name:"Al-Muzzammil", bn:"আল-মুযযাম্মিল", ayahs:20, type:"Makki"},
  {n:74, name:"Al-Muddaththir", bn:"আল-মুদ্দাসসির", ayahs:56, type:"Makki"},
  {n:75, name:"Al-Qiyamah", bn:"আল-কিয়ামাহ", ayahs:40, type:"Makki"},
  {n:76, name:"Al-Insan", bn:"আল-ইনসান", ayahs:31, type:"Madani"},
  {n:77, name:"Al-Mursalat", bn:"আল-মুরসালাত", ayahs:50, type:"Makki"},
  {n:78, name:"An-Naba", bn:"আন-নাবা", ayahs:40, type:"Makki"},
  {n:79, name:"An-Nazi'at", bn:"আন-নাযিআত", ayahs:46, type:"Makki"},
  {n:80, name:"Abasa", bn:"আবাসা", ayahs:42, type:"Makki"},
  {n:81, name:"At-Takwir", bn:"আত-তাকভীর", ayahs:29, type:"Makki"},
  {n:82, name:"Al-Infitar", bn:"আল-ইনফিতার", ayahs:19, type:"Makki"},
  {n:83, name:"Al-Mutaffifin", bn:"আল-মুতাফফিফীন", ayahs:36, type:"Makki"},
  {n:84, name:"Al-Inshiqaq", bn:"আল-ইনশিকাক", ayahs:25, type:"Makki"},
  {n:85, name:"Al-Buruj", bn:"আল-বুরুজ", ayahs:22, type:"Makki"},
  {n:86, name:"At-Tariq", bn:"আত-তারিক", ayahs:17, type:"Makki"},
  {n:87, name:"Al-A'la", bn:"আল-আলা", ayahs:19, type:"Makki"},
  {n:88, name:"Al-Ghashiyah", bn:"আল-গাশিয়াহ", ayahs:26, type:"Makki"},
  {n:89, name:"Al-Fajr", bn:"আল-ফাজর", ayahs:30, type:"Makki"},
  {n:90, name:"Al-Balad", bn:"আল-বালাদ", ayahs:20, type:"Makki"},
  {n:91, name:"Ash-Shams", bn:"আশ-শামস", ayahs:15, type:"Makki"},
  {n:92, name:"Al-Layl", bn:"আল-লাইল", ayahs:21, type:"Makki"},
  {n:93, name:"Ad-Duha", bn:"আদ-দুহা", ayahs:11, type:"Makki"},
  {n:94, name:"Ash-Sharh", bn:"আশ-শারহ", ayahs:8, type:"Makki"},
  {n:95, name:"At-Tin", bn:"আত-তীন", ayahs:8, type:"Makki"},
  {n:96, name:"Al-Alaq", bn:"আল-আলাক", ayahs:19, type:"Makki"},
  {n:97, name:"Al-Qadr", bn:"আল-কদর", ayahs:5, type:"Makki"},
  {n:98, name:"Al-Bayyinah", bn:"আল-বাইয়্যিনাহ", ayahs:8, type:"Madani"},
  {n:99, name:"Az-Zalzalah", bn:"আয-যালযালাহ", ayahs:8, type:"Madani"},
  {n:100, name:"Al-Adiyat", bn:"আল-আদিয়াত", ayahs:11, type:"Makki"},
  {n:101, name:"Al-Qari'ah", bn:"আল-কারিআহ", ayahs:11, type:"Makki"},
  {n:102, name:"At-Takathur", bn:"আত-তাকাসুর", ayahs:8, type:"Makki"},
  {n:103, name:"Al-Asr", bn:"আল-আসর", ayahs:3, type:"Makki"},
  {n:104, name:"Al-Humazah", bn:"আল-হুমাযাহ", ayahs:9, type:"Makki"},
  {n:105, name:"Al-Fil", bn:"আল-ফীল", ayahs:5, type:"Makki"},
  {n:106, name:"Quraysh", bn:"কুরাইশ", ayahs:4, type:"Makki"},
  {n:107, name:"Al-Ma'un", bn:"আল-মাউন", ayahs:7, type:"Makki"},
  {n:108, name:"Al-Kawthar", bn:"আল-কাওসার", ayahs:3, type:"Makki"},
  {n:109, name:"Al-Kafirun", bn:"আল-কাফিরুন", ayahs:6, type:"Makki"},
  {n:110, name:"An-Nasr", bn:"আন-নাসর", ayahs:3, type:"Madani"},
  {n:111, name:"Al-Masad", bn:"আল-মাসাদ", ayahs:5, type:"Makki"},
  {n:112, name:"Al-Ikhlas", bn:"আল-ইখলাস", ayahs:4, type:"Makki"},
  {n:113, name:"Al-Falaq", bn:"আল-ফালাক", ayahs:5, type:"Makki"},
  {n:114, name:"An-Nas", bn:"আন-নাস", ayahs:6, type:"Makki"}
];
window.SURAH_META = SURAH_META;
// Bangla onubad API theke ase - AlQuran Cloud bn.bengali edition
async function loadSurah(n){
  const API = "https://api.alquran.cloud/v1";
  const getOk = async (url) => {
    const r = await fetch(url);
    if (!r.ok) throw new Error("API HTTP " + r.status);
    const j = await r.json();
    if (!j || !j.data) throw new Error("API ডেটা পাওয়া যায়নি");
    return j;
  };
  const [ar, bn] = await Promise.all([
    getOk(`${API}/surah/${n}`),
    getOk(`${API}/surah/${n}/bn.bengali`)
  ]);
  return { ar: ar.data, bn: bn.data };
}
window.loadSurah = loadSurah;



/* ===== CUSTOM DIALOG (ac-ov) — Browser prompt/confirm/alert er bodole ===== */
window.qxShowConfirm = window.qxShowConfirm || function(message, onConfirm, onCancel){
  try{
    var ov=document.createElement('div'); ov.className='ac-ov'; ov.style.zIndex='140';
    var box=document.createElement('div'); box.className='ac-box';
    box.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><b style="font-size:16px">নিশ্চিত করুন</b><button type="button" class="pp-close" id="qxConfirmClose" style="position:static">×</button></div>'
      +'<div id="qxConfirmMessage" style="line-height:1.7;margin:8px 0"></div>'
      +'<div class="ac-row" style="display:flex;gap:10px;margin-top:16px"><button type="button" class="ac-btn ghost" id="qxConfirmNo" style="flex:1;height:44px;border:1px solid var(--qx-border);border-radius:999px;background:var(--qx-card-bg)">বাতিল</button><button type="button" class="ac-btn" id="qxConfirmYes" style="flex:1;height:44px;border-radius:999px;background:var(--qx-main-color);color:#fff;border:0">সংরক্ষণ</button></div>';
    box.querySelector('#qxConfirmMessage').textContent=String(message == null ? '' : message);
    ov.appendChild(box); document.body.appendChild(ov);
    var cleanup=function(){ try{ ov.remove(); }catch(e){} };
    var onNo=function(){ cleanup(); if(typeof onCancel==='function') onCancel(); };
    var onYes=function(){ cleanup(); if(typeof onConfirm==='function') onConfirm(); };
    ov.addEventListener('click',function(e){ if(e.target===ov) onNo(); });
    box.querySelector('#qxConfirmClose').onclick=onNo;
    box.querySelector('#qxConfirmNo').onclick=onNo;
    box.querySelector('#qxConfirmYes').onclick=onYes;
  }catch(e){ if(typeof onConfirm==='function') { if(confirm(message)) onConfirm(); } }
};
window.qxShowAlert = window.qxShowAlert || function(message, onOk){
  try{
    var ov=document.createElement('div'); ov.className='ac-ov'; ov.style.zIndex='140';
    var box=document.createElement('div'); box.className='ac-box';
    box.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><b style="font-size:16px">নোটিশ</b><button type="button" class="pp-close" id="qxAlertClose" style="position:static">×</button></div>'
      +'<div id="qxAlertMessage" style="line-height:1.7;margin:8px 0"></div>'
      +'<div class="ac-row" style="display:flex;gap:10px;margin-top:16px"><button type="button" class="ac-btn" id="qxAlertOk" style="flex:1;height:44px;border-radius:999px;background:var(--qx-main-color);color:#fff;border:0">ঠিক আছে</button></div>';
    box.querySelector('#qxAlertMessage').textContent=String(message == null ? '' : message);
    ov.appendChild(box); document.body.appendChild(ov);
    var cleanup=function(){ try{ ov.remove(); }catch(e){} if(typeof onOk==='function') onOk(); };
    ov.addEventListener('click',function(e){ if(e.target===ov) cleanup(); });
    box.querySelector('#qxAlertClose').onclick=cleanup;
    box.querySelector('#qxAlertOk').onclick=cleanup;
  }catch(e){ alert(message); if(typeof onOk==='function') onOk(); }
};
window.qxShowPrompt = window.qxShowPrompt || function(message, defaultVal, onConfirm){
  try{
    var ov=document.createElement('div'); ov.className='ac-ov'; ov.style.zIndex='140';
    var box=document.createElement('div'); box.className='ac-box';
    box.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><b style="font-size:16px">ইনপুট দিন</b><button type="button" class="pp-close" id="qxPromptClose" style="position:static">×</button></div>'
      +'<div id="qxPromptMessage" style="line-height:1.7;margin:8px 0"></div>'
      +'<input type="text" id="qxPromptInput" style="width:100%;height:44px;padding:0 14px;border:1px solid var(--qx-border);border-radius:12px;background:var(--qx-card-bg);margin-top:8px" />'
      +'<div class="ac-row" style="display:flex;gap:10px;margin-top:16px"><button type="button" class="ac-btn ghost" id="qxPromptNo" style="flex:1;height:44px;border:1px solid var(--qx-border);border-radius:999px;background:var(--qx-card-bg)">বাতিল</button><button type="button" class="ac-btn" id="qxPromptYes" style="flex:1;height:44px;border-radius:999px;background:var(--qx-main-color);color:#fff;border:0">সংরক্ষণ</button></div>';
    box.querySelector('#qxPromptMessage').textContent=String(message == null ? '' : message);
    ov.appendChild(box); document.body.appendChild(ov);
    var input=box.querySelector('#qxPromptInput');
    input.value=String(defaultVal == null ? '' : defaultVal);
    setTimeout(function(){ try{ input.focus(); input.select(); }catch(e){} },100);
    var cleanup=function(val){ try{ ov.remove(); }catch(e){} if(typeof onConfirm==='function') onConfirm(val); };
    ov.addEventListener('click',function(e){ if(e.target===ov) cleanup(null); });
    box.querySelector('#qxPromptClose').onclick=function(){ cleanup(null); };
    box.querySelector('#qxPromptNo').onclick=function(){ cleanup(null); };
    box.querySelector('#qxPromptYes').onclick=function(){ cleanup(input.value); };
    input.addEventListener('keydown',function(e){ if(e.key==='Enter'){ cleanup(input.value); } });
  }catch(e){ if(typeof onConfirm==='function') onConfirm(null); }
};


window.qxConfirmAsync = window.qxConfirmAsync || function(message){
  return new Promise(function(resolve){
    window.qxShowConfirm(message, function(){ resolve(true); }, function(){ resolve(false); });
  });
};
window.qxAlertAsync = window.qxAlertAsync || function(message){
  return new Promise(function(resolve){
    window.qxShowAlert(message, function(){ resolve(); });
  });
};
window.qxPromptAsync = window.qxPromptAsync || function(message, def){
  return new Promise(function(resolve){
    window.qxShowPrompt(message, def, function(val){ resolve(val); });
  });
};


/* ===== বিষয়ভিত্তিক আয়াত ===== */


/* QX_TOPICS (বিষয়ভিত্তিক ডেটা) এখন data/topics.js-এ আছে */
// S01-S99 বিষয়ভিত্তিক — Root based topics, source Quranic Arabic Corpus (corpus.quran.com)


/* ===== অডিও ===== */

/* [OFFLINE-AUDIO-INDEXEDDB] start */
/* ===== STEP 3: OFFLINE AUDIO (IndexedDB) ===== */
(function(){
  var DB='quranix-audio', STORE='audio';
  var openAudioDbs = new Set();
  function closeAudioDb(d){
    if(!d) return;
    openAudioDbs.delete(d);
    try{ d.close(); }catch(e){}
  }
  window.qxCloseOfflineAudioConnections = function(){
    openAudioDbs.forEach(function(d){ try{ d.close(); }catch(e){} });
    openAudioDbs.clear();
  };
  function db(){
    return new Promise(function(res,rej){
      var r=indexedDB.open(DB,1);
      r.onupgradeneeded=function(){ try{r.result.createObjectStore(STORE);}catch(e){} };
      r.onsuccess=function(){
        openAudioDbs.add(r.result);
        r.result.onversionchange=function(){ closeAudioDb(r.result); };
        res(r.result);
      };
      r.onerror=function(){rej(r.error)};
    });
  }
  function put(key, blob){
    return db().then(function(d){
      return new Promise(function(res,rej){
        try{
          var tx=d.transaction(STORE,'readwrite');
          tx.oncomplete=function(){closeAudioDb(d);res()};
          tx.onerror=function(){var error=tx.error||new Error('Audio IndexedDB transaction failed');closeAudioDb(d);rej(error)};
          tx.onabort=function(){var error=tx.error||new Error('Audio IndexedDB transaction aborted');closeAudioDb(d);rej(error)};
          tx.objectStore(STORE).put(blob,key);
        }catch(error){closeAudioDb(d);rej(error);}
      });
    });
  }
  function get(key){
    return db().then(function(d){
      return new Promise(function(res,rej){
        try{
          var tx=d.transaction(STORE,'readonly'), q=tx.objectStore(STORE).get(key), value=null;
          q.onsuccess=function(){value=q.result||null;};
          q.onerror=function(){var error=q.error||new Error('Audio IndexedDB read failed');closeAudioDb(d);rej(error)};
          tx.oncomplete=function(){closeAudioDb(d);res(value)};
          tx.onerror=function(){var error=tx.error||new Error('Audio IndexedDB read transaction failed');closeAudioDb(d);rej(error)};
          tx.onabort=function(){var error=tx.error||new Error('Audio IndexedDB read transaction aborted');closeAudioDb(d);rej(error)};
        }catch(error){closeAudioDb(d);rej(error);}
      });
    });
  }
  function del(key){
    return db().then(function(d){
      return new Promise(function(res,rej){
        try{
          var tx=d.transaction(STORE,'readwrite');
          tx.oncomplete=function(){closeAudioDb(d);res()};
          tx.onerror=function(){var error=tx.error||new Error('Audio IndexedDB delete failed');closeAudioDb(d);rej(error)};
          tx.onabort=function(){var error=tx.error||new Error('Audio IndexedDB delete transaction aborted');closeAudioDb(d);rej(error)};
          tx.objectStore(STORE).delete(key);
        }catch(error){closeAudioDb(d);rej(error);}
      });
    });
  }
  function keys(){
    return db().then(function(d){
      return new Promise(function(res,rej){
        try{
          var tx=d.transaction(STORE,'readonly'), q=tx.objectStore(STORE).getAllKeys(), value=[];
          q.onsuccess=function(){value=q.result||[];};
          q.onerror=function(){var error=q.error||new Error('Audio IndexedDB key read failed');closeAudioDb(d);rej(error)};
          tx.oncomplete=function(){closeAudioDb(d);res(value)};
          tx.onerror=function(){var error=tx.error||new Error('Audio IndexedDB key transaction failed');closeAudioDb(d);rej(error)};
          tx.onabort=function(){var error=tx.error||new Error('Audio IndexedDB key transaction aborted');closeAudioDb(d);rej(error)};
        }catch(error){closeAudioDb(d);rej(error);}
      });
    });
  }
  function meta(){
    try{
      var value=JSON.parse(localStorage.getItem('quranix_dl_meta')||'{}');
      return value&&typeof value==='object'&&!Array.isArray(value)?value:{};
    }catch(e){ return {}; }
  }
  function saveMeta(m){ try{ localStorage.setItem('quranix_dl_meta', JSON.stringify(m)); return true; }catch(e){ console.warn('[QX] Audio metadata could not be saved',e); return false; } }
  function pad(n){ return String(n).padStart(3,'0'); }
  var DEFAULT_RECITER='Saood_ash-Shuraym_128kbps';
  function validReciter(rec){
    var allowed=typeof RECITERS!=='undefined'&&Array.isArray(RECITERS)?RECITERS.map(function(item){return item[0];}):[DEFAULT_RECITER];
    return allowed.indexOf(rec)>=0?rec:DEFAULT_RECITER;
  }
  function validAyahAddress(s,a){
    s=Number(s); a=Number(a);
    if(!Number.isInteger(s)||s<1||s>114||!Number.isInteger(a)||a<1) return false;
    var info=typeof SURAH_META!=='undefined'&&Array.isArray(SURAH_META)?SURAH_META[s-1]:null;
    return !!(info&&a<=Number(info.ayahs));
  }
  function urlFor(rec, s, a){
    if(!validAyahAddress(s,a)) throw new Error('Invalid Quran audio address');
    return 'https://everyayah.com/data/'+encodeURIComponent(validReciter(rec))+'/'+pad(Number(s))+pad(Number(a))+'.mp3';
  }
  function keyFor(rec,s,a){
    if(!validAyahAddress(s,a)) throw new Error('Invalid Quran audio address');
    return validReciter(rec)+'/'+pad(Number(s))+pad(Number(a));
  }
  function validAudioBlob(blob){
    return typeof Blob!=='undefined' && blob instanceof Blob && blob.size>0;
  }
  function currentSurah(){
    var list=window._activeAyahList||[];
    if(list.length && list[0] && list[0].s) return {n:list[0].s.number, name:list[0].s.englishName, count:list.length, list:list};
    if(typeof reading!=='undefined' && reading && reading.t==='s'){ var s=(window.surahs||[]).find(function(x){return x.number===reading.n}); if(s) return {n:s.number,name:s.englishName,count:s.numberOfAyahs,list:null}; }
    return null;
  }
  // The player's current reciter is a let in the main script, so this part reads it from localStorage.
  function reciterNow(){
    try{
      var stored=localStorage.getItem('reciter');
      var value=stored?JSON.parse(stored):DEFAULT_RECITER;
      return validReciter(value);
    }catch(e){ return DEFAULT_RECITER; }
  }
  // IIFE-র বাইরের প্লেয়ার কোড (playAyahAtIndex, qxPreloadNextAyah) এগুলো এখান দিয়ে ব্যবহার করে
  window.qxAudioDb = { get: get, keyFor: keyFor, urlFor: urlFor, reciterNow: reciterNow };
  function reciterName(id){ var f=(typeof RECITERS!=='undefined'?RECITERS:[]).find(function(r){return r[0]===id}); return f?f[1]:id; }

  var downloading=false;
  async function refreshDlBar(){
    const bar = document.getElementById('dlBar'); if(!bar) return;
    var cur=currentSurah();
    // show only inside a surah reader (nav hidden = reader open)
    const nav = document.getElementById('nav');
    var inReader = nav && nav.style.display==='none' && cur;
    bar.classList.toggle('show', !!inReader);
    if(!inReader) return;
    var rec=reciterNow(); var m=meta(); var k=cur.n+'|'+rec;
    var info=m[k];
    var fullPackage=packageMeta()['audio|'+rec];
    var hasFullPackage=!!(fullPackage && fullPackage.status==='complete');
    var bnSurah=(window.QX_BN_SURAH&&window.QX_BN_SURAH[cur.n-1])||cur.name;
    document.getElementById('dlTitle').textContent='{{download}} '+bnSurah+' · তেলাওয়াত';
    const btn = document.getElementById('dlBtn');
    if(info || hasFullPackage){
      var savedCount=info?info.count:cur.count;
      document.getElementById('dlSub').innerHTML='<span class="offline-badge2">{{check_circle:f}} অফলাইন</span> '+(typeof toBn==='function'?toBn(savedCount):savedCount)+' আয়াত · '+reciterName(rec)+(hasFullPackage?' · পূর্ণ কুরআন':'');
      btn.textContent=info?'{{delete}} মুছুন':'সম্পূর্ণ প্যাকেজ ডাউনলোডেড';
      btn.disabled=!info;
    } else { var dlSubEl=document.getElementById('dlSub'); dlSubEl.textContent=(typeof toBn==='function'?toBn(cur.count):cur.count)+' আয়াত · '+reciterName(rec); var dlNote=document.createElement('span'); dlNote.className='dl-note'; dlNote.textContent='অফলাইনে শোনা যাবে'; dlSubEl.appendChild(dlNote); btn.textContent='{{download}} ডাউনলোড'; btn.disabled=downloading; }
  }
  async function downloadCurrent(){
    if(downloading) return; var cur=currentSurah(); if(!cur) return;
    var rec=reciterNow(); var m=meta(); var k=cur.n+'|'+rec;
    const btn = document.getElementById('dlBtn');
    const sub = document.getElementById('dlSub');
    if(sub) sub.textContent = 'ডাউনলোড হচ্ছে... 0%';
    if(btn){
      btn.textContent = 'ডাউনলোড হচ্ছে... 0%';
      btn.disabled = true;
      if(typeof window.qxDownloadFix !== 'undefined'){
        var card = document.querySelector('.dl-card, #dlBar, .download-card');
        window.qxDownloadFix.showDownloading(card, 0);
      }
    }
    if(m[k]){ // delete - custom ac-ov dialog
      window.qxShowConfirm('এই সূরার ডাউনলোড মুছে ফেলবা?', async function(){
        try{
          var count=Number(cur.count||0);
          if(!count && window.surahs){var sm=window.surahs.find(function(x){return Number(x.number)===Number(cur.n);});count=sm?Number(sm.numberOfAyahs||0):0;}
          var audioItems=cur.list&&cur.list.length?cur.list:null;
          if(!audioItems && count>0){audioItems=Array.from({length:count},function(_,i){return {s:{number:cur.n},no:i+1};});}
          if(!audioItems || audioItems.length!==count || !audioItems.every(function(a,i){return a&&a.s&&Number(a.s.number)===Number(cur.n)&&Number(a.no)===i+1;})) throw new Error('আয়াতের তালিকা যাচাই করা যায়নি; কোনো ফাইল মুছিনি');
          var fullAudioPackage=packageMeta()['audio|'+rec];
          var keepForFullPackage=!!(fullAudioPackage && fullAudioPackage.status==='complete');
          if(!keepForFullPackage){
            for(let i=0;i<audioItems.length;i++) await del(keyFor(rec,audioItems[i].s.number,audioItems[i].no));
          }
          delete m[k];
          if(!saveMeta(m)) throw new Error('ডাউনলোডের তথ্য সংরক্ষণ করা যায়নি');
          if(typeof showToast==='function') showToast('ডাউনলোড মুছে ফেলা হয়েছে');
        }catch(deleteError){ if(typeof showToast==='function') showToast('ডাউনলোড সম্পূর্ণ মুছতে পারেনি: '+deleteError.message); }
        refreshDlBar();
      });
      return;
    }
    if(!navigator.onLine){ if(typeof showToast==='function') showToast('ডাউনলোডের জন্য ইন্টারনেট লাগবে'); return; }
    downloading=true; refreshDlBar();
    try{
      var list=cur.list||[];
      var expectedCount=Number(cur.count||0);
      if(!expectedCount && window.surahs){var surahMeta=window.surahs.find(function(x){return Number(x.number)===Number(cur.n);});expectedCount=surahMeta?Number(surahMeta.numberOfAyahs||0):0;}
      if(!Array.isArray(list) || !expectedCount || list.length!==expectedCount || !list.every(function(a,i){return a&&a.s&&Number(a.s.number)===Number(cur.n)&&Number(a.no)===i+1;})) throw new Error('সূরার সম্পূর্ণ আয়াতের তালিকা পাওয়া যায়নি; ডাউনলোড শুরু করা হয়নি');
      var done=0, failed=0;
      for (let i=0;i<list.length;i++){
        var a=list[i]; var key=keyFor(rec,a.s.number,a.no);
        try{
          var ex=await get(key);
          if(!validAudioBlob(ex)){
            if(ex) await del(key);
            var r=await fetch(urlFor(rec,a.s.number,a.no));
            if(!r.ok) throw new Error('HTTP '+r.status);
            var freshBlob=await r.blob();
            if(!validAudioBlob(freshBlob)) throw new Error('খালি বা অবৈধ অডিও ফাইল');
            await put(key,freshBlob);
          }
          done++;
        }
        catch(e){ failed++; }
        if(btn) btn.textContent='{{hourglass_top}} '+Math.round((i+1)/list.length*100)+'% ('+(window.toBn?toBn(i+1):i+1)+'/'+(window.toBn?toBn(list.length):list.length)+')';
        if((i%5)===4) await new Promise(function(r){setTimeout(r,30)});
      }
      var mm=meta();
      if(failed===0 && done===list.length){mm[k]={count:done, at:new Date().toISOString(), reciter:rec, name:cur.name};if(!saveMeta(mm)) throw new Error('ডাউনলোডের তথ্য সংরক্ষণ করা যায়নি');}
      else {delete mm[k];saveMeta(mm);}
      if(typeof showToast==='function') showToast(failed?('ডাউনলোড অসম্পূর্ণ — '+done+'টি হয়েছে, '+failed+'টি হয়নি। আবার চেষ্টা করো।'):'{{check_circle:f}} ডাউনলোড শেষ! এখন অফলাইনে চলবে');
      if(sub) sub.textContent = failed ? ('অসম্পূর্ণ — '+done+'/'+list.length) : 'ডাউনলোড করা ✓';
      if(btn){ 
        if(!failed){ btn.innerHTML = '<span class="ms" aria-hidden="true" data-nosnippet>check_circle</span> ডাউনলোড করা'; btn.style.background = '#16a34a'; btn.style.color = '#fff'; btn.classList.add('done'); }
        else { btn.textContent = '{{download}} আবার চেষ্টা'; }
        btn.disabled = false; 
      }
      if(typeof window.qxDownloadFix !== 'undefined' && !failed){
        var card2 = document.querySelector('.dl-card, #dlBar, .download-card');
        window.qxDownloadFix.showDone(card2);
      }
    }catch(e){ 
      var isWeak = !navigator.onLine || /Network|Failed to fetch|TypeError|Abort/.test(String(e.message||e));
      if(typeof showToast==='function') showToast(isWeak ? 'কানেকশন দুর্বল, আবার চেষ্টা করুন' : 'ডাউনলোড হয়নি, আবার চেষ্টা করো');
      if(sub) sub.textContent = isWeak ? 'কানেকশন দুর্বল, আবার চেষ্টা করুন' : 'ডাউনলোড হয়নি';
      if(btn){ btn.textContent = isWeak ? 'আবার চেষ্টা করুন' : '{{download}} ডাউনলোড'; btn.disabled = false; }
    }
    downloading=false; refreshDlBar();
  }
  document.getElementById('dlBtn').onclick=downloadCurrent;
  document.getElementById('dlManageBtn').onclick=function(){ if(window.openGridPopup) window.openGridPopup('downloads'); };
  var dlBarTmr = null;
  function startDlBarTimer(){ if(dlBarTmr) return; dlBarTmr = setInterval(refreshDlBar, 800); }
  function stopDlBarTimer(){ if(dlBarTmr){ clearInterval(dlBarTmr); dlBarTmr=null; } }
  startDlBarTimer();
  document.addEventListener('click', function(){ setTimeout(refreshDlBar, 400); });
  document.addEventListener('visibilitychange', function(){ if(document.hidden){ stopDlBarTimer(); }else{ refreshDlBar(); startDlBarTimer(); } });
  window.addEventListener('pagehide', function(){ stopDlBarTimer(); });
  window.qxDlBarTimer = { start: startDlBarTimer, stop: stopDlBarTimer };

  // --- Playback: use the IndexedDB Blob directly when it is available offline ---
  var origPlay = window.playAyahAtIndex;
  var offlineAudioObjectUrl = null;
  window.playAyahAtIndex = async function(idx){
    try{
      // currentPlaylist and audioObj are top-level lexical bindings, not window properties.
      var list = (typeof currentPlaylist !== 'undefined' && currentPlaylist.length)
        ? currentPlaylist
        : (window._activeAyahList || []);
      var item = list[idx];
      if(item){
        var rec = reciterNow();
        var blob = await get(keyFor(rec, item.s.number, item.no));
        if(validAudioBlob(blob)){
          if(offlineAudioObjectUrl) URL.revokeObjectURL(offlineAudioObjectUrl);
          offlineAudioObjectUrl = URL.createObjectURL(blob);
          currentPlayIdx = idx;
          if(typeof window.qxActivateAyahMediaSession === 'function') window.qxActivateAyahMediaSession();
          audioObj.src = offlineAudioObjectUrl;
          audioObj.playbackRate = 1;
          audioTitle.textContent = item.s.englishName + ' · আয়াত ' + toBn(item.no);
          audioReciterLabel.textContent = reciterName(rec) + ' · অফলাইন';
          qxAudioBarShow();
          highlightPlayingCard(item.s.number, item.no);
          await audioObj.play();
          audioPlayPause.textContent = '{{pause}}';
  try{ qxPreloadNextAyah(); }catch(e){}
          return;
        }
      }
    }catch(e){
      // If the offline blob is missing or cannot be played, use the normal online player.
    }
    if(offlineAudioObjectUrl){ URL.revokeObjectURL(offlineAudioObjectUrl); offlineAudioObjectUrl=null; }
    return origPlay(idx);
  };
  try{ playAyahAtIndex = window.playAyahAtIndex; }catch(e){}

  var packageJob = null;
  var CONTENT_DB = 'quranix-content';
  var CONTENT_STORE = 'chapters';
  var openContentDbs = new Set();
  function closeContentDb(d){
    if(!d) return;
    openContentDbs.delete(d);
    try{ d.close(); }catch(e){}
  }
  window.qxCloseOfflineContentConnections = function(){
    openContentDbs.forEach(function(d){ try{ d.close(); }catch(e){} });
    openContentDbs.clear();
  };
  window.qxCancelActivePackageJob = function(){
    if(!packageJob || packageJob.finished) return;
    packageJob.cancelled = true;
    if(packageJob.controller){ try{ packageJob.controller.abort(); }catch(e){} }
  };
  function contentDb(){
    return new Promise(function(resolve,reject){
      var req=indexedDB.open(CONTENT_DB,1);
      req.onupgradeneeded=function(){ if(!req.result.objectStoreNames.contains(CONTENT_STORE)) req.result.createObjectStore(CONTENT_STORE); };
      req.onsuccess=function(){
        openContentDbs.add(req.result);
        req.result.onversionchange=function(){ closeContentDb(req.result); };
        resolve(req.result);
      };
      req.onerror=function(){ reject(req.error); };
    });
  }
  async function contentPut(key,value){
    var d=await contentDb();
    return new Promise(function(resolve,reject){
      try{
        var tx=d.transaction(CONTENT_STORE,'readwrite');
        tx.oncomplete=function(){closeContentDb(d);resolve();};
        tx.onerror=function(){var error=tx.error||new Error('Content IndexedDB write failed');closeContentDb(d);reject(error);};
        tx.onabort=function(){var error=tx.error||new Error('Content IndexedDB write transaction aborted');closeContentDb(d);reject(error);};
        tx.objectStore(CONTENT_STORE).put(value,key);
      }catch(error){closeContentDb(d);reject(error);}
    });
  }
  async function contentGet(key){
    var d=await contentDb();
    return new Promise(function(resolve,reject){
      try{
        var tx=d.transaction(CONTENT_STORE,'readonly'), q=tx.objectStore(CONTENT_STORE).get(key), value=null;
        q.onsuccess=function(){value=q.result||null;};
        q.onerror=function(){var error=q.error||new Error('Content IndexedDB read failed');closeContentDb(d);reject(error);};
        tx.oncomplete=function(){closeContentDb(d);resolve(value);};
        tx.onerror=function(){var error=tx.error||new Error('Content IndexedDB read transaction failed');closeContentDb(d);reject(error);};
        tx.onabort=function(){var error=tx.error||new Error('Content IndexedDB read transaction aborted');closeContentDb(d);reject(error);};
      }catch(error){closeContentDb(d);reject(error);}
    });
  }
  async function contentDel(key){
    var d=await contentDb();
    return new Promise(function(resolve,reject){
      try{
        var tx=d.transaction(CONTENT_STORE,'readwrite');
        tx.oncomplete=function(){closeContentDb(d);resolve();};
        tx.onerror=function(){var error=tx.error||new Error('Content IndexedDB delete failed');closeContentDb(d);reject(error);};
        tx.onabort=function(){var error=tx.error||new Error('Content IndexedDB delete transaction aborted');closeContentDb(d);reject(error);};
        tx.objectStore(CONTENT_STORE).delete(key);
      }catch(error){closeContentDb(d);reject(error);}
    });
  }
  function packageMeta(){ try{ var value=JSON.parse(localStorage.getItem('quranix_content_packages')||'{}'); return value&&typeof value==='object'&&!Array.isArray(value)?value:{}; }catch(e){return {};} }
  function qxDlEscapeHtml(value){
    return String(value==null?'':value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }
  function savePackageMeta(m){ try{ localStorage.setItem('quranix_content_packages',JSON.stringify(m)); return true; }catch(e){ console.warn('[QX] Package metadata could not be saved',e); return false; } }
  function editionLabel(){
    const sel = document.getElementById('transSel');
    if(!sel) return currentEdition;
    var opt=sel.options[sel.selectedIndex]; return opt ? opt.textContent.trim() : currentEdition;
  }
  function tafsirLabel(id){ var item=(typeof TAFSIRS!=='undefined'?TAFSIRS:[]).find(function(x){return Number(x[0])===Number(id);}); return item?item[1]:'তাফসির '+id; }
  function packageKey(type,id){ return type+'|'+String(id); }
  // Hadith corpus source: KafelaNetwork's public six-collection JSON repository.
  // Keep source attribution visible; this community dataset is not an official publisher API.
  var HADITH_CORPUS=[
    {id:'Bukhari',name:'সহিহ আল-বুখারি',chapters:98,local:'bukhari',folder:'Bukhari'},
    {id:'Muslim',name:'সহিহ মুসলিম',chapters:57,local:'muslim',folder:'Muslim'},
    {id:'AbuDaud',name:'সুনান আবু দাউদ',chapters:43,local:'abudawud',folder:'AbuDaud'},
    {id:'At-tirmizi',name:'জামে আত-তিরমিজি',chapters:49,local:'tirmidhi',folder:'At-tirmizi'},
    {id:'Al-Nasai',name:'সুনান আন-নাসাঈ',chapters:52,local:'nasai',folder:'Al-Nasai'},
    {id:'Ibne-Mazah',name:'সুনান ইবনে মাজাহ',chapters:38,local:'ibnmajah',folder:'Ibne-Mazah'}
  ];
  /* হাদিসের ডেটা এখন অ্যাপের নিজের data/hadith/<গ্রন্থ>/ ফোল্ডার থেকে নামে (CDN আর লাগে না)। */
  /* NOTE: CDN ref কমিট হ্যাশে পিন করা আছে, তাই রিপো বদলালেও অ্যাপ ভাঙবে না। হ্যাশ বদলাতে চাইলে এখানেই বদলান। */
var HADITH_CDN_REF='e7bdd85';
var HADITH_CDN='https://cdn.jsdelivr.net/gh/kafelanetwork/hadith-api@'+HADITH_CDN_REF+'/';
  function normalizeHadithRows(payload){
    var rows=Array.isArray(payload)?payload:(payload&&Array.isArray(payload.hadiths)?payload.hadiths:(payload&&Array.isArray(payload.data)?payload.data:(payload&&Array.isArray(payload.items)?payload.items:(payload&&Array.isArray(payload.hadith)?payload.hadith:null))));
    if(!rows && payload && payload.hadith) rows=[payload];
    if(!rows && payload && typeof payload==='object'){
      rows=Object.keys(payload).map(function(k){return payload[k];}).filter(function(v){return v&&typeof v==='object'&&(v.hadith||v.hadith_id||v.id);});
    }
    if(!Array.isArray(rows)) return [];
    return rows.map(function(item){var h=item&&item.hadith?item.hadith:item;return h&&typeof h==='object'?h:null;}).filter(function(h){
      var bn=h&&(h.bn||h.text||h.translation), ar=h&&(h.ar||h.arabic);
      return h && (h.hadith_id!==undefined || h.id!==undefined) && String(bn||'').trim() && String(ar||'').trim();
    });
  }
  function hadithChapterUrl(collection,chapter){return HADITH_CDN+collection.folder+'/Chapter/'+chapter+'.json';}
  function hadithChapterKey(collectionId,chapter){return 'hadith|'+collectionId+'|'+chapter;}
  function hadithMetaKey(collectionId){return 'hadith-meta|'+collectionId;}
  function hadithMetaIndex(collection,chapter){return collection.id==='Ibne-Mazah'?String(chapter-1):String(chapter);}
  function hadithRangeCount(range){
    if(!range)return 0;
    var normalized=String(range).replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d);}).replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d);});
    var nums=normalized.match(/\d+/g);
    return nums&&nums.length>=2?Math.max(0,Number(nums[1])-Number(nums[0])+1):0;
  }
  function allSurahList(){
    if(window.surahs && window.surahs.length) return Promise.resolve(window.surahs);
    return loadSurahList();
  }
  function jobPauseWait(job){
    return new Promise(function(resolve,reject){
      function check(){ if(job.cancelled){reject(new Error('cancelled'));return;} if(!job.paused){resolve();return;} setTimeout(check,250); }
      check();
    });
  }
  function updatePackageProgress(job){
    const pct = job.total ? Math.min(100,Math.round(job.done/job.total*100)) : 0;
    const p = document.getElementById('qxPackageProgress');
    const t = document.getElementById('qxPackageStatus');
    const label = document.getElementById('qxPackagePct');
    const bar = document.getElementById('qxPackageProgressBar');
    const action = document.getElementById('qxPackageAction');
    if(p) p.value=pct;
    if(label) label.textContent=pct+'%';
    if(bar) bar.style.width=pct+'%';
    if(t) t.textContent=job.finished && pct===100 ? 'ডাউনলোড করা ✓' : (job.message+' · '+job.done+'/'+job.total);
    if(action) action.textContent=job.paused?'আবার চালু':'বিরতি';
  }
  async function loadSurahAyahsForEdition(edition, surahNo){
    if(LOCAL && edition === 'bn.bengali'){
      var localMeta = LOCAL.meta[surahNo-1];
      if(!localMeta || !LOCAL.ar[surahNo-1] || !LOCAL.bn[surahNo-1]) throw new Error('স্থানীয় অনুবাদ পাওয়া যায়নি: সূরা '+surahNo);
      return LOCAL.ar[surahNo-1].map(function(ar,i){
        return {no:i+1,ar:ar,bn:LOCAL.bn[surahNo-1][i]||''};
      });
    }
    if(edition === 'bn.zakaria'){
      var zakaria = await getZakariaSurahTranslation(surahNo);
      if(LOCAL && LOCAL.meta[surahNo-1]){
        return LOCAL.ar[surahNo-1].map(function(ar,i){return {no:i+1,ar:ar,bn:zakaria[i]||''};});
      }
      var arabicData = await getJSON('/surah/'+surahNo+'/quran-uthmani');
      return arabicData.ayahs.map(function(a,i){return {no:a.numberInSurah,ar:a.text,bn:zakaria[i]||''};});
    }
    var data = await getJSON('/surah/'+surahNo+'/editions/quran-uthmani,'+edition);
    if(!Array.isArray(data) || !data[0] || !data[1] || !Array.isArray(data[0].ayahs) || !Array.isArray(data[1].ayahs)){
      throw new Error('অনুবাদের ডেটা অসম্পূর্ণ: সূরা '+surahNo);
    }
    return data[0].ayahs.map(function(a,i){return {no:a.numberInSurah,ar:a.text,bn:data[1].ayahs[i]?data[1].ayahs[i].text:''};});
  }

  async function runPackage(type,id,label){
    if(packageJob && !packageJob.finished){ showToast('আগের ডাউনলোডটি আগে শেষ বা বাতিল করো'); return; }

    // প্রস্তুতির সময়কে ডাউনলোড শুরু হয়েছে বলে দেখানো হবে না।
    var _immediateStatus = document.getElementById('qxPackageStatus');
    var _immediatePct = document.getElementById('qxPackagePct');
    if(_immediateStatus) _immediateStatus.textContent = 'প্রস্তুতি চলছে...';
    if(_immediatePct) _immediatePct.textContent = '0%';
    var _dlBar = document.getElementById('qxPackageProgressBar');
    if(_dlBar) _dlBar.style.width = '0%';
    if(!navigator.onLine){ 
      showToast('কানেকশন দুর্বল, আবার চেষ্টা করুন'); 
      if(_immediateStatus) _immediateStatus.textContent = 'কানেকশন দুর্বল, আবার চেষ্টা করুন';
      return; 
    }
    if(type==='audio'){
      var _ok = await window.qxConfirmAsync('সম্পূর্ণ কুরআনের ৬,২৩৬টি অডিও ফাইল ডাউনলোড হবে। এতে অনেক স্টোরেজ ও ডেটা লাগতে পারে। চালিয়ে যাবে?');
      if(!_ok){ if(_immediateStatus) _immediateStatus.textContent = 'ডাউনলোড শুরু করা হয়নি'; return; }
    }
    if(navigator.storage && navigator.storage.estimate){
      try{
        var estimate=await navigator.storage.estimate();
        if(estimate.quota && estimate.usage/estimate.quota>.95){
          showToast('ডিভাইসের স্টোরেজ প্রায় পূর্ণ। আগে জায়গা খালি করো।');
          if(_immediateStatus) _immediateStatus.textContent = 'স্টোরেজ প্রায় পূর্ণ';
          return;
        }
      }catch(e){}
    }
    if(navigator.storage && navigator.storage.persist){
      try{ await navigator.storage.persist(); }catch(e){}
    }
    var surahList;
    try{ surahList=await allSurahList(); }catch(e){
      showToast('সূরার তালিকা পাওয়া যায়নি: '+e.message);
      if(_immediateStatus) _immediateStatus.textContent = 'সূরার তালিকা পাওয়া যায়নি';
      return;
    }
    if(!surahList || surahList.length!==114){
      showToast('পূর্ণ ১১৪ সূরার তালিকা যাচাই করা যায়নি');
      if(_immediateStatus) _immediateStatus.textContent = 'সূরার তালিকা যাচাই করা যায়নি';
      return;
    }
    var totalAyahs=surahList.reduce(function(sum,item){return sum+Number(item.numberOfAyahs||0);},0);
    if(totalAyahs!==6236){
      showToast('আয়াতের মোট সংখ্যা যাচাইয়ে সমস্যা হয়েছে ('+totalAyahs+')');
      if(_immediateStatus) _immediateStatus.textContent = 'আয়াতের সংখ্যা যাচাই করা যায়নি';
      return;
    }

    var job={type:type,id:String(id),label:label,done:0,bytes:0,total:type==='audio'?totalAyahs:(type==='hadith'?(HADITH_CORPUS.find(function(c){return c.id===String(id);})||{chapters:0}).chapters:114),paused:false,cancelled:false,finished:false,message:'প্রস্তুতি চলছে',controller:null};
    packageJob=job;
    if(typeof window.qxDownloadFix !== 'undefined'){
      var card = document.querySelector('.dl-card, .download-card, #qxPackageStatus');
      window.qxDownloadFix.showDownloading(card ? card.closest('.dl-item') : null, 0);
    }
    renderDownloadsPopup().then(function(){updatePackageProgress(job);});
    var metaMap=packageMeta(), key=packageKey(type,id);
    var previous=metaMap[key]||{};
    metaMap[key]={type:type,id:String(id),label:label,status:'downloading',done:0,bytes:previous.bytes||0,total:job.total,updated:new Date().toISOString()};
    if(!savePackageMeta(metaMap)){
      packageJob=null;
      showToast('ডাউনলোডের অবস্থা সংরক্ষণ করা যায়নি; স্টোরেজ খালি করে আবার চেষ্টা করুন');
      if(_immediateStatus) _immediateStatus.textContent='ডাউনলোড শুরু করা যায়নি: স্টোরেজ সমস্যা';
      renderDownloadsPopup();
      return;
    }
    try{
      if(type==='translation'){
        for (let sn=1;sn<=114;sn++){
          await jobPauseWait(job);
          var storeKey='translation|'+id+'|'+sn;
          var existing=await contentGet(storeKey);
          var expected=Number(surahList[sn-1].numberOfAyahs||0);
          var validChapter=Array.isArray(existing) && existing.length===expected && existing.every(function(a,i){return Number(a.no)===i+1 && String(a.ar||'').trim() && String(a.bn||'').trim();});
          if(!validChapter){
            var chapter=await loadSurahAyahsForEdition(String(id),sn);
            if(!chapter || chapter.length!==expected) throw new Error('অনুবাদের আয়াতসংখ্যা মেলেনি: সূরা '+sn);
            existing=chapter.map(function(a){return {no:Number(a.no),ar:String(a.ar||''),bn:String(a.bn||'')};});
            if(!existing.every(function(a,i){return a.no===i+1 && a.ar.trim() && a.bn.trim();})) throw new Error('অনুবাদের কিছু আয়াতের আরবি বা অনুবাদ খালি: সূরা '+sn);
            await contentPut(storeKey,existing);
          }
          job.done=sn;
          job.bytes+=new Blob([JSON.stringify(existing)]).size;
          job.message='অনুবাদ ডাউনলোড হচ্ছে'; updatePackageProgress(job);
          metaMap=packageMeta(); metaMap[key].done=job.done; metaMap[key].bytes=job.bytes; metaMap[key].updated=new Date().toISOString(); savePackageMeta(metaMap);
        }
      } else if(type==='tafsir'){
        var tafsirSlug=getTafsirSlug(id);
        if(!tafsirSlug) throw new Error('নির্বাচিত তাফসিরের ডেটাসেট পাওয়া যায়নি');
        for (let ts=1;ts<=114;ts++){
          await jobPauseWait(job);
          var tafKey='tafsir|'+id+'|'+ts;
          var tafData=await contentGet(tafKey);
          var tafExpected=Number(surahList[ts-1].numberOfAyahs||0);
          function validTafsirRows(rows){
            if(!Array.isArray(rows) || !rows.length) return false;
            var seen={};
            return rows.every(function(row){
              var n=Number(row&&row.verse_number);
              if(!row || !Number.isInteger(n) || n<1 || n>tafExpected || !String(row.text||'').trim() || seen[n]) return false;
              seen[n]=true; return true;
            });
          }
          if(!validTafsirRows(tafData)){
            job.controller=new AbortController();
            /* একই আয়াত নম্বরে একাধিক সারি থাকলে জোড়া লাগানো হয়, সূরার আয়াতসংখ্যার বাইরের নম্বর বাদ যায়।
               প্রথম উৎসে ব্যবহারযোগ্য ডেটা না পেলে দ্বিতীয় উৎস (main) চেষ্টা করা হয়। */
            var tafsirFromUrl=async function(base){
              var response=await fetch(base+tafsirSlug+'/'+ts+'.json',{signal:job.controller.signal});
              if(!response.ok) return {status:response.status,rows:[]};
              var payload=await response.json();
              var sourceRows=Array.isArray(payload)?payload:(payload&&Array.isArray(payload.ayahs)?payload.ayahs:null);
              if(!sourceRows) return {status:200,rows:[],badShape:true};
              var byNo={};
              sourceRows.forEach(function(row,index){
                var n=Number(row&&(row.ayah||row.verse_number)||(Array.isArray(payload)?index+1:0)), t=String(row&&row.text||'').trim();
                if(!Number.isInteger(n) || n<1 || n>tafExpected || !t) return;
                if(!byNo[n]) byNo[n]=[];
                if(byNo[n].indexOf(t)<0) byNo[n].push(t);
              });
              var rows=Object.keys(byNo).map(Number).sort(function(x,y){return x-y;}).map(function(n){return {verse_number:n,verse_key:ts+':'+n,text:byNo[n].join('\n\n')};});
              return {status:200,rows:rows,validShape:rows.length>0};
            };
            var tafResult={status:0,rows:[]};
            var tafSources=[TAFSIR_CDN,TAFSIR_CDN_MAIN,TAFSIR_RAW_CDN];
            for(var ti=0;ti<tafSources.length;ti++){
              try{
                tafResult=await tafsirFromUrl(tafSources[ti]);
                if(tafResult.rows.length) break;
              }catch(fetchError){
                if(job.cancelled || (fetchError && fetchError.name==='AbortError')) throw fetchError;
                tafResult={status:0,rows:[],networkError:fetchError};
              }
            }
            if(!tafResult.validShape && !tafResult.rows.length){
              if(tafResult.status && tafResult.status!==200) throw new Error('তাফসির API HTTP '+toBn(tafResult.status)+' (সূরা '+toBn(ts)+')');
              if(tafResult.badShape) throw new Error('তাফসিরের ডেটা কাঠামো সঠিক নয়: সূরা '+toBn(ts));
              if(tafResult.networkError) throw new Error('তাফসির ডেটা উৎসে সংযোগ করা যায়নি: সূরা '+toBn(ts));
              throw new Error('সূরা '+toBn(ts)+'-এর তাফসির ডেটা উৎসে পাওয়া যায়নি');
            }
            tafData=tafResult.rows;
            await contentPut(tafKey,tafData);
          }
          job.done=ts; job.bytes+=new Blob([JSON.stringify(tafData)]).size; job.message='তাফসির ডাউনলোড হচ্ছে'; updatePackageProgress(job);
          metaMap=packageMeta(); metaMap[key].done=job.done; metaMap[key].bytes=job.bytes; metaMap[key].updated=new Date().toISOString(); savePackageMeta(metaMap);
        }
      } else if(type==='audio'){
        var rec=String(id);
        for (let si=0;si<surahList.length;si++){
          var surah=surahList[si];
          for (let ai=1;ai<=Number(surah.numberOfAyahs);ai++){
            await jobPauseWait(job);
            var audioKey=keyFor(rec,surah.number,ai);
            var blob=await get(audioKey);
            if(!validAudioBlob(blob)){
              if(blob) await del(audioKey);
              job.controller=new AbortController();
              var audioResponse=await fetch(urlFor(rec,surah.number,ai),{signal:job.controller.signal});
              if(!audioResponse.ok) throw new Error('অডিও ফাইল পাওয়া যায়নি: '+surah.number+':'+ai+' (HTTP '+audioResponse.status+')');
              blob=await audioResponse.blob();
              if(!validAudioBlob(blob)) throw new Error('খালি বা অবৈধ অডিও ফাইল: '+surah.number+':'+ai);
              await put(audioKey,blob);
            }
            job.done++; job.bytes+=blob.size||0; job.message='অডিও ডাউনলোড হচ্ছে';
            if(job.done%5===0 || job.done===job.total) updatePackageProgress(job);
            if(job.done%20===0){ metaMap=packageMeta(); metaMap[key].done=job.done; metaMap[key].bytes=job.bytes; metaMap[key].updated=new Date().toISOString(); savePackageMeta(metaMap); }
          }
        }
      } else if(type==='hadith'){
        var collection=HADITH_CORPUS.find(function(c){return c.id===String(id);});
        if(!collection) throw new Error('হাদিসের সংগ্রহটি চেনা যায়নি');
        var localBook=(window.HADITH_LOCAL_BOOKS||[]).find(function(b){return b.id===collection.local;});
        if(!localBook || typeof window.parseLocalHadithText!=='function') throw new Error('হাদিসের লোকাল ডেটা প্রস্তুত নয়');
        var localDir='data/hadith/'+localBook.id+'/';
        var chapterList=[];
        try{
          var clRes=await fetch(localDir+'chapters.json');
          if(clRes.ok && typeof window.normalizeLocalHadithChapters==='function'){
            chapterList=window.normalizeLocalHadithChapters(localBook.id,await clRes.json());
          }
        }catch(e){}
        try{
          var mRes=await fetch(localDir+'meta.json');
          if(mRes.ok && typeof window.normalizeLocalHadithChapters==='function'){
            var mJson=await mRes.json();
            var metaChapters=window.normalizeLocalHadithChapters(localBook.id,mJson&&mJson.chapters);
            if(metaChapters.length>chapterList.length) chapterList=metaChapters;
          }
        }catch(e){}
        // Always download the full configured chapter range; metadata files can be incomplete.
        var chapterIds=[];
        for(var ci=0;ci<localBook.chapters;ci++) chapterIds.push(localBook.start+ci);
        job.total=chapterIds.length;
        if(chapterList.length) await contentPut('hadith-local-chapters|'+localBook.id,chapterList);
        var missingChapters=[];
        for (let hi=0;hi<chapterIds.length;hi++){
          await jobPauseWait(job);
          var cid=chapterIds[hi], lKey='hadith-local|'+localBook.id+'|'+cid;
          var lRows=await contentGet(lKey);
          if(!(Array.isArray(lRows) && lRows.length)){
            lRows=null;
            for (let attempt=0; attempt<3 && !lRows; attempt++){
              job.controller=new AbortController();
              try{
                var lRes=await fetch(localDir+'chapter-'+cid+'.js',{signal:job.controller.signal});
                if(lRes.status===404) break;
                if(!lRes.ok) throw new Error('HTTP '+lRes.status);
                var parsedRows=window.parseLocalHadithText(await lRes.text());
                if(parsedRows.length) lRows=parsedRows;
              }catch(fe){
                if(job.cancelled || fe.name==='AbortError') throw fe;
                await new Promise(function(r){setTimeout(r,500*(attempt+1));});
              }
            }
            if(lRows) await contentPut(lKey,lRows); else missingChapters.push(cid);
          }
          job.done=hi+1; if(lRows) job.bytes+=new Blob([JSON.stringify(lRows)]).size;
          job.message=collection.name+' ডাউনলোড হচ্ছে'; updatePackageProgress(job);
          metaMap=packageMeta(); if(metaMap[key]){ metaMap[key].done=job.done; metaMap[key].bytes=job.bytes; metaMap[key].updated=new Date().toISOString(); savePackageMeta(metaMap); }
        }
        if(missingChapters.length) throw new Error(collection.name+' · অধ্যায় '+missingChapters.slice(0,8).join(', ')+(missingChapters.length>8?' ইত্যাদি':'')+'-এর ফাইল পাওয়া যায়নি');
      } else {
        throw new Error('অজানা প্যাকেজের ধরন');
      }
      if(job.cancelled) throw new Error('cancelled');
      metaMap=packageMeta(); metaMap[key]={type:type,id:String(id),label:label,status:'complete',src:(type==='hadith'?'local':undefined),done:job.total,bytes:job.bytes,total:job.total,updated:new Date().toISOString()};
      if(!savePackageMeta(metaMap)) throw new Error('ডাউনলোড সম্পন্ন হলেও অবস্থা সংরক্ষণ করা যায়নি; আবার চেষ্টা করুন');
      job.finished=true; job.message='ডাউনলোড করা ✓'; job.done=job.total; updatePackageProgress(job);
      // Green tick UI
      try{
        var doneBar = document.getElementById('qxPackageProgressBar');
        if(doneBar){ doneBar.style.background = '#16a34a'; doneBar.style.width = '100%'; }
        var doneStatus = document.getElementById('qxPackageStatus');
        if(doneStatus){ doneStatus.textContent = 'ডাউনলোড করা ✓'; doneStatus.style.color = '#16a34a'; }
      }catch(e){}
      showToast(label+' সম্পূর্ণ ডাউনলোড হয়েছে');
    }catch(error){
      job.finished=true;
      var cancelled=job.cancelled || error.name==='AbortError' || error.message==='cancelled';
      var isWeak = !navigator.onLine || /Network|Failed to fetch|TypeError|fetch|HTTP/.test(String(error.message||error)) || error.message.indexOf('HTTP')>=0;
      var weakMsg = 'কানেকশন দুর্বল, আবার চেষ্টা করুন';
      job.message=cancelled?'ডাউনলোড বাতিল':(isWeak?weakMsg:'ডাউনলোডে সমস্যা: '+error.message);
      updatePackageProgress(job);
      var failedStatus=document.getElementById('qxPackageStatus');
      if(failedStatus && isWeak) failedStatus.textContent=weakMsg;
      metaMap=packageMeta();
      if(metaMap[key]){metaMap[key].status=cancelled?'paused':'incomplete';metaMap[key].done=job.done;metaMap[key].bytes=job.bytes;metaMap[key].updated=new Date().toISOString();savePackageMeta(metaMap);}
      showToast(cancelled?'ডাউনলোড থামানো হয়েছে':(isWeak?weakMsg:'ডাউনলোড সম্পূর্ণ হয়নি: '+error.message));
      // Keep resume info - don't delete, so next try resumes from where it stopped
      console.log('[QX] Download paused at '+job.done+'/'+job.total+' for resume');
    }
    packageJob=null;
    renderDownloadsPopup();
  }

  async function deletePackage(type,id){
    var key=packageKey(type,id), m=packageMeta();
    if(!m[key]) return;
    var _ok = await window.qxConfirmAsync('“'+(m[key].label||'প্যাকেজ')+'” ডাউনলোড মুছে ফেলবে?'); if(!_ok) return;
    try{
      if(type==='translation' || type==='tafsir'){
        for (let n=1;n<=114;n++) await contentDel((type==='translation'?'translation':'tafsir')+'|'+id+'|'+n);
      } else if(type==='hadith'){
        var hc=HADITH_CORPUS.find(function(c){return c.id===String(id);});
        if(hc){
          for (let hn=1;hn<=hc.chapters;hn++) await contentDel(hadithChapterKey(hc.id,hn));
          await contentDel(hadithMetaKey(hc.id));
          var lb=(window.HADITH_LOCAL_BOOKS||[]).find(function(b){return b.id===hc.local;});
          if(lb){
            // Cached chapter index may be incomplete; delete the full configured range.
            for(var di=0;di<lb.chapters;di++){
              await contentDel('hadith-local|'+lb.id+'|'+(lb.start+di));
            }
            await contentDel('hadith-local-chapters|'+lb.id);
          }
        } else { throw new Error('হাদিসের কিতাব শনাক্ত করা যায়নি'); }
      } else if(type==='audio'){
        var list=await allSurahList();
        if(!Array.isArray(list) || list.length!==114) throw new Error('সূরার তালিকা যাচাই করা যায়নি');
        var audioMeta=meta();
        // Keep any audio files that are also part of a separately downloaded single-surah package.
        for (let si=0;si<list.length;si++){
          var singleKey=list[si].number+'|'+id;
          var singleInfo=audioMeta[singleKey];
          var singleComplete=!!(singleInfo && Number(singleInfo.count)===Number(list[si].numberOfAyahs));
          if(singleComplete) continue;
          for (let ai=1;ai<=Number(list[si].numberOfAyahs);ai++) await del(keyFor(String(id),list[si].number,ai));
        }
      } else { throw new Error('অজানা প্যাকেজের ধরন'); }
      delete m[key];
      if(!savePackageMeta(m)) throw new Error('ডাউনলোডের তথ্য সংরক্ষণ করা যায়নি');
      showToast('প্যাকেজ মুছে ফেলা হয়েছে');
    }catch(deleteError){
      var latest=packageMeta();
      if(latest[key]){latest[key].status='incomplete';latest[key].updated=new Date().toISOString();savePackageMeta(latest);}
      showToast('প্যাকেজ সম্পূর্ণ মুছতে পারেনি: '+deleteError.message+'; বাকি ডেটা আবার মুছতে চেষ্টা করুন');
    }
    renderDownloadsPopup(); refreshDlBar();
  }
  async function getPackageStorage(){
    try{ if(navigator.storage&&navigator.storage.estimate){var e=await Promise.race([navigator.storage.estimate(), new Promise(function(resolve,reject){ setTimeout(reject,1500); })]);return {usage:e.usage||0,quota:e.quota||0};} }catch(e){}
    return {usage:0,quota:0};
  }
  function formatBytes(bytes){ if(!bytes) return '—'; var units=['B','KB','MB','GB']; var i=0; while(bytes>=1024&&i<3){bytes/=1024;i++;} return bytes.toFixed(i?1:0)+' '+units[i]; }
  // Task 09: hide download-list entries without deleting downloaded data.
  function qxHiddenDownloads(){
    try{ var v=JSON.parse(localStorage.getItem('qx_hidden_downloads')||'[]'); return Array.isArray(v)?v:[]; }catch(e){ return []; }
  }
  function qxSetHiddenDownloads(list){
    try{ localStorage.setItem('qx_hidden_downloads',JSON.stringify(list)); }catch(e){}
  }
  function qxHideDownloadRow(key){
    var hidden=qxHiddenDownloads(); if(hidden.indexOf(key)<0) hidden.push(key); qxSetHiddenDownloads(hidden);
    var old=document.getElementById('qxDownloadUndoToast'); if(old) old.remove();
    var toast=document.createElement('div'); toast.id='qxDownloadUndoToast'; toast.className='toast qx-download-undo-toast';
    toast.appendChild(document.createTextNode('ডাউনলোড আইটেম লুকানো হয়েছে'));
    var undo=document.createElement('button'); undo.type='button'; undo.textContent='Undo'; undo.setAttribute('aria-label','লুকানো আইটেম ফিরিয়ে আনুন');
    undo.onclick=function(){ qxSetHiddenDownloads(qxHiddenDownloads().filter(function(x){return x!==key;})); toast.remove(); renderDownloadsPopup('open'); };
    toast.appendChild(undo); document.body.appendChild(toast);
    setTimeout(function(){ if(toast.isConnected) toast.remove(); },3000);
    renderDownloadsPopup('open');
  }
  async function renderDownloadsPopup(opener){
    try{
      await renderDownloadsPopupInner(opener);
    }catch(err){
      console.error('Downloads popup error:', err);
      const box = document.getElementById('gridPopupBox'), overlay=document.getElementById('gridPopupOverlay');
      if(box && overlay && overlay.classList.contains('open')){
        box.innerHTML='<div class="pp-header"><h3>{{download}} ডাউনলোড</h3><button type="button" class="pp-close" aria-label="বন্ধ করুন">{{close}}</button></div><div id="qxDownloadsError" class="pp-mini" style="text-align:center;padding:20px 12px">ডাউনলোড তালিকা লোড হয়নি।</div>';
        const errorText=box.querySelector('#qxDownloadsError');
        if(errorText) errorText.textContent+=' ' + String(err && err.message || err || '');
      }
    }
  }
  async function renderDownloadsPopupInner(opener){
    const box = document.getElementById('gridPopupBox'), overlay=document.getElementById('gridPopupOverlay');
    if(!box||!overlay) return;
    if(opener!=='open' && !(overlay.classList.contains('open') && box.querySelector('#qxDlMarker'))){
      var pm=packageMeta(), cnt=Object.keys(pm).filter(function(k){return ['complete','incomplete','paused'].includes(pm[k].status);}).length;
      const gm = document.getElementById('gDlMini'); if(gm) gm.textContent=cnt+' প্যাকেজ {{chevron_right}}';
      return;
    }
    var qxFirstRender=!box.querySelector('#qxDlMarker');
    overlay.classList.add('open');
    if(!box.querySelector('#qxDlMarker')){
      box.innerHTML='<div class="pp-mini" style="text-align:center;padding:20px 12px">লোড হচ্ছে...</div>';
    }
    var selectedEdition=(typeof currentEdition!=='undefined'?currentEdition:'bn.bengali');
    var selectedTafsir=(typeof tafsirId!=='undefined'?tafsirId:164);
    var selectedReciter=reciterNow();
    var packages=packageMeta();
    var hiddenDownloads=qxHiddenDownloads();
    Object.keys(packages).forEach(function(k){
      if(packages[k].status==='downloading' && (!packageJob || packageJob.finished)) packages[k].status='incomplete';
    });
    savePackageMeta(packages);
    var html='<span id="qxDlMarker" hidden></span>'
      +'<div class="qx-file-toolbar"><div class="qx-file-path"><button type="button" id="qxDlBack" class="qx-file-back" aria-label="ফোল্ডার তালিকায় ফিরুন" title="ফোল্ডার তালিকায় ফিরুন"><span class="ms">arrow_back</span></button><span class="ms" aria-hidden="true">folder_open</span><b id="qxDlCrumb">সব ফাইল</b><small id="qxDlCount"></small></div>'
      +'</div>'
      +'<div id="qxDlFolders" class="qx-file-folders">'+'<div class="qx-file-storage" id="qxDlStorage"><div class="qx-file-storage-head"><b>স্টোরেজ ব্যবহার</b><small id="qxDlStorageText">হিসাব করা হচ্ছে…</small></div><div class="qx-file-storage-track" role="progressbar" aria-label="ব্রাউজার স্টোরেজ ব্যবহার" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span id="qxDlStorageBar"></span></div></div>'
      +'<button type="button" class="qx-file-folder" data-qx-folder="all"><span class="ms">folder</span><b>সব ফাইল</b><small>সব ডাউনলোড</small><span class="ms qx-file-chevron" aria-hidden="true">chevron_right</span></button>'
      +'<button type="button" class="qx-file-folder" data-qx-folder="translation"><span class="ms">translate</span><b>অনুবাদ</b><small>বাংলা ও English</small><span class="ms qx-file-chevron" aria-hidden="true">chevron_right</span></button>'
      +'<button type="button" class="qx-file-folder" data-qx-folder="tafsir"><span class="ms">menu_book</span><b>তাফসির</b><small>কুরআনের ব্যাখ্যা</small><span class="ms qx-file-chevron" aria-hidden="true">chevron_right</span></button>'
      +'<button type="button" class="qx-file-folder" data-qx-folder="audio"><span class="ms">headphones</span><b>অডিও</b><small>কারি ও সূরা</small><span class="ms qx-file-chevron" aria-hidden="true">chevron_right</span></button>'
      +'<button type="button" class="qx-file-folder" data-qx-folder="hadith"><span class="ms">library_books</span><b>হাদিস</b><small>হাদিসের কিতাব</small><span class="ms qx-file-chevron" aria-hidden="true">chevron_right</span></button></div>'
      +'<div id="qxDlFileList" class="qx-file-list">';
    var isDone=function(k){return packages[k]&&['complete','incomplete','paused'].includes(packages[k].status);};
    var card=function(btnId,title,note,btnText){return '<div class="dl-item" data-qx-category="translation" style="display:block"><div class="set-title" style="margin-bottom:6px"><span class="ms" data-nosnippet>{{folder_open}}</span><b>'+title+'</b></div><small style="display:block;margin:4px 0 8px">'+note+'</small><button class="pp-btn" id="'+btnId+'">{{download}} '+btnText+'</button></div>';};
    if(!isDone(packageKey('translation','bn.zakaria'))) html+=card('qxDownloadTranslation','অনুবাদ · ড. আবু বকর মুহাম্মাদ যাকারিয়া','সম্পূর্ণ ১১৪ সূরার বাংলা অনুবাদ','সম্পূর্ণ অনুবাদ ডাউনলোড');
    if(!isDone(packageKey('translation','en.pickthall'))) html+=card('qxDownloadEnglishOffline','English · Marmaduke Pickthall','ইংরেজি অনুবাদ সম্পূর্ণ ১১৪ সূরা ডাউনলোড করে অফলাইনে পড়ুন','ইংরেজি অনুবাদ ডাউনলোড');
    var pendingTafsir=TAFSIRS.filter(function(t){return !isDone(packageKey('tafsir',t[0]));});
    if(pendingTafsir.length){
      html+='<div class="dl-item" data-qx-category="tafsir" style="display:block"><div class="set-title" style="margin-bottom:6px"><span class="ms" data-nosnippet>{{menu_book}}</span><b>তাফসির</b></div><small style="display:block;margin:4px 0 8px">সম্পূর্ণ কুরআনের তাফসির অফলাইনে সংরক্ষণ করুন</small><div class="dl-grid cols-2">';
      pendingTafsir.forEach(function(t){html+='<button class="pp-btn" data-tafsir-dl="'+t[0]+'">{{download}} '+t[1]+'</button>';});
      html+='</div></div>';
    }
    var pendingAudio=RECITERS.filter(function(r){return !isDone(packageKey('audio',r[0]));});
    if(pendingAudio.length){
      html+='<div class="dl-item" data-qx-category="audio" style="display:block"><div class="set-title" style="margin-bottom:6px"><span class="ms" data-nosnippet>{{volume_up}}</span><b>অডিও তিলাওয়াত</b></div><small style="display:block;margin:4px 0 8px">কারি অনুযায়ী সম্পূর্ণ কুরআন ডাউনলোড করুন</small><div class="dl-grid cols-2">';
      pendingAudio.forEach(function(r){html+='<button class="pp-btn" data-audio-dl="'+r[0]+'">{{download}} '+r[1]+'</button>';});
      html+='</div></div>';
    }
    html+='<div class="dl-item" data-qx-category="hadith" style="display:block"><div class="set-title" style="margin-bottom:6px"><span class="ms" style="display:grid;place-items:center;width:28px;height:28px;border-radius:var(--qx-radius);background:var(--qx-main-soft);color:var(--qx-main-color);font-size:var(--qx-fs-xl)" data-nosnippet>{{i_hadith}}</span><b>হাদিসের কিতাব</b></div><small style="display:block;margin:4px 0 8px">কিতাব নির্বাচন করে ডাউনলোড করুন অথবা সংরক্ষিত কিতাব অফলাইনে পড়ুন</small><div class="dl-grid cols-2">';
    HADITH_CORPUS.forEach(function(c){
      var st=packages[packageKey('hadith',c.id)]||{};
      var hDone=st.status==='complete' && st.src==='local';
      var label=hDone?'অফলাইনে পড়ুন':st.status==='paused'?'ডাউনলোড চালান':(st.status==='incomplete'||st.status==='complete')?'আবার ডাউনলোড করুন':'ডাউনলোড';
      html+='<button class="pp-btn" data-hadith-dl="'+c.id+'" data-search="'+c.name.toLowerCase()+'"><span class="ms" style="font-size:var(--qx-fs-xl);margin-right:4px" data-nosnippet>'+(hDone?'{{menu_book}}':'{{download}}')+'</span>'+c.name+'<small style="display:block;opacity:.75">'+label+'</small></button>';
    });
    html+='</div></div>';
    var m=meta(), ks=Object.keys(m);
    var visibleSurahAudio=ks.filter(function(k){
      var parts=k.split('|'), sn=Number(parts[0]);
      return parts.length===2 && Number.isInteger(sn) && sn>=1 && sn<=114 &&
        /^[A-Za-z0-9_-]{1,80}$/.test(parts[1]) && hiddenDownloads.indexOf('surah-audio:'+k)<0;
    });
    var hasSurahAudio = visibleSurahAudio.length>0;
    if(visibleSurahAudio.length){
      html+='<h4 class="qx-file-section-title" style="margin:16px 0 8px;display:flex;align-items:center;gap:8px"><span class="ms" style="display:grid;place-items:center;width:28px;height:28px;border-radius:var(--qx-radius);background:var(--qx-main-soft);color:var(--qx-main-color);font-size:var(--qx-fs-xl)" data-nosnippet>{{headphones}}</span> সূরা-ভিত্তিক অডিও ডাউনলোড</h4>';
      visibleSurahAudio.forEach(function(k){
        var info=m[k]&&typeof m[k]==='object'&&!Array.isArray(m[k])?m[k]:{};
        var parts=k.split('|'), sn=Number(parts[0]), count=Number(info.count);
        var name=qxDlEscapeHtml(info.name||('সূরা '+sn));
        var reciter=qxDlEscapeHtml(getReciterName(info.reciter));
        var countText=Number.isInteger(count)&&count>=1&&count<=286?count:'';
        var safeKey=qxDlEscapeHtml(k);
        html+='<div class="dl-item" data-qx-category="audio"><div><b>'+name+'</b><br><small>'+reciter+(countText!==''?' · '+countText+' আয়াত':'')+'</small></div><div style="display:flex;gap:6px"><button class="dl-btn ghost" data-hide-dl="surah-audio:'+safeKey+'" aria-label="তালিকা থেকে লুকান">×</button><button class="dl-btn ghost" data-del="'+safeKey+'">{{delete}}</button></div></div>';
      });
    }
    if(packageJob && !packageJob.finished){
      html+='<div class="dl-item" data-qx-category="'+(packageJob.type||'')+'" style="display:block;background:color-mix(in srgb,var(--qx-main-color) 8%, var(--qx-card-bg));border-color:var(--qx-main-color)"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b id="qxPackageStatus">'+packageJob.message+'</b><small id="qxPackagePct" class="pp-mini">0%</small></div><div style="width:100%;height:10px;background:var(--qx-border);border-radius:var(--qx-radius-pill);overflow:hidden;margin:10px 0"><div id="qxPackageProgressBar" style="height:100%;width:0%;background:var(--qx-main-color);border-radius:var(--qx-radius-pill);transition:width .2s"></div></div><progress id="qxPackageProgress" max="100" value="0" style="width:100%;height:4px;opacity:0;position:absolute;pointer-events:none"></progress><div style="display:flex;gap:8px"><button class="dl-btn" id="qxPackageAction">বিরতি</button><button class="dl-btn ghost" id="qxPackageCancel">বাতিল</button></div></div>';
    }
    var entries=Object.keys(packages).filter(function(k){
      var item=packages[k];
      return item&&typeof item==='object'&&!Array.isArray(item) &&
        ['complete','incomplete','paused'].includes(item.status);
    });
    var visibleEntries=entries.filter(function(k){return hiddenDownloads.indexOf('package:'+k)<0;});
    visibleEntries.sort(function(a,b){
      return (packages[a].status==='complete'?0:1)-(packages[b].status==='complete'?0:1);
    });
    var hasPackages = visibleEntries.length>0;
    var allSectionState='';
    visibleEntries.forEach(function(key){
      var parts=key.split('|'), type=parts.shift(), id=parts.join('|'), item=packages[key]||{};
      if(type!=='tafsir' && type!=='translation' && type!=='audio' && type!=='hadith') return;
      var complete=item.status==='complete';
      var state=complete?'completed':'incomplete';
      if(state!==allSectionState){
        html+='<h4 class="qx-file-section-title" data-qx-all-section="'+state+'">'+(complete?'সম্পন্ন':'অসম্পূর্ণ / বিরতিতে')+'</h4>';
        allSectionState=state;
      }
      var corpus=type==='hadith'?HADITH_CORPUS.find(function(c){return c.id===id;}):null;
      var label=item.label||(type==='tafsir'?tafsirLabel(id):type==='translation'?(id==='bn.zakaria'?'বাংলা অনুবাদ · ড. আবু বকর মুহাম্মাদ যাকারিয়া':'English translation'):type==='audio'?('অডিও · '+getReciterName(id)):(corpus?corpus.name:'হাদিসের কিতাব'));
      var statusText=complete?'ডাউনলোড সম্পন্ন · অফলাইনে ব্যবহারযোগ্য':item.status==='paused'?'ডাউনলোড বিরতিতে আছে':'ডাউনলোড অসম্পূর্ণ · আবার শুরু করা যাবে';
      var safeLabel=qxDlEscapeHtml(label), safeId=qxDlEscapeHtml(id), safeKey=qxDlEscapeHtml(key);\n      html+='<div class="dl-item" data-qx-category="'+qxDlEscapeHtml(type)+'" data-qx-state="'+state+'"><div><b>'+safeLabel+'</b><br><small>'+statusText+'</small></div><div class="qx-file-item-actions">';
      if(complete && type==='tafsir') html+='<button type="button" class="dl-btn" data-pkgread-tafsir="'+safeId+'"><span class="ms">menu_book</span> সরাসরি পড়ুন</button>';
      if(complete && type==='translation') html+='<button type="button" class="dl-btn" data-pkgread-translation="'+safeId+'"><span class="ms">menu_book</span> পড়ুন</button>';
      if(complete && type==='hadith' && corpus && item.src==='local') html+='<button type="button" class="dl-btn" data-pkgread-hadith="'+safeId+'"><span class="ms">menu_book</span> অফলাইনে পড়ুন</button>';
      if(!complete) html+='<button type="button" class="dl-btn" data-pkgretry="'+safeKey+'"><span class="ms">download</span> আবার ডাউনলোড</button>';
      html+='<button type="button" class="dl-btn ghost" data-pkgdel="'+safeKey+'" aria-label="ডাউনলোড মুছুন"><span class="ms">delete</span></button></div></div>';
    });

    if(!hasPackages && !hasSurahAudio){
      html+='<div class="pp-mini" style="text-align:center;padding:20px 12px;margin-top:12px;border:1px dashed var(--qx-border);border-radius:var(--qx-radius-lg)">এখনো কোনো প্যাকেজ বা সূরা-ভিত্তিক অডিও ডাউনলোড করা হয়নি।<br><small>উপরের তালিকা থেকে ডাউনলোড শুরু করো</small></div>';
    }

    html+='</div>';
    var qxScrollEls=[box,overlay,box.parentElement].filter(Boolean), qxScrollTops=qxScrollEls.map(function(e){return e.scrollTop;});
    box.innerHTML=html;
    (function(){
      var list=box.querySelector('#qxDlFileList'), folders=box.querySelector('#qxDlFolders');
      if(!list||!folders) return;
      var items=Array.prototype.slice.call(list.querySelectorAll('.dl-item'));
      var headings=Array.prototype.slice.call(list.querySelectorAll('h4'));
      Array.prototype.slice.call(list.children).forEach(function(node){
        if(!node.classList || !node.classList.contains('dl-item')) return;
        if(!node.dataset.qxCategory){
          var packageButton=node.querySelector('[data-hadith-dl]');
          if(packageButton) node.dataset.qxCategory='hadith';
        }
      });
      var active='folders';
      function showFolder(folder){
        active=folder;
        list.setAttribute('data-active-folder',folder);
        var back=box.querySelector('#qxDlBack');
        if(back) back.style.display=folder==='folders'?'none':'grid';
        var labels={folders:'ফোল্ডার',all:'সব ফাইল',translation:'অনুবাদ',tafsir:'তাফসির',audio:'অডিও',hadith:'হাদিস'};
        var crumb=box.querySelector('#qxDlCrumb');
        if(crumb) crumb.textContent=labels[folder]||'ফোল্ডার';
        folders.style.display=folder==='folders'?'grid':'none';
        list.style.display=folder==='folders'?'none':'block';
        items.forEach(function(item){
          item.style.display=(folder==='all'||item.dataset.qxCategory===folder)?'':'none';
        });
        headings.forEach(function(h){h.style.display=folder==='all'?'':'none';});
        list.querySelectorAll('[data-qx-all-section]').forEach(function(h){h.style.display=folder==='all'?'':'none';});
      }
      var backButton=box.querySelector('#qxDlBack');
      if(backButton) backButton.addEventListener('click',function(){showFolder('folders');});
      folders.addEventListener('click',function(e){
        var b=e.target.closest('[data-qx-folder]');
        if(b) showFolder(b.dataset.qxFolder);
      });
      var count=box.querySelector('#qxDlCount'); if(count) count.textContent=items.length+' আইটেম';
      showFolder('folders');
      (function(){
        var textEl=box.querySelector('#qxDlStorageText'), bar=box.querySelector('#qxDlStorageBar'), track=box.querySelector('.qx-file-storage-track');
        if(!textEl||!bar||!track) return;
        if(!navigator.storage || typeof navigator.storage.estimate!=='function'){
          textEl.textContent='এই ব্রাউজারে তথ্য পাওয়া যায়নি';
          return;
        }
        navigator.storage.estimate().then(function(data){
          var usage=Number(data.usage), quota=Number(data.quota);
          if(!Number.isFinite(usage)||!Number.isFinite(quota)||quota<=0) throw new Error('Storage estimate unavailable');
          var percent=Math.min(100,Math.max(0,usage/quota*100));
          var format=function(bytes){
            var units=['B','KB','MB','GB'], value=bytes, index=0;
            while(value>=1024&&index<units.length-1){value/=1024;index++;}
            return (index===0?Math.round(value):value.toFixed(1))+' '+units[index];
          };
          textEl.textContent=format(usage)+' / '+format(quota)+' ('+Math.round(percent)+'%)';
          bar.style.width=percent+'%';
          track.setAttribute('aria-valuenow',String(Math.round(percent)));
        }).catch(function(){textEl.textContent='স্টোরেজের তথ্য পাওয়া যায়নি';});
      })();

      box.querySelectorAll('.qx-file-folder').forEach(function(b){
        var cat=b.dataset.qxFolder, n=items.filter(function(x){return cat==='all'||x.dataset.qxCategory===cat;}).length;
        var small=b.querySelector('small'); if(small) small.textContent=n+'টি আইটেম';
      });
    })();
    if(!qxFirstRender){
      var qxRestoreScroll=function(){ qxScrollEls.forEach(function(e,i){ e.scrollTop=qxScrollTops[i]; }); };
      qxRestoreScroll(); requestAnimationFrame(qxRestoreScroll);
    }
    (function(){
      var prog=document.getElementById('qxPackageProgress');
      var pctEl=document.getElementById('qxPackagePct');
      var barEl=document.getElementById('qxPackageProgressBar');
      if(prog && pctEl){
        setInterval(function(){
          if(prog && pctEl){
            var v=prog.value||0;
            pctEl.textContent=v+'%';
            if(barEl) barEl.style.width=v+'%';
          }
        }, 300);
      }
    })();
    var bind=function(id,fn){var el=box.querySelector('#'+id);if(el)el.onclick=fn;};
    bind('qxDownloadTranslation',function(){runPackage('translation','bn.zakaria','অনুবাদ · ড. আবু বকর মুহাম্মাদ যাকারিয়া');});
    bind('qxDownloadEnglishOffline',function(){runPackage('translation','en.pickthall','English · Marmaduke Pickthall (Offline)');});
    box.querySelectorAll('[data-tafsir-dl]').forEach(function(b){b.onclick=function(){var tid=parseInt(b.dataset.tafsirDl,10);runPackage('tafsir',tid,'তাফসির · '+tafsirLabel(tid));};});
    box.querySelectorAll('[data-audio-dl]').forEach(function(b){b.onclick=function(){var rid=b.dataset.audioDl;runPackage('audio',rid,'অডিও · '+getReciterName(rid));};});
    box.querySelectorAll('[data-hadith-dl]').forEach(function(b){b.onclick=function(){var c=HADITH_CORPUS.find(function(x){return x.id===b.dataset.hadithDl;});if(!c)return;var st=packageMeta()[packageKey('hadith',c.id)]||{};if(st.status==='complete' && st.src==='local' && typeof openLocalHadithBook==='function'){var _ov=document.getElementById('gridPopupOverlay'); if(_ov) _ov.classList.remove('open'); openLocalHadithBook(c.local);}else{runPackage('hadith',c.id,c.name);}};});
    bind('qxPackageAction',function(){if(!packageJob)return;packageJob.paused=!packageJob.paused;updatePackageProgress(packageJob);});
    bind('qxPackageCancel',function(){if(!packageJob)return;packageJob.cancelled=true;if(packageJob.controller)packageJob.controller.abort();});
    box.querySelectorAll('[data-pkgretry]').forEach(function(b){b.onclick=function(){var bits=b.dataset.pkgretry.split('|'),type=bits.shift(),id=bits.join('|'),item=packages[b.dataset.pkgretry];runPackage(type,id,item.label||'প্যাকেজ');};});
    box.querySelectorAll('[data-pkgdel]').forEach(function(b){b.onclick=function(){var bits=b.dataset.pkgdel.split('|');deletePackage(bits[0],bits.slice(1).join('|'));};});
    box.querySelectorAll('[data-pkgread-translation]').forEach(function(b){b.onclick=function(){
      var id=String(b.dataset.pkgreadTranslation||'').trim();
      if(!id || typeof openSurah!=='function') return;
      // যে অনুবাদের প্যাকেজ খোলা হচ্ছে, সেটিই রিডারের সক্রিয় সংস্করণ করি।
      currentEdition=id;
      try{ localStorage.setItem('edition',id); }catch(e){}
      var trans=document.getElementById('transSel');
      if(trans) trans.value=id;
      overlay.classList.remove('open');
      openSurah(1);
    };});
    box.querySelectorAll('[data-pkgread-hadith]').forEach(function(b){
      b.onclick=function(){
        var id=b.dataset.pkgreadHadith, corpus=HADITH_CORPUS.find(function(c){return c.id===id;});
        if(!corpus || typeof openLocalHadithBook!=='function') return;
        overlay.classList.remove('open');
        openLocalHadithBook(corpus.local);
      };
    });
    box.querySelectorAll('[data-pkgread-hadith]').forEach(function(b){
      b.onclick=function(){
        var id=b.dataset.pkgreadHadith, corpus=HADITH_CORPUS.find(function(c){return c.id===id;});
        if(!corpus || typeof openLocalHadithBook!=='function') return;
        overlay.classList.remove('open');
        openLocalHadithBook(corpus.local);
      };
    });
    box.querySelectorAll('[data-pkgread-tafsir]').forEach(function(b){
      b.onclick=async function(){
        var id=b.dataset.pkgreadTafsir, label=tafsirLabel(id);
        box.innerHTML='<div class="pp-header"><h3 id="qxTafsirReaderTitle"></h3><button type="button" class="pp-close" id="qxTafsirReaderClose" aria-label="বন্ধ করুন">{{close}}</button></div><label class="pp-mini" for="qxTafsirReaderSurah">সূরা নির্বাচন</label><select id="qxTafsirReaderSurah" class="pp-input"></select><div id="qxTafsirReaderBody" class="qx-tafsir-reader"><p class="pp-mini">তাফসির লোড হচ্ছে…</p></div><p class="pp-mini">তাফসিরের মূল পাঠ অপরিবর্তিত রাখা হয়েছে।</p>';
        box.querySelector('#qxTafsirReaderTitle').textContent=label;
        box.querySelector('#qxTafsirReaderClose').onclick=function(){renderDownloadsPopup();};
        var select=box.querySelector('#qxTafsirReaderSurah'), body=box.querySelector('#qxTafsirReaderBody');
        try{
          var surahList=await allSurahList();
          surahList.forEach(function(s){var op=document.createElement('option');op.value=s.number;op.textContent=(s.englishName||s.name||('সূরা '+s.number));select.appendChild(op);});
          async function loadSurah(n){
            body.innerHTML='';var loading=document.createElement('p');loading.className='pp-mini';loading.textContent='লোড হচ্ছে…';body.appendChild(loading);
            try{
              var rows=await contentGet('tafsir|'+id+'|'+n);
              body.innerHTML='';
              if(!Array.isArray(rows)||!rows.length){var empty=document.createElement('p');empty.className='pp-mini';empty.textContent='এই সূরার তাফসির পাওয়া যায়নি।';body.appendChild(empty);return;}
              rows.forEach(function(row){
                var article=document.createElement('article');article.className='qx-tafsir-reader-ayah';
                var heading=document.createElement('b');heading.textContent='আয়াত '+(row.verse_number||row.verse_key||'');
                var para=document.createElement('p');para.textContent=row.text||'';
                article.append(heading,para);body.appendChild(article);
              });
            }catch(err){body.textContent='তাফসির লোড করা যায়নি।';}
          }
          select.onchange=function(){loadSurah(Number(select.value));};
          if(surahList.length){select.value='1';await loadSurah(1);}
        }catch(err){body.textContent='সূরার তালিকা লোড করা যায়নি।';}
      };
    });
    box.querySelectorAll('[data-hide-dl]').forEach(function(b){b.onclick=function(e){e.preventDefault();e.stopPropagation();qxHideDownloadRow(b.dataset.hideDl);};});
    box.querySelectorAll('[data-del]').forEach(function(b){
      b.onclick=async function(e){
        e.preventDefault(); e.stopPropagation();
        var k=b.dataset.del;
        var curMeta=meta();
        var info=curMeta[k] || m[k];
        if(!info){
          var partsTmp=k.split('|');
          info={reciter:partsTmp[1]||'', count:0};
        }
        var parts=k.split('|'),sn=parseInt(parts[0],10);
        var rec=info.reciter || (parts[1]||'');
        var _ok = await window.qxConfirmAsync('এই সূরার অডিও ডাউনলোড মুছে ফেলবে?'); if(!_ok) return;
        b.disabled=true; b.textContent='মুছছি...';
        try{
          var total=Number(info.count||0)+2;
          for (let i=1;i<=total;i++){ try{ await del(keyFor(rec,sn,i)); }catch(err){} }
          var fresh=meta(); delete fresh[k]; saveMeta(fresh);
          if(typeof showToast==='function') showToast('সূরার অডিও মুছে ফেলা হয়েছে');
          await renderDownloadsPopup('open');
          if(typeof refreshDlBar==='function') refreshDlBar();
        }catch(err){
          if(typeof showToast==='function') showToast('মুছতে সমস্যা হয়েছে');
          b.disabled=false; b.textContent='{{delete}}';
        }
      };
    });
    const mini = document.getElementById('gDlMini'); if(mini) mini.textContent=entries.length+' প্যাকেজ {{chevron_right}}';
  }
  window.quranixHadithCollections=HADITH_CORPUS;
  window.quranixPackageStore={
    getHadithChapter:async function(id,chapter){return contentGet(hadithChapterKey(id,chapter));},
    getHadithMeta:async function(id){return contentGet(hadithMetaKey(id));},
    getLocalHadith:async function(book,chapter){return contentGet('hadith-local|'+book+'|'+chapter);},
    getLocalHadithChapters:async function(book){return contentGet('hadith-local-chapters|'+book);},
    getTranslation:async function(edition,surah){return contentGet('translation|'+edition+'|'+surah);},
    getTafsir:async function(id,surah,ayah){var rows=await contentGet('tafsir|'+id+'|'+surah);if(!Array.isArray(rows))return null;var row=rows.find(function(x){return Number(x.verse_number)===Number(ayah)||x.verse_key===surah+':'+ayah;});return row?(row.text||'এই আয়াতের জন্য এই তাফসিরে আলাদা ব্যাখ্যা পাওয়া যায়নি।'):'এই আয়াতের জন্য এই তাফসিরে আলাদা ব্যাখ্যা পাওয়া যায়নি।';}
  };
  window.renderDownloadsPopup=renderDownloadsPopup;
  window.packageMeta=packageMeta;
  window.runPackage=runPackage;
  window.quranixOffline={ refresh:refreshDlBar, download:downloadCurrent };
  /* default package: the default tafsir (first in TAFSIRS) is installed automatically when online.
     A package the person cancelled (status 'paused') is not restarted by itself. */
  function autoInstallDefaults(){
    try{
      if(!navigator.onLine || packageJob) return;
      var defId=TAFSIRS[0][0], m=packageMeta(), k=packageKey('tafsir',defId);
      if(m[k] && (m[k].status==='complete' || m[k].status==='paused')) return;

      var consent = localStorage.getItem('quranix_auto_dl_consent');
      if(consent === 'no') return;
      var startDefault=function(){ if(!packageJob) runPackage('tafsir',defId,'তাফসির · '+tafsirLabel(defId)); };
      if(consent !== 'yes'){
        /* ব্রাউজারের confirm() এর বদলে অ্যাপের নিজস্ব ডায়ালগ */
        var ov=document.createElement('div'); ov.className='ac-ov'; ov.style.zIndex='140';
        var box=document.createElement('div'); box.className='ac-box';
        box.innerHTML='<div class="ac-head"><span>{{download}} তাফসির অফলাইনে রাখবেন?</span></div>'
          +'<div style="line-height:1.7;margin:8px 0">তাফসির ডাউনলোড করে রাখলে ইন্টারনেট ছাড়াই পড়া যাবে।<br>আনুমানিক সাইজ: ২–৫ এমবি। মোবাইল ডাটা ব্যবহার হতে পারে।</div>'
          +'<div class="ac-row"><button type="button" class="ac-btn ghost" id="qxAutoDlNo">এখন না</button><button type="button" class="ac-btn" id="qxAutoDlYes">ডাউনলোড করুন</button></div>';
        ov.appendChild(box); document.body.appendChild(ov);
        var answer=function(yes){
          try{ localStorage.setItem('quranix_auto_dl_consent', yes ? 'yes' : 'no'); }catch(storageError){}
          ov.remove(); if(yes) startDefault();
        };
        box.querySelector('#qxAutoDlNo').onclick=function(){ answer(false); };
        box.querySelector('#qxAutoDlYes').onclick=function(){ answer(true); };
        return;
      }
      startDefault();
    }catch(e){}
  }
  window.addEventListener('load',function(){ setTimeout(autoInstallDefaults,5000); });
})();
/* [OFFLINE-AUDIO-INDEXEDDB] end */
