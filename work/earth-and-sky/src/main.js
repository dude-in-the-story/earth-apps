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
const S={ev:null,home:null,ek:0,ekT:0,sub:'sun',mk:0,mkT:0,lens:'nat',pl:'Mars',pls:[...'Mercury Venus Mars Jupiter Saturn Uranus Neptune'.split(' ')],gm:1,star:0,trail:2,find:null,ms:null,w:null,was:null,wa:null,mu:0,mrate:1,look:'auto',myaw:0,mpit:0,mzoom:1,chase:true,jump:null,zoomL:1,Z:1,t:Date.now(),place:TOP[0],mode:'day',view:1,k:1,playing:false,speed:1,live:true,geo:false,starsDay:false,noTilt:false,round:false,face:'auto',split:.5,splitT:.5,yOff:0,acc:0,
  cam:[{yaw:-2.2,pitch:.5,zoom:1},{yaw:2.2,pitch:.3,zoom:1},{yaw:2.1,pitch:.36,zoom:1},{yaw:2,pitch:.3,zoom:1},{yaw:-1.9,pitch:.95,zoom:1},{yaw:0,pitch:.5,zoom:1}],gyaw:0};
let dirty=true;const poke=()=>{dirty=true};
const T0=Date.UTC(1900,0,2),T1=Date.UTC(2100,11,30);
const off=(ms=S.t)=>S.mode==='year'?S.yOff:tzOff(ms,S.place);
const loc=(ms=S.t)=>new Date(ms+off(ms));
const day0=(ms=S.t)=>{const o=off(ms);return Math.floor((ms+o)/DAY)*DAY-o};
function fromLocal(y,m,d,min){const u=Date.UTC(y,m,d)+min*6e4;if(S.mode==='year')return u-S.yOff;let t=u-tzOff(u,S.place);return u-tzOff(t,S.place)}
const setT=t=>{S.t=clamp(t,T0,T1);poke()};

/* ---------- the real sky: one source for both views ---------- */
const eps=t=>S.noTilt?0:A.e_tilt(t).tobl*D;
function sunRaw(ms){const T=A.MakeTime(new Date(ms)),th=A.SiderealTime(T)*15*D,e=eps(T);
  let lam,r;if(S.round){const c=(ms-946728e6)/DAY/36525;lam=mod(280.46646+36000.76983*c-.0057,360)*D;r=1}
  else{const s=A.SunPosition(T);lam=s.elon*D;r=len([s.vec.x,s.vec.y,s.vec.z])}
  return{ms,th,e,r,d:[Math.cos(lam),Math.sin(lam),0]}}
// ecliptic direction -> East, North, Up for the chosen place
function enu(v,q,p=S.place){const w=rotZ(ecl2eq(v,q.e),-(q.th+p.lon*D)),c=Math.cos(p.lat*D),s=Math.sin(p.lat*D);return[w[1],-s*w[0]+c*w[2],c*w[0]+s*w[2]]}
function up(q,p=S.place){return eq2ecl(rotZ(vecLL(p.lat,p.lon),q.th),q.e)}
// the Moon, in Earth radii from Earth's center, then as seen from where you stand
const moonOf=q=>{if(!q.mo){const e=A.EclipticGeoMoon(A.MakeTime(new Date(q.ms)));q.mo=mul(vecLL(e.lat,e.lon),e.dist*23481.07)}return q.mo};
function body(q,p=S.place){if(S.sub==='sun')return enu(q.d,q,p);if(S.sub==='planets')return enu(norm(plOf(q,S.pl)),q,p);if(S.sub==='stars')return enu(starAt('Polaris'),q,p);const v=enu(moonOf(q),q,p);v[2]-=1;return norm(v)}
const moonAxes=()=>once('max',Math.round(S.t/36e5),()=>{const a=A.RotationAxis('Moon',A.MakeTime(new Date(S.t))),Z=[a.north.x,a.north.y,a.north.z],n=norm([-Z[1],Z[0],0]),m=cross(Z,n),w=a.spin*D,X=add(mul(n,Math.cos(w)),mul(m,Math.sin(w)));return[X,cross(Z,X),Z]});
const moonB=f=>{const J=eqj(),[X,Y,Z]=moonAxes().map(v=>f(J(v)));return new Float32Array([X[0],Y[0],Z[0],X[1],Y[1],Z[1],X[2],Y[2],Z[2]])};
const altOf=v=>Math.asin(clamp(v[2],-1,1))*R,azOf=v=>mod(Math.atan2(v[0],v[1])*R,360);
const aa=(az,al)=>[Math.cos(al*D)*Math.sin(az*D),Math.cos(al*D)*Math.cos(az*D),Math.sin(al*D)];
const refr=h=>h>-1?1.02/Math.tan((h+10.3/(h+5.11))*D)/60:Math.max(0,.63*(1-(-1-h)/3));
const lift=v=>{const h=altOf(v);return h>30?v:aa(azOf(v),h+refr(h))};
const memo={};function once(name,key,f){const m=memo[name];if(m&&m.key===key)return m.v;const v=f();memo[name]={key,v};return v}
const wi=()=>`${+S.noTilt}${+S.round}`;
const daySamples=()=>{const a=day0();return once('day',a+wi(),()=>Array.from({length:145},(_,i)=>sunRaw(a+i*6e5)))};
const yearSamples=()=>{const y=loc().getUTCFullYear(),tod=mod(S.t+off(),DAY),a=Date.UTC(y,0,1)-off()+tod,n=(Date.UTC(y+1,0,1)-Date.UTC(y,0,1))/DAY;
  return once('year',a+wi(),()=>Array.from({length:n},(_,i)=>{const q=sunRaw(a+i*DAY),l=new Date(q.ms+off());q.m=l.getUTCMonth();q.dom=l.getUTCDate();return q}))};
const lunation=()=>{const m=memo.lun,t=S.t+S.acc*DAY;if(m&&t>=m.v[0]&&t<m.v[1])return m.v;let a=+A.SearchMoonPhase(0,new Date(t-31*DAY),40).date,b=a;while(b<=t){a=b;b=+A.SearchMoonPhase(0,new Date(a+20*DAY),20).date}memo.lun={v:[a,b]};return[a,b]};
const monthSamples=()=>{const[a,b]=lunation(),t0=S.t-Math.floor((S.t-a)/DAY)*DAY;return once('month',t0+wi(),()=>{const o=[];for(let t=t0;t<b;t+=DAY)o.push(sunRaw(t));return o})};
const orbit=()=>{const y=loc().getUTCFullYear();return once('orb',y+wi(),()=>{const a=Date.UTC(y,0,1),s=A.Seasons(y),L=['mar_equinox','jun_solstice','sep_equinox','dec_solstice'].map(k=>{const ms=+s[k].date,q=sunRaw(ms),d=new Date(ms+off());return{e:mul(q.d,-q.r),ms,t:MON[d.getUTCMonth()].slice(0,3)+' '+d.getUTCDate()}});
  return{pts:Array.from({length:184},(_,i)=>{const q=sunRaw(a+i*2*DAY);return mul(q.d,-q.r)}),marks:L}})};
