/* ---------- the flat model, drawn ---------- */
const FFL=`#version 300 es
precision highp float;uniform vec2 res,cen;uniform float foc,aa,HD,beam,RS,RM,RR,glass,moonK;uniform vec3 pos,F,G,U,sb,S,M,Rh,ms;uniform mat3 MB;uniform sampler2D day,night,sea,moon;
uniform vec3 eM,eA,fs;uniform float eD,eK;uniform vec3 shA,shO,shR;out vec4 o;
const float PI=3.14159265,RI=.972,WH=.03,TH=-.075;${HASH}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
vec3 globe(vec2 p){float r=length(p),a=r*PI;return vec3(sin(a)*p/max(r,1e-5),cos(a));}
float lit(vec2 p){return mix(smoothstep(-.012,.012,.5-length(p-S.xy)),smoothstep(-.1,.14,dot(globe(p),sb)),beam);}
vec3 shadowed(vec3 c,vec3 tx,vec3 n){vec3 v=shO+n*.2725;v-=shA*dot(v,shA);float d=length(v);if(d>shR.y)return c;float pen=clamp((shR.y-d)/(shR.y-shR.x),0.,1.),um=smoothstep(shR.x+.02,shR.x-.02,d);
 vec3 cu=tx*mix(vec3(.30,.075,.03),vec3(1.02,.40,.19),smoothstep(shR.x*.25,shR.x,d))*mix(.16,.82,shR.z);return mix(c*(1.-.62*pen*pen),cu,um);}
// the map, with day, night, city lights and the lamp's glint on the water
vec3 ground(vec2 p,vec3 d,float t){float r=length(p),u=atan(p.y,p.x)/6.2831853+.5,u2=fract(u+.5);vec2 dx=vec2(abs(dFdx(u))<abs(dFdx(u2))?dFdx(u):dFdx(u2),dFdx(r)),dy=vec2(abs(dFdy(u))<abs(dFdy(u2))?dFdy(u):dFdy(u2),dFdy(r));
 dx=clamp(dx,-.02,.02);dy=clamp(dy,-.02,.02);vec2 uv=vec2(u,min(r,.999));vec3 tx=textureGrad(day,uv,dx,dy).rgb;float nt=textureGrad(night,uv,dx,dy).r,wt=textureGrad(sea,uv,dx,dy).r;
 float dS=length(p-S.xy),l=mix(clamp((.5-dS)*2.6,0.,1.),max(dot(globe(p),sb),0.),beam),dl=lit(p);tx=pow(tx,vec3(.74));tx=mix(tx,tx*vec3(.62,.98,1.16)+vec3(0.,.035,.075),wt);
 vec3 c=tx*(.32+.98*pow(l,.55))*dl*(.9+.2*exp(-dS*dS*9.))+tx*vec3(.055,.08,.15);
 c*=mix(vec3(1.),vec3(1.24,.86,.64),dl*(1.-smoothstep(0.,.2,l)));c+=vec3(1.,.72,.38)*pow(nt,1.4)*1.5*(1.-dl);
 vec3 L=normalize(S-vec3(p,0.)),rf=reflect(d,vec3(0,0,1));c+=vec3(1.,.88,.66)*(pow(max(dot(rf,L),0.),90.)*.75+pow(max(dot(rf,L),0.),14.)*.12)*wt*dl;
 float dM=length(p-M.xy);c+=vec3(.42,.52,.85)*moonK*exp(-dM*dM*16.)*(1.-dl)*(.10+tx*.35);
 // the Moon's shadow: where it really falls, and where the lamps would throw it
 if(eK>.001){vec3 n=globe(p),w=n-eM;float s=dot(w,eA);if(s>0.){float e=length(w-eA*s),ru=.2725-s*108.93/eD,rp=.2725+s*109.47/eD,k=smoothstep(0.,1.,clamp((rp-e)/(rp-min(ru,0.)),0.,1.));c*=1.-.72*k*eK;c*=1.-.85*eK*smoothstep(max(abs(ru),.014)+.006,max(abs(ru),.014)-.002,e);}}
 if(fs.z>.001){float e=length(p-fs.xy);c*=1.-fs.z*(.6*smoothstep(.085,.0,e)+.3*smoothstep(.02,.012,e));}
 c*=1.-.35*smoothstep(RI-.03,RI,r)*(1.-dl*.5);return c;}
vec3 ice(vec3 p,float f){float a=atan(p.y,p.x),n=vn(vec2(a*70.,p.z*9.+3.))*.45+vn(vec2(a*21.,p.z*26.))*.55,dl=lit(p.xy*.96);vec3 c=mix(vec3(.50,.66,.84),vec3(.93,.97,1.),n)*mix(vec3(.10,.14,.26),vec3(1.02,.99,.95),dl);return c*f;}
// the dome is glass: nearly clear face on, bright where you look along it, blue wherever it is day underneath
vec4 shell(vec3 p,vec3 d,float w){vec3 n=normalize(vec3(p.xy,p.z/(HD*HD)));float f=pow(1.-abs(dot(n,d)),2.6),dl=lit(p.xy*.985),low=exp(-p.z*16.);vec3 c=mix(vec3(.17,.24,.56),vec3(.30,.62,1.),dl);
 float r=length(p.xy),a=atan(p.y,p.x)/6.2831853,g1=abs(fract(a*24.+.5)-.5)/24.*6.2831853*max(r,.02),g2=abs(fract(r*6.+.5)-.5)/6.,px=w/foc*1.1,rib=max(smoothstep(px*1.7,px*.4,g1)*smoothstep(.03,.16,r),smoothstep(px*1.7,px*.4,g2));
 float A=glass*((.035+.62*f)*(.42+.95*dl)+.20*low*(.3+dl)+rib*(.05+.10*f));return vec4(c*A*(1.+.4*f),A*.62);}
void lamp(vec3 d,vec3 P,float r0,inout vec3 c){vec3 v=P-pos;float D=length(v),a=acos(clamp(dot(d,v/D),-1.,1.)),r=asin(min(.99,r0/D)),x=a/r,e=1.2/(foc*r),k=smoothstep(1.+e,1.-e,x);
 float g=.62*exp(-1.1*max(0.,x-1.))+.20*exp(-.30*max(0.,x-1.))+.05*exp(-.09*max(0.,x-1.));vec3 gl=mix(vec3(1.,.55,.2),vec3(1.,.84,.54),exp(-max(0.,x-1.)))*g;c=mix(c+gl,mix(vec3(1.,.76,.34),vec3(1.,.98,.9),pow(max(0.,1.-x*x),.4)),k);}
void ball(vec3 d,inout vec3 c){vec3 oc=pos-M;float t=-dot(oc,d);if(t<0.)return;vec3 q=oc+d*t;float h=length(q),px=t/foc,k=smoothstep(RM+px*.8,RM-px*.8,h);c+=vec3(.62,.72,1.)*exp(-max(0.,h/RM-1.)*1.3)*.22*(.15+moonK);if(k<=0.)return;
 vec3 n=normalize(oc+d*(t-sqrt(max(0.,RM*RM-h*h)))),e=MB*n,tx=pow(textureLod(moon,vec2(atan(e.y,e.x)/6.2831853+.5,.5-asin(clamp(e.z,-1.,1.))/PI),1.).rgb,vec3(.8))*1.3;float l=dot(n,ms);c=mix(c,shadowed(tx*(smoothstep(-.02,.1,l)*(.62+.5*max(l,0.))+.045),tx,n),k);}
void dark(vec3 d,inout vec3 c){if(RR<=0.)return;vec3 oc=pos-Rh;float t=-dot(oc,d);if(t<0.)return;float h=length(oc+d*t),px=t/foc,k=smoothstep(RR+px*.8,RR-px*.8,h),x=h/RR;c+=vec3(.42,.22,.75)*exp(-abs(x-1.)*13.)*.42;c=mix(c,vec3(.012,.008,.03)+vec3(.30,.16,.55)*pow(min(x,1.),7.)*.5,k*.82);}
vec3 scene(vec2 fc){vec2 p=(fc-cen)/foc;vec3 d=normalize(F+G*p.x+U*p.y);vec2 u=fc/res;float g=exp(-2.6*dot(u-vec2(.5,.62),u-vec2(.5,.62)));vec3 c=mix(vec3(.013,.017,.040),vec3(.040,.054,.125),g);
 // nearest solid thing: the map, the top of the ice wall, or either side of it
 float tS=1e5;int kd=0;float t0=-pos.z/d.z;if(t0>0.&&length((pos+d*t0).xy)<RI){tS=t0;kd=1;}
 float t1=(WH-pos.z)/d.z;if(t1>0.){float r=length((pos+d*t1).xy);if(r>RI&&r<1.&&t1<tS){tS=t1;kd=2;}}
 float A=dot(d.xy,d.xy),B=dot(pos.xy,d.xy),C0=dot(pos.xy,pos.xy);if(A>1e-9){float q=B*B-A*(C0-1.);if(q>0.){float t=(-B-sqrt(q))/A,z=pos.z+d.z*t;if(t>0.&&z>TH&&z<WH&&t<tS){tS=t;kd=3;}}
  q=B*B-A*(C0-RI*RI);if(q>0.){float t=(-B+sqrt(q))/A,z=pos.z+d.z*t;if(t>0.&&z>0.&&z<WH&&t<tS){tS=t;kd=4;}}}
 vec3 k3=vec3(1,1,1./(HD*HD));float da=dot(d*d,k3),db=dot(d*pos,k3),dc=dot(pos*pos,k3)-1.,dq=db*db-da*dc,ta=-1.,tb=-1.;if(dq>0.){ta=(-db-sqrt(dq))/da;tb=(-db+sqrt(dq))/da;}
 vec3 q;if(tb>0.&&tb<tS){q=pos+d*tb;if(q.z>0.){vec4 s=shell(q,d,tb);c=c*(1.-s.a)+s.rgb;}}
 vec3 P=pos+d*tS;vec3 gc=ground((pos+d*t0).xy,d,t0);// outside the branch so the texture knows its size
 if(kd==1)c=gc;else if(kd==2)c=ice(P,1.);else if(kd==4)c=ice(P,.62+.3*P.z/WH);else if(kd==3)c=mix(ice(P,.8),c,smoothstep(.004,TH,P.z))*mix(1.,.55,smoothstep(WH,TH,P.z));
 // light hanging in the air between the lamp and the ground
 if(dq>0.&&tb>0.){float a0=max(ta,0.),a1=min(tS,tb);if(a1>a0){float dt=(a1-a0)/14.,s=0.,j=hash(fc);for(int i=0;i<14;i++){vec3 v=pos+d*(a0+(float(i)+j)*dt);if(v.z<=0.||v.z>S.z*.985)continue;vec2 h=S.xy+(v.xy-S.xy)*S.z/(S.z-v.z);s+=lit(h)*(.22+1.3*exp(-length(v-S)*5.));}
  c+=vec3(1.,.80,.48)*s*dt*mix(.34,.17,beam)*glass;}}
 lamp(d,S,RS,c);ball(d,c);dark(d,c);
 if(ta>0.&&ta<tS){q=pos+d*ta;if(q.z>0.){vec4 s=shell(q,d,ta);c=c*(1.-s.a)+s.rgb;}}
 return c;}
void main(){vec3 c=scene(gl_FragCoord.xy);if(aa>.5)c=(c+scene(gl_FragCoord.xy+vec2(.37,.13))+scene(gl_FragCoord.xy+vec2(-.13,.37))+scene(gl_FragCoord.xy+vec2(-.33,-.29)))/4.;o=vec4(c+(hash(gl_FragCoord.xy+7.)-.5)/200.,1);}`;
let C=null;
const TOPPAD=()=>sideways()?86:92,BOTPAD=64;
// the camera circles the map. It backs off until the whole thing fits, then zooms toward you
function camera(W,H){const c=S.cam,k=ss(0,1,S.k),pit=lerp(c.pitch[0],c.pitch[1],k),zoom=Math.exp(lerp(Math.log(c.zoom[0]),Math.log(c.zoom[1]),k)),y=c.yaw,foc=1.25*Math.max(W*.8,H),v=[Math.cos(pit)*Math.cos(y),Math.cos(pit)*Math.sin(y),Math.sin(pit)],F=mul(v,-1),G=[-Math.sin(y),Math.cos(y),0],U=cross(G,F),aw=W*(sideways()?.86:.95),top=TOPPAD(),ah=Math.max(90,H-top-BOTPAD),
  box=D0=>{let a=1e9,b=-1e9,e=1e9,f=-1e9;const P=mul(v,D0);for(let i=0;i<=20;i++){const q=i===20?[0,0,HD]:i%2?[.72*Math.cos(i*TAU/20),.72*Math.sin(i*TAU/20),domeZ(.72,0)]:[Math.cos(i*TAU/20),Math.sin(i*TAU/20),0],r=sub(q,P),z=dot(r,F),X=foc*dot(r,G)/z,Y=-foc*dot(r,U)/z;a=Math.min(a,X);b=Math.max(b,X);e=Math.min(e,Y);f=Math.max(f,Y)}return[Math.max(-a,b)*2,f-e,(e+f)/2]};
  let lo=1.25,hi=14;for(let i=0;i<16;i++){const m=(lo+hi)/2,b=box(m);b[0]<aw&&b[1]<ah?hi=m:lo=m}const B=box(hi),near=ss(1.15,2.6,zoom),me=spot(S.place.lat,S.place.lon),tg=mul(add(me,[0,0,.05]),near),pos=add(tg,mul(v,hi/zoom)),cx=W/2,cy=lerp(top+ah/2-B[2],H*.52,near);
  return{pos,F,G,U,foc,cx,cy,W,H,k,p:P=>{const r=sub(P,pos),z=dot(r,F);return z<.02?null:[cx+foc*dot(r,G)/z,cy-foc*dot(r,U)/z,z]}}}
