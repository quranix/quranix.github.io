// [MORE-MENU + POPUPS: grid menu, search, filters, settings popups, home hero] start
(function(){
  const gridBtn = document.getElementById('gridMenu');
  const dd = document.getElementById('gridDropdown');
  const overlay = document.getElementById('gridPopupOverlay');
  const box = document.getElementById('gridPopupBox');
  const qEl = document.getElementById('q');
  const transOrig = document.getElementById('transSel');
  if(!gridBtn||!dd) return;
  // Keep the fixed dropdown outside the header stacking context.
  if(dd.parentElement!==document.body) document.body.appendChild(dd);
  function positionDropdown(){
    const rect = gridBtn.getBoundingClientRect();
    const top = Math.max(8, Math.ceil(rect.bottom + 8));
    dd.style.top = top + 'px';
    dd.style.right = Math.max(8, Math.ceil(window.innerWidth - rect.right)) + 'px';
    dd.style.maxHeight = Math.max(160, Math.floor(window.innerHeight - top - 12)) + 'px';
  }
  function closeDropdown(){
    dd.classList.remove('open');
    dd.style.removeProperty('top');
    dd.style.removeProperty('right');
    dd.style.removeProperty('max-height');
    gridBtn.style.background='';
    gridBtn.style.color='';
    gridBtn.setAttribute('aria-expanded', 'false');
  }
  gridBtn.onclick=function(e){
    e.stopPropagation();
    document.body.classList.remove('bars-hidden');
    if(dd.classList.contains('open')){
      closeDropdown();
      return;
    }
    dd.classList.add('open');
    positionDropdown();
    gridBtn.style.background='var(--qx-main-color)';
    gridBtn.style.color='var(--qx-on-main)';
    gridBtn.setAttribute('aria-expanded', 'true');
  };
  window.addEventListener('resize', function(){ if(dd.classList.contains('open')) positionDropdown(); }, {passive:true});
  const headerQuranSettingsBtn = document.getElementById("headerQuranSettingsBtn");
  if(headerQuranSettingsBtn){
    headerQuranSettingsBtn.onclick = function(e){
      e.stopPropagation();
      if(typeof window.qxOpenSettingsPopup === "function") window.qxOpenSettingsPopup("quran");
    };
  }
  document.addEventListener('click',function(e){ if(!dd.contains(e.target)&&!gridBtn.contains(e.target)&&!overlay.contains(e.target)&&!e.target.closest('.qx-picker-overlay')){ closeDropdown(); }});
  document.addEventListener('click',function(e){
    if(!dd.classList.contains('open')) return;
    if(dd.contains(e.target)||gridBtn.contains(e.target)||e.target.closest('.qx-picker-overlay')) return;
    e.preventDefault(); e.stopPropagation(); closeDropdown();
  },true);
  const gq = document.getElementById('gQuick'); if(gq) gq.addEventListener('click',function(e){ if(e.target.closest('.g-quick-btn')) setTimeout(closeDropdown,0); });
  overlay.addEventListener('click',function(e){ e.stopPropagation(); if(e.target===overlay) closePopup(); });
  box.addEventListener('click',function(e){ e.stopPropagation(); });

  // Close button inside the popup: handle it first so nothing underneath receives the click.
  // Other clicks (results, options, buttons) must reach their own handlers; the bubble listener above stops them leaving the box.
  box.addEventListener('click', function(e){
    var closeButton = e.target.closest('.pp-close');
    if(closeButton){
      e.preventDefault();
      e.stopPropagation();
      closePopup();
    }
  }, true);

  function closePopup(){ overlay.classList.remove('open'); box.innerHTML=''; box.classList.remove('wide','wide-fixed','qx-global-search','qx-quran-search'); box.removeAttribute('role'); box.removeAttribute('aria-modal'); box.removeAttribute('aria-label'); }
  window.closeGridPopup=closePopup;
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && overlay.classList.contains('open')) closePopup(); });
  // Menu and search open the full page; the 'pwa' popup stays for install help.
  function openAppPage(){ closeDropdown(); closePopup(); setMode('appinfo'); }
  // Full reading page; it shows the setup popup when there is no plan
  function openKhatam(){
    closePopup();
    if(typeof window.qxOpenKhatamPage==='function') window.qxOpenKhatamPage();
  }
  window.qxOpenKhatamPopup=openKhatam;
  function openPopup(type){
    if(type==='settings'){ closeDropdown(); closePopup(); openSettingsModal(); return; }
    if(type==='help' || type.indexOf('backup')===0){ closeDropdown(); closePopup(); openSettingsModal(type); return; }
    if(type==='font' || type==='translation' || type==='tafsir' || type==='audio' || type==='content-settings'){ closeDropdown(); if(typeof window.qxOpenSettingsPopup==='function') window.qxOpenSettingsPopup(type === 'content-settings' ? 'content' : type); return; }
        if(type==='share'){ closeDropdown(); shareApp(); return; }
    if(type==='donate'){ closeDropdown(); if(typeof window.qxOpenDonate==='function') window.qxOpenDonate(); return; }
    if(type==='fullaudio'){ closeDropdown(); if(typeof window.qxOpenFullSurahAudioPage==='function') window.qxOpenFullSurahAudioPage(); else toast('ফুল অডিও পেজ এখন খোলা যাচ্ছে না'); return; }
    closeDropdown();
    box.classList.remove('wide','wide-fixed','qx-global-search','qx-quran-search');
    overlay.classList.add('open');
    if(type==='search' && typeof window.qxRenderSearchPopup==='function') window.qxRenderSearchPopup();
    else if(type==='filter') renderFilterPopup();
    else if(type==='trans') renderTransPopup();
    else if(type==='reciter') renderReciterPopup();
    else if(type==='tafsir') renderTafsirPopup();
    else if(type==='font') renderFontPopup();
    else if(type==='source') renderSourcePopup();
    else if(type==='khatam') openKhatam();
    else if(type==='downloads'){
      if(typeof window.renderDownloadsPopup === 'function') window.renderDownloadsPopup('open');
      else toast('ডাউনলোড ম্যানেজার লোড হয়নি। পেজ রিফ্রেশ করে আবার চেষ্টা করুন।');
    }
    else if(type==='about') renderAboutPopup();
    else if(type==='hadith'){ closePopup(); if(typeof setMode==='function') setMode('hadith'); }
    else if(type==='pwa'){ renderPwaPopup(); }
    else if(type==='app-update'){ if(typeof window.qxOpenAppUpdate === 'function') window.qxOpenAppUpdate(); }
    else if(type==='hijri'){ closePopup(); if(typeof setMode==='function') setMode('hijri'); }
    else if(type==='wordbyword'){ if(window.toggleWordMode) window.toggleWordMode(); }
    else if(type==='tajweed'){ if(window.toggleTajweed) window.toggleTajweed(); }
    else if(type==='asma'){ if(typeof setMode==='function') setMode('asma'); }
    else if(type==='tracker'){ if(typeof setMode==='function') setMode('tracker'); }
  }
  dd.querySelectorAll('[data-popup]').forEach(function(btn){ btn.onclick=function(e){ e.stopPropagation(); if(btn.dataset.popup==='pwa') openAppPage(); else openPopup(btn.dataset.popup); }; });
  window.openGridPopup=openPopup;
  function head(title){ return '<div class="pp-header"><h3>'+title+'</h3><button type="button" class="pp-close" aria-label="বন্ধ করুন" onclick="document.getElementById(\'gridPopupOverlay\').classList.remove(\'open\')">{{close}}</button></div>'; }
  function renderPwaPopup(){
    var inApp=!!(window.isInApp && window.isInApp());
    var installed=inApp || !!(window.quranixIsInstalled && window.quranixIsInstalled());
    var ios=/iPhone|iPad|iPod/i.test(navigator.userAgent);
    var android=/Android/i.test(navigator.userAgent);
    var mobile=ios||android;
    var title='{{mobile}} Quranix অ্যাপ';
    var mobileSteps=ios
      ? '<div class="pp-mini">Safari-তে Share <b>{{share}}</b> {{chevron_right}} Add to Home Screen {{chevron_right}} Add চাপুন। iPhone-এ ব্রাউজারের নিজস্ব নিয়মে ইনস্টল করতে হয়।</div>'
      : '<div class="pp-mini">Install বাটনে চাপুন। প্রম্পট না এলে Chrome-এর ⋮ মেনু {{chevron_right}} Add to Home screen নির্বাচন করুন।</div>';
    var pcSteps='<div class="pp-mini">Install বাটনে চাপুন অথবা Chrome, Firefox বা Edge-এ URL bar {{chevron_right}} Install app বাটনে চাপুন।</div>';
    var content=installed
      ? '<div class="pp-mini" style="text-align:center;padding:12px 4px">Quranix ইতিমধ্যে এই ডিভাইসে ইনস্টল করা আছে। নিচের বাটনে চাপ দিয়ে অ্যাপ খুলুন।</div>'
      : '<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:10px 0 12px">'
        +'<div style="border:1px solid var(--qx-border);border-radius:var(--qx-radius-lg);padding:12px 9px;background:var(--qx-card-bg)"><div style="font-size:25px;text-align:center;color:var(--qx-main-color);margin-bottom:5px">{{mobile}}</div><b style="display:block;text-align:center;font-size:var(--qx-fs-md);margin-bottom:6px">মোবাইল</b>'+mobileSteps+'</div>'
        +'<div style="border:1px solid var(--qx-border);border-radius:var(--qx-radius-lg);padding:12px 9px;background:var(--qx-card-bg)"><div style="font-size:25px;text-align:center;color:var(--qx-main-color);margin-bottom:5px"><svg class="ms-svg" viewBox="0 0 24 24" style="font-size:1em" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg></div><b style="display:block;text-align:center;font-size:var(--qx-fs-md);margin-bottom:6px">ল্যাপটপ</b>'+pcSteps+'</div>'
        +'</div><p class="pp-mini" style="margin:0 0 10px">*ইনস্টল বাটন কাজ করতে ব্রাউজারে PWA install সমর্থিত হতে হবে।</p>';
    box.innerHTML=head(title)+'<div style="text-align:center;padding:8px 0 4px"><div style="width:54px;height:54px;margin:0 auto 9px;border-radius:var(--qx-radius-lg);background:var(--qx-main-color);color:var(--qx-on-main);display:grid;place-items:center;font-size:26px">{{download}}</div><b>অফলাইনে পড়ুন</b><p class="pp-mini">মোবাইল বা ডেস্কটপে Quranix ইনস্টল করে অ্যাপের মতো ব্যবহার করুন।</p></div>'+content+(!installed?'<button class="pp-btn" id="quranixPopupInstall">{{download}} ইনস্টল করুন</button>':'<button class="pp-btn" id="quranixPopupOpen">{{mobile}} অ্যাপ খুলুন</button>')+'<div style="height:10px"></div><button class="pp-btn" id="quranixPopupAbout" type="button">{{info}} Quranix সম্পর্কে</button><div style="height:7px"></div><button class="pp-btn" id="quranixPopupSource" type="button">{{q_source}} উৎস ও তথ্যসূত্র</button><div style="height:7px"></div><button class="pp-btn" id="quranixPopupLog" type="button">{{q_log}} সমস্যার লগ</button><div style="height:7px"></div><button class="pp-btn" id="quranixPopupPrivacy" type="button">{{info}} গোপনীয়তা নীতি</button>';
    box.querySelector('#quranixPopupAbout').onclick=function(){ renderAboutPopup(); };
    box.querySelector('#quranixPopupSource').onclick=function(){ renderSourcePopup(); };
    // Export the local error log so a problem can be reported with details.
    box.querySelector('#quranixPopupLog').onclick=async function(){
      if(!window.qxErrorLog) return;
      if(!window.qxErrorLog.count()){ window.showToast('কোনো ত্রুটি রেকর্ড হয়নি'); return; }
      var button=this;
      if(button.disabled) return;
      button.disabled=true; button.style.opacity='.5';
      try{
        var res=await window.qxErrorLog.export();
        if(res==='saved') window.showToast('লগ Downloads ফোল্ডারে সংরক্ষিত');
        else if(res==='downloaded') window.showToast('লগ ফাইল ডাউনলোড হয়েছে');
      } finally { button.disabled=false; button.style.opacity=''; }
    };
    // Same-window navigation works in both the PWA and the Android WebView.
    box.querySelector('#quranixPopupPrivacy').onclick=function(){ window.location.href='./privacy.html'; };
    var openButton=box.querySelector('#quranixPopupOpen');
    if(openButton) openButton.onclick=function(){ if(window.quranixOpenApp) window.quranixOpenApp(); };
    var installButton=box.querySelector('#quranixPopupInstall');
    if(installButton){
      installButton.onclick=function(){ if(window.quranixInstall) window.quranixInstall(); };
      if(!ios && !android && !window.quranixInstallAvailable) installButton.textContent='ইনস্টল অপশন যাচাই করুন';
    }
  }
  // ---- FILTER ----
  function renderFilterPopup(){
    var labels={all:'সব সূরা',Meccan:'মাক্কী',Medinan:'মাদানী',juz:'পারা',topic:'বিষয়ভিত্তিক আয়াত',dict:'শব্দার্থ',bm:'সংরক্ষিত'};
    var html=head('{{filter_list}} সূরা ফিল্টার');
    ['all','topic','dict','juz','Meccan','Medinan','bm'].forEach(function(k){
      html+='<button type="button" class="pp-opt'+(tab===k?' on':'')+'" data-tab="'+k+'" aria-pressed="'+(tab===k?'true':'false')+'">'+labels[k]+'<span aria-hidden="true">'+(tab===k?'{{check}}':'')+'</span></button>';
    });
    box.innerHTML=html;
    box.querySelectorAll('[data-tab]').forEach(function(el){ el.onclick=function(){ tab=el.dataset.tab; if(qEl) qEl.value=''; if(typeof renderTabs==='function') renderTabs(); if(typeof renderHome==='function') renderHome(); refreshMinis(); closePopup(); }; });
    var selectedOption=box.querySelector('[data-tab="'+tab+'"]');
    if(selectedOption) selectedOption.focus();
  }
  function refreshMinis(){
    var labels={all:'সব সূরা',Meccan:'মাক্কী',Medinan:'মাদানী',juz:'পারা',topic:'বিষয়ভিত্তিক আয়াত',dict:'শব্দার্থ',bm:'সংরক্ষিত'};
    const activeTab=(typeof mode!=='undefined'&&mode==='saved')?'bm':tab;
    const f = document.getElementById('gFilterMini'); if(f) f.textContent=(labels[activeTab]||'সব সূরা')+' {{chevron_right}}';
    var v=transOrig?transOrig.value:'bn.bengali'; const t = document.getElementById('gTransMini'); if(t) t.textContent=(v==='bn.zakaria'?'ড. আবু বকর যাকারিয়া':'মুহিউদ্দীন খান')+' {{chevron_right}}';
    var tf=TAFSIRS.find(function(x){return x[0]===tafsirId}); const tm = document.getElementById('gTafsirMini'); if(tm) tm.textContent=(tf?tf[1]:'')+' {{chevron_right}}';
    var cur=(typeof currentReciter!=='undefined')?currentReciter:'Saood_ash-Shuraym_128kbps'; try{cur=JSON.parse(cur);}catch(e){} var rn=(typeof getReciterName==='function')?getReciterName(cur):cur; const r = document.getElementById('gReciterMini'); if(r) r.textContent=rn+' {{chevron_right}}';
  }
  // ---- TRANSLATION ----
  function renderTransPopup(){
    var v=transOrig?transOrig.value:'bn.bengali';
    box.innerHTML=head('{{q_translation}} অনুবাদ') +
      '<div class="pp-opt'+(v==='bn.bengali'?' on':'')+'" data-trans="bn.bengali">মাওলানা মুহিউদ্দীন খান<span>'+(v==='bn.bengali'?'{{check}}':'')+'</span></div>' +
      '<div class="pp-opt'+(v==='bn.zakaria'?' on':'')+'" data-trans="bn.zakaria">ড. আবু বকর মুহাম্মাদ যাকারিয়া<span>'+(v==='bn.zakaria'?'{{check}}':'')+'</span></div>';
    box.querySelectorAll('[data-trans]').forEach(function(el){ el.onclick=function(){ if(transOrig){ transOrig.value=el.dataset.trans; transOrig.dispatchEvent(new Event('change')); } refreshMinis(); closePopup(); }; });
  }
  if(transOrig) transOrig.addEventListener('change', refreshMinis);
  // ---- TAFSIR ----
  function renderTafsirPopup(){
    var cur=(typeof tafsirId!=='undefined')?tafsirId:164;
    var html=head('{{auto_stories}} তাফসির');
    TAFSIRS.forEach(function(t){ html+='<div class="pp-opt'+(t[0]===cur?' on':'')+'" data-taf="'+t[0]+'">'+t[1]+'<span>'+(t[0]===cur?'{{check}}':'')+'</span></div>'; });

    box.innerHTML=html;
    box.querySelectorAll('[data-taf]').forEach(function(el){ el.onclick=function(){ tafsirId=parseInt(el.dataset.taf,10); lsSet('tafsirId',tafsirId); refreshMinis(); closePopup(); }; });
  }
  // ---- RECITER ----
  function renderReciterPopup(){
    var cur=(typeof currentReciter!=='undefined')?currentReciter:'Saood_ash-Shuraym_128kbps'; try{cur=JSON.parse(cur);}catch(e){}
    var html=head('{{headphones}} তেলাওয়াতকারী');
    (typeof RECITERS!=='undefined'?RECITERS:[]).forEach(function(r){ html+='<div class="pp-opt'+(r[0]===cur?' on':'')+'" data-rec="'+r[0]+'">'+r[1]+'<span>'+(r[0]===cur?'{{check}}':'')+'</span></div>'; });
    box.innerHTML=html;
    box.querySelectorAll('[data-rec]').forEach(function(el){ el.onclick=function(){ try{ if(typeof currentReciter!=='undefined') currentReciter=el.dataset.rec; localStorage.setItem('reciter', JSON.stringify(el.dataset.rec)); if(typeof lsSet==='function') lsSet('reciter', el.dataset.rec); const al = document.getElementById('audioReciterLabel'); if(al) al.textContent=(function(n){n=n.cloneNode(true);n.querySelectorAll('.ms').forEach(function(x){x.remove()});return n.textContent})(el).trim();  }catch(e){} refreshMinis(); closePopup(); }; });
  }
  // ---- FONT ----
  function getFs(){ try{ return parseInt(localStorage.getItem('fs'))||30; }catch(e){ return 30; } }

  // ---- READING TYPOGRAPHY (Arabic/BN line-height, width, spacing) ----
  function qxGetTypography(){
    var def={arLh:2.1,bnLh:1.9,contentMax:720,paraGap:12,letterSp:0};
    try{
      var v=lsGet("qx_reading_typography", null);
      if(v && typeof v==="object") return {arLh: (typeof v.arLh==="number"?v.arLh:def.arLh), bnLh:(typeof v.bnLh==="number"?v.bnLh:def.bnLh), contentMax:(typeof v.contentMax==="number"?v.contentMax:def.contentMax), paraGap:(typeof v.paraGap==="number"?v.paraGap:def.paraGap), letterSp:(typeof v.letterSp==="number"?v.letterSp:def.letterSp)};
    }catch(e){}
    return def;
  }
  function qxApplyTypography(cfg){
    var c=cfg||qxGetTypography();
    try{
      document.documentElement.style.setProperty("--qx-ar-lh", String(c.arLh));
      document.documentElement.style.setProperty("--qx-bn-lh", String(c.bnLh));
      document.documentElement.style.setProperty("--qx-content-max", c.contentMax+"px");
      document.documentElement.style.setProperty("--qx-para-gap", c.paraGap+"px");
      document.documentElement.style.setProperty("--qx-ar-ls", c.letterSp+"px");
    }catch(e){}
  }
  function qxSetTypography(patch){
    var cur=qxGetTypography();
    var next=Object.assign({},cur,patch);
    lsSet("qx_reading_typography", next);
    qxApplyTypography(next);
    return next;
  }
  try{ qxApplyTypography(); }catch(e){}
  // ---- END TYPOGRAPHY ----


  function renderFontPopup(){
    var arFs=getFs(); var bnFs=(typeof appPrefs!=='undefined'&&appPrefs.bnFs)?appPrefs.bnFs:16;
    var uiPct=(appPrefs.uiSize==='lite'?125:(appPrefs.uiSize==='medium'?112:100));
    var curArName=(function(){ try{ var f=AR_FONTS.find(function(x){return x[0]===appPrefs.arFont;}); return f?f[1]:'Scheherazade New'; }catch(e){ return 'Scheherazade New'; } })();
    var curBnName=(function(){ try{ var f=BN_FONTS.find(function(x){return x[0]===appPrefs.bnFont;}); return f?f[1]:'Hind Siliguri'; }catch(e){ return 'Hind Siliguri'; } })();
    var typo=qxGetTypography();
    box.innerHTML=head('{{q_fontsize}} ফন্ট সেটিংস') +
      '<div class="set-sec">' +
        '<div class="set-row set-choice-row"><b class="set-label">অ্যাপের সাইজ</b><span class="set-choice-value"><small>'+uiPct+'%</small></span></div>' +
        '<div class="set-row"><span class="set-label">আরবি আকার</span><span class="set-choice-value"><small>'+arFs+'px</small><span class="ms qxi" data-i="fontsize" aria-hidden="true"></span></span><div class="set-stepper"><button type="button" id="ppArMinus" aria-label="আরবি আকার কমান">A−</button><button type="button" id="ppArPlus" aria-label="আরবি আকার বাড়ান">A+</button></div></div>' +
        '<div class="set-row"><span class="set-label">বাংলা আকার</span><span class="set-choice-value"><small>'+bnFs+'px</small></span><div class="set-stepper"><button type="button" id="ppBnMinus" aria-label="বাংলা আকার কমান">অ−</button><button type="button" id="ppBnPlus" aria-label="বাংলা আকার বাড়ান">অ+</button></div></div>' +
      '</div>' +
      '<div class="set-sec">' +
        '<button class="set-row set-choice-row" id="ppArFontRow" type="button" style="width:100%;text-align:left"><b class="set-label">আরবি ফন্ট</b><span class="set-choice-value"><small>'+curArName+'</small><span class="ms" aria-hidden="true">chevron_right</span></span></button>' +
        '<button class="set-row set-choice-row" id="ppBnFontRow" type="button" style="width:100%;text-align:left"><b class="set-label">বাংলা ফন্ট</b><span class="set-choice-value"><small>'+curBnName+'</small><span class="ms" aria-hidden="true">chevron_right</span></span></button>' +
      '</div>' +
      '<div class="set-sec" style="gap:10px">' +
        '<div class="pp-mini" style="font-weight:700;color:var(--qx-main-color)">পাঠের টাইপোগ্রাফি</div>' +
        '<div class="qx-typo-row"><div class="qx-typo-label"><b>আরবি লাইন হাইট</b><small id="qxArLhVal">'+typo.arLh+'</small></div><input type="range" min="1.6" max="3" step="0.1" value="'+typo.arLh+'" id="qxArLh" class="qx-font-slider" style="width:100%"></div>' +
        '<div class="qx-typo-row"><div class="qx-typo-label"><b>বাংলা লাইন হাইট</b><small id="qxBnLhVal">'+typo.bnLh+'</small></div><input type="range" min="1.4" max="2.6" step="0.1" value="'+typo.bnLh+'" id="qxBnLh" class="qx-font-slider" style="width:100%"></div>' +
        '<div class="qx-typo-row"><div class="qx-typo-label"><b>কন্টেন্ট প্রস্থ</b><small id="qxContentMaxVal">'+typo.contentMax+'px</small></div><input type="range" min="600" max="960" step="20" value="'+typo.contentMax+'" id="qxContentMax" class="qx-font-slider" style="width:100%"></div>' +
        '<div class="qx-typo-row"><div class="qx-typo-label"><b>প্যারাগ্রাফ ফাঁক</b><small id="qxParaGapVal">'+typo.paraGap+'px</small></div><input type="range" min="4" max="32" step="2" value="'+typo.paraGap+'" id="qxParaGap" class="qx-font-slider" style="width:100%"></div>' +
        '<div class="qx-typo-row"><div class="qx-typo-label"><b>আরবি লেটার স্পেস</b><small id="qxLetterSpVal">'+typo.letterSp+'px</small></div><input type="range" min="0" max="2" step="0.2" value="'+typo.letterSp+'" id="qxLetterSp" class="qx-font-slider" style="width:100%"></div>' +
        '<div class="qx-typo-preview" style="margin-top:8px;padding:10px;border:1px dashed var(--qx-border);border-radius:12px"><div class="ar" style="font-size:20px;text-align:right" id="qxTypoPreviewAr">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div><div class="bn" style="font-size:14px;margin-top:6px" id="qxTypoPreviewBn">পরম করুণাময় অসীম দয়ালু আল্লাহর নামে</div></div>' +
        '<button class="pp-btn" id="qxTypoReset" type="button" style="background:var(--qx-card-bg);color:var(--qx-text-color);border:1px solid var(--qx-border)">ডিফল্টে ফেরান</button>' +
      '</div>';
    var appRow=box.querySelector('.set-choice-row');
    if(appRow){
      var appSelect=document.createElement('select'); appSelect.className='set-choice-select'; appSelect.setAttribute('aria-label','অ্যাপের সাইজ');
      [['small','Small'],['medium','Medium'],['lite','Large']].forEach(function(pair){ var opt=document.createElement('option'); opt.value=pair[0]; opt.textContent=pair[1]; opt.selected=(appPrefs.uiSize||'small')===pair[0]; appSelect.appendChild(opt); });
      appSelect.onchange=function(){ appPrefs.uiSize=appSelect.value; lsSet('appPrefs',appPrefs); applyAppPrefs(); renderFontPopup(); };
      var ctrl=document.createElement('span'); ctrl.className='set-choice-control'; ctrl.appendChild(appSelect);
      var arrow=document.createElement('span'); arrow.className='ms'; arrow.textContent='chevron_right'; ctrl.appendChild(arrow);
      appRow.querySelector('.set-choice-value').replaceWith(ctrl);
    }
    document.getElementById('ppArMinus').onclick=function(){ var v=Math.max(20,getFs()-2); localStorage.setItem('fs', String(v)); document.documentElement.style.setProperty('--qx-fs-ar-base', v+'px'); renderFontPopup(); };
    document.getElementById('ppArPlus').onclick=function(){ var v=Math.min(48,getFs()+2); localStorage.setItem('fs', String(v)); document.documentElement.style.setProperty('--qx-fs-ar-base', v+'px'); renderFontPopup(); };
    document.getElementById('ppBnMinus').onclick=function(){ if(typeof appPrefs==='undefined') return; appPrefs.bnFs=Math.max(13,(appPrefs.bnFs||16)-1); lsSet('appPrefs',appPrefs); applyAppPrefs(); renderFontPopup(); };
    document.getElementById('ppBnPlus').onclick=function(){ if(typeof appPrefs==='undefined') return; appPrefs.bnFs=Math.min(24,(appPrefs.bnFs||16)+1); lsSet('appPrefs',appPrefs); applyAppPrefs(); renderFontPopup(); };
    document.getElementById('ppArFontRow').onclick=function(){ renderFontListPopup('ar'); };
    document.getElementById('ppBnFontRow').onclick=function(){ renderFontListPopup('bn'); };
    var arLhEl=document.getElementById('qxArLh'); var bnLhEl=document.getElementById('qxBnLh'); var cmEl=document.getElementById('qxContentMax'); var pgEl=document.getElementById('qxParaGap'); var lsEl=document.getElementById('qxLetterSp');
    var arLhVal=document.getElementById('qxArLhVal'); var bnLhVal=document.getElementById('qxBnLhVal'); var cmVal=document.getElementById('qxContentMaxVal'); var pgVal=document.getElementById('qxParaGapVal'); var lsVal=document.getElementById('qxLetterSpVal');
    var previewAr=document.getElementById('qxTypoPreviewAr'); var previewBn=document.getElementById('qxTypoPreviewBn');
    function updatePreview(){ if(previewAr){ previewAr.style.lineHeight=arLhEl?arLhEl.value:'2.1'; previewAr.style.letterSpacing=lsEl?lsEl.value+'px':'0px'; } if(previewBn){ previewBn.style.lineHeight=bnLhEl?bnLhEl.value:'1.9'; } }
    if(arLhEl){ arLhEl.oninput=function(){ var v=parseFloat(this.value); arLhVal.textContent=v; qxSetTypography({arLh:v}); updatePreview(); }; }
    if(bnLhEl){ bnLhEl.oninput=function(){ var v=parseFloat(this.value); bnLhVal.textContent=v; qxSetTypography({bnLh:v}); updatePreview(); }; }
    if(cmEl){ cmEl.oninput=function(){ var v=parseInt(this.value,10); cmVal.textContent=v+'px'; qxSetTypography({contentMax:v}); }; }
    if(pgEl){ pgEl.oninput=function(){ var v=parseInt(this.value,10); pgVal.textContent=v+'px'; qxSetTypography({paraGap:v}); }; }
    if(lsEl){ lsEl.oninput=function(){ var v=parseFloat(this.value); lsVal.textContent=v+'px'; qxSetTypography({letterSp:v}); updatePreview(); }; }
    var resetBtn=document.getElementById('qxTypoReset'); if(resetBtn){ resetBtn.onclick=function(){ var def={arLh:2.1,bnLh:1.9,contentMax:720,paraGap:12,letterSp:0}; lsSet("qx_reading_typography", def); qxApplyTypography(def); renderFontPopup(); }; }
    updatePreview();
  }
  function renderFontListPopup(kind){
    var list=(kind==='ar'?AR_FONTS:BN_FONTS); var cur=(kind==='ar'?appPrefs.arFont:appPrefs.bnFont);
    var title=(kind==='ar'?'Arabic Font':'Bengali Font');
    var html=head('{{font_download}} '+title) + '<div class="set-sec">';
    list.forEach(function(f){
      var on=(f[0]===cur);
      html+='<button class="set-row qx-font-option'+(on?' on':'')+'" data-v="'+f[0].replace(/"/g,'&quot;')+'" type="button"><b class="set-label">'+f[1]+'</b><span class="ms" aria-hidden="true">'+(on?'check':'chevron_right')+'</span></button>';
    });
    html+='</div><div style="height:12px"></div><button class="pp-btn" id="ppFontBack" type="button">পেছনে</button>';
    box.innerHTML=html;
    box.querySelectorAll('.qx-font-option[data-v]').forEach(function(btn){
      btn.onclick=function(){
        var v=this.getAttribute('data-v');
        if(kind==='ar') appPrefs.arFont=v; else appPrefs.bnFont=v;
        lsSet('appPrefs',appPrefs); applyAppPrefs(); renderFontPopup();
      };
    });
    document.getElementById('ppFontBack').onclick=function(){ renderFontPopup(); };
  }

  // ---- BACKUP / SOURCE ----
  // part: 'local', 'cloud', or empty for both sections.
  function renderBackupPage(host,part){
    var undoInfo=typeof window.qxPreRestoreInfo==='function' ? window.qxPreRestoreInfo() : null;
    var lastBackup=typeof window.qxLastBackupInfo==='function' ? window.qxLastBackupInfo() : null;
    var localHtml='<section class="ayah qx-sec-card" id="qxLocalBackupSection">'
      + '<div class="no"><span class="ms">save</span><b>লোকাল ব্যাকআপ</b></div>'
      + '<p class="qx-muted">এই ডিভাইসের ব্যক্তিগত ডেটা JSON ফাইল হিসেবে সংরক্ষণ বা অন্য ডিভাইস থেকে ফিরিয়ে আনুন।</p>'
      + '<button class="pp-btn" id="ppExport" type="button">{{share}} ব্যাকআপ ডাউনলোড</button>'
      + '<button class="pp-btn pp-btn-alt" id="ppImport" type="button">{{download}} ব্যাকআপ থেকে Restore</button>'
      + (undoInfo ? '<button class="pp-btn pp-btn-alt" id="ppUndo" type="button">{{restore}} আগের অবস্থায় ফিরুন (' + undoInfo.at + ')</button>' : '')
      + '<input type="file" id="ppFile" accept=".json,application/json" style="display:none">'
      + '<p class="pp-mini">' + (lastBackup ? 'সর্বশেষ ব্যাকআপ: ' + lastBackup.date : 'এখনো কোনো ব্যাকআপ নেওয়া হয়নি।') + '</p>'
      + '<p class="pp-mini">থাকে: বুকমার্ক, নোট, হিফজ/হাদিসের অগ্রগতি, খতম প্ল্যান এবং Library-এর বইয়ের তালিকা ও metadata।</p>'
      + '<p class="pp-mini">থাকে না: Library-র মূল PDF, EPUB, TXT, Markdown বা audio ফাইল এবং ডাউনলোড করা অডিও, অনুবাদ, তাফসির ও হাদিস প্যাকেজ।</p>'
      + '<p class="pp-mini">অন্য ডিভাইসে Restore করলে সেগুলো আবার Import বা ডাউনলোড করতে হবে।</p>'
      + '</section>';
    var cloudHtml='<section class="ayah qx-sec-card" id="qxCloudBackupSection">'
      + (part==='cloud' ? '' : '<div class="no"><span class="ms">cloud_sync</span><b>Cloud Sync</b></div>')
      + '<div id="qxCloudSyncControls"></div>'
      + '</section>';
    host.innerHTML=(part==='cloud' ? '' : localHtml) + (part==='local' ? '' : cloudHtml);

    var cloudWrap=document.getElementById('qxCloudSyncControls');
    if(cloudWrap && window.QXCloudSync) window.QXCloudSync.render(cloudWrap);

    var exportButton=document.getElementById('ppExport');
    var importButton=document.getElementById('ppImport');
    var fileInput=document.getElementById('ppFile');
    if(exportButton) exportButton.onclick=function(){
      if(typeof exportUserBackup==='function') exportUserBackup();
    };
    // The restore summary is shown after the file is read, so the picker opens directly.
    if(importButton && fileInput) importButton.onclick=function(){ fileInput.click(); };
    if(fileInput) fileInput.onchange=function(e){
      var file=e.target.files && e.target.files[0];
      if(file && typeof importUserBackup==='function') importUserBackup(file,function(){ renderHome(); },null,{preview:true});
      fileInput.value='';
    };
    var undoButton=document.getElementById('ppUndo');
    if(undoButton) undoButton.onclick=function(){
      if(typeof window.qxUndoLastRestore==='function') window.qxUndoLastRestore(function(){ renderHome(); });
    };
  }
  window.qxRenderBackupInto=renderBackupPage;
  function renderSourcePopup(){
    box.innerHTML=head('{{q_source}} উৎস ও তথ্যসূত্র') + '<div class="pp-mini">' + window.qxSourcesHtml() + '</div>';
  }

    // ---- NEW MENU ITEMS: toast / share / about / help ----
  function toast(m){ if(typeof showToast==='function') showToast(m); }
  function fallbackCopy(text,done){
    var ta=document.createElement('textarea');
    ta.value=text; ta.setAttribute('readonly','');
    ta.style.cssText='position:fixed;top:0;opacity:0';
    document.body.appendChild(ta); ta.select();
    var ok=false; try{ ok=document.execCommand('copy'); }catch(e){}
    ta.remove();
    if(ok) done(); else toast('লিংক কপি করা যায়নি: '+text);
  }
  function shareApp(){
    var data={ title:'Quranix | বাংলা কুরআন', text:'Quranix | বাংলা কুরআন\nঅনুবাদ • তাফসির • হাদিস • নামাজের সময় • দোয়া', url:'https://quranix.github.io/' };
    var full=data.text+'\n'+data.url;
    var capPlugins = window.Capacitor && window.Capacitor.Plugins;
    if(capPlugins && capPlugins.Share && typeof capPlugins.Share.share === "function"){
      capPlugins.Share.share({ title:data.title, text:data.text, url:data.url, dialogTitle:"Quranix শেয়ার করুন" }).catch(function(){});
      return;
    }
    if(navigator.share){ navigator.share(data).catch(function(){}); return; }
    var done=function(){ toast('লেখা কপি হয়েছে'); };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(full).then(done,function(){ fallbackCopy(full,done); });
    } else fallbackCopy(full,done);
  }
  function renderAboutPopup(){
    box.innerHTML=head('{{info}} Quranix সম্পর্কে')
      +'<div style="text-align:center;padding:8px 0 4px">'
      +'<div style="width:54px;height:54px;margin:0 auto 9px;border-radius:var(--qx-radius-lg);background:var(--qx-main-color);color:var(--qx-on-main);display:grid;place-items:center;font-size:26px">{{info}}</div>'
      +'<b>Quranix | বাংলা কুরআন</b>'
      +'<p class="pp-mini">বাংলা অনুবাদসহ কুরআন পড়ার একটি অ্যাপ।</p></div>'
      +'<div class="pp-mini" style="margin-bottom:8px"><b>কী কী আছে:</b> কুরআন (সূরা, পারা, বিষয়ভিত্তিক আয়াত, শব্দার্থ), হাদিস, নামাজ, রমজান, কালিমা, দোয়া ও তাসবিহ, হিজরি ক্যালেন্ডার, ট্র্যাকার।</div>'
      +'<div class="pp-mini" style="margin-bottom:12px"><b>অনুবাদ:</b> মাওলানা মুহিউদ্দীন খান এবং ড. আবু বকর মুহাম্মাদ যাকারিয়া।</div>'
      +'<button class="pp-btn" id="ppAboutSource" type="button">{{q_source}} উৎস ও তথ্যসূত্র দেখুন</button>';
    var sb=box.querySelector('#ppAboutSource');
    if(sb) sb.onclick=function(){ renderSourcePopup(); };
  }
  function renderHelpPopup(){
    box.innerHTML='<div style="text-align:center;padding:12px 4px 6px"><div style="width:58px;height:58px;margin:0 auto 10px;border-radius:50%;display:grid;place-items:center;background:var(--qx-main-soft);color:var(--qx-main-color);font-size:28px"><span class="ms" data-nosnippet>volunteer_activism</span></div><b>Quranix-এর উন্নয়নে সহযোগিতা করুন</b><p class="pp-mini" style="margin-top:7px">অ্যাপটির উন্নয়ন, রক্ষণাবেক্ষণ ও ভবিষ্যৎ কার্যক্রমে আপনার সহযোগিতা মূল্যবান।</p><p class="pp-mini" style="margin-top:8px">সহযোগিতার জন্য উপরের সহযোগিতা মেনু ব্যবহার করুন।</p></div>';
  }

  refreshMinis();
  // Quran root now opens directly on the Surah list; browse navigation lives in the header tabs.
})();
// [MORE-MENU + POPUPS: grid menu, search, filters, settings popups, home hero] end
