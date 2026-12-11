/* ---------- Rev 19: daily progress sheet - live link (Google Sheets) + paste (A-44) ---------- */
const SLKEY="m524-line7-sheetlink-v1",SLHOST="https://docs.google.com",SLDEF={EXC:"Excavation",PIPE:"Pipe Laying",BF:"Backfilling"};
const SLA={EXC:{re:/excav/i,alt:["Excavation","Excavation .","Excavation.","EXCAVATION","excavation","Trench Excavation"]},
 PIPE:{re:/lay/i,alt:["Pipe Laying","Pipe Laying .","Pipe Laying.","Pipe laying","Pipe laying .","PIPE LAYING","Pipelaying","Pipe Laying ","Laying"]},
 BF:{re:/back\s*-?\s*fill/i,alt:["Backfilling","Back Filling","Backfilling .","Backfilling.","Back filling","Backfill","BACKFILLING","Back Fill"]}};
const SLDIA={};for(const L of["7A","7B"])SLDIA[M.lines[L].dn]=L;
const SLMON={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
let SL={url:"",tabs:Object.assign({},SLDEF),auto:true,keep:false},SLBUSY=false,SLSEQ=0,SLALL=false,SLERR={},SLRM=0;
/* dates and numbers as they are shown in the sheet */
function slYmd(y,m,d){y=+y;m=+m;d=+d;if(y<100)y+=2000;if(!(y>=2000&&y<=2100&&m>=1&&m<=12&&d>=1&&d<=31))return null;const t=new Date(Date.UTC(y,m-1,d));if(t.getUTCMonth()!==m-1||t.getUTCDate()!==d)return null;return y+"-"+String(m).padStart(2,"0")+"-"+String(d).padStart(2,"0")}
function slMon(w){return SLMON[String(w).toLowerCase().slice(0,3)]||0}
function slDateT(t,ord){t=String(t==null?"":t).trim().replace(/^(mon|tue|wed|thu|fri|sat|sun)[a-z]*\.?,?\s+/i,"");if(!t)return null;let m;
 if((m=t.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})(?:[T\s].*)?$/)))return slYmd(m[1],m[2],m[3]);
 if((m=t.match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{2,4})$/))){const mo=slMon(m[1]);return mo?slYmd(m[3],mo,m[2]):null}
 if((m=t.match(/^(\d{1,2})(?:st|nd|rd|th)?[-\s\/.]+([A-Za-z]{3,9})\.?,?[-\s\/.]+(\d{2,4})$/))){const mo=slMon(m[2]);return mo?slYmd(m[3],mo,m[1]):null}
 if((m=t.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})$/)))return ord==="mdy"?slYmd(m[3],m[1],m[2]):slYmd(m[3],m[2],m[1]);
 return null}
function slDate(c,ord){if(!c)return null;if(c.d)return c.d;if(typeof c.n==="number"){if(c.n>36526&&c.n<73415&&c.n===Math.floor(c.n)){const t=new Date(Date.UTC(1899,11,30)+c.n*864e5);return slYmd(t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate())}return null}return slDateT(c.t,ord)}
function slNum(c,ch){if(!c)return null;if(typeof c.n==="number")return isFinite(c.n)?c.n:null;if(c.d)return null;let t=String(c.t==null?"":c.t).trim();if(!t)return null;
 if(ch&&/\+/.test(t)){const v=pch(t.replace(/\s/g,""));if(v!=null)return v}
 t=t.replace(/[\s ]/g,"").replace(/,(?=\d{3}(?:\D|$))/g,"").replace(/(mm|m)$/i,"");return/^-?\d+(?:\.\d+)?$/.test(t)?+t:null}
function slOrd(tx){const num=/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})$/;let dmy=0,mdy=0,any=false;for(const t of tx){const m=String(t||"").trim().match(num);if(!m)continue;any=true;if(+m[1]>12)dmy++;if(+m[2]>12)mdy++}
 if(!any)return{o:"dmy",sure:true};if(dmy&&!mdy)return{o:"dmy",sure:true};if(mdy&&!dmy)return{o:"mdy",sure:true};if(dmy&&mdy)return{o:"dmy",sure:false};
 const bad=o=>{let v=0,p=null;for(const t of tx){const d=slDateT(t,o);if(!d)continue;if(p&&d<p)v++;p=d}return v};const a=bad("dmy"),b=bad("mdy");return{o:b<a?"mdy":"dmy",sure:a!==b}}