function daylight(q){const dc=Math.asin(ecl2eq(q.d,q.e)[2]),f=clamp(S.place.lat,-89.99,89.99)*D,c=(Math.sin(-.8333*D)-Math.sin(f)*Math.sin(dc))/(Math.cos(f)*Math.cos(dc));return c<=-1?24:c>=1?0:2*Math.acos(c)*R/15}
// when the Sun's upper edge crosses the horizon on this local day
function riseSet(){const a=day0();return once('rs',S.sub+S.pl+many()+a+wi()+S.place.lat+','+S.place.lon,()=>{const up=S.sub==='planets'&&!many()?.5667:.8333,bd=S.sub==='stars'||many()?q=>enu(q.d,q):body,h=ms=>altOf(bd(sunRaw(ms)))+up,s=daySamples(),o=[];let p=altOf(bd(s[0]))+up;const start=p>0;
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
in vec3 d;in float m;in vec3 c;uniform mat3 M;uniform vec3 F,G,U;uniform vec2 res,cen;uniform float foc,px,mode,vis,sz;out vec4 col;
void main(){vec3 v=M*d;float z=dot(v,F),k=mode>.5&&mode<1.5?2./(1.+max(z,-.9)):1./max(z,.001);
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
const FE=`#version 300 es
precision highp float;uniform vec2 res,cen;uniform float foc,RE,RS;uniform vec3 pos,F,G,U,E,S,sd;uniform mat3 B;uniform sampler2D day,night,sea,moon;uniform float only,RM;uniform vec3 M,ms;uniform mat3 MB;uniform vec3 eM,eA;uniform float eD;out vec4 o;
uniform vec3 shA,shO,shR;
vec3 shadowed(vec3 c,vec3 tx,vec3 n){vec3 v=shO+n*.2725;v-=shA*dot(v,shA);float d=length(v);if(d>shR.y)return c;float pen=clamp((shR.y-d)/(shR.y-shR.x),0.,1.),um=smoothstep(shR.x+.02,shR.x-.02,d);
 vec3 cu=tx*mix(vec3(.30,.075,.03),vec3(1.02,.40,.19),smoothstep(shR.x*.25,shR.x,d))*mix(.16,.82,shR.z);cu+=tx*vec3(.10,.16,.2)*exp(-pow((d-shR.x)/.05,2.))*shR.z;
 return mix(c*(1.-.62*pen*pen),cu,um);}

void sun(vec3 d,inout vec4 c){vec3 v=S-pos;float D=length(v);if(D<1e-4)return;float a=acos(clamp(dot(d,v/D),-1.,1.)),r=asin(min(.99,RS/D)),x=a/r;
 float disc=smoothstep(1.+1.2/(foc*r),1.-1.2/(foc*r),x);vec3 body=mix(vec3(1.,.72,.3),vec3(1.,.97,.86),pow(max(0.,1.-x*x),.45));
 float g=.55*exp(-1.5*max(0.,x-1.))+.16*exp(-.42*max(0.,x-1.));vec3 gl=mix(vec3(1.,.55,.2),vec3(1.,.82,.5),exp(-max(0.,x-1.)))*g;
 vec3 rgb=mix(gl,body,disc);float al=mix(clamp(g,0.,1.)*.6,1.,disc);c=vec4(rgb+c.rgb*(1.-al),al+c.a*(1.-al));}
void earth(vec3 d,inout vec4 c){vec3 oc=pos-E;float b=dot(oc,d),t=-b;if(t<0.)return;vec3 q=oc+d*t;float h=length(q),px=t/foc;
 vec3 nq=q/h;float lit=smoothstep(-.35,.5,dot(nq,sd));float out1=(h-RE)/RE;
 if(out1>0.){float g=exp(-out1*30.)*.75+exp(-out1*9.)*.16;g*=lit;c=vec4(vec3(.36,.62,1.)*g+c.rgb*(1.-g*.6),c.a+g*(1.-c.a));}
 float cov=smoothstep(RE+px*.8,RE-px*.8,h);if(cov<=0.)return;
 float s=sqrt(max(0.,RE*RE-h*h));vec3 n=normalize(oc+d*(t-s)),e=B*n;
 float u=atan(e.y,e.x)/6.2831853+.5,v=.5-asin(clamp(e.z,-1.,1.))/3.14159265;
 float u2=fract(u+.5);vec2 dx=vec2(abs(dFdx(u))<abs(dFdx(u2))?dFdx(u):dFdx(u2),dFdx(v)),dy=vec2(abs(dFdy(u))<abs(dFdy(u2))?dFdy(u):dFdy(u2),dFdy(v));
 vec2 uv=vec2(u,v);vec3 tx=textureGrad(day,uv,dx,dy).rgb;float nt=textureGrad(night,uv,dx,dy).r,wt=textureGrad(sea,uv,dx,dy).r;
 float l=dot(n,sd),dl=smoothstep(-.1,.14,l);tx=pow(tx,vec3(.74));tx=mix(tx,tx*vec3(.62,.98,1.16)+vec3(.0,.035,.075),wt);
 vec3 col=tx*(.2+1.12*pow(max(l,0.),.62))*dl+tx*vec3(.05,.07,.13);
 col*=mix(vec3(1.),vec3(1.22,.86,.66),exp(-pow((l-.05)/.09,2.)));
 col+=vec3(1.,.72,.38)*pow(nt,1.4)*1.5*(1.-smoothstep(-.16,.02,l));
 vec3 rf=reflect(d,n);col+=vec3(1.,.9,.72)*pow(max(dot(rf,sd),0.),26.)*wt*.42*dl;
 vec3 sw=n-eM;float sl=dot(sw,eA);if(eD>0.&&sl>0.){float sd2=length(sw-eA*sl),ru=.2725-sl*108.93/eD,rp=.2725+sl*109.47/eD,kk=clamp((rp-sd2)/(rp-min(ru,0.)),0.,1.);kk=smoothstep(0.,1.,kk);col*=1.-.72*kk;col*=1.-.85*smoothstep(max(abs(ru),.014)+.006,max(abs(ru),.014)-.002,sd2);}
 float fr=pow(1.-max(dot(n,-d),0.),3.2);col+=vec3(.3,.56,1.)*fr*.6*smoothstep(-.15,.4,l);
 c=vec4(col*cov+c.rgb*(1.-cov),cov+c.a*(1.-cov));}
void luna(vec3 d,inout vec4 c){vec3 oc=pos-M;float t=-dot(oc,d);if(t<0.)return;vec3 q=oc+d*t;float h=length(q),px=t/foc,cov=smoothstep(RM+px*.8,RM-px*.8,h);
 float g=exp(-max(0.,h/RM-1.)*2.2)*.12;c=vec4(vec3(.95,.92,.8)*g,g*.5);if(cov<=0.)return;vec3 n=normalize(oc+d*(t-sqrt(max(0.,RM*RM-h*h)))),e=MB*n;
 vec3 tx=textureLod(moon,vec2(atan(e.y,e.x)/6.2831853+.5,.5-asin(clamp(e.z,-1.,1.))/3.14159265),1.5).rgb;float l=dot(n,ms);tx=pow(tx,vec3(.8))*1.25;c=mix(c,vec4(shadowed(tx*(smoothstep(-.02,.1,l)*(.55+.55*max(l,0.))+.035),tx,n),1.),cov);}
void main(){vec2 p=(gl_FragCoord.xy-cen)/foc;vec3 d=normalize(F+G*p.x+U*p.y);vec4 c=vec4(0);
 if(only<.5)sun(d,c);else if(only<1.5)earth(d,c);else luna(d,c);o=c;}`;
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
let sGL,kGL,pBG,pE,pK,pMk,pBK,pPs;
function initGL(){sGL=GL($('#gS'));kGL=GL($('#gK'));if(!sGL||!kGL)throw Error('no webgl2');pBG=sGL.prog(VQ,FBG);pE=sGL.prog(VQ,FE);pK=kGL.prog(VQ,FK);sGL.tex(0,TEX.day);sGL.tex(1,TEX.night);sGL.tex(2,TEX.sea);sGL.tex(3,TEX.moon);sGL.tex(4,TEX.cloud);pPs=sGL.prog(VQ,FP);pBK=kGL.prog(VQ,FBG);pMk=kGL.prog(VQ,FMK);kGL.tex(0,TEX.moon);kGL.data(1,1,1,new Uint8Array([0,0,0,0]));pixels(TEX.sea,SW,SH,1,o=>{seaPx=o});pixels(TEX.day,DW,DH,4,o=>{dayPx=o})}

/* ---------- canvases ---------- */
const oS=$('#oS'),oK=$('#oK'),xS=oS.getContext('2d'),xK=oK.getContext('2d');let dpr=1;
function fit(){dpr=Math.min(2.5,window.devicePixelRatio||1);for(const[o,g]of[[oS,'#gS'],[oK,'#gK']]){const r=o.parentNode.getBoundingClientRect(),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);
  if(o.width!==w||o.height!==h){for(const c of[o,$(g)]){c.width=w;c.height=h}o.w=r.width;o.h=r.height}}}
const FONT='-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,sans-serif';
function text(x,s,px,py,{c='#fff',z=13,w=500,al='left',sh=true}={}){x.font=`${w} ${z}px ${FONT}`;x.textAlign=al;x.textBaseline='middle';if(sh){x.shadowColor='rgba(2,6,20,.7)';x.shadowBlur=5*dpr}x.fillStyle=c;x.fillText(s,px,py);x.shadowBlur=0}
function stroke(x,pts,c,w,dash){x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.setLineDash(dash||[]);x.beginPath();let pen=false;for(const p of pts){if(!p){pen=false;continue}pen?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]);pen=true}x.stroke();x.setLineDash([])}
const disc=(x,p,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(p[0],p[1],r,0,TAU);x.fill()};

/* ---------- space view ---------- */
let RE=.13,RS=.13,cur;
const eqj=()=>once('prec',Math.round(S.t/(20*DAY)),()=>{const T=A.MakeTime(new Date(S.t)),m=A.Rotation_EQJ_EQD(T).rot,e=A.e_tilt(T).tobl*D;return v=>eq2ecl([m[0][0]*v[0]+m[1][0]*v[1]+m[2][0]*v[2],m[0][1]*v[0]+m[1][1]*v[1]+m[2][1]*v[2],m[0][2]*v[0]+m[1][2]*v[1]+m[2][2]*v[2]],e)});
const toBody=(v,q)=>rotZ(ecl2eq(v,q.e),-q.th);
function camera(W,H){const k0=ss(0,1,S.k);RE=.13*lerp(S.Z**.35,1,k0);RS=.13*lerp(Math.sqrt(S.Z),1,k0);const q=cur,E=mul(q.d,-q.r),geo=S.geo,k=ss(0,1,S.k),ea=Math.atan2(E[1],E[0]),a=S.cam[0],mk=ss(0,1,S.mk),ek=ss(0,1,S.ek),b1=S.cam[1],b2=S.cam[2],b3=S.cam[3],b={yaw:lerp(lerp(b1.yaw,b2.yaw,mk),b3.yaw,ek),pitch:lerp(lerp(b1.pitch,b2.pitch,mk),b3.pitch,ek)},bd=Math.exp(lerp(Math.log((H<340?.6:.54)/b1.zoom),lerp(Math.log(1.3/b2.zoom),Math.log((H<340?1.02:.98)/b3.zoom),ek),mk));
  const Fp=geo?p=>toBody(sub(p,E),q):p=>p,Fv=geo?v=>toBody(v,q):v=>v,Ef=geo?[0,0,0]:E;
  const y1=geo?S.gyaw:b.yaw+ea,y0=geo?S.gyaw:a.yaw,yaw=y0+w180((y1-y0)*R)*D*k,fam=S.sub==='planets'&&!S.ms?(1-S.gm)*2:0,pit=lerp(Math.min(1.5,a.pitch+fam*.45),b.pitch,k),dist=Math.exp(lerp(Math.log((3.05-fam*.72)*S.Z/a.zoom),Math.log(bd),k)),mo=moonOf(q),Rm=lerp(.25,.43,k),ma=dot(mo,q.d),perp=sub(mo,mul(q.d,ma)),ew=ek*ss(5,2.6,len(perp)),Mr=add(mul(norm(mo),Rm*len(mo)/60.27*(1-ew)),mul(add(mul(q.d,Math.sign(ma)*Rm),mul(perp,RE)),ew)),tg=add(mul(Ef,k),mul(Fv(Mr),.42*ek*k));
  const pos=add(tg,mul([Math.cos(pit)*Math.cos(yaw),Math.cos(pit)*Math.sin(yaw),Math.sin(pit)],dist)),F=norm(sub(tg,pos)),G=norm(cross(F,[0,0,1])),U=cross(G,F),foc=Math.min(H*1.34,W*.97),cx=W/2,cy=H*(H<340?.5:.48);
  const pj=P=>{const r=sub(P,pos),z=dot(r,F);return z<.004?null:[cx+foc*dot(r,G)/z,cy-foc*dot(r,U)/z,z]};
  const hid=P=>{const d=sub(P,pos),l=len(d),u=mul(d,1/l),oc=sub(pos,Ef),b=dot(oc,u),c=dot(oc,oc)-RE*RE,s=b*b-c;if(s<0)return false;const t=-b-Math.sqrt(s);return t>0&&t<l-RE*.015};
  return{mk,ew,Rm,perp,RM:lerp(lerp(.03,.042,k),RMOON*RE,ew),M:add(Ef,Fv(Mr)),ms:Fv(norm(sub(mul(q.d,q.r*23481),mo))),pos,F,G,U,foc,cx,cy,W,H,E:Ef,k,Fp,Fv,p:P=>pj(P),w:P=>pj(Fp(P)),hid,S0:Fp([0,0,0]),sd:Fv(q.d),B:geo?matOf(v=>v):matOf(v=>toBody(v,q))}}
let C;
const zWant=()=>S.sub==='planets'?Math.max(1.18,1.13*Math.max(1,...S.pls.map(n=>PL[n].a))**squeezeWant()):1;
// the shadows, drawn as faint blue light so you can see them against black
function cones(x,c,q,hide){const ax=c.Fv(mul(q.d,-1)),solar=dot(moonOf(q),q.d)>0,vw=norm(sub(add(c.E,c.M),mul(c.pos,2))),sd=norm(cross(ax,vw)),pt=(a,o,k)=>c.p(add(add(a,mul(ax,o)),mul(sd,k*RE)));
  const quad=(a,o0,r0,o1,r1,al)=>{const P=[pt(a,o0,r0),pt(a,o1,r1),pt(a,o1,-r1),pt(a,o0,-r0)];if(P.some(p=>!p))return;const A0=c.p(add(a,mul(ax,o0))),A1=c.p(add(a,mul(ax,o1)));const g=x.createLinearGradient(...A0.slice(0,2),...A1.slice(0,2));g.addColorStop(0,`rgba(140,165,255,${al*c.ew})`);g.addColorStop(1,`rgba(140,165,255,${al*c.ew*(solar?.8:.12)})`);x.fillStyle=g;x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.fill()};
  const s=shade(q);
  if(solar){const L=c.Rm;quad(c.M,0,RMOON,L,.548,.13);quad(c.M,0,RMOON,L*.72,.02,.42);
    const T=S.ev&&S.ev.k==='solar'?once('track',S.ev.t,()=>{const o=[];for(let t=S.ev.t-3*36e5;t<=S.ev.t+3*36e5;t+=12e4){const z=sunRaw(t),h=touch(z);if(h)o.push(toLL(h,z))}return o}):[];
    stroke(x,T.map(([a,b])=>hide(add(c.E,mul(c.Fv(eq2ecl(rotZ(vecLL(a,b),q.th),q.e)),RE*1.005)))),`rgba(255,200,87,${.8*c.ew})`,2);
    const h=touch(q);if(h){const p=hide(add(c.E,mul(c.Fv(h),RE*1.006)));if(p){disc(x,p,3.6,'rgba(4,6,16,.95)');x.strokeStyle='rgba(255,200,87,.9)';x.lineWidth=1;x.stroke()}}}
  else{const L=c.Rm*1.45,f=1.45,e=c.p(c.E),D2=dot(sub(c.E,c.pos),sub(c.E,c.pos)),er=c.foc*RE/Math.sqrt(D2-RE*RE);x.save();x.beginPath();x.rect(-50,-50,c.W+100,c.H+100);x.arc(e[0],e[1],er,0,TAU);x.clip('evenodd');quad(c.E,0,1,L,1+(s.p-1)*f,.1);quad(c.E,0,1,L,1-(1-s.u)*f,.36);x.restore();
    if(S.ev){const o=[];for(let i=0;i<=30;i++){const z=raw(Math.round((S.ev.t+(i/30-.5)*4.6*36e5)/6e4)*6e4),m=moonOf(z),a=dot(m,z.d);o.push(c.p(add(c.E,add(mul(ax,c.Rm),mul(c.Fv(sub(m,mul(z.d,a))),RE)))))}stroke(x,o,`rgba(${MOONC},${.55*c.ew})`,1.4,[2,5])}}}
function drawSpace(){if(S.w){C=null;return drawWorldMap()}if(S.ms){C=null;return drawMap()}if(S.sub==='planets'&&S.view){C=null;return drawScope()}const W=oS.width,H=oS.height;if(W<4||H<4)return;const x=xS,q=cur,g=sGL.g,sc=dpr;C=camera(W/sc,H/sc);const c=C,k=c.k;
  g.viewport(0,0,W,H);const base={res:[W,H],cen:[c.cx*sc,H-c.cy*sc],foc:c.foc*sc,F:c.F,G:c.G,U:c.U};
  sGL.quad(pBG,base);const J=eqj();sGL.stars({...base,M:matOf(v=>c.Fv(J(v))),px:sc,mode:0,vis:.8});
  const ob={...base,pos:c.pos,E:c.E,S:c.S0,sd:c.sd,B:c.B,RE,RS,day:0,night:1,sea:2,moon:3,M:c.M,RM:c.RM*c.mk,ms:c.ms,...shU(q,c.Fv),eM:c.Fv(moonOf(q)),eA:c.Fv(norm(sub(moonOf(q),mul(q.d,q.r*ER)))),eD:S.noTilt||S.round?0:q.r*ER};if(c.mk>.02)ob.MB=moonB(c.Fv);
  for(const[,n]of[[len(sub(c.S0,c.pos)),0],[len(sub(c.E,c.pos)),1],...(c.mk>.02?[[len(sub(c.M,c.pos)),2]]:[])].sort((a,b)=>b[0]-a[0]))sGL.quad(pE,{...ob,only:n});
  x.setTransform(sc,0,0,sc,0,0);x.clearRect(0,0,W,H);const near=1-k,hide=P=>c.hid(P)?null:c.p(P);
  // orbit or, with Earth fixed, the Sun's daily loop
  if(!S.geo){const o=orbit(),pts=o.pts.map(P=>hide(P));stroke(x,pts,`rgba(207,227,255,${.2+.22*near})`,1.4);
    if(near>.05&&S.Z<2)for(const m of o.marks){const p=c.p(m.e);if(!p||Math.hypot(...sub(m.e,c.E))<.36)continue;disc(x,p,2.5,`rgba(207,227,255,${near*.95})`);text(x,m.t,p[0],p[1]+15,{c:`rgba(225,236,255,${.82*near})`,z:12,al:'center'})}}
  else{const a=[];for(let i=0;i<=90;i++){const s=S.mode==='year'?{...q,th:q.th-i/90*TAU}:sunRaw(S.t-DAY+i*DAY/90);a.push(hide(toBody(mul(s.d,s.r),s)))}stroke(x,a,'rgba(255,200,87,.55)',1.6)}
  if(S.mode==='year'&&S.sub==='sun')for(const s of yearSamples()){if(s.dom%5!==1||s.dom===31)continue;const Pp=S.geo?toBody(mul(s.d,s.r),s):mul(s.d,-s.r),p=hide(Pp);if(!p)continue;x.globalAlpha=s.ms<=S.t+1?1:.35;disc(x,p,s.dom===1?3:2,HUE[s.m]);x.globalAlpha=1}
  // the Moon's orbit, beside the plane Earth and the Sun share
  if(c.ew>.02)cones(x,c,q,hide);
  if(c.mk*(1-c.ew)>.02){const T=once('mring',Math.round(S.t/DAY),()=>Array.from({length:97},(_,i)=>{const e=A.EclipticGeoMoon(A.MakeTime(new Date(S.t+(i/96-.5)*27.3217*DAY)));return mul(vecLL(e.lat,e.lon),e.dist*23481.07/60.27)})),at=v=>hide(add(c.E,mul(c.Fv(v),c.Rm)));
    stroke(x,Array.from({length:97},(_,i)=>at([Math.cos(i/96*TAU),Math.sin(i/96*TAU),0])),`rgba(207,227,255,${.3*c.mk*(1-c.ew)})`,1,[2,5]);stroke(x,T.map(at),`rgba(${MOONC},${.75*c.mk*(1-c.ew)})`,1.6);
    if(S.mode==='year')for(const s of monthSamples()){const m=moonOf(s),p=at(mul(m,1/60.27));if(p){x.globalAlpha=(s.ms<=S.t+1?.95:.4)*c.mk*k;disc(x,p,2.2,'#fdf6e2');x.globalAlpha=1}}}
  // the chosen planets and their orbits
  if(S.sub==='planets'&&near>.05)drawOrbits(x,q,c,near,hide);
  // where Earth is, and how fast it is going: the two causes of a star's wobble
  if(wobMode()&&near>.05&&!S.geo){const w=sway(q.ms,WOB[S.star]),E0=c.E,vh=norm(w.V),ar=(a,b,cl,t)=>{const p=c.p(a),z=c.p(b);if(!p||!z)return;stroke(x,[p,z],cl,3);const t0=Math.atan2(z[1]-p[1],z[0]-p[0]);stroke(x,[[z[0]-9*Math.cos(t0-.5),z[1]-9*Math.sin(t0-.5)],z,[z[0]-9*Math.cos(t0+.5),z[1]-9*Math.sin(t0+.5)]],cl,3);text(x,t,z[0]+(z[0]>=p[0]?9:-9),z[1]-11,{al:z[0]>=p[0]?'left':'right',z:13,w:650,c:cl})};x.globalAlpha=near;ar(mul(norm(E0),RS*1.3),mul(E0,1-RE*1.3/len(E0)),PXC,'');ar(add(E0,mul(vh,RE*1.25)),add(E0,mul(vh,RE*1.25+.42)),ABC,'Speed');const m=c.p(mul(E0,.5));if(m)text(x,'Position',m[0]-10,m[1]-4,{al:'right',z:13,w:650,c:PXC});
    const T=[];for(let i=0;i<=20;i++)T.push(hide(mul(w.u,RS*1.4+i/20*1.05)));stroke(x,T,'rgba(255,255,255,.75)',1.4,[2,6]);const e=T[20];if(e)text(x,'To '+WOB[S.star].n,clamp(e[0],70,c.W-70),Math.max(e[1]-10,112),{al:'center',z:13,w:600});x.globalAlpha=1}
  if(S.sub==='planets'&&S.Z>4&&k<.4)return;
  // axis
  const ax=c.Fv(eq2ecl([0,0,1],q.e)),seg=(a,b,n)=>Array.from({length:n+1},(_,i)=>hide(add(c.E,mul(ax,lerp(a,b,i/n)*RE))));
  if(S.sub==='stars'&&!wobMode()&&k>.3){const sg=S.place.lat>=0?1:-1;stroke(x,seg(sg*1.42,sg*4.2,24),'rgba(255,255,255,.7)',1.4,[2,6])}stroke(x,seg(1,1.42,10),'rgba(207,227,255,.9)',1.8);stroke(x,seg(-1,-1.42,10),'rgba(207,227,255,.55)',1.8);
  const np=add(c.E,mul(ax,RE*1.58)),n2=c.p(np);if(n2&&!c.hid(np))text(x,'N',n2[0],n2[1],{al:'center',z:12,w:600});
  // the circle you ride as Earth spins
  const u=up(q),lat=S.place.lat;
  if(Math.abs(lat)<89){const cir=[];for(let i=0;i<=120;i++){const v=c.Fv(eq2ecl(rotZ(vecLL(lat,0),i/120*TAU),q.e));cir.push(hide(add(c.E,mul(v,RE*1.004))))}stroke(x,cir,`rgba(255,93,143,${.35+.35*k})`,1.6)}
  const pin=add(c.E,mul(c.Fv(u),RE*1.01)),pp=c.p(pin),vis=!c.hid(pin),isUp=altOf(q.s)>-.8333,moon=S.sub==='moon',stz=S.sub==='stars',ray=moon?c.Fv(norm(sub(moonOf(q),u))):stz?c.Fv(starAt('Polaris')):c.sd,rc=moon||stz?MOONC:'255,200,87';
  if(k>.15&&!(stz&&S.mode==='year')){const L=[];for(let i=0;i<=26;i++)L.push(hide(add(pin,mul(ray,RE*(moon?1.8:1.35)*i/26))));stroke(x,L,isUp?`rgba(${rc},${.95*k})`:`rgba(${rc},${.5*k})`,2,isUp?null:[2,6])}
  if(pp){x.globalAlpha=vis?1:.35;const r=lerp(4.5,6.5,k);x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=6*sc;disc(x,pp,r+2,'#fff');x.shadowBlur=0;disc(x,pp,r,'#ff5d8f');x.globalAlpha=vis?1:.7;if(k>.4)text(x,vis||c.mk>.5?'You':'You, on the far side',pp[0]+r+7,pp[1]-1,{z:vis?14:12,w:600});x.globalAlpha=1}
  if(stz&&k>.5&&S.mode==='day'){const e=hide(add(pin,mul(ray,RE*1.42)));if(e)text(x,'To Polaris',e[0],e[1]-10,{al:'center',z:13,w:600})}
  const s=c.p(c.S0),w=c.W,h=c.H,mP=c.mk>.5&&hide(c.M);if(mP&&k>.4)text(x,'Moon',mP[0],mP[1]+c.foc*c.RM/mP[2]+13,{al:'center',z:14,w:600,c:'#fdf6e2'});
  if(s&&(near>.3||c.mk>.5))text(x,'Sun',s[0],s[1]+c.foc*RS/s[2]+13,{c:`rgba(255,226,160,${Math.max(near,c.mk)})`,al:'center'});
  if(k>.6&&(!s||s[0]<-10||s[0]>w+10||s[1]<-10||s[1]>h+10)){const d=norm(sub(c.S0,c.pos)),a=Math.atan2(-dot(d,c.U),dot(d,c.G)),ca=Math.cos(a),sa=Math.sin(a),t=Math.min((w/2-50)/Math.abs(ca||1e-6),(h/2-76)/Math.abs(sa||1e-6)),X=w/2+ca*t,Y=h*.47+sa*t;
    text(x,'Sun',X,Y,{c:'#ffc857',al:'center',z:14,w:600});x.save();x.translate(X+ca*(Math.abs(ca)*12+13),Y+sa*Math.abs(sa)*16);x.rotate(a);x.strokeStyle='#ffc857';x.lineWidth=2.2;x.lineCap='round';x.beginPath();x.moveTo(-2.5,-4.5);x.lineTo(2.5,0);x.lineTo(-2.5,4.5);x.stroke();x.restore()}}

/* ---------- the ground you stand on: real satellite color, real coast directions ---------- */
let seaPx=null,dayPx=null;
function pixels(src,w,h,ch,cb){const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h).data;if(ch===1){const o=new Uint8Array(w*h);for(let i=0;i<o.length;i++)o[i]=d[i*4];cb(o)}else cb(d);poke()};im.src=src}
const SW=2048,SH=1024,DW=1024,DH=512;
const seaAt=(la,lo)=>{const x=mod((lo+180)/360*SW-.5,SW),y=clamp((90-la)/180*SH-.5,0,SH-1.01),i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,g=(a,b)=>seaPx[b*SW+mod(a,SW)]/255;return lerp(lerp(g(i,j),g(i+1,j),u),lerp(g(i,j+1),g(i+1,j+1),u),v)};
const dayAt=(la,lo)=>{const i=mod(Math.floor((lo+180)/360*DW),DW),j=clamp(Math.floor((90-la)/180*DH),0,DH-1),k=(j*DW+i)*4;return[0,1,2].map(n=>Math.min(1,Math.pow(dayPx[k+n]/255,.62)*1.06))};
function dest(la,lo,az,km){const f=clamp(la,-89.99,89.99)*D,d=km/6371,a=az*D,s=Math.sin(f)*Math.cos(d)+Math.cos(f)*Math.sin(d)*Math.cos(a),f2=Math.asin(clamp(s,-1,1));return[f2*R,lo+Math.atan2(Math.sin(a)*Math.sin(d)*Math.cos(f),Math.cos(d)-Math.sin(f)*s)*R]}
const NA=72;
function ground(){const p=S.place;if(!seaPx||!dayPx)return null;return once('gnd',p.n+p.lat+','+p.lon,()=>{const ice=p.lat>80||p.lat<-66,own=p.city||p.land?1:ss(.6,.35,seaAt(p.lat,p.lon));
  let c0=dayAt(p.lat,p.lon);if(own>.5&&c0[2]>c0[0]*1.25)for(let a=0;a<360;a+=30){const q=dest(p.lat,p.lon,a,45);if(seaAt(...q)<.3){c0=dayAt(...q);break}}
  if(ice&&own>.5)c0=[.9,.93,.97];
  const land=[],col=[];for(let i=0;i<NA;i++){const az=i*360/NA;let s=0;for(const[k,w]of[[28,.4],[50,.35],[80,.25]])s+=w*seaAt(...dest(p.lat,p.lon,az,k));land.push(s);const q=dest(p.lat,p.lon,az,45);col.push(ice?[.9,.93,.97]:seaAt(...q)<.4?dayAt(...q):c0)}
  {const z=land.slice();for(let i=0;i<NA;i++){let a=0,w=0;for(let k=-3;k<=3;k++){const u=4-Math.abs(k);a+=u*z[mod(i+k,NA)];w+=u}land[i]=ss(.68,.34,a/w)}}const px=new Uint8Array(NA*4);land.forEach((l,i)=>px.set([...col[i],l].map(v=>Math.round(clamp(v,0,1)*255)),i*4));kGL.data(1,NA,1,px);
  // where a city's skyline sits: on the land side, off to one side of the midday Sun
  const eq=p.lat>=0?180:0,at=a=>land[Math.round(mod(a,360)/360*NA)%NA],spots=[];
  if(p.city)for(const base of[eq,eq+180]){let b=null,bs=.35;for(const o of[-48,48,-36,36,-60,60,-72,72,-24,24]){const s=Math.min(at(base+o-9),at(base+o),at(base+o+9))-Math.abs(Math.abs(o)-48)/400;if(s>bs){bs=s;b=base+o}}if(b!==null)spots.push(mod(b,360))}
  let sd=0;for(const ch of p.n)sd=(sd*31+ch.charCodeAt(0))|0;const rnd=()=>{sd=Math.imul(sd^sd>>>15,1|sd)+0x6D2B79F5|0;return((sd^sd>>>14)>>>0)/4294967296};
  const blocks=[];spots.forEach((az,k)=>{for(const lay of[0,1])for(let i=0;i<20;i++){const o=(i/19-.5)*2,wd=.8+rnd()*1.3,h=(.9+4.4*Math.exp(-o*o*3.2)*(.35+.65*rnd()))*(lay?.72:1)*(k?.8:1);blocks.push({az:az+o*15+rnd()*1.2,w:wd,h,lay,top:rnd()<.22&&h>2.4,lit:Array.from({length:Math.ceil(h*2.2)},()=>rnd())})}});blocks.sort((a,b)=>a.lay-b.lay);
  return{land,col,own,c0,ice,blocks}})}
