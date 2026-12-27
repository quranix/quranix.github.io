// [PAGE: Qibla] start
/* --- Qibla bearing and distance (great-circle bearing) --- */
function calcQiblaInfo(lat, lng){
  const kLat = 21.422487 * D2R;
  const kLng = 39.826206 * D2R;
  const pLat = lat * D2R;
  const pLng = lng * D2R;
  const dLng = kLng - pLng;
  const y = Math.sin(dLng);
  const x = Math.cos(pLat) * Math.tan(kLat) - Math.sin(pLat) * Math.cos(dLng);
  let deg = Math.atan2(y, x) / D2R;
  deg = (deg + 360) % 360;

  // Haversine distance to Kaaba in km
  const R = 6371;
  const a = Math.sin((kLat - pLat)/2)**2 + Math.cos(pLat)*Math.cos(kLat)*Math.sin(dLng/2)**2;
  const dist = Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  return { deg: Math.round(deg * 10) / 10, dist };
}

let compassCleanup = null;
function stopCompass(){
  if (compassCleanup) { compassCleanup(); compassCleanup = null; }
}

function renderQiblaView(){
  stopCompass();
  app.appendChild(qxPageHero("qibla", "explore", "কিবলা", "কাবার দিক খুঁজুন"));
  const qInfo = calcQiblaInfo(loc.lat, loc.lng);
  const card = mk("div", "p3-card qibla-box");
  card.appendChild(mk("b", null, `{{place}} ${loc.n} (${toBn(loc.lat)}°, ${toBn(loc.lng)}°)`));
  card.appendChild(mk("div", "note", `কাবা শরীফের দিক: উত্তর দিক থেকে ${toBn(qInfo.deg)}° · দূরত্ব: প্রায় ${toBn(qInfo.dist)} কি.মি.`));

  const dial = mk("div", "compass-dial");
  const ring = mk("div", "compass-ring");
  const mN = mk("span", "compass-mark n", "N");
  const mS = mk("span", "compass-mark s", "S");
  const mE = mk("span", "compass-mark e", "E");
  const mW = mk("span", "compass-mark w", "W");
  ring.appendChild(mN); ring.appendChild(mS); ring.appendChild(mE); ring.appendChild(mW);

  const pointer = mk("div", "kaaba-pointer");
  pointer.style.transform = `rotate(${qInfo.deg}deg)`;
  const badge = mk("div", "kaaba-badge", "🕋");
  badge.setAttribute("aria-label", "কিবলা"); badge.setAttribute("role", "img");
  const needle = mk("div", "kaaba-needle");
  pointer.appendChild(badge);
  pointer.appendChild(needle);
  ring.appendChild(pointer);

  const center = mk("div", "compass-center");
  dial.appendChild(ring);
  dial.appendChild(center);
  card.appendChild(dial);

  const sensorStatus = mk("div", "note", "ফোনটি সমতল রাখুন। সেন্সর চালু করতে নিচের বোতামে চাপ দিন; সেন্সর না থাকলে উপরের নির্ণীত ডিগ্রি অনুসরণ করুন।");
  card.appendChild(sensorStatus);

  const btnRow = mk("div", "qibla-actions");
  btnRow.style.width = "100%";
  const sensorBtn = mk("button", null, "{{explore}} সেন্সর চালু করুন");
  const gpsBtn = mk("button", null, "{{place}} GPS আপডেট");
  gpsBtn.onclick = () => useGps(sensorStatus);

  let compassHasHeading = false;
  const attachOrientation = () => {
    stopCompass();
    compassHasHeading = false;
    sensorStatus.textContent = "সেন্সর সংযোগ হয়েছে। উত্তর দিক নির্ণয় করা হচ্ছে—ফোনটি সমতল রাখুন।";
    const handler = (e) => {
      let heading = null;
      if (typeof e.webkitCompassHeading === "number" && Number.isFinite(e.webkitCompassHeading)) {
        heading = e.webkitCompassHeading;
      } else if (e.absolute === true && typeof e.alpha === "number" && Number.isFinite(e.alpha)) {
        const screenAngle = (window.screen && window.screen.orientation && Number.isFinite(window.screen.orientation.angle))
          ? window.screen.orientation.angle
          : (typeof window.orientation === "number" ? window.orientation : 0);
        heading = (360 - e.alpha + screenAngle + 360) % 360;
      }
      // Relative alpha has no north reference, so never treat it as a compass bearing.
      if (heading === null || !Number.isFinite(heading)) {
        if (!compassHasHeading && typeof e.alpha === "number" && e.absolute !== true) {
          sensorStatus.textContent = "সেন্সর পাওয়া গেছে, কিন্তু উত্তরমুখী (absolute) দিক পাওয়া যাচ্ছে না। ডিভাইসের কম্পাস/লোকেশন অনুমতি পরীক্ষা করুন।";
        }
        return;
      }
      compassHasHeading = true;
      heading = (heading + 360) % 360;
      ring.style.transform = "rotate(" + (-heading) + "deg)";
      const diff = Math.abs(((heading - qInfo.deg + 540) % 360) - 180);
      dial.classList.toggle("qibla-aligned", diff <= 6);
      sensorBtn.textContent = "{{check_circle:f}} সেন্সর সক্রিয়";
      sensorStatus.textContent = diff <= 6
        ? "{{check_circle:f}} আপনি কিবলার দিকে আছেন (" + toBn(Math.round(heading)) + "°)"
        : "ডিভাইসের দিক: " + toBn(Math.round(heading)) + "° · কিবলা: " + toBn(qInfo.deg) + "°";
    };
    window.addEventListener("deviceorientationabsolute", handler, true);
    window.addEventListener("deviceorientation", handler, true);
    compassCleanup = () => {
      window.removeEventListener("deviceorientationabsolute", handler, true);
      window.removeEventListener("deviceorientation", handler, true);
    };
  };

  sensorBtn.onclick = async () => {
    if (typeof DeviceOrientationEvent === "undefined") {
      sensorStatus.textContent = "এই ব্রাউজারে কম্পাস সেন্সর সাপোর্ট নেই। উপরে দেখানো কিবলা ডিগ্রি অনুসরণ করুন।";
      return;
    }
    if (typeof DeviceOrientationEvent.requestPermission === "function") {
      try {
        const perm = await DeviceOrientationEvent.requestPermission();
        if (perm !== "granted") {
          sensorStatus.textContent = "কম্পাস সেন্সরের অনুমতি দেওয়া হয়নি। ব্রাউজার/ডিভাইস সেটিংসে Motion & Orientation অনুমতি দিন।";
          return;
        }
      } catch(e) {
        sensorStatus.textContent = "সেন্সর অনুমতি নেওয়া যায়নি। পেজটি HTTPS-এ খুলে আবার চেষ্টা করুন।";
        return;
      }
    }
    attachOrientation();
    sensorBtn.textContent = "সেন্সর সংযোগ হচ্ছে…";
  };

  // Android and supporting browsers need no permission prompt: the sensor connects as soon as the page opens.
  // On iOS, when requestPermission exists, the user must tap a button.
  if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission !== "function") {
    attachOrientation();
    sensorBtn.textContent = "সেন্সর সংযোগ হচ্ছে…";
  } else if (typeof DeviceOrientationEvent === "undefined") {
    sensorStatus.textContent = "এই ব্রাউজারে কম্পাস সেন্সর সাপোর্ট নেই। উপরে দেখানো কিবলা ডিগ্রি অনুসরণ করুন।";
  }

  btnRow.appendChild(sensorBtn);
  btnRow.appendChild(gpsBtn);
  card.appendChild(btnRow);
  app.appendChild(card);
}
// [PAGE: Qibla] end