/* js/app-features.js
   WHAT IT IS: second part of the old js/app-core.js. Hifz mode, khatam planner, ayah image card,
   tracker, tajweed, word by word, hijri calendar, PWA install, full reset, quick actions BN,
   full surah audio page + player, background sync, surah names BN.
   LOADS RIGHT AFTER: js/app-core.js (it uses names from that file and from js/quran.js).
   Same EDIT RULES as js/app-core.js (do not minify, keep block order, keep this file last, bump CACHE in sw.js).
*/




// [TRANSIENT-PANELS] start
/* Tajweed legend ও Word-by-Word hint একই auto-hide/show আচরণ ব্যবহার করে। */
(function(){
  var timers = new WeakMap();
  window.qxShowTransientPanel = function(panel, delay){
    if(!panel) return;
    var oldTimer = timers.get(panel);
    if(oldTimer) clearTimeout(oldTimer);
    panel.classList.add('show');
    timers.set(panel, setTimeout(function(){
      panel.classList.remove('show');
      timers.delete(panel);
    }, Number(delay) > 0 ? Number(delay) : 5000));
  };
  window.qxHideTransientPanel = function(panel){
    if(!panel) return;
    var oldTimer = timers.get(panel);
    if(oldTimer) clearTimeout(oldTimer);
    timers.delete(panel);
    panel.classList.remove('show');
  };
})();
// [TRANSIENT-PANELS] end


// [HIFZ-MODE] start
/* ===== STEP 1: HIFZ MODE ===== */
(function(){
  var MODE = localStorage.getItem('quranix_hifz_mode') === 'off' ? 'off' : (localStorage.getItem('quranix_hifz_mode') ? 'bn' : 'off'); // off | bn (all translations hidden)
  var MEM = {}; try{ MEM = JSON.parse(localStorage.getItem('quranix_hifz_mem')||'{}'); }catch(e){ MEM={}; }
  function save(){ localStorage.setItem('quranix_hifz_mode', MODE); localStorage.setItem('quranix_hifz_mem', JSON.stringify(MEM)); }
  function applyMode(){
    document.body.classList.toggle('hifz-on', MODE!=='off');
    const t = document.getElementById('hifzToggle'); if(t) { t.classList.toggle('on', MODE!=='off'); t.setAttribute('aria-pressed', MODE!=='off' ? 'true' : 'false'); }
    document.querySelectorAll('.ayah').forEach(applyToCard);
    updateProgress();
  }
  function clearOv(){ document.querySelectorAll('.ayah[data-hifz-bn]').forEach(function(x){ delete x.dataset.hifzBn; }); }
  function applyToCard(card){
    var ar=card.querySelector('.ar'), bn=card.querySelector('.bn'), key=card.dataset.key||'';
    if(ar) ar.classList.remove('hifz-hide', 'revealed');
    card.querySelectorAll('.bn, .en, .translation, .trans, .translation-text').forEach(function(el){
      el.classList.toggle('hifz-hide', MODE!=='off');
    });
    card.classList.toggle('hifz-memorized', !!(key && MEM[key]));
    // আরবি ব্লার হলে ট্যাপ করে দেখা যাবে (বাংলা পুরো হাইড, তাই ট্যাপ নেই — ⋯ মেনু থেকে দেখানো যায়)
    if(ar && !ar.dataset.hifzBound){ ar.dataset.hifzBound='1';
      ar.addEventListener('click', function(e){ if(!ar.classList.contains('hifz-hide')) return; e.stopPropagation(); ar.classList.toggle('revealed'); });
    }
  }
  // আয়াত কার্ডের ⋯ মেনুতে হিফজের দুটো অপশন যোগ করে (ayahCard এটা ডাকে)
  window.qxHifzMenuItems=function(card, items){
    var key=card.dataset.key||''; if(!key) return;
    items.push([function(){ return MEM[key] ? '{{psychology:f}} মুখস্থ' : '{{psychology}} মুখস্থ'; }, function(){
      if(MEM[key]) delete MEM[key]; else MEM[key]=1;
      save(); applyToCard(card); updateProgress();
      if(typeof showToast==='function') showToast(MEM[key] ? 'মুখস্থ হিসেবে চিহ্নিত' : 'মুখস্থ চিহ্ন সরানো হয়েছে');
    }]);
  };
  window.qxHifzList = function(){ return Object.keys(MEM); };
  window.qxHifzRemove = function(key){ delete MEM[key]; save(); updateProgress(); };
  function updateProgress(){
    const el = document.getElementById('hifzProgress'); if(!el) return;
    var cards=document.querySelectorAll('.ayah').length;
    var done=Object.keys(MEM).length;
    el.textContent = cards ? ('এই পেজে '+cards+' আয়াত · মোট মুখস্থ '+done+'টি') : ('মোট মুখস্থ '+done+'টি');
  }
  // Header toggle button
  function addToggle(){
    const tools = document.getElementById('quranFeatureControls'); if(!tools||document.getElementById('hifzToggle')) return;
    var b=document.createElement('button'); b.id='hifzToggle'; b.className='g-quick-btn'; b.title='হিফজ মোড'; b.innerHTML='{{psychology}}<span>হিফজ</span>';
    b.setAttribute('aria-pressed', MODE!=='off' ? 'true' : 'false');
    b.onclick=function(){ MODE = (MODE==='off' ? 'bn' : 'off'); clearOv(); save(); applyMode(); };
    tools.appendChild(b);
  }
  // Watch for new ayah cards (Surah / Juz load)
  var obs=new MutationObserver(function(){ applyMode(); });
  obs.observe(document.getElementById('app')||document.body, {childList:true, subtree:true});
  // Also re-apply after any click that opens a surah (delayed render)
  document.addEventListener('click', function(){ setTimeout(applyMode, 350); });
  addToggle(); setTimeout(addToggle, 500); applyMode();
  window.quranixHifz = {
    getMode:function(){ return MODE; },
    setMode:function(m){ MODE=m; save(); applyMode(); },
    setMem:function(mem){
      MEM = mem && typeof mem==='object' && !Array.isArray(mem) ? mem : {};
      save();
      applyMode();
    }
  };
})();
// [HIFZ-MODE] end




// [KHATAM-PLANNER] start
/* ===== STEP 2: KHATAM PLANNER ===== */
(function(){
  var KEY='quranix_khatam', TOTAL=6236;
  function bn(x){ return window.toBn ? window.toBn(x) : x; }
  function load(){ try{ return JSON.parse(localStorage.getItem(KEY)||'null')||null; }catch(e){ return null; } }
  function save(p){ try{ localStorage.setItem(KEY, JSON.stringify(p)); }catch(e){} }
  function pad(n){ return String(n).padStart(2,'0'); }
  function ymd(d){ return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
  function todayStr2(){ return ymd(new Date()); }
  function parse(s){ var a=String(s||'').split('-'); if(a.length<3) return null; var d=new Date(+a[0],(+a[1])-1,+a[2]); return isNaN(d.getTime())?null:d; }
  function daysBetween(a,b){ var x=parse(a), y=parse(b); if(!x||!y) return 0; return Math.round((y-x)/86400000); }
  function addDays(s,n){ var d=parse(s)||new Date(); d.setDate(d.getDate()+n); return ymd(d); }
  function fmtDate(s){ var d=parse(s); if(!d) return '—'; try{ return d.toLocaleDateString('bn-BD',{day:'numeric',month:'long',year:'numeric'}); }catch(e){ return s; } }

  /* সূরার তথ্য SURAH_META থেকে — বাংলা নাম ও আয়াতসংখ্যা */
  function meta(){ return (window.SURAH_META && window.SURAH_META.length===114) ? window.SURAH_META : null; }
  function fromGlobal(idx){
    idx=Math.max(0,Math.min(TOTAL-1,idx));
    var M=meta(); if(!M) return {s:1,a:idx+1,name:'সূরা'};
    var acc=0;
    for(var i=0;i<M.length;i++){ var n=M[i].ayahs; if(idx<acc+n) return {s:M[i].n,a:idx-acc+1,name:M[i].bn||M[i].name}; acc+=n; }
    return {s:114,a:6,name:M[113].bn||M[113].name};
  }
  function toGlobal(s,a){
    var M=meta(); if(!M) return -1;
    var acc=0;
    for(var i=0;i<M.length;i++){ if(M[i].n===s) return (a>=1&&a<=M[i].ayahs)?acc+a-1:-1; acc+=M[i].ayahs; }
    return -1;
  }
  /* [from,to) গ্লোবাল ইনডেক্সকে সূরা-ভিত্তিক টুকরোয় ভাঙে: কোন সূরা, কত থেকে কত, কয়টি আয়াত */
  function segments(from,to){
    var out=[], M=meta(); if(!M||to<=from) return out;
    var acc=0;
    for(var i=0;i<M.length;i++){
      var s0=acc, s1=acc+M[i].ayahs; acc=s1;
      if(s1<=from) continue; if(s0>=to) break;
      var a=Math.max(from,s0)-s0+1, b=Math.min(to,s1)-s0;
      out.push({s:M[i].n,name:M[i].bn||M[i].name,from:a,to:b,count:b-a+1});
    }
    return out;
  }
  function segLines(segs){
    return segs.map(function(g){
      return g.name+' · আয়াত '+bn(g.from)+(g.to>g.from?'–'+bn(g.to):'')+' ('+bn(g.count)+'টি)';
    });
  }

  /* পড়ার হিসাব: bits = ৬২৩৬ অক্ষরের '0'/'1' স্ট্রিং, প্রতিটি আয়াত পড়া হয়েছে কি না */
  function ensure(p){
    if(typeof p.bits!=='string' || p.bits.length!==TOTAL){
      var c=Math.max(0,Math.min(TOTAL,p.current||0));
      p.bits=new Array(c+1).join('1')+new Array(TOTAL-c+1).join('0');
    }
    if(!p.log) p.log={};
    if(!p.ticks || typeof p.ticks!=='object') p.ticks={};   // দিন নম্বর -> {n: যোগ হওয়া আয়াত, runs: [[from,to)...]}
    return p;
  }
  function countOnes(bits,a,b){ var n=0; for(var i=a;i<b;i++) if(bits.charCodeAt(i)===49) n++; return n; }
  function firstZero(bits){ var i=bits.indexOf('0'); return i<0?TOTAL:i; }
  function getPlan(){ var p=load(); return p?ensure(p):null; }
  function addLog(p,delta){ var t=todayStr2(); p.log[t]=Math.max(0,(p.log[t]||0)+delta); }

  /* n আয়াত k দিনে সমান ভাগ (বাড়তি আয়াত প্রথম দিনগুলোতে ১টা করে) */
  function split(n,k){
    var o=[]; if(k<=0) return o;
    var b=Math.floor(n/k), x=n%k;
    for(var i=0;i<k;i++) o.push(b+(i<x?1:0));
    return o;
  }
  /* মূল পরিকল্পনা: ৬২৩৬ আয়াত p.days দিনে সমান ভাগ — i = ১-ভিত্তিক দিন নম্বর */
  function origSize(p,i){ var d=p.days||30, b=Math.floor(TOTAL/d), x=TOTAL%d; return b+((i-1)<x?1:0); }
  function origCum(p,n){ var d=p.days||30, b=Math.floor(TOTAL/d), x=TOTAL%d; n=Math.max(0,Math.min(d,n)); return b*n+Math.min(n,x); }
  /* গত দিন পূর্ণ কি না: টিক দেওয়া, অথবা ওই দিন মূল লক্ষ্যের সমান/বেশি পড়া */
  function dayDone(p,i){
    if(p.ticks[i]) return true;
    return (p.log[addDays(p.start,i-1)]||0) >= origSize(p,i);
  }

  function planStats(p){
    ensure(p);
    var today=todayStr2(), days=p.days||30;
    var elapsed=daysBetween(p.start,today);
    var notStarted=elapsed<0, over=elapsed>=days;
    var dayNo=Math.max(1,Math.min(days,elapsed+1));
    var done=countOnes(p.bits,0,TOTAL), next=firstZero(p.bits);
    var endDate=addDays(p.start,days-1);
    var remain=Math.max(0,daysBetween(today,endDate)+1);
    var readToday=notStarted?0:(p.log[today]||0);
    var remainNow=TOTAL-done;
    /* আজ সকালে যত আয়াত বাকি ছিল (আজকের পড়া যোগ করে) — এতে দিনের মধ্যে আজকের লক্ষ্য স্থির থাকে */
    var remainBase=Math.min(TOTAL,remainNow+readToday);
    var remDays=notStarted?days:(over?0:days-dayNo+1);          // আজসহ বাকি দিন
    var ticked=!notStarted && !!p.ticks[dayNo];
    var target, needToday, todayDone, perDay;
    if(notStarted){
      target=split(TOTAL,days)[0]; needToday=0; todayDone=false; perDay=target;
    } else if(over){
      target=remainNow; needToday=remainNow; todayDone=(remainNow===0); perDay=0;
    } else {
      target=split(remainBase,remDays)[0]||0;
      needToday=Math.max(0,target-readToday);
      todayDone=(ticked || needToday===0);
      if(todayDone) needToday=0;
      perDay = todayDone ? (remDays>1 ? (split(remainNow,remDays-1)[0]||0) : 0) : target;
    }
    var behind=(notStarted||over)?0:Math.max(0,origCum(p,dayNo-1)-(done-readToday));
    var missed=0;
    if(!notStarted){ var lim=over?days:dayNo-1; for(var i=1;i<=lim;i++){ if(!dayDone(p,i)) missed++; } }
    var state = notStarted?'future' : (done>=TOTAL?'finished' : (over?'over' : (todayDone?'ok' : (behind>0?'behind' : (readToday>0?'part':'todo')))));
    return {total:TOTAL,done:done,next:next,perDay:perDay,target:target,dayNo:dayNo,
            endDate:endDate,remain:remain,remDays:remDays,remainNow:remainNow,pct:Math.round(done/TOTAL*100),
            needToday:needToday,todayDone:todayDone,behind:behind,missed:missed,
            readToday:readToday,state:state,notStarted:notStarted,over:over,days:days};
  }

  /* বাম থেকে ডানে প্রথম না-পড়া আয়াতগুলো n টি পড়া ধরে; কোন কোন রেঞ্জ বদলাল তা ফেরত দেয় */
  function fillForward(p,n){
    var arr=p.bits.split(''), runs=[], moved=0, i=firstZero(p.bits), run=null;
    while(moved<n && i<TOTAL){
      if(arr[i]!=='1'){
        arr[i]='1'; moved++;
        if(run && run[1]===i) run[1]=i+1; else { run=[i,i+1]; runs.push(run); }
      }
      i++;
    }
    p.bits=arr.join('');
    return {moved:moved,runs:runs};
  }

  /* দিনের ঘরে টিক: ওই দিনের লক্ষ্য পূর্ণ করে; আবার চাপলে শুধু টিকের যোগ-করা আয়াত বাদ যায় */
  function tickDay(p,i){
    ensure(p);
    var ds=addDays(p.start,i-1), st=planStats(p), r;
    if(p.ticks[i]){
      var t=p.ticks[i], moved=0, arr=p.bits.split('');
      (t.runs||[]).forEach(function(rg){ for(var j=rg[0];j<rg[1];j++){ if(arr[j]==='1'){ arr[j]='0'; moved++; } } });
      p.bits=arr.join('');
      p.log[ds]=Math.max(0,(p.log[ds]||0)-moved);
      delete p.ticks[i];
      return {ticked:false,moved:moved};
    }
    var need;
    if(!st.notStarted && !st.over && i===st.dayNo) need=st.needToday;               // আজ: আজকের বাকিটুকু
    else need=Math.max(0,origSize(p,i)-(p.log[ds]||0));                              // গত দিন: ওই দিনের মূল ভাগ
    need=Math.min(need,st.remainNow);
    r=fillForward(p,need);
    p.log[ds]=(p.log[ds]||0)+r.moved;
    p.ticks[i]={n:r.moved,runs:r.runs};
    return {ticked:true,moved:r.moved};
  }

  function targetRow(st){
    var s='<div class="khatam-row"><span>আজকের লক্ষ্য</span><b>'+(st.over?'বাকি সব ':'')+bn(st.target)+' আয়াত'
         +(st.needToday>0?' · বাকি '+bn(st.needToday):' · পূর্ণ')+'</b></div>';
    if(st.missed>0 && !st.over) s+='<div class="khatam-row"><span>মিস হওয়া দিন</span><b>'+bn(st.missed)+'টি · বাকি দিনে ভাগ হয়েছে</b></div>';
    return s;
  }
  function statusHtml(st){
    switch(st.state){
      case 'future':   return '{{hourglass_top}} শুরু হয়নি';
      case 'finished': return '{{check_circle:f}} খতম সম্পন্ন';
      case 'over':     return '{{warning}} মেয়াদ শেষ';
      case 'ok':       return '{{check_circle:f}} আজকের লক্ষ্য পূর্ণ';
      case 'behind':   return '{{warning}} পিছিয়ে '+bn(st.behind)+' আয়াত';
      case 'part':     return '{{hourglass_top}} আজ চলছে';
      default:         return '{{hourglass_top}} আজ বাকি';
    }
  }
  function resumeSegs(st){
    if(st.notStarted || st.state==='finished') return [];
    var to = st.over ? TOTAL : Math.min(TOTAL, st.next+st.needToday);
    return (st.needToday>0 && st.next<to) ? segments(st.next,to) : [];
  }
  function openAtNext(st){
    var r=fromGlobal(Math.min(st.next,TOTAL-1));
    if(typeof openSurah==='function') openSurah(r.s,0,r.a);
  }

  function buildKhatamCard(){
    var box=document.createElement('div'); box.className='khatam-card';
    var p=getPlan();
    if(!p){
      box.innerHTML='<b>{{calendar_month}} খতম প্ল্যান</b><div class="khatam-row"><span>এখনো কোনো প্ল্যান নেই — ৩০ দিন / রমজান / ১ বছরে পুরো কুরআন শেষ করুন</span></div><div class="khatam-row"><span style="color:var(--qx-main-color);font-weight:700">+ প্ল্যান বানান {{chevron_right}}</span><span>৬,২৩৬ আয়াত</span></div>';
      box.onclick=function(){ renderKhatamPopup(); };
      return box;
    }
    var st=planStats(p), segs=resumeSegs(st);
    var h='<div class="khatam-row"><b>{{calendar_month}} খতম প্ল্যান — '+bn(st.dayNo)+' / '+bn(st.days)+' দিন</b><span>'+statusHtml(st)+'</span></div>';
    if(st.state==='finished'){
      h+='<div class="khatam-row"><span>মাশাআল্লাহ! পুরো কুরআন শেষ হয়েছে</span></div>';
    } else if(st.state==='future'){
      h+='<div class="khatam-row"><span>শুরু</span><b>'+fmtDate(p.start)+'</b></div>';
    } else {
      h+=targetRow(st);
      if(segs.length) h+='<div class="khatam-row"><span>আজকের পড়া</span><b style="text-align:right">'+segLines(segs).join('<br>')+'</b></div>';
    }
    h+='<div class="khatam-row"><span>শেষ হবে</span><b>'+fmtDate(st.endDate)+' · আর '+bn(st.remain)+' দিন</b></div>'
     + '<div class="goal-track" style="margin:8px 0"><div class="goal-fill" style="width:'+st.pct+'%"></div></div>'
     + '<div class="khatam-row"><span>'+bn(st.done)+' / '+bn(st.total)+' আয়াত ('+bn(st.pct)+'%)</span><span>আজ পড়া '+bn(st.readToday)+' আয়াত</span></div>'
     + '<div class="khatam-row"><span style="color:var(--qx-main-color);font-weight:700">'+(st.state==='finished'?'প্ল্যান দেখুন':'আজকের পড়া শুরু করুন {{chevron_right}}')+'</span><span>প্ল্যান দেখুন</span></div>';
    box.innerHTML=h;
    box.onclick=function(){ if(st.state==='finished'||st.state==='future') renderKhatamPopup(); else openAtNext(st); };
    return box;
  }
  window.buildKhatamCard=buildKhatamCard;

  function closeBtn(){ return '<button type="button" class="pp-close" aria-label="বন্ধ করুন" onclick="document.getElementById(\'gridPopupOverlay\').classList.remove(\'open\')">{{close}}</button>'; }
  function refreshHome(){ if(typeof renderHome==='function') renderHome(); }
  function toast(t){ if(typeof showToast==='function') showToast(t); }

  function renderKhatamPopup(){
    var box=document.getElementById('gridPopupBox'), overlay=document.getElementById('gridPopupOverlay');
    if(!box||!overlay) return;
    overlay.classList.add('open');
    var p=getPlan();
    if(!p){ renderSetup(box,overlay); return; }
    renderPlan(box,overlay,p);
  }
  window.renderKhatamPopup=renderKhatamPopup;

  function renderSetup(box,overlay){
    box.innerHTML='<div class="pp-header"><h3>{{calendar_month}} খতম প্ল্যান বানান</h3>'+closeBtn()+'</div>'
      +'<div class="khatam-setup"><label>কত দিনে শেষ করবেন?</label>'
      +'<div class="pp-tabs wrap" id="khDays"><button data-d="30" class="on">৩০ দিন</button><button data-d="60">৬০ দিন</button><button data-d="90">৯০ দিন</button><button data-d="365">১ বছর</button><button data-d="custom">কাস্টম</button></div>'
      +'<div id="khCustomWrap" style="display:none"><label>কত দিন? (১ থেকে ৭৩০)</label><input type="number" inputmode="numeric" min="1" max="730" class="pp-input" id="khCustom" placeholder="যেমন: ১৫"></div>'
      +'<label>শুরুর তারিখ</label><input type="date" class="pp-input" id="khStart" value="'+todayStr2()+'">'
      +'<div class="pp-mini" id="khPreview"></div>'
      +'<button class="pp-btn" id="khCreate">{{check_circle:f}} প্ল্যান শুরু করুন</button></div>';
    var days=30, custom=false;
    var startEl=document.getElementById('khStart'), customEl=document.getElementById('khCustom'), prevEl=document.getElementById('khPreview');
    function getDays(){
      if(!custom) return days;
      var v=parseInt(customEl.value,10);
      return (v>=1&&v<=730)?v:0;
    }
    function upd(){
      var d=getDays();
      if(!d){ prevEl.textContent='দিনের সংখ্যা লিখুন (১ থেকে ৭৩০)'; return; }
      var start=startEl.value||todayStr2(), per=Math.ceil(TOTAL/d), end=addDays(start,d-1), diff=daysBetween(todayStr2(),start);
      var h;
      if(diff<0){
        var gone=-diff, rem=d-gone;
        if(rem>0){
          h='আজ প্ল্যানের <b>'+bn(gone+1)+' নম্বর দিন</b> (শুরুর তারিখ '+bn(gone)+' দিন আগের)<br>'
           +'আজ থেকে প্রতিদিন প্রায় <b>'+bn(Math.ceil(TOTAL/rem))+' আয়াত</b> · শেষ হবে <b>'+fmtDate(end)+'</b>'
           +'<br><span style="opacity:.85">মূল ভাগ ছিল প্রতিদিন '+bn(per)+' আয়াত। আগের দিনগুলোতে পড়া থাকলে প্ল্যান বানিয়ে সেই দিনের ঘরে টিক দিন, বাকি দিনের সংখ্যা কমে যাবে।</span>';
        } else {
          h='এই তারিখ থেকে শুরু করলে প্ল্যানের মেয়াদ ('+bn(d)+' দিন) আগেই শেষ হয়ে যায়';
        }
      } else {
        h='প্রতিদিন প্রায় <b>'+bn(per)+' আয়াত</b> · শেষ হবে <b>'+fmtDate(end)+'</b>';
        if(diff>0) h+='<br>শুরু হবে '+bn(diff)+' দিন পরে';
      }
      prevEl.innerHTML=h;
    }
    document.querySelectorAll('#khDays button').forEach(function(b){
      b.onclick=function(){
        document.querySelectorAll('#khDays button').forEach(function(x){ x.classList.remove('on'); });
        b.classList.add('on');
        custom=(b.dataset.d==='custom');
        document.getElementById('khCustomWrap').style.display=custom?'block':'none';
        if(custom){ customEl.focus(); } else { days=parseInt(b.dataset.d,10); }
        upd();
      };
    });
    customEl.oninput=upd; startEl.onchange=upd; startEl.oninput=upd; upd();
    document.getElementById('khCreate').onclick=function(){
      var d=getDays(); if(!d){ toast('দিনের সংখ্যা ঠিক করুন (১ থেকে ৭৩০)'); return; }
      var np={days:d, start:startEl.value||todayStr2(), created:todayStr2(), log:{}, bits:new Array(TOTAL+1).join('0')};
      save(np); overlay.classList.remove('open');
      var gd=daysBetween(startEl.value||todayStr2(),todayStr2()), rd=(gd>0)?Math.max(1,d-gd):d;
      toast('খতম প্ল্যান শুরু! প্রতিদিন প্রায় '+bn(Math.ceil(TOTAL/rd))+' আয়াত');
      refreshHome();
    };
  }

  function renderPlan(box,overlay,p){
    var st=planStats(p), segs=resumeSegs(st);
    var dots='';
    for(var i=1;i<=p.days;i++){
      var ds=addDays(p.start,i-1), cls='khatam-dot', tit='';
      var tk=!!p.ticks[i], lg=p.log[ds]||0, sz=origSize(p,i);
      var isToday=(!st.notStarted && !st.over && i===st.dayNo);
      var isFuture=(st.notStarted || (!st.over && i>st.dayNo));
      if(tk){ cls+=' done ticked'; tit='টিক দেওয়া'; }
      else if(isFuture){ tit='আসছে'; }
      else if(isToday){
        if(st.todayDone){ cls+=' done'; tit='আজকের লক্ষ্য পূর্ণ'; }
        else if(st.readToday>0){ cls+=' part'; tit='আংশিক'; }
        else tit='আজ বাকি';
      } else {
        if(lg>=sz){ cls+=' done'; tit='পূর্ণ'; }
        else if(lg>0){ cls+=' part miss'; tit='আংশিক পড়া'; }
        else { cls+=' miss'; tit='মিস'; }
      }
      if(isToday) cls+=' today';
      dots+='<span class="'+cls+'" role="button" tabindex="0" data-i="'+i+'" title="'+fmtDate(ds)+' · '+tit+'">'+bn(i)+'</span>';
    }
    var h='<div class="pp-header"><h3>{{calendar_month}} খতম প্ল্যান</h3>'+closeBtn()+'</div>'
      +'<div class="khatam-row"><b>দিন '+bn(st.dayNo)+' / '+bn(st.days)+'</b><span>'+statusHtml(st)+'</span></div>';
    if(st.state==='future') h+='<div class="khatam-row"><span>শুরু হবে</span><b>'+fmtDate(p.start)+'</b></div>';
    else if(st.state!=='finished') h+=targetRow(st);
    if(segs.length) h+='<div class="khatam-row"><span>আজকের পড়া</span><b style="text-align:right">'+segLines(segs).join('<br>')+'</b></div>';
    if(st.perDay>0 && st.state!=='finished' && !st.over) h+='<div class="khatam-row"><span>'+(st.todayDone?'কাল থেকে প্রতিদিন':'দৈনিক লক্ষ্য')+'</span><b>প্রায় '+bn(st.perDay)+' আয়াত</b></div>';
    if(st.state!=='future') h+='<div class="khatam-row"><span>আজ পড়া হয়েছে</span><b>'+bn(st.readToday)+' আয়াত</b></div>';
    if(st.behind>0 && st.state!=='over') h+='<div class="pp-mini">মূল পরিকল্পনার চেয়ে '+bn(st.behind)+' আয়াত পিছিয়ে। না-পড়া আয়াত বাকি '+bn(st.remDays)+' দিনে সমানভাবে ভাগ হয়েছে।</div>';
    if(st.over && st.state!=='finished') h+='<div class="pp-mini">মেয়াদ শেষ, তবে '+bn(st.remainNow)+' আয়াত বাকি আছে।</div>';
    h+='<div class="goal-track" style="margin:8px 0"><div class="goal-fill" style="width:'+st.pct+'%"></div></div>'
      +'<div class="khatam-row"><span>মোট</span><b>'+bn(st.done)+' / ৬,২৩৬ ('+bn(st.pct)+'%)</b></div>'
      +'<div class="khatam-row"><span>শেষ হবে</span><b>'+fmtDate(st.endDate)+'</b></div>'
      +'<div class="pp-mini">দিনের ঘরে ট্যাপ করলে ওই দিনের লক্ষ্য পূর্ণ ধরে টিক পড়বে (আয়াত নিজে থেকে যোগ হবে), আবার ট্যাপ করলে টিক উঠে যাবে। লাল = মিস, আধা রং = আংশিক, বর্ডার = আজ</div><div class="khatam-dots" id="khDots">'+dots+'</div>'
      +'<div class="pp-mini" style="margin-top:6px">আজ কত আয়াত পড়লেন? সংখ্যা লিখে যোগ করুন (ভুল হলে মাইনাস লিখে কমান, যেমন −৫)</div>'
      +'<div style="display:flex;gap:8px;margin:6px 0 10px"><input type="number" inputmode="numeric" class="pp-input" id="khAddN" style="margin:0;flex:1" placeholder="যেমন: ৫">'
      +'<button class="pp-btn" id="khAdd" style="width:auto;flex:0 0 38%">যোগ করুন</button></div>'
      +(st.state==='finished'?'':'<button class="pp-btn" id="khGo">{{play_arrow}} আজকের পড়া শুরু করুন</button><div style="height:8px"></div>')
      +(st.needToday>0 && !st.over?'<button class="pp-btn" id="khDone" style="background:var(--qx-card-bg);color:var(--qx-text-color);border:1px solid var(--qx-border)">{{check_circle:f}} আজকের বাকি পড়া শেষ করেছি</button><div style="height:8px"></div>':'')
      +'<button class="pp-btn" id="khReset" style="background:none;color:var(--qx-danger);border:1px solid var(--qx-danger)">{{delete}} প্ল্যান মুছে ফেলুন</button>';
    box.innerHTML=h;
    var mini=document.getElementById('gKhatamMini'); if(mini) mini.textContent=bn(st.pct)+'% {{chevron_right}}';

    function rerender(){
      var sb=box.scrollTop, so=overlay.scrollTop;
      save(p); renderPlan(box,overlay,p); refreshHome();
      box.scrollTop=sb; overlay.scrollTop=so;
    }
    function onDot(i){
      var s2=planStats(p);
      if(s2.notStarted || (!s2.over && i>s2.dayNo)){ toast('আগামী দিনে টিক দেওয়া যায় না'); return; }
      var r=tickDay(p,i);
      if(r.ticked) toast(r.moved>0 ? 'দিন '+bn(i)+' টিক · '+bn(r.moved)+' আয়াত যোগ হয়েছে' : 'দিন '+bn(i)+' টিক দেওয়া হলো');
      else toast('দিন '+bn(i)+'-এর টিক তুলে নেওয়া হলো'+(r.moved>0?' · '+bn(r.moved)+' আয়াত কমেছে':''));
      rerender();
    }
    var dotsEl=document.getElementById('khDots');
    if(dotsEl){
      dotsEl.onclick=function(e){ var t=e.target.closest ? e.target.closest('.khatam-dot') : null; if(t) onDot(parseInt(t.dataset.i,10)); };
      dotsEl.onkeydown=function(e){
        if(e.key==='Enter' || e.key===' '){ var t=e.target.closest ? e.target.closest('.khatam-dot') : null; if(t){ e.preventDefault(); onDot(parseInt(t.dataset.i,10)); } }
      };
    }

    var go=document.getElementById('khGo');
    if(go) go.onclick=function(){ overlay.classList.remove('open'); openAtNext(st); };

    document.getElementById('khAdd').onclick=function(){
      var n=parseInt(document.getElementById('khAddN').value,10);
      if(!n){ toast('আয়াতের সংখ্যা লিখুন'); return; }
      var arr=p.bits.split(''), moved=0, i;
      if(n>0){
        i=firstZero(p.bits);
        while(moved<n && i<TOTAL){ if(arr[i]!=='1'){ arr[i]='1'; moved++; } i++; }
        p.bits=arr.join(''); addLog(p,moved);
        toast(bn(moved)+' আয়াত যোগ হয়েছে');
      } else {
        i=firstZero(p.bits)-1;
        while(moved<-n && i>=0){ if(arr[i]==='1'){ arr[i]='0'; moved++; } i--; }
        p.bits=arr.join(''); addLog(p,-moved);
        toast(bn(moved)+' আয়াত কমানো হয়েছে');
      }
      rerender();
    };
    var done=document.getElementById('khDone');
    if(done) done.onclick=function(){
      var r=tickDay(p,st.dayNo);
      toast(r.moved>0 ? 'আজকের পড়া সম্পন্ন · '+bn(r.moved)+' আয়াত যোগ হয়েছে' : 'আজকের পড়া সম্পন্ন');
      rerender();
    };
    document.getElementById('khReset').onclick=function(){
      window.qxShowConfirm('এই প্ল্যানটা মুছে ফেলতে চান?', function(){ try{ localStorage.removeItem(KEY); }catch(e){} overlay.classList.remove('open'); refreshHome(); }, null, { title:'প্ল্যান মুছে ফেলুন', okLabel:'মুছে ফেলুন', danger:true });
    };
  }

  /* রিডারে কোনো আয়াত "পঠিত" চিহ্নিত/বাতিল করলে খতম প্ল্যানেও সেটা গুনে যাবে */
  window.qxKhatamOnRead=function(k,marked){
    try{
      var p=getPlan(); if(!p) return;
      var a=String(k).split(':'), g=toGlobal(parseInt(a[0],10),parseInt(a[1],10));
      if(g<0) return;
      var has=p.bits.charCodeAt(g)===49;
      if(!!marked===has) return;
      p.bits=p.bits.slice(0,g)+(marked?'1':'0')+p.bits.slice(g+1);
      addLog(p,marked?1:-1); save(p);
    }catch(e){}
  };
})();
// [KHATAM-PLANNER] end




// [AYAH-IMAGE-CARD] start
/* ===== STEP 4: AYAH IMAGE CARD ===== */
window.openAyahCard = function(label, ar, bn){
  const THEMES =[
    {name:'সবুজ', bg:'#0f766e', bg2:'#0b5c56', ar:'#ffffff', bn:'#e8f5ee', muted:'#bfe3d0', accent:'#ffd98a'},
    {name:'ক্রিম', bg:'#faf6ec', bg2:'#f0e6cc', ar:'#0b5c56', bn:'#3a3a32', muted:'#7a7a68', accent:'#0f766e'},
    {name:'মধ্যরাত', bg:'#101820', bg2:'#1d2f3a', ar:'#ffffff', bn:'#cfe3e8', muted:'#8fa8b0', accent:'#ffd98a'},
    {name:'গোলাপি', bg:'#3b1f3a', bg2:'#5a2d57', ar:'#ffffff', bn:'#f5d9e8', muted:'#d9a8c8', accent:'#ffd98a'},
  ];
  var state={theme:0, aspect:'4:5', showBn:true, showRef:true};
  var watermark=new Image();
  watermark.src='icons/icon-192x192.png';
  var ov=document.createElement('div'); ov.className='ac-ov';
  var box=document.createElement('div'); box.className='ac-box';
  box.innerHTML='<div class="ac-head"><span>{{image}} আয়াতের ছবি</span><button id="acClose">{{close}}</button></div>'
    +'<canvas id="acCanvas" class="ac-canvas"></canvas>'
    +'<div class="ac-chips" id="acThemes"></div>'
    +'<div class="ac-chips" id="acAspects"><button class="ac-chip" data-a="1:1">{{crop_square}} ১:১ পোস্ট</button><button class="ac-chip on" data-a="4:5">{{crop_portrait}} ৪:৫ পোস্ট</button><button class="ac-chip" data-a="9:16">{{smartphone}} ৯:১৬ স্টোরি</button></div>'
    +'<label class="ac-toggle"><span>বাংলা অনুবাদ দেখাও</span><input type="checkbox" id="acBn" checked></label>'
    +'<label class="ac-toggle"><span>সূরা · আয়াত রেফারেন্স দেখাও</span><input type="checkbox" id="acRef" checked></label>'
    +'<div class="ac-row"><button class="ac-btn ghost" id="acDl">{{download}} ডাউনলোড</button><button class="ac-btn" id="acShare">{{share}} শেয়ার করো</button></div>'
    +'<div class="pp-mini" style="text-align:center">ছবিতে Quranix লেখা থাকবে · ফেসবুক / WhatsApp / স্টোরিতে সরাসরি শেয়ার করা যাবে</div>';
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
    THEMES.forEach(function(th,i){ var b=document.createElement('button'); b.className='ac-chip'+(i===state.theme?' on':''); b.textContent=th.name; b.onclick=function(){ state.theme=i; renderChips(); draw(); }; tw.appendChild(b); });
    box.querySelectorAll('#acAspects .ac-chip').forEach(function(b){ b.classList.toggle('on', b.dataset.a===state.aspect); b.onclick=function(){ state.aspect=b.dataset.a; box.querySelectorAll('#acAspects .ac-chip').forEach(function(x){x.classList.remove('on')}); b.classList.add('on'); draw(); }; });
  }
  box.querySelector('#acBn').onchange=function(){ state.showBn=this.checked; draw(); };
  box.querySelector('#acRef').onchange=function(){ state.showRef=this.checked; draw(); };
  box.querySelector('#acClose').onclick=function(){ ov.remove(); };
  ov.onclick=function(e){ if(e.target===ov) ov.remove(); };
  async function toBlob(){ return new Promise(function(res){ canvas.toBlob(res, 'image/png'); }); }
  box.querySelector('#acDl').onclick=async function(){ var blob=await toBlob(); if(!blob){ if(typeof showToast==='function') showToast('ছবি তৈরি হয়নি'); return; } var url=URL.createObjectURL(blob); var a=document.createElement('a'); a.href=url; a.download='quranix-ayah.png'; document.body.appendChild(a); a.click(); setTimeout(function(){ try{ document.body.removeChild(a); }catch(e){} URL.revokeObjectURL(url); }, 800); if(typeof showToast==='function') showToast('ছবি ডাউনলোড হয়েছে'); };
  box.querySelector('#acShare').onclick=async function(){
    var blob=await toBlob();
    if(!blob){ if(typeof showToast==='function') showToast('ছবি তৈরি হয়নি'); return; }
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
    if(typeof showToast==='function') showToast('শেয়ার সমর্থিত নয়, ছবি ডাউনলোড করে দিলাম');
  };
  renderChips();
  // Redraw when the local Quranix logo has loaded, then wait for Arabic fonts.
  watermark.onload=function(){ draw(); };
  if(document.fonts && document.fonts.load){ Promise.all([document.fonts.load('84px "Noto Naskh Arabic"'),document.fonts.load('28px "Hind Siliguri"'),document.fonts.load('600 34px "Hind Siliguri"')]).catch(function(){}).finally(function(){ draw(); setTimeout(draw, 300); }); }
  draw();
};
// [AYAH-IMAGE-CARD] end




