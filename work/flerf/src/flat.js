/* ---------- the flat model ----------
   Lengths are in map radii: 1 is the North Pole to the ice wall.
   The map is Gleason's: distance from the middle is distance from the North Pole, 69.1 miles for every degree. */
const MPD=69.1,RMI=180*MPD;
// Eratosthenes, read the flat way: a 7.2 degree shadow 497 miles from where there is none puts the Sun this high
const SUNMI=7.2*MPD/Math.tan(7.2*D);
// the dome is as tall as it must be for the Sun, sitting in it, to be that high over the Tropic of Cancer
const HD=SUNMI/Math.sqrt(1-((90-23.44)*MPD/RMI)**2)/RMI,MOONF=.965,LAMP=.0263;
const domeZ=(x,y,f=1)=>f*HD*Math.sqrt(Math.max(0,1-x*x-y*y));
const spot=(lat,lon,z=0)=>{const r=(90-lat)/180;return[r*Math.cos(lon*D),r*Math.sin(lon*D),z]};
const spotLL=(x,y)=>[90-180*Math.hypot(x,y),Math.atan2(y,x)*R];
// where the lamp for something in the sky sits in the dome
function lampAt(v,q,f=1){const b=norm(toBody(v,q)),r=Math.acos(clamp(b[2],-1,1))/Math.PI,h=Math.hypot(b[0],b[1])||1e-9,x=r*b[0]/h,y=r*b[1]/h;return[x,y,domeZ(x,y,f)]}
// the straight line from a place to a point in the model, as East, North, Up
function straight(P,p=S.place){const o=spot(p.lat,p.lon),d=sub(P,o),c=Math.cos(p.lon*D),s=Math.sin(p.lon*D);return norm([d[1]*c-d[0]*s,-d[0]*c-d[1]*s,d[2]])}
// and back: East, North, Up at a place, as a direction in the model
function inModel(e,p=S.place){const c=Math.cos(p.lon*D),s=Math.sin(p.lon*D);return[-s*e[0]-c*e[1],c*e[0]-s*e[1],e[2]]}
// Bent light corrects how high something looks. The mirror corrects which way it is. With both off you get the straight line
const patched=()=>FA.bend>.9995&&FA.mirror>.9995;
function shownAs(real,P,p){if(patched())return real;const s=straight(P,p),a0=azOf(s);return aa(a0+w180(azOf(real)-a0)*FA.mirror,lerp(altOf(s),altOf(real),FA.bend))}
// what you see from here, with the fixes as they are now
const enu=(v,q,p=S.place)=>patched()?enuR(v,q,p):shownAs(norm(enuR(v,q,p)),lampAt(v,q),p);
const moonR=(q,p=S.place)=>{const v=enuR(moonOf(q),q,p);v[2]-=1;return norm(v)};
const moonDir=(q,p=S.place)=>shownAs(moonR(q,p),lampAt(moonOf(q),q,MOONF),p);
const bodyR=(q,p=S.place)=>S.sub==='sun'?enuR(q.d,q,p):S.sub==='planets'?enuR(norm(plOf(q,S.pl)),q,p):S.sub==='stars'?enuR(poleStar(p),q,p):moonR(q,p);
const body=(q,p=S.place)=>S.sub==='moon'?moonDir(q,p):S.sub==='planets'?enu(norm(plOf(q,S.pl)),q,p):S.sub==='stars'?enu(poleStar(p),q,p):enu(q.d,q,p);
const bodyLamp=q=>S.sub==='moon'?lampAt(moonOf(q),q,MOONF):lampAt(S.sub==='planets'?norm(plOf(q,S.pl)):S.sub==='stars'?poleStar():q.d,q);
const apart=(a,b)=>2*Math.asin(Math.min(1,len(sub(a,b))/2))*R;
// a lamp that isn't locked to one size shrinks as it leaves
const milesTo=(P,p=S.place)=>len(sub(P,spot(p.lat,p.lon)))*RMI;
const sizeK=(P,p)=>lerp(SUNMI/milesTo(P,p),1,FA.size);
// how lit up it is where you stand, given as the height the real Sun would need for that much light
function lightAlt(q,p=S.place){const L=lampAt(q.d,q),o=spot(p.lat,p.lon),d=Math.hypot(L[0]-o[0],L[1]-o[1]),r=altOf(enuR(q.d,q,p));return FA.beam>.9995?r:lerp(clamp((.5-d)*360,-40,60),r,FA.beam)}
// where the Moon's shadow would land if it were cast by the lamps themselves
function flatShadow(q){const s=lampAt(q.d,q),m=lampAt(moonOf(q),q,MOONF);if(m[2]>=s[2])return null;const k=s[2]/(s[2]-m[2]),x=s[0]+(m[0]-s[0])*k,y=s[1]+(m[1]-s[1])*k;return Math.hypot(x,y)>1.02?null:[x,y,0]}
const hav=(a,b)=>Math.acos(clamp(dot(vecLL(a.lat,a.lon),vecLL(b.lat,b.lon)),-1,1))*3958.8,flatMi=(a,b)=>len(sub(spot(a.lat,a.lon),spot(b.lat,b.lon)))*RMI;
const fmt=n=>Math.round(n).toLocaleString('en-US');
// everyone looks along the direction where they really see the Sun. How far does each line miss the lamp?
const WATCH=['Los Angeles','New York','London','Cairo','Nairobi','Delhi','Tokyo','Singapore','Sydney','Auckland','Cape Town','Buenos Aires','Lima','Mexico City','Honolulu','Reykjavik'];
function sightLines(q){const L=lampAt(q.d,q),o=[];for(const n of WATCH){const p=ALL.find(c=>c.n===n),e=enuR(q.d,q,p);if(altOf(e)<1)continue;const a=spot(p.lat,p.lon),u=inModel(e,p),z=[1,1,1/(HD*HD)],A2=u.reduce((t,v,i)=>t+v*v*z[i],0),B=a.reduce((t,v,i)=>t+v*u[i]*z[i],0),C0=a.reduce((t,v,i)=>t+v*v*z[i],0)-1,T=(-B+Math.sqrt(B*B-A2*C0))/A2,t=clamp(dot(sub(L,a),u),0,T);o.push({p,a,b:add(a,mul(u,T)),miss:len(sub(add(a,mul(u,t)),L))*RMI})}
  return{o,miss:o.length?o.reduce((t,v)=>t+v.miss,0)/o.length:0}}

