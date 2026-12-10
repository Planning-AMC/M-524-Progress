/* ---------- IC-01 valve chamber: PLACEHOLDER built to the IC-03 (MOV-11) GA, MGCC-M524-SD-138 Rev 0 ---------- */
// o = distance from Line 7A centreline, measured to the side away from Line 7B (SD-138 plan, left to right)
// a = distance along Line 7A from CH 2+000, positive up-chainage (SD-138 plan, bottom to top)
const ICP={ch:2000,il:49.488,dn:0.6,toc:0.74,base:0.40,proj:0.40,blind:0.075,hin:3.63,slab:0.30,oin:5.94,lin:2.15,wall:0.40,ain:2.50,br:[-1.5,1.5],pin:0.73,pout:0.37,mov:0.39,dj:0.30,out:4.00};
const ICCOL={struct:"#b9b3ab",base:"#a59f97",blind:"#d8d2ca",roof:"#cfc9c0",cover:"#444",ladder:"#8fa3ad",sump:"#5d5650",sup:"#8d867d",vent:"#2e7d32",pipe:"#607d8b",tee:"#555",pud:"#455a64",flange:"#263238",joint:"#3d4f58",mov:"#d62828",act:"#8e1b1b",dj:"#6d4c41",open:"#7b2cbf"};
const PH="PLACEHOLDER: IC-03 (MOV-11) layout from MGCC-M524-SD-138 Rev 0, used at your instruction until the IC-01 drawing is issued. Not the IC-01 design.";
function icMake(){const ch=ICP.ch,h=M.lines["7A"].hz;let i=0;for(let j=0;j<h.length-1;j++)if(ch>=h[j].ch&&ch<=h[j+1].ch){i=j;break}
 const p=h[i],q=h[i+1];let ux=q.E-p.E,uy=q.N-p.N;const l=Math.hypot(ux,uy);ux/=l;uy/=l;let rx=uy,ry=-ux;const A=posAt("7A",ch),B=posAt("7B",ch);if((B.E-A.E)*rx+(B.N-A.N)*ry>0){rx=-rx;ry=-ry}
 const ax=ICP.il+ICP.dn/2,toc=ax-ICP.toc,fgl=toc+ICP.hin,cl=fgl+ICP.slab,t=tabAt("7A",ch);
 return{id:"IC-01",ch,E:A.E,N:A.N,ux,uy,rx,ry,o7B:(B.E-A.E)*rx+(B.N-A.N)*ry,ax,il:ICP.il,toc,base0:toc-ICP.base,blind0:toc-ICP.base-ICP.blind,fgl,cl,o0:ICP.oin,o1:ICP.oin+ICP.lin,w:ICP.wall,a0:-ICP.ain,a1:ICP.ain,mil:ilAt("7A",ch),bil:ilAt("7B",ch),grade:t.GRADE,egl:eglAt("7A",ch),sheet:4}}
const IC=icMake();
function icEN(c,o,a){return[c.E+a*c.ux+o*c.rx,c.N+a*c.uy+o*c.ry]}
function icV(c,o,a,z){const p=icEN(c,o,a);return V(p[0],p[1],z)}
function icBoxes(c){const B=[],w=c.w,O0=c.o0,O1=c.o1,A0=c.a0,A1=c.a1,pj=ICP.proj,X=(n,o0,o1,a0,a1,z0,z1,k,st,b)=>B.push({n,o0,o1,a0,a1,z0,z1,k,st,b});
 X("Blinding concrete 75 thick",O0-w-pj-0.05,O1+w+pj+0.05,A0-w-pj-0.05,A1+w+pj+0.05,c.blind0,c.base0,"blind","I","75 thick (Section A, dimensioned); plan extent scaled");
 X("RC base slab 400 thick",O0-w-pj,O1+w+pj,A0-w-pj,A1+w+pj,c.base0,c.toc,"base","I","400 thick (Section A, dimensioned); toe of 0.40 m beyond the walls scaled off the N.T.S. section (A-23)");
 X("RC wall 400 - Line 7A side",O0-w,O0,A0-w,A1+w,c.toc,c.fgl,"struct","M","Walls 400 (plan); internal height 3630 (Section A)");
 X("RC wall 400 - outlet side",O1,O1+w,A0-w,A1+w,c.toc,c.fgl,"struct","M","Walls 400 (plan); internal height 3630 (Section A)");
 X("RC wall 400 - down-chainage end",O0,O1,A0-w,A0,c.toc,c.fgl,"struct","M","Walls 400 (plan); internal 5000 = 1000 + 3000 + 1000");
 X("RC wall 400 - up-chainage end",O0,O1,A1,A1+w,c.toc,c.fgl,"struct","M","Walls 400 (plan); internal 5000 = 1000 + 3000 + 1000");
 X("RC cover slab 300",O0-w,O1+w,A0-w,A1+w,c.fgl,c.cl,"roof","M","300 thick (Section A); top of slab = CL");
 X("1000 x 1000 removable precast RCC cover with lifting hooks",O0+0.5,O0+1.5,A0+0.5,A0+1.5,c.cl,c.cl+0.03,"cover","M","Cover plan: 500 / 1000 / 650 across; 500 / 1000 from the end wall");
 X("1000 x 1000 removable precast RCC cover with lifting hooks",O0+0.5,O0+1.5,A1-1.5,A1-0.5,c.cl,c.cl+0.03,"cover","M","Cover plan: 500 / 1000 / 650 across; 500 / 1000 from the end wall");
 X("Aluminium access ladder with safety cage",O1-0.14,O1-0.04,-0.25,0.25,c.toc,c.fgl,"ladder","I","On the outlet-side wall under the 750 manhole (plan); ladder size not drawn");
 X("Drain sump 300 x 300 x 200 deep",O0,O0+0.3,0,0.3,c.toc-0.2,c.toc+0.01,"sump","I","300 x 300 x 200 (dimensioned); position scaled off the plan");
 return B}
