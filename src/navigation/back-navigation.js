/* Navigation history and Back behavior. */
function qxCapturePageState(){
  const page={mode:mode,tab:typeof tab!=="undefined"?tab:"all",scrollY:window.scrollY||0};
  if(mode==="more" && typeof window.qxMySpaceGetNavigationState==="function") page.page=Object.assign({type:"myspace"},window.qxMySpaceGetNavigationState());
  else if(mode==="saved" && typeof window.qxSavedGetNavigationState==="function") page.page=Object.assign({type:"saved"},window.qxSavedGetNavigationState());
  if(window.qxNamazChapter) page.prayerChapter=window.qxNamazChapter;
  if(typeof prayerSubTab!=="undefined") page.prayerSubTab=prayerSubTab;
  if(mode==="settings") page.settingsSub=window.qxSettingsSub||null;
  if(mode==="hadith") page.page={type:"hadith",view:window.qxHadithView||"main",ctx:window.qxHadithCtx||{}};
  if(mode==="library" && window.qxLibraryViewState) page.page={type:"library",view:window.qxLibraryViewState};
  // [RAMZAN-30-ASOR-NAV-STATE] start
  if(mode==="ramzan30" && typeof window.qxRamzan30GetNavigationState==="function") page.page={type:"ramzan30",view:window.qxRamzan30GetNavigationState()};
  // [RAMZAN-30-ASOR-NAV-STATE] end
  if(mode==="quran"){
    if(window.qxFullAudioPageOpen && typeof window.qxGetFullAudioPageState==="function") page.page=Object.assign({type:"full-audio"},window.qxGetFullAudioPageState());
    else if(window.qxTopicOpen) page.page={type:"topic",bn:window.qxTopicOpen.bn};
    else if(window.qxDict150CurrentDetail) page.page={type:"dict150",rank:Number(window.qxDict150CurrentDetail)};
  }
  if(typeof reading!=="undefined" && reading) page.reading={t:reading.t||reading.type||null,n:Number(reading.n||reading.number||reading.id)||0,y:Number(reading.y)||0,ayah:Number(reading.ayah)||null};
  return page;
}
function qxRestorePageState(page){
  if(!page || typeof page!=="object") return false;
  const previous=window.qxRestoringBack;
  window.qxRestoringBack=true;
  if(window.qxNav) window.qxNav.subBack=null;
  let pending=null;
  try{
    if(page.mode==="quran"){
      window.qxTopicOpen=null;
      window.qxFullAudioPageOpen=false;
      mode="quran";
      if(typeof tab!=="undefined") tab=page.tab||"all";
      if(typeof renderTabs==="function") renderTabs();
      _origSetMode("quran");
      const qPage=page.page;
      if(qPage && qPage.type==="full-audio" && typeof window.qxRestoreFullAudioPageState==="function"){
        pending=window.qxRestoreFullAudioPageState(qPage);
      }else if(qPage && qPage.type==="topic" && typeof QX_TOPICS!=="undefined"){
        const topic=QX_TOPICS.find(function(item){return item.bn===qPage.bn;})||null;
        if(topic){
          window.qxTopicOpen=topic;
          if(!page.reading && typeof renderTopicDetail==="function") renderTopicDetail(topic);
        }
      }else if(qPage && qPage.type==="dict150"){
        if(page.reading) window.qxDict150CurrentDetail=qPage.rank;
        else if(typeof window.qxRestoreDict150Detail==="function") window.qxRestoreDict150Detail(qPage.rank);
      }
      if(page.reading && page.reading.n){
        if(page.reading.t==="s" && typeof openSurah==="function") pending=openSurah(page.reading.n,page.reading.y,page.reading.ayah||0);
        else if(page.reading.t==="j" && typeof openJuz==="function") pending=openJuz(page.reading.n,page.reading.y);
        else if(page.reading.t==="m" && typeof window.qxShowMushafPage==="function") pending=window.qxShowMushafPage(page.reading.n);
      }
    }else if(page.mode==="more"){
      _origSetMode("more");
      if(page.page && page.page.type==="myspace" && typeof window.qxMySpaceRestore==="function") window.qxMySpaceRestore(page.page);
    }else if(page.mode==="saved"){
      _origSetMode("saved");
      if(page.page && typeof window.qxSavedRestore==="function") window.qxSavedRestore(page.page);
    }else if(page.mode==="hadith"){
      _origSetMode("hadith");
      const h=page.page;
      if(h && h.type==="hadith"){
        const c=h.ctx||{};
        if(h.view==="list" && typeof window.renderHadithList==="function") window.renderHadithList(c.pkgKey,c.pkgName);
        else if(h.view==="sub" && c.kind==="localBooks" && typeof window.renderLocalHadithBooks==="function") window.renderLocalHadithBooks();
        else if(h.view==="sub" && c.kind==="offlineCollection" && c.collectionId && typeof window.openOfflineHadithCollection==="function"){
          const collection=(window.quranixHadithCollections||[]).find(function(item){return item.id===c.collectionId;});
          if(collection) pending=window.openOfflineHadithCollection(collection); else history.back();
        }
        else if(h.view==="book" && c.bookId && typeof window.openLocalHadithBook==="function") pending=window.openLocalHadithBook(c.bookId);
        else if(h.view==="chapter" && c.bookId && c.chapterId && typeof window.openLocalHadithChapter==="function") pending=window.openLocalHadithChapter(c.bookId,c.chapterId);
      }
    }else if(page.mode==="library"){
      const libraryPage=page.page;
      _origSetMode("library");
      if(libraryPage && libraryPage.type==="library"){
        const v=libraryPage.view||{};
        if(v.type==="stats" && typeof window.qxLibraryShowStats==="function") window.qxLibraryShowStats();
        else if(v.type==="reader" && v.id && typeof window.qxOpenLibraryFile==="function") pending=window.qxOpenLibraryFile(v.id,!!v.external);
        else if(v.type==="ephemeral") history.back();
      }
    }else if(page.mode==="ramzan30"){
      _origSetMode("ramzan30");
      if(page.page && page.page.type==="ramzan30" && typeof window.qxRamzan30Restore==="function") window.qxRamzan30Restore(page.page.view);
    }else{
      if(page.mode==="prayer"){
        window.qxNamazChapter=page.prayerChapter||null;
        if(typeof prayerSubTab!=="undefined") prayerSubTab=page.prayerSubTab||"learn";
      }
      if(page.mode==="settings") window.qxSettingsSub=page.settingsSub||null;
      _origSetMode(page.mode||"quran");
    }
  }catch(error){ console.warn("[Quranix Back] Page restore failed",error); }
  finally{ window.qxRestoringBack=previous||false; }
  Promise.resolve(pending).finally(function(){
    requestAnimationFrame(function(){
      window.scrollTo(0,Math.max(0,Number(page.scrollY)||0));
      if(window.qxNav) window.qxNav.commitCurrentPageState();
    });
  });
  return true;
}

