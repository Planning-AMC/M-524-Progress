/* ---------- 3D ---------- */
let HEMI=null,R,scene,cam,ctl,grp,pick=[],ray=new THREE.Raycaster(),lblLayer=[];
function init3d(){const el=$("v3d");R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(Math.min(2,devicePixelRatio));R.setClearColor(0xf7f3ef);el.appendChild(R.domElement);
 scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(40,1,0.5,40000);ctl=new THREE.OrbitControls(cam,R.domElement);ctl.enableDamping=true;ctl.addEventListener("change",()=>need=true);
 HEMI=new THREE.HemisphereLight(0xffffff,0x998877,.95);scene.add(HEMI);const dl=new THREE.DirectionalLight(0xffffff,.6);dl.position.set(300,800,400);scene.add(dl);
 new ResizeObserver(rs).observe(el);rs();
 let dn=null;R.domElement.addEventListener("pointerdown",e=>dn=[e.clientX,e.clientY]);
 R.domElement.addEventListener("pointerup",e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>4)return;const r=R.domElement.getBoundingClientRect();const m=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(m,cam);const h=ray.intersectObjects(pick,false).filter(x=>{for(let o=x.object;o;o=o.parent)if(!o.visible)return false;return true});if(h.length){const h0=h.find(x=>!x.object.userData.pit)||h[0];const o=h0.object,inf=o.userData.infoAt?o.userData.infoAt(h0):o.userData.info;let act=null;if(spanStep()&&!isChamberObj(o)){const ch=chFromHit(h[0].point),sp=ch==null?null:spanOf(ch);if(sp)act={label:"Zoom to section",sub:"CH "+spanLabel(sp.a,sp.b)+" - "+(sp.st===500?"Sheet "+String(sheetOf(sp.a+0.1)).padStart(2,"0")+", 500 m span":"100 m span"),fn:()=>{hideInfo();spanTo(sp.a,sp.b,true)}}}if(!act){const cid=ckIdOf(o);if(cid)act=ckAct(cid)}showInfo(inf,act)}else hideInfo()});
 (function loop(){requestAnimationFrame(loop);flyStep();ctl.update();pgLod();stLod();if(need){navWatch();lblLayout();R.render(scene,cam);need=false}})();}
