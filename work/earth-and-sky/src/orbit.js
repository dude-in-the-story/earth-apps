/* ---------- flight paths ---------- */
const AUK=149597870.7,GMS=132712440041.93942,GM={Sun:GMS,Mercury:22031.87,Venus:324858.59,Earth:398600.44,Moon:4902.8,Mars:42828.37,Jupiter:126686531,Saturn:37931206,Uranus:5793951,Neptune:6835099,Pluto:869.6};
const RK={Sun:695700,Mercury:2439.7,Venus:6051.8,Earth:6371,Moon:1737.4,Mars:3389.5,Jupiter:71492,Saturn:60268,Uranus:25559,Neptune:24764,Pluto:1188.3,Io:1821.6,Europa:1560.8,Ganymede:2634.1,Callisto:2410.3};
const SOI={Mercury:.112e6,Venus:.616e6,Earth:.924e6,Moon:.066e6,Mars:.577e6,Jupiter:48.2e6,Saturn:54.8e6,Uranus:51.9e6,Neptune:86.2e6,Pluto:3.1e6};
const E0=23.4392911*D,jd=x=>(x-2440587.5)*DAY,cS=z=>z>1e-6?[(1-Math.cos(Math.sqrt(z)))/z,(Math.sqrt(z)-Math.sin(Math.sqrt(z)))/Math.sqrt(z)**3]:z<-1e-6?[(Math.cosh(Math.sqrt(-z))-1)/-z,(Math.sinh(Math.sqrt(-z))-Math.sqrt(-z))/Math.sqrt(-z)**3]:[.5-z/24,1/6-z/120];
const jecl=v=>ecl2eq([v.x*AUK,v.y*AUK,v.z*AUK],-E0);
const hcache=new Map();
// planet positions in km from the Sun, J2000 ecliptic, the same frame NASA's data uses
function helio(n,ms){if(n==='Sun')return[0,0,0];const k=n+ms;let v=hcache.get(k);if(!v){if(hcache.size>30000)hcache.clear();v=jecl(A.HelioVector(n==='Moon'?'Earth':n,A.MakeTime(new Date(ms))));if(n==='Moon')v=add(v,luna(ms));hcache.set(k,v)}return v}
const luna=ms=>jecl(A.GeoMoon(A.MakeTime(new Date(ms))));
const vel=(f,ms,h=3e5)=>mul(sub(f(ms+h),f(ms-h)),500/h);
// move along a two-body orbit: r km, v km/s, dt seconds
function kepler(r,v,dt,mu){const r0=len(r),vr=dot(r,v)/r0,al=2/r0-dot(v,v)/mu,sm=Math.sqrt(mu);let x=al>1e-12?sm*dt*al:Math.sign(dt)*sm*Math.abs(dt)/r0;if(al<-1e-12){const a=1/al;x=Math.sign(dt)*Math.sqrt(-a)*Math.log(Math.max(1e-9,(-2*mu*al*dt)/(dot(r,v)+Math.sign(dt)*Math.sqrt(-mu*a)*(1-r0*al))))}
  if(!isFinite(x))x=sm*dt/r0;let C,Z,lo=-Infinity,hi=Infinity;
  // Newton's method, kept inside a shrinking bracket so it can't run away
  for(let i=0;i<200;i++){const z=al*x*x;[C,Z]=cS(z);const F=r0*vr/sm*x*x*C+(1-al*r0)*x**3*Z+r0*x-sm*dt,d=r0*vr/sm*x*(1-z*Z)+(1-al*r0)*x*x*C+r0;if(F>0)hi=x;else lo=x;let y=x-F/d;if(!(y>lo&&y<hi))y=lo===-Infinity?(hi>0?-1:hi*2):hi===Infinity?(lo<0?1:lo*2):(lo+hi)/2;const s=y-x;x=y;if(Math.abs(s)<1e-13*Math.max(1,Math.abs(x)))break}
  [C,Z]=cS(al*x*x);const f=1-x*x/r0*C,g=dt-x**3/sm*Z,R1=add(mul(r,f),mul(v,g)),r1=len(R1),fd=sm/(r1*r0)*(al*x**3*Z-x),gd=1-x*x/r1*C;return[R1,add(mul(r,fd),mul(v,gd))]}
// the orbit that joins two places in a given time. way: 1 = counterclockwise seen from the north, 0 = the short way
function lambert(a,b,dt,mu,way=1){const r1=len(a),r2=len(b),c=clamp(dot(a,b)/(r1*r2),-1,1);let th=Math.acos(c);if(way&&cross(a,b)[2]<0)th=TAU-th;const K=Math.sin(th)*Math.sqrt(r1*r2/(1-Math.cos(th))),y=z=>{const[C,Z]=cS(z);return r1+r2+K*(z*Z-1)/Math.sqrt(C)};
  let lo=-400,hi=4*Math.PI**2-1e-6;const T=z=>{const[C,Z]=cS(z),Y=y(z);return Y<0?-1:((Y/C)**1.5*Z+K*Math.sqrt(Y))/Math.sqrt(mu)};for(let i=0;i<90;i++){const m=(lo+hi)/2;T(m)<dt?lo=m:hi=m}
  const z=(lo+hi)/2,Y=y(z),f=1-Y/r1,g=K*Math.sqrt(Y/mu),gd=1-Y/r2;return[mul(sub(b,mul(a,f)),1/g),mul(sub(mul(b,gd),a),1/g)]}
