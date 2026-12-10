/* ---------- PROGRESS: Progress view base layer, entries, overlays (pipeline only) ---------- */
const PACT={EXC:{n:"Excavation",c:"#F2C500"},PIPE:{n:"Pipe laying",c:"#FF8C00"},BF:{n:"Backfilling",c:"#2E9E44"}},PACTS=["EXC","PIPE","BF"];
const PST={NS:"Not started",IP:"In progress",C:"Completed",OH:"On hold"},PRED="#E00000",PKEY="m524-line7-progress-v1",PSPAN=NET.end;
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
let PG={stamp:null,entries:[],fileStamp:null,src:"file",autosaved:null},PSEG={"7A":[],"7B":[]},PEDIT=null,PUNDO=null,PCLR=0;
function PV(){return S.base==="prog"}
function isAll(s){return s.id==="ALL"||!!s.prog||!!s.net}
function esc(t){return String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function fdate(d){if(!d)return"-";const p=d.split("-");return p.length===3?p[2]+"-"+MON[+p[1]-1]+"-"+p[0].slice(2):d}
function today(){const t=new Date();return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0")}
function pch(v){v=String(v==null?"":v).trim().replace(/^ch\.?\s*/i,"");if(!v)return null;let m=v.match(/^(\d+)\s*\+\s*(\d+(?:\.\d+)?)$/);if(m)return +m[1]*1000+ +m[2];m=v.match(/^\d+(?:\.\d+)?$/);return m?+v:null}
function pdate(v){v=String(v||"").trim();let m=v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);if(m)return m[1]+"-"+m[2].padStart(2,"0")+"-"+m[3].padStart(2,"0");
 m=v.match(/^(\d{1,2})[-\s/]([A-Za-z]{3})[A-Za-z]*[-\s/](\d{2,4})$/);if(m){const mo=MON.findIndex(x=>x.toLowerCase()===m[2].toLowerCase());if(mo<0)return null;const y=m[3].length===2?"20"+m[3]:m[3];return y+"-"+String(mo+1).padStart(2,"0")+"-"+m[1].padStart(2,"0")}
 m=v.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{2,4})$/);if(m){const y=m[3].length===2?"20"+m[3]:m[3];let d=+m[1],mo=+m[2];if(mo>12&&d<=12){const t=d;d=mo;mo=t}if(mo<1||mo>12||d<1||d>31)return null;return y+"-"+String(mo).padStart(2,"0")+"-"+String(d).padStart(2,"0")}return null}
function pgLoad(){let emb={stamp:null,entries:[]};try{emb=JSON.parse($("progdata").textContent)||emb}catch(e){}
 PG.fileStamp=emb.stamp||null;PPUB=emb;let ls=null;try{ls=JSON.parse(localStorage.getItem(PKEY)||"null")}catch(e){ls=null}
 const useLs=!!(ls&&Array.isArray(ls.entries)),m=JSON.parse(JSON.stringify(useLs?pgMerge(emb,ls):emb));
 PG.entries=Array.isArray(m.entries)?m.entries:[];PG.sheet=m.sheet||{};PG.del=m.del||{};PG.stamp=m.stamp||null;PG.src=useLs?"browser":"file";PG.autosaved=useLs?ls.stamp:null;
 if(useLs&&JSON.stringify([ls.entries,ls.sheet||{},ls.del||{}])!==JSON.stringify([PG.entries,PG.sheet,PG.del]))pgKeep();
 PSNAP=pgSnap()}
function pgStore(){PG.stamp=new Date().toISOString();try{localStorage.setItem(PKEY,JSON.stringify({stamp:PG.stamp,entries:PG.entries,sheet:PG.sheet||{},del:PG.del||{}}));PG.autosaved=PG.stamp}catch(e){PG.autosaved=null}}
function pgIntervals(L){const es=PG.entries.map((e,i)=>Object.assign({i},e)).filter(e=>e.line===L||e.line==="Both");const cuts=new Set([0,NETEND]);
 for(const e of es){cuts.add(Math.max(0,Math.min(NETEND,e.from)));cuts.add(Math.max(0,Math.min(NETEND,e.to)))}const cs=[...cuts].sort((a,b)=>a-b),out=[];
 for(let k=0;k<cs.length-1;k++){const a=cs[k],b=cs[k+1];if(b-a<1e-6)continue;const m=(a+b)/2,st={};
  for(const act of PACTS){let best=null;for(const e of es){if(e.act!==act||e.from>m||e.to<m)continue;if(!best||e.date>best.date||(e.date===best.date&&e.i>best.i))best=e}if(best)st[act]=best}pgImply(st);out.push({a,b,st})}return out}
// a later activity in progress or complete means every earlier activity is complete there (your rule, 12-Nov-26)
function pgImply(st){const ord=["EXC","PIPE","BF"];for(let k=ord.length-1;k>0;k--){const e=st[ord[k]];if(!e||(e.status!=="C"&&e.status!=="IP"))continue;
 for(let j=0;j<k;j++){const pa=ord[j],x=st[pa];if(x&&x.status==="C")continue;st[pa]={i:"imp"+e.i+pa,implied:true,by:ord[k],src:e,act:pa,status:"C",pct:100,date:e.date,from:e.from,to:e.to,line:e.line,note:"",over:x||null}}break}}
let PCLASH={};
function clashRow(e){const c=PCLASH[e.id];if(!c)return"";const g=[];for(const x of c){const k=x.a+"|"+x.b+"|"+x.by+"|"+x.bySt,f=g.find(y=>y.k===k);if(f)f.L.push(x.L);else g.push({k,L:[x.L],a:x.a,b:x.b,by:x.by,bySt:x.bySt})}
 return"<tr class='cl'><td colspan='7' style='color:#FF0000;font-weight:600;white-space:normal;border-bottom:1px solid var(--tan)'>&#9888; Clash: "+g.map(y=>chs(y.a)+" to "+chs(y.b)+" ("+y.L.join("+")+") has "+PACT[y.by].n.toLowerCase()+" "+PST[y.bySt].toLowerCase()).join("; ")+" - so "+PACT[e.act].n.toLowerCase()+" is shown complete there. Edit or delete this entry if that is right.</td></tr>"}
