

/* --- Audio recitation and player --- */
const RECITERS = [
  ["Saood_ash-Shuraym_128kbps", "সৌদ আশ-শুরাইম"],
  ["Alafasy_128kbps", "মিশারি রশিদ আল-আফাসি"],
  ["Abdul_Basit_Murattal_192kbps", "আব্দুল বাসিত (মুরাত্তাল)"],
  ["Abdurrahmaan_As-Sudais_192kbps", "আব্দুর রহমান আস-সুদাইস"],
  ["MaherAlMuaiqly128kbps", "মাহের আল-মুআইকলি"]
];
let currentReciter = lsGet("reciter", "Saood_ash-Shuraym_128kbps");
if (!RECITERS.some(r => r[0] === currentReciter)) currentReciter = RECITERS[0][0];
let autoPlayNext = lsGet("autoPlayNext", true);
let currentPlaylist = [];
let currentPlayIdx = -1;
let audioObj = new Audio();
let _nextAudioObj = new Audio();
let _nextPreloadedIdx = -1;
// The preloaded audio belongs to reciter + surah + ayah, not only to a list position.
let _nextPreloadedKey = '';
function qxPreloadKey(reciter, surahNo, ayahNo){ return reciter + ':' + surahNo + ':' + ayahNo; }
function qxPreloadKeyForIdx(idx){
  const it = currentPlaylist[idx];
  return it ? qxPreloadKey(qxAudioDb.reciterNow(), it.s.number, it.no) : '';
}
let _crossfadeTimer = null;
let _crossfadeRaf = null;

// --- Blob URL cleanup and a real 300 ms crossfade ---
function qxIsBlobUrl(u){ return typeof u === 'string' && u.indexOf('blob:') === 0; }
function qxRevokeBlobUrl(u){ if(qxIsBlobUrl(u)){ try{ URL.revokeObjectURL(u); }catch(e){} } }
function qxSafeRevokeAudioSrc(aud){
  try{
    const s = aud && aud.src ? aud.src : '';
    if(qxIsBlobUrl(s)) qxRevokeBlobUrl(s);
  }catch(e){}
}


let _qxPreloadToken = 0;
function qxPreloadNextAyah(){
  try{
    const inRange = !!qxAudioRange && qxAudioRangePlaylist === currentPlaylist && currentPlayIdx >= qxAudioRange.start && currentPlayIdx < qxAudioRange.end;
    if(!autoPlayNext && qxAudioRepeatMode !== 1 && !inRange) return;
    const nextIdx = currentPlayIdx + 1;
    if(nextIdx < 0 || nextIdx >= currentPlaylist.length) return;
    const nextItem = currentPlaylist[nextIdx];
    if(!nextItem) return;
    const rec = qxAudioDb.reciterNow();
    const wantKey = qxPreloadKey(rec, nextItem.s.number, nextItem.no);
    if(_nextPreloadedIdx === nextIdx && _nextPreloadedKey === wantKey && _nextAudioObj.src) return;
    const remote = qxAudioDb.urlFor(rec, nextItem.s.number, nextItem.no);
    const token = ++_qxPreloadToken;
    const apply = (src) => {
      if(token !== _qxPreloadToken){ if(qxIsBlobUrl(src)) qxRevokeBlobUrl(src); return; }
      qxSafeRevokeAudioSrc(_nextAudioObj);
      _nextAudioObj.src = src;
      _nextAudioObj.preload = 'auto';
      _nextAudioObj.volume = 1;
      try{ _nextAudioObj.load(); }catch(e){}
      _nextPreloadedIdx = nextIdx;
      _nextPreloadedKey = wantKey;
    };
    qxAudioDb.get(qxAudioDb.keyFor(rec, nextItem.s.number, nextItem.no)).then(blob => {
      if(blob){ apply(URL.createObjectURL(blob)); return; }
      // Online: the whole next ayah is downloaded ahead of time so there is no network wait when the ayah changes.
      return qxFetch(remote)
        .then(r => { if(!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); })
        .then(blob2 => apply(URL.createObjectURL(blob2)))
        .catch(() => apply(remote));
    }).catch(()=>{});
  }catch(e){}
}

/* ---------- Gapless ayah change ----------
   Before: when an ayah ended ("ended"), the next ayah faded in from volume 0 over 300 ms. That muffled the
   first word of the next ayah, and the "ended" event plus the start-up delay of play() also left a gap.
   Now: shortly before the ayah ends (by as much as play() needs to start, measured by the code itself) the next ayah
   starts at full volume. The volume and position of the previous ayah are not touched; it plays to its end,
   so neither the end nor the start of any ayah is cut off. */
let qxHandoffLeadMs = 60;
let _qxHandoffTimer = null;
function qxClearHandoffTimer(){ if(_qxHandoffTimer){ clearTimeout(_qxHandoffTimer); _qxHandoffTimer = null; } }

/* "Stop at the end of the surah", set from the sleep-timer sheet. An active range repeat goes first. */
let qxSurahEndStop = false;
function qxStopsAfterCurrent(){
  if(!qxSurahEndStop || (qxAudioRange && qxAudioRangePlaylist === currentPlaylist)) return false;
  const cur = currentPlaylist[currentPlayIdx], next = currentPlaylist[currentPlayIdx + 1];
  return !!cur && (!next || next.s.number !== cur.s.number);
}
function qxNextPlayableIdx(){
  if(qxStopsAfterCurrent()) return -1;
  if(qxAudioRepeatMode === 2) return -1;
  // Range repeat: inside the range the next ayah is the next one of the range. After the range's last
  // ayah nothing is handed off early, so "ended" can count the repeat, loop back or stop (never run past the end).
  if(qxAudioRange && qxAudioRangePlaylist === currentPlaylist && currentPlayIdx >= qxAudioRange.start && currentPlayIdx <= qxAudioRange.end){
    return currentPlayIdx < qxAudioRange.end ? currentPlayIdx + 1 : -1;
  }
  if(!autoPlayNext && qxAudioRepeatMode !== 1) return -1;
  const n = currentPlayIdx + 1;
  return n < currentPlaylist.length ? n : -1;
}

function qxAnnounceAyah(idx){
  currentPlayIdx = idx;
  if(typeof window.qxActivateAyahMediaSession === 'function') window.qxActivateAyahMediaSession();
  const ni = currentPlaylist[idx];
  if(ni){
    audioTitle.textContent = ni.s.englishName + ' · আয়াত ' + toBn(ni.no);
    highlightPlayingCard(ni.s.number, ni.no);
    try{ qxSaveLastAudio(ni.s.number, ni.no, idx); }catch(e){}   // auto-play must also move the resume point
  }
}

function qxStartPreloadedNext(nextIdx, isEarly){
  try{
    if(_nextPreloadedIdx !== nextIdx || !_nextAudioObj.src) return false;
    // Surah or reciter changed after preloading: this audio is stale, never play it.
    if(_nextPreloadedKey !== qxPreloadKeyForIdx(nextIdx)){
      _nextPreloadedIdx = -1; _nextPreloadedKey = '';
      return false;
    }
    const newAud = _nextAudioObj;
    if(isEarly && newAud.readyState < 2) return false;   // If the next ayah is not ready, do not switch early; the "ended" path still exists.
    const oldAud = audioObj;
    newAud.playbackRate = qxAudioSpeed;
    newAud.volume = 1;
    try{ newAud.currentTime = 0; }catch(e){}
    const t0 = performance.now();
    const onPlaying = () => {
      newAud.removeEventListener('playing', onPlaying);
      const dt = performance.now() - t0;
      qxHandoffLeadMs = Math.max(15, Math.min(140, qxHandoffLeadMs * 0.6 + dt * 0.4));
    };
    newAud.addEventListener('playing', onPlaying);
    newAud.play().catch(()=>{});
    // Role swap: the new element becomes the main one and the old one becomes the holder. The rest of the old one is left to play out.
    audioObj = newAud;
    _nextAudioObj = oldAud;
    _nextPreloadedIdx = -1;
    _nextPreloadedKey = '';
    qxClearHandoffTimer();
    qxAnnounceAyah(nextIdx);
    let released = false;
    const release = () => {
      if(released) return;
      released = true;
      oldAud.removeEventListener('ended', release);
      if(_nextAudioObj !== oldAud) return;
      try{ oldAud.pause(); }catch(e){}
      qxSafeRevokeAudioSrc(oldAud);
      try{ oldAud.removeAttribute('src'); oldAud.load(); }catch(e){}
      oldAud.volume = 1;
      qxPreloadNextAyah();
    };
    if(isEarly && !oldAud.paused && !oldAud.ended){
      oldAud.addEventListener('ended', release);
      setTimeout(release, 2500);
    } else {
      release();
    }
    qxRebindAudioEvents();
    return true;
  }catch(e){}
  return false;
}

