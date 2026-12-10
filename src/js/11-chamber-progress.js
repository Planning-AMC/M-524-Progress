/* ---------- Rev 18: chamber progress shown on the chamber elements (A-43) ---------- */
const CKEL={AV:{beam:["AV02"],stub:["AV03"],struct:["AV04","AV05"],red:["AV06"],gv:["AV06"],arv:["AV06"],roof:["AV07"],cover:["AV07"]},
 IC:{blind:["IC02"],base:["IC03","IC04"],struct:["IC05","IC06"],mov:["IC07"],act:["IC07"],sup:["IC07"],tee:["IC08"],pud:["IC08"],dj:["IC08"],joint:["IC08"],flange:["IC08"],pipe:["IC08"],roof:["IC09"],onward:["IC10"],cover:["IC11"]}};
CKEL.AV.all=CKT.AV.lines.map(l=>l.k);CKEL.IC.all=CKT.IC.lines.map(l=>l.k);
const CKPIT={AV:["AV01","AV08"],IC:["IC01","IC12"]},CKPM=0.3;
const CKELD={C:{c:"#2E9E44",h:false},IP:{c:"#EF6925",h:true},OH:{c:PRED,h:false}};
function ckKeyAV(p){p=String(p||"").toLowerCase();if(p.includes("combined"))return"all";if(p.includes("beam"))return"beam";if(p.includes("wall"))return"struct";if(p.includes("cover slab"))return"roof";if(p.includes("cover"))return"cover";return null}
function ckElSt(id,keys){const L=ckLines(id);let n=0,c=0,go=0,oh=0;for(const k of keys){const l=L.find(x=>x.k===k);if(!l)continue;const v=ckGet(id,l);n++;if(v.st==="C")c++;if(v.st==="IP"||v.st==="C")go++;if(v.st==="OH")oh++}
 if(!n)return null;if(oh)return"OH";if(c===n)return"C";if(go)return"IP";return null}
function ckElDisp(ck){const st=ckElSt(ck.id,ck.keys);return st?CKELD[st]:null}
function ckElTxt(id,keys){const L=ckLines(id);return keys.map(k=>{const l=L.find(x=>x.k===k),v=ckGet(id,l);return l.n+". "+esc(l.t)+": <b>"+CKST[v.st]+"</b>"+(v.s?" &middot; "+fdate(v.s)+(v.f?" to "+fdate(v.f):""):"")}).join("<br>")}
function ckTag(i,id,ty,key){const keys=key&&CKEL[ty]&&CKEL[ty][key];if(!i||!keys)return i;i.ck={id,keys};i.rows=(i.rows||[]).filter(r=>r[0]!=="Progress");if(ckShow()&&key!=="all")i.rows.unshift(["Progress",ckElTxt(id,keys)]);return i}
function avInfo(c,part){return ckTag(avInfo0(c,part),c.id,"AV",ckKeyAV(part))}
function avItemInfo(c,it){return ckTag(avItemInfo0(c,it),c.id,"AV",it.kind)}
function icElInfo(c,e){return ckTag(icElInfo0(c,e),"IC-01","IC",e.k)}
function icItemInfo(c,it,a){return ckTag(icItemInfo0(c,it,a),"IC-01","IC",it.st==="A"?"onward":it.k)}
/* 2D: called from clickable() - recolours a drawn element when its linked activities have started */
function ckPaint(e,i){if(!i||!i.ck||!ckShow())return;const d=ckElDisp(i.ck);if(!d)return;const t=e.tagName.toLowerCase(),f=e.getAttribute("fill"),pat=d.h?"url(#hp-CK)":d.c;
 if(t==="line"||t==="polyline"||(t==="path"&&(!f||f==="none")))e.setAttribute("stroke",pat);
 else if(f==="none"){e.setAttribute("stroke",d.c);e.setAttribute("stroke-width",Math.max(2,+(e.getAttribute("stroke-width")||1)))}
 else e.setAttribute("fill",pat);
 if(+(e.getAttribute("opacity")||1)<0.85)e.setAttribute("opacity",0.85);e.setAttribute("data-prog",1)}
/* excavation pit: excavation (first line) and backfilling (last line) */
function ckPitDisp(id){const c=ckCh(id);if(!c||!CKPIT[c.ty])return null;const L=ckLines(id),P=CKPIT[c.ty],g=k=>ckGet(id,L.find(x=>x.k===k)),e=g(P[0]),b=g(P[1]);
 if(e.st==="OH"||b.st==="OH")return{c:PRED,h:false};
 if(b.st==="C"||b.st==="IP")return{c:PACT.BF.c,h:b.st==="IP",p:"BF"};
 if(e.st==="C"||e.st==="IP")return{c:PACT.EXC.c,h:e.st==="IP",p:"EXC"};return null}
function ckPitExt(id){const m=CKPM;if(id==="IC-01"){const c=IC,e=c.w+ICP.proj+0.05+m;return{x0:c.o0-e,x1:c.o1+e,y0:c.a0-e,y1:c.a1+e,z0:c.blind0,z1:Math.max(c.cl,c.egl==null?c.cl:c.egl)}}
 const c=AVC.find(x=>x.id===id);if(!c)return null;const g=eglAt("7A",c.ch["7A"]);return{x0:-1.5-m,x1:1.5+m,y0:-2.6-m,y1:2.6+m,z0:Math.min(c.a.il,c.b.il),z1:Math.max(c.cl,g==null?c.cl:g)}}