function pgDisp(st){if(PACTS.some(a=>st[a]&&st[a].status==="OH"))return{key:"OH",act:null,color:PRED,hatch:false};
 for(const act of["BF","PIPE","EXC"]){const e=st[act];if(e&&(e.status==="C"||e.status==="IP"))return{key:act+e.status,act,color:PACT[act].c,hatch:e.status==="IP"}}return null}
function pgRecalc(){PCLASH={};for(const L of["7A","7B"]){const o=[];for(const v of pgIntervals(L)){for(const act of PACTS){const e=v.st[act];if(e&&e.implied&&e.over){const c=(PCLASH[e.over.id]=PCLASH[e.over.id]||[]);const l=c[c.length-1];if(l&&l.L===L&&l.by===e.by&&Math.abs(l.b-v.a)<1e-6)l.b=v.b;else c.push({L,a:v.a,b:v.b,by:e.by,bySt:e.src.status})}}const d=pgDisp(v.st);if(!d)continue;const sig=d.key+"|"+PACTS.map(a=>v.st[a]?v.st[a].i:"-").join(",");const last=o[o.length-1];
  if(last&&last.sig===sig&&Math.abs(last.b-v.a)<1e-6)last.b=v.b;else o.push({L,a:v.a,b:v.b,d,st:v.st,sig})}PSEG[L]=o}}
function pgInfo(sg){const rows=[["Line",sg.L+" - DN"+M.lines[sg.L].dn+" GRE"],["Chainage",chs(sg.a)+" to "+chs(sg.b)],["Length (m)",f2(sg.b-sg.a)]];
 for(const act of PACTS){const e=sg.st[act];if(e&&e.implied){const x=e.src;rows.push([PACT[act].n,"Completed - implied by "+PACT[e.by].n.toLowerCase()+" ("+PST[x.status].toLowerCase()+(x.status==="IP"?" "+x.pct+"%":"")+", entry "+chs(x.from)+" to "+chs(x.to)+") &middot; "+fdate(x.date)+(e.over?"<br><span style='color:#FF0000;font-weight:600'>Clash: your "+PACT[act].n.toLowerCase()+" entry says "+PST[e.over.status].toLowerCase()+(e.over.status==="IP"?" "+e.over.pct+"%":"")+" ("+fdate(e.over.date)+") - see the entry list</span>":"")]);continue}
  rows.push([PACT[act].n,e?PST[e.status]+(e.status==="IP"?" "+e.pct+"%":"")+" &middot; entry "+chs(e.from)+" to "+chs(e.to)+" ("+(e.line==="Both"?"7A + 7B":e.line)+") &middot; "+fdate(e.date)+(e.src==="sheet"?" &middot; daily sheet":"")+(e.note?" &middot; "+esc(e.note):""):"No entry"])}
  return{title:"Progress - Line "+sg.L+" "+chs(sg.a)+" to "+chs(sg.b),status:"G",rows}}
/* 3D */
const EMAT=new THREE.LineBasicMaterial({color:0x3a3a3a}),PVM={};
function matPV(o){const k=o||1;if(!PVM[k])PVM[k]=new THREE.MeshLambertMaterial({color:0xffffff,transparent:k<1,opacity:k<1?Math.max(0.16,k*0.45):1,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});return PVM[k]}
function addEdges(root){const l=[];root.traverse(o=>{if(o.isMesh&&!o.userData.noEdge&&!o.userData.base&&!o.userData.tube)l.push(o)});for(const m of l){const e=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry,30),EMAT);e.userData.noEdge=true;m.add(e)}}
const HTX={};function hatchT(c){if(!HTX[c]){const cv=document.createElement("canvas");cv.width=cv.height=64;const x=cv.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,64,64);x.strokeStyle=c;x.lineWidth=13;for(let k=-64;k<=128;k+=32){x.beginPath();x.moveTo(k,0);x.lineTo(k+64,64);x.stroke()}const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;HTX[c]=t}return HTX[c]}
function pgPieces(L,sg,s,useHz){const c1=Math.max(sg.a,s.from),c2=Math.min(sg.b,s.to);if(c2-c1<1e-6)return null;const mids=(useHz?M.lines[L].hz.map(h=>h.ch):nodesOf(L).map(n=>n.ch)).filter(c=>c>c1+1e-6&&c<c2-1e-6);return[c1].concat(mids,[c2])}
/* Rev 22: progress in 3D */
let PGG=null;
/* ---------- Rev 22: excavation shown as an open trench around both pipes (SD-132 Rev 01 Case IV(B), A-46); laid pipe in orange; backfill as a see-through green cap; one stripe per pipe when zoomed out ---------- */
const TRC={clr:0.25,bed:0.30,slope:1.0,lod:260,px:20};
let TRG=null;
function pgEd(e,act){if(!e)return null;if(e.status==="OH")return{key:"OH",color:PRED,hatch:false};if(e.status==="C"||e.status==="IP")return{key:e.status,color:PACT[act].c,hatch:e.status==="IP"};return null}
function stPick(a,b){if(!a)return b;if(!b)return a;if(a.status==="OH"||b.status==="OH")return a.status==="OH"?a:b;return(b.date||"")>(a.date||"")?b:a}
/* merged runs along the chainage: trench state (excavation / backfilling, common to both pipes) and pipe laying per pipe */
function trRuns(s){const lo=Math.max(0,s.from),hi=Math.min(NETEND,s.to);const ivA=pgIntervals("7A"),ivB=pgIntervals("7B");const cuts=new Set([lo,hi]);
 for(const v of ivA.concat(ivB)){if(v.a>lo&&v.a<hi)cuts.add(v.a);if(v.b>lo&&v.b<hi)cuts.add(v.b)}const cs=[...cuts].sort((x,y)=>x-y),out=[];
 const at=(iv,m)=>{const v=iv.find(q=>m>=q.a&&m<q.b);return v?v.st:{}};
 for(let k=0;k<cs.length-1;k++){const a=cs[k],b=cs[k+1];if(b-a<1e-6)continue;const m=(a+b)/2,sA=at(ivA,m),sB=at(ivB,m);
  const x={exc:stPick(sA.EXC,sB.EXC),bf:stPick(sA.BF,sB.BF),pA:sA.PIPE||null,pB:sB.PIPE||null};const de=pgEd(x.exc,"EXC"),db=pgEd(x.bf,"BF"),dA=pgEd(x.pA,"PIPE"),dB=pgEd(x.pB,"PIPE");
  if(!de&&!db&&!dA&&!dB)continue;const key=[de&&de.key,db&&db.key,dA&&dA.key,dB&&dB.key].join("|")+"#"+[x.exc,x.bf,x.pA,x.pB].map(e=>e?e.i||e.id:"-").join(",");
  const l=out[out.length-1];if(l&&l.key===key&&Math.abs(l.b-a)<1e-6)l.b=b;else out.push({a,b,key,x,de,db,dA,dB})}return out}
