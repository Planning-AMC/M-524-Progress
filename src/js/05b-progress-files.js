/* ---------- Rev 26: progress kept apart from the model - merge rule, progress file out / in ---------- */
/* Pipeline: typed entries carry t (last change) and deletes are kept in PG.del {id: time}, so two copies of the
   progress can always be merged without losing an entry: per entry the later change wins, a delete wins over an
   older version. Daily-sheet rows are taken per activity from the later sheet read. build.py applies the same rule
   to the files in the repository's progress folder. Chamber checklists: per chamber, the later change wins. */
let PSNAP=null,PPUB={stamp:null,entries:[]},CKSNAP=null,CKPUB={stamp:null,data:{}};
function pgJ(e){const o=Object.assign({},e);delete o.t;return JSON.stringify(o)}
function pgTyped(s){const m={};for(const e of(s&&s.entries)||[])if(e.src!=="sheet")m[e.id]=e;return m}
function pgSnap(){const m={};for(const e of PG.entries)if(e.src!=="sheet")m[e.id]=pgJ(e);return m}
function pgTouch(){const now=new Date().toISOString(),cur=pgSnap();PG.del=PG.del||{};
 for(const e of PG.entries)if(e.src!=="sheet"&&(!PSNAP||PSNAP[e.id]!==cur[e.id])){e.t=now;delete PG.del[e.id]}
 if(PSNAP)for(const id in PSNAP)if(!(id in cur))PG.del[id]=now;
 PSNAP=cur}
function pgEmpty(s){return!s||(!(s.entries||[]).length&&!Object.keys(s.del||{}).length&&!Object.keys(s.sheet||{}).length)}
function pgMerge(A,B){if(pgEmpty(A))return B||{stamp:null,entries:[]};if(pgEmpty(B))return A;const st=x=>(x&&x.stamp)||"";
 const nw=st(B)>=st(A)?B:A,od=nw===B?A:B,out={stamp:(st(A)>st(B)?st(A):st(B))||null,entries:[],sheet:{},del:{}};
 for(const s of[A,B])for(const i in(s.del||{})){const t=s.del[i];if(t&&t>(out.del[i]||""))out.del[i]=t}
 const best={};for(const s of[od,nw])for(const e of s.entries||[]){if(e.src==="sheet")continue;const t=e.t||st(s);if(!best[e.id]||t>=best[e.id][1])best[e.id]=[e,t]}
 const win={};for(const a of PACTS){const sa=(od.sheet||{})[a],sb=(nw.sheet||{})[a];const w=sa&&sb?((sb.stamp||"")>=(sa.stamp||"")?nw:od):sb?nw:sa?od:nw;win[a]=w;if((w.sheet||{})[a])out.sheet[a]=w.sheet[a]}
 const seen=new Set();for(const s of[nw,od])for(const e of s.entries||[]){if(e.src==="sheet"){if(win[e.act]===s)out.entries.push(e);continue}
  if(seen.has(e.id))continue;seen.add(e.id);const b=best[e.id];if(e.id in out.del&&out.del[e.id]>=b[1])continue;out.entries.push(b[0])}
 for(const i in out.del)if(best[i]&&best[i][1]>out.del[i])delete out.del[i];
 return out}
function pgKeep(){try{localStorage.setItem(PKEY,JSON.stringify({stamp:PG.stamp,entries:PG.entries,sheet:PG.sheet||{},del:PG.del||{}}));PG.autosaved=PG.stamp}catch(e){}}
/* changes in this browser that are not in the progress built into this page */
function pgUnpub(){const P=pgTyped(PPUB),C=pgTyped(PG);let n=0;for(const id in C)if(!P[id]||pgJ(P[id])!==pgJ(C[id]))n++;for(const id in P)if(!C[id])n++;
 if(!(typeof SL!=="undefined"&&SL.url))for(const a of PACTS){const r=s=>JSON.stringify(((s&&s.entries)||[]).filter(e=>e.src==="sheet"&&e.act===a).map(pgJ));if(r(PG)!==r(PPUB))n++}
 return n}