// [TRACKER] start
/* ===== STEP 5: TRACKER WINDOW - MULTI CATEGORY ===== */
function trkToday(){ var d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function trkLoad(){
  var empty={namaz:{},roza:{},dhikr:{},habits:[]};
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
  try{ localStorage.setItem('quranix_tracker', JSON.stringify(d)); return true; }
  catch(e){ if(typeof showToast==='function') showToast('ডিভাইসের স্টোরেজ পূর্ণ — ট্র্যাকার সংরক্ষণ হয়নি'); return false; }
}
function trkEscapeHtml(value){ return String(value==null?'':value).replace(/[&<>"']/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];}); }
function trkDateOffset(n){ var d=new Date(); d.setDate(d.getDate()+n); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function trkBn(n){ return (typeof toBn==='function'?toBn(n):String(n)); }
function trkDots(getDone){
  var w=document.createElement('div'); w.className='trk-dots';
  var labels=['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'];
  for (let i=-6;i<=0;i++){ var ds=trkDateOffset(i); var d=new Date(ds+'T00:00:00');
    var s=document.createElement('span'); s.className='trk-dot'+(getDone(ds)?' done':'')+(i===0?' today':''); s.title=ds;
    s.textContent = i===0?'আজ':labels[d.getDay()]; w.appendChild(s); }
  return w;
}
function trkRow(label, sub, done, onToggle){
  var row=document.createElement('div'); row.className='trk-row';
  var l=document.createElement('div'); l.innerHTML='<b>'+label+'</b>'+(sub?'<div class="trk-mini">'+sub+'</div>':'');
  var b=document.createElement('button'); b.className='trk-tick'+(done?' on':''); b.textContent=done?'{{check}}':'';
  b.onclick=function(){ onToggle(!done); };
  row.appendChild(l); row.appendChild(b); return row;
}
function trkRing(pct, color, badgeText, numText){
  var R=44, C=2*Math.PI*R, p=Math.max(0,Math.min(1,pct/100));
  var ang=p*2*Math.PI-Math.PI/2, bx=(60+R*Math.cos(ang)).toFixed(1), by=(60+R*Math.sin(ang)).toFixed(1);
  var fs=numText.length<=4?24:(numText.length<=6?19:15);
  return '<svg class="trk-ring" viewBox="-10 -10 140 140" aria-hidden="true">'
    +'<circle class="trk-ring-track" cx="60" cy="60" r="'+R+'"/>'
    +'<circle class="trk-ring-arc" cx="60" cy="60" r="'+R+'" stroke="'+color+'" stroke-dasharray="'+C.toFixed(2)+'" stroke-dashoffset="'+(C*(1-p)).toFixed(2)+'" transform="rotate(-90 60 60)"/>'
    +'<text class="trk-ring-num" x="60" y="'+(60+fs*0.34).toFixed(1)+'" font-size="'+fs+'">'+numText+'</text>'
    +'<g><rect x="'+(bx-19)+'" y="'+(by-10)+'" width="38" height="20" rx="10" fill="'+color+'" stroke="var(--qx-card-bg)" stroke-width="2"/>'
    +'<text class="trk-ring-badge" x="'+bx+'" y="'+(Number(by)+4)+'" fill="'+badgeText+'">'+trkBn(Math.round(pct))+'%</text></g></svg>';
}
function trkBuildSummary(d, td, nDone, dhDone){
  var todayRead=0, tgt=10;
  try{ if(typeof goalData!=='undefined'){ if(goalData.date===td) todayRead=goalData.readKeys?goalData.readKeys.length:0; tgt=goalData.target||10; } }catch(e){}
  var mem={}; try{ mem=JSON.parse(localStorage.getItem('quranix_hifz_mem')||'{}'); }catch(e){}
  var memCount=Object.keys(mem).length;
  var rozaMonth=0; Object.keys(d.roza).forEach(function(ds){ if(ds.slice(0,7)===td.slice(0,7)) rozaMonth++; });
  var items=[
    {k:'namaz', name:'নামাজ', meta:'আজকের ওয়াক্ত', cur:nDone, max:5, color:'#16a34a'},
    {k:'quran', name:'কুরআন', meta:'আজ পড়া আয়াত', cur:todayRead, max:tgt, color:'#0d9488'},
    {k:'roza', name:'রমজান', meta:'এই মাসের দিন', cur:rozaMonth, max:30, color:'#d4a017'},
    {k:'hifz', name:'হিফজ', meta:'মুখস্থ আয়াত', cur:memCount, max:6236, color:'#7c3aed'},
    {k:'dhikr', name:'জিকির', meta:'আজকের জিকির', cur:dhDone, max:4, color:'#4ade80'}
  ];
  var C=2*Math.PI*43, segment=C/items.length, gap=7, sum=0, arcs='', legend='';
  items.forEach(function(it,i){
    var pct=it.max>0?Math.min(100,Math.max(0,(it.cur/it.max)*100)):0;
    if(it.cur>0 && pct<1) pct=1;
    sum+=pct;
    var usable=Math.max(0,segment-gap), dash=(usable*pct/100).toFixed(2), offset=(-(i*segment)).toFixed(2);
    var common='cx="60" cy="60" r="43" stroke-dashoffset="'+offset+'" transform="rotate(-90 60 60)"';
    arcs+='<circle class="trk-multi-track" '+common+' stroke="var(--qx-border)" stroke-dasharray="'+usable.toFixed(2)+' '+(C-usable).toFixed(2)+'"/>';
    arcs+='<circle class="trk-multi-arc" '+common+' stroke="'+it.color+'" stroke-dasharray="'+dash+' '+(C-dash).toFixed(2)+'"/>';
    legend+='<button type="button" class="trk-multi-legend" data-k="'+it.k+'" aria-label="'+it.name+' '+trkBn(it.cur)+' / '+trkBn(it.max)+'"><i style="--trk-legend-color:'+it.color+'"></i><span>'+it.name+'</span><b>'+trkBn(it.cur)+'/'+trkBn(it.max)+'</b></button>';
  });
  var overall=Math.round(sum/items.length);
  var wrap=document.createElement('div'); wrap.className='trk-sum-wrap';
  wrap.innerHTML='<div class="trk-multi-card"><div class="trk-multi-ring"><svg class="trk-multi-svg" viewBox="0 0 120 120" role="img" aria-label="সামগ্রিক অগ্রগতি '+trkBn(overall)+' শতাংশ"><circle class="trk-multi-base" cx="60" cy="60" r="43"/>'+arcs+'<text class="trk-multi-percent" x="60" y="57">'+trkBn(overall)+'%</text><text class="trk-multi-caption" x="60" y="73">সামগ্রিক</text></svg></div><div class="trk-multi-legend-list">'+legend+'</div></div>';
  return wrap;
}

function trkBars(vals, color){
  var labels=['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'], h='';
  for (var i=-6;i<=0;i++){
    var v=vals[i+6]||0, d=new Date(trkDateOffset(i)+'T00:00:00');
    h+='<div class="trk-bar'+(i===0?' today':'')+'"><div class="trk-bar-col"><i style="height:'+Math.max(5,Math.round(v*100))+'%;background:'+(v>0?color:'var(--qx-border)')+'"></i></div><span>'+(i===0?'আজ':labels[d.getDay()])+'</span></div>';
  }
  return '<div class="trk-bars">'+h+'</div>';
}
function trkOpenReport(key){
  var box=document.getElementById('gridPopupBox'), overlay=document.getElementById('gridPopupOverlay');
  if(!box||!overlay) return false;
  var d=trkLoad(), td=trkToday();
  var dateStr=new Date().toLocaleDateString('bn-BD',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  var count=function(o){ return Object.keys(o||{}).filter(function(k){return o[k]}).length; };
  var stat=function(n,l){ return '<div class="trk-stat"><b>'+n+'</b><span>'+l+'</span></div>'; };
  var rowsOf=function(list,src){ return '<div class="trk-prayers">'+list.map(function(p){ return '<div class="trk-prayer'+(src[p[0]]?' on':'')+'"><span>'+p[1]+'</span><i></i></div>'; }).join('')+'</div>'; };
  var week=function(src,max){ var v=[]; for(var i=-6;i<=0;i++) v.push(count(src[trkDateOffset(i)])/max); return v; };
  var title,color,bt,pct,num,cap,body='',btn=null;
  if(key==='namaz'){
    var nm=d.namaz[td]||{}, n=count(nm), wv=week(d.namaz,5), wsum=0; wv.forEach(function(x){ wsum+=x*5; });
    title='নামাজ'; color='#16a34a'; bt='#fff'; pct=n/5*100; num=trkBn(n)+'/'+trkBn(5); cap='আজকের ওয়াক্ত';
    body=rowsOf([['fajr','ফজর'],['dhuhr','যোহর'],['asr','আসর'],['maghrib','মাগরিব'],['isha','এশা']],nm)
      +'<h4 class="trk-rep-h">গত ৭ দিন</h4>'+trkBars(wv,color)
      +'<div class="trk-rep-note">এই সপ্তাহে মোট <b>'+trkBn(Math.round(wsum/35*100))+'%</b></div>';
  } else if(key==='quran'){
    var rd=0,tg=10,kh=null;
    try{ if(typeof goalData!=='undefined'){ if(goalData.date===td) rd=goalData.readKeys?goalData.readKeys.length:0; tg=goalData.target||10; } }catch(e){}
    try{ kh=JSON.parse(localStorage.getItem('quranix_khatam')||'null'); }catch(e){}
    title='কুরআন'; color='#0d9488'; bt='#fff'; pct=tg>0?Math.min(100,rd/tg*100):0; num=trkBn(rd)+'/'+trkBn(tg); cap='আজ পড়া আয়াত';
    body='<div class="trk-stats">'+stat(trkBn(rd),'আজ পড়া')+stat(trkBn(tg),'দৈনিক লক্ষ্য')+stat(trkBn(6236),'মোট আয়াত')+'</div>'
      +(kh&&kh.days?'<div class="trk-rep-note">খতম প্ল্যান চলছে · <b>'+trkBn(kh.days)+' দিনের</b></div>':'');
    btn={label:'পড়া চালিয়ে যান',go:function(){ setMode('quran'); }};
  } else if(key==='roza'){
    var now=new Date(), y=now.getFullYear(), m=now.getMonth(), dim=new Date(y,m+1,0).getDate(), done=0, dots='';
    for(var k=1;k<=dim;k++){ var ds=y+'-'+String(m+1).padStart(2,'0')+'-'+String(k).padStart(2,'0'), on=!!d.roza[ds]; if(on) done++; dots+='<span class="trk-mdot'+(on?' on':'')+(ds===td?' today':'')+'" title="'+ds+'"></span>'; }
    title='রমজান'; color='#d4a017'; bt='#3b2a00'; pct=Math.min(100,done/30*100); num=trkBn(done)+'/'+trkBn(30); cap='এই মাসে রাখা দিন';
    body='<div class="trk-mgrid">'+dots+'</div>'
      +'<div class="trk-stats">'+stat(trkBn(done),'রোজা রাখা')+stat(d.roza[td]?'হ্যাঁ':'না','আজ রাখা হয়েছে')+'</div>'
      +'<div class="trk-rep-bar"><i style="width:'+pct+'%"></i></div>';
  } else if(key==='hifz'){
    var mem={}; try{ mem=JSON.parse(localStorage.getItem('quranix_hifz_mem')||'{}'); }catch(e){}
    var mc=Object.keys(mem).length;
    title='হিফজ'; color='#7c3aed'; bt='#fff'; pct=mc>0?Math.max(1,mc/6236*100):0; num=trkBn(mc)+'/'+trkBn(6236); cap='মুখস্থ আয়াত';
    body='<div class="trk-stats">'+stat(trkBn(mc),'মুখস্থ মার্ক করা')+stat(trkBn(6236-mc),'বাকি আয়াত')+'</div>'
      +'<div class="trk-rep-note">সূরা খুলে হিফজ মোড চালু করে আয়াত মুখস্থ মার্ক করুন</div>';
    btn={label:'কুরআন খুলুন',go:function(){ setMode('quran'); }};
  } else if(key==='dhikr'){
    var dh=d.dhikr[td]||{}, dn=count(dh);
    title='জিকির'; color='#4ade80'; bt='#14532d'; pct=dn/4*100; num=trkBn(dn)+'/'+trkBn(4); cap='আজকের জিকির';
    body=rowsOf([['morning','সকালের জিকির'],['evening','সন্ধ্যার জিকির'],['sleep','ঘুমের আগের দোয়া'],['durud','দুরুদ ১০০ বার']],dh)
      +'<h4 class="trk-rep-h">গত ৭ দিন</h4>'+trkBars(week(d.dhikr,4),color);
    btn={label:'জিকির শুরু করুন',go:function(){ setMode('tasbih'); }};
  } else return false;
  box.classList.remove('wide','wide-fixed');
  box.innerHTML='<div class="pp-header"><h3>'+title+'</h3><button type="button" class="pp-close" aria-label="বন্ধ করুন" id="trkRepClose">{{close}}</button></div>'
    +'<div class="trk-rep" style="--trk-c:'+color+'"><small class="trk-rep-date">'+dateStr+'</small><div class="trk-rep-ring">'+trkRing(pct,color,bt,num)+'</div><div class="trk-rep-cap">'+cap+'</div>'+body
    +(btn?'<button type="button" class="pp-btn trk-rep-btn" id="trkRepGo" style="background:'+color+';color:'+bt+'">'+btn.label+'</button>':'')+'</div>';
  overlay.classList.add('open');
  document.getElementById('trkRepClose').onclick=function(){ overlay.classList.remove('open'); };
  var go=document.getElementById('trkRepGo');
  if(go) go.onclick=function(){ overlay.classList.remove('open'); if(typeof setMode==='function') btn.go(); };
  return true;
}
window.trkOpenReport=trkOpenReport;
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
  var dh=d.dhikr[td]||{}; var dhDone=Object.keys(dh).filter(function(k){return dh[k]}).length;
  var box=document.createElement('div'); box.className='khatam-card qx-tracker-home-card';
  var score=Math.round(((nDone/5)*0.6+(dhDone/4)*0.2+((d.roza[td]?1:0)*0.2))*100);
  var bar=Math.min(100,Math.round(score/cfg.goal*100));
  box.innerHTML='<div class="khatam-row"><b>{{bar_chart}} আজকের ট্র্যাকার</b><span>'+trkBn(score)+'% · লক্ষ্য '+trkBn(cfg.goal)+'%</span></div>'
    +'<div class="khatam-row"><span>{{i_mosque}} নামাজ '+trkBn(nDone)+'/৫</span><span>{{i_ramadan}} রমজান '+(d.roza[td]?'{{check_circle:f}}':'{{hourglass_top}}')+'</span><span>{{i_tasbih}} জিকির '+trkBn(dhDone)+'/৪</span></div>'
    +'<div class="goal-track" style="margin:8px 0"><div class="goal-fill qx-tracker-home-fill" style="width:'+bar+'%;background:'+cfg.color+'"></div></div>'
    +'<div class="khatam-row"><span class="qx-tracker-open-label">ট্র্যাকার খোলো {{chevron_right}}</span><span>সব ক্যাটাগরি এক জায়গায়</span></div>';
  var edit=mk('button','qx-tracker-card-edit','সাজান'); edit.type='button'; edit.innerHTML='{{edit}} সাজান'; edit.onclick=function(e){e.stopPropagation();trkOpenCardCustomize();}; box.appendChild(edit);
  box.onclick=function(){ if(typeof setMode==='function') setMode('tracker'); };
  return box;
}
function renderTracker(){
  var _prevScroll = window.scrollY;
  if(typeof showOther==='function') showOther('{{bar_chart}} ট্র্যাকার');
  var d=trkLoad(); var td=trkToday();
  const appEl = document.getElementById('app');
  // overall
  var nm=d.namaz[td]||{}, nDone=Object.keys(nm).filter(function(k){return nm[k]}).length;
  var dh=d.dhikr[td]||{}, dhDone=Object.keys(dh).filter(function(k){return dh[k]}).length;
  var habitDone=d.habits.filter(function(h){ return h.days && h.days[td]; }).length;
  var head=document.createElement('div'); head.className='trk-head';
  var dateStr=new Date().toLocaleDateString('bn-BD',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  head.innerHTML='<small>'+dateStr+'</small><div class="big">আজকের আমল</div>';
  appEl.appendChild(head);
  var sumEl=trkBuildSummary(d,td,nDone,dhDone);
  appEl.appendChild(sumEl);

  // 1. NAMAZ
  var c1=document.createElement('div'); c1.className='trk-cat';
  c1.innerHTML='<h3>{{i_mosque}} নামাজ ট্র্যাকার</h3><div class="sub">আজ কোন ওয়াক্ত পড়লা, টিক দাও</div>';
  c1.appendChild(trkDots(function(ds){ var x=d.namaz[ds]||{}; return Object.keys(x).filter(function(k){return x[k]}).length>=5; }));
  var prayers=[['fajr','ফজর'],['dhuhr','যোহর'],['asr','আসর'],['maghrib','মাগরিব'],['isha','এশা']];
  prayers.forEach(function(p){
    c1.appendChild(trkRow('{{i_mosque}} '+p[1], '', !!(d.namaz[td]||{})[p[0]], function(v){
      d.namaz[td]=d.namaz[td]||{}; if(v) d.namaz[td][p[0]]=1; else delete d.namaz[td][p[0]]; trkSave(d); renderTracker();
      if(v && typeof showToast==='function') showToast(p[1]+' নামাজ');
    }));
  });
  var wk=document.createElement('div'); wk.className='trk-mini'; wk.style.marginTop='6px';
  var last7=0; for (let i=-6;i<=0;i++){ var x=d.namaz[trkDateOffset(i)]||{}; last7+=Object.keys(x).filter(function(k){return x[k]}).length; }
  wk.textContent='গত ৭ দিনে মোট '+trkBn(last7)+' ওয়াক্ত পড়া হয়েছে';
  c1.appendChild(wk); appEl.appendChild(c1);

  // 2. QURAN
  var c2=document.createElement('div'); c2.className='trk-cat';
  var todayRead=0; try{ todayRead=(typeof goalData!=='undefined' && goalData.date===td)?goalData.readKeys.length:0; }catch(e){}
  var kh=null; try{ kh=JSON.parse(localStorage.getItem('quranix_khatam')||'null'); }catch(e){}
  c2.innerHTML='<h3>{{i_quran}} কুরআন ট্র্যাকার</h3><div class="sub">আজ '+trkBn(todayRead)+' আয়াত পড়া হয়েছে'+(kh?' · খতম প্ল্যান চলছে ('+trkBn(kh.days)+' দিনের)':'')+'</div>';
  var goBtn=document.createElement('button'); goBtn.className='dl-btn'; goBtn.style.marginTop='6px'; goBtn.textContent='{{i_quran}} কুরআন পড়তে যাও';
  goBtn.onclick=function(){ if(typeof setMode==='function') setMode('quran'); };
  var khBtn=document.createElement('button'); khBtn.className='dl-btn ghost'; khBtn.style.marginTop='6px'; khBtn.style.marginLeft='6px'; khBtn.textContent='{{calendar_month}} খতম প্ল্যান দেখো';
  khBtn.onclick=function(){ if(typeof renderKhatamPopup==='function') renderKhatamPopup(); };
  c2.appendChild(goBtn); c2.appendChild(khBtn); appEl.appendChild(c2);

  // 3. HIFZ
  var c3=document.createElement('div'); c3.className='trk-cat';
  var mem={}; try{ mem=JSON.parse(localStorage.getItem('quranix_hifz_mem')||'{}'); }catch(e){}
  var memCount=Object.keys(mem).length;
  c3.innerHTML='<h3>{{psychology}} হিফজ ট্র্যাকার</h3><div class="sub">মোট মুখস্থ মার্ক করা আয়াত: <b>'+trkBn(memCount)+'টি</b></div><div class="trk-mini">নতুন আয়াত মুখস্থ করতে সূরা খুলে {{psychology}} হিফজ মোড চালু করো, মুখস্থ হলে {{check_circle:f}} মার্ক করো</div>';
  appEl.appendChild(c3);

  // 4. ROZA
  var c4=document.createElement('div'); c4.className='trk-cat';
  c4.innerHTML='<h3>{{i_ramadan}} রমজান ট্র্যাকার</h3><div class="sub">নফল রমজান / কাজা রমজান — আজ রাখলে টিক দাও</div>';
  c4.appendChild(trkDots(function(ds){ return !!d.roza[ds]; }));
  var thisMonth=0; Object.keys(d.roza).forEach(function(ds){ if(ds.slice(0,7)===td.slice(0,7)) thisMonth++; });
  c4.appendChild(trkRow('{{i_ramadan}} আজ রমজান রেখেছি', 'এই মাসে '+trkBn(thisMonth)+'টি রমজান', !!d.roza[td], function(v){ if(v) d.roza[td]=1; else delete d.roza[td]; trkSave(d); renderTracker(); }));
  appEl.appendChild(c4);

  // 5. DHIKR / AZKAR
  var c5=document.createElement('div'); c5.className='trk-cat';
  c5.innerHTML='<h3>{{i_tasbih}} জিকির ট্র্যাকার</h3><div class="sub">দৈনিক জিকির — সকাল / সন্ধ্যা / ঘুমের আগে</div>';
  c5.appendChild(trkDots(function(ds){ var x=d.dhikr[ds]||{}; return Object.keys(x).filter(function(k){return x[k]}).length>=4; }));
  var dz=[['morning','{{wb_sunny}} সকালের জিকির'],['evening','{{wb_twilight}} সন্ধ্যার জিকির'],['sleep','{{bedtime}} ঘুমের আগের দোয়া'],['durud','{{i_hadith}} দুরুদ ১০০ বার']];
  dz.forEach(function(z){
    c5.appendChild(trkRow(z[1], '', !!(d.dhikr[td]||{})[z[0]], function(v){ d.dhikr[td]=d.dhikr[td]||{}; if(v) d.dhikr[td][z[0]]=1; else delete d.dhikr[td][z[0]]; trkSave(d); renderTracker(); }));
  });
  appEl.appendChild(c5);

  // 6. CUSTOM HABITS
  var c6=document.createElement('div'); c6.className='trk-cat';
  c6.innerHTML='<h3>{{star:f}} নিজের হ্যাবিট ট্র্যাকার</h3>';
  if(!d.habits.length){ var e=document.createElement('div'); e.className='trk-mini'; e.textContent='এখনো কোনো হ্যাবিট নেই'; c6.appendChild(e); }
  d.habits.forEach(function(h){
    var streak=0; for (let i=0;i<30;i++){ if(h.days && h.days[trkDateOffset(-i)]) streak++; else if(i>0) break; }
    var row=trkRow((h.icon ? trkEscapeHtml(h.icon) : '{{star:f}}')+' '+trkEscapeHtml(h.name), 'স্ট্রিক: '+trkBn(streak)+' দিন', !!(h.days&&h.days[td]), function(v){ h.days=h.days||{}; if(v) h.days[td]=1; else delete h.days[td]; trkSave(d); renderTracker(); });
    // delete button
    var del=document.createElement('button'); del.textContent='{{delete}}'; del.style.cssText='border:0;background:none;font-size:var(--qx-fs-lg);cursor:pointer'; del.onclick=function(){ window.qxShowConfirm('“'+h.name+'” হ্যাবিটটা মুছে ফেলতে চান?', function(){ d.habits=d.habits.filter(function(x){return x.id!==h.id}); trkSave(d); renderTracker(); }, null, { title:'হ্যাবিট মুছে ফেলুন', okLabel:'মুছে ফেলুন', danger:true }); };
    row.appendChild(del); c6.appendChild(row);
  });
  var add=document.createElement('button'); add.className='dl-btn ghost'; add.style.marginTop='8px'; add.textContent='+ নিজের হ্যাবিট যোগ করো';
  var HABIT_SUGGESTIONS=[['💧','পানি খাওয়া'],['💪','ব্যায়াম'],['🌅','সকালের দোয়া'],['📖','কুরআন পড়া']];
  function saveHabit(name, icon){
    d.habits.push({id:Date.now(), name:name, icon:icon, days:{}}); trkSave(d); renderTracker();
    if(typeof showToast==='function') showToast('হ্যাবিট যোগ হয়েছে');
  }
  add.onclick=function(){
    var free=HABIT_SUGGESTIONS.filter(function(s){ return !d.habits.some(function(h){ return h.name===s[1]; }); });
    window.qxShowPrompt('নাম বেছে নিন বা নিজের হ্যাবিটের নাম লিখুন', '', function(name){
      if(name===null) return;
      name=name.trim();
      if(!name) return;
      if(name.length>40){ showToast('হ্যাবিটের নাম সর্বোচ্চ ৪০ অক্ষরের হতে পারবে'); return; }
      if(d.habits.length>=100){ showToast('সর্বোচ্চ ১০০টি হ্যাবিট যোগ করা যাবে'); return; }
      if(d.habits.some(function(h){ return h.name===name; })){ showToast('এই হ্যাবিটটি আগে থেকেই আছে'); return; }
      var known=HABIT_SUGGESTIONS.filter(function(s){ return s[1]===name; })[0];
      if(known){ saveHabit(name, known[0]); return; }
      window.qxShowPrompt('আইকন বেছে নিন বা একটা ইমোজি লিখুন (ঐচ্ছিক)', '', function(icon){
        if(icon===null) return;
        icon=(icon||'').trim().slice(0,8);
        if(!icon) icon='{{star:f}}';
        saveHabit(name, icon);
      }, { title:'আইকন', okLabel:'সংরক্ষণ', suggestions:[{v:'⭐',t:'⭐'},{v:'✅',t:'✅'},{v:'🤲',t:'🤲'},{v:'📿',t:'📿'},{v:'🌿',t:'🌿'}] });
    }, { title:'নতুন হ্যাবিট', okLabel:'সংরক্ষণ', placeholder:'হ্যাবিটের নাম',
         suggestions: free.map(function(s){ return {v:s[1], t:s[0]+' '+s[1]}; }) });
  };
  c6.appendChild(add); appEl.appendChild(c6);

  var sumTargets={namaz:c1,quran:c2,roza:c4,hifz:c3,dhikr:c5};
  sumEl.querySelectorAll('.trk-multi-legend').forEach(function(btn){
    btn.onclick=function(){ var k=btn.getAttribute('data-k'); if(trkOpenReport(k)) return; var el=sumTargets[k]; if(el && el.scrollIntoView) el.scrollIntoView({behavior:'smooth',block:'start'}); };
  });

  var note=document.createElement('div'); note.className='note'; note.style.textAlign='center';
  note.textContent='ট্র্যাকার ডিভাইসে স্বয়ংক্রিয়ভাবে সেভ হয় এবং Quranix JSON ব্যাকআপের সাথেও সংরক্ষিত থাকে।';
  appEl.appendChild(note);
  if(_prevScroll>0){ setTimeout(function(){ window.scrollTo(0,_prevScroll); }, 0); }
}
window.renderTracker=renderTracker; window.buildTrackerCard=buildTrackerCard;
// [TRACKER] end




// [TAJWEED] start
/* ===== TAJWEED COLOR CODE ===== */
(function(){
  var ON = localStorage.getItem('quranix_tajweed')==='1';
  window.tajweedOn = ON;
  function isComb(ch){ var c=ch.charCodeAt(0); return (c>=0x064B && c<=0x0652) || c===0x0670 || c===0x0653 || c===0x0654 || c===0x0655; }
  function esc(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  // Split into clusters: base char + following combining marks
  function clusters(text){
    var out=[]; var cur='';
    for (let i=0;i<text.length;i++){ var ch=text[i]; if(isComb(ch) && cur){ cur+=ch; } else { if(cur) out.push(cur); cur=ch; } }
    if(cur) out.push(cur); return out;
  }
  function baseOf(cl){ return cl[0]; }
  function has(cl, code){ return cl.indexOf(code)>=0; }
  function renderTajweed(text){
    if(!text) return '';
    var cls=clusters(text);
    var IKHFA=['ت','ث','ج','د','ذ','ز','س','ش','ص','ض','ط','ظ','ف','ق','ك'];
    var IDGHAM=['ي','ر','م','ل','و','ن'];
    var QAL=['ق','ط','ب','ج','د'];
    var out='';
    for (let i=0;i<cls.length;i++){
      var cl=cls[i]; var b=baseOf(cl); var next = cls[i+1] ? baseOf(cls[i+1]) : '';
      var hasSukun = has(cl, '\u0652');
      var hasTanween = has(cl,'\u064B')||has(cl,'\u064C')||has(cl,'\u064D');
      var hasShadda = has(cl,'\u0651');
      var hasMadd = has(cl,'\u0653')||has(cl,'\u0670');
      var klass='';
      // Madd: madda sign OR long vowel with superscript alef
      if(hasMadd) klass='tj-madd';
      // Ghunnah: nun/mim mushaddad
      else if(hasShadda && (b==='ن'||b==='م')) klass='tj-ghunnah';
      // Qalqalah: qalb letters with sukun
      else if(hasSukun && QAL.indexOf(b)>=0) klass='tj-qalqalah';
      // Nun sakinah / tanween rules - look at next base letter
      else if((hasSukun||hasTanween) && b==='ن'){
        if(next==='ب') klass='tj-iqlab';
        else if(IDGHAM.indexOf(next)>=0) klass='tj-idgham';
        else if(IKHFA.indexOf(next)>=0) klass='tj-ikhfa';
      }
      // Tanween on other letters (e.g. ً on ا/ت etc) - same nun rules
      else if(hasTanween && next){
        if(next==='ب') klass='tj-iqlab';
        else if(IDGHAM.indexOf(next)>=0) klass='tj-idgham';
        else if(IKHFA.indexOf(next)>=0) klass='tj-ikhfa';
      }
      // Mim sakinah + ba = ikhfa shafawi (pink-ish: use ikhfa)
      else if(hasSukun && b==='م' && next==='ب') klass='tj-ikhfa';
      // Lam of Allah? keep default - skip to avoid false positives
      if(klass) out+='<span class="'+klass+'">'+esc(cl)+'</span>'; else out+=esc(cl);
    }
    return out;
  }
  window.renderTajweed=renderTajweed;
  function apply(showLegend){
    window.tajweedOn=ON;
    localStorage.setItem('quranix_tajweed', ON?'1':'0');
    document.querySelectorAll('.ayah .ar').forEach(function(el){
      var raw=el.dataset.raw||el.textContent;
      el.dataset.raw=raw;
      if(ON) el.innerHTML=renderTajweed(raw); else el.textContent=raw;
    });
    const leg = document.getElementById('tajweedLegend');
    if(leg){
      var legendVisible=localStorage.getItem('quranix_tajweed_legend')!=='0';
      if(ON && legendVisible && showLegend) window.qxShowTransientPanel(leg, 5000);
      else window.qxHideTransientPanel(leg);
    }
    const tg = document.getElementById('tajweedToggle'); if(tg) tg.classList.toggle('on', ON);
    const mini = document.getElementById('gTajweedMini'); if(mini) mini.textContent=ON?'চালু {{chevron_right}}':'বন্ধ {{chevron_right}}';
  }
  window.toggleTajweed=function(){ ON=!ON; apply(true); };
  window.setTajweed=function(v){ ON=!!v; apply(); };
  // Tajweed Color shortcut is placed in the first quick-grid row.
  function addTajweedQuick(){
    const tools = document.getElementById('quranFeatureControls');
    if(!tools || document.getElementById('tajweedToggle')) return;
    var b=document.createElement('button');
    b.id='tajweedToggle'; b.className='g-quick-btn'; b.title='তাজভিদ কালার';
    b.innerHTML='{{palette}}<span>তাজভিদ কালার</span>';
    b.onclick=function(){ window.toggleTajweed(); };
    tools.appendChild(b);
    b.classList.toggle('on', ON);
  }
  addTajweedQuick(); setTimeout(addTajweedQuick, 700);
  // Tajweed color remains active when its information panel auto-hides.
  // Apply after surah loads (ayahCards render later)
  function revealLegend(){
    if(!ON) return;
    var leg=document.getElementById('tajweedLegend');
    if(!leg) return;
    localStorage.setItem('quranix_tajweed_legend','1');
    window.qxShowTransientPanel(leg, 5000);
  }
  document.addEventListener('click', function(e){
    if(e.target.closest('#tajweedLegendClose')){
      localStorage.setItem('quranix_tajweed_legend','0');
      window.qxHideTransientPanel(document.getElementById('tajweedLegend'));
      return;
    }
    if(e.target.closest('#tajweedToggle')) { localStorage.setItem('quranix_tajweed_legend','1'); return; }
    if(e.target.closest('#tajweedLegend')) { revealLegend(); return; }
    if(e.target.closest('#app .surah-item, #app .home-tile, #app .home-quick-btn')) setTimeout(apply, 400);
  });
  document.addEventListener('touchstart', function(e){
    if(e.target.closest('#tajweedLegendClose')) return;
    if(e.target.closest('#tajweedToggle, #tajweedLegend')) revealLegend();
  }, {passive:true});
  setTimeout(apply, 800);
})();
// [TAJWEED] end




// [WORD-BY-WORD] start
/* ===== WORD-BY-WORD TRANSLATION ===== */
(function(){
  var ON = localStorage.getItem('quranix_ww')==='1';
  window.wwOn = ON;
  // Common words fallback dictionary (word without diacritics -> meaning)
  var DICT = {
    'الله':'আল্লাহ','الرحمن':'পরম করুণাময়','الرحيم':'অতি দয়ালু','رب':'প্রতিপালক','العالمين':'সব জগতের','مالك':'মালিক','يوم':'দিন','الدين':'বিচার / প্রতিদান','إياك':'শুধু তোমারই','نعبد':'আমরা ইবাদত করি','نستعين':'আমরা সাহায্য চাই','اهدنا':'আমাদের পথ দেখাও','الصراط':'পথ','المستقيم':'সোজা, সরল','الذين':'যারা','أنعمت':'তুমি অনুগ্রহ করেছ','عليهم':'তাদের উপর','المغضوب':'ক্রোধপ্রাপ্ত','الضالين':'পথভ্রষ্ট','قل':'বলো','هو':'তিনি','أحد':'এক, অদ্বিতীয়','الصمد':'অমুখাপেক্ষী','لم':'না, কখনো না','يلد':'জন্ ্ম দেন','يولد':'জন্ম নেন','كفوا':'সমকক্ষ','من':'থেকে / যে','شر':'অনিষ্ট','ما':'যা','خلق':'সৃষ্টি করেছেন','الناس':'মানুষ','الفلق':'ভোর / ফেটে ওঠা','الناس':'মানুষ','ملك':'বাদশাহ','إله':'ইলাহ, উপাস্য','الوسواس':'কুমন্ত্রণাদাতা','الخناس':'আত্মগোপনকারী','صدور':'বুকসমূহ','الجنة':'জিন','الحمد':'সব প্রশংসা','لله':'আল্লাহর জন্য','الذي':'যিনি','كان':'ছিলেন','ما':'যা / না','في':'মধ্যে','إلى':'দিকে','على':'উপর','إن':'নিশ্চয়ই','أن':'যে','لا':'না','قد':'নিশ্চয়ই','كل':'সব','هذا':'এই','ذلك':'ওই','كان':'ছিল','قال':'বললেন','آمنوا':'ঈমান এনেছে','كفروا':'কুফরি করেছে','الذين':'যারা','رسول':'রাসূল','كتاب':'কিতাব','آية':'আয়াত / নিদর্শন','سماء':'আসমান','أرض':'জমিন','نار':'আগুন','جنة':'জান্নাত','ماء':'পানি','نور':'আলো','ظلمات':'অন্ধকার','حق':'সত্য','باطل':'মিথ্যা','صبر':'ধৈর্য','صلاة':'নামাজ','زكاة':'যাকাত','صوم':'রমজান','حج':'হজ','مؤمن':'মুমিন','كافر':'কাফের','ظالم':'জালিম','متقون':'মুত্তাকি','رحمة':'রহমত, দয়া','عذاب':'শাস্তি','مغفرة':'ক্ষমা','توبة':'তওবা','دعاء':'দোয়া','شكر':'কৃতজ্ঞতা','خير':'কল্যাণ','شر':'অকল্যাণ','حياة':'জীবন','موت':'মৃত্যু','آخرة':'আখিরাত','دنيا':'দুনিয়া','قلب':'অন্তর','علم':'জ্ঞান','عمل':'আমল','نفس':'আত্মা','روح':'রূহ'
  };
  function stripDiacritics(s){ return s.replace(/[\u064B-\u0652\u0670\u0653\u0654\u0655\u0671]/g,'').replace(/[\u0640]/g,'').trim(); }
  function dictLookup(word){
    var clean=stripDiacritics(word);
    if(DICT[clean]) return DICT[clean];
    // try removing prefixes: ال, و, ف, ب, ل, من
    var variants=[clean.replace(/^و?ال/,'ال'), clean.replace(/^ال/,'') , clean.replace(/^[وفبل]/,'')];
    for (let i=0;i<variants.length;i++){ if(DICT[variants[i]]) return DICT[variants[i]]; }
    return null;
  }
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  // Cache: ww:Surah:Ayah -> [{word, translit, meaning}]
  function cacheGet(s,a){ try{ return JSON.parse(localStorage.getItem('ww:'+s+':'+a)||'null'); }catch(e){ return null; } }
  function cacheSet(s,a,v){ try{ localStorage.setItem('ww:'+s+':'+a, JSON.stringify(v)); }catch(e){} }
  async function fetchWords(s,a){
    var cached=cacheGet(s,a); if(cached) return cached;
    try{
      var url='https://api.quran.com/api/v4/verses/by_key/'+s+':'+a+'?words=true&language=bn&word_fields=text_uthmani,transliteration';
      var r=await fetch(url); if(!r.ok) throw new Error('HTTP '+r.status);
      var j=await r.json(); var verse=j.verse||j;
      var words=verse.words||[];
      // Filter out end markers / pauses, keep real words
      var out=words.filter(function(w){ return w.char_type_name==='word'; }).map(function(w){
        var tr=''; if(w.transliteration) tr=w.transliteration.text||'';
        var mean=''; if(w.translation) mean=w.translation.text||'';
        // Quran.com word translation is often English when language=bn fails - keep it, fallback dict will override if English-looking? Keep as is
        return {word:w.text_uthmani||w.text, translit:tr, meaning:mean};
      });
      if(out.length) cacheSet(s,a,out);
      return out;
    }catch(e){ return null; }
  }
  window.quranixFetchWords=fetchWords;
  function renderAyahArabic(ar, surah, ayah){
    var base = (window.tajweedOn && window.renderTajweed) ? window.renderTajweed(ar) : esc(ar);
    // Word-by-word applies only to Quran ayahs (surah + ayah known). Hadith and dua text stays plain.
    if(!ON || !surah || !ayah) return base;
    // Split original Arabic by spaces, apply tajweed per word if on, wrap each word
    var words=String(ar).split(/\s+/);
    var html=words.map(function(w,i){
      var inner = (window.tajweedOn && window.renderTajweed) ? window.renderTajweed(w) : esc(w);
      return '<span class="ww-word" data-w="'+i+'" data-s="'+surah+'" data-a="'+ayah+'">'+inner+'</span>';
    }).join(' ');
    return html;
  }
  window.renderAyahArabic=renderAyahArabic;
  function apply(showHint){
    window.wwOn=ON; localStorage.setItem('quranix_ww', ON?'1':'0');
    document.body.classList.toggle('ww-on', ON);
    const tg = document.getElementById('wwToggle'); if(tg) tg.classList.toggle('on', ON);
    const mini = document.getElementById('gWwMini'); if(mini) mini.textContent=ON?'চালু {{chevron_right}}':'বন্ধ {{chevron_right}}';
    document.querySelectorAll('.ayah .ar').forEach(function(el){
      var raw=el.dataset.raw||el.textContent; el.dataset.raw=raw;
      el.innerHTML=renderAyahArabic(raw, parseInt(el.dataset.surah||0,10), parseInt(el.dataset.ayah||0,10));
    });
    // The hint panel auto-hides independently; Word-by-Word mode stays active.
    const bar = document.getElementById('wwBar');
    if(bar){
      if(ON && document.querySelector('.ww-word')){
        if(showHint) window.qxShowTransientPanel(bar, 5000);
      }else{
        window.qxHideTransientPanel(bar);
      }
    }
  }
  window.toggleWordMode=function(){ ON=!ON; apply(true); };
  // Click delegation for words
  document.addEventListener('click', function(e){
    var w=e.target.closest('.ww-word'); if(!w) return;
    if(!ON) return;
    e.stopPropagation(); e.preventDefault();
    window.qxShowTransientPanel(document.getElementById('wwBar'), 5000);
    openWordSheet(w);
  });
  async function openWordSheet(el){
    var s=parseInt(el.dataset.s||0,10), a=parseInt(el.dataset.a||0,10), idx=parseInt(el.dataset.w||0,10);
    var wordText=el.textContent.trim();
    // Keep the ayah card now: the word spans inside it are rebuilt whenever the ayah text re-renders.
    var card=el.closest('.ayah');
    // close existing
    var old=document.querySelector('.ww-sheet'); if(old) old.remove();
    var sheet=document.createElement('div'); sheet.className='ww-sheet';
    sheet.innerHTML='<button class="ww-close" id="wwX">{{close}}</button><div class="ww-meta">সূরা '+s+' · আয়াত '+a+' · শব্দ '+(idx+1)+'</div><div id="wwBody" class="ww-body"><div class="ww-loading">লোড হচ্ছে...</div></div>';
    document.body.appendChild(sheet);
    sheet.querySelector('#wwX').onclick=function(){ sheet.remove(); };
    var body=sheet.querySelector('#wwBody');
    // Try API first (has transliteration + meaning)
    var words= (s&&a) ? await fetchWords(s,a) : null;
    var entry = words && words[idx] ? words[idx] : null;
    var dictMean=dictLookup(wordText);
    var translit=entry&&entry.translit?entry.translit:'';
    var meaning=entry&&entry.meaning?entry.meaning:'';
    // If API meaning looks like English or empty, prefer dict
    if(!meaning || /^[A-Za-z]/.test(meaning)) { if(dictMean) meaning=dictMean; }
    if(!meaning) meaning='এই শব্দের বাংলা অর্থ ডাটাবেসে পাওয়া যায়নি — পুরো আয়াতের অনুবাদ দেখো।';
    var html='<div class="ww-detail"><div class="ww-meaning">'+esc(meaning)+'</div><div class="ww-ar">'+esc(wordText)+'</div></div>';
    if(translit) html+='<div class="ww-pronunciation"><span>উচ্চারণ</span><strong>'+esc(translit)+'</strong></div>';
    html+='<div style="margin-top:12px;display:flex;gap:8px;justify-content:space-between"><button class="ac-btn ghost" id="wwPrev">{{chevron_left}} আগের শব্দ</button><button class="ac-btn" id="wwNext">পরের শব্দ {{chevron_right}}</button></div>';
    body.innerHTML=html;
    var prevBtn=body.querySelector('#wwPrev'), nextBtn=body.querySelector('#wwNext');
    // Find the neighbour word live inside the same ayah card (the card stays; its word spans are replaced on re-render)
    var wordAt=function(i){ return card ? card.querySelector('.ww-word[data-w="'+i+'"]') : null; };
    if(prevBtn){
      prevBtn.disabled=!wordAt(idx-1); if(prevBtn.disabled) prevBtn.style.opacity='0.45';
      prevBtn.onclick=function(){ var t=wordAt(idx-1); if(!t) return; sheet.remove(); openWordSheet(t); };
    }
    if(nextBtn){
      nextBtn.disabled=!wordAt(idx+1); if(nextBtn.disabled) nextBtn.style.opacity='0.45';
      nextBtn.onclick=function(){ var t=wordAt(idx+1); if(!t) return; sheet.remove(); openWordSheet(t); };
    }
  }
  function addBtn(){
    const tools = document.getElementById('quranFeatureControls'); if(!tools||document.getElementById('wwToggle')) return;
    var b=document.createElement('button'); b.id='wwToggle'; b.className='g-quick-btn'; b.title='শব্দে শব্দে অনুবাদ'; b.innerHTML='{{abc}}<span>শব্দে শব্দে</span>';
    b.onclick=function(){ window.toggleWordMode(); };
    tools.appendChild(b);
  }
  addBtn(); setTimeout(addBtn, 600);
  const bar = document.getElementById('wwBar');
  const bc = document.getElementById('wwBarClose');
  if(bc) bc.onclick=function(e){
    if(e) { e.preventDefault(); e.stopPropagation(); }
    window.qxHideTransientPanel(bar);
  };
  if(bar) bar.addEventListener('click', function(e){
    if(e.target.closest('#wwBarClose')) return;
    if(ON) window.qxShowTransientPanel(bar, 5000);
  });
  document.addEventListener('click', function(){
    setTimeout(function(){ if(ON) apply(false); }, 400);
  });
  setTimeout(function(){ apply(true); }, 800);
})();
// [WORD-BY-WORD] end





// [HIJRI-CALENDAR] start
/* ===== HIJRI CALENDAR ===== */
(function(){
  var MONTHS_BN=['মুহাররম','সফর','রবিউল আউয়াল','রবিউল আখির','জুমাদাল উলা','জুমাদাল আখিরা','রজব','শাবান','রমজান','শাওয়াল','জিলকদ','জিলহজ'];
  var MONTHS_AR=['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];
  function hijriParts(date){
    try{
      var fmt=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'});
      var parts={}; fmt.formatToParts(date).forEach(function(p){ parts[p.type]=p.value; });
      return {day:parseInt(parts.day,10), month:parseInt(parts.month,10), year:parseInt(parts.year,10)};
    }catch(e){
      try{
        var fmt2=new Intl.DateTimeFormat('en-u-ca-islamic',{day:'numeric',month:'numeric',year:'numeric'});
        var p2={}; fmt2.formatToParts(date).forEach(function(p){ p2[p.type]=p.value; });
        return {day:parseInt(p2.day,10), month:parseInt(p2.month,10), year:parseInt(p2.year,10)};
      }catch(e2){ return null; }
    }
  }
  window.quranixHijriParts=hijriParts;
  function bnNum(n){ return (typeof toBn==='function'?toBn(n):String(n)); }
  function fmtGreg(d){ return d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}); }
  function hijriStr(date){ var h=hijriParts(date); if(!h) return '—'; return bnNum(h.day)+' '+MONTHS_BN[h.month-1]+' '+bnNum(h.year)+' হিজরি'; }
  function findNextHijri(m, day){
    var today=new Date(); today.setHours(0,0,0,0);
    for (let i=0;i<400;i++){
      var d=new Date(today); d.setDate(d.getDate()+i);
      var h=hijriParts(d); if(h && h.month===m && h.day===day) return {date:d, days:i};
    }
    return null;
  }
  var EVENTS=[
    {m:1,d:1,ic:'i_hijri',name:'হিজরি নববর্ষ',desc:'নতুন হিজরি বছরের শুরু'},
    {m:1,d:10,ic:'wb_twilight',name:'আশুরা',desc:'মুহাররমের ১০ তারিখ — রোজা রাখা সুন্নত'},
    {m:3,d:12,ic:'auto_awesome',name:'মিলাদুন্নবী ﷺ',desc:'নবী ﷺ-এর জন্মস্মরণ — জন্মতারিখ নিয়ে ঐতিহাসিক মতভেদ আছে'},
    {m:7,d:27,ic:'nights_stay',name:'লাইলাতুল মেরাজ',desc:'ইসরা ও মেরাজের স্মরণ — ২৭ রজব তারিখটি প্রমাণিত নয়'},
    {m:8,d:15,ic:'bedtime',name:'লাইলাতুল বরাত',desc:'১৫ শাবানের রাত — এর বিশেষ ফজিলত ও আমল নিয়ে আলেমদের মতভেদ আছে'},
    {m:9,d:1,ic:'i_ramadan',name:'রমজান শুরু',desc:'রহমত, মাগফিরাত, নাজাতের মাস'},
    {m:9,d:27,ic:'stars',name:'লাইলাতুল কদর',desc:'শেষ দশকের বেজোড় রাতগুলোতে খুঁজুন — ২৭ তারিখ নিশ্চিত নয়'},
    {m:10,d:1,ic:'star',name:'ঈদুল ফিতর',desc:'রমজান শেষে ঈদ'},
    {m:12,d:9,ic:'wb_sunny',name:'আরাফার দিন',desc:'হজের মূল দিন — হিজরি ৯ জিলহজ'},
    {m:12,d:10,ic:'pets',name:'ঈদুল আজহা',desc:'কুরবানির ঈদ'},
  ];
  // Concise, source-based notes. Where a date/virtue is disputed, the popup says so explicitly.
  var EVENT_INFO={
    'হিজরি নববর্ষ':{
      about:'১ মুহাররম হিজরি বর্ষপঞ্জির প্রথম দিন। এটি নতুন চন্দ্রবর্ষের সূচনা; দিনটিকে ঘিরে নির্দিষ্ট বিশেষ নামাজ, রোজা বা দোয়া সহিহ সূত্রে নির্ধারিত নয়।',
      quran:'আল্লাহর কাছে মাসের সংখ্যা বারো — সূরা আত-তাওবা ৯:৩৬।',
      hadith:'বছরের চারটি মাস সম্মানিত — সহিহ আল-বুখারি, ৪৬৬২; সহিহ মুসলিম, ১৬৭৯। তবে ১ মুহাররমের জন্য আলাদা ইবাদত নির্দিষ্ট করা হয়নি।',
      source:'কুরআন: আত-তাওবা ৯:৩৬। হাদিস: সহিহ আল-বুখারি ৪৬৬২; সহিহ মুসলিম ১৬৭৯।'
    },
    'আশুরা':{
      about:'১০ মুহাররমকে আশুরা বলা হয়। মূসা (আ.) ও বনী ইসরাঈলকে ফিরআউনের হাত থেকে মুক্তি দেওয়ার ঘটনার কৃতজ্ঞতায় রাসূল ﷺ এ দিনে রোজা রেখেছেন।',
      quran:'মূসা (আ.)-কে তাঁর সম্প্রদায়সহ সমুদ্র পার করানোর ঘটনা — সূরা আল-বাকারা ২:৫০; সূরা ইউনুস ১০:৯০–৯২। আয়াতগুলো ঘটনাটি বর্ণনা করে; আশুরার রোজার নির্দেশ হাদিসে এসেছে।',
      hadith:'আশুরার রোজায় আগের বছরের গুনাহ মোচনের আশা — সহিহ মুসলিম, ১১৬২। পরের বছর বেঁচে থাকলে ৯ তারিখেও রোজা রাখার ইচ্ছা রাসূল ﷺ প্রকাশ করেছিলেন — সহিহ মুসলিম, ১১৩৪।',
      source:'কুরআন: আল-বাকারা ২:৫০; ইউনুস ১০:৯০–৯২। হাদিস: সহিহ মুসলিম ১১৬২, ১১৩৪; সহিহ আল-বুখারি ২০০৪।'
    },
    'মিলাদুন্নবী ﷺ':{
      about:'এ দিনটি অনেক মুসলিম নবী মুহাম্মদ ﷺ-এর জন্মস্মরণে পালন করেন। তবে ১২ রবিউল আউয়াল জন্মতারিখ হিসেবে সর্বসম্মতভাবে প্রমাণিত নয়; ঐতিহাসিক মতভেদ রয়েছে। এ উপলক্ষে নির্দিষ্ট বার্ষিক উৎসব পালনের নির্দেশ কুরআন বা সহিহ হাদিসে নেই।',
      quran:'রাসূল ﷺ-কে সমগ্র জগতের জন্য রহমত হিসেবে পাঠানো হয়েছে — সূরা আল-আম্বিয়া ২১:১০৭।',
      hadith:'সোমবারের রোজা সম্পর্কে রাসূল ﷺ বলেছেন, এ দিনেই তিনি জন্মগ্রহণ করেছেন এবং তাঁর ওপর ওহি নাজিল হয়েছে — সহিহ মুসলিম, ১১৬২। হাদিসটি সোমবারের রোজার প্রসঙ্গে; বার্ষিক জন্মোৎসবের নির্দেশ নয়।',
      source:'কুরআন: আল-আম্বিয়া ২১:১০৭। হাদিস: সহিহ মুসলিম ১১৬২।'
    },
    'লাইলাতুল মেরাজ':{
      about:'ইসরা হলো মসজিদুল হারাম থেকে মসজিদুল আকসা পর্যন্ত রাতের সফর; মেরাজে ঊর্ধ্বলোকে আরোহণের বিষয়টি মুসলিম ঐতিহ্যে বর্ণিত। ২৭ রজব তারিখটি নির্ভরযোগ্য সহিহ দলিলে নির্দিষ্ট নয়।',
      quran:'রাতের সফরের উল্লেখ — সূরা আল-ইসরা ১৭:১।',
      hadith:'মেরাজের ঘটনায় পাঁচ ওয়াক্ত সালাত ফরজ হওয়ার বিবরণ — সহিহ আল-বুখারি, ৩৪৯; সহিহ মুসলিম, ১৬২।',
      source:'কুরআন: আল-ইসরা ১৭:১। হাদিস: সহিহ আল-বুখারি ৩৪৯; সহিহ মুসলিম ১৬২।'
    },
    'লাইলাতুল বরাত':{
      about:'১৫ শাবানের রাতকে অনেকে লাইলাতুল বরাত বলেন। এ রাতের বিশেষ ফজিলত সম্পর্কে কিছু বর্ণনা আছে, কিন্তু সেগুলোর গ্রহণযোগ্যতা ও এ রাতে নির্দিষ্ট ইবাদতের বিধান নিয়ে মুহাদ্দিস ও আলেমদের মধ্যে মতভেদ রয়েছে।',
      quran:'কুরআনে ১৫ শাবানের রাতকে লাইলাতুল বরাত নামে নির্দিষ্ট করা হয়নি। সূরা আদ-দুখান ৪৪:৩-কে এ রাতের সঙ্গে যুক্ত করার ব্যাখ্যা প্রচলিত, তবে বহু মুফাসসির আয়াতটিকে লাইলাতুল কদরের সঙ্গে সম্পর্কিত করেছেন।',
      hadith:'১৫ শাবানের রাতের বর্ণনা — সুনান ইবন মাজাহ, ১৩৯০; এ বর্ণনার সনদ ও গ্রহণযোগ্যতা নিয়ে আলেমদের মতভেদ রয়েছে। এ রাতে নির্দিষ্ট ১০০ রাকাত বা বিশেষ পদ্ধতির নামাজের সহিহ প্রমাণ নেই।',
      source:'কুরআন: আদ-দুখান ৪৪:৩ (ব্যাখ্যায় মতভেদ)। হাদিস: সুনান ইবন মাজাহ ১৩৯০ (গ্রেডিং বিষয়ে মতভেদ)।'
    },
    'রমজান শুরু':{
      about:'রমজান ইসলামের নবম মাস। এ মাসে প্রাপ্তবয়স্ক, সক্ষম মুসলিমদের ওপর রোজা ফরজ; কুরআন নাজিলের সূচনাও এ মাসের সঙ্গে সম্পর্কিত।',
      quran:'রমজান মাসেই কুরআন নাজিল করা হয়েছে এবং তোমাদের মধ্যে যে এ মাস পাবে সে যেন রোজা রাখে — সূরা আল-বাকারা ২:১৮৩–১৮৫।',
      hadith:'ঈমান ও সওয়াবের আশায় রমজানের রোজা রাখলে পূর্বের গুনাহ ক্ষমার আশা — সহিহ আল-বুখারি, ১৯০১; সহিহ মুসলিম, ৭৬০।',
      source:'কুরআন: আল-বাকারা ২:১৮৩–১৮৫। হাদিস: সহিহ আল-বুখারি ১৯০১; সহিহ মুসলিম ৭৬০।'
    },
    'লাইলাতুল কদর':{
      about:'লাইলাতুল কদর এমন এক মহিমান্বিত রাত, যা হাজার মাসের চেয়েও উত্তম। এটি রমজানের শেষ দশকে খুঁজতে বলা হয়েছে; ২৭তম রাতেই নিশ্চিত—এমন কথা বলা যায় না।',
      quran:'লাইলাতুল কদর হাজার মাসের চেয়ে উত্তম — সূরা আল-কদর ৯৭:১–৫।',
      hadith:'রমজানের শেষ দশকের বেজোড় রাতগুলোতে লাইলাতুল কদর খুঁজতে নির্দেশ — সহিহ আল-বুখারি, ২০১৭; সহিহ মুসলিম, ১১৬৯।',
      source:'কুরআন: আল-কদর ৯৭:১–৫। হাদিস: সহিহ আল-বুখারি ২০১৭; সহিহ মুসলিম ১১৬৯।'
    },
    'ঈদুল ফিতর':{
      about:'১ শাওয়াল হলো রমজানের রোজা শেষের ঈদুল ফিতর। এ দিন মুসলিমরা ঈদের সালাত আদায় করেন এবং আল্লাহর দেওয়া রোজা পালনের তাওফিকের জন্য কৃতজ্ঞতা প্রকাশ করেন।',
      quran:'রোজার নির্ধারিত দিন পূর্ণ করা এবং আল্লাহর মহিমা ঘোষণা করার নির্দেশ — সূরা আল-বাকারা ২:১৮৫।',
      hadith:'ঈদের সালাতে যাওয়ার আগে রাসূল ﷺ বিজোড় সংখ্যক খেজুর খেতেন — সহিহ আল-বুখারি, ৯৫৩। ফিতরা ঈদের সালাতের আগে আদায়ের নির্দেশ — সহিহ আল-বুখারি, ১৫০৩।',
      source:'কুরআন: আল-বাকারা ২:১৮৫। হাদিস: সহিহ আল-বুখারি ৯৫৩, ১৫০৩।'
    },
    'আরাফার দিন':{
      about:'৯ জিলহজ হজের গুরুত্বপূর্ণ দিন। হাজিরা আরাফার ময়দানে অবস্থান করেন। যারা হজে নেই, তাদের জন্য এ দিনের রোজার বিশেষ ফজিলত বর্ণিত হয়েছে।',
      quran:'হজের বিধান ও আরাফা থেকে ফিরে আল্লাহকে স্মরণের উল্লেখ — সূরা আল-বাকারা ২:১৯৮।',
      hadith:'আরাফার দিনের রোজা আগের ও পরের বছরের গুনাহ মোচনের কারণ হবে বলে আশা — সহিহ মুসলিম, ১১৬২।',
      source:'কুরআন: আল-বাকারা ২:১৯৮। হাদিস: সহিহ মুসলিম ১১৬২।'
    },
    'ঈদুল আজহা':{
      about:'১০ জিলহজ ঈদুল আজহা। এ দিন ঈদের সালাতের পর সামর্থ্যবান মুসলিমরা কুরবানি করেন; এটি ইবরাহিম (আ.)-এর আনুগত্য ও আল্লাহর সন্তুষ্টির জন্য ত্যাগের স্মারক।',
      quran:'কুরবানির পশুর রক্ত-মাংস নয়, আল্লাহর কাছে পৌঁছে তাকওয়া — সূরা আল-হজ ২২:৩৪–৩৭।',
      hadith:'ঈদের সালাতের আগে কুরবানি করলে তা যথাযথ কুরবানি হয় না; সালাতের পর করলে সুন্নাহ অনুযায়ী হয় — সহিহ আল-বুখারি, ৫৫৪৫।',
      source:'কুরআন: আল-হজ ২২:৩৪–৩৭। হাদিস: সহিহ আল-বুখারি ৫৫৪৫।'
    }
  };
  var EVENT_LABELS={
    'হিজরি নববর্ষ':['পরিচিতি','কুরআনের আলোকে','হাদিসের বর্ণনা'],
    'আশুরা':['আশুরার তাৎপর্য','কুরআনে ঘটনার উল্লেখ','রাসূল ﷺ-এর সুন্নাহ'],
    'মিলাদুন্নবী ﷺ':['দিনটির পরিচয়','কুরআনের দিকনির্দেশ','হাদিসে যা পাওয়া যায়'],
    'লাইলাতুল মেরাজ':['ইসরা ও মেরাজ','কুরআনের প্রমাণ','হাদিসের বিবরণ'],
    'লাইলাতুল বরাত':['রাতটির পরিচয়','কুরআনের ব্যাখ্যা','বর্ণিত হাদিস'],
    'রমজান শুরু':['রমজানের মাহাত্ম্য','কুরআনের নির্দেশ','নবী ﷺ-এর বাণী'],
    'লাইলাতুল কদর':['মহিমান্বিত রাত','কুরআনে লাইলাতুল কদর','হাদিসের নির্দেশনা'],
    'ঈদুল ফিতর':['ঈদের পরিচয়','কুরআনের নির্দেশনা','ঈদসংক্রান্ত হাদিস'],
    'আরাফার দিন':['আরাফার গুরুত্ব','কুরআনের উল্লেখ','রোজার ফজিলত'],
    'ঈদুল আজহা':['কুরবানির ঈদ','কুরআনের শিক্ষা','সুন্নাহর নির্দেশ']
  };
  var infoOverlay=null;
  function closeEventInfo(){ if(infoOverlay) infoOverlay.classList.remove('open'); }
  function ensureEventInfo(){
    if(infoOverlay) return infoOverlay;
    infoOverlay=document.createElement('div'); infoOverlay.className='hijri-info-overlay'; infoOverlay.setAttribute('role','presentation');
    infoOverlay.innerHTML='<section class="hijri-info-box" role="dialog" aria-modal="true" aria-labelledby="hijriInfoTitle"><button type="button" class="hijri-info-close" aria-label="বন্ধ করুন">×</button><div class="hijri-info-content"></div></section>';
    document.body.appendChild(infoOverlay);
    infoOverlay.addEventListener('click',function(e){ if(e.target===infoOverlay) closeEventInfo(); });
    infoOverlay.querySelector('.hijri-info-close').addEventListener('click',closeEventInfo);
    document.addEventListener('keydown',function(e){ if(e.key==='Escape' && infoOverlay.classList.contains('open')) closeEventInfo(); });
    return infoOverlay;
  }
  function openEventInfo(ev,date){
    var data=EVENT_INFO[ev.name]; if(!data) return;
    var ov=ensureEventInfo(), content=ov.querySelector('.hijri-info-content');
    content.innerHTML='';
    function section(label,value,cls){ var wrap=document.createElement('div'); wrap.className='hijri-info-section'; var b=document.createElement('b'); b.textContent=label; var p=document.createElement('p'); if(cls) p.className=cls; p.textContent=value; wrap.appendChild(b); wrap.appendChild(p); content.appendChild(wrap); }
    var title=document.createElement('div'); title.className='hijri-info-title'; title.id='hijriInfoTitle'; title.textContent=ev.name; content.appendChild(title);
    var dt=document.createElement('div'); dt.className='hijri-info-date'; dt.textContent=(date?fmtGreg(date)+' · ':'')+bnNum(ev.d)+' '+MONTHS_BN[ev.m-1]; content.appendChild(dt);
    var labels=EVENT_LABELS[ev.name]||['পরিচিতি','কুরআনের উল্লেখ','হাদিসের বর্ণনা'];
    section(labels[0],data.about);
    section(labels[1],data.quran);
    section(labels[2],data.hadith);
    section('তথ্যসূত্র',data.source,'hijri-info-source');
    ov.classList.add('open');
    var close=ov.querySelector('.hijri-info-close'); if(close) close.focus();
  }
  function nextEvent(){
    var best=null;
    EVENTS.forEach(function(ev){
      var f=findNextHijri(ev.m, ev.d);
      if(f && (!best || f.days<best.days)) best={ev:ev, date:f.date, days:f.days};
    });
    return best;
  }
  function buildHijriCard(){
    var h=hijriParts(new Date()); var ne=nextEvent();
    var box=document.createElement('div'); box.className='khatam-card';
    box.innerHTML='<div class="khatam-row"><b>{{i_hijri}} হিজরি ক্যালেন্ডার</b><span>আজ</span></div>'
      +'<div style="text-align:center;font-size:var(--qx-fs-xl);font-weight:700;color:var(--qx-main-color)">'+(h?hijriStr(new Date()):'—')+'</div>'
      +(ne?'<div class="khatam-row"><span>{{hourglass_top}} পরের ইভেন্ট: <b>'+ne.ev.name+'</b></span><span>'+(ne.days===0?'আজই!':bnNum(ne.days)+' দিন বাকি')+'</span></div>':'')
      +'<div class="khatam-row"><span style="color:var(--qx-main-color);font-weight:700">হিজরি ক্যালেন্ডার দেখো {{chevron_right}}</span><span>রমজান / ঈদ কবে?</span></div>';
    box.onclick=function(){ if(typeof setMode==='function') setMode('hijri'); };
    return box;
  }
  function renderHijri(){
    if(typeof showOther==='function') showOther('{{i_hijri}} হিজরি ক্যালেন্ডার');
    const appEl = document.getElementById('app');
    var h=hijriParts(new Date());
    if(!h){
      var unavailable=document.createElement('div'); unavailable.className='hijri-top';
      unavailable.textContent='এই ব্রাউজারে হিজরি ক্যালেন্ডার গণনা সমর্থিত নয়। আপডেটেড Chrome বা অন্য আধুনিক ব্রাউজারে চেষ্টা করুন।';
      appEl.appendChild(unavailable);
      return;
    }
    var top=document.createElement('div'); top.className='hijri-top';
    top.innerHTML='<small>আজ · '+fmtGreg(new Date())+'</small><div class="big">{{i_hijri}} '+hijriStr(new Date())+'</div>';
    appEl.appendChild(top);
    // Next event
    var ne=nextEvent();
    if(ne){
      var nx=document.createElement('div'); nx.className='hijri-event next hijri-upcoming';
      var C2=119.38, frac2=Math.min(ne.days,354)/354;
      var enNext = ne.date ? ne.date.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}) : '—';
      nx.innerHTML='<div class="he-side"><span class="he-ic">{{'+ne.ev.ic+'}}</span></div>'
        +'<div class="he-main"><b class="he-name">'+ne.ev.name+'</b><div class="trk-mini">'+ne.ev.desc+'</div><div class="he-date-en">'+enNext+'</div></div>'
        +'<div class="he-side"><div class="he-ring"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="he-track" cx="22" cy="22" r="19"/><circle class="he-arc" cx="22" cy="22" r="19" transform="translate(44,0) scale(-1,1) rotate(-90 22 22)" stroke-dasharray="'+C2+'" stroke-dashoffset="'+(C2*(1-frac2)).toFixed(2)+'"/></svg>'
        +'<span class="he-days">'+(ne.days===0?'আজই!':'<b>'+bnNum(ne.days)+'</b><small>দিন বাকি</small>')+'</span></div></div>';
      appEl.appendChild(nx);
    }
    // Month calendar
    var calHead=document.createElement('h3'); calHead.style.cssText='margin:14px 0 4px;color:var(--qx-main-color)'; calHead.textContent='{{i_hijri}} হিজরি মাস: '+MONTHS_BN[h.month-1]+' '+bnNum(h.year);
    appEl.appendChild(calHead);
    var cal=document.createElement('div'); cal.className='hijri-cal';
    var wd=['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'];
    wd.forEach(function(w){ var d=document.createElement('div'); d.className='trk-mini'; d.style.textAlign='center'; d.textContent=w; cal.appendChild(d); });
    // Find start of Hijri month
    var start=new Date(); start.setHours(0,0,0,0);
    for (let i=0;i<35;i++){ var hh=hijriParts(start); if(hh && hh.day===1) break; start.setDate(start.getDate()-1); }
    // Offset for weekday
    var offset=start.getDay();
    for (let k=0;k<offset;k++){ cal.appendChild(document.createElement('div')); }
    // Days of month (until next month starts, max 30)
    var cur=new Date(start);
    for (let dnum=1; dnum<=30; dnum++){
      var hh2=hijriParts(cur); if(!hh2 || hh2.month!==h.month || hh2.year!==h.year) break;
      var cell=document.createElement('div'); cell.className='hijri-day'+(hh2.day===h.day?' today':'');
      var evToday=EVENTS.filter(function(ev){ return ev.m===hh2.month && ev.d===hh2.day; });
      if(evToday.length) cell.classList.add('event');
      cell.innerHTML='<div class="hnum">'+bnNum(hh2.day)+'</div><div style="margin-top:2px">'+cur.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+'</div>'+(evToday.length?'<div style="font-size:9px;color:var(--qx-event)">● '+evToday[0].name+'</div>':'');
      (function(evList, date){ if(evList.length){ cell.setAttribute('role','button'); cell.setAttribute('tabindex','0'); cell.setAttribute('aria-label',evList[0].name+' সম্পর্কে জানুন'); cell.onclick=function(){ openEventInfo(evList[0],date); }; cell.onkeydown=function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openEventInfo(evList[0],date); } }; } })(evToday, new Date(cur));
      cal.appendChild(cell);
      cur.setDate(cur.getDate()+1);
    }
    appEl.appendChild(cal);
    var note=document.createElement('div'); note.className='note'; note.style.textAlign='center'; note.textContent='আরবি মাসের তারিখ চাঁদ দেখার উপর নির্ভরশীল — রমজান / ঈদের চূড়ান্ত তারিখের জন্য স্থানীয় ঘোষণা দেখো।';
    appEl.appendChild(note);
    // All events sorted
    var evHead=document.createElement('h3'); evHead.style.cssText='margin:14px 0 4px;color:var(--qx-main-color)'; evHead.textContent='{{event}} গুরুত্বপূর্ণ আগামী দিনগুলো';
    appEl.appendChild(evHead);
    var sorted=EVENTS.map(function(ev){ var f=findNextHijri(ev.m, ev.d); return {ev:ev, date:f?f.date:null, days:f?f.days:999}; }).sort(function(a,b){ return a.days-b.days; });
    sorted.forEach(function(it){
      var row=document.createElement('div'); row.className='hijri-event hijri-upcoming'+(it.days===0?' next':'');
      var C=119.38, frac=Math.min(it.days,354)/354;
      var enDate = it.date ? it.date.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}) : '—';
      row.innerHTML='<div class="he-side"><span class="he-ic">{{'+it.ev.ic+'}}</span></div>'
        +'<div class="he-main"><b class="he-name">'+it.ev.name+'</b><div class="trk-mini">'+it.ev.desc+'</div><div class="he-date-en">'+enDate+'</div></div>'
        +'<div class="he-side"><div class="he-ring"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="he-track" cx="22" cy="22" r="19"/><circle class="he-arc" cx="22" cy="22" r="19" transform="translate(44,0) scale(-1,1) rotate(-90 22 22)" stroke-dasharray="'+C+'" stroke-dashoffset="'+(C*(1-frac)).toFixed(2)+'"/></svg>'
        +'<span class="he-days">'+(it.days===0?'আজই!':'<b>'+bnNum(it.days)+'</b><small>দিন বাকি</small>')+'</span></div></div>';
      row.setAttribute('role','button'); row.setAttribute('tabindex','0'); row.setAttribute('aria-label',it.ev.name+' সম্পর্কে জানুন');
      row.onclick=function(){ openEventInfo(it.ev,it.date); };
      row.onkeydown=function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openEventInfo(it.ev,it.date); } };
      appEl.appendChild(row);
    });
    const mini = document.getElementById('gHijriMini'); if(mini) mini.textContent=h?hijriStr(new Date()).slice(0,12)+' {{chevron_right}}':'{{chevron_right}}';
  }
  window.renderHijri=renderHijri; window.buildHijriCard=buildHijriCard; window.quranixHijri={hijriStr:hijriStr, nextEvent:nextEvent};
})();
// [HIJRI-CALENDAR] end