function handleBackNavigation(){
  if(document.querySelector(".qx-dm-page.is-open")){
    if(typeof window.qxDownloadsBack==="function") return window.qxDownloadsBack(false);
  }
  if(qxNav.closeTopOverlay()) return true;
  if(typeof qxNav.subBack==="function"){
    const stepBack=qxNav.subBack;
    qxNav.subBack=null;
    try{if(stepBack()!==false)return true;}catch(e){}
  }
  if(window.qxFullAudioPageOpen){
    window.qxFullAudioPageOpen=false; renderHome();
    const state=typeof window.qxGetFullSurahAudioState==="function"?window.qxGetFullSurahAudioState():null;
    if(state && state.number && typeof window.qxShowSharedAudioFloat==="function") window.qxShowSharedAudioFloat("full");
    return true;
  }
  if(document.querySelector(".qx-dict-detail")){ renderHome(); return true; }
  if(reading){
    saveScroll(); reading=null;
    const previous=window.qxRestoringBack;
    window.qxRestoringBack=true;
    try{
      if(window.qxTopicOpen) renderTopicDetail(window.qxTopicOpen);
      else if(window.qxDict150CurrentDetail && typeof window.qxRestoreDict150Detail==="function") window.qxRestoreDict150Detail(window.qxDict150CurrentDetail);
      else renderHome();
    }finally{window.qxRestoringBack=previous||false;}
    return true;
  }
  if(window.qxTopicOpen){ window.qxTopicOpen=null; renderHome(); return true; }
  if(window.qxNamazChapter){
    window.qxNamazChapter=null;
    if(typeof renderPrayerLearnView==="function") renderPrayerLearnView();
    return true;
  }
  if(mode==="ramzan30" && typeof window.qxRamzan30Back==="function") return window.qxRamzan30Back();
  if(mode==="hadith" && typeof window.qxHadithBack==="function" && window.qxHadithBack()) return true;
  if(mode==="more" && typeof window.qxMySpaceGetNavigationState==="function"){
    const state=window.qxMySpaceGetNavigationState();
    if(state && state.view && state.view!=="hub" && typeof window.qxMySpaceRestore==="function"){
      window.qxMySpaceRestore({view:"hub"}); return true;
    }
  }
  if(mode==="saved" && typeof window.qxSavedBack==="function" && window.qxSavedBack()) return true;
  if(mode==="appinfo"){
    if(window.qxAppInfoFrom) qxRestorePageState(window.qxAppInfoFrom);
    else _origSetMode("more");
    qxNav.commitCurrentPageState(); return true;
  }
  if(mode==="donate"){
    if(window.qxDonateFrom) qxRestorePageState(window.qxDonateFrom);
    else _origSetMode("more");
    qxNav.commitCurrentPageState(); return true;
  }
  // Settings returns to the page it was opened from.
  if(mode==="settings"){
    if(window.qxSettingsSub && !window.qxSettingsDirect){ window.qxSettingsSub=null; _origSetMode("settings"); }
    else if(window.qxSettingsFrom) qxRestorePageState(window.qxSettingsFrom);
    else _origSetMode("more");
    qxNav.commitCurrentPageState(); return true;
  }
  if(mode!=="quran" && mode!=="home"){
    _origSetMode("quran"); qxNav.commitCurrentPageState(); return true;
  }
  if(mode==="quran" && tab!=="all"){
    tab="all"; renderTabs(); renderHome(); window.scrollTo(0,0); qxNav.commitCurrentPageState(); return true;
  }
  return false;
}