function qxMaybeScheduleHandoff(){
  try{
    qxClearHandoffTimer();
    const a = audioObj;
    if(!a || a.paused || a.ended || !Number.isFinite(a.duration) || a.duration <= 0) return;
    const nextIdx = qxNextPlayableIdx();
    if(nextIdx < 0 || _nextPreloadedIdx !== nextIdx || _nextPreloadedKey !== qxPreloadKeyForIdx(nextIdx)) return;
    const remainingMs = (a.duration - a.currentTime) * 1000 / (a.playbackRate || 1);
    if(remainingMs > 1500) return;   // Still far away; checked again on the next timeupdate.
    const delay = Math.max(0, remainingMs - qxHandoffLeadMs);
    _qxHandoffTimer = setTimeout(() => {
      _qxHandoffTimer = null;
      if(audioObj !== a || a.paused || a.ended) return;
      const leftMs = (a.duration - a.currentTime) * 1000;
      if(leftMs > qxHandoffLeadMs + 120){ qxMaybeScheduleHandoff(); return; }   // Fell behind because of buffering or seeking.
      const ni = qxNextPlayableIdx();
      if(ni >= 0) qxStartPreloadedNext(ni, true);
    }, delay);
  }catch(e){}
}

let _qxAudioEventsBound = false;
function qxRebindAudioEvents(){
  if(_qxAudioEventsBound) return;
  _qxAudioEventsBound = true;
  // This will be called after swap to ensure both audios have listeners via global handlers
  try{
    // timeupdate, playing etc are bound to audioObj variable dynamically via wrapper below
  }catch(e){}
}

/* Mini player (default) <-> expanded player. */
function qxSetAudioExpanded(open){
  const bar = document.getElementById('audioBar');
  if(!bar) return;
  const btn = document.getElementById('audioExpand');
  const closing = !open && btn && btn.getAttribute('aria-expanded') === 'true';
  if(window.qxToggleFullPlayer) window.qxToggleFullPlayer(open);
  if(btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  // The page is scroll-locked while the player is open, so catch up after it unlocks.
  if(closing) setTimeout(() => {
    const item = currentPlaylist[currentPlayIdx];
    if(item) highlightPlayingCard(item.s.number, item.no);
  }, 0);
}
(function(){
  const expand = document.getElementById('audioExpand');
  if(expand) expand.onclick = () => qxSetAudioExpanded(true);
})();

/* Floating button: tap returns to the player, drag onto the × zone stops the audio. */
(function(){
  const wrap = document.getElementById('audioFloat');
  const btn = document.getElementById('audioFloatBtn');
  if(!wrap || !btn) return;
  const zone = document.createElement('div');
  zone.className = 'audio-drop-zone';
  zone.setAttribute('aria-hidden', 'true');
  zone.textContent = '×';
  document.body.appendChild(zone);
  let start = null, dragged = false, suppressClick = false;
  // Dragged position lives in memory only, so an app restart goes back to default
  let saved = null;
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
  document.body.appendChild(probe);
  const place = p => {
    const s = wrap.style;
    if(!p){ s.left = s.top = s.right = s.bottom = ''; return null; }
    const inset = getComputedStyle(probe), size = btn.offsetWidth || 56, view = document.documentElement;
    const clamp = (v, before, after, max) => Math.max(parseFloat(before) + 4, Math.min(v, max - size - parseFloat(after) - 4));
    const x = clamp(p.x, inset.paddingLeft, inset.paddingRight, view.clientWidth);
    const y = clamp(p.y, inset.paddingTop, inset.paddingBottom, window.innerHeight);
    s.left = x + 'px'; s.top = y + 'px'; s.right = s.bottom = 'auto';
    return { x: x, y: y };
  };
  window.addEventListener('resize', () => place(saved));
  let current = null;
  const isOverZone = e => {
    const r = zone.getBoundingClientRect();
    return Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) <= r.width;
  };
  const reset = () => {
    start = null; dragged = false; current = null;
    place(saved);
    zone.classList.remove('show', 'over');
  };
  btn.addEventListener('pointerdown', e => {
    suppressClick = false;
    const r = wrap.getBoundingClientRect();
    start = { x: e.clientX, y: e.clientY, left: r.left, top: r.top };
    btn.setPointerCapture(e.pointerId);
  });
  btn.addEventListener('pointermove', e => {
    if(!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if(!dragged && Math.hypot(dx, dy) < 10) return;
    dragged = true;
    current = place({ x: start.left + dx, y: start.top + dy });
    zone.classList.add('show');
    zone.classList.toggle('over', isOverZone(e));
  });
  btn.addEventListener('pointerup', e => {
    if(!start) return;
    const drop = dragged && isOverZone(e);
    suppressClick = dragged;
    if(dragged && !drop) saved = current;
    reset();
    if(!drop) return;
    if(wrap.dataset.player === 'full'){
      if(typeof window.qxStopFullSurahAudio === 'function') window.qxStopFullSurahAudio();
    } else stopAudio();
    wrap.style.display = 'none';
  });
  btn.addEventListener('pointercancel', reset);
  // Capture phase: a drag must not also count as a tap.
  btn.addEventListener('click', e => {
    if(!suppressClick) return;
    suppressClick = false;
    e.stopImmediatePropagation();
  }, true);
})();

// Hide / float button
function qxInitAudioHide(){
  const hideBtn = document.getElementById('audioHide');
  const floatWrap = document.getElementById('audioFloat');
  const floatBtn = document.getElementById('audioFloatBtn');

  if(hideBtn && floatWrap){
    hideBtn.onclick = () => {
      if(audioBar.classList.contains('qx-expanded')){ qxSetAudioExpanded(false); return; }
      audioBar.style.display = 'none';
      if(typeof window.qxCloseAudioTimerPopup === 'function') window.qxCloseAudioTimerPopup();
      document.documentElement.classList.remove('qx-audio-open');
      document.body.classList.remove('qx-audio-open');
      floatWrap.dataset.player = 'ayah';
      qxAudioMinimized = true;
      window.qxShowSharedAudioFloat('ayah');
      updateAudioBarPos();
    };
  }

  if(floatBtn && floatWrap){
    floatBtn.onclick = () => {
      const player = floatWrap.dataset.player || 'ayah';
      if(player === 'full'){
        if(typeof window.qxShowSurahMini === 'function') window.qxShowSurahMini();
        return;
      }
      qxAudioBarShow();
    };
  }
}

const audioBar = document.getElementById("audioBar");
const audioTitle = document.getElementById("audioTitle");
const audioReciterLabel = document.getElementById("audioReciterLabel");
const audioPlayPause = document.getElementById("audioPlayPause");
const audioRepeatBtn = document.getElementById('audioRepeat');
const audioSleepTimerBtn = document.getElementById('audioTimerControl');
const audioSpeedBtn = audioSleepTimerBtn;
let qxAudioRepeatMode = 0; // 0=off, 1=playlist repeat, 2=current ayah repeat
let qxAudioSleepTimerId = null;
/* [AUDIO: playback speed + range + queue/resume] */
const QX_AUDIO_SPEEDS = [0.75, 1, 1.25, 1.5];
let qxAudioSpeed = (()=>{ try{ const v=Number(JSON.parse(localStorage.getItem("qx_audio_speed"))); return QX_AUDIO_SPEEDS.includes(v)?v:1; }catch(e){ return 1; } })();
function qxSaveAudioSpeed(){ try{ localStorage.setItem("qx_audio_speed", JSON.stringify(qxAudioSpeed)); }catch(e){} }
function qxApplyAudioSpeed(){ try{ if(typeof audioObj!=="undefined" && audioObj) audioObj.playbackRate = qxAudioSpeed; if(typeof _nextAudioObj!=="undefined" && _nextAudioObj) _nextAudioObj.playbackRate = qxAudioSpeed; }catch(e){} }
function qxUpdateSpeedBtn(){ if(!audioSpeedBtn) return; const txt = (qxAudioSpeed===1?"1":String(qxAudioSpeed))+"×"; const bnTxt = txt.replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[d]); audioSpeedBtn.setAttribute("data-speed", String(qxAudioSpeed)); audioSpeedBtn.setAttribute("aria-label", "গতি: "+txt); audioSpeedBtn.title = "গতি: "+txt; const lb = audioSpeedBtn.querySelector(".qx-speed-label"); if(lb) lb.textContent = bnTxt; }
function qxSetAudioSpeed(v){ const nv = QX_AUDIO_SPEEDS.includes(v)?v:1; qxAudioSpeed = nv; qxSaveAudioSpeed(); qxApplyAudioSpeed(); qxUpdateSpeedBtn(); }
try{ qxUpdateSpeedBtn(); qxApplyAudioSpeed(); }catch(e){}
// A range is a pair of positions in the CURRENT playlist. The playlist does not survive a reload,
// so the range is not stored; an old saved range would repeat the wrong ayahs of another list.
let qxAudioRange = null;
let qxAudioRangePlaylist = null;
let qxAudioRangeLoopCount = 0;
function qxSaveAudioRange(){ try{ localStorage.removeItem("qx_audio_range"); }catch(e){} }
function qxClearAudioRange(){ qxAudioRange=null; qxAudioRangePlaylist=null; qxAudioRangeLoopCount=0; qxSaveAudioRange(); qxUpdateAudioRangeControl(); }
function qxSetAudioRange(startIdx, endIdx, repeatCount){
  if(!Array.isArray(currentPlaylist) || !currentPlaylist.length) return false;
  const s = Math.max(0, Math.min(startIdx, currentPlaylist.length-1));
  const e = Math.max(0, Math.min(endIdx, currentPlaylist.length-1));
  const lo = Math.min(s,e), hi = Math.max(s,e);
  const rc = Math.max(1, Math.min(Number(repeatCount)||1, 99));
  qxAudioRange = {start: lo, end: hi, repeat: rc};
  qxAudioRangePlaylist = currentPlaylist;
  qxAudioRangeLoopCount = 0;
  qxUpdateAudioRangeControl();
  qxSaveAudioRange();
  return true;
}
function qxSaveLastAudio(surahNo, ayahNo, idx){
  try{
    localStorage.setItem("qx_last_audio", JSON.stringify({
      s: surahNo, a: ayahNo, idx: idx, at: Date.now()
    }));
  }catch(e){}
}
window.qxSetAudioRange = qxSetAudioRange;
window.qxClearAudioRange = qxClearAudioRange;
window.qxSetAudioSpeed = qxSetAudioSpeed;