const wob=a=>.5+.22*Math.sin(a*D*7+1.3)+.17*Math.sin(a*D*17+4)+.11*Math.sin(a*D*41+.6);
function skyline(x,pr,al,ha,hs,w){const G=ground();if(!G||(S.ev&&S.ev.k==='sel'&&S.mode==='ecl'))return;const day=ss(-6,8,al),L=a=>{const f=mod(a,360)/360*NA,i=Math.floor(f);return lerp(G.land[i%NA],G.land[(i+1)%NA],f-i)};
  const air=mix(ha,hs,.35),tone=(c,k)=>css(mix(mix(c.map(v=>v*.16),c.map((v,i)=>v*lerp(.75,1,hs[i])),day),air,k));
  // low hills or treetops wherever there is land
  if(!G.ice){const st=G.blocks.length?1.2:1.5;x.fillStyle=tone(G.c0.map(v=>v*.72),.42);x.beginPath();let pen=null;const flush=()=>{if(pen&&pen.length>1){for(let i=pen.length-1;i>=0;i--)x.lineTo(...pen[i]);x.closePath()}pen=null};
    for(let a=0;a<=360.01;a+=st){const l=L(a),h=l*(G.blocks.length?.45+.5*wob(a*3.1):.35+1.5*wob(a)),t=l>.02?pr(aa(a,h)):null,b=t&&pr(aa(a,-.25));if(!t||!b||(pen&&Math.abs(b[0]-pen[pen.length-1][0])>w*.4)){flush();if(!t||!b)continue}if(!pen){pen=[];x.moveTo(...t)}else x.lineTo(...t);pen.push(b)}flush();x.fill()}
  const night=1-ss(-5,1.5,al);
  if(night>.05&&G.blocks.length)for(const l of[0,1]){const B=G.blocks.filter((_,i)=>i%2===0),az=B.length&&G.blocks[l?G.blocks.length-1:0].az,p=pr(aa(az,0));if(!p)continue;const rr=V.s*.42,g=x.createRadialGradient(p[0],p[1],0,p[0],p[1],rr);g.addColorStop(0,`rgba(255,176,96,${.2*night})`);g.addColorStop(1,'rgba(255,160,90,0)');x.save();x.beginPath();x.rect(0,0,w,p[1]+1);x.clip();x.translate(p[0],p[1]);x.scale(1.5,.5);x.translate(-p[0],-p[1]);disc(x,p,rr,g);x.restore()}
  for(const b of G.blocks){const q=[[b.az-b.w/2,-.2],[b.az-b.w/2,b.h],[b.az+b.w/2,b.h],[b.az+b.w/2,-.2]].map(p=>pr(aa(...p)));if(q.some(p=>!p)||Math.abs(q[0][0]-q[3][0])>w*.3)continue;
    x.fillStyle=night>.6?(b.lay?'#10172b':'#18213a'):tone(b.lay?[.36,.42,.52]:[.5,.56,.66],b.lay?.22:.5);x.beginPath();q.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fill();
    if(b.top){const m=pr(aa(b.az,b.h)),n=pr(aa(b.az,b.h+.9));if(m&&n)stroke(x,[m,n],x.fillStyle,1)}
    if(night>.05)b.lit.forEach((r,i)=>{if(r<.42)return;const p=pr(aa(b.az+(r*3%1-.5)*b.w*.6,(i+.7)/2.2));if(p){x.fillStyle=`rgba(255,${205+Math.round(r*30)},140,${night*(.45+.5*(r*7%1))})`;x.fillRect(p[0]-.7,p[1]-.7,1.4,1.4)}})}}

/* ---------- your sky ---------- */
const V={az:180,al:0,s:120,x:0,y:0,init:false};
const basis=(az,al)=>{const F=aa(az,al),G=[Math.cos(az*D),-Math.sin(az*D),0];return{F,G,U:cross(G,F)}};
const lens=()=>S.ms||S.w?'nat':inE()&&S.ev.k==='sel'?'wide':S.lens;
const st=(b,v)=>{const c=dot(v,b.F);if(lens()==='nat')return c<.06?null:[dot(v,b.G)/c,-dot(v,b.U)/c];if(c<-.72)return null;const k=2/(1+c);return[k*dot(v,b.G),-k*dot(v,b.U)]};
const unst=(b,x,y)=>{if(lens()==='nat')return norm(add(b.F,add(mul(b.G,x),mul(b.U,y))));const r=x*x+y*y;return add(mul(b.F,(4-r)/(4+r)),mul(add(mul(b.G,x),mul(b.U,y)),4/(4+r)))};
function frameTo(pts,az,al,w,h,top,bot,maxS){if(lens()==='wide'){al=0;pts=pts.filter(v=>Math.abs(w180(azOf(v)-az))<=104||altOf(v)>55)}
  const b=basis(az,al);let a=1e9,c=-1e9,d=1e9,e=-1e9;for(const v of pts){const p=st(b,v);if(!p)continue;a=Math.min(a,p[0]);c=Math.max(c,p[0]);d=Math.min(d,p[1]);e=Math.max(e,p[1])}
  const s=clamp(Math.min(w*.87/Math.max(.05,c-a),(h-top-bot)/Math.max(.05,e-d)),Math.min(w,h)/7,maxS);return{az,al,s,x:-s*(a+c)/2,y:(top+h-bot)/2-h/2-s*(d+e)/2}}
const pathOf=list=>list.map(q=>body(q));
// the natural lens: straight lines stay straight, about as wide as a normal camera
function aimNat(w,h){const s=Math.min((w/2)/Math.tan(34*D),(h/2)/Math.tan(24*D)),vh=Math.atan(h/2/s)*R,look=(az,al)=>({az,al:al<vh*1.1?vh*.62:Math.min(90,al-vh*.35),s,x:0,y:0}),eq=S.place.lat>=0?180:0;
  if(S.face==='free')return{az:V.az,al:V.al,s:V.s,x:0,y:0};if(S.face==='up')return{az:eq,al:90,s:s*.8,x:0,y:0};if(S.face==='find'&&S.find){const v=target(S.find,cur);return look(azOf(v),altOf(v))}
  if(S.face!=='auto')return{az:+S.face,al:vh*.62,s,x:0,y:0};if(S.w)return look(S.wa.az,S.wa.al);
  if(S.sub==='stars'){const v=[0,Math.cos(S.place.lat*D),Math.sin(S.place.lat*D)],p=v[2]>=0?v:mul(v,-1);return look(azOf(p),altOf(p))}
  if(S.mode==='year'&&S.sub==='sun'){let p=yearSamples().map(q=>enu(q.d,q));const a=p.filter(v=>v[2]>-.05);if(a.length>20)p=a;const m=norm(p.reduce(add,[0,0,0])),b=basis(azOf(m),altOf(m));let mx=.05,my=.05;for(const v of p){const z=dot(v,b.F);if(z<.2)continue;mx=Math.max(mx,Math.abs(dot(v,b.G)/z));my=Math.max(my,Math.abs(dot(v,b.U)/z))}return{az:azOf(m),al:altOf(m),s:clamp(Math.min(w*.3/mx,h*.4/my),w/2.4,s*3),x:w>600?0:w*.17,y:8}}
  if(many()){const m=flock(cur);return m?look(azOf(m),Math.max(altOf(m),0)):look(eq,10)}
  const v=cur.s,a=altOf(v);if(a<-3&&!inE()){const u=S.mode==='day'?daySamples().map(q=>body(q)).filter(z=>z[2]>0):[];if(!u.length)return look(eq,10)}return look(azOf(v),Math.max(a,0))}
function aim(w,h){if(lens()==='nat')return aimNat(w,h);const wide=w>600,sv=cur.s,eq=S.place.lat>=0?180:0,top=wide?110:S.mode==='year'?96:66,bot=wide?64:36;
  if(S.face!=='auto'){if(S.face==='free')return{az:V.az,al:V.al,s:V.s,x:V.x,y:V.y};if(S.face==='find'&&S.find){const v=target(S.find,cur),a=altOf(v);return frameTo([aa(azOf(v)-48,0),aa(azOf(v)+48,0),aa(azOf(v),-7),aa(azOf(v),Math.max(24,a+9))],azOf(v),clamp(a*.5,8,50),w,h,top,bot,h)}if(S.face==='up')return{az:eq,al:90,s:(Math.min(w,h)*.47)/2,x:0,y:0};
    const az=+S.face;return frameTo([aa(az-52,0),aa(az+52,0),aa(az,-7),aa(az,52)],az,20,w,h,10,10,h)}
  if(S.sub==='stars'&&S.face==='auto'){const z=S.place.lat>=0?0:180,l=Math.abs(S.place.lat);return frameTo([aa(z-62,0),aa(z+62,0),aa(z,-7),aa(z,Math.min(89,l+36))],z,clamp(l*.7,8,60),w,h,top*.4,bot*.6,h)}
  if(inE()){const e=S.ev,sa=azOf(cur.v),ma=azOf(cur.s);
    if(e.k==='sel'){let m=mod(sa+w180(ma-sa)/2,360);if(Math.abs(w180(m-eq))>90)m=mod(m+180,360);const d=Math.max(Math.abs(w180(sa-m)),Math.abs(w180(ma-m)),70);return frameTo([aa(m-d,0),aa(m+d,0),aa(m,-8),aa(m,24)],m,8,w*.93,h,top,bot,h)}
    const az=azOf(sv),al=altOf(sv);return frameTo(al<48?[aa(az-34,0),aa(az+34,0),aa(az,-7),aa(az,Math.max(al,2)+11)]:[aa(az-26,al),aa(az+26,al),aa(az,al-15),aa(az,al+9)],az,clamp(al*.6,5,85),w,h,wide?96:88,wide?64:30,h)}
  if(S.mode==='year'&&S.sub==='sun'){let p=yearSamples().map(q=>enu(q.d,q));const a=p.filter(v=>v[2]>-.05);if(a.length>20)p=a;const m=norm(p.reduce(add,[0,0,0])),az=azOf(m),al=clamp(altOf(m)*.62,4,60),r=frameTo([...p,aa(az,wide?-7:-3)],az,al,w,h,wide?70:72,wide?64:34,h);if(!wide)r.x+=w*.17;return r}
  const all=pathOf(S.mode==='year'?monthSamples():daySamples()),hi=all.reduce((m,v)=>v[2]>m[2]?v:m,[0,0,-1]),peak=altOf(hi),upH=all.filter(v=>v[2]>-.0145).length/all.length*24;
  if(S.mode!=='year'&&upH>17){const az=azOf(sv);return frameTo([aa(az-50,0),aa(az+50,0),aa(az,-6),aa(az,Math.max(28,peak+8))],az,clamp(peak*.5,8,45),w,h,top,bot,h)}
  if(peak<-.8)return frameTo([aa(eq-58,0),aa(eq+58,0),aa(eq,-6),aa(eq,34)],eq,14,w,h,top,bot,h);
  const pts=all.filter(v=>v[2]>-.03);let az=peak>84||S.mode==='year'?eq:azOf(hi);
  if(lens()==='wide'&&sv[2]>-.02&&altOf(sv)<55){const o=w180(azOf(sv)-az);if(Math.abs(o)>90)az+=(Math.abs(o)-90)*Math.sign(o)}
  return frameTo([...pts,aa(az,-7),aa(az-50,0),aa(az+50,0),aa(az,26)],az,clamp(peak*.5,9,50),w,h,top,bot,h)}
let viewMoving=false;
function easeView(dt,w,h){const t=aim(w,h),f=V.init?1-Math.exp(-dt*5.5):1;V.init=true;const dz=w180(t.az-V.az);const m=Math.abs(dz)+Math.abs(t.al-V.al)+Math.abs(Math.log(t.s/V.s))*60+Math.abs(t.x-V.x)+Math.abs(t.y-V.y);
  viewMoving=m>.12;if(V.ln!==lens()){V.ln=lens();V.az=t.az;V.al=t.al;V.s=t.s;V.x=t.x;V.y=t.y}const g=viewMoving?f:1;V.az=mod(V.az+dz*g,360);V.al+=(t.al-V.al)*g;V.s*=Math.pow(t.s/V.s,g);V.x+=(t.x-V.x)*g;V.y+=(t.y-V.y)*g}
const MOONC='244,238,222',SUNC='255,226,150';
// a small Moon with the right shape: rot points at the Sun
function phaseDot(x,p,r,cosE,rot,a){x.save();x.globalAlpha*=a;x.translate(p[0],p[1]);x.rotate(rot);x.fillStyle='rgba(16,24,50,.72)';x.beginPath();x.arc(0,0,r,0,TAU);x.fill();x.strokeStyle='rgba(255,255,255,.4)';x.lineWidth=.8;x.stroke();
  x.fillStyle='#fdf6e2';x.beginPath();x.arc(0,0,r,-Math.PI/2,Math.PI/2);x.ellipse(0,0,Math.max(.01,r*Math.abs(cosE)),r,0,Math.PI/2,cosE>0?-Math.PI/2:Math.PI*1.5,cosE>0);x.fill();x.restore()}
const ringTo=(x,P,r,c)=>{if(!P)return;x.strokeStyle=c;x.lineWidth=2;x.setLineDash([3,4]);x.beginPath();x.arc(P[0],P[1],r,0,TAU);x.stroke();x.setLineDash([])};
// Earth's shadow on the Moon, for the Moon shader
const shU=(q,f)=>{const s=shade(q),on=s.a>0&&!S.noTilt&&!S.round;return{shA:f(s.ax),shO:f(s.off),shR:on?[s.u,s.p,ss(.75,1.02,inShade(q))]:[-9,-8,0]}};
// the Sun with the Moon in front, both enlarged by the same amount so the shape stays true
function sunEclipse(x,p,r,dk,cov,al,un,b,h,pr,sv){const k=r/(dk.rs*D),X=norm(sub(un([p[0]+1,p[1]]),un([p[0]-1,p[1]]))),Y=norm(sub(un([p[0],p[1]+1]),un([p[0],p[1]-1]))),d=sub(dk.m,dk.s),m=[p[0]+dot(d,X)*k,p[1]+dot(d,Y)*k],rm=r*dk.rm/dk.rs,lo=ss(12,0,al),c=mix([1,.985,.9],[1,.78,.42],lo),rgb=c.map(v=>Math.round(v*255)).join(),T=ss(.985,1,cov),left=Math.sqrt(1-Math.min(cov,.9999));
  const hz=pr(aa(azOf(sv),0));x.save();if(hz&&V.al<75){x.beginPath();x.rect(-9,-9,1e4,hz[1]+9.5);x.clip()}
  const G=x.createRadialGradient(p[0],p[1],r*.7,p[0],p[1],r*4.2);G.addColorStop(0,`rgba(${rgb},${.6*left})`);G.addColorStop(.3,`rgba(${rgb},${.2*left})`);G.addColorStop(1,`rgba(${rgb},0)`);disc(x,p,r*4.2,G);
  if(T>0){x.save();x.globalAlpha=T;const g=x.createRadialGradient(m[0],m[1],rm*.95,m[0],m[1],rm*3.1);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.09,'rgba(236,242,255,.6)');g.addColorStop(.32,'rgba(205,220,255,.22)');g.addColorStop(1,'rgba(190,210,255,0)');disc(x,m,rm*3.1,g);
    x.globalCompositeOperation='lighter';for(let i=0;i<34;i++){const a=i/34*TAU+.35*Math.sin(i*5.1),L=rm*(1.5+.95*Math.pow(Math.abs(Math.cos(a-.4)),1.5)*(.6+.4*Math.sin(i*2.7+1))+.3*Math.abs(Math.sin(i*1.9))),w=.09+.05*Math.sin(i*3.3),g=x.createRadialGradient(m[0],m[1],rm,m[0],m[1],L);g.addColorStop(0,'rgba(225,235,255,.2)');g.addColorStop(1,'rgba(200,215,255,0)');x.fillStyle=g;x.beginPath();x.moveTo(m[0]+Math.cos(a-w)*rm,m[1]+Math.sin(a-w)*rm);x.quadraticCurveTo(m[0]+Math.cos(a-w*.3)*rm*1.4,m[1]+Math.sin(a-w*.3)*rm*1.4,m[0]+Math.cos(a)*L,m[1]+Math.sin(a)*L);x.quadraticCurveTo(m[0]+Math.cos(a+w*.3)*rm*1.4,m[1]+Math.sin(a+w*.3)*rm*1.4,m[0]+Math.cos(a+w)*rm,m[1]+Math.sin(a+w)*rm);x.fill()}x.restore();disc(x,m,rm,`rgba(7,10,22,${T})`)}
  if(cov>0&&T<1){x.save();x.beginPath();x.arc(p[0],p[1],r,0,TAU);x.clip();const[z,a]=skyAt(al);x.globalAlpha=.86;disc(x,m,rm,css(mix(z,a,.12).map(v=>v*(.92-.35*cov))));x.restore()}
  if(cov<1){x.save();x.beginPath();x.rect(p[0]-r*3,p[1]-r*3,r*6,r*6);if(cov>0)x.arc(m[0],m[1],rm,0,TAU);x.clip('evenodd');disc(x,p,r,css(c));x.restore();
    if(cov>.985&&dk.rm>dk.rs*.999){const a=Math.atan2(p[1]-m[1],p[0]-m[0]),e=[p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r],f=x.createRadialGradient(e[0],e[1],0,e[0],e[1],r*1.5);f.addColorStop(0,'rgba(255,255,255,.95)');f.addColorStop(.15,'rgba(255,248,230,.5)');f.addColorStop(1,'rgba(255,240,210,0)');disc(x,e,r*1.5,f)}}
  x.restore()}