let readerPushed=false;
let backPending=false;
let qxExitBackAt=0;
const QX_EXIT_CONFIRM_MS=2000;
var qxNav={
  overlaySelector:".modal-overlay, .ac-ov, .sheet-ov, .qx-custom-copy-overlay, #gridPopupOverlay.open, .hijri-info-overlay.open, .qx-mushaf-overlay, .ix-ov",
  extraSelector:".qx-doc-overlay, .qx-picker-overlay, .qx-lib-col-modal-overlay, .ww-sheet",
  ovPushed:0,stale:0,ignore:0,modePushed:false,moreChildPushed:false,moreScrollY:0,
  subBack:null,subPagePushed:false,subPageDepth:0,
  syncFlags:function(state){
    state=state||history.state||{};
    const depth=Number(state.qxDepth)||0;
    this.modePushed=depth>0;
    this.moreChildPushed=state.qx==="more-child";
    this.subPagePushed=state.qx==="subpage";
    this.subPageDepth=this.subPagePushed?1:0;
    this.ovPushed=state.qx==="overlay"?1:0;
    readerPushed=state.qx==="reader";
  },
  capturePage:qxCapturePageState,
  commitCurrentPageState:function(){
    try{
      const state=Object.assign({},history.state||{});
      state.qxApp=true;
      if(!Number.isFinite(Number(state.qxDepth))) state.qxDepth=0;
      state.qxPage=this.capturePage();
      history.replaceState(state,"");
      this.syncFlags(state);
      return true;
    }catch(e){return false;}
  },
  pushEntry:function(kind){
    this.commitCurrentPageState();
    try{
      const current=history.state||{};
      const state={qxApp:true,qx:kind,qxDepth:(Number(current.qxDepth)||0)+1,qxPage:this.capturePage()};
      // The scroll lock reads 0 here, so the browser must not restore the page below an overlay.
      if(kind==="overlay") history.scrollRestoration="manual";
      history.pushState(state,"");
      if(kind==="overlay") history.scrollRestoration="auto";
      this.syncFlags(state);
      backPending=false;
      return true;
    }catch(e){return false;}
  },
  hasBackEntry:function(){
    const state=history.state;
    return !!(state && state.qxApp && Number(state.qxDepth)>0);
  },
  pushSubPage:function(back,key){
    this.subBack=typeof back==="function"?back:null;
    const ok=this.pushEntry("subpage");
    if(ok){this.subPagePushed=true;this.subPageDepth=1;}
    return ok;
  },
  restoreSubPage:function(back){this.subBack=typeof back==="function"?back:null;return true;},
  pushMode:function(){const ok=this.pushEntry("mode");this.modePushed=ok||this.modePushed;return ok;},
  overlays:function(){return document.querySelectorAll(this.overlaySelector+", "+this.extraSelector);},
  restoreMoreScroll:function(){const y=this.moreScrollY||0;requestAnimationFrame(function(){window.scrollTo(0,y);});},
  closeTopOverlay:function(){
    const list=this.overlays(); if(!list.length) return false;
    const el=list[list.length-1];
    if(el.id==="gridPopupOverlay" || el.classList.contains("hijri-info-overlay")) el.classList.remove("open");
    else if(el.classList.contains("qx-mushaf-overlay") && typeof window.qxCloseMushaf==="function") window.qxCloseMushaf();
    else if(typeof el.qxRequestClose==="function"){el.qxRequestClose();setTimeout(function(){qxNav.syncOverlays();},0);}
    else if(el.classList.contains("qx-picker-overlay")){
      el.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true}));
      setTimeout(function(){if(el.isConnected)el.remove();},300);
    }else el.remove();
    return true;
  },
  popTo:function(n){
    if(n<=0)return;
    this.ignore++;
    try{history.go(-n);}catch(e){this.ignore--;}
  },
  syncOverlays:function(){
    const count=this.overlays().length;
    while(this.ovPushed<count){const had=this.ovPushed;if(!this.pushEntry("overlay"))break;this.ovPushed=had+1;}
    if(this.ovPushed>count){
      const diff=this.ovPushed-count;this.ovPushed=count;
      if(history.state && history.state.qx==="overlay")this.popTo(diff);
      else this.stale+=diff;
    }
  },
  goBack:function(){return qxHandleBackAction(false);},
  swipeBack:function(){return qxHandleBackAction(false);}
};
function qxHandleBackAction(fromPopstate){
  if(backPending && !fromPopstate) return true;
  if(document.querySelector(".qx-dm-page.is-open")){
    if(qxNav.overlays().length){
      qxNav.syncOverlays();
      if(qxNav.hasBackEntry()){backPending=true;history.back();return true;}
      qxNav.closeTopOverlay();return true;
    }
    if(history.state && history.state.qxDm){history.back();return true;}
    if(typeof window.qxDownloadsBack==="function")return window.qxDownloadsBack(false);
  }
  if(qxNav.overlays().length){
    if(qxNav.hasBackEntry()){backPending=true;history.back();}
    else qxNav.closeTopOverlay();
    return true;
  }
  if(fromPopstate) return handleBackNavigation();
  if(qxNav.hasBackEntry()){backPending=true;history.back();return true;}
  return handleBackNavigation();
}
function qxResetExitPrompt(){qxExitBackAt=0;}
function qxConfirmAppExit(CapApp){
  const now=Date.now();
  if(qxExitBackAt && now-qxExitBackAt<=QX_EXIT_CONFIRM_MS){
    qxExitBackAt=0;
    const app=CapApp||(window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.App);
    if(app&&typeof app.exitApp==="function"){app.exitApp();return;}
    const standalone=(window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches)||window.navigator.standalone===true;
    if(standalone){history.back();return;}
    if(typeof showToast==="function")showToast("ব্রাউজার ট্যাবটি নিজে বন্ধ করতে হবে");
    return;
  }
  qxExitBackAt=now;
  if(typeof showToast==="function")showToast("আবার ব্যাক চাপলে অ্যাপ বন্ধ হবে");
  try{history.pushState({qxApp:true,qx:"home-guard",qxDepth:0,qxPage:qxNav.capturePage()},"");}catch(e){}
}
new MutationObserver(function(){qxNav.syncOverlays();})
  .observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
