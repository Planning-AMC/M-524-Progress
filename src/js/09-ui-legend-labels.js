/* ---------- Rev 10: tidy-up - sidebar toggle, top-bar menus, legend groups, label declutter ---------- */
let SIDE=true;try{SIDE=localStorage.getItem("m524-sidebar-hidden")!=="1"}catch(e){}
function sideApply(){document.body.classList.toggle("noside",!SIDE);const b=$("sbtn");if(b){b.innerHTML=SIDE?"&laquo;":"&raquo; Sections";b.title=(SIDE?"Hide":"Show")+" the section list (keyboard S)"}need=true}
function toggleSide(){SIDE=!SIDE;try{localStorage.setItem("m524-sidebar-hidden",SIDE?"0":"1")}catch(e){}sideApply()}
function ddClose(){document.querySelectorAll(".dd.open").forEach(x=>x.classList.remove("open"))}
function ddToggle(id){const d=$(id),o=!d.classList.contains("open");ddClose();d.classList.toggle("open",o)}
document.addEventListener("pointerdown",e=>{if(!e.target.closest||!e.target.closest(".dd"))ddClose()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){ddClose();return}const t=e.target&&e.target.tagName;if(t==="INPUT"||t==="SELECT"||t==="TEXTAREA"||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==="s"||e.key==="S"){e.preventDefault();toggleSide()}});
function updDispBtn(){const b=$("ddb_disp");if(!b)return;const bn={none:"",prog:"Progress view",sat:"Satellite",dwg:"Drawing",both:"Satellite + drawing"}[S.base];const p=[];if(bn)p.push(bn);if(S.ve!==1)p.push("VE "+S.ve+"x");const off=["l7A","l7B","yRZ","yCH","yGL","yLB","yPG"].filter(i=>!on(i)).length;if(off)p.push(off+" off");if(S.det)p.push("Details");if(PB==="pos")p.push("Profile by position");
 b.innerHTML="Display"+(p.length?"<span class='ddn'>"+p.join(" &middot; ")+"</span>":"")+" &#9662;"}
/* title block: section + view only (full description in the tooltip) */
function tbHTML(){const s=sec(),tb=$("tb");const z=(S.zoom&&!s.cham&&!docV(S.view))?CHL.find(c=>c.id===S.zoom):null;const vn={v3d:"3D orbit",vplan:"Plan",vprof:"Longitudinal profile",vreg:"Registers",vsum:"Progress summary"}[S.view];
 const rng=s.sub&&s.sub.startsWith("CH ")?s.sub.split(" | ")[0]:"";if(tb)tb.title=s.name+" - "+s.sub+"\nUnits: m (length, level), mm (dia)";
 return "<b>"+s.name+"</b>"+(rng?" &middot; "+rng:"")+" &middot; "+vn+(PV()&&!docV(S.view)?" &middot; Progress view":"")+(z?"<br><b style='color:#EF6925'>Zoomed to "+z.name+" (CH "+chs(z.ch)+")</b>":"")}
/* chamber zoom as one drop-down */
function renderPicker(){const P=$("champick"),s=SECS.find(x=>x.id===S.sec);const list=CHL.filter(c=>c.ch>=s.from&&c.ch<=s.to);if(docV(S.view)||s.cham||s.typ||!list.length){P.innerHTML="";P.style.display="none";return}P.style.display="inline-flex";
 P.innerHTML="<select id='chsel' class='"+(S.zoom?"on":"")+"' title='Zooms the current view (3D, plan or profile) to a chamber. Reset view returns to the whole span.' onchange='if(this.value)pickCham(this.value)'><option value=''>Zoom to chamber&hellip;</option>"+list.map(c=>"<option value='"+c.id+"'"+(S.zoom===c.id?" selected":"")+">"+c.short+" &middot; "+chs(c.ch).replace(".00","")+"</option>").join("")+"</select>"}