/* ---------- the fixes ---------- */
const FX=[
 {k:'bend',n:'Bent light',d:'Puts everything at the right height.',off:'Light goes straight now',on:'Light bends again',c:"The bend has to be different for every place, every minute, and every single star. Nothing in the model says how much. The app copies the answer from the real sky."},
 {k:'mirror',n:'Dome mirror',d:'Puts everything in the right direction.',off:'No more mirror',on:'The mirror is back',c:"Without it, the far southern stars are scattered around the rim. Each patch of mirror would need a different tilt for every star and every person looking, all at the same instant."},
 {k:'beam',n:'Shaped beam',d:'Puts day and night in the right places.',off:'Just a round spotlight now',on:'The beam is reshaped',c:"In June it covers the whole middle of the map. In December it has to wrap all the way around the ice wall. One lamp can't throw that shape."},
 {k:'size',n:'Size lock',d:'Keeps the Sun and Moon the same size.',off:'Lamps shrink as they leave',on:'Lamps stay one size',c:"A lamp that moves thousands of miles away should look several times smaller. The real Sun measures about half a degree wide all day long."},
 {k:'phase',n:'Painted phases',d:'Gives the Moon its shape.',off:'The Moon is a plain lamp',on:'Phases are painted on',c:"A Moon that makes its own light should always be full. The bright side always faces the Sun, even after sunset, so the paint has to know where the Sun is."},
 {k:'shade',n:'Shadow object',d:'Makes lunar eclipses happen.',off:'Nothing left to darken the Moon',on:'The shadow object is back',c:"There's no Earth in the way, so something unseen has to cross the Moon. Old stories call it Rahu. It has to sit exactly opposite the Sun, right where Earth's shadow would fall."},
 {k:'wob',n:'Star wobble',d:'Gives every star its yearly wiggle.',off:'The stars hold still',on:'Every star wiggles again',c:"Telescopes see every star trace a small loop once a year, in step with the Sun. If Earth never moves, each star needs that motion built in by hand."}];
const fxOn=()=>FX.filter(f=>S.fx[f.k]).length;
function setFx(k,on){if(k==='all')for(const f of FX)S.fx[f.k]=on;else S.fx[k]=on;lastTrack='';if(S.face==='free')S.face='auto';sync();
  const f=FX.find(f=>f.k===k);toast(f?(on?f.on:f.off):on?'All fixed. It matches the real sky':'Nothing fixed. This is the bare model')}
