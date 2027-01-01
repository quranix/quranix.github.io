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
  function validDateString(s){
    if(typeof s!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var a=s.split('-'), d=new Date(+a[0],(+a[1])-1,+a[2]);
    return !isNaN(d.getTime()) && ymd(d)===s;
  }
  function parse(s){ if(!validDateString(s)) return null; var a=s.split('-'); return new Date(+a[0],(+a[1])-1,+a[2]); }
  function daysBetween(a,b){ var x=parse(a), y=parse(b); if(!x||!y) return 0; return Math.round((y-x)/86400000); }
  function addDays(s,n){ var d=parse(s)||new Date(); d.setDate(d.getDate()+n); return ymd(d); }
  function fmtDate(s){ var d=parse(s); if(!d) return '—'; try{ return d.toLocaleDateString('bn-BD',{day:'numeric',month:'long',year:'numeric'}); }catch(e){ return s; } }

  /* Surah info from SURAH_META: Bengali name and ayah count */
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
  /* Splits the global index range [from,to) into per-surah pieces: which surah, from where to where, how many ayahs */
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

  /* Reading record: bits = a 6236-character string of 0/1, whether each ayah has been read */
  function ensure(p){
    if(!p || typeof p!=='object' || Array.isArray(p)) return null;
    // Local storage is untrusted: constrain every value later rendered into HTML.
    if(!Number.isInteger(p.days) || p.days<1 || p.days>730) p.days=30;
    if(!validDateString(p.start)) p.start=todayStr2();
    if(typeof p.bits!=='string' || !/^[01]{6236}$/.test(p.bits)){
      var current=Number(p.current), c=Number.isFinite(current)?Math.max(0,Math.min(TOTAL,Math.floor(current))):0;
      p.bits=new Array(c+1).join('1')+new Array(TOTAL-c+1).join('0');
    }
    var safeLog=Object.create(null);
    if(p.log && typeof p.log==='object' && !Array.isArray(p.log)){
      Object.keys(p.log).forEach(function(key){
        if(!validDateString(key)) return;
        var value=Number(p.log[key]);
        if(Number.isFinite(value)) safeLog[key]=Math.max(0,Math.min(TOTAL,Math.floor(value)));
      });
    }
    p.log=safeLog;
    var safeTicks=Object.create(null);
    if(p.ticks && typeof p.ticks==='object' && !Array.isArray(p.ticks)){
      Object.keys(p.ticks).forEach(function(key){
        var day=Number(key), tick=p.ticks[key];
        if(!Number.isInteger(day) || day<1 || day>p.days || !tick || typeof tick!=='object' || !Array.isArray(tick.runs)) return;
        var runs=[];
        tick.runs.forEach(function(run){
          if(!Array.isArray(run) || run.length!==2) return;
          var from=Number(run[0]), to=Number(run[1]);
          if(Number.isInteger(from) && Number.isInteger(to) && from>=0 && to>from && to<=TOTAL) runs.push([from,to]);
        });
        safeTicks[day]={n:runs.reduce(function(sum,run){return sum+run[1]-run[0];},0),runs:runs};
      });
    }
    p.ticks=safeTicks;
    return p;
  }
  function countOnes(bits,a,b){ var n=0; for(var i=a;i<b;i++) if(bits.charCodeAt(i)===49) n++; return n; }
  function firstZero(bits){ var i=bits.indexOf('0'); return i<0?TOTAL:i; }
  function getPlan(){ var p=load(); return p?ensure(p):null; }
  function addLog(p,delta,date){ var t=validDateString(date)?date:todayStr2(); p.log[t]=Math.max(0,(p.log[t]||0)+delta); }

  /* Splits n ayahs evenly over k days (extra ayahs go one each to the first days) */
  function split(n,k){
    var o=[]; if(k<=0) return o;
    var b=Math.floor(n/k), x=n%k;
    for(var i=0;i<k;i++) o.push(b+(i<x?1:0));
    return o;
  }
  /* Base plan: 6236 ayahs split evenly over p.days days; i = 1-based day number */
  function origSize(p,i){ var d=p.days||30, b=Math.floor(TOTAL/d), x=TOTAL%d; return b+((i-1)<x?1:0); }
  function origCum(p,n){ var d=p.days||30, b=Math.floor(TOTAL/d), x=TOTAL%d; n=Math.max(0,Math.min(d,n)); return b*n+Math.min(n,x); }
  /* Whether a past day is complete: ticked, or reading that day met or exceeded the base target */
  function dayDone(p,i){
    if(p.ticks[i]) return true;
    if(countOnes(p.bits,origCum(p,i-1),origCum(p,i))>=origSize(p,i)) return true;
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
    /* Ayahs remaining this morning (including today's reading), which keeps today's target fixed during the day */
    var remainBase=Math.min(TOTAL,remainNow+readToday);
    var remDays=notStarted?days:(over?0:days-dayNo+1);          // Days left, including today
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

  /* From the left, takes the first unread ayahs as read, n of them; returns which ranges changed */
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

  /* Tick on a day cell: completes that day's target; pressing again removes only the ayahs the tick added */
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
    if(!st.notStarted && !st.over && i===st.dayNo) need=st.needToday;               // Today: what is left for today
    else need=Math.max(0,origSize(p,i)-(p.log[ds]||0));                              // Past day: that day's original share
    need=Math.min(need,st.remainNow);
    r=fillForward(p,need);
    p.log[ds]=(p.log[ds]||0)+r.moved;
    p.ticks[i]={n:r.moved,runs:r.runs};
    return {ticked:true,moved:r.moved};
  }

  function khEscape(value){ return String(value==null?"":value).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }
  function targetRow(st){
    var s='<div class="khatam-row"><span>আজকের লক্ষ্য</span><b>'+(st.over?'বাকি সব ':'')+khEscape(bn(st.target))+' আয়াত'
         +(st.needToday>0?' · বাকি '+khEscape(bn(st.needToday)):' · পূর্ণ')+'</b></div>';
    if(st.missed>0 && !st.over) s+='<div class="khatam-row"><span>মিস হওয়া দিন</span><b>'+khEscape(bn(st.missed))+'টি · বাকি দিনে ভাগ হয়েছে</b></div>';
    return s;
  }
  function statusHtml(st){
    switch(st.state){
      case 'future':   return '{{hourglass_top}} শুরু হয়নি';
      case 'finished': return '{{check_circle:f}} খতম সম্পন্ন';
      case 'over':     return '{{warning}} মেয়াদ শেষ';
      case 'ok':       return '{{check_circle:f}} আজকের লক্ষ্য পূর্ণ';
      case 'behind':   return '{{warning}} পিছিয়ে '+khEscape(bn(st.behind))+' আয়াত';
      case 'part':     return '{{hourglass_top}} আজ চলছে';
      default:         return '{{hourglass_top}} আজ বাকি';
    }
  }
  function resumeSegs(st){
    if(st.notStarted || st.state==='finished') return [];
    var to = st.over ? TOTAL : Math.min(TOTAL, st.next+st.needToday);
    return (st.needToday>0 && st.next<to) ? segments(st.next,to) : [];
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
    var h='<div class="khatam-row"><b>{{calendar_month}} খতম প্ল্যান — '+khEscape(bn(st.dayNo))+' / '+khEscape(bn(st.days))+' দিন</b><span>'+statusHtml(st)+'</span></div>';
    if(st.state==='finished'){
      h+='<div class="khatam-row"><span>মাশাআল্লাহ! পুরো কুরআন শেষ হয়েছে</span></div>';
    } else if(st.state==='future'){
      h+='<div class="khatam-row"><span>শুরু</span><b>'+khEscape(fmtDate(p.start))+'</b></div>';
    } else {
      h+=targetRow(st);
      if(segs.length) h+='<div class="khatam-row"><span>আজকের পড়া</span><b style="text-align:right">'+segLines(segs).map(khEscape).join('<br>')+'</b></div>';
    }
    h+='<div class="khatam-row"><span>শেষ হবে</span><b>'+khEscape(fmtDate(st.endDate))+' · আর '+khEscape(bn(st.remain))+' দিন</b></div>'
     + '<div class="goal-track" style="margin:8px 0"><div class="goal-fill" style="width:'+khEscape(st.pct)+'%"></div></div>'
     + '<div class="khatam-row"><span>'+khEscape(bn(st.done))+' / '+khEscape(bn(st.total))+' আয়াত ('+khEscape(bn(st.pct))+'%)</span><span>আজ পড়া '+khEscape(bn(st.readToday))+' আয়াত</span></div>'
     + '<div class="khatam-row"><span style="color:var(--qx-main-color);font-weight:700">'+(st.state==='finished'?'প্ল্যান দেখুন':'আজকের পড়া শুরু করুন {{chevron_right}}')+'</span><span>প্ল্যান দেখুন</span></div>';
    box.innerHTML=h;
    box.onclick=function(){ openKhatamReadingPage(); };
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
      refreshHome();
    };
  }

  function renderPlan(box,overlay,p){
    var st=planStats(p), segs=resumeSegs(st);
    var dots='', bars='';
    for(var i=1;i<=p.days;i++){
      var ds=addDays(p.start,i-1), st2='', tit='';
      var tk=!!p.ticks[i], lg=p.log[ds]||0, sz=origSize(p,i);
      var isToday=(!st.notStarted && !st.over && i===st.dayNo);
      var isFuture=(st.notStarted || (!st.over && i>st.dayNo));
      if(tk){ st2=' done ticked'; tit='টিক দেওয়া'; }
      else if(isFuture){ tit='আসছে'; }
      else if(isToday){
        if(st.todayDone){ st2=' done'; tit='আজকের লক্ষ্য পূর্ণ'; }
        else if(st.readToday>0){ st2=' part'; tit='আংশিক'; }
        else tit='আজ বাকি';
      } else {
        if(lg>=sz){ st2=' done'; tit='পূর্ণ'; }
        else if(lg>0){ st2=' part miss'; tit='আংশিক পড়া'; }
        else { st2=' miss'; tit='মিস'; }
      }
      if(isToday) st2+=' today';
      var ttl=fmtDate(ds)+' · '+tit;
      dots+='<span class="khatam-dot'+st2+'" role="button" tabindex="0" data-i="'+i+'" title="'+ttl+'">'+bn(i)+'</span>';
      bars+='<i class="kh-bar'+st2+'" title="'+ttl+'"></i>';
    }
    var first=segs[0], last=segs[segs.length-1], open=!!window.__khOpen;
    function tile(cls,l,v,sub){ return '<div class="kh-tile'+(cls?' '+cls:'')+'"><small>'+l+'</small><b>'+v+'</b><span>'+sub+'</span></div>'; }
    function pos(g){ return 'আয়াত '+bn(g.from); }
    var ring=Math.round(194.8*(1-Math.min(100,st.pct)/100)*10)/10;
    var h='<div class="pp-header"><h3>{{calendar_month}} খতম প্ল্যান</h3><div class="kh-hd-r"><button type="button" class="pp-close" id="khReset" aria-label="প্ল্যান মুছে ফেলুন">{{delete}}</button>'+closeBtn()+'</div></div>'
      +'<div class="kh-hero"><div><small>দিন '+khEscape(bn(st.dayNo))+' / '+khEscape(bn(st.days))+'</small><div class="kh-pct">'+khEscape(bn(st.pct))+'%</div><small>'+khEscape(bn(st.done))+' / ৬,২৩৬ আয়াত</small><small>শেষ: '+khEscape(fmtDate(st.endDate))+'</small></div>'
      +'<svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="31" class="kh-ring-bg"/><circle cx="38" cy="38" r="31" class="kh-ring" stroke-dasharray="194.8" stroke-dashoffset="'+ring+'" transform="rotate(-90 38 38)"/></svg></div>'
      +'<div class="kh-tiles">';
    if(st.state==='finished') h+=tile('ok','অবস্থা','খতম সম্পন্ন','মাশাআল্লাহ');
    else if(st.state==='future') h+=tile('','শুরু হবে',khEscape(fmtDate(p.start)),'');
    else h+=tile(st.todayDone?'ok':'','আজকের লক্ষ্য',(st.over?'বাকি সব ':'')+khEscape(bn(st.target))+' আয়াত','পড়া হয়েছে '+khEscape(bn(st.readToday)));
    if(st.behind>0 && st.state!=='over') h+=tile('bad','পিছিয়ে',khEscape(bn(st.behind))+' আয়াত','মিস '+khEscape(bn(st.missed))+' দিন');
    else if(st.over && st.state!=='finished') h+=tile('bad','মেয়াদ শেষ',bn(st.remainNow)+' আয়াত','বাকি আছে');
    else if(st.state!=='future') h+=tile('ok','অবস্থা','ঠিক আছে','পিছিয়ে নেই');
    if(first) h+=tile('','আজ শুরু',first.name,pos(first))+tile('','আজ শেষ',last.name,pos({from:last.to}));
    h+='</div>';
    if(st.state!=='finished'){
      h+='<div class="kh-act"><button class="pp-btn" id="khGo">{{play_arrow}} আজকের পড়া শুরু করুন</button>'
        +(st.needToday>0 && !st.over?'<button type="button" class="kh-sq" id="khDone" aria-label="আজকের বাকি পড়া শেষ করেছি" title="আজকের বাকি পড়া শেষ করেছি">{{check_circle:f}}</button>':'')+'</div>';
    }
    h+='<div class="kh-quick"><button type="button" data-n="5">+৫</button><button type="button" data-n="10">+১০</button><button type="button" data-n="20">+২০</button><button type="button" id="khPen" aria-label="নিজে লিখুন">{{edit}}</button></div>'
      +'<div class="kh-custom" id="khCustom" hidden><input type="number" inputmode="numeric" class="pp-input" id="khAddN" placeholder="আয়াত সংখ্যা (কমাতে মাইনাস)"><button class="pp-btn" id="khAdd">যোগ</button></div>'
      +'<div class="kh-days"><button type="button" class="kh-days-h" id="khTog" aria-expanded="'+open+'"><b>'+bn(p.days)+' দিনের ছবি</b><span>'+(open?'লুকান':'সব দেখুন')+' <i class="kh-chev'+(open?' up':'')+'">{{chevron_right}}</i></span></button>'
      +(open?'<div class="khatam-dots" id="khDots">'+dots+'</div>':'<div class="kh-strip" id="khStrip">'+bars+'</div>')
      +'<div class="kh-leg"><span class="ok">■ পূর্ণ</span><span class="pt">■ আংশিক</span><span class="bd">■ মিস</span><span>□ আসছে</span></div></div>';
    box.innerHTML=h;
    var mini=document.getElementById('gKhatamMini'); if(mini) mini.textContent=khEscape(bn(st.pct))+'% {{chevron_right}}';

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
    if(go) go.onclick=function(){ overlay.classList.remove('open'); openKhatamReadingPage(); };

    function addN(n){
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
    }
    document.getElementById('khAdd').onclick=function(){ addN(parseInt(document.getElementById('khAddN').value,10)); };
    box.querySelectorAll('.kh-quick [data-n]').forEach(function(b){ b.onclick=function(){ addN(parseInt(b.dataset.n,10)); }; });
    document.getElementById('khPen').onclick=function(){ var c=document.getElementById('khCustom'); c.hidden=!c.hidden; if(!c.hidden) document.getElementById('khAddN').focus(); };
    document.getElementById('khTog').onclick=function(){ window.__khOpen=!window.__khOpen; rerender(); };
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

  /* Marking an ayah read/unread in the reader is also counted in the Khatam plan */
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

  // [KHATAM-READING-PAGE] start
  function openKhatamReadingPage(){
    var origin=mode==='tracker'?'tracker':mode==='more'?'more':'library',activeScrollHandler=null,activeAudioHandlers=[];
    function removeAudioHandlers(){activeAudioHandlers.forEach(function(item){item[0].removeEventListener(item[1],item[2]);});activeAudioHandlers=[];}
    function restoreOrigin(){if(activeScrollHandler){window.removeEventListener('scroll',activeScrollHandler);activeScrollHandler=null;}removeAudioHandlers();if(origin==='more'&&typeof renderMySpace==='function'){mode='more';renderMySpace();}else{mode=origin;renderHome();}if(window.qxNav)window.qxNav.commitCurrentPageState();return true;}
    function renderPage(push){
      var p=getPlan();if(!p){renderKhatamPopup();return;}ensure(p);
      if(push&&window.qxNav){window.qxNav.pushSubPage(restoreOrigin,'khatam-reading');window.qxNav.subBack=restoreOrigin;}
      if(typeof showOther==='function')showOther('খতম প্ল্যান');
      var ppage=document.createElement('section');ppage.className='qx-kh-page';app.appendChild(ppage);
      var stats=planStats(p),today=stats.notStarted?1:Math.min(p.days,stats.dayNo),selected=today;
      var top=document.createElement('div');top.className='qx-kh-top';ppage.appendChild(top);
      var days=document.createElement('div');days.className='trk2-strip';days.setAttribute('role','group');days.setAttribute('aria-label','দিন বাছাই করুন');top.appendChild(days);
      /* The day's controls live in a sheet opened from the header, in place of app search. */
      var daySum=null, daySheet=null;
      function closeDaySheet(){ if(!daySheet)return; daySheet.remove();daySheet=null;document.removeEventListener('keydown',onSheetKey); }
      function onSheetKey(event){ if(event.key==='Escape')closeDaySheet(); }
      function openDaySheet(){
        if(!daySum)return;
        closeDaySheet();
        var overlay=document.createElement('div');overlay.className='qx-kh-stats-overlay';overlay.setAttribute('role','presentation');
        var panel=document.createElement('section');panel.className='qx-kh-stats-sheet';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','খতম প্ল্যানের সেটিংস');
        var title=document.createElement('div');title.className='qx-kh-stats-title';
        var heading=document.createElement('b');heading.textContent='খতম প্ল্যান';
        var close=document.createElement('button');close.type='button';close.className='qx-kh-manual';close.textContent='বন্ধ';close.onclick=closeDaySheet;
        var stat=document.createElement('button');stat.type='button';stat.className='qx-kh-manual qx-kh-stat';stat.textContent='পরিসংখ্যান';
        stat.onclick=function(){closeDaySheet();openStats();};
        title.append(heading,close);panel.append(title,daySum,stat);overlay.appendChild(panel);ppage.appendChild(overlay);daySheet=overlay;
        overlay.onclick=function(event){if(event.target===overlay)closeDaySheet();};
        document.addEventListener('keydown',onSheetKey);close.focus();
      }
      var search=document.getElementById('headerSearchBtn');
      if(search){
        var gear=document.createElement('button');gear.type='button';gear.className='header-btn';gear.setAttribute('aria-label','খতম প্ল্যানের সেটিংস');gear.title='সেটিংস';
        gear.innerHTML='<span class="ms" aria-hidden="true" data-nosnippet>settings</span>';gear.onclick=openDaySheet;
        search.parentNode.insertBefore(gear,search);search.classList.add('qx-kh-off');
        /* Any way of leaving the page removes it, so put search back then. */
        var leave=new MutationObserver(function(){
          if(ppage.isConnected)return;
          leave.disconnect();gear.remove();document.removeEventListener('keydown',onSheetKey);
          if(!app.querySelector('.qx-kh-page'))search.classList.remove('qx-kh-off');
        });
        leave.observe(app,{childList:true});
      }
      function openStats(){
        var s=planStats(p), completed=0,partial=0,missed=0,upcoming=0;
        for(var d=1;d<=p.days;d++){
          var rg=range(d), amount=read(d), date=addDays(p.start,d-1), future=daysBetween(todayStr2(),date)<0;
          var done=ticked(d)||amount>=rg.to-rg.from;
          if(future) upcoming++; else if(done) completed++; else if(amount>0) partial++; else missed++;
        }
        var elapsed=Math.max(1,Math.min(p.days,daysBetween(p.start,todayStr2())+1));
        var overlay=document.createElement('div');overlay.className='qx-kh-stats-overlay';overlay.setAttribute('role','presentation');
        var panel=document.createElement('section');panel.className='qx-kh-stats-sheet';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','খতম প্ল্যানের পরিসংখ্যান');
        var title=document.createElement('div');title.className='qx-kh-stats-title';
        var heading=document.createElement('b');heading.textContent='পড়ার পরিসংখ্যান';
        var close=document.createElement('button');close.type='button';close.className='qx-kh-manual';close.textContent='বন্ধ';
        title.append(heading,close);panel.appendChild(title);
        var total=document.createElement('div');total.className='qx-kh-stats-total';
        var pct=document.createElement('strong');pct.textContent=bn(s.pct)+'%';
        var amount=document.createElement('span');amount.textContent=bn(s.done)+' / '+bn(TOTAL)+' আয়াত';
        total.append(pct,amount);panel.appendChild(total);
        var rows=[['সম্পন্ন দিন',completed],['আংশিক দিন',partial],['মিস হওয়া দিন',missed],['আসছে',upcoming],['বাকি আয়াত',s.remainNow],['গড় পড়া / দিন',Math.round(s.done/elapsed)]];
        var list=document.createElement('div');list.className='qx-kh-stats-list';
        rows.forEach(function(item){var row=document.createElement('div');row.className='qx-kh-stats-row';var label=document.createElement('span');label.textContent=item[0];var value=document.createElement('b');value.textContent=bn(item[1]);row.append(label,value);list.appendChild(row);});
        panel.appendChild(list);overlay.appendChild(panel);ppage.appendChild(overlay);
        function closeStats(){overlay.remove();document.removeEventListener('keydown',onKey);}
        function onKey(event){if(event.key==='Escape')closeStats();}
        close.onclick=closeStats;overlay.onclick=function(event){if(event.target===overlay)closeStats();};
        document.addEventListener('keydown',onKey);close.focus();
      }
      function range(i){return {from:origCum(p,i-1),to:origCum(p,i)};}
      function read(i){var r=range(i);return countOnes(p.bits,r.from,r.to);}
      function ticked(i){return !!(p.ticks[i]||(p.manualDone&&p.manualDone[i]));}
      /* All days in one scrollable row; those past the end of the plan are disabled. */
      function drawDays(){
        days.innerHTML='';
        var names=['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'], last=Math.max(p.days,today+3);
    var keep=days.scrollLeft;
        for(var i=1;i<=last;i++)(function(day){
          var r=range(day), date=addDays(p.start,day-1), d=parse(date);
          var outside=day>p.days, isFuture=outside||daysBetween(todayStr2(),date)>0;
          var amount=outside?0:read(day), full=!outside&&(ticked(day)||amount>=r.to-r.from);
          var pct=outside?0:full?100:Math.round(amount/Math.max(1,r.to-r.from)*100);
          var isToday=date===todayStr2(), status=full?'status-full':isFuture?'status-upcoming':amount>0||isToday?'status-partial':'status-missed';
          var b=document.createElement('button');b.type='button';
          b.className='trk2-day '+status+(day===selected?' sel':'')+(isToday?' today':'');
          b.setAttribute('aria-pressed',day===selected?'true':'false');
          b.setAttribute('aria-label',fmtDate(date)+', '+(full?'পূর্ণ':isFuture?'আসছে':amount>0||isToday?'আংশিক':'মিস')+', '+bn(pct)+'% সম্পন্ন');
          b.innerHTML='<small>'+(isToday?'আজ':names[d.getDay()])+'</small><span class="trk2-day-ring" style="--p:'+pct+'"><b>'+bn(d.getDate())+'</b></span>';
          b.disabled=outside;
        b.onclick=function(){selected=day;drawDays();drawDay(day);window.scrollTo(0,0);};
          days.appendChild(b);
        })(i);
    /* First draw centers today; later redraws keep the reader's scroll. */
    if(days.dataset.ready) days.scrollLeft=keep;
    else requestAnimationFrame(function(){
      var t=days.querySelector('.today')||days.querySelector('.sel');if(!t)return;
      var a=t.getBoundingClientRect(), c=days.getBoundingClientRect();
      days.scrollLeft+=a.left-c.left-(c.width-a.width)/2;days.dataset.ready='1';
    });
      }
      var loader=null, dwell=0;
      function cleanup(){
        if(activeScrollHandler){window.removeEventListener('scroll',activeScrollHandler);activeScrollHandler=null;}
        removeAudioHandlers();
        if(dwell){clearInterval(dwell);dwell=0;}
    if(loader){loader.stop();loader=null;}
      }
      function drawDay(day){
        cleanup();
        var old=ppage.querySelector('.qx-kh-content');if(old)old.remove();
        var r=range(day), count=r.to-r.from, date=addDays(p.start,day-1), future=daysBetween(todayStr2(),date)>0;
        var content=document.createElement('div');content.className='qx-kh-content';ppage.appendChild(content);
        var sum=document.createElement('div');sum.className='qx-kh-summary';
        sum.innerHTML='<div><b>দিন '+bn(day)+' · '+khEscape(fmtDate(date))+'</b><small></small></div><div class="qx-kh-actions"><button type="button" class="qx-kh-manual qx-kh-resume">যেখানে থেমেছিলেন</button><button type="button" class="qx-kh-manual qx-kh-tick"></button></div>';
        closeDaySheet();daySum=sum;
        var info=sum.querySelector('small'), mark=sum.querySelector('.qx-kh-tick'), resume=sum.querySelector('.qx-kh-resume');
        function paintSummary(){
          var n=read(day), byTick=ticked(day), full=n>=count;
          info.textContent=bn(n)+' / '+bn(count)+' আয়াত · '+bn(count?Math.round(n/count*100):0)+'%';
          mark.textContent=(byTick||full)?'✓ সম্পন্ন':'দিন সম্পন্ন';
          mark.disabled=future||(full&&!byTick);
          resume.hidden=!n||full;
        }
        mark.onclick=function(){
          p=getPlan()||p;
          if(p.ticks[day]) tickDay(p,day);
          else if(p.manualDone&&p.manualDone[day]) delete p.manualDone[day];
          else {
            var bits=p.bits.split(''), runs=[], moved=0, run=null;
            for(var j=r.from;j<r.to;j++){
              if(bits[j]==='1') continue;
              bits[j]='1';moved++;
              if(run&&run[1]===j) run[1]=j+1; else {run=[j,j+1];runs.push(run);}
            }
            p.bits=bits.join('');p.log[date]=(p.log[date]||0)+moved;p.ticks[day]={n:moved,runs:runs};
          }
          save(p);paintSummary();drawDays();
        };
        paintSummary();
        var list=document.createElement('div');list.className='qx-kh-list';content.appendChild(list);

        /* Scrolling counts only after the reader has touched the page, so opening it marks nothing. */
        var touched=false, timer=0, lastAudioIndex=-1;
        function markOne(index){
          p=getPlan()||p;
          var bits=p.bits.split('');
          if(bits[index]==='1') return;
          bits[index]='1';
          p.bits=bits.join('');p.position=Math.max(Number(p.position)||0,index);addLog(p,1,date);save(p);
          paintSummary();drawDays();
        }
        function setCurrent(row,counts){
          list.querySelectorAll('.qx-kh-ayah.current').forEach(function(item){item.classList.remove('current');});
          row.classList.add('current');
          if(counts) markOne(Number(row.dataset.global));
        }
        list.addEventListener('click',function(event){
          var row=event.target.closest?event.target.closest('.qx-kh-ayah'):null;
          if(!row||!list.contains(row))return;
          touched=true;
          setCurrent(row,true);
        });
        function focusAudio(){
          if(typeof audioObj==='undefined'||typeof currentPlaylist==='undefined'||audioObj.paused||audioObj.ended||typeof currentPlayIdx==='undefined')return false;
          var item=currentPlaylist[currentPlayIdx];if(!item||!item.s)return false;
          var index=toGlobal(Number(item.s.number),Number(item.no));
          var row=list.querySelector('.qx-kh-ayah[data-global="'+index+'"]');
          if(!row){ if(index>=r.from&&index<r.to&&loader) loader.load(index+10); return false; }
          setCurrent(row,true);
          if(index!==lastAudioIndex){lastAudioIndex=index;row.scrollIntoView({block:'center',behavior:'smooth'});}
          return true;
        }
        function focus(){
          if(!ppage.isConnected||!content.isConnected){cleanup();return;}
          if(focusAudio()||!touched)return;
          var mid=window.innerHeight/2, best=null, dist=Infinity;
          list.querySelectorAll('.qx-kh-ayah').forEach(function(row){
            var box=row.getBoundingClientRect(), d=box.top<=mid&&box.bottom>=mid?0:Math.min(Math.abs(box.top-mid),Math.abs(box.bottom-mid));
            if(d<dist){dist=d;best=row;}
          });
          if(best)setCurrent(best); // highlight only
        }
        /* An ayah counts only after 3 seconds on screen. */
        var seen=new Map();
        dwell=setInterval(function(){
          if(!ppage.isConnected||!content.isConnected){cleanup();return;}
          if(!touched||document.hidden||ppage.querySelector('.qx-kh-stats-overlay')){seen.clear();return;}
          var now=Date.now(), head=top.getBoundingClientRect().bottom, foot=window.innerHeight-64;
          list.querySelectorAll('.qx-kh-ayah').forEach(function(row){
            var box=row.getBoundingClientRect(), mid=(box.top+box.bottom)/2;
            var shown=(mid>head&&mid<foot)||(box.top<=head&&box.bottom>=foot);
            if(!shown) seen.delete(row);
            else if(!seen.has(row)) seen.set(row,now);
            else if(now-seen.get(row)>=3000) markOne(Number(row.dataset.global));
          });
        },500);
        ['touchstart','pointerdown','wheel','keydown'].forEach(function(type){
          var on=function(){touched=true;};
          window.addEventListener(type,on,{passive:true});activeAudioHandlers.push([window,type,on]);
        });
        activeScrollHandler=function(){clearTimeout(timer);timer=setTimeout(focus,80);};
        window.addEventListener('scroll',activeScrollHandler,{passive:true});
        if(typeof audioObj!=='undefined'){
          ['play','playing','timeupdate'].forEach(function(eventName){
            audioObj.addEventListener(eventName,focus);activeAudioHandlers.push([audioObj,eventName,focus]);
          });
        }
        loader=createLoader(r,content,list);
        /* Jumps to the first unread ayah; the jump itself does not count as reading. */
        resume.onclick=function(){
          var index=r.from, bits=(getPlan()||p).bits;
          while(index<r.to-1&&bits[index]==='1') index++;
          closeDaySheet();
          loader.load(index+10).then(function(){
            var row=list.querySelector('.qx-kh-ayah[data-global="'+index+'"]');
            if(!row) return;
            touched=false;
            window.scrollTo(0,window.scrollY+row.getBoundingClientRect().top-top.getBoundingClientRect().bottom-8);
          });
        };
      }
      /* Ayahs are added 50 at a time as the reader nears the end, so long days stay smooth.
         Text comes from the same loader and cleaner as the Quran reader. */
      function createLoader(r,content,list){
        var BATCH=50, items=[], next=r.from, chain=Promise.resolve(), cache={}, bism=null, observer=null;
        var status=document.createElement('p');status.className='qx-kh-status';content.appendChild(status);
        segments(r.from,r.to).forEach(function(seg){
          for(var a=seg.from;a<=seg.to;a++) items.push({seg:seg,a:a});
        });
        var isToday=addDays(p.start,selected-1)===todayStr2();
        async function append(upto){
          upto=Math.min(upto,r.to);
          if(next>=upto||!content.isConnected) return;
          status.textContent='আয়াত লোড হচ্ছে…';
          if(bism===null) bism=await loadBismillah();
          while(next<upto){
            var item=items[next-r.from], seg=item.seg, a=item.a;
            var rows=cache[seg.s]||(cache[seg.s]=await loadSurahAyahs(seg.s));
            if(!content.isConnected) return;
            var ayah=rows.find(function(x){return x.no===a;});
            if(!ayah) throw new Error('Missing ayah');
            if(next===r.from||a===seg.from){
              var banner=document.createElement('div');banner.className='qx-kh-surah';banner.textContent=seg.name;list.appendChild(banner);
              if(a===1&&seg.s!==1&&seg.s!==9){
                var bl=document.createElement('div');bl.className='qx-kh-ar qx-kh-bism';bl.lang='ar';bl.dir='rtl';bl.textContent=bism;list.appendChild(bl);
              }
            }
            var row=document.createElement('div');row.className='qx-kh-ayah';row.dataset.global=next;row.dataset.surah=seg.name;
            var meta=document.createElement('div');meta.className='qx-kh-meta';
            var no=document.createElement('span');no.textContent='আয়াত '+bn(a);meta.appendChild(no);
            [[r.from,'শুরু'],[r.to-1,'শেষ']].forEach(function(m){
              if(next!==m[0]) return;
              var tag=document.createElement('b');tag.textContent=(isToday?'আজকের পড়া ':'দিনের পড়া ')+m[1];meta.appendChild(tag);
            });
            var ar=document.createElement('div');ar.className='qx-kh-ar';ar.lang='ar';ar.dir='rtl';ar.textContent=cleanText(ayah);
            var tr=document.createElement('p');tr.className='qx-kh-bn';tr.textContent=ayah.bn||'';
            row.append(meta,ar,tr);list.appendChild(row);next++;
          }
          status.textContent='';
        }
        function fail(){
          if(!content.isConnected) return;
          if(observer) observer.disconnect();
          status.textContent='আয়াত লোড করা যায়নি। সংযোগ পরীক্ষা করুন। ';
          var retry=document.createElement('button');retry.type='button';retry.className='qx-kh-manual';retry.textContent='আবার চেষ্টা করুন';
          retry.onclick=function(){status.textContent='';load(next+BATCH).then(watch);};
          status.appendChild(retry);
        }
        /* Requests run one after another so rows stay in order. */
        function load(upto){
          chain=chain.then(function(){return append(upto);}).catch(fail);
          return chain;
        }
        function watch(){
          if(!observer||!content.isConnected) return;
          observer.disconnect();
          if(next<r.to&&!status.querySelector('button')) observer.observe(status);
        }
        if(typeof IntersectionObserver==='function'){
          observer=new IntersectionObserver(function(entries){
            if(!entries[0].isIntersecting) return;
            observer.disconnect();
            load(next+BATCH).then(watch);
          },{rootMargin:'0px 0px 1200px 0px'});
        }
        load(observer?r.from+BATCH:r.to).then(watch);
        return {
          load:function(upto){return load(upto).then(watch);},
          stop:function(){if(observer) observer.disconnect();}
        };
      }
      drawDays();drawDay(selected);if(window.qxNav)window.qxNav.commitCurrentPageState();
    }
    renderPage(true);
  }
  window.qxOpenKhatamPage=openKhatamReadingPage;
  // [KHATAM-READING-PAGE] end

})();
// [KHATAM-PLANNER] end