/* js/hadith.js
   WHAT IT IS: hadith local chunk loader + ayat-style card (no play, hifz, pic, tafseer)
   LOADS AFTER: js/quran.js
   LOADS BEFORE: js/apps.js
   USAGE: renderLocalHadithBooks(), openLocalHadithBook(bookId), openLocalHadithChapter(bookId, chapterId)
*/

// Custom copy sheet: kon kon ongsho copy/share hobe seta choice, last choice mone rakhe
var HADITH_COPY_KEY = 'qx_hadith_copy_opts';
function hadithCopyOpts(){
  var def = {ar:true, bn:true, en:false, ref:true, title:true};
  try{
    var o = JSON.parse(localStorage.getItem(HADITH_COPY_KEY)||'null');
    if(o && typeof o==='object'){ for(var k in def){ if(typeof o[k]==='boolean') def[k]=o[k]; } }
  }catch(e){}
  return def;
}
function hadithCopyBuild(d, o){
  var parts = [];
  if(o.title) parts.push('['+d.label+']');
  if(o.ar && d.ar) parts.push(d.ar);
  if(o.bn && d.bn) parts.push(d.bn);
  if(o.en && d.en) parts.push(d.en);
  var text = parts.join('\n\n');
  if(o.ref) text += (text?'\n':'') + '\u2014 ' + d.refText + ' \u2014 Quranix';
  return text;
}

/* [QX-CHECK-SHEET] start — সাধারণ চেকবক্স শিট: হাদিস/আয়াত কাস্টম কপি ও হাদিস অনুবাদ কাস্টমাইজে একই কম্পোনেন্ট */
function qxCheckSheet(cfg){
  var old = document.getElementById('qxCheckSheet'); if(old) old.remove();
  var ov = document.createElement('div'); ov.id = 'qxCheckSheet'; ov.className = 'qx-custom-copy-overlay';
  var box = document.createElement('div'); box.className = 'qx-custom-copy-box';
  box.onclick = function(e){ e.stopPropagation(); };
  var ttl = document.createElement('div'); ttl.className = 'qx-custom-copy-title'; ttl.textContent = cfg.title;
  box.appendChild(ttl);
  var vals = {};
  cfg.rows.forEach(function(r){
    vals[r.key] = !!r.checked;
    var row = document.createElement('label'); row.className = 'qx-custom-copy-row';
    var cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!r.checked;
    var sp = document.createElement('span'); sp.textContent = r.label;
    cb.onchange = function(){
      vals[r.key] = cb.checked;
      if(cfg.onChange && cfg.onChange(vals, r.key, cb) === false){ cb.checked = !cb.checked; vals[r.key] = cb.checked; }
    };
    row.appendChild(cb); row.appendChild(sp); box.appendChild(row);
  });
  var close = function(){ ov.remove(); };
  var bar = document.createElement('div'); bar.className = 'qx-custom-copy-actions';
  cfg.actions.forEach(function(a){
    var b = document.createElement('button'); b.type = 'button';
    b.className = 'qx-custom-copy-action' + (a.primary ? ' primary' : '');
    b.textContent = a.label;
    b.onclick = function(){ if(a.onClick(vals, close) !== false && !a.keepOpen) close(); };
    bar.appendChild(b);
  });
  box.appendChild(bar); ov.appendChild(box); ov.onclick = close;
  document.body.appendChild(ov);
}
window.qxCheckSheet = qxCheckSheet;
/* [QX-CHECK-SHEET] end */

/* [HADITH-COPY-SHEET] start */
function hadithCopySheet(d){
  var opts = hadithCopyOpts();
  var rows = [['title','শিরোনাম (নাম ও নম্বর)'],['ar','আরবি'],['bn','বাংলা অনুবাদ'],['en','ইংরেজি অনুবাদ'],['ref','সূত্র']]
    .filter(function(f){ return !(f[0] === 'en' && !d.en); })
    .map(function(f){ return {key:f[0], label:f[1], checked:!!opts[f[0]]}; });
  var save = function(v){ for(var k in v) opts[k] = v[k]; try{ localStorage.setItem(HADITH_COPY_KEY, JSON.stringify(opts)); }catch(e){} };
  var any = function(v){ for(var k in v) if(v[k]) return true; return false; };
  var warn = function(){ if(typeof showToast === 'function') showToast('অন্তত একটি ঘর বেছে নিন'); };
  qxCheckSheet({
    title: 'কাস্টম কপি',
    rows: rows,
    onChange: function(v){ save(v); },
    actions: [
      {label:'কপি', onClick:function(v){
        if(!any(v)){ warn(); return false; }
        var text = hadithCopyBuild(d, opts);
        if(typeof copyText === 'function') copyText(text, 'হাদিস কপি হয়েছে!');
        else if(navigator.clipboard){ navigator.clipboard.writeText(text); if(typeof showToast === 'function') showToast('কপি হয়েছে'); }
      }},
      {label:'শেয়ার', primary:true, onClick:function(v){
        if(!any(v)){ warn(); return false; }
        var text = hadithCopyBuild(d, opts);
        if(typeof shareTextOrCopy === 'function') shareTextOrCopy(text, d.label, 'শেয়ার করা যায়নি, কপি করা হয়েছে!');
        else if(navigator.share){ navigator.share({title:d.label, text:text}).catch(function(){}); }
      }}
    ]
  });
}
/* [HADITH-COPY-SHEET] end */

