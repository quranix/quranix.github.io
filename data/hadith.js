/* js/hadith.js
   WHAT IT IS: hadith local chunk loader + ayat-style card (no play, hifz, pic, tafseer)
   LOADS AFTER: js/quran.js
   LOADS BEFORE: js/app-core.js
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
function hadithCopySheet(d){
  var old = document.getElementById('hadithCopySheet'); if(old) old.remove();
  var opts = hadithCopyOpts();
  var ov = document.createElement('div'); ov.id='hadithCopySheet';
  ov.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.4);display:flex;align-items:flex-end;justify-content:center';
  var box = document.createElement('div');
  box.style.cssText='width:100%;max-width:480px;background:var(--qx-card-bg,#fff);color:inherit;border-radius:18px 18px 0 0;padding:16px;box-sizing:border-box';
  box.onclick = function(e){ e.stopPropagation(); };
  var ttl = document.createElement('div'); ttl.style.cssText='font-weight:700;margin-bottom:10px'; ttl.textContent='\u0995\u09be\u09b8\u09cd\u099f\u09ae \u0995\u09aa\u09bf';
  box.appendChild(ttl);
  var fields = [['title','\u09b6\u09bf\u09b0\u09cb\u09a8\u09be\u09ae (\u09a8\u09be\u09ae \u0993 \u09a8\u09ae\u09cd\u09ac\u09b0)'],['ar','\u0986\u09b0\u09ac\u09bf'],['bn','\u09ac\u09be\u0982\u09b2\u09be \u0985\u09a8\u09c1\u09ac\u09be\u09a6'],['en','\u0987\u0982\u09b0\u09c7\u099c\u09bf \u0985\u09a8\u09c1\u09ac\u09be\u09a6'],['ref','\u09b8\u09c2\u09a4\u09cd\u09b0']];
  fields.forEach(function(f){
    if(f[0]==='en' && !d.en) return;
    var row = document.createElement('label'); row.style.cssText='display:flex;align-items:center;gap:10px;padding:8px 0;cursor:pointer';
    var cb = document.createElement('input'); cb.type='checkbox'; cb.checked = !!opts[f[0]];
    cb.onchange = function(){ opts[f[0]] = cb.checked; try{ localStorage.setItem(HADITH_COPY_KEY, JSON.stringify(opts)); }catch(e){} };
    var sp = document.createElement('span'); sp.textContent = f[1];
    row.appendChild(cb); row.appendChild(sp); box.appendChild(row);
  });
  var btns = document.createElement('div'); btns.style.cssText='display:flex;gap:8px;margin-top:12px';
  var mk = function(txt, fn){ var b=document.createElement('button'); b.type='button'; b.className='dl-btn'; b.style.flex='1'; b.textContent=txt; b.onclick=fn; return b; };
  var close = function(){ ov.remove(); };
  var hasAny = function(){ return opts.title||opts.ar||opts.bn||opts.en||opts.ref; };
  var warn = function(){ if(typeof showToast==='function') showToast('\u0985\u09a8\u09cd\u09a4\u09a4 \u098f\u0995\u099f\u09bf \u0998\u09b0 \u09ac\u09c7\u099b\u09c7 \u09a8\u09bf\u09a8'); };
  btns.appendChild(mk('\u0995\u09aa\u09bf', function(){
    if(!hasAny()){ warn(); return; }
    var text = hadithCopyBuild(d, opts);
    if(typeof copyText==='function') copyText(text, '\u09b9\u09be\u09a6\u09bf\u09b8 \u0995\u09aa\u09bf \u09b9\u09af\u09bc\u09c7\u099b\u09c7!');
    else if(navigator.clipboard){ navigator.clipboard.writeText(text); if(typeof showToast==='function') showToast('\u0995\u09aa\u09bf \u09b9\u09af\u09bc\u09c7\u099b\u09c7'); }
    close();
  }));
  btns.appendChild(mk('\u09b6\u09c7\u09af\u09bc\u09be\u09b0', async function(){
    if(!hasAny()){ warn(); return; }
    var text = hadithCopyBuild(d, opts);
    close();
    if(typeof shareTextOrCopy==='function') await shareTextOrCopy(text, d.label, '\u09b6\u09c7\u09af\u09bc\u09be\u09b0 \u0995\u09b0\u09be \u09af\u09be\u09af\u09bc\u09a8\u09bf, \u0995\u09aa\u09bf \u0995\u09b0\u09be \u09b9\u09af\u09bc\u09c7\u099b\u09c7!');
    else if(navigator.share){ try{ await navigator.share({title:d.label, text:text}); }catch(e){} }
  }));
  box.appendChild(btns);
  ov.appendChild(box);
  ov.onclick = close;
  document.body.appendChild(ov);
}

// Ayat style e hadith card - play, hifz, pic banao, tafseer bad
function hadithLocalCard(book, chapterNo, h, chapterTitle){
  var hid = h.hadithnumber || h.arabicnumber || h.id || 0;
  var label = 'হাদিস ' + (typeof toBn==='function' ? toBn(hid) : hid);
  var ar = h.ar || h.arabic || '';
  var bn = h.bn || h.text || h.translation || '';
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
  var readKey = 'hadith|local-'+book+'|'+chapterNo+'|'+hid;
  try{ st.textContent = (typeof savedHas==='function' && savedHas('hadith', key)) ? '{{star:f}}' : '{{star}}'; }catch(e){ st.textContent='{{star}}'; }
  st.onclick = function(){
    try{
      var on = savedToggle('hadith', key, {title:label, ar:ar, bn:bn, en:en, ref:refText, book:book, chapter:chapterNo, hid:hid});
      st.textContent = on ? '{{star:f}}' : '{{star}}';
      if(typeof showToast==='function') showToast(on?'সংরক্ষিত হয়েছে':'সংরক্ষণ সরানো হয়েছে');
    }catch(err){}
  };

  // Menu - NO play, NO hifz, NO pic banao, NO tafseer
  addMenu(5, function(){
    return (typeof hadithReadHas==='function' && hadithReadHas(readKey))
      ? '{{check_circle:f}} পড়া হয়নি চিহ্নিত'
      : '{{check_circle}} পড়া হয়েছে চিহ্নিত';
  }, function(){
    if(typeof hadithReadToggle!=='function') return;
    var on=hadithReadToggle(readKey,{title:label,book:bookName,ar:ar,bn:bn,en:en,ref:refText});
    if(typeof showToast==='function') showToast(on?'পড়া হয়েছে হিসেবে মার্ক করা হয়েছে':'মার্ক সরানো হয়েছে');
  });
  addMenu(10, function(){return '{{content_copy}} কাস্টম কপি';}, function(){
    hadithCopySheet({label:label, ar:ar, bn:bn, en:(h.en||''), refText:refText});
  });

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

function hadithLocalBookInfo(bookId){
  return HADITH_LOCAL_BOOKS.find(function(book){ return book.id===bookId; }) || null;
}
function normalizeLocalHadithChapters(bookId, raw){
  var book=hadithLocalBookInfo(bookId);
  if(!book || !Array.isArray(raw) || !raw.length || raw.length>book.chapters) return [];
  var seen=new Set(), clean=[];
  for(var i=0;i<raw.length;i++){
    var row=raw[i];
    if(!row || typeof row!=='object' || Array.isArray(row)) return [];
    var id=Number(row.id);
    if(!Number.isInteger(id) || id<book.start || id>=book.start+book.chapters || seen.has(id)) return [];
    if((row.name_bn!==undefined && typeof row.name_bn!=='string') ||
       (row.name_en!==undefined && typeof row.name_en!=='string')) return [];
    var bn=String(row.name_bn||'').trim(), en=String(row.name_en||'').trim();
    if(bn.length>200 || en.length>200) return [];
    var hadithCount=row.hadith_count===undefined?0:Number(row.hadith_count);
    if(!Number.isInteger(hadithCount) || hadithCount<0 || hadithCount>100000) return [];
    seen.add(id);
    clean.push({id:id,name_bn:bn,name_en:en,hadith_count:hadithCount});
  }
  return clean;
}
function normalizeLocalHadithRows(raw){
  if(!Array.isArray(raw) || !raw.length || raw.length>10000) return null;
  for(var i=0;i<raw.length;i++){
    var row=raw[i];
    if(!row || typeof row!=='object' || Array.isArray(row)) return null;
    var ar=row.ar!==undefined?row.ar:row.arabic;
    var bn=row.bn!==undefined?row.bn:(row.text!==undefined?row.text:row.translation);
    if(typeof ar!=='string' || !ar.trim() || ar.length>30000 ||
       typeof bn!=='string' || !bn.trim() || bn.length>50000) return null;
    if(row.en!==undefined && typeof row.en!=='string') return null;
    if(row.en && row.en.length>30000) return null;
  }
  return raw;
}

// chunk file er text theke hadith array ber kore (download + reader duitai eta use kore)
function parseLocalHadithText(text){
  // Chunk data is JSON inside an ES module declaration; never execute it as JavaScript.
  var m = text.match(/export\s+(?:const|let|var)\s+hadiths\s*=\s*/) || text.match(/hadiths\s*=\s*/);
  if(!m) throw new Error('hadiths declaration not found');

  var start = text.indexOf('[', m.index + m[0].length - 1);
  var end = text.lastIndexOf(']');
  if(start < 0 || end <= start) throw new Error('array bounds not found');

  var arr = JSON.parse(text.slice(start, end + 1));
  var validated = normalizeLocalHadithRows(arr);
  if(!validated) throw new Error('hadiths data failed schema validation');
  return validated;
}

