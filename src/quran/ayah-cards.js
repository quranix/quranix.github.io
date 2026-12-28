/* ===========================================================================
 * [QURAN-CARDS] start
 * =========================================================================== */

/* --- 99 Names --- */

// [CUSTOM-COPY + HADITH-TRANSLATION] start
window.qxCustomCopySheet = function(data, mode, onDone){
  data = data || {};
  mode = mode || "copy";
  var visibility = mode === "visibility";
  var key = visibility ? "qx_hadith_display_opts" : "qx_custom_copy_opts";
  var defaults = visibility ? {ar:true,bn:true,en:true} : {title:true,ar:true,bn:true,en:false,ref:true};
  var opts = Object.assign({}, defaults);
  try{
    var saved = JSON.parse(localStorage.getItem(key) || "null");
    if(saved && typeof saved === "object") Object.keys(defaults).forEach(function(k){ if(typeof saved[k] === "boolean") opts[k] = saved[k]; });
  }catch(e){}
  if(visibility && !opts.ar && !opts.bn && !opts.en) opts.bn = true;
  var old = document.getElementById("qxCustomCopySheet"); if(old) old.remove();
  var ov = document.createElement("div"); ov.id = "qxCustomCopySheet"; ov.className = "qx-custom-copy-overlay";
  var box = document.createElement("div"); box.className = "qx-custom-copy-box";
  box.onclick = function(e){ e.stopPropagation(); };
  var title = document.createElement("div"); title.className = "qx-custom-copy-title";
  title.textContent = visibility ? "অনুবাদ নির্বাচন" : "কাস্টম কপি";
  box.appendChild(title);
  var fields = visibility
    ? [["ar","আরবি"],["bn","বাংলা"],["en","ইংরেজি"]]
    : [["title",data.titleLabel || "শিরোনাম (নাম ও নম্বর)"],["ar","আরবি"],["bn","বাংলা অনুবাদ"],["en","ইংরেজি অনুবাদ"],["ref","সূত্র"]];
  fields.forEach(function(field){
    var k = field[0];
    var row = document.createElement("label"); row.className = "qx-custom-copy-row";
    var cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = !!opts[k];
    cb.onchange = function(){
      opts[k] = cb.checked;
      if(visibility && !opts.ar && !opts.bn && !opts.en){ cb.checked = true; opts[k] = true; if(typeof showToast === "function") showToast("অন্তত একটি ভাষা চালু রাখতে হবে"); }
      if(!visibility){ try{ localStorage.setItem(key, JSON.stringify(opts)); }catch(e){} }
    };
    var span = document.createElement("span"); span.textContent = field[1];
    row.appendChild(cb); row.appendChild(span); box.appendChild(row);
  });
  var actions = document.createElement("div"); actions.className = "qx-custom-copy-actions";
  function makeButton(label, fn, primary){
    var b = document.createElement("button"); b.type = "button"; b.className = "qx-custom-copy-action" + (primary ? " primary" : ""); b.textContent = label; b.onclick = fn; return b;
  }
  function close(){ ov.remove(); }
  if(visibility){
    actions.appendChild(makeButton("বাতিল", close, false));
    actions.appendChild(makeButton("সম্পন্ন", function(){
      if(!opts.ar && !opts.bn && !opts.en){ opts.bn = true; }
      try{ localStorage.setItem(key, JSON.stringify(opts)); }catch(e){}
      if(typeof onDone === "function") onDone(opts);
      close();
    }, true));
  }else{
    function buildText(){
      var parts = [];
      if(opts.title && data.label) parts.push("["+data.label+"]");
      if(opts.ar && data.ar) parts.push(data.ar);
      if(opts.bn && data.bn) parts.push(data.bn);
      if(opts.en && data.en) parts.push(data.en);
      var text = parts.join("\n\n");
      if(opts.ref && data.refText) text += (text ? "\n" : "") + "— " + data.refText + " — Quranix";
      return text;
    }
    actions.appendChild(makeButton("কপি", function(){
      var text = buildText();
      if(typeof copyText === "function") copyText(text, "কপি করা হয়েছে");
      else if(navigator.clipboard) navigator.clipboard.writeText(text);
      close();
    }, true));
    actions.appendChild(makeButton("শেয়ার", async function(){
      var text = buildText(); close();
      if(typeof shareTextOrCopy === "function") await shareTextOrCopy(text, data.label || "Quranix", "শেয়ার করা যায়নি, টেক্সট কপি করা হয়েছে");
      else if(navigator.share){ try{ await navigator.share({title:data.label || "Quranix",text:text}); }catch(e){} }
    }, false));
  }
  box.appendChild(actions); ov.appendChild(box);
  ov.onclick = close; document.body.appendChild(ov);
};
window.qxApplyHadithDisplay = function(card, opts){
  if(!card) return;
  opts = opts || {ar:true,bn:true,en:true};
  ["ar","bn","en"].forEach(function(k){
    var el = card.querySelector("." + k);
    if(el) el.hidden = opts[k] === false;
  });
};
window.qxHadithDisplayOpts = function(){
  var opts = {ar:true,bn:true,en:true};
  try{ var saved=JSON.parse(localStorage.getItem("qx_hadith_display_opts")||"null"); if(saved && typeof saved==="object") Object.keys(opts).forEach(function(k){ if(typeof saved[k]==="boolean") opts[k]=saved[k]; }); }catch(e){}
  if(!opts.ar && !opts.bn && !opts.en) opts.bn=true;
  return opts;
};
window.qxOpenHadithDisplaySettings = function(){
  window.qxCustomCopySheet({}, "visibility", function(opts){
    document.querySelectorAll(".hadith-local,.hadith-card").forEach(function(card){ window.qxApplyHadithDisplay(card,opts); });
  });
};
// [CUSTOM-COPY + HADITH-TRANSLATION] end




