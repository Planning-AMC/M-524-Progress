/* ---------- PROFILE ---------- */
function buildProf(){CUR=vsec(15);try{buildProf0()}finally{CUR=null}const v=$("vprof").querySelector("svg");if(v){if(PV())outlineSVG(v);declutterSVG(v)}}
function buildProf0(){const host=$("vprof");host.innerHTML="";const W=1600,H=1000,s=sec();const svg=el("svg",{viewBox:"0 0 "+W+" "+H,preserveAspectRatio:"xMidYMid meet"},host);svg.addEventListener("click",hideInfo);
 if(s.typ)return profTyp(svg,W,H);
 if(s.ic)return profIc(svg,W,H);
 const Ls=["7A","7B"].filter(lineOn);if(!Ls.length)return;const ph=(H-250)/Ls.length;
 Ls.forEach((L,i)=>{const ln=M.lines[L],top=80+i*ph,ins=[];let bot=top+ph-60,lft=90,rgt=W-40;let tab=ln.tab.filter(t=>t.sta>=s.from&&t.sta<=s.to);let nd=nodesOf(L).filter(n=>n.ch>=s.from&&n.ch<=s.to);if(s.cham||tab.length<2||nd.length<2||!isAll(s)){tab=[tabAt(L,s.from)].concat(tab,[tabAt(L,s.to)]);nd=[{ch:s.from,il:ilAt(L,s.from),src:"interpolated"}].concat(nd,[{ch:s.to,il:ilAt(L,s.to)}])}
  let z0=Math.min(...nd.map(n=>n.il))-1,z1=Math.max(...tab.map(t=>Math.max(t.EGL,t.ASPH||0,t.GRADE||0)),...Object.values(CH).map(c=>c.cl[L]).filter((c,j)=>clipCh(ln.nodes.find(n=>n.id===Object.keys(CH)[j]).ch)))+1.2;if(on("yCH")&&clipCh(IC.ch)){z0=Math.min(z0,IC.blind0-0.4);z1=Math.max(z1,IC.cl+1.2)}z0=Math.floor(z0);z1=Math.ceil(z1);if(s.cham){const kk=Math.min((rgt-lft)/(s.to-s.from),(bot-top)/(z1-z0));const w=(s.to-s.from)*kk;lft=(W-w)/2;rgt=lft+w;bot=top+(z1-z0)*kk}
  const X=c=>lft+(c-s.from)/(s.to-s.from)*(rgt-lft),Y=z=>bot-(z-z0)/(z1-z0)*(bot-top);svg._p={lft,rgt,W,from:s.from,to:s.to};const vex=((bot-top)/(z1-z0))/((rgt-lft)/(s.to-s.from));
  el("rect",{x:lft,y:top,width:rgt-lft,height:bot-top,fill:"#fff",stroke:"#bbb"},svg);
  const g=el("g",{stroke:"#eee","font-size":10,fill:"#777"},svg);for(let z=z0;z<=z1;z+=(z1-z0>14?2:1)){el("line",{x1:lft,y1:Y(z),x2:rgt,y2:Y(z)},g);el("text",{x:lft-6,y:Y(z)+3,"text-anchor":"end",stroke:"none"},g,z.toFixed(2))}
  const st=span(s)>6000?1000:isAll(s)?250:s.cham?2:20;for(let c=Math.ceil(s.from/st)*st;c<=s.to+1e-6;c+=st){el("line",{x1:X(c),y1:top,x2:X(c),y2:bot,"stroke-dasharray":"2 3"},g);if(isAll(s)||s.cham||(c%100===0))el("text",{x:X(c),y:bot+13,"text-anchor":"middle",stroke:"none"},g,chs(c).replace(".00",""))}
  el("text",{x:lft,y:top-8,"font-size":13,"font-weight":700,fill:COL[L]},svg,"Line "+L+" - DN"+ln.dn+" GRE - "+profTitle(s,ln)+"      vertical exaggeration "+vex.toFixed(1)+"x");
  el("text",{x:22,y:(top+bot)/2,"font-size":10,fill:"#777",transform:"rotate(-90 22 "+(top+bot)/2+")","text-anchor":"middle"},svg,"Level (m)");
  const path=(k,c,d)=>{const pts=tab.filter(t=>t[k]!=null).map((t,j)=>(j?"L":"M")+X(t.sta)+" "+Y(t[k])).join(" ");el("path",{d:pts,fill:"none",stroke:c,"stroke-width":1.4,"stroke-dasharray":d||"none"},svg)};
  path("ASPH",COL.asph,"1 3");path("GRADE",COL.grade,"6 3");if(on("yGL"))path("EGL",COL.egl);
  // pipe polygon per segment
  const dn=ln.dn/1000;for(let j=0;j<nd.length-1;j++){const a=nd[j],b=nd[j+1];if(b.ch-a.ch<1e-6)continue;const d=isDerived(L,a.ch,b.ch);const st=stAt((a.ch+b.ch)/2);const e=el("polygon",{points:[X(a.ch),Y(a.il),X(b.ch),Y(b.il),X(b.ch),Y(b.il+dn),X(a.ch),Y(a.il+dn)].join(" "),fill:COL[L],opacity:d?.55:.9,stroke:COL[L],"stroke-width":.6,"stroke-dasharray":"none"},svg);clickable(e,st==="A"?pipeInfo(L,a,b):netInfo(L,a,b))}
  if(on("yRZ")&&!PV())for(const z of ln.rz){const c1=Math.max(z.from,s.from),c2=Math.min(z.to,s.to);if(c2<=c1)continue;const e=el("polygon",{points:[X(c1),Y(ilAt(L,c1))+4,X(c2),Y(ilAt(L,c2))+4,X(c2),Y(ilAt(L,c2)+dn)-4,X(c1),Y(ilAt(L,c1)+dn)-4].join(" "),fill:"none",stroke:COL.rz,"stroke-width":2.5},svg);clickable(e,{title:"Restrained pipe zone - Line "+L+" at "+z.bend,status:z.flag?"C":"M",rows:[["Chainage",chs(z.from)+" to "+chs(z.to)],["Restrained length (m)",f2(z.to-z.from)],["Source",ln.dwg+" profile: "+z.src],["Flag",z.flag||"-"]]})}
  addNetProf(svg,X,Y,s,L,top,bot,lft,rgt);addProgProf(svg,X,Y,L,s);addCkProf(svg,X,Y,L,s,top,bot);
  // conflict marker 2760
  if(clipCh(2760)){const e=el("circle",{cx:X(2760),cy:Y(44.289),r:5,fill:"none",stroke:"#FF0000","stroke-width":2},svg);el("text",{x:X(2760)+8,y:Y(44.289)+4,"font-size":10,fill:"#FF0000"},svg,"STA 2760 IL 44.289 (C-02)");clickable(e,{title:"Invert level at STA 2760.00",status:"C",rows:[["Printed IL",f2(44.289)],["Neighbours","47.37 (2740) and 47.21 (2780)"],["Treatment","Excluded from pipe polyline - conflict C-02, awaiting decision"],["Drawing",ln.dwg+"/6 Rev 01 profile table"]]})}
  if(on("yCH"))for(const n of ln.nodes){if(!clipCh(n.ch))continue;if(n.kind==="bend"){el("line",{x1:X(n.ch),y1:Y(n.il)+3,x2:X(n.ch),y2:Y(n.il)+26,stroke:COL.bend,"stroke-width":1.5},svg);const e=el("circle",{cx:X(n.ch),cy:Y(n.il+dn/2),r:4,fill:COL.bend,stroke:"#fff"},svg);clickable(e,{title:"Bend "+n.id+" - "+n.ang+" deg - Line "+L,status:"M",rows:[["Chainage",chs(n.ch)],["Invert level (m)",f2(n.il)],["Source",n.src]]});if(on("yLB")&&!isAll(s))el("text",{x:X(n.ch),y:Y(n.il)+38,"font-size":9.5,"text-anchor":"middle",fill:COL.bend,"data-lp":3},svg,n.ang+"° IL "+f2(n.il))}
}
  if(on("yCH"))for(const c of AVC){const c0=c.ch[L];if(!clipCh(c0))continue;const draw=(XX,YY,det)=>{const R=(x0,x1,za,zb,fill,info,op)=>{const e=el("rect",{x:XX(c0+x0),y:YY(zb),width:Math.max(1.2,XX(c0+x1)-XX(c0+x0)),height:Math.max(1,YY(za)-YY(zb)),fill,stroke:"#444","stroke-width":.5,opacity:op||1},svg);clickable(e,info);return e};{const x=ckPitExt(c.id);if(x)ckPitR(svg,c.id,XX(c0+x.x0),XX(c0+x.x1),YY(x.z0),YY(x.z1))}
   R(-1.5,-0.7,c.floor-0.2,c.floor,AVCOL.beam,avInfo(c,"RCC beam"));R(0.7,1.5,c.floor-0.2,c.floor,AVCOL.beam,avInfo(c,"RCC beam"));R(-1.2,-1.0,c.floor,c.fgl,AVCOL.struct,avInfo(c,"RC wall"));R(1.0,1.2,c.floor,c.fgl,AVCOL.struct,avInfo(c,"RC wall"));R(-1.2,1.2,c.fgl,c.cl,AVCOL.roof,avInfo(c,"cover slab"));
   for(const it of avStack(c,L)){const k=it.kind,w0=(k==="gv"?it.d[0]*0.9:k==="arv"?it.d[0]*0.8:it.d[0]/2),w1=(k==="gv"?it.d[0]*0.9:k==="arv"?it.d[0]*0.8:it.d[1]/2);const e=el("polygon",{points:[XX(c0-w0),YY(it.z0),XX(c0+w0),YY(it.z0),XX(c0+w1),YY(it.z1),XX(c0-w1),YY(it.z1)].join(" "),fill:k==="stub"?COL[L]:AVCOL[k],stroke:"#fff","stroke-width":.6},svg);clickable(e,avItemInfo(c,it));if(det&&s.cham&&on("yLB")){el("text",{x:XX(c0+w0)+6,y:(YY(it.z0)+YY(it.z1))/2+4,"font-size":10.5,fill:"#112528"},svg,it.id+"  "+(DET()?it.name.replace(/ with stub.*/,""):it.name.replace(/ with stub.*/,"").replace(/\s*\d+\s*x\s*\d+/g,"").replace(/\s*DN\d+/g,"").trim()))}}
};
   draw(X,Y,true);
   if(s.cham&&DET()){const lv=[["CL "+f2(c.cl),c.cl],["FGL "+f2(c.fgl),c.fgl],["Floor / top of beam "+f2(c.floor),c.floor],["Pipe crown "+f2(c.il+ln.dn/1000),c.il+ln.dn/1000],["IL "+f2(c.il),c.il]];for(const q of lv){el("line",{x1:X(c0-3.2),y1:Y(q[1]),x2:X(c0-1.2),y2:Y(q[1]),stroke:"#112528","stroke-dasharray":"4 3","stroke-width":.8},svg);el("text",{x:X(c0-3.3),y:Y(q[1])+4,"font-size":11,"text-anchor":"end",fill:"#112528"},svg,q[0])}
    el("text",{x:X(c0),y:Y(c.cl)-10,"font-size":11,"text-anchor":"middle",fill:"#333"},svg,"internal 2.00 m, walls 0.20 m, internal height "+f2(c.fgl-c.floor)+" m")}

   if(!s.cham&&span(s)<=6000){const sc=isAll(s)?17:22,iw=4.4*sc,ih=(c.cl-c.il+0.9)*sc;let ix=X(c0)+46;if(ix+iw+150>rgt)ix=X(c0)-46-iw;const iy=top+6;ins.push([ix-4,ix+Math.max(iw+140,370)]);el("rect",{x:ix-4,y:iy-4,width:iw+8,height:ih+8,fill:"#fff",stroke:"#7a5600","stroke-width":1},svg);el("line",{x1:X(c0),y1:Y(c.cl),x2:ix<X(c0)?ix+iw+4:ix-4,y2:iy+ih/2,stroke:"#7a5600","stroke-dasharray":"3 3"},svg);
    const XI=q=>ix+(q-c0+2.2)*sc,YI=z=>iy+(c.cl+0.25-z)*sc;const dn=ln.dn/1000;el("rect",{x:ix,y:YI(c.il+dn),width:iw,height:dn*sc,fill:COL[L],opacity:.9},svg);draw(XI,YI,false);
    const tx=ix+iw+10;if(DET())[["CL "+f2(c.cl)+" / FGL "+f2(c.fgl),c.cl],["Floor "+f2(c.floor),c.floor],["Crown "+f2(c.il+dn),c.il+dn],["IL "+f2(c.il),c.il]].forEach((q,n)=>{el("text",{x:tx,y:q[1]==null?iy+6:YI(q[1])+4,"font-size":q[2]?9.5:10,"font-weight":q[2]?700:400,fill:"#112528"},svg,q[0])});
    el("text",{x:ix,y:iy+ih+16,"font-size":9.5,fill:"#333"},svg,"A.V Ch-"+c.id.slice(3)+" "+chs(c0)+(DET()?" - true scale. 2.00 x 4.20 m internal, height "+f2(c.fgl-c.floor)+" m":"")+(c.id==="AV-03"&&L==="7B"?" (C-01)":""))}}
  markProf(svg,X,top,bot,s,rgt);
  if(on("yCH")&&clipCh(IC.ch))icProfDraw(svg,X,Y,L,s,top,rgt,lft,ins);
  // low cover markers
  for(const t of tab){if(t.assumed)continue;const m=Math.min(...[t.C_EGL,t.C_ASPH,t.C_GRADE].filter(v=>v!=null));if(m<1.6){el("text",{x:X(t.sta),y:Y(t.EGL)-6,"font-size":9,"text-anchor":"middle",fill:"#FF0000"},svg,"▼"+f2(t.C_EGL))}}
 });
 el("text",{x:90,y:H-158,"font-size":10,fill:"#777"},svg,"Red triangles: clear cover from EGL below 1.60 m. Vertical scale exaggerated; chainage scale true.")}
