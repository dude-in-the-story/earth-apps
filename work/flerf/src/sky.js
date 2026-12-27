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
const lens=()=>inE()&&S.ev.k==='sel'?'wide':S.lens;
const st=(b,v)=>{const c=dot(v,b.F);if(lens()==='nat')return c<.06?null:[dot(v,b.G)/c,-dot(v,b.U)/c];if(c<-.72)return null;const k=2/(1+c);return[k*dot(v,b.G),-k*dot(v,b.U)]};
const unst=(b,x,y)=>{if(lens()==='nat')return norm(add(b.F,add(mul(b.G,x),mul(b.U,y))));const r=x*x+y*y;return add(mul(b.F,(4-r)/(4+r)),mul(add(mul(b.G,x),mul(b.U,y)),4/(4+r)))};
function frameTo(pts,az,al,w,h,top,bot,maxS){if(lens()==='wide'){al=0;pts=pts.filter(v=>Math.abs(w180(azOf(v)-az))<=104||altOf(v)>55)}
  const b=basis(az,al);let a=1e9,c=-1e9,d=1e9,e=-1e9;for(const v of pts){const p=st(b,v);if(!p)continue;a=Math.min(a,p[0]);c=Math.max(c,p[0]);d=Math.min(d,p[1]);e=Math.max(e,p[1])}
  const s=clamp(Math.min(w*.87/Math.max(.05,c-a),(h-top-bot)/Math.max(.05,e-d)),Math.min(w,h)/7,maxS);return{az,al,s,x:-s*(a+c)/2,y:(top+h-bot)/2-h/2-s*(d+e)/2}}