const qxAudioRangePanel = document.getElementById("audioRangePanel");
const qxAudioRangeForm = document.getElementById("audioRangeForm");
const qxAudioRangeEmpty = document.getElementById("audioRangeEmpty");
const qxAudioRangeStart = document.getElementById("audioRangeStart");
const qxAudioRangeEnd = document.getElementById("audioRangeEnd");
const qxAudioRangeCount = document.getElementById("audioRangeCount");
const qxAudioRangeApply = document.getElementById("audioRangeApply");
const qxAudioRangeClear = document.getElementById("audioRangeClear");
function qxUpdateAudioRangeControl(){
  if(!qxAudioRangePanel) return;
  const active = !!qxAudioRange && qxAudioRangePlaylist === currentPlaylist;
  qxAudioRangePanel.classList.toggle("on", active);
  const summary = qxAudioRangePanel.querySelector("summary");
  if(summary) summary.setAttribute("aria-label", active ? "আয়াতের অংশ পুনরাবৃত্তি চালু" : "আয়াতের অংশ পুনরাবৃত্তি সেট করুন");
  if(qxAudioRangeClear) qxAudioRangeClear.disabled = !active;
}
function qxPopulateAudioRangeOptions(){
  if(qxAudioRange && qxAudioRangePlaylist !== currentPlaylist) qxClearAudioRange();
  const list = Array.isArray(currentPlaylist) ? currentPlaylist : [];
  if(!list.length){
    if(qxAudioRangeForm) qxAudioRangeForm.hidden = true;
    if(qxAudioRangeEmpty) qxAudioRangeEmpty.hidden = false;
    return;
  }
  if(qxAudioRangeEmpty) qxAudioRangeEmpty.hidden = true;
  if(qxAudioRangeForm) qxAudioRangeForm.hidden = false;
  [qxAudioRangeStart, qxAudioRangeEnd].forEach(select => {
    if(!select) return;
    select.textContent = "";
    list.forEach((item, index) => {
      const option = document.createElement("option");
      option.value = String(index);
      const surah = item && item.s ? qxSurahBanglaName(item.s) : "সূরা";
      option.textContent = surah + " · আয়াত " + toBn(item.no);
      select.appendChild(option);
    });
  });
  const current = Number.isInteger(currentPlayIdx) && currentPlayIdx >= 0 && currentPlayIdx < list.length ? currentPlayIdx : 0;
  const active = qxAudioRange && qxAudioRangePlaylist === currentPlaylist;
  if(qxAudioRangeStart) qxAudioRangeStart.value = String(active ? qxAudioRange.start : current);
  if(qxAudioRangeEnd) qxAudioRangeEnd.value = String(active ? qxAudioRange.end : current);
  if(qxAudioRangeCount) qxAudioRangeCount.value = String(active ? qxAudioRange.repeat : 2);
  qxUpdateAudioRangeControl();
}
if(qxAudioRangePanel){
  qxAudioRangePanel.addEventListener("toggle", () => { if(qxAudioRangePanel.open) qxPopulateAudioRangeOptions(); });
  if(qxAudioRangeApply) qxAudioRangeApply.onclick = () => {
    const start = Number(qxAudioRangeStart && qxAudioRangeStart.value);
    const end = Number(qxAudioRangeEnd && qxAudioRangeEnd.value);
    const count = Number(qxAudioRangeCount && qxAudioRangeCount.value);
    if(!Number.isInteger(start) || !Number.isInteger(end) || !qxSetAudioRange(start, end, count)) return;
    const first = Math.min(start, end);
    if(typeof playAyahAtIndex === "function") playAyahAtIndex(first);
    const status = document.getElementById("audioStatus");
    if(status) status.textContent = "নির্বাচিত আয়াতের অংশ " + toBn(count) + " বার পুনরাবৃত্তি হবে।";
    qxAudioRangePanel.open = false;
  };
  if(qxAudioRangeClear) qxAudioRangeClear.onclick = () => {
    qxClearAudioRange();
    const status = document.getElementById("audioStatus");
    if(status) status.textContent = "আয়াতের অংশ পুনরাবৃত্তি বন্ধ করা হয়েছে।";
    qxAudioRangePanel.open = false;
  };
  qxUpdateAudioRangeControl();
}