async function loadLocalHadithChapter(book, chapterId){
  var bookInfo=hadithLocalBookInfo(book), chapter=Number(chapterId);
  if(!bookInfo || !Number.isInteger(chapter) || chapter<bookInfo.start || chapter>=bookInfo.start+bookInfo.chapters) return [];
  try{
    if(window.quranixPackageStore && window.quranixPackageStore.getLocalHadith){
      var stored = await window.quranixPackageStore.getLocalHadith(book, chapter);
      var checked = normalizeLocalHadithRows(stored);
      if(checked) return checked;
    }
  }catch(e0){}
  var url = 'data/hadith/'+bookInfo.id+'/chapter-'+chapter+'.js';
  try{
    var res = await fetch(url);
    if(!res.ok) throw new Error('HTTP '+res.status);
    return parseLocalHadithText(await res.text());
  }catch(e){
    console.error('[hadith] load failed', book, chapter, e);
    return [];
  }
}

async function loadLocalHadithMeta(book){
  var bookInfo=hadithLocalBookInfo(book);
  if(!bookInfo) return null;
  try{
    var res = await fetch('data/hadith/'+bookInfo.id+'/meta.json');
    if(!res.ok) return null;
    var raw=await res.json();
    if(!raw || typeof raw!=='object' || Array.isArray(raw)) return null;
    var chapters=normalizeLocalHadithChapters(bookInfo.id,raw.chapters);
    if(!chapters.length) return null;
    var totalHadith=Number(raw.totalHadith);
    return {
      collection:bookInfo.id,
      totalChapters:Number.isInteger(Number(raw.totalChapters))?Number(raw.totalChapters):chapters.length,
      totalHadith:Number.isInteger(totalHadith)&&totalHadith>=0?totalHadith:0,
      chapters:chapters
    };
  }catch(e){ return null; }
}

