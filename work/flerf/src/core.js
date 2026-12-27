"use strict";
const A=window.Astronomy||Astronomy,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const D=Math.PI/180,R=180/Math.PI,TAU=Math.PI*2,DAY=864e5;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const mod=(a,n)=>((a%n)+n)%n,w180=x=>mod(x+180,360)-180;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>mul(a,1/(len(a)||1));
const rotZ=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return[v[0]*c-v[1]*s,v[0]*s+v[1]*c,v[2]]};
const ecl2eq=(v,e)=>{const c=Math.cos(e),s=Math.sin(e);return[v[0],v[1]*c-v[2]*s,v[1]*s+v[2]*c]},eq2ecl=(v,e)=>ecl2eq(v,-e);
const matOf=f=>{const a=f([1,0,0]),b=f([0,1,0]),c=f([0,0,1]);return new Float32Array([...a,...b,...c])};// column-major
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const HUE=['#7fb2ff','#7ccbff','#72dfc9','#8fe388','#c6e66b','#ffd84d','#ffb940','#ff9650','#ff7569','#f0699b','#c27be0','#9a93ff'];

/* ---------- places ---------- */
const P=(n,lat,lon,tz)=>({n,lat,lon,tz}),town=p=>{p.city=p.land=true;return p},solid=p=>{p.land=true;return p};
const TOP=[town(P('Los Angeles',34.05,-118.24,'America/Los_Angeles')),P('North Pole',90,0,'UTC'),solid(P('South Pole',-90,0,'Antarctica/McMurdo')),P('Equator, near Quito',0,-78.46,'America/Guayaquil'),town(P('Sydney',-33.87,151.21,'Australia/Sydney')),town(P('Tokyo',35.68,139.69,'Asia/Tokyo')),solid(P('McMurdo Station',-77.85,166.67,'Antarctica/McMurdo')),solid(P('Svalbard',78.22,15.65,'Arctic/Longyearbyen'))];
const CITY=[['Anchorage',61.22,-149.9,'America/Anchorage'],['Auckland',-36.85,174.76,'Pacific/Auckland'],['Bangkok',13.76,100.5,'Asia/Bangkok'],['Beijing',39.9,116.4,'Asia/Shanghai'],['Berlin',52.52,13.4,'Europe/Berlin'],['Buenos Aires',-34.6,-58.38,'America/Argentina/Buenos_Aires'],['Cairo',30.04,31.24,'Africa/Cairo'],['Cape Town',-33.92,18.42,'Africa/Johannesburg'],['Chicago',41.88,-87.63,'America/Chicago'],['Dallas',32.78,-96.8,'America/Chicago'],['Delhi',28.61,77.21,'Asia/Kolkata'],['Denver',39.74,-104.99,'America/Denver'],['Dubai',25.2,55.27,'Asia/Dubai'],['Hong Kong',22.32,114.17,'Asia/Hong_Kong'],['Honolulu',21.31,-157.86,'Pacific/Honolulu'],['Istanbul',41.01,28.98,'Europe/Istanbul'],['Jakarta',-6.21,106.85,'Asia/Jakarta'],['Johannesburg',-26.2,28.05,'Africa/Johannesburg'],['Lagos',6.52,3.38,'Africa/Lagos'],['Lima',-12.05,-77.04,'America/Lima'],['London',51.51,-.13,'Europe/London'],['Luxor',25.69,32.64,'Africa/Cairo'],['Madrid',40.42,-3.7,'Europe/Madrid'],['Mexico City',19.43,-99.13,'America/Mexico_City'],['Miami',25.76,-80.19,'America/New_York'],['Moscow',55.76,37.62,'Europe/Moscow'],['Mumbai',19.08,72.88,'Asia/Kolkata'],['Nairobi',-1.29,36.82,'Africa/Nairobi'],['New York',40.71,-74.01,'America/New_York'],['Oslo',59.91,10.75,'Europe/Oslo'],['Paris',48.86,2.35,'Europe/Paris'],['Perth',-31.95,115.86,'Australia/Perth'],['Quito',-.18,-78.47,'America/Guayaquil'],['Reykjavik',64.15,-21.94,'Atlantic/Reykjavik'],['Rio de Janeiro',-22.91,-43.17,'America/Sao_Paulo'],['Rome',41.9,12.5,'Europe/Rome'],['Santiago',-33.45,-70.67,'America/Santiago'],['São Paulo',-23.55,-46.63,'America/Sao_Paulo'],['Seattle',47.61,-122.33,'America/Los_Angeles'],['Seoul',37.57,126.98,'Asia/Seoul'],['Singapore',1.35,103.82,'Asia/Singapore'],['Stockholm',59.33,18.07,'Europe/Stockholm'],['Toronto',43.65,-79.38,'America/Toronto'],['Tromsø',69.65,18.96,'Europe/Oslo'],['Ushuaia',-54.8,-68.3,'America/Argentina/Ushuaia'],['Vancouver',49.28,-123.12,'America/Vancouver']].map(c=>town(P(...c)));
const ALL=[...TOP,...CITY];
const latS=v=>`${Math.abs(v).toFixed(1)}° ${v>=0?'N':'S'}`,lonS=v=>`${Math.abs(v).toFixed(1)}° ${v>=0?'E':'W'}`;
const vecLL=(a,b)=>[Math.cos(a*D)*Math.cos(b*D),Math.cos(a*D)*Math.sin(b*D),Math.sin(a*D)];
function placeAt(lat,lon){const v=vecLL(lat,lon);let best=null,bd=9;for(const c of ALL){const d=Math.acos(clamp(dot(v,vecLL(c.lat,c.lon)),-1,1))*6371;if(!best||d<bd){best=c;bd=d}}
  if(bd<15)return best;
  return P(bd<260?'Near '+best.n:`${latS(lat)}, ${lonS(lon)}`,lat,lon,bd<260?best.tz:'')}