function pad3(n){ return String(n).padStart(3, "0"); }
function getReciterName(id){ const f = RECITERS.find(r => r[0] === id); return f ? f[1] : RECITERS[0][1]; }

function updateAudioBarPos(){
  const navVisible = navEl && navEl.style.display !== "none";
  audioBar.classList.toggle("with-nav", navVisible);
  const floatEl = document.getElementById("audioFloat");
  if (floatEl) floatEl.classList.toggle("with-nav", navVisible);
}

/* One floating button and one visibility rule for both audio players. */
window.qxShowSharedAudioFloat = function(player){
  const floatEl = document.getElementById('audioFloat');
  if(!floatEl) return;
  if(window.qxFullAudioPageOpen || document.querySelector('.qx-full-audio-page')){
    floatEl.style.display = 'none';
    return;
  }
  if(player) floatEl.dataset.player = player;
  floatEl.style.display = 'block';
  updateAudioBarPos();
};
window.qxHideSharedAudioFloat = function(player){
  const floatEl = document.getElementById('audioFloat');
  if(!floatEl) return;
  if(!player || !floatEl.dataset.player || floatEl.dataset.player === player) floatEl.style.display = 'none';
};

/* Set while the player is minimised to the floating button, so the next ayah keeps it there. */
let qxAudioMinimized = false;

/* Showing the player bar hides the same floating button. */
function qxAudioBarShow(){
  qxAudioMinimized = false;
  const floatEl = document.getElementById("audioFloat");
  if (floatEl) floatEl.style.display = "none";
  if (floatEl) floatEl.dataset.player = 'ayah';
  audioBar.style.display = "block";
  document.documentElement.classList.add('qx-audio-open');
  document.body.classList.add('qx-audio-open');
  updateAudioBarPos();
}

let qxReaderUserScrolled = false;
let qxReaderSessionAutoScroll = true;

function qxAyahIsInViewport(card, margin){
  if(!card) return false;
  const r = card.getBoundingClientRect();
  const pad = Math.max(0, Number(margin) || 0);
  return r.bottom >= pad && r.top <= window.innerHeight - pad;
}
function highlightPlayingCard(surahNo, ayahNo, forceScroll){
  document.querySelectorAll(".ayah.playing").forEach(el => el.classList.remove("playing"));
  const card = document.querySelector(`.ayah[data-key="${surahNo}:${ayahNo}"]`);
  if (card) {
    card.classList.add("playing");
    // Follow playback only when the user has not taken control of scrolling.
    if(forceScroll){
      card.scrollIntoView({ behavior: "auto", block: "center" });
    } else if(qxReaderSessionAutoScroll && !qxReaderUserScrolled && !qxAutoScrollEnabled){
      const hdr = document.querySelector("header");
      const barShown = audioBar && audioBar.style.display !== "none";
      const top = (hdr ? hdr.offsetHeight : 62) + 8;
      const bottom = window.innerHeight - (barShown ? audioBar.offsetHeight : 0) - 8;
      const r = card.getBoundingClientRect();
      const avail = bottom - top;
      const tooTall = r.height > avail;
      const visible = tooTall ? (r.top >= top && r.top <= bottom - 40) : (r.top >= top && r.bottom <= bottom);
      if(!visible){
        let target = window.scrollY + r.top - top;
        if(!tooTall) target -= (avail - r.height) / 2;
        window.scrollTo({ top: Math.max(0, target), behavior: qxScrollBehavior() });
      }
    }
  }
  try{
    // always dispatch event for any listener (reader + mushaf)
    document.dispatchEvent(new CustomEvent("qx-audio-ayah", {detail:{s:surahNo, a:ayahNo}}));
  }catch(e){}
}

// Each play request gets a number. A slow IndexedDB lookup or play() promise that finishes
// after a newer request (Next/Prev) or after Close is ignored, so old audio never starts again.
let _qxPlayToken = 0;
function qxIsAbortError(err){ return !!err && (err.name === 'AbortError' || err.code === 20); }

function playAyahAtIndex(idx){
  if (typeof window.qxStopFullSurahAudio === "function") {
    window.qxStopFullSurahAudio();
  }
  if (idx < 0 || idx >= currentPlaylist.length) {
    stopAudio();
    return;
  }
  const token = ++_qxPlayToken;
  qxClearHandoffTimer();   // a pending early hand-off must not start another ayah on top of this request
  currentPlayIdx = idx;
  if(typeof window.qxActivateAyahMediaSession === 'function') window.qxActivateAyahMediaSession();
  const item = currentPlaylist[idx];
  const fadeIn = _qxFadeIn;
  _qxFadeIn = false;
  clearInterval(audioObj._qxFadeTimer);
  const rec = qxAudioDb.reciterNow();
  // Try the offline blob first and revoke the old blob URL
  qxSafeRevokeAudioSrc(audioObj);
  const remoteUrl = `https://everyayah.com/data/${currentReciter}/${pad3(item.s.number)}${pad3(item.no)}.mp3`;
  // Async offline check
  qxAudioDb.get(qxAudioDb.keyFor(rec, item.s.number, item.no)).then(blob => {
    if(token !== _qxPlayToken) return;   // a newer request or Close came first
    if(blob){
      audioObj.src = URL.createObjectURL(blob);
    } else {
      audioObj.src = remoteUrl;
    }
    audioObj.playbackRate = qxAudioSpeed;
    audioObj.volume = fadeIn ? 0 : 1;
    audioTitle.textContent = `${item.s.englishName} · আয়াত ${toBn(item.no)}`;
    audioReciterLabel.textContent = getReciterName(currentReciter);
    if(!qxAudioMinimized) qxAudioBarShow();
    highlightPlayingCard(item.s.number, item.no);
    try{ qxSaveLastAudio(item.s.number, item.no, idx); }catch(e){}
    audioObj.play().then(() => {
      if(token !== _qxPlayToken) return;
      if(fadeIn) qxFade(audioObj, 1);
      audioPlayPause.textContent = "{{pause}}";
      audioPlayPause.setAttribute("aria-label", "অডিও বিরতি দাও");
      qxPreloadNextAyah();
    }).catch(err => {
      // AbortError = play() was interrupted by Next/Prev/Close; it is not a network error.
      if(token !== _qxPlayToken || qxIsAbortError(err)) return;
      showToast("অডিও লোড করা যায়নি। ইন্টারনেট সংযোগ চেক করুন।");
      audioPlayPause.textContent = "{{play_arrow}}";
      audioPlayPause.setAttribute("aria-label", "আবার চালাও");
    });
  }).catch(()=>{
    if(token !== _qxPlayToken) return;
    audioObj.src = remoteUrl;
    audioObj.playbackRate = qxAudioSpeed;
    audioObj.volume = fadeIn ? 0 : 1;
    audioTitle.textContent = `${item.s.englishName} · আয়াত ${toBn(item.no)}`;
    audioReciterLabel.textContent = getReciterName(currentReciter);
    if(!qxAudioMinimized) qxAudioBarShow();
    highlightPlayingCard(item.s.number, item.no);
    try{ qxSaveLastAudio(item.s.number, item.no, idx); }catch(e){}
    audioObj.play().then(() => {
      if(token !== _qxPlayToken) return;
      if(fadeIn) qxFade(audioObj, 1);
      audioPlayPause.textContent = "{{pause}}";
      audioPlayPause.setAttribute("aria-label", "অডিও বিরতি দাও");
      qxPreloadNextAyah();
    }).catch(err => {
      if(token !== _qxPlayToken || qxIsAbortError(err)) return;
      showToast("অডিও লোড করা যায়নি। ইন্টারনেট সংযোগ চেক করুন।");
      audioPlayPause.textContent = "{{play_arrow}}";
      audioPlayPause.setAttribute("aria-label", "আবার চালাও");
    });
  });
}