function ckPitInfo(id){const c=ckCh(id),L=ckLines(id),P=CKPIT[c.ty],r=k=>{const l=L.find(x=>x.k===k),v=ckGet(id,l);return"<b>"+CKST[v.st]+"</b>"+(v.s?" &middot; "+fdate(v.s)+(v.f?" to "+fdate(v.f):""):"")};
 return{title:c.name+" - excavation",status:"G",rows:[["Excavation",r(P[0])],["Backfilling",r(P[1])],ckRow(id)]}}
function ckPitA(id){if(!ckShow()||!on("yCH"))return null;const d=ckPitDisp(id);if(!d)return null;return{fill:d.h?"url(#hp-"+d.p+")":d.c,"fill-opacity":d.h?0.7:0.3,stroke:d.c,"stroke-width":1.4,"stroke-dasharray":"6 3","data-prog":1}}
function ckPitPlan(svg,id,poly){const a=ckPitA(id),x=ckPitExt(id);if(!a||!x)return;const e=el("polygon",Object.assign({points:poly(x.x0,x.x1,x.y0,x.y1)},a),svg);clickable(e,ckPitInfo(id))}
function ckPitR(svg,id,u0,u1,v0,v1){const a=ckPitA(id);if(!a)return;const e=el("rect",Object.assign({x:Math.min(u0,u1),y:Math.min(v0,v1),width:Math.max(1,Math.abs(u1-u0)),height:Math.max(1,Math.abs(v1-v0))},a),svg);clickable(e,ckPitInfo(id))}
/* 3D */
function ckMat(d,op){const k="ck"+d.c+(d.h?"h":"")+"|"+op;if(!PMAT[k])PMAT[k]=new THREE.MeshLambertMaterial(Object.assign(d.h?{map:hatchT(d.c),color:new THREE.Color(0.64,0.64,0.64)}:{color:new THREE.Color(d.c).multiplyScalar(0.64)},op<1?{transparent:true,opacity:op}:{}));return PMAT[k]}
function ckPaint3d(id){const g=CHG[id];if(!g)return;g.traverse(o=>{if(!o.isMesh)return;const i=o.userData.info;if(!i||!i.ck)return;const d=ckElDisp(i.ck);if(!d)return;const tr=o.material&&o.material.transparent&&o.material.opacity<1;o.material=ckMat(d,tr?(d.h?0.55:0.45):1)})}
function hatchTA(c){const k=c+"|a";if(!HTX[k]){const cv=document.createElement("canvas");cv.width=cv.height=64;const x=cv.getContext("2d");x.strokeStyle=c;x.lineWidth=13;for(let j=-64;j<=128;j+=32){x.beginPath();x.moveTo(j,0);x.lineTo(j+64,64);x.stroke()}const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;HTX[k]=t}return HTX[k]}
function ckPit3d(id,g){if(!on("yCH"))return;const d=ckPitDisp(id),x=ckPitExt(id);if(!d||!x)return;const kM="pit"+d.c+(d.h?"h":""),kL="pitl"+d.c;
 const rp=Math.max(1,Math.round(Math.max(x.x1-x.x0,x.y1-x.y0,x.z1-x.z0)/1.2)),kT=d.c+"|a|"+rp,kH=kM+"|"+rp;
 if(d.h&&!HTX[kT]){const t=hatchTA(d.c).clone();t.needsUpdate=true;t.repeat.set(rp,rp);HTX[kT]=t}
 if(!PMAT[kH])PMAT[kH]=new THREE.MeshBasicMaterial(Object.assign(d.h?{map:HTX[kT],opacity:0.45}:{color:d.c,opacity:0.2},{transparent:true,depthWrite:false,side:THREE.DoubleSide}));
 if(!PMAT[kL])PMAT[kL]=new THREE.LineBasicMaterial({color:d.c});
 let geo,pos,rot;if(id==="IC-01"){const c=IC;geo=new THREE.BoxGeometry(x.y1-x.y0,x.z1-x.z0,x.x1-x.x0);pos=icV(c,(x.x0+x.x1)/2,(x.y0+x.y1)/2,(x.z0+x.z1)/2);rot=Math.atan2(c.uy,c.ux)}
 else{const c=AVC.find(q=>q.id===id);geo=new THREE.BoxGeometry(x.x1-x.x0,x.z1-x.z0,x.y1-x.y0);const p=avEN(c,(x.x0+x.x1)/2,(x.y0+x.y1)/2);pos=V(p[0],p[1],(x.z0+x.z1)/2);rot=Math.atan2(c.uy,c.ux)}
 const m=new THREE.Mesh(geo,PMAT[kH]);m.position.copy(pos);m.rotation.y=rot;m.renderOrder=3;m.userData.noEdge=true;m.userData.pit=true;m.userData.info=ckPitInfo(id);pick.push(m);
 const e=new THREE.LineSegments(new THREE.EdgesGeometry(geo),PMAT[kL]);e.userData.noEdge=true;m.add(e);g.add(m)}