/* legend: collapsible groups, only the groups that apply */
let LGF={};try{LGF=JSON.parse(localStorage.getItem("m524-legend-folds")||"{}")}catch(e){}
function lgShut(k){const x=LGF[S.view+":"+k];return x==null?S.view!=="v3d":!!x}
function lgFold(k){LGF[S.view+":"+k]=!lgShut(k);try{localStorage.setItem("m524-legend-folds",JSON.stringify(LGF))}catch(e){}document.querySelectorAll('#legend .lgg[data-k="'+k+'"]').forEach(g=>g.classList.toggle("shut",lgShut(k)));need=true}
function lgGroup(k,t,body,pr){if(!body)return"";return"<div class='lgg"+(!pr&&lgShut(k)?" shut":"")+"' data-k='"+k+"'><b class='lgh'"+(pr?"":" onclick=\"lgFold('"+k+"')\" title='Fold / unfold'")+"><i>&#9662;</i>"+t+"</b><div class='lgb'>"+body+"</div></div>"}
function legendHTML(pr){const s=sec(),v=S.view;if(docV(v))return"";
 const it=(sw,t)=>"<div class='it'>"+sw+"<span>"+t+"</span></div>",box=c=>"<span class='sw' style='background:"+c+"'></span>",ln=(c,d)=>"<span class='sw "+(d?"dash":"ln")+"' style='border-color:"+c+"'></span>",dot=c=>"<span class='sw dot' style='background:"+c+"'></span>",nt=t=>"<div class='it'><span></span><span class='note'>"+t+"</span></div>",mini=c=>"<span class='sw' style='background:"+c+";width:12px'></span>";
 let h="<b class='lgt'>LEGEND"+(pr?"":"<a class='lgx' onclick='toggleLegend()'>hide</a>")+"</b>";
 const showPg=!s.typ&&on("yPG")&&(PG.entries.length||PV());
 const pgB=()=>v==="v3d"?pg3Lg(it,nt):PACTS.map(a=>it(pgSw(PACT[a].c)+pgSw(PACT[a].c,1),PACT[a].n+" - completed / in progress (hatched)")).join("")+it(pgSw(PRED),"On hold (any activity)")+it("<span class='sw' style='background:#fff'></span>","Not started - outline only")+nt("Most advanced activity shown (Backfilling &gt; Pipe laying &gt; Excavation)");
 const pgG=()=>(showPg?lgGroup("pg","PROGRESS - PIPELINE"+(PG.entries.length?"":" (no entries yet)"),pgB(),pr):"")+ckLg(pr);
 if(s.ic&&v==="vprof")return h+lgGroup("ic","IC-01 SECTION (PLACEHOLDER)",it(box(COL["7B"]),"Line 7B DN1200 GRE (cut)")+it(box(COL["7A"]),"Line 7A DN900 GRE (cut)")+it(box(ICCOL.pipe),"DN600 GRE pipe / rocker pipe")+it(box(ICCOL.pud),"Item 02 puddle pipe")+it(box(ICCOL.mov),"Item 03 motorized butterfly valve")+it(box(ICCOL.dj),"Item 04 dismantling joint")+it(box(ICCOL.tee),"Item 01 tee / joints")+it(box(ICCOL.struct),"RC structure")+it(ln(COL.grade,1),"Grading level at 7A CH 2+000")+it(ln(COL.egl),"Existing ground level at 7A CH 2+000")+"<div class='it'><span class='tag P'>PLACEHOLDER</span><span>whole chamber</span></div>",pr)+pgG();
 if(s.typ)return h+lgGroup("typ","WASHOUT CHAMBER (TYPICAL)",it(box(COL["7B"]),"DN1200 GRE main / puddle pipe (Line 7B)")+it(box(COL["7A"]),"DN900 GRE main / puddle pipe (Line 7A)")+it(box("#607d8b"),"DI drain pipework DN400 / DN300")+it(box("#d62828"),"Motorized butterfly valve")+it(box("#c2185b"),"Manual butterfly valve")+it(box("#6d4c41"),"Dismantling joint")+it(box("#555"),"Tee / duckfoot bend")+it(box("#2e7d32"),"HDPE flap valve")+it(box("#c9c3bb"),"RC structure")+it(ln("#EF6925"),"Cut line: depth VARIOUS, not modelled")+"<div class='it'><span class='tag I'>INDICATIVE</span><span>fitting positions along mains</span></div>",pr);
 const inS=(a,b)=>b>s.from+1e-6&&a<s.to-1e-6,LS=["7A","7B"].filter(lineOn);
 const sts=new Set(stRuns(s).map(r=>r.st)),stOn=[...sts].some(x=>x!=="A");
 const stB=()=>{if(PV())return(sts.has("A")?it(box(PVG.A),"Approved - Code B (sheets 04-09): solid outline, dark grey"):"")+(sts.has("H")?it(box(PVG.H),"On hold (sheets 01-03): dashed / see-through, mid grey"):"")+(sts.has("N")?it(box(PVG.N),"Not approved (sheets 10-47): dashed / see-through, light grey"):"")+nt("Unapproved sheets: alignment and profile indicative");
  return(sts.has("A")?it(box(COL["7A"]),"Approved - Code B (sheets 04-09): line colours"):"")+(sts.has("H")?it("<span class='sw' style='background:"+STC.H+";opacity:.7'></span>","On hold (sheets 01-03) - see-through, dashed"):"")+(sts.has("N")?it("<span class='sw' style='background:"+STC.N+";opacity:.7'></span>","Not approved (sheets 10-47) - see-through, dashed"):"")+nt("Unapproved sheets: alignment and profile indicative"+(v==="v3d"?". Zoomed out, status also shows as a band on the ground":""))};
 const stG=()=>(stOn&&v==="vprof")?psG():"";
 const psG=()=>{const sw=(c,o)=>"<span class='sw' style='background:"+c+(o?";opacity:"+o:"")+"'></span>";const pv=PV();return lgGroup("ps","PROFILE (unapproved sheets)",it(sw(pv?"#3c3c3c":COL["7B"]),"Approved (sheets 04-09)")+(PB==="drw"?it(sw(pv?"#666":PSC.D),"Tender profile (not approved)"):it(sw(pv?"#666":PSC.T1),"Tender profile (not approved)")+it(sw(pv?"#9a9a9a":PSC.T2),"Tender profile, stretched (not approved)"))+it(sw(pv?"#c8c8c8":PSC.A7,.75),PB==="drw"?"Line 7A taken as 7B (assumed)":"Assumed (7A = 7B; CH 0+000-1+500 straight line)")+(PB==="drw"?it(sw(pv?"#333":"#FF0000"),"Profile step at CH 1+500 / 4+500 (C-16)"):""),pr)};
 if(PV()&&!s.typ)return h+lgGroup("pv","PROGRESS VIEW",it("<span class='sw' style='background:#fff;border:1px solid #333'></span>","Pipes, chambers and fittings in plain outline, no colour")+it(ln("#777"),"Ground and level lines (grey)")+nt("Restrained zones hidden in Progress view; click any element for its details"),pr)+stG()+pgG();
 const der=LS.some(L=>inS(1500,DER[L][0])||inS(DER[L][1],4500)),rz=on("yRZ")&&LS.some(L=>M.lines[L].rz.some(z=>inS(z.from,z.to))),bd=on("yCH")&&LS.some(L=>M.lines[L].nodes.some(n=>n.kind==="bend"&&clipCh(n.ch))),av=on("yCH")&&AVC.some(c=>clipCh(c.ch["7A"])),ic=on("yCH")&&clipCh(IC.ch);
 let e="";if(lineOn("7A"))e+=it(box(COL["7A"]),"Line 7A DN900 GRE");if(lineOn("7B"))e+=it(box(COL["7B"]),"Line 7B DN1200 GRE");
 if(der)e+=it("<span class='sw' style='background:repeating-linear-gradient(90deg,"+COL["7A"]+" 0 6px,#fff 6px 9px)'></span>","Derived alignment - lighter / dashed");
 if(rz)e+=it(box("rgba(239,105,37,.5)"),"Restrained pipe zone");if(bd)e+=it(dot(COL.bend),"Bend (PI) - angle and chainage as labelled");
 if(av)e+=it(box(AVCOL.struct),"A.V chamber")+it(box(AVCOL.arv),"Air valve / "+mini("#c2185b")+" gate valve / "+mini("#555")+" reducer");
 if(ic)e+=it(box(COL.ic),"IC-01 chamber (placeholder)")+it(box(ICCOL.pipe),"DN600 GRE branch / "+mini("#d62828")+" MOV / "+mini("#6d4c41")+" DJ (IC-01 placeholder)");
 if(v==="vprof"&&clipCh(2760))e+=it(dot("#FF0000"),"Conflict awaiting decision");
 if(on("yGL")&&v!=="vplan")e+=it(ln(COL.egl),"Existing ground level");
 if(v==="vprof")e+=it(ln(COL.grade,1),"Grading level")+it(ln(COL.asph,1),"Asphalt level (dotted)");
 if(v==="v3d"&&(pr||S.ve!==1))e+=nt("Vertical exaggeration "+S.ve+"x");
 let b="";if(v!=="vprof"){if(satOn())b+=it(box("#6b7a5a"),"Satellite: Esri World Imagery (Esri, Maxar, Earthstar Geographics) - placed on UTM 40N (A-14), indicative");if(dwgOn())b+=it(box("#ddd"),"Drawing: MGCC-M524-SD-131/4-9 Rev 01 plan, fitted to the model (A-15)");if(v==="v3d"&&S.base!=="none")b+=it(box("rgba(138,106,69,.4)"),"Base layer draped at existing ground level; pipe is below it")}
 return h+lgGroup("el","MODEL ELEMENTS",e,pr)+lgGroup("bl","BASE LAYER",b,pr)+stG()+pgG()}