/* Short volume ramp, used only when one playback replaces another (never between two ayahs). */
const QX_FADE_MS = 300;
let _qxFadeIn = false;
function qxFade(el, to){
  clearInterval(el._qxFadeTimer);
  if(el._qxFadeDone) el._qxFadeDone();
  return new Promise(resolve => {
    const from = el.volume, start = Date.now();
    el._qxFadeDone = resolve;
    // setInterval, not rAF: it must also finish in the background
    el._qxFadeTimer = setInterval(() => {
      const t = Math.min(1, (Date.now() - start) / QX_FADE_MS);
      el.volume = from + (to - from) * t;
      if(t === 1){ clearInterval(el._qxFadeTimer); el._qxFadeDone = null; resolve(); }
    }, 30);
  });
}
window.qxFade = qxFade;
window.qxFadeOutAyahAudio = () => (audioObj.paused || audioObj.ended) ? Promise.resolve() : qxFade(audioObj, 0);

function playAyahFromList(list, targetSurah, targetAyah){
  qxAudioMinimized = false;   // a new request from the user brings the bar back
  if (window.qxAutoScroll && window.qxAutoScroll.enabled()) window.qxAutoScroll.setEnabled(false);
  if (currentPlaylist !== list) qxClearAudioRange();   // the range belonged to the previous list
  // Page repeat stays on: narrow the new list to the ayah's page.
  if (qxAudioRepeatMode === 1 && window.qxMushafRepeat) list = window.qxMushafRepeat.pageList(targetSurah, targetAyah) || list;
  const switching = currentPlaylist !== list;
  currentPlaylist = list;
  const idx = list.findIndex(x => x.s.number === targetSurah && x.no === targetAyah);
  if (idx < 0) return;
  const full = window.qxGetFullSurahAudioState && window.qxGetFullSurahAudioState().playing;
  const ayahPlaying = !audioObj.paused && !audioObj.ended;
  if (!switching || !(full || ayahPlaying)) { playAyahAtIndex(idx); return; }
  const token = ++_qxPlayToken;
  qxClearHandoffTimer();
  currentPlayIdx = -1;   // the old ayah ending during the fade must not advance the new list
  (full ? window.qxFadeOutFullSurah() : qxFade(audioObj, 0)).then(() => {
    if (token !== _qxPlayToken) return;   // Close or a newer request came first
    try{ audioObj.pause(); }catch(e){}
    _qxFadeIn = true;
    playAyahAtIndex(idx);
  });
}

function stopAudio(){
  qxAudioMinimized = false;
  _qxPlayToken++;   // Close: cancel any lookup or play() still on its way
  qxClearHandoffTimer();
  try{ audioObj.pause(); }catch(e){}
  clearInterval(audioObj._qxFadeTimer);
  audioObj.volume = 1;
  qxSafeRevokeAudioSrc(audioObj);
  // Also revoke next preloaded if blob
  qxSafeRevokeAudioSrc(_nextAudioObj);
  if(_crossfadeRaf){ try{ cancelAnimationFrame(_crossfadeRaf); }catch(e){} _crossfadeRaf=null; }
  try{ audioObj.src = ""; }catch(e){}
  try{ _nextAudioObj.src = ""; }catch(e){}
  _nextPreloadedIdx = -1;
  _nextPreloadedKey = '';
  qxSetAudioExpanded(false);
  audioBar.style.display = "none";
  if(typeof window.qxCloseAudioTimerPopup === "function") window.qxCloseAudioTimerPopup();
  if(typeof window.qxCancelAudioSleepTimer === 'function') window.qxCancelAudioSleepTimer(false);
  document.documentElement.classList.remove('qx-audio-open');
  document.body.classList.remove('qx-audio-open');
  window.qxHideSharedAudioFloat('ayah');
  currentPlayIdx = -1;
  document.dispatchEvent(new CustomEvent("qx-audio-ayah", {detail:null}));

  const statusEl = document.getElementById('audioStatus');
  if(statusEl) statusEl.textContent = '';
  document.querySelectorAll(".ayah.playing").forEach(el => el.classList.remove("playing"));
  try{
    if('mediaSession' in navigator){
      navigator.mediaSession.playbackState = 'none';
      navigator.mediaSession.metadata = null;
    }
  }catch(e){}
}