/* ---------- time zones ---------- */
const fmts={},tzc=new Map();
function tzOff(ms,p){if(!p.tz)return Math.round(p.lon/15)*36e5;
  const k=p.tz+Math.floor(ms/9e5);if(tzc.has(k))return tzc.get(k);
  let o;try{const f=fmts[p.tz]||(fmts[p.tz]=new Intl.DateTimeFormat('en-US',{timeZone:p.tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}));
    const g={};for(const x of f.formatToParts(ms))g[x.type]=+x.value;
    o=Math.round((Date.UTC(g.year,g.month-1,g.day,g.hour,g.minute,g.second)-ms)/6e4)*6e4}catch(e){o=Math.round(p.lon/15)*36e5}
  if(tzc.size>4000)tzc.clear();tzc.set(k,o);return o}

/* ---------- state ---------- */
const S={ev:null,home:null,sub:'sun',lens:'nat',pl:'Mars',pls:[...'Mercury Venus Mars Jupiter Saturn Uranus Neptune'.split(' ')],star:0,trail:0,find:null,zoomL:1,t:Date.now(),place:TOP[0],mode:'day',view:0,k:0,playing:false,speed:1,live:true,starsDay:false,lines:true,sight:false,face:'auto',split:.5,splitT:.5,yOff:0,acc:0,
  cam:{yaw:-118.24*D,to:null,pitch:[.37,1.5],zoom:[1,1]},
  fx:{bend:true,mirror:true,beam:true,size:true,phase:true,shade:true,wob:true}};
