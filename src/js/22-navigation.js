/* ---------- Rev 21: navigation - go to chainage, chainage strip, work front, chamber stepping, plan / profile zoom and pan, view links ---------- */
let MARK=null,MK3=null,STRIPC=null,VREADY=false,VTIM=0,LASTHASH="",PZ=null,PZP=null,PZD=0,SVHERE=false,NBERR=0;
const VKEY="m524-line7-view-v1",VREM="m524-line7-view-remember";
const VNM={v3d:"3d",vplan:"plan",vprof:"profile",vreg:"registers",vsum:"summary"},VNR={"3d":"v3d",plan:"vplan",profile:"vprof",registers:"vreg",summary:"vsum"};
function spanTxt(s){return S.span&&S.span.free?f2(S.span.b-S.span.a)+" m":spanStep(s)===500?"500 m span":"100 m span"}
function chShort(c){return chs(c).replace(/\.00$/,"")}
/* the chainage window on screen */
function winOf(){const s=SECS.find(x=>x.id===S.sec);if(S.span)return{a:S.span.a,b:S.span.b,free:!!S.span.free};if(S.zoom){const c=CHL.find(x=>x.id===S.zoom);if(c)return{a:Math.max(0,c.ch-10),b:Math.min(NETEND,c.ch+10)}}
 return{a:Math.max(0,s.from==null?0:s.from),b:Math.min(NETEND,s.to==null?NETEND:s.to)}}
function secHas(s,ch){return!!spanStep(s)&&ch>=s.from-1e-6&&ch<=Math.min(s.to,NETEND)+1e-6}
/* open a section that holds the chainage: stay where you are if it fits, else the sheet (when on a sheet) or the whole network */
function goSecFor(ch){const s=SECS.find(x=>x.id===S.sec);if(secHas(s,ch))return;const id=s.grp==="ch"?String(sheetOf(ch)).padStart(2,"0"):"NET";const b=document.querySelector('#secs button[data-id="'+id+'"]');if(b)b.click()}
function goWin(a,b,mark,free){a=Math.max(0,a);b=Math.min(NETEND,b);if(b-a<1)return;goSecFor((a+b)/2);hideInfo();ddClose();MARK=mark||null;mark3d();
 spanTo(a,b,S.view==="v3d");if(free&&S.span)S.span.free=true;DIRTY.vplan=DIRTY.vprof=true;navShow()}
function goCh(ch,mark){ch=Math.max(0,Math.min(NETEND,ch));goSecFor(ch);const sp=spanOf(ch);if(!sp)return;goWin(sp.a,sp.b,mark,false)}
function isGrid(a,b){const sp=spanOf(a+1e-3);return!!sp&&Math.abs(sp.a-a)<0.01&&Math.abs(sp.b-b)<0.01}
/* "7+250", "7250", "CH 7+250", ranges "2+000-2+600", "2000 to 2600" */
function chRange(t){t=String(t||"").trim();if(!t)return null;const p=t.split(/\s*(?:to|–|—)\s*|(?<=\d)\s*-\s*(?=(?:ch\.?\s*)?\d)/i).filter(Boolean);
 if(p.length===1){const c=pch(p[0]);return c==null?null:{a:c}}if(p.length===2){let a=pch(p[0]),b=pch(p[1]);if(a==null||b==null)return null;if(b<a)[a,b]=[b,a];return{a,b}}return null}
function goBox(){const inp=$("nb_ch"),r=chRange(inp.value);const bad=m=>{const e=$("nb_err");e.textContent=m;e.style.display="block";clearTimeout(NBERR);NBERR=setTimeout(()=>e.style.display="none",4500)};
 if(!r)return bad("Type a chainage such as 7+250 or 7250, or a range such as 2+000-2+600.");
 if(r.a<0||r.a>NETEND+1e-6||(r.b!=null&&r.b>NETEND+1e-6))return bad("The pipeline runs from CH 0+000 to "+chs(NETEND)+".");
 $("nb_err").style.display="none";
 if(r.b==null){goCh(r.a,{ch:r.a,t:"CH "+chs(r.a)});return}
 if(r.b-r.a<10)return bad("A range must be at least 10 m long.");goWin(r.a,Math.min(r.b,NETEND),null,!isGrid(r.a,Math.min(r.b,NETEND)))}