/* 3D labels: hide a label that would overlap one of higher priority (chainage 1 > chamber 2 > bend 3 > status 4); bend labels and the finer chainage steps only when zoomed in */
let LBLS=[];const LBC=[[.5,.5],[.5,-.75],[.5,1.75],[-.04,.5],[1.04,.5],[-.04,-.75],[1.04,-.75],[-.04,1.75],[1.04,1.75]];const _lv=new THREE.Vector3(),_ls=new THREE.Vector3();
function lblCollect(){LBLS=[];if(!grp)return;let i=0;grp.traverse(o=>{if(o.isSprite&&o.userData.lp!=null){o.userData.lo=i++;LBLS.push(o)}});LBLS.sort((a,b)=>a.userData.lp-b.userData.lp||a.userData.lo-b.userData.lo)}
function lblLayout(){if(!LBLS.length||!cam)return;scene.updateMatrixWorld();cam.updateMatrixWorld();const W=R.domElement.clientWidth||800,H=R.domElement.clientHeight||600,P11=cam.projectionMatrix.elements[5],dist=cam.position.distanceTo(ctl.target),placed=[];
 const cr=R.domElement.getBoundingClientRect();for(const e of document.querySelectorAll("#spannav .sn,#spannav .sncur,#spannav .snmk,#tb,#legend,#info")){if(!e.offsetParent)continue;const b=e.getBoundingClientRect();if(b.width&&b.height)placed.push([b.left-cr.left,b.top-cr.top,b.right-cr.left,b.bottom-cr.top])}
 for(const o of LBLS){const u=o.userData;if((u.lp===3&&dist>700)||(u.lod&&dist>u.lod)){o.visible=false;continue}let pv=true;for(let q=o.parent;q;q=q.parent)if(!q.visible){pv=false;break}if(!pv)continue;
  o.getWorldPosition(_lv).project(cam);if(_lv.z>1||_lv.z<-1||Math.abs(_lv.x)>1.25||Math.abs(_lv.y)>1.25){o.center.set(.5,.5);o.visible=true;continue}
  o.getWorldScale(_ls);const w=_ls.x*P11*H/2,h=_ls.y*P11*H/2,sx=(_lv.x+1)/2*W,sy=(1-_lv.y)/2*H;let ok=null;
  for(const c of(u.lp===2||u.lp===4||u.lp===1.5?LBC:[[.5,.5]])){const r=[sx-c[0]*w-3,sy-(1-c[1])*h-2,sx+(1-c[0])*w+3,sy+c[1]*h+2];if(r[0]<0||r[2]>W||r[1]<0||r[3]>H)continue;if(!placed.some(p=>r[0]<p[2]&&r[2]>p[0]&&r[1]<p[3]&&r[3]>p[1])){ok=[c,r];break}}
  if(ok){o.center.set(ok[0][0],ok[0][1]);o.visible=true;placed.push(ok[1])}else{o.center.set(.5,.5);o.visible=false}}}
