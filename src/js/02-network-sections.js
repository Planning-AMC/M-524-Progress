/* ---------- WHOLE NETWORK CH 0+000 - 23+399.45: approval status, traced alignment, assumed profile ---------- */
const PVG={A:"#3c3c3c",H:"#808080",N:"#b4b4b4"};
const NETEND=NET.end,STC={A:"#1f6feb",H:"#a1887f",N:"#9aa3ab"},STCH={A:"#112528",H:"#8d6e63",N:"#8a949c"};
const STN={A:"APPROVED (Code B)",H:"ON HOLD",N:"NOT APPROVED"},STL={A:"Approved - Code B, Rev 01",H:"On hold - tie-in at Bedai PS not confirmed",N:"Not approved"};
function span(s){return s.to-s.from}
function sheetRec(ch){return NET.sheets[sheetOf(ch)-1]}
function stAt(ch){return sheetRec(ch).st}
function zoneOf(ch){for(const z of NET.zones)if(ch>=z[1]&&ch<=z[2])return z[0];return 5}
const DER={};
(function mergeNet(){for(const L of["7A","7B"]){const ln=M.lines[L],n=NET.lines[L];DER[L]=[ln.hz[1].ch,ln.hz[ln.hz.length-2].ch];
 const t0=ln.tab[0],t1=ln.tab[ln.tab.length-1],drw=PB==="drw";
 const ip=(P,ch)=>{if(ch<=P[0][0])return P[0];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];if(ch>=a[0]&&ch<=b[0]){const f=b[0]>a[0]?(ch-a[0])/(b[0]-a[0]):0;const e=(a[2]!=null&&b[2]!=null)?a[2]+(b[2]-a[2])*f:(a[2]!=null?a[2]:b[2]);return[ch,a[1]+(b[1]-a[1])*f,e,0,0,0,0,b[7]]}}return P[P.length-1]};
 let prof,prePts=[],pts;
 if(drw){/* Rev 13 default: tender levels at the chainage printed on each tender drawing (A-37, C-16) */
  const pr=PROD[L],dk=L==="7A"?"A7D":"D";prePts=pr.filter(r=>r[0]<t0.sta-1e-6);pts=pr.filter(r=>r[0]>t1.sta+1e-6);
  const PRE=prePts.concat([[t0.sta,t0.IL,t0.EGL,0,0,0,0,dk]]),POST=[[t1.sta,t1.IL,t1.EGL,0,0,0,0,"APP"]].concat(pts);
  prof=ch=>{const q=ip(ch<=t0.sta?PRE:POST,ch);return{il:q[1],egl:q[2],ps:q[7]}}}
 else{/* Rev 12 basis: tender levels matched to this route by position (A-33 to A-36) */
  const pr=PRO[L],s0=pr[0];pts=pr.slice(1);
  prof=ch=>{if(ch<=t0.sta){const f=ch/t0.sta;return{il:s0[1]+(t0.IL-s0[1])*f,egl:s0[2]+(t0.EGL-s0[2])*f,ps:"S"}}
   if(ch<pts[0][0]){const f=(ch-t1.sta)/(pts[0][0]-t1.sta);return{il:t1.IL+(pts[0][1]-t1.IL)*f,egl:t1.EGL+(pts[0][2]-t1.EGL)*f,ps:pts[0][7]}}
   const q=ip(pts,ch);return{il:q[1],egl:q[2],ps:q[7]}}}
 const src="Traced from CAD content in file 0102 (FOC drawings) - INDICATIVE (A-27); profile per the Profile row ("+(drw?"A-35, A-37, C-16":"A-33 to A-36")+")";
 const mk=(ch,E,N)=>{const q=prof(ch);return{ch,E,N,il:q.il,ps:q.ps,kind:"net",id:"",net:true,skip:false,sheet:sheetOf(ch),src}};
 const preV=n.pre.map(p=>({ch:p[0],E:p[1],N:p[2]})),postV=n.post.map(p=>({ch:p[0],E:p[1],N:p[2]}));
 ln.hz=preV.map(x=>({id:"",kind:"net",ch:x.ch,E:x.E,N:x.N})).concat(ln.hz,postV.map(x=>({id:"",kind:"net",ch:x.ch,E:x.E,N:x.N})));
 const extra=pts.map(r=>r[0]).filter(c=>c>t1.sta+1e-6&&!postV.some(v=>Math.abs(v.ch-c)<0.05));
 const extraPre=prePts.map(r=>r[0]).filter(c=>c<t0.sta-1e-6&&!preV.some(v=>Math.abs(v.ch-c)<0.05));
 const postN=postV.map(v=>mk(v.ch,v.E,v.N)).concat(extra.map(c=>{const p=posAt(L,c);return mk(c,p.E,p.N)})).sort((a,b)=>a.ch-b.ch);
 const preN=preV.map(v=>mk(v.ch,v.E,v.N)).concat(extraPre.map(c=>{const p=posAt(L,c);return mk(c,p.E,p.N)})).sort((a,b)=>a.ch-b.ch);
 ln.nodes=preN.concat(ln.nodes,postN);
 const row=(ch,il,egl,o)=>Object.assign({sta:ch,EGL:egl,IL:il,assumed:true,sheet:sheetOf(ch)},o||{});
 const tr=r=>row(r[0],r[1],r[2]!=null?r[2]:prof(r[0]).egl,{GRADE:r[3],ASPH:r[4],C_EGL:r[5],C_GRADE:r[6],ps:r[7],tch:r[8],tsh:r[9]});
 const preT=drw?prePts.map(tr):preV.map(v=>{const q=prof(v.ch);return row(v.ch,q.il,q.egl,{ps:"S"})});
 const postT=pts.map(tr);
 ln.tab=preT.concat(ln.tab,postT)}})();
