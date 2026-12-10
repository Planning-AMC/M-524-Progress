/* ---------- Rev 7: 3D span navigation - Zoom to section + previous / next span ---------- */
function spanStep(s){s=s||SECS.find(x=>x.id===S.sec);return s.cham||s.typ?0:s.grp==="ch"?100:isAll(s)?500:0}
function spanOf(ch,s){s=s||SECS.find(x=>x.id===S.sec);const st=spanStep(s);if(!st)return null;const lo=Math.max(s.from,0),hi=Math.min(s.to,NETEND);ch=Math.max(lo,Math.min(hi-1e-6,ch));
 const a=Math.max(lo,Math.floor(ch/st+1e-9)*st),b=Math.min(hi,a+st);return{a,b,st}}
function spanLabel(a,b){return chs(a).replace(".00","")+" - "+chs(b).replace(".00","")}
function chFromHit(p){const n=nearestCh(p.x+E0,N0-p.z);return n?n.ch:null}
function isChamberObj(o){for(let q=o;q&&q!==grp;q=q.parent)if(q.userData&&q.userData.cham)return true;return false}
function spanPose(a,b){const pts=[];for(const L of["7A","7B"]){if(!lineOn(L))continue;const n=8;for(let k=0;k<=n;k++){const c=a+(b-a)*k/n,q=posAt(L,c);if(!q)continue;const v=V(q.E,q.N,ilAt(L,c)+M.lines[L].dn/2000);v.y*=grp.scale.y;pts.push(v)}}
 if(!pts.length)return null;const box=new THREE.Box3().setFromPoints(pts),ctr=box.getCenter(new THREE.Vector3());
 const L=lineOn("7B")?"7B":"7A",p0=posAt(L,a),p1=posAt(L,b);let ux=p1.E-p0.E,uz=-(p1.N-p0.N);const ul=Math.hypot(ux,uz)||1;ux/=ul;uz/=ul;
 const w=new THREE.Vector3(uz,0,-ux);// camera on this side puts increasing chainage on the LEFT (natural layout: CH 0+000 right/east, 23+399 left/west)
 const hf=Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect);const d=Math.max((b-a)*0.5/Math.tan(hf)*1.08,25);
 const off=w.multiplyScalar(d*0.82).add(new THREE.Vector3(0,d*0.5,0));return{ctr,off,d}}
function spanTo(a,b,anim){const P=spanPose(a,b);if(!P)return;if(!S.span||S.span.a!==a||S.span.b!==b||S.zoom){DIRTY.vplan=DIRTY.vprof=true}S.span={a,b};S.zoom=null;cam.near=Math.max(0.05,P.d/1500);cam.far=Math.max(cam.far,P.d*30);cam.updateProjectionMatrix();
 if(!anim){FLY=null;ctl.target.copy(P.ctr);cam.position.copy(P.ctr).add(P.off);ctl.update();need=true}
 else{FLY={t0:performance.now(),T:1100,q0:ctl.target.clone(),q1:P.ctr,o0:new THREE.Vector3().subVectors(cam.position,ctl.target),o1:P.off};need=true}
 renderSpanNav();$("tb").innerHTML=tbHTML()}
function zoomSpanAt(ch){const sp=spanOf(ch);if(!sp)return;hideInfo();spanTo(sp.a,sp.b,true)}
function sheetSec(n){return SECS.find(x=>x.id===String(n).padStart(2,"0"))}
function spanNext(dir,w){const s=SECS.find(x=>x.id===S.sec);w=w||S.span;if(!w)return null;let st=spanStep(s);if(!st)return null;if(w.free)st=w.b-w.a;
 if(dir>0){if(w.b<s.to-1e-6){const a=w.b;return{a,b:Math.min(s.to,a+st),sec:s.id}}if(s.grp==="ch"){const n=sheetSec(+s.id+1);if(n)return{a:n.from,b:Math.min(n.to,n.from+st),sec:n.id}}return null}
 if(w.a>s.from+1e-6){const b=w.a;return{a:Math.max(s.from,b-st),b,sec:s.id}}
 if(s.grp==="ch"){const n=sheetSec(+s.id-1);if(n){const a=Math.floor((n.to-1e-6)/st)*st;return{a:Math.max(n.from,a),b:n.to,sec:n.id}}}return null}
