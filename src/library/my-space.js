// [PAGE: My Space] start
function renderMySpace(){
  if(!window.qxRestoringBack&&window.qxMySpaceResetNavigation)window.qxMySpaceResetNavigation();
  showOther("লাইব্রেরি");
  const groups=[
    {title:"আমার সংরক্ষণ",items:[
      {id:"qubook",icon:"q_guide",title:"কিউবুক",sub:"PDF, EPUB ও লেখা",tags:["PDF","লেখা"],action:function(){setMode("library");}},
      {id:"saved",icon:"bookmark",title:"সংরক্ষিত",sub:"বুকমার্ক, পড়া, মুখস্থ ও হাইলাইট",tags:["মুখস্থ","হাইলাইট"],action:function(){setMode("saved");}},
      {id:"qubaz",icon:"q_qubaz",title:"কিউবাজ",sub:"নোট ও ফ্ল্যাশকার্ড",action:function(){if(window.qxMySpaceOpen)window.qxMySpaceOpen("qubaz");}}
    ]},
    {title:"বই ও অনুচ্ছেদ",items:[
      {id:"ramzan-30-asor",icon:"menu_book",title:"রমযান মাসের ৩০ আসর",sub:"ভূমিকা ও ৩০টি আসর",action:function(){if(typeof window.qxRamzan30Open==="function")window.qxRamzan30Open();}}
    ]},
    {title:"অধ্যয়ন ও আমল",items:[
      {id:"progress",icon:"q_progress",title:"পাঠের অগ্রগতি",sub:"অগ্রগতি ও ইতিহাস",action:function(){if(window.qxMySpaceOpen)window.qxMySpaceOpen("progress");}},
      {id:"khatam",icon:"q_khatam",title:"খতম প্ল্যান",sub:"কুরআন পড়ার পরিকল্পনা",action:function(){if(typeof window.qxOpenKhatamPage==="function")window.qxOpenKhatamPage();}},
      {id:"tracker",icon:"q_stats",title:"আমল ট্র্যাকার",sub:"প্রতিদিনের অগ্রগতি ও হিসাব",action:function(){setMode("tracker");}}
    ]}
  ];
  app.innerHTML="";
  groups.forEach(function(group){
    const section=mk("section","qx-library-home-section");
    section.appendChild(mk("h2","qx-more-tools-divider",group.title));
    const grid=mk("div","qx-library-home-grid");
    group.items.forEach(function(item){
      const card=mk("button","qx-library-home-card");card.type="button";
      // q_ names are drawn from quranix-icons.woff2
      const own=item.icon.indexOf("q_")===0;
      const icon=mk("span",own?"ms qxi qx-library-home-icon":"ms qx-library-home-icon",own?"":item.icon);icon.setAttribute("aria-hidden","true");
      if(own)icon.dataset.i=item.icon.slice(2);
      const copy=mk("span","qx-library-home-copy");copy.appendChild(mk("b","",item.title));copy.appendChild(mk("small","",item.sub));
      if(item.tags){
        const tags=mk("span","qx-lib-card-badges");
        item.tags.forEach(function(t){tags.appendChild(mk("span","qx-lib-badge",t));});
        copy.appendChild(tags);
      }
      card.append(icon,copy);card.onclick=item.action;grid.appendChild(card);
    });
    section.appendChild(grid);app.appendChild(section);
  });
}
/* ===========================================================================
 * [MY-SPACE-DETAIL] start - Highlights, Notes, History, Progress, Collections, Flashcards, Search History
 * =========================================================================== */