/* ---------- marker ---------- */
function markClear(){MARK=null;mark3d();DIRTY.vplan=DIRTY.vprof=true;navShow()}
function spanClear(){S.zoom=null;S.span=null;FLY=null;DIRTY.vplan=DIRTY.vprof=true;hideInfo();if(grp&&S.view==="v3d")fit();navShow()}
function mkSprite(txt){const c=document.createElement("canvas"),x=c.getContext("2d"),fs=30;x.font="700 "+fs+"px Segoe UI,Arial";const w=x.measureText(txt).width+20;c.width=w;c.height=fs+14;x.font="700 "+fs+"px Segoe UI,Arial";
 x.fillStyle="#EF6925";x.fillRect(0,0,w,c.height);x.fillStyle="#fff";x.textBaseline="middle";x.fillText(txt,10,c.height/2+1);const t=new THREE.CanvasTexture(c);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,sizeAttenuation:false}));s.scale.set(w/c.height*0.021,0.021,1);s.center.set(0.5,0);s.renderOrder=20;return s}
function mark3d(){if(typeof scene==="undefined"||!scene)return;if(MK3){scene.remove(MK3);MK3.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}});MK3=null}need=true;
 if(!MARK)return;const s=sec();if(s.typ||s.cham||MARK.ch<s.from-1e-6||MARK.ch>s.to+1e-6)return;const L=lineOn("7B")?"7B":lineOn("7A")?"7A":null;if(!L)return;
 const at=c=>{const p=posAt(L,c);if(!p)return null;const il=ilAt(L,c);return{p,il:il==null?L0:il}};const q=at(MARK.ch);if(!q)return;
 const g=new THREE.Group(),m=new THREE.LineBasicMaterial({color:0xEF6925,depthTest:false});let gl0=null;try{gl0=eglAt(L,MARK.ch)}catch(e){}const top=Math.max(gl0==null?q.il+3:gl0,q.il+2)+6;
 const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(q.p.E,q.p.N,q.il),V(q.p.E,q.p.N,top)]),m);ln.renderOrder=19;g.add(ln);
 if(MARK.a!=null&&MARK.b!=null&&MARK.b>MARK.a){const c1=Math.max(MARK.a,s.from),c2=Math.min(MARK.b,s.to),pts=[];if(c2>c1){const n=Math.max(2,Math.min(200,Math.ceil((c2-c1)/2)));for(let i=0;i<=n;i++){const r=at(c1+(c2-c1)*i/n);if(r)pts.push(V(r.p.E,r.p.N,r.il+M.lines[L].dn/1000+0.6))}
  if(pts.length>1){const l2=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xEF6925,depthTest:false}));l2.renderOrder=19;g.add(l2)}}}
 const sp=mkSprite("▼ "+MARK.t);sp.position.copy(V(q.p.E,q.p.N,top));g.add(sp);g.scale.y=S.ve;sp.scale.y/=S.ve;scene.add(g);MK3=g;need=true}
function markPlan(svg,X,Y,k,s){if(!MARK)return;const L=lineOn("7B")?"7B":lineOn("7A")?"7A":null;if(!L)return;const g=el("g",{"data-keep":1,"data-prog":1,class:"mk"},svg);
 if(MARK.a!=null&&MARK.b!=null&&MARK.b>MARK.a){const c1=Math.max(MARK.a,s.from),c2=Math.min(MARK.b,s.to);if(c2>c1){const cs=[c1].concat(M.lines[L].hz.map(h=>h.ch).filter(c=>c>c1&&c<c2),[c2]);const d=cs.map((c,i)=>{const q=posAt(L,c);return q?(i?"L":"M")+X(q.E)+" "+Y(q.N):""}).join(" ");el("path",{d,fill:"none",stroke:"#EF6925","stroke-width":12,opacity:.35,"stroke-linecap":"round"},g)}}
 if(MARK.ch<s.from-1e-6||MARK.ch>s.to+1e-6)return;const p=posAt(L,MARK.ch);if(!p)return;const x=X(p.E),y=Y(p.N);
 el("circle",{cx:x,cy:y,r:9,fill:"none",stroke:"#EF6925","stroke-width":3},g);el("line",{x1:x,y1:y-9,x2:x,y2:y-42,stroke:"#EF6925","stroke-width":2},g);
 el("text",{x:x,y:y-48,"text-anchor":"middle","font-size":13,"font-weight":700,fill:"#EF6925",stroke:"#fff","stroke-width":4,"paint-order":"stroke"},g,MARK.t)}