function icRounds(c){return[
 {n:"Dia 750 heavy duty DI manhole cover, locking and hinged, GRP sealing plate",o:c.o1-0.45,a:0,d:0.75,z0:c.cl,z1:c.cl+0.03,k:"cover",st:"M",b:"Cover plan: dia 750, centre 450 from the outlet-side wall and 2500 from the end wall"},
 {n:"Long air vent with insect mesh",o:c.o1-0.25,a:c.a0+0.25,d:0.2,z0:c.toc+0.3,z1:c.cl+0.35,k:"vent",st:"I",b:"Position 250 / 250 from the inner corner (cover plan, dimensioned); pipe size, drop and height above the slab not drawn"},
 {n:"Short air vent with insect mesh",o:c.o0+0.25,a:c.a1-0.25,d:0.2,z0:c.fgl,z1:c.cl+0.35,k:"vent",st:"I",b:"Position scaled off the cover plan; size and height not drawn"}]}
function icRun(c){const w=c.w,p0=c.o0-w-ICP.pout,p1=c.o0+ICP.pin,m1=p1+ICP.mov,d1=m1+ICP.dj,q1=c.o1+w+ICP.pout;return[
 {id:"01",n:"GRE unequal tee 900 x 600 SC x SC x SC (branch outlet)",o0:0.45,o1:0.85,d:0.68,k:"tee",st:"I",b:"Item 01, qty 2. Tee body length and OD not drawn - shown 0.40 m long (indicative)"},
 {id:"-",n:"DN600 GRE pipe incl. 900 long rocker pipe at the wall",o0:0.85,o1:p0,d:0.6,k:"pipe",st:"D",b:"5940 (7A CL to inner wall face) - 400 wall - 370 puddle pipe outside (A-22)"},
 {id:"02",n:"1500 long GRE puddle pipe with IPF, FL x PE, 2 Nos 1/2\" instrument tappings with ball valves",o0:p0,o1:p1,d:0.6,k:"pud",st:"D",b:"Item 02: 1500 long (dimensioned). 370 outside / 400 wall / 730 inside, derived so that 390 + 300 close the 2150 internal length (A-22)"},
 {id:"03",n:"Motorized butterfly valve DN600",o0:p1,o1:m1,d:0.78,k:"mov",st:"I",b:"Item 03: face to face 390 (dimensioned). Body / flange diameter not drawn - 0.78 m indicative"},
 {id:"04",n:"Dismantling joint DN600",o0:m1,o1:d1,d:0.72,k:"dj",st:"I",b:"Item 04: length 300 (dimensioned). Diameter not drawn - indicative"},
 {id:"02",n:"1500 long GRE puddle pipe with IPF, FL x PE, 2 Nos 1/2\" instrument tappings with ball valves",o0:d1,o1:q1,d:0.6,k:"pud",st:"D",b:"Item 02: 1500 long (dimensioned). 730 inside / 400 wall / 370 outside derived (A-22)"},
 {id:"-",n:"DN600 GRE rocker pipe 900 long",o0:q1,o1:q1+0.9,d:0.6,k:"pipe",st:"M",b:"Plan note 'DN600 GRE ROCKER PIPE 900 LONG (TYP.)'"},
 {id:"-",n:"DN600 GRE pipe - onward run, open end",o0:q1+0.9,o1:c.o1+ICP.out,d:0.6,k:"pipe",st:"A",b:"Drawn to 4000 beyond the inner wall face, where SD-138 meets the existing DN600 AC line (items 05-07, IC-03 only). IC-01 onward route not drawn - G-03 (A-24)"}]}