function stRuns(s){const runs=[];for(const sh of NET.sheets){if(sh.to<=s.from+1e-6||sh.from>=s.to-1e-6)continue;const r=runs[runs.length-1];if(r&&r.st===sh.st)r.to=sh.to;else runs.push({st:sh.st,from:sh.from,to:sh.to})}return runs}
function shRange(r){const a=String(sheetOf(r.from+0.1)).padStart(2,"0"),b=String(sheetOf(r.to-0.1)).padStart(2,"0");return a===b?"sheet "+a:"sheets "+a+"-"+b}
function addNet3d(s){if(!on("yLB")||s.cham||s.typ)return;const L=lineOn("7B")?"7B":"7A";
 for(const r of stRuns(s)){const a=Math.max(r.from,s.from),b=Math.min(r.to,s.to),c=(a+b)/2,p=posAt(L,c);if(!p)continue;const t=sprite(STN[r.st]+" - "+shRange(r),STCH[r.st],r.st==="A"?"rgba(255,255,255,.92)":"rgba(240,240,240,.92)");t.scale.multiplyScalar(.65);t.userData.lp=4;t.position.copy(V(p.E,p.N,ilAt(L,c)+(span(s)>6000?40:8)));grp.add(t)}
}
function addNetPlan(svg,X,Y,k,s){if(s.typ)return;const g=el("g",{"data-keep":1},svg),L=lineOn("7B")?"7B":"7A",big=span(s)>6000;
 const nrm=(c)=>{const p=posAt(L,Math.max(0,c-3)),q=posAt(L,Math.min(NETEND,c+3));let dx=X(q.E)-X(p.E),dy=Y(q.N)-Y(p.N);const l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l]};
 for(const sh of NET.sheets){if(sh.to<s.from-1e-6||sh.from>s.to+1e-6)continue;
  if(sh.from>=s.from-1e-6&&sh.from<=s.to+1e-6){const p=posAt(L,sh.from),n=nrm(sh.from);el("line",{x1:X(p.E)-n[0]*10,y1:Y(p.N)-n[1]*10,x2:X(p.E)+n[0]*10,y2:Y(p.N)+n[1]*10,stroke:"#112528","stroke-width":1.2},g)}
  const a=Math.max(sh.from,s.from),b=Math.min(sh.to,s.to);if(b-a<(big?1:30))continue;const c=(a+b)/2,p=posAt(L,c),n=nrm(c),off=big?11:26;const x=X(p.E)+n[0]*off,y=Y(p.N)+n[1]*off;
  const t=big?sh.id:"Sheet "+sh.id,w=big?16:t.length*6.1+12;const gb=el("g",{"data-lp":4},g);const r=el("rect",{x:x-w/2,y:y-8,width:w,height:15,rx:7,fill:"#112528",opacity:.95},gb);el("text",{x,y:y+3.5,"font-size":big?9:10,"font-weight":700,"text-anchor":"middle",fill:"#fff"},gb,t);
  clickable(r,{title:"Sheet "+sh.id+" of 47 - "+STN[sh.st],status:sh.st==="A"?"M":sh.st,rows:[["Status",STL[sh.st]],["Chainage",chs(sh.from)+" to "+chs(sh.to)],["Zone","Zone "+sh.zones.join(" / ")+" (SD-147)"],["Drawings","MGCC-M524-SD-131/"+(+sh.id)+" (7A) and SD-127/"+(+sh.id)+" (7B)"+(sh.st==="A"?" Rev 01, Code B":" - not in the folder")]]})}
 if(big&&on("yLB"))for(const z of NET.zones){const c=(z[1]+z[2])/2,p=posAt(L,c),n=nrm(c);el("text",{x:X(p.E)-n[0]*34,y:Y(p.N)-n[1]*34,"font-size":12,"font-weight":700,"text-anchor":"middle",fill:"#5B493C","data-lp":5},g,"ZONE-0"+z[0])}}