function markProf(svg,X,top,bot,s,rgt){if(!MARK)return;const g=el("g",{"data-keep":1,"data-prog":1,class:"mk"},svg);
 if(MARK.a!=null&&MARK.b!=null&&MARK.b>MARK.a){const c1=Math.max(MARK.a,s.from),c2=Math.min(MARK.b,s.to);if(c2>c1)el("rect",{x:X(c1),y:top,width:Math.max(2,X(c2)-X(c1)),height:bot-top,fill:"#EF6925",opacity:.13},g)}
 if(MARK.ch<s.from-1e-6||MARK.ch>s.to+1e-6)return;const x=X(MARK.ch),end=x>rgt-220;
 el("line",{x1:x,y1:top,x2:x,y2:bot,stroke:"#EF6925","stroke-width":2,"stroke-dasharray":"7 4"},g);
 el("text",{x:end?x-5:x+5,y:top+15,"text-anchor":end?"end":"start","font-size":12,"font-weight":700,fill:"#EF6925",stroke:"#fff","stroke-width":4,"paint-order":"stroke"},g,"▼ "+MARK.t)}
/* ---------- work front: latest dated entry per activity ---------- */
function fronts(){const D=[["EXC",null,"Excavation"],["PIPE","7A","Pipe laying 7A"],["PIPE","7B","Pipe laying 7B"],["BF",null,"Backfilling"]];
 return D.map(([act,L,n])=>{const es=PG.entries.filter(e=>e.act===act&&(!L||e.line===L||e.line==="Both"));if(!es.length)return{n,none:true};
  const ds=[...new Set(es.map(e=>e.date))].sort(),d=ds[ds.length-1],last=es.filter(e=>e.date===d),prev=ds.length>1?es.filter(e=>e.date===ds[ds.length-2]):null;
  const a=Math.min(...last.map(e=>e.from)),b=Math.max(...last.map(e=>e.to));let up=true;
  if(prev){const mid=x=>x.reduce((t,e)=>t+(e.from+e.to)/2,0)/x.length;up=mid(last)>=mid(prev)}
  return{n,d,a,b,ch:up?b:a,up,one:!prev,rows:last.length}})}
function frontPanel(){const F=fronts();$("nb_front").innerHTML="<h6>Work front - latest entry</h6>"+F.map((f,i)=>f.none?"<div class='fr na'><b>"+f.n+"</b><span>No entries yet</span></div>":
  "<button type='button' class='fr' onclick='goFront("+i+")' title='Zooms to the span and marks the front'><b>"+f.n+"</b><span>"+fdate(f.d)+" &middot; CH "+chs(f.a)+" to "+chs(f.b)+(f.rows>1?" ("+f.rows+" rows)":"")+"</span><span>Front at CH "+chs(f.ch)+" &middot; "+(f.one?"only one date - taken as up the chainage":f.up?"working up the chainage":"working down the chainage")+"</span></button>").join("")+
  "<div class='note'>Front = leading end of the latest dated entry for that activity (daily sheet rows and typed entries). The direction of work is taken from the entries of the date before. It shows the last recorded work, not a survey of the site (A-45).</div>"}
function goFront(i){const f=fronts()[i];if(!f||f.none)return;goCh(f.ch,{ch:f.ch,a:f.a,b:f.b,t:f.n+" "+fdate(f.d)+" - CH "+chs(f.ch)})}
/* ---------- chamber to chamber ---------- */
function chamRef(){if(S.zoom){const c=CHL.find(x=>x.id===S.zoom);if(c)return c.ch}const w=winOf();return(w.a+w.b)/2}
function chamNb(dir){const r=chamRef(),L=CHL.filter(c=>c.id!==S.zoom&&(dir>0?c.ch>r+0.5:c.ch<r-0.5));return L.length?(dir>0?L[0]:L[L.length-1]):null}
function goCham(id){const c=CHL.find(x=>x.id===id);if(!c)return;const s=SECS.find(x=>x.id===S.sec);if(!secHas(s,c.ch)){const sid=s.grp==="ch"?String(sheetOf(c.ch)).padStart(2,"0"):"NET";const b=document.querySelector('#secs button[data-id="'+sid+'"]');if(b)b.click()}
 ddClose();pickCham(id);navShow()}