function trRow(n,e){if(!e)return[n,"No entry"];if(e.implied)return[n,"Completed - implied by "+PACT[e.by].n.toLowerCase()+" &middot; "+fdate(e.date)];
 return[n,PST[e.status]+(e.status==="IP"?" "+e.pct+"%":"")+" &middot; entry "+chs(e.from)+" to "+chs(e.to)+" ("+(e.line==="Both"?"7A + 7B":e.line)+") &middot; "+fdate(e.date)+(e.src==="sheet"?" &middot; daily sheet":"")+(e.note?" &middot; "+esc(e.note):"")]}
function trInfo(r){return{title:"Trench - CH "+chs(r.a)+" to "+chs(r.b),status:"G",rows:[["Chainage",chs(r.a)+" to "+chs(r.b)],["Length (m)",f2(r.b-r.a)],trRow("Excavation",r.x.exc),trRow("Pipe laying 7A",r.x.pA),trRow("Pipe laying 7B",r.x.pB),trRow("Backfilling",r.x.bf),
 ["Trench shown","SD-132 Rev 01 Case IV(B): 250 mm clear each side, 300 mm bedding, sides 1:1 (slope assumed) - display only (A-46)"]]}}
/* cross-section of the trench at chainage c: centre, normal, toe offsets, floor and ground level */
function trSec(c){const pA=posAt("7A",c),pB=posAt("7B",c);if(!pA&&!pB)return null;const P=pB||pA,Lt=pB?"7B":"7A",q0=posAt(Lt,Math.max(0,c-1)),q1=posAt(Lt,Math.min(NETEND,c+1));
 let dx=q1.E-q0.E,dy=q1.N-q0.N;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const nx=-dy,ny=dx;const mE=pA&&pB?(pA.E+pB.E)/2:P.E,mN=pA&&pB?(pA.N+pB.N)/2:P.N;
 const off=p=>p?(p.E-mE)*nx+(p.N-mN)*ny:null,oA=off(pA),oB=off(pB),rA=M.lines["7A"].dn/2000,rB=M.lines["7B"].dn/2000;
 const lefts=[],rights=[];if(oA!=null){lefts.push(oA-rA);rights.push(oA+rA)}if(oB!=null){lefts.push(oB-rB);rights.push(oB+rB)}
 const iA=pA?ilAt("7A",c):null,iB=pB?ilAt("7B",c):null,ils=[iA,iB].filter(v=>v!=null);if(!ils.length)return null;const fl=Math.min(...ils)-TRC.bed;
 let gl=null;try{gl=eglAt("7B",c);if(gl==null)gl=eglAt("7A",c)}catch(e){}if(gl==null||gl<fl+0.5)gl=fl+Math.max(0.5,(gl==null?2.5:0.5));
 return{mE,mN,nx,ny,L0:Math.min(...lefts)-TRC.clr,R0:Math.max(...rights)+TRC.clr,fl,gl,oA,oB}}
function trSamples(a,b){const st=Math.max(2,Math.min(10,(b-a)/300)),cs=[a];for(let c=Math.ceil(a/st)*st;c<b;c+=st)if(c>a+1e-6)cs.push(c);
 for(const L of["7A","7B"])for(const h of M.lines[L].hz)if(h.ch>a+1e-6&&h.ch<b-1e-6)cs.push(h.ch);cs.push(b);return[...new Set(cs)].sort((x,y)=>x-y)}
function trMat(d,op){return d.hatch?new THREE.MeshLambertMaterial({map:hatchT(d.color),transparent:true,opacity:op,side:THREE.DoubleSide,depthWrite:false}):new THREE.MeshLambertMaterial({color:d.color,transparent:true,opacity:op,side:THREE.DoubleSide,depthWrite:false})}
/* close up: open trench (floor + two sloped walls), rim lines, green cap when backfilled */
function addTrench3d(s){TRG=null;if(!on("yPG")||s.cham||s.typ)return;const g=new THREE.Group();g.userData.noEdge=true;
 for(const r of trRuns(s)){const de=r.de||(r.db?{key:"C",color:PACT.EXC.c,hatch:false}:null);if(!de)continue;const cs=trSamples(r.a,r.b),S0=cs.map(trSec);if(S0.some(x=>!x))continue;
  const pos=[],uv=[],idx=[],cap=[],cuv=[],cidx=[],rimL=[],rimR=[],flL=[],flR=[];let acc=0;
  S0.forEach((q,i)=>{if(i)acc+=Math.hypot(q.mE-S0[i-1].mE,q.mN-S0[i-1].mN);const h=q.gl-q.fl,tL=q.L0-h*TRC.slope,tR=q.R0+h*TRC.slope;
   const pt=(o,z)=>V(q.mE+q.nx*o,q.mN+q.ny*o,z),TL=pt(tL,q.gl),BL=pt(q.L0,q.fl),BR=pt(q.R0,q.fl),TR=pt(tR,q.gl);
   for(const [v,u] of [[TL,0],[BL,0.33],[BR,0.67],[TR,1]]){pos.push(v.x,v.y,v.z);uv.push(u*3,acc/3)}
   cap.push(TL.x,TL.y+0.02,TL.z,TR.x,TR.y+0.02,TR.z);cuv.push(0,acc/3,2,acc/3);rimL.push(TL);rimR.push(TR);flL.push(BL);flR.push(BR);
   if(i){const p=(i-1)*4,c=i*4;for(let f=0;f<3;f++)idx.push(p+f,p+f+1,c+f,p+f+1,c+f+1,c+f);const pc=(i-1)*2,cc=i*2;cidx.push(pc,pc+1,cc,pc+1,cc+1,cc)}});
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,trMat(de,PV()?0.5:0.42));m.renderOrder=2;m.userData.noEdge=true;m.userData.pit=true;m.userData.info=trInfo(r);pick.push(m);g.add(m);
  const rc=de.key==="OH"?PRED:"#b08f00";for(const P of [rimL,rimR,flL,flR]){const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(P),new THREE.LineBasicMaterial({color:rc,transparent:true,opacity:P===rimL||P===rimR?0.95:0.6}));ln.renderOrder=3;g.add(ln)}
  if(r.db){const cg=new THREE.BufferGeometry();cg.setAttribute("position",new THREE.Float32BufferAttribute(cap,3));cg.setAttribute("uv",new THREE.Float32BufferAttribute(cuv,2));cg.setIndex(cidx);cg.computeVertexNormals();
   const cm=new THREE.Mesh(cg,trMat(r.db,0.45));cm.renderOrder=4;cm.userData.noEdge=true;cm.userData.pit=true;cm.userData.info=trInfo(r);pick.push(cm);g.add(cm)}}
 if(g.children.length){TRG=g;grp.add(g)}}