function addNetProf(svg,X,Y,s,L,top,bot,lft,rgt){if(s.typ||s.cham)return;const g=el("g",{"data-keep":1},svg);
 for(const sh of NET.sheets){const a=Math.max(sh.from,s.from),b=Math.min(sh.to,s.to);if(b-a<1e-6)continue;const x0=X(a),x1=X(b);const r=el("rect",{x:x0,y:bot+17,width:Math.max(1,x1-x0-0.6),height:9,fill:"#112528"},g);
  clickable(r,{title:"Sheet "+sh.id+" of 47 - "+STN[sh.st],status:sh.st==="A"?"M":sh.st,rows:[["Status",STL[sh.st]],["Chainage",chs(sh.from)+" to "+chs(sh.to)],["Zone","Zone "+sh.zones.join(" / ")]]});
  if(x1-x0>17)el("text",{x:(x0+x1)/2,y:bot+24.5,"font-size":7.5,"font-weight":700,"text-anchor":"middle",fill:"#fff",style:"pointer-events:none"},g,sh.id)}
 psStrip(g,X,s,L,lft,bot,top,Y)}
function profTitle(s,ln){if(isAll(s))return ln.dwg+"/"+sheetOf(s.from+0.1)+" to /"+sheetOf(s.to-0.1)+(span(s)>3000+1?" (only /4 to /9 approved, Rev 01)":" Rev 01");const sh=+(s.sheet||s.id);const st=NET.sheets[sh-1].st;return ln.dwg+"/"+sh+(st==="A"?" Rev 01":" - "+STN[st]+" - indicative")}
let STG=null;
function addStatusBand3d(s){STG=null;if(s.cham||s.typ||span(s)<=3000+1)return;const Wd=span(s)>6000?30:8,g=new THREE.Group();const L=lineOn("7B")?"7B":"7A";
 for(const r of stRuns(s)){const c1=Math.max(r.from,s.from),c2=Math.min(r.to,s.to);const cs=[c1];for(let c=Math.ceil(c1/25)*25;c<c2;c+=25)if(c>c1+1e-6)cs.push(c);for(const h of M.lines[L].hz)if(h.ch>c1+1e-6&&h.ch<c2-1e-6)cs.push(h.ch);cs.push(c2);cs.sort((a,b)=>a-b);
  const P=cs.map(c=>posAt(L,c)),pos=[],idx=[];cs.forEach((c,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(cs.length-1,i+1)];let dx=b.E-a.E,dy=b.N-a.N;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const z=(eglAt(L,c)||ilAt(L,c)+3)+0.1;for(const sd of[-1,1]){const v=V(P[i].E-dy*Wd/2*sd,P[i].N+dx*Wd/2*sd,z);pos.push(v.x,v.y,v.z)}if(i){const k=(i-1)*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}});
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:PV()?PVG[r.st]:r.st==="A"?COL["7A"]:STCH[r.st],side:THREE.DoubleSide,transparent:true,opacity:PV()?.55:r.st==="A"?.85:.6,depthWrite:false}));m.renderOrder=2;m.userData.noEdge=true;
  m.userData.info={title:STN[r.st]+" - "+shRange(r),status:r.st==="A"?"M":r.st,rows:[["Status",STL[r.st]],["Chainage",chs(r.from)+" to "+chs(r.to)]]};pick.push(m);g.add(m)}
 STG=g;grp.add(g)}