/* plan / profile labels: same rule - try a few nearby positions, otherwise hide */
function lbBox(e){if(e.tagName==="text"){const fs=+(e.getAttribute("font-size")||10),bold=+(e.getAttribute("font-weight")||400)>=600,w=e.textContent.length*fs*(bold?0.6:0.56),x=+e.getAttribute("x"),y=+e.getAttribute("y"),a=e.getAttribute("text-anchor")||"start",x0=a==="middle"?x-w/2:a==="end"?x-w:x;return[x0,y-fs*0.85,x0+w,y+fs*0.25]}
 if(e.tagName==="rect"){const x=+e.getAttribute("x"),y=+e.getAttribute("y");return[x,y,x+ +e.getAttribute("width"),y+ +e.getAttribute("height")]}
 if(e.tagName==="g"){let b=null;for(const c of e.children){const q=lbBox(c);if(!q)continue;b=b?[Math.min(b[0],q[0]),Math.min(b[1],q[1]),Math.max(b[2],q[2]),Math.max(b[3],q[3])]:q}return b}return null}
function declutterSVG(svg){const vb=(svg.getAttribute("viewBox")||"0 0 1600 1000").split(/\s+/).map(Number);const items=[...svg.querySelectorAll("[data-lp]")].map((e,i)=>({e,i,p:+e.getAttribute("data-lp"),b:lbBox(e)})).filter(o=>o.b&&isFinite(o.b[0]));items.sort((a,b)=>a.p-b.p||a.i-b.i);const placed=[],pad=2;
 for(const o of items){o.e.removeAttribute("display");o.e.removeAttribute("transform");const[x0,y0,x1,y1]=o.b,w=x1-x0,h=y1-y0;const cand=o.e.hasAttribute("data-ns")?[[0,0]]:[[0,0],[0,-(h+6)],[0,h+6],[w/2+8,0],[-(w/2+8),0],[w+8,0],[-(w+8),0]];let ok=null;
  for(const[dx,dy]of cand){const r=[x0+dx-pad,y0+dy-pad,x1+dx+pad,y1+dy+pad];if(r[0]<vb[0]||r[2]>vb[0]+vb[2]||r[1]<vb[1]||r[3]>vb[1]+vb[3])continue;if(!placed.some(q=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1])){ok=[dx,dy,r];break}}
  if(ok){if(ok[0]||ok[1])o.e.setAttribute("transform","translate("+ok[0].toFixed(1)+","+ok[1].toFixed(1)+")");placed.push(ok[2])}else o.e.setAttribute("display","none")}}