// how far each fix is switched on right now. These glide, so the sky slides from one version to the other
const FA={bend:1,mirror:1,beam:1,size:1,phase:1,shade:1,wob:1};
let dirty=true;const poke=()=>{dirty=true};
const T0=Date.UTC(1900,0,2),T1=Date.UTC(2100,11,30);
const off=(ms=S.t)=>S.mode==='year'?S.yOff:tzOff(ms,S.place);
const loc=(ms=S.t)=>new Date(ms+off(ms));
const day0=(ms=S.t)=>{const o=off(ms);return Math.floor((ms+o)/DAY)*DAY-o};
function fromLocal(y,m,d,min){const u=Date.UTC(y,m,d)+min*6e4;if(S.mode==='year')return u-S.yOff;let t=u-tzOff(u,S.place);return u-tzOff(t,S.place)}
const setT=t=>{S.t=clamp(t,T0,T1);poke()};

/* ---------- the real sky, from the astronomy library. The flat model has nothing of its own to predict with ---------- */
const eps=t=>A.e_tilt(t).tobl*D;
function sunRaw(ms){const T=A.MakeTime(new Date(ms)),th=A.SiderealTime(T)*15*D,e=eps(T);
  const s=A.SunPosition(T),lam=s.elon*D,r=len([s.vec.x,s.vec.y,s.vec.z]);
  return{ms,th,e,r,d:[Math.cos(lam),Math.sin(lam),0]}}
// ecliptic direction -> East, North, Up for the chosen place, as it really is
function enuR(v,q,p=S.place){const w=rotZ(ecl2eq(v,q.e),-(q.th+p.lon*D)),c=Math.cos(p.lat*D),s=Math.sin(p.lat*D);return[w[1],-s*w[0]+c*w[2],c*w[0]+s*w[2]]}
// the Moon, in Earth radii from Earth's center, then as seen from where you stand
const moonOf=q=>{if(!q.mo){const e=A.EclipticGeoMoon(A.MakeTime(new Date(q.ms)));q.mo=mul(vecLL(e.lat,e.lon),e.dist*23481.07)}return q.mo};
const eqj=()=>once('prec',Math.round(S.t/(20*DAY)),()=>{const T=A.MakeTime(new Date(S.t)),m=A.Rotation_EQJ_EQD(T).rot,e=A.e_tilt(T).tobl*D;return v=>eq2ecl([m[0][0]*v[0]+m[1][0]*v[1]+m[2][0]*v[2],m[0][1]*v[0]+m[1][1]*v[1]+m[2][1]*v[2],m[0][2]*v[0]+m[1][2]*v[1]+m[2][2]*v[2]],e)});
// -> x, y, z where z is north and x passes through Greenwich
const toBody=(v,q)=>rotZ(ecl2eq(v,q.e),-q.th);
/*FLAT*/
const moonAxes=()=>once('max',Math.round(S.t/36e5),()=>{const a=A.RotationAxis('Moon',A.MakeTime(new Date(S.t))),Z=[a.north.x,a.north.y,a.north.z],n=norm([-Z[1],Z[0],0]),m=cross(Z,n),w=a.spin*D,X=add(mul(n,Math.cos(w)),mul(m,Math.sin(w)));return[X,cross(Z,X),Z]});
const moonB=f=>{const J=eqj(),[X,Y,Z]=moonAxes().map(v=>f(J(v)));return new Float32Array([X[0],Y[0],Z[0],X[1],Y[1],Z[1],X[2],Y[2],Z[2]])};
const altOf=v=>Math.asin(clamp(v[2],-1,1))*R,azOf=v=>mod(Math.atan2(v[0],v[1])*R,360);
const aa=(az,al)=>[Math.cos(al*D)*Math.sin(az*D),Math.cos(al*D)*Math.cos(az*D),Math.sin(al*D)];
const refr=h=>h>-1?1.02/Math.tan((h+10.3/(h+5.11))*D)/60:Math.max(0,.63*(1-(-1-h)/3));
const lift=v=>{const h=altOf(v);return h>30?v:aa(azOf(v),h+FA.bend*refr(h))};
const memo={};function once(name,key,f){const m=memo[name];if(m&&m.key===key)return m.v;const v=f();memo[name]={key,v};return v}
const wi=()=>[FA.bend,FA.mirror,FA.beam].map(v=>v.toFixed(3)).join();// for anything remembered that depends on the fixes
const daySamples=()=>{const a=day0();return once('day',a+S.place.lon,()=>Array.from({length:145},(_,i)=>sunRaw(a+i*6e5)))};
const yearSamples=()=>{const y=loc().getUTCFullYear(),tod=mod(S.t+off(),DAY),a=Date.UTC(y,0,1)-off()+tod,n=(Date.UTC(y+1,0,1)-Date.UTC(y,0,1))/DAY;
  return once('year',a,()=>Array.from({length:n},(_,i)=>{const q=sunRaw(a+i*DAY),l=new Date(q.ms+off());q.m=l.getUTCMonth();q.dom=l.getUTCDate();return q}))};
