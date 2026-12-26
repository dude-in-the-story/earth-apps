(()=>{const e=__es,o={},AU=149597870.7,len=a=>Math.hypot(...a),sub=(a,b)=>a.map((x,i)=>x-b[i]),jd=x=>(x-2440587.5)*864e5,B={};for(const m of e.MIS)B[m.id]=e.build(m);
// NASA positions that were left out of src/flights.js on purpose, to check the joined-up paths against
const H=[['voyager1',2443944.5,-3.31366,4.15680,.05942],['voyager1',2444544.5,-9.39454,-.27025,.37613],['newhorizons',2454146.5,-2.09663,-4.76665,.06381],['newhorizons',2457396.5,8.57424,-33.28115,1.15234],['cassini',2452038.5,1.46291,5.53801,-.06462],['cassini',2452138.5,1.1227,6.10796,-.06572],['messenger',2453582.5,.62016,-.79821,-.0056],['messenger',2454482.5,.32328,.08733,-.02268]];
o.held=H.map(([id,j,...p])=>[id,new Date(jd(j)).toISOString().slice(0,10),Math.round(len(sub(B[id].pos(jd(j)),p.map(x=>x*AU))))]);
// every flyby at the right distance and time
o.fly=[];for(const m of e.MIS)for(const f of m.fly||[]){let d=1e12,at=0;for(let s=-7200;s<=7200;s+=20){const t=f.t+s*1000,r=len(sub(B[m.id].pos(t),e.helio(f.b,t)));if(r<d){d=r;at=s}}o.fly.push([m.id,f.b,+(d/f.rp-1).toFixed(4),at])}
// nothing jumps: biggest gap between neighboring moments compared with the speed there
o.jump=0;for(const id in B){const b=B[id];for(let i=1;i<b.N;i++){const t=b.ts[i],h=1000,v1=len(sub(b.pos(t+h),b.pos(t))),v0=len(sub(b.pos(t),b.pos(t-h)));const r=Math.abs(v1/v0-1);if(r>o.jump){o.jump=r;o.jumpAt=id+' '+new Date(t).toISOString()}}}
{const f=B.voyager1;o.v1=len(f.pos(Date.UTC(2026,11,26)))/AU;const p=B.parker;o.parker=len(p.pos(Date.UTC(2024,11,24,11,53)));const a=B.apollo11;let lo=1e9;for(let t=a.T0;t<=a.T1;t+=12e4)lo=Math.min(lo,len(sub(a.pos(t),e.helio('Moon',t))));o.apollo=lo;const r=B.artemis2;let mx=0;for(let t=r.T0;t<r.T1;t+=6e5)mx=Math.max(mx,len(sub(r.pos(t),e.helio('Earth',t))));o.artemis=mx}
return JSON.stringify(o)})()