function chamStep(dir){const c=chamNb(dir);if(c)goCham(c.id)}
function chamBtns(){const p=$("nb_cp"),n=$("nb_cn");if(!p)return;const a=chamNb(-1),b=chamNb(1);p.disabled=!a;n.disabled=!b;
 p.innerHTML="&#9666; "+(a?esc(a.id):"Chamber");n.innerHTML=(b?esc(b.id):"Chamber")+" &#9656;";
 p.title=a?"Previous chamber, lower chainage: "+a.name+" at CH "+chs(a.ch):"No located chamber at a lower chainage";n.title=b?"Next chamber, higher chainage: "+b.name+" at CH "+chs(b.ch):"No located chamber at a higher chainage"}
/* ---------- chainage strip ---------- */
function stripDraw(){const box=$("nb_strip");if(!box)return;const W=box.clientWidth,H=box.clientHeight;if(!W||!H)return;const pad=8,X=c=>pad+c/NETEND*(W-2*pad);
 const iv={"7A":pgIntervals("7A"),"7B":pgIntervals("7B")};STRIPC={iv,W,pad};const o=[];
 const lst=W>1100?1000:W>560?2000:5000;for(let c=0;c<=NETEND;c+=1000){const x=X(c);o.push("<line x1='"+x+"' y1='9' x2='"+x+"' y2='11' stroke='#9a8f85'/>");if(c%lst===0&&x<X(NETEND)-52)o.push("<text x='"+x+"' y='8' font-size='9' fill='#7a7a7a' text-anchor='"+(c===0?"start":"middle")+"'>"+chShort(c)+"</text>")}
 o.push("<text x='"+X(NETEND)+"' y='8' font-size='9' fill='#7a7a7a' text-anchor='end'>"+chs(NETEND)+"</text>");
 for(const s of SECS.filter(x=>x.grp==="ch")){const x0=X(s.from),x1=X(Math.min(s.to,NETEND));o.push("<rect x='"+x0+"' y='12' width='"+Math.max(0.5,x1-x0-0.6)+"' height='6' fill='"+(STCH[s.st]||"#8a949c")+"'><title>Sheet "+s.id+"</title></rect>")}
 const lane=(y,L,act)=>{o.push("<rect x='"+X(0)+"' y='"+y+"' width='"+(X(NETEND)-X(0))+"' height='3' fill='#efe9e2'/>");for(const v of iv[L]){const e=v.st[act];if(!e)continue;const c=e.status==="OH"?PRED:PACT[act].c,op=e.status==="IP"?.5:1;o.push("<rect x='"+X(v.a)+"' y='"+y+"' width='"+Math.max(1,X(v.b)-X(v.a))+"' height='3' fill='"+c+"' opacity='"+op+"'/>")}};
 lane(20,"7B","EXC");lane(24,"7A","PIPE");lane(28,"7B","PIPE");lane(32,"7B","BF");
 for(const c of CHL){const x=X(c.ch);o.push("<path d='M"+x+" 11 l3 4 l-3 4 l-3 -4 z' fill='#c58a00' stroke='#fff' stroke-width='.6'/>")}
 const s=SECS.find(x=>x.id===S.sec);if(s&&!s.typ&&s.from!=null&&(s.from>0||s.to<NETEND-1e-6)){const x0=X(Math.max(0,s.from)),x1=X(Math.min(NETEND,s.to));o.push("<rect x='"+x0+"' y='11' width='"+Math.max(2,x1-x0)+"' height='25' fill='none' stroke='#112528' stroke-dasharray='3 2'/>")}
 const w=winOf();if(w.b-w.a<NETEND-1){const x0=X(w.a),x1=X(w.b),ww=Math.max(4,x1-x0),xc=ww>x1-x0?(x0+x1)/2-ww/2:x0;o.push("<rect x='"+xc+"' y='10' width='"+ww+"' height='27' fill='#EF6925' fill-opacity='.18' stroke='#EF6925' stroke-width='1.6' rx='1'/>")}
 if(MARK){const x=X(MARK.ch);o.push("<path d='M"+(x-5)+" 0 L"+(x+5)+" 0 L"+x+" 9 z' fill='#EF6925'/>")}
 o.push("<line id='nb_hl' x1='0' y1='10' x2='0' y2='37' stroke='#112528' stroke-width='1' visibility='hidden'/>");
 box.querySelector("svg").outerHTML="<svg viewBox='0 0 "+W+" "+H+"' width='"+W+"' height='"+H+"'>"+o.join("")+"</svg>"}