// where lamps are drawn. Real ones would be specks, so they're enlarged, and in an eclipse the gaps between them are enlarged to match
function lamps(q){const s=lampAt(q.d,q),m=lampAt(moonOf(q),q,MOONF),r=lampAt(mul(q.d,-1),q,MOONF),big=LAMP*(S.sub==='moon'||inE()?1.25:1)*(inE()&&S.ev.k==='solar'?lerp(.9,.5,S.k):1),X=big/(.2625/180);let M=m,Rh=r;
  if(inE()){const mv=(a,b,f)=>{const x=a[0]+(b[0]-a[0])*X,y=a[1]+(b[1]-a[1])*X,h=Math.hypot(x,y);return h>.99?b:[x,y,domeZ(x,y,f)]};if(S.ev.k==='solar')M=mv(s,m,.93);else Rh=mv(m,r,MOONF*.97)}
  return{s,m,M,Rh,big,rr:(S.sub==='moon'||inE()&&S.ev.k!=='solar')?big*(inE()?clamp(shade(q).u/RMOON,2,3.2):1.25)*FA.shade:0}}
// how light gets from a lamp to your eye: it has to arrive from the direction where you see it
function lightPath(P,e,p=S.place){const o=spot(p.lat,p.lon,.004),u=inModel(e,p),L=len(sub(P,o)),k=Math.min(.55*L,u[2]>.02?HD*.93/u[2]:9),c=add(o,mul(u,k)),out=[];for(let i=0;i<=48;i++){const t=i/48,a=(1-t)*(1-t),b=2*t*(1-t),g=t*t,v=[0,1,2].map(j=>a*P[j]+b*c[j]+g*o[j]);if(v[2]<0&&i<47)return{pts:out,short:out[out.length-1]};out.push(v)}return{pts:out,short:null}}
// stars are painted after the lamps, so keep them off the Moon and the shadow object
const hideBehind=(c,l,sc,H)=>{const at=(P,r)=>{const p=c.p(P);return p&&r>0?[p[0]*sc,H-p[1]*sc,c.foc*r/p[2]*sc*1.05]:[0,0,-1]};return{hm:at(l.M,l.big),hr:at(l.Rh,l.rr)}};
// labels that step out of each other's way. Each one tries above, below, right, then left
function labeler(x,w){const used=[];return(t,p,r,o={})=>{if(!p)return;const z=o.z||13,W=t.length*z*.55,tries={up:['center',p[0],p[1]-r-z*.8],down:['center',p[0],p[1]+r+z*.95],right:['left',p[0]+r+5,p[1]],left:['right',p[0]-r-5,p[1]]};
  for(const k of o.at||['up','down','right','left']){let[al,X,Y]=tries[k];if(al==='center')X=clamp(X,W/2+8,w-W/2-8);const l=al==='center'?X-W/2:al==='left'?X:X-W,b=[l,Y-z*.6,l+W,Y+z*.6];if(used.some(u=>b[0]<u[2]&&b[2]>u[0]&&b[1]<u[3]&&b[3]>u[1]))continue;used.push(b);text(x,t,X,Y,{w:600,...o,al});return}}}