const lunation=()=>{const m=memo.lun,t=S.t+S.acc*DAY;if(m&&t>=m.v[0]&&t<m.v[1])return m.v;let a=+A.SearchMoonPhase(0,new Date(t-31*DAY),40).date,b=a;while(b<=t){a=b;b=+A.SearchMoonPhase(0,new Date(a+20*DAY),20).date}memo.lun={v:[a,b]};return[a,b]};
const monthSamples=()=>{const[a,b]=lunation(),t0=S.t-Math.floor((S.t-a)/DAY)*DAY;return once('month',t0,()=>{const o=[];for(let t=t0;t<b;t+=DAY)o.push(sunRaw(t));return o})};
function daylight(q){const dc=Math.asin(ecl2eq(q.d,q.e)[2]),f=clamp(S.place.lat,-89.99,89.99)*D,c=(Math.sin(-.8333*D)-Math.sin(f)*Math.sin(dc))/(Math.cos(f)*Math.cos(dc));return c<=-1?24:c>=1?0:2*Math.acos(c)*R/15}
// when the Sun's upper edge crosses the horizon on this local day
function riseSet(){const a=day0();return once('rs',S.sub+S.pl+many()+a+wi()+S.place.lat+','+S.place.lon,()=>{const up=S.sub==='planets'&&!many()?.5667:.8333,bd=S.sub==='stars'?q=>enuR(q.d,q):many()?q=>enu(q.d,q):body,h=ms=>altOf(bd(sunRaw(ms)))+up,s=daySamples(),o=[];let p=altOf(bd(s[0]))+up;const start=p>0;
  for(let i=1;i<s.length;i++){const c=altOf(bd(s[i]))+up;if(p>0!==c>0){let x=s[i-1].ms,y=s[i].ms;for(let k=0;k<14;k++){const m=(x+y)/2;if(h(m)>0===p>0)x=m;else y=m}o.push({ms:(x+y)/2,rise:c>0})}p=c}
  return{list:o,start}})}

/* ---------- color of the sky, by Sun height ---------- */
const hx=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
const SKY=[[-18,'#050811','#0a1020','#0a1020'],[-12,'#081026','#141f45','#26305c'],[-7,'#0e1c4a','#363c78','#a4557a'],[-3.5,'#1b3270','#66609c','#f07f5a'],[0,'#2a4d94','#a48db4','#ffb062'],[5,'#2d66b8','#b5bfdd','#ffd79c'],[14,'#2772cf','#a5cbf0','#d5e4f0'],[40,'#1a69d6','#93c5f4','#b2d6f8']].map(r=>[r[0],hx(r[1]),hx(r[2]),hx(r[3])]);
function skyAt(a){let i=0;while(i<SKY.length-2&&a>SKY[i+1][0])i++;const p=SKY[i],q=SKY[i+1],t=clamp((a-p[0])/(q[0]-p[0]),0,1);return[1,2,3].map(j=>p[j].map((v,k)=>lerp(v,q[j][k],t)))}
const css=c=>`rgb(${c.map(v=>Math.round(clamp(v,0,1)*255)).join()})`,mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));