function stripCh(e){const box=$("nb_strip"),r=box.getBoundingClientRect(),pad=8;return Math.max(0,Math.min(NETEND,(e.clientX-r.left-pad)/(r.width-2*pad)*NETEND))}
function stripTip(e){const box=$("nb_strip"),tip=$("nb_tip");if(!STRIPC)return;const ch=stripCh(e),r=box.getBoundingClientRect(),x=e.clientX-r.left;
 const sh=sheetSec(sheetOf(ch)),stn={A:"approved",H:"on hold",N:"not approved"}[sh&&sh.st]||"";
 const at=(L,act)=>{const v=STRIPC.iv[L].find(q=>ch>=q.a&&ch<q.b);const e=v&&v.st[act];return e?PST[e.status]+(e.status==="IP"?" "+e.pct+"%":""):"-"};
 const near=CHL.find(c=>Math.abs((c.ch-ch)/NETEND*(r.width-16))<5);
 tip.innerHTML="<b>CH "+chs(ch)+"</b> &middot; Sheet "+String(sheetOf(ch)).padStart(2,"0")+(stn?" "+stn:"")+(near?" &middot; <b>"+esc(near.short)+"</b>":"")+"<br>Excavation "+at("7B","EXC")+" &middot; Pipe 7A "+at("7A","PIPE")+" &middot; Pipe 7B "+at("7B","PIPE")+" &middot; Backfilling "+at("7B","BF")+"<br><span style='opacity:.75'>Click to zoom to this "+(near?"chamber":"span")+"</span>";
 tip.style.display="block";const tw=tip.offsetWidth;tip.style.left=Math.max(tw/2,Math.min(r.width-tw/2,x))+"px";const hl=$("nb_hl");if(hl){hl.setAttribute("x1",x);hl.setAttribute("x2",x);hl.setAttribute("visibility","visible")}}
function stripClick(e){const ch=stripCh(e),r=$("nb_strip").getBoundingClientRect();const near=CHL.find(c=>Math.abs((c.ch-ch)/NETEND*(r.width-16))<5);if(near)goCham(near.id);else goCh(ch,null)}
/* ---------- after every move ---------- */
function navAfter(){const box=$("spannav");if(box){box.classList.toggle("narrow",!!box.parentNode&&box.parentNode.clientWidth>0&&box.parentNode.clientWidth<1000);const old=box.querySelector(".snmk");if(old)old.remove();if(MARK&&box.parentNode&&(S.view==="v3d"||S.view==="vplan"||S.view==="vprof")){const d=document.createElement("div");d.className="snmk";d.style.top=box.querySelector(".sncur")?"44px":"10px";
  d.innerHTML="&#9660; "+esc(MARK.t)+"<a class='snx' href='#' onclick='markClear();return false' title='Remove the marker'>&times;</a>";box.appendChild(d)}}
 stripDraw();chamBtns();viewSave()}
/* ---------- plan / profile: wheel zoom and drag pan (the drawing is redrawn for the new chainage window) ---------- */
function pzOk(v){const s=SECS.find(x=>x.id===S.sec);const svg=$(v)&&$(v).querySelector("svg");return(svg&&(svg._m||svg._p)&&spanStep(s))?svg:null}
function pzWin(svg,vb){const s=SECS.find(x=>x.id===S.sec),lo=Math.max(0,s.from),hi=Math.min(NETEND,s.to);let a,b;
 if(svg._p){const m=svg._p,ch=ux=>m.from+(ux-m.lft)/(m.rgt-m.lft)*(m.to-m.from),f=vb[2]/m.W;a=ch(vb[0]+m.lft*f);b=ch(vb[0]+m.rgt*f)}
 else{const m=svg._m,ux=vb[0]+vb[2]/2,uy=vb[1]+vb[3]/2,E=m.x0+(ux-m.ox)/m.k,N=m.y0+(m.H-190-m.oy-uy)/m.k,n=nearestCh(E,N);if(!n)return null;const w=(m.to-m.from)*vb[2]/m.W;a=n.ch-w/2;b=n.ch+w/2}
 let w=Math.max(30,b-a);if(w>=(hi-lo)*0.985)return{whole:true};const c=(a+b)/2;a=c-w/2;b=c+w/2;if(a<lo){b+=lo-a;a=lo}if(b>hi){a-=b-hi;b=hi}a=Math.max(lo,Math.round(a));b=Math.min(hi,Math.round(b));return{a,b}}
