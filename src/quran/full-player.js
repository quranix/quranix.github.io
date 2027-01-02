/* Full-screen ayah player: range repeat sheet and sleep-timer dial.
   Playback stays in ayah-audio.js; this file mirrors its buttons and calls its functions. */
(function(){
  if(!document.getElementById('audioBar')) return;
  const bn = v => String(v).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const $ = id => document.getElementById(id);
  const svg = d => '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  const DOWN = svg('M6 9l6 6 6-6'), CLOSE = svg('M6 6l12 12M18 6L6 18'), HOURGLASS = svg('M6 3h12M6 21h12M8 3v3c0 3 4 4 4 6s-4 3-4 6v3M16 3v3c0 3-4 4-4 6s4 3 4 6v3');
  const solid = d => '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + d + '"/></svg>';
  const PLAY = solid('M8 6.2c0-1 1.1-1.6 1.9-1.1l9 5.8c.8.5.8 1.7 0 2.2l-9 5.8c-.8.5-1.9-.1-1.9-1.1z');
  const PAUSE = solid('M8.5 5a2 2 0 0 1 2 2v10a2 2 0 0 1-4 0V7a2 2 0 0 1 2-2zm7 0a2 2 0 0 1 2 2v10a2 2 0 0 1-4 0V7a2 2 0 0 1 2-2z');
  const btn = (id, label, html, cls) => '<button type="button" id="' + id + '" class="' + (cls || 'qfp-ic') + '" aria-label="' + label + '">' + (html || '') + '</button>';
  const head = title => '<div class="qfp-head"><strong>' + title + '</strong>' + btn('', 'বন্ধ করুন', CLOSE, 'qfp-ic qfp-x') + '</div>';

  const root = document.createElement('div');
  root.className = 'qfp';
  root.hidden = true;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'অডিও প্লেয়ার');
  root.innerHTML =
    '<div class="qfp-top">' + btn('qfpDown', 'ভাসমান বাটনে ছোট করুন', DOWN) + btn('qfpMoon', 'স্লিপ টাইমার', HOURGLASS) + '</div>' +
    '<div class="qfp-names"><b id="qfpTitle"></b><small id="qfpReciter"></small></div>' +
    '<div class="qfp-orb" aria-hidden="true"><div class="qfp-eq" id="qfpEq"></div><div class="qfp-medal"><span lang="ar">القرآن</span></div></div>' +
    '<div class="qfp-timer-left" id="qfpLeft"></div>' +
    '<div class="qfp-seek"><input type="range" id="qfpSeek" min="0" max="1000" value="0" aria-label="অডিও অবস্থান"><div class="qfp-times"><span id="qfpNow"></span><span id="qfpEnd"></span></div></div>' +
    '<div class="qfp-ctrls">' + btn('qfpRepeat', 'আয়াত রেঞ্জ রিপিট') + btn('qfpPrev', 'আগের আয়াত') + btn('qfpPlay', 'চালু বা বিরতি', '', 'qfp-play') + btn('qfpNext', 'পরের আয়াত') + btn('qfpSpeed', 'গতি') + '</div>' +
    '<div class="qfp-sheet" id="qfpRange" hidden>' + head('রিপিট') +
      '<div class="qfp-wheels"><div class="qfp-range"><div><p>শুরু আয়াত</p><div class="qfp-wheel" id="qfpFrom" tabindex="0"></div></div><div><p>শেষ আয়াত</p><div class="qfp-wheel" id="qfpTo" tabindex="0"></div></div></div>' +
      '<div class="qfp-count"><p>কতবার</p><div class="qfp-wheel" id="qfpTimes" tabindex="0"></div></div></div>' +
      '<div class="qfp-row">' + btn('qfpRangeOff', 'রিপিট বন্ধ', 'বন্ধ করুন', 'qfp-chip') + btn('qfpRangeOn', 'রিপিট চালু', 'চালু করুন', 'qfp-go') + '</div></div>' +
    '<div class="qfp-sheet" id="qfpSleep" hidden>' + head('স্লিপ টাইমার') +
      '<svg class="qfp-dial" id="qfpDial" viewBox="0 0 200 200" role="slider" tabindex="0" aria-label="মিনিট" aria-valuemin="5" aria-valuemax="120"><circle class="qfp-ticks" cx="100" cy="100" r="90" transform="rotate(-90.25 100 100)"/><circle class="qfp-ticks qfp-ticks-long" cx="100" cy="100" r="90" transform="rotate(-90.32 100 100)"/><circle class="qfp-track" cx="100" cy="100" r="74"/><circle class="qfp-arc" id="qfpArc" cx="100" cy="100" r="74" transform="rotate(-90 100 100)"/><circle class="qfp-knob" id="qfpKnob" r="11"/><text id="qfpMin" x="100" y="108"></text><text class="qfp-unit" x="100" y="130">মিনিট</text></svg>' +
      '<p class="qfp-hint">গোল রেখা ঘুরিয়ে সময় ঠিক করুন</p>' +
      '<div class="qfp-row">' + btn('qfpSurahEnd', 'সূরা শেষে বন্ধ', 'সূরা শেষে বন্ধ', 'qfp-chip') + btn('qfpTimerOn', 'টাইমার চালু', 'চালু করুন', 'qfp-go') + '</div>' +
      btn('qfpTimerOff', 'টাইমার বন্ধ', 'চলমান টাইমার বন্ধ করুন', 'qfp-off') + '</div>';
  document.body.appendChild(root);

  /* Decorative bars: they move while audio plays, without reading the audio signal. */
  $('qfpEq').innerHTML = Array.from({ length: 48 }, (_, i) =>
    '<i style="--a:' + i * 7.5 + 'deg;--t:' + (0.6 + (i * 7 % 11) / 16).toFixed(2) + 's;--w:-' + (i * 5 % 13 / 10) + 's"></i>').join('');

  const sheets = [$('qfpRange'), $('qfpSleep')];
  /* The same timer sheet also serves the full-surah page, shown over it in a bare host. */
  const host = document.createElement('div');
  host.className = 'qfp qfp-solo';
  host.hidden = true;
  document.body.appendChild(host);
  const ayahTimer = {
    start: m => window.qxStartAudioSleepTimer(m),
    stopAtEnd: () => window.qxStopAtSurahEnd(),
    off: () => window.qxCancelAudioSleepTimer(true),
    info: () => window.qxAudioTimerInfo()
  };
  let timerTarget = ayahTimer;
  const closeSheets = () => {
    sheets.forEach(s => { s.hidden = true; });
    if($('qfpSleep').parentNode === host) root.appendChild($('qfpSleep'));
    host.hidden = true;
  };
  host.addEventListener('click', e => { if(e.target === host) closeSheets(); });

  const paintSeek = () => { $('qfpSeek').style.setProperty('--p', $('qfpSeek').value / 10 + '%'); };
  function sync(){
    if(root.hidden) return;
    const item = currentPlaylist[currentPlayIdx];
    $('qfpTitle').textContent = item ? item.s.englishName + ', আয়াত ' + bn(item.no) : $('audioTitle').textContent;
    $('qfpReciter').textContent = $('audioReciterLabel').textContent;
    [['qfpPrev','audioPrev'], ['qfpNext','audioNext']].forEach(([to, from]) => {
      if($(from) && $(to).innerHTML !== $(from).innerHTML) $(to).innerHTML = $(from).innerHTML;
    });
    const state = audioObj.paused ? 'play' : 'pause';
    if($('qfpPlay').dataset.state !== state){
      $('qfpPlay').dataset.state = state;
      $('qfpPlay').innerHTML = state === 'play' ? PLAY : PAUSE;
    }
    $('qfpRepeat').innerHTML = $('audioRepeat').innerHTML;
    $('qfpRepeat').classList.toggle('on', !!qxAudioRange && qxAudioRangePlaylist === currentPlaylist);
    $('qfpSpeed').textContent = bn(qxAudioSpeed) + '×';
    $('qfpSeek').value = $('audioSeek').value;
    paintSeek();
    $('qfpNow').textContent = $('audioCurrentTime').textContent;
    $('qfpEnd').textContent = $('audioDuration').textContent;
    const timer = window.qxAudioTimerInfo ? window.qxAudioTimerInfo() : { minutes: 0, surahEnd: false };
    $('qfpLeft').textContent = timer.surahEnd ? 'সূরা শেষে বন্ধ হবে' : timer.minutes ? bn(timer.minutes) + ' মিনিট পরে বন্ধ হবে' : '';
    $('qfpTimerOff').hidden = !timer.surahEnd && !timer.minutes;
    root.classList.toggle('playing', !audioObj.paused);
  }

  let ticker = null;
  window.qxToggleFullPlayer = open => {
    if(open === !root.hidden) return;
    root.hidden = !open;
    closeSheets();
    clearInterval(ticker);
    if(open){ sync(); ticker = setInterval(sync, 250); $('qfpDown').focus(); }
  };
  $('qfpDown').onclick = () => { qxSetAudioExpanded(false); $('audioHide').click(); };
  [['qfpPrev','audioPrev'], ['qfpPlay','audioPlayPause'], ['qfpNext','audioNext'], ['qfpSpeed','audioTimerControl']].forEach(([a, b]) => {
    $(a).onclick = () => { $(b).click(); sync(); };
  });
  $('qfpSeek').addEventListener('input', () => {
    paintSeek();
    if(isFinite(audioObj.duration)) audioObj.currentTime = audioObj.duration * $('qfpSeek').value / 1000;
  });
  root.querySelectorAll('.qfp-x').forEach(b => { b.onclick = closeSheets; });
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape' && !host.hidden){ closeSheets(); return; }
    if(e.key !== 'Escape' || root.hidden) return;
    if(sheets.some(s => !s.hidden)) closeSheets(); else qxSetAudioExpanded(false);
  });

  /* Scroll pickers: the value in the middle row is the selected one. */
  const ROW = 40;
  const fill = (id, labels, index) => {
    const el = $(id);
    el.innerHTML = '<i></i>' + labels.map(l => '<span>' + l + '</span>').join('') + '<i></i>';
    el.scrollTop = index * ROW;
  };
  const picked = id => Math.round($(id).scrollTop / ROW);
  $('qfpRange').addEventListener('click', e => {
    const row = e.target.closest('.qfp-wheel span');
    if(row) row.parentNode.scrollTo({ top: row.offsetTop - ROW, behavior: 'smooth' });
  });
  $('qfpRepeat').onclick = () => {
    const list = currentPlaylist;
    if(!list.length) return;
    const many = list.some(i => i.s.number !== list[0].s.number);
    const labels = list.map(i => many ? bn(i.s.number) + ':' + bn(i.no) : bn(i.no));
    const active = qxAudioRange && qxAudioRangePlaylist === list;
    closeSheets();
    $('qfpRange').hidden = false;
    fill('qfpFrom', labels, active ? qxAudioRange.start : Math.max(0, currentPlayIdx));
    fill('qfpTo', labels, active ? qxAudioRange.end : Math.max(0, currentPlayIdx));
    fill('qfpTimes', Array.from({ length: 99 }, (_, i) => bn(i + 1)), (active ? qxAudioRange.repeat : 2) - 1);
    $('qfpRangeOff').disabled = !active;
  };
  $('qfpRangeOn').onclick = () => {
    const a = picked('qfpFrom'), b = picked('qfpTo');
    if(!qxSetAudioRange(a, b, picked('qfpTimes') + 1)) return;
    playAyahAtIndex(Math.min(a, b));
    closeSheets();
  };
  $('qfpRangeOff').onclick = () => { qxClearAudioRange(); closeSheets(); sync(); };

  /* Sleep timer dial: 5 to 120 minutes, one tick mark per minute. */
  let minutes = 30, tickCtx = null;
  const draw = () => {
    const turn = minutes / 120, angle = turn * 2 * Math.PI, length = 2 * Math.PI * 74;
    $('qfpArc').setAttribute('stroke-dasharray', (turn * length) + ' ' + length);
    $('qfpKnob').setAttribute('cx', 100 + 74 * Math.sin(angle));
    $('qfpKnob').setAttribute('cy', 100 - 74 * Math.cos(angle));
    $('qfpMin').textContent = bn(minutes);
    $('qfpDial').setAttribute('aria-valuenow', minutes);
  };
  const tick = () => {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if(!Ctx) return;
    try{
      tickCtx = tickCtx || new Ctx();
      if(tickCtx.state === 'suspended') tickCtx.resume().catch(() => {});
      const osc = tickCtx.createOscillator(), gain = tickCtx.createGain(), t = tickCtx.currentTime;
      osc.frequency.value = 1800;
      gain.gain.setValueAtTime(.06, t);
      gain.gain.exponentialRampToValueAtTime(.001, t + .03);
      osc.connect(gain).connect(tickCtx.destination);
      osc.start(t); osc.stop(t + .035);
    }catch(e){}
  };
  const setMinutes = value => {
    const next = Math.min(120, Math.max(5, value));
    if(next === minutes) return;
    minutes = next; draw(); tick();
  };
  const turnTo = e => {
    const r = $('qfpDial').getBoundingClientRect();
    let a = Math.atan2(e.clientX - (r.left + r.width / 2), (r.top + r.height / 2) - e.clientY);
    if(a < 0) a += 2 * Math.PI;
    let next = Math.max(5, Math.round(a / (2 * Math.PI) * 120));
    if(Math.abs(next - minutes) > 60) next = minutes > 60 ? 120 : 5;   // Do not jump across the top.
    setMinutes(next);
  };
  $('qfpDial').addEventListener('pointerdown', e => { $('qfpDial').setPointerCapture(e.pointerId); turnTo(e); });
  $('qfpDial').addEventListener('pointermove', e => { if($('qfpDial').hasPointerCapture(e.pointerId)) turnTo(e); });
  $('qfpDial').addEventListener('keydown', e => {
    const step = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[e.key];
    if(!step) return;
    e.preventDefault();
    setMinutes(minutes + step);
  });
  /* The sheet always sits on the dim host, so a tap outside closes it. */
  const openTimer = target => {
    closeSheets();
    timerTarget = target;
    draw();
    const info = target.info();
    $('qfpTimerOff').hidden = !info.surahEnd && !info.minutes;
    host.appendChild($('qfpSleep')); host.hidden = false;
    $('qfpSleep').hidden = false;
  };
  window.qxOpenSleepSheet = openTimer;
  $('qfpMoon').onclick = () => openTimer(ayahTimer);
  $('qfpSurahEnd').onclick = () => { timerTarget.stopAtEnd(); closeSheets(); sync(); };
  $('qfpTimerOn').onclick = () => {
    timerTarget.start(minutes);
    closeSheets(); sync();
  };
  $('qfpTimerOff').onclick = () => { timerTarget.off(); closeSheets(); sync(); };
})();