function icRings(c){const w=c.w,p0=c.o0-w-ICP.pout,q1=c.o1+w+ICP.pout;return[
 {n:"Puddle flange (IPF) at mid wall",o:c.o0-w/2,l:0.05,d:0.9,k:"flange",st:"I",b:"Note 4: puddle flange at mid of the chamber wall; flange diameter not drawn"},
 {n:"Puddle flange (IPF) at mid wall",o:c.o1+w/2,l:0.05,d:0.9,k:"flange",st:"I",b:"Note 4: puddle flange at mid of the chamber wall; flange diameter not drawn"},
 {n:"GRE pipe joint - puddle pipe / rocker pipe",o:p0,l:0.1,d:0.7,k:"joint",st:"D",b:"Outer end of the 1500 puddle pipe (A-22); joint size not drawn"},
 {n:"GRE pipe joint - end of 900 rocker pipe",o:p0-0.9,l:0.1,d:0.7,k:"joint",st:"D",b:"Rocker pipe 900 long (plan note); joint size not drawn"},
 {n:"GRE pipe joint - puddle pipe / rocker pipe",o:q1,l:0.1,d:0.7,k:"joint",st:"D",b:"Outer end of the 1500 puddle pipe (A-22); joint size not drawn"},
 {n:"GRE pipe joint - end of 900 rocker pipe",o:q1+0.9,l:0.1,d:0.7,k:"joint",st:"D",b:"Rocker pipe 900 long (plan note); joint size not drawn"}]}
function icAct(c,a){const p1=c.o0+ICP.pin,m1=p1+ICP.mov,s=a>0?-1:1;return[
 {n:"MOV electric actuator",o0:p1+0.05,o1:m1-0.05,a0:Math.min(a+s*0.40,a+s*0.85),a1:Math.max(a+s*0.40,a+s*0.85),z0:c.ax-0.2,z1:c.ax+0.2,k:"act",st:"I",b:"Actuator on the chamber-centre side of each valve (plan); size not drawn"},
 {n:"Valve support pedestal",o0:p1+0.06,o1:m1-0.06,a0:a-0.15,a1:a+0.15,z0:c.toc,z1:c.ax-0.39,k:"sup",st:"I",b:"Support under the valve shown on Section A; size not drawn"}]}
