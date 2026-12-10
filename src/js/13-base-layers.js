/* ---------- base layers ---------- */
function nearestCh(E,N){const h=M.lines["7A"].hz;let best=null;for(let i=0;i<h.length-1;i++){const a=h[i],b=h[i+1],dx=b.E-a.E,dy=b.N-a.N;let t=((E-a.E)*dx+(N-a.N)*dy)/(dx*dx+dy*dy);t=Math.max(0,Math.min(1,t));const d=Math.hypot(E-a.E-dx*t,N-a.N-dy*t);if(!best||d<best.d)best={d,ch:a.ch+(b.ch-a.ch)*t}}return best}
function gl(E,N){return eglAt("7A",Math.max(0,Math.min(NETEND,nearestCh(E,N).ch)))}
const SATURL=(z,x,y)=>"https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/"+z+"/"+y+"/"+x;
function satTiles(s){const big=span(s)>6000,z=big?15:isAll(s)?17:18,n=2**z,buf=big?450:isAll(s)?110:130,set=new Map();
 for(let c=s.from;c<=s.to+1e-6;c+=big?250:20){const p=posAt("7A",Math.min(c,s.to));for(const dx of[-buf,0,buf])for(const dy of[-buf,0,buf]){const ll=TM.inv(p.E+dx,p.N+dy);const x=Math.floor((ll[1]+180)/360*n),y=Math.floor((1-Math.asinh(Math.tan(ll[0]*Math.PI/180))/Math.PI)/2*n);set.set(x+"/"+y,[x,y])}}
 const cor=(x,y)=>{const lon=x/n*360-180,lat=Math.atan(Math.sinh(Math.PI*(1-2*y/n)))*180/Math.PI;return TM.fwd(lat,lon)};
 return [...set.values()].map(t=>({url:SATURL(z,t[0],t[1]),tl:cor(t[0],t[1]),tr:cor(t[0]+1,t[1]),br:cor(t[0]+1,t[1]+1),bl:cor(t[0],t[1]+1)}))}
function dwgSheets(s){return DWG.filter(d=>isAll(s)||d.sheet===(s.sheet||s.id))}
function satOn(){return S.base==="sat"||S.base==="both"}function dwgOn(){return S.base==="dwg"||S.base==="both"}
let satFail=false;function satErr(){if(!satFail){satFail=true;$("satmsg").innerHTML="<span style='color:#FF0000'>Satellite tiles did not load - check the internet connection.</span>"}}
function quadMesh(q,tex,nx,ny,dz,order){const pos=[],uv=[],idx=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny;const E=(q.tl[0]*(1-u)+q.tr[0]*u)*(1-v)+(q.bl[0]*(1-u)+q.br[0]*u)*v,N=(q.tl[1]*(1-u)+q.tr[1]*u)*(1-v)+(q.bl[1]*(1-u)+q.br[1]*u)*v;pos.push(E-E0,gl(E,N)-L0+dz,-(N-N0));uv.push(u,1-v)}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;idx.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:S.op,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=order;m.userData.base=true;return m}
const texCache={};function tex(url){if(!texCache[url]){const l=new THREE.TextureLoader();l.setCrossOrigin("anonymous");const t=l.load(url,()=>{need=true},undefined,()=>{if(url.startsWith("http"))satErr()});t.anisotropy=8;texCache[url]=t}return texCache[url]}
function addBase3d(s){if(satOn())for(const t of satTiles(s))grp.add(quadMesh(t,tex(t.url),2,2,-0.05,1));if(dwgOn())for(const d of dwgSheets(s))grp.add(quadMesh(d,tex(d.src),60,8,0.05,2))}