/* ---------- WebGL ---------- */
const NS=STAR_DATA.length/4,starBuf=new Float32Array(NS*7),starEq=[];
for(let i=0;i<NS;i++){const v=vecLL(STAR_DATA[i*4+1],STAR_DATA[i*4]),m=STAR_DATA[i*4+2],b=STAR_DATA[i*4+3];starEq.push(v);
  const c=b<0?[.72,.82,1]:b<.4?mix([.76,.85,1],[1,1,1],b/.4):b<.9?mix([1,1,1],[1,.92,.78],(b-.4)/.5):mix([1,.92,.78],[1,.74,.52],clamp((b-.9)/.8,0,1));starBuf.set([...v,m,...c],i*7)}
{const o=Array.from({length:NS},(_,i)=>i).sort((a,b)=>starBuf[a*7+3]-starBuf[b*7+3]),b=starBuf.slice();o.forEach((k,i)=>starBuf.set(b.subarray(k*7,k*7+7),i*7))}
const VQ=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
const VS=`#version 300 es
in vec3 d;in float m;in vec3 c;uniform mat3 M,N;uniform vec4 ob;uniform vec3 hm,hr;uniform vec3 fx,pos,sb,sl;uniform vec3 F,G,U;uniform vec2 res,cen;uniform float foc,px,mode,vis,sz,HD,beam;out vec4 col;
vec3 dome(vec3 b){float r=acos(clamp(b.z,-1.,1.))/3.14159265;return vec3(b.xy/max(length(b.xy),1e-6)*r,HD*sqrt(max(0.,1.-r*r)));}
vec3 shown(){vec3 v=M*d;if(fx.z<.5)return v;vec3 p=dome(N*d)-vec3(ob.xy,0.),a=normalize(vec3(p.y*ob.z-p.x*ob.w,-p.x*ob.z-p.y*ob.w,p.z));
 float h1=asin(clamp(v.z,-1.,1.)),h0=asin(a.z),a0=atan(a.x,a.y),da=atan(v.x,v.y)-a0;da-=6.2831853*floor(da/6.2831853+.5);float az=a0+da*fx.y,h=mix(h0,h1,fx.x);return vec3(cos(h)*sin(az),cos(h)*cos(az),sin(h));}
void main(){if(mode>2.5){vec3 b=N*d,w=dome(b),r=w-pos;float z=dot(r,F),dy=mix(smoothstep(-.02,.02,.5-length(w.xy-sl.xy)),smoothstep(-.1,.14,dot(b,sb)),beam),s=pow(10.,-.4*(m-1.));vec2 q=cen+vec2(dot(r,G),dot(r,U))/max(z,.001)*foc;
  gl_Position=z<.02||distance(q,hm.xy)<hm.z||distance(q,hr.xy)<hr.z?vec4(2.,2.,2.,1.):vec4(q/res*2.-1.,0,1);gl_PointSize=px*clamp(3.*pow(s,.26)+.7,1.3,8.);col=vec4(c,vis*(1.-.93*dy)*clamp(1.05*pow(s,.42)+.05,0.,1.));return;}
vec3 v=shown();float z=dot(v,F),k=mode>.5&&mode<1.5?2./(1.+max(z,-.9)):1./max(z,.001);
vec2 q=cen+vec2(dot(v,G),dot(v,U))*k*foc;bool off=mode>.5?((mode<1.5?z<-.75:z<.05)||v.z<0.):z<.05;
gl_Position=off?vec4(2.,2.,2.,1.):vec4(q/res*2.-1.,0,1);float b=pow(10.,-.4*(m-1.));
gl_PointSize=px*max(1.6,clamp(3.4*pow(b,.24)+1.,2.,8.5)*(sz>0.?sz:1.));float e=mode>.5?smoothstep(0.,.18,v.z):1.;
col=vec4(c,vis*e*clamp(.95*pow(b,.4)+.06,0.,1.));}`;
const FS=`#version 300 es
precision mediump float;in vec4 col;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.15,r);a*=a;o=vec4(col.rgb*a*col.a,a*col.a);}`;
const HASH=`float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}`;
const FBG=`#version 300 es
precision highp float;uniform vec2 res;out vec4 o;${HASH}
void main(){vec2 u=gl_FragCoord.xy/res;float g=exp(-3.*dot(u-vec2(.25,.8),u-vec2(.25,.8)));o=vec4(mix(vec3(.016,.021,.045),vec3(.045,.06,.13),g)+(hash(gl_FragCoord.xy)-.5)/255.,1);}`;
const FK=`#version 300 es
precision highp float;uniform vec2 res,cen;uniform float foc,dayF,ice,rect;uniform vec3 F,G,U,sun,zen,ha,hs;uniform vec4 own;uniform float tot;uniform sampler2D gnd;out vec4 o;${HASH}
vec3 sky(vec3 d){float z=max(d.z,0.),t=pow(1.-z,2.7);vec2 a=normalize(d.xy+1e-5),b=normalize(sun.xy+1e-5);float q=.5+.5*dot(a,b);
 vec3 h=mix(ha,hs,pow(q,3.5));vec3 c=mix(zen,h,t);float s=max(dot(d,sun),0.);
 c+=(vec3(1.,.95,.84)*(pow(s,420.)*.5+pow(s,36.)*.2)+hs*pow(s,6.)*.1)*dayF;return c;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){vec2 p=(gl_FragCoord.xy-cen)/foc;float r=dot(p,p),k=4./(4.+r);vec3 d=rect>.5?normalize(F+G*p.x+U*p.y):F*(4.-r)/(4.+r)+(G*p.x+U*p.y)*k;vec3 c=sky(vec3(d.xy,abs(d.z)));
 float w=1.3/foc,g=smoothstep(w,-w,d.z);
 if(g>0.){float dep=clamp(-d.z,0.,1.);vec2 dir=normalize(d.xy+1e-6);vec3 far=c*.86,near=sky(normalize(vec3(d.xy,.9)))*vec3(.30,.42,.55);
  vec2 q=dir*pow(1./(dep+.012),.8);float ox=dot(dir,normalize(sun.xy+1e-5));
  float rip=vn(q*vec2(2.6,2.6))*.55+vn(q*6.5+7.)*.45;
  vec3 sea=mix(near,far,exp(-dep*7.));sea*=.92+.16*rip;
  float da=acos(clamp(ox,-1.,1.)),hgt=max(sun.z,0.);
  float gl=exp(-pow(da/(.05+.16*dep+.1*hgt),2.))*exp(-pow((dep-hgt*.5)/(.28+.6*hgt),2.))*smoothstep(.42,.85,rip+.12)*dayF;sea+=hs*gl*.85;
  vec3 lite=mix(vec3(.05,.065,.12),mix(hs*1.02,vec3(1.03),smoothstep(0.,.4,sun.z)),dayF*(.42+.58*smoothstep(-.03,.35,sun.z)));
  vec3 snow=vec3(.9,.94,1.)*lite*mix(1.,.8,smoothstep(0.,.8,dep));sea=mix(sea,mix(snow,far,exp(-dep*22.)*.7),ice);
  vec4 L=texture(gnd,vec2(atan(d.x,d.y)/6.2831853+.5/72.,.5));float n1=vn(q*1.3+3.),n2=vn(q*4.2+11.),n3=vn(q*13.);
  float W=1.-L.a,shore=.15*smoothstep(.12,.9,W)*(.92+.16*n1);
  float landA=smoothstep(shore-.006,shore+.006,dep),landB=1.-smoothstep(.03*L.a,.03*L.a+.004,dep);
  float land=mix(landB*step(.05,L.a),max(landA,step(shore,.004)),own.a);vec3 lc=mix(L.rgb,own.rgb,smoothstep(.02,.3,dep));
  vec3 lcol=lc*(.66+.36*n1+.2*n2+.12*n3);float bt=exp(-pow((dep-shore)/(.006+.1*shore),2.))*own.a*smoothstep(.01,.05,shore)*(1.-ice);lcol=mix(lcol,vec3(.9,.8,.62),bt);
  lcol*=lite;lcol=mix(lcol,far,exp(-dep*16.)*.6);
  c=mix(c,mix(sea,lcol,land),g);}
 o=vec4(c+(hash(gl_FragCoord.xy)-.5)/200.,1);}`;