function icChamRows(c){const m=icEN(c,(c.o0+c.o1)/2,0);return[["Placeholder",PH],["Chainage","2+000.00 on Line 7A (label '(MOV-7) CH2+2000', A-07)"],["Chamber centre E, N (derived)",f2(m[0])+", "+f2(m[1])],["Side","Away from Line 7B, as drawn on SD-138 (7B is "+f2(-c.o7B)+" m on the other side of 7A; SD-138 shows 2200)"],["Internal size (m)","2.15 across the mains x 5.00 along (SD-138 plan); walls 0.40"],["Inner wall face from 7A CL (m)","5.94 (SD-138 '5940')"],["Branches","2 x DN600 GRE at CH "+chs(c.ch-1.5)+" and "+chs(c.ch+1.5)+" - 3.00 m apart (SD-138 1000 / 3000 / 1000)"],["DN600 invert (m)",f2(c.il)+" printed at IC-01 (SD-131/4, /5) = 7A IL "+f2(c.mil)+" + 0.45 - 0.30, i.e. a centreline tee as on SD-138"],["Top of base slab TOC (m)",f2(c.toc)+" = DN600 axis "+f2(c.ax)+" - 0.74 (scaled off N.T.S. Section A - INDICATIVE, A-21)"],["Cover slab underside = FGL on SD-138 (m)",f2(c.fgl)+" = TOC + 3.63 (dimensioned)"],["Cover level CL (m)",f2(c.cl)+" = slab underside + 0.30 (derived)"],["Depth CL to floor / to DN600 invert (m)",f2(c.cl-c.toc)+" / "+f2(c.cl-c.il)],["Grading level / EGL at 7A CH 2+000 (m)",f2(c.grade)+" / "+f2(c.egl)+" (SD-131/4 profile table)"],["Depth check","CL is "+f2(c.grade-c.cl)+" m BELOW the grading level at 7A CH 2+000. SD-138 puts the slab 0.30 above FGL, so IC-01 would need about "+f2(c.grade-c.fgl)+" m more internal height - flag F-07"],["Drawing","MGCC-M524-SD-138 Rev 0 (IC-03, for approval, no Engineer's code); position and IL from SD-131/4, /5 Rev 01"],["Not modelled","Existing AC tie-in items 05-07, item 09, PVC cable sleeves, instrument tappings, grab bar, waterproofing, screed falls"]]}
function icInfo(c,part){return{title:"IC-01 (MOV-7) PLACEHOLDER - "+part,status:"P",rows:icChamRows(c).concat([ckRow("IC-01")])}}
function icElInfo0(c,e){const st={M:"FROM DRAWING (SD-138 dimension)",D:"DERIVED from SD-138 dimensions",I:"INDICATIVE (scaled or not drawn)",A:"ASSUMED"}[e.st];return{title:"IC-01 PLACEHOLDER - "+e.n,status:"P",rows:[["Placeholder",PH],["Dimension status",st],["Dimension basis",e.b],["Level bottom / top (m)",(e.z0!=null?f2(e.z0)+" / "+f2(e.z1):f2(c.ax-e.d/2)+" / "+f2(c.ax+e.d/2))],["Chamber CL / TOC (m)",f2(c.cl)+" / "+f2(c.toc)],["Drawing","MGCC-M524-SD-138 Rev 0 - IC-03 (MOV-11) GA: plan, cover plan, Section A, fittings schedule"]]}}
function icItemInfo0(c,it,a){const r=icElInfo(c,it);r.title="IC-01 PLACEHOLDER - "+(it.id!=="-"?"Item "+it.id+" - ":"")+it.n;r.rows.splice(1,0,["Branch","Tee on 7A at CH "+chs(c.ch+a)+"; DN600 axis "+f2(c.ax)+", invert "+f2(c.il)],["Distance from 7A CL (m)",f2(it.o0)+" to "+f2(it.o1)+" (length "+f2(it.o1-it.o0)+")"]);return r}
function addIc3d(c){const g=new THREE.Group();g.userData.cham=c.id;CHG[c.id]=g;grp.add(g);const rot=Math.atan2(c.uy,c.ux);
 const box=(b,col,op)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(b.a1-b.a0,b.z1-b.z0,b.o1-b.o0),mat(col,op));m.position.copy(icV(c,(b.o0+b.o1)/2,(b.a0+b.a1)/2,(b.z0+b.z1)/2));m.rotation.y=rot;m.userData.info=icElInfo(c,b);pick.push(m);g.add(m)};
 for(const b of icBoxes(c))box(b,ICCOL[b.k],b.k==="struct"?0.4:b.k==="roof"?0.28:b.k==="base"||b.k==="blind"?0.8:1);
 for(const r of icRounds(c))g.add(cylBetween(icV(c,r.o,r.a,r.z0),icV(c,r.o,r.a,r.z1),r.d/2,mat(ICCOL[r.k]),icElInfo(c,r),20));
 for(const a of ICP.br){const run=icRun(c);for(const it of run)g.add(cylBetween(icV(c,it.o0,a,c.ax),icV(c,it.o1,a,c.ax),it.d/2,mat(ICCOL[it.k],it.st==="A"?0.6:1),icItemInfo(c,it,a),20));
  for(const j of icRings(c))g.add(cylBetween(icV(c,j.o-j.l/2,a,c.ax),icV(c,j.o+j.l/2,a,c.ax),j.d/2,mat(ICCOL[j.k]),icElInfo(c,j),20));
  for(const x of icAct(c,a))box(x,ICCOL[x.k],1);
  const e=new THREE.Mesh(new THREE.SphereGeometry(0.34,14,10),mat(ICCOL.open));e.position.copy(icV(c,c.o1+ICP.out,a,c.ax));e.userData.info=icItemInfo(c,run[7],a);pick.push(e);g.add(e)}
 if(on("yLB")){const t=sprite("IC-01 (MOV-7) "+chs(c.ch)+" - PLACEHOLDER",COL.ic);t.scale.multiplyScalar(.8);t.userData.lp=2;t.position.copy(icV(c,(c.o0+c.o1)/2,0,c.cl+2.2));g.add(t)}}