// [PWA: install + service worker] start
/* ===== PWA: install + service worker ===== */
(function(){
  var deferred = null;
  var installButton = document.getElementById('pwaInstallBtn');
  var bannerClose = document.getElementById('pwaBannerClose');
  var mini = document.getElementById('gPwaMini');
  var updateNoticeShown = false;

  window.quranixInstallAvailable = false;

  var INSTALLED_KEY = 'quranix_installed';

  function inApp(){
    return typeof window.isInApp === 'function'
      ? window.isInApp()
      : ((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true);
  }

  function getInstalledFlag(){
    try { return localStorage.getItem(INSTALLED_KEY) === '1'; }
    catch(e) { return false; }
  }

  function setInstalledFlag(value){
    try {
      if (value) localStorage.setItem(INSTALLED_KEY, '1');
      else localStorage.removeItem(INSTALLED_KEY);
    } catch(e) {}
  }

  // অ্যাপের ভিতরে বা (ব্রাউজারে থাকলেও) ডিভাইসে ইনস্টল করা থাকলে true
  function isInstalled(){
    return inApp() || getInstalledFlag();
  }

  function updateMini(){
    if (mini) mini.textContent = inApp() ? '{{chevron_right}}' : (isInstalled() ? 'অ্যাপ খুলুন {{chevron_right}}' : 'ইনস্টল করুন {{chevron_right}}');
  }

  // ব্রাউজার ট্যাব থেকে ইনস্টল করা অ্যাপ খোলার চেষ্টা (লিংক ক্যাপচার কাজ করলে অ্যাপে খুলবে)
  function openInstalledApp(){
    if (inApp()) return;
    try { window.open(new URL('./', location.href).href, '_blank'); } catch(e) {}
    setTimeout(function(){
      if (document.visibilityState === 'visible' && typeof showToast === 'function') {
        showToast('অ্যাপ না খুললে হোম স্ক্রিন বা অ্যাপ তালিকা থেকে Quranix খুলুন');
      }
    }, 1500);
  }

  function isBannerDismissed(){
    try { return localStorage.getItem('quranix_pwa_dismiss') === '1'; }
    catch(e) { return false; }
  }

  function showBanner(){
    var banner = document.getElementById('pwaBanner');
    if (banner && !isInstalled() && !isBannerDismissed()) {
      banner.style.display = '';
      banner.classList.add('show');
    }
  }

  function hideBanner(){
    var banner = document.getElementById('pwaBanner');
    if (banner) banner.classList.remove('show');
  }

  function setInstallAvailability(value){
    window.quranixInstallAvailable = !!value;
  }

  window.addEventListener('beforeinstallprompt', function(event){
    event.preventDefault();
    deferred = event;
    // প্রম্পট আসা মানে অ্যাপ এখন ইনস্টল করা নেই (আনইনস্টল হলে পুরনো ফ্ল্যাগ মুছে যাবে)
    setInstalledFlag(false);
    setInstallAvailability(true);
    updateMini();
    showBanner();
  });

  window.addEventListener('appinstalled', function(){
    deferred = null;
    setInstalledFlag(true);
    setInstallAvailability(false);
    hideBanner();
    updateMini();
    if (typeof showToast === 'function') showToast('Quranix ইনস্টল হয়েছে');
  });

  if (installButton) installButton.onclick = function(){ doInstall(); };
  if (bannerClose) bannerClose.onclick = function(){
    hideBanner();
    try { localStorage.setItem('quranix_pwa_dismiss', '1'); } catch(e) {}
  };

  async function doInstall(){
    if (inApp()) return; // অ্যাপের ভিতরে কিছুই দেখানো/করা হবে না
    if (isInstalled()) { openInstalledApp(); return; }

    if (deferred) {
      var promptEvent = deferred;
      deferred = null;
      setInstallAvailability(false);
      try {
        await promptEvent.prompt();
        var choice = await promptEvent.userChoice;
        if (choice && choice.outcome === 'accepted') {
          hideBanner();
        } else if (typeof showToast === 'function') {
          showToast('ইনস্টল বাতিল করা হয়েছে');
        }
      } catch(error) {
        if (typeof showToast === 'function') showToast('ইনস্টল প্রম্পট খোলা যায়নি; ব্রাউজার মেনু ব্যবহার করুন');
      }
      return;
    }

    var isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
    var isAndroid = /Android/i.test(navigator.userAgent);
    if (isIOS) {
      window.qxShowAlert('iPhone বা iPad-এ Safari খুলে Share {{chevron_right}} Add to Home Screen {{chevron_right}} Add নির্বাচন করুন।');
    } else if (isAndroid) {
      window.qxShowAlert('Chrome-এর ⋮ মেনু {{chevron_right}} Install app / Add to Home screen নির্বাচন করুন।');
    } else {
      window.qxShowAlert('PC-তে Chrome বা Edge-এর address bar-এর Install আইকন, অথবা মেনু {{chevron_right}} Install Quranix নির্বাচন করুন।');
    }
  }

  window.quranixInstall = doInstall;
  window.quranixIsInstalled = isInstalled;
  window.quranixOpenApp = openInstalledApp;

  // ব্রাউজারে থাকলেও ইনস্টল আছে কি না যাচাই (Chrome Android; manifest-এ related_applications লাগে)
  if (!inApp() && navigator.getInstalledRelatedApps) {
    navigator.getInstalledRelatedApps().then(function(apps){
      if (apps && apps.length) { setInstalledFlag(true); hideBanner(); updateMini(); }
    }).catch(function(){});
  }

  // Service workers require an eligible secure origin; file:// preview is intentionally skipped.
  if ('serviceWorker' in navigator && window.isSecureContext && location.protocol !== 'file:') {
    window.addEventListener('load', function(){
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(function(registration){

        if (registration && typeof registration.update === 'function') {
          registration.update().catch(function(error){
            console.warn('Quranix service worker update check failed', error);
          });
        }

        // Warm the app shell and optional local assets whenever the app is opened online.
        if (navigator.onLine && registration.active) {
          registration.active.postMessage({ type: 'QX_SYNC_ASSETS' });
        }

        if (registration && registration.waiting && !updateNoticeShown) {
          updateNoticeShown = true;
          if (typeof showToast === 'function') showToast('Quranix-এর নতুন আপডেট প্রস্তুত। রিফ্রেশ করলে চালু হবে।');
        }

        registration.addEventListener('updatefound', function(){
          var installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', function(){
            if (installing.state === 'installed' && navigator.serviceWorker.controller && !updateNoticeShown) {
              updateNoticeShown = true;
              if (typeof showToast === 'function') showToast('Quranix-এর নতুন আপডেট প্রস্তুত। রিফ্রেশ করলে চালু হবে।');
            }
          });
        });
      }).catch(function(error){
        console.warn('Quranix service worker registration failed', error);
      });
    });
  }

  updateMini();
})();
// [PWA: install + service worker] end