function profTyp(svg,W,H){const k=92,ox=200,oy=640;const X=y=>ox+(y+1.2)*k,Y=z=>oy-z*k;
 el("text",{x:ox,y:70,"font-size":14,"font-weight":700,fill:"#112528"},svg,"Cross-section through the chamber (looking along the mains)");
 for(const p of TYP){if(p.t!=="box")continue;if(p.id==="WALL-W"||p.id==="WALL-E")continue;const info={title:p.name,status:p.status,rows:[["Dimension basis",p.dims],["Drawing",p.src]]};const cut=p.id.startsWith("WALL");const e=el("rect",{x:X(p.a[1]),y:Y(p.b[2]),width:(p.b[1]-p.a[1])*k,height:(p.b[2]-p.a[2])*k,fill:p.id.startsWith("SCREED")?"#e6e0d8":"#c9c3bb",stroke:"#555"},svg);clickable(e,info);if(cut){el("path",{d:"M"+X(p.a[1]-.1)+" "+Y(p.b[2])+" l"+((p.b[1]-p.a[1]+.2)*k/4)+" -8 l"+((p.b[1]-p.a[1]+.2)*k/4)+" 16 l"+((p.b[1]-p.a[1]+.2)*k/4)+" -16 l"+((p.b[1]-p.a[1]+.2)*k/4)+" 8",fill:"none",stroke:"#EF6925","stroke-width":2},svg)}}
 const cm={tee:"#555",mov:"#d62828",valve:"#c2185b",dj:"#6d4c41",bend:"#555",flap:"#2e7d32"};
 for(const p of TYP.filter(p=>p.t==="cyl")){const info={title:"Item "+p.id+" - "+p.name,status:p.status,rows:[["Size (mm)",p.size||"-"],["Dimension basis",p.dims],["Drawing",p.src]]};const c=p.cat==="pipe"?(p.d>=1.2?COL["7B"]:p.d>=0.9?COL["7A"]:"#607d8b"):cm[p.cat];let e;
  if(Math.abs(p.p[0]-p.q[0])>1e-6){if(p.cat!=="pipe")continue;e=el("circle",{cx:X(p.p[1]),cy:Y(p.p[2]),r:p.d/2*k,fill:c,opacity:.9,stroke:"#fff"},svg)}
  else if(Math.abs(p.p[1]-p.q[1])>1e-6){e=el("rect",{x:X(Math.min(p.p[1],p.q[1])),y:Y(p.p[2]+p.d/2),width:Math.abs(p.q[1]-p.p[1])*k,height:p.d*k,fill:c,stroke:"#fff"},svg)}
  else{e=el("rect",{x:X(p.p[1]-p.d/2),y:Y(Math.max(p.p[2],p.q[2])),width:p.d*k,height:Math.abs(p.q[2]-p.p[2])*k,fill:c,stroke:"#fff",opacity:.85},svg)}
  clickable(e,info)}
 const t=(x,y,s,c)=>el("text",{x,y,"font-size":11.5,fill:c||"#112528"},svg,s);
 t(X(1.6)-40,Y(3.05),"DN1200 (7B)",COL["7B"]);t(X(3.8)-36,Y(2.9),"DN900 (7A)",COL["7A"]);t(X(1.6)-12,Y(2.29)-2,"");if(DET()){t(X(-1.15),Y(1.69)+4,"IL 1690 above floor");el("line",{x1:X(-0.4),y1:Y(1.69),x2:X(1.0),y2:Y(1.69),stroke:"#112528","stroke-dasharray":"4 3"},svg)}
 if(DET())t(X(4.9),Y(0.5)-30,"drain axis 500 (MIN) above floor");t(X(7.6),Y(1.6),"DRAIN CHAMBER");if(DET())t(X(2.6),Y(3.6)-16,"Depth VARIOUS","#EF6925");
 if(DET()){t(X(0)+((7.0)*k/2)-20,Y(-0.95),"7000");t(X(7.0)+2,Y(-0.95),"400");t(X(7.4)+70,Y(-0.95),"2000");t(X(-0.5),Y(-0.95),"500")}
 if(DET())el("text",{x:ox,y:92,"font-size":11,fill:"#777"},svg,"Dimensions in mm. Both mains on a common centreline (C-07).")}