/* [HADITH-VIEW-OPTS] start — আরবি/বাংলা/ইংরেজি দেখানো-লুকানো, সব হাদিস কার্ডে একসাথে, localStorage-এ সেভ */
var HADITH_VIEW_KEY = 'qx_hadith_view_opts';
function hadithViewOpts(){
  var def = {ar:true, bn:true, en:true};
  try{
    var o = JSON.parse(localStorage.getItem(HADITH_VIEW_KEY) || 'null');
    if(o && typeof o === 'object'){ for(var k in def){ if(typeof o[k] === 'boolean') def[k] = o[k]; } }
  }catch(e){}
  if(!def.ar && !def.bn && !def.en) def.ar = true;
  return def;
}
function hadithApplyView(){
  var v = hadithViewOpts();
  ['ar','bn','en'].forEach(function(k){
    document.querySelectorAll('.ayah.hadith-local .' + k).forEach(function(el){ el.hidden = !v[k]; });
  });
}
function hadithViewSheet(){
  var v = hadithViewOpts();
  qxCheckSheet({
    title: 'অনুবাদ কাস্টমাইজ',
    rows: [
      {key:'ar', label:'আরবি', checked:v.ar},
      {key:'bn', label:'বাংলা অনুবাদ', checked:v.bn},
      {key:'en', label:'ইংরেজি অনুবাদ', checked:v.en}
    ],
    onChange: function(vals){
      if(!vals.ar && !vals.bn && !vals.en){
        if(typeof showToast === 'function') showToast('কমপক্ষে একটি চালু থাকতে হবে');
        return false;
      }
      try{ localStorage.setItem(HADITH_VIEW_KEY, JSON.stringify(vals)); }catch(e){}
      hadithApplyView();
    },
    actions: [{label:'ঠিক আছে', primary:true, onClick:function(){}}]
  });
}
window.hadithApplyView = hadithApplyView;
/* [HADITH-VIEW-OPTS] end */