// PHASE 1 - Reliability Fixes (matching only)
// [FULL-RESET (qxFullReset)] start
(function(){
  // 1.1 Full Reset: remove Quranix-owned data only; leave unrelated origin data intact.
  window.qxFullReset = async function(){
    let complete = true;
    if(typeof window.qxCancelActivePackageJob === 'function') window.qxCancelActivePackageJob();
    if(typeof window.qxCloseOfflineAudioConnections === 'function') window.qxCloseOfflineAudioConnections();
    if(typeof window.qxCloseOfflineContentConnections === 'function') window.qxCloseOfflineContentConnections();

    const dbs = ['quranix-audio','quranix-content'];
    for(const name of dbs){
      try{
        if(window.indexedDB && indexedDB.deleteDatabase){
          await new Promise((resolve,reject) => {
            const request = indexedDB.deleteDatabase(name);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error || new Error('IndexedDB delete failed'));
            request.onblocked = () => reject(new Error('IndexedDB delete blocked'));
          });
        }
      }catch(e){
        complete = false;
      }
    }

    // Quranix's named settings/progress keys plus its namespaced caches.
    const quranixKeys = new Set([
      'bm','saved','last','notes','goal','tasbih','loc','asr','calcMethod','tzMode','dstAdd',
      'prayerAlerts','edition','reciter','fs','theme','appPrefs','audioSpeedIdx',
      'autoPlayNext','tafsirId'
    ]);
    try{
      const keys = [];
      for(let i = 0; i < localStorage.length; i++){
        const key = localStorage.key(i);
        if(key && (quranixKeys.has(key) || key.startsWith('quranix_') || key.startsWith('c:') || key.startsWith('ww:'))){
          keys.push(key);
        }
      }
      for(const key of keys) localStorage.removeItem(key);
    }catch(e){
      complete = false;
    }

    // No Quranix code uses sessionStorage today; remove only future/past namespaced entries.
    try{
      const keys = [];
      for(let i = 0; i < sessionStorage.length; i++){
        const key = sessionStorage.key(i);
        if(key && key.startsWith('quranix_')) keys.push(key);
      }
      for(const key of keys) sessionStorage.removeItem(key);
    }catch(e){
      complete = false;
    }

    // Preserve caches belonging to other apps on the same origin.
    if(window.caches){
      try{
        const keys = await caches.keys();
        for(const key of keys){
          if(!/^quranix(?:[-_]|$)/i.test(key)) continue;
          try{
            const deleted = await caches.delete(key);
            if(!deleted) complete = false;
          }catch(e){
            complete = false;
          }
        }
      }catch(e){
        complete = false;
      }
    }
    return complete;
  };

  // 1.2 PWA dismiss: read on load
  try{
    const dismissed = localStorage.getItem('quranix_pwa_dismiss');
    if (dismissed === '1'){
      const banner = document.getElementById('pwaBanner');
      if (banner) banner.style.display = 'none';
      // The PWA module already owns the close-button listener.
    }
  }catch(e){}


  // 1.5 Home search controls stay hidden; the header search button opens the search popup (grid popup script).
  try{
    const header = document.querySelector('header');
    const qEl = document.getElementById('q');
    const controls = document.getElementById('controls');
    if(header && controls && header.contains(controls)) header.parentNode.insertBefore(controls, header.nextSibling);
    if(header && qEl && header.contains(qEl) && controls) controls.prepend(qEl);
    if(controls) controls.style.display = 'none';
  }catch(e){}

  // 1.6 আইকন ফন্ট: লোড হলে আইকন দেখাও; না হলে .ms লেখার বদলে ইউনিকোড চিহ্ন দেখাও (কাঁচা শব্দ নয়)
  try{
    var QX_IC_FB={abc:'Ab',chevron_left:'',chevron_right:'',keyboard_arrow_up:'',keyboard_arrow_down:'',auto_awesome:'\u2728',auto_stories:'\uD83D\uDCD6',bar_chart:'\uD83D\uDCCA',bedtime:'\uD83C\uDF19',
      bubble_chart:'\u25CC',calendar_month:'\uD83D\uDCC5',calendar_today:'\uD83D\uDCC5',event:'\uD83D\uDCC5',check:'\u2713',done:'\u2713',done_all:'\u2713',check_circle:'\u2714',
      close:'\u2715',cancel:'\u2715',content_copy:'\u29C9',crop_portrait:'\u25AF',crop_square:'\u25A2',dark_mode:'\uD83C\uDF19',nightlight:'\uD83C\uDF19',nights_stay:'\uD83C\uDF19',
      delete:'\uD83D\uDDD1',download:'\u2B07',edit:'\u270E',edit_note:'\uD83D\uDCDD',explore:'\uD83E\uDDED',filter_list:'\u2261',folder_open:'\uD83D\uDCC2',
      front_hand:'\uD83E\uDD32',grid_view:'\u25A6',list_alt:'\u2630',headphones:'\uD83C\uDFA7',history:'\u27F2',history_edu:'\uD83D\uDCDC',home:'\uD83C\uDFE0',hourglass_top:'\u23F3',
      image:'\uD83D\uDDBC',info:'\u2139',light_mode:'\u2600',wb_sunny:'\u2600',lightbulb:'\uD83D\uDCA1',location_on:'\uD83D\uDCCD',menu_book:'\uD83D\uDCD6',
      more_horiz:'\u22EF',menu_open:'\u2630',mosque:'\uD83D\uDD4C',no_meals:'\u26D4',notifications:'\uD83D\uDD14',palette:'\uD83C\uDFA8',pause:'\u23F8',play_arrow:'\u25B6',
      psychology:'\uD83E\uDDE0',push_pin:'\uD83D\uDCCC',radio_button_unchecked:'\u25CB',refresh:'\u27F3',sync:'\u27F3',save:'\uD83D\uDCBE',search:'\uD83D\uDD0D',
      share:'\u21EA',smartphone:'\uD83D\uDCF1',star:'\u2605',stars:'\u2605',target:'\u25CE',text_fields:'T',toll:'\u25C9',topic:'\uD83D\uDCD1',translate:'\u6587',
      view_in_ar:'\u25C8',view_list:'\u2630',menu:'\u2630',visibility:'\uD83D\uDC41',volume_up:'\uD83D\uDD0A',warning:'\u26A0',wb_twilight:'\uD83C\uDF06',
      add:'+',remove:'\u2212',favorite:'\u2665',bookmark:'\uD83D\uDD16',
      bookmarks:'\uD83D\uDD16',settings:'\u2699',tune:'\u2699',schedule:'\uD83D\uDD52',help:'?',lock:'\uD83D\uDD12',skip_next:'\u23ED',skip_previous:'\u23EE',
      repeat:'\u27F3',format_size:'Aa',vibration:'\uD83D\uDCF3'};
    function qxFbFix(el){
      var n=(el.textContent||'').trim();
      if(el.getAttribute('data-n')===n) return;
      el.setAttribute('data-n',n);
      el.setAttribute('data-g',Object.prototype.hasOwnProperty.call(QX_IC_FB,n)?QX_IC_FB[n]:'\u2022');
    }
    function qxFbScan(r){
      if(r.nodeType===3){ var p=r.parentNode; if(p && p.classList && p.classList.contains('ms')) qxFbFix(p); return; }
      if(r.nodeType!==1) return;
      if(r.classList.contains('ms')) qxFbFix(r);
      if(r.querySelectorAll) r.querySelectorAll('.ms').forEach(qxFbFix);
    }
    var qxFbOn=false;
    window.qxIconFallbackOn=function(){
      if(qxFbOn) return; qxFbOn=true;
      document.body.classList.add('no-icon-font');
      qxFbScan(document.body);
      new MutationObserver(function(ms){
        ms.forEach(function(m){
          if(m.type==='characterData'){ qxFbScan(m.target); return; }
          m.addedNodes.forEach(qxFbScan);
          if(m.target && m.target.classList && m.target.classList.contains('ms')) qxFbFix(m.target);
        });
      }).observe(document.body,{childList:true,subtree:true,characterData:true});
    };
    var qxIconsReady=function(){ document.documentElement.classList.remove('icons-pending'); };
    var qxIconsFail=function(){ window.qxIconFallbackOn(); qxIconsReady(); };
    if(document.fonts && typeof document.fonts.load === 'function'){
      document.fonts.load('200 20px "MSLocal"', 'search').then(function(fontList){
        if(fontList.length>0 && document.fonts.check('200 20px "MSLocal"', 'search')) qxIconsReady(); else qxIconsFail();
      }).catch(qxIconsFail);
    } else { qxIconsReady(); }
  }catch(e){ document.documentElement.classList.remove('icons-pending'); }

})();
// [FULL-RESET (qxFullReset)] end