window.addEventListener("popstate",function(event){
  backPending=false;
  if(qxNav.ignore>0){
    qxNav.ignore--;
    qxNav.syncFlags(event.state);
    if(document.querySelector(".qx-dm-page.is-open")) window.__qxSkipDownloadPopstate=true;
    return;
  }
  if(document.querySelector(".qx-dm-page.is-open")){
    if(qxNav.overlays().length){
      const tracked=qxNav.ovPushed>0;
      if(tracked) qxNav.ovPushed--;
      qxNav.closeTopOverlay();
      qxNav.syncFlags(event.state);
      if(!tracked && !(history.state && history.state.qxDm)){
        try{history.pushState({qxDm:true},"");}catch(error){}
      }
      window.__qxSkipDownloadPopstate=true;
    }
    return;
  }
  if(qxNav.ovPushed>0){qxNav.ovPushed--;qxNav.closeTopOverlay();qxNav.syncFlags(event.state);return;}
  qxNav.syncFlags(event.state);
  if(event.state && event.state.qxApp && event.state.qxPage){
    // Back from an "Open with" reader returns to the file manager.
    const view=window.qxLibraryViewState;
    const leaveExternal=!!(view&&view.external&&document.querySelector("#app .qx-lib-reader"));
    qxRestorePageState(event.state.qxPage);
    if(leaveExternal&&typeof window.qxLeaveToFileManager==="function")window.qxLeaveToFileManager();
    qxResetExitPrompt();
    return;
  }
  if(!handleBackNavigation())qxConfirmAppExit();
  else qxResetExitPrompt();
});
const _origSetMode=setMode;
setMode=function(m){
  if(m===mode){
    if(m==="quran" && window.qxFullAudioPageOpen) window.qxFullAudioPageOpen=false;
    const result=_origSetMode(m);qxNav.commitCurrentPageState();return result;
  }
  // The app page's Back returns to wherever it was opened from.
  if(m==="appinfo" && !window.qxRestoringBack) window.qxAppInfoFrom=qxCapturePageState();
  // The support page's Back returns to its actual entry point too.
  if(m==="donate" && !window.qxRestoringBack) window.qxDonateFrom=qxCapturePageState();
  qxNav.pushMode();
  qxNav.subBack=null;
  if(m!=="quran") window.qxFullAudioPageOpen=false;
  const result=_origSetMode(m);
  qxNav.commitCurrentPageState();
  return result;
};
const _origOpenSurah=openSurah;
openSurah=async function(n,y,targetAyah){
  if(!window.qxRestoringBack)pushReaderState();
  const result=await _origOpenSurah(n,y,targetAyah);
  qxNav.commitCurrentPageState();
  return result;
};
const _origOpenJuz=openJuz;
openJuz=async function(n,y){
  if(!window.qxRestoringBack)pushReaderState();
  const result=await _origOpenJuz(n,y);
  qxNav.commitCurrentPageState();
  return result;
};
function pushReaderState(){
  if(readerPushed)return;
  qxNav.pushEntry("reader");
  readerPushed=true;
}
try{
  if(history.state && history.state.qxApp)qxNav.syncFlags(history.state);
  else history.replaceState({qxApp:true,qx:"root",qxDepth:0,qxPage:null},"");
}catch(e){}
window.qxRestoreCurrentPage=function(){
  const state=history.state;
  if(state && state.qxApp && state.qxPage)return qxRestorePageState(state.qxPage);
  qxNav.commitCurrentPageState();return false;
};
window.qxHandleBackAction=qxHandleBackAction;
