/* Full-screen ayah player: range repeat sheet and sleep-timer dial.
   Playback stays in ayah-audio.js; this file mirrors its buttons and calls its functions. */
(function(){
  if(!document.getElementById('audioBar')) return;
  const HINT_KEY = 'qx_timer_hint_off';
  const bn = v => String(v).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const $ = id => document.getElementById(id);
  const svg = d => '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  const DOWN = svg('M6 9l6 6 6-6'), CLOSE = svg('M6 6l12 12M18 6L6 18'), MOON = svg('M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z');
  const btn = (id, label, html, cls) => '<button type="button" id="' + id + '" class="' + (cls || 'qfp-ic') + '" aria-label="' + label + '">' + (html || '') + '</button>';
  const head = title => '<div class="qfp-head"><strong>' + title + '</strong>' + btn('', 'বন্ধ করুন', CLOSE, 'qfp-ic qfp-x') + '</div>';

  const root = document.createElement('div');
  root.className = 'qfp';
  root.hidden = true;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'অডিও প্লেয়ার');
  root.innerHTML =
    '<div class="qfp-top">' + btn('qfpDown', 'ছোট প্লেয়ার', DOWN) + '<span>' + btn('qfpMoon', 'স্লিপ টাইমার', MOON) + btn('qfpStop', 'অডিও বন্ধ', CLOSE) + '</span></div>' +
    '<div class="qfp-arch"><b id="qfpTitle"></b><span id="qfpArabic" dir="rtl" lang="ar"></span><small id="qfpReciter"></small></div>' +
    '<div class="qfp-medal" aria-hidden="true"><span lang="ar">القرآن</span></div>' +
    '<div class="qfp-timer-left" id="qfpLeft"></div>' +
    '<div class="qfp-seek"><input type="range" id="qfpSeek" min="0" max="1000" value="0" aria-label="অডিও অবস্থান"><div><span id="qfpNow"></span><span id="qfpTotal"></span></div></div>' +
    '<div class="qfp-ctrls">' + btn('qfpRepeat', 'আয়াত রেঞ্জ রিপিট') + btn('qfpPrev', 'আগের আয়াত') + btn('qfpPlay', 'চালু বা বিরতি', '', 'qfp-play') + btn('qfpNext', 'পরের আয়াত') + btn('qfpSpeed', 'গতি') + '</div>' +
    '<div class="qfp-sheet" id="qfpRange" hidden>' + head('রিপিট') +
      '<div class="qfp-wheels"><div class="qfp-range"><div><p>শুরু আয়াত</p><div class="qfp-wheel" id="qfpFrom" tabindex="0"></div></div><div><p>শেষ আয়াত</p><div class="qfp-wheel" id="qfpTo" tabindex="0"></div></div></div>' +
      '<div class="qfp-count"><p>কতবার</p><div class="qfp-wheel" id="qfpTimes" tabindex="0"></div></div></div>' +
      '<div class="qfp-row">' + btn('qfpRangeOff', 'রিপিট বন্ধ', 'বন্ধ করুন', 'qfp-chip') + btn('qfpRangeOn', 'রিপিট চালু', 'চালু করুন', 'qfp-go') + '</div></div>' +
    '<div class="qfp-sheet" id="qfpSleep" hidden>' + head('স্লিপ টাইমার') +
      '<svg class="qfp-dial" id="qfpDial" viewBox="0 0 200 200" role="slider" tabindex="0" aria-label="মিনিট" aria-valuemin="5" aria-valuemax="120"><circle class="qfp-track" cx="100" cy="100" r="80"/><circle class="qfp-arc" id="qfpArc" cx="100" cy="100" r="80" transform="rotate(-90 100 100)"/><circle class="qfp-knob" id="qfpKnob" r="11"/><text id="qfpMin" x="100" y="108"></text><text class="qfp-unit" x="100" y="132">মিনিট</text></svg>' +
      '<div class="qfp-hint" id="qfpHint"><span>গোল রেখা ঘুরিয়ে সময় ঠিক করুন</span>' + btn('qfpHintX', 'লেখাটি সরান', CLOSE, 'qfp-mini') + '</div>' +
      '<div class="qfp-hint" id="qfpHintAsk" hidden><span>আর কখনো দেখাবে না?</span>' + btn('qfpHintYes', 'হ্যাঁ, সরান', '✓', 'qfp-mini') + btn('qfpHintNo', 'না', CLOSE, 'qfp-mini') + '</div>' +
      '<div class="qfp-row">' + btn('qfpSurahEnd', 'সূরা শেষে বন্ধ', 'সূরা শেষে বন্ধ', 'qfp-chip') + btn('qfpTimerOn', 'টাইমার চালু', 'চালু করুন', 'qfp-go') + '</div>' +
      btn('qfpTimerOff', 'টাইমার বন্ধ', 'চলমান টাইমার বন্ধ করুন', 'qfp-off') + '</div>';
  document.body.appendChild(root);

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

  function sync(){
    if(root.hidden) return;
    const item = currentPlaylist[currentPlayIdx];
    $('qfpTitle').textContent = $('audioTitle').textContent;
    $('qfpReciter').textContent = $('audioReciterLabel').textContent;
    $('qfpArabic').textContent = (item && item.s.name) || '';
    [['qfpPrev','audioPrev'], ['qfpPlay','audioPlayPause'], ['qfpNext','audioNext']].forEach(([to, from]) => {
      if($(from) && $(to).innerHTML !== $(from).innerHTML) $(to).innerHTML = $(from).innerHTML;
    });
    $('qfpRepeat').innerHTML = $('audioRepeat').innerHTML;
    $('qfpRepeat').classList.toggle('on', !!qxAudioRange && qxAudioRangePlaylist === currentPlaylist);
    $('qfpSpeed').textContent = bn(qxAudioSpeed) + '×';
    $('qfpSeek').value = $('audioSeek').value;
    $('qfpNow').textContent = $('audioCurrentTime').textContent;
    $('qfpTotal').textContent = $('audioDuration').textContent;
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
  $('qfpDown').onclick = () => qxSetAudioExpanded(false);
  $('qfpStop').onclick = () => $('audioClose').click();
  [['qfpPrev','audioPrev'], ['qfpPlay','audioPlayPause'], ['qfpNext','audioNext'], ['qfpSpeed','audioTimerControl']].forEach(([a, b]) => {
    $(a).onclick = () => { $(b).click(); sync(); };
  });
  $('qfpSeek').addEventListener('input', () => {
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

  /* Sleep timer dial: 5 to 120 minutes in steps of 5. */
  let minutes = 30, surahEnd = false;
  const draw = () => {
    const turn = minutes / 120, angle = turn * 2 * Math.PI, length = 2 * Math.PI * 80;
    $('qfpArc').setAttribute('stroke-dasharray', (turn * length) + ' ' + length);
    $('qfpKnob').setAttribute('cx', 100 + 80 * Math.sin(angle));
    $('qfpKnob').setAttribute('cy', 100 - 80 * Math.cos(angle));
    $('qfpMin').textContent = bn(minutes);
    $('qfpDial').setAttribute('aria-valuenow', minutes);
    $('qfpSurahEnd').classList.toggle('on', surahEnd);
    $('qfpSurahEnd').setAttribute('aria-pressed', surahEnd ? 'true' : 'false');
    $('qfpDial').classList.toggle('off', surahEnd);
  };
  const turnTo = e => {
    const r = $('qfpDial').getBoundingClientRect();
    let a = Math.atan2(e.clientX - (r.left + r.width / 2), (r.top + r.height / 2) - e.clientY);
    if(a < 0) a += 2 * Math.PI;
    let next = Math.max(5, Math.round(a / (2 * Math.PI) * 24) * 5);
    if(Math.abs(next - minutes) > 60) next = minutes > 60 ? 120 : 5;   // Do not jump across the top.
    minutes = next; surahEnd = false; draw();
  };
  $('qfpDial').addEventListener('pointerdown', e => { $('qfpDial').setPointerCapture(e.pointerId); turnTo(e); });
  $('qfpDial').addEventListener('pointermove', e => { if($('qfpDial').hasPointerCapture(e.pointerId)) turnTo(e); });
  $('qfpDial').addEventListener('keydown', e => {
    const step = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5 }[e.key];
    if(!step) return;
    e.preventDefault();
    minutes = Math.min(120, Math.max(5, minutes + step)); surahEnd = false; draw();
  });
  const hintOff = () => { try{ return localStorage.getItem(HINT_KEY) === '1'; }catch(e){ return false; } };
  const showHint = (hint, ask) => { $('qfpHint').hidden = !hint; $('qfpHintAsk').hidden = !ask; };
  $('qfpHintX').onclick = () => showHint(false, true);
  $('qfpHintNo').onclick = () => showHint(true, false);
  $('qfpHintYes').onclick = () => { try{ localStorage.setItem(HINT_KEY, '1'); }catch(e){} showHint(false, false); };
  const openTimer = (target, standalone) => {
    closeSheets();
    timerTarget = target;
    surahEnd = false;
    showHint(!hintOff(), false);
    draw();
    const info = target.info();
    $('qfpTimerOff').hidden = !info.surahEnd && !info.minutes;
    if(standalone){ host.appendChild($('qfpSleep')); host.hidden = false; }
    $('qfpSleep').hidden = false;
  };
  window.qxOpenSleepSheet = target => openTimer(target, true);
  $('qfpMoon').onclick = () => openTimer(ayahTimer, false);
  $('qfpSurahEnd').onclick = () => { surahEnd = !surahEnd; draw(); };
  $('qfpTimerOn').onclick = () => {
    if(surahEnd) timerTarget.stopAtEnd(); else timerTarget.start(minutes);
    closeSheets(); sync();
  };
  $('qfpTimerOff').onclick = () => { timerTarget.off(); closeSheets(); sync(); };
})();