/* ---------- Rev 13: profile of the pending sheets - basis switch: tender drawing chainage as printed (default, A-37) or matched to this route by position (Rev 12, A-33 to A-36) ---------- */
const PSC={T1:"#5b3fa0",T2:"#b8a5dc",S:"#EF6925",A7:"#EF6925",D:"#5b3fa0"};
function setPB(v){try{localStorage.setItem("m524-profile-basis",v)}catch(e){}location.hash="basis="+v;location.reload()}
function cspOf(ch){return"L230083161-PL07B-P-CSP-"+String(Math.min(51,Math.max(1,Math.floor(ch/500+1e-9)+1))).padStart(3,"0")}
function psSeg(ch){if(PB==="drw")return null;for(const q of PSEGT)if(ch>=q.m0-1e-6&&ch<=q.m1+1e-6)return q;return null}
function psKey(L,ch){if(PB==="drw"){if(ch>=1500-1e-6&&ch<=4500+1e-6)return"APP";return L==="7A"?"A7":"D"}
 if(ch<1500-1e-6)return"S";if(ch<=4500+1e-6)return"APP";const q=psSeg(ch);const k=q?q.q:"T2";return L==="7A"?"A7":k}
function psRow(L,ch){const t=M.lines[L].tab;let best=null,bd=1e9;for(const r of t){if(!r.tch)continue;const d=Math.abs(r.sta-ch);if(d<bd){bd=d;best=r}}return best}
const TREF="Stantec L230083161-PL07B-P-CSP-001 to 051 Rev 00, 'Issued for tender' 29-Jan-25 - consultant's tender design, NOT a shop drawing and NOT approved";
function psText(L,ch){const k=psKey(L,ch),q=psSeg(ch);
 const d="TENDER design profile ("+TREF+"), taken at the chainage printed on the drawing: CH "+chs(ch)+" here = CH "+chs(ch)+" on "+cspOf(ch)+", sheet by sheet, as instructed 17-Nov-26 (A-37). The tender chainage is NOT the approved chainage: the same points on the approved sheets carry tender chainages about 1.5 km higher, so these levels belong about 1.5-2.0 km further along the tender route (C-16). INDICATIVE ONLY",
  t1="TENDER design profile ("+TREF+"). Matched by position: every bend / chamber the tender prints here lies within 25 m of this route and the lengths agree (A-33). INDICATIVE",
  t2="TENDER design profile ("+TREF+"), matched by position and stretched along this route between the nearest points common to both routes - the tender line runs "+(q&&q.off>25?"up to "+f2(q.off)+" m away":"a different length")+" here"+(q?" (tender "+f2(q.dt)+" m vs this route "+f2(q.dm)+" m)":"")+" (A-34). INDICATIVE ONLY",
  s="ASSUMED - straight line between the tender levels at Bedai PS (tender CH 0+000: IL 39.27, ground 44.19) and the approved levels at CH 1+500. The tender route goes a different way here (F-12, A-36)";
 if(k==="APP")return"Profile table on the approved shop drawing (Rev 01, Code B)";
 if(k==="S")return s;
 if(k==="D")return d;
 if(k==="A7"){const b=PB==="drw"?d:(q&&q.q==="T1")?t1:t2;return"ASSUMED equal to the Line 7B profile - approved 7A and 7B inverts are identical at all 151 stations of sheets 04-09. No readable 7A profile in the folder (A-35, G-15). 7B source: "+b}
 return k==="T1"?t1:t2}