/* [THEME-RESTORE] moved to the document head for first-paint theme consistency. */












/* Icon helper: names starting with i_ come from the Islamic icon font (assets/fonts/islamic-icons.ttf); q_ names come from quranix-icons.woff2; all others are Material Symbols icons. */
function qxTopicSortOnly(){
  // Sorting applies only to the topics and dictionary tabs.
  try{
    const active = document.querySelector('.tab-btn.on')?.dataset?.tab || window.tab;
    const sortEl = document.querySelector('.qx-topic-sort');
    if(sortEl) sortEl.style.display = (active==='topic'||active==='dictionary') ? 'flex' : 'none';
  }catch(e){}
}
function qxIco(name, filled){
  name = String(name);
  if(name.indexOf('i_') === 0) return '<span class="ms qi' + (filled ? ' f' : '') + '" data-i="' + name.slice(2) + '" aria-hidden="true" data-nosnippet></span>';
  if(name.indexOf('q_') === 0) return '<span class="ms qxi' + (filled ? ' f' : '') + '" data-i="' + name.slice(2) + '" aria-hidden="true" data-nosnippet></span>';
  return '<span class="ms' + (filled ? ' f' : '') + '" aria-hidden="true" data-nosnippet>' + name + '</span>';
}




const LOCAL = window.QURAN || null;
const API = "https://api.alquran.cloud/v1";

/* Speed control removed: playback remains at normal speed. */

/* --- Personal ayah notes --- */
let ayahNotes = lsGet("notes", {});
var ayahHighlights = lsGet("highlights", {}) || {};
function qxSaveHighlights(){ lsSet("highlights", ayahHighlights); }
function qxIsHighlighted(k){ return !!ayahHighlights[k]; }
function qxHighlightColor(k){
  var value=ayahHighlights[k];
  return value === "green" || value === "blue" || value === "pink" ? value : (value ? "yellow" : "");
}
function qxCycleHighlight(k){
  var colors=["yellow","green","blue","pink"];
  var current=qxHighlightColor(k);
  if(!current) ayahHighlights[k]="yellow";
  else if(current==="pink") delete ayahHighlights[k];
  else ayahHighlights[k]=colors[colors.indexOf(current)+1];
  qxSaveHighlights();
  return qxHighlightColor(k);
}
function qxToggleHighlight(k){ if(ayahHighlights[k]) delete ayahHighlights[k]; else ayahHighlights[k]="yellow"; qxSaveHighlights(); return !!ayahHighlights[k]; }

function saveAyahNote(k, text){
  const trimmed = text.trim();
  if (trimmed) ayahNotes[k] = trimmed;
  else delete ayahNotes[k];
  lsSet("notes", ayahNotes);
}