/* pipe laying only: the laid pipe is orange (hatched in progress, red on hold); excavation no longer colours the pipe */
function addProg3d(s){if(!on("yPG"))return;for(const L of["7A","7B"]){if(!lineOn(L))continue;const r0=M.lines[L].dn/2000,r=r0+0.07,runs=[];
 for(const v of pgIntervals(L)){const d=pgEd(v.st.PIPE,"PIPE");if(!d)continue;const c1=Math.max(v.a,s.from),c2=Math.min(v.b,s.to);if(c2-c1<1e-6)continue;
  const sig=d.key+"|"+PACTS.map(a=>v.st[a]?v.st[a].i:"-").join(","),l=runs[runs.length-1];if(l&&l.sig===sig&&Math.abs(l.b-c1)<1e-6)l.b=c2;else runs.push({L,a:c1,b:c2,d,st:v.st,sig})}
 for(const ru of runs){const cs=pgPieces(L,ru,s,false);if(!cs)continue;const P=[];for(let i=0;i<cs.length-1;i++){if(cs[i+1]-cs[i]<1e-6)continue;const p=posAt(L,cs[i]),q=posAt(L,cs[i+1]);if(!p||!q)continue;P.push([V(p.E,p.N,ilAt(L,cs[i])+r0),V(q.E,q.N,ilAt(L,cs[i+1])+r0)])}
  if(!P.length)continue;const me=tubeMesh(P,r,progMat(ru.d.color,ru.d.hatch),16,{info:pgInfo(ru),uvL:1.4,noOutline:true});me.userData.noEdge=true;me.userData.prog=true;grp.add(me)}}
 addTrench3d(s)}
/* zoomed out: trench band (yellow walls at the edges, light floor) with one stripe per pipe; green when backfilled.
   Rev 23: the band keeps about TRC.px pixels on screen - wider as you zoom out, narrower as you zoom in (not to scale), drawn on top */
let PGW=0;
function bandW(){const s=sec(),wmin=(s&&isAll(s))?18:4;if(!cam||!R)return wmin;const h=R.domElement.clientHeight||600,d=cam.position.distanceTo(ctl.target);return Math.max(wmin,TRC.px*2*d*Math.tan(cam.fov*Math.PI/360)/h)}
function bandPos(m,W){const u=m.userData.band,a=m.geometry.attributes.position.array;let k=0;for(const q of u.S0)for(const f of[u.f0,u.f1]){const v=V(q.mE+q.nx*f*W,q.mN+q.ny*f*W,q.gl+u.dz);a[k++]=v.x;a[k++]=v.y;a[k++]=v.z}
 m.geometry.attributes.position.needsUpdate=true;m.geometry.computeBoundingSphere()}
function bandFit(force){if(!PGG)return;const W=bandW();if(!force&&PGW&&Math.abs(W-PGW)/PGW<0.012)return;PGW=W;PGG.traverse(o=>{if(o.isMesh&&o.userData.band)bandPos(o,W)});need=true}
function addProgGround3d(s){PGG=null;PGW=0;if(!on("yPG")||s.cham||s.typ)return;const g=new THREE.Group();g.userData.noEdge=true;
 const strip=(a,b,f0,f1,dz,d,op,info,ro)=>{const cs=trSamples(a,b),S0=cs.map(trSec);if(S0.some(x=>!x))return;const pos=new Float32Array(S0.length*6),uv=[],idx=[];let acc=0;
  S0.forEach((q,i)=>{if(i)acc+=Math.hypot(q.mE-S0[i-1].mE,q.mN-S0[i-1].mN);uv.push(0,acc/18,1,acc/18);if(i){const k=(i-1)*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}});
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.BufferAttribute(pos,3));geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);
  const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial(d.hatch?{map:hatchT(d.color),side:THREE.DoubleSide,transparent:true,opacity:op,depthWrite:false,depthTest:false}:{color:d.color,side:THREE.DoubleSide,transparent:true,opacity:op,depthWrite:false,depthTest:false}));
  m.renderOrder=ro;m.userData.noEdge=true;m.userData.info=info;m.userData.band={S0,f0,f1,dz};bandPos(m,bandW());pick.push(m);g.add(m)};
 const w=0.15;
 for(const r of trRuns(s)){const inf=trInfo(r);
  if(r.db){strip(r.a,r.b,-0.5,0.5,0.25,r.db,0.95,inf,30);continue}
  if(r.de){strip(r.a,r.b,-0.5+w,0.5-w,0.25,r.de,0.35,inf,30);strip(r.a,r.b,-0.5,-0.5+w,0.27,r.de,0.95,inf,31);strip(r.a,r.b,0.5-w,0.5,0.27,r.de,0.95,inf,31)}
  const q=trSec((r.a+r.b)/2);if(!q)continue;
  for(const [L,d,o] of [["7A",r.dA,q.oA],["7B",r.dB,q.oB]]){if(!d||o==null||!lineOn(L))continue;const c=(o<0?-1:1)*0.2;strip(r.a,r.b,c-0.12,c+0.12,0.32,d,1,pgInfo({L,a:r.a,b:r.b,st:{EXC:r.x.exc,PIPE:L==="7A"?r.x.pA:r.x.pB,BF:r.x.bf}}),32)}}
 if(g.children.length){PGG=g;grp.add(g);PGW=bandW()}}