// PHASE 3 - Accessibility + Responsive
// [KEYBOARD: Escape closes overlays] start
(function(){
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape'){
      const dd = document.getElementById('gridDropdown');
      if (dd) dd.style.display = 'none';
    }
  });
  try{
    const motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const syncReducedMotion = function(){
      const userPreference = typeof appPrefs !== 'undefined' && !!appPrefs.reducedMotion;
      document.documentElement.toggleAttribute('data-reduced-motion', userPreference || !!(motionQuery && motionQuery.matches));
    };
    syncReducedMotion();
    if(motionQuery){
      if(typeof motionQuery.addEventListener === 'function') motionQuery.addEventListener('change', syncReducedMotion);
      else if(typeof motionQuery.addListener === 'function') motionQuery.addListener(syncReducedMotion);
    }
    window.qxSyncReducedMotion = syncReducedMotion;
  }catch(e){}
  document.querySelectorAll('.ar, .ar-name, .aotd-ar').forEach(function(el){
    if (!el.getAttribute('dir')) el.setAttribute('dir','rtl');
    if (!el.getAttribute('lang')) el.setAttribute('lang','ar');
  });
  const logo = document.querySelector('.app-logo');
  if (logo && !logo.getAttribute('alt')) logo.setAttribute('alt','Quranix লোগো');
})();
// [KEYBOARD: Escape closes overlays] end