function drawIcPlan(svg,X,Y,k){const c=IC;const P=(o,a)=>{const p=icEN(c,o,a);return[X(p[0]),Y(p[1])]};const poly=(o0,o1,a0,a1)=>[[o0,a0],[o1,a0],[o1,a1],[o0,a1]].map(q=>P(q[0],q[1]).join(",")).join(" ");ckPitPlan(svg,"IC-01",poly);
 const seg=(a,o0,o1,w,col,op,info)=>{const p=P(o0,a),q=P(o1,a);const e=el("line",{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:col,"stroke-width":w,opacity:op||1},svg);clickable(e,info);return e};
 const lbl=()=>{if(!on("yLB"))return;const t=P(c.o1+ICP.out,0);el("text",{x:t[0]+12,y:t[1]+(k<6?28:4),"font-size":11,"font-weight":600,fill:COL.ic,"data-lp":2},svg,"IC-01 (MOV-7) "+chs(c.ch)+" - PLACEHOLDER")};
 if(k<6){const run=icRun(c);for(const a of ICP.br)seg(a,0.45,c.o1+ICP.out,Math.max(1.6,0.6*k),ICCOL.pipe,1,icItemInfo(c,run[1],a));const e=el("polygon",{points:poly(c.o0-c.w,c.o1+c.w,c.a0-c.w,c.a1+c.w),fill:COL.ic,stroke:"#fff","stroke-width":1},svg);clickable(e,ckTag(icInfo(c,"valve chamber"),"IC-01","IC","all"));const m=P((c.o0+c.o1)/2,0);const e2=el("circle",{cx:m[0],cy:m[1],r:7,fill:"none",stroke:COL.ic,"stroke-width":2},svg);clickable(e2,ckTag(icInfo(c,"valve chamber"),"IC-01","IC","all"));lbl();return}
 const bx=icBoxes(c);for(const b of bx){if(b.k==="roof"||b.k==="cover")continue;const dsh=b.k==="base"||b.k==="blind";const e=el("polygon",{points:poly(b.o0,b.o1,b.a0,b.a1),fill:dsh?"none":ICCOL[b.k],stroke:b.k==="base"?"#8d867d":b.k==="blind"?"#c9c2b8":"#555","stroke-dasharray":dsh?"5 3":"none",opacity:0.9},svg);clickable(e,icElInfo(c,b))}
 for(const a of ICP.br){const run=icRun(c);for(const it of run)seg(a,it.o0,it.o1,it.d*k,ICCOL[it.k],it.st==="A"?0.6:0.95,icItemInfo(c,it,a));
  for(const j of icRings(c))seg(a,j.o-j.l/2,j.o+j.l/2,j.d*k,ICCOL[j.k],1,icElInfo(c,j));
  const x=icAct(c,a)[0];const e=el("polygon",{points:poly(x.o0,x.o1,x.a0,x.a1),fill:ICCOL.act,stroke:"#fff"},svg);clickable(e,icElInfo(c,x));
  const q=P(c.o1+ICP.out,a);const e2=el("circle",{cx:q[0],cy:q[1],r:0.34*k,fill:ICCOL.open},svg);clickable(e2,icItemInfo(c,run[7],a));
  if(on("yLB")&&k>=12){const off=a+(a>0?0.8:-0.8);for(const q of[[(run[0].o0+run[0].o1)/2,"01"],[(run[3].o0+run[4].o1)/2,"03 + 04"]]){const p=P(q[0],off);el("text",{x:p[0],y:p[1]+4,"font-size":10,"font-weight":700,"text-anchor":"middle",fill:"#112528"},svg,q[1])}}}
 for(const b of bx){if(b.k!=="cover")continue;const e=el("polygon",{points:poly(b.o0,b.o1,b.a0,b.a1),fill:"none",stroke:"#444","stroke-dasharray":"4 2"},svg);clickable(e,icElInfo(c,b))}
 for(const r of icRounds(c)){const p=P(r.o,r.a);const e=el("circle",{cx:p[0],cy:p[1],r:r.d/2*k,fill:r.k==="cover"?"none":ICCOL[r.k],stroke:r.k==="cover"?"#444":"#fff","stroke-width":r.k==="cover"?1.5:1},svg);clickable(e,icElInfo(c,r))}
 if(DET()){const t=P(c.o1+c.w,c.a0-c.w);el("text",{x:t[0]+10,y:t[1]+18,"font-size":11,fill:"#333"},svg,"Internal 2.15 x 5.00 m, walls 0.40 m (placeholder)")}lbl()}