const FMK=`#version 300 es
precision highp float;uniform vec2 res,mc;uniform float mr,dayF;uniform vec3 Rt,Ut,Dr,sun,hz;uniform mat3 B;uniform sampler2D moon;uniform vec2 cen;uniform float foc,rect;uniform vec3 F,G,U;out vec4 o;
uniform vec3 shA,shO,shR;
vec3 shadowed(vec3 c,vec3 tx,vec3 n){vec3 v=shO+n*.2725;v-=shA*dot(v,shA);float d=length(v);if(d>shR.y)return c;float pen=clamp((shR.y-d)/(shR.y-shR.x),0.,1.),um=smoothstep(shR.x+.02,shR.x-.02,d);
 vec3 cu=tx*mix(vec3(.30,.075,.03),vec3(1.02,.40,.19),smoothstep(shR.x*.25,shR.x,d))*mix(.16,.82,shR.z);cu+=tx*vec3(.10,.16,.2)*exp(-pow((d-shR.x)/.05,2.))*shR.z;
 return mix(c*(1.-.62*pen*pen),cu,um);}
void main(){vec2 p=(gl_FragCoord.xy-mc)/mr;float r=length(p),px=1.2/mr;
 float gw=exp(-max(0.,r-1.)*1.7)*.2*(1.-dayF);float cov=smoothstep(1.+px,1.-px,r);if(r>7.)discard;
 vec3 n=Rt*p.x+Ut*p.y-Dr*sqrt(max(0.,1.-r*r));float l=dot(normalize(n),sun),ph=.5-.5*dot(sun,Dr);
 vec3 e=B*n;vec3 tx=pow(textureLod(moon,vec2(atan(e.y,e.x)/6.2831853+.5,.5-asin(clamp(e.z,-1.,1.))/3.14159265),mr<60.?1.8:0.).rgb,vec3(.85))*1.3;
 float lit=smoothstep(-.01,.09,l)*(.72+.28*max(l,0.));vec3 c=tx*hz*lit*(1.-.12*dayF)+tx*.022*(1.-dayF);float a=mix(1.,lit*.92,dayF);c=shadowed(c,tx*hz,normalize(n));
 vec2 sp=(gl_FragCoord.xy-cen)/foc;float sr=dot(sp,sp),dz=rect>.5?normalize(F+G*sp.x+U*sp.y).z:(F.z*(4.-sr)+(G.z*sp.x+U.z*sp.y)*4.)/(4.+sr);cov*=smoothstep(-1.2/foc,1.2/foc,dz);gw*=step(0.,dz);
 float gg=gw*clamp(dot(sun,-Dr)*.5+.5,0.,1.)*(1.-.85*shR.z);
 o=vec4(c*cov+vec3(.8,.85,1.)*gg*(1.-cov),a*cov+gg*.3*(1.-cov));}`;