// Ayat style e hadith card - play, hifz, pic banao, tafseer bad
function hadithLocalCard(book, chapterNo, h, chapterTitle){
  var hid = h.hadithnumber || h.arabicnumber || h.id || 0;
  var label = 'হাদিস ' + (typeof toBn==='function' ? toBn(hid) : hid);
  var ar = h.ar || h.arabic || '';
 var bn = String(h.bn || h.text || h.translation || '').replace(/^[\s\u0964]+/, '');
  var en = h.en || '';
  var bookInfo = (typeof HADITH_LOCAL_BOOKS!=='undefined' ? HADITH_LOCAL_BOOKS.find(function(item){return item.id===book;}) : null);
  var bookName = bookInfo ? bookInfo.name : book;
  var chapterName = chapterTitle || ('অধ্যায় ' + (typeof toBn==='function' ? toBn(chapterNo) : chapterNo));
  var refText = bookName + ' - ' + chapterName + ' - ' + label;

  // QX_HADITH theke extra title/topics thakle nibo
  var extra = null;
  try{
    if(typeof QX_HADITH!=='undefined'){
      var k1 = (book.charAt(0).toUpperCase()+book.slice(1).toLowerCase())+'|'+hid;
      var k2 = book+'|'+hid;
      var k3 = book.charAt(0).toUpperCase()+book.slice(1)+'|'+hid;
      extra = QX_HADITH[k1] || QX_HADITH[k2] || QX_HADITH[k3] || null;
    }
  }catch(e){}

  var d = document.createElement('div');
  d.className = 'ayah hadith-local';
  d.tabIndex = -1;
  d.setAttribute('aria-label', label + '। হাদিসের বিষয়বস্তু');
  d.dataset.key = book + ':' + chapterNo + ':' + hid;

  var no = document.createElement('div');
  no.className = 'no';
  var l = document.createElement('span');
  l.className = 'ayah-number';
  l.textContent = label;
  no.appendChild(l);

  var actions = document.createElement('div');
  actions.className = 'ayah-actions';
  var menuItems = [];
  var addMenu = function(rank, lbl, fn, cond){ var it=[lbl, fn, cond]; it.rank=rank; menuItems.push(it); };

  var copyBtn = document.createElement('button');
  copyBtn.className = 'icon-btn';
  copyBtn.title = 'হাদিস কপি করুন';
  copyBtn.textContent = '{{content_copy}}';
  copyBtn.onclick = function(){
    var text = '['+label+']\n'+ar+'\n\n'+bn+(en?'\n\n'+en:'')+'\n— '+refText+' — Quranix';
    if(typeof copyText==='function') copyText(text, 'হাদিস কপি হয়েছে!');
    else if(navigator.clipboard){ navigator.clipboard.writeText(text); if(typeof showToast==='function') showToast('কপি হয়েছে'); }
  };

  var shareBtn = document.createElement('button');
  shareBtn.type='button';
  shareBtn.className='icon-btn';
  shareBtn.title='হাদিস শেয়ার করুন';
  shareBtn.textContent='{{share}}';
  shareBtn.onclick = async function(){
    var text = '['+label+']\n'+ar+'\n\n'+bn+(en?'\n\n'+en:'')+'\n— '+refText+' — Quranix';
    if(typeof shareTextOrCopy==='function') await shareTextOrCopy(text, label, 'শেয়ার করা যায়নি, কপি করা হয়েছে!');
    else if(navigator.share){ try{ await navigator.share({title:label, text:text}); }catch(e){} }
  };

  var st = document.createElement('button');
  st.type='button';
  st.className='star';
  st.setAttribute('aria-label','সংরক্ষিত হাদিস');
  var key = 'hadith:'+book+':'+chapterNo+':'+hid;
  try{ st.textContent = (typeof savedHas==='function' && savedHas('hadith', key)) ? '{{star:f}}' : '{{star}}'; }catch(e){ st.textContent='{{star}}'; }
  st.onclick = function(){
    try{
      var on = savedToggle('hadith', key, {title:label, ar:ar, bn:bn, en:en, ref:refText, book:book, chapter:chapterNo, hid:hid});
      st.textContent = on ? '{{star:f}}' : '{{star}}';
      if(typeof showToast==='function') showToast(on?'সংরক্ষিত হয়েছে':'সংরক্ষণ সরানো হয়েছে');
    }catch(err){}
  };

  // Menu - NO play, NO hifz, NO pic banao, NO tafseer
  addMenu(10, function(){return '{{content_copy}} কাস্টম কপি';}, function(){
    hadithCopySheet({label:label, ar:ar, bn:bn, en:(h.en||''), refText:refText});
  });

    addMenu(20, function(){return '{{translate}} অনুবাদ কাস্টমাইজ';}, function(){ hadithViewSheet(); });

  // Quick row: ONLY saved, copy, share
  actions.appendChild(st);
  actions.appendChild(copyBtn);
  actions.appendChild(shareBtn);

  menuItems.sort(function(a,b){return (a.rank==null?50:a.rank)-(b.rank==null?50:b.rank);});
  if(menuItems.length){
    var more=document.createElement('button'); more.type='button'; more.className='more-btn'; more.title='আরও'; more.textContent='{{more_horiz}}';
    more.setAttribute('aria-haspopup','menu'); more.setAttribute('aria-expanded','false');
    var menu=document.createElement('div'); menu.className='ayah-menu'; menu.setAttribute('role','menu');
    var closeMenu=function(restore){ menu.classList.remove('open','open-up','align-left'); more.setAttribute('aria-expanded','false'); if(restore) more.focus(); };
    more.onclick=function(e){
      e.stopPropagation();
      var wasOpen=menu.classList.contains('open');
      document.querySelectorAll('.ayah-menu.open').forEach(function(m){ m.classList.remove('open','open-up','align-left'); var tr=m.parentElement&&m.parentElement.querySelector('.more-btn'); if(tr) tr.setAttribute('aria-expanded','false'); });
      if(wasOpen) return;
      menu.innerHTML='';
      menuItems.forEach(function(it){
        if(it[2] && !it[2]()) return;
        var itBtn=document.createElement('button'); itBtn.type='button'; itBtn.setAttribute('role','menuitem'); itBtn.textContent=it[0]();
        itBtn.onclick=function(ev){ ev.stopPropagation(); closeMenu(false); it[1](); };
        menu.appendChild(itBtn);
      });
      menu.classList.add('open'); more.setAttribute('aria-expanded','true');
      var rect=more.getBoundingClientRect();
      if(rect.right>window.innerWidth-12) menu.classList.add('align-left');
      if(rect.bottom+Math.min(menu.scrollHeight,320)>window.innerHeight-12 && rect.top>window.innerHeight/2) menu.classList.add('open-up');
      var first=menu.querySelector('button'); if(first) first.focus();
    };
    actions.appendChild(more);
    actions.appendChild(menu);
  }

  no.appendChild(actions);

  var arEl=document.createElement('div'); arEl.className='ar'; arEl.textContent=ar;
  var bnEl=document.createElement('div'); bnEl.className='bn'; bnEl.textContent=bn;
  var enEl=document.createElement('div'); enEl.className='en'; enEl.textContent=en;
  var ref=document.createElement('div'); ref.className='ref hadith-source';
  ref.textContent=bookName + ' · ' + chapterName;

  d.appendChild(no);
  if(extra && extra.title){
    var ttl=document.createElement('div'); ttl.className='hadith-title'; ttl.style.cssText='font-weight:700;color:var(--qx-main-color);margin:6px 0';
    ttl.textContent=extra.title;
    d.appendChild(ttl);
  }
  if(ar) d.appendChild(arEl);
  if(bn) d.appendChild(bnEl);
  if(en) d.appendChild(enEl);
  var vw = hadithViewOpts();
  arEl.hidden = !vw.ar; bnEl.hidden = !vw.bn; enEl.hidden = !vw.en;
  d.appendChild(ref);
  if(extra && extra.topics && extra.topics.length){
    var tp=document.createElement('div'); tp.className='ref hadith-topics'; tp.style.cssText=ref.style.cssText;
    tp.textContent='বিষয়: '+extra.topics.join(', ');
    d.appendChild(tp);
  }

  return d;
}