// [READER-PROGRESS bar placement] start
(function(){
  var rp = document.getElementById("readerProgress");
  if(rp && rp.parentNode !== document.body) document.body.appendChild(rp);
  var homeBtn = document.getElementById("navHome");
  if(homeBtn) homeBtn.addEventListener("click", function(){
    if(typeof window.goHome === "function") window.goHome();
  });
})();
// [READER-PROGRESS bar placement] end




// [READ-WIDTH toggle (widthToggle)] start
(function(){
  var K='quranix_readwide', b=document.body, btn=document.getElementById('widthToggle');
  if(!btn) return;
  function apply(w){ b.classList.toggle('read-wide', w); btn.setAttribute('aria-pressed', w?'true':'false'); }
  var w=false; try{ w = localStorage.getItem(K)==='1'; }catch(e){}
  apply(w);
  btn.onclick=function(){ w=!w; apply(w); try{ localStorage.setItem(K, w?'1':'0'); }catch(e){} };
})();
// [READ-WIDTH toggle (widthToggle)] end

// [QUICK-ACTIONS-BN: Bengali names + DOMContentLoaded apply] start
// Quick Actions বাংলা নাম (গ্রিড/লিস্ট, হোম কাস্টমাইজ ও ড্যাশবোর্ড এডিট এখন হোম ও "আরও" পেজের টুলবারে: qxPageTools)
window.QX_QUICK_ACTIONS_BN = {
  "hijri": "হিজরি ক্যালেন্ডার",
  "downloads": "ডাউনলোড",
  "source": "উৎস ও তথ্যসূত্র",
  "backup": "ব্যাকআপ ও রিস্টোর",
  "pwa": "Quranix অ্যাপ",
  "settings": "Settings",
  "font": "ফন্ট কাস্টমাইজেশন",
  "content-settings": "অনুবাদ, তাফসির ও অডিও",
  "prayer": "নামাজের সময়",
  "qibla": "কিবলা",
  "tasbih": "তাসবিহ",
  "tracker": "ট্র্যাকার",
  "khatm": "খতম"
};
function qxApplyQuickActionsBN(){
  try{
    document.querySelectorAll('.g-quick-btn').forEach(btn => {
      const key = btn.dataset.popup || btn.dataset.type || btn.textContent.trim().toLowerCase();
      const bn = window.QX_QUICK_ACTIONS_BN[key];
      if(bn){
        const label = btn.querySelector('.g-quick-label') || btn.querySelector('span:last-child');
        if(label) label.textContent = bn;
      }
    });
    document.querySelectorAll('.g-menu-item').forEach(item => {
      const key = item.dataset.popup;
      const bn = window.QX_QUICK_ACTIONS_BN[key];
      if(bn){
        // Keep existing Bengali text - already Bengali in HTML, ensure no English remains
      }
    });
  }catch(e){}
}
document.addEventListener('DOMContentLoaded', () => {
  try{ qxApplyQuickActionsBN(); }catch(e){}
});
setTimeout(() => { try{ qxApplyQuickActionsBN(); }catch(e){} }, 800);
// [QUICK-ACTIONS-BN: Bengali names + DOMContentLoaded apply] end