function GL(cv){const g=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});if(!g)return null;
  const prog=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}
    g.bindAttribLocation(p,0,'p');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));
    const u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i);u[a.name]=[g.getUniformLocation(p,a.name),a.type]}
    return{p,set(o){g.useProgram(p);for(const k in o){const x=u[k];if(!x)continue;const v=o[k];if(x[1]===g.FLOAT)g.uniform1f(x[0],v);else if(x[1]===g.FLOAT_VEC2)g.uniform2fv(x[0],v);else if(x[1]===g.FLOAT_VEC3)g.uniform3fv(x[0],v);else if(x[1]===g.FLOAT_VEC4)g.uniform4fv(x[0],v);else if(x[1]===g.FLOAT_MAT3)g.uniformMatrix3fv(x[0],false,v);else g.uniform1i(x[0],v)}}}};
  const qv=g.createVertexArray();g.bindVertexArray(qv);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  const sp=prog(VS,FS),sv=g.createVertexArray();g.bindVertexArray(sv);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,starBuf,g.STATIC_DRAW);
  for(const[n,s,o]of[['d',3,0],['m',1,12],['c',3,16]]){const l=g.getAttribLocation(sp.p,n);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,s,g.FLOAT,false,28,o)}
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  return{g,prog,quad(p,u){p.set(u);g.bindVertexArray(qv);g.drawArrays(g.TRIANGLES,0,3)},stars(u,n=NS){g.blendFunc(g.ONE,g.ONE);sp.set({sz:0,...u});g.bindVertexArray(sv);g.drawArrays(g.POINTS,0,Math.min(n,NS));g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA)},
    tex(i,src){const t=g.createTexture();const put=im=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_ALIGNMENT,1);
      if(im)g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);else g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(i?[0,0,0,255]:[24,60,110,255]));
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,im?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);if(im)g.generateMipmap(g.TEXTURE_2D);
      const ex=g.getExtension('EXT_texture_filter_anisotropic');if(ex)g.texParameterf(g.TEXTURE_2D,ex.TEXTURE_MAX_ANISOTROPY_EXT,8)};
      put(null);const im=new Image();im.onload=()=>{put(im);poke()};im.src=src},
    data(i,w,h,px){this.d=this.d||g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,this.d);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,px);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT);for(const k of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR)}}}