function drawIcSec(svg,XX,YY,det){const c=IC,pj=ICP.proj,w=c.w,bx=icBoxes(c),g=n=>bx.find(b=>b.n.startsWith(n));
 const R=(o0,o1,z0,z1,fill,info,op,stroke)=>{const e=el("rect",{x:XX(o0),y:YY(z1),width:Math.max(1,XX(o1)-XX(o0)),height:Math.max(1,YY(z0)-YY(z1)),fill,stroke:stroke||"#555","stroke-width":.5,opacity:op||1},svg);if(info)clickable(e,info);return e};{const x=ckPitExt("IC-01");if(x)ckPitR(svg,"IC-01",XX(x.x0),XX(x.x1),YY(x.z0),YY(x.z1))}
 const circ=(o,z,r,col,info)=>{const e=el("ellipse",{cx:XX(o),cy:YY(z),rx:Math.abs(XX(o+r)-XX(o)),ry:Math.abs(YY(z-r)-YY(z)),fill:col,stroke:"#fff","stroke-width":.6},svg);clickable(e,info)};
 R(c.o0-w-pj-0.05,c.o1+w+pj+0.05,c.blind0,c.base0,ICCOL.blind,icElInfo(c,g("Blinding")));R(c.o0-w-pj,c.o1+w+pj,c.base0,c.toc,ICCOL.base,icElInfo(c,g("RC base")));
 R(c.o0,c.o1,c.toc,c.fgl,"#f6f2fa",icInfo(c,"valve chamber"),1,"none");
 R(c.o0-w,c.o0,c.toc,c.fgl,ICCOL.struct,icElInfo(c,g("RC wall 400 - Line 7A")));R(c.o1,c.o1+w,c.toc,c.fgl,ICCOL.struct,icElInfo(c,g("RC wall 400 - outlet")));
 R(c.o0-w,c.o1+w,c.fgl,c.cl,ICCOL.roof,icElInfo(c,g("RC cover slab")));
 const cv=g("1000 x 1000");R(cv.o0,cv.o1,c.cl,c.cl+0.04,ICCOL.cover,icElInfo(c,cv));const rd=icRounds(c);R(rd[0].o-0.375,rd[0].o+0.375,c.cl,c.cl+0.04,ICCOL.cover,icElInfo(c,rd[0]));
 for(const v of rd.slice(1))R(v.o-0.06,v.o+0.06,v.z0,v.z1,ICCOL.vent,icElInfo(c,v),1,"none");
 R(c.o1-0.14,c.o1-0.04,c.toc,c.fgl,ICCOL.ladder,icElInfo(c,g("Aluminium")),.9);
 circ(c.o7B,c.bil+0.6,0.6,COL["7B"],{title:"Line 7B DN1200 GRE at CH 2+000 (cut)",status:"M",rows:[["Invert level (m)",f2(c.bil)+" (SD-127/4 profile table)"],["Offset from 7A (m)",f2(-c.o7B)+" (from coordinates; SD-138 shows 2200)"]]});
 circ(0,c.mil+0.45,0.45,COL["7A"],{title:"Line 7A DN900 GRE at CH 2+000 (cut)",status:"M",rows:[["Invert level (m)",f2(c.mil)+" (SD-131/4 profile table)"],["Axis level (m)",f2(c.mil+0.45)+" = DN600 branch axis (centreline tee)"]]});
 const a=ICP.br[1],run=icRun(c);for(const it of run){const r=it.d/2;R(it.o0,it.o1,c.ax-r,c.ax+r,ICCOL[it.k],icItemInfo(c,it,a),it.st==="A"?0.6:1,"#fff")}
 for(const j of icRings(c))R(j.o-j.l/2,j.o+j.l/2,c.ax-j.d/2,c.ax+j.d/2,ICCOL[j.k],icElInfo(c,j),1,"none");
 const sp=icAct(c,a)[1];R(sp.o0,sp.o1,sp.z0,sp.z1,ICCOL.sup,icElInfo(c,sp),1,"none");
 const oe=XX(c.o1+ICP.out);el("circle",{cx:oe,cy:YY(c.ax),r:Math.max(2,Math.abs(XX(0.34)-XX(0))),fill:ICCOL.open},svg);
 if(!det)return;
 const t=(x,y,s,o)=>el("text",Object.assign({x,y,"font-size":11,fill:"#112528"},o||{}),svg,s);
 const dH=(o0,o1,z,s,col)=>{const y=YY(z);el("line",{x1:XX(o0),y1:y,x2:XX(o1),y2:y,stroke:col||"#112528","stroke-width":.8},svg);for(const o of[o0,o1])el("line",{x1:XX(o),y1:y-5,x2:XX(o),y2:y+5,stroke:col||"#112528","stroke-width":.8},svg);t((XX(o0)+XX(o1))/2,y-5,s,{"text-anchor":"middle",fill:col||"#112528"})};
 const dV=(o,z0,z1,s,col)=>{const x=XX(o);el("line",{x1:x,y1:YY(z0),x2:x,y2:YY(z1),stroke:col||"#112528","stroke-width":.8},svg);for(const z of[z0,z1])el("line",{x1:x-5,y1:YY(z),x2:x+5,y2:YY(z),stroke:col||"#112528","stroke-width":.8},svg);t(x+7,(YY(z0)+YY(z1))/2+4,s,{fill:col||"#112528"})};
 if(DET()){const zt=Math.max(c.cl,c.grade)+0.55;dH(c.o7B,0,zt,"2200");dH(0,c.o0,zt,"5940");dH(c.o0,c.o1,zt,"2150");dH(c.o1,c.o1+ICP.out,zt,"4000");
 const ov=c.o1+w+pj+0.35;dV(ov,c.fgl,c.cl,"300");dV(ov,c.toc,c.fgl,"3630");dV(ov,c.base0,c.toc,"400");{const x=XX(c.o0-w-pj-0.25);el("line",{x1:x,y1:YY(c.toc),x2:x,y2:YY(c.ax),stroke:COL.rz,"stroke-width":.8},svg);for(const z of[c.toc,c.ax])el("line",{x1:x-5,y1:YY(z),x2:x+5,y2:YY(z),stroke:COL.rz,"stroke-width":.8},svg);t(x-7,YY((c.toc+c.ax)/2)+12,"740",{"text-anchor":"end",fill:COL.rz})}}
 for(const it of run){if(it.id==="-")continue;const o=(it.o0+it.o1)/2;el("circle",{cx:XX(o),cy:YY(c.ax+0.95),r:10,fill:"#fff",stroke:"#112528"},svg);t(XX(o),YY(c.ax+0.95)+4,it.id,{"text-anchor":"middle","font-size":10})}
 t(XX(c.o7B),YY(c.bil)+18,"7B DN1200",{"text-anchor":"middle",fill:COL["7B"],"font-weight":600});t(XX(0),YY(c.mil)+18,"7A DN900",{"text-anchor":"middle",fill:COL["7A"],"font-weight":600});
 t(XX(c.o1+ICP.out),YY(c.ax+0.62),"open end",{"text-anchor":"middle",fill:COL.ic})}