function pzApply(w){if(!w)return;DIRTY.vplan=DIRTY.vprof=true;if(w.whole){S.span=null;S.zoom=null;navShow();return}spanTo(w.a,w.b,false);if(S.span)S.span.free=!isGrid(w.a,w.b);navShow()}
function pzPt(svg,e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
function pzWheel(e,v){const svg=pzOk(v);if(!svg)return;e.preventDefault();if(!PZ||PZ.svg!==svg)PZ={v,svg,vb:svg.getAttribute("viewBox").split(/\s+/).map(Number)};
 const u=pzPt(svg,e),dy=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?400:1),f=Math.exp(Math.max(-2,Math.min(2,dy/100))*0.2),vb=PZ.vb;
 vb[0]=u.x-(u.x-vb[0])*f;vb[1]=u.y-(u.y-vb[1])*f;vb[2]*=f;vb[3]*=f;svg.setAttribute("viewBox",vb.join(" "));clearTimeout(PZ.t);PZ.t=setTimeout(pzCommit,240)}
function pzCommit(){if(!PZ)return;const p=PZ;PZ=null;pzApply(pzWin(p.svg,p.vb))}
function pzDown(e,v){if(e.button!==0||(e.target.closest&&e.target.closest("#spannav")))return;const svg=pzOk(v);if(!svg)return;PZP={v,svg,x:e.clientX,y:e.clientY,vb0:svg.getAttribute("viewBox").split(/\s+/).map(Number),drag:false}}
function pzMove(e){if(!PZP)return;let dx=e.clientX-PZP.x,dy=e.clientY-PZP.y;if(!PZP.drag&&Math.hypot(dx,dy)<5)return;PZP.drag=true;$(PZP.v).classList.add("pzdrag");if(PZP.svg._p)dy=0;
 const r=PZP.svg.getBoundingClientRect(),upp=Math.max(PZP.vb0[2]/r.width,PZP.vb0[3]/r.height);PZP.vb=[PZP.vb0[0]-dx*upp,PZP.vb0[1]-dy*upp,PZP.vb0[2],PZP.vb0[3]];PZP.svg.setAttribute("viewBox",PZP.vb.join(" "))}
function pzUp(){if(!PZP)return;const p=PZP;PZP=null;$(p.v).classList.remove("pzdrag");if(!p.drag)return;PZD=performance.now();pzApply(pzWin(p.svg,p.vb))}
/* ---------- view links and memory ---------- */
function remOn(){try{return localStorage.getItem(VREM)!=="0"}catch(e){return false}}
function remSet(v){try{localStorage.setItem(VREM,v?"1":"0");if(!v)localStorage.removeItem(VKEY)}catch(e){}viewSave()}
function viewState(){const st={sec:S.sec,view:S.view};if(S.zoom)st.cham=S.zoom;else if(S.span){st.a=S.span.a;st.b=S.span.b}if(MARK)st.mark={ch:MARK.ch,a:MARK.a,b:MARK.b,t:MARK.t};return st}
function viewHash(st){const p=["sec="+encodeURIComponent(st.sec),"view="+VNM[st.view]];if(st.cham)p.push("cham="+st.cham);else if(st.a!=null)p.push("ch="+chShort(st.a)+"-"+chShort(st.b));if(st.mark)p.push("mark="+chShort(st.mark.ch));return"#"+p.join("&")}
function viewSaveNow(){clearTimeout(VTIM);if(!VREADY)return;const st=viewState();try{if(remOn())localStorage.setItem(VKEY,JSON.stringify(st))}catch(e){}
 const h=viewHash(st);if(h===location.hash)return;LASTHASH=h;try{history.replaceState(null,"",h)}catch(e){try{location.replace(h)}catch(e2){}}}