// [FULL-SURAH-AUDIO-PAGE] start
(function(){
  "use strict";
  let activeFilter = "";
  let pageMode = "player";
  let selectedSurah = 0;

  function bnNumber(value){
    return String(value).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[Number(d)]);
  }
  function getSurahList(){
    if (typeof surahs !== "undefined" && Array.isArray(surahs)) return surahs;
    return Array.isArray(window.surahs) ? window.surahs : [];
  }
  function getSurah(number){
    return getSurahList().find(item => Number(item.number) === Number(number));
  }
  function formatTime(seconds){
    if (!Number.isFinite(seconds) || seconds < 0) return "০:০০";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
    return bnNumber(mins + ":" + secs);
  }
  function getCurrentSurah(){
    const state = window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState() : null;
    return state && state.number ? getSurah(state.number) : getSurah(1);
  }
  function renderPage(surahNumber){
    if (Number.isInteger(Number(surahNumber)) && Number(surahNumber) >= 1 && Number(surahNumber) <= 114) selectedSurah = Number(surahNumber);
    window.qxFullAudioPageOpen = true;
    pageMode = "player";
    const pageAlreadyOpen = !!document.querySelector(".qx-full-audio-page");
    if (!pageAlreadyOpen && typeof qxNav !== "undefined" && qxNav.pushMode) qxNav.pushMode();
    showOther("বাংলা কুরআন");
    const page = document.createElement("section");
    page.className = "qx-full-audio-page";
    page.innerHTML = `
      <div class="qx-fa-current-row">
        <button type="button" id="qxFaCurrentPlay" class="qx-surah-audio-btn qx-fa-current-play" data-surah="0" aria-label="বর্তমান সূরা চালান"><span class="ms" data-nosnippet>play_arrow</span></button>
        <div class="qx-fa-current-info">
          <strong id="qxFaCurrentName">কোনো সূরা নির্বাচন করা হয়নি</strong>
          <small id="qxFaCurrentMeta">সূরা নির্বাচন করুন</small>
        </div>
        <button type="button" class="qx-fa-open-list" id="qxFaOpenList" aria-label="সূরার তালিকা"><span class="ms" data-nosnippet>format_list_bulleted</span><span>সূরা তালিকা</span></button>
      </div>
      <section class="qx-fa-player" aria-label="অডিও প্লেয়ার">
        <div class="qx-fa-hero-art" aria-hidden="true">
          <span class="ms qi" data-i="quran" aria-hidden="true" data-nosnippet></span>
        </div>
        <div class="qx-fa-progress" id="qxFaProgress">
          <div class="qx-fa-bar-labels"><b id="qxFaCurrentTime">০:০০</b><b id="qxFaDuration">০:০০</b></div>
          <span id="qxFaProgressFill"><em class="qx-fa-bar-labels on-fill" id="qxFaFillLabels"><b id="qxFaCurrentTime2">০:০০</b><b id="qxFaDuration2">০:০০</b></em></span>
          <input id="qxFaSeek" type="range" min="0" max="1000" value="0" aria-label="অডিওর অবস্থান">
        </div>
        <div class="qx-fa-controls">
          <button type="button" id="qxFaRepeat" aria-label="সূরা পুনরাবৃত্তি" title="সূরা পুনরাবৃত্তি" aria-pressed="false"><span class="ms" data-nosnippet>repeat_one</span></button>
          <button type="button" id="qxFaPrev" aria-label="আগের সূরা" title="আগের সূরা"><span class="ms" data-nosnippet>skip_previous</span></button>
          <button type="button" id="qxFaPlay" class="qx-fa-main-play" aria-label="Play/Pause" title="Play/Pause"><span class="ms" data-nosnippet>play_arrow</span></button>
          <button type="button" id="qxFaNext" aria-label="পরের সূরা" title="পরের সূরা"><span class="ms" data-nosnippet>skip_next</span></button>
          <button type="button" id="qxFaSleep" aria-label="স্লিপ টাইমার" title="স্লিপ টাইমার"><span class="ms" data-nosnippet>bedtime</span><small id="qxFaSleepLabel"></small></button>
        </div>
      </section>`;
    app.appendChild(page);
    if(typeof window.qxHideSharedAudioFloat === "function") window.qxHideSharedAudioFloat();
    page.querySelector("#qxFaOpenList").addEventListener("click", renderListPage);
    page.querySelector("#qxFaPrev").addEventListener("click", () => { const n = selectedSurah || (window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState().number : 0); if (n > 1) { selectedSurah = n - 1; window.qxToggleFullSurahAudio(selectedSurah); } });
    page.querySelector("#qxFaNext").addEventListener("click", () => { const n = selectedSurah || (window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState().number : 0); if (n > 0 && n < 114) { selectedSurah = n + 1; window.qxToggleFullSurahAudio(selectedSurah); } });
    page.querySelector("#qxFaPlay").addEventListener("click", () => { const state = window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState() : null; const n = selectedSurah || (state && state.number) || 1; selectedSurah = n; window.qxToggleFullSurahAudio(n); });
    page.querySelector("#qxFaCurrentPlay").addEventListener("click", () => { const state = window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState() : null; const n = selectedSurah || (state && state.number) || 1; selectedSurah = n; window.qxToggleFullSurahAudio(n); });
    page.querySelector("#qxFaSeek").addEventListener("input", e => { if (window.qxSeekFullSurahAudio) window.qxSeekFullSurahAudio(Number(e.target.value) / 1000); });
    page.querySelector("#qxFaRepeat").addEventListener("click", () => { if (window.qxToggleFullSurahRepeat) window.qxToggleFullSurahRepeat(); });
    page.querySelector("#qxFaSleep").addEventListener("click", () => { if (window.qxCycleFullSurahSleep) window.qxCycleFullSurahSleep(); });
    updatePlayer();
  }
  function renderListPage(){
    const page = document.querySelector(".qx-full-audio-page");
    if (!page) return;
    pageMode = "list";
    page.innerHTML = `
      <header class="qx-fa-topbar">
        <button type="button" class="qx-fa-back" id="qxFaListBack" aria-label="প্লেয়ারে ফিরে যান"><span class="ms" data-nosnippet>chevron_left</span></button>
        <div class="qx-fa-brand"><strong>বাংলা কুরআন</strong><small>সূরার নাম, অর্থ ও আয়াত সূচি</small></div>
        <span class="qx-fa-headphones ms" aria-hidden="true">headphones</span>
      </header>
      <div class="qx-fa-list-head"><h3>সূরার তালিকা <span id="qxFaCount">১১৪টি</span></h3><label class="qx-fa-search"><span class="ms" data-nosnippet>search</span><input id="qxFaSearch" type="search" placeholder="সূরা খুঁজুন…" autocomplete="off"></label></div>
      <div class="qx-fa-list" id="qxFaList"></div>`;
    const list = page.querySelector("#qxFaList");
    const search = page.querySelector("#qxFaSearch");
    const renderList = () => {
      const query = search.value.trim().toLowerCase();
      list.innerHTML = "";
      const normalizeSearch = value => String(value == null ? "" : value)
        .toLowerCase()
        .replace(/[০-৯]/g, d => String("০১২৩৪৫৬৭৮৯".indexOf(d)))
        .replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
        .normalize("NFC");
      const normalizedQuery = normalizeSearch(query);
      const rows = getSurahList().filter(s => {
        const meta = window.SURAH_META && window.SURAH_META.find(item => Number(item.n) === Number(s.number));
        const searchable = [s.number, s.englishName, s.englishNameTranslation, s.name, meta && meta.bn]
          .map(normalizeSearch);
        return !normalizedQuery || searchable.some(value => value.includes(normalizedQuery));
      });
      page.querySelector("#qxFaCount").textContent = bnNumber(rows.length) + "টি";
      rows.forEach(s => {
        const row = document.createElement("div"); row.className = "qx-fa-row"; row.dataset.surah = String(s.number);
        row.setAttribute("role", "button"); row.setAttribute("tabindex", "0");
        row.setAttribute("aria-label", "সূরা " + bnNumber(s.number) + " এর প্লেয়ার খুলুন");
        const info = document.createElement("div"); info.className = "qx-fa-row-info";
        const num = document.createElement("span"); num.className = "qx-fa-num"; num.textContent = bnNumber(s.number);
        const names = document.createElement("span"); names.className = "qx-fa-names";
        const surahMeta = window.SURAH_META && window.SURAH_META.find(item => Number(item.n) === Number(s.number));
        const primary = document.createElement("strong"); primary.textContent = surahMeta ? surahMeta.bn : (s.englishNameTranslation || ("সূরা " + bnNumber(s.number)));
        const secondary = document.createElement("small"); secondary.textContent = (s.englishName || "") + " · " + bnNumber(s.numberOfAyahs || (surahMeta && surahMeta.ayahs) || 0) + " আয়াত";
        names.append(primary, secondary); info.append(num, names);
        const actions = document.createElement("div"); actions.className = "qx-fa-row-actions";
        const read = document.createElement("button"); read.type = "button"; read.className = "qx-fa-row-read"; read.innerHTML = '<span class="ms" data-nosnippet>menu_book</span>'; read.title = "সূরা পড়ুন"; read.setAttribute("aria-label", "সূরা " + bnNumber(s.number) + " পড়ুন");
        read.addEventListener("click", () => {
          window.qxFullAudioPageOpen = false;
          if (typeof openSurah === "function") openSurah(s.number);
          const audioState = typeof window.qxGetFullSurahAudioState === "function" ? window.qxGetFullSurahAudioState() : null;
          if(audioState && audioState.number && typeof window.qxShowSharedAudioFloat === "function") window.qxShowSharedAudioFloat("full");
        });
        const play = document.createElement("button"); play.type = "button"; play.className = "qx-surah-audio-btn qx-fa-row-play"; play.dataset.surah = String(s.number); play.innerHTML = '<span class="ms" data-nosnippet>play_arrow</span>'; play.title = "সম্পূর্ণ সূরা শুনুন"; play.setAttribute("aria-label", "সূরা " + bnNumber(s.number) + " চালান");
        play.addEventListener("click", () => {
          selectedSurah = s.number;
          if (window.qxToggleFullSurahAudio) window.qxToggleFullSurahAudio(s.number);
        });
        const openAndPlay = () => {
          renderPage(s.number);
          const st = window.qxGetFullSurahAudioState ? window.qxGetFullSurahAudioState() : null;
          const alreadyPlaying = !!(st && st.number === s.number && st.playing);
          if (!alreadyPlaying && window.qxToggleFullSurahAudio) window.qxToggleFullSurahAudio(s.number);
        };
        row.addEventListener("click", event => {
          if (event.target && event.target.closest && event.target.closest("button")) return;
          openAndPlay();
        });
        row.addEventListener("keydown", event => {
          if (event.target !== row) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openAndPlay();
          }
        });
        actions.append(read, play);
        row.append(info, actions); list.appendChild(row);
      });
      if (!rows.length) { const empty = document.createElement("p"); empty.className = "qx-fa-empty"; empty.textContent = "কোনো সূরা পাওয়া যায়নি।"; list.appendChild(empty); }
      if (window.qxSyncFullSurahAudioButtons) window.qxSyncFullSurahAudioButtons();
    };
    search.addEventListener("input", renderList);
    search.addEventListener("search", renderList);
    search.addEventListener("keyup", renderList);
    page.querySelector("#qxFaListBack").addEventListener("click", renderPage);
    renderList();
  }
  const HERO_ICONS = ["quran", "learn", "hadith", "asma", "kalima", "dua"];
  function updatePlayer(){
    const page = document.querySelector(".qx-full-audio-page");
    if (!page || !window.qxGetFullSurahAudioState) return;
    const state = window.qxGetFullSurahAudioState();
    const displayNumber = selectedSurah || state.number;
    const s = displayNumber ? getSurah(displayNumber) : null;
    if (pageMode === "player") {
      const heroIcon = page.querySelector(".qx-fa-hero-art .ms.qi");
      if (heroIcon) { const nextIcon = displayNumber ? HERO_ICONS[Number(displayNumber) % HERO_ICONS.length] : HERO_ICONS[0]; if (heroIcon.getAttribute("data-i") !== nextIcon) heroIcon.setAttribute("data-i", nextIcon); }
      page.querySelector("#qxFaPlay .ms").textContent = state.playing ? "pause" : "play_arrow";
      page.querySelector("#qxFaPlay").classList.toggle("loading", !!state.loading);
      const progress = state.duration ? Math.max(0, Math.min(100, state.currentTime / state.duration * 100)) : 0;
      page.querySelector("#qxFaSeek").value = state.duration ? Math.round(progress * 10) : 0;
      page.querySelector("#qxFaProgressFill").style.width = progress + "%";
      const timeNow = formatTime(state.currentTime), timeEnd = formatTime(state.duration);
      ["#qxFaCurrentTime", "#qxFaCurrentTime2"].forEach(sel => { const el = page.querySelector(sel); if (el) el.textContent = timeNow; });
      ["#qxFaDuration", "#qxFaDuration2"].forEach(sel => { const el = page.querySelector(sel); if (el) el.textContent = timeEnd; });
      const barEl = page.querySelector("#qxFaProgress"), fillLabels = page.querySelector("#qxFaFillLabels");
      if (barEl && fillLabels) fillLabels.style.width = barEl.clientWidth + "px";
      const opts = window.qxGetFullSurahOptions ? window.qxGetFullSurahOptions() : null;
      if (opts) {
        const repeatBtn = page.querySelector("#qxFaRepeat"), sleepBtn = page.querySelector("#qxFaSleep"), sleepLabel = page.querySelector("#qxFaSleepLabel");
        if (repeatBtn) { repeatBtn.classList.toggle("on", !!opts.repeat); repeatBtn.setAttribute("aria-pressed", opts.repeat ? "true" : "false"); }
        if (sleepBtn) sleepBtn.classList.toggle("on", !!opts.sleepActive);
        if (sleepLabel) sleepLabel.textContent = opts.sleepAtEnd ? "শেষ" : (opts.sleepEndsAt ? bnNumber(Math.max(1, Math.ceil((opts.sleepEndsAt - Date.now()) / 60000))) + "মি" : "");
      }
      const currentName = page.querySelector("#qxFaCurrentName");
      const currentMeta = page.querySelector("#qxFaCurrentMeta");
      const currentPlay = page.querySelector("#qxFaCurrentPlay");
      const selectedMeta = displayNumber && window.SURAH_META ? window.SURAH_META.find(item => Number(item.n) === Number(displayNumber)) : null;
      if (currentName) currentName.textContent = s ? (bnNumber(s.number) + ". " + (selectedMeta ? selectedMeta.bn : (s.englishNameTranslation || "সূরা " + bnNumber(s.number)))) : "কোনো সূরা নির্বাচন করা হয়নি";
      if (currentMeta) currentMeta.textContent = s ? (bnNumber(s.numberOfAyahs || 0) + " আয়াত") : "সূরা নির্বাচন করুন";
      if (currentPlay) {
        currentPlay.dataset.surah = String(displayNumber || 0);
        const currentIcon = currentPlay.querySelector(".ms");
        if (currentIcon) currentIcon.textContent = state.playing ? "pause" : "play_arrow";
      }
    }
    page.querySelectorAll(".qx-fa-row").forEach(row => row.classList.toggle("current", Number(row.dataset.surah) === state.number));
  }
  window.qxUpdateFullSurahAudioPage = updatePlayer;
  window.qxOpenFullSurahAudioPage = renderPage;
})();
// [FULL-SURAH-AUDIO-PAGE] end