function profIc(svg,W,H){const c=IC,oA=c.o7B-1.2,oB=c.o1+ICP.out+0.8,zA=c.blind0-0.5,zB=Math.max(c.cl,c.grade,c.egl)+1.0;const k=Math.min((W-420)/(oB-oA),(H-300)/(zB-zA));const ox=190,oy=120;const XX=o=>ox+(o-oA)*k,YY=z=>oy+(zB-z)*k;
 el("text",{x:ox,y:56,"font-size":14,"font-weight":700,fill:"#112528"},svg,"IC-01 (MOV-7) PLACEHOLDER - Section A across the mains at CH 2+000, looking up-chainage - true scale");
 el("text",{x:ox,y:76,"font-size":11,fill:COL.ic},svg,"PLACEHOLDER layout - not the IC-01 design.");
 const hl=(z,col,dash,s,o0,o1)=>{el("line",{x1:XX(o0),y1:YY(z),x2:XX(o1),y2:YY(z),stroke:col,"stroke-width":1.3,"stroke-dasharray":dash},svg);if(s)el("text",{x:XX(o1)+6,y:YY(z)+4,"font-size":11,fill:col},svg,s)};
 hl(c.egl,COL.egl,"none","",oA,oB);hl(c.grade,COL.grade,"7 4",DET()?"Grading "+f2(c.grade)+" / EGL "+f2(c.egl)+" at 7A CH 2+000":"",oA,oB);
 hl(c.fgl,"#8a6a45","3 3","",oA,c.o0-c.w);hl(c.fgl,"#8a6a45","3 3",DET()?"FGL (slab underside) "+f2(c.fgl):"",c.o1+c.w,oB);
 drawIcSec(svg,XX,YY,true);
 const lv=[["CL "+f2(c.cl),c.cl],["DN600 axis "+f2(c.ax),c.ax],["DN600 IL "+f2(c.il),c.il],["TOC "+f2(c.toc),c.toc],["Base underside "+f2(c.base0),c.base0]];
 for(const q of DET()?lv:[]){el("line",{x1:XX(oA)-4,y1:YY(q[1]),x2:XX(oA)+30,y2:YY(q[1]),stroke:COL.ic,"stroke-dasharray":"4 3","stroke-width":.8},svg);el("text",{x:XX(oA)-8,y:YY(q[1])+4,"font-size":11,"text-anchor":"end",fill:COL.ic},svg,q[0])}
 const ny=YY(zA)+34,nt=(i,s,col)=>el("text",{x:ox,y:ny+i*17,"font-size":11.5,fill:col||"#333"},svg,s);
 if(DET())nt(0,"F-07  Slab top (CL "+f2(c.cl)+") is "+f2(c.grade-c.cl)+" m below the grading level at 7A CH 2+000.","#FF0000");
 if(DET())nt(1,"Dimensions in mm.")}
