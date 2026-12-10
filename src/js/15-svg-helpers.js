/* ---------- SVG helpers ---------- */
const NS="http://www.w3.org/2000/svg";
function el(n,a,p,t){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(t!=null)e.textContent=t;if(p)p.appendChild(e);return e}
function clickable(e,info){ckPaint(e,info);e.style.cursor="pointer";e.addEventListener("click",ev=>{ev.stopPropagation();showInfo(info)})}