function drawSky(){if(S.w)return drawWorld();if(S.ms)return drawRide();if(loopMode())return drawLoop();if(wobMode())return drawWobble();const W=oK.width,H=oK.height;if(W<4||H<4)return;const x=xK,sc=dpr,w=W/sc,h=H/sc,q=cur,moon=S.sub==='moon',sv=lift(q.v),mv=lift(q.s),al=skyAl(q),b=basis(V.az,V.al),cx=w/2+V.x,cy=h/2+V.y;
  const pr=v=>{const p=st(b,v);return p?[cx+p[0]*V.s,cy+p[1]*V.s]:null},un=p=>unst(b,(p[0]-cx)/V.s,(cy-p[1])/V.s);
  const dk=discs(q),cov=al>-3&&!S.noTilt&&!S.round?covered(dk):0,totl=ss(.93,1,cov);let[zen,ha,hs]=skyAt(al);if(cov>0){const f=1-.3*cov**3-.25*ss(.8,1,cov);[zen,ha,hs]=[zen,ha,hs].map((c,i)=>mix(c.map(v=>v*f),[[.03,.055,.15],[.62,.36,.27],[.7,.42,.3]][i],totl*.94))}const g=kGL.g,G=ground(),dayF=ss(-4,3,al)*(1-.93*totl),u={res:[W,H],cen:[cx*sc,H-cy*sc],foc:V.s*sc,F:b.F,G:b.G,U:b.U,rect:lens()==='nat'?1:0};g.viewport(0,0,W,H);
  kGL.quad(pK,{...u,sun:sv,zen,ha,hs,dayF,ice:(S.place.lat<-66||S.place.lat>80)?1:0,gnd:1,own:G?[...G.c0,G.own]:[0,0,0,0]});
  const vis=Math.max(1-ss(-13,-3,al),totl*.75,S.starsDay?.9:0),J=eqj();
  if(vis>.01)kGL.stars({...u,M:matOf(v=>enu(J(v),q)),px:sc,mode:u.rect?2:1,vis});if(S.sub==='stars')drawTrails(u,q);
  const mp=moon&&pr(mv),ev=inE(),grow=Math.max(1,V.s/(ev&&S.ev.k!=='sel'?h*.75:h*.6)),mr=Math.max(Math.min((ev&&S.ev.k!=='sel'?(w>600?46:34):(w>600?24:17))*grow,h*.36),.2625*D*V.s),mup=altOf(q.s)>-.8333,toSun=moon?norm(sub(mul(q.v,q.r*23481),mul(q.s,60))):null;
  if(mp&&mup){const X=norm(sub(un([mp[0]+1,mp[1]]),un([mp[0]-1,mp[1]]))),Y=norm(sub(un([mp[0],mp[1]-1]),un([mp[0],mp[1]+1])));
    kGL.quad(pMk,{res:[W,H],mc:[mp[0]*sc,H-mp[1]*sc],mr:mr*sc,Rt:X,Ut:Y,Dr:mv,sun:toSun,B:moonB(v=>enu(v,q)),moon:0,dayF:ev?dayF*.35:dayF,hz:mix([1,1,1],[1,.8,.58],ss(9,0,altOf(mv))),...shU(q,v=>enu(v,q)),F:b.F,G:b.G,U:b.U,cen:[cx*sc,H-cy*sc],foc:V.s*sc,rect:u.rect})}
  x.setTransform(sc,0,0,sc,0,0);x.clearRect(0,0,w,h);
  if(vis>.45)for(const i in STAR_NAMES){const v=enu(J(starEq[i]),q);if(v[2]<.04)continue;const p=pr(v);if(STAR_NAMES[i]==='Polaris'&&(S.sub==='stars'||S.find==='Polaris'))continue;if(p&&p[1]>84&&p[0]>10&&p[0]<w-60&&!(mp&&Math.hypot(p[0]-mp[0],p[1]-mp[1])<mr+14))text(x,STAR_NAMES[i],p[0]+8,p[1],{z:12,c:`rgba(225,234,255,${.72*vis})`})}
  drawPlanets(x,pr,w,vis,q);
  // the Sun, then whatever stands in front of it
  const p=pr(sv),solar=ev&&S.ev.k==='solar'||cov>0,r=solar?mr*dk.rs/.2625:Math.max(ev?13:u.rect?11:7.5,.267*D*V.s*2);
  if(p&&solar&&al>-1.2)sunEclipse(x,p,r,dk,cov,al,un,b,h,pr,sv);else if(p&&al>-.8333){const lo=ss(12,0,al),c=mix([1,.99,.93],[1,.78,.42],lo),Gr=x.createRadialGradient(p[0],p[1],r*.6,p[0],p[1],r*5),rgb=c.map(v=>Math.round(v*255)).join();Gr.addColorStop(0,`rgba(${rgb},.75)`);Gr.addColorStop(.25,`rgba(${rgb},.26)`);Gr.addColorStop(1,`rgba(${rgb},0)`);
    const hz=pr(aa(azOf(sv),0));x.save();if(hz&&al<4&&V.al<75){x.beginPath();x.rect(0,0,w,hz[1]+.5);x.clip()}disc(x,p,r*5,Gr);disc(x,p,r,css(c));x.restore()}
  if(mp&&mup&&altOf(q.s)>(mr/V.s*R)){x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=.8;x.beginPath();x.arc(mp[0],mp[1],mr,0,TAU);x.stroke()}
  skyline(x,pr,al,ha,hs,w);
  for(const[n,a]of[['N',0],['E',90],['S',180],['W',270]]){const p=pr(aa(a,0));if(p&&p[0]>12&&p[0]<w-12)text(x,n,p[0],p[1]+15,{al:'center',z:14,w:650,c:'rgba(255,255,255,.95)'})}
  const rgb=S.sub==='planets'?'255,214,188':moon?MOONC:SUNC,path=(pts,a,wd)=>{const hi=pts.map(v=>v[2]>=0?pr(v):null),lo=pts.map(v=>v[2]<=0.012?pr(v):null);stroke(x,lo,`rgba(255,255,255,${.3*a})`,1.4,[1,6]);stroke(x,hi,`rgba(${rgb},${a})`,wd)};
  if(S.sub==='stars'){const P=S.place.lat>=0?1:-1,v=[0,P*Math.cos(S.place.lat*D),P*Math.sin(S.place.lat*D)],p=pr(v);if(p&&S.find!=='Polaris'){x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=1.2;x.beginPath();x.arc(p[0],p[1],9,0,TAU);x.stroke();text(x,P>0?'Polaris':'The south celestial pole',p[0]+15,p[1],{z:13,w:600})}}
  else if(many())drawPaths(x,pr);
  else if(S.mode!=='year'){const s=daySamples(),v=s.map(q=>lift(body(q))),n=clamp((S.t-s[0].ms)/6e5,0,144),i=Math.floor(n),me=mv,gap=(moon&&mup)||solar?(solar?r:mr)/V.s*(solar?1.9:.9):0,dim=ev?(S.ev.k==='sel'?.4:0):1,far=a=>a.filter(z=>Math.hypot(...sub(z,me))>gap);
    path([...(gap?[]:[me]),...far(v.slice(i+1))],.42*dim,2.2);path([...far(v.slice(0,i+1)),...(gap?[]:[me])],.95*dim,2.6);
    if(!ev)for(let j=0;j<144;j+=6){if(v[j][2]<.02)continue;const p=pr(v[j]);if(!p||Math.hypot(...sub(v[j],me))<gap*1.15)continue;disc(x,p,j%18?1.8:3,'#fff');
      if(j%18===0&&Math.hypot(...sub(v[j],me))>Math.max(.2,gap*1.7)){const hh=j/6;text(x,hh===12?'Noon':hh===0?'Midnight':(hh%12)+(hh<12?' AM':' PM'),p[0],p[1]-13,{al:'center',z:12,c:'rgba(255,255,255,.9)'})}}}
  else if(moon){const Ms=monthSamples(),v=Ms.map(q=>lift(body(q)));
    Ms.forEach((s,i)=>{if(v[i][2]<-.02||Math.hypot(...sub(v[i],mv))*V.s<mr+7)return;const p=pr(v[i]);if(!p)return;const sd=enu(s.d,s),cs=dot(norm(moonOf(s)),s.d),t=pr(norm(add(v[i],mul(sub(sd,mul(v[i],dot(sd,v[i]))),.02))));phaseDot(x,p,5.2,cs,t?Math.atan2(t[1]-p[1],t[0]-p[0]):0,s.ms<=S.t+1?1:.5)})}
  else{const dc=Math.asin(ecl2eq(q.d,q.e)[2]),arc=[];for(let i=0;i<=120;i++)arc.push(enu(q.d,{e:q.e,th:q.th+(i/120-.5)*TAU}));path(arc.map(lift),.34,1.8);
    const Y=yearSamples(),v=Y.map(q=>lift(enu(q.d,q)));stroke(x,[...v,v[0]].map(pr),'rgba(255,255,255,.3)',1.2);
    const boxes=[],lab=[];let mid=[0,0],n=0;for(const a of v){const p=pr(a);if(p){mid[0]+=p[0];mid[1]+=p[1];n++}}mid=[mid[0]/n,mid[1]/n];
    Y.forEach((s,i)=>{if(s.dom%5!==1||s.dom===31)return;const p=pr(v[i]);if(!p)return;const past=s.ms<=S.t+1;x.globalAlpha=(past?1:.38)*(v[i][2]<0?.5:1);disc(x,p,s.dom===1?4.2:2.8,HUE[s.m]);x.globalAlpha=1;
      if(s.dom===1){const sd=p[0]>=mid[0]?1:-1;lab.push([[5,11,2,8,0,9,3,6,1,10,4,7].indexOf(s.m),MON[s.m].slice(0,3),p[0]+sd*11,p[1],sd,past])}});
    for(const[,t,X,Y0,sd,past]of lab.sort((a,b)=>a[0]-b[0])){if(boxes.some(b=>b[2]===sd&&Math.abs(b[1]-Y0)<14))continue;boxes.push([X,Y0,sd]);text(x,t,X,Y0,{al:sd>0?'left':'right',z:12,c:`rgba(255,255,255,${past?.95:.62})`})}
    if(p&&al>-.8333)disc(x,p,r,css(mix([1,.99,.93],[1,.78,.42],ss(12,0,al))))}
  if(ev&&S.ev.k==='sel'){if(p&&al>-3)text(x,'Sun',p[0],p[1]-r-16,{al:'center',z:14,w:600,c:'#ffdc96'});if(mp&&altOf(q.s)>-3)text(x,'Moon',mp[0],mp[1]-mr-13,{al:'center',z:14,w:600,c:'#fdf6e2'});if(al<=-.8333)ringTo(x,p,r,'#ffc857')}
  const ring=(P,r,c)=>{if(!P)return;x.strokeStyle=c;x.lineWidth=2;x.setLineDash([3,4]);x.beginPath();x.arc(P[0],P[1],r,0,TAU);x.stroke();x.setLineDash([])};
  if(S.sub==='sun'&&al<=-.8333)ring(p,r,'#ffc857');if(many())drawEdges(x,pr,w,h,q);else if(S.sub==='planets'&&q.s[2]<-.004)ring(pr(mv),8,PL[S.pl].c);drawFinder(x,pr,w,h,q);if(moon&&!mup)ring(mp,mr*.7,'#f4eede')}

/* ---------- words ---------- */
const DIRS=['north','northeast','east','southeast','south','southwest','west','northwest'],dirW=a=>DIRS[Math.round(a/45)%8];
const clock=(ms,o=off(ms))=>{const d=new Date(ms+o),h=d.getUTCHours();return`${h%12||12}:${String(d.getUTCMinutes()).padStart(2,'0')} ${h<12?'AM':'PM'}`},hm=ms=>clock(ms+3e4,off(ms));
const dur=h=>{const m=Math.round(h*60);return`${Math.floor(m/60)} h ${m%60} min`};
const put=(e,t)=>{if(e._t!==t){e._t=t;e.textContent=t}};
const WD=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const elong=q=>mod(Math.atan2(moonOf(q)[1],moonOf(q)[0])*R-Math.atan2(q.d[1],q.d[0])*R,360),litOf=q=>(1-dot(norm(moonOf(q)),q.d))/2;
const phase=E=>E<7||E>353?'New Moon':E<83?'Waxing crescent':E<=97?'First quarter':E<173?'Waxing gibbous':E<=187?'Full Moon':E<263?'Waning gibbous':E<=277?'Last quarter':'Waning crescent';
function moonSVG(f,z=15){const E=f*TAU,c=Math.cos(E),wax=f<=.5,s=wax!==(S.place.lat<0)?1:-1,r=6;return`<svg width="${z}" height="${z}" viewBox="-7 -7 14 14" style="stroke:none"><circle r="6.200" fill="rgba(255,255,255,.2)"/><path fill="#fdf6e2" transform="scale(${s} 1)" d="M0-${r}A${r} ${r} 0 0 1 0 ${r}A${Math.max(.01,r*Math.abs(c)).toFixed(2)} ${r} 0 0 ${c>0?0:1} 0-${r}Z"/></svg>`}
let lastTrack='',lastDock='';
function words(){if(S.w)return worldWords();if(S.ms)return rideWords();const q=cur,moon=S.sub==='moon',B=moon?'Moon':'Sun',al=altOf(q.s),sa=skyAl(q),L=daylight(q),d=loc(),sh=al>-1?al+refr(al):al,upN=al>-.8333;
  put($('#place span'),S.place.n);put($('#l1'),!upN?`The ${B} is below the horizon`:sh<1?`The ${B} is on the horizon, ${dirW(azOf(q.s))}`:`The ${B} is ${Math.round(sh)}° up${sh>80?', nearly overhead':', '+dirW(azOf(q.s))}`);
  put($('#l2'),moon?`${phase(elong(q))}, ${Math.round(litOf(q)*100)}% lit`:L>=24?'It stays up all day':L<=0?'It stays down all day':`${dur(L)} of daylight`);
  if(many()){const L=S.pls,N=L.length,few=(A0,t,u)=>A0.length>3?`${A0.length} of ${N} ${u}`:t+A0.join(', ');if(!N){put($('#l1'),'No planets picked');put($('#l2'),`Tap ${loopMode()?'the name above':'Choose planets'} to add some`)}
    else if(loopMode()){const B=L.filter(n=>backing(n,q.ms));put($('#l1'),B.length?few(B,'Backing up now: ','are backing up'):'None are backing up right now');put($('#l2'),'Orange is where each one backs up')}
    else{const U=upNow(q);put($('#l1'),!U.length?'None are up right now':U.length===N?(N===2?'Both are up':`All ${N} are up`):few(U.map(o=>o.n),'Up now: ','planets are up'));put($('#l2'),!U.length?'Slide the time to when they rise':sa>-4?'Hidden by daylight right now':`${U[0].n} is highest, ${Math.round(U[0].a)}° up`)}}
  else if(S.sub==='planets'){const n=S.pl,a=altOf(q.s),h=a>-1?a+refr(a):a;if(loopMode()){const i=plYear().findIndex(o=>o.ms>=q.ms),o=plYear()[Math.max(0,i)],R=retro();put($('#l1'),o.back?`${n} is backing up`:`${n} is moving forward`);put($('#l2'),R.length?`Backs up ${R.map(([a,b])=>md(a)+' to '+md(b)).slice(0,2).join(' and ')}${R.length>2?', and again':''}`:'No backing up this year')}
    else{put($('#l1'),a<-.57?`${n} is below the horizon`:`${n} is ${Math.round(h)}° up${h>80?', nearly overhead':', '+dirW(azOf(q.s))}`);put($('#l2'),a<-.57?'Slide the time to when it rises':sa>-4?'Hidden by daylight right now':`${PL[n].l2}`)}}
  if(S.sub==='stars'){if(wobMode()){const o=sway(q.ms,WOB[S.star]);put($('#l1'),`Parallax ${Math.hypot(...o.p).toFixed(2)}″, aberration ${Math.hypot(...o.a).toFixed(1)}″`);put($('#l2'),'')}else{const v=enu(starAt('Polaris'),q);put($('#l1'),S.place.lat>1?`The sky turns around Polaris, ${Math.round(altOf(v))}° up`:S.place.lat<-1?`The sky turns around a point ${Math.round(-S.place.lat)}° up`:'Stars rise straight up and set straight down');put($('#l2'),'Daylight is switched off here')}}
  if(wobMode())put($('#place span'),WOB[S.star].n);else if(loopMode())put($('#place span'),many()?(S.pls.length?plName()+', this year':'No planets'):S.pl+' among the stars');
  $('#pick').hidden=(S.sub!=='planets'&&S.sub!=='stars')||loopMode()||wobMode();put($('#pick span'),S.sub==='planets'?plName():`${TRAILS[S.trail]}-hour trails`);
  const flat=loopMode()||wobMode();$('#compass').hidden=flat;
  if(inE()){const w=evWords(q);put($('#l1'),w[0]);put($('#l2'),w[1])}
  const dt=`${MON[d.getUTCMonth()]} ${d.getUTCDate()}`;
  if(S.mode!=='year'){put($('#big'),S.ev&&S.ev.k==='sel'&&S.mode==='ecl'?clock(S.t).replace(' ',':'+String(d.getUTCSeconds()).padStart(2,'0')+' '):clock(S.t));put($('#small'),`${WD[d.getUTCDay()].slice(0,3)}, ${dt.replace(/^(\w{3})\w*/,'$1')}, ${d.getUTCFullYear()}`)}
  else{put($('#big'),dt.length>11?dt.replace(/^(\w{3})\w*/,'$1'):dt);put($('#small'),`${d.getUTCFullYear()}, always at ${clock(S.t)}`)}
  const key=S.sub+S.pl+many()+S.mode+wi()+S.place.lat+S.place.lon+(inE()?S.ev.k+S.ev.t:S.mode==='day'?day0():moon?lunation()[0]:d.getUTCFullYear()+'y');
  if(key!==lastTrack){lastTrack=key;const m=$('#marks');
    if(inE()){const W=win(),G=[];for(let i=0;i<=40;i++){const z=sunRaw(lerp(W.a,W.b,i/40));let c;if(S.ev.k==='solar'){const v=covered(discs(z));c=mix([1,.78,.34],[.04,.06,.16],Math.pow(v,1.6))}else if(S.ev.k==='sel'){const on=W.w&&z.ms>=W.w[0]-2e4&&z.ms<=W.w[1]+2e4;c=on?[1,.78,.34]:[.13,.17,.3]}else{const v=inShade(z);c=v<1?mix([.96,.93,.84],[.36,.2,.16],Math.min(1,v)):[.78,.3,.15]}G.push(css(c)+' '+i/40*100+'%')}
      $('#track').style.background=`linear-gradient(90deg,${G.join()})`;const M=W.marks.map(([t,l])=>({x:clamp((t-W.a)/(W.b-W.a)*100,8,92),l:l==='until'?'to '+hm(t).replace(/ .M/,''):(l?l+' ':'')+hm(t).replace(/ .M/,'')}));const keep=[];for(const i of M.length>3?[1,0,3,2]:M.map((_,i)=>i)){const m=M[i];if(m&&!keep.some(k=>Math.abs(k.x-m.x)<(k.l.length+m.l.length)*1.45+3))keep.push(m)}m.innerHTML=keep.map(k=>`<span style="left:${k.x}%">${k.l}</span>`).join('')||'<span style="left:50%">Not visible from here</span>'}
    else if(S.mode==='day'){const s=daySamples();$('#track').style.background=`linear-gradient(90deg,${s.filter((_,i)=>i%3===0).map((q,i)=>{const[z,,h]=skyAt(altOf(enu(q.d,q)));return css(mix(z,h,.6))+' '+(i/48*100).toFixed(1)+'%'}).join()})`;
      const rs=riseSet(),f=e=>(e.ms-s[0].ms)/DAY*100;let H='';
      const up=moon||S.sub==='planets'&&!many(),nm=moon?'The Moon':S.pl;if(up){const c=[0,...rs.list.map(f),100];let on=rs.start;for(let i=0;i<c.length-1;i++){if(on)H+=`<b style="left:${c[i]}%;width:${c[i+1]-c[i]}%"></b>`;on=!on}}
      let prev=-99;H+=rs.list.length?rs.list.map(e=>{let x=clamp(f(e),up?11:6,up?89:94);if(x-prev<(up?30:20))x=prev+(up?30:20);prev=x;return`<span style="left:${Math.min(x,89)}%">${up?(e.rise?'Rises ':'Sets '):''}${hm(e.ms)}</span>`}).join(''):`<span style="left:50%">${up?(rs.start?`${nm} doesn't set today`:`${nm} doesn't rise today`):rs.start?'No sunset today':'No sunrise today'}</span>`;m.innerHTML=H}
    else if(moon){$('#track').style.background=`linear-gradient(90deg,${Array.from({length:17},(_,i)=>css(mix([.05,.08,.17],[.97,.93,.83],(1-Math.cos(i/16*TAU))/2))+' '+(i/16*100)+'%').join()})`;m.innerHTML=[0,1,2,3,4,5,6,7,8].map(i=>`<span style="left:${clamp(i*12.5,2.5,97.5)}%;top:2px">${moonSVG(i/8)}</span>`).join('')}
    else{$('#track').style.background=`linear-gradient(90deg,${HUE.map((c,i)=>c+' '+((i+.5)/12*100).toFixed(1)+'%').join()})`;m.innerHTML=MON.map((n,i)=>`<span style="left:${(i+.5)/12*100}%">${n[0]}</span>`).join('')}}
  const f=frac();$('#thumb').style.left=f*100+'%';const sc=$('#scrub');sc.setAttribute('aria-valuenow',Math.round(f*1000));sc.setAttribute('aria-valuetext',S.mode!=='year'?clock(S.t):dt+(moon?', '+phase(elong(q)):''));sc.setAttribute('aria-label',inE()?'Time during the eclipse':S.mode==='day'?'Time of day':moon?'Day of the lunar month':'Day of the year');
  const[z,,h]=skyAt(flat?-20:sa),dk=css(mix(mix([.028,.04,.085],z,.36),h,.05));if(dk!==lastDock){lastDock=dk;document.documentElement.style.setProperty('--dock',dk)}
  {const fz=S.find?w180(azOf(target(S.find,q))-V.az):-V.az;$('#cbtn svg').style.transform=`rotate(${fz}deg)`;$('#cbtn').classList.toggle('seek',!!S.find)}}
