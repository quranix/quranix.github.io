/* ===========================================================================
 * [SEARCH-HISTORY] start - Unified search history, recent/favorite queries
 * =========================================================================== */
(function(){
  const KEY = "qx_search_history";
  const FAV_KEY = "qx_search_fav";
  const MAX = 30;
  function _get(k, def){ try{ const v=JSON.parse(localStorage.getItem(k)); return Array.isArray(v)?v:def; }catch(e){ return def; } }
  function _set(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  function getHistory(){ return _get(KEY, []); }
  function getFav(){ return _get(FAV_KEY, []); }
  function normalize(q){ return String(q||"").trim().slice(0,120); }
  function pushHistory(raw){
    const q = normalize(raw);
    if(!q || q.length < 2) return;
    let arr = getHistory();
    arr = arr.filter(x=>x.q !== q);
    arr.unshift({q, at: Date.now()});
    if(arr.length > MAX) arr = arr.slice(0, MAX);
    _set(KEY, arr);
  }
  function removeHistory(q){
    let arr = getHistory().filter(x=>x.q !== q);
    _set(KEY, arr);
  }
  function clearHistory(){ _set(KEY, []); }
  function toggleFav(q){
    q = normalize(q);
    if(!q) return false;
    let fav = getFav();
    const exists = fav.includes(q);
    if(exists) fav = fav.filter(x=>x!==q);
    else { fav.unshift(q); if(fav.length>MAX) fav=fav.slice(0,MAX); }
    _set(FAV_KEY, fav);
    return !exists;
  }
  function isFav(q){ return getFav().includes(normalize(q)); }
  window.qxSearchHistory = { getHistory, getFav, pushHistory, removeHistory, clearHistory, toggleFav, isFav };
})();
/* [SEARCH-HISTORY] end */
/* ===========================================================================
 * [UNIFIED-SEARCH-ENHANCE] start - Bangla/Arabic/English normalization + history UI hooks
 * =========================================================================== */
(function(){
  function normalizeUnified(text){
    if(!text) return "";
    let s = String(text);
    s = s.replace(/[\u064B-\u065F\u0670\u0640]/g, "");
    s = s.replace(/[\u06D6-\u06ED]/g, "");
    s = s.replace(/[০-৯]/g, d=>"০১২৩৪৫৬৭৮৯".indexOf(d));
    s = s.replace(/[٠-٩]/g, d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));
    s = s.toLocaleLowerCase().normalize("NFKC");
    s = s.replace(/[\s\-.,:;]+/g, "");
    return s;
  }
  window.qxNormalizeUnified = normalizeUnified;
  function patchSearch(){
    try{
      if(typeof doWordSearch==="function" && !doWordSearch._qxHistoryPatched){
        const orig = doWordSearch;
        const wrapped = function(q){
          const res = orig.apply(this, arguments);
          try{
            const qq = String(q||"").trim();
            if(qq.length>=2 && window.qxSearchHistory) window.qxSearchHistory.pushHistory(qq);
          }catch(e){}
          return res;
        };
        wrapped._qxHistoryPatched=true;
        window.doWordSearch=wrapped;
      }
    }catch(e){}
  }
  setTimeout(patchSearch, 800);
  document.addEventListener("DOMContentLoaded", ()=>setTimeout(patchSearch, 1200));
})();
/* [UNIFIED-SEARCH-ENHANCE] end */