const mid=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
function drawModel(){const W=oS.width,H=oS.height;if(W<4||H<4)return;const x=xS,q=cur,sc=dpr,g=sGL.g,w=W/sc,h=H/sc;C=camera(w,h);const c=C,k=c.k,l=lamps(q),J=eqj(),sb=toBody(q.d,q),mb=moonOf(q),cosE=dot(norm(mb),q.d);
  g.viewport(0,0,W,H);const base={res:[W,H],cen:[c.cx*sc,H-c.cy*sc],foc:c.foc*sc,F:c.F,G:c.G,U:c.U,HD,beam:FA.beam,pos:c.pos,sb};
  // the Moon's lit side turns toward the Sun lamp by the real amount, or straight at you when nothing is painted on
  const d0=norm(sub(l.M,c.pos)),sd=sub(l.s,l.M),side=norm(sub(sd,mul(d0,dot(sd,d0)))),cs=lerp(-1,cosE,FA.phase),ms=norm(add(mul(d0,cs),mul(side,Math.sqrt(Math.max(0,1-cs*cs))))),sol=inE()&&S.ev.k==='solar',fsh=flatShadow(q),okS=Math.min(FA.bend,FA.mirror),near=sep(q)<2.2,su=!sol&&inE()?shU(q,v=>v):{shA:[1,0,0],shO:[0,0,0],shR:[-9,-8,0]};
  // the eclipsed Moon's shading, turned so the shadow object is on the side where you see it
  if(su.shR[0]>-5){const f2=norm(sub(l.Rh,l.M)),r=len(shade(q).off),e1=norm(sub(f2,mul(d0,dot(f2,d0))));su.shA=d0;su.shO=mul(e1,-r)}
  const lf=(1-cs)/2*(1-.85*(su.shR[2]||0));
  sGL.quad(pFl,{...base,S:l.s,RS:l.big,M:l.M,RM:l.big*(sol?.97:1),Rh:l.Rh,RR:l.rr,glass:lerp(1,.5,k),moonK:lf,ms,aa:sc<1.6?1:0,MB:new Float32Array([0,1,2].flatMap(j=>[-c.F[j],c.G[j],c.U[j]])),day:0,night:1,sea:2,moon:3,eK:near?okS:0,eM:toBody(mb,q),eA:toBody(norm(sub(mb,mul(q.d,q.r*ER))),q),eD:q.r*ER,fs:near&&fsh?[fsh[0],fsh[1],1-okS]:[0,0,0],...su});
  sGL.stars({...base,N:matOf(v=>toBody(J(v),q)),sl:l.s,px:sc,mode:3,...hideBehind(c,l,sc,H),vis:S.sub==='stars'?1:lerp(.75,.4,k)});
  x.setTransform(sc,0,0,sc,0,0);x.clearRect(0,0,w,h);let land=null;const lab=labeler(x,w),P=c.p,year=S.mode==='year',sub_=S.sub,L3=(pts,col,wd,ds)=>stroke(x,pts.map(P),col,wd,ds);
  if(sub_==='stars'&&S.lines)drawLines(x,v=>P(lampAt(v,q)),'rgba(160,190,255,.34)',1);
  // today's circle, or a year of them
  if(sub_==='sun'&&year&&!inE()){const Y=yearSamples();for(let m=0;m<12;m++){const s=Y.find(s=>s.m===m&&s.dom===21),L=lampAt(s.d,s),r=Math.hypot(L[0],L[1]),on=m===loc().getUTCMonth();L3(Array.from({length:97},(_,i)=>[r*Math.cos(i/96*TAU),r*Math.sin(i/96*TAU),L[2]]),HUE[m]+(on?'ff':'66'),on?2.4:1.2)}
    for(const s of Y){if(s.dom%5!==1||s.dom===31)continue;const p=P(lampAt(s.d,s));if(p){x.globalAlpha=s.ms<=S.t+1?1:.4;disc(x,p,s.dom===1?2.8:1.8,HUE[s.m]);x.globalAlpha=1}}}
  else if(sub_==='planets'){for(const n of S.pls){const D1=daySamples().map(s=>lampAt(norm(plOf(s,n)),s));if(!year)L3(D1,PL[n].c+'55',1.2);else L3(plYear(n).map(o=>lampAt(o.v,q)),PL[n].c+'cc',1.6)}
    const tag=tagger(x);for(const n of S.pls){const p=P(lampAt(norm(plOf(q,n)),q));if(!p)continue;const G2=x.createRadialGradient(p[0],p[1],0,p[0],p[1],13);G2.addColorStop(0,PL[n].c);G2.addColorStop(1,PL[n].c+'00');disc(x,p,13,G2);disc(x,p,4,'#fff');tag(n,p,7,{z:12,w:650})}}
  else if(sub_!=='stars'){const mo=sub_==='moon',D1=(year?monthSamples():daySamples()),v=D1.map(s=>mo?lampAt(moonOf(s),s,MOONF):lampAt(s.d,s)),col=mo?MOONC:'255,200,87';if(!inE()){if(year)v.forEach((a,i)=>{const p=P(a);if(p){x.globalAlpha=D1[i].ms<=S.t+1?.95:.4;disc(x,p,2.4,'#fdf6e2');x.globalAlpha=1}});
      else{const i=clamp(Math.floor((S.t-D1[0].ms)/6e5),0,144),n0=bodyLamp(q);L3([n0,...v.slice(i+1)],`rgba(${col},.38)`,1.4);L3([...v.slice(0,i+1),n0],`rgba(${col},.85)`,2)}}}
  if(sol)drawShadows(x,P,q);
  // straight down from the lamp to the spot it hangs over
  const lp=sub_==='moon'?l.M:l.s;if(sub_==='sun'||sub_==='moon')L3([lp,[lp[0],lp[1],0]],`rgba(255,255,255,${.4*(1-k)})`,1,[2,5]);
  const me=P(spot(S.place.lat,S.place.lon,.003)),day_=sub_==='stars'?!year:true;
  if(S.sight&&sub_==='sun'&&!inE()){const T=sightLines(q);for(const o of T.o){L3([o.a,o.b],'rgba(124,204,255,.62)',1.2);const p=P(o.a);if(p)disc(x,p,2.6,'#7cccff')}}
  else if(day_&&sub_!=='planets'||sub_==='planets'&&S.pls.length===1&&!year){const T=sub_==='sun'?l.s:sub_==='moon'?l.M:bodyLamp(q),rgb=sub_==='sun'?'255,200,87':sub_==='stars'?'207,227,255':MOONC;
    // in the south, everyone faces away from everyone else and still sees the same star
    if(sub_==='stars'&&S.place.lat<0)for(const n of SOUTH){const p=ALL.find(c=>c.n===n);if(!p||p===S.place)continue;const e=enu(poleStar(p),q,p);L3(lightPath(T,e,p).pts,'rgba(207,227,255,.34)',1.1);const a=P(spot(p.lat,p.lon));if(a){disc(x,a,2.4,'#cfe3ff');if(k<.6||w>500)text(x,n,a[0]+6,a[1],{z:11,c:'rgba(225,236,255,.8)'})}}
    const b=lightPath(T,lift(body(q)));L3(b.pts,`rgba(${rgb},.95)`,2.2,b.short?[2,6]:null);if(b.short){const p=P(b.short);if(p){x.strokeStyle=`rgba(${rgb},.95)`;x.lineWidth=1.8;x.beginPath();x.moveTo(p[0]-4,p[1]-4);x.lineTo(p[0]+4,p[1]+4);x.moveTo(p[0]+4,p[1]-4);x.lineTo(p[0]-4,p[1]+4);x.stroke();if(me&&Math.hypot(p[0]-me[0],p[1]-me[1])>40&&(sub_==='sun'||sub_==='moon'))land=p}}
    if(sub_==='stars'){const p=P(T);if(p)ringTo(x,p,8,'#cfe3ff')}}
  if(me){x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=6*sc;disc(x,me,7.5,'#fff');x.shadowBlur=0;disc(x,me,5.5,'#ff5d8f');lab('You',me,7,{z:14,at:['right','left','down']})}
  const s=P(l.s),m=P(l.M),rad=(p,r)=>p?c.foc*r/p[2]:0;if(sol)trackLabels(P,lab);
  if(sub_==='stars'&&!year)lab(S.place.lat>=0?'Polaris':'South star',P(bodyLamp(q)),9,{w:650});
  if(!inE()||sol)lab('Sun',s,rad(s,l.big)+2,{c:'#ffe2a0'});if(!sol&&sub_!=='planets'&&sub_!=='stars')lab('Moon',m,rad(m,l.big)+2,{z:sub_==='moon'?14:12,c:'#fdf6e2'});
  if(land)lab('Its light lands here',land,6,{z:12,w:500,at:['down','left','right'],c:'rgba(255,255,255,.88)'});
  if(l.rr>.005)lab('Shadow object',P(l.Rh),rad(P(l.Rh),l.rr),{z:12,c:'rgba(214,190,255,.95)',at:['down','up','right','left']})}