const yearSpan=()=>{const y=loc().getUTCFullYear();return[Date.UTC(y,0,1),(Date.UTC(y+1,0,1)-Date.UTC(y,0,1))/DAY]};
const frac=()=>{if(S.w)return lstOf(S.w,S.t)/24;if(S.ms)return S.mu;if(inE()){const w=win();return clamp((S.t-w.a)/(w.b-w.a),0,1)}if(S.mode==='day')return mod(S.t+off(),DAY)/DAY;if(S.sub==='moon'){const[a,b]=lunation();return clamp((S.t+S.acc*DAY-a)/(b-a),0,1)}const[a,n]=yearSpan();return(Math.floor((S.t+off()-a)/DAY)+.5)/n};
function scrubTo(f){if(S.w)return wScrub(clamp(f,0,.9999));if(S.ms){S.jump=null;S.playing=false;S.mu=clamp(f,0,1);poke();return}f=clamp(f,0,.99999);S.live=false;S.acc=0;if(inE()){const w=win();setT(lerp(w.a,w.b,f))}else if(S.mode==='day')setT(day0()+f*DAY);else if(S.sub==='moon'){const m=monthSamples();setT(m[Math.min(m.length-1,Math.floor(f*m.length))].ms)}else{const[a,n]=yearSpan(),tod=mod(S.t+off(),DAY);setT(a+Math.floor(f*n)*DAY+tod-off())}}

/* ---------- explain ---------- */
function explainMoon(){const q=cur,E=elong(q),p=S.place,N=p.lat>=0,rs=S.mode==='day'?riseSet():{list:[1]},tilt=' Its orbit is tilted about 5° to ours, so most months it passes a little above or below the line that would make an eclipse.';
  if(S.mode==='year')return['Why the Moon changes shape',['Half of the Moon is always in sunlight. As it circles Earth, you see more of that lit half, then less.','Each Moon here is the same clock time, one day later. The Moon moves about 13° east every day, so it slides across your sky in two weeks, then spends two more mostly out of sight at this hour.']];
  if(!rs.list.length){const u=rs.start;return[u?"Why the Moon isn't setting":"Why the Moon isn't rising",[`It's the same trick as the midnight Sun. Right now the Moon is on the side of its orbit that sits far to the ${N===u?'north':'south'}.`,`Watch the pink circle. That's the path you ride as Earth spins, and today ${u?'every bit of it can see the Moon':'none of it can see the Moon'}.`,'The Sun takes a year to swing north and south. The Moon does it every month.']]}
  if(E<20||E>340)return['Where did the Moon go?',["It's between us and the Sun, more or less. The lit half faces away from you, and it's up in daylight right beside the Sun.",'You can find it by the thin ring in your sky.'+tilt]];
  if(E>160&&E<200)return['Why a full Moon is up all night',["Earth is between the Moon and the Sun, more or less. You're looking straight at the lit half.","Because it's opposite the Sun, it rises around sunset and sets around sunrise."+tilt]];
  if(Math.abs(E-90)<15||Math.abs(E-270)<15)return["Why you're seeing half a Moon",['The Moon is off to the side of the line between Earth and the Sun, so you see half of the lit side and half of the dark side.',E<180?"It's highest around sunset and sets around midnight.":"It rises around midnight and is highest around sunrise."]];
  return[litOf(q)<.5?"Why it's a crescent":"Why it's almost full",[`Half of the Moon is always in sunlight. From here, you can see ${Math.round(litOf(q)*100)}% of its face lit. The bright side always points at the Sun, even when the Sun has set.`,E<180?"It's growing toward full, and it rises later every day.":"It's shrinking toward new, and it rises later every day."]]}
function explain(){if(S.w)return worldWhy();if(S.ms)return rideWhy();const q=cur,L=daylight(q),p=S.place,N=p.lat>=0,dc=Math.asin(ecl2eq(q.d,q.e)[2])*R,noon=90-Math.abs(p.lat-dc),hemi=N?'Northern':'Southern',lean=(N?dc:-dc);let h,b=[];
  if(inE())[h,b]=evWhy();
  else if(S.sub==='moon'){[h,b]=explainMoon();if(S.noTilt)b.push("You also stood Earth straight up, so the Moon now stays close to the equator all month.")}
  else if(many()){if(S.mode==='year'){h='Why planets back up';b=['Each box follows one planet against the stars for this year. Orange is where it slides backward.','Outer planets back up when Earth, on the inside track, passes them. Mercury and Venus do it when they pass us.','No planet ever really turns around. It only looks that way from a moving Earth.','Each box is zoomed in by a different amount. Neptune crawls about 2° in a year, while Mars can cross half the sky. Tap a box to see that planet alone.']}
    else{h='The whole family';b=["All the planets orbit in nearly the same flat plane. From here that plane looks like a line across the sky, so every planet follows almost the same path.",'Names at the edge of your sky are planets that are up, just not where you are facing. Drag to turn.',squeezeWant()<1?'In Orbit, distances are squeezed. Neptune is about 78 times farther from the Sun than Mercury, so at true scale the inner planets would vanish into the Sun. Directions from the Sun stay right.':'In Orbit, a dotted line runs from Earth through each planet to the stars behind it.','In Close-up, each planet is zoomed in on its own, so you can\'t compare their sizes there. Tap one to see it alone.']}}
  else if(S.sub==='planets'){const n=S.pl,inner=PL[n].a<1;if(S.mode==='year'){h=`Why ${n} backs up`;b=[inner?`${n} circles the Sun faster than we do. Each time it laps us, it swings across from one side of the Sun to the other, and for a few weeks it slides backward against the stars.`:`Earth is on the inside track and moves faster. Every so often we pass ${n}, and it seems to slide backward, like a slower car does when you overtake it.`,`${n} never really turns around. Look at the orbit view: the dotted line from Earth through ${n} is what swings back.`,'The orange part of the path is where it backs up.']}
    else{h=`Finding ${n}`;b=[`${n} is ${PL[n].mean}.`,"The planets all orbit in nearly the same flat plane. That's why you always find them along the same path the Sun and Moon take across the sky.",'Close-up shows it the way a telescope would, with the right side lit and its size today compared with its biggest.']}}
  else if(S.sub==='stars'){if(S.mode==='year'){const s=WOB[S.star];h='Two ways a star can wobble';b=['Parallax is about where Earth is. We look at the star from one side of our orbit, then the other, so a nearby star shifts a little. The closer it is, the bigger the shift.',"Aberration is about how fast Earth moves. Like rain slanting toward you when you run, starlight slants toward the way we're going. It doesn't depend on distance, so every star does it by about 20.5″.",`For ${s.n}, aberration is ${s.px>=20?Math.round(20.5/(s.px/1000)):'far'} times bigger than parallax. The two circles are zoomed in by different amounts so you can see both.`,'They are also a quarter of a year out of step, because Earth is always moving sideways to the line from the Sun.']}
    else{h='Why stars draw circles';b=["The stars aren't moving. You are. Earth spins once a day, so every star seems to circle the point that Earth's axis aims at, 15° every hour.",S.place.lat>1?`From the north, that point is almost exactly at Polaris, so Polaris barely moves. It sits as high as your latitude: ${Math.round(S.place.lat)}° up.`:S.place.lat<-1?"From the south, there is no bright star at that point, and the circles run the other way. Polaris is below your horizon.":'On the equator, both ends of the axis sit on the horizon, so stars rise straight up and set straight down.','Change the latitude in the place list and watch the circles tip.']}}
  else if(S.noTilt){h='No tilt, no seasons';b=['You stood Earth straight up. Now nearly every place gets about 12 hours of daylight, every single day.',Math.abs(p.lat)>89?'At the pole, the Sun rolls around the horizon all year and never climbs.':'The Sun reaches the same height at midday all year, so there is no summer and no winter.']}
  else if(S.mode==='year'){h='Why the Sun draws a figure 8';b=['Each dot is the Sun at the same clock time on a different day. It never lands in quite the same spot.',"Up and down comes from Earth's tilt: your half of the globe leans toward the Sun, then away. Side to side comes from the tilt too, plus an orbit that isn't a perfect circle, so the Sun runs a little ahead of your clock, then a little behind.",S.round?'With a perfectly round orbit, only the tilt is left, and the two loops come out even.':'The clock here ignores daylight saving, so it really is the same time every day.']}
  else if(L>=24){h="Why the Sun isn't setting";b=[`Earth's axis always leans the same way in space. Right now that tips the ${N?'north':'south'} end toward the Sun.`,"Watch the pink circle in the close-up. That's the path you ride as Earth spins, and today all of it stays in the light."]}
  else if(L<=0){h="Why the Sun isn't rising";b=[`Earth's axis always leans the same way in space. Right now that tips the ${N?'north':'south'} end away from the Sun.`,"Watch the pink circle in the close-up. That's the path you ride as Earth spins, and today all of it stays in the dark."]}
  else if(Math.abs(p.lat)<8){h='Why days barely change here';b=[`Near the equator, the pink circle you ride is always split almost evenly between light and dark. Today brings ${dur(L)} of daylight, and it's close to that all year.`]}
  else if(Math.abs(dc)<3){h='Why day and night are nearly even';b=["Earth is side-on to the Sun right now, so neither end leans toward it. The line between day and night runs almost pole to pole.",`Every place on Earth gets about 12 hours of daylight. You get ${dur(L)}.`]}
  else{const t=lean>0;h=t?'Why the Sun climbs high right now':'Why the Sun stays low right now';b=[`Earth's axis leans about 23.4° and always points the same way. At this point in the orbit, the ${hemi} Hemisphere leans ${t?'toward':'away from'} the Sun.`,`So the Sun gets ${noon>=88?'almost straight overhead':`no higher than ${Math.round(noon)}°`} today, and you get ${dur(L)} of daylight. Half an orbit from now, it flips.`]}
  if(S.round&&S.mode!=='year')b.push(S.sub==='moon'?"You also made Earth's orbit a perfect circle. The Moon's own orbit hasn't changed.":'You also made the orbit a perfect circle. Switch to Year to see what that changes.');
  if(S.geo)b.push(`Earth fixed is on, so the camera is riding along with the spinning globe. That's why the ${S.sub==='moon'?'Moon':'Sun'} seems to circle you. Your sky is identical either way.`);
  $('#whyH').textContent=h;$('#whyB').innerHTML=b.map(t=>`<p>${t}</p>`).join('');
  $('#tours').innerHTML=TOURS[S.sub].map((t,i)=>`<button class="line" data-i="${i}"><span>${t[0]}<small>${t[1]}</small></span><svg width="18" height="18" viewBox="0 0 24 24" style="flex:none;opacity:.55"><path d="M9 5l7 7-7 7"/></svg></button>`).join('')}
// next local day the Sun or Moon never sets (or never rises) here
function nextAll(up){const was=S.mode;let hit=null;const p=S.place,o=tzOff(S.t,p),a=Math.floor((S.t+o)/DAY)*DAY-o;
  for(let n=1;n<=400&&!hit;n++){const m=sunRaw(a+(n+.5)*DAY),w=ecl2eq(S.sub==='moon'?norm(moonOf(m)):m.d,m.e),dc=Math.asin(w[2])*R*(up?1:-1)*(p.lat<0?-1:1);if(dc+Math.abs(p.lat)<(up?86:87))continue;
    const s=a+n*DAY,z=tzOff(s+DAY/2,p),d=Math.floor((s+DAY/2+z)/DAY)*DAY-z;let ok=true;for(let i=0;i<=48&&ok;i++){const q=sunRaw(d+i*18e5);ok=altOf(body(q))>-.8333===up}if(ok)hit=d}return hit}
const evening=()=>{const q=now();if(altOf(q.v)<-8)return;const d=loc();for(let m=1020;m<1430;m+=15){const t=fromLocal(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),m),z=sunRaw(t);if(altOf(enu(z.d,z))<-10){setT(t);S.live=false;return true}}};
const TOURS={planets:[['Watch Mars back up','January to April 2027',()=>{setPls(['Mars']);mode('day');setT(Date.UTC(2026,11,5,20));mode('year');S.view=0}],['Saturn, rings and all','Through a telescope',()=>{setPls(['Saturn']);mode('day');S.view=1}],['Venus as a crescent','It has phases, like the Moon',()=>{setPls(['Venus']);mode('day');setT(Date.UTC(2026,8,20,20));mode('year');S.view=1}],['All seven at once','The whole solar system, squeezed to fit',()=>{setPls(PN);mode('day');S.view=0}]],
 stars:[['Star trails around Polaris','A whole night from Los Angeles',()=>{mode('day');go(TOP[0],true);S.trail=2;evening();S.view=1}],['The southern sky','Circles with nothing in the middle, from Sydney',()=>{mode('day');go(TOP[4],true);S.trail=3;evening();S.view=1}],['Straight up on the equator','Stars rise and set like elevators',()=>{mode('day');go(TOP[3],true);S.face='90';evening();S.view=1}],['Parallax and aberration','Proxima Centauri over a year',()=>{S.star=0;mode('year');S.view=0}]],
 sun:[['The midnight Sun in Antarctica','Watch it circle without setting',()=>{const y=loc().getUTCFullYear();mode('day');go(TOP[6],true);setT(fromLocal(y,11,21,18*60));S.view=1}],
  ['A year of noons in Los Angeles','Watch the figure 8 fill in',()=>{const y=loc().getUTCFullYear();mode('day');go(TOP[0],true);setT(fromLocal(y,0,1,12*60));mode('year');S.view=0}],
  ['The Sun straight overhead','The equator, at the March equinox',()=>{const y=loc().getUTCFullYear();mode('day');go(TOP[3],true);setT(fromLocal(y,2,20,8*60));S.view=1}],['A solar eclipse','Pick from the ones coming up',0,'solar']],
 moon:[["The Moon that won't set",'Svalbard, on the next day it stays up',()=>{mode('day');go(TOP[7],true);const d=nextAll(true);if(d)setT(d+DAY/4);S.view=1}],
  ['A month of evenings in Los Angeles','Watch it grow, cross the sky and leave',()=>{mode('day');go(TOP[0],true);const n=+A.SearchMoonPhase(0,new Date(S.t),32).date,l=new Date(n+tzOff(n,S.place));setT(fromLocal(l.getUTCFullYear(),l.getUTCMonth(),l.getUTCDate()+1,19*60));mode('year');S.view=1}],
  ['An upside-down Moon','The next full Moon, from Sydney',()=>{mode('day');go(TOP[4],true);const n=+A.SearchMoonPhase(180,new Date(S.t),32).date,l=new Date(n+tzOff(n,S.place));setT(fromLocal(l.getUTCFullYear(),l.getUTCMonth(),l.getUTCDate(),20*60));S.view=1}],['The Sun and an eclipsed Moon, both up','Pick a selenelion',0,'sel']]};
$('#tours').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.more==='w')return openWorlds();if(b.dataset.more){listMis();sheet('sMis');return}const T=TOURS[S.sub][+b.dataset.i];S.find=null;if(T[3]){tab=T[3];listEv();sheet('sEcl');return}S.live=false;S.acc=0;S.noTilt=S.round=false;S.face='auto';if(S.ev){const u=S.sub;endEv();S.sub=u;S.mkT=u==='moon'?1:0}TOURS[S.sub][+b.dataset.i][2]();S.playing=true;S.speed=1;sheet(null);sync()};

