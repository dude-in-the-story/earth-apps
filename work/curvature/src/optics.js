/* ---------- the math. Lengths in metres, angles in radians ---------- */
const RE=6371000,D2R=Math.PI/180,hav=x=>{const s=Math.sin(x/2);return 2*s*s};// hav = 1 - cos, without losing small numbers
// Air bends light down a little. Drawing Earth slightly bigger, by 1/(1-k), gives the same answer with straight lines
// What the bend means in real air at 15 C and normal pressure. Light bends because the refractive index falls with height, k = -R x dn/dz.
// Temperature sets how fast it falls: k = 503 x P / T^2 x (0.0343 + dT/dz), P in millibars, T in kelvin
const N0=1.000277,indexAt=(k,z)=>N0-k*z/RE,warmBy=(k,z)=>(k/(503*1013.25/288.15**2)-.0343)*z;// degrees C over z metres
const bigR=k=>RE/(1-Math.min(k,.95));
const dipOf=(h,R)=>Math.atan(Math.sqrt(h*(2*R+h))/R);// how far around the Earth your horizon is
const horizonOf=(h,R)=>R*dipOf(h,R);
// how tall a thing at distance s has to be before any of it shows
function hiddenAt(h,s,R){const b=s/R-dipOf(h,R);return b<=0?0:b>=1.5?Infinity:R*hav(b)/Math.cos(b)}
// angle up from level to a point z above the water at distance s
const angleTo=(h,s,z,R)=>Math.atan2((z-h)-(R+z)*hav(s/R),(R+z)*Math.sin(s/R));
const goneAt=(h,top,R)=>horizonOf(h,R)+R*Math.acos(R/(R+top));// distance where the top goes under
// eye height you need to see something z above the water at distance s
function eyeFor(s,z,R){const g=s/R-Math.acos(R/(R+z));return g<=0?0:R*hav(g)/Math.cos(g)}
// height above the water of light that reaches your eye at angle e, back at distance s. Same height whether you bend the light or flatten the Earth
const rayZ=(h,e,s,R)=>{const t=s/R,q=2*Math.sin(e+t/2)*Math.sin(t/2)/Math.cos(e+t);return h+(R+h)*q};
const dropAt=s=>RE*hav(s/RE);// how far the real surface falls below level
function arc(a,b,c,d){const p=(c-a)*D2R,q=(d-b)*D2R;return 2*RE*Math.asin(Math.sqrt(Math.sin(p/2)**2+Math.cos(a*D2R)*Math.cos(c*D2R)*Math.sin(q/2)**2))}
