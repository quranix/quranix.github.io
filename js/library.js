// [LIBRARY: IndexedDB + Metadata + Readers + Notes + Collections + FullTextSearch + Stats] start
(function(){
  var LIB_KEY = "qx_library";
  var BM_KEY = "qx_library_bookmarks";
  var NOTE_KEY = "qx_library_notes";
  var PROG_KEY = "qx_library_progress";
  var COL_KEY = "qx_library_collections";
  var DB_NAME = "quranix_library";
  var DB_STORE = "files";
  var DB_VER = 1;

  function lsGetLib(k, def){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):def; }catch(e){ return def; } }
  function lsSetLib(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  function uid(){ return Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,9); }
  function fmtSize(b){ if(!b && b!==0) return ""; if(b<1024) return b+" B"; if(b<1024*1024) return (b/1024).toFixed(1)+" KB"; return (b/1024/1024).toFixed(1)+" MB"; }
  function kindLabel(k){ return {pdf:"PDF", txt:"TXT", md:"Markdown", epub:"EPUB", audio:"Audio"}[k]||k||"ফাইল"; }
  function kindIcon(k){ return {pdf:"picture_as_pdf", txt:"article", md:"markdown", epub:"menu_book", audio:"headphones"}[k]||"description"; }
  function libList(){ return lsGetLib(LIB_KEY, []); }
  function libSave(list){ lsSetLib(LIB_KEY, list); }
  function colList(){ return lsGetLib(COL_KEY, []); }
  function colSave(list){ lsSetLib(COL_KEY, list); }

  function openDB(){
    return new Promise(function(res, rej){
      var req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = function(e){ var db=e.target.result; if(!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE); };
      req.onsuccess = function(e){ res(e.target.result); };
      req.onerror = function(e){ rej(e.target.error); };
    });
  }
  function idbPut(id, blob){
    return openDB().then(function(db){
      return new Promise(function(res, rej){
        var tx=db.transaction(DB_STORE,"readwrite"); tx.objectStore(DB_STORE).put(blob, id);
        tx.oncomplete=function(){ try{db.close();}catch(e){} res(); }; tx.onerror=function(){ rej(tx.error); };
      });
    });
  }
  function idbGet(id){
    return openDB().then(function(db){
      return new Promise(function(res, rej){
        var tx=db.transaction(DB_STORE,"readonly"); var req=tx.objectStore(DB_STORE).get(id);
        req.onsuccess=function(){ try{db.close();}catch(e){} res(req.result||null); };
        req.onerror=function(){ rej(req.error); };
      });
    });
  }
  function idbDel(id){
    return openDB().then(function(db){
      return new Promise(function(res, rej){
        var tx=db.transaction(DB_STORE,"readwrite"); tx.objectStore(DB_STORE).delete(id);
        tx.oncomplete=function(){ try{db.close();}catch(e){} res(); }; tx.onerror=function(){ rej(tx.error); };
      });
    });
  }

  function progMap(){ return lsGetLib(PROG_KEY, {}); }
  function progSave(m){ lsSetLib(PROG_KEY, m); }
  function updateProgress(id, pct, extra){
    var list=libList(); var f=list.find(function(x){return x.id===id;}); if(!f) return;
    f.progress=Math.max(0, Math.min(100, pct|0)); f.lastReadAt=Date.now();
    if(extra){ if(typeof extra.scrollTop!=="undefined") f.scrollTop=extra.scrollTop; if(extra.total) f.totalChars=extra.total; if(typeof extra.chapterIndex!=="undefined") f.chapterIndex=extra.chapterIndex; if(typeof extra.page!=="undefined") f.page=extra.page; }
    libSave(list);
    var pm=progMap(); pm[id]={pct:f.progress, at:Date.now(), scrollTop: extra&&extra.scrollTop||0}; progSave(pm);
  }
  function bmMap(){ return lsGetLib(BM_KEY, {}); }
  function bmSave(m){ lsSetLib(BM_KEY, m); }
  function addBookmark(fileId, pos, label){
    var m=bmMap(); if(!m[fileId]) m[fileId]=[];
    m[fileId].push({id:uid(), pos:pos, label:label||"বুকমার্ক", at:Date.now()});
    bmSave(m); return m[fileId];
  }
  function noteMap(){ return lsGetLib(NOTE_KEY, {}); }
  function noteSave(m){ lsSetLib(NOTE_KEY, m); }
  function addNote(fileId, pos, text, snippet, chapterIndex){
    if(!text || !text.trim()) return null;
    var m=noteMap(); if(!m[fileId]) m[fileId]=[];
    var note={id:uid(), pos:pos||0, text:text.trim(), snippet:(snippet||"").slice(0,200), chapterIndex: typeof chapterIndex==="number"?chapterIndex:null, at:Date.now()};
    m[fileId].push(note); noteSave(m); return note;
  }
  function delNote(fileId, noteId){ var m=noteMap(); if(!m[fileId]) return; m[fileId]=m[fileId].filter(function(x){return x.id!==noteId;}); noteSave(m); }
  // Hands one Library file's reading position, bookmarks and notes to the doqx.js viewer (PDF, TXT, MD).
  function makeDocAdapter(meta){
    var id=meta.id;
    return {
      restore: function(){ var f=libList().find(function(x){return x.id===id;})||{}; return {scrollTop:f.scrollTop||0, page:f.page||0}; },
      saveProgress: function(pct, extra){ updateProgress(id, pct, extra); },
      bookmarks: function(){ return bmMap()[id]||[]; },
      addBookmark: function(pos, label){ addBookmark(id, pos, label); },
      removeBookmark: function(bmId){ var m=bmMap(); m[id]=(m[id]||[]).filter(function(x){return x.id!==bmId;}); bmSave(m); },
      notes: function(){ return noteMap()[id]||[]; },
      addNote: function(pos, text, snippet){ return addNote(id, pos, text, snippet); },
      removeNote: function(noteId){ delNote(id, noteId); }
    };
  }
  function createCollection(name){ if(!name || !name.trim()) return null; var list=colList(); var col={id:uid(), name:name.trim(), fileIds:[], createdAt:Date.now()}; list.unshift(col); colSave(list); return col; }
  function renameCollection(id, newName){ var list=colList(); var c=list.find(function(x){return x.id===id;}); if(!c) return; c.name=newName.trim(); colSave(list); }
  function deleteCollection(id){ var list=colList().filter(function(x){return x.id!==id;}); colSave(list); }
  function addToCollection(colId, fileId){ var list=colList(); var c=list.find(function(x){return x.id===colId;}); if(!c) return; if(c.fileIds.indexOf(fileId)===-1) c.fileIds.push(fileId); colSave(list); }
  function toggleInCollection(colId, fileId){ var list=colList(); var c=list.find(function(x){return x.id===colId;}); if(!c) return false; var idx=c.fileIds.indexOf(fileId); if(idx>=0){ c.fileIds.splice(idx,1); colSave(list); return false; } else { c.fileIds.push(fileId); colSave(list); return true; } }
  function getCollectionsForFile(fileId){ return colList().filter(function(c){return c.fileIds.indexOf(fileId)>=0;}); }

  function addFile(file, kind){
    if(!file) return Promise.resolve(null);
    var list=libList(); var exist=list.find(function(x){return x.name===file.name && x.size===file.size;});
    var id=exist?exist.id:uid();
    var meta={ id:id, name:file.name||"অজানা ফাইল", kind:kind||detectKind(file), size:file.size||0, addedAt: exist?exist.addedAt:Date.now(), lastReadAt:Date.now(), progress: exist?exist.progress:0, scrollTop: exist?exist.scrollTop:0, totalChars:0 };
    if(!exist) list.unshift(meta); else { meta.progress=exist.progress; meta.scrollTop=exist.scrollTop; Object.assign(exist, meta); }
    libSave(list); return idbPut(id, file).then(function(){ return meta; }).catch(function(){ return meta; });
  }
  function detectKind(file){
    var n=(file.name||"").toLowerCase();
    if(/\.pdf$/.test(n)) return "pdf"; if(/\.epub$/.test(n)) return "epub"; if(/\.md$/.test(n)||/\.markdown$/.test(n)) return "md"; if(/\.txt$/.test(n)) return "txt"; if(/\.(mp3|m4a|aac|ogg|oga|wav|flac|weba)$/.test(n)) return "audio";
    var tt=(file.type||"").toLowerCase(); if(tt.indexOf("pdf")>=0) return "pdf"; if(tt.indexOf("epub")>=0) return "epub"; if(tt.indexOf("markdown")>=0) return "md"; if(tt.indexOf("audio")>=0) return "audio"; return "txt";
  }
  window.qxLibraryAddFile = addFile; window.qxLibraryDetectKind = detectKind;

  // ZIP / EPUB
  // EPUB files are untrusted input. Rebuild their markup from an explicit element/
  // attribute allowlist; never assign chapter HTML directly to an app DOM node.
  function safeEpubFragment(source,allowedImageUrls){
    var parsed=new DOMParser().parseFromString(String(source||""),"text/html");
    var fragment=document.createDocumentFragment();
    var allowed=new Set(["p","div","span","h1","h2","h3","h4","h5","h6","br","hr","strong","em","b","i","u","s","sup","sub","blockquote","ul","ol","li","dl","dt","dd","table","thead","tbody","tfoot","tr","th","td","img","a","pre","code","figure","figcaption","section","article","aside","header","footer","small","big","center","address","cite","q","abbr","mark","ruby","rt","rp"]);
    var blocked=new Set(["script","style","iframe","frame","object","embed","form","input","button","textarea","select","option","link","meta","base","svg","math","audio","video","source","template"]);
    function copyNode(node,parent){
      if(node.nodeType===Node.TEXT_NODE){ parent.appendChild(document.createTextNode(node.nodeValue||"")); return; }
      if(node.nodeType!==Node.ELEMENT_NODE) return;
      var tag=node.tagName.toLowerCase();
      if(blocked.has(tag)) return;
      if(!allowed.has(tag)){ Array.from(node.childNodes).forEach(function(child){copyNode(child,parent);}); return; }
      var clean=document.createElement(tag);
      if(tag==="a"){
        var href=node.getAttribute("href")||"";
        if(href.charAt(0)==="#" || /^(https?:|mailto:)/i.test(href)){
          clean.setAttribute("href",href);
          if(/^https?:/i.test(href)) clean.setAttribute("rel","noopener noreferrer");
        }
      } else if(tag==="img"){
        var src=node.getAttribute("src")||"";
        if(allowedImageUrls && allowedImageUrls.indexOf(src)!==-1) clean.setAttribute("src",src);
        ["alt","title","width","height"].forEach(function(attr){
          var value=node.getAttribute(attr);
          if(value && (attr==="alt"||attr==="title"||/^\d{1,4}$/.test(value))) clean.setAttribute(attr,value);
        });
      }
      if(tag==="td"||tag==="th"){
        ["colspan","rowspan","scope"].forEach(function(attr){
          var value=node.getAttribute(attr);
          if(value && (attr==="scope" || /^\d{1,3}$/.test(value))) clean.setAttribute(attr,value);
        });
      }
      if(tag==="ol"||tag==="li"){
        var start=node.getAttribute("start")||node.getAttribute("value");
        if(start && /^-?\d{1,5}$/.test(start)) clean.setAttribute(tag==="ol"?"start":"value",start);
      }
      if(node.getAttribute("dir") && /^(ltr|rtl|auto)$/i.test(node.getAttribute("dir"))) clean.setAttribute("dir",node.getAttribute("dir"));
      if(node.getAttribute("lang") && /^[a-z0-9-]{1,20}$/i.test(node.getAttribute("lang"))) clean.setAttribute("lang",node.getAttribute("lang"));
      Array.from(node.childNodes).forEach(function(child){copyNode(child,clean);});
      parent.appendChild(clean);
    }
    Array.from(parsed.body.childNodes).forEach(function(node){copyNode(node,fragment);});
    return fragment;
  }
  function appendHighlightedSnippet(row,snippet,query){
    var value=String(snippet||""), needle=String(query||"").trim();
    if(!needle){ row.textContent=value; return; }
    var lower=value.toLocaleLowerCase(), target=needle.toLocaleLowerCase(), cursor=0, at;
    while((at=lower.indexOf(target,cursor))!==-1){
      if(at>cursor) row.appendChild(document.createTextNode(value.slice(cursor,at)));
      var mark=document.createElement("b");
      mark.textContent=value.slice(at,at+needle.length);
      row.appendChild(mark);
      cursor=at+needle.length;
    }
    if(cursor<value.length) row.appendChild(document.createTextNode(value.slice(cursor)));
  }
  function findEOCD(buf){ var view=new DataView(buf); var max=Math.max(0, buf.byteLength-65557); for(var i=buf.byteLength-22; i>=max; i--){ if(view.getUint32(i,true)===0x06054b50){ return i; } } return -1; }
  async function inflateRaw(data, method){ if(method===0) return data; if(method!==8) throw new Error("unsupported compression "+method); if(typeof DecompressionStream!=="undefined"){ try{ var ds=new DecompressionStream("deflate-raw"); var blob=new Blob([data]); var stream=blob.stream().pipeThrough(ds); var ab=await new Response(stream).arrayBuffer(); return new Uint8Array(ab); }catch(e){ try{ var ds2=new DecompressionStream("deflate"); var blob2=new Blob([data]); var stream2=blob2.stream().pipeThrough(ds2); var ab2=await new Response(stream2).arrayBuffer(); return new Uint8Array(ab2); }catch(e2){ throw e2; } } } throw new Error("DecompressionStream not supported"); }
  async function unzipEpub(arrayBuffer){ var eocdPos=findEOCD(arrayBuffer); if(eocdPos<0) throw new Error("ZIP EOCD not found"); var view=new DataView(arrayBuffer); var cdCount=view.getUint16(eocdPos+10,true); var cdOffset=view.getUint32(eocdPos+16,true); var files=[]; var offset=cdOffset; var dec=new TextDecoder(); for(var i=0;i<cdCount;i++){ if(view.getUint32(offset,true)!==0x02014b50) break; var method=view.getUint16(offset+10,true); var compSize=view.getUint32(offset+20,true); var nameLen=view.getUint16(offset+28,true); var extraLen=view.getUint16(offset+30,true); var commentLen=view.getUint16(offset+32,true); var localOff=view.getUint32(offset+42,true); var nameBytes=new Uint8Array(arrayBuffer, offset+46, nameLen); var name=dec.decode(nameBytes); files.push({name:name, method:method, compSize:compSize, localOff:localOff}); offset+=46+nameLen+extraLen+commentLen; } var map=new Map(); for(var f of files){ if(f.name.endsWith("/")) continue; var lView=new DataView(arrayBuffer, f.localOff); if(lView.getUint32(0,true)!==0x04034b50) continue; var lNameLen=lView.getUint16(26,true); var lExtraLen=lView.getUint16(28,true); var dataOff=f.localOff+30+lNameLen+lExtraLen; var comp=new Uint8Array(arrayBuffer, dataOff, f.compSize); var decData; try{ decData=await inflateRaw(comp, f.method); }catch(e){ continue; } map.set(f.name, decData); } return map; }
  function resolvePath(base, rel){ if(!rel) return base; if(rel.startsWith("/")) return rel.slice(1); var b=base.split("/"); b.pop(); var parts=rel.split("/"); for(var p of parts){ if(p==="."||p==="") continue; if(p==="..") b.pop(); else b.push(p); } return b.join("/"); }
  async function parseEpub(arrayBuffer){ var zip=await unzipEpub(arrayBuffer); var dec=new TextDecoder(); var containerData=zip.get("META-INF/container.xml"); if(!containerData) throw new Error("container.xml missing"); var containerText=dec.decode(containerData); var parser=new DOMParser(); var cDoc=parser.parseFromString(containerText, "application/xml"); var rootfile=cDoc.querySelector("rootfile"); var opfPath=rootfile?rootfile.getAttribute("full-path"):"OEBPS/content.opf"; var opfData=zip.get(opfPath); if(!opfData){ for(var k of zip.keys()){ if(k.endsWith(".opf")){ opfPath=k; opfData=zip.get(k); break; } } } if(!opfData) throw new Error("OPF not found"); var opfText=dec.decode(opfData); var opfDoc=parser.parseFromString(opfText, "application/xml"); var titleEl=opfDoc.querySelector("metadata title"); var title=titleEl?titleEl.textContent.trim():"EPUB বই"; var authorEl=opfDoc.querySelector("metadata creator"); var author=authorEl?authorEl.textContent.trim():""; var manifest={}; opfDoc.querySelectorAll("manifest item").forEach(function(it){ manifest[it.getAttribute("id")]={href:it.getAttribute("href")}; }); var spine=[]; opfDoc.querySelectorAll("spine itemref").forEach(function(ir){ var id=ir.getAttribute("idref"); if(manifest[id]) spine.push(manifest[id].href); }); var opfDir=opfPath.split("/").slice(0,-1).join("/"); var chapters=[]; var imageMap={}; for(var [p, data] of zip.entries()){ if(/\.(jpg|jpeg|png|gif|webp)$/i.test(p)){ var blob=new Blob([data], {type:"image/"+p.split(".").pop()}); var url=URL.createObjectURL(blob); imageMap[p]=url; imageMap[p.split("/").pop()]=url; } } for(var href of spine){ var fullPath=opfDir?resolvePath(opfDir+"/x", href):href; var data=zip.get(fullPath)||zip.get(href)||zip.get(opfDir+"/"+href); if(!data){ for(var [kp, vd] of zip.entries()){ if(kp.endsWith(href)){ data=vd; fullPath=kp; break; } } } if(!data) continue; var html=dec.decode(data); html=html.replace(/src=["']([^"']+)["']/g, function(m, src){ var res=resolvePath(fullPath, src); var u=imageMap[res]||imageMap[src]||imageMap[src.split("/").pop()]; return u? 'src="'+u+'"' : m; }); chapters.push({href:href, fullPath:fullPath, html:html}); } return {title:title, author:author, chapters:chapters, imageUrls:Array.from(new Set(Object.values(imageMap)))}; }

  function ensureApp(){ return document.getElementById("app"); }
  function mdToHtml(md){ if(!md) return ""; var esc=function(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }; var lines=md.split(/\r?\n/); var html=""; var inList=false; var inCode=false; var codeBuf=""; for(var i=0;i<lines.length;i++){ var line=lines[i]; if(/^```/.test(line)){ if(inCode){ html+="<pre><code>"+esc(codeBuf)+"</code></pre>"; codeBuf=""; inCode=false; } else { inCode=true; } continue; } if(inCode){ codeBuf+=line+"\n"; continue; } if(/^#{1,6}\s/.test(line)){ var m=line.match(/^(#{1,6})\s(.*)$/); var lvl=m[1].length; html+="<h"+lvl+">"+esc(m[2])+"</h"+lvl+">"; continue; } if(/^>\s/.test(line)){ html+="<blockquote>"+esc(line.replace(/^>\s?/,""))+"</blockquote>"; continue; } if(/^\s*[-*+]\s/.test(line)){ if(!inList){ html+="<ul>"; inList="ul"; } html+="<li>"+line.replace(/^\s*[-*+]\s/,"")+"</li>"; continue; } if(/^\s*\d+\.\s/.test(line)){ if(inList!=="ol"){ if(inList) html+="</"+inList+">"; html+="<ol>"; inList="ol"; } html+="<li>"+line.replace(/^\s*\d+\.\s/,"")+"</li>"; continue; } if(inList){ html+="</"+inList+">"; inList=false; } if(!line.trim()){ html+="<br>"; continue; } html+="<p>"+line+"</p>"; } if(inList) html+="</"+inList+">"; if(inCode) html+="<pre><code>"+esc(codeBuf)+"</code></pre>"; return html; }
  function getSelectedSnippet(){ try{ var sel=window.getSelection(); var txt=sel?sel.toString().trim():""; if(txt) return txt.slice(0,200); }catch(e){} return ""; }
  function promptNote(defaultText, callback){ if(typeof window.qxShowPrompt==="function"){ window.qxShowPrompt("নির্বাচিত অংশের জন্য নোট লিখুন:", defaultText||"", function(val){ if(val!==null) callback(val); }, {title:"নোট যোগ করুন", okLabel:"সংরক্ষণ"}); } else { var v=prompt("নোট লিখুন:", defaultText||""); if(v!==null) callback(v); } }
  function promptCollection(callback){ if(typeof window.qxShowPrompt==="function"){ window.qxShowPrompt("নতুন ফোল্ডারের নাম:", "", function(val){ if(val) callback(val); }, {title:"ফোল্ডার তৈরি", okLabel:"তৈরি"}); } else { var v=prompt("ফোল্ডারের নাম:"); if(v) callback(v); } }

  // FULL-TEXT SEARCH ENGINE
  function escRe(s){ return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function clearSearchHighlights(root){ if(!root) return; var marks=root.querySelectorAll('mark.qx-search-hit'); marks.forEach(function(m){ var parent=m.parentNode; if(!parent) return; var txt=document.createTextNode(m.textContent); parent.replaceChild(txt, m); parent.normalize(); }); }
  function highlightSearch(root, query){
    clearSearchHighlights(root);
    if(!root || !query || query.trim().length<1) return [];
    var q=query.trim(); if(q.length>80) q=q.slice(0,80);
    var re; try{ re=new RegExp(escRe(q), 'gi'); }catch(e){ return []; }
    var walker=document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode:function(node){ if(!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT; var p=node.parentNode; if(!p) return NodeFilter.FILTER_REJECT; if(p.nodeName==='MARK' || p.nodeName==='SCRIPT' || p.nodeName==='STYLE') return NodeFilter.FILTER_REJECT; if(p.closest && p.closest('mark.qx-search-hit')) return NodeFilter.FILTER_REJECT; return NodeFilter.FILTER_ACCEPT; } });
    var nodes=[]; var n; while(n=walker.nextNode()) nodes.push(n);
    var hits=[];
    for(var i=nodes.length-1;i>=0;i--){
      var tn=nodes[i]; var text=tn.nodeValue; var last=0; var frags=[]; var found=false; var m; re.lastIndex=0;
      while((m=re.exec(text))!==null){ found=true; var before=text.slice(last, m.index); if(before) frags.push(document.createTextNode(before)); var mark=document.createElement('mark'); mark.className='qx-search-hit'; mark.textContent=m[0]; frags.push(mark); hits.push(mark); last=m.index+m[0].length; if(m[0].length===0) re.lastIndex++; }
      if(found){ var after=text.slice(last); if(after) frags.push(document.createTextNode(after)); var par=tn.parentNode; frags.forEach(function(f){ par.insertBefore(f, tn); }); par.removeChild(tn); }
    }
    hits.reverse(); hits.forEach(function(el, idx){ el.dataset.hitIndex=idx; }); return hits;
  }
  function makeSearchBar(onInput, onPrev, onNext, onClose){
    var bar=document.createElement('div'); bar.className='qx-lib-search-bar';
    var input=document.createElement('input'); input.type='search'; input.placeholder='বইয়ের ভিতরে খুঁজুন…'; input.className='qx-lib-search-input';
    var count=document.createElement('span'); count.className='qx-lib-search-count'; count.textContent='0/0';
    var prev=document.createElement('button'); prev.className='qx-lib-search-nav'; prev.innerHTML='↑'; prev.title='আগেরটি';
    var next=document.createElement('button'); next.className='qx-lib-search-nav'; next.innerHTML='↓'; next.title='পরেরটি';
    var close=document.createElement('button'); close.className='qx-lib-search-close'; close.textContent='×'; close.title='বন্ধ';
    input.addEventListener('input', function(){ onInput(input.value, count); });
    input.addEventListener('keydown', function(e){ if(e.key==='Enter'){ e.preventDefault(); if(e.shiftKey) onPrev(); else onNext(); } if(e.key==='Escape'){ onClose(); } });
    prev.onclick=onPrev; next.onclick=onNext; close.onclick=onClose;
    bar.appendChild(input); bar.appendChild(count); bar.appendChild(prev); bar.appendChild(next); bar.appendChild(close);
    bar._input=input; bar._count=count; setTimeout(function(){ input.focus(); }, 80); return bar;
  }
  function setActiveHit(hits, idx, countEl){ hits.forEach(function(h){ h.classList.remove('active'); }); if(!hits.length){ if(countEl) countEl.textContent='0/0'; return -1; } if(idx<0) idx=hits.length-1; if(idx>=hits.length) idx=0; var active=hits[idx]; active.classList.add('active'); active.scrollIntoView({block:'center', behavior:'smooth'}); if(countEl) countEl.textContent=(idx+1)+'/'+hits.length; return idx; }

  // Back from a reader or stats page returns to the library list
  function libStepBack(){ window.renderLibrary(); return true; }
  function openTxtReader(meta, text, isMd){
    var appEl=ensureApp(); if(!appEl) return; showOther(meta.name); qxNav.subBack=libStepBack;
    var wrap=document.createElement("div"); wrap.className="qx-lib-reader qx-lib-txt";
    var toolbar=document.createElement("div"); toolbar.className="qx-lib-toolbar";
    var title=document.createElement("div"); title.className="qx-lib-toolbar-title"; title.textContent=meta.name;
    var actions=document.createElement("div"); actions.className="qx-lib-toolbar-actions";
    var searchToggle=document.createElement("button"); searchToggle.className="qx-lib-tbtn"; searchToggle.innerHTML="{{search}}"; searchToggle.title="খুঁজুন";
    var fsDown=document.createElement("button"); fsDown.textContent="A-"; fsDown.className="qx-lib-tbtn"; fsDown.onclick=function(){ var c=wrap.querySelector(".qx-lib-content"); var s=parseInt(getComputedStyle(c).fontSize)||16; c.style.fontSize=Math.max(12,s-2)+"px"; };
    var fsUp=document.createElement("button"); fsUp.textContent="A+"; fsUp.className="qx-lib-tbtn"; fsUp.onclick=function(){ var c=wrap.querySelector(".qx-lib-content"); var s=parseInt(getComputedStyle(c).fontSize)||16; c.style.fontSize=Math.min(32,s+2)+"px"; };
    var bmBtn=document.createElement("button"); bmBtn.className="qx-lib-tbtn"; bmBtn.innerHTML="{{bookmark}}"; bmBtn.title="বুকমার্ক"; bmBtn.onclick=function(){ var content=wrap.querySelector(".qx-lib-content"); var pos=content.scrollTop; addBookmark(meta.id, pos, "পৃষ্ঠা "+Math.round((pos/content.scrollHeight)*100)+"%"); if(typeof showToast==="function") showToast("বুকমার্ক যোগ হয়েছে"); renderBmList(); };
    var noteBtn=document.createElement("button"); noteBtn.className="qx-lib-tbtn"; noteBtn.innerHTML="{{edit_note}}"; noteBtn.title="নোট"; noteBtn.onclick=function(){ var content=wrap.querySelector(".qx-lib-content"); var snippet=getSelectedSnippet(); promptNote("", function(val){ if(!val) return; addNote(meta.id, content.scrollTop, val, snippet); if(typeof showToast==="function") showToast("নোট সংরক্ষিত"); renderNoteList(); }); };
    actions.appendChild(searchToggle); actions.appendChild(fsDown); actions.appendChild(fsUp); actions.appendChild(bmBtn); actions.appendChild(noteBtn);
    toolbar.appendChild(title); toolbar.appendChild(actions);
    var searchBarWrap=document.createElement("div"); searchBarWrap.style.display="none";
    var progress=document.createElement("div"); progress.className="qx-lib-progress"; var bar=document.createElement("div"); bar.className="qx-lib-progress-bar"; progress.appendChild(bar);
    var content=document.createElement("div"); content.className="qx-lib-content"; content.tabIndex=0;
    if(isMd){ content.innerHTML=mdToHtml(text); } else { content.textContent=text; content.style.whiteSpace="pre-wrap"; }
    content.style.fontSize="16px";
    var bmList=document.createElement("div"); bmList.className="qx-lib-bm-list";
    var noteList=document.createElement("div"); noteList.className="qx-lib-note-list";
    function renderBmList(){ bmList.innerHTML=""; var bms=bmMap()[meta.id]||[]; if(bms.length){ var h=document.createElement("div"); h.className="qx-lib-sec-title"; h.textContent="বুকমার্ক ("+bms.length+")"; bmList.appendChild(h); bms.slice().reverse().forEach(function(bm){ var row=document.createElement("div"); row.className="qx-lib-bm-row-wrap"; var btn=document.createElement("button"); btn.className="qx-lib-bm-row"; btn.textContent=bm.label+" · "+new Date(bm.at).toLocaleDateString(); btn.onclick=function(){ content.scrollTop=bm.pos; }; var del=document.createElement("button"); del.className="qx-lib-bm-del"; del.textContent="×"; del.onclick=function(e){ e.stopPropagation(); var m=bmMap(); m[meta.id]=m[meta.id].filter(function(x){return x.id!==bm.id;}); bmSave(m); renderBmList(); }; row.appendChild(btn); row.appendChild(del); bmList.appendChild(row); }); } }
    function renderNoteList(){ noteList.innerHTML=""; var notes=noteMap()[meta.id]||[]; if(notes.length){ var h=document.createElement("div"); h.className="qx-lib-sec-title"; h.textContent="নোট ("+notes.length+")"; noteList.appendChild(h); notes.slice().reverse().forEach(function(nt){ var card=document.createElement("div"); card.className="qx-lib-note-card"; if(nt.snippet){ var sn=document.createElement("div"); sn.className="qx-lib-note-snippet"; sn.textContent='"'+nt.snippet+'"'; card.appendChild(sn); } var tx=document.createElement("div"); tx.className="qx-lib-note-text"; tx.textContent=nt.text; card.appendChild(tx); var metaRow=document.createElement("div"); metaRow.className="qx-lib-note-meta"; var date=document.createElement("small"); date.textContent=new Date(nt.at).toLocaleString(); metaRow.appendChild(date); var go=document.createElement("button"); go.className="qx-lib-note-go"; go.textContent="যান"; go.onclick=function(){ content.scrollTop=nt.pos; }; var del=document.createElement("button"); del.className="qx-lib-note-del"; del.textContent="মুছুন"; del.onclick=function(){ delNote(meta.id, nt.id); renderNoteList(); }; metaRow.appendChild(go); metaRow.appendChild(del); card.appendChild(metaRow); noteList.appendChild(card); }); } }
    var hits=[]; var curIdx=-1;
    var sBar=makeSearchBar(function(q, countEl){ hits=highlightSearch(content, q); curIdx = hits.length?0:-1; setActiveHit(hits, curIdx, countEl); }, function(){ if(!hits.length) return; curIdx--; curIdx=setActiveHit(hits, curIdx, sBar._count); }, function(){ if(!hits.length) return; curIdx++; curIdx=setActiveHit(hits, curIdx, sBar._count); }, function(){ searchBarWrap.style.display='none'; clearSearchHighlights(content); hits=[]; curIdx=-1; });
    searchBarWrap.appendChild(sBar);
    searchToggle.onclick=function(){ if(searchBarWrap.style.display==='none'){ searchBarWrap.style.display='block'; sBar._input.focus(); } else { searchBarWrap.style.display='none'; clearSearchHighlights(content); } };
    content.addEventListener("scroll", function(){ var pct=Math.round((content.scrollTop/(content.scrollHeight-content.clientHeight||1))*100); if(!isFinite(pct)) pct=0; bar.style.width=pct+"%"; updateProgress(meta.id, pct, {scrollTop:content.scrollTop, total:text.length}); });
    setTimeout(function(){ if(meta.scrollTop) content.scrollTop=meta.scrollTop; }, 80);
    wrap.appendChild(toolbar); wrap.appendChild(searchBarWrap); wrap.appendChild(progress); wrap.appendChild(content); wrap.appendChild(bmList); wrap.appendChild(noteList);
    appEl.innerHTML=""; appEl.appendChild(wrap); renderBmList(); renderNoteList();
  }

  function openPdfReader(meta, blob){
    var appEl=ensureApp(); if(!appEl) return; showOther(meta.name); qxNav.subBack=libStepBack;
    var wrap=document.createElement("div"); wrap.className="qx-lib-reader qx-lib-pdf";
    var toolbar=document.createElement("div"); toolbar.className="qx-lib-toolbar";
    var title=document.createElement("div"); title.className="qx-lib-toolbar-title"; title.textContent=meta.name;
    var actions=document.createElement("div"); actions.className="qx-lib-toolbar-actions";
    var noteBtn=document.createElement("button"); noteBtn.className="qx-lib-tbtn"; noteBtn.innerHTML="{{edit_note}}"; noteBtn.title="নোট"; noteBtn.onclick=function(){ promptNote("", function(val){ if(!val) return; addNote(meta.id, 0, val, "PDF নোট"); if(typeof showToast==="function") showToast("নোট সংরক্ষিত"); renderNoteListPdf(); }); };
    var openExt=document.createElement("button"); openExt.className="qx-lib-tbtn"; openExt.innerHTML="{{open_in_new}}"; openExt.setAttribute("aria-label","বাইরে খুলুন"); var url=URL.createObjectURL(blob); openExt.onclick=function(){ window.open(url,"_blank"); };
    actions.appendChild(noteBtn); actions.appendChild(openExt); toolbar.appendChild(title); toolbar.appendChild(actions);
    var hint=document.createElement("div"); hint.className="qx-lib-pdf-hint"; hint.textContent="PDF এর ভিতরে খুঁজতে ব্রাউজারের Find (Ctrl+F) ব্যবহার করুন";
    var frame=document.createElement("iframe"); frame.src=url; frame.className="qx-lib-pdf-frame"; frame.setAttribute("title", meta.name); frame.style.width="100%"; frame.style.height="calc(100vh - 240px)"; frame.style.border="0"; frame.onload=function(){ updateProgress(meta.id, 100, {}); };
    var noteList=document.createElement("div"); noteList.className="qx-lib-note-list";
    function renderNoteListPdf(){ noteList.innerHTML=""; var notes=noteMap()[meta.id]||[]; if(notes.length){ var h=document.createElement("div"); h.className="qx-lib-sec-title"; h.textContent="নোট ("+notes.length+")"; noteList.appendChild(h); notes.slice().reverse().forEach(function(nt){ var card=document.createElement("div"); card.className="qx-lib-note-card"; var tx=document.createElement("div"); tx.className="qx-lib-note-text"; tx.textContent=nt.text; card.appendChild(tx); var metaRow=document.createElement("div"); metaRow.className="qx-lib-note-meta"; var date=document.createElement("small"); date.textContent=new Date(nt.at).toLocaleString(); metaRow.appendChild(date); var del=document.createElement("button"); del.className="qx-lib-note-del"; del.textContent="মুছুন"; del.onclick=function(){ delNote(meta.id, nt.id); renderNoteListPdf(); }; metaRow.appendChild(del); card.appendChild(metaRow); noteList.appendChild(card); }); } }
    wrap.appendChild(toolbar); wrap.appendChild(hint); wrap.appendChild(frame); wrap.appendChild(noteList); appEl.innerHTML=""; appEl.appendChild(wrap); renderNoteListPdf();
    var obs=new MutationObserver(function(){ if(!wrap.isConnected){ URL.revokeObjectURL(url); obs.disconnect(); } }); obs.observe(document.body, {childList:true, subtree:true});
  }

  async function openEpubReader(meta, file){
    var appEl=ensureApp(); if(!appEl) return; showOther(meta.name); qxNav.subBack=libStepBack;
    var wrap=document.createElement("div"); wrap.className="qx-lib-reader qx-lib-epub";
    var toolbar=document.createElement("div"); toolbar.className="qx-lib-toolbar";
    var title=document.createElement("div"); title.className="qx-lib-toolbar-title"; title.textContent=meta.name+" · লোড হচ্ছে…";
    var actions=document.createElement("div"); actions.className="qx-lib-toolbar-actions";
    var searchToggle=document.createElement("button"); searchToggle.className="qx-lib-tbtn"; searchToggle.innerHTML="{{search}}"; searchToggle.title="খুঁজুন";
    var prevBtn=document.createElement("button"); prevBtn.className="qx-lib-tbtn"; prevBtn.innerHTML="{{chevron_left}}"; prevBtn.setAttribute("aria-label","আগের পাতা");
    var nextBtn=document.createElement("button"); nextBtn.className="qx-lib-tbtn"; nextBtn.innerHTML="{{chevron_right}}"; nextBtn.setAttribute("aria-label","পরের পাতা");
    var tocBtn=document.createElement("button"); tocBtn.className="qx-lib-tbtn"; tocBtn.innerHTML="{{list_alt}}"; tocBtn.setAttribute("aria-label","সূচিপত্র");
    var noteBtn=document.createElement("button"); noteBtn.className="qx-lib-tbtn"; noteBtn.innerHTML="{{edit_note}}"; noteBtn.setAttribute("aria-label","নোট");
    actions.appendChild(searchToggle); actions.appendChild(prevBtn); actions.appendChild(nextBtn); actions.appendChild(tocBtn); actions.appendChild(noteBtn);
    toolbar.appendChild(title); toolbar.appendChild(actions);
    var searchWrap=document.createElement("div"); searchWrap.className="qx-lib-epub-search-wrap"; searchWrap.style.display="none";
    var searchBar, epubSearchResults;
    var content=document.createElement("div"); content.className="qx-lib-content qx-lib-epub-content";
    var progress=document.createElement("div"); progress.className="qx-lib-progress"; var bar=document.createElement("div"); bar.className="qx-lib-progress-bar"; progress.appendChild(bar);
    var noteList=document.createElement("div"); noteList.className="qx-lib-note-list";
    function renderNoteListEpub(chIdx){ noteList.innerHTML=""; var allNotes=noteMap()[meta.id]||[]; if(allNotes.length){ var h=document.createElement("div"); h.className="qx-lib-sec-title"; h.textContent="নোট ("+allNotes.length+")"; noteList.appendChild(h); allNotes.slice().reverse().forEach(function(nt){ var card=document.createElement("div"); card.className="qx-lib-note-card"+(nt.chapterIndex===chIdx?" current":""); if(nt.snippet){ var sn=document.createElement("div"); sn.className="qx-lib-note-snippet"; sn.textContent='"'+nt.snippet+'"'; card.appendChild(sn); } var tx=document.createElement("div"); tx.className="qx-lib-note-text"; tx.textContent=nt.text; card.appendChild(tx); var metaRow=document.createElement("div"); metaRow.className="qx-lib-note-meta"; var date=document.createElement("small"); date.textContent="Ch "+(nt.chapterIndex!=null?nt.chapterIndex+1:"?")+" · "+new Date(nt.at).toLocaleString(); metaRow.appendChild(date); var go=document.createElement("button"); go.className="qx-lib-note-go"; go.textContent="যান"; go.onclick=function(){ if(nt.chapterIndex!=null) renderChapter(nt.chapterIndex); setTimeout(function(){ content.scrollTop=nt.pos; }, 200); }; var del=document.createElement("button"); del.className="qx-lib-note-del"; del.textContent="মুছুন"; del.onclick=function(){ delNote(meta.id, nt.id); renderNoteListEpub(chIdx); }; metaRow.appendChild(go); metaRow.appendChild(del); card.appendChild(metaRow); noteList.appendChild(card); }); } }
    wrap.appendChild(toolbar); wrap.appendChild(searchWrap); wrap.appendChild(progress); wrap.appendChild(content); wrap.appendChild(noteList);
    appEl.innerHTML=""; appEl.appendChild(wrap);
    var chIndex=0; var bookRef=null; var hits=[]; var curIdx=-1;
    function doEpubHighlight(q){ clearSearchHighlights(content); if(!q) { hits=[]; return; } hits=highlightSearch(content, q); curIdx=hits.length?0:-1; setActiveHit(hits, curIdx, searchBar?searchBar._count:null); }
    function buildGlobalSearch(q){
      if(!bookRef || !q || q.trim().length<2){ epubSearchResults.innerHTML=""; return; }
      var qq=q.trim().toLowerCase(); epubSearchResults.innerHTML=""; var total=0;
      bookRef.chapters.forEach(function(ch, idx){
        var plain; try{ var d=new DOMParser().parseFromString(ch.html, "text/html"); plain=(d.body.textContent||"").replace(/\s+/g,' ').trim(); }catch(e){ plain=""; }
        if(!plain) return; var low=plain.toLowerCase(); var pos=0; var matches=[]; 
        while((pos=low.indexOf(qq, pos))>=0){ if(matches.length>=5) break; var start=Math.max(0, pos-40); var end=Math.min(plain.length, pos+qq.length+60); matches.push({pos:pos, snippet:plain.slice(start,end)}); pos+=qq.length; total++; }
        if(matches.length){ var grp=document.createElement("div"); grp.className="qx-lib-epub-search-group"; var ghead=document.createElement("div"); ghead.className="qx-lib-epub-search-ghead"; ghead.textContent="অধ্যায় "+(idx+1)+" · "+matches.length+" টি"; grp.appendChild(ghead); matches.forEach(function(mm){ var row=document.createElement("button"); row.className="qx-lib-epub-search-item"; appendHighlightedSnippet(row,mm.snippet,q); row.onclick=function(){ renderChapter(idx); setTimeout(function(){ doEpubHighlight(q); }, 250); }; grp.appendChild(row); }); epubSearchResults.appendChild(grp); }
      });
      if(!total){ epubSearchResults.innerHTML="<div style='padding:12px;color:var(--qx-meta-color);font-size:13px'>কোনো ফলাফল পাওয়া যায়নি</div>"; }
    }
    function renderChapter(idx){
      if(!bookRef) return; if(idx<0) idx=0; if(idx>=bookRef.chapters.length) idx=bookRef.chapters.length-1; chIndex=idx;
      var ch=bookRef.chapters[idx]; content.replaceChildren(safeEpubFragment(ch.html,bookRef.imageUrls)); content.scrollTop=0;
      var pct=Math.round(((idx+1)/bookRef.chapters.length)*100); bar.style.width=pct+"%"; updateProgress(meta.id, pct, {chapterIndex:idx});
      var list=libList(); var f=list.find(function(x){return x.id===meta.id;}); if(f){ f.chapterIndex=idx; libSave(list); } renderNoteListEpub(idx);
      if(searchBar && searchBar._input && searchBar._input.value.trim()){ setTimeout(function(){ doEpubHighlight(searchBar._input.value.trim()); }, 50); }
    }
    searchBar=makeSearchBar(function(q, countEl){ doEpubHighlight(q); buildGlobalSearch(q); }, function(){ if(!hits.length) return; curIdx--; curIdx=setActiveHit(hits, curIdx, searchBar._count); }, function(){ if(!hits.length) return; curIdx++; curIdx=setActiveHit(hits, curIdx, searchBar._count); }, function(){ searchWrap.style.display='none'; clearSearchHighlights(content); epubSearchResults.innerHTML=""; });
    epubSearchResults=document.createElement("div"); epubSearchResults.className="qx-lib-epub-search-results";
    searchWrap.appendChild(searchBar); searchWrap.appendChild(epubSearchResults);
    searchToggle.onclick=function(){ if(searchWrap.style.display==='none'){ searchWrap.style.display='block'; searchBar._input.focus(); } else { searchWrap.style.display='none'; clearSearchHighlights(content); } };
    try{
      var buf=await file.arrayBuffer(); var book=await parseEpub(buf); bookRef=book; title.textContent=book.title+(book.author?" · "+book.author:"");
      var saved=libList().find(function(x){return x.id===meta.id;}); if(saved && typeof saved.chapterIndex==="number") chIndex=saved.chapterIndex;
      prevBtn.onclick=function(){ renderChapter(chIndex-1); }; nextBtn.onclick=function(){ renderChapter(chIndex+1); };
      tocBtn.onclick=function(){ var toc=document.createElement("div"); toc.className="qx-lib-toc"; book.chapters.forEach(function(ch, i){ var b=document.createElement("button"); b.className="qx-lib-toc-item"; b.textContent="অধ্যায় "+(i+1); b.onclick=function(){ renderChapter(i); toc.remove(); }; toc.appendChild(b); }); var close=document.createElement("button"); close.className="qx-lib-toc-close"; close.textContent="বন্ধ"; close.onclick=function(){ toc.remove(); }; toc.appendChild(close); wrap.appendChild(toc); };
      noteBtn.onclick=function(){ var snippet=getSelectedSnippet(); promptNote("", function(val){ if(!val) return; addNote(meta.id, content.scrollTop, val, snippet, chIndex); if(typeof showToast==="function") showToast("নোট সংরক্ষিত"); renderNoteListEpub(chIndex); }); };
      renderChapter(chIndex);
      content.addEventListener("scroll", function(){ updateProgress(meta.id, Math.round(((chIndex+1)/book.chapters.length)*100), {scrollTop:content.scrollTop, chapterIndex:chIndex}); });
    }catch(e){ console.error("EPUB reader failed",e); title.textContent="EPUB পড়া যায়নি"; content.replaceChildren(); var errorNotice=document.createElement("div"); errorNotice.style.cssText="padding:16px;color:var(--qx-meta-color)"; errorNotice.textContent="EPUB পড়া যায়নি। ফাইলটি ক্ষতিগ্রস্ত বা সমর্থিত নয়।"; content.appendChild(errorNotice); }
  }

  function openAudioReader(meta, blob){
    var appEl=ensureApp(); if(!appEl) return; showOther(meta.name); qxNav.subBack=libStepBack;
    var wrap=document.createElement("div"); wrap.className="qx-lib-reader qx-lib-audio";
    var toolbar=document.createElement("div"); toolbar.className="qx-lib-toolbar"; var title=document.createElement("div"); title.className="qx-lib-toolbar-title"; title.textContent=meta.name; wrap.appendChild(toolbar);
    var playerBox=document.createElement("div"); playerBox.className="qx-lib-audio-box"; var audio=document.createElement("audio"); audio.controls=true; audio.style.width="100%"; var url=URL.createObjectURL(blob); audio.src=url; var info=document.createElement("div"); info.className="qx-lib-audio-info"; info.textContent=fmtSize(meta.size)+" · "+kindLabel(meta.kind); playerBox.appendChild(audio); playerBox.appendChild(info);
    var noteList=document.createElement("div"); noteList.className="qx-lib-note-list"; var noteBtn=document.createElement("button"); noteBtn.className="qx-btn"; noteBtn.textContent="নোট যোগ করুন"; noteBtn.style.marginTop="12px"; noteBtn.onclick=function(){ promptNote("", function(val){ if(!val) return; addNote(meta.id, Math.floor(audio.currentTime), val, Math.floor(audio.currentTime)+"s"); renderNoteListAudio(); }); };
    function renderNoteListAudio(){ noteList.innerHTML=""; var notes=noteMap()[meta.id]||[]; if(notes.length){ var h=document.createElement("div"); h.className="qx-lib-sec-title"; h.textContent="নোট ("+notes.length+")"; noteList.appendChild(h); notes.slice().reverse().forEach(function(nt){ var card=document.createElement("div"); card.className="qx-lib-note-card"; var tx=document.createElement("div"); tx.className="qx-lib-note-text"; tx.textContent=nt.text; card.appendChild(tx); var metaRow=document.createElement("div"); metaRow.className="qx-lib-note-meta"; var date=document.createElement("small"); date.textContent=new Date(nt.at).toLocaleString(); metaRow.appendChild(date); var go=document.createElement("button"); go.className="qx-lib-note-go"; go.textContent=nt.snippet+" এ যান"; go.onclick=function(){ audio.currentTime=nt.pos; audio.play(); }; var del=document.createElement("button"); del.className="qx-lib-note-del"; del.textContent="মুছুন"; del.onclick=function(){ delNote(meta.id, nt.id); renderNoteListAudio(); }; metaRow.appendChild(go); metaRow.appendChild(del); card.appendChild(metaRow); noteList.appendChild(card); }); } }
    wrap.appendChild(playerBox); wrap.appendChild(noteBtn); wrap.appendChild(noteList); appEl.innerHTML=""; appEl.appendChild(wrap); renderNoteListAudio(); audio.addEventListener("play", function(){ updateProgress(meta.id, 0, {}); }); var obs=new MutationObserver(function(){ if(!wrap.isConnected){ URL.revokeObjectURL(url); obs.disconnect(); } }); obs.observe(document.body, {childList:true, subtree:true});
  }

  // Open an externally supplied EPUB directly without silently importing it into Library storage.
  window.qxOpenEpubFile = function(file){
    if(!file) return false;
    openEpubReader({ id: "external-" + uid(), name: file.name || "EPUB বই", size: file.size || 0, kind: "epub" }, file);
    return true;
  };

  window.qxOpenLibraryFile = function(id){
    var list=libList(); var meta=list.find(function(x){return x.id===id;}); if(!meta){ if(typeof showToast==="function") showToast("ফাইল পাওয়া যায়নি"); return; }
    idbGet(id).then(function(blob){
      if(!blob){ if(typeof showToast==="function") showToast("ফাইল ডেটা পাওয়া যায়নি, আবার যোগ করুন"); return; }
      var kind=meta.kind||detectKind({name:meta.name, type:""});
      function openBasicReader(){
        if(kind==="pdf") openPdfReader(meta, blob); else if(kind==="audio") openAudioReader(meta, blob); else if(kind==="epub") openEpubReader(meta, blob); else { blob.text().then(function(txt){ openTxtReader(meta, txt, kind==="md"); }); }
      }
      if((kind==="pdf"||kind==="md"||kind==="txt") && typeof window.qxLoadDocs==="function"){
        var docFile=new File([blob], meta.name||"document", {type: blob.type||""});
        window.qxLoadDocs().then(function(doc){ return doc.open({file:docFile, handle:null, kind:kind, library:makeDocAdapter(meta)}); }).catch(function(err){ console.warn("doqx.js unavailable, using the basic Library reader:", err); openBasicReader(); });
      } else { openBasicReader(); }
    });
  };

  function showCollectionModal(fileId){
    var cols=colList(); var modal=document.createElement("div"); modal.className="qx-lib-col-modal-overlay";
    var box=document.createElement("div"); box.className="qx-lib-col-modal"; var h=document.createElement("div"); h.className="qx-lib-col-modal-head"; h.innerHTML="<b>ফোল্ডারে যোগ করুন</b><button class='qx-lib-col-modal-close'>×</button>"; h.querySelector("button").onclick=function(){ modal.remove(); }; box.appendChild(h);
    var listEl=document.createElement("div"); listEl.className="qx-lib-col-modal-list";
    if(!cols.length){ var empty=document.createElement("div"); empty.textContent="এখনো কোনো ফোল্ডার নেই। নিচে নতুন তৈরি করুন।"; empty.style.cssText="padding:12px;color:var(--qx-meta-color);font-size:13px"; listEl.appendChild(empty); } else { cols.forEach(function(col){ var row=document.createElement("label"); row.className="qx-lib-col-modal-row"; var cb=document.createElement("input"); cb.type="checkbox"; cb.checked=col.fileIds.indexOf(fileId)>=0; cb.onchange=function(){ toggleInCollection(col.id, fileId); if(typeof showToast==="function") showToast(cb.checked?"ফোল্ডারে যোগ হয়েছে":"ফোল্ডার থেকে সরানো হয়েছে"); }; var name=document.createElement("span"); name.textContent=col.name+" ("+col.fileIds.length+")"; row.appendChild(cb); row.appendChild(name); listEl.appendChild(row); }); }
    box.appendChild(listEl);
    var newRow=document.createElement("div"); newRow.className="qx-lib-col-modal-new"; var newInput=document.createElement("input"); newInput.type="text"; newInput.placeholder="নতুন ফোল্ডারের নাম"; var newBtn=document.createElement("button"); newBtn.textContent="তৈরি"; newBtn.className="qx-btn"; newBtn.onclick=function(){ var name=newInput.value.trim(); if(!name) return; var col=createCollection(name); if(col){ addToCollection(col.id, fileId); newInput.value=""; listEl.innerHTML=""; colList().forEach(function(c){ var row=document.createElement("label"); row.className="qx-lib-col-modal-row"; var cb=document.createElement("input"); cb.type="checkbox"; cb.checked=c.fileIds.indexOf(fileId)>=0; cb.onchange=function(){ toggleInCollection(c.id, fileId); }; var nm=document.createElement("span"); nm.textContent=c.name+" ("+c.fileIds.length+")"; row.appendChild(cb); row.appendChild(nm); listEl.appendChild(row); }); if(typeof showToast==="function") showToast("ফোল্ডার তৈরি ও যোগ হয়েছে"); } }; newRow.appendChild(newInput); newRow.appendChild(newBtn); box.appendChild(newRow);
    var doneBtn=document.createElement("button"); doneBtn.textContent="সম্পন্ন"; doneBtn.className="qx-btn qx-lib-col-modal-done"; doneBtn.onclick=function(){ modal.remove(); window.renderLibrary(); }; box.appendChild(doneBtn); modal.appendChild(box); document.body.appendChild(modal); modal.onclick=function(e){ if(e.target===modal) modal.remove(); };
  }

  async function searchInsideAllBooks(query, onProgress, onResult){
    var q=query.trim().toLowerCase(); if(!q || q.length<2) return []; var list=libList(); var results=[];
    for(var i=0;i<list.length;i++){
      var meta=list[i]; if(['txt','md','epub'].indexOf(meta.kind)<0) continue;
      if(onProgress) onProgress(meta.name, i, list.length);
      try{
        var blob=await idbGet(meta.id); if(!blob) continue;
        if(meta.kind==='epub'){
          try{
            var buf=await blob.arrayBuffer(); var book=await parseEpub(buf);
            for(var ci=0;ci<book.chapters.length;ci++){
              var ch=book.chapters[ci]; var plain; try{ var d=new DOMParser().parseFromString(ch.html, "text/html"); plain=(d.body.textContent||"").replace(/\s+/g,' ').trim(); }catch(e){ plain=""; }
              if(!plain) continue; var low=plain.toLowerCase(); var pos=low.indexOf(q);
              if(pos>=0){ var start=Math.max(0, pos-40); var end=Math.min(plain.length, pos+q.length+60); results.push({fileId:meta.id, fileName:meta.name, kind:meta.kind, chapter:ci, snippet:plain.slice(start,end), pos:pos}); if(onResult) onResult(results[results.length-1]); if(results.length>=50) break; }
            }
          }catch(e){}
        } else {
          var txt=await blob.text(); var low=txt.toLowerCase(); var idx=low.indexOf(q); var cnt=0;
          while(idx>=0 && cnt<5){ var start=Math.max(0, idx-40); var end=Math.min(txt.length, idx+q.length+60); results.push({fileId:meta.id, fileName:meta.name, kind:meta.kind, chapter:null, snippet:txt.slice(start,end), pos:idx}); if(onResult) onResult(results[results.length-1]); cnt++; idx=low.indexOf(q, idx+q.length); if(results.length>=50) break; }
        }
      }catch(e){} if(results.length>=50) break;
    }
    return results;
  }
  window.qxLibrarySearchInside = searchInsideAllBooks;

  // STATS
  function computeStats(){
    var list=libList(); var notes=noteMap(); var bms=bmMap(); var cols=colList();
    var total=list.length;
    var finished=list.filter(function(x){return (x.progress||0)>=100;}).length;
    var inProg=list.filter(function(x){return (x.progress||0)>0 && (x.progress||0)<100;}).length;
    var notStarted=list.filter(function(x){return (x.progress||0)===0;}).length;
    var totalNotes=0; for(var k in notes){ totalNotes+=(notes[k]||[]).length; }
    var totalBm=0; for(var k in bms){ totalBm+=(bms[k]||[]).length; }
    var totalSize=list.reduce(function(s,x){return s+(x.size||0);},0);
    var avgProg= total? Math.round(list.reduce(function(s,x){return s+(x.progress||0);},0)/total) : 0;
    return {total:total, finished:finished, inProg:inProg, notStarted:notStarted, totalNotes:totalNotes, totalBm:totalBm, totalSize:totalSize, avgProg:avgProg, collections:cols.length};
  }
  window.qxLibraryStats = computeStats;

  window.qxLibraryShowStats = function(){
    var appEl=ensureApp(); if(!appEl) return;
    showOther("লাইব্রেরি পরিসংখ্যান"); qxNav.subBack=libStepBack;
    var s=computeStats();
    var list=libList(); var cols=colList(); var notes=noteMap();
    var wrap=document.createElement("div"); wrap.className="qx-lib-page";
    var head=document.createElement("div"); head.className="qx-lib-page-head";
    var hTitle=document.createElement("h2"); hTitle.className="qx-lib-page-title"; hTitle.textContent="লাইব্রেরি পরিসংখ্যান";
    var back=document.createElement("button"); back.className="qx-btn"; back.textContent="← লাইব্রেরি"; back.onclick=function(){ window.renderLibrary(); };
    head.appendChild(hTitle); head.appendChild(back); wrap.appendChild(head);

    var statsGrid=document.createElement("div"); statsGrid.className="qx-lib-stats-grid";
    var mkStat=function(icon, label, value, sub){
      var card=document.createElement("div"); card.className="qx-lib-stat-card";
      card.innerHTML="<span class='ms'>"+icon+"</span><div><b>"+value+"</b><small>"+label+"</small>"+(sub?"<small class='qx-lib-stat-sub'>"+sub+"</small>":"")+"</div>";
      return card;
    };
    statsGrid.appendChild(mkStat("library_books","মোট বই", s.total, fmtSize(s.totalSize)));
    statsGrid.appendChild(mkStat("check_circle","শেষ", s.finished, s.total?" "+Math.round((s.finished/s.total)*100)+"%":""));
    statsGrid.appendChild(mkStat("auto_stories","পড়া চলছে", s.inProg, s.avgProg+"% গড়"));
    statsGrid.appendChild(mkStat("edit_note","নোট", s.totalNotes, s.totalBm+" বুকমার্ক"));
    statsGrid.appendChild(mkStat("folder","ফোল্ডার", s.collections, cols.length?cols.map(function(c){return c.name;}).slice(0,2).join(", "):""));
    statsGrid.appendChild(mkStat("hourglass_empty","শুরু হয়নি", s.notStarted, ""));
    wrap.appendChild(statsGrid);

    // progress chart
    if(list.length){
      var chartTitle=document.createElement("div"); chartTitle.className="qx-lib-sec-title"; chartTitle.textContent="অগ্রগতি";
      wrap.appendChild(chartTitle);
      var chart=document.createElement("div"); chart.className="qx-lib-progress-chart";
      list.slice(0,12).forEach(function(meta){
        var row=document.createElement("div"); row.className="qx-lib-prog-row";
        var name=document.createElement("span"); name.className="qx-lib-prog-name"; name.textContent=meta.name.length>28?meta.name.slice(0,28)+"…":meta.name;
        var barWrap=document.createElement("div"); barWrap.className="qx-lib-prog-bar-wrap";
        var bar=document.createElement("div"); bar.className="qx-lib-prog-bar"; bar.style.width=(meta.progress||0)+"%";
        barWrap.appendChild(bar);
        var pct=document.createElement("span"); pct.className="qx-lib-prog-pct"; pct.textContent=(meta.progress||0)+"%";
        row.appendChild(name); row.appendChild(barWrap); row.appendChild(pct);
        row.onclick=function(){ window.qxOpenLibraryFile(meta.id); };
        chart.appendChild(row);
      });
      wrap.appendChild(chart);
    }

    // collection breakdown
    if(cols.length){
      var colTitle=document.createElement("div"); colTitle.className="qx-lib-sec-title"; colTitle.textContent="ফোল্ডার অনুযায়ী";
      wrap.appendChild(colTitle);
      var colListEl=document.createElement("div"); colListEl.className="qx-lib-col-breakdown";
      cols.forEach(function(col){
        var row=document.createElement("div"); row.className="qx-lib-col-breakdown-row";
        row.innerHTML="<b>"+col.name+"</b><span>"+col.fileIds.length+" টি বই</span>";
        row.onclick=function(){ window.renderLibrary(); setTimeout(function(){ var chip=document.querySelector('.qx-lib-chip'); },100); };
        colListEl.appendChild(row);
      });
      wrap.appendChild(colListEl);
    }

    appEl.innerHTML=""; appEl.appendChild(wrap);
  };

  window.renderLibrary = function(){
    var appEl=ensureApp(); if(!appEl) return;
    qxNav.subBack=null;
    showOther("লাইব্রেরি");
    var list=libList();
    var cols=colList();
    var wrap=document.createElement("div"); wrap.className="qx-lib-page";
    var head=document.createElement("div"); head.className="qx-lib-page-head";
    var hTitle=document.createElement("h2"); hTitle.textContent="আমার লাইব্রেরি"; hTitle.className="qx-lib-page-title";
    var headActions=document.createElement("div"); headActions.className="qx-lib-page-actions";
    var statBtn=document.createElement("button"); statBtn.className="qx-btn qx-lib-col-create"; statBtn.innerHTML="{{query_stats}} পরিসংখ্যান"; statBtn.type="button"; statBtn.onclick=function(){ window.qxLibraryShowStats(); };
    var importBtn=document.createElement("button"); importBtn.className="qx-btn qx-lib-import"; importBtn.innerHTML="{{upload}} ফাইল যোগ করুন"; importBtn.type="button";
    importBtn.onclick=function(){ var input=document.createElement("input"); input.type="file"; input.accept=".pdf,.txt,.md,.markdown,.epub,.mp3,.m4a,.ogg,.wav"; input.onchange=function(){ var f=input.files[0]; if(f){ var k=detectKind(f); addFile(f,k).then(function(){ window.renderLibrary(); }); } }; input.click(); };
    var newColBtn=document.createElement("button"); newColBtn.className="qx-btn qx-lib-col-create"; newColBtn.innerHTML="{{create_new_folder}} ফোল্ডার"; newColBtn.type="button"; newColBtn.onclick=function(){ promptCollection(function(name){ createCollection(name); window.renderLibrary(); }); };
    headActions.appendChild(statBtn); headActions.appendChild(newColBtn); headActions.appendChild(importBtn);
    head.appendChild(hTitle); head.appendChild(headActions);
    wrap.appendChild(head);

    // STATS top
    var s=computeStats();
    var statsBar=document.createElement("div"); statsBar.className="qx-lib-stats-bar";
    statsBar.innerHTML="<span><b>"+s.total+"</b> বই</span><span><b>"+s.finished+"</b> শেষ</span><span><b>"+s.totalNotes+"</b> নোট</span><span><b>"+s.avgProg+"%</b> গড়</span>";
    wrap.appendChild(statsBar);

    var searchBox=document.createElement("div"); searchBox.className="qx-search";
    var searchIc=document.createElement("span"); searchIc.className="qx-search-ic"; searchIc.textContent="{{search}}";
    var searchInput=document.createElement("input"); searchInput.type="search"; searchInput.placeholder="লাইব্রেরিতে খুঁজুন…";
    var deepChk=document.createElement("label"); deepChk.className="qx-lib-deep-chk"; deepChk.innerHTML="<input type='checkbox'> <span>বইয়ের ভিতরেও</span>";
    var deepInput=deepChk.querySelector("input");
    searchBox.appendChild(searchIc); searchBox.appendChild(searchInput); searchBox.appendChild(deepChk);
    wrap.appendChild(searchBox);

    var deepResults=document.createElement("div"); deepResults.className="qx-lib-deep-results"; deepResults.style.display="none";
    wrap.appendChild(deepResults);

    var chipWrap=document.createElement("div"); chipWrap.className="qx-lib-chips";
    var activeFilter={type:"all", value:null};
    function isActive(t, v){ return activeFilter.type===t && activeFilter.value===v; }
    function renderChips(){
      chipWrap.innerHTML="";
      var mkChip=function(label, type, val, count, removable){
        var chip=document.createElement("button"); chip.className="qx-lib-chip"+(isActive(type,val)?" active":"");
        chip.innerHTML="<span>"+label+(typeof count==="number"?" ("+count+")":"")+"</span>"+(removable?"<span class='qx-lib-chip-x'>×</span>":"");
        chip.onclick=function(e){
          if(removable && e.target.classList.contains("qx-lib-chip-x")){
            e.stopPropagation();
            if(type==="collection"){
              if(confirm(label+" ফোল্ডার মুছবেন? ফাইল মুছবে না।")){ deleteCollection(val); activeFilter={type:"all", value:null}; renderChips(); draw(searchInput.value); }
            }
            return;
          }
          if(isActive(type,val)){ activeFilter={type:"all", value:null}; } else { activeFilter={type:type, value:val}; }
          renderChips(); draw(searchInput.value);
        };
        return chip;
      };
      chipWrap.appendChild(mkChip("সব", "all", null, list.length));
      var kinds={pdf:0, epub:0, txt:0, md:0, audio:0};
      list.forEach(function(it){ if(kinds[it.kind]!=null) kinds[it.kind]++; });
      if(kinds.pdf) chipWrap.appendChild(mkChip("PDF","kind","pdf",kinds.pdf));
      if(kinds.epub) chipWrap.appendChild(mkChip("EPUB","kind","epub",kinds.epub));
      if(kinds.md||kinds.txt) chipWrap.appendChild(mkChip("টেক্সট","kind","text", (kinds.md||0)+(kinds.txt||0)));
      if(kinds.audio) chipWrap.appendChild(mkChip("অডিও","kind","audio",kinds.audio));
      cols.forEach(function(col){ chipWrap.appendChild(mkChip(col.name, "collection", col.id, col.fileIds.length, true)); });
    }
    renderChips();
    wrap.appendChild(chipWrap);

    wrap.addEventListener("dragover", function(e){ e.preventDefault(); wrap.classList.add("qx-lib-drag"); });
    wrap.addEventListener("dragleave", function(){ wrap.classList.remove("qx-lib-drag"); });
    wrap.addEventListener("drop", function(e){
      e.preventDefault(); wrap.classList.remove("qx-lib-drag");
      var files=e.dataTransfer&&e.dataTransfer.files;
      if(files&&files[0]){ var f=files[0]; var k=detectKind(f); addFile(f,k).then(function(){ window.renderLibrary(); }); }
    });

    if(list.length){
      var last=list.slice().sort(function(a,b){return (b.lastReadAt||0)-(a.lastReadAt||0);})[0];
      if(last && last.lastReadAt){
        var cont=document.createElement("div"); cont.className="qx-lib-continue";
        var notesCount=(noteMap()[last.id]||[]).length;
        var colNames=getCollectionsForFile(last.id).map(function(c){return c.name;}).slice(0,2).join(", ");
        cont.innerHTML="<div class='qx-lib-continue-label'>পড়া চালিয়ে যান</div><div class='qx-lib-continue-card'><span class='ms'>"+kindIcon(last.kind)+"</span><div><b>"+last.name+"</b><small>"+kindLabel(last.kind)+" · "+(last.progress||0)+"% পড়া"+(notesCount?" · "+notesCount+" নোট":"")+(colNames?" · "+colNames:"")+"</small></div></div>";
        cont.onclick=function(){ window.qxOpenLibraryFile(last.id); };
        wrap.appendChild(cont);
      }
    }

    var grid=document.createElement("div"); grid.className="qx-lib-grid";
    function draw(filter){
      grid.innerHTML="";
      var filtered=list.filter(function(it){
        if(filter && it.name.toLowerCase().indexOf(filter.toLowerCase())<0) return false;
        if(activeFilter.type==="kind"){ if(activeFilter.value==="text") return it.kind==="txt"||it.kind==="md"; return it.kind===activeFilter.value; }
        if(activeFilter.type==="collection"){ var col=colList().find(function(c){return c.id===activeFilter.value;}); return col? col.fileIds.indexOf(it.id)>=0 : false; }
        return true;
      });
      if(!filtered.length){
        var empty=document.createElement("div"); empty.className="qx-lib-empty";
        empty.innerHTML="<div style='font-size:48px;opacity:.4'>{{library_books}}</div><p>"+(activeFilter.type!=="all"?"এই ফোল্ডারে কোনো ফাইল নেই":"এখনো কোনো ফাইল যোগ করা হয়নি")+"</p><small>PDF, TXT, MD, EPUB ও অডিও সমর্থিত। ফাইল শুধু আপনার ডিভাইসে থাকবে।</small>";
        grid.appendChild(empty); return;
      }
      filtered.forEach(function(meta){
        var notesCount=(noteMap()[meta.id]||[]).length;
        var colBadges=getCollectionsForFile(meta.id);
        var card=document.createElement("div"); card.className="qx-lib-card";
        var ic=document.createElement("span"); ic.className="qx-lib-card-ic ms"; ic.textContent=kindIcon(meta.kind);
        var info=document.createElement("div"); info.className="qx-lib-card-info";
        var name=document.createElement("b"); name.textContent=meta.name; name.className="qx-lib-card-name";
        var sub=document.createElement("small"); sub.textContent=kindLabel(meta.kind)+" · "+fmtSize(meta.size)+(meta.progress?" · "+meta.progress+"%":"")+(notesCount?" · "+notesCount+" নোট":"");
        info.appendChild(name); info.appendChild(sub);
        if(colBadges.length){ var badgeWrap=document.createElement("div"); badgeWrap.className="qx-lib-card-badges"; colBadges.slice(0,3).forEach(function(cb){ var b=document.createElement("span"); b.className="qx-lib-badge"; b.textContent=cb.name; badgeWrap.appendChild(b); }); info.appendChild(badgeWrap); }
        var prog=document.createElement("div"); prog.className="qx-lib-card-prog"; var bar=document.createElement("div"); bar.style.width=(meta.progress||0)+"%"; prog.appendChild(bar);
        var actions=document.createElement("div"); actions.className="qx-lib-card-actions";
        var folderBtn=document.createElement("button"); folderBtn.className="qx-lib-card-btn"; folderBtn.innerHTML="{{folder}}"; folderBtn.title="ফোল্ডারে যোগ"; folderBtn.onclick=function(e){ e.stopPropagation(); showCollectionModal(meta.id); };
        var openBtn=document.createElement("button"); openBtn.className="qx-lib-card-btn"; openBtn.innerHTML="{{open_in_new}}"; openBtn.title="খুলুন"; openBtn.onclick=function(e){ e.stopPropagation(); window.qxOpenLibraryFile(meta.id); };
        var delBtn=document.createElement("button"); delBtn.className="qx-lib-card-btn danger"; delBtn.innerHTML="{{delete}}"; delBtn.title="মুছুন"; delBtn.onclick=function(e){ e.stopPropagation(); if(!confirm(meta.name+" মুছে ফেলবেন?")) return; var newList=libList().filter(function(x){return x.id!==meta.id;}); libSave(newList); var cl=colList(); cl.forEach(function(c){ c.fileIds=c.fileIds.filter(function(fid){return fid!==meta.id;}); }); colSave(cl); idbDel(meta.id).then(function(){ window.renderLibrary(); }); };
        actions.appendChild(folderBtn); actions.appendChild(openBtn); actions.appendChild(delBtn);
        card.appendChild(ic); card.appendChild(info); card.appendChild(actions); card.appendChild(prog);
        card.onclick=function(){ window.qxOpenLibraryFile(meta.id); };
        grid.appendChild(card);
      });
    }
    draw("");
    var deepSearchTimer=null;
    searchInput.addEventListener("input", function(){
      var q=searchInput.value.trim();
      if(!deepInput.checked){ deepResults.style.display="none"; draw(q); return; }
      if(q.length<2){ deepResults.style.display="none"; draw(""); return; }
      clearTimeout(deepSearchTimer);
      deepResults.style.display="block";
      deepResults.innerHTML="<div style='padding:12px;color:var(--qx-meta-color)'>ভিতরে খোঁজা হচ্ছে…</div>";
      deepSearchTimer=setTimeout(function(){
        deepResults.innerHTML="";
        var count=0;
        searchInsideAllBooks(q, null, function(res){
          count++;
          var row=document.createElement("div"); row.className="qx-lib-deep-item";
          var esc=res.snippet.replace(/</g,'&lt;').replace(/>/g,'&gt;');
          var re=new RegExp('('+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi');
          esc=esc.replace(re, '<b>$1</b>');
          row.innerHTML="<div class='qx-lib-deep-file'><span class='ms'>"+kindIcon(res.kind)+"</span><b>"+qxEscapeHtml(res.fileName)+"</b>"+(res.chapter!=null?" · অধ্যায় "+(res.chapter+1):"")+"</div><div class='qx-lib-deep-snippet'>"+esc+"</div>";
          row.onclick=function(){ window.qxOpenLibraryFile(res.fileId); };
          deepResults.appendChild(row);
        }).then(function(all){ if(!all.length){ deepResults.innerHTML="<div style='padding:12px;color:var(--qx-meta-color)'>ভিতরে কোনো ফলাফল নেই</div>"; } });
      }, 400);
    });
    deepInput.addEventListener("change", function(){ if(deepInput.checked && searchInput.value.trim().length>=2){ searchInput.dispatchEvent(new Event('input')); } else { deepResults.style.display="none"; draw(searchInput.value); } });
    wrap.appendChild(grid);
    appEl.innerHTML=""; appEl.appendChild(wrap);
  };

  function hookLibrary(){
    if(typeof window.qxOpenDocFile!=="function"){ setTimeout(hookLibrary, 300); return; }
    var orig=window.qxOpenDocFile;
    window.qxOpenDocFile=function(file, handle){
      // Strict check: unsupported files must not be added to the Library
      var k=window.qxFileKind(file);
      if(["pdf","txt","md","epub","audio"].indexOf(k)>=0){
        if(k==="epub"){ var epubArgs=arguments, ctx=this; return addFile(file, k).then(function(meta){ return idbGet(meta.id).then(function(blob){ if(!blob) return orig.apply(ctx, epubArgs); window.qxOpenLibraryFile(meta.id); return true; }); }).catch(function(){ return orig.apply(ctx, epubArgs); }); }
        if(k==="pdf"||k==="md"||k==="txt"){ var restArgs=arguments; var self=this; return addFile(file, k).then(function(meta){ return orig.call(self, file, restArgs[1], {library: meta?makeDocAdapter(meta):null}); }); }
        addFile(file, k).then(function(){});
      }
      return orig.apply(this, arguments);
    };
  }
  hookLibrary();

  window.qxLibraryExport = function(){ return {list: libList(), bookmarks: bmMap(), notes: noteMap(), progress: progMap(), collections: colList()}; };
  window.qxLibraryImport = function(data){
    try{
      if(data.list) libSave(data.list);
      if(data.bookmarks) lsSetLib(BM_KEY, data.bookmarks);
      if(data.notes) lsSetLib(NOTE_KEY, data.notes);
      if(data.progress) lsSetLib(PROG_KEY, data.progress);
      if(data.collections) lsSetLib(COL_KEY, data.collections);
    }catch(e){}
  };
})();
// [LIBRARY] end


// [MORE-MENU + POPUPS: grid menu, search, filters, settings popups, home hero] start
(function(){
  const gridBtn = document.getElementById('gridMenu');
  const dd = document.getElementById('gridDropdown');
  const overlay = document.getElementById('gridPopupOverlay');
  const box = document.getElementById('gridPopupBox');
  const qEl = document.getElementById('q');
  const transOrig = document.getElementById('transSel');
  if(!gridBtn||!dd) return;
  function resetDropdownSubmenu(){
    if(dd._qxSettingsKeydown){
      document.removeEventListener('keydown', dd._qxSettingsKeydown);
      dd._qxSettingsKeydown = null;
    }
    dd.querySelectorAll('.g-settings-panel').forEach(function(el){ el.remove(); });
    dd.classList.remove('g-settings-view');
  }
  function positionDropdown(){
    const rect = gridBtn.getBoundingClientRect();
    const top = Math.max(8, Math.ceil(rect.bottom + 8));
    dd.style.top = top + 'px';
    dd.style.right = Math.max(8, Math.ceil(window.innerWidth - rect.right)) + 'px';
    dd.style.maxHeight = Math.max(160, Math.floor(window.innerHeight - top - 12)) + 'px';
  }
  function closeDropdown(){
    dd.classList.remove('open');
    dd.style.removeProperty('top');
    dd.style.removeProperty('right');
    dd.style.removeProperty('max-height');
    resetDropdownSubmenu();
    gridBtn.style.background='';
    gridBtn.style.color='';
    gridBtn.setAttribute('aria-expanded', 'false');
  }
  gridBtn.onclick=function(e){
    e.stopPropagation();
    document.body.classList.remove('bars-hidden');
    if(dd.classList.contains('open')){
      closeDropdown();
      return;
    }
    resetDropdownSubmenu();
    dd.classList.add('open');
    positionDropdown();
    gridBtn.style.background='var(--qx-main-color)';
    gridBtn.style.color='var(--qx-on-main)';
    gridBtn.setAttribute('aria-expanded', 'true');
  };
  window.addEventListener('resize', function(){ if(dd.classList.contains('open')) positionDropdown(); }, {passive:true});
  const headerSearchBtn = document.getElementById('headerSearchBtn');
  if(headerSearchBtn){
    headerSearchBtn.onclick=function(e){ e.stopPropagation(); if(typeof openPopup==='function') openPopup('search'); else if(window.openGridPopup) window.openGridPopup('search'); };
  }
  const headerQuranSettingsBtn = document.getElementById("headerQuranSettingsBtn");
  if(headerQuranSettingsBtn){
    headerQuranSettingsBtn.onclick = function(e){
      e.stopPropagation();
      if(typeof window.qxOpenSettingsPopup === "function") window.qxOpenSettingsPopup("quran");
    };
  }
  document.addEventListener('click',function(e){ if(!dd.contains(e.target)&&!gridBtn.contains(e.target)&&!overlay.contains(e.target)){ closeDropdown(); }});
  document.addEventListener('click',function(e){
    if(!dd.classList.contains('open')) return;
    if(dd.contains(e.target)||gridBtn.contains(e.target)) return;
    e.preventDefault(); e.stopPropagation(); closeDropdown();
  },true);
  const gq = document.getElementById('gQuick'); if(gq) gq.addEventListener('click',function(e){ if(e.target.closest('.g-quick-btn')) setTimeout(closeDropdown,0); });
  overlay.addEventListener('click',function(e){ e.stopPropagation(); if(e.target===overlay) closePopup(); });
  box.addEventListener('click',function(e){ e.stopPropagation(); });

  // Close button inside the popup: handle it first so nothing underneath receives the click.
  // Other clicks (results, options, buttons) must reach their own handlers; the bubble listener above stops them leaving the box.
  box.addEventListener('click', function(e){
    var closeButton = e.target.closest('.pp-close');
    if(closeButton){
      e.preventDefault();
      e.stopPropagation();
      closePopup();
    }
  }, true);

  function closePopup(){ overlay.classList.remove('open'); box.innerHTML=''; box.classList.remove('wide','wide-fixed','qx-global-search','qx-quran-search'); box.removeAttribute('role'); box.removeAttribute('aria-modal'); box.removeAttribute('aria-label'); }
  window.closeGridPopup=closePopup;
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && overlay.classList.contains('open')) closePopup(); });
  function openPopup(type){
    if(type==='settings'){ openSettingsModal(); return; }
    if(type==='font' || type==='translation' || type==='tafsir' || type==='audio' || type==='content-settings'){ closeDropdown(); if(typeof window.qxOpenSettingsPopup==='function') window.qxOpenSettingsPopup(type === 'content-settings' ? 'content' : type); return; }
        if(type==='share'){ closeDropdown(); shareApp(); return; }
    if(type==='donate'){ closeDropdown(); if(typeof window.qxOpenDonate==='function') window.qxOpenDonate(); return; }
    if(type==='fullaudio'){ closeDropdown(); if(typeof window.qxOpenFullSurahAudioPage==='function') window.qxOpenFullSurahAudioPage(); else toast('ফুল অডিও পেজ এখন খোলা যাচ্ছে না'); return; }
    closeDropdown();
    box.classList.remove('wide','wide-fixed','qx-global-search','qx-quran-search');
    overlay.classList.add('open');
    if(type==='search') renderSearchPopup();
    else if(type==='filter') renderFilterPopup();
    else if(type==='trans') renderTransPopup();
    else if(type==='reciter') renderReciterPopup();
    else if(type==='tafsir') renderTafsirPopup();
    else if(type==='font') renderFontPopup();
    else if(type==='settings'){ closePopup(); openSettingsModal(); }
    else if(type==='backup') renderBackupPopup();
    else if(type==='source') renderSourcePopup();
    else if(type==='khatam') renderKhatamPopup();
    else if(type==='downloads'){
      if(typeof window.renderDownloadsPopup === 'function') window.renderDownloadsPopup('open');
      else toast('ডাউনলোড ম্যানেজার লোড হয়নি। পেজ রিফ্রেশ করে আবার চেষ্টা করুন।');
    }
    else if(type==='about') renderAboutPopup();
    else if(type==='help'){ closePopup(); openHelpModal(false); }
    else if(type==='hadith'){ closePopup(); if(typeof setMode==='function') setMode('hadith'); }
    else if(type==='pwa'){ renderPwaPopup(); }
    else if(type==='app-update'){ if(typeof window.qxOpenAppUpdate === 'function') window.qxOpenAppUpdate(); }
    else if(type==='hijri'){ closePopup(); if(typeof setMode==='function') setMode('hijri'); }
    else if(type==='wordbyword'){ if(window.toggleWordMode) window.toggleWordMode(); }
    else if(type==='tajweed'){ if(window.toggleTajweed) window.toggleTajweed(); }
    else if(type==='asma'){ if(typeof setMode==='function') setMode('asma'); }
    else if(type==='tracker'){ if(typeof setMode==='function') setMode('tracker'); }
  }
  dd.querySelectorAll('[data-popup]').forEach(function(btn){ btn.onclick=function(e){ e.stopPropagation(); openPopup(btn.dataset.popup); }; });
  window.openGridPopup=openPopup;
  function head(title){ return '<div class="pp-header"><h3>'+title+'</h3><button type="button" class="pp-close" aria-label="বন্ধ করুন" onclick="document.getElementById(\'gridPopupOverlay\').classList.remove(\'open\')">{{close}}</button></div>'; }
  function renderPwaPopup(){
    var inApp=!!(window.isInApp && window.isInApp());
    var installed=inApp || !!(window.quranixIsInstalled && window.quranixIsInstalled());
    var ios=/iPhone|iPad|iPod/i.test(navigator.userAgent);
    var android=/Android/i.test(navigator.userAgent);
    var mobile=ios||android;
    var title='{{mobile}} Quranix অ্যাপ';
    var mobileSteps=ios
      ? '<div class="pp-mini">Safari-তে Share <b>{{share}}</b> {{chevron_right}} Add to Home Screen {{chevron_right}} Add চাপুন। iPhone-এ ব্রাউজারের নিজস্ব নিয়মে ইনস্টল করতে হয়।</div>'
      : '<div class="pp-mini">Install বাটনে চাপুন। প্রম্পট না এলে Chrome-এর ⋮ মেনু {{chevron_right}} Add to Home screen নির্বাচন করুন।</div>';
    var pcSteps='<div class="pp-mini">Install বাটনে চাপুন অথবা Chrome, Firefox বা Edge-এ URL bar {{chevron_right}} Install app বাটনে চাপুন।</div>';
    var content=installed
      ? '<div class="pp-mini" style="text-align:center;padding:12px 4px">Quranix ইতিমধ্যে এই ডিভাইসে ইনস্টল করা আছে। নিচের বাটনে চাপ দিয়ে অ্যাপ খুলুন।</div>'
      : '<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:10px 0 12px">'
        +'<div style="border:1px solid var(--qx-border);border-radius:var(--qx-radius-lg);padding:12px 9px;background:var(--qx-card-bg)"><div style="font-size:25px;text-align:center;color:var(--qx-main-color);margin-bottom:5px">{{mobile}}</div><b style="display:block;text-align:center;font-size:var(--qx-fs-md);margin-bottom:6px">মোবাইল</b>'+mobileSteps+'</div>'
        +'<div style="border:1px solid var(--qx-border);border-radius:var(--qx-radius-lg);padding:12px 9px;background:var(--qx-card-bg)"><div style="font-size:25px;text-align:center;color:var(--qx-main-color);margin-bottom:5px"><svg class="ms-svg" viewBox="0 0 24 24" style="font-size:1em" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg></div><b style="display:block;text-align:center;font-size:var(--qx-fs-md);margin-bottom:6px">ল্যাপটপ</b>'+pcSteps+'</div>'
        +'</div><p class="pp-mini" style="margin:0 0 10px">*ইনস্টল বাটন কাজ করতে ব্রাউজারে PWA install সমর্থিত হতে হবে।</p>';
    box.innerHTML=head(title)+'<div style="text-align:center;padding:8px 0 4px"><div style="width:54px;height:54px;margin:0 auto 9px;border-radius:var(--qx-radius-lg);background:var(--qx-main-color);color:var(--qx-on-main);display:grid;place-items:center;font-size:26px">{{download}}</div><b>অফলাইনে পড়ুন</b><p class="pp-mini">মোবাইল বা ডেস্কটপে Quranix ইনস্টল করে অ্যাপের মতো ব্যবহার করুন।</p></div>'+content+(!installed?'<button class="pp-btn" id="quranixPopupInstall">{{download}} ইনস্টল করুন</button>':'<button class="pp-btn" id="quranixPopupOpen">{{mobile}} অ্যাপ খুলুন</button>')+'<div style="height:10px"></div><button class="pp-btn" id="quranixPopupAbout" type="button">{{info}} Quranix সম্পর্কে</button><div style="height:7px"></div><button class="pp-btn" id="quranixPopupSource" type="button">{{menu_book}} উৎস ও তথ্যসূত্র</button>';
    box.querySelector('#quranixPopupAbout').onclick=function(){ renderAboutPopup(); };
    box.querySelector('#quranixPopupSource').onclick=function(){ renderSourcePopup(); };
    var openButton=box.querySelector('#quranixPopupOpen');
    if(openButton) openButton.onclick=function(){ if(window.quranixOpenApp) window.quranixOpenApp(); };
    var installButton=box.querySelector('#quranixPopupInstall');
    if(installButton){
      installButton.onclick=function(){ if(window.quranixInstall) window.quranixInstall(); };
      if(!ios && !android && !window.quranixInstallAvailable) installButton.textContent='ইনস্টল অপশন যাচাই করুন';
    }
  }
  var BN_SURAH=['আল-ফাতিহা','আল-বাকারা','আলে ইমরান','আন-নিসা','আল-মায়িদা','আল-আনআম','আল-আরাফ','আল-আনফাল','আত-তাওবা','ইউনুস','হুদ','ইউসুফ','আর-রাদ','ইবরাহীম','আল-হিজর','আন-নাহল','বনি ইসরাঈল','আল-কাহফ','মারইয়াম','ত্বা-হা','আল-আম্বিয়া','আল-হাজ্জ','আল-মুমিনুন','আন-নূর','আল-ফুরকান','আশ-শুআরা','আন-নামল','আল-কাসাস','আল-আনকাবুত','আর-রূম','লুকমান','আস-সাজদা','আল-আহযাব','সাবা','ফাতির','ইয়াসীন','আস-সাফফাত','সোয়াদ','আয-যুমার','গাফির','ফুসসিলাত','আশ-শূরা','আয-যুখরুফ','আদ-দুখান','আল-জাসিয়া','আল-আহকাফ','মুহাম্মাদ','আল-ফাতহ','আল-হুজুরাত','ক্বাফ','আয-যারিয়াত','আত-তূর','আন-নাজম','আল-ক্বামার','আর-রাহমান','আল-ওয়াকিয়া','আল-হাদীদ','আল-মুজাদালা','আল-হাশর','আল-মুমতাহিনা','আস-সাফ','আল-জুমুআ','আল-মুনাফিকুন','আত-তাগাবুন','আত-তালাক','আত-তাহরীম','আল-মুলক','আল-কালাম','আল-হাক্কাহ','আল-মাআরিজ','নূহ','আল-জিন','আল-মুয্যাম্মিল','আল-মুদ্দাসসির','আল-কিয়ামাহ','আদ-দাহর','আল-মুরসালাত','আন-নাবা','আন-নাযিআত','আবাসা','আত-তাকউীর','আল-ইনফিতার','আল-মুতাফফিফীন','আল-ইনশিক্বাক','আল-বুরূজ','আত-তারিক','আল-আ\'লা','আল-গাশিয়া','আল-ফাজর','আল-বালাদ','আশ-শামস','আল-লাইল','আদ-দুহা','আল-ইনশিরাহ','আত-তীন','আল-আলাক','আল-কদর','আল-বাইয়্যিনাহ','আয-যিলযাল','আল-আদিয়াত','আল-কারিআ','আত-তাকাসুর','আল-আসর','আল-হুমাযাহ','আল-ফীল','কুরাইশ','আল-মাউন','আল-কাউসার','আল-কাফিরুন','আন-নাসর','আল-মাসাদ','আল-ইখলাস','আল-ফালাক','আন-নাস'];
  window.QX_BN_SURAH=BN_SURAH;
  // ---- SEARCH : 2 modes ----
  var searchMode='word';
  function isGlobalSearchContext(){
    return mode==='home' || mode==='more';
  }
  function renderSearchPopup(){
    var isGlobalSearch = isGlobalSearchContext();
    var activeSearchMode = isGlobalSearch ? 'word' : searchMode;
    box.classList.add('wide');
    box.classList.toggle('wide-fixed', activeSearchMode==='word');
    box.classList.toggle('qx-global-search', isGlobalSearch);
    box.classList.toggle('qx-quran-search', !isGlobalSearch);

    var tabsMarkup = isGlobalSearch ? '' :
      '<div class="pp-tabs" role="tablist" aria-label="সার্চের ধরন"><button id="ppTabWord" type="button" role="tab" aria-controls="ppSearchBody" tabindex="'+(searchMode==='word'?'0':'-1')+'" aria-selected="'+(searchMode==='word'?'true':'false')+'" class="'+(searchMode==='word'?'on':'')+'">শব্দ দিয়ে</button><button id="ppTabNum" type="button" role="tab" aria-controls="ppSearchBody" tabindex="'+(searchMode==='num'?'0':'-1')+'" aria-selected="'+(searchMode==='num'?'true':'false')+'" class="'+(searchMode==='num'?'on':'')+'">সূরা ও আয়াত</button></div>';

    var introMarkup = isGlobalSearch ?
      '<div class="qx-global-search-intro"><span class="ms" aria-hidden="true">explore</span><div><b>সবকিছু এক জায়গায় খুঁজুন</b><small>কুরআন, দোয়া, হাদিস, শব্দার্থ ও Quranix-এর অন্যান্য বিষয়</small></div></div>' : '';

    box.innerHTML = head((isGlobalSearch?'{{manage_search}} ':'{{search}} ')+(isGlobalSearch?'অ্যাপ সার্চ':'কুরআন সার্চ')) +
      introMarkup + tabsMarkup + '<div id="ppSearchBody"></div>';

    if(!isGlobalSearch){
      document.getElementById('ppTabWord').onclick=function(){ searchMode='word'; renderSearchPopup(); };
      document.getElementById('ppTabNum').onclick=function(){ searchMode='num'; renderSearchPopup(); };
    }

    const body = document.getElementById('ppSearchBody');
    if(activeSearchMode==='word'){
      var inputMarkup = isGlobalSearch
        ? '<label class="qx-global-search-field"><span class="ms" aria-hidden="true">search</span><input class="pp-input" id="ppWordInput" type="search" autocomplete="off" aria-label="Quranix-এর সব কনটেন্ট খুঁজুন" placeholder="কী খুঁজছেন?"></label>'
        : '<input class="pp-input" id="ppWordInput" type="search" autocomplete="off" aria-label="যেকোনো শব্দ, সূরা বা আয়াত নম্বর দিয়ে সার্চ করুন" placeholder="যেকোনো শব্দ, সূরা বা আয়াত নম্বর দিয়ে সার্চ করুন">';
      body.innerHTML=inputMarkup+'<div id="ppWordStatus" role="status" aria-live="polite" aria-atomic="true" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap">শব্দ লিখলে মিল এখানে দেখাবে।</div><div id="ppWordResults" role="group" aria-label="সার্চের ফলাফল"></div>';
      const inp = document.getElementById('ppWordInput');
      inp.focus();
      doWordSearch('');
      var recTimer=null;
      inp.oninput=function(){
        var v=inp.value.trim();
        doWordSearch(v);
        clearTimeout(recTimer);
        // Save only after typing pauses, so partial words stay out of the history
        if(v.length>=2) recTimer=setTimeout(function(){ if(window.qxSearchHistory) window.qxSearchHistory.pushHistory(v); }, 1500);
      };
    } else {
      renderNumSearch(body);
    }
  }
  function makeSearchResultsKeyboardAccessible(root, activate){
    if(!root) return;
    var items=Array.prototype.slice.call(root.querySelectorAll('.pp-result'));
    items.forEach(function(el,index){
      el.setAttribute('role','button');
      el.setAttribute('tabindex','0');
      el.setAttribute('aria-keyshortcuts','Enter Space ArrowDown ArrowUp');
      el.onkeydown=function(e){
        if(e.key==='Enter'||e.key===' '){ e.preventDefault(); activate(el); }
        else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
          e.preventDefault(); var next=index+(e.key==='ArrowDown'?1:-1);
          if(items[next]) items[next].focus();
        } else if(e.key==='Home'&&items.length){ e.preventDefault(); items[0].focus(); }
        else if(e.key==='End'&&items.length){ e.preventDefault(); items[items.length-1].focus(); }
      };
    });
  }
  function normalizeQuranSearch(value){
    return String(value==null?'':value).normalize('NFKC').toLowerCase()
      .replace(/[ً-ٰٟۖ-ۭـ]/g,'')
      .replace(/[০-৯]/g,function(c){return String(c.charCodeAt(0)-0x09E6);})
      .replace(/[٠-٩]/g,function(c){return String(c.charCodeAt(0)-0x0660);})
      .replace(/[\s\-_’'`.,:;\/]+/g,'').trim();
  }
  function renderNumSearch(body){
    var list=(typeof surahs!=='undefined'&&surahs&&surahs.length)?surahs:BN_SURAH.map(function(n,i){ return {number:i+1,englishName:n,englishNameTranslation:'',name:'',numberOfAyahs:286}; });
    function toAscii(t){ return String(t).replace(/[\u09E6-\u09EF]/g,function(c){return c.charCodeAt(0)-0x09E6;}).replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-0x0660;}).replace(/[\u06F0-\u06F9]/g,function(c){return c.charCodeAt(0)-0x06F0;}); }
    function norm(t){ return String(t).toLowerCase().replace(/[\s\-_'\u2019`.,:;\/]/g,''); }
    function bn(n){ return BN_SURAH[n-1]||''; }
    function num(n){ return typeof toBn==='function'?toBn(n):n; }
    body.innerHTML='<div class="pp-row"><select class="pp-input" id="ppSurahSel" aria-label="সূরা নির্বাচন করুন" style="flex:2"></select><select class="pp-input" id="ppAyahSel" aria-label="আয়াত নির্বাচন করুন" style="flex:1"></select></div>'+
      '<button class="pp-btn" id="ppGoBtn" type="button">যান {{chevron_right}}</button>';
    const ss = document.getElementById('ppSurahSel'), as=document.getElementById('ppAyahSel');
    // Surah names may come from a remote API; assign them as text, never as HTML.
    ss.textContent = "";
    list.forEach(function(s){
      const option = document.createElement("option");
      option.value = String(Number(s.number));
      option.textContent = String(s.number) + ". " + (bn(s.number) || String(s.englishName || "")) + " · " + String(s.englishName || "");
      ss.appendChild(option);
    });
    function fillAyah(){
      var selectedNumber=parseInt(ss.value,10);
      var s=list.find(function(item){return Number(item.number)===selectedNumber;});
      var n=s?Number(s.numberOfAyahs):286;
      if(!Number.isInteger(n) || n<1 || n>286) n=286;
      var h='<option value="0">আয়াত</option>';
      for (let i=1;i<=n;i++) h+='<option value="'+i+'">আয়াত '+i+'</option>';
      as.innerHTML=h;
    }
    ss.onchange=fillAyah; fillAyah();
    function go(s,a){ closePopup(); if(typeof openSurah!=='function') return; if(a) openSurah(s,0,a); else openSurah(s); }
    document.getElementById('ppGoBtn').onclick=function(){ go(parseInt(ss.value,10),parseInt(as.value,10)||0); };

  }
  // ---- Gray highlight of the typed word / number inside results ----
  function escHtml(t){
    return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  function buildHighlightRegex(query){
    var tokens = String(query==null?'':query).normalize('NFKC').split(/[\s:,\-]+/).filter(Boolean);
    tokens.sort(function(a,b){ return b.length-a.length; });
    var parts = [];
    tokens.forEach(function(tok){
      var ascii = tok.replace(/[০-৯]/g,function(c){return String(c.charCodeAt(0)-0x09E6);}).replace(/[٠-٩]/g,function(c){return String(c.charCodeAt(0)-0x0660);}).replace(/[۰-۹]/g,function(c){return String(c.charCodeAt(0)-0x06F0);});
      if(/^[0-9]+$/.test(ascii)){
        var bnDigits = ascii.replace(/[0-9]/g,function(d){return String.fromCharCode(0x09E6+Number(d));});
        parts.push('(?<![0-9০-৯])'+ascii+'(?![0-9০-৯])');
        parts.push('(?<![0-9০-৯])'+bnDigits+'(?![0-9০-৯])');
      } else {
        parts.push(tok.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
      }
    });
    if(!parts.length) return null;
    try{ return new RegExp(parts.join('|'),'gi'); }catch(e){ return null; }
  }
  function hl(text, re){
    text = String(text==null?'':text).normalize('NFKC');
    if(!re) return escHtml(text);
    var out = '', last = 0, m;
    re.lastIndex = 0;
    while((m = re.exec(text)) !== null){
      if(m[0] === ''){ re.lastIndex++; continue; }
      out += escHtml(text.slice(last,m.index))+'<mark class="pp-hl">'+escHtml(m[0])+'</mark>';
      last = m.index+m[0].length;
    }
    return out+escHtml(text.slice(last));
  }
  function hlSnippet(text, re, max){
    text = String(text==null?'':text).normalize('NFKC');
    var start = 0;
    if(re){
      re.lastIndex = 0;
      var m = re.exec(text);
      if(m && m.index > 30) start = m.index-30;
    }
    var part = text.slice(start,start+max);
    return (start>0?'…':'')+hl(part,re)+(start+max<text.length?'…':'');
  }

  var globalTranslationIndexCache = Object.create(null);
  var globalSearchSequence = 0;
  async function getGlobalTranslationIndex(edition){
    if(globalTranslationIndexCache[edition]) return globalTranslationIndexCache[edition];
    var promise=(async function(){
      var all=[];
      if(!window.quranixPackageStore || typeof window.quranixPackageStore.getTranslation!=='function') return all;
      var next=1, workers=[];
      async function worker(){
        while(next<=114){
          var surahNo=next++;
          try{
            var chapter=await window.quranixPackageStore.getTranslation(edition,surahNo);
            if(Array.isArray(chapter)){
              var meta=(typeof LOCAL!=='undefined'&&LOCAL&&LOCAL.meta)?LOCAL.meta[surahNo-1]:null;
              var surah=(typeof surahs!=='undefined'&&surahs)?surahs.find(function(x){return Number(x.number)===surahNo;}):null;
              chapter.forEach(function(row){
                var text=row && (row.bn||row.text||row.translation||'');
                if(text) all.push({surah:surahNo,ayah:Number(row.no)||0,name:(meta&&meta.en)||(surah&&surah.englishName)||('সূরা '+surahNo),text:String(text)});
              });
            }
          }catch(e){}
        }
      }
      for(var i=0;i<6;i++) workers.push(worker());
      await Promise.all(workers);
      return all;
    })();
    globalTranslationIndexCache[edition]=promise;
    try{return await promise;}catch(e){delete globalTranslationIndexCache[edition];return [];}
  }
  async function appendGlobalTranslationResults(query,hre,host,sequence){
    if(!host || String(query).trim().length<2 || typeof currentEdition==='undefined' || currentEdition==='bn.bengali' || !window.quranixPackageStore) return;
    var edition=currentEdition;
    var rows=await getGlobalTranslationIndex(edition);
    if(sequence!==globalSearchSequence || !host.isConnected) return;
    var q=normalizeQuranSearch(query), matches=[];
    for(var i=0;i<rows.length && matches.length<8;i++){
      var r=rows[i];
      if(normalizeQuranSearch(r.text).includes(q)){
        matches.push('<div class="pp-result" data-ayah="'+r.surah+':'+r.ayah+'" role="button" tabindex="0"><b>'+hl(r.name,hre)+' · আয়াত '+hl(r.ayah,hre)+'</b><small>'+hlSnippet(r.text,hre,125)+'</small></div>');
      }
    }
    if(matches.length){
      host.innerHTML='<div class="pp-mini" style="margin:14px 0 6px;font-weight:800;color:var(--qx-main-color)">নির্বাচিত অনুবাদ · '+(typeof toBn==='function'?toBn(matches.length):matches.length)+'</div>'+matches.join('');
      host.querySelectorAll('[data-ayah]').forEach(function(el){
        var activate=function(){var p=el.dataset.ayah.split(':');if(typeof openSurah==='function')openSurah(Number(p[0]),0,Number(p[1]));};
        el.onclick=activate;
        el.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();activate();}};
      });
      var status=document.getElementById('ppWordStatus');
      if(status){var total=document.querySelectorAll('#ppWordResults [data-surah],#ppWordResults [data-ayah],#ppWordResults [data-global]').length;status.textContent='মোট '+total+'টি ফলাফল দেখানো হয়েছে।';}
    }
  }

  // ---- GLOBAL CONTENT SEARCH (Home + More) ----
  function globalSearchMatch(query, fields){
    var q=normalizeQuranSearch(query);
    if(!q) return false;
    return fields.some(function(v){ return normalizeQuranSearch(v).includes(q); });
  }
  function buildGlobalSearchResults(query, hre){
    var groups=[];
    function addGroup(label, rows){
      if(rows.length) groups.push('<div class="pp-mini" style="margin:14px 0 6px;font-weight:800;color:var(--qx-main-color)">'+label+' · '+(typeof toBn==='function'?toBn(rows.length):rows.length)+'</div>'+rows.join(''));
    }
    function row(type, key, title, detail){
      return '<div class="pp-result" data-global="'+type+'" data-gid="'+String(key).replace(/"/g,'&quot;')+'"><b>'+hl(title,hre)+'</b><small>'+hlSnippet(detail,hre,125)+'</small></div>';
    }

    // Dua
    var rows=[];
    if(typeof DUAS!=='undefined' && Array.isArray(DUAS)){
      DUAS.forEach(function(group,gi){
        (group[1]||[]).forEach(function(d,di){
          if(globalSearchMatch(query,[group[0],d[0],d[1],d[2],d[3]]))
            rows.push(row('dua',gi+':'+di,d[0],group[0]+' · '+d[2]+' · '+d[3]));
        });
      });
    }
    addGroup('দোয়া',rows.slice(0,6));

    // Tasbih / Dhikr
    rows=[];
    if(typeof DHIKR!=='undefined' && Array.isArray(DHIKR)){
      DHIKR.forEach(function(d){
        if(globalSearchMatch(query,d)) rows.push(row('dhikr',d[0],d[1],d[2]||'তাসবিহের জিকির'));
      });
    }
    addGroup('তাসবিহ',rows.slice(0,6));

    // Hadith collections currently bundled with the app
    rows=[];
    if(typeof HADITH_DATA!=='undefined' && HADITH_DATA){
      Object.keys(HADITH_DATA).forEach(function(pkg){
        (HADITH_DATA[pkg]||[]).forEach(function(h,i){
          if(globalSearchMatch(query,h)) rows.push(row('hadith',pkg+':'+i,h[0],h[2]+' · '+h[3]));
        });
      });
    }
    if(typeof HADITH_LOCAL_BOOKS!=='undefined' && Array.isArray(HADITH_LOCAL_BOOKS)){
      HADITH_LOCAL_BOOKS.forEach(function(b){
        if(globalSearchMatch(query,[b.name,b.id])) rows.push(row('hadith-book',b.id,b.name,(typeof toBn==='function'?toBn(b.chapters):b.chapters)+' অধ্যায় · হাদিসগ্রন্থ'));
      });
    }
    addGroup('Hadith',rows.slice(0,8));

    // Ramadan article content
    rows=[];
    if(typeof RAMADAN_ARTICLE!=='undefined' && RAMADAN_ARTICLE){
      if(globalSearchMatch(query,[RAMADAN_ARTICLE.intro])) rows.push(row('ramadan','intro','রমজান — পরিচিতি',RAMADAN_ARTICLE.intro));
      (RAMADAN_ARTICLE.quotes||[]).forEach(function(q,i){
        if(globalSearchMatch(query,[q.kind,q.ar,q.bn,q.ref])) rows.push(row('ramadan',String(i),q.kind+' — '+q.ref,q.bn));
      });
    }
    addGroup('রমজান',rows.slice(0,6));

    // Quranic dictionary
    rows=[];
    if(typeof QX_DICT150!=='undefined' && Array.isArray(QX_DICT150)){
      QX_DICT150.forEach(function(d,i){
        if(globalSearchMatch(query,[d[1],d[2],d[3],d[6]]))
          rows.push(row('dict',String(i),d[2],d[1]+' · '+(d[6]||'')+' · '+(d[3]||'')));
      });
    }
    addGroup('Dictionary · শব্দার্থ',rows.slice(0,6));

    // 99 Names
    rows=[];
    if(typeof ASMA_DATA!=='undefined' && Array.isArray(ASMA_DATA)){
      ASMA_DATA.forEach(function(d,i){
        if(globalSearchMatch(query,d)) rows.push(row('asma',String(i),d[1]+' — '+d[2],d[0]+' · সূরা '+d[3]+' · '+d[4]));
      });
    }
    addGroup('৯৯ নাম · আসমাউল হুসনা',rows.slice(0,6));

    // Quran topic index
    rows=[];
    if(typeof QX_TOPICS!=='undefined' && Array.isArray(QX_TOPICS)){
      QX_TOPICS.forEach(function(t,i){
        if(globalSearchMatch(query,[t.bn,t.ar])) rows.push(row('topic',String(i),t.bn,t.ar+' · কুরআনে '+(typeof toBn==='function'?toBn(t.count):t.count)+' বার'));
      });
    }
    addGroup('কুরআনের বিষয়',rows.slice(0,6));

    // Kalima and other bundled short Islamic text
    rows=[];
    if(typeof KALIMA_DATA!=='undefined' && Array.isArray(KALIMA_DATA)){
      KALIMA_DATA.forEach(function(k,i){
        if(globalSearchMatch(query,[k.title,k.ar,k.bn,k.ref]))
          rows.push(row('kalima',String(i),k.title,k.bn+' · '+k.ref));
      });
    }
    addGroup('কালিমা',rows.slice(0,6));

    // More-menu features and readable pages (titles/descriptions only; no personal Tracker records)
    var features=[
      ['khatam','খতম প্ল্যান','পড়ার পরিকল্পনা'],
      ['asma','৯৯ নাম','আসমাউল হুসনা'],
      ['dict','শব্দার্থ','কুরআনের ১৫০টি জরুরি শব্দ'],
      ['zakat','যাকাত','যাকাতের পরিচিতি'],
      ['hajj','হজ্জ','হজ্জের পরিচিতি'],
      ['books','বই ও অনুচ্ছেদ','বই ও লেখা'],
      ['tracker','ট্র্যাকার','প্রতিদিনের হিসাব'],
      ['saved','সংরক্ষিত','বুকমার্ক ও ফেভারিট'],
      ['downloads','ডাউনলোড ম্যানেজার','অফলাইন কনটেন্ট'],
      ['backup','ব্যাকআপ ও রিস্টোর','ডেটা সংরক্ষণ ও পুনরুদ্ধার'],
      ['settings','সেটিংস','অ্যাপের পছন্দ ও কাস্টমাইজেশন'],
      ['pwa','Quranix অ্যাপ','ইনস্টল ও অ্যাপ ব্যবহার'],
      ['help','Help Center','ব্যবহার নির্দেশিকা'],
      ['share','শেয়ার','Quranix অন্যদের জানান'],
      ['donate','সহযোগিতা করুন','Quranix-কে সহায়তা']
    ];
    rows=[];
    features.forEach(function(f){
      if(globalSearchMatch(query,f)) rows.push(row('feature',f[0],f[1],f[2]));
    });
    if(typeof QX_SECTIONS!=='undefined' && QX_SECTIONS){
      Object.keys(QX_SECTIONS).forEach(function(k){
        var s=QX_SECTIONS[k];
        if(globalSearchMatch(query,[s.title,s.sub])) rows.push(row('feature',k,s.title,s.sub||'Quranix বিভাগ'));
      });
    }
    addGroup('অন্যান্য ফিচার ও পেজ',rows.slice(0,8));
    return groups.join('');
  }
  function activateGlobalSearchResult(el){
    var type=el.dataset.global, key=el.dataset.gid||'';
    closePopup();
    if(type==='dua'){
      var p=key.split(':').map(Number), d=(typeof DUAS!=='undefined'&&DUAS[p[0]]&&DUAS[p[0]][1])?DUAS[p[0]][1][p[1]]:null;
      if(typeof setMode==='function') setMode('dua');
      if(d) setTimeout(function(){
        var cards=Array.prototype.slice.call(document.querySelectorAll('#app .qx-dua-page .qx-sec-card'));
        var target=cards.find(function(c){return c.textContent.indexOf(d[0])>=0;});
        if(target) target.scrollIntoView({behavior:'smooth',block:'center'});
      },80);
    } else if(type==='dhikr'){
      if(typeof ts!=='undefined'&&ts){ ts.k=key; if(typeof lsSet==='function') lsSet('tasbih',ts); }
      if(typeof setMode==='function') setMode('tasbih');
    } else if(type==='hadith'){
      var hp=key.split(':');
      if(typeof openHadithDetail==='function') openHadithDetail(hp[0],Number(hp[1]));
      else if(typeof setMode==='function') setMode('hadith');
    } else if(type==='hadith-book'){
      if(typeof openLocalHadithBook==='function') openLocalHadithBook(key);
      else if(typeof setMode==='function') setMode('hadith');
    } else if(type==='ramadan'){
      if(typeof setMode==='function') setMode('ramadan');
      if(key!=='intro') setTimeout(function(){
        var cards=Array.prototype.slice.call(document.querySelectorAll('#app .qx-sec-page .qx-sec-card'));
        var target=cards[Number(key)+1];
        if(target) target.scrollIntoView({behavior:'smooth',block:'center'});
      },80);
    } else if(type==='dict'){
      var idx=Number(key);
      if(typeof QX_DICT150!=='undefined'&&QX_DICT150[idx]&&typeof renderDict150Detail==='function') renderDict150Detail(QX_DICT150[idx],idx+1);
      else if(typeof setMode==='function') setMode('dict');
    } else if(type==='asma'){
      if(typeof openAsmaDetail==='function') openAsmaDetail(Number(key));
      else if(typeof setMode==='function') setMode('asma');
    } else if(type==='kalima'){
      var ki=Number(key), kd=typeof KALIMA_DATA!=='undefined'?KALIMA_DATA[ki]:null;
      if(typeof setMode==='function') setMode('kalima');
      if(kd) setTimeout(function(){
        var cards=Array.prototype.slice.call(document.querySelectorAll('#app .qx-sec-page .qx-sec-card'));
        var target=cards.find(function(c){return c.textContent.indexOf(kd.title)>=0;});
        if(target){target.classList.add('open');target.scrollIntoView({behavior:'smooth',block:'center'});}
      },100);
    } else if(type==='topic'){
      var topic=typeof QX_TOPICS!=='undefined'?QX_TOPICS[Number(key)]:null;
      if(topic&&topic.ayahs&&topic.ayahs[0]&&typeof openSurah==='function') openSurah(topic.ayahs[0][0],0,topic.ayahs[0][1]);
      else if(typeof setMode==='function'){ tab='topic'; setMode('quran'); }
    } else if(type==='feature'){
      if(key==='khatam'&&typeof window.renderKhatamPopup==='function') window.renderKhatamPopup();
      else if(['downloads','backup','settings','pwa','help','share'].indexOf(key)!==-1 && typeof window.openGridPopup==='function') window.openGridPopup(key);
      else if(key==='donate' && typeof window.qxOpenDonate==='function') window.qxOpenDonate();
      else if(key==='donate'){ /* Do nothing when the support page is missing; setMode('donate') must not be called */ }
      else if(typeof setMode==='function') setMode(key);
    }
  }

  // Recent and favorite searches, shown while the search box is empty
  function renderSearchRecents(host){
    var api=window.qxSearchHistory; if(!api) return;
    var hist=api.getHistory().map(function(x){ return typeof x==='object'?x.q:x; }).slice(0,12);
    var fav=api.getFav().slice(0,12);
    if(!hist.length && !fav.length) return;
    var wrap=document.createElement('div'); wrap.className='pp-recent';
    function pick(q){
      var inp=document.getElementById('ppWordInput'); if(!inp) return;
      inp.value=q; inp.focus(); doWordSearch(q);
    }
    function section(title, list, isFav){
      if(!list.length) return;
      var head=document.createElement('div'); head.className='pp-recent-head';
      var t=document.createElement('b'); t.textContent=title; head.appendChild(t);
      if(!isFav){
        var clear=document.createElement('button'); clear.type='button'; clear.className='pp-recent-clear'; clear.textContent='সব মুছুন';
        clear.onclick=function(){
          if(typeof qxConfirm==='function') qxConfirm('সাম্প্রতিক খোঁজের তালিকা মুছবেন?','মুছুন',function(){ api.clearHistory(); doWordSearch(''); });
          else { api.clearHistory(); doWordSearch(''); }
        };
        head.appendChild(clear);
      }
      wrap.appendChild(head);
      var row=document.createElement('div'); row.className='pp-recent-list';
      list.forEach(function(q){
        var chip=document.createElement('span'); chip.className='pp-recent-chip';
        var go=document.createElement('button'); go.type='button'; go.className='pp-recent-go'; go.textContent=q; go.onclick=function(){ pick(q); };
        var star=document.createElement('button'); star.type='button'; star.className='pp-recent-ic';
        star.setAttribute('aria-label', api.isFav(q)?'প্রিয় থেকে সরান':'প্রিয় করুন');
        star.innerHTML=qxIco('star', api.isFav(q));
        star.onclick=function(){ api.toggleFav(q); doWordSearch(''); };
        chip.append(go, star);
        if(!isFav){
          var del=document.createElement('button'); del.type='button'; del.className='pp-recent-ic';
          del.setAttribute('aria-label','মুছুন'); del.innerHTML=qxIco('close');
          del.onclick=function(){ api.removeHistory(q); doWordSearch(''); };
          chip.appendChild(del);
        }
        row.appendChild(chip);
      });
      wrap.appendChild(row);
    }
    section('প্রিয় খোঁজ', fav, true);
    section('সাম্প্রতিক খোঁজ', hist, false);
    host.appendChild(wrap);
  }
  function doWordSearch(word){
    const resEl = document.getElementById('ppWordResults'); if(!resEl) return;
    const statusEl = document.getElementById('ppWordStatus');
    if(!word){
      resEl.innerHTML=isGlobalSearchContext()
        ? '<div class="pp-empty">কুরআন, দোয়া, হাদিস, শব্দার্থ বা কোনো ফিচারের নাম লিখে খুঁজুন।</div>'
        : '<div class="pp-empty">সূরার নাম, আয়াতের শব্দ বা সংখ্যা লিখলে ফলাফল এখানে দেখাবে।</div>';
      if(statusEl) statusEl.textContent='শব্দ লিখলে সার্চের মিল এখানে দেখাবে।';
      renderSearchRecents(resEl);
      return;
    }
    var lw=normalizeQuranSearch(word);
    var hre=buildHighlightRegex(word);
    var out='';
    // Direct jump: "2:255", "২ ২৫৫" (Bengali digits) or surah name + ayah ("baqara 255", "বাকারা ২৫৫")
    try{
      var asciiWord=String(word).replace(/[০-৯]/g,function(c){return String(c.charCodeAt(0)-0x09E6);}).replace(/[٠-٩]/g,function(c){return String(c.charCodeAt(0)-0x0660);}).replace(/[۰-۹]/g,function(c){return String(c.charCodeAt(0)-0x06F0);});
      var directNums=(asciiWord.match(/\d+/g)||[]).map(Number);
      var directText=normalizeQuranSearch(asciiWord.replace(/\d+/g,' '));
      var allSurahs=(typeof surahs!=='undefined'?surahs:[]);
      var directPairs=[];
      if(directNums.length>=2 && !directText){
        if(directNums[0]>=1 && directNums[0]<=114){
          var ds=allSurahs.find(function(x){return x.number===directNums[0];}) || {number:directNums[0],englishName:'সূরা '+directNums[0],name:'',numberOfAyahs:0};
          directPairs.push([ds,directNums[1]]);
        }
      } else if(directNums.length>=1 && directText){
        allSurahs.forEach(function(s){
          if(normalizeQuranSearch(s.englishName).includes(directText) || normalizeQuranSearch(s.englishNameTranslation||'').includes(directText) || normalizeQuranSearch(s.name||'').includes(directText) || normalizeQuranSearch(BN_SURAH[s.number-1]||'').includes(directText)) directPairs.push([s,directNums[0]]);
        });
      }
      directPairs.slice(0,4).forEach(function(p){
        var s=p[0], ay=p[1];
        if(ay>=1 && (!s.numberOfAyahs || ay<=s.numberOfAyahs)){
          var tx=''; try{ tx=(LOCAL&&LOCAL.bn&&LOCAL.bn[s.number-1]&&LOCAL.bn[s.number-1][ay-1])||''; }catch(e){}
          out+='<div class="pp-result" data-ayah="'+s.number+':'+ay+'"><b>'+hl(s.englishName,hre)+' · আয়াত '+hl(ay,hre)+'</b><small>'+(tx?hlSnippet(tx,hre,120):'সরাসরি এই আয়াতে যান')+'</small></div>';
        } else {
          out+='<div class="pp-result" data-surah="'+s.number+'"><b>'+hl(s.number,hre)+'. '+hl(s.englishName,hre)+(s.name?' - '+hl(s.name,hre):'')+'</b><small>এই সূরায় মাত্র '+s.numberOfAyahs+'টি আয়াত — সূরাটি খুলুন</small></div>';
        }
      });
    }catch(e){}
    // Surah name matches
    var sList=(typeof surahs!=='undefined'?surahs:[]).filter(function(s){ return normalizeQuranSearch(s.number)===lw || normalizeQuranSearch(s.englishName).includes(lw) || normalizeQuranSearch(s.englishNameTranslation||'').includes(lw) || normalizeQuranSearch(s.name||'').includes(lw) || normalizeQuranSearch(BN_SURAH[s.number-1]||'').includes(lw); });
    sList.slice(0,8).forEach(function(s){
      out+='<div class="pp-result" data-surah="'+s.number+'"><b>'+hl(s.number,hre)+'. '+hl(s.englishName,hre)+' - '+hl(s.name,hre)+'</b><small>'+hl(s.englishNameTranslation||'',hre)+' · '+(s.revelationType==='Meccan'?'মাক্কী':'মাদানী')+' · আয়াত '+s.numberOfAyahs+'</small></div>';
    });
    // Ayah text matches (LOCAL bn/ar)
    var ayahCount=0;
    try{
      if(typeof LOCAL!=='undefined' && LOCAL && LOCAL.bn){
        for (let si=0; si<LOCAL.bn.length && ayahCount<8; si++){
          var arr=LOCAL.bn[si]||[];
          for (let ai=0; ai<arr.length && ayahCount<8; ai++){
            var bnTxt=arr[ai]||'';
            var arTxt=(LOCAL.ar && LOCAL.ar[si] && LOCAL.ar[si][ai])?LOCAL.ar[si][ai]:'';
            if(normalizeQuranSearch(bnTxt).includes(lw) || normalizeQuranSearch(arTxt).includes(lw)){
              var sObj=(typeof surahs!=='undefined')?surahs.find(function(x){return x.number===si+1}):null;
              var sName=sObj?sObj.englishName:'সূরা '+(si+1);
              out+='<div class="pp-result" data-ayah="'+(si+1)+':'+(ai+1)+'"><b>'+hl(sName,hre)+' · আয়াত '+hl(ai+1,hre)+'</b><small>'+hlSnippet(bnTxt,hre,120)+'</small></div>';
              ayahCount++;
            }
          }
        }
      }
    }catch(e){}
    if(isGlobalSearchContext() && word){
      var quranMatchCount=(out.match(/class="pp-result"/g)||[]).length;
      if(quranMatchCount) out='<div class="pp-mini" style="margin:14px 0 6px;font-weight:800;color:var(--qx-main-color)">কুরআন · '+(typeof toBn==='function'?toBn(quranMatchCount):quranMatchCount)+'</div>'+out;
      out += buildGlobalSearchResults(word,hre);
    }
    if(!out) out='<div class="pp-mini">কিছু পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।</div>';
    resEl.innerHTML=out;
    var requestSequence=++globalSearchSequence;
    if(isGlobalSearchContext()){
      var extraHost=document.createElement('div');
      extraHost.id='ppGlobalTranslationResults';
      resEl.appendChild(extraHost);
      appendGlobalTranslationResults(word,hre,extraHost,requestSequence);
    }
    var resultCount=resEl.querySelectorAll('[data-surah],[data-ayah],[data-global]').length;
    if(statusEl) statusEl.textContent=resultCount?'মোট '+resultCount+'টি ফলাফল দেখানো হয়েছে।':'কোনো ফলাফল পাওয়া যায়নি।';
    function activateWordResult(el){
      if(el.dataset.global){ activateGlobalSearchResult(el); return; }
      closePopup();
      if(el.dataset.surah && typeof openSurah==='function') openSurah(parseInt(el.dataset.surah,10));
      else if(el.dataset.ayah && typeof openSurah==='function'){ var parts=el.dataset.ayah.split(':'); openSurah(parseInt(parts[0],10),0,parseInt(parts[1],10)); }
    }
    makeSearchResultsKeyboardAccessible(resEl,activateWordResult);
    resEl.querySelectorAll('[data-surah],[data-ayah]').forEach(function(el){ el.onclick=function(){ activateWordResult(el); }; });
    // Also sync home list filtering
    if(qEl && mode==='quran'){ qEl.value=word; }
  }
  // ---- FILTER ----
  function renderFilterPopup(){
    var labels={all:'সব সূরা',Meccan:'মাক্কী',Medinan:'মাদানী',juz:'পারা',topic:'বিষয়ভিত্তিক আয়াত',dict:'শব্দার্থ',bm:'সংরক্ষিত'};
    var html=head('{{filter_list}} সূরা ফিল্টার');
    ['all','topic','dict','juz','Meccan','Medinan','bm'].forEach(function(k){
      html+='<button type="button" class="pp-opt'+(tab===k?' on':'')+'" data-tab="'+k+'" aria-pressed="'+(tab===k?'true':'false')+'">'+labels[k]+'<span aria-hidden="true">'+(tab===k?'{{check}}':'')+'</span></button>';
    });
    box.innerHTML=html;
    box.querySelectorAll('[data-tab]').forEach(function(el){ el.onclick=function(){ tab=el.dataset.tab; if(qEl) qEl.value=''; if(typeof renderTabs==='function') renderTabs(); if(typeof renderHome==='function') renderHome(); refreshMinis(); closePopup(); }; });
    var selectedOption=box.querySelector('[data-tab="'+tab+'"]');
    if(selectedOption) selectedOption.focus();
  }
  function refreshMinis(){
    var labels={all:'সব সূরা',Meccan:'মাক্কী',Medinan:'মাদানী',juz:'পারা',topic:'বিষয়ভিত্তিক আয়াত',dict:'শব্দার্থ',bm:'সংরক্ষিত'};
    const activeTab=(typeof mode!=='undefined'&&mode==='saved')?'bm':tab;
    const f = document.getElementById('gFilterMini'); if(f) f.textContent=(labels[activeTab]||'সব সূরা')+' {{chevron_right}}';
    var v=transOrig?transOrig.value:'bn.bengali'; const t = document.getElementById('gTransMini'); if(t) t.textContent=(v==='bn.zakaria'?'ড. আবু বকর যাকারিয়া':'মুহিউদ্দীন খান')+' {{chevron_right}}';
    var tf=TAFSIRS.find(function(x){return x[0]===tafsirId}); const tm = document.getElementById('gTafsirMini'); if(tm) tm.textContent=(tf?tf[1]:'')+' {{chevron_right}}';
    var cur=(typeof currentReciter!=='undefined')?currentReciter:'Saood_ash-Shuraym_128kbps'; try{cur=JSON.parse(cur);}catch(e){} var rn=(typeof getReciterName==='function')?getReciterName(cur):cur; const r = document.getElementById('gReciterMini'); if(r) r.textContent=rn+' {{chevron_right}}';
  }
  // ---- TRANSLATION ----
  function renderTransPopup(){
    var v=transOrig?transOrig.value:'bn.bengali';
    box.innerHTML=head('{{translate}} অনুবাদ') +
      '<div class="pp-opt'+(v==='bn.bengali'?' on':'')+'" data-trans="bn.bengali">মাওলানা মুহিউদ্দীন খান<span>'+(v==='bn.bengali'?'{{check}}':'')+'</span></div>' +
      '<div class="pp-opt'+(v==='bn.zakaria'?' on':'')+'" data-trans="bn.zakaria">ড. আবু বকর মুহাম্মাদ যাকারিয়া<span>'+(v==='bn.zakaria'?'{{check}}':'')+'</span></div>';
    box.querySelectorAll('[data-trans]').forEach(function(el){ el.onclick=function(){ if(transOrig){ transOrig.value=el.dataset.trans; transOrig.dispatchEvent(new Event('change')); } refreshMinis(); closePopup(); }; });
  }
  if(transOrig) transOrig.addEventListener('change', refreshMinis);
  // ---- TAFSIR ----
  function renderTafsirPopup(){
    var cur=(typeof tafsirId!=='undefined')?tafsirId:164;
    var html=head('{{auto_stories}} তাফসির');
    TAFSIRS.forEach(function(t){ html+='<div class="pp-opt'+(t[0]===cur?' on':'')+'" data-taf="'+t[0]+'">'+t[1]+'<span>'+(t[0]===cur?'{{check}}':'')+'</span></div>'; });

    box.innerHTML=html;
    box.querySelectorAll('[data-taf]').forEach(function(el){ el.onclick=function(){ tafsirId=parseInt(el.dataset.taf,10); lsSet('tafsirId',tafsirId); refreshMinis(); closePopup(); }; });
  }
  // ---- RECITER ----
  function renderReciterPopup(){
    var cur=(typeof currentReciter!=='undefined')?currentReciter:'Saood_ash-Shuraym_128kbps'; try{cur=JSON.parse(cur);}catch(e){}
    var html=head('{{headphones}} তেলাওয়াতকারী');
    (typeof RECITERS!=='undefined'?RECITERS:[]).forEach(function(r){ html+='<div class="pp-opt'+(r[0]===cur?' on':'')+'" data-rec="'+r[0]+'">'+r[1]+'<span>'+(r[0]===cur?'{{check}}':'')+'</span></div>'; });
    box.innerHTML=html;
    box.querySelectorAll('[data-rec]').forEach(function(el){ el.onclick=function(){ try{ if(typeof currentReciter!=='undefined') currentReciter=el.dataset.rec; localStorage.setItem('reciter', JSON.stringify(el.dataset.rec)); if(typeof lsSet==='function') lsSet('reciter', el.dataset.rec); const al = document.getElementById('audioReciterLabel'); if(al) al.textContent=(function(n){n=n.cloneNode(true);n.querySelectorAll('.ms').forEach(function(x){x.remove()});return n.textContent})(el).trim();  }catch(e){} refreshMinis(); closePopup(); }; });
  }
  // ---- FONT ----
  function getFs(){ try{ return parseInt(localStorage.getItem('fs'))||30; }catch(e){ return 30; } }

  // ---- READING TYPOGRAPHY (Arabic/BN line-height, width, spacing) ----
  function qxGetTypography(){
    var def={arLh:2.1,bnLh:1.9,contentMax:720,paraGap:12,letterSp:0};
    try{
      var v=lsGet("qx_reading_typography", null);
      if(v && typeof v==="object") return {arLh: (typeof v.arLh==="number"?v.arLh:def.arLh), bnLh:(typeof v.bnLh==="number"?v.bnLh:def.bnLh), contentMax:(typeof v.contentMax==="number"?v.contentMax:def.contentMax), paraGap:(typeof v.paraGap==="number"?v.paraGap:def.paraGap), letterSp:(typeof v.letterSp==="number"?v.letterSp:def.letterSp)};
    }catch(e){}
    return def;
  }
  function qxApplyTypography(cfg){
    var c=cfg||qxGetTypography();
    try{
      document.documentElement.style.setProperty("--qx-ar-lh", String(c.arLh));
      document.documentElement.style.setProperty("--qx-bn-lh", String(c.bnLh));
      document.documentElement.style.setProperty("--qx-content-max", c.contentMax+"px");
      document.documentElement.style.setProperty("--qx-para-gap", c.paraGap+"px");
      document.documentElement.style.setProperty("--qx-ar-ls", c.letterSp+"px");
    }catch(e){}
  }
  function qxSetTypography(patch){
    var cur=qxGetTypography();
    var next=Object.assign({},cur,patch);
    lsSet("qx_reading_typography", next);
    qxApplyTypography(next);
    return next;
  }
  try{ qxApplyTypography(); }catch(e){}
  // ---- END TYPOGRAPHY ----


  function renderFontPopup(){
    var arFs=getFs(); var bnFs=(typeof appPrefs!=='undefined'&&appPrefs.bnFs)?appPrefs.bnFs:16;
    var uiPct=(appPrefs.uiSize==='lite'?125:(appPrefs.uiSize==='medium'?112:100));
    var curArName=(function(){ try{ var f=AR_FONTS.find(function(x){return x[0]===appPrefs.arFont;}); return f?f[1]:'Scheherazade New'; }catch(e){ return 'Scheherazade New'; } })();
    var curBnName=(function(){ try{ var f=BN_FONTS.find(function(x){return x[0]===appPrefs.bnFont;}); return f?f[1]:'Hind Siliguri'; }catch(e){ return 'Hind Siliguri'; } })();
    var typo=qxGetTypography();
    box.innerHTML=head('{{text_fields}} ফন্ট সেটিংস') +
      '<div class="set-sec">' +
        '<div class="set-row set-choice-row"><b class="set-label">অ্যাপের সাইজ</b><span class="set-choice-value"><small>'+uiPct+'%</small></span></div>' +
        '<div class="set-row"><span class="set-label">আরবি আকার</span><span class="set-choice-value"><small>'+arFs+'px</small><span class="ms" aria-hidden="true">text_fields</span></span><div class="set-stepper"><button type="button" id="ppArMinus" aria-label="আরবি আকার কমান">A−</button><button type="button" id="ppArPlus" aria-label="আরবি আকার বাড়ান">A+</button></div></div>' +
        '<div class="set-row"><span class="set-label">বাংলা আকার</span><span class="set-choice-value"><small>'+bnFs+'px</small></span><div class="set-stepper"><button type="button" id="ppBnMinus" aria-label="বাংলা আকার কমান">অ−</button><button type="button" id="ppBnPlus" aria-label="বাংলা আকার বাড়ান">অ+</button></div></div>' +
      '</div>' +
      '<div class="set-sec">' +
        '<button class="set-row set-choice-row" id="ppArFontRow" type="button" style="width:100%;text-align:left"><b class="set-label">আরবি ফন্ট</b><span class="set-choice-value"><small>'+curArName+'</small><span class="ms" aria-hidden="true">chevron_right</span></span></button>' +
        '<button class="set-row set-choice-row" id="ppBnFontRow" type="button" style="width:100%;text-align:left"><b class="set-label">বাংলা ফন্ট</b><span class="set-choice-value"><small>'+curBnName+'</small><span class="ms" aria-hidden="true">chevron_right</span></span></button>' +
      '</div>' +
      '<div class="set-sec" style="gap:10px">' +
        '<div class="pp-mini" style="font-weight:700;color:var(--qx-main-color)">পাঠের টাইপোগ্রাফি</div>' +
        '<div class="qx-typo-row"><div class="qx-typo-label"><b>আরবি লাইন হাইট</b><small id="qxArLhVal">'+typo.arLh+'</small></div><input type="range" min="1.6" max="3" step="0.1" value="'+typo.arLh+'" id="qxArLh" class="qx-font-slider" style="width:100%"></div>' +
        '<div class="qx-typo-row"><div class="qx-typo-label"><b>বাংলা লাইন হাইট</b><small id="qxBnLhVal">'+typo.bnLh+'</small></div><input type="range" min="1.4" max="2.6" step="0.1" value="'+typo.bnLh+'" id="qxBnLh" class="qx-font-slider" style="width:100%"></div>' +
        '<div class="qx-typo-row"><div class="qx-typo-label"><b>কন্টেন্ট প্রস্থ</b><small id="qxContentMaxVal">'+typo.contentMax+'px</small></div><input type="range" min="600" max="960" step="20" value="'+typo.contentMax+'" id="qxContentMax" class="qx-font-slider" style="width:100%"></div>' +
        '<div class="qx-typo-row"><div class="qx-typo-label"><b>প্যারাগ্রাফ ফাঁক</b><small id="qxParaGapVal">'+typo.paraGap+'px</small></div><input type="range" min="4" max="32" step="2" value="'+typo.paraGap+'" id="qxParaGap" class="qx-font-slider" style="width:100%"></div>' +
        '<div class="qx-typo-row"><div class="qx-typo-label"><b>আরবি লেটার স্পেস</b><small id="qxLetterSpVal">'+typo.letterSp+'px</small></div><input type="range" min="0" max="2" step="0.2" value="'+typo.letterSp+'" id="qxLetterSp" class="qx-font-slider" style="width:100%"></div>' +
        '<div class="qx-typo-preview" style="margin-top:8px;padding:10px;border:1px dashed var(--qx-border);border-radius:12px"><div class="ar" style="font-size:20px;text-align:right" id="qxTypoPreviewAr">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div><div class="bn" style="font-size:14px;margin-top:6px" id="qxTypoPreviewBn">পরম করুণাময় অসীম দয়ালু আল্লাহর নামে</div></div>' +
        '<button class="pp-btn" id="qxTypoReset" type="button" style="background:var(--qx-card-bg);color:var(--qx-text-color);border:1px solid var(--qx-border)">ডিফল্টে ফেরান</button>' +
      '</div>';
    var appRow=box.querySelector('.set-choice-row');
    if(appRow){
      var appSelect=document.createElement('select'); appSelect.className='set-choice-select'; appSelect.setAttribute('aria-label','অ্যাপের সাইজ');
      [['small','Small'],['medium','Medium'],['lite','Large']].forEach(function(pair){ var opt=document.createElement('option'); opt.value=pair[0]; opt.textContent=pair[1]; opt.selected=(appPrefs.uiSize||'small')===pair[0]; appSelect.appendChild(opt); });
      appSelect.onchange=function(){ appPrefs.uiSize=appSelect.value; lsSet('appPrefs',appPrefs); applyAppPrefs(); renderFontPopup(); };
      var ctrl=document.createElement('span'); ctrl.className='set-choice-control'; ctrl.appendChild(appSelect);
      var arrow=document.createElement('span'); arrow.className='ms'; arrow.textContent='chevron_right'; ctrl.appendChild(arrow);
      appRow.querySelector('.set-choice-value').replaceWith(ctrl);
    }
    document.getElementById('ppArMinus').onclick=function(){ var v=Math.max(20,getFs()-2); localStorage.setItem('fs', String(v)); document.documentElement.style.setProperty('--qx-fs-ar-base', v+'px'); renderFontPopup(); };
    document.getElementById('ppArPlus').onclick=function(){ var v=Math.min(48,getFs()+2); localStorage.setItem('fs', String(v)); document.documentElement.style.setProperty('--qx-fs-ar-base', v+'px'); renderFontPopup(); };
    document.getElementById('ppBnMinus').onclick=function(){ if(typeof appPrefs==='undefined') return; appPrefs.bnFs=Math.max(13,(appPrefs.bnFs||16)-1); lsSet('appPrefs',appPrefs); applyAppPrefs(); renderFontPopup(); };
    document.getElementById('ppBnPlus').onclick=function(){ if(typeof appPrefs==='undefined') return; appPrefs.bnFs=Math.min(24,(appPrefs.bnFs||16)+1); lsSet('appPrefs',appPrefs); applyAppPrefs(); renderFontPopup(); };
    document.getElementById('ppArFontRow').onclick=function(){ renderFontListPopup('ar'); };
    document.getElementById('ppBnFontRow').onclick=function(){ renderFontListPopup('bn'); };
    var arLhEl=document.getElementById('qxArLh'); var bnLhEl=document.getElementById('qxBnLh'); var cmEl=document.getElementById('qxContentMax'); var pgEl=document.getElementById('qxParaGap'); var lsEl=document.getElementById('qxLetterSp');
    var arLhVal=document.getElementById('qxArLhVal'); var bnLhVal=document.getElementById('qxBnLhVal'); var cmVal=document.getElementById('qxContentMaxVal'); var pgVal=document.getElementById('qxParaGapVal'); var lsVal=document.getElementById('qxLetterSpVal');
    var previewAr=document.getElementById('qxTypoPreviewAr'); var previewBn=document.getElementById('qxTypoPreviewBn');
    function updatePreview(){ if(previewAr){ previewAr.style.lineHeight=arLhEl?arLhEl.value:'2.1'; previewAr.style.letterSpacing=lsEl?lsEl.value+'px':'0px'; } if(previewBn){ previewBn.style.lineHeight=bnLhEl?bnLhEl.value:'1.9'; } }
    if(arLhEl){ arLhEl.oninput=function(){ var v=parseFloat(this.value); arLhVal.textContent=v; qxSetTypography({arLh:v}); updatePreview(); }; }
    if(bnLhEl){ bnLhEl.oninput=function(){ var v=parseFloat(this.value); bnLhVal.textContent=v; qxSetTypography({bnLh:v}); updatePreview(); }; }
    if(cmEl){ cmEl.oninput=function(){ var v=parseInt(this.value,10); cmVal.textContent=v+'px'; qxSetTypography({contentMax:v}); }; }
    if(pgEl){ pgEl.oninput=function(){ var v=parseInt(this.value,10); pgVal.textContent=v+'px'; qxSetTypography({paraGap:v}); }; }
    if(lsEl){ lsEl.oninput=function(){ var v=parseFloat(this.value); lsVal.textContent=v+'px'; qxSetTypography({letterSp:v}); updatePreview(); }; }
    var resetBtn=document.getElementById('qxTypoReset'); if(resetBtn){ resetBtn.onclick=function(){ var def={arLh:2.1,bnLh:1.9,contentMax:720,paraGap:12,letterSp:0}; lsSet("qx_reading_typography", def); qxApplyTypography(def); renderFontPopup(); }; }
    updatePreview();
  }
  function renderFontListPopup(kind){
    var list=(kind==='ar'?AR_FONTS:BN_FONTS); var cur=(kind==='ar'?appPrefs.arFont:appPrefs.bnFont);
    var title=(kind==='ar'?'Arabic Font':'Bengali Font');
    var html=head('{{font_download}} '+title) + '<div class="set-sec">';
    list.forEach(function(f){
      var on=(f[0]===cur);
      html+='<button class="set-row qx-font-option'+(on?' on':'')+'" data-v="'+f[0].replace(/"/g,'&quot;')+'" type="button"><b class="set-label">'+f[1]+'</b><span class="ms" aria-hidden="true">'+(on?'check':'chevron_right')+'</span></button>';
    });
    html+='</div><div style="height:12px"></div><button class="pp-btn" id="ppFontBack" type="button">পেছনে</button>';
    box.innerHTML=html;
    box.querySelectorAll('.qx-font-option[data-v]').forEach(function(btn){
      btn.onclick=function(){
        var v=this.getAttribute('data-v');
        if(kind==='ar') appPrefs.arFont=v; else appPrefs.bnFont=v;
        lsSet('appPrefs',appPrefs); applyAppPrefs(); renderFontPopup();
      };
    });
    document.getElementById('ppFontBack').onclick=function(){ renderFontPopup(); };
  }

  // ---- BACKUP / SOURCE ----
  function renderBackupPopup(){
    var undoInfo=typeof window.qxPreRestoreInfo==='function' ? window.qxPreRestoreInfo() : null;
    var lastBackup=typeof window.qxLastBackupInfo==='function' ? window.qxLastBackupInfo() : null;
    box.innerHTML=head('{{save}} ব্যাকআপ ও রিস্টোর')
      + '<section class="ayah qx-sec-card" id="qxLocalBackupSection">'
      + '<div class="no"><span class="ms">save</span><b>লোকাল ব্যাকআপ</b></div>'
      + '<p class="qx-muted">এই ডিভাইসের ব্যক্তিগত ডেটা JSON ফাইল হিসেবে সংরক্ষণ বা অন্য ডিভাইস থেকে ফিরিয়ে আনুন।</p>'
      + '<button class="pp-btn" id="ppExport" type="button">{{share}} ব্যাকআপ ডাউনলোড</button>'
      + '<button class="pp-btn pp-btn-alt" id="ppImport" type="button">{{download}} ব্যাকআপ থেকে Restore</button>'
      + (undoInfo ? '<button class="pp-btn pp-btn-alt" id="ppUndo" type="button">{{restore}} আগের অবস্থায় ফিরুন (' + undoInfo.at + ')</button>' : '')
      + '<input type="file" id="ppFile" accept=".json,application/json" style="display:none">'
      + '<p class="pp-mini">' + (lastBackup ? 'সর্বশেষ ব্যাকআপ: ' + lastBackup.date : 'এখনো কোনো ব্যাকআপ নেওয়া হয়নি।') + '</p>'
      + '<p class="pp-mini">থাকে: বুকমার্ক, নোট, হিফজ/হাদিসের অগ্রগতি, খতম প্ল্যান এবং Library-এর বইয়ের তালিকা ও metadata।</p>'
      + '<p class="pp-mini">থাকে না: Library-র মূল PDF, EPUB, TXT, Markdown বা audio ফাইল এবং ডাউনলোড করা অডিও, অনুবাদ, তাফসির ও হাদিস প্যাকেজ।</p>'
      + '<p class="pp-mini">অন্য ডিভাইসে Restore করলে সেগুলো আবার Import বা ডাউনলোড করতে হবে।</p>'
      + '</section>'
      + '<section class="ayah qx-sec-card" id="qxCloudBackupSection">'
      + '<div class="no"><span class="ms">cloud_sync</span><b>Google Account · Cloud Sync</b></div>'
      + '<p class="qx-muted">Android APK ও ওয়েবসাইটে একই Google Account ব্যবহার করে ব্যক্তিগত ডেটা Backup ও Restore করুন।</p>'
      + '<div id="qxCloudSyncControls"></div>'
      + '</section>';

    var cloudWrap=document.getElementById('qxCloudSyncControls');
    if(cloudWrap && window.QXCloudSync) window.QXCloudSync.render(cloudWrap);

    var exportButton=document.getElementById('ppExport');
    var importButton=document.getElementById('ppImport');
    var fileInput=document.getElementById('ppFile');
    if(exportButton) exportButton.onclick=function(){
      if(typeof exportUserBackup==='function') exportUserBackup();
    };
    // The restore summary is shown after the file is read, so the picker opens directly.
    if(importButton && fileInput) importButton.onclick=function(){ fileInput.click(); };
    if(fileInput) fileInput.onchange=function(e){
      var file=e.target.files && e.target.files[0];
      if(file && typeof importUserBackup==='function') importUserBackup(file,function(){ closePopup(); },null,{preview:true});
      fileInput.value='';
    };
    var undoButton=document.getElementById('ppUndo');
    if(undoButton) undoButton.onclick=function(){
      if(typeof window.qxUndoLastRestore==='function') window.qxUndoLastRestore(function(){ closePopup(); });
    };
  }
  function renderSourcePopup(){
    box.innerHTML=head('{{info}} উৎস ও তথ্যসূত্র') + '<div class="pp-mini">' + window.qxSourcesHtml() + '</div>';
  }

    // ---- NEW MENU ITEMS: toast / share / about / help ----
  function toast(m){ if(typeof showToast==='function') showToast(m); }
  function shareUrl(){
    var u=location.href.split('#')[0];
    var local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    return (/^https?:\/\//.test(u) && !local) ? u : 'https://quranix.github.io/';
  }
  function fallbackCopy(text,done){
    var ta=document.createElement('textarea');
    ta.value=text; ta.setAttribute('readonly','');
    ta.style.cssText='position:fixed;top:0;opacity:0';
    document.body.appendChild(ta); ta.select();
    var ok=false; try{ ok=document.execCommand('copy'); }catch(e){}
    ta.remove();
    if(ok) done(); else toast('লিংক কপি করা যায়নি: '+text);
  }
  function shareApp(){
    var data={ title:'Quranix | বাংলা কুরআন', text:'Quranix: বাংলা অনুবাদসহ কুরআন পড়ার অ্যাপ।', url:shareUrl() };
    var capPlugins = window.Capacitor && window.Capacitor.Plugins;
    if(capPlugins && capPlugins.Share && typeof capPlugins.Share.share === "function"){
      capPlugins.Share.share({ title:data.title, text:data.text, url:data.url, dialogTitle:"Quranix শেয়ার করুন" }).catch(function(){});
      return;
    }
    if(navigator.share){ navigator.share(data).catch(function(){}); return; }
    var done=function(){ toast('লিংক কপি হয়েছে'); };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(data.url).then(done,function(){ fallbackCopy(data.url,done); });
    } else fallbackCopy(data.url,done);
  }
  function renderAboutPopup(){
    box.innerHTML=head('{{info}} Quranix সম্পর্কে')
      +'<div style="text-align:center;padding:8px 0 4px">'
      +'<div style="width:54px;height:54px;margin:0 auto 9px;border-radius:var(--qx-radius-lg);background:var(--qx-main-color);color:var(--qx-on-main);display:grid;place-items:center;font-size:26px">{{info}}</div>'
      +'<b>Quranix | বাংলা কুরআন</b>'
      +'<p class="pp-mini">বাংলা অনুবাদসহ কুরআন পড়ার একটি অ্যাপ।</p></div>'
      +'<div class="pp-mini" style="margin-bottom:8px"><b>কী কী আছে:</b> কুরআন (সূরা, পারা, বিষয়ভিত্তিক আয়াত, শব্দার্থ), হাদিস, নামাজ, রমজান, কালিমা, দোয়া ও তাসবিহ, হিজরি ক্যালেন্ডার, ট্র্যাকার।</div>'
      +'<div class="pp-mini" style="margin-bottom:12px"><b>অনুবাদ:</b> মাওলানা মুহিউদ্দীন খান এবং ড. আবু বকর মুহাম্মাদ যাকারিয়া।</div>'
      +'<button class="pp-btn" id="ppAboutSource" type="button">{{info}} উৎস ও তথ্যসূত্র দেখুন</button>';
    var sb=box.querySelector('#ppAboutSource');
    if(sb) sb.onclick=function(){ renderSourcePopup(); };
  }
  function renderHelpPopup(){
    box.innerHTML='<div style="text-align:center;padding:12px 4px 6px"><div style="width:58px;height:58px;margin:0 auto 10px;border-radius:50%;display:grid;place-items:center;background:var(--qx-main-soft);color:var(--qx-main-color);font-size:28px"><span class="ms" data-nosnippet>volunteer_activism</span></div><b>Quranix-এর উন্নয়নে সহযোগিতা করুন</b><p class="pp-mini" style="margin-top:7px">অ্যাপটির উন্নয়ন, রক্ষণাবেক্ষণ ও ভবিষ্যৎ কার্যক্রমে আপনার সহযোগিতা মূল্যবান।</p><p class="pp-mini" style="margin-top:8px">সহযোগিতার জন্য উপরের সহযোগিতা মেনু ব্যবহার করুন।</p></div>';
  }

  refreshMinis();
  // Quran root now opens directly on the Surah list; browse navigation lives in the header tabs.
})();
// [MORE-MENU + POPUPS: grid menu, search, filters, settings popups, home hero] end


// [BARS-AUTO-HIDE on scroll] start
(function(){
  var lastY=window.scrollY, ticking=false;
  window.addEventListener('scroll',function(){
    if(ticking) return; ticking=true;
    requestAnimationFrame(function(){
      var y=window.scrollY, d=y-lastY;
      const dd = document.getElementById('gridDropdown'), ov=document.getElementById('gridPopupOverlay');
      var busy=(dd&&dd.classList.contains('open'))||(ov&&ov.classList.contains('open'))||document.querySelector('.modal-overlay,.sheet-ov');
      if(busy||y<60){ document.body.classList.remove('bars-hidden'); lastY=y; }
      else if(d>8){ document.body.classList.add('bars-hidden'); lastY=y; }
      else if(d<-8){ document.body.classList.remove('bars-hidden'); lastY=y; }
      ticking=false;
    });
  },{passive:true});
})();
// [BARS-AUTO-HIDE on scroll] end

/* [APP-SETTINGS] end */