function stLod(){if(STG&&cam){const v=cam.position.distanceTo(ctl.target)>130;if(STG.visible!==v){STG.visible=v;need=true}}}
const SECS=[{id:"NET",name:"Whole network",from:0,to:NETEND,net:true,grp:"ov",sub:"CH 0+000 - 23+399.45 | sheets 01-47 | approved and unapproved"},{id:"ALL",name:"Approved span",from:1500,to:4500,grp:"ov",st:"A",sub:"CH 1+500 - 4+500 | sheets 04-09 | Code B"}]
 .concat(NET.sheets.map(sh=>{const m=M.sheets.find(x=>x.id===sh.id);return{id:sh.id,name:"Sheet "+sh.id,from:sh.from,to:sh.to,grp:"ch",st:sh.st,sheet:sh.id,sub:"CH "+chs(sh.from).replace(".00","")+" - "+chs(sh.to).replace(".00","")+" | Zone "+sh.zones.join("/")+(m?" | "+m.dwg7A.replace("MGCC-M524-","")+" & "+m.dwg7B.replace("MGCC-M524-",""):"")}}))
 .concat(["AV-02","AV-03"].map(id=>{const n=M.lines["7A"].nodes.find(x=>x.id===id);return{id,name:"A.V Chamber-"+id.slice(3)+" (detail)",from:n.ch-12,to:n.ch+12,cham:true,grp:"cm",sheet:("0"+n.sheet).slice(-2),sub:"CH "+chs(n.ch)+" | MGCC-M524-SD-123 Rev 01 on SD-131/"+n.sheet+" & SD-127/"+n.sheet}})).concat([{id:"TYP",name:"Combined Washout Chamber (typical)",grp:"cm",sub:"MGCC-M524-SD-124 Rev 01 | not located on the line",typ:true}]);
