(()=>{const e=__es,A=Astronomy,o={};e.S.live=false;
// yearly sway of Proxima Centauri and a star straight above Earth's orbit
const mx=(st,k)=>{let m=0;for(let i=0;i<366;i+=2)m=Math.max(m,Math.hypot(...e.sway(Date.UTC(2026,0,1)+i*864e5,st)[k]));return m};
o.proxima=[mx(e.WOB[0],'p'),mx(e.WOB[0],'a')];o.above=[mx(e.WOB[5],'p'),mx(e.WOB[5],'a')];
// planet heights against the library
let w=0,n=0;for(const p of e.ALL.slice(0,30))for(const pl of Object.keys(e.PL)){const ms=Date.UTC(2027,3,3,7)+n*3.3e7;e.go(p,true);e.setT(ms);e.render(9);const q=e.now(),t=A.MakeTime(new Date(ms)),ob=new A.Observer(p.lat,p.lon,0),eq=A.Equator(pl,t,ob,true,true),h=A.Horizon(t,ob,eq.ra,eq.dec);w=Math.max(w,Math.abs(h.altitude-e.altOf(e.target(pl,q))));n++}
o.planetErr=w;o.n=n;
e.S.pl='Mars';e.setT(Date.UTC(2027,1,1));e.subject('planets');e.mode('year');o.mars=e.retro().map(r=>r.map(x=>new Date(x).toISOString().slice(0,10)));return JSON.stringify(o)})()
