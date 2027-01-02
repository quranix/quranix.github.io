// [RAMZAN-30-ASOR: SECTION INDEX] start
// 1. Index loader and schema checks
// 2. Chapter list and lazy reader
// 3. Block renderer and footnote sheet
// [RAMZAN-30-ASOR: SECTION INDEX] end
(function(){
"use strict";
var ROOT="./data/ramzan-30-asor/",state={index:null,view:"list",chapter:null,loadToken:0,returnTo:null,host:null};
var app=function(){return document.getElementById("app");};
var bn=function(v){return String(v==null?"":v).replace(/[0-9]/g,function(d){return "০১২৩৪৫৬৭৮৯"[Number(d)];});};
var el=function(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=String(text);return n;};
var commit=function(){if(window.qxNav&&window.qxNav.commitCurrentPageState)window.qxNav.commitCurrentPageState();};
function loadIndex(){
 if(state.index)return Promise.resolve(state.index);
 return fetch(ROOT+"index.json").then(function(r){if(!r.ok)throw new Error("সূচি লোড করা যায়নি ("+r.status+")");return r.json();}).then(function(d){
  if(!d||d.schema!==1||d.id!=="ramzan-30-asor"||!Array.isArray(d.chapters)||d.chapters.length!==31)throw new Error("বইয়ের সূচির গঠন সঠিক নয়।");
  state.index=d;return d;
 });
}
function findChapter(id){return state.index&&state.index.chapters.find(function(c){return c.id===id;})||null;}
function rootPage(label){showOther("রমযান মাসের ৩০ আসর");var p=el("section","qx-r30-page");p.setAttribute("aria-label",label);app().appendChild(p);return p;}
function backList(){
state.view="list";state.chapter=null;
var returnTo=state.returnTo;
state.returnTo=null;state.host=null;
if(typeof returnTo==="function"){returnTo();commit();return true;}
renderList();commit();return true;
}
function backBook(){if(state.view==="reader")return backList();if(typeof setMode==="function")setMode("more");else if(window.goHome)window.goHome();return true;}

// [RAMZAN-30-ASOR: chapter list] start
function renderList(host,returnTo){
state.view="list";state.chapter=null;state.host=host||null;state.returnTo=typeof returnTo==="function"?returnTo:null;
var token=++state.loadToken,p;
if(host){host.replaceChildren();p=el("section","qx-r30-page qx-r30-embedded");p.setAttribute("aria-label","রমযান মাসের ৩০ আসর");host.appendChild(p);}
else p=rootPage("রমযান মাসের ৩০ আসর");
 var heading=el("div","qx-r30-list-heading");heading.append(el("h2","","রমযান মাসের ৩০ আসর"),el("p","","ভূমিকা ও ৩০টি আসর"));p.appendChild(heading);
 var list=el("div","qx-r30-list");list.setAttribute("role","list");list.appendChild(el("p","qx-r30-status","সূচি লোড হচ্ছে…"));p.appendChild(list);
 loadIndex().then(function(d){
  if(token!==state.loadToken||!list.isConnected)return;list.replaceChildren();
  d.chapters.forEach(function(c){
   var card=el("button","qx-r30-chapter");card.type="button";card.setAttribute("role","listitem");
   var num=el("span","qx-r30-number",c.n===0?"ভূমিকা":bn(c.n)),copy=el("span","qx-r30-chapter-copy");
   copy.appendChild(el("b","",c.title));if(c.subtitle)copy.appendChild(el("small","",c.subtitle));
   var arrow=el("span","ms qx-r30-go","chevron_right");arrow.setAttribute("aria-hidden","true");
   card.append(num,copy,arrow);card.onclick=function(){openChapter(c);};list.appendChild(card);
  });
 }).catch(function(e){
  if(token!==state.loadToken||!list.isConnected)return;list.replaceChildren();list.appendChild(el("p","qx-r30-status",e.message||"সূচি লোড করা যায়নি।"));
  var retry=el("button","qx-r30-action","আবার চেষ্টা করুন");retry.type="button";retry.onclick=function(){state.index=null;renderList(host,returnTo);};list.appendChild(retry);
 });
}
// [RAMZAN-30-ASOR: chapter list] end

// [RAMZAN-30-ASOR: lazy chapter reader] start
function loadChapter(c){
 return fetch(ROOT+c.file).then(function(r){if(r.status===404)return {missing:true};if(!r.ok)throw new Error("আসরটি লোড করা যায়নি ("+r.status+")");return r.json();}).then(function(d){
  if(d&&d.missing)return d;
  if(!d||d.schema!==1||d.id!==c.id||d.n!==c.n||!Array.isArray(d.blocks))throw new Error("আসরের ডাটার গঠন সঠিক নয়।");
  return {data:d};
 });
}
function openChapter(c){
 if(window.qxNav&&window.qxNav.pushSubPage&&state.view!=="reader")window.qxNav.pushSubPage(backList,"ramzan30-reader");
 state.view="reader";state.chapter=c;renderReader();commit();
}
function renderReader(){
 var c=state.chapter;if(!c){backList();return;}
 var token=++state.loadToken,p=rootPage(c.title),head=el("div","qx-r30-reader-head");
 var back=el("button","qx-r30-action is-secondary qx-r30-back","ফিরে যান");back.type="button";back.onclick=function(){if(window.qxHandleBackAction)window.qxHandleBackAction();else backList();};
 var title=el("div","qx-r30-reader-title");title.appendChild(el("h2","",c.title));if(c.subtitle)title.appendChild(el("p","",c.subtitle));
 var i=state.index.chapters.findIndex(function(x){return x.id===c.id;});
 var prev=el("button","qx-r30-action is-secondary qx-r30-step","আগের");prev.type="button";prev.disabled=i<=0;prev.onclick=function(){if(i>0){state.chapter=state.index.chapters[i-1];renderReader();commit();}};
 var next=el("button","qx-r30-action is-secondary qx-r30-step","পরের");next.type="button";next.disabled=i<0||i>=state.index.chapters.length-1;next.onclick=function(){if(i>=0&&i<state.index.chapters.length-1){state.chapter=state.index.chapters[i+1];renderReader();commit();}};
 head.append(back,title,prev,next);p.appendChild(head);
 var body=el("article","qx-r30-reader-body");body.setAttribute("aria-live","polite");body.appendChild(el("p","qx-r30-status","আসর লোড হচ্ছে…"));p.appendChild(body);
 if(window.qxNav&&window.qxNav.restoreSubPage)window.qxNav.restoreSubPage(backList);
 loadChapter(c).then(function(result){
  if(token!==state.loadToken||!body.isConnected)return;body.replaceChildren();
  if(result.missing){
   var missing=el("div","qx-r30-state");missing.append(el("h3","","এই আসরের ডাটা এখনো যোগ হয়নি"),el("p","","ডাটা যোগ হলে এখানে পড়া যাবে।"));
   var actions=el("div","qx-r30-state-actions"),retry=el("button","qx-r30-action","আবার চেষ্টা করুন");retry.type="button";retry.onclick=function(){renderReader();};
   var b=el("button","qx-r30-action is-secondary","ফিরে যান");b.type="button";b.onclick=function(){if(window.qxHandleBackAction)window.qxHandleBackAction();else backList();};
   actions.append(retry,b);missing.appendChild(actions);body.appendChild(missing);return;
  }
  renderBlocks(body,result.data);
 }).catch(function(e){
  if(token!==state.loadToken||!body.isConnected)return;body.replaceChildren();
  var failed=el("div","qx-r30-state");failed.append(el("h3","","আসর লোড করা যায়নি"),el("p","",e.message||"ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করো।"));
  var actions=el("div","qx-r30-state-actions"),retry=el("button","qx-r30-action","আবার চেষ্টা করুন");retry.type="button";retry.onclick=function(){renderReader();};
  var b=el("button","qx-r30-action is-secondary","ফিরে যান");b.type="button";b.onclick=function(){if(window.qxHandleBackAction)window.qxHandleBackAction();else backList();};
  actions.append(retry,b);failed.appendChild(actions);body.appendChild(failed);
 });
}
// [RAMZAN-30-ASOR: lazy chapter reader] end

// [RAMZAN-30-ASOR: block renderer and footnotes] start
function footnoteSheet(note){
 var ov=el("div","sheet-ov qx-r30-footnote-overlay"),box=el("section","sheet-box qx-r30-footnote-box");
 ov.setAttribute("role","presentation");box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","টীকা "+bn(note.n));
 var head=el("div","sheet-head qx-r30-footnote-head");head.appendChild(el("b","","টীকা "+bn(note.n)));
 var close=el("button","qx-r30-footnote-close");close.type="button";close.setAttribute("aria-label","টীকা বন্ধ করুন");close.appendChild(el("span","ms","close"));
 function closeSheet(){ov.remove();document.removeEventListener("keydown",onKey);}
 function onKey(e){if(e.key==="Escape"&&ov.isConnected)closeSheet();}
 close.onclick=closeSheet;head.appendChild(close);box.append(head,el("p","qx-r30-footnote-text",note.text));ov.appendChild(box);
 ov.addEventListener("click",function(e){if(e.target===ov)closeSheet();});document.addEventListener("keydown",onKey);document.body.appendChild(ov);close.focus();
}
function renderBlocks(target,data){
 var notes=new Map();(Array.isArray(data.footnotes)?data.footnotes:[]).forEach(function(n){if(n&&typeof n.id==="string")notes.set(n.id,n);});
 data.blocks.forEach(function(b){
  if(!b||typeof b!=="object")return;
  var t=["h","p","ar","bn","li"].includes(b.t)?b.t:"p",value=String(b.text==null?"":b.text),wrap=el("div","qx-r30-block"),node;
  if(t==="h")node=el("h3","qx-r30-h",value);
  else if(t==="ar"){node=el("p","qx-r30-ar",value);node.setAttribute("dir","rtl");node.setAttribute("lang","ar");}
  else if(t==="bn")node=el("blockquote","qx-r30-bn",value);
  else if(t==="li"){var list=el("ul","qx-r30-ul");node=el("li","qx-r30-li",value);list.appendChild(node);wrap.appendChild(list);}
  else{node=el("p","qx-r30-p",value);node.setAttribute("dir","auto");}
  if(t!=="li")wrap.appendChild(node);
  (Array.isArray(b.fn)?b.fn:[]).forEach(function(id){var n=notes.get(id);if(!n||!Number.isFinite(Number(n.n)))return;var chip=el("button","qx-r30-fn-chip",bn(n.n));chip.type="button";chip.setAttribute("aria-label","টীকা "+bn(n.n));chip.onclick=function(){footnoteSheet(n);};wrap.appendChild(chip);});
  target.appendChild(wrap);
 });
}
// [RAMZAN-30-ASOR: block renderer and footnotes] end

// [RAMZAN-30-ASOR: navigation bridge] start
window.qxRamzan30Open=function(){state.view="list";state.chapter=null;state.returnTo=null;state.host=null;if(typeof setMode==="function")setMode("ramzan30");else renderList();};
window.qxRamzan30Render=function(){if(state.view==="reader"&&state.chapter)renderReader();else renderList();};
window.qxRamzan30RenderInto=function(host,returnTo){renderList(host,returnTo);};
window.qxRamzan30Back=backBook;
window.qxRamzan30GetNavigationState=function(){return {view:state.view,chapterId:state.chapter?state.chapter.id:null};};
window.qxRamzan30Restore=function(saved){
 saved=saved||{};loadIndex().then(function(){
  if(saved.view==="reader"&&saved.chapterId){state.chapter=findChapter(saved.chapterId);state.view=state.chapter?"reader":"list";}
  else{state.chapter=null;state.view="list";}
  if(state.view==="reader")renderReader();else renderList();
 }).catch(function(){state.view="list";state.chapter=null;renderList();});
};
// [RAMZAN-30-ASOR: navigation bridge] end
})();
// [RAMZAN-30-ASOR] end