audioPlayPause.onclick = () => {
  if (!audioObj.src) return;
  if (audioObj.paused) {
    audioObj.play().then(() => { audioPlayPause.textContent = "{{pause}}"; audioPlayPause.setAttribute("aria-label", "অডিও বিরতি দাও"); }).catch(err => { if(!qxIsAbortError(err)){ showToast("অডিও চালু করা যায়নি। আবার চেষ্টা করুন।"); audioPlayPause.textContent = "{{play_arrow}}"; audioPlayPause.setAttribute("aria-label", "আবার চালাও"); } });
  } else {
    audioObj.pause();
    audioPlayPause.textContent = "{{play_arrow}}";
  }
};
document.getElementById("audioPrev").onclick = () => {
  if (currentPlayIdx > 0) playAyahAtIndex(currentPlayIdx - 1);
  else if (qxAudioRepeatMode === 1 && currentPlayIdx === 0) playAyahAtIndex(currentPlaylist.length - 1);
};
document.getElementById("audioNext").onclick = () => {
  if (currentPlayIdx + 1 < currentPlaylist.length) { playAyahAtIndex(currentPlayIdx + 1); return; }
  if (qxAudioRepeatMode === 1) { playAyahAtIndex(0); return; }
  if (window.qxAudioListEnded && window.qxAudioListEnded()) return;
  // Last ayah of a surah: go on to the next surah (not for juz or single-ayah lists).
  const first = currentPlaylist[0], last = currentPlaylist[currentPlaylist.length - 1];
  if (currentPlaylist.length < 2 || !first || first.s.number !== last.s.number || last.s.number >= 114) return;
  const next = last.s.number + 1;
  Promise.resolve(openSurah(next)).then(() => {
    const list = window._activeAyahList || [];
    if (list.length && list[0].s.number === next) playAyahFromList(list, next, list[0].no);
  });
};
if(audioRepeatBtn){
  // Off -> one ayah -> one page (Mushaf only) -> off.
  const repeatLabels = { 0: 'পুনরাবৃত্তি বন্ধ', 1: 'এই পৃষ্ঠা পুনরাবৃত্তি', 2: 'বর্তমান আয়াত পুনরাবৃত্তি' };
  function qxUpdateRepeatButton(){
    const on = qxAudioRepeatMode !== 0;
    audioRepeatBtn.classList.toggle('on', on);
    audioRepeatBtn.dataset.repeatMode = String(qxAudioRepeatMode);
    audioRepeatBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    audioRepeatBtn.setAttribute('aria-label', repeatLabels[qxAudioRepeatMode]);
    audioRepeatBtn.title = repeatLabels[qxAudioRepeatMode];
    const icon = audioRepeatBtn.querySelector('.ms');
    if(icon) icon.textContent = qxAudioRepeatMode === 1 ? 'repeat' : 'repeat_one';
  }
  // Swap the playlist under the playing ayah without restarting it.
  function qxSwapPlaylist(list){
    const item = currentPlaylist[currentPlayIdx];
    if(!item || !list) return false;
    const idx = list.findIndex(x => x.s.number === item.s.number && x.no === item.no);
    if(idx < 0) return false;
    qxClearAudioRange();
    qxClearHandoffTimer();
    currentPlaylist = list;
    currentPlayIdx = idx;
    _nextPreloadedIdx = -1;
    _nextPreloadedKey = '';
    qxPreloadNextAyah();
    return true;
  }
  function qxSetRepeatMode(mode){
    const item = currentPlaylist[currentPlayIdx], scope = window.qxMushafRepeat;
    if(mode === 1 && !(scope && item && qxSwapPlaylist(scope.pageList(item.s.number, item.no)))) mode = 0;
    else if(mode !== 1 && qxAudioRepeatMode === 1 && scope && item) qxSwapPlaylist(scope.surahList(item.s.number));
    qxAudioRepeatMode = mode;
    qxUpdateRepeatButton();
  }
  window.qxEndPageRepeat = () => { if(qxAudioRepeatMode === 1) qxSetRepeatMode(0); };
  qxUpdateRepeatButton();
  audioRepeatBtn.onclick = () => {
    const next = qxAudioRepeatMode === 0 ? 2 : (qxAudioRepeatMode === 2 && window.qxMushafRepeat ? 1 : 0);
    qxSetRepeatMode(next);
    qxClickFx(audioRepeatBtn);
  };
}
if(audioSpeedBtn){
  let qxSleepTimerEndsAt = 0;
  let qxSleepTimerTick = null;
  let qxTimerPopup = null;
  let qxPopupHideTimer = null;
  let qxLongPressTimer = null;
  let qxLongPressOpened = false;
  let qxSuppressTimerClick = false;
  let qxTimerPromptOpen = false;

  const qxBnDigits = value => String(value).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]);
  function qxUpdateTimerControl(){
    if(!audioSpeedBtn) return;
    const label = audioSpeedBtn.querySelector(".qx-speed-label");
    const active = !!qxAudioSleepTimerId;
    audioSpeedBtn.classList.toggle("on", active);
    audioSpeedBtn.setAttribute("aria-label", active ? "স্লিপ টাইমার চালু, " + qxBnDigits(Math.max(1, Math.ceil((qxSleepTimerEndsAt-Date.now())/60000))) + " মিনিট বাকি" : "অডিও গতি: " + qxBnDigits(qxAudioSpeed) + " গুণ; স্লিপ টাইমারের জন্য " + (window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches ? "হোভার করুন বা ওপরের তীর কী চাপুন" : "লং প্রেস করুন"));
    audioSpeedBtn.title = active ? "স্লিপ টাইমার চালু" : "গতি: " + qxAudioSpeed + "×";
    if(label) label.textContent = active ? qxBnDigits(Math.max(1, Math.ceil((qxSleepTimerEndsAt-Date.now())/60000))) + " মি." : qxBnDigits(qxAudioSpeed) + "×";
  }
  function qxCancelSleepTimer(showMessage){
    if(qxAudioSleepTimerId){ clearTimeout(qxAudioSleepTimerId); qxAudioSleepTimerId = null; }
    if(qxSleepTimerTick){ clearInterval(qxSleepTimerTick); qxSleepTimerTick = null; }
    qxSleepTimerEndsAt = 0;
    qxSurahEndStop = false;
    qxUpdateTimerControl();
    if(showMessage && window.showToast) window.showToast("স্লিপ টাইমার বন্ধ");
  }
  window.qxCancelAudioSleepTimer = qxCancelSleepTimer;
  window.qxStartAudioSleepTimer = minutes => qxStartSleepTimer(minutes);
  window.qxStopAtSurahEnd = () => { qxCancelSleepTimer(false); qxSurahEndStop = true; };
  window.qxAudioTimerInfo = () => ({
    minutes: qxAudioSleepTimerId ? Math.max(1, Math.ceil((qxSleepTimerEndsAt - Date.now()) / 60000)) : 0,
    surahEnd: qxSurahEndStop
  });
  function qxStartSleepTimer(minutes){
    qxCancelSleepTimer(false);
    if(!minutes){ return; }
    qxSleepTimerEndsAt = Date.now() + minutes * 60 * 1000;
    qxAudioSleepTimerId = window.setTimeout(() => {
      try{ audioObj.pause(); }catch(e){}
      audioPlayPause.textContent = "{{play_arrow}}";
      audioPlayPause.setAttribute("aria-label", "আবার চালাও");
      const statusEl = document.getElementById("audioStatus");
      if(statusEl) statusEl.textContent = "";
      qxCancelSleepTimer(false);
      if(window.showToast) window.showToast("স্লিপ টাইমার অনুযায়ী অডিও বন্ধ হয়েছে");
    }, minutes * 60 * 1000);
    qxSleepTimerTick = window.setInterval(qxUpdateTimerControl, 1000);
    qxUpdateTimerControl();
    qxClickFx(audioSpeedBtn);
  }
  function qxCloseTimerPopup(){
    if(qxPopupHideTimer){ clearTimeout(qxPopupHideTimer); qxPopupHideTimer = null; }
    if(qxTimerPopup){ qxTimerPopup.remove(); qxTimerPopup = null; }
  }
  window.qxCloseAudioTimerPopup = qxCloseTimerPopup;
  function qxScheduleTimerPopupHide(){
    if(qxPopupHideTimer) clearTimeout(qxPopupHideTimer);
    qxPopupHideTimer = setTimeout(qxCloseTimerPopup, 140);
  }
  function qxOpenTimerPopup(){
    if(qxTimerPopup || qxTimerPromptOpen || !audioSpeedBtn || !audioBar.classList.contains('qx-expanded')) return;
    qxTimerPopup = document.createElement("div");
    qxTimerPopup.className = "qx-audio-timer-pop";
    qxTimerPopup.style.cssText = "position:fixed;z-index:1200;width:min(270px,calc(100vw - 24px));padding:14px;border:1px solid var(--qx-border);border-radius:16px;background:var(--qx-card-bg);color:var(--qx-text-color);box-shadow:0 8px 28px rgba(0,0,0,.24);box-sizing:border-box;font:inherit";
    const title = document.createElement("strong");
    title.textContent = "স্লিপ টাইমার";
    title.style.cssText = "display:block;margin-bottom:10px;font-size:14px";
    qxTimerPopup.appendChild(title);
    const choices = document.createElement("div");
    choices.style.cssText = "display:grid;grid-template-columns:repeat(4,1fr);gap:6px";
    [15,30,45,60].forEach(minutes=>{
      const chip=document.createElement("button");
      chip.type="button"; chip.textContent=qxBnDigits(minutes);
      chip.style.cssText="min-height:38px;border:1px solid var(--qx-border);border-radius:10px;background:var(--qx-tile-bg);color:var(--qx-text-color);font:inherit";
      chip.onclick=()=>{ qxStartSleepTimer(minutes); qxCloseTimerPopup(); };
      choices.appendChild(chip);
    });
    qxTimerPopup.appendChild(choices);
    const custom=document.createElement("div");
    custom.style.cssText="display:flex;gap:7px;margin-top:10px;align-items:center";
    const input=document.createElement("input");
    input.type="number"; input.min="1"; input.max="180"; input.placeholder="মিনিট";
    input.setAttribute("aria-label","কাস্টম সময় মিনিটে");
    input.style.cssText="width:0;min-width:0;flex:1;height:38px;padding:0 10px;border:1px solid var(--qx-border);border-radius:10px;background:var(--qx-card-bg);color:var(--qx-text-color);font:inherit";
    const set=document.createElement("button");
    set.type="button"; set.textContent="চালু";
    set.style.cssText="height:38px;padding:0 14px;border:0;border-radius:10px;background:var(--qx-main-color);color:var(--qx-on-main);font:inherit";
    set.onclick=()=>{ const n=Number(input.value); if(Number.isInteger(n)&&n>=1&&n<=180){qxStartSleepTimer(n);qxCloseTimerPopup();}else if(window.showToast){window.showToast("১–১৮০ মিনিটের সময় দিন");} };
    custom.append(input,set); qxTimerPopup.appendChild(custom);
    if(qxAudioSleepTimerId){
      const cancel=document.createElement("button");
      cancel.type="button"; cancel.textContent="টাইমার বন্ধ";
      cancel.style.cssText="width:100%;height:36px;margin-top:9px;border:1px solid var(--qx-border);border-radius:10px;background:transparent;color:var(--qx-danger,var(--qx-text-color));font:inherit";
      cancel.onclick=()=>{qxCancelSleepTimer(true);qxCloseTimerPopup();};
      qxTimerPopup.appendChild(cancel);
    }
    qxTimerPopup.addEventListener("pointerenter",()=>{if(qxPopupHideTimer){clearTimeout(qxPopupHideTimer);qxPopupHideTimer=null;}});
    qxTimerPopup.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")qxScheduleTimerPopupHide();});
    document.body.appendChild(qxTimerPopup);
    const r=audioSpeedBtn.getBoundingClientRect();
    const p=qxTimerPopup.getBoundingClientRect();
    qxTimerPopup.style.left=Math.max(12,Math.min(window.innerWidth-p.width-12,r.left+r.width/2-p.width/2))+"px";
    qxTimerPopup.style.top=Math.max(12,r.top-p.height-8)+"px";
  }

  audioSpeedBtn.onclick = () => {
    if(qxSuppressTimerClick){ qxSuppressTimerClick=false; return; }
    if(qxAudioSleepTimerId){ qxCancelSleepTimer(true); return; }
    const idx=QX_AUDIO_SPEEDS.indexOf(qxAudioSpeed);
    const next=QX_AUDIO_SPEEDS[(idx+1)%QX_AUDIO_SPEEDS.length];
    qxSetAudioSpeed(next);
    qxUpdateTimerControl();
    qxClickFx(audioSpeedBtn);
  };

  const qxHasHover = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if(qxHasHover){
    audioSpeedBtn.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")qxOpenTimerPopup();});
    audioSpeedBtn.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")qxScheduleTimerPopupHide();});
  }
  audioSpeedBtn.addEventListener("pointerdown",e=>{
    if(e.pointerType!=="touch" && e.pointerType!=="pen") return;
    qxLongPressOpened=false;
    qxLongPressTimer=setTimeout(()=>{qxLongPressOpened=true;qxSuppressTimerClick=true;qxOpenTimerPopup();},550);
  });
  ["pointerup","pointercancel","pointerleave"].forEach(type=>audioSpeedBtn.addEventListener(type,()=>{
    if(qxLongPressTimer){clearTimeout(qxLongPressTimer);qxLongPressTimer=null;}
  }));
  audioSpeedBtn.addEventListener("contextmenu",e=>e.preventDefault());
  /* Keyboard: the up arrow opens the timer, Escape closes it. */
  audioSpeedBtn.addEventListener("keydown",e=>{
    if(e.key!=="ArrowUp") return;
    e.preventDefault(); qxOpenTimerPopup();
    if(!qxTimerPopup) return;
    qxTimerPopup.addEventListener("keydown",ev=>{ if(ev.key==="Escape"){ ev.stopPropagation(); qxCloseTimerPopup(); audioSpeedBtn.focus(); } });
    const first=qxTimerPopup.querySelector("button"); if(first) first.focus();
  });
  qxUpdateTimerControl();
}
document.getElementById("audioClose").onclick = stopAudio;
try{ qxInitAudioHide(); }catch(e){}
/* "ended" is listened to on both audio elements (the main one and the preload/crossfade one), so after a swap the new main element also auto-plays. */
function qxHandleAudioEnded(){
  if(qxStopsAfterCurrent()){
    qxSurahEndStop = false;
    qxSyncPlayButtons();
    if(window.showToast) window.showToast('সূরা শেষ, অডিও বন্ধ হয়েছে');
    return;
  }
  // [AUDIO: range repeat]
  if(typeof qxAudioRange!=="undefined" && qxAudioRange && qxAudioRangePlaylist !== currentPlaylist){
    qxClearAudioRange();
  }
  if(typeof qxAudioRange!=="undefined" && qxAudioRange && qxAudioRangePlaylist === currentPlaylist && currentPlayIdx >= 0){
    const {start, end, repeat} = qxAudioRange;
    if(currentPlayIdx >= start && currentPlayIdx <= end){
      if(currentPlayIdx < end){
        const nxt = currentPlayIdx + 1;
        if(!qxStartPreloadedNext(nxt, false)) playAyahAtIndex(nxt);
        return;
      } else {
        qxAudioRangeLoopCount++;
        if(qxAudioRangeLoopCount < repeat){
          if(!qxStartPreloadedNext(start, false)) playAyahAtIndex(start);
          return;
        } else {
          qxClearAudioRange();
        }
      }
    } else {
      qxClearAudioRange();
    }
  }
  if(qxAudioRepeatMode === 2 && currentPlayIdx >= 0 && currentPlayIdx < currentPlaylist.length){
    // Same ayah again: restart from the beginning without reloading, so there is almost no gap.
    try{
      audioObj.currentTime = 0;
      audioObj.play().catch(err => { if(!qxIsAbortError(err)) playAyahAtIndex(currentPlayIdx); });
    }catch(e){ playAyahAtIndex(currentPlayIdx); }
    return;
  }
  const hasNext = currentPlayIdx + 1 < currentPlaylist.length;
  if (qxAudioRepeatMode === 1 && currentPlaylist.length > 0) {
    const nextIndex = hasNext ? currentPlayIdx + 1 : 0;
    if(!qxStartPreloadedNext(nextIndex, false)) playAyahAtIndex(nextIndex);
    return;
  }
  if (autoPlayNext && hasNext) {
    // If the next ayah is already prepared, play it immediately (no fade); otherwise take the normal path.
    if(!qxStartPreloadedNext(currentPlayIdx + 1, false)) playAyahAtIndex(currentPlayIdx + 1);
  } else if(!(autoPlayNext && window.qxAudioListEnded && window.qxAudioListEnded())){
    audioPlayPause.textContent = "{{play_arrow}}";
  }
}
[audioObj, _nextAudioObj].forEach(aud => aud.addEventListener("ended", () => { if (aud === audioObj) qxHandleAudioEnded(); }));
/* Works out when to start the next ayah, just before the current one ends. */
[audioObj, _nextAudioObj].forEach(aud => {
  aud.addEventListener("timeupdate", () => { if (aud === audioObj) qxMaybeScheduleHandoff(); });
  aud.addEventListener("playing", () => { if (aud === audioObj) qxMaybeScheduleHandoff(); });
  ["pause", "seeking", "emptied", "waiting"].forEach(ev => aud.addEventListener(ev, () => { if (aud === audioObj) qxClearHandoffTimer(); }));
});

