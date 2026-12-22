// [TAJWEED] start
/* ===== TAJWEED COLOR CODE ===== */
(function(){
  var ON = localStorage.getItem('quranix_tajweed')==='1';
  window.tajweedOn = ON;
  function isComb(ch){ var c=ch.charCodeAt(0); return (c>=0x064B && c<=0x0652) || c===0x0670 || c===0x0653 || c===0x0654 || c===0x0655; }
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
      if(klass) out+='<span class="'+klass+'">'+qxEscapeHtml(cl)+'</span>'; else out+=qxEscapeHtml(cl);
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
    const tools = document.getElementById('gQuick') || document.getElementById('quranFeatureControls');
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
    if(e.target.closest('#tajweedToggle')) { localStorage.setItem('quranix_tajweed_legend','1'); return; }
    if(e.target.closest('#tajweedLegend')) { revealLegend(); return; }
    if(e.target.closest('#app .surah-item, #app .home-tile, #app .home-quick-btn')) setTimeout(apply, 400);
  });
  document.addEventListener('touchstart', function(e){
    if(e.target.closest('#tajweedToggle, #tajweedLegend')) revealLegend();
  }, {passive:true});
  setTimeout(apply, 800);
})();
// [TAJWEED] end