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
  function kindLabel(k){ return {pdf:"PDF", txt:"TXT", md:"মার্কডাউন", epub:"EPUB", audio:"অডিও"}[k]||k||"ফাইল"; }
  // One metadata line for every file card: type · size · progress · notes (missing parts are left out).
  function fileMeta(m, notes){ return [kindLabel(m.kind), fmtSize(m.size), m.progress?m.progress+"% পড়া":"", notes?notes+" নোট":""].filter(Boolean).join(" · "); }
  function kindIcon(k){ return {pdf:"article", txt:"article", md:"article", epub:"menu_book", audio:"headphones"}[k]||"article"; }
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
    if(extra){ if(typeof extra.scrollTop!=="undefined") f.scrollTop=extra.scrollTop; if(extra.total) f.totalChars=extra.total; if(typeof extra.chapterIndex!=="undefined") f.chapterIndex=extra.chapterIndex; if(typeof extra.page!=="undefined") f.page=extra.page; if(typeof extra.time!=="undefined") f.time=extra.time; }
    libSave(list);
    var pm=progMap(); pm[id]={pct:f.progress, at:Date.now(), scrollTop: extra&&extra.scrollTop||0}; progSave(pm);
  }
  function bmMap(){ return lsGetLib(BM_KEY, {}); }
  function bmSave(m){ lsSetLib(BM_KEY, m); }
  function normalizeBookmarkPosition(pos){
    var value=Number(pos);
    return Number.isFinite(value) && value>=0 ? Math.round(value) : null;
  }
  function isPageBookmark(label){ return /^পৃষ্ঠা\s*\d+/u.test(String(label||"")); }
  function isDuplicateMark(list, pos, label){
    var page=isPageBookmark(label), tolerance=page?0:24;
    return (list||[]).some(function(item){
      if(isPageBookmark(item.label)!==page) return false;
      var old=normalizeBookmarkPosition(item.pos);
      return old!==null && ((!!label && item.label===label) || Math.abs(old-pos)<=tolerance);
    });
  }
  function addBookmark(fileId, pos, label){
    var normalizedPos=normalizeBookmarkPosition(pos);
    if(normalizedPos===null) return null;
    var m=bmMap(); if(!m[fileId]) m[fileId]=[];
    var duplicate=isDuplicateMark(m[fileId], normalizedPos, label);
    if(duplicate){
      return null;
    }
    m[fileId].push({id:uid(), pos:normalizedPos, label:label||"বুকমার্ক", at:Date.now()});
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
      addBookmark: function(pos, label){ return !!addBookmark(id, pos, label); },
      hasBookmark: function(pos, label){ var p=normalizeBookmarkPosition(pos); return p!==null && isDuplicateMark(bmMap()[id], p, label); },
      removeBookmark: function(bmId){ var m=bmMap(); m[id]=(m[id]||[]).filter(function(x){return x.id!==bmId;}); bmSave(m); },
      notes: function(){ return noteMap()[id]||[]; },
      addNote: function(pos, text, snippet){ return addNote(id, pos, text, snippet); },
      removeNote: function(noteId){ delNote(id, noteId); },
      // Overwrites the stored file after an edit in the reader.
      replace: function(blob){
        return idbPut(id, blob).then(function(){
          var list=libList(); var f=list.find(function(x){return x.id===id;});
          if(f){ f.size=blob.size; libSave(list); }
        });
      }
    };
  }
  /* Reader bridge for a file that is not in the Library yet: only its position is remembered until kept. */
  var RECENT_KEY='qxLibRecentPos';
  function readerAdapter(file, kind){
    var key=file.name+'|'+file.size;
    function find(){ return libList().find(function(x){return x.name===file.name && x.size===file.size;}); }
    var meta=find(), inner=meta?makeDocAdapter(meta):null;
    function temp(){ return lsGetLib(RECENT_KEY, {})[key]||{}; }
    function keep(){
      if(inner) return true;
      var pos=temp(); addFile(file, kind); var m=find();
      if(!m){ if(typeof showToast==='function') showToast('লাইব্রেরিতে রাখা যায়নি'); return false; }
      updateProgress(m.id, pos.pct||0, pos); inner=makeDocAdapter(m);
      if(typeof showToast==='function') showToast('লাইব্রেরিতে রাখা হয়েছে');
      if(document.querySelector('#app .qx-lib-page')) window.renderLibrary();
      return true;
    }
    // Resolves true once the file is in the Library.
    function ask(){
      if(inner) return Promise.resolve(true);
      return window.qxConfirmAsync('বুকমার্ক বা নোট রাখতে ফাইলটি লাইব্রেরিতে রাখতে হবে। রাখবেন?', {okLabel:'রাখুন'}).then(function(ok){ return ok && keep(); });
    }
    return {
      saved: function(){ return !!inner; },
      keep: keep,
      restore: function(){ return inner?inner.restore():temp(); },
      saveProgress: function(pct, extra){
        if(inner) return inner.saveProgress(pct, extra);
        var all=lsGetLib(RECENT_KEY, {});
        all[key]=Object.assign({}, extra, {pct:pct, at:Date.now()});
        Object.keys(all).sort(function(a,b){return all[b].at-all[a].at;}).slice(20).forEach(function(k){ delete all[k]; });
        lsSetLib(RECENT_KEY, all);
      },
      bookmarks: function(){ return inner?inner.bookmarks():[]; },
      addBookmark: function(pos, label){ return ask().then(function(ok){ return ok && inner.addBookmark(pos, label); }); },
      removeBookmark: function(bmId){ if(inner) inner.removeBookmark(bmId); },
      hasBookmark: function(pos, label){ return !!inner && inner.hasBookmark(pos, label); },
      notes: function(){ return inner?inner.notes():[]; },
      addNote: function(pos, text, snippet){ return ask().then(function(ok){ if(ok) inner.addNote(pos, text, snippet); return ok; }); },
      removeNote: function(noteId){ if(inner) inner.removeNote(noteId); },
      replace: function(blob){ return inner?inner.replace(blob):Promise.resolve(); }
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
  function findEOCD(buf){ var view=new DataView(buf); var max=Math.max(0, buf.byteLength-65557); for(var i=buf.byteLength-22; i>=max; i--){ if(view.getUint32(i,true)===0x06054b50){ return i; } } return -1; }
  async function inflateRaw(data, method){ if(method===0) return data; if(method!==8) throw new Error("unsupported compression "+method); if(typeof DecompressionStream!=="undefined"){ try{ var ds=new DecompressionStream("deflate-raw"); var blob=new Blob([data]); var stream=blob.stream().pipeThrough(ds); var ab=await new Response(stream).arrayBuffer(); return new Uint8Array(ab); }catch(e){ try{ var ds2=new DecompressionStream("deflate"); var blob2=new Blob([data]); var stream2=blob2.stream().pipeThrough(ds2); var ab2=await new Response(stream2).arrayBuffer(); return new Uint8Array(ab2); }catch(e2){ throw e2; } } } throw new Error("DecompressionStream not supported"); }
  async function unzipEpub(arrayBuffer){ var eocdPos=findEOCD(arrayBuffer); if(eocdPos<0) throw new Error("ZIP EOCD not found"); var view=new DataView(arrayBuffer); var cdCount=view.getUint16(eocdPos+10,true); var cdOffset=view.getUint32(eocdPos+16,true); var files=[]; var offset=cdOffset; var dec=new TextDecoder(); for(var i=0;i<cdCount;i++){ if(view.getUint32(offset,true)!==0x02014b50) break; var method=view.getUint16(offset+10,true); var compSize=view.getUint32(offset+20,true); var nameLen=view.getUint16(offset+28,true); var extraLen=view.getUint16(offset+30,true); var commentLen=view.getUint16(offset+32,true); var localOff=view.getUint32(offset+42,true); var nameBytes=new Uint8Array(arrayBuffer, offset+46, nameLen); var name=dec.decode(nameBytes); files.push({name:name, method:method, compSize:compSize, localOff:localOff}); offset+=46+nameLen+extraLen+commentLen; } var map=new Map(); for(var f of files){ if(f.name.endsWith("/")) continue; var lView=new DataView(arrayBuffer, f.localOff); if(lView.getUint32(0,true)!==0x04034b50) continue; var lNameLen=lView.getUint16(26,true); var lExtraLen=lView.getUint16(28,true); var dataOff=f.localOff+30+lNameLen+lExtraLen; var comp=new Uint8Array(arrayBuffer, dataOff, f.compSize); var decData; try{ decData=await inflateRaw(comp, f.method); }catch(e){ continue; } map.set(f.name, decData); } return map; }
  function resolvePath(base, rel){ if(!rel) return base; if(rel.startsWith("/")) return rel.slice(1); var b=base.split("/"); b.pop(); var parts=rel.split("/"); for(var p of parts){ if(p==="."||p==="") continue; if(p==="..") b.pop(); else b.push(p); } return b.join("/"); }
  // Render imported EPUB markup through a strict element allowlist.
  // Attributes are discarded; only app-created blob image URLs are retained.
  function sanitizeEpubHtml(html){
    var parsed=new DOMParser().parseFromString(String(html==null?"":html),"text/html");
    var fragment=document.createDocumentFragment();
    var safeTags=new Set(["p","br","b","strong","i","em","u","ul","ol","li","blockquote","span","div","sub","sup","small","h1","h2","h3","h4","h5","h6","pre","code","hr","table","thead","tbody","tfoot","tr","th","td","caption","figure","figcaption"]);
    var dropTags=new Set(["script","style","iframe","frame","frameset","object","embed","link","meta","base","form","input","button","textarea","select","option","svg","math","template","noscript","audio","video","source","track"]);
    function copyChildren(source,target){
      Array.prototype.forEach.call(source.childNodes,function(node){
        if(node.nodeType===3){ target.appendChild(document.createTextNode(node.nodeValue||"")); return; }
        if(node.nodeType!==1) return;
        var tag=node.tagName.toLowerCase();
        if(dropTags.has(tag)) return;
        if(tag==="img"){
          var src=node.getAttribute("src")||"";
          if(/^blob:/i.test(src)){
            var img=document.createElement("img");
            img.setAttribute("src",src);
            img.setAttribute("alt",node.getAttribute("alt")||"");
            target.appendChild(img);
          }
          return;
        }
        if(safeTags.has(tag)){
          var clean=document.createElement(tag);
          copyChildren(node,clean);
          target.appendChild(clean);
        } else {
          copyChildren(node,target);
        }
      });
    }
    copyChildren(parsed.body,fragment);
    return fragment;
  }

  // Build highlighted snippets as DOM text, never as parsed HTML.
  function appendSearchSnippet(target,text,query){
    var value=String(text==null?"":text), needle=String(query==null?"":query).toLowerCase();
    if(!needle){ target.textContent=value; return; }
    var lower=value.toLowerCase(), from=0, at;
    while((at=lower.indexOf(needle,from))!==-1){
      if(at>from) target.appendChild(document.createTextNode(value.slice(from,at)));
      var mark=document.createElement("b");
      mark.textContent=value.slice(at,at+needle.length);
      target.appendChild(mark);
      from=at+needle.length;
    }
    if(from<value.length) target.appendChild(document.createTextNode(value.slice(from)));
  }

  async function parseEpub(arrayBuffer){ var zip=await unzipEpub(arrayBuffer); var dec=new TextDecoder(); var containerData=zip.get("META-INF/container.xml"); if(!containerData) throw new Error("container.xml missing"); var containerText=dec.decode(containerData); var parser=new DOMParser(); var cDoc=parser.parseFromString(containerText, "application/xml"); var rootfile=cDoc.querySelector("rootfile"); var opfPath=rootfile?rootfile.getAttribute("full-path"):"OEBPS/content.opf"; var opfData=zip.get(opfPath); if(!opfData){ for(var k of zip.keys()){ if(k.endsWith(".opf")){ opfPath=k; opfData=zip.get(k); break; } } } if(!opfData) throw new Error("OPF not found"); var opfText=dec.decode(opfData); var opfDoc=parser.parseFromString(opfText, "application/xml"); var titleEl=opfDoc.querySelector("metadata title"); var title=titleEl?titleEl.textContent.trim():"EPUB বই"; var authorEl=opfDoc.querySelector("metadata creator"); var author=authorEl?authorEl.textContent.trim():""; var manifest={}; opfDoc.querySelectorAll("manifest item").forEach(function(it){ manifest[it.getAttribute("id")]={href:it.getAttribute("href")}; }); var spine=[]; opfDoc.querySelectorAll("spine itemref").forEach(function(ir){ var id=ir.getAttribute("idref"); if(manifest[id]) spine.push(manifest[id].href); }); var opfDir=opfPath.split("/").slice(0,-1).join("/"); var chapters=[]; var imageMap={}; for(var [p, data] of zip.entries()){ if(/\.(jpg|jpeg|png|gif|webp|svg)$/i.test(p)){ var blob=new Blob([data], {type: /\.svg/.test(p)?"image/svg+xml":"image/"+p.split(".").pop()}); var url=URL.createObjectURL(blob); imageMap[p]=url; imageMap[p.split("/").pop()]=url; } } for(var href of spine){ var fullPath=opfDir?resolvePath(opfDir+"/x", href):href; var data=zip.get(fullPath)||zip.get(href)||zip.get(opfDir+"/"+href); if(!data){ for(var [kp, vd] of zip.entries()){ if(kp.endsWith(href)){ data=vd; fullPath=kp; break; } } } if(!data) continue; var html=dec.decode(data); html=html.replace(/src=["']([^"']+)["']/g, function(m, src){ var res=resolvePath(fullPath, src); var u=imageMap[res]||imageMap[src]||imageMap[src.split("/").pop()]; return u? 'src="'+u+'"' : m; }); chapters.push({href:href, fullPath:fullPath, html:html}); } return {title:title, author:author, chapters:chapters}; }

  function ensureApp(){ return document.getElementById("app"); }
  function mdToHtml(md){ if(!md) return ""; var esc=function(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }; var lines=md.split(/\r?\n/); var html=""; var inList=false; var inCode=false; var codeBuf=""; for(var i=0;i<lines.length;i++){ var line=lines[i]; if(/^```/.test(line)){ if(inCode){ html+="<pre><code>"+esc(codeBuf)+"</code></pre>"; codeBuf=""; inCode=false; } else { inCode=true; } continue; } if(inCode){ codeBuf+=line+"\n"; continue; } if(/^#{1,6}\s/.test(line)){ var m=line.match(/^(#{1,6})\s(.*)$/); var lvl=m[1].length; html+="<h"+lvl+">"+esc(m[2])+"</h"+lvl+">"; continue; } if(/^>\s/.test(line)){ html+="<blockquote>"+esc(line.replace(/^>\s?/,""))+"</blockquote>"; continue; } if(/^\s*[-*+]\s/.test(line)){ if(!inList){ html+="<ul>"; inList="ul"; } html+="<li>"+esc(line.replace(/^\s*[-*+]\s/,""))+"</li>"; continue; } if(/^\s*\d+\.\s/.test(line)){ if(inList!=="ol"){ if(inList) html+="</"+inList+">"; html+="<ol>"; inList="ol"; } html+="<li>"+esc(line.replace(/^\s*\d+\.\s/,""))+"</li>"; continue; } if(inList){ html+="</"+inList+">"; inList=false; } if(!line.trim()){ html+="<br>"; continue; } html+="<p>"+esc(line)+"</p>"; } if(inList) html+="</"+inList+">"; if(inCode) html+="<pre><code>"+esc(codeBuf)+"</code></pre>"; return html; }
  function getSelectedSnippet(){ try{ var sel=window.getSelection(); var txt=sel?sel.toString().trim():""; if(txt) return txt.slice(0,200); }catch(e){} return ""; }
  function promptNote(defaultText, callback){
    window.qxShowPrompt("নির্বাচিত অংশের জন্য নোট লিখুন:", defaultText||"", function(val){
      if(val!==null) callback(val);
    }, {title:"নোট যোগ করুন", okLabel:"সংরক্ষণ"});
  }
  function promptCollection(callback){
    askText("ফোল্ডার তৈরি", "নতুন ফোল্ডারের নাম", "", "তৈরি", callback);
  }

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
  function beginReaderBack(meta, kind){
    var viewType=kind || (window.qxLibraryEphemeralOpen || (meta && (meta.temp || String(meta.id||"").indexOf("tmp-")===0)) ? "ephemeral" : "reader");
    if(window.qxRestoringBack){
      window.qxLibraryViewState={type:viewType,id:meta&&meta.id||null,external:!!(meta&&meta.external),name:meta&&meta.name||""};
      return;
    }
    if(window.qxNav){
      if(!qxNav.subPagePushed) qxNav.pushSubPage(libStepBack,"library-reader:"+(meta&&meta.id||meta&&meta.name||"file"));
      qxNav.subBack=libStepBack;
    }
    window.qxLibraryViewState={type:viewType,id:meta&&meta.id||null,external:!!(meta&&meta.external),name:meta&&meta.name||""};
    if(window.qxNav) qxNav.commitCurrentPageState();
  }
  function openTxtReader(meta, text, isMd){
    var appEl=ensureApp(); if(!appEl) return; beginReaderBack(meta); showOther(meta.name); qxNav.subBack=libStepBack;
    var wrap=document.createElement("div"); wrap.className="qx-lib-reader qx-lib-txt";
    var toolbar=document.createElement("div"); toolbar.className="qx-lib-toolbar";
    var title=document.createElement("div"); title.className="qx-lib-toolbar-title"; title.textContent=meta.name;
    var actions=document.createElement("div"); actions.className="qx-lib-toolbar-actions";
    var searchToggle=document.createElement("button"); searchToggle.className="qx-lib-tbtn"; searchToggle.innerHTML="{{search}}"; searchToggle.title="খুঁজুন";
    var fsDown=document.createElement("button"); fsDown.textContent="A-"; fsDown.className="qx-lib-tbtn"; fsDown.onclick=function(){ var c=wrap.querySelector(".qx-lib-content"); var s=parseInt(getComputedStyle(c).fontSize)||16; c.style.fontSize=Math.max(12,s-2)+"px"; };
    var fsUp=document.createElement("button"); fsUp.textContent="A+"; fsUp.className="qx-lib-tbtn"; fsUp.onclick=function(){ var c=wrap.querySelector(".qx-lib-content"); var s=parseInt(getComputedStyle(c).fontSize)||16; c.style.fontSize=Math.min(32,s+2)+"px"; };
    var bmBtn=document.createElement("button"); bmBtn.className="qx-lib-tbtn"; bmBtn.innerHTML="{{bookmark}}"; bmBtn.title="বুকমার্ক"; bmBtn.onclick=function(){ var content=wrap.querySelector(".qx-lib-content"); var pos=content.scrollTop; if(addBookmark(meta.id, pos, "পৃষ্ঠা "+Math.round((pos/content.scrollHeight)*100)+"%") && typeof showToast==="function") showToast("বুকমার্ক যোগ হয়েছে"); renderBmList(); };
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
    var appEl=ensureApp(); if(!appEl) return; beginReaderBack(meta); showOther(meta.name); qxNav.subBack=libStepBack;
    var wrap=document.createElement("div"); wrap.className="qx-lib-reader qx-lib-pdf";
    var toolbar=document.createElement("div"); toolbar.className="qx-lib-toolbar";
    var title=document.createElement("div"); title.className="qx-lib-toolbar-title"; title.textContent=meta.name;
    var actions=document.createElement("div"); actions.className="qx-lib-toolbar-actions";
    var noteBtn=document.createElement("button"); noteBtn.className="qx-lib-tbtn"; noteBtn.innerHTML="{{edit_note}}"; noteBtn.title="নোট"; noteBtn.onclick=function(){ promptNote("", function(val){ if(!val) return; addNote(meta.id, 0, val, "PDF নোট"); if(typeof showToast==="function") showToast("নোট সংরক্ষিত"); renderNoteListPdf(); }); };
    var openExt=document.createElement("button"); openExt.className="qx-lib-tbtn"; openExt.innerHTML="{{open_in_new}}"; openExt.setAttribute("aria-label","বাইরে খুলুন"); var url=URL.createObjectURL(blob); openExt.onclick=function(){ window.open(url,"_blank"); };
    actions.appendChild(noteBtn); actions.appendChild(openExt); toolbar.appendChild(title); toolbar.appendChild(actions);
    var hint=document.createElement("div"); hint.className="qx-lib-pdf-hint"; hint.textContent="PDF-এর ভিতরে খুঁজতে ব্রাউজারের খুঁজুন সুবিধা (Ctrl+F) ব্যবহার করুন";
    var frame=document.createElement("iframe"); frame.src=url; frame.className="qx-lib-pdf-frame"; frame.setAttribute("title", meta.name); frame.style.width="100%"; frame.style.height="calc(100vh - 240px)"; frame.style.border="0"; frame.onload=function(){ updateProgress(meta.id, 100, {}); };
    var noteList=document.createElement("div"); noteList.className="qx-lib-note-list";
    function renderNoteListPdf(){ noteList.innerHTML=""; var notes=noteMap()[meta.id]||[]; if(notes.length){ var h=document.createElement("div"); h.className="qx-lib-sec-title"; h.textContent="নোট ("+notes.length+")"; noteList.appendChild(h); notes.slice().reverse().forEach(function(nt){ var card=document.createElement("div"); card.className="qx-lib-note-card"; var tx=document.createElement("div"); tx.className="qx-lib-note-text"; tx.textContent=nt.text; card.appendChild(tx); var metaRow=document.createElement("div"); metaRow.className="qx-lib-note-meta"; var date=document.createElement("small"); date.textContent=new Date(nt.at).toLocaleString(); metaRow.appendChild(date); var del=document.createElement("button"); del.className="qx-lib-note-del"; del.textContent="মুছুন"; del.onclick=function(){ delNote(meta.id, nt.id); renderNoteListPdf(); }; metaRow.appendChild(del); card.appendChild(metaRow); noteList.appendChild(card); }); } }
    wrap.appendChild(toolbar); wrap.appendChild(hint); wrap.appendChild(frame); wrap.appendChild(noteList); appEl.innerHTML=""; appEl.appendChild(wrap); renderNoteListPdf();
    var obs=new MutationObserver(function(){ if(!wrap.isConnected){ URL.revokeObjectURL(url); obs.disconnect(); } }); obs.observe(document.body, {childList:true, subtree:true});
  }

  async function openEpubReader(meta, file){
    var appEl=ensureApp(); if(!appEl) return; setReaderBack(meta); showOther(meta.name);
    var wrap=document.createElement("div"); wrap.className="qx-lib-reader qx-lib-epub";
    var toolbar=document.createElement("div"); toolbar.className="qx-lib-toolbar";
    var title=document.createElement("div"); title.className="qx-lib-toolbar-title"; title.textContent=meta.name+" · লোড হচ্ছে…";
    var actions=document.createElement("div"); actions.className="qx-lib-toolbar-actions";
    var searchToggle=document.createElement("button"); searchToggle.className="qx-lib-tbtn"; searchToggle.innerHTML="{{search}}"; searchToggle.title="খুঁজুন";
    var prevBtn=document.createElement("button"); prevBtn.className="qx-lib-tbtn"; prevBtn.innerHTML="{{chevron_left}}"; prevBtn.setAttribute("aria-label","আগের পাতা");
    var nextBtn=document.createElement("button"); nextBtn.className="qx-lib-tbtn"; nextBtn.innerHTML="{{chevron_right}}"; nextBtn.setAttribute("aria-label","পরের পাতা");
    var bmBtn=document.createElement("button"); bmBtn.type="button"; bmBtn.className="qx-lib-tbtn"; bmBtn.innerHTML="{{bookmark}}"; bmBtn.setAttribute("aria-label","বুকমার্ক");
    var tocBtn=document.createElement("button"); tocBtn.className="qx-lib-tbtn"; tocBtn.innerHTML="{{list_alt}}"; tocBtn.setAttribute("aria-label","সূচিপত্র");
    var noteBtn=document.createElement("button"); noteBtn.className="qx-lib-tbtn"; noteBtn.innerHTML="{{edit_note}}"; noteBtn.setAttribute("aria-label","নোট");
    actions.appendChild(searchToggle); actions.appendChild(prevBtn); actions.appendChild(nextBtn); actions.appendChild(tocBtn); actions.appendChild(bmBtn); actions.appendChild(noteBtn);
    if(meta.temp) actions.appendChild(keepButton(meta, "qx-lib-tbtn"));
    toolbar.appendChild(title); toolbar.appendChild(actions);
    var searchWrap=document.createElement("div"); searchWrap.className="qx-lib-epub-search-wrap"; searchWrap.style.display="none";
    var searchBar, epubSearchResults;
    var content=document.createElement("div"); content.className="qx-lib-content qx-lib-epub-content";
    var progress=document.createElement("div"); progress.className="qx-lib-progress"; var bar=document.createElement("div"); bar.className="qx-lib-progress-bar"; progress.appendChild(bar);
    var noteList=document.createElement("div"); noteList.className="qx-lib-note-list";
    function renderNoteListEpub(chIdx){ noteList.innerHTML=""; var allNotes=noteMap()[meta.id]||[]; if(allNotes.length){ var h=document.createElement("div"); h.className="qx-lib-sec-title"; h.textContent="নোট ("+allNotes.length+")"; noteList.appendChild(h); allNotes.slice().reverse().forEach(function(nt){ var card=document.createElement("div"); card.className="qx-lib-note-card"+(nt.chapterIndex===chIdx?" current":""); if(nt.snippet){ var sn=document.createElement("div"); sn.className="qx-lib-note-snippet"; sn.textContent='"'+nt.snippet+'"'; card.appendChild(sn); } var tx=document.createElement("div"); tx.className="qx-lib-note-text"; tx.textContent=nt.text; card.appendChild(tx); var metaRow=document.createElement("div"); metaRow.className="qx-lib-note-meta"; var date=document.createElement("small"); date.textContent="অধ্যায় "+(nt.chapterIndex!=null?nt.chapterIndex+1:"?")+" · "+new Date(nt.at).toLocaleString(); metaRow.appendChild(date); var go=document.createElement("button"); go.className="qx-lib-note-go"; go.textContent="যান"; go.onclick=function(){ if(nt.chapterIndex!=null) renderChapter(nt.chapterIndex); setTimeout(function(){ content.scrollTop=nt.pos; }, 200); }; var del=document.createElement("button"); del.className="qx-lib-note-del"; del.textContent="মুছুন"; del.onclick=function(){ delNote(meta.id, nt.id); renderNoteListEpub(chIdx); }; metaRow.appendChild(go); metaRow.appendChild(del); card.appendChild(metaRow); noteList.appendChild(card); }); } }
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
        if(matches.length){ var grp=document.createElement("div"); grp.className="qx-lib-epub-search-group"; var ghead=document.createElement("div"); ghead.className="qx-lib-epub-search-ghead"; ghead.textContent="অধ্যায় "+(idx+1)+" · "+matches.length+" টি"; grp.appendChild(ghead); matches.forEach(function(mm){ var row=document.createElement("button"); row.className="qx-lib-epub-search-item"; appendSearchSnippet(row, mm.snippet, qq); row.onclick=function(){ renderChapter(idx); setTimeout(function(){ doEpubHighlight(q); }, 250); }; grp.appendChild(row); }); epubSearchResults.appendChild(grp); }
      });
      if(!total){ epubSearchResults.innerHTML="<div style='padding:12px;color:var(--qx-meta-color);font-size:13px'>কোনো ফলাফল পাওয়া যায়নি</div>"; }
    }
    function renderChapter(idx){
      if(!bookRef) return; if(idx<0) idx=0; if(idx>=bookRef.chapters.length) idx=bookRef.chapters.length-1; chIndex=idx;
      var ch=bookRef.chapters[idx]; content.replaceChildren(sanitizeEpubHtml(ch.html)); content.scrollTop=0; requestAnimationFrame(function(){ window.qxPaginate(content); });
      var pct=Math.round(((idx+1)/bookRef.chapters.length)*100); bar.style.width=pct+"%"; savePosition(meta, pct, {chapterIndex:idx});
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
      else if(typeof meta.chapterIndex==="number") chIndex=meta.chapterIndex;
      prevBtn.onclick=function(){ renderChapter(chIndex-1); }; nextBtn.onclick=function(){ renderChapter(chIndex+1); };
      tocBtn.onclick=function(){ var toc=document.createElement("div"); toc.className="qx-lib-toc"; book.chapters.forEach(function(ch, i){ var b=document.createElement("button"); b.className="qx-lib-toc-item"; b.textContent="অধ্যায় "+(i+1); b.onclick=function(){ renderChapter(i); toc.remove(); }; toc.appendChild(b); }); var close=document.createElement("button"); close.className="qx-lib-toc-close"; close.textContent="বন্ধ"; close.onclick=function(){ toc.remove(); }; toc.appendChild(close); wrap.appendChild(toc); };
      bmBtn.onclick=function(){
        var marks=(bmMap()[meta.id]||[]).slice().sort(function(a,b){return a.pos-b.pos;});
        var items=[{icon:"bookmark_add", label:"এই অধ্যায় বুকমার্ক করুন", run:function(){ askKept(meta).then(function(ok){
          if(!ok) return;
          var m=bmMap(); var own=m[meta.id]||(m[meta.id]=[]);
          if(!own.some(function(x){return x.pos===chIndex;})){ own.push({id:uid(), pos:chIndex, label:"অধ্যায় "+(chIndex+1), at:Date.now()}); bmSave(m); }
          toast('বুকমার্ক রাখা হয়েছে');
        }); }}].concat(marks.map(function(mk){ return {icon:"bookmark", label:mk.label, run:function(){ renderChapter(mk.pos); }}; }));
        libSheet("বুকমার্ক", items);
      };
      noteBtn.onclick=function(){ var snippet=getSelectedSnippet(); askKept(meta).then(function(ok){ if(!ok) return; promptNote("", function(val){ if(!val) return; addNote(meta.id, content.scrollTop, val, snippet, chIndex); if(typeof showToast==="function") showToast("নোট সংরক্ষিত"); renderNoteListEpub(chIndex); }); }); };
      renderChapter(chIndex);
      content.addEventListener("scroll", function(){ savePosition(meta, Math.round(((chIndex+1)/book.chapters.length)*100), {scrollTop:content.scrollTop, chapterIndex:chIndex}); });
    }catch(e){ console.error(e); title.textContent="EPUB পড়া যায়নি"; var errorBox=document.createElement("div"); errorBox.style.cssText="padding:16px;color:var(--qx-meta-color)"; errorBox.textContent="EPUB পড়া যায়নি: "+(e && e.message ? e.message : String(e)); content.replaceChildren(errorBox); }
  }

  function openAudioReader(meta, blob){
    var appEl=ensureApp(); if(!appEl) return; setReaderBack(meta); showOther(meta.name);
    var wrap=document.createElement("div"); wrap.className="qx-lib-reader qx-lib-audio";
    var toolbar=document.createElement("div"); toolbar.className="qx-lib-toolbar"; var title=document.createElement("div"); title.className="qx-lib-toolbar-title"; title.textContent=meta.name; wrap.appendChild(toolbar);
    var playerBox=document.createElement("div"); playerBox.className="qx-lib-audio-box"; var audio=document.createElement("audio"); audio.controls=true; audio.style.width="100%"; var url=URL.createObjectURL(blob); audio.src=url; var info=document.createElement("div"); info.className="qx-lib-audio-info"; info.textContent=fmtSize(meta.size)+" · "+kindLabel(meta.kind); playerBox.appendChild(audio); playerBox.appendChild(info);
    var noteList=document.createElement("div"); noteList.className="qx-lib-note-list"; var noteBtn=document.createElement("button"); noteBtn.className="qx-btn"; noteBtn.textContent="নোট যোগ করুন"; noteBtn.style.marginTop="12px"; noteBtn.onclick=function(){ askKept(meta).then(function(ok){ if(!ok) return; promptNote("", function(val){ if(!val) return; addNote(meta.id, Math.floor(audio.currentTime), val, Math.floor(audio.currentTime)+"s"); renderNoteListAudio(); }); }); };
    function renderNoteListAudio(){ noteList.innerHTML=""; var notes=noteMap()[meta.id]||[]; if(notes.length){ var h=document.createElement("div"); h.className="qx-lib-sec-title"; h.textContent="নোট ("+notes.length+")"; noteList.appendChild(h); notes.slice().reverse().forEach(function(nt){ var card=document.createElement("div"); card.className="qx-lib-note-card"; var tx=document.createElement("div"); tx.className="qx-lib-note-text"; tx.textContent=nt.text; card.appendChild(tx); var metaRow=document.createElement("div"); metaRow.className="qx-lib-note-meta"; var date=document.createElement("small"); date.textContent=new Date(nt.at).toLocaleString(); metaRow.appendChild(date); var go=document.createElement("button"); go.className="qx-lib-note-go"; go.textContent=nt.snippet+" এ যান"; go.onclick=function(){ audio.currentTime=nt.pos; audio.play(); }; var del=document.createElement("button"); del.className="qx-lib-note-del"; del.textContent="মুছুন"; del.onclick=function(){ delNote(meta.id, nt.id); renderNoteListAudio(); }; metaRow.appendChild(go); metaRow.appendChild(del); card.appendChild(metaRow); noteList.appendChild(card); }); } }
    wrap.appendChild(playerBox); if(meta.temp) wrap.appendChild(keepButton(meta, "qx-btn")); wrap.appendChild(noteBtn); wrap.appendChild(noteList); appEl.innerHTML=""; appEl.appendChild(wrap); renderNoteListAudio(); var lastSave=0;
    function saveTime(){ if(audio.duration) savePosition(meta, Math.round(audio.currentTime/audio.duration*100), {time:audio.currentTime}); }
    audio.addEventListener("loadedmetadata", function(){ if(meta.time>0 && meta.time<audio.duration-5) audio.currentTime=meta.time; });
    audio.addEventListener("timeupdate", function(){ if(Date.now()-lastSave>5000){ lastSave=Date.now(); saveTime(); } });
    audio.addEventListener("pause", saveTime); var obs=new MutationObserver(function(){ if(!wrap.isConnected){ audio.pause(); URL.revokeObjectURL(url); obs.disconnect(); } }); obs.observe(document.body, {childList:true, subtree:true});
  }

  /* EPUB and audio: read or listen first. meta.temp is set until the file is kept. */
  function openUnsaved(file, kind, external){
    var found=libList().find(function(x){return x.name===file.name && x.size===file.size;});
    if(found){ window.qxOpenLibraryFile(found.id, external); return; }
    var ad=readerAdapter(file, kind);
    var meta=Object.assign({}, ad.restore(), {id:'tmp-'+uid(), name:file.name||'ফাইল', size:file.size||0, kind:kind, temp:ad, external:external});
    if(kind==='audio') openAudioReader(meta, file); else openEpubReader(meta, file);
  }
  function ensureKept(meta){
    if(!meta.temp) return true;
    if(!meta.temp.keep()) return false;
    var m=libList().find(function(x){return x.name===meta.name && x.size===meta.size;});
    if(!m) return false;
    meta.id=m.id; meta.temp=null;
    var btn=document.querySelector('#app .qx-lib-keep'); if(btn) btn.remove();
    return true;
  }
  function savePosition(meta, pct, extra){
    if(meta.temp) meta.temp.saveProgress(pct, extra); else updateProgress(meta.id, pct, extra);
  }
  function askKept(meta){
    if(!meta.temp) return Promise.resolve(true);
    return window.qxConfirmAsync('নোট রাখতে ফাইলটি লাইব্রেরিতে রাখতে হবে। রাখবেন?', {okLabel:'রাখুন'}).then(function(ok){ return ok && ensureKept(meta); });
  }
  function keepButton(meta, cls){
    var b=document.createElement('button'); b.type='button'; b.className=cls+' qx-lib-keep';
    b.textContent='রাখুন'; b.title='লাইব্রেরিতে রাখুন'; b.onclick=function(){ ensureKept(meta); };
    return b;
  }
  // Back from a file opened through "Open with" returns to the file manager.
  function setReaderBack(meta){
    beginReaderBack(meta);
    qxNav.subBack=function(){
      window.renderLibrary();
      if(meta.external && typeof window.qxLeaveToFileManager==='function') window.qxLeaveToFileManager();
      return true;
    };
  }

  // Open an externally supplied EPUB directly without silently importing it into Library storage.
  window.qxOpenEpubFile = function(file){
    if(!file) return false;
    openUnsaved(file, "epub", true);
    return true;
  };

  window.qxOpenLibraryFile = function(id, external, start){
    function afterOpen(){ if(start && start.button) pressReaderButton(start.button, 30); }
    var list=libList(); var meta=list.find(function(x){return x.id===id;}); if(!meta){ if(typeof showToast==="function") showToast("ফাইল পাওয়া যায়নি"); return; }
    meta.external=!!external;
    idbGet(id).then(function(blob){
      if(!blob){ if(typeof showToast==="function") showToast("ফাইল ডেটা পাওয়া যায়নি, আবার যোগ করুন"); return; }
      beginReaderBack(meta);
      var kind=meta.kind||detectKind({name:meta.name, type:""});
      function openBasicReader(){
        if(kind==="pdf") openPdfReader(meta, blob); else if(kind==="audio") openAudioReader(meta, blob); else if(kind==="epub") openEpubReader(meta, blob).then(afterOpen); else { blob.text().then(function(txt){ openTxtReader(meta, txt, kind==="md"); }); }
      }
      if((kind==="pdf"||kind==="md"||kind==="txt") && typeof window.qxLoadDocs==="function"){
        var docFile=new File([blob], meta.name||"document", {type: blob.type||""});
        var adapter=makeDocAdapter(meta);
        if(start && start.page) adapter.restore=function(){ return {scrollTop:0, page:start.page}; };
        window.qxLoadDocs().then(function(doc){ return doc.open({file:docFile, handle:null, kind:kind, library:adapter}).then(afterOpen); }).catch(function(err){ console.warn("doqx.js unavailable, using the basic Library reader:", err); openBasicReader(); });
      } else { openBasicReader(); }
    });
  };

  function showCollectionModal(fileId){
    window.qxSheet("ফোল্ডারে যোগ করুন", function(box, close){
      var listEl=document.createElement("div"); listEl.className="qx-lib-col-modal-list";
      function draw(){
        listEl.textContent="";
        var cols=colList();
        if(!cols.length){ var empty=document.createElement("p"); empty.className="qx-lib-sheet-text"; empty.textContent="এখনো কোনো ফোল্ডার নেই। নিচে নতুন তৈরি করুন।"; listEl.appendChild(empty); return; }
        cols.forEach(function(col){
          var row=document.createElement("label"); row.className="qx-lib-menu-row";
          var cb=document.createElement("input"); cb.type="checkbox"; cb.checked=col.fileIds.indexOf(fileId)>=0;
          cb.onchange=function(){ toggleInCollection(col.id, fileId); toast(cb.checked?"ফোল্ডারে যোগ হয়েছে":"ফোল্ডার থেকে সরানো হয়েছে"); draw(); };
          var name=document.createElement("span"); name.textContent=col.name+" ("+col.fileIds.length+")";
          row.appendChild(cb); row.appendChild(name); listEl.appendChild(row);
        });
      }
      draw(); box.appendChild(listEl);
      var newRow=document.createElement("div"); newRow.className="qx-lib-col-modal-new";
      var input=document.createElement("input"); input.type="text"; input.className="qx-input"; input.placeholder="নতুন ফোল্ডারের নাম"; input.setAttribute("aria-label","নতুন ফোল্ডারের নাম");
      var add=document.createElement("button"); add.type="button"; add.className="qx-btn"; add.textContent="তৈরি";
      add.onclick=function(){ var col=createCollection(input.value); if(!col){ input.focus(); return; } addToCollection(col.id, fileId); input.value=""; draw(); };
      input.onkeydown=function(e){ if(e.key==="Enter") add.onclick(); };
      newRow.appendChild(input); newRow.appendChild(add); box.appendChild(newRow);
      var done=document.createElement("button"); done.type="button"; done.className="qx-btn qx-lib-col-modal-done"; done.textContent="সম্পন্ন";
      done.onclick=function(){ close(); window.renderLibrary(); };
      box.appendChild(done);
    });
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
    var list=libList().filter(function(item){return item.kind!=="audio";}); var notes=noteMap(); var bms=bmMap(); var cols=colList();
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
    beginReaderBack({name:"stats"},"stats");
    showOther("লাইব্রেরি পরিসংখ্যান"); qxNav.subBack=libStepBack;
    var s=computeStats();
    var list=libList(); var cols=colList(); var notes=noteMap();
    var wrap=document.createElement("div"); wrap.className="qx-lib-page";
    var head=document.createElement("div"); head.className="qx-lib-page-head";
    var hTitle=document.createElement("h2"); hTitle.className="qx-lib-page-title"; hTitle.textContent="কিউবুক পরিসংখ্যান";
    var back=document.createElement("button"); back.className="qx-btn"; back.textContent="← কিউবুক"; back.onclick=function(){ if(window.qxHandleBackAction) window.qxHandleBackAction(); else window.renderLibrary(); };
    head.appendChild(hTitle); head.appendChild(back); wrap.appendChild(head);

    var statsGrid=document.createElement("div"); statsGrid.className="qx-lib-stats-grid";
    var mkStat=function(icon, label, value, sub){
      var card=document.createElement("div"); card.className="qx-lib-stat-card";
      card.innerHTML="<span class='ms'>"+icon+"</span><div><b>"+qxEscapeHtml(String(value))+"</b><small>"+qxEscapeHtml(String(label))+"</small>"+(sub?"<small class='qx-lib-stat-sub'>"+qxEscapeHtml(String(sub))+"</small>":"")+"</div>";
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
        row.innerHTML="<b>"+qxEscapeHtml(String(col.name))+"</b><span>"+col.fileIds.length+" টি বই</span>";
        row.onclick=function(){ window.renderLibrary(); setTimeout(function(){ var chip=document.querySelector('.qx-lib-chip'); },100); };
        colListEl.appendChild(row);
      });
      wrap.appendChild(colListEl);
    }

    appEl.innerHTML=""; appEl.appendChild(wrap);
  };

  var libSort='recent';
  var LIB_SORTS=[['recent','সাম্প্রতিক পড়া'],['added','নতুন যোগ করা'],['name','নাম অনুযায়ী']];
  function sortFiles(a,b){
    if(libSort==='name') return a.name.localeCompare(b.name,'bn');
    var key=libSort==='added'?'addedAt':'lastReadAt';
    return (b[key]||0)-(a[key]||0);
  }
  function libSheet(title, items, note, icon){
    window.qxSheet(title, function(box, close){
      var list=document.createElement('div'); list.className='qx-lib-menu';
      items.forEach(function(it){
        var b=document.createElement('button'); b.type='button'; b.className='qx-lib-menu-row'+(it.on?' on':'')+(it.danger?' danger':'');
        if(it.icon){ var ic=document.createElement('span'); ic.className='ms'; ic.setAttribute('aria-hidden','true'); ic.textContent=it.icon; b.appendChild(ic); }
        var label=document.createElement('span'); label.textContent=it.label; b.appendChild(label);
        if(it.on){ var tick=document.createElement('span'); tick.className='ms qx-lib-menu-tick'; tick.setAttribute('aria-label','বাছাই করা'); tick.textContent='check'; b.appendChild(tick); }
        b.onclick=function(){ close(); it.run(); };
        list.appendChild(b);
      });
      box.appendChild(list);
    }, {sub:note, icon:icon});
  }
  // Text input and delete confirmation in the same bottom sheet design.
  function sheetActions(close, okLabel, cls, run){
    var row=document.createElement('div'); row.className='sheet-actions';
    var no=document.createElement('button'); no.type='button'; no.className='qx-btn ghost'; no.textContent='বাতিল'; no.onclick=close;
    var yes=document.createElement('button'); yes.type='button'; yes.className='qx-btn'+cls; yes.textContent=okLabel; yes.onclick=run;
    row.appendChild(no); row.appendChild(yes); return row;
  }
  function askText(title, label, value, okLabel, ok, mode){
    window.qxSheet(title, function(box, close){
      var field=document.createElement('label'); field.className='qx-lib-field';
      var caption=document.createElement('small'); caption.textContent=label;
      var input=document.createElement('input'); input.type='text'; input.className='qx-input'; input.value=value||''; if(mode) input.inputMode=mode;
      field.appendChild(caption); field.appendChild(input); box.appendChild(field);
      function submit(){ var v=input.value.trim(); if(!v){ input.focus(); return; } close(); ok(v); }
      input.onkeydown=function(e){ if(e.key==='Enter') submit(); };
      box.appendChild(sheetActions(close, okLabel, '', submit));
      setTimeout(function(){ input.focus(); input.select(); }, 60);
    });
  }
  function askDelete(title, text, ok){
    window.qxSheet(title, function(box, close){
      var p=document.createElement('p'); p.className='qx-lib-sheet-text'; p.textContent=text; box.appendChild(p);
      box.appendChild(sheetActions(close, 'মুছুন', ' danger', function(){ close(); ok(); }));
    });
  }
  function toast(msg){ if(typeof showToast==='function') showToast(msg); }
  function fileDate(at){ return at ? new Date(at).toLocaleDateString('en-GB') : "—"; }
  function withBlob(meta, run){
    idbGet(meta.id).then(function(blob){ if(!blob){ toast('ফাইল ডেটা পাওয়া যায়নি, আবার যোগ করুন'); return; } return run(blob); })
      .catch(function(){ toast('কাজটি করা গেল না'); });
  }
  function renameFile(meta){
    var ext=(/\.[^.]+$/.exec(meta.name)||[""])[0];
    askText("নাম বদলান", "ফাইলের নাম", meta.name.slice(0, meta.name.length-ext.length), "সেভ", function(val){
      var base=String(val||"").trim().replace(/[\\\/:*?"<>|]/g,"-");
      if(!base) return;
      if(ext && base.slice(-ext.length).toLowerCase()===ext.toLowerCase()) base=base.slice(0,-ext.length);
      var list=libList(); var f=list.find(function(x){return x.id===meta.id;});
      if(f){ f.name=base+ext; libSave(list); window.renderLibrary(); }
    });
  }
  function shareLibraryFile(meta){
    withBlob(meta, function(blob){
      return window.qxLoadDocs().then(function(doc){ doc.share(new File([blob], meta.name, {type:blob.type||""})); });
    });
  }
  function copyFileText(meta){
    withBlob(meta, function(blob){
      return blob.text().then(function(text){ return navigator.clipboard.writeText(text); }).then(function(){ toast('কপি হয়েছে'); });
    });
  }
  function fileInfo(meta){
    window.qxSheet("তথ্য", function(box){
      var list=document.createElement('dl'); list.className='qx-lib-info';
      [["নাম",meta.name],["ধরন",kindLabel(meta.kind)],["আকার",fmtSize(meta.size)],["যোগ করা",fileDate(meta.addedAt)],["শেষ পড়া",fileDate(meta.lastReadAt)]].forEach(function(row){
        var dt=document.createElement('dt'); dt.textContent=row[0]; var dd=document.createElement('dd'); dd.textContent=row[1];
        list.appendChild(dt); list.appendChild(dd);
      });
      box.appendChild(list);
    });
  }
  function askPage(meta){
    askText("পৃষ্ঠায় যান", "পৃষ্ঠা নম্বর", "", "যান", function(val){
      var page=parseInt(String(val||"").replace(/[০-৯]/g,function(d){ return "০১২৩৪৫৬৭৮৯".indexOf(d); }),10);
      if(page>0) window.qxOpenLibraryFile(meta.id, false, {page:page});
    }, "numeric");
  }
  // The menu changes with the file type.
  function fileMenu(meta){
    function open(label){ return function(){ window.qxOpenLibraryFile(meta.id, false, {button:label}); }; }
    var items=[
      {icon:"edit", label:"নাম বদলান", run:function(){ renameFile(meta); }},
      {icon:"create_new_folder", label:"ফোল্ডারে যোগ", run:function(){ showCollectionModal(meta.id); }},
      {icon:"share", label:"শেয়ার করুন", run:function(){ shareLibraryFile(meta); }},
      {icon:"info", label:"তথ্য", run:function(){ fileInfo(meta); }}
    ];
    if(meta.kind==="txt"||meta.kind==="md") items.push(
      {icon:"edit_note", label:"নোট ও হাইলাইট", run:open("নোট")},
      {icon:"content_copy", label:"কপি করুন", run:function(){ copyFileText(meta); }});
    if(meta.kind==="pdf") items.push(
      {icon:"bookmark", label:"বুকমার্ক", run:open("বুকমার্ক")},
      {icon:"search", label:"পৃষ্ঠা নম্বর ধরে যান", run:function(){ askPage(meta); }});
    if(meta.kind==="epub") items.push(
      {icon:"list_alt", label:"অধ্যায় সূচি", run:open("সূচিপত্র")},
      {icon:"bookmark", label:"বুকমার্ক", run:open("বুকমার্ক")});
    items.push({icon:"delete", label:"মুছুন", danger:true, run:function(){ removeFile(meta); }});
    libSheet(meta.name, items, kindLabel(meta.kind)+" · "+fmtSize(meta.size), kindIcon(meta.kind));
  }
  // Presses a reader button once the reader has drawn it.
  function pressReaderButton(label, tries){
    var btn=document.querySelector('.qx-doc [data-label="'+label+'"], #app .qx-lib-toolbar [aria-label="'+label+'"]');
    if(btn){ btn.click(); return; }
    if(tries>0) setTimeout(function(){ pressReaderButton(label, tries-1); }, 150);
  }
  function removeFile(meta){
    askDelete("ফাইলটি মুছবেন?", meta.name+" এই ডিভাইসের লাইব্রেরি থেকে মুছে যাবে।", function(){
    libSave(libList().filter(function(x){return x.id!==meta.id;}));
    var cl=colList(); cl.forEach(function(c){ c.fileIds=c.fileIds.filter(function(fid){return fid!==meta.id;}); }); colSave(cl);
    idbDel(meta.id).then(function(){ window.renderLibrary(); });
    });
  }
  function progressBar(pct){
    var prog=document.createElement('div'); prog.className='qx-lib-card-prog';
    var bar=document.createElement('span'); bar.style.width=(pct||0)+'%'; prog.appendChild(bar);
    return prog;
  }

  // Every file opens straight away; "রাখুন" in the reader stores it.
  function openPicked(f){
    if(detectKind(f)==="audio"){if(typeof showToast==="function")showToast("কিউবুকে অডিও ফাইল রাখা যায় না");return;}
    if(!/\.(pdf|txt|md|markdown|epub)$/i.test(f.name||"") && !/pdf|epub|markdown|text\/plain/.test(f.type||"")){if(typeof showToast==="function")showToast("শুধু PDF, EPUB, TXT ও MD ফাইল যোগ করা যায়");return;}
    addFile(f).then(function(meta){ if(!meta) return; window.renderLibrary(); window.qxOpenLibraryFile(meta.id); });
  }

  window.renderLibrary = function(){
    var appEl=ensureApp(); if(!appEl) return;
    window.qxLibraryViewState=null;
    window.qxLibraryEphemeralOpen=false;
    qxNav.subBack=null;
    showOther("কিউবুক");
    var list=libList().filter(function(item){return item.kind!=="audio";});
    var cols=colList();
    var wrap=document.createElement("div"); wrap.className="qx-lib-page";
    var head=document.createElement("div"); head.className="qx-lib-page-head";
    var hTitle=document.createElement("h2"); hTitle.textContent="কিউবুক"; hTitle.className="qx-lib-page-title";
    var headActions=document.createElement("div"); headActions.className="qx-lib-page-actions";
    var statBtn=document.createElement("button"); statBtn.className="qx-btn qx-lib-col-create"; statBtn.innerHTML="{{q_stats}} পরিসংখ্যান"; statBtn.type="button"; statBtn.onclick=function(){ window.qxLibraryShowStats(); };
    var importBtn=document.createElement("button"); importBtn.className="qx-btn qx-lib-import"; importBtn.innerHTML="{{upload}} ফাইল যোগ"; importBtn.type="button";
    importBtn.onclick=function(){ var input=document.createElement("input"); input.type="file"; input.accept=".pdf,.txt,.md,.markdown,.epub"; input.onchange=function(){ var f=input.files[0]; if(f) openPicked(f); }; input.click(); };
    var newColBtn=document.createElement("button"); newColBtn.className="qx-btn qx-lib-col-create"; newColBtn.innerHTML="{{create_new_folder}} ফোল্ডার"; newColBtn.type="button"; newColBtn.onclick=function(){ promptCollection(function(name){ createCollection(name); window.renderLibrary(); }); };
    statBtn.classList.add("qx-lib-stats-btn");
    headActions.appendChild(importBtn); headActions.appendChild(newColBtn); headActions.appendChild(statBtn);
    var intro=document.createElement("div");
    var note=document.createElement("small"); note.className="qx-lib-note"; note.textContent="ফাইল শুধু আপনার ডিভাইসে থাকে";
    intro.appendChild(hTitle); intro.appendChild(note);
    head.appendChild(intro); head.appendChild(headActions);
    wrap.appendChild(head);

    var s=computeStats();

    if(list.length){
      var last=list.slice().sort(function(a,b){return (b.lastReadAt||0)-(a.lastReadAt||0);})[0];
      if(last && last.lastReadAt){
        var cont=document.createElement("div"); cont.className="qx-lib-continue";
        var notesCount=(noteMap()[last.id]||[]).length;
        var cover=document.createElement("span"); cover.className="qx-lib-continue-cover ms kind-"+last.kind; cover.textContent=kindIcon(last.kind);
        var body=document.createElement("div"); body.className="qx-lib-continue-card";
        var label=document.createElement("small"); label.textContent="পড়া চালিয়ে যান";
        var title=document.createElement("b"); title.textContent=last.name;
        var sub=document.createElement("small"); sub.textContent=fileMeta(last, notesCount);
        body.appendChild(label); body.appendChild(title); body.appendChild(sub); body.appendChild(progressBar(last.progress));
        var readLabel=document.createElement("span"); readLabel.className="qx-lib-continue-btn"; readLabel.textContent="পড়ুন"; readLabel.setAttribute("aria-hidden","true");
        cont.setAttribute("role","button"); cont.setAttribute("tabindex","0");
        cont.setAttribute("aria-label","পড়া চালিয়ে যান: "+last.name);
        cont.appendChild(cover); cont.appendChild(body); cont.appendChild(readLabel);
        cont.onclick=function(){ window.qxOpenLibraryFile(last.id); };
        cont.onkeydown=function(e){
          if(e.key==="Enter" || e.key===" "){ e.preventDefault(); window.qxOpenLibraryFile(last.id); }
        };
        wrap.appendChild(cont);
      }
    }

    var searchBox=document.createElement("div"); searchBox.className="qx-search";
    var searchIc=document.createElement("span"); searchIc.className="qx-search-ic"; searchIc.textContent="{{search}}";
    var searchInput=document.createElement("input"); searchInput.type="search"; searchInput.placeholder="লাইব্রেরিতে খুঁজুন…";
    searchBox.appendChild(searchIc); searchBox.appendChild(searchInput);
    var sortBtn=document.createElement("button"); sortBtn.type="button"; sortBtn.className="qx-lib-sort"; sortBtn.innerHTML="{{sort}}"; sortBtn.title="সাজান"; sortBtn.setAttribute("aria-label","সাজান");
    sortBtn.onclick=function(){ libSheet("সাজান", LIB_SORTS.map(function(o){ return {label:o[1], on:libSort===o[0], run:function(){ libSort=o[0]; draw(searchInput.value); }}; })); };
    var tools=document.createElement("div"); tools.className="qx-lib-tools";
    tools.appendChild(searchBox); tools.appendChild(sortBtn);
    wrap.appendChild(tools);

    var deepResults=document.createElement("div"); deepResults.className="qx-lib-deep-results"; deepResults.style.display="none";
    wrap.appendChild(deepResults);

    var chipWrap=document.createElement("div"); chipWrap.className="qx-lib-chips";
    var activeFilter={type:"all", value:null};
    function isActive(t, v){ return activeFilter.type===t && activeFilter.value===v; }
    function renderChips(){
      chipWrap.innerHTML="";
      var mkChip=function(label, type, val, count, removable){
        var chip=document.createElement("button"); chip.className="qx-lib-chip"+(isActive(type,val)?" active":"");
        chip.innerHTML="<span>"+qxEscapeHtml(String(label))+(typeof count==="number"?" ("+count+")":"")+"</span>"+(removable?"<span class='qx-lib-chip-x'>×</span>":"");
        chip.onclick=function(e){
          if(removable && e.target.classList.contains("qx-lib-chip-x")){
            e.stopPropagation();
            if(type==="collection"){
              askDelete("ফোল্ডার মুছবেন?", label+" ফোল্ডার মুছে যাবে, ভেতরের ফাইল মুছবে না।", function(){ deleteCollection(val); activeFilter={type:"all", value:null}; renderChips(); draw(searchInput.value); });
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
      chipWrap.appendChild(mkChip("টেক্সট","kind","text", kinds.md+kinds.txt));
      chipWrap.appendChild(mkChip("PDF","kind","pdf",kinds.pdf));
      chipWrap.appendChild(mkChip("EPUB","kind","epub",kinds.epub));
      // Audio files remain in storage and backup, but are not part of Qubook.
      cols.forEach(function(col){ chipWrap.appendChild(mkChip(col.name, "collection", col.id, col.fileIds.length, true)); });
    }
    renderChips();
    tools.appendChild(chipWrap);

    wrap.addEventListener("dragover", function(e){ e.preventDefault(); wrap.classList.add("qx-lib-drag"); });
    wrap.addEventListener("dragleave", function(){ wrap.classList.remove("qx-lib-drag"); });
    wrap.addEventListener("drop", function(e){
      e.preventDefault(); wrap.classList.remove("qx-lib-drag");
      var files=e.dataTransfer&&e.dataTransfer.files;
      if(files&&files[0]) openPicked(files[0]);
    });

    var grid=document.createElement("div"); grid.className="qx-lib-grid";
    function draw(filter){
      grid.innerHTML="";
      var filtered=list.filter(function(it){
        if(filter && it.name.toLowerCase().indexOf(filter.toLowerCase())<0) return false;
        if(activeFilter.type==="kind"){ if(activeFilter.value==="text") return it.kind==="txt"||it.kind==="md"; return it.kind===activeFilter.value; }
        if(activeFilter.type==="collection"){ var col=colList().find(function(c){return c.id===activeFilter.value;}); return col? col.fileIds.indexOf(it.id)>=0 : false; }
        return true;
      }).sort(sortFiles);
      if(!filtered.length){
        var empty=document.createElement("div"); empty.className="qx-lib-empty";
        empty.innerHTML="<div style='font-size:48px;opacity:.4'>{{library_books}}</div><p>"+(activeFilter.type==="collection"?"এই ফোল্ডারে কোনো ফাইল নেই":activeFilter.type==="kind"?"এই ধরনের কোনো ফাইল নেই":"কিউবুকে এখনো কোনো বই বা লেখা রাখা হয়নি")+"</p><small>PDF, TXT, MD ও EPUB সমর্থিত। ফাইল শুধু আপনার ডিভাইসে থাকবে।</small>";
        grid.appendChild(empty); return;
      }
      filtered.forEach(function(meta){
        var notesCount=(noteMap()[meta.id]||[]).length;
        var colBadges=getCollectionsForFile(meta.id);
        var card=document.createElement("div"); card.className="qx-lib-card";
        var ic=document.createElement("span"); ic.className="qx-lib-card-ic ms kind-"+meta.kind; ic.textContent=kindIcon(meta.kind);
        var info=document.createElement("div"); info.className="qx-lib-card-info";
        var name=document.createElement("b"); name.textContent=meta.name; name.className="qx-lib-card-name";
        var sub=document.createElement("small"); sub.textContent=fileMeta(meta, notesCount);
        info.appendChild(name); info.appendChild(sub);
        if(colBadges.length){ var badgeWrap=document.createElement("div"); badgeWrap.className="qx-lib-card-badges"; colBadges.slice(0,3).forEach(function(cb){ var b=document.createElement("span"); b.className="qx-lib-badge"; b.textContent=cb.name; badgeWrap.appendChild(b); }); info.appendChild(badgeWrap); }
        info.appendChild(progressBar(meta.progress));
        var more=document.createElement("button"); more.type="button"; more.className="qx-lib-card-btn"; more.innerHTML="{{more_vert}}"; more.title="আরও"; more.setAttribute("aria-label",meta.name+" এর মেনু");
        more.onclick=function(e){ e.stopPropagation(); fileMenu(meta); };
        card.appendChild(ic); card.appendChild(info); card.appendChild(more);
        card.onclick=function(){ window.qxOpenLibraryFile(meta.id); };
        grid.appendChild(card);
      });
    }
    draw("");
    var deepSearchTimer=null;
    var deepRun=0;
    searchInput.addEventListener("input", function(){
      var q=searchInput.value.trim(), run=++deepRun;
      clearTimeout(deepSearchTimer);
      draw(q);
      if(q.length<2){ deepResults.style.display="none"; return; }
      deepResults.style.display="block";
      deepResults.innerHTML="<div style='padding:12px;color:var(--qx-meta-color)'>ভিতরে খোঁজা হচ্ছে…</div>";
      deepSearchTimer=setTimeout(function(){
        if(run!==deepRun) return;
        deepResults.innerHTML="";
        var count=0;
        searchInsideAllBooks(q, null, function(res){
          if(run!==deepRun) return;
          count++;
          var row=document.createElement("div"); row.className="qx-lib-deep-item";
          var esc=res.snippet.replace(/</g,'&lt;').replace(/>/g,'&gt;');
          var re=new RegExp('('+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi');
          esc=esc.replace(re, '<b>$1</b>');
          row.innerHTML="<div class='qx-lib-deep-file'><span class='ms'>"+kindIcon(res.kind)+"</span><b>"+qxEscapeHtml(res.fileName)+"</b>"+(res.chapter!=null?" · অধ্যায় "+(res.chapter+1):"")+"</div><div class='qx-lib-deep-snippet'>"+esc+"</div>";
          row.onclick=function(){ window.qxOpenLibraryFile(res.fileId); };
          deepResults.appendChild(row);
        }).then(function(all){ if(run===deepRun && !all.length){ deepResults.innerHTML="<div style='padding:12px;color:var(--qx-meta-color)'>ভিতরে কোনো ফলাফল নেই</div>"; } });
      }, 400);
    });
    wrap.appendChild(grid);
    // With only a few files, an add box fills the space below them.
    var addBox=null;
    if(list.length<4){
      addBox=document.createElement("button"); addBox.type="button"; addBox.className="qx-lib-addbox";
      addBox.innerHTML="{{upload}}<span>ফাইল যোগ করুন</span>";
      addBox.onclick=importBtn.onclick;
      wrap.appendChild(addBox);
    }
    var summary=document.createElement("small"); summary.className="qx-lib-summary";
    summary.textContent=s.total+" বই, "+s.finished+" শেষ, "+s.totalNotes+" নোট, গড় "+s.avgProg+"%";
    wrap.appendChild(summary);
    appEl.innerHTML=""; appEl.appendChild(wrap);
    if(addBox) requestAnimationFrame(function(){ fitAddBox(addBox, wrap); });
  };

  // Stretches the add box down to the footer without making the page scroll.
  function fitAddBox(box, page){
    var nav=document.getElementById("nav"), navTop=nav?nav.getBoundingClientRect().top:0;
    var bottom=window.innerHeight-(parseFloat(getComputedStyle(document.getElementById("app")).paddingBottom)||0);
    if(navTop>window.innerHeight/2) bottom=Math.min(bottom, navTop);
    var below=page.getBoundingClientRect().bottom-box.getBoundingClientRect().bottom;
    box.style.minHeight=Math.max(96, Math.floor(bottom-below-box.getBoundingClientRect().top))+"px";
    var over=document.documentElement.scrollHeight-window.innerHeight;
    if(over>0) box.style.minHeight=Math.max(96, parseFloat(box.style.minHeight)-over)+"px";
  }

  function hookLibrary(){
    if(typeof window.qxOpenDocFile!=="function"){ setTimeout(hookLibrary, 300); return; }
    var orig=window.qxOpenDocFile;
    window.qxOpenDocFile=function(file, handle){
      // Strict check: unsupported files must not be added to the Library
      var k=window.qxFileKind(file);
      if(["pdf","txt","md","epub","audio"].indexOf(k)>=0){
        if(k==="epub"||k==="audio"){ openUnsaved(file, k, !!(arguments[2] && arguments[2].external)); return Promise.resolve(true); }
        if(k==="pdf"||k==="md"||k==="txt"){ var restArgs=arguments; var self=this; return orig.call(self, file, restArgs[1], Object.assign({}, restArgs[2], {library: readerAdapter(file, k)})); }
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