/* Keep every ayah card's play/pause quick button in step with the audio element */
function qxSyncPlayButtons(){
  const cur = currentPlayIdx >= 0 ? currentPlaylist[currentPlayIdx] : null;
  const playing = !!cur && !audioObj.paused && !audioObj.ended;
  document.querySelectorAll(".ayah-play-btn").forEach(b => {
    const mine = !!cur && Number(b.dataset.s) === cur.s.number && Number(b.dataset.a) === cur.no;
    const want = mine && playing ? "pause" : "play_arrow";
    if (b.dataset.state !== want) {
      b.dataset.state = want;
      b.textContent = "{{" + want + "}}";
      b.title = want === "pause" ? "বিরতি দিন" : "তেলাওয়াত শুনুন";
      b.setAttribute("aria-label", b.title);
    }
    b.classList.toggle("on", mine);
  });
}
[audioObj, _nextAudioObj].forEach(aud => ["play", "playing", "pause", "ended", "emptied", "error"].forEach(ev => aud.addEventListener(ev, qxSyncPlayButtons)));

/* [AUDIO-PROGRESS-AND-BACKGROUND] start */
/* progress, network, lock-screen, background check, blob revoke, pause check */
(function(){
  const seek=document.getElementById('audioSeek');
  const curEl=document.getElementById('audioCurrentTime');
  const durEl=document.getElementById('audioDuration');
  const status=document.getElementById('audioStatus');
  const fillEl=document.getElementById('audioProgressFill');
  if(!seek||!curEl||!durEl||!status) return;
  const getMain = ()=> audioObj;
  const bnTime=function(s){
    if(!Number.isFinite(s)||s<0) s=0;
    const m=Math.floor(s/60), sec=Math.floor(s%60);
    return toBn(m)+':'+toBn(String(sec).padStart(2,'0'));
  };
  const updateProgress=function(){
    const aud = getMain();
    const d=aud.duration, t=aud.currentTime||0;
    curEl.textContent=bnTime(t);
    if(Number.isFinite(d)&&d>0){
      durEl.textContent=bnTime(d);
      if(document.activeElement!==seek) seek.value=String(Math.round(t/d*1000));
      seek.disabled=false;
    }else{durEl.textContent='০:০০';seek.value='0';seek.disabled=true;}
    if(fillEl) fillEl.style.width=(Number(seek.value)/10)+'%';
  };
  seek.addEventListener('input',function(){
    const aud = getMain();
    if(Number.isFinite(aud.duration)&&aud.duration>0){
      aud.currentTime=(Number(seek.value)/1000)*aud.duration;
      updateProgress();
    }
  });
  function bindAud(aud){
    if(!aud || aud._qxP4Bound) return;
    aud._qxP4Bound = true;
    aud.addEventListener('timeupdate',function(){ if(aud===getMain()) updateProgress(); });
    aud.addEventListener('durationchange',function(){ if(aud===getMain()) updateProgress(); });
    aud.addEventListener('loadedmetadata',function(){
      if(aud!==getMain()) return;
      updateProgress();
      status.textContent='';
      // MediaMetadata
      try{
        const item=currentPlaylist[currentPlayIdx];
        if(item && 'mediaSession' in navigator && 'MediaMetadata' in window){
          navigator.mediaSession.metadata=new MediaMetadata({title:'আয়াত '+toBn(item.no),artist:getReciterName(currentReciter),album:item.s.englishName+' · Quranix'});
        }
      }catch(e){}
    });
    aud.addEventListener('waiting',function(){ if(aud===getMain() && !document.body.classList.contains('qx-mushaf-open')) status.textContent='অডিও লোড হচ্ছে…'; });  // the line would resize the Mushaf page
    aud.addEventListener('playing',function(){
      if(aud!==getMain()) return;
      status.textContent='';
      try{ if('mediaSession' in navigator) navigator.mediaSession.playbackState='playing'; }catch(e){}
      audioPlayPause.textContent='{{pause}}';
      // Make sure the room tone is off while playing

    });
    aud.addEventListener('pause',function(){
      if(aud!==getMain()) return;
      try{ if('mediaSession' in navigator && aud.src) navigator.mediaSession.playbackState='paused'; }catch(e){}
      // The status line stays empty during a pause.
      if(aud.src && !aud.ended){
        status.textContent='';
      }
    });
    aud.addEventListener('error',function(){
      if(aud!==getMain() || !aud.src) return;
      status.textContent=navigator.onLine?'অডিও পাওয়া যাচ্ছে না — আবার চেষ্টা করো':'ইন্টারনেট সংযোগ নেই';
      audioPlayPause.textContent='{{play_arrow}}';
    });
    aud.addEventListener('emptied',function(){
      if(aud!==getMain()) return;
      seek.value='0';seek.disabled=true;curEl.textContent='০:০০';durEl.textContent='০:০০';status.textContent='';
      if(fillEl) fillEl.style.width='0%';
      // Revoke the blob on emptied to prevent a memory leak
      qxSafeRevokeAudioSrc(aud);
    });
    aud.addEventListener('timeupdate',function(){
      if(aud!==getMain()) return;
      if('mediaSession' in navigator && navigator.mediaSession.setPositionState && Number.isFinite(aud.duration) && aud.duration>0){
        try{navigator.mediaSession.setPositionState({duration:aud.duration,playbackRate:aud.playbackRate,position:Math.min(aud.currentTime,aud.duration)});}catch(e){}
      }
    });
  }
  bindAud(audioObj);
  bindAud(_nextAudioObj);
  // Re-bind after swap
  const origRebind = window.qxRebindAudioEvents;
  window.qxRebindAudioEvents = function(){
    try{ if(origRebind) origRebind(); }catch(e){}
    bindAud(audioObj);
    bindAud(_nextAudioObj);
  };
  window.addEventListener('online',function(){if(status.textContent==='ইন্টারনেট সংযোগ নেই')status.textContent='সংযোগ ফিরে এসেছে';});
  window.addEventListener('offline',function(){const aud=getMain(); if(aud.paused)status.textContent='অফলাইন — সংরক্ষিত অডিও থাকলে চালানো যাবে';});
  // Audio should keep playing in the background; do not pause on visibilitychange
  document.addEventListener('visibilitychange',function(){
    // Explicitly do nothing - let audio continue
    // If browser pauses, try resume if was playing
    if(document.visibilityState === 'visible'){
      // No auto-resume, just ensure status correct
    }
  });
  function activateAyahMediaSession(){
    if(!('mediaSession' in navigator)) return;
    const session = navigator.mediaSession;
    const action = function(name, handler){ try{ session.setActionHandler(name, handler); }catch(e){} };
    const item = currentPlaylist[currentPlayIdx];
    try{
      if(item && 'MediaMetadata' in window){
        session.metadata = new MediaMetadata({
          title: 'আয়াত ' + toBn(item.no),
          artist: getReciterName(currentReciter),
          album: item.s.englishName + ' · Quranix'
        });
      }
      session.playbackState = getMain().paused ? 'paused' : 'playing';
    }catch(e){}
    action('play', function(){ getMain().play().catch(function(){}); });
    action('pause', function(){ getMain().pause(); });
    action('previoustrack', function(){ if(currentPlayIdx > 0) playAyahAtIndex(currentPlayIdx - 1); });
    action('nexttrack', function(){ if(currentPlayIdx + 1 < currentPlaylist.length) playAyahAtIndex(currentPlayIdx + 1); });
    action('seekto', function(details){
      try{
        const aud = getMain();
        if(details.fastSeek && 'fastSeek' in aud) aud.fastSeek(details.seekTime);
        else aud.currentTime = details.seekTime;
      }catch(e){}
    });
    action('seekbackward', function(details){ try{ getMain().currentTime = Math.max(0, getMain().currentTime - (details.seekOffset || 10)); }catch(e){} });
    action('seekforward', function(details){ try{ const aud=getMain(); aud.currentTime = Math.min(aud.duration || Infinity, aud.currentTime + (details.seekOffset || 10)); }catch(e){} });
  }
  window.qxActivateAyahMediaSession = activateAyahMediaSession;
  activateAyahMediaSession();
  updateProgress();
})();
/* [AUDIO-PROGRESS-AND-BACKGROUND] end */
/* [READER-PLAYER-MINIMIZE-ON-EXIT] start
 * When leaving the Surah/Juz reader, keep the active ayah audio running
 * and move its visible player bar into the shared floating audio button.
 */
(function(){
  "use strict";
  var wasReaderActive = document.body.classList.contains("reader-active");
  if (typeof MutationObserver === "undefined") return;
  var observer = new MutationObserver(function(){
    var isReaderActive = document.body.classList.contains("reader-active");
    if (wasReaderActive && !isReaderActive) {
      var bar = document.getElementById("audioBar");
      var floatEl = document.getElementById("audioFloat");
      var fullPageOpen = !!window.qxFullAudioPageOpen || !!document.querySelector(".qx-full-audio-page");
      if (!fullPageOpen && bar && bar.style.display === "block" && floatEl) {
        bar.style.display = "none";
        document.documentElement.classList.remove("qx-audio-open");
        document.body.classList.remove("qx-audio-open");
        floatEl.dataset.player = "ayah";
        if (typeof window.qxShowSharedAudioFloat === "function") window.qxShowSharedAudioFloat("ayah");
      }
    }
    wasReaderActive = isReaderActive;
  });
  observer.observe(document.body, { attributes:true, attributeFilter:["class"] });
})();
 /* [READER-PLAYER-MINIMIZE-ON-EXIT] end */