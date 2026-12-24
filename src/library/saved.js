

/* --- Saved: bookmarks and favorites are one feature ---
   items: {c:"quran|hadith|dua", id, f: folder id or null, ts, snap}, folders: {id, name} */
let saved = lsGet("saved", null);
if (!saved || !Array.isArray(saved.items) || !Array.isArray(saved.folders)) {
  saved = { items: [], folders: [] };
  lsGet("bm", []).forEach(k => saved.items.push({ c: "quran", id: k, f: null, ts: Date.now() }));
  lsSet("saved", saved);
}
function qxSaveStore(){ lsSet("saved", saved); }
function savedFind(c, id){ return saved.items.find(x => x.c === c && x.id === id); }
function savedHas(c, id){ return !!savedFind(c, id); }
function savedToggle(c, id, snap){
  const i = saved.items.findIndex(x => x.c === c && x.id === id);
  if (i >= 0) saved.items.splice(i, 1); else saved.items.push({ c: c, id: id, f: null, ts: Date.now(), snap: snap || null, label: null, color: null });
  qxSaveStore();
  return i < 0;
}
function qxSavedFromBackup(d){
  if (!d || typeof d !== "object" || Array.isArray(d)) return null;

  if (d.saved !== undefined) {
    const raw = d.saved;
    if (!raw || typeof raw !== "object" || Array.isArray(raw) ||
        !Array.isArray(raw.items) || !Array.isArray(raw.folders) ||
        raw.items.length > 10000 || raw.folders.length > 500) return null;

    const folders = [];
    const folderIds = new Set();
    for (const folder of raw.folders) {
      if (!folder || typeof folder !== "object" || Array.isArray(folder) ||
          typeof folder.id !== "string" || !/^[A-Za-z0-9_-]{1,80}$/.test(folder.id) ||
          typeof folder.name !== "string" || !folder.name.trim() || folder.name.trim().length > 80 ||
          folderIds.has(folder.id)) return null;
      folderIds.add(folder.id);
      folders.push({ id: folder.id, name: folder.name.trim() });
    }

    const items = [];
    for (const item of raw.items) {
      if (!item || typeof item !== "object" || Array.isArray(item) ||
          !["quran", "hadith", "dua"].includes(item.c) ||
          typeof item.id !== "string" || !item.id.trim() || item.id.length > 160 ||
          /[\u0000-\u001f\u007f]/.test(item.id)) return null;

      if (item.c === "quran") {
        const parts = item.id.split(":");
        const surah = Number(parts[0]), ayah = Number(parts[1]);
        if (parts.length !== 2 || !Number.isInteger(surah) || surah < 1 || surah > 114 ||
            !Number.isInteger(ayah) || ayah < 1 || ayah > 286) return null;
      }

      const cleanItem = {
        c: item.c,
        id: item.id.trim(),
        f: typeof item.f === "string" && folderIds.has(item.f) ? item.f : null,
        ts: Number.isFinite(item.ts) ? item.ts : Date.now(),
        label: typeof item.label === "string" ? item.label.trim().slice(0, 80) : null,
        color: ["yellow", "green", "blue", "pink", "purple"].includes(item.color) ? item.color : null
      };

      if (item.snap && typeof item.snap === "object" && !Array.isArray(item.snap)) {
        const snap = {};
        const stringLimits = {
          title: 500, ar: 20000, bn: 20000, en: 4000,
          ref: 4000, src: 4000, book: 200
        };
        Object.keys(stringLimits).forEach(function(key) {
          if (typeof item.snap[key] === "string") {
            snap[key] = item.snap[key].slice(0, stringLimits[key]);
          }
        });
        ["chapter", "hid"].forEach(function(key) {
          const value = item.snap[key];
          if (Number.isFinite(value) || (typeof value === "string" && value.length <= 80)) {
            snap[key] = value;
          }
        });
        cleanItem.snap = snap;
      } else {
        cleanItem.snap = null;
      }
      items.push(cleanItem);
    }
    return { items: items, folders: folders };
  }

  if (d.bm !== undefined) {
    if (!Array.isArray(d.bm) || d.bm.length > 10000 ||
        d.bm.some(function(key) {
          if (typeof key !== "string") return true;
          const parts = key.split(":");
          const surah = Number(parts[0]), ayah = Number(parts[1]);
          return parts.length !== 2 || !Number.isInteger(surah) || surah < 1 || surah > 114 ||
            !Number.isInteger(ayah) || ayah < 1 || ayah > 286;
        })) return null;
    return {
      items: d.bm.map(k => ({ c: "quran", id: k, f: null, ts: Date.now(), snap: null })),
      folders: []
    };
  }
  return null;
}
// [PAGE: Saved (+ sheet/confirm helpers)] start
/* --- Saved page --- */
var savedView = "cat";
var savedFolder = null;
var savedNavStack = [];
function qxSavedBack(){
  if(savedNavStack.length){
    const previous=savedNavStack.pop();
    savedView=previous.view;
    savedFolder=previous.folder;
  }else if(savedFolder){
    savedFolder=null;
  }else if(savedView!=="cat"){
    savedView="cat";
  }else return false;
  renderSaved();
  return true;
}
function qxSavedNavigate(view, folder){
  const nextView=view||savedView;
  const nextFolder=folder||null;
  if(nextView===savedView && nextFolder===savedFolder)return;
  savedNavStack.push({view:savedView,folder:savedFolder});
  if(window.qxNav)qxNav.pushSubPage(qxSavedBack,"saved:"+nextView+":"+(nextFolder||""));
  savedView=nextView;
  savedFolder=nextFolder;
  renderSaved();
  if(window.qxNav)qxNav.commitCurrentPageState();
}
function qxSavedGoBack(){
  if(typeof window.qxHandleBackAction==="function")window.qxHandleBackAction();
  else qxSavedBack();
}
window.qxResetSavedNavigation=function(){savedNavStack=[];};
window.qxSavedGetNavigationState=function(){return {view:savedView,folder:savedFolder};};
window.qxSavedRestore=function(state){
  savedNavStack=[];
  savedView=state && state.view ? state.view : "cat";
  savedFolder=state && state.folder ? state.folder : null;
  renderSaved();
};
function qxMoveItem(it, after){
  qxSheet("ফোল্ডার বাছাই করুন", function(box, close){
    const list = mk("div", "qx-list");
    [[null, "ফোল্ডার ছাড়া"]].concat(saved.folders.map(f => [f.id, f.name])).forEach(function(o){
      const cur = (o[0] === null && !it.f) || o[0] === it.f;
      list.appendChild(qxRow(cur ? "check" : "folder_open", o[1], "", function(){ it.f = o[0]; qxSaveStore(); close(); showToast("সরানো হয়েছে"); after(); }));
    });
    box.appendChild(list);
    const nf = mk("button", "qx-btn", "নতুন ফোল্ডার বানান"); nf.type = "button";
    nf.onclick = function(){ close(); qxAskName("নতুন ফোল্ডার", "", function(name){ const f = { id: "f" + Date.now(), name: name }; saved.folders.push(f); it.f = f.id; qxSaveStore(); showToast("ফোল্ডারে সরানো হয়েছে"); after(); }); };
    box.appendChild(nf);
  });
}
function qxSavedHadithQuickMenu(key, h, after, memorizedView){
  const actions = mk("div", "ayah-actions qx-saved-hadith-actions");
  const more = mk("button", "more-btn", "{{more_horiz}}");
  more.type = "button";
  more.setAttribute("aria-label", "হাদিসের আরও বিকল্প");
  more.setAttribute("aria-haspopup", "menu");
  more.setAttribute("aria-expanded", "false");
  more.title = "আরও";
  const menu = mk("div", "ayah-menu");
  menu.setAttribute("role", "menu");
  const closeMenu = function(){ menu.classList.remove("open", "open-up", "align-left"); more.setAttribute("aria-expanded", "false"); };
  const text = [h.title || "", h.ar || "", h.bn || "", h.ref || ""].filter(Boolean).join("\n");
  const add = function(label, fn){
    const item = mk("button", "", label);
    item.type = "button";
    item.setAttribute("role", "menuitem");
    item.onclick = function(e){ e.stopPropagation(); closeMenu(); fn(); };
    menu.appendChild(item);
  };
  add("{{open_in_new}} বিস্তারিত খুলুন", function(){
    const p = String(key || "").split(":");
    if (p.length === 2 && window.openHadithDetail) window.openHadithDetail(p[0], Number(p[1]));
    else showToast("এই হাদিসের বিস্তারিত পাওয়া যায়নি");
  });
  add("{{share}} শেয়ার করুন", function(){
    if (typeof shareTextOrCopy === "function") shareTextOrCopy(text + "\n— Quranix", h.title || "হাদিস", "শেয়ার করা যায়নি, টেক্সট কপি করা হয়েছে!");
    else showToast("শেয়ার করা যাচ্ছে না");
  });
  add("{{content_copy}} কপি করুন", function(){
    if (typeof copyText === "function") copyText(text + "\n— Quranix", "হাদিস কপি হয়েছে!");
    else showToast("কপি করা যাচ্ছে না");
  });
  add(memorizedView ? "{{check_circle}} মুখস্থ চিহ্ন সরান" : "{{check_circle}} মুখস্থ চিহ্নিত করুন", function(){
    let m = {};
    try { m = JSON.parse(localStorage.getItem("quranix_hadith_mem") || "{}") || {}; } catch(e){}
    if (m[key]) delete m[key]; else m[key] = 1;
    try { localStorage.setItem("quranix_hadith_mem", JSON.stringify(m)); } catch(e){}
    showToast(m[key] ? "মুখস্থ চিহ্নিত হয়েছে" : "মুখস্থ চিহ্ন সরানো হয়েছে");
    if (memorizedView && !m[key] && typeof after === "function") after();
  });
  more.onclick = function(e){
    e.stopPropagation();
    const wasOpen = menu.classList.contains("open");
    document.querySelectorAll(".ayah-menu.open").forEach(function(m){
      m.classList.remove("open", "open-up", "align-left");
      const trigger = m.parentElement && m.parentElement.querySelector(".more-btn");
      if (trigger) trigger.setAttribute("aria-expanded", "false");
    });
    if (wasOpen) return;
    menu.classList.add("open");
    more.setAttribute("aria-expanded", "true");
    const rect = more.getBoundingClientRect();
    if (rect.right > window.innerWidth - 12) menu.classList.add("align-left");
    if (rect.bottom + Math.min(menu.scrollHeight || 240, 320) > window.innerHeight - 12 && rect.top > window.innerHeight / 2) menu.classList.add("open-up");
  };
  actions.appendChild(more);
  actions.appendChild(menu);
  return actions;
}
function qxEditSavedItem(it, after){
  const colors = [
    ["", "ডিফল্ট"], ["yellow", "হলুদ"], ["green", "সবুজ"],
    ["blue", "নীল"], ["pink", "গোলাপি"], ["purple", "বেগুনি"]
  ];
  qxSheet("বুকমার্ক সাজান", function(box, close){
    const input = mk("input", "qx-input");
    input.type = "text"; input.maxLength = 80;
    input.placeholder = "নিজের নাম (ঐচ্ছিক)";
    input.value = it.label || "";
    box.appendChild(input);
    const choices = mk("div", "qx-saved-color-choices");
    let selected = it.color || "";
    colors.forEach(function(entry){
      const b = mk("button", "qx-saved-color");
      b.type = "button"; b.dataset.color = entry[0]; b.title = entry[1];
      b.setAttribute("aria-label", entry[1]);
      b.setAttribute("aria-pressed", selected === entry[0] ? "true" : "false");
      if (selected === entry[0]) b.classList.add("on");
      b.onclick = function(){
        selected = entry[0];
        choices.querySelectorAll("button").forEach(function(button){
          const on = button.dataset.color === selected;
          button.classList.toggle("on", on);
          button.setAttribute("aria-pressed", on ? "true" : "false");
        });
      };
      choices.appendChild(b);
    });
    box.appendChild(mk("div", "qx-muted", "রং"));
    box.appendChild(choices);
    const save = mk("button", "qx-btn", "সংরক্ষণ করুন"); save.type = "button";
    save.onclick = function(){
      it.label = input.value.trim().slice(0, 80) || null;
      it.color = selected || null;
      qxSaveStore(); close(); after();
    };
    box.appendChild(save);
    setTimeout(function(){ input.focus(); }, 60);
  });
}
function qxSavedEntry(it, after){
  const wrap = mk("div", "qx-saved"), body = mk("div", "qx-saved-body");
  if (["yellow", "green", "blue", "pink", "purple"].includes(it.color)) wrap.dataset.savedColor = it.color;
  if (it.label) wrap.appendChild(mk("div", "qx-saved-label", it.label));
  wrap.appendChild(body);
  const sn = it.snap || {};
  if (it.c === "quran") {
    const p = it.id.split(":").map(Number);
    body.appendChild(mk("div", "msg", "লোড হচ্ছে…"));
    loadSurahAyahs(p[0]).then(function(list){
      const a = list[p[1] - 1]; body.innerHTML = "";
      if (!a) { body.appendChild(mk("div", "msg", "আয়াত পাওয়া যায়নি")); return; }
      body.appendChild(ayahCard(((window.QX_BN_SURAH && window.QX_BN_SURAH[a.s.number - 1]) ? "সূরা " + window.QX_BN_SURAH[a.s.number - 1] : a.s.englishName) + " · আয়াত " + toBn(a.no), cleanText(a), a.bn, a, false));
    }).catch(function(){ body.innerHTML = ""; body.appendChild(mk("div", "msg", "লোড করা যায়নি।")); });
  } else if (it.c === "hadith") {
    const h = mk("div", "ayah qx-saved-hadith");
    const head = mk("div", "no");
    const bookNames = {
      bukhari: "বুখারী",
      muslim: "মুসলিম",
      abudawud: "আবু দাউদ",
      tirmidhi: "তিরমিজি",
      nasai: "নাসাঈ",
      ibnmajah: "ইবনে মাজাহ"
    };
    const savedTitle = sn.book
      ? "[" + (bookNames[sn.book] || sn.book) + " - " + (sn.title || "") + "]"
      : (sn.title || "");
    head.appendChild(mk("span", "ayah-number", savedTitle));
    head.appendChild(qxSavedHadithQuickMenu(it.id, { title: sn.title, ar: sn.ar, bn: sn.bn, ref: sn.ref }, after, false));
    h.appendChild(head);
    h.appendChild(mk("div", "ar", sn.ar || ""));
    h.appendChild(mk("div", "bn", sn.bn || ""));
    if (sn.ref) h.appendChild(mk("div", "ref", sn.ref));
    body.appendChild(h);
  } else {
    const c = ayahCard(sn.title || it.id, sn.ar || "", sn.bn || "", null);
    if (sn.src) c.appendChild(mk("div", "src", "সূত্র: " + sn.src));
    body.appendChild(c);
  }
  const act = mk("div", "qx-saved-act");
  const edit = mk("button", "qx-link"); edit.type = "button"; edit.innerHTML = "{{edit}} নাম ও রং"; edit.onclick = function(){ qxEditSavedItem(it, after); };
  const mv = mk("button", "qx-link"); mv.type = "button"; mv.innerHTML = "{{folder_open}} ফোল্ডারে সরান"; mv.onclick = function(){ qxMoveItem(it, after); };
  const rm = mk("button", "qx-link danger"); rm.type = "button"; rm.innerHTML = "{{delete}} সরান";
  rm.onclick = function(){ savedToggle(it.c, it.id); showToast("সংরক্ষণ সরানো হয়েছে"); after(); };
  act.appendChild(edit); act.appendChild(mv); act.appendChild(rm); wrap.appendChild(act);
  return wrap;
}
function qxSavedEmpty(text){
  const box = mk("div", "qx-list"), e = mk("div", "qx-empty");
  e.innerHTML = "<b>" + text + "</b><small>আয়াত, হাদিস বা দোয়ার পাশের {{star}} চাপলে এখানে জমা হবে।</small>";
  box.appendChild(e); app.appendChild(box);
}
function renderSaved(){
  if(window.qxNav) qxNav.subBack = (savedFolder || savedView!=="cat") ? qxSavedBack : null;
  showOther("{{star:f}} সংরক্ষিত");
  const seg = mk("div", "qx-seg");
  [["cat", "ক্যাটাগরি"], ["read", "পড়া"], ["folders", "আমার ফোল্ডার"], ["mem", "মুখস্থ"]].forEach(function(o){
    const b = mk("button", o[0] === savedView ? "on" : "", o[1]); b.type = "button";
    b.onclick = function(){ qxSavedNavigate(o[0], null); };
    seg.appendChild(b);
  });
  app.appendChild(seg);
  if (savedView === "cat") renderSavedByCategory();
  else if (savedView === "read") renderSavedRead();
  else if (savedView === "mem") renderSavedMemorized();
  else renderSavedFolders();
  if(window.qxNav) qxNav.commitCurrentPageState();
}
/* Memorized tab: ayahs and hadith marked "Mark as memorized" in the ⋯ menu are collected here. */
function qxMemAyahEntry(key, after){
  const wrap = mk("div", "qx-saved"), body = mk("div", "qx-saved-body");
  wrap.appendChild(body);
  const p = key.split(":").map(Number);
  body.appendChild(mk("div", "msg", "লোড হচ্ছে…"));
  loadSurahAyahs(p[0]).then(function(list){
    const a = list[p[1] - 1]; body.innerHTML = "";
    if (!a) { body.appendChild(mk("div", "msg", "আয়াত পাওয়া যায়নি")); return; }
    body.appendChild(ayahCard(((window.QX_BN_SURAH && window.QX_BN_SURAH[a.s.number - 1]) ? "সূরা " + window.QX_BN_SURAH[a.s.number - 1] : a.s.englishName) + " · আয়াত " + toBn(a.no), cleanText(a), a.bn, a, false));
  }).catch(function(){ body.innerHTML = ""; body.appendChild(mk("div", "msg", "লোড করা যায়নি।")); });
  const act = mk("div", "qx-saved-act");
  const rm = mk("button", "qx-link danger"); rm.type = "button"; rm.innerHTML = "{{delete}} মুখস্থ সরান";
  rm.onclick = function(){ if (window.qxHifzRemove) window.qxHifzRemove(key); showToast("মুখস্থ চিহ্ন সরানো হয়েছে"); after(); };
  act.appendChild(rm); wrap.appendChild(act);
  return wrap;
}
function qxMemHadithEntry(key, after){
  const wrap = mk("div", "qx-saved"), body = mk("div", "qx-saved-body");
  wrap.appendChild(body);
  const p = key.split(":"), h = (typeof HADITH_DATA !== "undefined" && HADITH_DATA[p[0]]) ? HADITH_DATA[p[0]][Number(p[1])] : null;
  const box = mk("div", "hadith-item qx-saved-hadith");
  if (h) {
    const data = { title: h[0], ar: h[1], bn: h[2], ref: h[3] };
    const head = mk("div", "qx-saved-hadith-head");
    head.appendChild(mk("b", "", h[0] || ""));
    head.appendChild(qxSavedHadithQuickMenu(key, data, after, true));
    box.appendChild(head);
    box.appendChild(mk("div", "ar", h[1] || ""));
    box.appendChild(mk("div", "qx-sn", h[2] || ""));
    box.appendChild(mk("div", "ref", h[3] || ""));
  } else box.appendChild(mk("div", "msg", "হাদিস পাওয়া যায়নি"));
  body.appendChild(box);
  const act = mk("div", "qx-saved-act");
  const rm = mk("button", "qx-link danger"); rm.type = "button"; rm.innerHTML = "{{delete}} মুখস্থ সরান";
  rm.onclick = function(){
    let m = {}; try { m = JSON.parse(localStorage.getItem("quranix_hadith_mem") || "{}") || {}; } catch(e){}
    delete m[key]; try { localStorage.setItem("quranix_hadith_mem", JSON.stringify(m)); } catch(e){}
    showToast("মুখস্থ চিহ্ন সরানো হয়েছে"); after();
  };
  act.appendChild(rm); wrap.appendChild(act);
  return wrap;
}
function renderSavedMemorized(){
  const ayahKeys = (window.qxHifzList ? window.qxHifzList() : []).filter(function(k){ return /^\d+:\d+$/.test(k); }).sort(function(x, y){
    const a = x.split(":").map(Number), b = y.split(":").map(Number); return (a[0] - b[0]) || (a[1] - b[1]);
  });
  let hm = {}; try { hm = JSON.parse(localStorage.getItem("quranix_hadith_mem") || "{}") || {}; } catch(e){}
  const hadithKeys = Object.keys(hm).filter(function(k){ return hm[k]; });
  if (!ayahKeys.length && !hadithKeys.length) {
    const box = mk("div", "qx-list"), e = mk("div", "qx-empty");
    e.innerHTML = "<b>কিছু মুখস্থ চিহ্নিত নেই</b><small>আয়াত বা হাদিসের ⋯ মেনু থেকে “মুখস্থ চিহ্নিত করুন” চাপলে এখানে জমা হবে।</small>";
    box.appendChild(e); app.appendChild(box); return;
  }
  if (ayahKeys.length) {
    app.appendChild(mk("div", "qx-gh", "কুরআন · " + toBn(ayahKeys.length)));
    ayahKeys.forEach(function(k){ app.appendChild(qxMemAyahEntry(k, renderSaved)); });
  }
  if (hadithKeys.length) {
    app.appendChild(mk("div", "qx-gh", "হাদিস · " + toBn(hadithKeys.length)));
    hadithKeys.forEach(function(k){ app.appendChild(qxMemHadithEntry(k, renderSaved)); });
  }
}
function qxReadHadithEntry(key, item, after){
  const wrap = mk("div", "qx-saved"), body = mk("div", "qx-saved-body");
  const h = mk("div", "ayah qx-saved-hadith");
  const parts = String(key).split("|");
  const collectionNames = {
    "Bukhari": "সহিহ আল-বুখারি",
    "Muslim": "সহিহ মুসলিম",
    "AbuDaud": "সুনান আবু দাউদ",
    "At-tirmizi": "জামে আত-তিরমিজি",
    "Al-Nasai": "সুনান আন-নাসাঈ",
    "Ibne-Mazah": "সুনান ইবনে মাজাহ"
  };
  const data = item && typeof item === "object" ? item : {};
  const book = data.book || collectionNames[parts[1]] || parts[1] || "হাদিস";
  const title = data.title || ("হাদিস " + toBn(parts[2] || ""));
  const head = mk("div", "no");
  head.appendChild(mk("span", "ayah-number", "[" + book + " - " + title + "]"));
  h.appendChild(head);
  if (data.ar) h.appendChild(mk("div", "ar", data.ar));
  if (data.bn) h.appendChild(mk("div", "bn", data.bn));
  if (data.en) h.appendChild(mk("div", "ref", data.en));
  if (data.ref) h.appendChild(mk("div", "ref", data.ref));
  if (!data.ar && !data.bn) h.appendChild(mk("div", "ref", "আগের পড়া-চিহ্নে হাদিসের লেখা সংরক্ষিত ছিল না।"));
  body.appendChild(h);
  wrap.appendChild(body);
  const act = mk("div", "qx-saved-act");
  const unread = mk("button", "qx-link danger", "{{check_circle}} পড়া হয়নি");
  unread.type = "button";
  unread.onclick = function(){
    hadithReadToggle(key);
    showToast("পড়া তালিকা থেকে সরানো হয়েছে");
    after();
  };
  act.appendChild(unread);
  wrap.appendChild(act);
  return wrap;
}
function renderSavedRead(){
  const readMap = typeof hadithReadMap === "function" ? hadithReadMap() : {};
  const keys = Object.keys(readMap).filter(function(key){ return !!readMap[key]; }).sort(function(a, b){
    const av = readMap[a], bv = readMap[b];
    const at = av && typeof av === "object" ? Number(av.ts || 0) : Number(av || 0);
    const bt = bv && typeof bv === "object" ? Number(bv.ts || 0) : Number(bv || 0);
    return bt - at;
  });
  if (!keys.length) {
    const box = mk("div", "qx-list"), empty = mk("div", "qx-empty");
    empty.innerHTML = "<b>এখনো কোনো হাদিস পড়া হিসেবে চিহ্নিত নেই</b><small>হাদিসের কার্ডে “পড়া হয়েছে” বাটন চাপলে এখানে দেখা যাবে।</small>";
    box.appendChild(empty);
    app.appendChild(box);
    return;
  }
  app.appendChild(mk("div", "qx-gh", "হাদিস · " + toBn(keys.length)));
  keys.forEach(function(key){ app.appendChild(qxReadHadithEntry(key, readMap[key], renderSaved)); });
}
function qxRenderSavedItems(items, after){
  const tools = mk("div", "qx-saved-tools");
  const search = mk("input", "qx-input");
  search.type = "search"; search.placeholder = "নাম, বিষয় বা পরিচিতি দিয়ে খুঁজুন";
  search.setAttribute("aria-label", "সংরক্ষিত আইটেম খুঁজুন");
  const sort = mk("select", "qx-input");
  sort.setAttribute("aria-label", "তালিকা সাজান");
  [["new", "নতুন আগে"], ["old", "পুরোনো আগে"], ["name", "নাম অনুযায়ী"]].forEach(function(opt){
    const o = document.createElement("option"); o.value = opt[0]; o.textContent = opt[1]; sort.appendChild(o);
  });
  let query = "";
  function render(){
    const q = query.toLocaleLowerCase();
    const filtered = items.filter(function(it){
      const sn = it.snap || {};
      const text = [it.label, it.id, sn.title, sn.book, sn.ref, sn.src, sn.ar, sn.bn, sn.en]
        .filter(Boolean).join(" ").toLocaleLowerCase();
      return !q || text.includes(q);
    });
    filtered.sort(function(a, b){
      if (sort.value === "name") {
        const an = (a.label || (a.snap && a.snap.title) || a.id || "").toLocaleLowerCase();
        const bn = (b.label || (b.snap && b.snap.title) || b.id || "").toLocaleLowerCase();
        return an.localeCompare(bn, "bn");
      }
      return sort.value === "old" ? a.ts - b.ts : b.ts - a.ts;
    });
    list.innerHTML = "";
    if (!filtered.length) {
      const empty = mk("div", "qx-empty");
      empty.innerHTML = "<b>কোনো মিল পাওয়া যায়নি</b><small>অন্য শব্দ দিয়ে খুঁজুন।</small>";
      list.appendChild(empty);
      return;
    }
    filtered.forEach(function(it){ list.appendChild(qxSavedEntry(it, after)); });
  }
  search.addEventListener("input", function(){ query = search.value.trim(); render(); });
  sort.addEventListener("change", render);
  tools.appendChild(search); tools.appendChild(sort);
  app.appendChild(tools);
  const list = mk("div", "qx-saved-results");
  app.appendChild(list);
  render();
}
function renderSavedByCategory(){
  let any = false;
  [["quran", "কুরআন"], ["hadith", "হাদিস"], ["dua", "দোয়া"]].forEach(function(g){
    const its = saved.items.filter(x => x.c === g[0]);
    if (!its.length) return;
    any = true;
    app.appendChild(mk("div", "qx-gh", g[1] + " · " + toBn(its.length)));
    qxRenderSavedItems(its, renderSaved);
  });
  if (!any) qxSavedEmpty("কিছু সংরক্ষিত নেই");
}
function renderSavedFolders(){
  const f = savedFolder ? saved.folders.find(x => x.id === savedFolder) : null;
  if (savedFolder && !f) savedFolder = null;
  if (f) {
    const bar = mk("div", "qx-fbar");
    const back = mk("button", "qx-link", "{{chevron_left}} সব ফোল্ডার"); back.type = "button"; back.onclick = qxSavedGoBack;
    const ren = mk("button", "qx-link"); ren.type = "button"; ren.innerHTML = "{{edit}} নাম বদলান";
    ren.onclick = function(){ qxAskName("ফোল্ডারের নাম", f.name, function(v){ f.name = v; qxSaveStore(); renderSaved(); }); };
    const del = mk("button", "qx-link danger"); del.type = "button"; del.innerHTML = "{{delete}} ফোল্ডার মুছুন";
    del.onclick = function(){ qxConfirm("ফোল্ডারটি মুছবে? ভেতরের আইটেম মুছবে না, ক্যাটাগরি তালিকায় থেকে যাবে।", "ফোল্ডার মুছুন", function(){ saved.items.forEach(x => { if (x.f === f.id) x.f = null; }); saved.folders = saved.folders.filter(x => x.id !== f.id); savedFolder = null; qxSaveStore(); renderSaved(); }); };
    bar.appendChild(back); bar.appendChild(ren); bar.appendChild(del); app.appendChild(bar);
    app.appendChild(mk("div", "qx-gh", f.name));
    const its = saved.items.filter(x => x.f === f.id);
    if (!its.length) { qxSavedEmpty("এই ফোল্ডার খালি"); return; }
    qxRenderSavedItems(its, renderSaved);
    return;
  }
  if (saved.folders.length) {
    const list = mk("div", "qx-list");
    saved.folders.forEach(function(fo){
      const n = saved.items.filter(x => x.f === fo.id).length;
      list.appendChild(qxRow("folder_open", fo.name, toBn(n) + "টি আইটেম", function(){ qxSavedNavigate(savedView, fo.id); }));
    });
    app.appendChild(list);
  } else {
    const box = mk("div", "qx-list"), e = mk("div", "qx-empty");
    e.innerHTML = "<b>কোনো ফোল্ডার নেই</b><small>নিজের মতো সাজাতে ফোল্ডার বানান, তারপর সংরক্ষিত আইটেম সেখানে সরান।</small>";
    box.appendChild(e); app.appendChild(box);
  }
  const nf = mk("button", "qx-btn", "নতুন ফোল্ডার বানান"); nf.type = "button";
  nf.onclick = function(){ qxAskName("নতুন ফোল্ডার", "", function(name){ saved.folders.push({ id: "f" + Date.now(), name: name }); qxSaveStore(); renderSaved(); }); };
  app.appendChild(nf);
}
// [PAGE: Saved (+ sheet/confirm helpers)] end