/*STARS*/
/*FLIGHTS*/
/*ORBIT*/
/*MISSIONS*/
/*SHIPS*/
/*MOONS*/
/*WORLDS*/
/*UPDATE*/

/* ---------- eclipses ---------- */
const ER=23481.07,RSUN=109.2,RMOON=.2725;
const inE=()=>!!S.ev&&S.mode==='ecl';
// how big and how far apart the Sun and Moon really look from here, in degrees
function discs(q,p=S.place){const v=enu(moonOf(q),q,p);v[2]-=1;const m=norm(v),s=enu(q.d,q,p),rm=Math.asin(RMOON/len(v))*R,rs=.26656/q.r,sep=2*Math.asin(Math.min(1,len(sub(m,s))/2))*R;return{m,s,rm,rs,sep}}
function covered({rm,rs,sep}){if(sep>=rm+rs)return 0;if(sep<=Math.abs(rm-rs))return rm>=rs?1:(rm/rs)**2;const a=Math.acos(clamp((sep*sep+rs*rs-rm*rm)/(2*sep*rs),-1,1)),b=Math.acos(clamp((sep*sep+rm*rm-rs*rs)/(2*sep*rm),-1,1));return(rs*rs*(a-Math.sin(2*a)/2)+rm*rm*(b-Math.sin(2*b)/2))/(Math.PI*rs*rs)}
// Earth's shadow where the Moon is, in Earth radii
function shade(q){const m=moonOf(q),a=-dot(m,q.d),off=add(m,mul(q.d,a)),ds=q.r*ER;return{a,off,u:1.01-a*(RSUN-1)/ds,p:1.01+a*(RSUN+1)/ds,ax:mul(q.d,-1)}}
function inShade(q){const s=shade(q);if(s.a<0)return 0;return clamp((s.u+RMOON-len(s.off))/(2*RMOON),0,1.5)}
// where the center of the Moon's shadow touches Earth
function touch(q){const m=moonOf(q),ax=norm(sub(m,mul(q.d,q.r*ER))),b=dot(m,ax),c=dot(m,m)-1,d=b*b-c;return d<0?null:add(m,mul(ax,-b-Math.sqrt(d)))}
const toLL=(v,q)=>{const w=norm(toBody(v,q));return[Math.asin(clamp(w[2],-1,1))*R,Math.atan2(w[1],w[0])*R]};
const KIND={solar:{total:'Total solar eclipse',annular:'Annular solar eclipse, a ring of fire',partial:'Partial solar eclipse',hybrid:'Hybrid solar eclipse'},lunar:{total:'Total lunar eclipse',partial:'Partial lunar eclipse',penumbral:'Penumbral lunar eclipse'}};
const solarEv=e=>({k:'solar',t:+e.peak.date,type:e.kind,lat:e.latitude,lon:e.longitude,rim:e.kind==='partial'?rimKind(e):''});
// a few times a century the center of the Moon's shadow just misses Earth, but its edge still brushes the rim. The library calls those partial
function rimKind(e){if(e.distance>6600)return'';const t=e.peak,m=A.GeoMoon(t),s=A.GeoVector('Sun',t,true),v=a=>[a.x*AUK,a.y*AUK,a.z*AUK],M=v(m),d=sub(v(s),M),D1=len(d),u=mul(d,1/D1),h=dot(M,u),P=sub(M,mul(u,h)),q=len(P),Re=6378.137*(1-(P[2]/q)**2/298.257),r=1738.1-h*(696000-1738.1)/D1;return q<Re+Math.abs(r)?(r>0?'total':'annular'):''}
const lunarEv=e=>({k:'lunar',t:+e.peak.date,type:e.kind,pen:e.sd_penum,par:e.sd_partial,tot:e.sd_total});
const UPL=-.8333;
function bothUp(p,a,b,stepMs,lim=UPL){let r=null;for(let t=a;t<=b;t+=stepMs){const q=raw(t),d=enu(q.d,q,p);if(altOf(d)<lim)continue;const v=enu(moonOf(q),q,p);v[2]-=1;if(altOf(norm(v))<lim)continue;if(!r)r=[t,t];r[1]=t}return r}
const rawc=new Map(),raw=t=>{let q=rawc.get(t);if(!q){if(rawc.size>9000)rawc.clear();q=sunRaw(t);rawc.set(t,q)}return q};
// a selenelion: the Moon in Earth's shadow while the Sun is up too
function findSel(e,home){const par=e.par*6e4,tot=e.tot*6e4,a=Math.ceil((e.t-par)/12e4)*12e4,b=e.t+par,score=p=>{const w=bothUp(p,a,b,12e4);if(!w)return 0;const o=Math.max(0,Math.min(w[1],e.t+tot)-Math.max(w[0],e.t-tot));if(!tot){const c=Math.max(inShade(raw(w[0])),inShade(raw(w[1])));return c<.02?0:1+(w[1]-w[0])/6e4+400*c}return 1+(w[1]-w[0])/6e4+(tot?(w[1]>=e.t-tot&&w[0]<=e.t+tot?40+o/6e4*8:0):20*inShade(raw(w[0])))};
  let p=home,s=score(home),here=s>0;if(!here){for(const c of ALL){if(Math.abs(c.lat)>80)continue;const z=score(c);if(z>s){s=z;p=c}}
    if(!s){const q=raw(a+Math.round((e.t-a)/12e4)*12e4),L=toLL(q.d,q);for(let i=0;i<360;i+=3){const d=dest(L[0],L[1],i,10007);if(Math.abs(d[0])>66)continue;const c=P('',d[0],w180(d[1]),'');const z=score(c)*(seaPx&&seaAt(c.lat,c.lon)>.5?.5:1);if(z>s){s=z;p=c}}if(!s)return null;p=placeAt(p.lat,p.lon)}}
  const w=bothUp(p,e.t-par,e.t+par,1e4);if(!w)return null;return{...e,k:'sel',here,at:p,w,cov:inShade(sunRaw((w[0]+w[1])/2))}}
// without air to bend the light, how long is the gap when neither is up?
function gapNoAir(ev,p){let sun=[],moon=[];for(let t=ev.w[0]-18e5;t<=ev.w[1]+18e5;t+=1e4){const q=sunRaw(t),v=enu(moonOf(q),q,p);v[2]-=1;if(altOf(enu(q.d,q,p))>-.2667)sun.push(t);if(altOf(norm(v))>-.2667)moon.push(t)}
  if(!sun.length||!moon.length)return 0;const g=Math.max(sun[0]-moon[moon.length-1],moon[0]-sun[sun.length-1]);return g/6e4}
function win(){const e=S.ev,p=S.place;return once('win',e.k+e.t+p.lat+','+p.lon,()=>{
  if(e.k==='sel'){const w=bothUp(p,e.t-e.par*6e4,e.t+e.par*6e4,1e4);if(w)return{a:w[0]-6e5,b:w[1]+6e5,w,seen:true,marks:[[w[0],'Both up'],[w[1],w[1]-w[0]>3e5?'until':'']]};}
  if(e.k!=='solar'){const h=(e.type==='penumbral'?e.pen:e.par)*6e4,m=e.type==='total'?[[e.t-h,''],[e.t-e.tot*6e4,'Total'],[e.t+e.tot*6e4,'until']]:[[e.t-h,'Starts'],[e.t+h,'Ends']];let seen=false;for(let t=e.t-h;t<=e.t+h;t+=6e5){const q=sunRaw(t),v=enu(moonOf(q),q,p);v[2]-=1;if(altOf(norm(v))>UPL)seen=true}return{a:e.t-h-12e5,b:e.t+h+12e5,marks:m,seen}}
  const l=local(e,p);if(!l)return{a:e.t-54e5,b:e.t+54e5,marks:[],seen:false};const m=[[l.a,'']];if(l.c)m.push([l.c,l.type==='total'?'Total':'Ring'],[l.d,'']);else m.push([l.t,'Most']);m.push([l.b,'']);return{a:l.a-6e5,b:l.b+6e5,marks:m,seen:true,l}})}
function local(e,p){const o=new A.Observer(clamp(p.lat,-89.99,89.99),p.lon,0),l=A.SearchLocalSolarEclipse(new Date(e.t-DAY*.6),o);if(Math.abs(+l.peak.time.date-e.t)>DAY*.6)return null;if(Math.max(l.partial_begin.altitude,l.partial_end.altitude,l.peak.altitude)<0)return null;
  let mx=0;for(let t=+l.partial_begin.time.date;t<=+l.partial_end.time.date;t+=3e5){const q=sunRaw(t),d=discs(q,p);if(altOf(d.s)>UPL)mx=Math.max(mx,covered(d))}if(l.peak.altitude>-.8)mx=Math.max(mx,l.obscuration);
  return{a:+l.partial_begin.time.date,b:+l.partial_end.time.date,t:+l.peak.time.date,c:l.total_begin&&+l.total_begin.time.date,d:l.total_end&&+l.total_end.time.date,type:l.kind,mx,alt:l.peak.altitude}}
function bestSpot(e){if(e.k==='sel')return e.at;if(e.k==='solar'){if(isFinite(e.lat)&&isFinite(e.lon))return placeAt(e.lat,e.lon);let b=ALL[0],s=-1;for(const c of ALL){const d=discs(raw(e.t),c),z=altOf(d.s)>1?covered(d):0;if(z>s){s=z;b=c}}
    if(s<=0){for(let i=0;i<360;i+=6){const q=raw(e.t),L=toLL(q.d,q),d=dest(L[0],L[1],i,9500),c=P('',d[0],w180(d[1]),''),z=covered(discs(q,c));if(z>s){s=z;b=c}}b=placeAt(b.lat,b.lon)}return b}
  let b=ALL[0],s=-9;for(const c of ALL){const q=raw(e.t),v=enu(moonOf(q),q,c),z=v[2]-Math.abs(v[2]/60-.6)*8*(c.city?1:1.2);if(v[2]>8&&z>s){s=z;b=c}}return b}
function startEv(e,at){leaveShip();leaveWorld();const home=S.home||S.place;S.home=home;S.ev=e;S.live=false;S.noTilt=S.round=false;S.acc=0;if(S.mode==='year')S.mode='day';S.mode='ecl';S.sub=e.k==='solar'?'sun':'moon';S.mkT=1;S.ekT=1;S.view=1;S.face='auto';
  let p=at;if(!p){p=home;const q=raw(e.t),v=enu(moonOf(q),q,home);if(e.k==='solar'||e.k==='sel'?!(e.k==='sel'&&e.here):v[2]<6)p=bestSpot(e)}
  go(p,true);const w=win();setT(w.a);S.speed=1;S.playing=true;lastTrack='';sheet(null);sync();
  if(p!==home&&!at)toast(`Showing it from ${p.n.replace(/^N(?=ear)/,'n')}`,`Use ${home.n.replace(/^Near /,'')}`,()=>startEv(e,home))}
