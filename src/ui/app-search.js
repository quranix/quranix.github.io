// [APP SEARCH + QURAN SEARCH] start
(function(){
  const overlay=document.getElementById('gridPopupOverlay');
  const box=document.getElementById('gridPopupBox');
  const qEl=document.getElementById('q');
  if(!overlay||!box) return;
  function closePopup(){ overlay.classList.remove('open'); box.innerHTML=''; box.classList.remove('wide','wide-fixed','qx-global-search','qx-quran-search'); box.removeAttribute('role'); box.removeAttribute('aria-modal'); box.removeAttribute('aria-label'); }
  function head(title){ return '<div class="pp-header"><h3>'+title+'</h3><button type="button" class="pp-close" aria-label="বন্ধ করুন" onclick="document.getElementById(\'gridPopupOverlay\').classList.remove(\'open\')">{{close}}</button></div>'; }
    var BN_SURAH=['আল-ফাতিহা','আল-বাকারা','আলে ইমরান','আন-নিসা','আল-মায়িদা','আল-আনআম','আল-আরাফ','আল-আনফাল','আত-তাওবা','ইউনুস','হুদ','ইউসুফ','আর-রাদ','ইবরাহীম','আল-হিজর','আন-নাহল','বনি ইসরাঈল','আল-কাহফ','মারইয়াম','ত্বা-হা','আল-আম্বিয়া','আল-হাজ্জ','আল-মুমিনুন','আন-নূর','আল-ফুরকান','আশ-শুআরা','আন-নামল','আল-কাসাস','আল-আনকাবুত','আর-রূম','লুকমান','আস-সাজদা','আল-আহযাব','সাবা','ফাতির','ইয়াসীন','আস-সাফফাত','সোয়াদ','আয-যুমার','গাফির','ফুসসিলাত','আশ-শূরা','আয-যুখরুফ','আদ-দুখান','আল-জাসিয়া','আল-আহকাফ','মুহাম্মাদ','আল-ফাতহ','আল-হুজুরাত','ক্বাফ','আয-যারিয়াত','আত-তূর','আন-নাজম','আল-ক্বামার','আর-রাহমান','আল-ওয়াকিয়া','আল-হাদীদ','আল-মুজাদালা','আল-হাশর','আল-মুমতাহিনা','আস-সাফ','আল-জুমুআ','আল-মুনাফিকুন','আত-তাগাবুন','আত-তালাক','আত-তাহরীম','আল-মুলক','আল-কালাম','আল-হাক্কাহ','আল-মাআরিজ','নূহ','আল-জিন','আল-মুয্যাম্মিল','আল-মুদ্দাসসির','আল-কিয়ামাহ','আদ-দাহর','আল-মুরসালাত','আন-নাবা','আন-নাযিআত','আবাসা','আত-তাকউীর','আল-ইনফিতার','আল-মুতাফফিফীন','আল-ইনশিক্বাক','আল-বুরূজ','আত-তারিক','আল-আ\'লা','আল-গাশিয়া','আল-ফাজর','আল-বালাদ','আশ-শামস','আল-লাইল','আদ-দুহা','আল-ইনশিরাহ','আত-তীন','আল-আলাক','আল-কদর','আল-বাইয়্যিনাহ','আয-যিলযাল','আল-আদিয়াত','আল-কারিআ','আত-তাকাসুর','আল-আসর','আল-হুমাযাহ','আল-ফীল','কুরাইশ','আল-মাউন','আল-কাউসার','আল-কাফিরুন','আন-নাসর','আল-মাসাদ','আল-ইখলাস','আল-ফালাক','আন-নাস'];
    window.QX_BN_SURAH=BN_SURAH;
    // ---- SEARCH : 2 modes ----
    var searchMode='word';
    function isGlobalSearchContext(){
      return mode==='home' || mode==='more';
    }
    function saveCompletedSearch(){
      var input=document.getElementById('ppWordInput');
      var query=input?input.value.trim():'';
      if(query.length>=2 && window.qxSearchHistory) window.qxSearchHistory.pushHistory(query);
    }
    function renderSearchPopup(){
      var isGlobalSearch = isGlobalSearchContext();
      var activeSearchMode = isGlobalSearch ? 'word' : searchMode;
      box.classList.add('wide');
      box.classList.toggle('wide-fixed', activeSearchMode==='word');
      box.classList.toggle('qx-global-search', isGlobalSearch);
      box.classList.toggle('qx-quran-search', !isGlobalSearch);
  
      var tabsMarkup = isGlobalSearch ? '' :
        '<div class="pp-tabs" role="tablist" aria-label="সার্চের ধরন"><button id="ppTabWord" type="button" role="tab" aria-controls="ppSearchBody" tabindex="'+(searchMode==='word'?'0':'-1')+'" aria-selected="'+(searchMode==='word'?'true':'false')+'" class="'+(searchMode==='word'?'on':'')+'">শব্দ দিয়ে</button><button id="ppTabNum" type="button" role="tab" aria-controls="ppSearchBody" tabindex="'+(searchMode==='num'?'0':'-1')+'" aria-selected="'+(searchMode==='num'?'true':'false')+'" class="'+(searchMode==='num'?'on':'')+'">সূরা ও আয়াত</button></div>';
  
      var introMarkup = isGlobalSearch ?
        '<div class="qx-global-search-intro"><span class="ms" aria-hidden="true">explore</span><div><b>সবকিছু এক জায়গায় খুঁজুন</b><small>কুরআন, দোয়া, হাদিস, শব্দার্থ ও Quranix-এর অন্যান্য বিষয়</small></div></div>' : '';
  
      box.innerHTML = head((isGlobalSearch?'{{manage_search}} ':'{{search}} ')+(isGlobalSearch?'অ্যাপ সার্চ':'কুরআন সার্চ')) +
        introMarkup + tabsMarkup + '<div id="ppSearchBody"></div>';
  
      if(!isGlobalSearch){
        document.getElementById('ppTabWord').onclick=function(){ searchMode='word'; renderSearchPopup(); };
        document.getElementById('ppTabNum').onclick=function(){ searchMode='num'; renderSearchPopup(); };
      }
  
      const body = document.getElementById('ppSearchBody');
      if(activeSearchMode==='word'){
        var inputMarkup = isGlobalSearch
          ? '<label class="qx-global-search-field"><span class="ms" aria-hidden="true">search</span><input class="pp-input" id="ppWordInput" type="search" autocomplete="off" aria-label="Quranix-এর সব কনটেন্ট খুঁজুন" placeholder="কী খুঁজছেন?"></label>'
          : '<input class="pp-input" id="ppWordInput" type="search" autocomplete="off" aria-label="যেকোনো শব্দ, সূরা বা আয়াত নম্বর দিয়ে সার্চ করুন" placeholder="যেকোনো শব্দ, সূরা বা আয়াত নম্বর দিয়ে সার্চ করুন">';
        body.innerHTML=inputMarkup+'<div id="ppWordStatus" role="status" aria-live="polite" aria-atomic="true" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap">শব্দ লিখলে মিল এখানে দেখাবে।</div><div id="ppWordResults" role="group" aria-label="সার্চের ফলাফল"></div>';
        const inp = document.getElementById('ppWordInput');
        inp.focus();
        doWordSearch('');
        inp.oninput=function(){ doWordSearch(inp.value.trim()); };
        inp.addEventListener('keydown',function(event){ if(event.key==='Enter') saveCompletedSearch(); });
      } else {
        renderNumSearch(body);
      }
    }
    function makeSearchResultsKeyboardAccessible(root, activate){
      if(!root) return;
      var items=Array.prototype.slice.call(root.querySelectorAll('.pp-result'));
      items.forEach(function(el,index){
        el.setAttribute('role','button');
        el.setAttribute('tabindex','0');
        el.setAttribute('aria-keyshortcuts','Enter Space ArrowDown ArrowUp');
        el.onkeydown=function(e){
          if(e.key==='Enter'||e.key===' '){ e.preventDefault(); activate(el); }
          else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
            e.preventDefault(); var next=index+(e.key==='ArrowDown'?1:-1);
            if(items[next]) items[next].focus();
          } else if(e.key==='Home'&&items.length){ e.preventDefault(); items[0].focus(); }
          else if(e.key==='End'&&items.length){ e.preventDefault(); items[items.length-1].focus(); }
        };
      });
    }
    function normalizeQuranSearch(value){
      return String(value==null?'':value).normalize('NFKC').toLowerCase()
        .replace(/[ً-ٰٟۖ-ۭـ]/g,'')
        .replace(/[০-৯]/g,function(c){return String(c.charCodeAt(0)-0x09E6);})
        .replace(/[٠-٩]/g,function(c){return String(c.charCodeAt(0)-0x0660);})
        .replace(/[\s\-_’'`.,:;\/]+/g,'').trim();
    }
    function renderNumSearch(body){
      var list=(typeof surahs!=='undefined'&&surahs&&surahs.length)?surahs:BN_SURAH.map(function(n,i){ return {number:i+1,englishName:n,englishNameTranslation:'',name:'',numberOfAyahs:286}; });
      function toAscii(t){ return String(t).replace(/[\u09E6-\u09EF]/g,function(c){return c.charCodeAt(0)-0x09E6;}).replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-0x0660;}).replace(/[\u06F0-\u06F9]/g,function(c){return c.charCodeAt(0)-0x06F0;}); }
      function norm(t){ return String(t).toLowerCase().replace(/[\s\-_'\u2019`.,:;\/]/g,''); }
      function bn(n){ return BN_SURAH[n-1]||''; }
      function num(n){ return typeof toBn==='function'?toBn(n):n; }
      body.innerHTML='<div class="pp-row"><select class="pp-input" id="ppSurahSel" aria-label="সূরা নির্বাচন করুন" style="flex:2"></select><select class="pp-input" id="ppAyahSel" aria-label="আয়াত নির্বাচন করুন" style="flex:1"></select></div>'+
        '<button class="pp-btn" id="ppGoBtn" type="button">যান {{chevron_right}}</button>';
      const ss = document.getElementById('ppSurahSel'), as=document.getElementById('ppAyahSel');
      // Surah names may come from a remote API; assign them as text, never as HTML.
      ss.textContent = "";
      list.forEach(function(s){
        const option = document.createElement("option");
        option.value = String(Number(s.number));
        option.textContent = String(s.number) + ". " + (bn(s.number) || String(s.englishName || "")) + " · " + String(s.englishName || "");
        ss.appendChild(option);
      });
      function fillAyah(){
        var selectedNumber=parseInt(ss.value,10);
        var s=list.find(function(item){return Number(item.number)===selectedNumber;});
        var n=s?Number(s.numberOfAyahs):286;
        if(!Number.isInteger(n) || n<1 || n>286) n=286;
        var h='<option value="0">আয়াত</option>';
        for (let i=1;i<=n;i++) h+='<option value="'+i+'">আয়াত '+i+'</option>';
        as.innerHTML=h;
      }
      ss.onchange=fillAyah; fillAyah();
      function go(s,a){ closePopup(); if(typeof openSurah!=='function') return; if(a) openSurah(s,0,a); else openSurah(s); }
      document.getElementById('ppGoBtn').onclick=function(){ go(parseInt(ss.value,10),parseInt(as.value,10)||0); };
  
    }
    // ---- Gray highlight of the typed word / number inside results ----
    function buildHighlightRegex(query){
      var tokens = String(query==null?'':query).normalize('NFKC').split(/[\s:,\-]+/).filter(Boolean);
      tokens.sort(function(a,b){ return b.length-a.length; });
      var parts = [];
      tokens.forEach(function(tok){
        var ascii = tok.replace(/[০-৯]/g,function(c){return String(c.charCodeAt(0)-0x09E6);}).replace(/[٠-٩]/g,function(c){return String(c.charCodeAt(0)-0x0660);}).replace(/[۰-۹]/g,function(c){return String(c.charCodeAt(0)-0x06F0);});
        if(/^[0-9]+$/.test(ascii)){
          var bnDigits = ascii.replace(/[0-9]/g,function(d){return String.fromCharCode(0x09E6+Number(d));});
          parts.push('(?<![0-9০-৯])'+ascii+'(?![0-9০-৯])');
          parts.push('(?<![0-9০-৯])'+bnDigits+'(?![0-9০-৯])');
        } else {
          parts.push(tok.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
        }
      });
      if(!parts.length) return null;
      try{ return new RegExp(parts.join('|'),'gi'); }catch(e){ return null; }
    }
    function hl(text, re){
      text = String(text==null?'':text).normalize('NFKC');
      if(!re) return qxEscapeHtml(text);
      var out = '', last = 0, m;
      re.lastIndex = 0;
      while((m = re.exec(text)) !== null){
        if(m[0] === ''){ re.lastIndex++; continue; }
        out += qxEscapeHtml(text.slice(last,m.index))+'<mark class="pp-hl">'+qxEscapeHtml(m[0])+'</mark>';
        last = m.index+m[0].length;
      }
      return out+qxEscapeHtml(text.slice(last));
    }
    function hlSnippet(text, re, max){
      text = String(text==null?'':text).normalize('NFKC');
      var start = 0;
      if(re){
        re.lastIndex = 0;
        var m = re.exec(text);
        if(m && m.index > 30) start = m.index-30;
      }
      var part = text.slice(start,start+max);
      return (start>0?'…':'')+hl(part,re)+(start+max<text.length?'…':'');
    }
  
    var globalTranslationIndexCache = Object.create(null);
    var globalSearchSequence = 0;
    async function getGlobalTranslationIndex(edition){
      if(globalTranslationIndexCache[edition]) return globalTranslationIndexCache[edition];
      var promise=(async function(){
        var all=[];
        if(!window.quranixPackageStore || typeof window.quranixPackageStore.getTranslation!=='function') return all;
        var next=1, workers=[];
        async function worker(){
          while(next<=114){
            var surahNo=next++;
            try{
              var chapter=await window.quranixPackageStore.getTranslation(edition,surahNo);
              if(Array.isArray(chapter)){
                var meta=(typeof LOCAL!=='undefined'&&LOCAL&&LOCAL.meta)?LOCAL.meta[surahNo-1]:null;
                var surah=(typeof surahs!=='undefined'&&surahs)?surahs.find(function(x){return Number(x.number)===surahNo;}):null;
                chapter.forEach(function(row){
                  var text=row && (row.bn||row.text||row.translation||'');
                  if(text) all.push({surah:surahNo,ayah:Number(row.no)||0,name:(meta&&meta.en)||(surah&&surah.englishName)||('সূরা '+surahNo),text:String(text)});
                });
              }
            }catch(e){}
          }
        }
        for(var i=0;i<6;i++) workers.push(worker());
        await Promise.all(workers);
        return all;
      })();
      globalTranslationIndexCache[edition]=promise;
      try{return await promise;}catch(e){delete globalTranslationIndexCache[edition];return [];}
    }
    async function appendGlobalTranslationResults(query,hre,host,sequence){
      if(!host || String(query).trim().length<2 || typeof currentEdition==='undefined' || currentEdition==='bn.bengali' || !window.quranixPackageStore) return;
      var edition=currentEdition;
      var rows=await getGlobalTranslationIndex(edition);
      if(sequence!==globalSearchSequence || !host.isConnected) return;
      var q=normalizeQuranSearch(query), matches=[];
      for(var i=0;i<rows.length && matches.length<8;i++){
        var r=rows[i];
        if(normalizeQuranSearch(r.text).includes(q)){
          matches.push('<div class="pp-result" data-ayah="'+r.surah+':'+r.ayah+'" role="button" tabindex="0"><b>'+hl(r.name,hre)+' · আয়াত '+hl(r.ayah,hre)+'</b><small>'+hlSnippet(r.text,hre,125)+'</small></div>');
        }
      }
      if(matches.length){
        host.innerHTML='<div class="pp-mini" style="margin:14px 0 6px;font-weight:800;color:var(--qx-main-color)">নির্বাচিত অনুবাদ · '+(typeof toBn==='function'?toBn(matches.length):matches.length)+'</div>'+matches.join('');
        host.querySelectorAll('[data-ayah]').forEach(function(el){
          var activate=function(){var p=el.dataset.ayah.split(':');if(typeof openSurah==='function')openSurah(Number(p[0]),0,Number(p[1]));};
          el.onclick=activate;
          el.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();activate();}};
        });
        var status=document.getElementById('ppWordStatus');
        if(status){var total=document.querySelectorAll('#ppWordResults [data-surah],#ppWordResults [data-ayah],#ppWordResults [data-global]').length;status.textContent='মোট '+total+'টি ফলাফল দেখানো হয়েছে।';}
      }
    }
  
    // ---- GLOBAL CONTENT SEARCH (Home + More) ----
    function globalSearchMatch(query, fields){
      var q=normalizeQuranSearch(query);
      if(!q) return false;
      return fields.some(function(v){ return normalizeQuranSearch(v).includes(q); });
    }
  
    // Query-driven Hadith search: load small chapter batches and retain them in memory.
    var globalHadithChapterCache = Object.create(null);
    var globalHadithMetaCache = Object.create(null);
    var globalHadithMetaPromise = null;
    var globalHadithChapterTasks = null;
    var globalHadithSearchPromise = null;
    var globalHadithActiveSearch = null;
    var globalHadithIndexFailed = 0;
    var globalHadithLoadedCount = 0;
    var globalHadithRequestCount = 0;
    var globalHadithBytes = 0;
    function normalizeHadithSearch(value){
      return normalizeQuranSearch(value).replace(/য়/g,'য়').replace(/য\u09bc/g,'য়');
    }
    function hadithQueryMatch(query, fields){
      var q=normalizeHadithSearch(query);
      return !!q && fields.some(function(value){ return normalizeHadithSearch(value).includes(q); });
    }
    async function getGlobalHadithSearchTasks(){
      if(globalHadithChapterTasks) return globalHadithChapterTasks;
      if(globalHadithMetaPromise) return globalHadithMetaPromise;
      globalHadithMetaPromise=(async function(){
        var books=Array.isArray(window.HADITH_LOCAL_BOOKS)?window.HADITH_LOCAL_BOOKS:[];
        var tasks=[];
        await Promise.all(books.map(async function(book){
          var chapters=[];
          try{
            globalHadithRequestCount+=1;
            if(typeof loadLocalHadithChapters==='function') chapters=await loadLocalHadithChapters(book.id);
          }catch(e){}
          var byId=Object.create(null);
          (chapters||[]).forEach(function(ch){ byId[String(ch.id)]=ch; });
          globalHadithMetaCache[book.id]=byId;
          var start=Number(book.start)||0, count=Number(book.chapters)||0;
          for(var id=start;id<start+count;id++){
            if(book.id==='bukhari' && id===0) continue;
            tasks.push({book:book,chapter:id,meta:byId[String(id)]||null});
          }
        }));
        // Put the requested regression case first; then spread work across all books.
        tasks.sort(function(a,b){
          var ap=a.book.id==='bukhari'&&a.chapter===1?0:1;
          var bp=b.book.id==='bukhari'&&b.chapter===1?0:1;
          return ap-bp;
        });
        globalHadithChapterTasks=tasks;
        globalHadithMetaPromise=null;
        return tasks;
      })().catch(function(error){ globalHadithMetaPromise=null; throw error; });
      return globalHadithMetaPromise;
    }
    function globalHadithRowsForQuery(query){
      var hits=[], books=window.HADITH_LOCAL_BOOKS||[];
      books.forEach(function(book){
        if(hadithQueryMatch(query,[book.name,book.en,book.id])){
          hits.push('<div class="pp-result" data-global="hadith-book" data-gid="'+qxEscapeHtml(book.id)+'"><b>'+hl(book.name,buildHighlightRegex(query))+'</b><small>হাদিসগ্রন্থ · '+(typeof toBn==='function'?toBn(book.chapters):book.chapters)+' অধ্যায়</small></div>');
        }
        var meta=globalHadithMetaCache[book.id]||{};
        Object.keys(meta).forEach(function(id){
          var ch=meta[id];
          if(hadithQueryMatch(query,[ch.name_bn,ch.name_en])){
            hits.push('<div class="pp-result" data-global="hadith-chapter" data-gid="'+qxEscapeHtml(book.id+'|'+id)+'"><b>'+hl(book.name,buildHighlightRegex(query))+' · '+hl(ch.name_bn||ch.name_en||('অধ্যায় '+id),buildHighlightRegex(query))+'</b><small>অধ্যায় '+(typeof toBn==='function'?toBn(id):id)+' · হাদিসগ্রন্থ</small></div>');
          }
        });
      });
      var textHits=[];
      Object.keys(globalHadithChapterCache).forEach(function(key){
        var parts=key.split(':'), book=books.find(function(b){return b.id===parts[0];});
        if(!book) return;
        var chapter=Number(parts[1]), meta=(globalHadithMetaCache[book.id]||{})[String(chapter)];
        (globalHadithChapterCache[key]||[]).forEach(function(h){
          if(textHits.length>=18 || !h || typeof h!=='object') return;
          var bn=String(h.bn||h.text||h.translation||''), ar=String(h.ar||h.arabic||''), en=String(h.en||''), title=String(h.title||'');
          if(!hadithQueryMatch(query,[title,bn,ar,en])) return;
          var number=Number(h.hadithnumber||h.arabicnumber||h.id)||0;
          var label='হাদিস '+(number?(typeof toBn==='function'?toBn(number):number):'');
          var detail=[book.name,meta?(meta.name_bn||meta.name_en||''):'অধ্যায় '+(typeof toBn==='function'?toBn(chapter):chapter),bn||ar].filter(Boolean).join(' · ');
          textHits.push('<div class="pp-result" data-global="hadith-online" data-gid="'+qxEscapeHtml(book.id+'|'+chapter+'|'+number)+'"><b>'+hl(book.name+' · '+label,buildHighlightRegex(query))+'</b><small>'+hlSnippet(detail,buildHighlightRegex(query),150)+'</small></div>');
        });
      });
      return {books:books,groups:hits,text:textHits};
    }
    function renderGlobalHadithBatch(query,hre,host,sequence,done,total){
      if(sequence!==globalSearchSequence || !host.isConnected) return;
      var found=globalHadithRowsForQuery(query), parts=[];
      function group(label,items){ if(items.length) parts.push('<div class="pp-mini" style="margin:14px 0 6px;font-weight:800;color:var(--qx-main-color)">'+label+' · '+(typeof toBn==='function'?toBn(items.length):items.length)+'</div>'+items.join('')); }
      group('হাদিস · গ্রন্থ',found.groups.filter(function(x){return x.indexOf('data-global="hadith-book"')>=0;}).slice(0,6));
      group('হাদিস · অধ্যায়',found.groups.filter(function(x){return x.indexOf('data-global="hadith-chapter"')>=0;}).slice(0,10));
      group('হাদিস · পাঠ',found.text);
      var note=done
        ? (globalHadithIndexFailed?'কিছু অধ্যায় লোড হয়নি; পাওয়া ফলাফল দেখানো হয়েছে।':'আরও মিল পাওয়া যায়নি।')
        : 'হাদিস খোঁজা হচ্ছে · '+(typeof toBn==='function'?toBn(globalHadithLoadedCount):globalHadithLoadedCount)+'/'+(typeof toBn==='function'?toBn(total):total)+' অধ্যায় দেখা হয়েছে…';
      if(globalHadithBytes) note+=' · প্রায় '+(typeof toBn==='function'?toBn(Math.ceil(globalHadithBytes/1024)) : Math.ceil(globalHadithBytes/1024))+' KB';
      if(!parts.length && done) parts.push('<div class="pp-mini">এই শব্দে ছয়টি হাদিসগ্রন্থে কোনো মিল পাওয়া যায়নি।</div>');
      host.innerHTML=parts.join('')+'<div class="pp-mini" role="status">'+note+'</div>';
      makeSearchResultsKeyboardAccessible(host,activateGlobalSearchResult);
      host.querySelectorAll('[data-global]').forEach(function(el){el.onclick=function(){activateGlobalSearchResult(el);};});
    }
    async function appendGlobalHadithResults(query,hre,host,sequence){
      if(!host || !query || normalizeHadithSearch(query).length<2) return;
      host.innerHTML='<div class="pp-mini" role="status">হাদিসের ফলাফল আসছে; আগে কুরআনের ফলাফল ব্যবহার করতে পারবেন…</div>';
      globalHadithActiveSearch={query:query,hre:hre,host:host,sequence:sequence};
      try{
        var tasks=await getGlobalHadithSearchTasks();
        if(sequence!==globalSearchSequence || !host.isConnected) return;
        renderGlobalHadithBatch(query,hre,host,sequence,false,tasks.length);
        if(globalHadithSearchPromise) await globalHadithSearchPromise;
        else{
          globalHadithSearchPromise=(async function(){
            var cursor=0;
            while(cursor<tasks.length){
              var batch=tasks.slice(cursor,cursor+1);
              cursor+=batch.length;
              await Promise.all(batch.map(async function(task){
                var key=task.book.id+':'+task.chapter;
                if(globalHadithChapterCache[key]) return;
                try{
                  if(typeof loadLocalHadithChapter!=='function') throw new Error('Hadith loader unavailable');
                  globalHadithRequestCount+=1;
                  var rows=await loadLocalHadithChapter(task.book.id,task.chapter);
                  if(!Array.isArray(rows)) throw new Error('Invalid chapter');
                  globalHadithChapterCache[key]=rows;
                  globalHadithLoadedCount++;
                  try{globalHadithBytes+=new TextEncoder().encode(JSON.stringify(rows)).length;}catch(e){}
                }catch(e){globalHadithIndexFailed++;}
              }));
              if(globalHadithActiveSearch){
                var active=globalHadithActiveSearch;
                renderGlobalHadithBatch(active.query,active.hre,active.host,active.sequence,false,tasks.length);
              }
            }
          })().finally(function(){globalHadithSearchPromise=null;});
          await globalHadithSearchPromise;
        }
        if(sequence!==globalSearchSequence || !host.isConnected) return;
        renderGlobalHadithBatch(query,hre,host,sequence,true,tasks.length);
        var status=document.getElementById('ppWordStatus');
        if(status){var count=host.querySelectorAll('[data-global]').length;status.textContent+=' হাদিস থেকে '+(typeof toBn==='function'?toBn(count):count)+'টি অতিরিক্ত ফলাফল।';}
      }catch(error){
        if(sequence!==globalSearchSequence || !host.isConnected) return;
        host.innerHTML='<div class="pp-mini" role="status">অনলাইন হাদিস ফলাফল এখন পাওয়া যাচ্ছে না। ইন্টারনেট এলে আবার খুঁজুন; বিদ্যমান ফলাফল সচল আছে।</div>';
      }
    }
    // Bangladesh places as {key, title, detail, loc}; keys are "div|district|thana"
    function searchPlaces(){
      var out=[];
      if(typeof BD_DISTRICTS==='undefined' || typeof CITIES==='undefined') return out;
      var thanas=typeof BD_THANAS!=='undefined'?BD_THANAS:{};
      Object.keys(BD_DISTRICTS).forEach(function(div){
        var c=CITIES.find(function(x){return x[0]===div;});
        if(c) out.push({key:div+'||',name:div,title:div+' বিভাগ',detail:'বিভাগীয় সদর',loc:{n:c[0],lat:c[1],lng:c[2],div:div}});
      });
      Object.keys(BD_DISTRICTS).forEach(function(div){
        BD_DISTRICTS[div].forEach(function(d){
          out.push({key:div+'|'+d[0]+'|',name:d[0],title:d[0]+' জেলা',detail:div+' বিভাগ',loc:{n:d[0],lat:d[1],lng:d[2],div:div,dist:d[0]}});
        });
      });
      Object.keys(BD_DISTRICTS).forEach(function(div){
        BD_DISTRICTS[div].forEach(function(d){
          (thanas[d[0]]||[]).forEach(function(t){
            out.push({key:div+'|'+d[0]+'|'+t[0],name:t[0],title:t[0]+' থানা/উপজেলা',detail:d[0]+' জেলা · '+div+' বিভাগ',loc:{n:t[0],lat:t[1],lng:t[2],div:div,dist:d[0],thana:t[0]}});
          });
        });
      });
      // Cities outside Bangladesh, searchable by city or country name
      var countries={'মক্কা':'সৌদি আরব','মদিনা':'সৌদি আরব','রিয়াদ':'সৌদি আরব','জেদ্দা':'সৌদি আরব','দাম্মাম':'সৌদি আরব',
        'দুবাই':'সংযুক্ত আরব আমিরাত','আবুধাবি':'সংযুক্ত আরব আমিরাত','দোহা':'কাতার','কুয়েত সিটি':'কুয়েত','মাস্কাট':'ওমান',
        'মানামা':'বাহরাইন','কুয়ালালামপুর':'মালয়েশিয়া','সিঙ্গাপুর':'সিঙ্গাপুর','রোম':'ইতালি','লন্ডন':'যুক্তরাজ্য',
        'নিউ ইয়র্ক':'যুক্তরাষ্ট্র','টরন্টো':'কানাডা','কলকাতা':'ভারত'};
      CITIES.forEach(function(c){
        var country=countries[c[0]];
        if(country) out.push({key:'abroad|'+c[0],name:c[0],country:country,title:c[0],detail:country,loc:{n:c[0],lat:c[1],lng:c[2]}});
      });
      return out;
    }
    // Ask first: the saved location drives prayer times and notifications
    function confirmSearchPlace(key){
      var place=searchPlaces().find(function(p){return p.key===key;});
      if(!place || typeof qxConfirm!=='function') return;
      qxConfirm('নামাজের লোকেশন '+place.title+' করবেন?','লোকেশন বদলান',function(){
        loc=Object.assign({},place.loc); lsSet('loc',loc);
        if(typeof alertCfg!=='undefined' && alertCfg.enabled && typeof window.qxSyncPrayerNotifications==='function') window.qxSyncPrayerNotifications();
        if(typeof window.qxSyncReminderNotifications==='function') window.qxSyncReminderNotifications();
        prayerSubTab='times';
        if(typeof setMode==='function') setMode('prayer');
        window.scrollTo(0,0);
      },'');
    }
    // "তাফসির <name>" or "তাফসির <surah> <ayah>"
    function tafsirMatches(query){
      var word=/তাফস[িী]র|tafs(i|ee)r/i;
      if(!word.test(query) || typeof TAFSIRS==='undefined') return [];
      function norm(t){ return normalizeQuranSearch(t).replace(/ী/g,'ি'); }
      function short(t){ return norm(t).replace(/^(সুরা|সূরা)/,'').replace(/^আল/,''); }
      var rest=query.replace(word,' ').trim(), out=[];
      TAFSIRS.forEach(function(t){
        if(!rest || norm(t[1]).indexOf(norm(rest))>=0) out.push({key:'book:'+t[0],title:t[1],detail:'তাফসির'});
      });
      var ascii=rest.replace(/[০-৯]/g,function(c){ return String(c.charCodeAt(0)-0x09E6); });
      var m=ascii.match(/^(.*?)[\s:]*(\d+)?(?:[\s:]+(\d+))?$/);
      if(!rest || !m) return out;
      var name=short(m[1]||''), first=m[2]?Number(m[2]):0, ayah=m[3]?Number(m[3]):0, found=[];
      if(name){
        ayah=first||1;
        BN_SURAH.forEach(function(n,i){ if(short(n).indexOf(name)>=0) found.push(i+1); });
        // An exact name wins over partial ones
        var exact=found.filter(function(n){ return short(BN_SURAH[n-1])===name; });
        if(exact.length) found=exact;
      } else if(first>=1 && first<=114){ found=[first]; ayah=ayah||1; }
      found.slice(0,4).forEach(function(n){
        var info=(typeof surahs!=='undefined'&&surahs)?surahs[n-1]:null;
        if(ayah<1 || (info && ayah>info.numberOfAyahs)) return;
        var bnAyah=typeof toBn==='function'?toBn(ayah):ayah;
        out.push({key:'ayah:'+n+':'+ayah,title:'তাফসির — '+BN_SURAH[n-1]+' · আয়াত '+bnAyah,detail:'আল-কুরআন'});
      });
      return out;
    }
    function buildGlobalSearchResults(query, hre){
      var groups=[];
      function addGroup(label, rows){
        if(rows.length) groups.push('<div class="pp-mini" style="margin:14px 0 6px;font-weight:800;color:var(--qx-main-color)">'+label+' · '+(typeof toBn==='function'?toBn(rows.length):rows.length)+'</div>'+rows.join(''));
      }
      function row(type, key, title, detail){
        return '<div class="pp-result" data-global="'+type+'" data-gid="'+String(key).replace(/"/g,'&quot;')+'"><b>'+hl(title,hre)+'</b><small>'+hlSnippet(detail,hre,125)+'</small></div>';
      }
  
      // Dua
      var rows=[];
      if(typeof DUAS!=='undefined' && Array.isArray(DUAS)){
        DUAS.forEach(function(group,gi){
          (group[1]||[]).forEach(function(d,di){
            if(globalSearchMatch(query,[group[0],d[0],d[1],d[2],d[3]]))
              rows.push(row('dua',gi+':'+di,d[0],group[0]+' · '+d[2]+' · '+d[3]));
          });
        });
      }
      addGroup('দোয়া',rows.slice(0,6));
  
      // Tasbih / Dhikr
      rows=[];
      if(typeof DHIKR!=='undefined' && Array.isArray(DHIKR)){
        DHIKR.forEach(function(d){
          if(globalSearchMatch(query,d)) rows.push(row('dhikr',d[0],d[1],d[2]||'তাসবিহের জিকির'));
        });
      }
      addGroup('তাসবিহ',rows.slice(0,6));
  
      // Hadith collections currently bundled with the app
      rows=[];
      if(typeof HADITH_DATA!=='undefined' && HADITH_DATA){
        Object.keys(HADITH_DATA).forEach(function(pkg){
          (HADITH_DATA[pkg]||[]).forEach(function(h,i){
            if(globalSearchMatch(query,h)) rows.push(row('hadith',pkg+':'+i,h[0],h[2]+' · '+h[3]));
          });
        });
      }
      if(typeof HADITH_LOCAL_BOOKS!=='undefined' && Array.isArray(HADITH_LOCAL_BOOKS)){
        HADITH_LOCAL_BOOKS.forEach(function(b){
          if(globalSearchMatch(query,[b.name,b.id])) rows.push(row('hadith-book',b.id,b.name,(typeof toBn==='function'?toBn(b.chapters):b.chapters)+' অধ্যায় · হাদিসগ্রন্থ'));
        });
      }
      addGroup('Hadith',rows.slice(0,8));
  
      // Ramadan article content
      rows=[];
      if(typeof RAMADAN_ARTICLE!=='undefined' && RAMADAN_ARTICLE){
        if(globalSearchMatch(query,[RAMADAN_ARTICLE.intro])) rows.push(row('ramadan','intro','রমজান — পরিচিতি',RAMADAN_ARTICLE.intro));
        (RAMADAN_ARTICLE.quotes||[]).forEach(function(q,i){
          if(globalSearchMatch(query,[q.kind,q.ar,q.bn,q.ref])) rows.push(row('ramadan',String(i),q.kind+' — '+q.ref,q.bn));
        });
      }
      addGroup('রমজান',rows.slice(0,6));
  
      // Quranic dictionary
      rows=[];
      if(typeof QX_DICT150!=='undefined' && Array.isArray(QX_DICT150)){
        QX_DICT150.forEach(function(d,i){
          if(globalSearchMatch(query,[d[1],d[2],d[3],d[6]]))
            rows.push(row('dict',String(i),d[2],d[1]+' · '+(d[6]||'')+' · '+(d[3]||'')));
        });
      }
      addGroup('Dictionary · শব্দার্থ',rows.slice(0,6));
  
      // 99 Names
      rows=[];
      if(typeof ASMA_DATA!=='undefined' && Array.isArray(ASMA_DATA)){
        ASMA_DATA.forEach(function(d,i){
          if(globalSearchMatch(query,d)) rows.push(row('asma',String(i),d[1]+' — '+d[2],d[0]+' · সূরা '+d[3]+' · '+d[4]));
        });
      }
      addGroup('৯৯ নাম · আসমাউল হুসনা',rows.slice(0,6));
  
      // Para (only when the query names one, so a bare number stays quiet)
      rows=[];
      if(typeof openJuz==='function' && /পারা|para|juz/i.test(query)){
        for(var n=1;n<=30;n++){
          var bnNo=typeof toBn==='function'?toBn(n):String(n);
          if(globalSearchMatch(query,['পারা '+bnNo,bnNo+' পারা','para '+n,'juz '+n,'পারা '+n,n+' পারা']))
            rows.push(row('juz',String(n),'পারা '+bnNo,'আল-কুরআন'));
        }
      }
      addGroup('পারা',rows.slice(0,6));
  
      addGroup('তাফসির',tafsirMatches(query).map(function(t){ return row('tafsir',t.key,t.title,t.detail); }));
  
      // Quran topic index
      rows=[];
      if(typeof QX_TOPICS!=='undefined' && Array.isArray(QX_TOPICS)){
        QX_TOPICS.forEach(function(t,i){
          if(globalSearchMatch(query,[t.bn,t.ar])) rows.push(row('topic',String(i),t.bn,t.ar+' · কুরআনে '+(typeof toBn==='function'?toBn(t.count):t.count)+' বার'));
        });
      }
      addGroup('কুরআনের বিষয়',rows.slice(0,6));
  
      // Kalima and other bundled short Islamic text
      rows=[];
      if(typeof KALIMA_DATA!=='undefined' && Array.isArray(KALIMA_DATA)){
        KALIMA_DATA.forEach(function(k,i){
          if(globalSearchMatch(query,[k.title,k.ar,k.bn,k.ref]))
            rows.push(row('kalima',String(i),k.title,k.bn+' · '+k.ref));
        });
      }
      addGroup('কালিমা',rows.slice(0,6));
  
      // Bangladesh places for prayer times
      rows=[];
      searchPlaces().forEach(function(p){
        if(rows.length<8 && globalSearchMatch(query,[p.name,p.country||''])) rows.push(row('place',p.key,p.title,p.detail));
      });
      addGroup('এলাকা · নামাজের সময়',rows);
  
      // Prayer learning chapters
      rows=[];
      if(typeof NAMAZ_NABVI_DATA!=='undefined' && Array.isArray(NAMAZ_NABVI_DATA)){
        NAMAZ_NABVI_DATA.forEach(function(c){
          var fields=[c.title,c.subtitle,c.ar,c.bn_meaning,c.hadith&&c.hadith.text].concat(c.topics||[],c.content||[]);
          if(!globalSearchMatch(query,fields)) return;
          var hit=(c.content||[]).find(function(p){ return globalSearchMatch(query,[p]); });
          rows.push(row('learn',c.id,c.title,hit||c.subtitle||''));
        });
      }
      addGroup('নামাজ শিক্ষা',rows.slice(0,6));
  
      // Saved Library files (name and type only; notes and reading data stay out)
      rows=[];
      if(typeof window.qxLibraryExport==='function'){
        (window.qxLibraryExport().list||[]).forEach(function(f){
          if(!f || !f.id) return;
          var kind=f.kind==='audio'?'অডিও':String(f.kind||'').toUpperCase();
          if(globalSearchMatch(query,[f.name,kind])) rows.push(row('library',f.id,f.name||'অজানা ফাইল',kind+' · লাইব্রেরি'));
        });
      }
      addGroup('লাইব্রেরির ফাইল',rows.slice(0,6));
  
      // More-menu features and readable pages (titles/descriptions only; no personal Tracker records)
      var features=[
        ['khatam','খতম প্ল্যান','পড়ার পরিকল্পনা'],
        ['asma','৯৯ নাম','আসমাউল হুসনা'],
        ['dict','শব্দার্থ','কুরআনের ১৫০টি জরুরি শব্দ'],
        ['zakat','যাকাত','যাকাতের পরিচিতি'],
        ['hajj','হজ্জ','হজ্জের পরিচিতি'],
        ['books','বই ও অনুচ্ছেদ','বই ও লেখা'],
        ['tracker','ট্র্যাকার','প্রতিদিনের হিসাব'],
        ['saved','সংরক্ষিত','বুকমার্ক ও ফেভারিট'],
        ['downloads','ডাউনলোড ম্যানেজার','অফলাইন কনটেন্ট'],
        ['backup','ব্যাকআপ ও রিস্টোর','ডেটা সংরক্ষণ ও পুনরুদ্ধার'],
        ['settings','সেটিংস','অ্যাপের পছন্দ ও কাস্টমাইজেশন'],
        ['pwa','Quranix অ্যাপ','ইনস্টল ও অ্যাপ ব্যবহার'],
        ['help','Help Center','ব্যবহার নির্দেশিকা'],
        ['share','শেয়ার','Quranix অন্যদের জানান'],
        ['donate','সহযোগিতা করুন','Quranix-কে সহায়তা'],
        ['hijri','হিজরি ক্যালেন্ডার','আরবি তারিখ ও মাস'],
        ['set-font','ফন্ট পরিবর্তন','সেটিংস · আরবি ও বাংলা ফন্ট'],
        ['set-translation','অনুবাদ পরিবর্তন','সেটিংস · অনুবাদ নির্বাচন'],
        ['set-tafsir','তাফসির নির্বাচন','সেটিংস · তাফসির'],
        ['set-audio','অডিও পরিবর্তন','সেটিংস · তেলাওয়াতকারী নির্বাচন'],
        ['set-appearance','রং ও থিম','সেটিংস · ডিসপ্লে মোড'],
        ['set-backup-local','লোকাল ব্যাকআপ','সেটিংস · ব্যাকআপ ও রিস্টোর'],
        ['set-backup-cloud','Cloud Sync','সেটিংস · ক্লাউড ব্যাকআপ']
      ];
      rows=[];
      features.forEach(function(f){
        if(globalSearchMatch(query,f)) rows.push(row('feature',f[0],f[1],f[2]));
      });
      if(typeof QX_SECTIONS!=='undefined' && QX_SECTIONS){
        Object.keys(QX_SECTIONS).forEach(function(k){
          var s=QX_SECTIONS[k];
          if(globalSearchMatch(query,[s.title,s.sub])) rows.push(row('feature',k,s.title,s.sub||'Quranix বিভাগ'));
        });
      }
      addGroup('অন্যান্য ফিচার ও পেজ',rows.slice(0,12));
      return groups.join('');
    }
    function activateGlobalSearchResult(el){
      var type=el.dataset.global, key=el.dataset.gid||'';
      saveCompletedSearch();
      closePopup();
      if(type==='dua'){
        var p=key.split(':').map(Number), d=(typeof DUAS!=='undefined'&&DUAS[p[0]]&&DUAS[p[0]][1])?DUAS[p[0]][1][p[1]]:null;
        if(typeof setMode==='function') setMode('dua');
        if(d) setTimeout(function(){
          var cards=Array.prototype.slice.call(document.querySelectorAll('#app .qx-dua-page .qx-sec-card'));
          var target=cards.find(function(c){return c.textContent.indexOf(d[0])>=0;});
          if(target) target.scrollIntoView({behavior:'smooth',block:'center'});
        },80);
      } else if(type==='dhikr'){
        if(typeof ts!=='undefined'&&ts){ ts.k=key; if(typeof lsSet==='function') lsSet('tasbih',ts); }
        if(typeof setMode==='function') setMode('tasbih');
      } else if(type==='hadith'){
        var hp=key.split(':');
        if(typeof openHadithDetail==='function') openHadithDetail(hp[0],Number(hp[1]));
        else if(typeof setMode==='function') setMode('hadith');
      } else if(type==='hadith-book'){
        if(typeof openLocalHadithBook==='function') openLocalHadithBook(key);
        else if(typeof setMode==='function') setMode('hadith');
      } else if(type==='hadith-chapter'){
        var chapterParts=key.split('|');
        if(typeof openLocalHadithChapter==='function') openLocalHadithChapter(chapterParts[0],Number(chapterParts[1]));
        else if(typeof setMode==='function') setMode('hadith');
      } else if(type==='hadith-online'){
        var hadithParts=key.split('|'), targetBook=hadithParts[0], targetChapter=Number(hadithParts[1]), targetNumber=Number(hadithParts[2]);
        if(typeof setMode==='function') setMode('hadith');
        setTimeout(function(){
          if(typeof openLocalHadithChapter!=='function') return;
          Promise.resolve(openLocalHadithChapter(targetBook,targetChapter)).then(function(){
            var app=document.getElementById('app');
            var tries=0;
            function findTarget(){
              if(!app) return;
              var target=Array.prototype.slice.call(app.querySelectorAll('.ayah.hadith-local')).find(function(card){
                return card.dataset.key===targetBook+':'+targetChapter+':'+targetNumber;
              });
              if(target){ target.scrollIntoView({behavior:'smooth',block:'center'}); target.classList.add('qx-search-target'); return; }
              if(tries++<12 && app.lastElementChild){ app.lastElementChild.scrollIntoView({block:'end'}); setTimeout(findTarget,120); }
            }
            setTimeout(findTarget,80);
          });
        },0);
      } else if(type==='ramadan'){
        if(typeof setMode==='function') setMode('ramadan');
        if(key!=='intro') setTimeout(function(){
          var cards=Array.prototype.slice.call(document.querySelectorAll('#app .qx-sec-page .qx-sec-card'));
          var target=cards[Number(key)+1];
          if(target) target.scrollIntoView({behavior:'smooth',block:'center'});
        },80);
      } else if(type==='dict'){
        var idx=Number(key);
        if(typeof QX_DICT150!=='undefined'&&QX_DICT150[idx]&&typeof renderDict150Detail==='function') renderDict150Detail(QX_DICT150[idx],idx+1);
        else if(typeof setMode==='function') setMode('dict');
      } else if(type==='asma'){
        if(typeof openAsmaDetail==='function') openAsmaDetail(Number(key));
        else if(typeof setMode==='function') setMode('asma');
      } else if(type==='kalima'){
        var ki=Number(key), kd=typeof KALIMA_DATA!=='undefined'?KALIMA_DATA[ki]:null;
        if(typeof setMode==='function') setMode('kalima');
        if(kd) setTimeout(function(){
          var cards=Array.prototype.slice.call(document.querySelectorAll('#app .qx-sec-page .qx-sec-card'));
          var target=cards.find(function(c){return c.textContent.indexOf(kd.title)>=0;});
          if(target){target.classList.add('open');target.scrollIntoView({behavior:'smooth',block:'center'});}
        },100);
      } else if(type==='tafsir'){
        var tp=key.split(':');
        if(tp[0]==='ayah'){ qxTfpOpenAt(Number(tp[1]),Number(tp[2])); }
        else {
          tafsirId=Number(tp[1]); if(typeof lsSet==='function') lsSet('tafsirId',tafsirId);
          tab='tafsir'; if(typeof setMode==='function') setMode('quran');
        }
      } else if(type==='juz'){
        openJuz(Number(key),0);
      } else if(type==='topic'){
        var topic=typeof QX_TOPICS!=='undefined'?QX_TOPICS[Number(key)]:null;
        // Show the topic list first so Back from the detail page lands there
        tab='topic';
        if(typeof setMode==='function') setMode('quran');
        if(topic&&typeof renderTopicDetail==='function'){ renderTopicDetail(topic); window.scrollTo(0,0); }
      } else if(type==='place'){
        confirmSearchPlace(key);
      } else if(type==='learn'){
        // Set the target first so the prayer page opens on this chapter
        prayerSubTab='learn';
        window.qxNamazChapter=key;
        if(typeof setMode==='function') setMode('prayer');
        window.scrollTo(0,0);
      } else if(type==='library'){
        // Enter the Library first so Back from the reader lands there
        if(typeof setMode==='function') setMode('library');
        if(typeof window.qxOpenLibraryFile==='function') window.qxOpenLibraryFile(key);
      } else if(type==='feature'){
        var setKey=key.indexOf('set-')===0?key.slice(4):'';
        if(['font','translation','appearance'].indexOf(setKey)!==-1){ if(typeof window.qxOpenSettingsPopup==='function') window.qxOpenSettingsPopup(setKey); }
        else if(setKey){ if(typeof openSettingsModal==='function') openSettingsModal(setKey); }
        else if(key==='khatam' && typeof window.qxOpenKhatamPopup==='function') window.qxOpenKhatamPopup();
        else if(key==='pwa'){ if(window.closeGridPopup) window.closeGridPopup(); if(typeof setMode==='function') setMode('appinfo'); }
        else if(['downloads','backup','settings','help','share'].indexOf(key)!==-1 && typeof window.openGridPopup==='function') window.openGridPopup(key);
        else if(key==='donate' && typeof window.qxOpenDonate==='function') window.qxOpenDonate();
        else if(key==='donate'){ }
        else if(typeof setMode==='function') setMode(key);
      }
    }
  
    // Recent and favorite searches, shown while the search box is empty
    function renderSearchRecents(host){
      var api=window.qxSearchHistory; if(!api) return;
      var hist=api.getHistory().map(function(x){ return typeof x==='object'?x.q:x; }).slice(0,12);
      var fav=api.getFav().slice(0,12);
      if(!hist.length && !fav.length) return;
      var wrap=document.createElement('div'); wrap.className='pp-recent';
      function pick(q){
        var inp=document.getElementById('ppWordInput'); if(!inp) return;
        inp.value=q; inp.focus(); doWordSearch(q);
      }
      function section(title, list, isFav){
        if(!list.length) return;
        var head=document.createElement('div'); head.className='pp-recent-head';
        var t=document.createElement('b'); t.textContent=title; head.appendChild(t);
        if(!isFav){
          var clear=document.createElement('button'); clear.type='button'; clear.className='pp-recent-clear'; clear.textContent='সব মুছুন';
          clear.onclick=function(){
            if(typeof qxConfirm==='function') qxConfirm('সাম্প্রতিক খোঁজের তালিকা মুছবেন?','মুছুন',function(){ api.clearHistory(); doWordSearch(''); });
            else { api.clearHistory(); doWordSearch(''); }
          };
          head.appendChild(clear);
        }
        wrap.appendChild(head);
        var row=document.createElement('div'); row.className='pp-recent-list';
        list.forEach(function(q){
          var chip=document.createElement('span'); chip.className='pp-recent-chip';
          var go=document.createElement('button'); go.type='button'; go.className='pp-recent-go'; go.textContent=q; go.onclick=function(){ pick(q); };
          var star=document.createElement('button'); star.type='button'; star.className='pp-recent-ic';
          star.setAttribute('aria-label', api.isFav(q)?'প্রিয় থেকে সরান':'প্রিয় করুন');
          star.innerHTML=qxIco('star', api.isFav(q));
          star.onclick=function(){ api.toggleFav(q); doWordSearch(''); };
          chip.append(go, star);
          if(!isFav){
            var del=document.createElement('button'); del.type='button'; del.className='pp-recent-ic';
            del.setAttribute('aria-label','মুছুন'); del.innerHTML=qxIco('close');
            del.onclick=function(){ api.removeHistory(q); doWordSearch(''); };
            chip.appendChild(del);
          }
          row.appendChild(chip);
        });
        wrap.appendChild(row);
      }
      section('প্রিয় খোঁজ', fav, true);
      section('সাম্প্রতিক খোঁজ', hist, false);
      host.appendChild(wrap);
    }
    function doWordSearch(word){
      const resEl = document.getElementById('ppWordResults'); if(!resEl) return;
      const statusEl = document.getElementById('ppWordStatus');
      if(!word){
        resEl.innerHTML=isGlobalSearchContext()
          ? '<div class="pp-empty">কুরআন, দোয়া, হাদিস, শব্দার্থ বা কোনো ফিচারের নাম লিখে খুঁজুন।</div>'
          : '<div class="pp-empty">সূরার নাম, আয়াতের শব্দ বা সংখ্যা লিখলে ফলাফল এখানে দেখাবে।</div>';
        if(statusEl) statusEl.textContent='শব্দ লিখলে সার্চের মিল এখানে দেখাবে।';
        renderSearchRecents(resEl);
        return;
      }
      var lw=normalizeQuranSearch(word);
      var hre=buildHighlightRegex(word);
      var out='';
      // Direct jump: "2:255", "২ ২৫৫" (Bengali digits) or surah name + ayah ("baqara 255", "বাকারা ২৫৫")
      try{
        var asciiWord=String(word).replace(/[০-৯]/g,function(c){return String(c.charCodeAt(0)-0x09E6);}).replace(/[٠-٩]/g,function(c){return String(c.charCodeAt(0)-0x0660);}).replace(/[۰-۹]/g,function(c){return String(c.charCodeAt(0)-0x06F0);});
        var directNums=(asciiWord.match(/\d+/g)||[]).map(Number);
        var directText=normalizeQuranSearch(asciiWord.replace(/\d+/g,' '));
        var allSurahs=(typeof surahs!=='undefined'?surahs:[]);
        var directPairs=[];
        if(directNums.length>=2 && !directText){
          if(directNums[0]>=1 && directNums[0]<=114){
            var ds=allSurahs.find(function(x){return x.number===directNums[0];}) || {number:directNums[0],englishName:'সূরা '+directNums[0],name:'',numberOfAyahs:0};
            directPairs.push([ds,directNums[1]]);
          }
        } else if(directNums.length>=1 && directText){
          allSurahs.forEach(function(s){
            if(normalizeQuranSearch(s.englishName).includes(directText) || normalizeQuranSearch(s.englishNameTranslation||'').includes(directText) || normalizeQuranSearch(s.name||'').includes(directText) || normalizeQuranSearch(BN_SURAH[s.number-1]||'').includes(directText)) directPairs.push([s,directNums[0]]);
          });
        }
        directPairs.slice(0,4).forEach(function(p){
          var s=p[0], ay=p[1];
          if(ay>=1 && (!s.numberOfAyahs || ay<=s.numberOfAyahs)){
            var tx=''; try{ tx=(LOCAL&&LOCAL.bn&&LOCAL.bn[s.number-1]&&LOCAL.bn[s.number-1][ay-1])||''; }catch(e){}
            out+='<div class="pp-result" data-ayah="'+s.number+':'+ay+'"><b>'+hl(s.englishName,hre)+' · আয়াত '+hl(ay,hre)+'</b><small>'+(tx?hlSnippet(tx,hre,120):'সরাসরি এই আয়াতে যান')+'</small></div>';
          } else {
            out+='<div class="pp-result" data-surah="'+s.number+'"><b>'+hl(s.number,hre)+'. '+hl(s.englishName,hre)+(s.name?' - '+hl(s.name,hre):'')+'</b><small>এই সূরায় মাত্র '+s.numberOfAyahs+'টি আয়াত — সূরাটি খুলুন</small></div>';
          }
        });
      }catch(e){}
      // Surah name matches
      var sList=(typeof surahs!=='undefined'?surahs:[]).filter(function(s){ return normalizeQuranSearch(s.number)===lw || normalizeQuranSearch(s.englishName).includes(lw) || normalizeQuranSearch(s.englishNameTranslation||'').includes(lw) || normalizeQuranSearch(s.name||'').includes(lw) || normalizeQuranSearch(BN_SURAH[s.number-1]||'').includes(lw); });
      sList.slice(0,8).forEach(function(s){
        out+='<div class="pp-result" data-surah="'+s.number+'"><b>'+hl(s.number,hre)+'. '+hl(s.englishName,hre)+' - '+hl(s.name,hre)+'</b><small>'+hl(s.englishNameTranslation||'',hre)+' · '+(s.revelationType==='Meccan'?'মাক্কী':'মাদানী')+' · আয়াত '+s.numberOfAyahs+'</small></div>';
      });
      // Ayah text matches (LOCAL bn/ar)
      var ayahCount=0;
      try{
        if(typeof LOCAL!=='undefined' && LOCAL && LOCAL.bn){
          for (let si=0; si<LOCAL.bn.length && ayahCount<8; si++){
            var arr=LOCAL.bn[si]||[];
            for (let ai=0; ai<arr.length && ayahCount<8; ai++){
              var bnTxt=arr[ai]||'';
              var arTxt=(LOCAL.ar && LOCAL.ar[si] && LOCAL.ar[si][ai])?LOCAL.ar[si][ai]:'';
              if(normalizeQuranSearch(bnTxt).includes(lw) || normalizeQuranSearch(arTxt).includes(lw)){
                var sObj=(typeof surahs!=='undefined')?surahs.find(function(x){return x.number===si+1}):null;
                var sName=sObj?sObj.englishName:'সূরা '+(si+1);
                out+='<div class="pp-result" data-ayah="'+(si+1)+':'+(ai+1)+'"><b>'+hl(sName,hre)+' · আয়াত '+hl(ai+1,hre)+'</b><small>'+hlSnippet(bnTxt,hre,120)+'</small></div>';
                ayahCount++;
              }
            }
          }
        }
      }catch(e){}
      if(isGlobalSearchContext() && word){
        var quranMatchCount=(out.match(/class="pp-result"/g)||[]).length;
        if(quranMatchCount) out='<div class="pp-mini" style="margin:14px 0 6px;font-weight:800;color:var(--qx-main-color)">কুরআন · '+(typeof toBn==='function'?toBn(quranMatchCount):quranMatchCount)+'</div>'+out;
        out += buildGlobalSearchResults(word,hre);
      }
      if(!out) out='<div class="pp-mini">কিছু পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।</div>';
      resEl.innerHTML=out;
      var requestSequence=++globalSearchSequence;
      if(isGlobalSearchContext()){
        var extraHost=document.createElement('div');
        extraHost.id='ppGlobalTranslationResults';
        resEl.appendChild(extraHost);
        appendGlobalTranslationResults(word,hre,extraHost,requestSequence);
        var hadithHost=document.createElement('div');
        hadithHost.id='ppGlobalHadithResults';
        resEl.appendChild(hadithHost);
        appendGlobalHadithResults(word,hre,hadithHost,requestSequence);
      }
      var resultCount=resEl.querySelectorAll('[data-surah],[data-ayah],[data-global]').length;
      if(statusEl) statusEl.textContent=resultCount?'মোট '+resultCount+'টি ফলাফল দেখানো হয়েছে।':'কোনো ফলাফল পাওয়া যায়নি।';
      function activateWordResult(el){
        if(el.dataset.global){ activateGlobalSearchResult(el); return; }
        saveCompletedSearch();
        closePopup();
        if(el.dataset.surah && typeof openSurah==='function') openSurah(parseInt(el.dataset.surah,10));
        else if(el.dataset.ayah && typeof openSurah==='function'){ var parts=el.dataset.ayah.split(':'); openSurah(parseInt(parts[0],10),0,parseInt(parts[1],10)); }
      }
      makeSearchResultsKeyboardAccessible(resEl,activateWordResult);
      resEl.querySelectorAll('[data-surah],[data-ayah],[data-global]').forEach(function(el){ el.onclick=function(){ activateWordResult(el); }; });
      // Also sync home list filtering
      if(qEl && mode==='quran'){ qEl.value=word; }
    }
  window.qxRenderSearchPopup=renderSearchPopup;
})();
// [APP SEARCH + QURAN SEARCH] end