// [FULL-SURAH-AUDIO-PLAYER] start
(function(){
  "use strict";

  const CACHE_NAME = "quranix-full-surah-audio-v1";
  const MANIFEST_URL = "audio/surah-audio-manifest.json";
  const audio = new Audio();
  audio.preload = "auto";
  let manifestPromise = null;
  let manifestRows = [];
  let currentSurah = 0;
  let objectUrl = null;
  let requestToken = 0;
  let cacheFallbackTried = false;
  let loading = false; // প্লে চাপার পর অডিও আসল চালু হওয়ার আগের সময়টুকু

  function surahName(number){
    const meta = Array.isArray(window.SURAH_META) ? window.SURAH_META.find(item => Number(item.n) === Number(number)) : null;
    return meta ? (meta.bn || meta.name || ("সূরা " + number)) : ("সূরা " + number);
  }
  function updateFullSurahMediaMetadata(){
    if(!('mediaSession' in navigator) || !currentSurah || !('MediaMetadata' in window)) return;
    try{
      navigator.mediaSession.metadata = new MediaMetadata({
        title: surahName(currentSurah),
        artist: 'Quranix',
        album: 'আল-কুরআন · পূর্ণ সূরা অডিও'
      });
      navigator.mediaSession.playbackState = audio.paused ? 'paused' : 'playing';
    }catch(e){}
  }
  function activateFullSurahMediaSession(){
    if(!('mediaSession' in navigator)) return;
    const session = navigator.mediaSession;
    const action = (name, handler) => { try{ session.setActionHandler(name, handler); }catch(e){} };
    updateFullSurahMediaMetadata();
    action('play', function(){ audio.play().catch(function(){}); });
    action('pause', function(){ audio.pause(); });
    action('previoustrack', function(){
      if(currentSurah > 1) startSurah(currentSurah - 1);
      else { try{ audio.currentTime = 0; }catch(e){} }
    });
    action('nexttrack', function(){ if(currentSurah >= 1 && currentSurah < 114) startSurah(currentSurah + 1); });
    action('seekto', function(details){
      try{
        if(details.fastSeek && 'fastSeek' in audio) audio.fastSeek(details.seekTime);
        else audio.currentTime = details.seekTime;
      }catch(e){}
    });
    action('seekbackward', function(details){ try{ audio.currentTime = Math.max(0, audio.currentTime - (details.seekOffset || 10)); }catch(e){} });
    action('seekforward', function(details){ try{ audio.currentTime = Math.min(audio.duration || Infinity, audio.currentTime + (details.seekOffset || 10)); }catch(e){} });
  }
  function updateFullSurahPosition(){
    if(!('mediaSession' in navigator) || !navigator.mediaSession.setPositionState) return;
    if(!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    try{
      navigator.mediaSession.setPositionState({
        duration: audio.duration,
        playbackRate: audio.playbackRate || 1,
        position: Math.min(audio.currentTime || 0, audio.duration)
      });
    }catch(e){}
  }

  // সূরা পুনরাবৃত্তি ও স্লিপ টাইমার
  let repeatOne = false;
  try { repeatOne = localStorage.getItem("qx_fa_repeat") === "1"; } catch(e) {}
  const SLEEP_CYCLE = [0, 15, 30, 60, "end"];
  let sleepMode = 0, sleepTimer = null, sleepEndsAt = 0, sleepAtEnd = false;
  const bnDigits = v => String(v).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[Number(d)]);
  function notify(msg){ if (typeof showToast === "function") showToast(msg); }
  function clearSleep(){
    if (sleepTimer) clearTimeout(sleepTimer);
    sleepTimer = null; sleepEndsAt = 0; sleepAtEnd = false; sleepMode = 0;
  }
  function fireSleep(){
    try { audio.pause(); } catch(e) {}
    clearSleep();
    notify("স্লিপ টাইমার: অডিও বন্ধ হয়েছে");
    syncButtons();
  }
  function applySleep(mode){
    clearSleep();
    sleepMode = mode;
    if (mode === "end") {
      sleepAtEnd = true;
      notify("স্লিপ টাইমার: সূরা শেষ হলে বন্ধ হবে");
    } else if (mode > 0) {
      sleepEndsAt = Date.now() + mode * 60000;
      sleepTimer = setTimeout(fireSleep, mode * 60000);
      notify("স্লিপ টাইমার: " + bnDigits(mode) + " মিনিট");
    } else {
      notify("স্লিপ টাইমার বন্ধ");
    }
    syncButtons();
  }

  function audioUrl(file){
    return new URL("audio/" + encodeURIComponent(file), document.baseURI).href;
  }

  function releaseObjectUrl(){
    if (objectUrl) {
      try { URL.revokeObjectURL(objectUrl); } catch(e) {}
      objectUrl = null;
    }
  }

  function syncButtons(){
    const isPlaying = (!audio.paused && !audio.ended) || loading;
    if(currentSurah > 0 && typeof window.qxShowSharedAudioFloat === "function") window.qxShowSharedAudioFloat("full");
    else if(typeof window.qxHideSharedAudioFloat === "function") window.qxHideSharedAudioFloat("full");
    document.querySelectorAll(".qx-surah-audio-btn").forEach(button => {
      const isCurrent = Number(button.dataset.surah) === currentSurah;
      const showPause = isCurrent && isPlaying;
      button.classList.toggle("loading", isCurrent && loading);
      const icon = button.querySelector(".ms");
      if (icon) icon.textContent = showPause ? "pause" : "play_arrow";
      button.classList.toggle("on", isCurrent && (isPlaying || !!audio.src));
      button.title = showPause ? "পূর্ণ সূরা বিরতি দিন" : "সম্পূর্ণ সূরা শুনুন";
      button.setAttribute("aria-label", button.title);
    });
    if (typeof window.qxUpdateFullSurahAudioPage === "function") window.qxUpdateFullSurahAudioPage();
  }

  function loadManifest(){
    if (manifestPromise) return manifestPromise;
    manifestPromise = fetch(MANIFEST_URL, { cache: "no-store" })
      .then(response => {
        if (!response.ok) throw new Error("Manifest HTTP " + response.status);
        return response.json();
      })
      .then(rows => {
        if (!Array.isArray(rows) || rows.length !== 114) {
          throw new Error("Manifest must contain 114 surahs");
        }
        manifestRows = rows
          .map(item => ({ number: Number(item.number), file: String(item.file || "") }))
          .filter(item => item.number >= 1 && item.number <= 114 && item.file)
          .sort((a,b) => a.number - b.number);
        if (manifestRows.length !== 114) throw new Error("Manifest entries are incomplete");
        try { localStorage.setItem("qx_full_surah_audio_manifest", JSON.stringify(manifestRows)); } catch(e) {}
        return manifestRows;
      })
      .catch(error => {
        try {
          const saved = JSON.parse(localStorage.getItem("qx_full_surah_audio_manifest") || "null");
          if (Array.isArray(saved) && saved.length === 114) {
            manifestRows = saved;
            return manifestRows;
          }
        } catch(e) {}
        manifestPromise = null;
        throw error;
      });
    return manifestPromise;
  }

  async function playFromCache(url, token){
    if (!window.caches || token !== requestToken) return false;
    try {
      const cache = await caches.open(CACHE_NAME);
      const response = await cache.match(url);
      if (!response || token !== requestToken) return false;
      const blob = await response.blob();
      if (token !== requestToken) return false;
      releaseObjectUrl();
      objectUrl = URL.createObjectURL(blob);
      audio.src = objectUrl;
      audio.load();
      await audio.play();
      return true;
    } catch(e) {
      return false;
    }
  }

  async function fallbackToCachedAudio(number, token){
    if (cacheFallbackTried || token !== requestToken) return false;
    cacheFallbackTried = true;
    try {
      const rows = await loadManifest();
      if (token !== requestToken) return false;
      const item = rows.find(row => row.number === number);
      if (item && await playFromCache(audioUrl(item.file), token)) return true;
    } catch(e) {}
    if (token === requestToken) {
      currentSurah = 0;
      loading = false;
      syncButtons();
      if (typeof showToast === "function") {
        showToast("অডিও ফাইল লোড হয়নি।\nইন্টারনেট সংযোগ পরীক্ষা করুন।");
      }
    }
    return false;
  }

  async function startSurah(number){
    const token = ++requestToken;
    currentSurah = number;
    cacheFallbackTried = false;
    loading = true;   // বাটনের আইকন সঙ্গে সঙ্গে বদলে যায়, নেটওয়ার্কের অপেক্ষায় নয়
    activateFullSurahMediaSession();
    syncButtons();

    try {
      const rows = await loadManifest();
      if (token !== requestToken) return;
      const item = rows.find(row => row.number === number);
      if (!item) throw new Error("Surah audio not found in manifest");

      audio.pause();
      releaseObjectUrl();
      const url = audioUrl(item.file);
      audio.src = url;   // src সেট করলেই লোড শুরু হয়; আলাদা load() কল লাগে না

      const playRequest = audio.play();
      if (playRequest && typeof playRequest.catch === "function") {
        playRequest.catch(error => {
          if (token !== requestToken) return;
          if (error && error.name === "NotAllowedError") {
            loading = false;
            if (typeof showToast === "function") showToast("অডিও চালাতে আবার সূরার Play বাটনে চাপুন।");
            syncButtons();
            return;
          }
          fallbackToCachedAudio(number, token);
        });
      }
      syncButtons();
    } catch(error) {
      if (token !== requestToken) return;
      currentSurah = 0;
      loading = false;
      syncButtons();
      if (typeof showToast === "function") {
        showToast(navigator.onLine
          ? "সূরার অডিও চালু করা যায়নি। ফাইলের নাম ও নেটওয়ার্ক পরীক্ষা করুন।"
          : "অফলাইনে চালাতে আগে সূরাটি ডাউনলোড করে রাখতে হবে।");
      }
    }
  }

  window.qxToggleFullSurahAudio = async function(number){
    number = Number(number);
    if (!Number.isInteger(number) || number < 1 || number > 114) return;

    if (currentSurah === number && audio.src) {
      if (audio.paused) {
        try { await audio.play(); } catch(e) {
          const rows = await loadManifest().catch(() => []);
          const item = rows.find(row => row.number === number);
          if (item) await playFromCache(audioUrl(item.file), requestToken);
        }
      } else {
        loading = false;
        audio.pause();
      }
      syncButtons();
      return;
    }

    // একই সময়ে আয়াতের অডিও ও পূর্ণ সূরার অডিও যেন একসঙ্গে না বাজে।
    if (typeof window.stopAudio === "function") window.stopAudio();
    await startSurah(number);
  };

  window.qxStopFullSurahAudio = function(){
    ++requestToken;
    currentSurah = 0;
    loading = false;
    try { audio.pause(); } catch(e) {}
    audio.removeAttribute("src");
    audio.load();
    releaseObjectUrl();
    try{
      if('mediaSession' in navigator){
        navigator.mediaSession.playbackState = 'none';
        navigator.mediaSession.metadata = null;
      }
    }catch(e){}
    syncButtons();
  };

  window.qxToggleFullSurahRepeat = function(){
    repeatOne = !repeatOne;
    try { localStorage.setItem("qx_fa_repeat", repeatOne ? "1" : "0"); } catch(e) {}
    notify(repeatOne ? "এই সূরা বারবার চলবে" : "পুনরাবৃত্তি বন্ধ");
    syncButtons();
  };
  window.qxCycleFullSurahSleep = async function(){
    if (typeof window.qxPromptAsync !== "function") {
      const idx = SLEEP_CYCLE.indexOf(sleepMode);
      applySleep(SLEEP_CYCLE[(idx + 1) % SLEEP_CYCLE.length]);
      return;
    }
    const def = sleepAtEnd ? "শেষ" : (sleepMode > 0 ? String(sleepMode) : "15");
    const value = await window.qxPromptAsync(
      "অডিও বন্ধ হওয়ার সময় বেছে নিন বা লিখুন (১–১৮০ মিনিট)। টাইমার বাতিল করতে ০ দিন।",
      def,
      { title: "স্লিপ টাইমার", suggestions: [
        { v: "15", t: "১৫ মিনিট" }, { v: "30", t: "৩০ মিনিট" }, { v: "45", t: "৪৫ মিনিট" }, { v: "60", t: "৬০ মিনিট" },
        { v: "শেষ", t: "সূরা শেষে" }
      ] }
    );
    if (value === null) return;
    const raw = String(value).trim().replace(/[০-৯]/g, d => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
    if (raw === "শেষ" || raw.toLowerCase() === "end") { applySleep("end"); return; }
    const minutes = /^\d+$/.test(raw) ? parseInt(raw, 10) : NaN;
    if (!Number.isInteger(minutes) || minutes < 0 || minutes > 180) {
      notify("১ থেকে ১৮০ মিনিটের মধ্যে সময় দিন, অথবা ০ লিখুন");
      return;
    }
    applySleep(minutes);
  };
  window.qxGetFullSurahOptions = function(){
    return { repeat: repeatOne, sleepAtEnd: sleepAtEnd, sleepEndsAt: sleepEndsAt, sleepActive: sleepAtEnd || sleepEndsAt > 0 };
  };
  window.qxSyncFullSurahAudioButtons = syncButtons;
  window.qxGetFullSurahAudioState = function(){ return { number: currentSurah, playing: (!audio.paused && !audio.ended) || loading, loading: loading, currentTime: Number(audio.currentTime) || 0, duration: Number(audio.duration) || 0 }; };
  window.qxSeekFullSurahAudio = function(ratio){ if (Number.isFinite(audio.duration) && audio.duration > 0) audio.currentTime = Math.max(0, Math.min(1, Number(ratio) || 0)) * audio.duration; };

  audio.addEventListener("timeupdate", function(){
    if (sleepEndsAt && Date.now() >= sleepEndsAt) { fireSleep(); return; }
    updateFullSurahPosition();
    syncButtons();
  });
  audio.addEventListener("loadedmetadata", function(){ updateFullSurahMediaMetadata(); updateFullSurahPosition(); });
  audio.addEventListener("durationchange", function(){ updateFullSurahPosition(); syncButtons(); });
  audio.addEventListener("play", function(){ activateFullSurahMediaSession(); syncButtons(); });
  audio.addEventListener("playing", function(){ loading = false; try{ if('mediaSession' in navigator) navigator.mediaSession.playbackState='playing'; }catch(e){} updateFullSurahMediaMetadata(); syncButtons(); });
  audio.addEventListener("pause", function(){ try{ if('mediaSession' in navigator && currentSurah) navigator.mediaSession.playbackState='paused'; }catch(e){} syncButtons(); });
  audio.addEventListener("ended", function(){
    if (sleepAtEnd) {
      clearSleep();
      notify("স্লিপ টাইমার: সূরা শেষ, অডিও বন্ধ হয়েছে");
      syncButtons();
      return;
    }
    if (repeatOne && currentSurah >= 1) {
      try { audio.currentTime = 0; const again = audio.play(); if (again && typeof again.catch === "function") again.catch(function(){}); } catch(e) {}
      syncButtons();
      return;
    }
    if (currentSurah >= 1 && currentSurah < 114) {
      startSurah(currentSurah + 1);
    } else {
      currentSurah = 0;
      syncButtons();
    }
  });
  audio.addEventListener("error", function(){
    if (!currentSurah) { loading = false; return; }
    if (cacheFallbackTried) { loading = false; syncButtons(); return; }
    try { console.warn("[Quranix full-audio] load error", { surah: currentSurah, src: audio.currentSrc || audio.src, code: audio.error && audio.error.code, message: audio.error && audio.error.message }); } catch(e) {}
    fallbackToCachedAudio(currentSurah, requestToken);
  });

  // পেজ খোলার আগেই manifest প্রস্তুত রাখি, যাতে বাটনে চাপলে দ্রুত প্লে শুরু হয়।
  loadManifest().catch(() => {});
})();
// [FULL-SURAH-AUDIO-PLAYER] end


/* [ONLINE-BACKGROUND-SYNC] start */
// [QURANIX: ONLINE BACKGROUND SYNC]
(function () {
  if (!('serviceWorker' in navigator)) return;

  window.addEventListener('online', function () {
    navigator.serviceWorker.ready
      .then(function (registration) {

        if (registration.active) {
          registration.active.postMessage({
            type: 'QX_SYNC_ASSETS'
          });
        }

        if (typeof registration.update === 'function') {
          registration.update().catch(function () {});
        }

      })
      .catch(function () {});
  });
})();
/* [ONLINE-BACKGROUND-SYNC] end */

// [SURAH-NAMES-BN] start
// কুরআনের সূরা তালিকায় ইংরেজি নামের জায়গায় বাংলা নাম দেখায় (তালিকা রেন্ডার হলেই প্রয়োগ হয়)
(function(){
  "use strict";
  var FALLBACK = ['আল-ফাতিহা','আল-বাকারা','আলে ইমরান','আন-নিসা','আল-মায়িদা','আল-আনআম','আল-আরাফ','আল-আনফাল','আত-তাওবা','ইউনুস','হুদ','ইউসুফ','আর-রাদ','ইবরাহীম','আল-হিজর','আন-নাহল','বনি ইসরাঈল','আল-কাহফ','মারইয়াম','ত্বা-হা','আল-আম্বিয়া','আল-হাজ্জ','আল-মুমিনুন','আন-নূর','আল-ফুরকান','আশ-শুআরা','আন-নামল','আল-কাসাস','আল-আনকাবুত','আর-রূম','লুকমান','আস-সাজদা','আল-আহযাব','সাবা','ফাতির','ইয়াসীন','আস-সাফফাত','সোয়াদ','আয-যুমার','গাফির','ফুসসিলাত','আশ-শূরা','আয-যুখরুফ','আদ-দুখান','আল-জাসিয়া','আল-আহকাফ','মুহাম্মাদ','আল-ফাতহ','আল-হুজুরাত','ক্বাফ','আয-যারিয়াত','আত-তূর','আন-নাজম','আল-ক্বামার','আর-রাহমান','আল-ওয়াকিয়া','আল-হাদীদ','আল-মুজাদালা','আল-হাশর','আল-মুমতাহিনা','আস-সাফ','আল-জুমুআ','আল-মুনাফিকুন','আত-তাগাবুন','আত-তালাক','আত-তাহরীম','আল-মুলক','আল-কালাম','আল-হাক্কাহ','আল-মাআরিজ','নূহ','আল-জিন','আল-মুয্যাম্মিল','আল-মুদ্দাসসির','আল-কিয়ামাহ','আদ-দাহর','আল-মুরসালাত','আন-নাবা','আন-নাযিআত','আবাসা','আত-তাকউীর','আল-ইনফিতার','আল-মুতাফফিফীন','আল-ইনশিক্বাক','আল-বুরূজ','আত-তারিক','আল-আ\'লা','আল-গাশিয়া','আল-ফাজর','আল-বালাদ','আশ-শামস','আল-লাইল','আদ-দুহা','আল-ইনশিরাহ','আত-তীন','আল-আলাক','আল-কদর','আল-বাইয়্যিনাহ','আয-যিলযাল','আল-আদিয়াত','আল-কারিআ','আত-তাকাসুর','আল-আসর','আল-হুমাযাহ','আল-ফীল','কুরাইশ','আল-মাউন','আল-কাউসার','আল-কাফিরুন','আন-নাসর','আল-মাসাদ','আল-ইখলাস','আল-ফালাক','আন-নাস'];
  function names(){ return (window.QX_BN_SURAH && window.QX_BN_SURAH.length === 114) ? window.QX_BN_SURAH : FALLBACK; }
  function parseNum(text){
    var map = {"০":0,"১":1,"২":2,"৩":3,"৪":4,"৫":5,"৬":6,"৭":7,"৮":8,"৯":9}, out = "";
    String(text || "").split("").forEach(function(ch){ if (ch in map) out += map[ch]; else if (/\d/.test(ch)) out += ch; });
    return parseInt(out, 10) || 0;
  }
  function apply(root){
    var list = names();
    (root || document).querySelectorAll(".surah-item").forEach(function(item){
      // শুধু কুরআনের সূরা কার্ড (মাক্কী/মাদানী ও আয়াত-সংখ্যার চিপ আছে); নামাজের অধ্যায় কার্ড নয়
      if (!item.querySelector(".surah-revelation, .surah-ayah-count")) return;
      var numEl = item.querySelector(".num"), title = item.querySelector(".mid b");
      if (!numEl || !title) return;
      var n = parseNum(numEl.textContent);
      if (n < 1 || n > 114) return;
      if (title.textContent !== list[n - 1]) title.textContent = list[n - 1];
    });
  }
  var queued = false;
  function schedule(){
    if (queued) return;
    queued = true;
    requestAnimationFrame(function(){ queued = false; apply(); });
  }
  function hasSurahItem(node){
    return node.nodeType === 1 && ((node.matches && node.matches(".surah-item")) || (node.querySelector && node.querySelector(".surah-item")));
  }
  function start(){
    var target = document.getElementById("app") || document.body;
    new MutationObserver(function(muts){
      for (var i = 0; i < muts.length; i++) {
        var added = muts[i].addedNodes;
        for (var j = 0; j < added.length; j++) { if (hasSurahItem(added[j])) { schedule(); return; } }
      }
    }).observe(target, { childList: true, subtree: true });
    apply();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
// [SURAH-NAMES-BN] end


/* [PAGE-HEADER-CONTROLS] start */
/* প্রতিটি পেজের জন্য আলাদা Header Bar controls ও বিদ্যমান local search-এর সংযোগ। */
(function(){
  "use strict";
  var tools = document.querySelector(".header-tools");
  if (!tools) return;
  var searchBtn = document.getElementById("headerSearchBtn");
  var quranSettingsBtn = document.getElementById("headerQuranSettingsBtn");
  var menuBtn = document.getElementById("gridMenu");
  var activeMode = "quran";
  var buttons = {};

  function makeButton(id, icon, label, title, action){
    var b = document.createElement("button");
    b.id = id;
    b.type = "button";
    b.className = "header-btn";
    b.hidden = true;
    b.setAttribute("aria-label", label);
    b.title = title;
    var span = document.createElement("span");
    span.className = "ms";
    span.setAttribute("aria-hidden", "true");
    span.setAttribute("data-nosnippet", "");
    span.textContent = icon;
    b.appendChild(span);
    b.addEventListener("click", function(e){
      e.preventDefault();
      e.stopPropagation();
      action();
    });
    tools.insertBefore(b, menuBtn || null);
    buttons[id] = b;
    return b;
  }

  function showToast(message){
    if (typeof window.showToast === "function") window.showToast(message);
    else if (typeof window.toast === "function") window.toast(message);
  }
  function scrollToElement(el){
    if (!el || typeof el.scrollIntoView !== "function") return false;
    el.scrollIntoView({ behavior:"smooth", block:"center" });
    return true;
  }
  function focusPageSearch(selector, message){
    var input = document.querySelector(selector);
    if (!input) { showToast(message || "এই পেজের সার্চ বক্স পাওয়া যায়নি"); return false; }
    scrollToElement(input);
    input.focus();
    return true;
  }
  function openCategoryBar(selector, message){
    var target = document.querySelector(selector);
    if (!scrollToElement(target)) showToast(message || "বিভাগের তালিকা পাওয়া যায়নি");
  }

  function openPageControl(selector, message){
    var target = document.querySelector(selector);
    if (!target) { showToast(message || "এই নিয়ন্ত্রণটি পাওয়া যায়নি"); return; }
    scrollToElement(target);
    try { target.focus(); } catch(e) {}
    try { if (typeof target.showPicker === "function") target.showPicker(); else target.click(); } catch(e) {}
  }

  function hasPageElement(selector){
    return !!document.querySelector("#app " + selector);
  }

  // Dua: বিদ্যমান দোয়া সার্চ এবং বিদ্যমান বিভাগ তালিকা।
  makeButton("qxHeaderDuaCategoryBtn", "category", "দোয়ার বিভাগ", "দোয়ার বিভাগ", function(){
    openCategoryBar("#app .qx-dua-headerbar .qx-page-header-categories", "দোয়ার বিভাগ পাওয়া যায়নি");
  });

  // Tasbih: বিদ্যমান জিকির নির্বাচন ও গণনার শব্দ/কম্পন সেটিংস।
  makeButton("qxHeaderTasbihDhikrBtn", "self_improvement", "জিকির নির্বাচন", "জিকির বাছাই", function(){
    if (typeof window.qxGetTasbihDhikr !== "function" || typeof window.qxSelectTasbihDhikr !== "function" || typeof window.qxSheet !== "function") {
      showToast("জিকির নির্বাচন এখন খোলা যাচ্ছে না"); return;
    }
    var items = window.qxGetTasbihDhikr();
    window.qxSheet("জিকির বাছাই", function(box, close){
      var list = document.createElement("div");
      list.style.cssText = "display:flex;flex-direction:column;gap:8px;";
      items.forEach(function(item){
        var b = document.createElement("button");
        b.type = "button";
        b.className = "qx-btn" + (item.selected ? "" : " ghost");
        b.style.cssText = "width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;";
        var name = document.createElement("span");
        name.textContent = item.name;
        var count = document.createElement("small");
        count.textContent = item.count;
        b.setAttribute("aria-pressed", item.selected ? "true" : "false");
        b.append(name, count);
        b.onclick = function(){ window.qxSelectTasbihDhikr(item.key); close(); };
        list.appendChild(b);
      });
      box.appendChild(list);
    });
  });
  makeButton("qxHeaderTasbihSettingsBtn", "tune", "গণনার শব্দ ও কম্পন", "তাসবিহ সেটিংস", function(){
    if (typeof window.qxGetTasbihFeedbackSettings !== "function" || typeof window.qxSetTasbihFeedbackSettings !== "function" || typeof window.qxSheet !== "function") {
      showToast("তাসবিহ সেটিংস এখন খোলা যাচ্ছে না"); return;
    }
    var current = window.qxGetTasbihFeedbackSettings();
    window.qxSheet("গণনার ফিডব্যাক", function(box, close){
      function addToggle(labelText, checked){
        var label = document.createElement("label");
        label.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 4px;font-size:var(--qx-fs-md);";
        var text = document.createElement("span");
        text.textContent = labelText;
        var input = document.createElement("input");
        input.type = "checkbox";
        input.checked = checked;
        input.style.cssText = "width:20px;height:20px;accent-color:var(--qx-main-color);";
        label.append(text, input);
        box.appendChild(label);
        return input;
      }
      var sound = addToggle("গণনার শব্দ", current.sound);
      var vibration = addToggle("গণনার কম্পন", current.vibration);
      var save = document.createElement("button");
      save.type = "button";
      save.className = "qx-btn";
      save.style.cssText = "width:100%;margin-top:10px;";
      save.textContent = "সংরক্ষণ করুন";
      save.onclick = function(){
        window.qxSetTasbihFeedbackSettings({ sound:sound.checked, vibration:vibration.checked });
        close();
        showToast("তাসবিহ সেটিংস সংরক্ষিত হয়েছে");
      };
      box.appendChild(save);
    });
  });

  // Prayer: বর্তমান নামাজের সময় পেজের বিদ্যমান লোকেশন ও আসর-পদ্ধতি নির্বাচন।
  makeButton("qxHeaderPrayerLocationBtn", "location_on", "নামাজের অবস্থান", "অবস্থান নির্বাচন", function(){
    openPageControl("#app select[aria-label='নামাজের সময়ের জন্য অবস্থান নির্বাচন']", "অবস্থান নির্বাচন পাওয়া যায়নি");
  });
  makeButton("qxHeaderPrayerAsrBtn", "schedule", "আসরের হিসাব পদ্ধতি", "আসরের পদ্ধতি", function(){
    openPageControl("#app select[aria-label='আসরের হিসাব পদ্ধতি নির্বাচন']", "আসরের হিসাব পদ্ধতি পাওয়া যায়নি");
  });

  // Hadith: মূল প্যাকেজ পেজের category bar; প্যাকেজের ভেতরে local search input।
  makeButton("qxHeaderHadithCategoryBtn", "category", "হাদিসের বিভাগ", "হাদিসের বিভাগ", function(){
    openCategoryBar("#app .qx-hadith-headerbar .qx-page-header-categories", "হাদিসের বিভাগ পাওয়া যায়নি");
  });

  // Ramadan: ক্যালেন্ডার ও সেহরি/ইফতারের সময়সূচি।
  makeButton("qxHeaderRamadanCalendarBtn", "calendar_month", "রমজান ক্যালেন্ডার", "রমজান ক্যালেন্ডার", function(){
    if (!scrollToElement(document.querySelector("#app .qx-rm-calendar"))) showToast("রমজান ক্যালেন্ডার পাওয়া যায়নি");
  });
  makeButton("qxHeaderRamadanTimesBtn", "schedule", "সেহরি ও ইফতারের সময়", "সেহরি ও ইফতারের সময়", function(){
    if (!scrollToElement(document.querySelector("#app .qx-rm-days"))) showToast("রমজানের সময়সূচি পাওয়া যায়নি");
  });

  // Tracker: পরিসংখ্যান ও অভ্যাস/কাজ সম্পাদনার অংশ।
  makeButton("qxHeaderTrackerStatsBtn", "query_stats", "পরিসংখ্যান", "ট্র্যাকার পরিসংখ্যান", function(){
    if (!scrollToElement(document.querySelector("#app .trk-sum-wrap") || document.querySelector("#app .trk-head"))) showToast("পরিসংখ্যান পাওয়া যায়নি");
  });
  makeButton("qxHeaderTrackerHabitsBtn", "edit_note", "হ্যাবিট ও কাজ সাজান", "হ্যাবিট ও কাজ", function(){
    var headings = document.querySelectorAll("#app .trk-cat h3");
    var target = null;
    headings.forEach(function(h){
      if ((h.textContent || "").indexOf("নিজের হ্যাবিট ট্র্যাকার") !== -1) target = h.closest(".trk-cat");
    });
    if (!scrollToElement(target)) showToast("হ্যাবিট ট্র্যাকার পাওয়া যায়নি");
  });

  // Dictionary: বিদ্যমান শব্দের ধরন filter এবং বিদ্যমান search field।
  makeButton("qxHeaderDictTypeBtn", "category", "শব্দের ধরন বাছাই", "শব্দের ধরন", function(){
    var sortButton = document.querySelector("#app .qx-topic-sort button[aria-label^='শব্দের ধরন']");
    if (sortButton) sortButton.click();
    else showToast("শব্দের ধরন বাছাই এখন পাওয়া যাচ্ছে না");
  });

  // ৯৯ নাম: বিদ্যমান search filter এবং অর্থ/ব্যাখ্যার field selector।
  makeButton("qxHeaderAsmaMeaningBtn", "menu_book", "অর্থ ও ব্যাখ্যা", "অর্থ/ব্যাখ্যা বাছাই", function(){
    var nav = document.querySelector("#app .qx-asma-headerbar .qx-page-header-categories");
    if (!nav) { showToast("অর্থ ও ব্যাখ্যার অপশন পাওয়া যায়নি"); return; }
    var choices = Array.prototype.slice.call(nav.querySelectorAll(".qx-page-category"));
    var meaning = choices.find(function(b){ return b.textContent.trim() === "অর্থ"; });
    var explanation = choices.find(function(b){ return b.textContent.trim() === "ব্যাখ্যা"; });
    if (typeof window.qxSheet === "function") {
      window.qxSheet("কোন তথ্য দেখবেন?", function(box, close){
        [[meaning,"অর্থ"],[explanation,"ব্যাখ্যা"]].forEach(function(entry){
          if (!entry[0]) return;
          var b = document.createElement("button");
          b.type = "button";
          b.className = "qx-btn ghost";
          b.style.cssText = "width:100%;margin:4px 0;";
          b.textContent = entry[1];
          b.onclick = function(){ entry[0].click(); close(); };
          box.appendChild(b);
        });
      });
    } else {
      scrollToElement(nav);
    }
  });

  function syncHeader(nextMode){
    // Source of truth is the app's global `mode` (it can change without qxNavHighlight, e.g. refresh restore).
    activeMode = nextMode || (typeof mode !== "undefined" && mode ? mode : activeMode);
    Object.keys(buttons).forEach(function(id){ buttons[id].hidden = true; });

    var homeButton = document.getElementById("navHome");
    var isQuranHome = activeMode === "quran" && homeButton && homeButton.classList.contains("on") &&
      !document.body.classList.contains("reader-active") && !(typeof reading !== "undefined" && reading);
        // সার্চ বাটন শুধু সেই পেজে দেখাবে যেখানে সার্চ আছে: কুরআন ও আরও (গ্লোবাল সার্চ), অথবা পেজের নিজস্ব সার্চ বক্স।
    // তালিকার বাইরের কোনো পেজে (নামাজ, তাসবিহ, রমজান, ট্র্যাকার ইত্যাদি) বাটন লুকানো থাকবে।
    var pageSearchReady = {
      quran: true,
      more: true,
      dua: hasPageElement(".qx-dua-headerbar"),
      hadith: hasPageElement(".qx-hadith-headerbar") || hasPageElement("input.asma-search"),
      dict: hasPageElement(".qx-search input"),
      asma: hasPageElement(".qx-asma-headerbar")
    };
    var searchAllowed = pageSearchReady[activeMode] === true;
    var searchAllowed = pageSearchReady[activeMode] === true;    if (searchBtn) searchBtn.hidden = !searchAllowed;
    if (quranSettingsBtn) quranSettingsBtn.hidden = activeMode !== "quran";
    var gridMenu = document.getElementById("gridMenu");
    if (gridMenu) gridMenu.hidden = !(isQuranHome || activeMode === "more");

    if (activeMode === "prayer" &&
        hasPageElement("select[aria-label='নামাজের সময়ের জন্য অবস্থান নির্বাচন']") &&
        hasPageElement("select[aria-label='আসরের হিসাব পদ্ধতি নির্বাচন']")) {
      buttons.qxHeaderPrayerLocationBtn.hidden = false;
      buttons.qxHeaderPrayerAsrBtn.hidden = false;
    } else if (activeMode === "dua" && hasPageElement(".qx-dua-headerbar")) {
      buttons.qxHeaderDuaCategoryBtn.hidden = false;
    } else if (activeMode === "tasbih") {
      buttons.qxHeaderTasbihDhikrBtn.hidden = false;
      buttons.qxHeaderTasbihSettingsBtn.hidden = false;
    } else if (activeMode === "hadith" && hasPageElement(".qx-hadith-headerbar")) {
      buttons.qxHeaderHadithCategoryBtn.hidden = false;
    } else if (activeMode === "ramadan" && hasPageElement(".qx-rm-calendar")) {
      buttons.qxHeaderRamadanCalendarBtn.hidden = false;
      buttons.qxHeaderRamadanTimesBtn.hidden = false;
    } else if (activeMode === "tracker" && hasPageElement(".trk-head")) {
      buttons.qxHeaderTrackerStatsBtn.hidden = false;
      buttons.qxHeaderTrackerHabitsBtn.hidden = false;
    } else if (activeMode === "dict" && hasPageElement(".qx-topic-sort")) {
      buttons.qxHeaderDictTypeBtn.hidden = false;
    } else if (activeMode === "asma" && hasPageElement(".qx-asma-headerbar")) {
      buttons.qxHeaderAsmaMeaningBtn.hidden = false;
    }
  }

  if (searchBtn) {
    var previousSearchHandler = searchBtn.onclick;
    searchBtn.onclick = function(e){
      if (activeMode === "dua") {
        e.preventDefault(); e.stopPropagation();
        focusPageSearch("#app .qx-dua-headerbar .qx-page-header-search", "দোয়ার সার্চ বক্স পাওয়া যায়নি");
        return;
      }
      if (activeMode === "hadith") {
        e.preventDefault(); e.stopPropagation();
        focusPageSearch("#app .qx-hadith-headerbar .qx-page-header-search, #app input.asma-search", "হাদিসের সার্চ বক্স পাওয়া যায়নি");
        return;
      }
      if (activeMode === "asma") {
        e.preventDefault(); e.stopPropagation();
        focusPageSearch("#app .qx-asma-headerbar .qx-page-header-search", "৯৯ নামের সার্চ বক্স পাওয়া যায়নি");
        return;
      }
      if (activeMode === "dict") {
        e.preventDefault(); e.stopPropagation();
        focusPageSearch("#app .qx-search input", "শব্দার্থের সার্চ বক্স পাওয়া যায়নি");
        return;
      }
      if (typeof previousSearchHandler === "function") previousSearchHandler.call(this, e);
    };
  }

  if (typeof window.qxNavHighlight === "function") {
    var previousNavHighlight = window.qxNavHighlight;
    window.qxNavHighlight = function(mode){
      var result = previousNavHighlight.apply(this, arguments);
      syncHeader(mode);
      return result;
    };
  }
  var appRoot = document.getElementById("app");
  if (appRoot && typeof MutationObserver !== "undefined") {
    var pageHeaderObserver = new MutationObserver(function(){ syncHeader(); });
    pageHeaderObserver.observe(appRoot, { childList:true, subtree:true });
  }
  syncHeader("quran");
})();
/* [PAGE-HEADER-CONTROLS] end */