let need=true;
function rs(){const el=$("v3d");const w=el.clientWidth||800,h=el.clientHeight||600;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();need=true}
function V(E,N,z){return new THREE.Vector3(E-E0,(z-L0),-(N-N0))}
function cylBetween(p,q,r,mat,info,rs=14){const d=new THREE.Vector3().subVectors(q,p),len=d.length();const g=new THREE.CylinderGeometry(r,r,len,rs,1,false);const m=new THREE.Mesh(g,mat);m.position.copy(p).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());if(info){m.userData.info=info;pick.push(m)}return m}
function sprite(txt,color="#112528",bg="rgba(255,255,255,.9)"){if(PV()){color="#333";bg="rgba(255,255,255,.92)"}const c=document.createElement("canvas"),x=c.getContext("2d");const fs=30;x.font="600 "+fs+"px Segoe UI,Arial";const w=x.measureText(txt).width+18;c.width=w;c.height=fs+14;x.font="600 "+fs+"px Segoe UI,Arial";x.fillStyle=bg;x.fillRect(0,0,w,c.height);x.strokeStyle=color;x.lineWidth=2;x.strokeRect(1,1,w-2,c.height-2);x.fillStyle=color;x.textBaseline="middle";x.fillText(txt,9,c.height/2+1);const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,sizeAttenuation:false}));s.scale.set(w/c.height*0.026,0.026,1);s.renderOrder=10;return s}
const mats={};function mat(c,o){if(PV())return matPV(o);const k=c+"|"+(o||1);if(!mats[k])mats[k]=new THREE.MeshLambertMaterial({color:c,transparent:!!o&&o<1,opacity:o||1});return mats[k]}
function build3d(){R.setClearColor(PV()?0xffffff:0xf7f3ef);if(HEMI)HEMI.groundColor.set(PV()?0x8c8c8c:0x998877);document.body.classList.toggle("pv",PV());if(grp){scene.remove(grp);disposeGroup(grp)}grp=new THREE.Group();pick=[];CHG={};const s=sec();
 if(s.typ){buildTyp3d()}else{
 addBase3d(s);
 addProg3d(s);addProgGround3d(s);
 if(on("yCH"))for(const c of AVC)if(clipCh(c.ch["7A"]))addAv3d(c);
 if(on("yCH")&&clipCh(IC.ch))addIc3d(IC);addCk3d(s);
 for(const L of ["7A","7B"]){if(!lineOn(L))continue;const ln=M.lines[L],r=ln.dn/2000;
  pipeTubes(L,r);
  if(on("yRZ")&&!PV())for(const z of ln.rz){const c1=Math.max(z.from,s.from),c2=Math.min(z.to,s.to);if(c2<=c1)continue;const cs=[c1].concat(nodesOf(L).map(n=>n.ch).filter(c=>c>c1&&c<c2),[c2]);
   for(let i=0;i<cs.length-1;i++){if(cs[i+1]-cs[i]<1e-6)continue;const p=posAt(L,cs[i]),q=posAt(L,cs[i+1]);grp.add(cylBetween(V(p.E,p.N,ilAt(L,cs[i])+r),V(q.E,q.N,ilAt(L,cs[i+1])+r),r+0.07,mat(COL.rz,0.5),{title:"Restrained pipe zone - Line "+L+" at "+z.bend,status:z.flag?"C":"M",rows:[["Chainage",chs(z.from)+" to "+chs(z.to)],["Restrained length (m)",f2(z.to-z.from)],["Source",ln.dwg+" profile: "+z.src],["Flag",z.flag||"-"]]}))}}
  if(on("yCH"))for(const n of ln.nodes){if(!clipCh(n.ch))continue;
   if(n.kind==="bend"){const sp=new THREE.Mesh(new THREE.SphereGeometry(r+0.22,16,12),mat(COL.bend));sp.position.copy(V(n.E,n.N,n.il+r));sp.userData.info={title:"Bend "+n.id+" - "+n.ang+" deg - Line "+L,status:"M",rows:[["Chainage",chs(n.ch)],["E, N",f2(n.E)+", "+f2(n.N)],["Invert level (m)",f2(n.il)],["Angle (label)",n.ang+" deg"],["Size (mm)",ln.dn],["Drawing",ln.dwg+"/"+n.sheet+" Rev 01"],["Source",n.src],["Not drawn","Fitting radius / leg lengths (gap G-05). Shown as a point marker."]]};pick.push(sp);grp.add(sp);if(on("yLB")&&(L==="7A"||!lineOn("7A"))){const t=sprite(n.ang+"° "+chs(n.ch),COL.bend);t.userData.lp=3;t.position.copy(V(n.E,n.N,n.il+r+2.2));grp.add(t)}}
}
  if(on("yGL")){const pts=[];for(const t of ln.tab){if(t.sta<s.from||t.sta>s.to)continue;const p=posAt(L,t.sta);pts.push(V(p.E,p.N,t.EGL))}const g=new THREE.BufferGeometry().setFromPoints(pts);grp.add(new THREE.Line(g,new THREE.LineBasicMaterial({color:PV()?"#888":COL.egl})))}
  if(on("yLB")&&(L==="7A"||!lineOn("7A"))){const rk=span(s)>6000?[2000,1000,500]:isAll(s)?[500,100]:s.cham?[5]:[100,50],step=rk[rk.length-1];for(let c=Math.ceil(s.from/step)*step;c<=s.to;c+=step){const p=posAt(L,c);if(!p)continue;const t=sprite(chs(c).replace(".00",""),"#333","rgba(255,255,255,.75)");t.scale.multiplyScalar(.72);const ri=Math.max(0,rk.findIndex(q=>Math.abs(c/q-Math.round(c/q))<1e-9));t.userData.lp=ri?3.5+0.1*ri:1;if(ri)t.userData.lod=rk[ri]*6;t.position.copy(V(p.E,p.N,ilAt(L,c)-1.6));grp.add(t)}}
 }}
 if(PV())addEdges(grp);grp.scale.y=s.typ?1:S.ve;if(!s.typ&&S.ve!==1)grp.traverse(o=>{if(o.isSprite)o.scale.y/=S.ve});scene.add(grp);lblCollect();mark3d();const fk=S.sec+'|'+S.ve;if(fk!==lastFit){lastFit=fk;fit();if(S.zoom&&!s.cham)flyTo(S.zoom,false);if(S.span)spanTo(S.span.a,S.span.b,false)}need=true}