function psInfo(L,r){const st={APP:"M",T1:"I",T2:"I",S:"A",A7:"A",D:"I"}[r.k];const nm={APP:"Approved",T1:"Tender profile (not approved)",T2:"Tender profile, stretched (not approved)",S:"Assumed straight line",A7:"Taken equal to Line 7B (assumed)",D:"Tender profile (not approved)"}[r.k];
 const rows=[["Chainage",chs(r.a)+" to "+chs(r.b)],["Length (m)",f2(r.b-r.a)],["Source",psText(L,(r.a+r.b)/2)]];
 if(PB==="drw"&&(r.k==="D"||r.k==="A7"))rows.push(["Tender chainage","CH "+chs(r.a)+" to "+chs(r.b)+" on "+cspOf(r.a+0.01).slice(-7)+" to "+cspOf(r.b-0.01).slice(-7)+" - same chainage as here"+(r.b>23399.4?" (route ends at CH 23+399.45: tender CH 23+399.45 to 25+425.46 not used, F-14)":"")]);
 else if(r.k==="T1"||r.k==="T2"||r.k==="A7"){const q=psSeg((r.a+r.b)/2);if(q)rows.push(["Tender chainage","CH "+chs(q.t0)+" to "+chs(q.t1)+" on the tender drawings"])}
 if(PB==="drw"&&(r.k==="D"||r.k==="A7"))rows.push(["Drawing",cspOf(r.a+0.01)+" to "+cspOf(r.b-0.01).slice(-3)]);
 return{title:"Profile - Line "+L+" - "+nm,status:st,rows}}
function stepInfo(q){return{title:"Profile step at CH "+chs(q.ch)+" - Line "+q.L+" - chainage conflict (C-16)",status:"C",rows:[
 ["Approved shop drawing (Code B)","Invert "+f2(q.a_il)+", ground "+f2(q.a_egl)+" at CH "+chs(q.ch)],
 ["Tender drawing at the same printed chainage","Invert "+f2(q.t_il)+", ground "+f2(q.t_egl)+" at CH "+chs(q.ch)+" on "+cspOf(q.ch===1500?1499:4501)+(q.ch===1500?" (also printed on CSP-004)":" (also printed on CSP-009)")],
 ["Step in invert",f2(Math.abs(q.a_il-q.t_il))+" m"],
 ["Why","A pipe cannot step like this. It comes from taking the tender levels at their printed chainage (A-37): the tender chainage is not the approved chainage (C-16). Matched by position, the tender invert at this point (tender CH "+chs(q.p_tch)+(q.ch===1500?", extrapolated":"")+") is "+f2(q.p_il)+" against the approved "+f2(q.a_il)+"."],
 ["Shown","As drawn - not smoothed (F-13)"]]}}
