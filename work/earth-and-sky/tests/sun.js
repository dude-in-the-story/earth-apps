(()=>{const e=__es,A=Astronomy,o={};const at=(p,ms)=>{e.S.live=false;e.S.mode='day';e.go(p);e.setT(ms);e.render(9)};const T=e.TOP;
let mx=-99;for(let m=0;m<1440;m++){const q=e.sunRaw(Date.UTC(2026,11,21,8)+m*6e4),v=e.enu(q.d,q,T[0]);if(e.altOf(v)>mx){mx=e.altOf(v);o.az=e.azOf(v)}}o.LAnoon=mx;
at(T[6],Date.UTC(2026,11,21,3));o.mcm=[e.daylight(e.now()),JSON.stringify(e.riseSet())];at(T[1],Date.UTC(2026,11,21,3));o.np=[e.daylight(e.now()),JSON.stringify(e.riseSet())];
// against the library's own horizon + rise/set, many places and dates
let wa=0,wr=0,n=0,cnt=0;for(const p of e.ALL)for(const y of[1905,1969,2026,2027,2095])for(const d of[10,100,172,290]){const ms=Date.UTC(y,0,1)+d*864e5+37e6;at(p,ms);const q=e.now(),ob=new A.Observer(p.lat,p.lon,0),t=A.MakeTime(new Date(ms)),eq=A.Equator('Sun',t,ob,true,true),h=A.Horizon(t,ob,eq.ra,eq.dec);wa=Math.max(wa,Math.abs(h.altitude-e.altOf(q.v)));n++;
 if(Math.abs(p.lat)<60){for(const x of e.riseSet().list){const r=A.SearchRiseSet('Sun',ob,x.rise?1:-1,A.MakeTime(new Date(x.ms-36e5)),.2);if(r){wr=Math.max(wr,Math.abs(+r.date-x.ms)/1000);cnt++}else o.miss=1}}}
o.maxAltErrDeg=wa;o.maxRiseSetErrSec=wr;o.n=[n,cnt];
at(T[0],Date.UTC(2026,11,26,5));const i=276,J=e.eqj(),v=e.enu(J(e.starEq[i]),e.now());o.polaris=[e.altOf(v),e.azOf(v)];
// what-ifs
e.S.noTilt=true;at(T[0],Date.UTC(2026,5,21,20));o.noTiltDay=e.daylight(e.now());e.S.noTilt=false;
const geo=[e.S.geo=true,e.render(9),e.altOf(e.now().v)][2];e.S.geo=false;e.render(9);o.geoSame=geo===e.altOf(e.now().v);
const t0=performance.now();for(let k=0;k<20;k++){e.S.mode='day';e.S.t+=6e5;e.render(.016)}o.msFrame=(performance.now()-t0)/20;
// year mode round trip and place change
at(T[0],Date.UTC(2026,6,4,19));e.mode('year');const y1=document.querySelector('#small').textContent;e.go(T[5]);e.render(9);o.year=[y1,document.querySelector('#small').textContent];e.mode('day');e.render(9);o.back=document.querySelector('#big').textContent;
return JSON.stringify(o)})()