function viewSave(){clearTimeout(VTIM);VTIM=setTimeout(viewSaveNow,250)}
function parseHash(h){h=String(h||"").replace(/^#/,"");if(!h)return null;const q={};for(const kv of h.split("&")){const i=kv.indexOf("=");let k,v;try{k=i<0?"ch":decodeURIComponent(kv.slice(0,i)).toLowerCase();v=decodeURIComponent(i<0?kv:kv.slice(i+1))}catch(e){continue}q[k]=v}
 const st={};if(q.sec&&SECS.some(s=>s.id===q.sec))st.sec=q.sec;if(q.view&&VNR[q.view.toLowerCase()])st.view=VNR[q.view.toLowerCase()];
 if(q.cham&&CHL.some(c=>c.id===q.cham.toUpperCase()))st.cham=q.cham.toUpperCase();
 if(q.ch){const r=chRange(q.ch);if(r&&r.a>=0&&r.a<=NETEND){if(r.b!=null){st.a=r.a;st.b=Math.min(NETEND,r.b)}else st.go=r.a}}
 if(q.mark){const m=pch(q.mark);if(m!=null&&m>=0&&m<=NETEND)st.mark={ch:m,t:"CH "+chs(m)}}return Object.keys(st).length?st:null}
function startView(){const e=document.getElementById("startview");if(!e)return null;try{const v=JSON.parse(e.textContent||"{}");return v&&v.sec?v:null}catch(x){return null}}
function viewApply(st){if(!st)return;if(st.sec&&st.sec!==S.sec){const b=document.querySelector('#secs button[data-id="'+st.sec+'"]');if(b)b.click()}
 if(st.view&&st.view!==S.view){const t=document.querySelector('#tabs button[data-v="'+st.view+'"]');if(t)t.click();else if(st.view==="vsum")setView("vsum")}
 const mk=st.mark&&isFinite(st.mark.ch)?{ch:+st.mark.ch,a:st.mark.a,b:st.mark.b,t:st.mark.t||"CH "+chs(+st.mark.ch)}:null;
 if(st.go!=null){goCh(st.go,mk||{ch:st.go,t:"CH "+chs(st.go)});return}
 if(st.cham&&CHL.some(c=>c.id===st.cham)){MARK=mk;mark3d();goCham(st.cham);return}
 if(st.a!=null&&st.b>st.a){goWin(st.a,st.b,mk,!isGrid(st.a,st.b));return}
 if(mk){MARK=mk;mark3d();DIRTY.vplan=DIRTY.vprof=true;navShow()}}
function viewRestore(){let st=parseHash(location.hash);if(!st)st=startView();if(!st&&remOn()){try{st=JSON.parse(localStorage.getItem(VKEY)||"null")}catch(e){st=null}}
 try{if(st)viewApply(st)}catch(e){console.warn("view restore",e)}VREADY=true;viewSaveNow()}
function linkPanel(){viewSaveNow();$("nb_link").innerHTML="<h6>Link to this view</h6><input id='nb_url' readonly value='"+esc(location.href)+"' onfocus='this.select()'>"+
  "<div class='btns'><button type='button' class='pr' onclick='linkCopy()'>Copy link</button><button type='button' onclick='saveHere()' title='Downloads a copy of this model, with the progress and checklists, that opens at this view'>Save a copy that opens here</button></div><div id='nb_lmsg'></div>"+
  "<label class='ck'><input type='checkbox' id='nb_rem'"+(remOn()?" checked":"")+" onchange='remSet(this.checked)'> Reopen at the last view in this browser</label>"+
  "<div class='note'>The link holds the section, view and chainage. It opens this view wherever the same file is opened from the same place - this PC, or a shared web location. To send the view to someone, use <b>Save a copy that opens here</b>: the downloaded copy, with progress and checklists, opens at this view.</div>"}
function linkMsg(t,ok){const m=$("nb_lmsg");if(m)m.innerHTML="<span style='color:"+(ok?"#2e7d32":"#FF0000")+"'>"+esc(t)+"</span>"}
function linkCopy(){viewSaveNow();const u=location.href,i=$("nb_url");if(i)i.value=u;const done=()=>linkMsg("Link copied.",true),fb=()=>{try{i.focus();i.select();if(document.execCommand("copy"))done();else linkMsg("Select the link above and press Ctrl+C.")}catch(e){linkMsg("Select the link above and press Ctrl+C.")}};
 try{if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(u).then(done,fb);else fb()}catch(e){fb()}}
function saveHere(){SVHERE=true;try{pgSaveFile()}finally{SVHERE=false}const w=winOf();linkMsg("Copy downloaded - it opens at "+(S.zoom?S.zoom:"CH "+chShort(w.a)+" - "+chShort(w.b))+". Check your Downloads folder.",true)}
function svName(){const w=winOf();return S.zoom?"-opens-"+S.zoom:"-opens-CH"+Math.round(w.a)+"-"+Math.round(w.b)}