let sGL,kGL,pFl,pK,pMk,pBK;
function initGL(){sGL=GL($('#gS'));kGL=GL($('#gK'));if(!sGL||!kGL)throw Error('no webgl2');pFl=sGL.prog(VQ,FFL);pK=kGL.prog(VQ,FK);sGL.tex(0,TEX.day);sGL.tex(1,TEX.night);sGL.tex(2,TEX.sea);sGL.tex(3,TEX.moon);pBK=kGL.prog(VQ,FBG);pMk=kGL.prog(VQ,FMK);kGL.tex(0,TEX.moon);kGL.data(1,1,1,new Uint8Array([0,0,0,0]));pixels(TEX.sea,SW,SH,1,o=>{seaPx=o});pixels(TEX.day,DW,DH,4,o=>{dayPx=o})}

/* ---------- canvases ---------- */
const oS=$('#oS'),oK=$('#oK'),xS=oS.getContext('2d'),xK=oK.getContext('2d');let dpr=1;
function fit(){dpr=Math.min(2.5,window.devicePixelRatio||1);for(const[o,g]of[[oS,'#gS'],[oK,'#gK']]){const r=o.parentNode.getBoundingClientRect(),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);
  if(o.width!==w||o.height!==h){for(const c of[o,$(g)]){c.width=w;c.height=h}o.w=r.width;o.h=r.height}}}
const FONT='-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,sans-serif';
function text(x,s,px,py,{c='#fff',z=13,w=500,al='left',sh=true}={}){x.font=`${w} ${z}px ${FONT}`;x.textAlign=al;x.textBaseline='middle';if(sh){x.shadowColor='rgba(2,6,20,.7)';x.shadowBlur=5*dpr}x.fillStyle=c;x.fillText(s,px,py);x.shadowBlur=0}
function stroke(x,pts,c,w,dash){x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.setLineDash(dash||[]);x.beginPath();let pen=false;for(const p of pts){if(!p){pen=false;continue}pen?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]);pen=true}x.stroke();x.setLineDash([])}
const disc=(x,p,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(p[0],p[1],r,0,TAU);x.fill()};
let cur;