/* rows as a grid of cells {t:text, n:number, d:date} */
function slGridText(t){t=String(t||"").replace(/^﻿/,"");const l0=t.split(/\r?\n/)[0]||"",dl=t.indexOf("\t")>=0?"\t":(l0.split(";").length>l0.split(",").length?";":",");const rows=[];let r=[],f="",q=false,st=true;
 for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=ch;continue}
  if(ch==='"'&&st){q=true;st=false}else if(ch===dl){r.push(f);f="";st=true}else if(ch==="\n"||ch==="\r"){if(ch==="\r"&&t[i+1]==="\n")i++;r.push(f);rows.push(r);r=[];f="";st=true}else{f+=ch;st=false}}
 if(f!==""||r.length){r.push(f);rows.push(r)}return rows.map(x=>x.map(v=>({t:v.replace(/\s+/g," ").trim()})))}
function slGridJson(tb){const g=[(tb.cols||[]).map(c=>({t:String(c&&c.label||"").replace(/\s+/g," ").trim()}))];g[0].hdr=true;
 for(const r of tb.rows||[])g.push((r&&r.c||[]).map(c=>{if(!c)return{t:""};const v=c.v,f=c.f!=null?String(c.f).replace(/\s+/g," ").trim():null;if(v==null)return{t:f||""};let m;
  if(typeof v==="string"&&(m=v.match(/^Date\((\d+),(\d+),(\d+)/)))return{t:f||"",d:slYmd(m[1],+m[2]+1,m[3])};if(typeof v==="number")return{t:f!=null?f:String(v),n:v};return{t:f!=null?f:String(v).replace(/\s+/g," ").trim()}}));return g}
/* read one tab: every dated row with a From - To chainage becomes one completed entry on that chainage */
function slRead(grid,act){const R={act,title:null,hasDia:false,guessed:false,empty:true,nolab:false,hrows:0,entries:[],flags:[],notes:[],sumQty:0,lastCum:null,sig:""};const fl=(s,t)=>R.flags.push({s,t});
 const ord=slOrd([].concat(...grid.map(r=>r.slice(0,3).map(c=>c?c.t:""))));let first=-1,dc=0;
 for(let i=0;i<grid.length&&first<0;i++){if(grid[i].hdr)continue;for(let j=0;j<Math.min(3,grid[i].length);j++)if(slDate(grid[i][j],ord.o)){first=i;dc=j;break}}
 const H=[],hend=first<0?grid.length:first;for(let i=0;i<hend;i++)grid[i].forEach((c,j)=>{if(c&&c.t&&c.n==null&&!c.d)H[j]=(H[j]||"")+" "+c.t.toLowerCase()});
 R.nolab=!!(grid[0]&&grid[0].hdr&&grid[0].every(x=>!x.t));for(const r of grid){if(r.hdr)continue;if(r.some(x=>x&&(x.d||typeof x.n==="number"||slDateT(x.t)||(x.t&&slNum(x)!=null))))break;R.hrows++}
 const all=H.filter(Boolean).join(" "),hit=Object.keys(SLA).filter(a=>SLA[a].re.test(all));if(hit.length===1)R.title=hit[0];
 const find=(re,not)=>{for(let j=dc+1;j<H.length;j++)if(H[j]&&re.test(H[j])&&!(not&&not.test(H[j])))return j;return-1};
 let c={date:dc,dia:find(/\bdia|\bdn\b|\bsize/),from:find(/\bfrom\b|\bstart/),to:find(/\bto\b|\bend\b/),cum:find(/cum|total/),qty:find(/qty|quantity|length/,/cum|total/),rem:find(/remark|note|comment/)};
 if(first<0){R.hasDia=c.dia>=0;return R}
 if(c.from<0||c.to<0||c.from===c.to){const rows=grid.slice(first).filter(r=>slDate(r[dc],ord.o));
  const sc=o=>{let s=0,p=null;for(const r of rows){const a=slNum(r[dc+o+1],true),b=slNum(r[dc+o+2],true),q=slNum(r[dc+o+3]),cu=slNum(r[dc+o+4]);if(a!=null&&b!=null&&q!=null&&q>0&&Math.abs(Math.abs(b-a)-q)<=Math.max(0.5,q*0.15))s+=2;if(p!=null&&cu!=null&&q!=null&&q>0&&Math.abs(p+q-cu)<0.01)s+=1;if(cu!=null)p=cu}return s};
  const s0=sc(0),s1=sc(1),o=(s1>s0||(s1===s0&&act==="PIPE"))?1:0,nq=rows.filter(r=>(slNum(r[dc+o+3])||0)>0).length,sure=nq>0&&Math.max(s0,s1)>=nq*1.8;c={date:dc,dia:o?dc+1:-1,from:dc+o+1,to:dc+o+2,qty:dc+o+3,cum:dc+o+4,rem:-1};R.guessed=true;
  fl(sure?"I":"W","Column headings were not found - the columns were taken from the values."+(sure?"":" Check the lengths against the sheet."))}
 R.hasDia=c.dia>=0;if(!ord.sure)fl("W","Dates are numbers only and the day / month order could not be confirmed - read as "+(ord.o==="mdy"?"month/day/year":"day/month/year")+".");
 if(R.hasDia&&act!=="PIPE")fl("I","The Dia column is not used for "+PACT[act].n.toLowerCase()+" - rows apply to both pipes.");
 const after=Math.max(c.from,c.to,c.qty,c.cum);let prev=null,k=0;
 for(let i=first;i<grid.length;i++){const r=grid[i];if(r.hdr)continue;const dt=slDate(r[dc],ord.o),from=slNum(r[c.from],true),to=slNum(r[c.to],true),qty=c.qty>=0?slNum(r[c.qty]):null,cum=c.cum>=0?slNum(r[c.cum]):null,dia=c.dia>=0?slNum(r[c.dia]):null;
  let rem="";if(c.rem>=0)rem=r[c.rem]?r[c.rem].t:"";else for(let j=after+1;j<r.length;j++){if(r[j]&&r[j].t&&slNum(r[j])==null){rem=r[j].t;break}}
  const hasCh=from!=null&&to!=null&&!(from===0&&to===0),part=(from!=null&&from!==0)||(to!=null&&to!==0),qv=qty||0,p0=prev;if(cum!=null){R.lastCum=cum;prev=cum}
  if(!dt){if(hasCh||qv>0)fl("E","A row with "+(hasCh?"chainage "+chs(Math.min(from,to))+" to "+chs(Math.max(from,to)):"Qty "+f2(qv)+" m")+" has no readable date - not shown.");continue}
  R.empty=false;R.sumQty+=qv;const D=fdate(dt);
  if(!hasCh){if(qv>0||part)fl("E",D+": "+(qv>0?"Qty "+f2(qv)+" m but ":"")+"the From - To chainage is not complete - not shown.");else if(rem)R.notes.push(D+": no chainage entered. Remark: "+rem);continue}
  let a=from,b=to;if(b<a){a=to;b=from;fl("I",D+": chainage entered high to low ("+chs(from)+" to "+chs(to)+") - shown as "+chs(a)+" to "+chs(b)+".")}
  if(b-a<1e-6){fl("E",D+": From and To are the same ("+chs(a)+") - not shown.");continue}
  if(a<0||b>NETEND+1e-6){fl("E",D+": "+f2(a)+" to "+f2(b)+" is outside the pipeline (CH 0+000 to "+chs(NETEND)+") - not shown.");continue}
  let line="Both";if(act==="PIPE"){line=dia==null?null:SLDIA[Math.round(dia)];if(!line){fl("E",D+" "+chs(a)+" to "+chs(b)+": Dia "+(dia==null?"is blank":"is "+dia)+" - it must be "+Object.keys(SLDIA).join(" or ")+" - not shown.");continue}}
  if(qty!=null&&Math.abs((b-a)-qty)>0.005)fl("W",D+" "+chs(a)+" to "+chs(b)+": the chainage is "+f2(b-a)+" m long, Qty says "+f2(qty)+" m. The chainage is shown.");
  if(cum!=null&&p0!=null&&qty!=null&&Math.abs(p0+qty-cum)>0.005)fl("W",D+": Cumulative Qty "+f2(cum)+" does not follow from "+f2(p0)+" + "+f2(qty)+".");
  R.entries.push({id:"sh"+act+(k++)+"_"+Math.round(a*100)+"_"+Math.round(b*100),line,from:a,to:b,act,status:"C",pct:100,date:dt,note:rem.length>180?rem.slice(0,177)+"...":rem,src:"sheet"})}
 /* the same chainage in two rows */
 for(const L of["Both","7A","7B"]){const es=R.entries.filter(e=>e.line===L).sort((x,y)=>x.from-y.from);for(let i=0;i<es.length;i++)for(let j=i+1;j<es.length&&es[j].from<es[i].to-1e-6;j++){const o1=es[j].from,o2=Math.min(es[i].to,es[j].to);if(o2-o1>0.005)fl("W",(L==="Both"?"":"Line "+L+" ")+chs(o1)+" to "+chs(o2)+" ("+f2(o2-o1)+" m) is in two rows: "+fdate(es[i].date)+" and "+fdate(es[j].date)+".")}}
 R.len=R.entries.reduce((s,e)=>s+e.to-e.from,0);R.net=slNet(R.entries);const ds=R.entries.map(e=>e.date).sort();R.first=ds[0]||null;R.last=ds[ds.length-1]||null;
 if(R.lastCum!=null&&c.qty>=0&&Math.abs(R.sumQty-R.lastCum)>0.005)fl("W","The Qty of the dated rows adds up to "+f2(R.sumQty)+" m; the last Cumulative Qty in the sheet is "+f2(R.lastCum)+" m.");
 if(R.lastCum!=null&&Math.abs(R.net-R.lastCum)>0.005)fl("W","Length shown from the chainages: "+f2(R.net)+" m. Cumulative Qty in the sheet: "+f2(R.lastCum)+" m.");
 R.sig=R.entries.map(e=>e.date+"|"+e.from+"|"+e.to).join(";");return R}
function slNet(es){let t=0;const by={};for(const e of es)(by[e.line]=by[e.line]||[]).push([e.from,e.to]);for(const L in by){const v=by[L].sort((x,y)=>x[0]-y[0]);let a=null,b=null;for(const s of v){if(a==null){a=s[0];b=s[1]}else if(s[0]<=b+1e-6)b=Math.max(b,s[1]);else{t+=b-a;a=s[0];b=s[1]}}if(a!=null)t+=b-a}return t}
function slApply(act,R,via,tab){const old=JSON.stringify(PG.entries.filter(e=>e.src==="sheet"&&e.act===act).map(e=>[e.line,e.from,e.to,e.date,e.note]));
 PG.entries=PG.entries.filter(e=>!(e.src==="sheet"&&e.act===act)).concat(R.entries);PG.sheet=PG.sheet||{};
 PG.sheet[act]={stamp:new Date().toISOString(),via,tab:tab||"",rows:R.entries.length,len:R.len,net:R.net,qty:R.sumQty,cum:R.lastCum,first:R.first,last:R.last,flags:R.flags.slice(0,200),more:Math.max(0,R.flags.length-200),notes:R.notes.slice(0,40)};
 return old!==JSON.stringify(R.entries.map(e=>[e.line,e.from,e.to,e.date,e.note]))}
/* link settings: kept in this browser; written into a saved copy only when asked */
function slLoad(){let emb=null,ls=null;try{emb=JSON.parse($("sheetcfg").textContent)}catch(e){}try{ls=JSON.parse(localStorage.getItem(SLKEY)||"null")}catch(e){}
 for(const s of[emb,ls]){if(!s||s.v!==1)continue;if(typeof s.url==="string"&&(s.url||s===ls)&&!(s===ls&&!s.url&&emb&&emb.url))SL.url=s.url;if(s.tabs)for(const a of PACTS)if(typeof s.tabs[a]==="string"&&s.tabs[a].trim())SL.tabs[a]=s.tabs[a].trim();if(typeof s.auto==="boolean")SL.auto=s.auto;if(typeof s.keep==="boolean")SL.keep=s.keep}
 /* Rev 27: a link set by the site (config/sheet-link.json) governs every visitor - link, tab names and auto read; settings kept in a browser cannot switch it off */
 SL.site=!!(emb&&emb.v===1&&typeof emb.url==="string"&&slParse(emb.url));if(SL.site){SL.url=emb.url.trim();SL.tabs=Object.assign({},SLDEF);if(emb.tabs)for(const a of PACTS)if(typeof emb.tabs[a]==="string"&&emb.tabs[a].trim())SL.tabs[a]=emb.tabs[a].trim();SL.auto=emb.auto!==false;if(typeof emb.keep==="boolean")SL.keep=emb.keep}}
function slSave(){try{localStorage.setItem(SLKEY,JSON.stringify({v:1,url:SL.url,tabs:SL.tabs,auto:SL.auto,keep:SL.keep}))}catch(e){}}
function slCfgOut(){const tabs={};for(const a of PACTS)tabs[a]=(!SL.keep&&/docs\.google\.com|^https?:/i.test(SL.tabs[a]))?SLDEF[a]:SL.tabs[a];return{v:1,url:SL.keep?SL.url:"",tabs,auto:SL.auto,keep:!!SL.keep}}
function slGid(u){const m=String(u).match(/[#?&]gid=(\d+)/);return m?m[1]:null}
function slParse(u){u=String(u||"").trim();if(/^docs\.google\.com\//i.test(u))u="https://"+u;let m=u.match(/^https:\/\/docs\.google\.com\/spreadsheets\/(?:u\/\d+\/)?d\/e\/([A-Za-z0-9_-]{20,})/);if(m)return{pub:m[1],gid:slGid(u)};
 m=u.match(/^https:\/\/docs\.google\.com\/spreadsheets\/(?:u\/\d+\/)?d\/([A-Za-z0-9_-]{20,})/);return m?{id:m[1],gid:slGid(u)}:null}
function slSpec(v){v=String(v||"").trim();if(/^https?:|^docs\.google\.com\//i.test(v)){const P=slParse(v);return P?{P,gid:P.gid,link:true}:{bad:true}}const m=v.match(/^gid\s*[=:]\s*(\d+)$/i);return m?{gid:m[1]}:{name:v}}
/* live read. The sheet has to be readable by link without signing in. */
function slJsonp(mk){return new Promise((res,rej)=>{const cb="__slcb"+(++SLSEQ)+Date.now().toString(36),sc=document.createElement("script");let done=false;
 /* a sheet that is not shared answers through the default handler name, so that one is listened to as well */
 const G=window.google=window.google||{},V=G.visualization=G.visualization||{},Q=V.Query=V.Query||{},old=Q.setResponse;
 const fin=(f,v)=>{if(done)return;done=true;clearTimeout(tm);try{delete window[cb]}catch(e){window[cb]=undefined}Q.setResponse=old;sc.remove();f(v)};const tm=setTimeout(()=>fin(rej,new Error("timeout")),20000);
 window[cb]=d=>fin(res,d);Q.setResponse=d=>fin(res,d);sc.onerror=()=>fin(rej,new Error("blocked"));sc.onload=()=>setTimeout(()=>fin(rej,new Error("no data")),80);sc.src=mk(cb);document.head.appendChild(sc)})}
async function slCsv(url){const r=await fetch(url,{cache:"no-store",credentials:"omit"});if(!r.ok)throw new Error("http "+r.status);const t=await r.text();if(/^\s*</.test(t))throw new Error("not a table");return slGridText(t)}
async function slFetchTab(P,sp,hdr){if(P.pub){if(sp.gid==null){const e=new Error("needs its own published link in the tab box");e.tab=true;throw e}
  try{return await slCsv(SLHOST+"/spreadsheets/d/e/"+P.pub+"/pub?gid="+sp.gid+"&single=true&output=csv")}catch(e){e.global=true;throw e}}
 const sel=(sp.gid!=null?"gid="+sp.gid:"sheet="+encodeURIComponent(sp.name))+(hdr?"&headers="+hdr:""),base=SLHOST+"/spreadsheets/d/"+P.id+"/gviz/tq?";let d;
 try{d=await slJsonp(cb=>base+"tqx=out:json;responseHandler:"+cb+";reqId:"+(++SLSEQ)+"&"+sel)}
 catch(e){try{return await slCsv(base+"tqx=out:csv;reqId:"+(++SLSEQ)+"&"+sel)}catch(e2){const x=new Error("unreadable");x.global=true;throw x}}
 if(d&&d.status!=="error"&&d.table){const g=slGridJson(d.table);g.json=true;return g}const er=(d&&d.errors&&d.errors[0])||{},x=new Error(er.detailed_message||er.message||"error");x.global=/access|denied|permission|sign|log ?in|auth/i.test((er.reason||"")+" "+x.message);throw x}
async function slRefresh(quiet){if(SLBUSY)return;const u=$("sl_url");if(u&&u.value.trim()!==SL.url){SL.url=u.value.trim();slSave()}const P=slParse(SL.url);
 if(!P){if(!quiet)slMsg(SL.url?"This is not a Google Sheets link. It starts with https://docs.google.com/spreadsheets/":"Paste the Google Sheets link into the Sheet link box, or use Paste from sheet.");return}
 SLBUSY=true;slBusy(true);if(!quiet)slMsg("Reading the sheet...",true);const out={},fail={};let glob=null,probe=null;SLERR={};
 try{if(P.id){try{probe=await slFetchTab(P,{name:"zz no such tab zz"})}catch(e){if(e.global)glob=e}}
  if(!glob)for(const act of PACTS){const s0=slSpec(SL.tabs[act]);let cands=[];
   if(s0.bad){fail[act]="the tab box does not hold a Google Sheets link";continue}
   if(s0.gid!=null||s0.link)cands=[s0];else{const seen=new Set();for(const n of[s0.name].concat(SLA[act].alt)){if(!n||!n.trim()||seen.has(n))continue;seen.add(n);cands.push({name:n})}}
   let got=null,weak=null,why="";const ps=probe?slRead(probe,act).sig:null;
   for(const sp of cands){let g;try{g=await slFetchTab(sp.P||P,sp)}catch(e){if(e.global){glob=e;break}why=e.tab?e.message:"was not found in the sheet";continue}
    let R=slRead(g,act);if(g.json&&R.nolab&&R.hrows>0){try{const R2=slRead(await slFetchTab(sp.P||P,sp,R.hrows),act);if(!R2.nolab&&R2.entries.length>=R.entries.length)R=R2}catch(e){}}R.sp=sp;
    const exact=sp.gid!=null||!!sp.link,same=!exact&&ps!=null&&R.sig===ps;
    if(act==="PIPE"&&!R.hasDia&&!R.empty){why=R.title?"holds the "+PACT[R.title].n.toLowerCase()+" rows (no Dia column)":"has no Dia column";continue}
    if(act!=="PIPE"&&R.hasDia&&R.title!==act){why="has a Dia column and looks like the pipe laying tab";continue}
    if(R.title&&R.title!==act){if(same){why="holds the "+PACT[R.title].n.toLowerCase()+" rows";continue}R.flags.unshift({s:"W",t:"The heading in this tab says "+PACT[R.title].n+". The rows were read as "+PACT[act].n+", from the tab name."})}
    if(R.title===act||!same){got=R;break}
    if(!weak)weak=R}
   if(glob)break;if(!got&&weak)got=weak;if(got)out[act]=got;else fail[act]=why||"was not found in the sheet"}
 }finally{SLBUSY=false;slBusy(false)}
 if(glob){const had=PACTS.some(a=>PG.sheet&&PG.sheet[a]);slMsg(quiet?"The sheet was not reached"+(had?" - showing the rows read earlier.":"."):"The sheet could not be read from this link. Set the sheet to Share - General access - Anyone with the link - Viewer and press Refresh from sheet again, or paste the rows into the box below."+(had?" The rows read earlier are kept.":""));if(!quiet)slPasteOpen();slPanel();return}
 const as=Object.keys(out);for(let i=0;i<as.length;i++)for(let j=i+1;j<as.length;j++){const a=as[i],b=as[j],A=out[a],B=out[b];if(!A||!B||!A.sig||A.sig!==B.sig)continue;
  if(A.title===a&&B.title!==b){delete out[b];fail[b]="was not found in the sheet"}else if(B.title===b&&A.title!==a){delete out[a];fail[a]="was not found in the sheet"}else{delete out[a];delete out[b];fail[a]=fail[b]="gave the same rows as another tab - check the tab names"}}
 let ch=false;for(const act of PACTS){const R=out[act];if(!R)continue;const tab=R.sp.name||SL.tabs[act];if(R.sp.name&&R.sp.name!==SL.tabs[act]){SL.tabs[act]=R.sp.name;const i=$("sl_t"+act);if(i)i.value=R.sp.name}if(slApply(act,R,"link",tab))ch=true}
 for(const act in fail)SLERR[act]=PACT[act].n+" tab \""+(slSpec(SL.tabs[act]).name||"link")+"\" "+fail[act]+". "+(PG.sheet&&PG.sheet[act]?"The rows read earlier are kept.":"Check the tab name under Tab names and options.");
 slSave();if(Object.keys(out).length){if(ch)pgChanged();else{pgStore();pgPanel()}}else slPanel();
 const nf=PACTS.reduce((s,a)=>s+(out[a]?out[a].flags.filter(f=>f.s!=="I").length:0),0),bad=Object.keys(fail).length;
 slMsg((Object.keys(out).length?"Sheet read: "+PACTS.filter(a=>out[a]).map(a=>PACT[a].n+" "+out[a].entries.length+" row"+(out[a].entries.length===1?"":"s")).join(", ")+".":"No tab could be read.")+(bad?" "+bad+" tab"+(bad===1?"":"s")+" not read - see below.":"")+(nf?" "+nf+" item"+(nf===1?"":"s")+" to check - listed below.":""),!bad&&Object.keys(out).length>0)}
/* paste: the same reading and the same checks, from rows copied in the sheet */
function slBlocks(g){const out=[];let cur=[],has=false;const isT=r=>{const s=r.map(c=>c.t).join(" ").trim();return s&&s.length<120&&!r.some(c=>slDateT(c.t))&&Object.keys(SLA).filter(a=>SLA[a].re.test(s)).length===1};
 for(const r of g){if(has&&isT(r)){out.push(cur);cur=[];has=false}cur.push(r);if(r.slice(0,3).some(c=>slDateT(c.t)))has=true}if(cur.length)out.push(cur);return out}
function slPasteOpen(){$("sl_paste").hidden=false;$("sl_ta").focus()}
function slPasteClose(){$("sl_paste").hidden=true}
function slPasteGo(){const ta=$("sl_ta"),t=ta.value;if(!t.trim())return slMsg("Paste the copied rows into the box first.");const want=$("sl_pact").value||null,done=[],errs=[];let ch=false,ask=false;
 for(const b of slBlocks(slGridText(t))){let R=slRead(b,want||"EXC");if(R.empty&&!R.title&&!R.entries.length){continue}
  const act=want||(R.hasDia&&R.title!=="EXC"&&R.title!=="BF"?"PIPE":R.title)||null;if(!act){ask=true;continue}if(act!==(want||"EXC"))R=slRead(b,act);
  if(act==="PIPE"&&!R.hasDia){errs.push("Pipe laying rows need the Dia column (900 or 1200) - nothing was changed.");continue}
  if(act!=="PIPE"&&R.hasDia&&R.title!==act){errs.push("These rows have a Dia column and look like pipe laying, not "+PACT[act].n.toLowerCase()+" - nothing was changed.");continue}
  if(R.empty){errs.push(PACT[act].n+": no dated rows were found in the paste.");continue}
  if(want&&R.title&&R.title!==want)R.flags.unshift({s:"W",t:"The heading of the pasted rows says "+PACT[R.title].n+". They were read as "+PACT[want].n+", as chosen."});
  if(!want){const key=e=>e.line+"|"+e.date+"|"+e.from+"|"+e.to,has=new Set(R.entries.map(key)),lost=PG.entries.filter(e=>e.src==="sheet"&&e.act===act&&!has.has(key(e))).length;
   if(lost){errs.push(lost+" "+PACT[act].n.toLowerCase()+" row"+(lost===1?"":"s")+" read earlier "+(lost===1?"is":"are")+" not in this paste, so nothing was changed. If this is the "+PACT[act].n+" tab, choose "+PACT[act].n+" in the list above the box and press Read pasted rows.");continue}}
  if(slApply(act,R,"paste",""))ch=true;delete SLERR[act];done.push({act,R})}
 if(ask&&!done.length&&!errs.length){$("sl_pact").focus();return slMsg("The heading row was not in the paste. Choose Excavation, Pipe laying or Backfilling in the list above the box and press Read pasted rows.")}
 if(!done.length&&!errs.length)return slMsg("No dated rows were found in the paste. Copy the table from the sheet with its Date, From and To columns.");
 if(done.length){ta.value="";$("sl_pact").value="";if(ch)pgChanged();else{pgStore();pgPanel()}}
 const nf=done.reduce((s,d)=>s+d.R.flags.filter(f=>f.s!=="I").length,0);
 slMsg((done.length?"Pasted rows read: "+done.map(d=>PACT[d.act].n+" "+d.R.entries.length+" row"+(d.R.entries.length===1?"":"s")).join(", ")+"."+(nf?" "+nf+" item"+(nf===1?"":"s")+" to check - listed below.":"")+" Paste the next tab, or close the box.":"")+(errs.length?" "+errs.join(" "):"")+(ask&&done.length?" Some rows had no heading and were left out - paste that tab on its own and choose its activity.":""),done.length>0&&!errs.length)}
function slRemove(){if(!PG.entries.some(e=>e.src==="sheet")&&!(PG.sheet&&Object.keys(PG.sheet).length))return;const b=$("sl_rm");if(!SLRM){SLRM=1;b.textContent="Click again to remove";setTimeout(()=>{SLRM=0;b.textContent="Remove sheet rows"},3000);return}SLRM=0;b.textContent="Remove sheet rows";
 PG.entries=PG.entries.filter(e=>e.src!=="sheet");PG.sheet={};SLERR={};pgChanged();slMsg("Rows from the sheet removed. Typed entries are kept.",true)}
function slMsg(t,ok){const m=$("sl_msg");if(m)m.innerHTML=t?"<span style='color:"+(ok?"#2e7d32":"#FF0000")+"'>"+esc(t)+"</span>":""}
function slBusy(on){const b=$("sl_go");if(b){b.classList.toggle("busy",on);b.textContent=on?"Reading...":"Refresh from sheet"}}
function slTm(t){if(!t)return"-";const d=new Date(t),p=n=>String(n).padStart(2,"0");return fdate(d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate()))+" "+p(d.getHours())+":"+p(d.getMinutes())}
function slPanel(){const box=$("sl_stat");if(!box)return;const sh=PG.sheet||{};if(!PACTS.some(a=>sh[a]||SLERR[a])){box.innerHTML="<div class='note' style='margin-top:4px'>No rows read from the sheet yet.</div>";return}
 let h="<table class='pt' style='margin-top:6px'><tr><th>Sheet tab</th><th>Rows</th><th>Length m</th><th>Up to</th><th>Read</th></tr>";
 for(const a of PACTS){const s=sh[a];h+="<tr><td>"+pgSw(PACT[a].c)+" "+PACT[a].n+"</td>"+(s?"<td>"+s.rows+"</td><td>"+f2(s.net)+"</td><td>"+(s.last?fdate(s.last):"-")+"</td><td>"+(s.via==="paste"?"Paste":"Link")+" "+slTm(s.stamp)+"</td>":"<td colspan='4' class='note'>not read</td>")+"</tr>";
  if(SLERR[a])h+="<tr><td colspan='5' style='color:#FF0000;font-weight:600;white-space:normal'>"+esc(SLERR[a])+"</td></tr>"}
 h+="</table>";
 for(const a of PACTS){const s=sh[a];if(!s)continue;const f=s.flags||[],n=s.notes||[];if(!f.length&&!n.length)continue;const nc=f.filter(x=>x.s!=="I").length,show=SLALL?f:f.slice(0,12);
  h+="<div class='slfh'>"+PACT[a].n+(nc?" - "+nc+" to check against the sheet":" - notes")+"</div><ul class='slf'>"+show.map(x=>"<li class='"+(x.s==="E"?"e":x.s==="I"?"i":"w")+"'>"+esc(x.t)+"</li>").join("")+n.map(x=>"<li class='i'>"+esc(x)+"</li>").join("")+"</ul>"+((f.length>show.length||s.more)?"<div class='note'><a href='#' onclick='SLALL=true;slPanel();return false'>Show all "+(f.length+(s.more||0))+"</a></div>":"")}
 box.innerHTML=h}
function slInit(){slLoad();const u=$("sl_url");u.value=SL.url;u.onchange=()=>{SL.url=u.value.trim();slSave();slMsg("")};u.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();slRefresh()}});
 for(const a of PACTS){const i=$("sl_t"+a);i.value=SL.tabs[a];i.onchange=()=>{SL.tabs[a]=i.value.trim()||SLDEF[a];i.value=SL.tabs[a];slSave()}}
 const ca=$("sl_auto"),ck=$("sl_keep");ca.checked=!!SL.auto;ca.onchange=()=>{SL.auto=ca.checked;slSave()};ck.checked=!!SL.keep;ck.onchange=()=>{SL.keep=ck.checked;slSave()};
 $("sl_ta").addEventListener("paste",()=>setTimeout(slPasteGo,40));slLock();
 slPanel()}
function slLock(){const ctl=typeof isCtl==="function"&&isCtl(),t=SL.site&&!ctl?"Set by the site (config/sheet-link.json) - the same for everyone":"";for(const el of[$("sl_url"),$("sl_auto")].concat(PACTS.map(a=>$("sl_t"+a))))if(el){el.disabled=!!t;el.title=t}}
function slBoot(){if(SL.url&&SL.auto&&slParse(SL.url))slRefresh(true)}