const SOUTH=['Sydney','Cape Town','Santiago','Perth','Buenos Aires','Auckland'];
const sep=q=>Math.acos(clamp(dot(norm(moonOf(q)),q.d),-1,1))*R;
const drawLines=(x,at,col,wd)=>{const J=eqj(),V3=once('cl',Math.round(S.t/(20*DAY)),()=>CLINES.map(l=>{const o=[];for(let i=0;i<l.length;i+=2)o.push(J(vecLL(l[i+1],l[i])));return o}));for(const l of V3)stroke(x,l.map(at),col,wd)};
// two tracks for one solar eclipse: where people really stood in the dark, and where the lamps would have cast it
const tracks=()=>once('trk',S.ev.t,()=>{const a=[],b=[];for(let t=S.ev.t-3.2*36e5;t<=S.ev.t+3.2*36e5;t+=12e4){const z=sunRaw(t),h=touch(z);if(h){const[la,lo]=toLL(h,z);a.push(spot(la,lo,.004))}if(sep(z)<1.7){const f=flatShadow(z);if(f&&Math.hypot(f[0],f[1])<1)b.push([f[0],f[1],.004])}}return{a,b}});
function trackLabels(P,lab){const T=tracks(),end=(L,f)=>{const p=L.map(P).filter(Boolean);return p[Math.floor((p.length-1)*f)]};lab('Real shadow',end(T.a,.97),3,{z:12,w:650,c:'#ffd98a'});lab('Flat shadow',end(T.b,.03),3,{z:12,w:650,c:'#ff9dbd'})}
function drawShadows(x,P,q){const T=tracks(),A1=T.a.map(P),B1=T.b.map(P);
  stroke(x,B1,'rgba(255,93,143,.95)',2.2,[2,6]);stroke(x,A1,'rgba(255,200,87,.95)',2.4);
  const h=touch(q);if(h){const[la,lo]=toLL(h,q),p=P(spot(la,lo,.004));if(p){disc(x,p,4.5,'#ffc857');disc(x,p,2.6,'#0a0e1c')}}const f=flatShadow(q);if(f&&sep(q)<1.7){const p=P(f);if(p){disc(x,p,4.5,'#ff5d8f');disc(x,p,2.6,'#0a0e1c')}}}
