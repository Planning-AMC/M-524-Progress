// WGS84 UTM zone 40N forward / inverse (Krueger series)
const TM=(()=>{const a=6378137,f=1/298.257223563,k0=0.9996,lon0=57*Math.PI/180,FE=500000;const n=f/(2-f),A=a/(1+n)*(1+n*n/4+n**4/64);
const al=[n/2-2/3*n*n+5/16*n**3,13/48*n*n-3/5*n**3,61/240*n**3],be=[n/2-2/3*n*n+37/96*n**3,n*n/48+n**3/15,17/480*n**3],de=[2*n-2/3*n*n-2*n**3,7/3*n*n-8/5*n**3,56/15*n**3];
function fwd(lat,lon){const ph=lat*Math.PI/180,la=lon*Math.PI/180-lon0,s=2*Math.sqrt(n)/(1+n);const t=Math.sinh(Math.atanh(Math.sin(ph))-s*Math.atanh(s*Math.sin(ph)));const xi=Math.atan2(t,Math.cos(la)),eta=Math.atanh(Math.sin(la)/Math.sqrt(1+t*t));let E=eta,N=xi;for(let j=1;j<=3;j++){E+=al[j-1]*Math.cos(2*j*xi)*Math.sinh(2*j*eta);N+=al[j-1]*Math.sin(2*j*xi)*Math.cosh(2*j*eta)}return[FE+k0*A*E,k0*A*N]}
function inv(E,N){const xi=N/(k0*A),eta=(E-FE)/(k0*A);let x=xi,e=eta;for(let j=1;j<=3;j++){x-=be[j-1]*Math.sin(2*j*xi)*Math.cosh(2*j*eta);e-=be[j-1]*Math.cos(2*j*xi)*Math.sinh(2*j*eta)}const chi=Math.asin(Math.sin(x)/Math.cosh(e));let ph=chi;for(let j=1;j<=3;j++)ph+=de[j-1]*Math.sin(2*j*chi);return[ph*180/Math.PI,(lon0+Math.atan2(Math.sinh(e),Math.cos(x)))*180/Math.PI]}
return{fwd,inv}})();

const COL={"7A":"#1f6feb","7B":"#0e8f86",rz:"#EF6925",bend:"#d62828",av:"#c58a00",ic:"#7b2cbf",egl:"#8a6a45",grade:"#3a7d44",asph:"#555",der:"#8e6bbf"};
const f2=x=>(x==null||isNaN(x))?"-":Number(x).toFixed(2);
const chs=c=>{const k=Math.floor(c/1000);return k+"+"+(c-k*1000).toFixed(2).padStart(6,"0")};