function pgLod(){if(!cam)return;const far=cam.position.distanceTo(ctl.target)>TRC.lod;if(PGG&&PGG.visible!==far){PGG.visible=far;need=true;if(far)bandFit(true)}if(TRG&&TRG.visible===far){TRG.visible=!far;need=true}if(PGG&&PGG.visible)bandFit(false)}
/* Progress entry / Chamber checklist: the panel narrows the 3D view - pan (and only if needed zoom out) so the whole line, CH 0+000 included, sits in the visible part */
function fitFrame(){if(!grp||!cam)return;const s=sec();if(s.typ||s.cham)return;rs();const pts=[];
 for(const L of["7A","7B"]){if(!lineOn(L))continue;const a=Math.max(0,s.from),b=Math.min(NETEND,s.to);for(let i=0;i<=160;i++){const c=a+(b-a)*i/160,p=posAt(L,c);if(!p)continue;const il=ilAt(L,c),v=V(p.E,p.N,il==null?L0:il);v.y*=grp.scale.y;pts.push(v)}}
 if(!pts.length)return;
 for(let it=0;it<6;it++){cam.updateMatrixWorld();let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const v of pts){const q=v.clone().project(cam);if(q.x<x0)x0=q.x;if(q.x>x1)x1=q.x;if(q.y<y0)y0=q.y;if(q.y>y1)y1=q.y}
  const dist=cam.position.distanceTo(ctl.target),hh=Math.tan(cam.fov*Math.PI/360)*dist,hw=hh*cam.aspect;
  const rt=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,0),up=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,1);
  const sh=rt.multiplyScalar((x0+x1)/2*hw).add(up.multiplyScalar((y0+y1)/2*hh));ctl.target.add(sh);cam.position.add(sh);
  const ext=Math.max((x1-x0)/2,(y1-y0)/2)/0.86;if(ext>1.005){const dv=new THREE.Vector3().subVectors(cam.position,ctl.target).multiplyScalar(ext);cam.position.copy(ctl.target).add(dv)}}
 const d=cam.position.distanceTo(ctl.target);cam.far=Math.max(cam.far,d*20);cam.updateProjectionMatrix();ctl.update();need=true}
function pg3Lg(it,nt){const sw=(c,h)=>pgSw(c,h);return it(sw(PACT.EXC.c)+sw(PACT.EXC.c,1),"Excavation - open trench around both pipes; hatched = in progress")+
 it(sw(PACT.PIPE.c)+sw(PACT.PIPE.c,1),"Pipe laying - the laid pipe in orange, each pipe on its own; hatched = in progress")+
 it(sw(PACT.BF.c)+sw(PACT.BF.c,1),"Backfilling - see-through green cap over the trench")+it(sw(PRED),"On hold (any activity)")+it("<span class='sw' style='background:#fff'></span>","Pipe not laid - outline only")+
 nt("Trench to SD-132 Rev 01 Case IV(B), sides 1:1 assumed - display only (A-46). Zoomed out: trench band with one stripe per pipe, kept about 20 px wide on screen (not to scale)")}
/* plan + profile */
function pgPaint(d){return d.hatch?"url(#hp-"+d.act+")":d.color}
function addProgPlan(svg,X,Y,k,s){if(!on("yPG"))return;const g=el("g",{"data-keep":1,"data-prog":1},svg);for(const L of["7B","7A"]){if(!lineOn(L))continue;const w=Math.max(2.2,M.lines[L].dn/1000*k)+3;
 for(const sg of PSEG[L]){const cs=pgPieces(L,sg,s,true);if(!cs)continue;const d=cs.map((c,i)=>{const p=posAt(L,c);return(i?"L":"M")+X(p.E)+" "+Y(p.N)}).join(" ");
  const e=el("path",{d,fill:"none",stroke:pgPaint(sg.d),"stroke-width":w,"stroke-linecap":"butt","stroke-linejoin":"round"},g);clickable(e,pgInfo(sg))}}}
function addProgProf(svg,X,Y,L,s){if(!on("yPG"))return;const dn=M.lines[L].dn/1000,g=el("g",{"data-keep":1,"data-prog":1},svg);
 for(const sg of PSEG[L]){const cs=pgPieces(L,sg,s,false);if(!cs)continue;const tp=cs.map(c=>X(c)+","+Y(ilAt(L,c)+dn)),bt=cs.slice().reverse().map(c=>X(c)+","+Y(ilAt(L,c)));
  const e=el("polygon",{points:tp.concat(bt).join(" "),fill:pgPaint(sg.d),stroke:sg.d.color,"stroke-width":1.2},g);clickable(e,pgInfo(sg))}}