function endEv(){if(!S.ev)return;S.ev=null;S.ekT=0;if(S.mode==='ecl')S.mode='day';S.mkT=S.sub==='moon'?1:0;S.playing=false;const h=S.home;S.home=null;if(h&&h!==S.place)go(h,true)}
/* the list */
let tab='solar',span=[0,8],job=0,past=false,pickd=null,dec=Math.floor(new Date().getUTCFullYear()/10)*10;
const DECS=Array.from({length:11},(_,i)=>dec-i*10);
function listEv(){const n=++job,box=$('#elist'),home=S.home||S.place,y=864e5*365.25,from=pickd?pickd.y?Date.UTC(pickd.y,0,1):pickd.t-550*DAY:past?Date.UTC(dec,0,1):Date.now()-DAY,to=pickd?pickd.y?Date.UTC(pickd.y+1,0,1):pickd.t+550*DAY:past?Math.min(Date.UTC(dec+10,0,1),Date.now()-DAY):Date.now()+span[1]*y,rows=[];box.innerHTML='';$$('#pseg button').forEach(b=>b.setAttribute('aria-pressed',!pickd&&!!+b.dataset.p===past));$('#late').hidden=past||!!pickd;const dc=$('#decs');dc.hidden=!past||!!pickd;if(!dc.children.length)dc.innerHTML=DECS.map(d=>`<button data-d="${d}">${d}s</button>`).join('');[...dc.children].forEach(b=>b.setAttribute('aria-pressed',+b.dataset.d===dec));$$('#eseg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===tab));
  $('#enote').textContent=pickd?pickd.y?`${{solar:'Solar',lunar:'Lunar',sel:'Selenelion'}[tab]} eclipses in ${pickd.y}`.replace('Selenelion eclipses','Selenelions'):`Around ${new Date(pickd.t).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'})}`:{solar:'The Moon passes in front of the Sun. Pick one to watch it from the best spot on Earth.',lunar:"The Moon passes through Earth's shadow. Anyone on the night side can see it.",sel:"The eclipsed Moon and the Sun, both above the horizon at once. It only lasts a few minutes, at sunrise or sunset. Pick one to go where it happens."}[tab];
  const g=document.createElement('div');g.className='group';if(past&&!pickd)g.innerHTML='<div class="line">Finding them…</div>';box.append(g);let e=tab==='solar'?A.SearchGlobalSolarEclipse(new Date(from)):A.SearchLunarEclipse(new Date(from));
  const step=()=>{if(n!==job)return;const t0=performance.now();while(performance.now()-t0<24){if(+e.peak.date>to){if(past&&!pickd)g.replaceChildren(...rows.map(r=>r.b).reverse());if(!g.children.length)g.innerHTML=`<div class="line">None in ${pickd&&pickd.y||'these years'}</div>`;else if(pickd&&pickd.t){const c=rows.reduce((a,r)=>Math.abs(r.t-pickd.t)<Math.abs(a.t-pickd.t)?r:a),i=document.createElement('small');i.className='near';i.textContent='Closest to your date';c.b.firstChild.append(i);c.b.scrollIntoView({block:'center'})}return}
      let v=tab==='solar'?solarEv(e):lunarEv(e);const d=new Date(v.t+tzOff(v.t,home)),date=`${MON[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;let s='',ok=true;const hn=home.n.replace(/^Near /,'');
      if(tab==='solar'){const l=local(v,home);s=l&&l.mx>.005?`${Math.round(l.mx*100)}% covered from ${hn}`:`Not visible from ${hn}`}
      else if(tab==='lunar'){const h=(v.type==='penumbral'?v.pen:v.par)*6e4;let a=0;for(let i=-4;i<=4;i++){const q=raw(v.t+i*h/4),w=enu(moonOf(q),q,home);if(w[2]>1)a++}s=v.type==='penumbral'?'A faint dimming, easy to miss':a===9?`All of it visible from ${hn}`:a?`Part of it visible from ${hn}`:`Not visible from ${hn}`}
      else{ok=v.type!=='penumbral'&&(v=findSel(v,home));if(ok){const m=(v.w[1]-v.w[0])/6e4;s=`${v.here?'Visible from '+hn:v.at.n}, ${m<1.5?'about a minute':'about '+Math.round(m)+' minutes'} with both up`}}
      if(ok){const b=document.createElement('button');b.className='line';b.innerHTML=`<span>${date}<small></small><small></small></span><svg width="18" height="18" viewBox="0 0 24 24" style="flex:none;opacity:.55"><path d="M9 5l7 7-7 7"/></svg>`;const sm=b.querySelectorAll('small');sm[0].textContent=tab==='sel'?(v.cov>=1?'Total lunar eclipse':`Moon ${Math.round(v.cov*100)}% in shadow`):v.rim?`${v.rim==='total'?'Total':'Annular'} solar eclipse, but only at the very edge of Earth`:KIND[v.k][v.type]||'Solar eclipse';sm[1].textContent=s;b.onclick=()=>{job++;if(S.ev)S.home=home;startEv(v)};rows.push({b,t:v.t});if(!past||pickd)g.append(b)}
      e=tab==='solar'?A.NextGlobalSolarEclipse(e.peak):A.NextLunarEclipse(e.peak)}setTimeout(step)};setTimeout(step,30)}
function evWords(q){const e=S.ev,W=win(),sa=altOf(q.v),ma=altOf(S.sub==='moon'?q.s:discs(q).m),deg=h=>{const v=h>-1?h+refr(h):h;return Math.abs(v)<9.95?Math.max(0,v).toFixed(1):Math.round(v)};
  if(e.k==='solar'){const c=covered(discs(q)),up=sa>UPL;return[!W.seen?"This eclipse can't be seen from here":!up?'The Sun is below the horizon':c>=1?'Total eclipse':c<=0?"The Moon hasn't reached the Sun":discs(q).sep<discs(q).rs-discs(q).rm?'A ring of fire':`${Math.max(1,Math.min(99,Math.round(c*100)))}% of the Sun is covered`,up?`The Sun is ${Math.round(sa+refr(sa))}° up, ${dirW(azOf(q.v))}`:'Tap the place name to move']}
  const f=inShade(q),s=shade(q),pen=len(s.off)<s.p+RMOON,up=ma>UPL,sh=f>=1?'Totally eclipsed':f>0?`${Math.max(1,Math.round(f*100))}% in Earth's shadow`:pen?'In the faint outer shadow':'Not in shadow yet';
  if(e.k==='sel')return[sa>UPL&&up?'Both are up':sa>UPL?'Only the Sun is up':up?'Only the Moon is up':'Neither is up',`${sa>UPL?`Sun ${deg(sa)}° up`:W.w&&S.t<W.w[0]?"Sun hasn't risen":'Sun has set'}, ${up?`Moon ${deg(ma)}° up`:W.w&&S.t<W.w[0]?"Moon hasn't risen":'Moon has set'}`];
  return[up?sh:'The Moon is below the horizon',up?`The Moon is ${Math.round(ma+refr(ma))}° up, ${dirW(azOf(q.s))}`:sh]}
function evWhy(){const e=S.ev,p=S.place;if(e.k==='solar')return[e.type==='annular'?'Why it leaves a ring':e.type==='partial'?'Why it only takes a bite':'Why the Sun goes dark',["The Moon is passing between Earth and the Sun, and its shadow is sliding across the globe. The Sun is about 400 times wider than the Moon but also about 400 times farther away, so they look almost the same size.",e.type==='annular'?"The Moon's distance changes. This time it's a little too far away to cover the whole Sun, so a bright ring is left.":e.type==='partial'?'This time the darkest part of the shadow misses Earth completely, so nobody gets a total eclipse.':'Only the narrow track on the globe gets the full show. Everyone around it sees a partial eclipse.',"It doesn't happen every month because the Moon's orbit is tilted about 5° to ours. Most months its shadow misses us."]];
  const sh=["Earth is between the Sun and the Moon, and the Moon is moving through our shadow.","It turns copper because the only sunlight reaching it has skimmed through Earth's air, which scatters away the blue. That's every sunrise and sunset on Earth, all at once."];
  if(e.k==='lunar')return[e.type==='penumbral'?'Why it barely dims':'Why the Moon turns red',e.type==='penumbral'?["The Moon only passes through the faint outer part of Earth's shadow, where the Sun is partly blocked. It gets a little gray, and that's about it."]:sh];
  const W=win(),g=W.w?gapNoAir({...e,w:W.w},p):0,m=W.w?(W.w[1]-W.w[0])/6e4:0;return['How both can be up at once',["It looks impossible. In a lunar eclipse the Sun and Moon are on opposite sides of Earth, so when one rises, the other should be setting.","Air is the reason. It bends light around the curve of Earth and lifts anything on the horizon by about half a degree, a bit more than the Sun's own width. So you see both of them slightly before they rise or after they set.",W.w?`Here they share the sky for ${m<1.5?'about a minute':`about ${Math.round(m)} minutes`}.${g>.3?` Take away the air and there would be a gap of about ${Math.max(1,Math.round(g))} ${Math.round(g)>1?'minutes':'minute'} with neither one up.`:' This time they are also a little off a perfectly straight line, which helps.'}`:"From this spot, the timing doesn't work. Pick it from the list again to go where it does.","They are drawn much larger than life here. The hills are left out, because you need a clear horizon both ways."]]}

/* ---------- actions ---------- */
function go(p,quiet){const same=S.mode==='year'?S.t+off():null;S.place=p;if(same!==null){S.yOff=tzOff(S.t,p);setT(same-S.yOff)}
  if(S.geo)S.gyaw=p.lon*D+.55;S.cam[1].pitch=clamp(p.lat/90*.75,-.62,.62)||.2;S.cam[2].pitch=p.lat<-8?-.34:.36;if(S.ev){const c=S.cam[3];c.zoom=1;c.yaw=S.ev.k==='solar'?2.12:1.3;c.pitch=S.ev.k==='solar'?clamp(p.lat/90*.6,-.4,.4)||.2:.24;if(S.mode==='ecl'&&S.view){lastTrack=''}}if(S.face==='free')S.face='auto';poke();sync()}
function mode(m){if(S.sub==='stars'&&m==='year')S.view=0;if(S.sub==='stars'&&m==='day')S.view=1;if(S.ev){if(m==='year')m='ecl';if(m===S.mode)return;S.mode=m;if(m==='ecl'){const w=win();if(S.t<w.a||S.t>w.b)setT(w.a)}lastTrack='';sync();return}if(m===S.mode)return;if(m==='year'){S.yOff=tzOff(S.t,S.place);S.mode=m;S.live=false;noonFix()}
  else{const l=loc();S.mode=m;setT(fromLocal(l.getUTCFullYear(),l.getUTCMonth(),l.getUTCDate(),l.getUTCHours()*60+l.getUTCMinutes()))}
  S.acc=0;if(S.face==='free')S.face='auto';lastTrack='';sync()}
function noonFix(){if(S.sub!=='sun'||S.mode!=='year')return;const q0=sunRaw(S.t);if(altOf(enu(q0.d,q0))>=0)return;const d=loc(),t=fromLocal(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),720),q=sunRaw(t);if(altOf(enu(q.d,q))>0){setT(t);toast('Set to noon so the Sun is up')}}
const NAMES={mis:'Missions',wld:'Other worlds',sun:'Sun',moon:'Moon',planets:'Planets',stars:'Stars',ecl:'Eclipses'};
function subject(b){if(b==='mis'){listMis();sheet('sMis');return}if(b==='wld'){openWorlds();return}if(b!=='ecl')leaveWorld();if(S.ms&&b!=='ecl')leaveShip();S.find=null;if(S.face==='find')S.face='auto';if(b==='planets'||b==='stars'){if(S.ev)endEv();if(b!==S.sub){S.sub=b;S.cam[1].yaw=b==='stars'?.7:2.2;S.cam[1].zoom=b==='stars'?.72:1;S.mkT=0;S.acc=0;S.face='auto';if(b==='stars'&&S.mode==='year')S.view=0;if(S.mode==='day'&&evening())toast('Set to this evening, after dark');lastTrack='';sync()}return}if(b==='ecl'){listEv();sheet('sEcl');return}if(S.ev){endEv();lastTrack=''}else if(b===S.sub)return;S.sub=b;S.cam[1].yaw=2.2;S.cam[1].zoom=1;S.mkT=b==='moon'?1:0;S.acc=0;if(S.face==='free')S.face='auto';noonFix();lastTrack='';sync()}
// between daily steps, Earth and the Moon glide on while the clock holds still
const now=()=>{const f=S.mode==='year'?S.acc:0,q=sunRaw(S.t+f*DAY);q.th-=f*TAU;q.v=enu(q.d,q);q.s=body(q);return q};
const PLAY='<svg width="24" height="24" viewBox="0 0 24 24"><path d="M8 5.2v13.6c0 .9 1 1.4 1.7.9l10-6.8c.7-.4.7-1.4 0-1.8l-10-6.8C9 3.800 8 4.300 8 5.200z"/></svg>',PAUSE='<svg width="24" height="24" viewBox="0 0 24 24"><rect x="6.500" y="4.500" width="4" height="15" rx="1.400"/><rect x="13.500" y="4.500" width="4" height="15" rx="1.400"/></svg>';
const BIG='<svg width="20" height="20" viewBox="0 0 24 24"><path d="M14 4.500h5.500V10M10 19.500H4.500V14M19 5l-5.500 5.500M5 19l5.500-5.500"/></svg>',SMALL='<svg width="20" height="20" viewBox="0 0 24 24"><path d="M19.500 10H14V4.500M4.500 14H10v5.500M14.500 9.500L20 4M9.500 14.500L4 20"/></svg>';
function sync(){$('#play').innerHTML=S.ms?AGAIN:S.playing?PAUSE:PLAY;$('#play').setAttribute('aria-label',S.ms?'Start over':S.playing?'Pause':'Play');
  $$('#modeseg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===S.mode));$('#modeseg').firstElementChild.textContent=S.sub==='stars'?'Night':'Day';$('#modeseg').lastElementChild.textContent=S.ev?'Eclipse':S.sub==='moon'?'Month':'Year';if(S.ev)$('#modeseg').lastElementChild.setAttribute('aria-pressed',S.mode==='ecl');{const k=S.w?'wld':S.ms?'mis':S.ev?'ecl':S.sub;$('#subj span').textContent=NAMES[k];$$('#blist button').forEach(b=>b.setAttribute('aria-current',b.dataset.b===k))}$$('#finds button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===S.find));$('#pS .scale').hidden=S.w?!!S.view||!w0(S.w.n):S.sub==='planets'&&!!S.view&&!S.ms&&S.pls.length<2;$$('#lens button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===S.lens));$$('#viewseg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===S.view));$$('#dirs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===S.face));
  $('#speed').textContent=(S.speed===.5?'½':S.speed===.25?'¼':S.speed)+'×';$('#speed').setAttribute('aria-label',`Speed ${S.speed} times. Change speed`);
  if(S.ms){$('#speed').textContent=RATES[S.mrate][0];$('#speed').setAttribute('aria-label',`${RATES[S.mrate][2]}. Change speed`)}
  {const wl=!!S.w;document.body.classList.toggle('world',wl)}{const m=!!S.ms,v=$$('#viewseg button');$('#viewseg').hidden=m&&!!S.ms.m.orb||!!S.w&&!w0(S.w.n);v[0].textContent=S.w?(S.w.n==='Moon'?'With Earth':'Moons'):m?'Whole trip':'Orbit';v[1].textContent=m?'Nearby':'Close-up';$('#modeseg').hidden=m||!!S.w;$('#nexts').hidden=!m&&!S.w;$('#dirs').hidden=m;$('#mdirs').hidden=!m;$('#shipb').hidden=!m;$('#shipb').setAttribute('aria-pressed',S.chase);$('#shipb').setAttribute('aria-label',S.chase?'Hide the ship':'Show the ship');document.body.classList.toggle('riding',m);$$('#mdirs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===S.look&&!S.myaw&&!S.mpit));$('#pS .scale').textContent=m&&S.view?'To scale':!S.w&&many()&&S.view?'Zoomed to fit':'Not to scale'}
  $$('[data-sw]').forEach(b=>b.setAttribute('aria-checked',!!S[b.dataset.sw]));
  const w=[S.noTilt&&'no tilt',S.round&&'round orbit'].filter(Boolean);$('#whatif').hidden=!w.length;$('#whatif span').textContent='What if: '+w.join(', ');$('#whatif').setAttribute('aria-label',`What if: ${w.join(', ')}. Back to reality`);
  $$('[data-full]').forEach(b=>{const on=S.splitT===+b.dataset.full;b.innerHTML=on?SMALL:BIG;b.setAttribute('aria-label',on?'Show both views':b.dataset.full==='1'?'Fill the screen with space':'Fill the screen with the sky')});poke();save()}
let tt;function toast(m,act,fn,ms){const t=$('#toast');t.firstChild.textContent=m;const b=t.lastChild;b.hidden=!act;b.textContent=act||'';b.onclick=()=>{t.classList.remove('on');fn&&fn()};t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),ms||(act?5000:2600))}
let svT;function save(){clearTimeout(svT);svT=setTimeout(()=>{const o={a:+S.place.lat.toFixed(3),o:+S.place.lon.toFixed(3),m:S.mode,v:S.view,t:Math.round(S.t),l:+S.live,g:+S.geo,s:+S.starsDay,n:+S.noTilt,r:+S.round,sp:+S.splitT.toFixed(2),w:S.sub,f:S.lens,p:S.pls.join('.')||'none',pv:1,ch:+S.chase,x:S.star,e:S.ev?S.ev.k+'.'+S.ev.t:'',q:S.ms?S.ms.m.id+'.'+S.mu.toFixed(4):'',j:S.w?[S.w.n,Math.round(S.w.lat),S.w.lon.toFixed(1)].join('_'):''};
  try{localStorage.setItem('earthandsky',JSON.stringify(o))}catch(e){}
  try{history.replaceState(null,'','#'+[...(o.j?['j']:[]),...(o.q?['q']:[]),...(o.e?['e']:[]),...(o.w==='planets'?['p']:o.w==='stars'?['x']:[]),'w','a','o','m','v','n','r','g'].map(k=>k+'='+o[k]).join('&')+(S.live?'':'&t='+o.t))}catch(e){}},500)}
function restore(){let o=null;const h=location.hash.slice(1);if(h.includes('a=')){o={};for(const kv of h.split('&')){const[k,v]=kv.split('=');o[k]='mwepfqj'.includes(k)?v:+v}o.l=o.t===undefined?1:0}
  else try{o=JSON.parse(localStorage.getItem('earthandsky'))}catch(e){}
  if(!o||!isFinite(o.a)||!isFinite(o.o))return;const p=ALL.find(c=>Math.abs(c.lat-o.a)<.02&&Math.abs(c.lon-o.o)<.02);S.place=p||placeAt(clamp(o.a,-90,90),clamp(o.o,-180,180));
  S.live=!!o.l;if(!S.live&&isFinite(o.t))S.t=clamp(o.t,T0,T1);S.view=S.k=o.v?1:0;S.geo=!!o.g;if(['nat','wide','fish'].includes(o.f))S.lens=o.f;if(o.p&&(o.pv||h.includes('a=')))setPls(String(o.p).split('.'));if(WOB[o.x])S.star=o.x;if(['moon','planets','stars'].includes(o.w)){S.sub=o.w;if(o.w==='moon')S.mk=S.mkT=1;S.gm=squeezeWant();S.Z=zWant()}S.starsDay=!!o.s;S.noTilt=!!o.n;S.round=!!o.r;if(isFinite(o.sp))S.split=S.splitT=clamp(o.sp,0,1);
  if(o.ch===0)S.chase=false;
  if(o.j)S.bootW=String(o.j).split('_');
  if(o.q){const[id,u]=[String(o.q).split('.')[0],+('0.'+(String(o.q).split('.')[2]||'0'))];S.boot=[id,String(o.q).split('.')[1]==='1'?1:u]}
  if(o.e){const[k,t]=String(o.e).split('.');try{let e=k==='solar'?solarEv(A.SearchGlobalSolarEclipse(new Date(+t-5*DAY))):lunarEv(A.SearchLunarEclipse(new Date(+t-5*DAY)));if(Math.abs(e.t-t)<DAY){if(k==='sel')e={...e,k:'sel',at:S.place};S.ev=e;S.sub=k==='solar'?'sun':'moon';S.mk=S.mkT=S.ek=S.ekT=1;if(o.m==='ecl')S.mode='ecl';const c=S.cam[3];c.yaw=k==='solar'?2.12:1.3;S.live=false}}catch(x){}}
  if(o.m==='year'){S.yOff=tzOff(S.t,S.place);S.mode='year';S.live=false}}

/* ---------- sheets ---------- */
let open=null,from=null;
function sheet(id){if(open){$('#'+open).classList.remove('on');$('#'+open).style.transform=''}const was=open;open=id;$('#scrim').classList.toggle('on',!!id);if(id){from=from&&was?from:document.activeElement;const s=$('#'+id);s.classList.add('on');s.querySelector('.body').scrollTop=0;s.tabIndex=-1;s.focus({preventScroll:true})}else if(from){from.focus({preventScroll:true});from=null}}
$('#scrim').onclick=()=>sheet(null);$$('.done').forEach(b=>b.onclick=()=>sheet(null));
$$('.sheet header').forEach(h=>{let y0=null,s=h.parentNode;h.onpointerdown=e=>{if(e.target.closest('button'))return;y0=e.clientY;h.setPointerCapture(e.pointerId);s.style.transition='none'};
  h.onpointermove=e=>{if(y0!==null)s.style.transform=`translateY(${Math.max(0,e.clientY-y0)}px)`};h.onpointerup=h.onpointercancel=e=>{if(y0===null)return;const d=e.clientY-y0;y0=null;s.style.transition='';s.style.transform='';if(d>70)sheet(null)}});
function listPlaces(){const f=$('#q').value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ø/g,'o'),nn=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ø/g,'o');
  const row=c=>`<button class="line" data-p="${ALL.indexOf(c)}" aria-current="${c===S.place}"><span>${c.n}</span><span class="v">${latS(c.lat)}</span></button>`;
  const hit=ALL.filter(c=>nn(c.n).includes(f));
  const wh=f?WN.filter(n=>nn(n).startsWith(f)):[];if(wh.length&&!hit.length)$('#plist').innerHTML=`<div class="group">${wh.map(worldRow).join('')}</div>`;else
  $('#plist').innerHTML=f?(hit.length?`<div class="group">${hit.map(row).join('')}</div>`:`<p>No match for that. Try a bigger city nearby, or close this and tap the globe in Close-up.</p>`)
   :`<div class="group"><div class="line lat"><div><label for="latr">Latitude</label><span class="v" id="latv"></span></div><input type="range" id="latr" min="-90" max="90" step="0.5"></div></div><p class="fine">Slide to travel north or south from where you are. You can also tap the globe in Close-up.</p><h3>Good places to start</h3><div class="group">${TOP.map(row).join('')}</div><div class="group" style="margin-top:16px"><button class="line" data-w="all"><span>Somewhere that isn't Earth<small>Mars, Saturn, the Moon and more</small></span><svg width="18" height="18" viewBox="0 0 24 24" style="flex:none;opacity:.55"><path d="M9 5l7 7-7 7"/></svg></button></div><h3>Cities</h3><div class="group">${CITY.map(row).join('')}</div>`;
  const r=$('#latr');if(r){r.value=S.place.lat;$('#latv').textContent=latS(S.place.lat);r.oninput=()=>{const v=+r.value,b=S.place;$('#latv').textContent=latS(v);go(P(v===90?'North Pole':v===-90?'South Pole':v===0?'The equator':`Latitude ${latS(v)}`,v,b.lon,b.tz),true)}}}
$('#q').oninput=listPlaces;$('#q').onkeydown=e=>{if(e.key==='Enter'){const b=$('#plist .group button');if(b&&$('#q').value)b.click()}};
$('#plist').onclick=e=>{const z=e.target.closest('[data-w]');if(z)return z.dataset.w==='all'?openWorlds():goWorld(z.dataset.w);const b=e.target.closest('[data-p]');if(b){go(ALL[+b.dataset.p]);sheet(null)}};
$('#place').onclick=()=>{if(S.w)return openWorlds();if(S.ms){listMis();sheet('sMis');return}if(loopMode()||wobMode()){listPick();sheet('sPick');return}$('#q').value='';listPlaces();sheet('sPlace')};
function fillWhen(){const d=loc(),y=d.getUTCFullYear(),z=n=>String(n).padStart(2,'0');$('#dIn').value=`${y}-${z(d.getUTCMonth()+1)}-${z(d.getUTCDate())}`;$('#tIn').value=`${z(d.getUTCHours())}:${z(d.getUTCMinutes())}`;$('#tzn').textContent=S.place.tz?`On the clock in ${S.place.n.replace(/^Near /,'')}`:'Approximate local time';
  const s=A.Seasons(y),N=S.place.lat>=0;$('#shH').textContent=`Turning points in ${y}`;
  if(S.sub==='moon'){$('#shH').textContent='Coming up';let t=new Date(S.t),q=A.SearchMoonQuarter(t),H='';for(let i=0;i<4;i++){const l=new Date(+q.time.date+tzOff(+q.time.date,S.place));H+=`<button class="line" data-ms="${+q.time.date}"><span>${['New Moon','First quarter','Full Moon','Last quarter'][q.quarter]}</span><span class="v">${MON[l.getUTCMonth()].slice(0,3)} ${l.getUTCDate()}</span></button>`;q=A.NextMoonQuarter(q)}$('#short').innerHTML=H+polar();return}
  $('#short').innerHTML=[['mar_equinox','March equinox'],['jun_solstice','June solstice'],['sep_equinox','September equinox'],['dec_solstice','December solstice']].map(([k,n])=>{const t=new Date(+s[k].date+tzOff(+s[k].date,S.place));return`<button class="line" data-md="${t.getUTCMonth()},${t.getUTCDate()}"><span>${n}</span><span class="v">${MON[t.getUTCMonth()].slice(0,3)} ${t.getUTCDate()}</span></button>`}).join('')+polar()}
function polar(){if(Math.abs(S.place.lat)<60)return'';return[true,false].map(u=>{const d=nextAll(u);if(!d)return'';const l=new Date(d+tzOff(d,S.place)+36e5);return`<button class="line" data-ms="${d+DAY/2}"><span>Next day the ${S.sub==='moon'?'Moon':'Sun'} ${u?'never sets':'never rises'} here</span><span class="v">${MON[l.getUTCMonth()].slice(0,3)} ${l.getUTCDate()}</span></button>`}).join('')}
$('#when').onclick=()=>{if(S.w){fillWhen();sheet('sWhen');return}if(S.ms){listStops();sheet('sPick');return}fillWhen();sheet('sWhen')};
const setLocal=()=>{const m=$('#dIn').value.match(/^(\d{4})-(\d\d)-(\d\d)$/),t=$('#tIn').value.match(/^(\d\d):(\d\d)/);if(!m||!t||+m[1]<1900||+m[1]>2100)return;S.live=false;if(S.mode==='ecl')S.mode='day';setT(fromLocal(+m[1],m[2]-1,+m[3],t[1]*60+ +t[2]));sync()};
$('#dIn').onchange=()=>{setLocal();if($('#dIn').value)fillWhen()};$('#tIn').onchange=setLocal;
$('#short').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.live=false;S.acc=0;if(S.ev&&S.mode==='ecl')S.mode='day';if(b.dataset.ms){const l=new Date(+b.dataset.ms+tzOff(+b.dataset.ms,S.place)),c=loc();setT(fromLocal(l.getUTCFullYear(),l.getUTCMonth(),l.getUTCDate(),c.getUTCHours()*60+c.getUTCMinutes()));sheet(null);sync();return}const[m,d]=b.dataset.md.split(',').map(Number),l=loc();setT(fromLocal(l.getUTCFullYear(),m,d,l.getUTCHours()*60+l.getUTCMinutes()));fillWhen();sheet(null);sync()};
$('#now').onclick=()=>{S.playing=false;if(S.ev)endEv();if(S.mode==='year')mode('day');S.live=true;setT(Date.now());sheet(null);sync()};
$('#more').onclick=()=>sheet('sMore');$('#why').onclick=()=>{explain();sheet('sWhy')};
$$('[data-sw]').forEach(b=>b.onclick=()=>{const k=b.dataset.sw;S[k]=!S[k];if(S.ev&&(S.noTilt||S.round)&&S.mode==='ecl'){S.mode='day';toast('Eclipses only work on the real Earth')}if(k==='geo'&&S.geo)S.gyaw=S.place.lon*D+.55;sync()});
$('#whatif').onclick=()=>{S.noTilt=S.round=false;sync();toast('Back to the real Earth')};