SECS.splice(SECS.findIndex(s=>s.id==="AV-03"),0,{id:"IC-01",name:"IC-01 Valve Chamber (detail)",from:1988,to:2012,cham:true,ic:true,grp:"cm",ph:true,sheet:"04",sub:"CH 2+000 | placeholder layout"});
SECS.unshift({id:"PROG",name:"Progress entry",from:0,to:NETEND,prog:true,grp:"pr",sub:"Pipeline progress by chainage - from the daily sheet or typed"});
SECS.splice(1,0,{id:"CHK",name:"Chamber checklist",from:0,to:NETEND,prog:true,grp:"pr",sub:"10 chambers"});
let S={sec:"NET",view:"v3d",ve:1,base:"none",op:0.75,zoom:null,span:null,legend:false,det:false};
const DET=()=>!!S.det;
const E0=M.lines["7A"].hz[0].E, N0=M.lines["7A"].hz[0].N, L0=40;
const $=id=>document.getElementById(id);
const on=id=>$(id).checked;
let CUR=null;function sec(){return CUR||SECS.find(s=>s.id===S.sec)}
function lineOn(L){return on("l"+L)}
function nodesOf(L){return M.lines[L].nodes.filter(n=>!n.skip)}
function posAt(L,ch){const h=M.lines[L].hz;for(let i=0;i<h.length-1;i++){const a=h[i],b=h[i+1];if(ch>=a.ch-1e-6&&ch<=b.ch+1e-6){const t=(ch-a.ch)/(b.ch-a.ch);return{E:a.E+(b.E-a.E)*t,N:a.N+(b.N-a.N)*t}}}return null}
function ilAt(L,ch){const n=nodesOf(L);for(let i=0;i<n.length-1;i++){const a=n[i],b=n[i+1];if(ch>=a.ch-1e-6&&ch<=b.ch+1e-6){if(b.ch===a.ch)return a.il;return a.il+(b.il-a.il)*(ch-a.ch)/(b.ch-a.ch)}}return null}
function eglAt(L,ch){const t=M.lines[L].tab;for(let i=0;i<t.length-1;i++){const a=t[i],b=t[i+1];if(ch>=a.sta&&ch<=b.sta)return a.EGL+(b.EGL-a.EGL)*(ch-a.sta)/(b.sta-a.sta)}return null}
function isDerived(L,c1,c2){if(c2<=1500+1e-6||c1>=4500-1e-6)return false;return(c1>=1500-1e-6&&c2<=DER[L][0]+1e-6)||(c1>=DER[L][1]-1e-6&&c2<=4500+1e-6)}
function sheetOf(ch){return Math.min(47,Math.max(1,Math.floor(ch/500)+1))}
const CH={
 "AV-02":{name:"A.V Chamber-02 (combined air valve chamber)",kind:"av",cl:{"7A":56.510,"7B":56.510},note:"CL=56.510, IL=51.810 on SD-131/4 and SD-127/4 (plan and profile agree)"},
 "AV-03":{name:"A.V Chamber-03 (combined air valve chamber)",kind:"av",cl:{"7A":50.135,"7B":50.135},note:"7A: CL=50.135, IL=45.435 (SD-131/7). 7B: profile CL=50.135 IL=45.435; plan CL=50.409 IL=45.687 - CONFLICT C-01",conf:{"7B":1}}};
function segs(L){const n=nodesOf(L),s=sec(),o=[];for(let i=0;i<n.length-1;i++){const a=n[i],b=n[i+1];if(b.ch-a.ch<1e-6)continue;if(b.ch<=s.from||a.ch>=s.to)continue;o.push([a,b])}return o}
function clipCh(c){const s=sec();return c>=s.from-1e-6&&c<=s.to+1e-6}
function pipeInfo(L,a,b){const d=isDerived(L,a.ch,b.ch),ln=M.lines[L];const sh=sheetOf((a.ch+b.ch)/2);
 return {title:"Line "+L+" pipe DN"+ln.dn+" GRE",status:d?"D":"M",rows:[["Chainage",chs(a.ch)+" to "+chs(b.ch)],["Plan length (m)",f2(b.ch-a.ch)],["Diameter (mm)",ln.dn+" (nominal, A-01)"],["Invert level start / end (m)",f2(a.il)+" / "+f2(b.il)],["Crown level start / end (m)",f2(a.il+ln.dn/1000)+" / "+f2(b.il+ln.dn/1000)],["Gradient (%)",f2((b.il-a.il)/(b.ch-a.ch)*100)],["Existing ground at start (m)",f2(eglAt(L,a.ch))],["Cover from EGL at start (m)",f2(eglAt(L,a.ch)-a.il-ln.dn/1000)],["E, N start",f2(a.E)+", "+f2(a.N)],["Drawing",ln.dwg+"/"+sh+" Rev 01"],["Level source",a.src],["Alignment source",d?"DERIVED: bearing of adjacent coordinated span extended (A-03, gap G-01)":"Straight between coordinated points on "+ln.dwg+" plan (A-02)"]]}}
