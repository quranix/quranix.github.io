// [PAGE: Tasbih (+ duaTabs)] start
/* --- Tasbih --- */
const DHIKR = [["sub","সুবহানাল্লাহ","سُبْحَانَ اللَّهِ"],["ham","আলহামদুলিল্লাহ","الْحَمْدُ لِلَّهِ"],["akb","আল্লাহু আকবার","اللَّهُ أَكْبَرُ"],["free","ফ্রি",""]];
function duaTabs(cur){
  const w = mk("div","p3-tabs");
  [["dua","দোয়া"],["tasbih","তাসবিহ"]].forEach(([k,t]) => {
    const b = mk("button", k === cur ? "on" : "", t);
    b.onclick = () => { if (k !== cur) setMode(k); };
    w.appendChild(b);
  });
  return w;
}
let ts = lsGet("tasbih", { k:"sub", c:{ sub:0, ham:0, akb:0, free:0 }, t:33, sound:false, vibration:true });
if (!ts.c) ts.c = {};
if (typeof ts.sound !== "boolean") ts.sound = false;
if (typeof ts.vibration !== "boolean") ts.vibration = true;
function qxTasbihPlayCountSound(cycleDone){
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = window.__qxTasbihAudioContext || (window.__qxTasbihAudioContext = new AudioCtx());
    if (ctx.state === "suspended") ctx.resume().catch(function(){});
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = "sine";
    osc.frequency.setValueAtTime(cycleDone ? 1046 : 740, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.07, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  } catch(e){}
}
/* Tasbih vibration: the old 12 ms is not noticeable on many devices, so 40 ms is used. If vibration is unsupported
   (for example iPhone/Safari or some desktop browsers), the user is told once per session. Sound is separate and unaffected here. */