(function(){
  function _ls(k, def){ try{ const v=JSON.parse(localStorage.getItem(k)); return v!=null?v:def; }catch(e){ return def; } }
  function _set(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  function _mk(tag, cls, text){ const e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; }
  let mySpaceCurrentView = "hub";
  let mySpaceRestoring = false;

  function restoreMySpacePage(renderParent){
    mySpaceRestoring = true;
    try { renderParent(); } finally { mySpaceRestoring = false; }
    return true;
  }

  function mySpaceBackToHub(){
    mySpaceCurrentView = "hub";
    if(typeof renderMySpace === "function") renderMySpace();
    return true;
  }

  window.qxMySpaceResetNavigation = function(){
    mySpaceCurrentView = "hub";
    mySpaceRestoring = false;
    if(window.qxNav) qxNav.subBack=null;
  };
  window.qxMySpaceGetNavigationState = function(){
    if(mySpaceCurrentView.indexOf("collection:")===0) return {view:"collection",id:mySpaceCurrentView.slice(11)};
    if(mySpaceCurrentView==="flashcard-session") return {view:mySpaceCurrentView,cards:window.qxFlashcardSessionCards||[]};
    return {view:mySpaceCurrentView};
  };
  window.qxMySpaceRestore = function(state){
    mySpaceCurrentView="hub";
    mySpaceRestoring=true;
    renderMySpace();
    if(state && state.view && state.view!=="hub"){
      if(state.view==="collection" && state.id) renderCollectionDetail(state.id);
      else if(state.view==="flashcard-session" && Array.isArray(state.cards)) startFlashcardSession(state.cards);
      else if(typeof window.qxMySpaceOpen==="function") window.qxMySpaceOpen(state.view);
    }
    mySpaceRestoring=false;
  };

  function renderListPage(title, renderBody, viewKey, backAction){
    const key = viewKey || title;
    const back = typeof backAction === "function" ? backAction : mySpaceBackToHub;
    if(mySpaceCurrentView !== key){
      if(window.qxNav){
        if(mySpaceRestoring) qxNav.restoreSubPage(back);
        else qxNav.pushSubPage(back, "myspace:" + key);
      }
      mySpaceCurrentView = key;
    }
    if(window.qxNav) qxNav.subBack = back;
    if(typeof showOther==="function") showOther(title);
    else { const app=document.getElementById("app"); if(app) app.innerHTML=""; }
    const appEl=document.getElementById("app");
    if(!appEl) return;
    if(typeof renderBody==="function") renderBody(appEl);
    if(window.qxNav) qxNav.commitCurrentPageState();
  }

  function openAyah(key){
    try{
      const parts=String(key).split(":");
      const s=Number(parts[0]), a=Number(parts[1]);
      if(s>=1 && s<=114 && typeof openSurah==="function"){ openSurah(s, 0, a); return true; }
    }catch(e){}
    return false;
  }

  const HL_COLORS = [["yellow","হলুদ"],["green","সবুজ"],["blue","নীল"],["pink","গোলাপি"]];
  let highlightFilter = "";

  // Same mapping as qxHighlightColor(): old true/1/object values count as yellow
  function highlightColorOf(v){ return v==="green" || v==="blue" || v==="pink" ? v : "yellow"; }

  function ayahLabel(key){
    const parts=key.split(":");
    const name=(window.QX_BN_SURAH || [])[Number(parts[0])-1];
    return "সূরা " + (name || toBn(parts[0])) + " · আয়াত " + toBn(parts[1]);
  }

  function renderHighlights(container){
    const draw=function(app){
      const data=_ls("highlights",{});
      const keys=Object.keys(data).filter(k=>data[k]).sort(function(x,y){
        const a=x.split(":").map(Number), b=y.split(":").map(Number);
        return a[0]-b[0] || a[1]-b[1];
      });
      if(!keys.length){
        const empty=_mk("div","qx-empty"); empty.innerHTML="<b>কোনো হাইলাইট নেই</b><small>আয়াতে লং-প্রেস করে রঙ যোগ করুন</small>";
        app.appendChild(empty); return;
      }
      if(highlightFilter && !keys.some(k=>highlightColorOf(data[k])===highlightFilter)) highlightFilter="";

      const filters=_mk("div","qx-highlight-filters");
      [["","সব"]].concat(HL_COLORS).forEach(function(c){
        const chip=_mk("button","qx-highlight-chip"); chip.type="button";
        chip.setAttribute("aria-pressed", String(highlightFilter===c[0]));
        if(c[0]){ const dot=_mk("span","qx-highlight-dot"); dot.dataset.color=c[0]; chip.appendChild(dot); }
        chip.appendChild(document.createTextNode(c[1]));
        chip.onclick=function(){ highlightFilter=c[0]; renderHighlights(); };
        filters.appendChild(chip);
      });
      app.appendChild(filters);

      const list=_mk("div","qx-highlight-list");
      const bySurah={};
      keys.forEach(function(k){
        const color=highlightColorOf(data[k]);
        if(highlightFilter && color!==highlightFilter) return;
        const label=ayahLabel(k);
        const card=_mk("section","qx-highlight-entry");
        const open=_mk("button","qx-highlight-open"); open.type="button";
        const dot=_mk("span","qx-highlight-dot"); dot.dataset.color=color;
        dot.setAttribute("role","img"); dot.setAttribute("aria-label",(HL_COLORS.find(c=>c[0]===color)||[])[1]);
        open.append(dot, _mk("b","",label));
        open.onclick=function(){ openAyah(k); };
        const delBtn=_mk("button","qx-highlight-delete","মুছুন"); delBtn.type="button";
        delBtn.setAttribute("aria-label", label+" হাইলাইট মুছুন");
        delBtn.onclick=function(){
          qxConfirm(label+" হাইলাইট মুছবেন?", "মুছুন", function(){
            const fresh=_ls("highlights",{}); delete fresh[k]; _set("highlights", fresh);
            // the reader keeps its own copy; without this a later highlight restores the deleted one
            if(typeof ayahHighlights==="object") delete ayahHighlights[k];
            if(container)renderHighlights(container);else renderHighlights();
            if(typeof showToast==="function") showToast("হাইলাইট মুছা হয়েছে");
          });
        };
        const ar=_mk("div","qx-highlight-ar"); ar.dir="rtl"; ar.lang="ar";
        ar.onclick=function(){ openAyah(k); };
        card.append(open,delBtn,ar);
        list.appendChild(card);
        const parts=k.split(":").map(Number);
        (bySurah[parts[0]] || (bySurah[parts[0]]=[])).push({no:parts[1], el:ar});
      });
      app.appendChild(list);

      // Arabic text loads per surah; a card stays usable without it
      Object.keys(bySurah).forEach(function(n){
        loadSurahAyahs(Number(n)).then(function(ayahs){
          bySurah[n].forEach(function(t){ const a=ayahs[t.no-1]; if(a) t.el.textContent=cleanText(a); });
        }).catch(function(){});
      });
    };
    if(container){draw(container);return;}
    renderListPage("হাইলাইট",draw,"highlights");
  }
  window.qxMySpaceRenderHighlights=renderHighlights;

  function renderNotes(container){
    const draw=function(app){
      const data=_ls("notes",{});
      const keys=Object.keys(data);
      if(!keys.length){
        const empty=_mk("div","qx-empty"); empty.innerHTML="<b>কোনো নোট নেই</b><small>আয়াতে নোট যোগ করুন</small>";
        app.appendChild(empty); return;
      }
      const list=_mk("div","qx-list qx-list-spaced");
      keys.sort().forEach(k=>{
        const txt=data[k]||"";
        const row = typeof qxRow==="function" ? qxRow("edit_note", k, txt.slice(0,80), function(){ openAyah(k); }) : _mk("div","qx-row", k+": "+txt.slice(0,40));
        list.appendChild(row);
      });
      app.appendChild(list);
    };
    if(container){draw(container);return;}
    renderListPage("{{edit_note}} নোট",draw,"notes");
  }

  function renderHistory(container){
    const draw=function(app){
      const hist=_ls("readingHistory",[]);
      if(!Array.isArray(hist) || !hist.length){
        const empty=_mk("div","qx-empty"); empty.innerHTML="<b>ইতিহাস খালি</b><small>পড়া শুরু করলে এখানে দেখাবে</small>";
        app.appendChild(empty); return;
      }
      const list=_mk("div","qx-list qx-list-spaced");
      hist.slice(0,50).forEach(item=>{
        const label = item.t==="s" ? "সূরা "+item.n + (item.ayah? " : আয়াত "+item.ayah:"") : item.t==="j" ? "পারা "+item.n : "পৃষ্ঠা "+item.n;
        const time = item.at? new Date(item.at).toLocaleDateString("bn-BD") : "";
        const row = typeof qxRow==="function" ? qxRow("history", label, time, function(){
          if(item.t==="s") openSurah(item.n, item.y||0, item.ayah||null);
          else if(item.t==="j" && typeof openJuz==="function") openJuz(item.n, item.y||0);
          else if(item.t==="m" && typeof window.qxShowMushafPage==="function") window.qxShowMushafPage(item.n);
        }) : _mk("div","qx-row", label);
        list.appendChild(row);
      });
      const clearBtn=_mk("button","qx-btn danger","ইতিহাস মুছুন"); clearBtn.type="button";
      clearBtn.onclick=function(){window.qxShowConfirm("পড়ার ইতিহাস মুছবেন?",function(){_set("readingHistory",[]);if(container)renderProgress();else renderHistory();},null,{title:"ইতিহাস মুছুন",okLabel:"মুছুন",danger:true});};
      app.appendChild(list);app.appendChild(clearBtn);
    };
    if(container){draw(container);return;}
    renderListPage("{{history}} পাঠের ইতিহাস",draw,"history");
  }

  let progressView="progress";
  function renderProgress(){
    renderListPage("পাঠের অগ্রগতি",function(app){
      const tabs=_mk("div","qx-seg qx-library-tabs");
      [["progress","অগ্রগতি"],["history","ইতিহাস"]].forEach(function(tab){
        const button=_mk("button",progressView===tab[0]?"on":"",tab[1]);button.type="button";
        button.setAttribute("aria-pressed",progressView===tab[0]?"true":"false");
        button.onclick=function(){progressView=tab[0];renderProgress();};tabs.appendChild(button);
      });
      app.appendChild(tabs);
      if(progressView==="history"){const body=_mk("div","qx-library-tab-body");app.appendChild(body);renderHistory(body);return;}
      const svc = window.qxReadingPosService;
      const prog = svc && typeof svc.getProgress==="function" ? svc.getProgress() : {totalSurahs:114, readSurahs:0, percent:0, last:null};
      const card=_mk("div","ayah qx-sec-card");
      card.appendChild(_mk("div","no", "পড়ার পরিসংখ্যান"));
      const stats=_mk("div","qx-stats");
      stats.innerHTML = "<div style='display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:center'><div style='padding:12px;background:var(--qx-surface);border-radius:12px'><b style='font-size:24px'>"+prog.readSurahs+"</b><br><small>সূরা পড়া</small></div><div style='padding:12px;background:var(--qx-surface);border-radius:12px'><b style='font-size:24px'>"+prog.percent+"%</b><br><small>অগ্রগতি</small></div></div>";
      card.appendChild(stats);
      if(prog.last){
        const lastInfo=_mk("div","qx-muted","শেষ: "+ (prog.last.t==="s"? "সূরা "+prog.last.n : prog.last.t==="m"? "মুসহাফ পৃষ্ঠা "+prog.last.n : "পারা "+prog.last.n));
        card.appendChild(lastInfo);
        const resumeBtn=_mk("button","qx-btn","চালিয়ে যান"); resumeBtn.type="button";
        resumeBtn.onclick=function(){ if(svc && svc.resume && !svc.resume()) { if(typeof showToast==="function") showToast("শেষ অবস্থান পাওয়া যায়নি"); } };
        card.appendChild(resumeBtn);
      }
      app.appendChild(card);
    }, "progress");
  }

  function renderCollections(){
    renderListPage("{{collections_bookmark}} স্টাডি কালেকশন", function(app){
      const cols=_ls("studyCollections",[]);
      const addBtn=_mk("button","qx-btn","নতুন কালেকশন"); addBtn.type="button";
      addBtn.onclick=function(){
        window.qxShowPrompt("কালেকশনের নাম লিখুন:","",function(name){
          if(!name || !name.trim()) return;
          cols.push({id:"col_"+Date.now(), name:name.trim(), items:[], createdAt:Date.now()});
          _set("studyCollections", cols); renderCollections();
        },{title:"নতুন কালেকশন",okLabel:"তৈরি"});
      };
      app.appendChild(addBtn);
      if(!cols.length){
        const empty=_mk("div","qx-empty"); empty.innerHTML="<b>কোনো কালেকশন নেই</b><small>আয়াত সংগ্রহ করে বিষয়ভিত্তিক পড়ুন</small>";
        app.appendChild(empty); return;
      }
      const list=_mk("div","qx-list qx-list-spaced");
      cols.forEach(col=>{
        const row = typeof qxRow==="function" ? qxRow("folder_open", col.name, (col.items.length)+" টি আয়াত", function(){ renderCollectionDetail(col.id); }) : _mk("div","qx-row", col.name);
        const del=_mk("button","qx-btn ghost","মুছুন"); del.type="button";
        del.onclick=function(e){ e.stopPropagation(); window.qxShowConfirm("এই কালেকশনটি মুছবেন?",function(){ const idx=cols.findIndex(c=>c.id===col.id); if(idx>=0){ cols.splice(idx,1); _set("studyCollections", cols); renderCollections(); } },null,{title:"কালেকশন মুছুন",okLabel:"মুছুন",danger:true}); };
        row.appendChild(del);
        list.appendChild(row);
      });
      app.appendChild(list);
    }, "collections");
  }

  function renderCollectionDetail(colId, returnToQubaz){
    renderListPage("{{folder_open}} কালেকশন", function(app){
      const cols=_ls("studyCollections",[]);
      const col=cols.find(c=>c.id===colId);
      if(!col){ app.appendChild(_mk("div","qx-muted","কালেকশন পাওয়া যায়নি")); return; }
      const head=_mk("div","ayah qx-sec-card"); head.appendChild(_mk("b","",col.name)); head.appendChild(_mk("small","",col.items.length+" টি আয়াত"));
      const input=_mk("input","qx-input"); input.type="text"; input.placeholder="সূরা:আয়াত যেমন 2:255";
      const addBtn=_mk("button","qx-btn","যোগ করুন"); addBtn.type="button";
      addBtn.onclick=function(){
        const v=input.value.trim();
        const key=v.replace(/[০-৯]/g,d=>String("০১২৩৪৫৬৭৮৯".indexOf(d)));
        if(!/^\d{1,3}:\d{1,3}$/.test(key)){ showToast("সূরা:আয়াত ফরম্যাটে লিখুন, যেমন ২:২৫৫"); return; }
        if(!col.items.includes(key)){ col.items.push(key); _set("studyCollections", cols); renderCollectionDetail(colId); }
        input.value="";
      };
      head.appendChild(input); head.appendChild(addBtn);
      app.appendChild(head);
      const list=_mk("div","qx-list qx-list-spaced");
      col.items.forEach(key=>{
        const row = typeof qxRow==="function" ? qxRow("bookmark", key, "", function(){ openAyah(key); }) : _mk("div","qx-row", key);
        const rm=_mk("button","qx-btn ghost","বাদ"); rm.type="button";
        rm.onclick=function(e){ e.stopPropagation(); col.items=col.items.filter(k=>k!==key); _set("studyCollections", cols); renderCollectionDetail(colId); };
        row.appendChild(rm);
        list.appendChild(row);
      });
      app.appendChild(list);
      const back=_mk("button","qx-btn ghost","ফিরে যান"); back.type="button"; back.onclick=function(){
        if(typeof window.qxHandleBackAction==="function") window.qxHandleBackAction();
        else renderCollections();
      };
      app.appendChild(back);
    }, "collection:" + colId, function(){ return restoreMySpacePage(returnToQubaz ? renderQubaz : renderCollections); });
  }

  let flashcardsAnswered = 0;
  let qubazTab="notes";

  function flashDate(t){ return new Date(t).toLocaleDateString("bn-BD", {day:"numeric", month:"long"}); }

  // Fills Arabic (and translation) once the surah is loaded
  function fillAyah(key, arEl, bnEl){
    const parts=key.split(":").map(Number);
    const fail=function(){ arEl.dir="ltr"; arEl.textContent="আয়াত লোড করা যায়নি"; };
    loadSurahAyahs(parts[0]).then(function(ayahs){
      const a=ayahs[parts[1]-1];
      if(!a) return fail();
      arEl.textContent=cleanText(a);
      if(bnEl) bnEl.textContent=a.bn || "";
    }).catch(fail);
  }

  function arabicLine(cls){ const e=_mk("div",cls); e.dir="rtl"; e.lang="ar"; return e; }

  function addFlashcard(onDone){
    window.QXPicker.openSurahAyah({
      title: "কার্ডের আয়াত বাছো",
      surahs: surahs.map(s => ({ name: qxSurahBanglaName(s), count: s.numberOfAyahs })),
      onSelect: function(s, a){
        const key=s+":"+a, cards=_ls("flashcards",[]);
        if(cards.some(c=>c.key===key)){showToast("এই আয়াতের কার্ড আগে থেকেই আছে");return;}
        cards.push({key:key,box:0,due:Date.now(),interval:0});_set("flashcards",cards);
        if(typeof onDone==="function")onDone();else renderFlashcards();
      }
    });
  }

  function renderFlashcards(container){
    window.qxFlashcardSessionCards=null;
    const draw=function(app){
      const rawCards=_ls("flashcards",[]),seenCards=new Set();
      const cards=rawCards.filter(function(card){if(!card||typeof card.key!=="string"||seenCards.has(card.key))return false;seenCards.add(card.key);return true;});
      const now=Date.now();
      const due = cards.filter(c=> !c.due || c.due <= now);
      const top=_mk("div","ayah qx-sec-card qx-flash-top");
      if(!cards.length){
        top.append(_mk("b","","কোনো কার্ড নেই"), _mk("small","qx-muted","আয়াত বেছে প্রথম কার্ড যোগ করো।"));
      }else if(due.length){
        top.append(_mk("b","","আজ রিভিশন: "+toBn(due.length)+" টি"), _mk("small","qx-muted","মোট কার্ড: "+toBn(cards.length)));
        const start=_mk("button","qx-btn","আজকের রিভিশন শুরু"); start.type="button";
        start.onclick=function(){ flashcardsAnswered=0; startFlashcardSession(due); };
        top.appendChild(start);
      }else{
        const next=Math.min.apply(null, cards.map(c=>c.due));
        const day=new Date(next).toDateString();
        const count=cards.filter(c=>new Date(c.due).toDateString()===day).length;
        top.append(_mk("b","","আজকের রিভিশন নেই"), _mk("small","qx-muted","পরের রিভিশন: "+flashDate(next)+" · "+toBn(count)+" টি কার্ড"));
      }
      const add=_mk("button","qx-btn ghost","+ কার্ড যোগ করো");add.type="button";add.onclick=function(){addFlashcard(container?renderQubaz:renderFlashcards);};
      top.appendChild(add);
      app.appendChild(top);

      const list=_mk("div","qx-highlight-list");
      cards.slice(0,100).forEach(function(c){
        const label=ayahLabel(c.key);
        const item=_mk("section","qx-highlight-entry");
        const open=_mk("button","qx-highlight-open"); open.type="button"; open.appendChild(_mk("b","",label));
        open.onclick=function(){ openAyah(c.key); };
        const del=_mk("button","qx-highlight-delete","মুছুন"); del.type="button";
        del.setAttribute("aria-label", label+" কার্ড মুছুন");
        del.onclick=function(){
          qxConfirm(label+" কার্ড মুছবেন?", "মুছুন", function(){
            _set("flashcards",_ls("flashcards",[]).filter(x=>x.key!==c.key));if(container)renderQubaz();else renderFlashcards();
          });
        };
        const ar=arabicLine("qx-highlight-ar");
        const meta=_mk("small","qx-muted qx-flash-meta","বক্স "+toBn(c.box||0)+" · "+(!c.due || c.due<=now ? "আজ রিভিশন" : "পরের রিভিশন: "+flashDate(c.due)));
        item.append(open, del, ar, meta);
        list.appendChild(item);
        fillAyah(c.key, ar);
      });
      app.appendChild(list);
    };
    if(container){draw(container);return;}
    renderListPage("ফ্ল্যাশকার্ড",draw,"flashcards");
  }

  function renderQubaz(){
    renderListPage("কিউবাজ",function(app){
      const tabs=_mk("div","qx-seg qx-library-tabs");
      [["notes","নোট"],["flashcards","ফ্ল্যাশকার্ড"],["folders","ফোল্ডার"]].forEach(function(tab){
        const button=_mk("button",qubazTab===tab[0]?"on":"",tab[1]);button.type="button";
        button.setAttribute("aria-pressed",qubazTab===tab[0]?"true":"false");
        button.onclick=function(){qubazTab=tab[0];renderQubaz();};tabs.appendChild(button);
      });
      app.appendChild(tabs);
      const body=_mk("div","qx-library-tab-body");app.appendChild(body);
      if(qubazTab==="flashcards"){renderFlashcards(body);return;}
      if(qubazTab==="notes"){renderNotes(body);return;}
      const cols=_ls("studyCollections",[]);
      const add=_mk("button","qx-btn","+ নতুন ফোল্ডার");add.type="button";
      add.onclick=function(){window.qxShowPrompt("ফোল্ডারের নাম লিখুন:","",function(name){
        const clean=String(name||"").trim();if(!clean)return;
        const current=_ls("studyCollections",[]);
        if(current.some(function(item){return String(item.name||"").trim().toLocaleLowerCase()===clean.toLocaleLowerCase();})){showToast("এই ফোল্ডার আগে থেকেই আছে");return;}
        current.push({id:"col_"+Date.now(),name:clean,items:[],createdAt:Date.now()});_set("studyCollections",current);renderQubaz();
      },{title:"নতুন ফোল্ডার",okLabel:"তৈরি"});};
      body.appendChild(add);
      if(!cols.length){body.appendChild(_mk("div","qx-empty","কোনো ফোল্ডার নেই"));return;}
      const list=_mk("div","qx-list qx-list-spaced"),shown=new Set();
      cols.forEach(function(col){
        if(!col||!col.id||shown.has(col.id))return;
        shown.add(col.id);
        const items=Array.isArray(col.items)?col.items:[];
        const row=qxRow("folder_open",col.name,toBn(items.length)+" টি আয়াত",function(){renderCollectionDetail(col.id,true);});
        const del=_mk("button","qx-btn ghost","মুছুন");del.type="button";
        del.onclick=function(e){e.stopPropagation();window.qxShowConfirm("এই ফোল্ডারটি মুছবেন? ভেতরের আয়াত-তালিকা মুছে যাবে।",function(){
          const current=_ls("studyCollections",[]).filter(function(item){return item.id!==col.id;});
          _set("studyCollections",current);renderQubaz();
        },null,{title:"ফোল্ডার মুছুন",okLabel:"মুছুন",danger:true});};
        row.appendChild(del);list.appendChild(row);
      });
      body.appendChild(list);
    },"qubaz");
  }

  // The queue is edited in place, so returning from "open ayah" resumes where the user left
  function startFlashcardSession(queue){
    queue=queue.slice();
    window.qxFlashcardSessionCards=queue;
    renderListPage("{{auto_stories}} রিভিশন", function(app){
      const showCard=function(){
        app.innerHTML="";
        const c=queue[0];
        if(!c){ const done=_mk("div","qx-empty"); done.innerHTML="<b>শেষ!</b><small>আজকের সব কার্ড রিভিশন হয়েছে</small>"; app.appendChild(done); return; }
        const box=_mk("div","ayah qx-sec-card qx-flash-card");
        const head=_mk("div","qx-flash-head");
        const open=_mk("button","qx-flash-open",ayahLabel(c.key)); open.type="button"; open.onclick=function(){ openAyah(c.key); };
        head.append(open, _mk("small","qx-muted",toBn(flashcardsAnswered+1)+"/"+toBn(flashcardsAnswered+queue.length)+" · বক্স "+toBn(c.box||0)));
        const ar=arabicLine("qx-flash-ar");
        const bn=_mk("div","qx-flash-bn"); bn.hidden=true;
        const reveal=_mk("button","qx-btn","অর্থ দেখাও"); reveal.type="button";
        const btns=_mk("div","qx-flash-answers"); btns.hidden=true;
        const hard=_mk("button","qx-btn ghost qx-flash-hard","ভুলেছি"); hard.type="button";
        const ok=_mk("button","qx-btn ghost qx-flash-ok","মনে ছিল"); ok.type="button";
        reveal.onclick=function(){ reveal.hidden=true; bn.hidden=false; btns.hidden=false; };
        const apply=function(correct){
          const all=_ls("flashcards",[]);
          const found=all.find(x=>x.key===c.key);
          if(found){
            if(correct){ found.box=Math.min(5, (found.box||0)+1); found.interval = [0,1,3,7,21,45][found.box]; }
            else { found.box=0; found.interval=0; }
            found.due = Date.now() + found.interval*24*60*60*1000;
            _set("flashcards", all);
          }
          queue.shift(); flashcardsAnswered++;
          // A forgotten card comes back once at the end of this session
          if(!correct && !c.retry) queue.push({key:c.key, box:0, retry:true});
          showCard();
        };
        hard.onclick=function(){ apply(false); };
        ok.onclick=function(){ apply(true); };
        btns.append(hard, ok);
        box.append(head, ar, bn, reveal, btns);
        app.appendChild(box);
        fillAyah(c.key, ar, bn);
      };
      showCard();
    }, "flashcard-session", function(){ return restoreMySpacePage(container?renderQubaz:renderFlashcards); });
  }

  function renderMySpaceUtilityPage(title, description, icon, actionLabel, action){
    renderListPage(title, function(app){
      const card = _mk("div", "ayah qx-sec-card");
      const row = _mk("div", "no");
      row.appendChild(_mk("span", "ms", icon));
      row.appendChild(_mk("b", "", title));
      card.appendChild(row);
      card.appendChild(_mk("p", "qx-muted", description));
      if(actionLabel && typeof action === "function"){
        const button = _mk("button", "qx-btn", actionLabel);
        button.type = "button";
        button.onclick = action;
        card.appendChild(button);
      }
      app.appendChild(card);
    });
  }

  function renderMySpaceProfilePage(){
    renderListPage("প্রোফাইল", function(app){
      const card = _mk("section", "qx-pf-card");
      const accountControls = _mk("div", "qx-profile-account-controls");
      if(window.QXCloudSync && typeof window.QXCloudSync.renderAccount === "function"){
        window.QXCloudSync.renderAccount(accountControls);
      }else{
        accountControls.appendChild(_mk("p", "qx-muted", "ক্লাউড সিঙ্ক মডিউল লোড হয়নি।"));
      }
      card.appendChild(accountControls);
      app.appendChild(card);

      app.appendChild(_mk("h4", "qx-gh", "ব্যাকআপ ও ডেটা"));
      const dataList = _mk("div", "qx-list qx-list-spaced");
      // Same two entries as the tracker settings sheet.
      const openBackup = function(type){
        return function(){
          if(typeof window.openGridPopup === "function") window.openGridPopup(type);
          else if(typeof showToast === "function") showToast("ব্যাকআপ ও পুনরুদ্ধার এখন খোলা যাচ্ছে না।");
        };
      };
      dataList.appendChild(qxRow("download", "লোকাল ব্যাকআপ", "JSON ফাইলে ব্যাকআপ ও রিস্টোর", openBackup("backup-local")));
      dataList.appendChild(qxRow("backup", "ক্লাউড সিঙ্ক", "গুগল অ্যাকাউন্ট দিয়ে ব্যাকআপ", openBackup("backup-cloud")));
      app.appendChild(dataList);
      // Last backup status: a light reminder after 30 days or when none exists.
      const lastBackup = typeof window.qxLastBackupInfo === "function" ? window.qxLastBackupInfo() : null;
      const backupStatus = !lastBackup ? "এখনো কোনো ব্যাকআপ নেওয়া হয়নি। "
        : lastBackup.days >= 30 ? "সর্বশেষ ব্যাকআপ " + lastBackup.date + " (" + lastBackup.days.toLocaleString("bn-BD") + " দিন আগে)। নতুন একটি ব্যাকআপ নিন। "
        : "সর্বশেষ ব্যাকআপ: " + lastBackup.date + "। ";
      app.appendChild(_mk("p", "qx-pf-hint", backupStatus + "বুকমার্ক, নোট ও পাঠের ইতিহাস এই ডিভাইসেই থাকে। ডিভাইস বদলানোর আগে একটি ব্যাকআপ নিন।"));

      app.appendChild(_mk("h4", "qx-gh", "অ্যাপ"));
      const aboutList = _mk("div", "qx-list qx-list-spaced");
      aboutList.appendChild(qxRow("info", "Quranix অ্যাপ", "ইনস্টল, পরিচিতি ও সহায়তা", function(){ setMode("appinfo"); }));
      app.appendChild(aboutList);
    }, "profile");
  }

  window.qxMySpaceOpen = function(type){
    switch(type){
      case "profile":
        renderMySpaceProfilePage();
        break;
      case "highlights":renderHighlights();break;
      case "notes":qubazTab="notes";renderQubaz();break;
      case "history":progressView="history";renderProgress();break;
      case "progress":progressView="progress";renderProgress();break;
      case "qubaz":renderQubaz();break;
      case "collections":qubazTab="folders";renderQubaz();break;
      case "flashcards":qubazTab="flashcards";renderQubaz();break;
      default: if(typeof renderMySpace==="function") renderMySpace(); break;
    }
  };

  // qxResumeLastAudio lives in quran.js; the old copy here replaced it with a broken one.
})();

/* [MY-SPACE-DETAIL] end */

// [APP-INFO] start
const QX_APPCARD_ICONS = {
  apk: "M6 3h8l4 4v14H6zM14 3v4h4M12 10v7M9 14l3 3 3-3",
  phone: "M7 3h10v18H7zM11 18h2",
  desktop: "M3 5h18v11H3zM9 20h6M12 16v4",
  pack: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  check: "M5 12.5l4.5 4.5L19 7.5",
  bolt: "M13 3L5 14h6l-1 7 8-11h-6z",
  download: "M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"
};
function qxAppCardIcon(name){
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + QX_APPCARD_ICONS[name] + '"/></svg>';
}
/* Drawn phone screens, so no image files are needed. */
function qxAppCardShots(){
  const shot = function(kind, label, body){
    return '<div class="qx-shot qx-shot-' + kind + '"><div class="qx-shot-screen">' + body + '</div><b>' + label + '</b></div>';
  };
  const box = mk("div", "qx-shots");
  box.setAttribute("aria-hidden", "true");
  box.innerHTML =
    shot("quran", "কুরআন ও মুসহাফ", '<div class="qx-shot-page"><i></i><i></i><i></i><i></i><i></i><i></i></div>') +
    shot("audio", "অডিও প্লেয়ার", '<div class="qx-shot-wave">' + "<i></i>".repeat(15) + '</div><span class="qx-shot-play"></span><span class="qx-shot-seek"></span>') +
    shot("offline", "অফলাইন ডাউনলোড", '<span class="qx-shot-ring">' + qxAppCardIcon("download") + '</span>');
  return box;
}
function qxAppInstallCard(){
  const cap = window.Capacitor;
  const native = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  const running = !!(window.isInApp && window.isInApp());
  const installed = running || !!(window.quranixIsInstalled && window.quranixIsInstalled());
  const card = mk("section", "qx-appcard");
  card.appendChild(mk("h2", "", "অফলাইনে পড়ুন"));
  card.appendChild(mk("p", "", "মোবাইল বা ডেস্কটপে Quranix ইনস্টল করে অফলাইনে ব্যবহার করুন।"));
  card.appendChild(qxAppCardShots());
  // Nothing to install or open while already running as the app.
  if(!running){
    const main = mk("button", "qx-appcard-main", installed ? "অ্যাপ খুলুন" : "ইনস্টল করুন");
    main.type = "button";
    main.onclick = function(){ if(window.quranixInstall) window.quranixInstall(); };
    card.appendChild(main);
  }
  card.appendChild(mk("h3", "qx-appcard-label", "ডাউনলোড:"));
  const chips = mk("div", "qx-appcard-chips");
  const add = function(el, label, icon){
    el.innerHTML = qxAppCardIcon(icon);
    el.appendChild(mk("span", "", label));
    chips.appendChild(el);
  };
  const chip = function(label, icon, type){
    const b = mk("button", "");
    b.type = "button";
    b.onclick = function(){ if(typeof window.openGridPopup === "function") window.openGridPopup(type); };
    add(b, label, icon);
  };
  if(!native){
    const apk = mk("a", "");
    apk.href = "https://github.com/quranix/quranix.github.io/releases/latest";
    apk.target = "_blank";
    apk.rel = "noopener";
    add(apk, "Android APK", "apk");
    chip("iOS / PWA", "phone", "pwa");
    chip("Desktop App", "desktop", "pwa");
  }
  chip("অফলাইন প্যাক", "pack", "downloads");
  card.appendChild(chips);

  const status = mk("div", "qx-appcard-status");
  const flags = mk("div", "qx-appcard-flags");
  const flag = function(icon, label){
    const el = mk("span", "");
    el.innerHTML = qxAppCardIcon(icon);
    el.appendChild(document.createTextNode(label));
    flags.appendChild(el);
  };
  if(installed) flag("check", "এই ডিভাইসে ইনস্টলড");
  if(native || (navigator.serviceWorker && navigator.serviceWorker.controller)) flag("bolt", "অফলাইন সক্রিয়");
  status.appendChild(flags);
  const version = mk("span", "qx-appcard-version");
  version.onclick = function(){ if(window.qxTapVersion) window.qxTapVersion(); };
  status.appendChild(version);
  const early = window.qxEarlyVersion ? window.qxEarlyVersion() : Promise.resolve("");
  early.then(function(v){
    if(v){ version.textContent = "v" + v + " · পরীক্ষা"; return; }
    return fetch("./update.json").then(function(r){ return r.json(); }).then(function(d){
      if(d.app_version) version.textContent = "v" + d.app_version;
    });
  }).catch(function(){}); // The version line is optional.
  card.appendChild(status);
  return card;
}
function renderAppInfo(){
  showOther("Quranix অ্যাপ");
  app.appendChild(qxAppInstallCard());
  // Update card (APK) and Developer card
  const update = mk("div", "qx-app-update qx-appinfo-update");
  app.appendChild(update);
  if(window.qxRenderAppUpdate) window.qxRenderAppUpdate(update);
  app.appendChild(mk("h4", "qx-gh", "তথ্য ও সহায়তা"));
  const list = mk("div", "qx-list qx-appinfo-list");
  const popup = function(type){
    return function(){ if(typeof window.openGridPopup === "function") window.openGridPopup(type); };
  };
  list.appendChild(qxRow("info", "Quranix সম্পর্কে", "অ্যাপের পরিচিতি", popup("about")));
  list.appendChild(qxRow("menu_book", "উৎস ও তথ্যসূত্র", "কুরআন, অনুবাদ ও হাদিসের উৎস", function(){ openSettingsModal("sources"); }));
  list.appendChild(qxRow("flag", "সমস্যা জানান", "সমস্যার ফাইল নামান", async function(ev){
    if(!window.qxErrorLog) return;
    if(!window.qxErrorLog.count()){ showToast("কোনো ত্রুটি রেকর্ড হয়নি"); return; }
    const row = ev.currentTarget;
    if(row.getAttribute("aria-busy") === "true") return;
    row.setAttribute("aria-busy", "true"); row.disabled = true; row.style.opacity = ".5";
    try {
      const res = await window.qxErrorLog.export();
      if(res === "saved") showToast("লগ Downloads ফোল্ডারে সংরক্ষিত");
      else if(res === "downloaded") showToast("লগ ফাইল ডাউনলোড হয়েছে");
    } finally { row.removeAttribute("aria-busy"); row.disabled = false; row.style.opacity = ""; }
  }));
  list.appendChild(qxRow("privacy_tip", "গোপনীয়তা নীতি", "আপনার ডেটা কীভাবে থাকে", function(){ openSettingsModal("privacy"); }));
  list.appendChild(mk("p", "qx-pf-hint", "Quranix সম্পূর্ণ ফ্রি ও ওপেন সোর্স (GPL-3.0)।"));
  app.appendChild(list);
}
// [APP-INFO] end
