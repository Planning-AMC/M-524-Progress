/* ---------- PLAN ---------- */
function buildPlan(){CUR=vsec(10);try{buildPlan0()}finally{CUR=null}const v=$("vplan").querySelector("svg");if(v){if(PV())outlineSVG(v);declutterSVG(v)}}
function buildPlan0(){const host=$("vplan");host.innerHTML="";const W=1600,H=1000,s=sec();const svg=el("svg",{viewBox:"0 0 "+W+" "+H,preserveAspectRatio:"xMidYMid meet"},host);svg.addEventListener("click",hideInfo);
 if(s.typ)return planTyp(svg,W,H);
 let pts=[];for(const L of ["7A","7B"])for(const c of [s.from,s.to].concat(M.lines[L].hz.map(h=>h.ch).filter(c=>c>s.from&&c<s.to))){const p=posAt(L,c);pts.push(p)}
 if(s.cham&&on("yCH"))for(const q of chamFoot())pts.push(q);
 let x0=Math.min(...pts.map(p=>p.E)),x1=Math.max(...pts.map(p=>p.E)),y0=Math.min(...pts.map(p=>p.N)),y1=Math.max(...pts.map(p=>p.N));
 const pad=Math.max((x1-x0),(y1-y0))*0.08+(s.cham?2:10);x0-=pad;x1+=pad;y0-=pad;y1+=pad;const k=Math.min((W-80)/(x1-x0),(H-290)/(y1-y0));const ox=(W-(x1-x0)*k)/2,oy=(H-250-(y1-y0)*k)/2;
 const X=E=>ox+(E-x0)*k,Y=N=>H-190-oy-(N-y0)*k;svg._m={x0,y0,k,ox,oy,H,W,from:s.from,to:s.to};
 // grid
 const gs=[10,20,50,100,200,500].find(g=>g*k>70)||500;const g=el("g",{stroke:"#e3ddd6","stroke-width":1,"font-size":10,fill:"#9a8f85"},svg);
 for(let e=Math.ceil(x0/gs)*gs;e<=x1;e+=gs){el("line",{x1:X(e),y1:Y(y0),x2:X(e),y2:Y(y1)},g);if(DET())el("text",{x:X(e)+2,y:Y(y0)-3,stroke:"none","data-lp":6,"data-ns":1},g,"E "+e)}
 for(let n=Math.ceil(y0/gs)*gs;n<=y1;n+=gs){el("line",{x1:X(x0),y1:Y(n),x2:X(x1),y2:Y(n)},g);if(DET())el("text",{x:X(x0)+2,y:Y(n)-3,stroke:"none","data-lp":6,"data-ns":1},g,"N "+n)}
 const cp=el("clipPath",{id:"pc"},svg);el("rect",{x:0,y:0,width:W,height:H-200},cp);const bg=el("g",{"clip-path":"url(#pc)",opacity:S.op},svg);
 const img=(q,href)=>{const x=X(q.tl[0]),y=Y(q.tl[1]);const e=el("image",{width:1,height:1,preserveAspectRatio:"none",transform:"matrix("+[X(q.tr[0])-x,Y(q.tr[1])-y,X(q.bl[0])-x,Y(q.bl[1])-y,x,y].join(" ")+")"},bg);e.setAttribute("href",href);e.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",href);e.addEventListener("error",()=>{if(href.startsWith("http"))satErr()})};
 if(satOn())for(const t of satTiles(s))img(t,t.url);if(dwgOn())for(const d of dwgSheets(s))img(d,d.src);
 for(const L of ["7B","7A"]){if(!lineOn(L))continue;const ln=M.lines[L],w=Math.max(2.2,ln.dn/1000*k);
  const hs=[s.from].concat(ln.hz.map(h=>h.ch).filter(c=>c>s.from&&c<s.to),[s.to]);
  for(let i=0;i<hs.length-1;i++){const a=posAt(L,hs[i]),b=posAt(L,hs[i+1]),d=isDerived(L,hs[i],hs[i+1]);const A=nodesOf(L).find(n=>Math.abs(n.ch-hs[i])<1e-6)||{ch:hs[i],E:a.E,N:a.N,il:ilAt(L,hs[i]),src:"interpolated"};const B={ch:hs[i+1],E:b.E,N:b.N,il:ilAt(L,hs[i+1])};
   const st=stAt((hs[i]+hs[i+1])/2);const e=el("line",{x1:X(a.E),y1:Y(a.N),x2:X(b.E),y2:Y(b.N),stroke:COL[L],"stroke-width":w,"stroke-linecap":"round","stroke-dasharray":d?(w*2.5+" "+w*1.8):"none",opacity:d?.75:1},svg);clickable(e,st==="A"?pipeInfo(L,A,B):netInfo(L,A,B))}
  if(on("yRZ")&&!PV())for(const z of ln.rz){const c1=Math.max(z.from,s.from),c2=Math.min(z.to,s.to);if(c2<=c1)continue;const cs=[c1].concat(ln.hz.map(h=>h.ch).filter(c=>c>c1&&c<c2),[c2]);const d=cs.map((c,i)=>{const p=posAt(L,c);return(i?"L":"M")+X(p.E)+" "+Y(p.N)}).join(" ");const e=el("path",{d,fill:"none",stroke:COL.rz,"stroke-width":w+5,opacity:.45,"stroke-linecap":"butt"},svg);clickable(e,{title:"Restrained pipe zone - Line "+L+" at "+z.bend,status:z.flag?"C":"M",rows:[["Chainage",chs(z.from)+" to "+chs(z.to)],["Restrained length (m)",f2(z.to-z.from)],["Source",ln.dwg+" profile: "+z.src],["Flag",z.flag||"-"]]})}
 }
 addNetPlan(svg,X,Y,k,s);addProgPlan(svg,X,Y,k,s);
 const L1=lineOn("7A")?"7A":"7B";if(lineOn(L1)){const ln=M.lines[L1];
  if(on("yLB")){const step=span(s)>6000?1000:isAll(s)?250:s.cham?5:50;for(let c=Math.ceil(s.from/step)*step;c<=s.to;c+=step){const p=posAt(L1,c);el("circle",{cx:X(p.E),cy:Y(p.N),r:2.2,fill:"#333"},svg);el("text",{x:X(p.E),y:Y(p.N)+16,"font-size":10,"text-anchor":"middle",fill:"#444","data-lp":1},svg,chs(c).replace(".00",""))}}
  if(on("yCH"))for(const L of ["7A","7B"]){if(!lineOn(L))continue;for(const n of M.lines[L].nodes){if(!clipCh(n.ch))continue;
    if(n.kind==="bend"){const e=el("circle",{cx:X(n.E),cy:Y(n.N),r:5,fill:COL.bend,stroke:"#fff"},svg);clickable(e,{title:"Bend "+n.id+" - "+n.ang+" deg - Line "+L,status:"M",rows:[["Chainage",chs(n.ch)],["E, N",f2(n.E)+", "+f2(n.N)],["Invert level (m)",f2(n.il)],["Source",n.src]]});if(on("yLB")&&L===L1&&!isAll(s))el("text",{x:X(n.E)+8,y:Y(n.N)-8,"font-size":10.5,fill:COL.bend,"data-lp":3},svg,n.ang+"° "+chs(n.ch)+(DET()?"  E "+f2(n.E)+"  N "+f2(n.N):""))}
}
}}
 if(on("yCH"))for(const c of AVC){if(!clipCh(c.ch["7A"]))continue;const poly=(x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(q=>{const p=avEN(c,q[0],q[1]);return X(p[0])+","+Y(p[1])}).join(" ");ckPitPlan(svg,c.id,poly);
  if(k<6){const e=el("polygon",{points:poly(-1.2,1.2,-2.3,2.3),fill:COL.av,stroke:"#fff","stroke-width":1},svg);clickable(e,avInfo(c,"combined air valve chamber"));const p=avEN(c,0,0);const e2=el("circle",{cx:X(p[0]),cy:Y(p[1]),r:7,fill:"none",stroke:COL.av,"stroke-width":2},svg);clickable(e2,avInfo(c,"combined air valve chamber"))}
  else{for(const b of avBoxes(c)){if(b.k==="roof")continue;const e=el("polygon",{points:poly(b.x0,b.x1,b.y0,b.y1),fill:b.k==="beam"?"none":AVCOL[b.k],stroke:b.k==="beam"?"#8d867d":"#555","stroke-dasharray":b.k==="beam"?"5 3":"none",opacity:b.k==="cover"?0.55:0.9},svg);clickable(e,avInfo(c,b.n))}
   for(const L of["7A","7B"]){if(!lineOn(L))continue;const p=avEN(c,0,avOff(c,L));const st=avStack(c,L);const e=el("circle",{cx:X(p[0]),cy:Y(p[1]),r:0.3*k,fill:"#555",stroke:"#fff"},svg);clickable(e,avItemInfo(c,st[0]));const e2=el("circle",{cx:X(p[0]),cy:Y(p[1]),r:st[4].d[0]*0.8*k,fill:AVCOL.arv,stroke:"#fff"},svg);clickable(e2,avItemInfo(c,st[4]))}
   if(DET()){const q=avEN(c,1.2,2.3);el("text",{x:X(q[0])+14,y:Y(q[1])+46,"font-size":11,fill:"#333"},svg,"Internal 2.00 x 4.20 m, walls 0.20 m")}}
  if(on("yLB")){const p=avEN(c,0,-2.3);el("text",{x:X(p[0])+12,y:Y(p[1])+(k<6?24:-14),"font-size":11,"font-weight":600,fill:"#7a5600","data-lp":2},svg,"A.V Chamber-"+c.id.slice(3)+"  "+chs(c.ch["7A"]))}}
 if(on("yCH")&&clipCh(IC.ch))drawIcPlan(svg,X,Y,k);addCkPlan(svg,X,Y,k,s);markPlan(svg,X,Y,k,s);
 // north + scale bar
 const nb=el("g",{transform:"translate(60,120)","data-keep":1},svg);el("path",{d:"M0 -34 L10 12 L0 4 L-10 12 Z",fill:"#112528"},nb);el("text",{x:0,y:-40,"text-anchor":"middle","font-size":14,"font-weight":700,fill:"#112528"},nb,"N");
 const bl=[5,10,20,50,100,200,500].find(b=>b*k>110)||500;const sb=el("g",{"data-keep":1,transform:"translate("+(W-60-bl*k)+","+(H-170)+")"},svg);el("rect",{x:0,y:0,width:bl*k,height:6,fill:"#112528"},sb);el("rect",{x:0,y:0,width:bl*k/2,height:6,fill:"#fff",stroke:"#112528"},sb);el("text",{x:0,y:-4,"font-size":10},sb,"0");el("text",{x:bl*k,y:-4,"font-size":10,"text-anchor":"end"},sb,bl+" m");
 el("text",{x:20,y:H-162,"font-size":10,fill:"#777"},svg,"Plan to true scale. Pipe width drawn to DN where scale allows, minimum 2 px.")}
function planTyp(svg,W,H){const k=62,ox=520,oy=150;const X=x=>ox+(6.5-x)*0+ (x+1.2)*k, Y=y=>oy+(10.6-y)*k;
 for(const p of TYP){const info={title:(p.t==="cyl"?"Item "+p.id+" - ":"")+p.name,status:p.status,rows:[["Size (mm)",p.size||"-"],["Pressure rating",p.pn||"-"],["Dimension basis",p.dims],["Drawing",p.src]]};
  if(p.t==="box"){if(p.id==="BASE"){el("rect",{x:X(p.a[0]),y:Y(p.b[1]),width:(p.b[0]-p.a[0])*k,height:(p.b[1]-p.a[1])*k,fill:"none",stroke:"#999","stroke-dasharray":"6 4"},svg);continue}if(p.id.startsWith("SCREED"))continue;const e=el("rect",{x:X(p.a[0]),y:Y(p.b[1]),width:(p.b[0]-p.a[0])*k,height:(p.b[1]-p.a[1])*k,fill:"#c9c3bb",stroke:"#555"},svg);clickable(e,info)}}
 const cm={pipe:null,tee:"#555",mov:"#d62828",valve:"#c2185b",dj:"#6d4c41",bend:"#555",flap:"#2e7d32"};
 for(const p of TYP.filter(p=>p.t==="cyl").sort((a,b)=>a.q[2]-b.q[2])){const info={title:"Item "+p.id+" - "+p.name,status:p.status,rows:[["Size (mm)",p.size||"-"],["Pressure rating",p.pn||"-"],["Dimension basis",p.dims],["Drawing",p.src]]};const c=p.cat==="pipe"?(p.d>=1.2?COL["7B"]:p.d>=0.9?COL["7A"]:"#607d8b"):cm[p.cat];let e;
  if(Math.abs(p.p[0]-p.q[0])>1e-6){e=el("rect",{x:X(Math.min(p.p[0],p.q[0])),y:Y(p.p[1]+p.d/2),width:Math.abs(p.q[0]-p.p[0])*k,height:p.d*k,fill:c,stroke:"#fff",opacity:.92},svg)}
  else if(Math.abs(p.p[1]-p.q[1])>1e-6){e=el("rect",{x:X(p.p[0]-p.d/2),y:Y(Math.max(p.p[1],p.q[1])),width:p.d*k,height:Math.abs(p.q[1]-p.p[1])*k,fill:c,stroke:"#fff",opacity:.92},svg)}
  else{e=el("circle",{cx:X(p.p[0]),cy:Y(p.p[1]),r:p.d/2*k,fill:c,stroke:"#fff"},svg)}
  clickable(e,info);if(on("yLB")&&p.cat!=="pipe"){const cx=X((p.p[0]+p.q[0])/2),cy=Y((p.p[1]+p.q[1])/2);el("text",{x:cx,y:cy+4,"font-size":11,"font-weight":700,"text-anchor":"middle",fill:"#fff",stroke:"#000","stroke-width":.3},svg,p.id)}}
 const dim=(x1,y1,x2,y2,t,off)=>{if(!DET())return;const g=el("g",{stroke:"#112528",fill:"#112528","font-size":11},svg);el("line",{x1:X(x1),y1:Y(y1),x2:X(x2),y2:Y(y2)},g);const mx=(X(x1)+X(x2))/2,my=(Y(y1)+Y(y2))/2;el("text",{x:mx+(off?off[0]:0),y:my+(off?off[1]:-4),"text-anchor":"middle",stroke:"none"},g,t)};
 dim(0,10.25,2.515,10.25,"2515");dim(2.515,10.25,4.265,10.25,"1750");dim(4.265,10.25,6,10.25,"1735");dim(0,10.45,6,10.45,"6000");
 dim(6.95,0,6.95,1.6,"1600",[22,4]);dim(6.95,1.6,6.95,3.8,"2200",[22,4]);dim(6.95,3.8,6.95,7.0,"3200",[22,4]);dim(6.95,7.0,6.95,7.4,"400",[18,4]);dim(6.95,7.4,6.95,9.4,"2000",[22,4]);
 el("text",{x:X(6.6),y:Y(3.8)+4,"font-size":11,fill:COL["7A"]},svg,"");el("text",{x:X(7.4),y:Y(3.75),"font-size":12,"font-weight":700,fill:COL["7A"]},svg,"DN900 Line 7A  ← flow (from Bedai)");el("text",{x:X(7.4),y:Y(1.55),"font-size":12,"font-weight":700,fill:COL["7B"]},svg,"DN1200 Line 7B  ← flow (from Bedai)");
 el("text",{x:X(3),y:Y(8.4),"font-size":12,"text-anchor":"middle",fill:"#333"},svg,"DRAIN CHAMBER");
 if(DET())el("text",{x:520,y:60,"font-size":11,fill:"#777"},svg,"Dimensions in mm. Fitting positions along the mains are indicative.")}