function qxTasbihVibrationSupported(){ return typeof navigator.vibrate === "function"; }
function qxTasbihVibrate(cycleDone){
  if (!qxTasbihVibrationSupported()) {
    if (!window.__qxTasbihVibWarned) {
      window.__qxTasbihVibWarned = true;
      try { if (typeof showToast === "function") showToast("এই ডিভাইস বা ব্রাউজারে কম্পন সমর্থিত নয়"); } catch(e){}
    }
    return false;
  }
  try { return navigator.vibrate(cycleDone ? [150, 80, 150] : 40) !== false; } catch(e){ return false; }
}
window.qxTasbihVibrationSupported = qxTasbihVibrationSupported;
function renderTasbih(){
  const featureControls=document.getElementById("quranFeatureControls");
  if(featureControls) featureControls.style.display="none";

  showOther("তাসবিহ");
  app.appendChild(duaTabs("tasbih"));
  app.appendChild(qxPageHero("tasbih", "", "তাসবিহ"));
  const page = mk("div", "qx-sec-page qx-tsb qx-tsb-page");
  const cur = DHIKR.find(d => d[0] === ts.k) || DHIKR[0];

  // The Arabic dhikr, the round counter and the target controls share one full-width card.
  const ph = mk("div", "ayah qx-sec-card qx-tsb-phrase");
  if (cur[2]) {
    const ar = mk("div", "ar", cur[2]);
    ar.dir = "rtl"; ar.lang = "ar";
    ph.appendChild(ar);
  } else {
    ph.appendChild(mk("div", "bn", "নিজের পছন্দমতো জিকির গণনা করুন"));
  }

  // Round counter: a progress ring around it.
  const wrap = mk("div", "qx-tsb-wrap");
  const C = 2 * Math.PI * 88;
  const btn = mk("button", "qx-tsb-btn");
  btn.type = "button";
  btn.setAttribute("aria-label", cur[1] + " — গণনা করতে চাপুন");
  btn.innerHTML = '<svg viewBox="0 0 200 200" aria-hidden="true"><circle class="qx-tsb-track" cx="100" cy="100" r="88"/><circle class="qx-tsb-arc" cx="100" cy="100" r="88" transform="rotate(-90 100 100)"/></svg>';
  const arc = btn.querySelector(".qx-tsb-arc");
  arc.style.strokeDasharray = C.toFixed(2);
  const inner = mk("span", "qx-tsb-in"), cnt = mk("span", "qx-tsb-count"), sub = mk("small");
  inner.appendChild(cnt); inner.appendChild(sub); btn.appendChild(inner);
  let prevFrac = null;
  const upd = () => {
    const c = ts.c[ts.k] || 0, t = ts.t;
    cnt.textContent = toBn(c);
    const frac = t ? (c === 0 ? 0 : ((c - 1) % t + 1) / t) : (c ? 1 : 0);
    // When a cycle restarts the ring would sweep backwards; jump it instead so it stays smooth.
    if (prevFrac !== null && frac < prevFrac) {
      arc.style.transition = "none";
      arc.style.strokeDashoffset = (C * (1 - frac)).toFixed(2);
      void arc.getBoundingClientRect();
      arc.style.transition = "";
    } else {
      arc.style.strokeDashoffset = (C * (1 - frac)).toFixed(2);
    }
    arc.classList.toggle("empty", frac === 0);
    prevFrac = frac;
    sub.textContent = t ? "চক্র " + toBn(Math.floor(c / t)) + " · লক্ষ্য " + toBn(t) : "অসীম গণনা";
  };
  btn.onclick = () => {
    const c = (ts.c[ts.k] || 0) + 1; ts.c[ts.k] = c; lsSet("tasbih", ts); upd();
    cnt.classList.remove("tap"); void cnt.offsetWidth; cnt.classList.add("tap");
    btn.classList.remove("ripple"); void btn.offsetWidth; btn.classList.add("ripple");
    const cycleDone = !!(ts.t && c % ts.t === 0);
    if (ts.sound) qxTasbihPlayCountSound(cycleDone);
    if (ts.vibration) qxTasbihVibrate(cycleDone);
    if (cycleDone) { btn.classList.remove("cycle-done"); void btn.offsetWidth; btn.classList.add("cycle-done"); }
  };
  upd();
  wrap.appendChild(btn);
  ph.appendChild(wrap);

  // Target and reset
  const ctl = mk("div", "qx-tsb-ctl");
  [33, 99, 100, 0].forEach(n => {
    const b = mk("button", "qx-tsb-opt" + (ts.t === n ? " on" : ""), n ? toBn(n) : "∞");
    b.type = "button";
    b.setAttribute("aria-pressed", ts.t === n ? "true" : "false");
    b.onclick = () => { ts.t = n; lsSet("tasbih", ts); renderTasbih(); };
    ctl.appendChild(b);
  });
  const rs = mk("button", "qx-tsb-opt danger", "{{refresh}} রিসেট");
  rs.type = "button";
  rs.onclick = () => { window.qxShowConfirm("এই জিকিরের গণনা শূন্য করবেন?", function(){ ts.c[ts.k] = 0; lsSet("tasbih", ts); renderTasbih(); }, null, { title:"গণনা শূন্য করুন", okLabel:"শূন্য করুন", danger:true }); };
  ctl.appendChild(rs);
  ph.appendChild(ctl);
  page.appendChild(ph);
  app.appendChild(page);
}
window.qxGetTasbihDhikr = function(){
  return DHIKR.map(function(d){ return { key:d[0], name:d[1], count:toBn(ts.c[d[0]] || 0), selected:d[0] === ts.k }; });
};
window.qxSelectTasbihDhikr = function(key){
  if (!DHIKR.some(function(d){ return d[0] === key; })) return false;
  ts.k = key; lsSet("tasbih", ts); renderTasbih(); return true;
};
window.qxGetTasbihFeedbackSettings = function(){ return { sound:ts.sound === true, vibration:ts.vibration !== false, vibrationSupported:qxTasbihVibrationSupported() }; };
window.qxSetTasbihFeedbackSettings = function(settings){
  ts.sound = !!(settings && settings.sound);
  ts.vibration = !!(settings && settings.vibration);
  lsSet("tasbih", ts); return true;
};
// [PAGE: Tasbih (+ duaTabs)] end