/* Progress view: plain outline for SVG views */
function lumGrey(c){let r,g,b,m=c.match(/^#([0-9a-f]{3})$/i);if(m){[r,g,b]=m[1].split("").map(x=>parseInt(x+x,16))}else if((m=c.match(/^#([0-9a-f]{6})$/i))){r=parseInt(m[1].slice(0,2),16);g=parseInt(m[1].slice(2,4),16);b=parseInt(m[1].slice(4,6),16)}else if((m=c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/))){r=+m[1];g=+m[2];b=+m[3]}else return c;const L=Math.round(.299*r+.587*g+.114*b).toString(16).padStart(2,"0");return"#"+L+L+L}
function greyish(c){if(!c||c==="none"||c.startsWith("url"))return true;let r,g,b;let m=c.match(/^#([0-9a-f]{3})$/i);if(m){[r,g,b]=m[1].split("").map(x=>parseInt(x+x,16))}else{m=c.match(/^#([0-9a-f]{6})$/i);if(m){r=parseInt(m[1].slice(0,2),16);g=parseInt(m[1].slice(2,4),16);b=parseInt(m[1].slice(4,6),16)}else{m=c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);if(m){r=+m[1];g=+m[2];b=+m[3]}else return false}}return Math.max(r,g,b)-Math.min(r,g,b)<36}
function outlineSVG(svg){const els=[...svg.querySelectorAll("line,path,polygon,polyline,rect,circle,ellipse,text")];
 for(const e of els){if(e.closest("[data-prog]")||e.closest("pattern"))continue;const t=e.tagName.toLowerCase(),f=e.getAttribute("fill"),st=e.getAttribute("stroke");
  if(e.closest("[data-keep]")){for(const a of["fill","stroke"]){const v=e.getAttribute(a);if(v&&v!=="none"&&!v.startsWith("url"))e.setAttribute(a,lumGrey(v))}continue}
  if(t==="text"){if(f&&!greyish(f))e.setAttribute("fill","#333");continue}
  const stroked=(t==="line"||t==="polyline"||(t==="path"&&(!f||f==="none")));
  if(stroked){const w=+(e.getAttribute("stroke-width")||1);if(!st||greyish(st))continue;
   if(w>=2.2){e.setAttribute("stroke","#333");const c=e.cloneNode();c.setAttribute("stroke","#fff");c.setAttribute("stroke-width",Math.max(0.6,w-1.8));c.style.pointerEvents="none";e.after(c)}else e.setAttribute("stroke","#666");continue}
  if(f==="none"){if(st&&!greyish(st))e.setAttribute("stroke","#555");continue}
  if(t==="rect"&&f==="#fff"){if(st&&st!=="none"&&!greyish(st))e.setAttribute("stroke","#555");continue}
  e.setAttribute("fill","#fff");if(!st||st==="#fff"||st==="none"||!greyish(st))e.setAttribute("stroke","#333");if(!e.getAttribute("stroke-width")||+e.getAttribute("stroke-width")<0.7)e.setAttribute("stroke-width",0.8)}}
/* legend */
function pgSw(c,h){return"<span class='sw' style='background:"+(h?"repeating-linear-gradient(45deg,"+c+" 0 3px,#fff 3px 6px)":c)+"'></span>"}
function legendVis(){need=true;$("legend").style.display=(docV(S.view)||!S.legend)?"none":"";const b=$("lgbtn");if(b){b.textContent=S.legend?"Hide legend":"Show legend";b.classList.toggle("on",S.legend)}}
function toggleLegend(){S.legend=!S.legend;legendVis()}
/* entry panel */
function stageCls(){document.body.classList.toggle("pv",PV());$("stage").classList.toggle("prog",S.sec==="PROG"&&!docV(S.view));$("stage").classList.toggle("chk",S.sec==="CHK"&&!docV(S.view));if(S.sec==="PROG")pgPanel();if(S.sec==="CHK")ckPanel()}
function pfStatus(){const st=$("pf_st").value,p=$("pf_pct");p.disabled=st!=="IP";if(st!=="IP")p.value="";$("pf_pctl").style.opacity=st==="IP"?1:.45}
function pfReset(keep){PEDIT=null;$("pf_go").textContent="Add entry";$("pf_from").value="";$("pf_to").value="";$("pf_pct").value="";$("pf_note").value="";if(!keep){$("pf_date").value=today();$("pf_msg").innerHTML=""}pfStatus()}
function pfMsg(t,ok){const h="<span style='color:"+(ok?"#2e7d32":"#FF0000")+"'>"+t+"</span>";$("pf_msg").innerHTML=h;const m=$("ps_msg");if(m)m.innerHTML=docV(S.view)?h:""}
function pfSubmit(ev){ev.preventDefault();const L=$("pf_line").value,a=pch($("pf_from").value),b=pch($("pf_to").value),act=$("pf_act").value,st=$("pf_st").value,pc=$("pf_pct").value,dt=$("pf_date").value,nt=$("pf_note").value.trim();
 if(a==null||b==null)return pfMsg("Enter start and end chainage, e.g. 1+520 or 1520.");if(b<=a)return pfMsg("End chainage must be greater than start chainage.");
 if(a<0||b>NETEND+1e-6)return pfMsg("The pipeline runs from CH 0+000 to 23+399.45.");let pct=st==="C"?100:st==="NS"?0:null;
 if(st==="IP"){const p=+pc;if(pc===""||!(p>0&&p<100))return pfMsg("Enter % complete between 1 and 99 for an activity in progress.");pct=Math.round(p*100)/100}
 if(!dt)return pfMsg("Enter the date of the progress.");
 const e={id:PEDIT||("e"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)),line:L,from:a,to:b,act,status:st,pct,date:dt,note:nt};
 if(PEDIT){const i=PG.entries.findIndex(x=>x.id===PEDIT);if(i>=0)PG.entries[i]=e;else PG.entries.push(e)}else PG.entries.push(e);
 const was=!!PEDIT;pgChanged();pfReset(true);pfMsg((was?"Updated":"Added")+": "+(L==="Both"?"7A + 7B":"Line "+L)+" "+chs(a)+" to "+chs(b)+" - "+PACT[act].n+", "+PST[st]+(st==="IP"?" "+pct+"%":""),true)}
function pfEdit(id){const e=PG.entries.find(x=>x.id===id);if(!e)return;PEDIT=id;$("pf_line").value=e.line;$("pf_from").value=chs(e.from);$("pf_to").value=chs(e.to);$("pf_act").value=e.act;$("pf_st").value=e.status;pfStatus();if(e.status==="IP")$("pf_pct").value=e.pct;$("pf_date").value=e.date;$("pf_note").value=e.note||"";$("pf_go").textContent="Update entry";pfMsg("Editing the entry - change the fields and press Update entry.",true);$("progpanel").scrollTop=0}
function pfDel(id){const i=PG.entries.findIndex(x=>x.id===id);if(i<0)return;PUNDO={e:PG.entries[i],i};PG.entries.splice(i,1);if(PEDIT===id)pfReset(true);pgChanged();pfMsg("Entry deleted. <a href='#' onclick='pfUndo();return false'>Undo</a>",true)}
function pfUndo(){if(!PUNDO)return;PG.entries.splice(PUNDO.i,0,PUNDO.e);PUNDO=null;pgChanged();pfMsg("Restored.",true)}
function pfClear(){if(!PG.entries.some(e=>e.src!=="sheet"))return;if(!PCLR){PCLR=1;$("pf_clr").textContent="Click again to clear";setTimeout(()=>{PCLR=0;const b=$("pf_clr");if(b)b.textContent="Clear typed entries"},3000);return}PCLR=0;PUNDO=null;PG.entries=PG.entries.filter(e=>e.src==="sheet");pgChanged();pfMsg("Typed entries cleared. Rows from the sheet are kept.",true)}
function pgChanged(){pgTouch();pgStore();pgRecalc();rebuildShown();$("legend").innerHTML=legendHTML();legendVis();$("tb").innerHTML=tbHTML();pgPanel();stripDraw()}
let LASTV="v3d";
function docV(x){return x==="vreg"||x==="vsum"}
function psDone(act,L){const iv=[];for(const l of(L?[L]:["7A","7B"]))for(const v of pgIntervals(l)){const e=v.st[act];if(e&&e.status==="C")iv.push([v.a,v.b])}
 iv.sort((x,y)=>x[0]-y[0]);let t=0,ca=null,cb=null;for(const [a,b] of iv){if(ca===null||a>cb+1e-9){if(ca!==null)t+=cb-ca;ca=a;cb=b}else if(b>cb)cb=b}if(ca!==null)t+=cb-ca;return t}
function psN(n){return n.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}
function psTable(){const R=[["Excavation","EXC",null],["1200 mm pipe laying (7B)","PIPE","7B"],["900 mm pipe laying (7A)","PIPE","7A"],["Backfilling","BF",null]];
 return"<table class='pt pss'><tr><th>Activity</th><th>Total Qty (m)</th><th>Completed Qty (m)</th><th>% Complete</th></tr>"+R.map(([n,a,L])=>{const c=psDone(a,L);return"<tr><td>"+pgSw(PACT[a].c)+" "+n+"</td><td>"+psN(PSPAN)+"</td><td>"+psN(c)+"</td><td><b>"+psN(c/PSPAN*100)+"</b></td></tr>"}).join("")+"</table>"}
function pfEditGo(id){if(S.sec!=="PROG"){const b=document.querySelector('#secs button[data-id="PROG"]');if(b)b.click()}if(docV(S.view))setView(LASTV||"v3d");pfEdit(id)}
function pgSummary(){const rows=[];for(const L of["7A","7B"]){const iv=pgIntervals(L);for(const act of PACTS){let C=0,IP=0,IPw=0,OH=0;for(const v of iv){const e=v.st[act];if(!e)continue;const len=v.b-v.a;if(e.status==="C")C+=len;else if(e.status==="IP"){IP+=len;IPw+=len*e.pct/100}else if(e.status==="OH")OH+=len}rows.push({L,act,C,IP,IPw,OH})}}return rows}
function pgPanel(){if(!$("psum"))return;$("psum").innerHTML=psTable();const ld=PG.entries.reduce((m,e)=>e.date>m?e.date:m,"");$("ps_asof").textContent=ld?"Latest entry "+fdate(ld):"";
 const ncl=Object.keys(PCLASH).length;
 const es=PG.entries.slice().sort((x,y)=>x.date<y.date?1:x.date>y.date?-1:x.from-y.from),esv=(PGALL||es.length<=150)?es:es.slice(0,150),nsh=PG.entries.filter(e=>e.src==="sheet").length;
 $("plist").innerHTML=(ncl?"<div style='color:#FF0000;font-weight:600;margin:2px 0 4px'>"+ncl+" entr"+(ncl===1?"y clashes":"ies clash")+" with a later activity - marked below.</div>":"")+(es.length?"<table class='pt'><tr><th>Date</th><th>Line</th><th>Chainage</th><th>Length (m)</th><th>Activity</th><th>Status</th><th></th></tr>"+esv.map(e=>"<tr"+(e.id===PEDIT?" class='ed'":"")+"><td>"+fdate(e.date)+"</td><td>"+(e.line==="Both"?"7A+7B":e.line)+"</td><td>"+chs(e.from)+" - "+chs(e.to)+"</td><td>"+f2(e.to-e.from)+"</td><td>"+pgSw(e.status==="OH"?PRED:e.status==="NS"?"#fff":PACT[e.act].c,e.status==="IP")+" "+PACT[e.act].n+"</td><td"+(e.status==="OH"?" style='color:"+PRED+";font-weight:600'":"")+">"+PST[e.status]+(e.status==="IP"?" "+e.pct+"%":"")+(e.note?"<br><span class='note'>"+esc(e.note)+"</span>":"")+"</td><td class='ac'>"+(e.src==="sheet"?"<span class='slt' title='Row from the daily sheet - change it in the sheet'>Sheet</span>":"<button onclick=\"pfEditGo('"+e.id+"')\">Edit</button><button onclick=\"pfDel('"+e.id+"')\">Del</button>")+"</td></tr>"+clashRow(e)).join("")+"</table>"+(es.length>esv.length?"<div class='note'><a href='#' onclick='PGALL=true;pgPanel();return false'>Show all "+es.length+" entries</a></div>":""):"<div class='note'>No entries yet.</div>");
 const tm=t=>{if(!t)return"never";const d=new Date(t);return fdate(t.slice(0,10))+" "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")};
 $("pstat").innerHTML=PG.entries.length+" entr"+(PG.entries.length===1?"y":"ies")+(nsh?" ("+nsh+" from the sheet, "+(PG.entries.length-nsh)+" typed)":"")+"<br>Progress built into this page: "+tm(PPUB&&PPUB.stamp)+"<br>Autosaved in this browser: "+(PG.autosaved?tm(PG.autosaved):"<span style='color:#FF0000'>not available - use Download progress file</span>")+pubTxt(pgUnpub(),"pipeline change"+(pgUnpub()===1?"":"s"));slPanel()}
function dlFile(txt,type,name){const b=new Blob([txt],{type}),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},1500)}
function ddmmyy(){const t=new Date();return String(t.getDate()).padStart(2,"0")+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getFullYear()).slice(2)}
function pgSaveFile(){const data={stamp:PG.stamp||new Date().toISOString(),entries:PG.entries,sheet:PG.sheet||{},del:PG.del||{}};const js=JSON.stringify(data).replace(/</g,"\\u003c");
 const cst=CK.stamp||new Date().toISOString(),cj=JSON.stringify({v:2,stamp:cst,data:CK.data}).replace(/</g,"\\u003c");const out=SRC0.replace(/(<script id="progdata" type="application\/json">)[\s\S]*?(<\/script>)/,(m,a,b)=>a+js+b).replace(/(<script id="chkdata" type="application\/json">)[\s\S]*?(<\/script>)/,(m,a,b)=>a+cj+b).replace(/(<script id="sheetcfg" type="application\/json">)[\s\S]*?(<\/script>)/,(m,a,b)=>a+JSON.stringify(slCfgOut()).replace(/</g,"\\u003c")+b).replace(/(<script id="startview" type="application\/json">)[\s\S]*?(<\/script>)/,(m,a,b)=>a+(SVHERE?JSON.stringify(viewState()).replace(/</g,"\\u003c"):"{}")+b);if(out===SRC0&&(PG.entries.length||ckAny())){pfMsg("Could not write the progress into the file copy.");ckMsg("Could not write the checklists into the file copy.");return}CK.fileStamp=cst;
 dlFile(out,"text/html;charset=utf-8","M524-SEWA-Line7-3D-Model-Rev26-Progress-"+ddmmyy()+(SVHERE?svName():"")+".html");PG.fileStamp=data.stamp;pgPanel();const sm="Model saved with "+PG.entries.length+" pipeline entries and the chamber checklists - check your Downloads folder and move the file into the 3D Model Output folder.";pfMsg(sm,true);ckPanel();ckMsg(sm,true)}
function csvQ(v){v=String(v==null?"":v);return/[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
function pgCsvOut(){const h=["Line","Start CH","End CH","Start CH (m)","End CH (m)","Length (m)","Activity","Status","% complete","Date","Note","Source"];const rows=PG.entries.slice().sort((x,y)=>x.date<y.date?-1:x.date>y.date?1:x.from-y.from).map(e=>[e.line==="Both"?"Both":e.line,chs(e.from),chs(e.to),f2(e.from),f2(e.to),f2(e.to-e.from),PACT[e.act].n,PST[e.status],e.pct==null?"":f2(e.pct),fdate(e.date),e.note||"",e.src==="sheet"?"Sheet":"Typed"]);
 dlFile("﻿"+[h].concat(rows).map(r=>r.map(csvQ).join(",")).join("\r\n"),"text/csv;charset=utf-8","M524-SEWA-Line7-Progress-"+ddmmyy()+".csv");pfMsg("CSV exported ("+rows.length+" rows).",true)}
function csvParse(t){const rows=[];let r=[],f="",q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=ch}else if(ch==='"')q=true;else if(ch===","){r.push(f);f=""}else if(ch==="\n"||ch==="\r"){if(ch==="\r"&&t[i+1]==="\n")i++;r.push(f);rows.push(r);r=[];f=""}else f+=ch}if(f!==""||r.length){r.push(f);rows.push(r)}return rows.filter(x=>x.some(y=>y.trim()!==""))}
function pgCsvIn(file){const rd=new FileReader();rd.onload=()=>{const rows=csvParse(String(rd.result).replace(/^﻿/,""));if(rows.length<2)return pfMsg("The CSV has no data rows.");const H=rows[0].map(x=>x.trim().toLowerCase());
 const col=(...k)=>H.findIndex(h=>k.some(x=>h===x));const cL=col("line"),cA=col("start ch","start chainage","from"),cB=col("end ch","end chainage","to"),cAm=col("start ch (m)"),cBm=col("end ch (m)"),cT=col("activity"),cS=col("status"),cP=col("% complete","percent","pct"),cD=col("date"),cN=col("note"),cSrc=col("source");let nsk=0;
 if(cT<0||cS<0||(cA<0&&cAm<0)||(cB<0&&cBm<0))return pfMsg("CSV needs columns: Line, Start CH, End CH, Activity, Status, % complete, Date, Note (as exported).");
 const actOf=v=>{v=v.trim().toLowerCase();return v.startsWith("exc")?"EXC":v.startsWith("pipe")?"PIPE":v.startsWith("back")?"BF":null},stOf=v=>{v=v.trim().toLowerCase();return v.startsWith("not")?"NS":v.startsWith("in")?"IP":v.startsWith("comp")?"C":v.startsWith("on")||v.includes("hold")?"OH":null};
 let ok=0;const bad=[];rows.slice(1).forEach((r,j)=>{if(cSrc>=0&&/^sheet/i.test((r[cSrc]||"").trim())){nsk++;return}const ln=(cL>=0?r[cL]:"Both").trim().toUpperCase(),L=ln==="7A"||ln==="7B"?ln:(ln===""||ln.startsWith("BOTH")||ln.includes("+"))?"Both":null;const a=pch(cAm>=0&&r[cAm]?r[cAm]:r[cA]),b=pch(cBm>=0&&r[cBm]?r[cBm]:r[cB]),act=actOf(r[cT]||""),st=stOf(r[cS]||""),d=cD>=0?pdate(r[cD]):today();let p=st==="C"?100:st==="NS"?0:st==="IP"?+(r[cP]||"").replace("%",""):null;
  if(!L||a==null||b==null||b<=a||a<0||b>NETEND+1e-6||!act||!st||!d||(st==="IP"&&!(p>0&&p<100))){bad.push(j+2);return}PG.entries.push({id:"e"+Date.now().toString(36)+j+Math.random().toString(36).slice(2,5),line:L,from:a,to:b,act,status:st,pct:p,date:d,note:cN>=0?(r[cN]||"").trim():""});ok++});
 if(ok)pgChanged();pfMsg("Imported "+ok+" row"+(ok===1?"":"s")+(bad.length?"; skipped rows "+bad.slice(0,12).join(", ")+(bad.length>12?"...":"")+" (check chainage, activity, status, % and date)":"")+(nsk?"; "+nsk+" row"+(nsk===1?"":"s")+" marked Sheet left out - they come from the daily sheet":"")+".",!bad.length)};rd.readAsText(file)}
function pgInit(){$("pform").addEventListener("submit",pfSubmit);$("pf_st").onchange=pfStatus;$("pf_date").value=today();$("pf_st").value="C";pfStatus();
 for(const id of["pf_from","pf_to"])$(id).addEventListener("blur",()=>{const v=pch($(id).value);if(v!=null)$(id).value=chs(v)});
 $("pf_file").onchange=e=>{const f=e.target.files[0];if(f)pgCsvIn(f);e.target.value=""}}

