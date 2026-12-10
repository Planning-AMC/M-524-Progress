/* ---------- Rev 6 performance: merged pipe tubes, outlines, dispose, build-on-demand ---------- */
// B: one tube mesh per run of consecutive segments; click info per segment through faceIndex
function tubeGeo(pairs,r,rs,uvL){const pos=[],nor=[],uv=[],idx=[],F=[],map=[];let acc=0;const Y=new THREE.Vector3(0,1,0),X=new THREE.Vector3(1,0,0);
 pairs.forEach(([p,q],j)=>{const d=new THREE.Vector3().subVectors(q,p),len=d.length();if(len<1e-6)return;d.divideScalar(len);
  const a=new THREE.Vector3().crossVectors(d,Math.abs(d.y)>0.99?X:Y).normalize(),b=new THREE.Vector3().crossVectors(d,a).normalize();const base=pos.length/3;
  for(let e=0;e<2;e++){const c=e?q:p;for(let k=0;k<=rs;k++){const t=k/rs*Math.PI*2,ct=Math.cos(t),st=Math.sin(t),nx=a.x*ct+b.x*st,ny=a.y*ct+b.y*st,nz=a.z*ct+b.z*st;pos.push(c.x+nx*r,c.y+ny*r,c.z+nz*r);nor.push(nx,ny,nz);uv.push(k/rs*3,(acc+(e?len:0))/(uvL||1))}}
  for(let k=0;k<rs;k++){const i0=base+k,i1=i0+1,j0=base+rs+1+k,j1=j0+1;idx.push(i0,i1,j0,i1,j1,j0)}
  F.push({p,q,d,a,b});map.push(j);acc+=len});
 const n=F.length,nSide=n*rs*2;
 if(n){const cap=(c,a,b,d,end)=>{const ci=pos.length/3;pos.push(c.x,c.y,c.z);nor.push(end?d.x:-d.x,end?d.y:-d.y,end?d.z:-d.z);uv.push(0,0);const s0=pos.length/3;
   for(let k=0;k<=rs;k++){const t=k/rs*Math.PI*2,ct=Math.cos(t),st=Math.sin(t);pos.push(c.x+(a.x*ct+b.x*st)*r,c.y+(a.y*ct+b.y*st)*r,c.z+(a.z*ct+b.z*st)*r);nor.push(end?d.x:-d.x,end?d.y:-d.y,end?d.z:-d.z);uv.push(0,0)}
   for(let k=0;k<rs;k++)end?idx.push(ci,s0+k,s0+k+1):idx.push(ci,s0+k+1,s0+k)};
  cap(F[0].p,F[0].a,F[0].b,F[0].d,false);cap(F[n-1].q,F[n-1].a,F[n-1].b,F[n-1].d,true)}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeBoundingSphere();
 return{geo:g,F,map,n,nSide}}
// C: Progress view outline drawn directly: 4 lines along the pipe, rings at the ends and at bends
function tubeOutline(T,r,rs){const v=[],P=(c,a,b,t)=>{const ct=Math.cos(t),st=Math.sin(t);return[c.x+(a.x*ct+b.x*st)*r,c.y+(a.y*ct+b.y*st)*r,c.z+(a.z*ct+b.z*st)*r]};
 const ring=(c,a,b)=>{for(let k=0;k<rs;k++)v.push(...P(c,a,b,k/rs*Math.PI*2),...P(c,a,b,(k+1)/rs*Math.PI*2))};const F=T.F;if(!F.length)return null;
 F.forEach((f,i)=>{for(const t of[0,Math.PI/2,Math.PI,Math.PI*1.5])v.push(...P(f.p,f.a,f.b,t),...P(f.q,f.a,f.b,t));
  const nx=F[i+1];if(nx&&(f.d.angleTo(nx.d)>0.05||f.q.distanceTo(nx.p)>0.01)){ring(f.q,f.a,f.b);ring(nx.p,nx.a,nx.b)}});
 ring(F[0].p,F[0].a,F[0].b);ring(F[F.length-1].q,F[F.length-1].a,F[F.length-1].b);
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(v,3));const l=new THREE.LineSegments(g,EMAT);l.userData.noEdge=true;return l}
function tubeMesh(pairs,r,material,rs,o){const T=tubeGeo(pairs,r,rs,o.uvL);const m=new THREE.Mesh(T.geo,material);m.userData.tube=true;
 if(o.infoAt)m.userData.infoAt=h=>{const f=h.faceIndex==null?0:h.faceIndex;const k=f<T.nSide?Math.floor(f/(2*rs)):((f-T.nSide)<rs?0:T.n-1);return o.infoAt(T.map[Math.max(0,Math.min(T.n-1,k))])};else m.userData.info=o.info;
 pick.push(m);if(PV()&&!o.noOutline){const l=tubeOutline(T,r,Math.min(rs,16));if(l)m.add(l)}return m}
function pipeTubes(L,r){const runs=[];for(const [a,b] of segs(L)){const st=stAt((a.ch+b.ch)/2),d=isDerived(L,a.ch,b.ch),key=st+(d?"d":"");const last=runs[runs.length-1];
  if(last&&last.key===key&&Math.abs(last.segs[last.segs.length-1][1].ch-a.ch)<1e-6)last.segs.push([a,b]);else runs.push({key,st,d,segs:[[a,b]]})}
 for(const ru of runs){const P=ru.segs.map(([a,b])=>[V(a.E,a.N,a.il+r),V(b.E,b.N,b.il+r)]);
  grp.add(tubeMesh(P,r,mat(COL[L],ru.d?0.55:1),14,{infoAt:k=>{const [a,b]=ru.segs[k];return ru.st==="A"?pipeInfo(L,a,b):netInfo(L,a,b)}}))}}
const PMAT={};function progMat(c,h){const k=c+(h?"h":"");if(!PMAT[k])PMAT[k]=new THREE.MeshLambertMaterial(h?{map:hatchT(c),color:new THREE.Color(0.64,0.64,0.64)}:{color:new THREE.Color(c).multiplyScalar(0.64)});return PMAT[k]}
// A: release the previous 3D build (shared materials and textures are kept)
function disposeGroup(g){const keep=new Set([EMAT]);for(const k in mats)keep.add(mats[k]);for(const k in PVM)keep.add(PVM[k]);for(const k in PMAT)keep.add(PMAT[k]);for(const k in HTX)keep.add(HTX[k]);for(const k in texCache)keep.add(texCache[k]);
 g.traverse(o=>{if(o.geometry)o.geometry.dispose();const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms){if(keep.has(m))continue;if(m.map&&!keep.has(m.map))m.map.dispose();m.dispose()}})}
// D: build only the view on screen; the others are rebuilt when you switch to them
const DIRTY={v3d:true,vplan:true,vprof:true};
function markDirty(){DIRTY.v3d=DIRTY.vplan=DIRTY.vprof=true}
function ensureView(v){if(!DIRTY[v])return;DIRTY[v]=false;if(v==="v3d")build3d();else if(v==="vplan")buildPlan();else if(v==="vprof")buildProf();if(v!=="v3d"&&v===S.view)renderSpanNav()}
function rebuildShown(){markDirty();if(!docV(S.view))ensureView(S.view)}