// [SHEET: Ayah Note Editor] start
function openNoteEditor(surahNo, ayahNo, label, onSaved){
  const k = surahNo + ":" + ayahNo;
  const previousFocus = document.activeElement;
  const overlay = document.createElement("div"); overlay.className = "modal-overlay";
  const content = document.createElement("div"); content.className = "modal-content"; content.setAttribute("role", "dialog"); content.setAttribute("aria-modal", "true"); content.setAttribute("aria-labelledby", "personalNoteDialogTitle"); content.tabIndex = -1;

  const header = document.createElement("div"); header.className = "modal-header";
  const h3 = document.createElement("h3"); h3.id = "personalNoteDialogTitle"; h3.textContent = "ব্যক্তিগত নোট · " + label;
  const close = document.createElement("button"); close.className = "close-btn"; close.textContent = "{{close}}";
  const dismissTafsir = () => { overlay.remove(); document.removeEventListener("keydown", onTafsirKeydown); if (previousFocus && previousFocus.isConnected) previousFocus.focus(); };
  const onTafsirKeydown = (e) => { if (e.key === "Escape") { e.preventDefault(); dismissTafsir(); } };
  close.setAttribute("aria-label", "নোট সম্পাদক বন্ধ করুন"); close.onclick = dismissTafsir;
  header.appendChild(close);
  content.appendChild(header);

  const ta = document.createElement("textarea");
  ta.rows = 5;
  ta.placeholder = "এই আয়াত সম্পর্কে আপনার নোট বা শিক্ষা লিখে রাখুন...";
  ta.style.cssText = "width:100%;padding:10px;border-radius:var(--qx-radius-lg);border:1px solid var(--qx-border);background:var(--qx-bg);color:var(--qx-text-color);font:inherit;resize:vertical;";
  ta.value = ayahNotes[k] || "";
  content.appendChild(ta);

  const row = document.createElement("div");
  row.style.cssText = "display:flex;gap:8px;margin-top:12px;justify-content:flex-end;";
  if (ayahNotes[k]) {
    const delBtn = document.createElement("button");
    delBtn.textContent = "মুছুন";
    delBtn.style.color = "#d9534f";
    delBtn.onclick = () => {
      saveAyahNote(k, "");
      overlay.remove();
      if (onSaved) onSaved("");
    };
    row.appendChild(delBtn);
  }
  const saveBtn = document.createElement("button");
  saveBtn.textContent = "সংরক্ষণ করুন";
  saveBtn.style.cssText = "background:var(--qx-main-color);color:var(--qx-on-main);border-color:var(--qx-main-color);font-weight:600;";
  saveBtn.onclick = () => {
    saveAyahNote(k, ta.value);
    overlay.remove();
    if (onSaved) onSaved(ta.value.trim());
  };
  row.appendChild(saveBtn);
  content.appendChild(row);

  overlay.appendChild(content);
  overlay.onclick = (e) => { if (e.target === overlay) dismissTafsir(); };
  document.body.appendChild(overlay); document.addEventListener("keydown", onTafsirKeydown); close.focus();
  setTimeout(() => ta.focus(), 50);
}
// [SHEET: Ayah Note Editor] end


/* --- Ayah of the Day --- */
const DAILY_AYAHS = [
  { s: 94, a: 5, name: "Al-Inshirah" }, { s: 2, a: 286, name: "Al-Baqarah" },
  { s: 2, a: 152, name: "Al-Baqarah" }, { s: 65, a: 3, name: "At-Talaq" },
  { s: 3, a: 139, name: "Ali 'Imran" }, { s: 13, a: 28, name: "Ar-Ra'd" },
  { s: 39, a: 53, name: "Az-Zumar" }, { s: 2, a: 186, name: "Al-Baqarah" },
  { s: 16, a: 97, name: "An-Nahl" }, { s: 29, a: 69, name: "Al-'Ankabut" },
  { s: 8, a: 46, name: "Al-Anfal" }, { s: 40, a: 60, name: "Ghafir" },
  { s: 3, a: 173, name: "Ali 'Imran" }, { s: 55, a: 13, name: "Ar-Rahman" }
];

let aotdOffset = 0;
function getTodayAyah(){
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now - start) / 86400000);
  const idx = (dayOfYear + aotdOffset) % DAILY_AYAHS.length;
  return DAILY_AYAHS[idx];
}