function icProfDraw(svg,X,Y,L,s,top,rgt,lft,ins){const c=IC,c0=c.ch,pj=ICP.proj,w=c.w,bx=icBoxes(c),g=n=>bx.find(b=>b.n.startsWith(n));
 const R=(a0,a1,z0,z1,fill,info,op,dash)=>{const x0=Math.max(lft,X(c0+a0)),x1=Math.min(rgt,X(c0+a1));if(x1<=x0)return;const e=el("rect",{x:x0,y:Y(z1),width:Math.max(1.2,x1-x0),height:Math.max(1,Y(z0)-Y(z1)),fill,stroke:COL.ic,"stroke-width":.6,"stroke-dasharray":dash||"none",opacity:op||1},svg);clickable(e,info)};{const x=ckPitExt("IC-01");if(x){const u0=Math.max(lft,X(c0+x.y0)),u1=Math.min(rgt,X(c0+x.y1));if(u1>u0)ckPitR(svg,"IC-01",u0,u1,Y(x.z0),Y(x.z1))}}
 R(c.a0,c.a1,c.toc,c.fgl,"#f1ebf7",icInfo(c,"valve chamber (projected onto the Line "+L+" profile)"),0.75,"3 2");
 R(c.a0-w-pj,c.a1+w+pj,c.base0,c.toc,ICCOL.base,icElInfo(c,g("RC base")),0.85);
 R(c.a0-w,c.a0,c.toc,c.fgl,ICCOL.struct,icElInfo(c,g("RC wall 400 - down")));R(c.a1,c.a1+w,c.toc,c.fgl,ICCOL.struct,icElInfo(c,g("RC wall 400 - up")));
 R(c.a0-w,c.a1+w,c.fgl,c.cl,ICCOL.roof,icElInfo(c,g("RC cover slab")));
 for(const a of ICP.br)R(a-0.3,a+0.3,c.ax-0.3,c.ax+0.3,ICCOL.pipe,icItemInfo(c,icRun(c)[1],a));
 if(s.cham){const lv=[["IC-01 CL "+f2(c.cl),c.cl],["Slab underside / FGL "+f2(c.fgl),c.fgl],["DN600 axis "+f2(c.ax),c.ax],["DN600 IL "+f2(c.il),c.il],["TOC "+f2(c.toc),c.toc]];
  for(const q of DET()?lv:[]){el("line",{x1:X(c0-6.2),y1:Y(q[1]),x2:X(c0-3.4),y2:Y(q[1]),stroke:COL.ic,"stroke-dasharray":"4 3","stroke-width":.8},svg);el("text",{x:X(c0-6.3),y:Y(q[1])+4,"font-size":11,"text-anchor":"end",fill:COL.ic},svg,q[0])}
  el("text",{x:X(c0),y:Y(c.cl)-12,"font-size":11,"text-anchor":"middle",fill:COL.ic,"font-weight":600},svg,"IC-01 PLACEHOLDER"+(DET()?" - projected, "+f2(c.o0-w)+" to "+f2(c.o1+w)+" m beside Line 7A":""));return}
 if(on("yLB")&&!isAll(s)){const nr=X(c0)+200>rgt;el("text",{x:nr?X(c0)-8:X(c0)+8,y:Y(c.cl)-8,"font-size":10.5,"font-weight":600,"text-anchor":nr?"end":"start",fill:COL.ic},svg,"IC-01 (MOV-7) PLACEHOLDER")}
 if(span(s)>6000)return;const sc=isAll(s)?11:18,oA=c.o7B-1.0,oB=c.o1+ICP.out+0.4,zA=c.blind0-0.15,zB=Math.max(c.cl,c.grade)+0.4,iw=(oB-oA)*sc,ih=(zB-zA)*sc,cap=235;
 let ix=X(c0)+46,left=false;const hit=x=>ins.some(r=>x-4<r[1]&&x+iw+cap>r[0]);while(hit(ix)&&ix<rgt)ix+=20;if(ix+iw+10>rgt){ix=X(c0)-46-iw;left=true}
 const iy=top+6;ins.push([ix-4,ix+iw+cap]);
 el("rect",{x:ix-4,y:iy-4,width:iw+8,height:ih+8,fill:"#fff",stroke:COL.ic,"stroke-width":1},svg);el("line",{x1:X(c0),y1:Y(c.cl),x2:left?ix+iw+4:ix-4,y2:iy+ih/2,stroke:COL.ic,"stroke-dasharray":"3 3"},svg);
 drawIcSec(svg,o=>ix+(o-oA)*sc,z=>iy+(zB-z)*sc,false);
 const tx=left?ix+iw:ix,an=left?"end":"start";
 el("text",{x:tx,y:iy+ih+16,"font-size":9.5,"text-anchor":an,fill:COL.ic,"font-weight":700},svg,"IC-01 PLACEHOLDER");
 if(DET())el("text",{x:tx,y:iy+ih+28,"font-size":9.5,"text-anchor":an,fill:"#333"},svg,"Section A, true scale - CL "+f2(c.cl)+", TOC "+f2(c.toc)+", IL "+f2(c.il)+" (F-07)")}
