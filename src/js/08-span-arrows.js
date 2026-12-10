/* ---------- Rev 20: span arrows in 3D, plan and profile - shown as soon as an overview or sheet is open ---------- */
let NAVUL=null;
function navTargets(){if(S.view!=="v3d"&&S.view!=="vplan"&&S.view!=="vprof")return null;const s=SECS.find(x=>x.id===S.sec),st=spanStep(s);if(!st)return null;
 if(S.span)return{mode:"span",cur:S.span,up:spanNext(1),dn:spanNext(-1)};
 if(S.zoom){const c=CHL.find(x=>x.id===S.zoom),sp=c?spanOf(c.ch,s):null;if(sp){const w={a:sp.a,b:sp.b};return{mode:"cham",cur:w,cham:c,up:spanNext(1,w),dn:spanNext(-1,w)}}}
 if(s.grp==="ch"){const nx=sheetSec(+s.id+1),pv=sheetSec(+s.id-1);return{mode:"sheet",cur:{a:s.from,b:Math.min(s.to,NETEND)},up:nx?{a:nx.from,b:nx.to,sec:nx.id,whole:true}:null,dn:pv?{a:pv.from,b:pv.to,sec:pv.id,whole:true}:null}}
 const f=spanOf(s.from,s),l=spanOf(s.to,s);return{mode:"ends",cur:{a:Math.max(0,s.from),b:Math.min(NETEND,s.to)},up:l?{a:l.a,b:l.b,sec:s.id}:null,dn:f?{a:f.a,b:f.b,sec:s.id}:null}}
/* true when the higher chainage lies on the left of the screen in the current view */
function navUpLeft(T){if(S.view==="vprof")return false;const L=lineOn("7B")?"7B":lineOn("7A")?"7A":null;if(!L)return S.view==="v3d";
 const a=T.cur.a,b=T.cur.b,pa=posAt(L,a),pb=posAt(L,b);if(!pa||!pb)return S.view==="v3d";
 if(S.view==="vplan")return pb.E<pa.E;
 if((S.span&&FLY)||!cam||!grp)return true;
 const pr=(p,c)=>{const v=V(p.E,p.N,ilAt(L,c)||L0);v.y*=grp.scale.y;return v.project(cam)};const A=pr(pa,a),B=pr(pb,b);return B.x<A.x}
function renderSpanNav(){let box=$("spannav");if(!box){box=document.createElement("div");box.id="spannav"}
 const host=(S.view==="v3d"||S.view==="vplan"||S.view==="vprof")?$(S.view):$("v3d");if(box.parentNode!==host)host.appendChild(box);
 const T=navTargets();if(!T||(!T.up&&!T.dn)){box.innerHTML="";NAVUL=null;navAfter();return}
 const s=SECS.find(x=>x.id===S.sec),ul=navUpLeft(T);NAVUL=ul;box.className=S.view;
 const lab=(t,dir)=>(T.mode==="ends"?(dir>0?"End":"Start")+" &middot; ":"")+(t.sec!==S.sec?"Sheet "+t.sec+" &middot; ":"")+"CH "+spanLabel(t.a,Math.min(t.b,NETEND));
 const tip=(t,dir,key)=>(t.whole?"Opens sheet "+t.sec:T.mode==="ends"?"Zooms to the "+(dir>0?"last":"first")+" "+spanStep(s)+" m span":"Next "+(T.cur&&T.cur.free?f2(T.cur.b-T.cur.a):spanStep(s))+" m "+(dir>0?"up the chainage, towards CH 23+399":"down the chainage, towards CH 0+000"))+" (keyboard "+key+")";
 const L=ul?[T.up,1]:[T.dn,-1],Rt=ul?[T.dn,-1]:[T.up,1];
 let h="";
 if(L[0])h+="<button class='sn l' onclick='spanGo("+L[1]+")' title='"+tip(L[0],L[1],"&larr;")+"'><b>&#9664;</b><span>"+lab(L[0],L[1])+"</span></button>";
 if(Rt[0])h+="<button class='sn r' onclick='spanGo("+Rt[1]+")' title='"+tip(Rt[0],Rt[1],"&rarr;")+"'><span>"+lab(Rt[0],Rt[1])+"</span><b>&#9654;</b></button>";
 const stp=spanTxt(s);
 if(T.mode==="span")h+="<div class='sncur'>CH "+spanLabel(S.span.a,S.span.b)+" &middot; "+stp+"<a class='snx' href='#' onclick='spanClear();return false' title='Back to the whole section'>&times;</a></div>";
 else if(T.mode==="cham")h+="<div class='sncur'><a href='#' onclick='navCham();return false' title='Shows the "+stp+" that holds "+esc(T.cham.short||T.cham.id)+"'>Show its "+stp+": CH "+spanLabel(T.cur.a,T.cur.b)+"</a></div>";
 box.innerHTML=h;navAfter()}
function navShow(){if(S.view==="vplan"||S.view==="vprof")ensureView(S.view);renderPicker();renderSpanNav();$("tb").innerHTML=tbHTML()}
function navCham(){const T=navTargets();if(!T||T.mode!=="cham")return;hideInfo();spanTo(T.cur.a,T.cur.b,S.view==="v3d");navShow()}
function spanGo(dir){const T=navTargets();if(!T)return;const t=dir>0?T.up:T.dn;if(!t)return;hideInfo();
 if(t.sec!==S.sec){const btn=document.querySelector('#secs button[data-id="'+t.sec+'"]');if(!btn)return;btn.click();if(t.whole)return;spanTo(t.a,t.b,false)}
 else spanTo(t.a,t.b,S.view==="v3d");
 if(T.cur&&T.cur.free&&S.span)S.span.free=true;navShow()}
/* 3D: keep each arrow on the side where its stretch lies, also after the view is turned */
function navWatch(){if(S.view!=="v3d"||FLY||NAVUL===null)return;const T=navTargets();if(T&&navUpLeft(T)!==NAVUL)renderSpanNav()}
document.addEventListener("keydown",e=>{if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;const t=e.target&&e.target.tagName;if(t==="INPUT"||t==="SELECT"||t==="TEXTAREA"||(e.target&&e.target.isContentEditable))return;
 const b=document.querySelector("#spannav .sn."+(e.key==="ArrowLeft"?"l":"r"));if(!b||!b.offsetParent)return;e.preventDefault();b.click()});