// [CARD: Ayah of the Day] start
function buildAotdCard(){
  const base = getTodayAyah();
  // Arabic text and translation come straight from the app's own local data, which can be checked against its license; nothing is typed by hand.
  const item = LOCAL && LOCAL.ar[base.s-1] ? { ...base, ar: LOCAL.ar[base.s-1][base.a-1] || "", bn: (LOCAL.bn[base.s-1] || [])[base.a-1] || "" } : null;
  if (!item || !item.ar) return document.createElement("div");
  const sObj = surahs.find(x => x.number === item.s);
  const sName = sObj ? sObj.englishName : item.name;
  const label = `${sName} · আয়াত ${toBn(item.a)}`;

  const card = document.createElement("div");
  card.className = "aotd-card";

  const head = document.createElement("div");
  head.className = "aotd-head";
  const badge = document.createElement("span");
  badge.className = "aotd-badge";
  badge.textContent = "{{stars}} আজকের বিশেষ আয়াত";
  const ref = document.createElement("span");
  ref.className = "aotd-ref";
  ref.textContent = label;
  head.appendChild(badge);
  head.appendChild(ref);

  const ar = document.createElement("div");
  ar.className = "aotd-ar";
  ar.textContent = item.ar;

  const bn = document.createElement("div");
  bn.className = "aotd-bn";
  bn.textContent = item.bn;

  const foot = document.createElement("div");
  foot.className = "aotd-foot";

  const openBtn = document.createElement("button");
  openBtn.className = "aotd-link";
  openBtn.textContent = "সূরায় পড়ুন {{chevron_right}}";
  openBtn.onclick = () => openSurah(item.s);

  const acts = document.createElement("div");
  acts.className = "ayah-actions";

  const playBtn = document.createElement("button");
  playBtn.className = "icon-btn";
  playBtn.title = "তেলাওয়াত শুনুন";
  playBtn.textContent = "{{volume_up}}";
  playBtn.onclick = () => {
    const aObj = { s: { number: item.s, englishName: sName }, no: item.a, ar: item.ar, bn: item.bn };
    playAyahFromList([aObj], item.s, item.a);
  };

  const favoriteBtn = document.createElement("button");
  favoriteBtn.type = "button";
  favoriteBtn.className = "icon-btn";
  favoriteBtn.title = "ফেভারিটে যোগ করুন";
  favoriteBtn.setAttribute("aria-label", "ফেভারিটে যোগ করুন");
  const favoriteKey = item.s + ":" + item.a;
  const syncFavoriteButton = () => {
    const isFavorite = savedHas("quran", favoriteKey);
    favoriteBtn.textContent = isFavorite ? "{{star:f}}" : "{{star}}";
    favoriteBtn.title = isFavorite ? "ফেভারিট থেকে সরান" : "ফেভারিটে যোগ করুন";
    favoriteBtn.setAttribute("aria-label", favoriteBtn.title);
    favoriteBtn.setAttribute("aria-pressed", String(isFavorite));
  };
  syncFavoriteButton();
  favoriteBtn.onclick = () => {
    const on = savedToggle("quran", favoriteKey);
    syncFavoriteButton();
    qxClickFx(favoriteBtn);
  };

  const copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.setAttribute("aria-label", "আয়াত কপি করুন");
  copyBtn.className = "icon-btn";
  copyBtn.title = "কপি করুন";
  copyBtn.textContent = "{{content_copy}}";
  copyBtn.onclick = () => {
    const text = `[${label}]\n${item.ar}\n\n${item.bn}\n— Quranix`;
    copyText(text, "আয়াত কপি হয়েছে!");
  };

  const nextBtn = document.createElement("button");
  nextBtn.className = "icon-btn";
  nextBtn.title = "অন্য আয়াত দেখুন";
  nextBtn.textContent = "{{refresh}}";
  nextBtn.onclick = () => {
    aotdOffset = (aotdOffset + 1) % DAILY_AYAHS.length;
    const fresh = buildAotdCard();
    card.replaceWith(fresh);
  };

  acts.appendChild(playBtn);
  acts.appendChild(favoriteBtn);
  acts.appendChild(copyBtn);
  acts.appendChild(nextBtn);

  foot.appendChild(openBtn);
  foot.appendChild(acts);

  card.appendChild(head);
  card.appendChild(ar);
  card.appendChild(bn);
  card.appendChild(foot);
  return card;
}
// [CARD: Ayah of the Day] end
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
  watermark.src='assets/icons/icon-192x192.png';
  var ov=document.createElement('div'); ov.className='ac-ov';
  var box=document.createElement('div'); box.className='ac-box';
  box.innerHTML='<div class="ac-head"><span>{{image}} আয়াতের ছবি</span><button id="acClose">{{close}}</button></div>'
    +'<canvas id="acCanvas" class="ac-canvas"></canvas>'
    +'<div class="ac-chips" id="acThemes"></div>'
    +'<div class="ac-chips" id="acAspects"><button class="ac-chip" data-a="1:1"><span class="ac-plat">f</span> Facebook</button><button class="ac-chip on" data-a="4:5">{{mobile}} WhatsApp</button><button class="ac-chip" data-a="9:16">{{image}} Story</button></div>'
    +'<div class="ac-chips" id="acToggles"><button class="ac-chip on" id="acBn">{{q_translation}} অনুবাদ</button><button class="ac-chip on" id="acRef">{{bookmark}} রেফারেন্স</button></div>'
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