async function loadLocalHadithChapters(book){
  var bookInfo=hadithLocalBookInfo(book);
  if(!bookInfo) return [];
  var best=[];
  try{
    var res = await fetch('data/hadith/'+bookInfo.id+'/chapters.json');
    if(res.ok) best=normalizeLocalHadithChapters(bookInfo.id,await res.json());
  }catch(e){}
  try{
    var meta=await loadLocalHadithMeta(bookInfo.id);
    if(meta && Array.isArray(meta.chapters) && meta.chapters.length>best.length) best=meta.chapters;
  }catch(e1){}
  try{
    if(window.quranixPackageStore && window.quranixPackageStore.getLocalHadithChapters){
      var stored = await window.quranixPackageStore.getLocalHadithChapters(bookInfo.id);
      var checked=normalizeLocalHadithChapters(bookInfo.id,stored);
      if(checked.length>best.length) best=checked;
    }
  }catch(e2){}
  return best;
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
    var icon=document.createElement('span'); icon.className='t-ic'; icon.style.cssText='display:grid;place-items:center;width:38px;height:38px;margin:0 auto 9px;border-radius:12px;background:var(--qx-main-soft);color:var(--qx-main-color)'; icon.textContent='{{menu_book}}';
    var name=document.createElement('b'); name.textContent=String(b.name || '');
    var count=document.createElement('small'); count.textContent=(typeof toBn==='function'?toBn(b.chapters):b.chapters)+' অধ্যায়';
    card.appendChild(icon); card.appendChild(name); card.appendChild(count);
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
    var chapterHeading=document.createElement('b');
    chapterHeading.textContent=(typeof toBn==='function'?toBn(ch.id):ch.id)+'. '+(ch.name_bn || ch.name_en || '');
    var chapterEnglish=document.createElement('div');
    chapterEnglish.className='ref';
    chapterEnglish.style.cssText='font-size:var(--qx-fs-xs);color:var(--qx-meta-color);margin-top:4px';
    chapterEnglish.textContent=ch.name_en || '';
    item.appendChild(chapterHeading);
    item.appendChild(chapterEnglish);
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
window.parseLocalHadithText = parseLocalHadithText;
window.renderLocalHadithBooks = renderLocalHadithBooks;
window.openLocalHadithBook = openLocalHadithBook;
window.openLocalHadithChapter = openLocalHadithChapter;
window.HADITH_LOCAL_BOOKS = HADITH_LOCAL_BOOKS;
window.normalizeLocalHadithChapters = normalizeLocalHadithChapters;
window.normalizeLocalHadithRows = normalizeLocalHadithRows;