function netInfo(L,a,b){const m=(a.ch+b.ch)/2,st=stAt(m),sh=sheetOf(m),ln=M.lines[L],ss=String(sh).padStart(2,"0"),pr=psRow(L,m),k=psKey(L,m);
 const rows=[["Approval status",STL[st]],["Chainage",chs(a.ch)+" to "+chs(b.ch)],["Plan length (m)",f2(b.ch-a.ch)],["Zone","Zone "+zoneOf(m)+" (MGCC-M524-SD-147 Zone Layout)"],["Drawing",ln.dwg+"/"+sh+" - not in the folder"],
  ["Alignment","Traced from the CAD content carried inside file 0102 (FOC drawings 1307-MGCC-SEWA-SD-PL007-INC-FOC-01 to 10) with its chainage labels, then shifted onto the approved coordinates of sheets 04-09 (4.38 m RMS). Zone 1 checks to about 2 m; beyond Zone 1 INDICATIVE, about +/-15 m (A-27)"],
  ["Line position",L==="7A"?"7A drawn 2.20 m to the right of 7B looking up-chainage, as on sheets 04-09 - ASSUMED (A-28)":"Traced line taken as 7B (DN1200), as the key plan legend shows it"],
  ["Profile",psText(L,m)],["Levels here","Invert "+f2(a.il)+" to "+f2(b.il)+", ground "+f2(eglAt(L,m))]];
 if(pr&&k!=="S"&&k!=="APP")rows.push(["Tender reference","Nearest tender station CH "+chs(pr.tch)+" on L230083161-PL07B-P-CSP-"+String(pr.tsh).padStart(3,"0")+(L==="7A"?" (Line 7B drawing)":"")]);
 rows.push(["Needed","Layout & profile "+ln.dwg+"/"+sh+" and SD-127/"+sh+" with the Engineer's code (G-08)"+(L==="7A"?"; 7A profile (G-15)":"")]);
 return{title:"Line "+L+" DN"+ln.dn+" GRE - sheet "+ss+" - "+STN[st],status:st,rows}}
function psStrip(g,X,s,L,lft,bot,top,Y){const runs=[];const push=(a,b,k)=>{const r=runs[runs.length-1];if(r&&r.k===k&&Math.abs(r.b-a)<1e-6)r.b=b;else runs.push({a,b,k})};
 const segs=PB==="drw"?[[0,1500,"D"],[1500,4500,"APP"],[4500,23399.45,"D"]]:[[0,1500,"S"],[1500,4500,"APP"]].concat(PSEGT.map(q=>[Math.max(4500,q.m0),q.m1,q.q]).filter(q=>q[1]>q[0]+1e-6));
 for(const [a,b,k] of segs){const lo=Math.max(a,s.from),hi=Math.min(b,s.to);if(hi>lo+1e-6)push(lo,hi,(L==="7A"&&k!=="APP")?"A7":k)}
 if(!runs.length||runs.every(r=>r.k==="APP"))return;
 el("text",{x:lft-6,y:bot+37,"font-size":8,"text-anchor":"end",fill:"#555"},g,"PROFILE");
 for(const r of runs){const x0=X(r.a),x1=X(r.b);const e=el("rect",{x:x0,y:bot+31,width:Math.max(1,x1-x0-0.4),height:6,fill:r.k==="APP"?COL[L]:PSC[r.k],opacity:(r.k==="S"||r.k==="A7")?.75:1},g);clickable(e,psInfo(L,r))}
 if(PB!=="drw"||top==null||!Y)return;
 for(const q of PSTEP){if(q.L!==L||q.ch<s.from-1e-6||q.ch>s.to+1e-6)continue;const x=X(q.ch),inf=stepInfo(q),y1=Y(Math.max(q.a_il,q.t_il))-14,y2=Y(Math.min(q.a_il,q.t_il))+14;
  el("line",{x1:x,y1:y1,x2:x,y2:y2,stroke:"#FF0000","stroke-width":2,"stroke-dasharray":"5 3"},g);
  const tr=el("path",{d:"M"+x+","+(bot+29)+"l-5,9h10z",fill:"#FF0000"},g);clickable(tr,inf);
  const tx=el("text",{x:x+(q.ch===1500?-6:6),y:Math.max(top+30,y1-4),"font-size":10,"font-weight":700,fill:"#FF0000",stroke:"#fff","stroke-width":3,"paint-order":"stroke","text-anchor":q.ch===1500?"end":"start","data-lp":1},g,"STEP "+f2(Math.abs(q.a_il-q.t_il))+" m (C-16)");clickable(tx,inf)}}
(function(){const set=()=>{for(const r of document.querySelectorAll("input[name=pbasis]")){r.checked=r.value===PB;r.onchange=()=>{if(r.checked&&r.value!==PB)setPB(r.value)}}};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",set);else set()})();
