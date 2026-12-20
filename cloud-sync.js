/* [GOOGLE-CLOUD-CONFIG] start
 * Public OAuth client ID only. Never place a client secret in this file.
 * Set the Web application client ID from the Quranix Google Cloud project.
 * The Android Credential Manager plugin will use this same Web client ID.
 */
window.QX_GOOGLE_CONFIG = Object.freeze({
  webClientId: "796535739085-ll58o5ji3kaeo6nbiaku9qevvavf6i7k.apps.googleusercontent.com"
});
/* [GOOGLE-CLOUD-CONFIG] end */

/* Quranix Google Account / Drive sync.
 * Shared Drive appDataFolder format for web and native Android.
 * OAuth authentication and Drive authorization are deliberately separate.
 */
(function(){
  "use strict";
  const CFG = window.QX_GOOGLE_CONFIG || {};
  const CLIENT_ID = String(CFG.webClientId || "").trim();
  const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.appdata";
  const BACKUP_NAME = "quranix-cloud-backup-v1.json";
  const GOOGLE_SCRIPT = "https://accounts.google.com/gsi/client";
  let googleLoadPromise = null;
  let tokenClient = null;
  const PROFILE_KEY = "qx_cloud_profile_v1";
  let user = loadStoredUser();
  let driveToken = null;
  let busy = false;
  const AUTO_BACKUP_KEY = "qx_cloud_auto_backup_v1";
  let lastDataSignature = null;
  let autoBackupTimer = null;
  let autoBackupPending = false;

  function isNative(){
    try { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); }
    catch(e){ return false; }
  }
  function nativePlugin(){
    return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.QuranixGoogleAuth;
  }
  function toast(message){
    if(typeof window.showToast === "function") window.showToast(message);
    else console.info("[QX Cloud]", message);
  }
  // Profile cache: email, name and photo link only. Never tokens.
  function loadStoredUser(){
    try {
      const raw = JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
      if(!raw || typeof raw.email !== "string" || !raw.email.trim()) return null;
      return {
        email: raw.email.trim(),
        name: typeof raw.name === "string" ? raw.name : "",
        picture: typeof raw.picture === "string" && /^https:\/\//.test(raw.picture) ? raw.picture : ""
      };
    } catch(e){ return null; }
  }
  function persistUser(){
    try {
      if(user && user.email) localStorage.setItem(PROFILE_KEY, JSON.stringify({email:user.email,name:user.name||"",picture:user.picture||""}));
      else localStorage.removeItem(PROFILE_KEY);
    } catch(e){}
  }
  function emit(){
    persistUser();
    window.dispatchEvent(new CustomEvent("qxcloudchange", {detail:{user:user,busy:busy,configured:!!CLIENT_ID,native:isNative()}}));
  }
  function decodeJwtPayload(jwt){
    try {
      const part=String(jwt).split(".")[1];
      if(!part) return null;
      const base=part.replace(/-/g,"+").replace(/_/g,"/");
      const padded=base+"=".repeat((4-base.length%4)%4);
      return JSON.parse(decodeURIComponent(Array.prototype.map.call(atob(padded),c=>"%"+c.charCodeAt(0).toString(16).padStart(2,"0")).join("")));
    } catch(e){ return null; }
  }
  function loadGoogle(){
    if(window.google && window.google.accounts) return Promise.resolve();
    if(googleLoadPromise) return googleLoadPromise;
    googleLoadPromise=new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src=GOOGLE_SCRIPT;
      script.async=true;
      script.defer=true;
      script.onload=()=>{
        if(window.google && window.google.accounts) resolve();
        else { googleLoadPromise=null; reject(new Error("Google Identity Services unavailable")); }
      };
      script.onerror=()=>{
        googleLoadPromise=null;
        reject(new Error("Google sign-in library could not load"));
      };
      document.head.appendChild(script);
    });
    return googleLoadPromise;
  }
  function requireClient(){
    if(!CLIENT_ID) throw new Error("Google OAuth Client ID কনফিগার করা হয়নি।");
  }
  async function signIn(){
    requireClient();
    if(isNative()){
      const plugin=nativePlugin();
      if(!plugin || typeof plugin.signIn!=="function") throw new Error("Android Native Google Sign-in plugin এখনো যুক্ত হয়নি।");
      const result=await plugin.signIn();
      if(!result || typeof result.email!=="string" || !result.email.trim()) throw new Error("Google Sign-in থেকে account email যাচাই করা যায়নি। আবার চেষ্টা করুন।");
      const nextUser={email:result.email.trim(),name:result.displayName||result.name||"",picture:result.profilePictureUri||""};
      if(user && user.email && nextUser.email && user.email.toLowerCase()!==nextUser.email.toLowerCase()){
        driveToken=null;
        lastDataSignature=null;
        autoBackupPending=false;
      }
      user=nextUser;
      emit();
      return user;
    }
    await loadGoogle();
    return new Promise((resolve,reject)=>{
      try{
        const identityClient=window.google.accounts.oauth2.initTokenClient({
          client_id:CLIENT_ID,
          scope:"openid email profile",
          callback:async response=>{
            if(response.error){
              reject(new Error(response.error_description||response.error||"Google Sign-in ব্যর্থ হয়েছে।"));
              return;
            }
            try{
              const infoResponse=await fetch("https://www.googleapis.com/oauth2/v3/userinfo",{
                headers:{Authorization:"Bearer "+response.access_token}
              });
              if(!infoResponse.ok) throw new Error("Google account information পাওয়া যায়নি।");
              const info=await infoResponse.json();
              if(!info.sub || !info.email) throw new Error("Google account identity যাচাই করা যায়নি।");
              const nextUser={email:info.email,name:info.name||"",picture:info.picture||"",sub:info.sub};
              if(user && ((user.sub && nextUser.sub && user.sub!==nextUser.sub) ||
                (user.email && nextUser.email && user.email.toLowerCase()!==nextUser.email.toLowerCase()))){
                driveToken=null;
                lastDataSignature=null;
                autoBackupPending=false;
              }
              user=nextUser;
              emit();
              resolve(user);
            }catch(e){reject(e);}
          },
          error_callback:error=>{
            const type=error && error.type;
            if(type==="popup_failed_to_open") reject(new Error("Google Sign-in popup খোলা যায়নি। ব্রাউজারের popup permission পরীক্ষা করুন।"));
            else if(type==="popup_closed") reject(new Error("Google Sign-in popup বন্ধ করা হয়েছে।"));
            else reject(new Error("Google Sign-in popup চালু করা যায়নি। আবার চেষ্টা করুন।"));
          }
        });
        identityClient.requestAccessToken({prompt:"select_account"});
      }catch(e){reject(e);}
    });
  }
  async function getDriveToken(){
    requireClient();
    if(isNative()){
      const plugin=nativePlugin();
      if(!plugin || typeof plugin.authorizeDrive!=="function") throw new Error("Android Drive authorization plugin এখনো যুক্ত হয়নি।");
      if(!user || !user.email) throw new Error("আগে Google Account দিয়ে sign-in করুন।");
      const result=await plugin.authorizeDrive();
      if(!result || !result.accessToken) throw new Error("Google Drive permission পাওয়া যায়নি।");
      let identityResponse;
      try{
        identityResponse=await fetch("https://www.googleapis.com/oauth2/v3/userinfo",{
          headers:{Authorization:"Bearer "+result.accessToken}
        });
      }catch(error){
        throw new Error("Google Drive account যাচাই করা যাচ্ছে না। ইন্টারনেট পরীক্ষা করে আবার চেষ্টা করুন।");
      }
      if(!identityResponse.ok) throw new Error("Google Drive account যাচাই করা যায়নি। email permission আবার দিন।");
      const identity=await identityResponse.json();
      if(!identity.email || identity.email.toLowerCase()!==user.email.toLowerCase()) {
        driveToken=null;
        throw new Error("Sign-in account এবং Drive account আলাদা। একই Google Account নির্বাচন করুন।");
      }
      driveToken=result.accessToken;
      if(autoBackupEnabled()){ lastDataSignature=null; scheduleAutoBackup(1000); }
      return driveToken;
    }
    await loadGoogle();
    if(!user) await signIn();
    return new Promise((resolve,reject)=>{
      try{
        tokenClient=window.google.accounts.oauth2.initTokenClient({
          client_id:CLIENT_ID,
          scope:"openid email profile "+DRIVE_SCOPE,
          callback:async response=>{
            if(response.error){reject(new Error(response.error_description||response.error));return;}
            try{
              const infoResponse=await fetch("https://www.googleapis.com/oauth2/v3/userinfo",{headers:{Authorization:"Bearer "+response.access_token}});
              if(!infoResponse.ok) throw new Error("Google account information পাওয়া যায়নি।");
              const info=await infoResponse.json();
              if(!info.email || !user || !user.email) throw new Error("Google Drive account identity যাচাই করা যায়নি। আবার sign-in করুন।");
              if(info.email.toLowerCase()!==user.email.toLowerCase()) throw new Error("Sign-in account এবং Drive account আলাদা। একই Google Account নির্বাচন করুন।");
              user={email:info.email,name:info.name||user.name,picture:info.picture||user.picture};
              driveToken=response.access_token;
              if(autoBackupEnabled()){ lastDataSignature=null; scheduleAutoBackup(1000); }
              emit(); resolve(driveToken);
            }catch(e){reject(e);}
          }
        });
        tokenClient.requestAccessToken({prompt:"",login_hint:user && user.email});
      }catch(e){reject(e);}
    });
  }
  async function driveFetch(url,options){
    if(typeof navigator!=="undefined" && navigator.onLine===false) throw new Error("ইন্টারনেট সংযোগ নেই। অনলাইনে এসে আবার চেষ্টা করুন।");
    if(!driveToken) await getDriveToken();
    if(typeof navigator!=="undefined" && navigator.onLine===false) throw new Error("ইন্টারনেট সংযোগ বিচ্ছিন্ন হয়েছে। অনলাইনে এসে আবার চেষ্টা করুন।");
    let response;
    try{
      response=await fetch(url,Object.assign({},options||{},{headers:Object.assign({},(options&&options.headers)||{},{Authorization:"Bearer "+driveToken})}));
    }catch(networkError){
      if(networkError && networkError.name==="AbortError") throw networkError;
      throw new Error("Google Drive-এর সঙ্গে সংযোগ করা যাচ্ছে না। ইন্টারনেট পরীক্ষা করে আবার চেষ্টা করুন।");
    }
    if(response.status===401){
      driveToken=null;
      throw new Error("Google Drive permission-এর মেয়াদ শেষ হয়েছে। আবার Drive অনুমতি দিন।");
    }
    if(response.status===403){
      let detail="";
      try{detail=(await response.json()).error.message||"";}catch(e){}
      throw new Error("Google Drive access প্রত্যাখ্যান করেছে। Drive permission বা Google Account-এর অনুমতি পরীক্ষা করুন।"+(detail?" ("+detail+")":""));
    }
    if(!response.ok){
      let detail="";
      try{detail=(await response.json()).error.message||"";}catch(e){}
      throw new Error(detail||("Google Drive error: "+response.status));
    }
    return response;
  }
  async function findBackup(){
    const q="name = '"+BACKUP_NAME+"' and trashed = false";
    const url="https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q="+encodeURIComponent(q)+"&pageSize=10&fields=files(id,name,modifiedTime,size)";
    const response=await driveFetch(url);
    const data=await response.json();
    return (data.files||[]).sort((a,b)=>String(b.modifiedTime||"").localeCompare(String(a.modifiedTime||"")))[0]||null;
  }
  function getBackupText(){
    if(typeof window.qxGetBackupJson!=="function") throw new Error("Quranix Backup module পাওয়া যায়নি।");
    return window.qxGetBackupJson();
  }
  async function uploadBackup(silent){
    if(busy) return;
    busy=true;emit();
    try{
      const text=getBackupText();
      if(new Blob([text]).size>5*1024*1024) throw new Error("Backup ৫ MB-এর বেশি; Google Drive-এ সংরক্ষণ করা যাবে না।");
      const parsed=JSON.parse(text);
      if(!parsed || parsed.app!=="Quranix" || !parsed.data) throw new Error("Local backup data invalid.");
      const signature=signatureFromText(text);
      const existing=await findBackup();
      let response;
      if(existing){
        response=await driveFetch("https://www.googleapis.com/upload/drive/v3/files/"+encodeURIComponent(existing.id)+"?uploadType=media",{method:"PATCH",headers:{"Content-Type":"application/json"},body:text});
      }else{
        const boundary="qx_sync_"+Date.now().toString(36);
        const metadata={name:BACKUP_NAME,mimeType:"application/json",parents:["appDataFolder"]};
        const body="--"+boundary+"\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n"+JSON.stringify(metadata)+"\r\n--"+boundary+"\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n"+text+"\r\n--"+boundary+"--";
        response=await driveFetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,modifiedTime",{method:"POST",headers:{"Content-Type":"multipart/related; boundary="+boundary},body:body});
      }
      const meta=await response.json();
      lastDataSignature=signature;
      autoBackupPending=false;
      if(typeof window.qxMarkBackupDone==="function") window.qxMarkBackupDone();
      if(!silent) toast("Google Drive-এ Quranix Backup সংরক্ষিত হয়েছে।");
      return meta;
    }finally{busy=false;emit();}
  }
  function autoBackupEnabled(){
    try { return localStorage.getItem(AUTO_BACKUP_KEY) === "1"; } catch(e){ return false; }
  }
  function signatureFromText(text){
    // "data" is the last top-level key of the pretty-printed backup; text from there skips the timestamps.
    const at=text.indexOf('\n  "data": ');
    if(at>=0) return text.slice(at);
    const parsed=JSON.parse(text);
    return JSON.stringify(parsed && parsed.data ? parsed.data : null);
  }
  function getDataSignature(){
    return signatureFromText(getBackupText());
  }
  function scheduleAutoBackup(delay){
    if(!autoBackupEnabled()) return;
    autoBackupPending=true;
    if(autoBackupTimer) clearTimeout(autoBackupTimer);
    autoBackupTimer=setTimeout(function(){
      autoBackupTimer=null;
      runAutoBackup(false).catch(function(error){ console.warn("[QX Cloud] Auto backup failed:",error); });
    }, typeof delay==="number" ? delay : 5000);
  }
  async function runAutoBackup(force){
    if(!autoBackupEnabled()) return;
    if(busy || !user || !driveToken || !navigator.onLine){ autoBackupPending=true; return; }
    let signature;
    try { signature=getDataSignature(); }
    catch(e){ console.warn("[QX Cloud] Backup data could not be read:",e); return; }
    if(!force && signature===lastDataSignature){ autoBackupPending=false; return; }
    try { await uploadBackup(true); }
    catch(e){ autoBackupPending=true; console.warn("[QX Cloud] Auto backup failed:",e); }
  }
  function setAutoBackupEnabled(enabled){
    try { localStorage.setItem(AUTO_BACKUP_KEY,enabled ? "1" : "0"); } catch(e){}
    if(!enabled){
      autoBackupPending=false;
      if(autoBackupTimer){ clearTimeout(autoBackupTimer); autoBackupTimer=null; }
      return;
    }
    lastDataSignature=null;
    scheduleAutoBackup(0);
  }
  function startAutoBackupMonitor(){
    if(window.__qxCloudAutoBackupMonitor) return;
    window.__qxCloudAutoBackupMonitor=true;
    setInterval(function(){
      if(!autoBackupEnabled() || !user || !driveToken || busy || !navigator.onLine) return;
      try {
        const signature=getDataSignature();
        if(lastDataSignature===null) lastDataSignature=signature;
        else if(signature!==lastDataSignature) scheduleAutoBackup(5000);
      } catch(e){}
    },15000);
    window.addEventListener("online",function(){ if(autoBackupEnabled() && autoBackupPending) scheduleAutoBackup(1000); });
    window.addEventListener("storage",function(event){
      if(event && event.key!==AUTO_BACKUP_KEY && autoBackupEnabled()) scheduleAutoBackup(5000);
    });
  }
  async function readBackupResponse(response){
    const maxBytes=5*1024*1024;
    const declared=Number(response.headers && response.headers.get("content-length"));
    if(Number.isFinite(declared) && declared>maxBytes) throw new Error("Cloud backup ৫ MB-এর বেশি; Restore করা যাবে না।");
    let bytes;
    if(response.body && typeof response.body.getReader==="function"){
      const reader=response.body.getReader();
      const chunks=[];
      let total=0;
      try{
        while(true){
          const part=await reader.read();
          if(part.done) break;
          total+=part.value.byteLength;
          if(total>maxBytes){
            try{await reader.cancel();}catch(e){}
            throw new Error("Cloud backup ৫ MB-এর বেশি; Restore করা যাবে না।");
          }
          chunks.push(part.value);
        }
      }catch(error){
        try{await reader.cancel();}catch(e){}
        throw error;
      }
      bytes=new Uint8Array(total);
      let offset=0;
      chunks.forEach(function(chunk){bytes.set(chunk,offset);offset+=chunk.byteLength;});
    }else{
      bytes=new Uint8Array(await response.arrayBuffer());
      if(bytes.byteLength>maxBytes) throw new Error("Cloud backup ৫ MB-এর বেশি; Restore করা যাবে না।");
    }
    try{return new TextDecoder("utf-8",{fatal:true}).decode(bytes);}
    catch(error){throw new Error("Cloud backup-এর UTF-8 text সঠিক নয়।");}
  }
  async function restoreBackup(){
    if(busy) return;
    busy=true;emit();
    try{
      const file=await findBackup();
      if(!file) throw new Error("Google Drive-এ Quranix Backup পাওয়া যায়নি।");
      const response=await driveFetch("https://www.googleapis.com/drive/v3/files/"+encodeURIComponent(file.id)+"?alt=media");
      const text=await readBackupResponse(response);
      if(typeof window.qxSafeParseBackup!=="function" || !window.qxSafeParseBackup(text)) throw new Error("Cloud backup ফাইলটি বৈধ Quranix backup নয়।");
      const fileObj=new File([text],BACKUP_NAME,{type:"application/json"});
      // The restore module shows its own preview dialog; cancel resolves with false.
      const restored=await new Promise((resolve,reject)=>{
        if(typeof window.importUserBackup!=="function"){reject(new Error("Restore module পাওয়া যায়নি।"));return;}
        try{window.importUserBackup(fileObj,function(){resolve(true);},function(){reject(new Error("Restore সম্পন্ন হয়নি। বর্তমান ডেটা অপরিবর্তিত আছে।"));},{preview:true,onCancel:function(){resolve(false);}});}catch(e){reject(e);}
      });
      if(!restored) return;
      lastDataSignature=getDataSignature();
      autoBackupPending=false;
      toast("Google Drive Backup Restore সম্পন্ন হয়েছে।");
    }finally{busy=false;emit();}
  }
  async function confirmSignOut(){
    const msg="সাইন আউট করবেন? আপনার ফোনের সংরক্ষিত ডেটা মুছবে না।";
    if(typeof window.qxConfirmAsync==="function") return await window.qxConfirmAsync(msg,{title:"সাইন আউট",okLabel:"সাইন আউট"});
    return window.confirm(msg);
  }
  async function signOut(){
    try{
      if(isNative()){
        const plugin=nativePlugin();
        if(plugin && typeof plugin.signOut==="function") await plugin.signOut();
      }else if(driveToken && window.google && window.google.accounts && window.google.accounts.oauth2){
        window.google.accounts.oauth2.revoke(driveToken,()=>{});
      }
    }finally{
      user=null;driveToken=null;tokenClient=null;lastDataSignature=null;autoBackupPending=false;
      if(autoBackupTimer){clearTimeout(autoBackupTimer);autoBackupTimer=null;}
      emit();
    }
  }
  function renderAccount(container){
    if(!container) return;
    container.innerHTML="";
    const current=user;
    const mk=(tag,cls,text)=>{ const el=document.createElement(tag); if(cls) el.className=cls; if(text!==undefined) el.textContent=text; return el; };

    // Identity row: avatar, name, short status
    const head=mk("div","qx-pf-head");
    const avatar=mk("div","qx-pf-avatar");
    const label=current ? ((current.name||current.email||"").trim()) : "";
    const initial=label ? Array.from(label)[0].toUpperCase() : "";
    const fallback=()=>{ avatar.innerHTML=""; if(initial) avatar.textContent=initial; else avatar.appendChild(mk("span","ms","person")); };
    if(current && current.picture){
      const img=document.createElement("img");
      img.alt=""; img.referrerPolicy="no-referrer"; img.src=current.picture;
      img.onerror=fallback;
      avatar.appendChild(img);
    }else fallback();
    head.appendChild(avatar);
    const who=mk("div","qx-pf-who");
    who.appendChild(mk("b","qx-pf-name",current ? (current.name||current.email) : "Guest"));
    who.appendChild(mk("div","qx-pf-sub qx-cloud-account-status",current
      ? (current.name ? current.email : "Cloud Sync চালু আছে")
      : (CLIENT_ID ? "Google যুক্ত করলে Cloud Sync চালু হবে। Guest Mode-এও সব লোকাল ফিচার চলবে।" : "Google OAuth Client ID কনফিগার করা নেই।")));
    head.appendChild(who);
    container.appendChild(head);

    const actions=mk("div","qx-pf-actions");
    const sign=mk("button",current ? "pp-btn qx-pf-ghost" : "pp-btn",current ? "অ্যাকাউন্ট পরিবর্তন" : "Google দিয়ে যুক্ত করুন");
    sign.type="button";
    sign.disabled=busy || !CLIENT_ID || (isNative() && !nativePlugin());
    sign.onclick=async()=>{
      sign.disabled=true;
      try{ await signIn(); }
      catch(e){ toast(e.message||"Sign-in ব্যর্থ হয়েছে।"); }
      renderAccount(container);
    };
    actions.appendChild(sign);

    if(current){
      const out=mk("button","pp-btn qx-pf-ghost qx-pf-out","সাইন আউট");
      out.type="button";
      out.disabled=busy;
      out.onclick=async()=>{
        if(!(await confirmSignOut())) return;
        out.disabled=true;
        try{ await signOut(); }
        catch(e){ toast(e.message||"Sign out ব্যর্থ হয়েছে।"); }
        renderAccount(container);
      };
      actions.appendChild(out);
    }
    container.appendChild(actions);

    if(!CLIENT_ID){
      container.appendChild(mk("div","pp-mini qx-pf-note","Google OAuth Client ID সেটআপ প্রয়োজন। কোনো Client Secret অ্যাপে রাখা যাবে না।"));
    }
  }
  function render(container){
    if(!container) return;
    container.innerHTML="";

    const status=document.createElement("div");
    status.className="pp-mini qx-cloud-account-status";
    status.textContent=user ? ("সংযুক্ত Google Account: "+user.email) : (CLIENT_ID ? "এখনো কোনো Google Account যুক্ত করা হয়নি।" : "Google OAuth Client ID সেটআপ বাকি।");
    container.appendChild(status);

    const sign=document.createElement("button");
    sign.type="button";
    sign.className="pp-btn";
    sign.textContent=user?"Google Account পরিবর্তন":"Google দিয়ে যুক্ত করুন";
    sign.disabled=busy || !CLIENT_ID || (isNative() && !nativePlugin());
    sign.onclick=async()=>{
      sign.disabled=true;
      try{await signIn();}
      catch(e){toast(e.message||"Sign-in ব্যর্থ হয়েছে।");}
      render(container);
    };
    container.appendChild(sign);

    const connect=document.createElement("button");
    connect.type="button";
    connect.className="pp-btn";
    connect.style.marginTop="8px";
    connect.textContent="Google Drive ব্যবহারের অনুমতি দিন";
    connect.disabled=busy || !user || !CLIENT_ID;
    connect.onclick=async()=>{
      connect.disabled=true;
      try{await getDriveToken();toast("Google Drive access অনুমোদিত।");}
      catch(e){toast(e.message||"Drive permission পাওয়া যায়নি।");}
      render(container);
    };
    container.appendChild(connect);

    const autoSection=document.createElement("div");
    autoSection.className="qx-cloud-auto-section";
    autoSection.style.marginTop="14px";
    const autoTitle=document.createElement("div");
    autoTitle.style.fontWeight="700";
    autoTitle.textContent="স্বয়ংক্রিয় Cloud Backup";
    autoSection.appendChild(autoTitle);

    const autoWrap=document.createElement("label");
    autoWrap.style.display="flex";
    autoWrap.style.alignItems="flex-start";
    autoWrap.style.gap="9px";
    autoWrap.style.margin="8px 0 4px";
    autoWrap.style.fontSize="14px";
    autoWrap.style.lineHeight="1.5";
    const autoCheck=document.createElement("input");
    autoCheck.type="checkbox";
    autoCheck.checked=autoBackupEnabled();
    autoCheck.disabled=busy || !user || !driveToken;
    autoCheck.style.marginTop="4px";
    autoCheck.onchange=function(){
      setAutoBackupEnabled(autoCheck.checked);
      if(autoCheck.checked) toast("স্বয়ংক্রিয় Cloud Backup চালু হয়েছে।");
      else toast("স্বয়ংক্রিয় Cloud Backup বন্ধ হয়েছে।");
      render(container);
    };
    const autoText=document.createElement("span");
    autoText.textContent="ডেটা পরিবর্তনের পর Google Drive-এ ব্যাকআপ আপলোড হবে।";
    autoWrap.appendChild(autoCheck);
    autoWrap.appendChild(autoText);
    autoSection.appendChild(autoWrap);

    const autoNote=document.createElement("div");
    autoNote.className="pp-mini";
    autoNote.style.margin="0 0 8px 25px";
    autoNote.textContent=(!user || !driveToken)
      ? "চালু করতে আগে Google Account যুক্ত করে Drive ব্যবহারের অনুমতি দিন।"
      : (autoBackupEnabled() ? "চালু আছে। অফলাইনে পরিবর্তন হলে অনলাইনে এলে আপলোডের চেষ্টা করবে।" : "বন্ধ আছে। চালু করলে বর্তমান ডেটার একটি ব্যাকআপও আপলোড হবে।");
    autoSection.appendChild(autoNote);
    container.appendChild(autoSection);

    const actions=document.createElement("div");
    actions.className="qx-cloud-manual-actions";
    actions.style.marginTop="12px";
    const upload=document.createElement("button");
    upload.type="button";
    upload.className="pp-btn";
    upload.textContent="এখনই Cloud Backup আপলোড";
    upload.disabled=busy || !user || !driveToken || !CLIENT_ID;
    upload.onclick=async()=>{
      upload.disabled=true;
      try{await uploadBackup();}
      catch(e){toast(e.message||"Cloud Backup ব্যর্থ হয়েছে।");}
      render(container);
    };
    actions.appendChild(upload);

    const restore=document.createElement("button");
    restore.type="button";
    restore.className="pp-btn pp-btn-alt";
    restore.textContent="Google Drive থেকে Restore";
    restore.disabled=busy || !user || !driveToken || !CLIENT_ID;
    restore.onclick=async()=>{
      restore.disabled=true;
      try{await restoreBackup();}
      catch(e){toast(e.message||"Cloud Restore ব্যর্থ হয়েছে।");}
      render(container);
    };
    actions.appendChild(restore);
    container.appendChild(actions);

    if(user){
      const out=document.createElement("button");
      out.type="button";
      out.className="pp-btn";
      out.style.marginTop="8px";
      out.style.background="var(--qx-card-bg)";
      out.style.color="var(--qx-text-color)";
      out.style.border="1px solid var(--qx-border)";
      out.textContent="Google Account বিচ্ছিন্ন করুন";
      out.disabled=busy;
      out.onclick=async()=>{
        if(!(await confirmSignOut())) return;
        try{await signOut();}
        catch(e){toast(e.message||"Sign out ব্যর্থ হয়েছে।");}
        render(container);
      };
      container.appendChild(out);
    }

    if(isNative() && !nativePlugin()){
      const note=document.createElement("div");
      note.className="pp-mini";
      note.style.marginTop="8px";
      note.textContent="Android-এর Native Java Google Auth plugin পরের ধাপে যুক্ত হবে।";
      container.appendChild(note);
    }
    if(!CLIENT_ID){
      const note=document.createElement("div");
      note.className="pp-mini";
      note.style.marginTop="8px";
      note.textContent="Google Cloud Console থেকে Web OAuth Client ID তৈরি করে js/cloud-sync.js-এর GOOGLE-CLOUD-CONFIG অংশে বসাতে হবে। কোনো Client Secret এখানে রাখা যাবে না।";
      container.appendChild(note);
    }
  }
  startAutoBackupMonitor();
  // Load the web identity library before the user clicks Sign in so the OAuth popup
  // can be opened directly from the click interaction.
  if(!isNative()) loadGoogle().catch(()=>{});
  window.QXCloudSync={signIn:signIn,signOut:signOut,authorizeDrive:getDriveToken,uploadBackup:uploadBackup,restoreBackup:restoreBackup,render:render,renderAccount:renderAccount,getUser:()=>user,isConfigured:()=>!!CLIENT_ID};
})();
