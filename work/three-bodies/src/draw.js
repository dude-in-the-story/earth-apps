/* ---------- helpers ---------- */
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const FONT='-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,sans-serif';
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],t)))})`,rgba=(h,a)=>`rgba(${rgb(h)},${a})`;
const MINT=[125,232,200],SAND=[255,198,92],EMBER=[255,112,72];
let DPR=1;
function prep(c){const w=Math.max(1,c.clientWidth),h=Math.max(1,c.clientHeight);DPR=Math.min(devicePixelRatio||1,2.5);const W=Math.round(w*DPR),H=Math.round(h*DPR);if(c.width!==W||c.height!==H){c.width=W;c.height=H}const x=c.getContext('2d');x.setTransform(DPR,0,0,DPR,0,0);x.clearRect(0,0,w,h);return{x,W:w,H:h}}

/* ---------- one motion, ready to draw ----------
   A run answers "where is everything at time t". It is either worked out by gravity.js, one lap of that repeated, or an exact formula */
function makeRun(sc,m,s,T,o={}){
  if(o.hop){const h=hops(m,s,T,o.hop),r={m,n:m.length,lap:0,wrap:0,T,near:h.near,end:h.end,rows:h.rows,C:2*m.length+1,hop:o.hop};r.N=r.rows.length/r.C;return fromRows(r)}
  const n=m.length,lap=o.repeat?sc.lap:0,f=o.exact?null:fly(m,s,lap?lap*1.0001:T,o.max),r={m,n,f,lap,exact:o.exact,T:lap||o.exact?T:Math.min(T,f.T),near:f?f.near:Infinity};
  r.pos=(t,out=[])=>{if(r.exact)return r.exact(t);return at(f,lap?t%lap:t,out)};
  // corners of the path, closer together where things move fast. One row is time, x y, x y, x y
  const C=2*n+1;let rows,P2=[];if(r.exact){const N=240;rows=new Float32Array((N+1)*C);for(let i=0;i<=N;i++){const t=sc.lap*i/N,p=r.exact(t);rows[i*C]=t;for(let d=0;d<2*n;d++)rows[i*C+1+d]=p[d]}r.wrap=sc.lap}
  else{const K=3,end=lap||r.T;rows=new Float32Array((f.k*K+1)*C);let N=0;for(let i=0;i<f.k;i++){const h=f.ts[i+1]-f.ts[i];for(let q=0;q<K;q++){const t=f.ts[i]+h*q/K;if(t>end)break;evalStep(f,i,h*q/K,P2);rows[N*C]=t;for(let d=0;d<2*n;d++)rows[N*C+1+d]=P2[d];N++}}at(f,end,P2);rows[N*C]=end;for(let d=0;d<2*n;d++)rows[N*C+1+d]=P2[d];N++;rows=rows.subarray(0,N*C);r.wrap=lap;r.end=at(f,r.T,[],true)}
  r.rows=rows;r.C=C;r.N=rows.length/C;if(o.light){r.f=null;fromRows(r)}return r}
// read positions off the drawn path, in straight lines between its corners. Enough for hops and for the many versions in Odds
function fromRows(r){r.pos=(t,out=[])=>{const i=Math.min(rowAt(r,t),r.N-2),a=i*r.C,b=a+r.C,h=clamp((t-r.rows[a])/(r.rows[b]-r.rows[a]||1),0,1);for(let d=1;d<r.C;d++)out[d-1]=lerp(r.rows[a+d],r.rows[b+d],h);return out};return r}
const rowAt=(r,t)=>{let a=0,b=r.N-1;while(a<b){const c=(a+b+1)>>1;r.rows[c*r.C]<=t?a=c:b=c-1}return a};

/* where to point the camera, worked out for the whole run ahead of time so sliding back and forth looks the same */
function camera(r,sc,base){const N=500,q=[[],[],[]],z=base.r0,p=[];
  for(let i=0;i<=N;i++){r.pos(r.T*i/N,p);if(r.n<3||sc.g===2){q[0].push(0);q[1].push(0);q[2].push(1);continue}
    const d=(a,b)=>Math.hypot(p[2*a]-p[2*b],p[2*a+1]-p[2*b+1]),D=[d(1,2),d(0,2),d(0,1)],k=D.indexOf(Math.min(...D)),[a,b]=[0,1,2].filter(v=>v!==k),M=r.m[a]+r.m[b],cx=(p[2*a]*r.m[a]+p[2*b]*r.m[b])/M,cy=(p[2*a+1]*r.m[a]+p[2*b+1]*r.m[b])/M,far=Math.hypot(p[2*k]-cx,p[2*k+1]-cy);
    const s=ease(2.3,3.8,far/z),x=cx*s,y=cy*s,e=j=>Math.hypot(p[2*j]-x,p[2*j+1]-y);// one was thrown out: follow the two that stayed
    q[0].push(x);q[1].push(y);q[2].push(Math.max(Math.min(2.6*z,Math.max(e(a),e(b))),lerp(Math.min(e(k),2.6*z),0,s),z*.62)/z)}
  const w=Math.max(1,Math.round(1.1*sc.rate/r.T*N)),sm=v=>v.map((_,i)=>{let a=0,b=0;for(let j=-2*w;j<=2*w;j++){const g=Math.exp(-j*j/(w*w*1.2)),u=v[clamp(i+j,0,N)];a+=g*u;b+=g}return a/b}),Q=q.map(sm);
  const g=(v,t)=>{const u=clamp(t/r.T,0,1)*N,i=Math.min(N-1,u|0);return lerp(v[i],v[i+1],u-i)};
  return t=>({cx:g(Q[0],t),cy:g(Q[1],t),z:g(Q[2],t)})}

/* ---------- the glow and the gravity rings ---------- */
const FRAG=`#version 300 es
precision highp float;uniform vec2 r;uniform vec4 b[3];uniform vec3 c[3];uniform vec3 lo,hi;uniform float ln,px;out vec4 o;
float n(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){vec2 p=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y);float f=1e-9;vec3 k=mix(hi,lo,smoothstep(0.,1.,p.y/r.y));
for(int i=0;i<3;i++){float d=length(p-b[i].xy);f+=b[i].z/sqrt(d*d+px*px*16.);float g=b[i].w/(d+b[i].w*.55);k+=c[i]*(g*g*.105+.02*g);}
float L=log2(f)*2.5,w=fwidth(L),e=abs(fract(L)-.5)/max(w,1e-5);k+=vec3(.62,.72,1.)*(1.-smoothstep(.35,1.25,e))*ln*smoothstep(.5,.12,w);
o=vec4(k+(n(gl_FragCoord.xy)-.5)/200.,1.);}`;
function glow(cv){const g=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'low-power'});if(!g)return null;let U=null;
  const init=()=>{const mk=(t,s)=>{const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));return h},p=g.createProgram();g.attachShader(p,mk(g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID<<1&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}'));g.attachShader(p,mk(g.FRAGMENT_SHADER,FRAG));g.linkProgram(p);g.useProgram(p);U=k=>g.getUniformLocation(p,k);const c={};const u=U;U=k=>c[k]??=u(k)};
  try{init()}catch(e){console.warn(e);return null}
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();U=null});cv.addEventListener('webglcontextrestored',()=>{try{init()}catch{}poke()});
  return(b,col,lo,hi,ln)=>{if(!U)return;const d=Math.min(devicePixelRatio||1,2),W=Math.round(cv.clientWidth*d),H=Math.round(cv.clientHeight*d);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}g.viewport(0,0,W,H);
    const B=new Float32Array(12),C=new Float32Array(9);for(let i=0;i<3;i++){const q=b[i];if(q){B.set([q[0]*d,q[1]*d,q[2],q[3]*d],i*4);C.set(rgb(col[i]).map(v=>v/255),i*3)}else B.set([-9e5,-9e5,0,1e-3],i*4)}
    g.uniform2f(U('r'),W,H);g.uniform1f(U('px'),d);g.uniform1f(U('ln'),ln);g.uniform4fv(U('b[0]'),B);g.uniform3fv(U('c[0]'),C);g.uniform3fv(U('lo'),lo.map(v=>v/255));g.uniform3fv(U('hi'),hi.map(v=>v/255));g.drawArrays(g.TRIANGLES,0,3)}}

/* ---------- one pane ---------- */
const NIGHT=[[23,28,78],[8,10,36]],HOT=[[82,24,52],[30,8,34]];
const views=[{},{}];
function tag(x,t,cx,cy,W,H,al='center',color='#fff',L=10,Q=10){x.font=`600 13px ${FONT}`;const w=x.measureText(t).width;let l=al==='center'?cx-w/2:al==='right'?cx-w:cx;l=clamp(l,L,Math.max(L,W-Q-w));x.textAlign='left';x.textBaseline='middle';x.lineWidth=3.5;x.lineJoin='round';x.strokeStyle='rgba(8,8,34,.72)';x.strokeText(t,l,cy);x.fillStyle=color;x.fillText(t,l,cy)}
function drawPane(i,R,t){const pane=$(i?'#pK':'#pS');if(pane.hidden)return;const{x,W,H}=prep($(i?'#cK':'#cS')),V=views[i],sc=R.sc,solo=i&&TOUR[tour]?.solo,odds=i&&S.vs==='o',run=i&&!solo&&!odds?R.B:R.A,cam=odds?(R.swarm.cam||(()=>({cx:0,cy:0,z:1})))(t):(i&&!solo?R.camB:R.camA)(t);if(W<20||H<20)return;
  const bx=boxOf(i,W,H),hx=R.base.hx*cam.z,hy=R.base.hy*cam.z,k=Math.min(bx.fit[0]/2/hx,bx.fit[1]/2/hy)*look.z;
  const om=S.turn&&sc.turn&&!S.own?sc.w:0,Z=sc.zoomMoon||0,X0=(bx.l+bx.r)/2+look.x,Y0=(bx.t+bx.b)/2+look.y;
  // from the numbers to the screen. In Turning view everything is spun back by the steady rate, so what turns with it stands still
  const put=(px,py,tt,out)=>{let a=px-(om?0:cam.cx),b=py-(om?0:cam.cy);if(om){const c=Math.cos(om*tt),s=Math.sin(om*tt);[a,b]=[a*c+b*s,b*c-a*s]}out[0]=X0+a*k;out[1]=Y0-b*k;return out};
  const real=p=>{if(Z){p[4]=p[2]+(p[4]-p[2])*Z;p[5]=p[3]+(p[5]-p[3])*Z}return p};
  const p=real([...run.pos(Math.min(t,run.T))]),n=run.n,pts=[],col=sc.col||[GOLD,BLUE,PINK],rad=j=>sc.rad?sc.rad[j]:clamp(8.5*Math.cbrt(run.m[j]),4,17);
  for(let j=0;j<n;j++)pts.push(put(p[2*j],p[2*j+1],t,[]));Object.assign(V,{pts,k,rad,put,cam});
  const heat=i&&!solo?R.heat(t)*(odds?.6:1):0,bg=[0,1].map(q=>NIGHT[q].map((v,e)=>lerp(v,HOT[q][e],heat*.9))),field=fields[i];
  const gl=pts.map((q,j)=>[q[0],q[1],run.m[j]*(sc.g===2&&j?1:1),rad(j)*2.1]);
  if(field)field(odds?[]:gl,col,bg[0],bg[1],S.lines?.13:0);else{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,mix(bg[1],bg[1],0));g.addColorStop(1,mix(bg[0],bg[0],0));x.fillStyle=g;x.fillRect(0,0,W,H)}
  x.lineJoin=x.lineCap='round';
  // Lagrange's corner, for the asteroid to wander around
  if(sc.corner){const a=Math.PI/3,u=p[2]-p[0],v=p[3]-p[1],c=put(p[0]+u*Math.cos(a)-v*Math.sin(a),p[1]+u*Math.sin(a)+v*Math.cos(a),t,[]);x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=1.2;x.setLineDash([3,6]);x.beginPath();x.moveTo(...pts[0]);x.lineTo(...pts[1]);x.lineTo(...c);x.closePath();x.stroke();x.setLineDash([])}
  // paths. The faint line is the longer history, or the whole track when it repeats. The bright tail is the last little while
  const rows=run.rows,C=run.C,q=[],walk=(j,a,b,fn)=>{const w=run.wrap;let from=w?Math.floor(a/w):0,to=w?Math.floor(b/w):0,first=1;for(let L=from;L<=to;L++){const o=L*(w||0),lo=rowAt(run,Math.max(0,a-o)),hi=rowAt(run,Math.min(w||run.T,b-o));for(let e=lo+1;e<=hi;e++){const tt=rows[e*C]+o;let u=rows[e*C+1+2*j],v=rows[e*C+2+2*j];if(Z&&j===2){const ex=rows[e*C+3],ey=rows[e*C+4];u=ex+(u-ex)*Z;v=ey+(v-ey)*Z}put(u,v,tt,q);fn(q[0],q[1],tt,first);first=0}}};
  if(odds)return drawOdds(x,W,H,t,put,col);
  x.globalCompositeOperation='lighter';
  const tail=Math.min(t,sc.g===2?(sc.loop?sc.lap*.35:YEAR/6):(run.lap||R.sc.lap&&!S.own?Math.min(R.sc.lap*.42,4):3.2)),long=sc.loop?t:sc.g===2?Math.min(t,YEAR):sc.lap&&!S.own?Math.min(t,sc.lap*3):Math.min(t,14);
  for(let j=0;j<n;j++){
    const whole=run.wrap&&(!i||solo)&&!om;x.lineWidth=1.4;x.strokeStyle=rgba(col[j],whole?.34:sc.loop?.5:.2);x.beginPath();walk(j,whole?0:t-long,whole?run.wrap-1e-6:t,(a,b,_,f)=>f?x.moveTo(a,b):x.lineTo(a,b));if(whole)x.closePath();x.stroke();
    if(tail<=0)continue;const B=22;let cur=-1,la=0,lb=0;walk(j,t-tail,t,(a,b,tt,f)=>{const s=Math.min(B-1,Math.floor((tt-t+tail)/tail*B));if(s!==cur){if(cur>=0)x.stroke();if(cur<0){x.globalCompositeOperation='source-over';x.lineCap='butt'}cur=s;const u=(s+1)/B;x.strokeStyle=rgba(col[j],u*u*.95);x.lineWidth=1+u*u*Math.min(4.5,rad(j)*.5);x.beginPath();x.moveTo(f?a:la,f?b:lb)}x.lineTo(a,b);la=a;lb=b});if(cur>=0){x.lineTo(...pts[j]);x.stroke()}x.lineCap='round';x.globalCompositeOperation='lighter'}
  x.globalCompositeOperation='source-over';
  // on the twin's side, rings mark where the first version is right now
  if(i&&S.ring&&!solo){const o=real([...R.A.pos(Math.min(t,R.A.T))]);for(let j=0;j<n;j++){const a=put(o[2*j],o[2*j+1],t,[]),d=Math.hypot(a[0]-pts[j][0],a[1]-pts[j][1]),al=ease(3,16,d);if(al<=0)continue;x.strokeStyle=rgba(col[j],.28*al);x.lineWidth=1.2;x.setLineDash([2,5]);x.beginPath();x.moveTo(...a);x.lineTo(...pts[j]);x.stroke();x.setLineDash([]);x.strokeStyle=rgba(col[j],.85*al);x.lineWidth=1.8;x.beginPath();x.arc(a[0],a[1],rad(j)+1,0,7);x.stroke()}}
  // Steps: a dot for every hop, and an arrow for the pull on each body right now
  if(i&&run.hop&&!solo){x.fillStyle='rgba(255,255,255,.8)';for(let j=0;j<n;j++){let lx=1e9,ly=0;for(let q=Math.floor(t/run.hop);q>=0&&q*run.hop>t-tail;q--){const e=real([...run.pos(q*run.hop)]),d=put(e[2*j],e[2*j+1],q*run.hop,[]);if(Math.hypot(d[0]-lx,d[1]-ly)<6)continue;[lx,ly]=d;x.beginPath();x.arc(lx,ly,1.9,0,7);x.fill()}
      if(Z)continue;let ax=0,ay=0;for(let e=0;e<n;e++)if(e!==j){const u=p[2*e]-p[2*j],v=p[2*e+1]-p[2*j+1],q=Math.hypot(u,v);ax+=run.m[e]*u/q**3;ay+=run.m[e]*v/q**3}const q=Math.hypot(ax,ay),g=put(p[2*j]+ax/q,p[2*j+1]+ay/q,t,[]),th=Math.atan2(g[1]-pts[j][1],g[0]-pts[j][0]),L=rad(j)+(sc.id==='troj'?22:clamp(24*Math.sqrt(q),12,62)),X=pts[j][0]+L*Math.cos(th),Y=pts[j][1]+L*Math.sin(th);
      x.strokeStyle='#fff';x.lineWidth=2.2;x.beginPath();x.moveTo(...pts[j]);x.lineTo(X,Y);x.moveTo(X-7*Math.cos(th-.55),Y-7*Math.sin(th-.55));x.lineTo(X,Y);x.lineTo(X-7*Math.cos(th+.55),Y-7*Math.sin(th+.55));x.stroke()}}
  // the bodies
  const gone=[];for(let j=0;j<n;j++){const[a,b]=pts[j],r=rad(j);if(a<-r||a>W+r||b<-r||b>H+r){gone.push(j);continue}
    if(!field){const g=x.createRadialGradient(a,b,0,a,b,r*5);g.addColorStop(0,rgba(col[j],.5));g.addColorStop(1,rgba(col[j],0));x.fillStyle=g;x.beginPath();x.arc(a,b,r*5,0,7);x.fill()}
    const g=x.createRadialGradient(a-r*.25,b-r*.3,0,a,b,r);g.addColorStop(0,'#fff');g.addColorStop(.42,mix(rgb(col[j]),[255,255,255],.45));g.addColorStop(1,col[j]);x.fillStyle=g;x.beginPath();x.arc(a,b,r,0,7);x.fill();
    if(S.mode==='w'&&S.sel===j&&sc.g!==2){x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=1.6;x.beginPath();x.arc(a,b,r+5,0,7);x.stroke()}}
  // speed arrows, only while setting up your own
  if(!i&&editing()){const s=R.s;V.tips=[];for(let j=0;j<n;j++){const e=put(p[2*j]+s[2*n+2*j]*ARROW,p[2*j+1]+s[2*n+2*j+1]*ARROW,0,[]),[a,b]=pts[j];V.tips.push(e);x.strokeStyle=rgba(col[j],.9);x.lineWidth=2;x.beginPath();x.moveTo(a,b);x.lineTo(...e);x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(e[0],e[1],5.5,0,7);x.fill();x.strokeStyle=col[j];x.lineWidth=2.5;x.stroke()}}else V.tips=null;
  // names, kept off the other bodies
  if(!playing||sc.g===2)for(let j=0;j<n;j++){if(gone.includes(j))continue;const[a,b]=pts[j];let up=1,o=pts.filter((_,e)=>e!==j).sort((u,v)=>Math.hypot(u[0]-a,u[1]-b)-Math.hypot(v[0]-a,v[1]-b))[0];if(o&&Math.hypot(o[0]-a,o[1]-b)<70&&o[1]<b)up=-1;if(V.tips&&V.tips[j][1]<b-4)up=-1;if(!i&&b-rad(j)-13<$('#subj').offsetTop+$('#subj').offsetHeight+10)up=-1;tag(x,sc.names[j],a,b-up*(rad(j)+13),W,H,'center',col[j])}
  // anything that has left the picture gets an arrow at the edge
  gone.forEach(j=>{const[a,b]=pts[j],cx=X0,cy=Y0,dx=a-cx,dy=b-cy,m=16,L=Math.min(((dx>0?W-m:m)-cx)/dx||9e9,((dy>0?H-70:bx.t)-cy)/dy||9e9),ex=cx+dx*L,ey=cy+dy*L,th=Math.atan2(dy,dx);x.save();x.translate(ex,ey);x.rotate(th);x.fillStyle=col[j];x.beginPath();x.moveTo(7,0);x.lineTo(-5,-6);x.lineTo(-5,6);x.closePath();x.fill();x.restore();
    const c=[p[2*j]-cam.cx,p[2*j+1]-cam.cy],right=ex>W/2,low=dy>0&&ey>H-76;tag(x,`${sc.names[j]}, ${far(Math.hypot(...c))} away`,low?ex:right?ex-14:ex+14,low?ey-20:ey,W,H,low?'center':right?'right':'left',col[j])});
}
// Odds: many versions of the same start at once, each as three small dots
function drawOdds(x,W,H,t,put,col){const L=R.swarm.runs,q=[];x.lineCap='round';x.lineWidth=1.3;
  for(const{run}of L)for(let j=0;j<run.n;j++){x.globalCompositeOperation='lighter';x.strokeStyle=rgba(col[j],.3);x.beginPath();const a=rowAt(run,Math.max(0,t-1.6)),b=rowAt(run,t);for(let e=a;e<=b;e++){put(run.rows[e*run.C+1+2*j],run.rows[e*run.C+2+2*j],run.rows[e*run.C],q);e===a?x.moveTo(q[0],q[1]):x.lineTo(q[0],q[1])}const p=run.pos(t);put(p[2*j],p[2*j+1],t,q);x.lineTo(q[0],q[1]);x.stroke()}
  x.globalCompositeOperation='source-over';for(const{run}of L){const p=run.pos(t);for(let j=0;j<run.n;j++){put(p[2*j],p[2*j+1],t,q);x.fillStyle=col[j];x.strokeStyle='rgba(8,8,34,.55)';x.lineWidth=1;x.beginPath();x.arc(q[0],q[1],4.2,0,7);x.fill();x.stroke()}}}
// the part of a pane that buttons and words leave free. fit is shared, so both panes are drawn at one scale
function boxOf(i,W,H){const side=innerWidth>=700||innerWidth>innerHeight,both=!$('#pS').hidden&&!$('#pK').hidden,top0=$('#subj').offsetTop+$('#subj').offsetHeight,say=$('#say');
  const b=i?{l:22,r:W-22,t:both||side?Math.max(say.offsetTop+Math.min(say.offsetHeight,tour<0?90:Math.max(90,H-180)),side?top0:0)+16:say.offsetTop+say.offsetHeight+22,b:H-70}:{l:22,r:W-22,t:top0+26,b:H-(side?70:62)};
  const w=b.r-b.l,h=Math.max(60,b.b-b.t);boxes[i]=[w,h];const o=both&&boxes[1-i]||[w,h];b.fit=[Math.min(w,o[0]),Math.min(h,o[1])];return b}
const boxes=[null,null];let fields=[null,null];
