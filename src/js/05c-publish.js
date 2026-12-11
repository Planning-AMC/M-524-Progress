/* ---------- Rev 27: publish from the model - controller token, progress and sheet link saved to GitHub; new-version notice ---------- */
/* The site is static (GitHub Pages). A controller PC holds a GitHub token for this repository only (kept in that browser).
   Publish writes one progress file into progress/ (same file as Download progress file) and the build merges it as before.
   Publish link writes config/sheet-link.json. Every push rebuilds the site; open pages see a "new version" notice. */
const GHKEY="m524-line7-publish-v1",GHAPI="https://api.github.com";
let BINFO={repo:"",build:""};try{BINFO=Object.assign(BINFO,JSON.parse($("buildinfo").textContent))}catch(e){}
function ghRepo(){if(BINFO.repo)return BINFO.repo;const h=location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i),seg=location.pathname.split("/").filter(Boolean)[0];return h&&seg?h[1]+"/"+seg:""}
function ghCfg(){try{const c=JSON.parse(localStorage.getItem(GHKEY)||"null");return c&&c.token?c:null}catch(e){return null}}
function isCtl(){return!!ghCfg()}
function b64(t){const u=new TextEncoder().encode(t);let s="";for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)}
async function ghReq(method,path,body){const c=ghCfg(),r=await fetch(GHAPI+"/repos/"+ghRepo()+"/contents/"+path,{method,cache:"no-store",
  headers:{"Authorization":"Bearer "+c.token,"Accept":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"},body:body?JSON.stringify(body):undefined});
 let j=null;try{j=await r.json()}catch(e){}return{status:r.status,ok:r.ok,j}}
function ghWhy(r){if(r.status===401)return"The token is not accepted (wrong, expired or revoked). Set up publishing again with a new token.";
 if(r.status===403||r.status===404)return"The token cannot write to "+ghRepo()+". It needs this repository and Contents: Read and write.";
 return"GitHub answered "+r.status+(r.j&&r.j.message?" ("+esc(r.j.message)+")":"")+". Try again in a minute."}
function pubStamp(){const t=new Date(),M=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];return String(t.getDate()).padStart(2,"0")+"-"+M[t.getMonth()]+"-"+String(t.getFullYear()).slice(2)+" "+String(t.getHours()).padStart(2,"0")+":"+String(t.getMinutes()).padStart(2,"0")}
function bothMsg(t,ok){pfMsg(t,ok);ckMsg(t,ok)}
let PUBBUSY=false;
async function pubProgress(){if(PUBBUSY)return;if(!isCtl()){pubSetup();return}if(!ghRepo()){bothMsg("Publishing works on the website only, not in a downloaded copy.");return}
 if(!(pgUnpub()+ckUnpub())){bothMsg("Nothing new to publish - this browser holds no changes that are not on the site.",true);return}
 PUBBUSY=true;pubBar();bothMsg("Publishing...",true);
 try{const now=new Date(),d=progFileData(now),c=ghCfg();d.by=c.name||"";
  let r=null;for(let k=0;k<3;k++){const nm="M524-SEWA-Line7-Progress-"+ddmmyy()+"-"+String(now.getHours()).padStart(2,"0")+String(now.getMinutes()).padStart(2,"0")+"-"+Math.random().toString(36).slice(2,6)+".json";
   r=await ghReq("PUT","progress/"+nm,{message:"Progress published from the model - "+pubStamp()+(c.name?" - "+c.name:""),content:b64(JSON.stringify(d,null,1))});if(r.status!==422)break}
  if(r.ok){PUBDONE=true;bothMsg("Published. Everyone sees it in about 2 minutes, once the site has rebuilt. This page shows a notice when the new version is up.",true);verWatch(60000)}
  else bothMsg(ghWhy(r))}
 catch(e){bothMsg("Could not reach GitHub - check the internet connection and try again.")}
 PUBBUSY=false;pubBar()}
async function pubLink(){if(!isCtl())return;const u=$("sl_url").value.trim();
 if(u&&!slParse(u)){slMsg("This is not a Google Sheets link. It starts with https://docs.google.com/spreadsheets/");return}
 if(!confirm(u?"Publish this sheet link for everyone?\n\n"+u+"\n\nEvery visitor's model will read this sheet when it opens.":"The link box is empty. Stop reading the sheet for everyone?"))return;
 slMsg("Publishing the link...",true);
 const cfg=u?{v:1,url:u,auto:true,keep:true}:{v:1},c=ghCfg();
 try{for(let k=0;k<2;k++){const g=await ghReq("GET","config/sheet-link.json");if(!g.ok&&g.status!==404){slMsg(ghWhy(g));return}
   const r=await ghReq("PUT","config/sheet-link.json",{message:(u?"Sheet link changed":"Sheet link removed")+" from the model - "+pubStamp()+(c.name?" - "+c.name:""),content:b64(JSON.stringify(cfg)+"\n"),sha:g.ok&&g.j?g.j.sha:undefined});
   if(r.ok){slMsg(u?"Link published. Everyone's model reads this sheet in about 2 minutes, once the site has rebuilt.":"Sheet reading switched off for everyone in about 2 minutes.",true);verWatch(60000);return}
   if(r.status!==409&&r.status!==422){slMsg(ghWhy(r));return}}
  slMsg("The link file changed on GitHub at the same time. Try again.")}
 catch(e){slMsg("Could not reach GitHub - check the internet connection and try again.")}}
function pubSetup(){const c=ghCfg();
 if(c&&!confirm("This PC can publish as \""+(c.name||"controller")+"\".\n\nOK = remove publishing from this PC\nCancel = keep it"))return;
 if(c){localStorage.removeItem(GHKEY);bothMsg("Publishing removed from this PC.",true);pubBar();return}
 const t=prompt("Controller set-up (once per PC)\n\nPaste the GitHub token for "+(ghRepo()||"this repository")+".\nIt is kept in this browser only - do not set it up on a shared or public PC.");if(!t||!t.trim())return;
 const n=prompt("Your name - shown on GitHub against each publish (e.g. site engineer's name):","")||"";
 localStorage.setItem(GHKEY,JSON.stringify({token:t.trim(),name:n.trim().slice(0,40)}));
 bothMsg("Checking the token...",true);
 ghReq("GET","config/sheet-link.json").then(r=>{if(r.ok||r.status===404)bothMsg("Publishing set up on this PC. Enter progress, then click Publish to site.",true);else{localStorage.removeItem(GHKEY);bothMsg(ghWhy(r))}pubBar()})
  .catch(()=>{bothMsg("Saved, but GitHub could not be reached to check the token.",true);pubBar()})}
let PUBDONE=false;
function pubBar(){const c=ghCfg();for(const el of document.querySelectorAll(".pubbar")){
  el.innerHTML=c?"<button class='pr' onclick='pubProgress()'"+(PUBBUSY?" disabled":"")+" title='Saves the progress in this browser to the website for everyone'>"+(PUBBUSY?"Publishing...":"Publish to site")+"</button> <span class='note'>Controller: "+esc(c.name||"set")+" &middot; <a href='#' onclick='pubSetup();return false'>change</a></span>"
   :"<span class='note'>Viewing only. <a href='#' onclick='pubSetup();return false'>Controller set-up</a></span>"}
 const lb=$("sl_pub");if(lb)lb.hidden=!c;
 if(typeof slLock==="function")slLock()}
/* new version notice: the build writes version.json; an open page checks it and offers a reload */
let VERT=null;
function verWatch(ms){if(!/^https?:$/.test(location.protocol)||!BINFO.build)return;clearTimeout(VERT);VERT=setTimeout(verCheck,ms||180000)}
async function verCheck(){try{const r=await fetch("version.json?"+Date.now(),{cache:"no-store"});if(r.ok){const v=await r.json();if(v.build&&v.build!==BINFO.build){verShow();return}}}catch(e){}verWatch(PUBDONE?60000:180000)}
function verShow(){if($("verbar"))return;const d=document.createElement("div");d.id="verbar";
 d.innerHTML="New progress has been published. <button class='pr' onclick='location.reload()'>Reload</button> <button onclick='this.parentNode.remove()'>Later</button>";document.body.appendChild(d)}
function pubInit(){pubBar();verWatch();document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&BINFO.build&&!$("verbar")){clearTimeout(VERT);verCheck()}})}