let lastFit='';
function tv(x,y,z){return new THREE.Vector3(x,z,-y)}
function buildTyp3d(){const cm={struct:"#b9b3ab",pipe:"#1f6feb",tee:"#555",mov:"#d62828",valve:"#c2185b",dj:"#6d4c41",bend:"#555",flap:"#2e7d32"};
 for(const p of TYP){let m;const info={title:(p.t==="cyl"?"Item "+p.id+" - ":"")+p.name,status:p.status,rows:[["Size (mm)",p.size||"-"],["Pressure rating",p.pn||"-"],["Dimension basis",p.dims],["Drawing",p.src],["Local position (m)",p.t==="cyl"?"x "+f2(p.p[0])+" to "+f2(p.q[0])+", y "+f2(p.p[1])+" to "+f2(p.q[1])+", axis level "+f2(p.q[2])+" above floor":"x "+f2(p.a[0])+" to "+f2(p.b[0])+", y "+f2(p.a[1])+" to "+f2(p.b[1])]]};
  if(p.t==="box"){const sx=p.b[0]-p.a[0],sy=p.b[1]-p.a[1],sz=p.b[2]-p.a[2];m=new THREE.Mesh(new THREE.BoxGeometry(sx,sz,sy),mat(cm.struct,p.id.startsWith("WALL")?0.38:0.9));m.position.copy(tv((p.a[0]+p.b[0])/2,(p.a[1]+p.b[1])/2,(p.a[2]+p.b[2])/2));m.userData.info=info;pick.push(m)}
  else{const c=p.cat==="pipe"?(p.d>=1.2?COL["7B"]:p.d>=0.9?COL["7A"]:"#607d8b"):cm[p.cat];m=cylBetween(tv(...p.p),tv(...p.q),p.d/2,mat(c),info,24);
   if(on("yLB")&&p.cat!=="pipe"){const t=sprite(p.id,"#112528");t.scale.multiplyScalar(.8);const mid=tv((p.p[0]+p.q[0])/2,(p.p[1]+p.q[1])/2,Math.max(p.p[2],p.q[2])+p.d/2+0.35);t.position.copy(mid);grp.add(t)}}
  grp.add(m)}
 if(DET()){const t=sprite("Depth VARIOUS","#EF6925");t.position.copy(tv(3,4.7,4.4));grp.add(t)}}
function fit(){if(!grp)return;const s0=sec();const b=new THREE.Box3().setFromObject(grp),c=b.getCenter(new THREE.Vector3()),sz=b.getSize(new THREE.Vector3());const d=Math.max(sz.x,sz.z,sz.y*2)*0.5/Math.tan(cam.fov*Math.PI/360)*(s0.typ?1.05:0.8)+5;ctl.target.copy(c);const s=sec();if(s.typ)cam.position.set(c.x-d*.55,c.y+d*.6,c.z+d*.75);else cam.position.set(c.x+d*0.1,c.y+d*0.6,c.z+d*0.8);cam.near=d/2000;cam.far=d*20;cam.updateProjectionMatrix();ctl.update();need=true;if(S.sec==="PROG"||S.sec==="CHK")fitFrame()}