function ckJ(d){if(!d)return"";const o=Object.assign({},d);delete o.t;return JSON.stringify(o)}
function ckSnap(){const m={};for(const id in CK.data)m[id]=ckJ(CK.data[id]);return m}
function ckTouch(){const now=new Date().toISOString(),cur=ckSnap();for(const id in cur)if(!CKSNAP||CKSNAP[id]!==cur[id])CK.data[id].t=now;
 if(CKSNAP)for(const id in CKSNAP)if(!(id in cur)){CK.data[id]={t:now};cur[id]=ckJ(CK.data[id])}
 CKSNAP=cur}
function ckMerge(A,B){const st=x=>(x&&x.stamp)||"",ad=(A&&A.data)||{},bd=(B&&B.data)||{};if(!Object.keys(ad).length)return B||{stamp:null,data:{}};if(!Object.keys(bd).length)return A;
 const out={v:2,stamp:(st(A)>st(B)?st(A):st(B))||null,data:{}},tt={};
 for(const [s,d] of[[A,ad],[B,bd]])for(const id in d){const t=(d[id]&&d[id].t)||st(s);if(!(id in tt)||t>=tt[id]){tt[id]=t;out.data[id]=d[id]}}
 return out}
function ckKeep(){try{localStorage.setItem(CKKEY,JSON.stringify({v:2,stamp:CK.stamp,data:CK.data}));CK.autosaved=CK.stamp}catch(e){}}
function ckUnpub(){const P=(CKPUB&&CKPUB.data)||{};let n=0;for(const id of new Set([...Object.keys(CK.data),...Object.keys(P)]))if(ckJ(CK.data[id]||{})!==ckJ(P[id]||{}))n++;return n}
function pubTxt(n,what){return n?"<br><span style='color:#FF0000'>"+n+" "+what+" in this browser "+(n===1?"is":"are")+" not on the site yet - "+(typeof isCtl==="function"&&isCtl()?"click <b>Publish to site</b>.":"send a progress file to the controller.")+"</span>":""}
/* one small file with everything entered: pipeline entries, sheet rows, deletes, chamber checklists */
function progFileData(now){return{v:1,model:"M-524 SEWA Line 7A / 7B 3D model",saved:now.toISOString(),
  pipeline:{stamp:PG.stamp||now.toISOString(),entries:PG.entries,sheet:PG.sheet||{},del:PG.del||{}},chambers:{v:2,stamp:CK.stamp||now.toISOString(),data:CK.data}}}
function progFileOut(){const now=new Date(),d=progFileData(now);
 dlFile(JSON.stringify(d,null,1),"application/json","M524-SEWA-Line7-Progress-"+ddmmyy()+"-"+String(now.getHours()).padStart(2,"0")+String(now.getMinutes()).padStart(2,"0")+".json");
 const sm="Progress file downloaded - upload it to the progress folder of the GitHub repository.";pfMsg(sm,true);ckMsg(sm,true)}
/* a progress file, or a copy saved with Save model with progress: merged with the progress in this browser */
function progFileIn(f){const rd=new FileReader();rd.onload=()=>{const t=String(rd.result).replace(/^﻿/,"");let d=null;
  try{if(/^\s*</.test(t)){const g=id=>{const m=t.match(new RegExp('<script id="'+id+'" type="application/json">([\\s\\S]*?)<\/script>'));return m?JSON.parse(m[1]):null};d={pipeline:g("progdata"),chambers:g("chkdata")}}else d=JSON.parse(t)}catch(e){d=null}
  if(!d||(!d.pipeline&&!d.chambers)){const m="This is not a progress file or a saved copy of the model.";pfMsg(m);ckMsg(m);return}
  if(d.pipeline&&Array.isArray(d.pipeline.entries)){const m=pgMerge({stamp:PG.stamp,entries:PG.entries,sheet:PG.sheet||{},del:PG.del||{}},d.pipeline);PG.entries=m.entries||[];PG.sheet=m.sheet||{};PG.del=m.del||{};PSNAP=pgSnap();pgChanged()}
  if(d.chambers&&d.chambers.data){let c=d.chambers;if(c.v!==2)c={stamp:c.stamp,data:ckMig(c.data)};const m=ckMerge({stamp:CK.stamp,data:CK.data},c);CK.data=m.data||{};CKSNAP=ckSnap();ckChanged()}
  const sm="Loaded "+esc(f.name)+" - merged with the progress in this browser.";pfMsg(sm,true);ckMsg(sm,true)};rd.readAsText(f)}