const HADITH_LOCAL_BOOKS = [
  {id:'bukhari', name:'সহিহ বুখারী', en:'Sahih Bukhari', chapters:98, start:0},
  {id:'muslim', name:'সহিহ মুসলিম', en:'Sahih Muslim', chapters:57, start:0},
  {id:'abudawud', name:'সুনানে আবু দাউদ', en:'Sunan Abu Dawud', chapters:43, start:1},
  {id:'tirmidhi', name:'জামে আত-তিরমিজি', en:'Jami at-Tirmidhi', chapters:49, start:1},
  {id:'nasai', name:'সুনানে নাসাঈ', en:'Sunan an-Nasai', chapters:52, start:0},
  {id:'ibnmajah', name:'সুনানে ইবনে মাজাহ', en:'Sunan Ibn Majah', chapters:38, start:0}
];

async function loadLocalHadithChapter(book, chapterId){
  var url = 'data/hadith/'+book+'/chapter-'+chapterId+'.js';
  try{
    var res = await fetch(url);
    if(!res.ok) throw new Error('HTTP '+res.status);
    var text = await res.text();

    // 1) chunk format: "export const chapter = {...}; export const hadiths = [...];"
    //    prothome "hadiths =" khuje tar por-er '[' theke shesh ']' porjonto nibo (chapter object er vitore '[' thakleo bhul hobe na)
    var m = text.match(/export\s+(?:const|let|var)\s+hadiths\s*=\s*/) || text.match(/hadiths\s*=\s*/);
    var start = text.indexOf('[', m ? m.index + m[0].length - 1 : 0);
    var end = text.lastIndexOf(']');
    if(start < 0 || end <= start) throw new Error('array bounds not found');
    var raw = text.slice(start, end + 1);

    // 2) age strict JSON, na hole JS array literal hishebe (unquoted key, trailing comma, single quote thakleo cholbe)
    var arr;
    try{ arr = JSON.parse(raw); }
    catch(e1){ arr = (new Function('"use strict"; return (' + raw + ');'))(); }

    return Array.isArray(arr) ? arr : [];
  }catch(e){
    console.error('[hadith] load failed', book, chapterId, e);
    return [];
  }
}

async function loadLocalHadithMeta(book){
  try{
    var res = await fetch('data/hadith/'+book+'/meta.json');
    if(!res.ok) return null;
    return await res.json();
  }catch(e){ return null; }
}

async function loadLocalHadithChapters(book){
  try{
    var res = await fetch('data/hadith/'+book+'/chapters.json');
    if(!res.ok) return [];
    return await res.json();
  }catch(e){ return []; }
}

