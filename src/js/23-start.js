/* ---------- set-up ---------- */
function navInit(){const sb=$("nb_strip");if(sb){sb.addEventListener("pointermove",stripTip);sb.addEventListener("pointerleave",()=>{$("nb_tip").style.display="none";const hl=$("nb_hl");if(hl)hl.setAttribute("visibility","hidden")});sb.addEventListener("click",stripClick);
  try{new ResizeObserver(()=>stripDraw()).observe(sb)}catch(e){window.addEventListener("resize",stripDraw)}}
 for(const v of["vplan","vprof"]){const h=$(v);h.addEventListener("wheel",e=>pzWheel(e,v),{passive:false});h.addEventListener("pointerdown",e=>pzDown(e,v));h.addEventListener("click",e=>{if(performance.now()-PZD<350){e.stopPropagation();e.preventDefault()}},true)}
 window.addEventListener("pointermove",pzMove);window.addEventListener("pointerup",pzUp);
 document.addEventListener("keydown",e=>{if((e.key==="g"||e.key==="G")&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const t=e.target&&e.target.tagName;if(t==="INPUT"||t==="SELECT"||t==="TEXTAREA"||(e.target&&e.target.isContentEditable))return;e.preventDefault();const i=$("nb_ch");i.focus();i.select()}});
 $("nb_ch").addEventListener("keydown",e=>{if(e.key==="Escape"){e.target.blur();$("nb_err").style.display="none"}});
 window.addEventListener("hashchange",()=>{if(location.hash===LASTHASH)return;const st=parseHash(location.hash);if(st)viewApply(st)})}
pgLoad();pgRecalc();pgInit();slInit();ckLoad();ckInit();init3d();buildReg();sideApply();navInit();refresh();viewRestore();slBoot();pubInit();
