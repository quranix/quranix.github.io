// [PAGE: My Space] start
function renderMySpace(){
  if (!window.qxRestoringBack && window.qxMySpaceResetNavigation) window.qxMySpaceResetNavigation();
  showOther("লাইব্রেরি");
  function _ls(k, def){ try{ const v=JSON.parse(localStorage.getItem(k)); return v!=null?v:def; }catch(e){ return def; } }
  const highlightsCount = (function(){ try{ const h=_ls("highlights",{}); return Object.keys(h).length; }catch(e){ return 0; } })();
  const notesCount = (function(){ try{ const n=_ls("notes",{}); return Object.keys(n).length; }catch(e){ return 0; } })();
  const historyCount = (function(){ try{ const rh=_ls("readingHistory",[]); return Array.isArray(rh)?rh.length:0; }catch(e){ return 0; } })();
  const savedCount = (function(){ try{ return (typeof saved !== "undefined" && saved && Array.isArray(saved.items)) ? saved.items.length : 0; }catch(e){ return 0; } })();
  const groups = [
    {
      title: "আমার সংরক্ষণ",
      items: [
        { id:"saved", icon:"bookmark", title:"বুকমার্ক ও সংরক্ষিত", sub: savedCount? (toBn(savedCount)+" টি সংরক্ষিত আইটেম") : "বুকমার্ক, ফেভারিট ও সংরক্ষিত আইটেম", action:function(){ setMode("saved"); } },
        { id:"highlights", icon:"palette", title:"হাইলাইট", sub: highlightsCount? (toBn(highlightsCount)+" টি আয়াত হাইলাইট করা") : "রঙিন মার্ক করা আয়াত", action:function(){ if(window.qxMySpaceOpen) window.qxMySpaceOpen("highlights"); else setMode("saved"); } },
        { id:"notes", icon:"edit_note", title:"নোট", sub: notesCount? (toBn(notesCount)+" টি নোট") : "আয়াতে যোগ করা ব্যক্তিগত নোট", action:function(){ if(window.qxMySpaceOpen) window.qxMySpaceOpen("notes"); else setMode("saved"); } },
        { id:"collections", icon:"collections_bookmark", title:"স্টাডি কালেকশন", sub:"বিষয়ভিত্তিক সংগ্রহ", action:function(){ if(window.qxMySpaceOpen) window.qxMySpaceOpen("collections"); } }
      ]
    },
    {
      title: "পাঠ ও কার্যক্রম",
      items: [
        { id:"history", icon:"history", title:"পাঠের ইতিহাস", sub: historyCount? (toBn(historyCount)+" টি সাম্প্রতিক পাঠ") : "সাম্প্রতিক পাঠের তালিকা", action:function(){ if(window.qxMySpaceOpen) window.qxMySpaceOpen("history"); } },
        { id:"progress", icon:"query_stats", title:"পাঠের অগ্রগতি", sub:"পড়ার অগ্রগতি ও পরিসংখ্যান", action:function(){ if(window.qxMySpaceOpen) window.qxMySpaceOpen("progress"); } }
      ]
    },
    {
      title: "অধ্যয়ন ও আমল",
      items: [
        { id:"flashcards", icon:"style", title:"ফ্ল্যাশকার্ড ও রিভিশন", sub:"শব্দার্থ ও হিফজ পুনরালোচনা", action:function(){ if(window.qxMySpaceOpen) window.qxMySpaceOpen("flashcards"); } },
        { id:"tracker", icon:"bar_chart", title:"আমল ট্র্যাকার", sub:"প্রতিদিনের অগ্রগতি ও হিসাব", action:function(){ setMode("tracker"); } },
        { id:"khatam", icon:"calendar_month", title:"খতম প্ল্যান", sub:"কুরআন পড়ার পরিকল্পনা", action:function(){ if(typeof window.renderKhatamPopup === "function") window.renderKhatamPopup(); } }
      ]
    }
  ];

  const draw = function(){
    app.innerHTML = "";
    const editGroups = groups.map(function(group){
      return {
        title: group.title,
        items: group.items.map(function(item){
          return { id:item.id, title:item.title, icon:item.icon };
        })
      };
    });
    const tools = qxPageTools("myspace", editGroups, draw);
    app.appendChild(tools);

    const viewClass = "qx-list qx-list-spaced qx-vw-" + qxPageView("myspace");
    groups.forEach(function(group){
      const arranged = qxPageArrange("myspace", group.items.map(function(item){
        return { id:item.id, item:item };
      })).visible;
      if(!arranged.length) return;
      const section = mk("section", "qx-more-group");
      section.appendChild(mk("h2", "qx-more-tools-divider", group.title));
      const list = mk("div", viewClass);
      arranged.forEach(function(entry){
        const item = entry.item;
        list.appendChild(qxRow(item.icon, item.title, item.sub, item.action));
      });
      section.appendChild(list);
      app.appendChild(section);
    });
  };
  draw();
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

  function renderHighlights(){
    renderListPage("হাইলাইট", function(app){
      const data=_ls("highlights",{});
      const keys=Object.keys(data);
      if(!keys.length){
        const empty=_mk("div","qx-empty"); empty.innerHTML="<b>কোনো হাইলাইট নেই</b><small>আয়াতে লং-প্রেস করে রঙ যোগ করুন</small>";
        app.appendChild(empty); return;
      }
      const list=_mk("div","qx-highlight-list");
      keys.sort().forEach(k=>{
        const v=data[k];
        const color = typeof v==="object" && v.color ? v.color : "#FFEB3B";
        const card=_mk("section","qx-highlight-entry");
        card.style.borderLeftColor=color;
        const row = typeof qxRow==="function" ? qxRow("palette", k, "রং: "+color, function(){ openAyah(k); }) : _mk("button","qx-row", k);
        row.type="button";
        row.classList.add("qx-highlight-open");
        const delBtn=_mk("button","qx-btn ghost qx-highlight-delete","মুছুন"); delBtn.type="button";
        delBtn.onclick=function(){ delete data[k]; _set("highlights", data); renderHighlights(); if(typeof showToast==="function") showToast("হাইলাইট মুছা হয়েছে"); };
        card.append(row,delBtn);
        list.appendChild(card);
      });
      app.appendChild(list);
    }, "highlights");
  }

  function renderNotes(){
    renderListPage("{{edit_note}} নোট", function(app){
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
    }, "notes");
  }

  function renderHistory(){
    renderListPage("{{history}} পাঠের ইতিহাস", function(app){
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
      clearBtn.onclick=function(){ window.qxShowConfirm("পড়ার ইতিহাস মুছবেন?",function(){ _set("readingHistory", []); renderHistory(); },null,{title:"ইতিহাস মুছুন",okLabel:"মুছুন",danger:true}); };
      app.appendChild(list); app.appendChild(clearBtn);
    }, "history");
  }

  function renderProgress(){
    renderListPage("{{query_stats}} অগ্রগতি", function(app){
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

  function renderCollectionDetail(colId){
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
    }, "collection:" + colId, function(){ return restoreMySpacePage(renderCollections); });
  }

  function renderFlashcards(){
    window.qxFlashcardSessionCards=null;
    renderListPage("{{style}} ফ্ল্যাশকার্ড", function(app){
      const cards=_ls("flashcards",[]);
      const due = cards.filter(c=> !c.due || c.due <= Date.now());
      const card=_mk("div","ayah qx-sec-card");
      const summary=_mk("div","qx-flash-summary");
      summary.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px";
      summary.appendChild(_mk("b","", "মোট কার্ড: "+cards.length));
      summary.appendChild(_mk("span","", "আজ রিভিশন: "+due.length));
      card.appendChild(summary);
      const explain=_mk("small","qx-muted","সূরা ও আয়াত নম্বর লিখে কার্ড যোগ করুন। রিভিশনের ব্যবধান বক্স অনুযায়ী বাড়বে।");
      card.appendChild(explain);
      const startBtn=_mk("button","qx-btn","আজকের রিভিশন শুরু"); startBtn.type="button";
      startBtn.onclick=function(){ if(!due.length){ showToast("আজ রিভিশনের জন্য কোনো কার্ড নেই"); return; } startFlashcardSession(due); };
      card.appendChild(startBtn);
      const addRow=_mk("div","qx-flash-add"); const inp=_mk("input","qx-input"); inp.inputMode="numeric"; inp.placeholder="সূরা:আয়াত (যেমন ১১২:১)";
      const addB=_mk("button","qx-btn","যোগ"); addB.type="button";
      addB.onclick=function(){
        const k=inp.value.trim().replace(/[০-৯]/g,d=>String("০১২৩৪৫৬৭৮৯".indexOf(d)));
        if(!/^\d{1,3}:\d{1,3}$/.test(k)){ showToast("সূরা:আয়াত ফরম্যাটে লিখুন, যেমন ১১২:১"); return; }
        if(cards.some(c=>c.key===k)){ showToast("এই আয়াতের কার্ড আগে থেকেই আছে"); return; }
        cards.push({key:k, box:0, due:Date.now(), interval:0}); _set("flashcards", cards); renderFlashcards();
      };
      addRow.appendChild(inp); addRow.appendChild(addB); card.appendChild(addRow);
      app.appendChild(card);
      const list=_mk("div","qx-list qx-list-spaced");
      cards.slice(0,100).forEach(c=>{
        const row = typeof qxRow==="function" ? qxRow("auto_stories", c.key, "বক্স "+c.box+" · "+(c.due? "পরবর্তী রিভিশন: "+new Date(c.due).toLocaleDateString("bn-BD"):""), function(){ openAyah(c.key); }) : _mk("div","qx-row", c.key);
        const rm=_mk("button","qx-btn ghost","মুছুন"); rm.type="button"; rm.onclick=function(e){ e.stopPropagation(); const idx=cards.findIndex(x=>x.key===c.key); if(idx>=0){ cards.splice(idx,1); _set("flashcards", cards); renderFlashcards(); } };
        row.appendChild(rm); list.appendChild(row);
      });
      app.appendChild(list);
    }, "flashcards");
  }

  function startFlashcardSession(sessionCards){
    window.qxFlashcardSessionCards=sessionCards;
    renderListPage("{{auto_stories}} রিভিশন", function(app){
      let idx=0;
      const showCard=function(){
        if(idx>=sessionCards.length){ app.innerHTML=""; const done=_mk("div","qx-empty"); done.innerHTML="<b>শেষ!</b><small>আজকের সব কার্ড রিভিশন হয়েছে</small>"; app.appendChild(done); return; }
        const c=sessionCards[idx];
        app.innerHTML="";
        const box=_mk("div","ayah qx-sec-card");
        box.appendChild(_mk("b","",c.key));
        box.appendChild(_mk("div","qx-muted","Box "+c.box+" · এই আয়াত মনে আছে?"));
        const openBtn=_mk("button","qx-btn ghost","আয়াত খুলুন"); openBtn.type="button"; openBtn.onclick=function(){ openAyah(c.key); };
        const btns=_mk("div","qx-flex");
        const hard=_mk("button","qx-btn danger","ভুলে গেছি"); hard.type="button";
        const ok=_mk("button","qx-btn","মনে আছে"); ok.type="button";
        const apply=function(correct){
          const all=_ls("flashcards",[]);
          const found=all.find(x=>x.key===c.key);
          if(found){
            if(correct){ found.box=Math.min(5, (found.box||0)+1); found.interval = found.box===0?0: found.box===1?1: found.box===2?3: found.box===3?7: found.box===4?21:45; }
            else { found.box=0; found.interval=0; }
            found.due = Date.now() + found.interval*24*60*60*1000;
            _set("flashcards", all);
          }
          idx++; showCard();
        };
        hard.onclick=function(){ apply(false); };
        ok.onclick=function(){ apply(true); };
        btns.appendChild(hard); btns.appendChild(ok);
        box.appendChild(openBtn); box.appendChild(btns);
        app.appendChild(box);
      };
      showCard();
    }, "flashcard-session", function(){ return restoreMySpacePage(renderFlashcards); });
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
        accountControls.appendChild(_mk("p", "qx-muted", "Cloud Sync মডিউল লোড হয়নি।"));
      }
      card.appendChild(accountControls);
      app.appendChild(card);

      app.appendChild(_mk("h4", "qx-gh", "ব্যাকআপ ও ডেটা"));
      const dataList = _mk("div", "qx-list qx-list-spaced");
      dataList.appendChild(qxRow("backup", "Backup & Restore", "লোকাল ব্যাকআপ তৈরি করুন অথবা আগের ডেটা ফিরিয়ে আনুন", function(){
        if(typeof window.openGridPopup === "function") window.openGridPopup("backup");
        else if(typeof showToast === "function") showToast("Backup & Restore এখন খোলা যাচ্ছে না।");
      }));
      app.appendChild(dataList);
      // Last backup status: a light reminder after 30 days or when none exists.
      const lastBackup = typeof window.qxLastBackupInfo === "function" ? window.qxLastBackupInfo() : null;
      const backupStatus = !lastBackup ? "এখনো কোনো ব্যাকআপ নেওয়া হয়নি। "
        : lastBackup.days >= 30 ? "সর্বশেষ ব্যাকআপ " + lastBackup.date + " (" + lastBackup.days.toLocaleString("bn-BD") + " দিন আগে)। নতুন একটি Backup রাখুন। "
        : "সর্বশেষ ব্যাকআপ: " + lastBackup.date + "। ";
      app.appendChild(_mk("p", "qx-pf-hint", backupStatus + "বুকমার্ক, নোট ও পাঠের ইতিহাস এই ডিভাইসেই থাকে। ডিভাইস বদলানোর আগে একটি Backup রাখুন।"));

      app.appendChild(_mk("h4", "qx-gh", "অ্যাপ"));
      const aboutList = _mk("div", "qx-list qx-list-spaced");
      aboutList.appendChild(qxRow("info", "Quranix সম্পর্কে", "অ্যাপের পরিচিতি ও তথ্যসূত্র", function(){
        if(typeof window.openGridPopup === "function") window.openGridPopup("about");
      }));
      app.appendChild(aboutList);
    }, "profile");
  }

  window.qxMySpaceOpen = function(type){
    switch(type){
      case "profile":
        renderMySpaceProfilePage();
        break;
      case "highlights": renderHighlights(); break;
      case "notes": renderNotes(); break;
      case "history": renderHistory(); break;
      case "progress": renderProgress(); break;
      case "collections": renderCollections(); break;
      case "flashcards": renderFlashcards(); break;
      default: if(typeof renderMySpace==="function") renderMySpace(); break;
    }
  };

  // qxResumeLastAudio lives in quran.js; the old copy here replaced it with a broken one.
})();

/* [MY-SPACE-DETAIL] end */