const lift1=v=>{const h=altOf(v);return h>30?v:aa(azOf(v),h+refr(h))};
const pathOf=list=>list.map(q=>body(q));
// the natural lens: straight lines stay straight, about as wide as a normal camera
function aimNat(w,h){const s=Math.min((w/2)/Math.tan(34*D),(h/2)/Math.tan(24*D)),vh=Math.atan(h/2/s)*R,look=(az,al)=>({az,al:al<vh*1.1?vh*.62:Math.min(90,al-vh*.35),s,x:0,y:0}),eq=S.place.lat>=0?180:0;
  if(S.face==='free')return{az:V.az,al:V.al,s:V.s,x:0,y:0};if(S.face==='up')return{az:eq,al:90,s:s*.8,x:0,y:0};if(S.face==='find'&&S.find){const v=target(S.find,cur);return look(azOf(v),altOf(v))}
  if(S.face!=='auto')return{az:+S.face,al:vh*.62,s,x:0,y:0};
  if(S.sub==='stars'){const p=enuR(poleStar(),cur);return look(azOf(p),altOf(p))}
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
const shU=(q,f)=>{const s=shade(q),on=s.a>0&&FA.shade>.5;return{shA:f(s.ax),shO:f(s.off),shR:on?[s.u,s.p,ss(.75,1.02,inShade(q))]:[-9,-8,0]}};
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
// carries a direction from where something really is to where it's shown, keeping it the right way up
function carry(q){if(patched())return v=>enuR(v,q);const a=S.sub==='moon'?moonR(q):bodyR(q),b=cur.s,A0=basis(azOf(a),altOf(a)),B0=basis(azOf(b),altOf(b));return v=>{const e=enuR(v,q);return add(add(mul(B0.F,dot(e,A0.F)),mul(B0.G,dot(e,A0.G))),mul(B0.U,dot(e,A0.U)))}}
// what the straight-light star shader needs to know about where you stand
const skyFx=q=>{const J=eqj(),o=spot(S.place.lat,S.place.lon),c=Math.cos(S.place.lon*D),s=Math.sin(S.place.lon*D);return{M:matOf(v=>enuR(J(v),q)),N:matOf(v=>toBody(J(v),q)),ob:[o[0],o[1],c,s],fx:[FA.bend,FA.mirror,patched()?0:1],HD}};
function drawSky(){if(loopMode())return drawLoop();if(wobMode())return drawWobble();const W=oK.width,H=oK.height;if(W<4||H<4)return;const x=xK,sc=dpr,w=W/sc,h=H/sc,q=cur,moon=S.sub==='moon',sv=lift(q.v),mv=lift(q.s),al=skyAl(q),b=basis(V.az,V.al),cx=w/2+V.x,cy=h/2+V.y;
  const pr=v=>{const p=st(b,v);return p?[cx+p[0]*V.s,cy+p[1]*V.s]:null},un=p=>unst(b,(p[0]-cx)/V.s,(cy-p[1])/V.s);
  const sa=altOf(q.v),dk=discsS(q),cov=al>-3?covered(dk):0,totl=ss(.93,1,cov);let[zen,ha,hs]=skyAt(al);if(cov>0){const f=1-.3*cov**3-.25*ss(.8,1,cov);[zen,ha,hs]=[zen,ha,hs].map((c,i)=>mix(c.map(v=>v*f),[[.03,.055,.15],[.62,.36,.27],[.7,.42,.3]][i],totl*.94))}const g=kGL.g,G=ground(),dayF=ss(-4,3,al)*(1-.93*totl),u={res:[W,H],cen:[cx*sc,H-cy*sc],foc:V.s*sc,F:b.F,G:b.G,U:b.U,rect:lens()==='nat'?1:0};g.viewport(0,0,W,H);
  kGL.quad(pK,{...u,sun:sv,zen,ha,hs,dayF,ice:(S.place.lat<-66||S.place.lat>80)?1:0,gnd:1,own:G?[...G.c0,G.own]:[0,0,0,0]});
  const vis=Math.max(1-ss(-13,-3,al),totl*.75,S.starsDay?.9:0),J=eqj();
  if(vis>.01)kGL.stars({...u,...skyFx(q),px:sc,mode:u.rect?2:1,vis});if(S.sub==='stars')drawTrails(u,q);
  const mp=moon&&pr(mv),ev=inE(),grow=Math.max(1,V.s/(ev&&S.ev.k!=='sel'?h*.75:h*.6)),mr=Math.max(Math.min((ev&&S.ev.k!=='sel'?(w>600?46:34):(w>600?24:17))*grow,h*.36),.2625*D*V.s)*(moon?sizeK(lampAt(moonOf(q),q,MOONF)):1),mup=altOf(q.s)>-.8333,cE=moon?lerp(-1,dot(norm(moonOf(q)),q.d),FA.phase):0,toSun=moon?norm(add(mul(mv,cE),mul(norm(sub(sv,mul(mv,dot(sv,mv)))),Math.sqrt(Math.max(0,1-cE*cE))))):null,tn=moon?carry(q):null;
  if(mp&&mup){const X=norm(sub(un([mp[0]+1,mp[1]]),un([mp[0]-1,mp[1]]))),Y=norm(sub(un([mp[0],mp[1]-1]),un([mp[0],mp[1]+1])));
    kGL.quad(pMk,{res:[W,H],mc:[mp[0]*sc,H-mp[1]*sc],mr:mr*sc,Rt:X,Ut:Y,Dr:mv,sun:toSun,B:moonB(tn),moon:0,dayF:ev?dayF*.35:dayF,hz:mix([1,1,1],[1,.8,.58],ss(9,0,altOf(mv))),...shU(q,tn),F:b.F,G:b.G,U:b.U,cen:[cx*sc,H-cy*sc],foc:V.s*sc,rect:u.rect})}
  x.setTransform(sc,0,0,sc,0,0);x.clearRect(0,0,w,h);
  if(vis>.45)for(const i in STAR_NAMES){const v=enu(J(starEq[i]),q);if(v[2]<.04)continue;const p=pr(v);if(STAR_NAMES[i]==='Polaris'&&(S.sub==='stars'||S.find==='Polaris'))continue;if(p&&p[1]>84&&p[0]>10&&p[0]<w-60&&!(mp&&Math.hypot(p[0]-mp[0],p[1]-mp[1])<mr+14))text(x,STAR_NAMES[i],p[0]+8,p[1],{z:12,c:`rgba(225,234,255,${.72*vis})`})}
  drawPlanets(x,pr,w,vis,q);
  // the Sun, then whatever stands in front of it
  const p=pr(sv),solar=ev&&S.ev.k==='solar'||cov>0,r=solar?mr*dk.rs/.2625:Math.max(ev?13:u.rect?11:7.5,.267*D*V.s*2)*sizeK(lampAt(q.d,q)),glow=ss(-9,1,al);
  if(p&&solar&&sa>-1.2)sunEclipse(x,p,r,dk,cov,sa,un,b,h,pr,sv);else if(p&&sa>-.8333){const lo=ss(12,0,sa),c=mix([.62,.44,.22],mix([1,.99,.93],[1,.78,.42],lo),glow),Gr=x.createRadialGradient(p[0],p[1],r*.6,p[0],p[1],r*5),rgb=c.map(v=>Math.round(v*255)).join(),gl=.3+.7*glow;Gr.addColorStop(0,`rgba(${rgb},${.75*gl})`);Gr.addColorStop(.25,`rgba(${rgb},${.26*gl})`);Gr.addColorStop(1,`rgba(${rgb},0)`);
    const hz=pr(aa(azOf(sv),0));x.save();if(hz&&sa<4&&V.al<75){x.beginPath();x.rect(0,0,w,hz[1]+.5);x.clip()}disc(x,p,r*5,Gr);disc(x,p,r,css(c));x.restore()}
  if(mp&&mup&&altOf(q.s)>(mr/V.s*R)){x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=.8;x.beginPath();x.arc(mp[0],mp[1],mr,0,TAU);x.stroke()}
  skyline(x,pr,al,ha,hs,w);
  for(const[n,a]of[['N',0],['E',90],['S',180],['W',270]]){const p=pr(aa(a,0));if(p&&p[0]>12&&p[0]<w-12)text(x,n,p[0],p[1]+15,{al:'center',z:14,w:650,c:'rgba(255,255,255,.95)'})}
  const rgb=S.sub==='planets'?'255,214,188':moon?MOONC:SUNC,path=(pts,a,wd)=>{const hi=pts.map(v=>v[2]>=0?pr(v):null),lo=pts.map(v=>v[2]<=0.012?pr(v):null);stroke(x,lo,`rgba(255,255,255,${.3*a})`,1.4,[1,6]);stroke(x,hi,`rgba(${rgb},${a})`,wd)};
  if(S.sub==='stars'){if(S.lines&&!TRAILS[S.trail])drawLines(x,v=>{const e=enu(v,q);return e[2]>.01?pr(e):null},'rgba(160,190,255,.36)',1);const p=q.s[2]>0?pr(mv):null;if(p&&S.find!=='Polaris'){x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=1.2;x.beginPath();x.arc(p[0],p[1],9,0,TAU);x.stroke();text(x,S.place.lat>=0?'Polaris':'South star',p[0]+15,p[1],{z:13,w:600})}}
  else if(many())drawPaths(x,pr);
  else if(S.mode!=='year'){const s=daySamples(),v=s.map(q=>lift(body(q))),n=clamp((S.t-s[0].ms)/6e5,0,144),i=Math.floor(n),me=mv,gap=(moon&&mup)||solar?(solar?r:mr)/V.s*(solar?1.9:.9):0,dim=ev?(S.ev.k==='sel'?.4:0):1,far=a=>a.filter(z=>Math.hypot(...sub(z,me))>gap);
    path([...(gap?[]:[me]),...far(v.slice(i+1))],.42*dim,2.2);path([...far(v.slice(0,i+1)),...(gap?[]:[me])],.95*dim,2.6);
    if(!ev)for(let j=0;j<144;j+=6){if(v[j][2]<.02)continue;const p=pr(v[j]);if(!p||Math.hypot(...sub(v[j],me))<gap*1.15)continue;disc(x,p,j%18?1.8:3,'#fff');
      if(j%18===0&&!(p[1]<104&&p[0]<w*.62)&&Math.hypot(...sub(v[j],me))>Math.max(.2,gap*1.7)){const hh=j/6;text(x,hh===12?'Noon':hh===0?'Midnight':(hh%12)+(hh<12?' AM':' PM'),p[0],p[1]-13,{al:'center',z:12,c:'rgba(255,255,255,.9)'})}}}
  else if(moon){const Ms=monthSamples(),v=Ms.map(q=>lift(body(q)));
    Ms.forEach((s,i)=>{if(v[i][2]<-.02||Math.hypot(...sub(v[i],mv))*V.s<mr+7)return;const p=pr(v[i]);if(!p)return;const sd=enu(s.d,s),cs=lerp(-1,dot(norm(moonOf(s)),s.d),FA.phase),t=pr(norm(add(v[i],mul(sub(sd,mul(v[i],dot(sd,v[i]))),.02))));phaseDot(x,p,5.2,cs,t?Math.atan2(t[1]-p[1],t[0]-p[0]):0,s.ms<=S.t+1?1:.5)})}
  else{const dc=Math.asin(ecl2eq(q.d,q.e)[2]),arc=[];for(let i=0;i<=120;i++)arc.push(enu(q.d,{e:q.e,th:q.th+(i/120-.5)*TAU}));path(arc.map(lift),.34,1.8);
    const Y=yearSamples(),v=Y.map(q=>lift(enu(q.d,q)));stroke(x,[...v,v[0]].map(pr),'rgba(255,255,255,.3)',1.2);
    const boxes=[],lab=[];let mid=[0,0],n=0;for(const a of v){const p=pr(a);if(p){mid[0]+=p[0];mid[1]+=p[1];n++}}mid=[mid[0]/n,mid[1]/n];
    Y.forEach((s,i)=>{if(s.dom%5!==1||s.dom===31)return;const p=pr(v[i]);if(!p)return;const past=s.ms<=S.t+1;x.globalAlpha=(past?1:.38)*(v[i][2]<0?.5:1);disc(x,p,s.dom===1?4.2:2.8,HUE[s.m]);x.globalAlpha=1;
      if(s.dom===1){const sd=p[0]>=mid[0]?1:-1;lab.push([[5,11,2,8,0,9,3,6,1,10,4,7].indexOf(s.m),MON[s.m].slice(0,3),p[0]+sd*11,p[1],sd,past])}});
    for(const[,t,X,Y0,sd,past]of lab.sort((a,b)=>a[0]-b[0])){if(boxes.some(b=>b[2]===sd&&Math.abs(b[1]-Y0)<14))continue;boxes.push([X,Y0,sd]);text(x,t,X,Y0,{al:sd>0?'left':'right',z:12,c:`rgba(255,255,255,${past?.95:.62})`})}
    if(p&&sa>-.8333)disc(x,p,r,css(mix([.62,.44,.22],mix([1,.99,.93],[1,.78,.42],ss(12,0,sa)),glow)))}
  if(ev&&S.ev.k==='sel'){if(p&&sa>-3)text(x,'Sun',p[0],p[1]-r-16,{al:'center',z:14,w:600,c:'#ffdc96'});if(mp&&altOf(q.s)>-3)text(x,'Moon',mp[0],mp[1]-mr-13,{al:'center',z:14,w:600,c:'#fdf6e2'});if(sa<=-.8333)ringTo(x,p,r,'#ffc857')}
  const ring=(P,r,c)=>{if(!P)return;x.strokeStyle=c;x.lineWidth=2;x.setLineDash([3,4]);x.beginPath();x.arc(P[0],P[1],r,0,TAU);x.stroke();x.setLineDash([])};
  if(!ev&&!patched()&&!many()&&S.mode!=='year'){const t=lift1(bodyR(q)),g0=apart(bodyR(q),q.s);if(g0>2.5){if(S.sub!=='stars')stroke(x,daySamples().map(s=>{const v=lift1(bodyR(s));return v[2]>=0?pr(v):null}),'rgba(255,255,255,.5)',1.3,[2,6]);const a=t[2]>-.0145?pr(t):null;if(a){ring(a,13,'#fff');text(x,'Really here',a[0]+(a[0]>w-100?-20:20),a[1],{al:a[0]>w-100?'right':'left',z:13,w:650})}}}
  if(S.sub==='sun'&&sa<=-.8333)ring(p,r,'#ffc857');if(many())drawEdges(x,pr,w,h,q);else if(S.sub==='planets'&&q.s[2]<-.004)ring(pr(mv),8,PL[S.pl].c);drawFinder(x,pr,w,h,q);if(moon&&!mup)ring(mp,mr*.7,'#f4eede')}