function renderLocalHadithBooks(){
  if(typeof showOther==='function') showOther('{{i_hadith}} হাদিস - কুতুবুস সিত্তাহ');
  var appEl=document.getElementById('app');
  appEl.innerHTML='';
  var info=document.createElement('div'); info.className='note'; info.style.textAlign='center';
  info.textContent='৬টি সহিহ গ্রন্থ - অফলাইন chunk থেকে (data/hadith/)';
  appEl.appendChild(info);

  var grid=document.createElement('div'); grid.className='hadith-books-grid';
  HADITH_LOCAL_BOOKS.forEach(function(b){
    var card=document.createElement('button'); card.type='button'; card.className='hadith-book-card';
    card.innerHTML='<span class="t-ic" style="display:grid;place-items:center;width:38px;height:38px;margin:0 auto 9px;border-radius:12px;background:var(--qx-main-soft);color:var(--qx-main-color)">{{menu_book}}</span><b>'+b.name+'</b><small>'+(typeof toBn==='function'?toBn(b.chapters):b.chapters)+' অধ্যায়</small>';
    card.onclick=function(){ openLocalHadithBook(b.id); };
    grid.appendChild(card);
  });
  appEl.appendChild(grid);
}

async function openLocalHadithBook(bookId){
  var book = HADITH_LOCAL_BOOKS.find(function(b){return b.id===bookId;});
  if(!book) return;
  if(typeof showOther==='function') showOther('{{i_hadith}} '+book.name);
  var appEl=document.getElementById('app'); appEl.innerHTML='';
  var back=document.createElement('button'); back.className='dl-btn ghost'; back.textContent='{{chevron_left}} সব গ্রন্থ';
  back.onclick=function(){ renderLocalHadithBooks(); };
  appEl.appendChild(back);

  var chapters = await loadLocalHadithChapters(bookId);
  if(!chapters.length){
    var meta = await loadLocalHadithMeta(bookId);
    if(meta && meta.chapters) chapters = meta.chapters;
  }

  var list=document.createElement('div'); list.style.marginTop='12px';
  chapters.forEach(function(ch){
    var item=document.createElement('div'); item.className='hadith-item';
    item.style.cssText='padding:12px;border:1px solid var(--qx-border);border-radius:12px;margin-bottom:8px;cursor:pointer;background:var(--qx-card-bg)';
    item.innerHTML='<b>'+(typeof toBn==='function'?toBn(ch.id):ch.id)+'. '+ (ch.name_bn || ch.name_en) +'</b><div class="ref" style="font-size:var(--qx-fs-xs);color:var(--qx-meta-color);margin-top:4px">'+(ch.name_en||'')+'</div>';
    item.onclick=function(){ openLocalHadithChapter(bookId, ch.id); };
    list.appendChild(item);
  });
  appEl.appendChild(list);
}

async function openLocalHadithChapter(bookId, chapterId){
  var book = HADITH_LOCAL_BOOKS.find(function(b){return b.id===bookId;});
  if(typeof showOther==='function') showOther('{{i_hadith}} '+(book?book.name:bookId)+' - অধ্যায় '+(typeof toBn==='function'?toBn(chapterId):chapterId));
  var appEl=document.getElementById('app'); appEl.innerHTML='লোড হচ্ছে…';
  var hadiths = await loadLocalHadithChapter(bookId, chapterId);
  appEl.innerHTML='';
  var chapters = await loadLocalHadithChapters(bookId);
  if(!chapters.length){
    var meta = await loadLocalHadithMeta(bookId);
    if(meta && Array.isArray(meta.chapters)) chapters = meta.chapters;
  }
  var chapterInfo = chapters.find(function(ch){ return String(ch.id)===String(chapterId); });
  var chapterTitle = chapterInfo ? (chapterInfo.name_bn || chapterInfo.name_en || '') : '';

  if(!hadiths.length){
    var empty=document.createElement('div'); empty.className='note'; empty.textContent='এই অধ্যায়ে কোনো হাদিস পাওয়া যায়নি।';
    appEl.appendChild(empty); return;
  }

  hadiths.forEach(function(h){
    var card = hadithLocalCard(bookId, chapterId, h, chapterTitle);
    appEl.appendChild(card);
  });
}

// expose globally
window.hadithLocalCard = hadithLocalCard;
window.renderLocalHadithBooks = renderLocalHadithBooks;
window.openLocalHadithBook = openLocalHadithBook;
window.openLocalHadithChapter = openLocalHadithChapter;
window.HADITH_LOCAL_BOOKS = HADITH_LOCAL_BOOKS;