/* ---------- controls ---------- */
const AGAIN='<svg width="24" height="24" viewBox="0 0 24 24" style="fill:none;stroke:currentColor;stroke-width:2.4"><path d="M5.200 9.500A7.500 7.500 0 1 1 4.500 13"/><path d="M4.600 4.500v5.200h5.200"/></svg>';
function toggle(){if(S.ms){S.jump=null;S.playing=!S.playing;if(S.playing&&S.mu>=.9999)S.mu=0;sync();return}S.playing=!S.playing;if(S.playing&&inE()&&S.t>=win().b-2e3)S.t=win().a;S.live=false;sync()}
$('#play').onclick=()=>S.ms?startOver():toggle();$('#eseg').onclick=e=>{if(e.target.dataset.k){tab=e.target.dataset.k;listEv()}};$('#pseg').onclick=e=>{if(e.target.dataset.p){past=!!+e.target.dataset.p;setPick(null)}};
const setPick=p=>{pickd=p;if(!p||p.t)$('#yIn').value='';$('#yMsg').hidden=true;listEv()};
$('#yIn').oninput=()=>{const s=$('#yIn').value.replace(/\D/g,'').slice(0,4),y=+s;$('#yIn').value=s;if(s.length===4&&y>=1900&&y<=2100)setPick({y});else{$('#yMsg').hidden=s.length<4;if(!s&&pickd)setPick(null)}};$('#yIn').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
$('#yCal').onclick=e=>{const i=e.target;if(!i.value)i.value=new Date().toISOString().slice(0,10);try{i.showPicker()}catch{}};$('#yCal').onchange=()=>{const m=$('#yCal').value.match(/^(\d{4})-(\d\d)-(\d\d)$/);if(m&&+m[1]>=1900&&+m[1]<=2100)setPick({t:Date.UTC(+m[1],m[2]-1,+m[3],12)})};$('#decs').onclick=e=>{if(e.target.dataset.d){dec=+e.target.dataset.d;listEv()}};$('#late').onclick=()=>{span=[span[0],span[1]+8];listEv()};$('#mlist').onclick=e=>{const b=e.target.closest('[data-m]');if(b)board(b.dataset.m)};$('#nexts').onclick=()=>S.w?leaveWorld():toggle();$('#wlist').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;if(b.dataset.w==='Home'){leaveWorld();sheet(null)}else goWorld(b.dataset.w)};$('#shipb').onclick=()=>{S.chase=!S.chase;sync();toast(S.chase?'Following the ship':'Looking out the window')};$('#mdirs').onclick=e=>{if(e.target.dataset.k){S.look=e.target.dataset.k;S.myaw=S.mpit=0;S.mzoom=1;sync()}};
$('#subj').onclick=()=>sheet('sSubj');$('#blist').onclick=e=>{const b=e.target.closest('[data-b]');if(b){if(b.dataset.b!=='ecl'&&b.dataset.b!=='mis'&&b.dataset.b!=='wld')sheet(null);subject(b.dataset.b)}};$('#finds').onclick=e=>{if(e.target.dataset.t){setFind(e.target.dataset.t);if(S.find)$('#cbtn').click()}};
$('#pick').onclick=()=>{if(S.sub==='stars'&&!wobMode()){S.trail=(S.trail+1)%TRAILS.length;sync();return}listPick();sheet('sPick')};$('#klist').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.u){S.jump={a:S.mu,b:clamp(+b.dataset.u,0,1),k:0,s:5};S.playing=true;sheet(null);sync();return}if(b.dataset.tg||b.dataset.only||b.dataset.all){const n=b.dataset.tg;setPls(b.dataset.all?(+b.dataset.all?PN:[]):b.dataset.only?[b.dataset.only]:S.pls.includes(n)?S.pls.filter(k=>k!==n):[...S.pls,n]);markPls();sync();return}S.star=+b.dataset.i;S.zoomL=1;S.face='auto';S.find=null;V.init=false;lastTrack='';sheet(null);sync()};$('#lens').onclick=e=>{if(!e.target.dataset.l)return;S.lens=e.target.dataset.l;if(S.face==='free')S.face='auto';sync()};$('#speed').onclick=()=>{if(S.ms){S.mrate=(S.mrate+1)%RATES.length;S.jump=null;sync();return}const a=[.25,.5,1,2,4];S.speed=a[(a.indexOf(S.speed)+1)%5];sync()};
$('#modeseg').onclick=e=>e.target.dataset.m&&mode(e.target.dataset.m);$('#viewseg').onclick=e=>{if(e.target.dataset.v){S.view=+e.target.dataset.v;sync()}};
$$('[data-full]').forEach(b=>b.onclick=()=>{const f=+b.dataset.full;S.splitT=S.splitT===f?.5:f;sync()});
$('#cbtn').onclick=()=>{const o=$('#compass').classList.toggle('open');$('#cbtn').setAttribute('aria-expanded',o)};
$('#dirs').onclick=e=>{if(e.target.dataset.f){S.face=e.target.dataset.f;sync()}};
{const s=$('#scrub');let on=false;const mv=e=>{const r=s.getBoundingClientRect();scrubTo((e.clientX-r.left)/r.width)};
  s.onpointerdown=e=>{on=true;s.setPointerCapture(e.pointerId);s.classList.add('on');mv(e)};s.onpointermove=e=>on&&mv(e);s.onpointerup=s.onpointercancel=()=>{on=false;s.classList.remove('on');save()};
  s.onkeydown=e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!d)return;e.preventDefault();S.live=false;if(S.ms){scrubTo(S.mu+d*(e.shiftKey?.05:.005));return}setT(S.t+d*(inE()?(win().b-win().a)/100:S.mode==='day'?(e.shiftKey?36e5:6e5):(e.shiftKey?30:1)*DAY));save()}}
const sideways=()=>getComputedStyle($('#panes')).flexDirection==='row';
{const g=$('#grip');let on=false;g.onpointerdown=e=>{on=true;g.setPointerCapture(e.pointerId)};g.onpointermove=e=>{if(!on)return;const r=$('#panes').getBoundingClientRect();let f=sideways()?(e.clientX-r.left)/r.width:(e.clientY-r.top)/r.height;f=f<.16?0:f>.84?1:clamp(f,.25,.75);S.splitT=f;if(f>0&&f<1)S.split=f;poke()};g.onpointerup=g.onpointercancel=()=>{on=false;sync()};g.ondblclick=()=>{S.splitT=.5;sync()};
  g.onkeydown=e=>{const d={ArrowDown:.05,ArrowRight:.05,ArrowUp:-.05,ArrowLeft:-.05}[e.key];if(d){e.preventDefault();S.splitT=clamp(S.splitT+d,0,1);sync()}}}
function gestures(el,o){const m=new Map();let pin=0,mv=0,t0=0,multi=false;
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);m.set(e.pointerId,[e.clientX,e.clientY]);if(m.size===1){mv=0;multi=false;t0=performance.now()}if(m.size===2){multi=true;const[a,b]=[...m.values()];pin=Math.hypot(a[0]-b[0],a[1]-b[1])}});
  el.addEventListener('pointermove',e=>{const p=m.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];mv+=Math.abs(dx)+Math.abs(dy);m.set(e.pointerId,[e.clientX,e.clientY]);if(m.size===1){if(mv>6)o.drag(dx,dy)}else if(m.size===2){const[a,b]=[...m.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin>0)o.zoom(d/pin);pin=d}poke()});
  const end=e=>{if(!m.has(e.pointerId))return;m.delete(e.pointerId);if(!m.size&&e.type==='pointerup'&&!multi&&mv<7&&performance.now()-t0<450&&o.tap){const r=el.getBoundingClientRect();o.tap(e.clientX-r.left,e.clientY-r.top)}};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  el.addEventListener('wheel',e=>{e.preventDefault();o.zoom(Math.exp(-e.deltaY*.0015));poke()},{passive:false})}
gestures(oS,{drag(dx,dy){const c=S.cam[S.w?6+(S.view||!w0(S.w.n)?1:0):S.ms?4+S.view:S.view?(S.ev?3:S.sub==='moon'?2:1):0];if(S.geo&&!S.ms&&!S.w)S.gyaw-=dx*.008;else c.yaw-=dx*.008;c.pitch=clamp(c.pitch+dy*.008,-1.5,1.5)},zoom(f){const c=S.cam[S.w?6+(S.view||!w0(S.w.n)?1:0):S.ms?4+S.view:S.view?(S.ev?3:S.sub==='moon'?2:1):0];c.zoom=clamp(c.zoom*f,S.ms?.05:.45,S.ms?400:S.view?3.2:5)},
  tap(x,y){if($('#compass').classList.contains('open'))$('#cbtn').click();if(S.w)return;if(S.sub==='planets'&&!S.ms&&S.view){const c=cellsS.find(c=>x>c.x&&x<c.x+c.w&&y>c.y&&y<c.y+c.h);if(c)solo(c.n);return}if(!C||C.k<.6||S.sub==='planets')return;const d=norm(add(C.F,add(mul(C.G,(x-C.cx)/C.foc),mul(C.U,-(y-C.cy)/C.foc)))),oc=sub(C.pos,C.E),b=dot(oc,d),s=b*b-dot(oc,oc)+RE*RE;if(s<0)return;
    const n=mul(add(oc,mul(d,-b-Math.sqrt(s))),1/RE),B=C.B,e=[0,1,2].map(i=>B[i]*n[0]+B[3+i]*n[1]+B[6+i]*n[2]),old=S.place,ot=S.t;go(placeAt(Math.asin(clamp(e[2],-1,1))*R,Math.atan2(e[1],e[0])*R));toast('Moved to '+S.place.n.replace(/^N(?=ear)/,'n'),'Undo',()=>{go(old);if(S.mode==='year')setT(ot)})}});
function free(){if(S.face==='free')return;const L=lens();if(V.al>89)V.x=V.y=0;else if(L==='wide'){V.az=mod(V.az+2*Math.atan(-V.x/V.s/2)*R,360);V.x=0;V.al=0}else{const v=unst(basis(V.az,V.al),-V.x/V.s,V.y/V.s);V.az=azOf(v);V.al=clamp(altOf(v),-20,88);V.x=V.y=0}S.face='free';sync()}
const lim=()=>{const h=oK.h||300;V.y=clamp(V.y,-h*.42,Math.max(h*.42,V.s*2.1-h*.2))};
gestures(oK,{drag(dx,dy){if(S.ms){const k=1/(Math.max(oK.w,oK.h*1.15)/2/Math.tan(33*D)*S.mzoom);S.myaw+=dx*k;S.mpit=clamp(S.mpit+dy*k,-1.5,1.5);$$('#mdirs button').forEach(b=>b.setAttribute('aria-pressed',false));return}if(loopMode()||wobMode())return;free();if(V.al>89){V.az=mod(V.az+dx*.4,360);return}const W=lens()==='wide';V.az=mod(V.az-dx/V.s*R/(W?1:Math.max(.3,Math.cos(V.al*D))),360);if(!W)V.al=clamp(V.al+dy/V.s*R,-20,88);else{V.y+=dy;lim()}},zoom(f){if(S.ms){S.mzoom=clamp(S.mzoom*f,.6,400);return}if(loopMode()){S.zoomL=clamp(S.zoomL*f,.4,6);return}if(wobMode())return;free();const o=V.s;V.s=clamp(V.s*f,lens()==='nat'?(oK.w||390)/2.6:50,9000);V.y*=V.s/o;if(lens()==='wide')lim()},tap(x,y){if($('#compass').classList.contains('open'))$('#cbtn').click();if(!S.ms&&!S.w&&loopMode()){const c=cellsK.find(c=>x>c.x&&x<c.x+c.w&&y>c.y&&y<c.y+c.h);if(c)solo(c.n)}}});
oK.addEventListener('dblclick',()=>{if(S.ms){S.look='auto';S.myaw=S.mpit=0;S.mzoom=1;sync();return}S.face='auto';sync()});
for(const n of['gesturestart','gesturechange'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open)sheet(null);else if(e.key===' '&&!open&&!e.target.closest('button,a,input')){e.preventDefault();toggle()}
  else if(e.key==='Tab'&&open){const f=[...$('#'+open).querySelectorAll('button,input,a')].filter(x=>x.offsetParent),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
addEventListener('resize',()=>{V.init=false;poke()});document.addEventListener('visibilitychange',poke);

/* ---------- loop ---------- */
let last=0,lastLive=0;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function step(dt){rdt=dt;if(S.w){if(S.playing){S.t+=dt*S.speed*WLD[S.w.n].day/12;if(S.t>=T1){S.t=T1;S.playing=false;sync()}dirty=true}}else if(S.ms)rideStep(dt);else if(S.playing){if(inE()){const w=win();S.t+=dt*S.speed*(w.b-w.a)/26;if(S.t>=w.b){S.t=w.b;S.playing=false;sync()}}else if(S.mode==='day')S.t+=dt*S.speed*72e5;else{S.acc+=dt*S.speed*(S.sub==='moon'?2.46:30.4);const n=Math.floor(S.acc);S.acc-=n;S.t+=n*DAY}if(S.t>=T1){S.t=T1;S.playing=false;sync()}dirty=true}
  else if(S.acc&&!S.ms&&!S.w){S.acc+=dt*Math.max(1,S.speed)*(S.sub==='moon'?2.46:30.4);if(S.acc>=1){S.acc=0;S.t+=DAY;save()}dirty=true}
  const ek=still?1:1-Math.exp(-dt*5),mv=(k,t)=>{const d=S[t]-S[k];if(Math.abs(d)<.0008){if(d){S[k]=S[t];dirty=true}}else{S[k]+=d*ek;dirty=true}};mv('k','view');mv('mk','mkT');mv('ek','ekT');{const z=zWant();if(Math.abs(Math.log(z/S.Z))>.002){S.Z*=Math.pow(z/S.Z,ek);dirty=true}else if(S.Z!==z){S.Z=z;dirty=true}}{const g=squeezeWant();if(Math.abs(g-S.gm)>.001){S.gm+=(g-S.gm)*ek;dirty=true}else if(S.gm!==g){S.gm=g;dirty=true}}mv('split','splitT')}
function render(dt){dirty=false;$('#pS').style.flexGrow=Math.max(S.split,1e-5);$('#pK').style.flexGrow=Math.max(1-S.split,1e-5);
  $('#pS').style.visibility=S.split<.01?'hidden':'';$('#pK').style.visibility=S.split>.99?'hidden':'';
  const g=$('#grip').style,pc=clamp(S.split,.02,.98)*100+'%';const ps=$('#subj').style;if(sideways()){g.left=pc;g.top='0';ps.left=S.split<.25||S.split>.75?'50%':S.split*50+'%'}else{g.top=pc;g.left='0';ps.left='50%'}$('#whatif').style.left=ps.left;
  document.body.classList.toggle('skyonly',S.split<.12&&!sideways());
  fit();cur=now();if(!S.ms)easeView(still?9:dt,oK.w||300,oK.h||300);if(viewMoving&&!S.ms)dirty=true;if(S.ms)ride();drawSpace();drawSky();words()}
function frame(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;if(S.live&&!S.ms&&t-lastLive>1000){lastLive=t;S.t=Date.now();dirty=true}step(dt);if(dirty&&!document.hidden)render(dt);requestAnimationFrame(frame)}
try{initGL();restore();if(S.live)S.t=Date.now();if(S.geo)S.gyaw=S.place.lon*D+.55;S.cam[1].pitch=clamp(S.place.lat/90*.75,-.62,.62)||.2;sync();if(S.boot){const v=S.view;board(...S.boot);S.view=v;sync()}else if(S.bootW){const v=S.view,t=S.t;goWorld(S.bootW[0],+S.bootW[1],+S.bootW[2]);if(S.w){S.view=v;setT(t);S.wa=wAim(wNow());sync()}}/*DEV*/window.__es={SHIP,shipyard,attitude,shipFor,goWorld,leaveWorld,standOn,around,moonAt,MOONS,lstOf,wScrub,wNow,WLD,WN,setPls,PN,upNow,many,backing,board,MIS,build,helio,luna,ride,gaze,rideStep,sway,WOB,retro,setFind,target,plOf,PL,daylight,starEq,eqj,S,render,startEv,findSel,solarEv,lunarEv,covered,discs,inShade,win,local,bestSpot,listEv,setTab:x=>{tab=x},now:()=>cur,sunRaw,enu,body,altOf,azOf,moonOf,riseSet,go,mode,setT,V,TOP,ALL,subject,nextAll,litOf,elong,ground,sync};/*END*/requestAnimationFrame(frame)}
catch(e){console.error(e);const f=document.createElement('div');f.id='fail';f.innerHTML='<p>Earth and Sky needs WebGL 2 to draw. Update your browser, or turn on hardware acceleration, then reload.</p>';$('#app').appendChild(f)}
// on its own, so an update can still get through if something above breaks
try{watchNew()}catch(e){console.error(e)}
