(()=>{const f=__fl,S=f.S,A=Astronomy,o={};const at=(p,ms)=>{S.live=false;S.mode='day';f.go(p);f.setT(ms);f.render(9)};const set=(k,v)=>{S.fx[k]=v;f.FA[k]=+v},all=v=>f.FX.forEach(x=>set(x.k,v));
// every fix on: the sky has to be the real one, checked against the library's own horizon
all(true);let ws=0,wm=0,wp=0,wr=0,n=0;for(const p of f.ALL)for(const y of[1905,1969,2027,2095])for(const d of[12,103,171,292]){const ms=Date.UTC(y,0,1)+d*864e5+37e6;at(p,ms);const q=f.now(),ob=new A.Observer(p.lat,p.lon,0),t=A.MakeTime(new Date(ms));n++;
 for(const b of['Sun','Moon','Mars']){const e=A.Equator(b,t,ob,true,true),h=A.Horizon(t,ob,e.ra,e.dec),v=b==='Sun'?f.enu(q.d,q):b==='Moon'?f.moonDir(q):f.enu((v=>v.map(x=>x/Math.hypot(...v)))(f.plOf(q,'Mars')),q),c=Math.abs(h.altitude-f.altOf(v));if(b==='Sun')ws=Math.max(ws,c);else if(b==='Moon')wm=Math.max(wm,c);else wp=Math.max(wp,c)}
 if(Math.abs(p.lat)<60){S.sub='sun';for(const x of f.riseSet().list){const r=A.SearchRiseSet('Sun',ob,x.rise?1:-1,A.MakeTime(new Date(x.ms-36e5)),.2);if(r)wr=Math.max(wr,Math.abs(+r.date-x.ms)/1000)}}}
o.sun=ws;o.moon=wm;o.mars=wp;o.rise=wr;o.n=n;
// the model's own numbers, worked out a second way
const s=A.Seasons(2027),q0=f.sunRaw(+s.jun_solstice.date),L=f.lampAt(q0.d,q0);o.height=[L[2]*f.RMI,f.SUNMI];
const LA=f.TOP[0],al=Math.asin(Math.sin(7.2*Math.PI/180))*180/Math.PI;o.shadow=Math.atan(7.2*69.1/f.SUNMI)*180/Math.PI;
const P=[0,0,f.HD];o.polaris=[f.altOf(f.straight(P,LA)),Math.atan(f.HD/((90-34.05)/180))*180/Math.PI,f.azOf(f.straight(P,LA))];
// no fixes: how low does the lamp ever look, from anywhere, in a whole year?
all(false);let lo=99,wh='';for(let d=0;d<365;d+=5)for(let h=0;h<24;h+=2){const q=f.sunRaw(Date.UTC(2027,0,1+d,h));for(const p of f.ALL){const a=f.altOf(f.enu(q.d,q,p));if(a<lo){lo=a;wh=p.n}}}o.lowest=[lo,wh];
at(LA,Date.UTC(2027,5,21,12));S.sub='sun';o.never=f.riseSet().list.length===0&&f.riseSet().start;
// bent light only fixes height, the mirror only fixes direction
at(f.TOP[4],Date.UTC(2027,2,20,23));const q=f.now(),real=f.enuR(q.d,q),bare=f.enu(q.d,q);set('bend',true);const b=f.enu(q.d,q);set('bend',false);set('mirror',true);const m=f.enu(q.d,q);const near=(a,b)=>Math.abs(((a-b+540)%360)-180)<1e-6;
o.split=[near(f.altOf(b),f.altOf(real))&&near(f.azOf(b),f.azOf(bare)),near(f.azOf(m),f.azOf(real))&&near(f.altOf(m),f.altOf(bare))];
// a round beam against real daylight
all(false);let bad=0,tot=0;for(let d=0;d<365;d+=9)for(let h=0;h<24;h+=3){const q=f.sunRaw(Date.UTC(2027,0,1+d,h));for(const p of f.ALL){tot++;if((f.lightAlt(q,p)>0)!==(f.altOf(f.enuR(q.d,q,p))>0))bad++}}o.beam=bad/tot;set('beam',true);
at(f.TOP[6],Date.UTC(2027,11,21,3));o.mcmLit=f.lightAlt(f.now())>0;set('beam',false);let dark=0;for(let h=0;h<24;h++)if(f.lightAlt(f.sunRaw(Date.UTC(2027,11,21,h)),f.TOP[6])<=0)dark++;o.mcmDark=dark;
// the lamps' shadow, against the geometry done by hand: on the line from the Sun lamp through the Moon lamp
{const e=f.solarEv(A.SearchGlobalSolarEclipse(new Date(Date.UTC(2028,6,1)))),q=f.sunRaw(e.t+36e5),z=f.flatShadow(q),a=f.lampAt(q.d,q),m=f.lampAt(f.moonOf(q),q,.965),u=[m[0]-a[0],m[1]-a[1],m[2]-a[2]],k=-a[2]/u[2];o.line=Math.hypot(a[0]+u[0]*k-z[0],a[1]+u[1]*k-z[1]);const t=f.spot(...f.toLL(f.touch(q),q));o.missMi=Math.hypot(t[0]-z[0],t[1]-z[1])*f.RMI}
o.dist=[f.hav(f.ALL.find(c=>c.n==='Sydney'),f.ALL.find(c=>c.n==='Santiago')),f.flatMi(f.ALL.find(c=>c.n==='Sydney'),f.ALL.find(c=>c.n==='Santiago'))];
{const q=f.sunRaw(Date.UTC(2027,2,20,17)),T=f.sightLines(q);o.sight=[T.o.length,T.miss]}
// light paths arrive from the direction you see
all(true);at(LA,Date.UTC(2027,5,21,19));{const q=f.now(),e=f.enu(q.d,q),p=f.lightPath(f.lampAt(q.d,q),e).pts,a=p[p.length-1],b=p[p.length-2],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...u),d=f.inModel(e);o.arrive=Math.acos(Math.min(1,(u[0]*d[0]+u[1]*d[1]+u[2]*d[2])/l))*180/Math.PI}
return JSON.stringify(o)})()
