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
  // Hifz mode applies to Quran ayahs only. It does not apply to hadith cards (even if they carry the .ayah class);
  // hadith translation hiding has its own setting.
  function isHadithCard(card){ return card.classList.contains('hadith-local') || card.classList.contains('hadith-card'); }
  function applyToCard(card){
    if(isHadithCard(card)){
      card.classList.remove('hifz-memorized');
      card.querySelectorAll('.hifz-hide').forEach(function(el){ el.classList.remove('hifz-hide', 'revealed'); });
      return;
    }
    var ar=card.querySelector('.ar'), bn=card.querySelector('.bn'), key=card.dataset.key||'';
    if(ar) ar.classList.remove('hifz-hide', 'revealed');
    card.querySelectorAll('.bn, .en, .translation, .trans, .translation-text').forEach(function(el){
      el.classList.toggle('hifz-hide', MODE!=='off');
    });
    card.classList.toggle('hifz-memorized', !!(key && MEM[key]));
    // With blurred Arabic, tap to reveal (Bengali is fully hidden, so there is no tap; it can be shown from the ⋯ menu).
    if(ar && !ar.dataset.hifzBound){ ar.dataset.hifzBound='1';
      ar.addEventListener('click', function(e){ if(!ar.classList.contains('hifz-hide')) return; e.stopPropagation(); ar.classList.toggle('revealed'); });
    }
  }
  // Adds two Hifz options to the ayah card ⋯ menu (called by ayahCard).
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
    var cards=document.querySelectorAll('.ayah:not(.hadith-local):not(.hadith-card)').length;
    var done=Object.keys(MEM).length;
    el.textContent = cards ? ('এই পেজে '+cards+' আয়াত · মোট মুখস্থ '+done+'টি') : ('মোট মুখস্থ '+done+'টি');
  }
  // Header toggle button
  function addToggle(){
    const tools = document.getElementById('gQuick') || document.getElementById('quranFeatureControls'); if(!tools||document.getElementById('hifzToggle')) return;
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