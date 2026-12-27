/* ---------- math ---------- */
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const R=6371,PI=Math.PI,RAD=PI/180,TAU=2*PI,KM_MI=.621371192;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v)),lerp=(a,b,t)=>a+(b-a)*t;
const wrap=a=>((a+PI)%TAU+TAU)%TAU-PI;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.hypot(...a),unit=a=>{const n=len(a);return a.map(x=>x/n)};
const point=(lat,lon)=>[Math.cos(lat)*Math.sin(lon),Math.cos(lat)*Math.cos(lon),Math.sin(lat)];
const cityVector=c=>point(c[1]*RAD,c[2]*RAD);
// a place as [angle from the North Pole, longitude]
const polar=(p,bearing)=>[Math.atan2(Math.hypot(p[0],p[1]),p[2]),bearing??Math.atan2(p[0],p[1])];
// k is how round the surface is: 1 is the globe, 0 is the Gleason map, in between is the morph
const radial=(theta,k)=>k?Math.sin(k*theta)/k:theta;
const xyz=([theta,lambda],k)=>{const r=radial(theta,k);return[r*Math.sin(lambda),r*Math.cos(lambda),k?-2*Math.sin(k*theta/2)**2/k:0]};

// the great circle between two places, cut where it turns at the poles, with what it takes to measure it on any surface k
function arc(a,b){
  const u=cityVector(a),end=cityVector(b),n=cross(u,end);
  const angle=Math.atan2(len(n),dot(u,end));
  const v=len(n)>1e-12?unit(cross(n,u)):unit(cross(Math.abs(u[2])<.99?[0,0,1]:[0,1,0],u));
  const pos=t=>u.map((x,i)=>x*Math.cos(t)+v[i]*Math.sin(t));
  const spin=u[1]*v[0]-u[0]*v[1];
  const cuts=[0],extremum=Math.atan2(v[2],u[2]);
  for(let i=-1;i<=2;i++){const t=extremum+i*PI;if(t>1e-10&&t<angle-1e-10)cuts.push(t)}
  cuts.push(angle);cuts.sort((x,y)=>x-y);
  const path=[],samples=[];
  const sample=(t,toward)=>{const p=pos(t);if(Math.hypot(p[0],p[1])<1e-12)return polar(p,polar(pos(t+Math.sign(toward-t)*1e-7))[1]);return polar(p)};
  for(let i=1;i<cuts.length;i++){
    const t0=cuts[i-1],t1=cuts[i],p0=sample(t0,t1),p1=sample(t1,t0),part=[p0];
    const split=(tA,pA,tB,pB)=>{
      if((tB-tA>.022||Math.abs(wrap(pB[1]-pA[1]))>.07)&&tB-tA>1e-12){const mid=(tA+tB)/2,p=sample(mid,tB);split(tA,pA,mid,p);split(mid,p,tB,pB);return}
      part.push(pB);if(Math.abs(spin)<1e-14||tB===tA)return;
      const middle=(tA+tB)/2,half=(tB-tA)/2;
      // five-point Gauss quadrature on each short piece
      for(const[x,w]of[[0,.5688888888888889],[-.5384693101056831,.4786286704993665],[.5384693101056831,.4786286704993665],[-.906179845938664,.2369268850561891],[.906179845938664,.2369268850561891]]){
        const t=middle+x*half,p=pos(t),s=Math.hypot(p[0],p[1]);
        samples.push([Math.atan2(s,p[2]),(-v[2]*Math.cos(t)+u[2]*Math.sin(t))/s,spin/(s*s),w*half])}};
    split(t0,p0,t1,p1);
    if(path.length&&p0[0]<PI-1e-12)path.at(-1).push(...part.slice(1));else path.push(part)}
  const south=Math.max(...path.flat().map(p=>p[0]));
  return{path,angle,south,mid:pos(angle/2),distance(k){
    if(k===1||!samples.length)return R*angle;
    let sum=0;for(const[theta,dTheta,dLon,w]of samples)sum+=w*Math.hypot(dTheta,radial(theta,k)*dLon);return R*sum}};
}
const partsLength=(parts,k)=>parts.reduce((s,p)=>s+p.distance(k),0);
// straight across the Gleason map, as if it were the real shape of the Earth
const straight=(a,b)=>{const p=xyz(polar(cityVector(a)),0),q=xyz(polar(cityVector(b)),0);return R*Math.hypot(p[0]-q[0],p[1]-q[1])};
// that same line as places on the ground, so it can be drawn
const mapLine=(a,b)=>{const p=xyz(polar(cityVector(a)),0),q=xyz(polar(cityVector(b)),0);return Array.from({length:129},(_,i)=>{const x=lerp(p[0],q[0],i/128),y=lerp(p[1],q[1],i/128);return[Math.hypot(x,y),Math.atan2(x,y)]})};
// how much the Gleason map stretches east and west at a latitude. North and south it is always true
const stretchAt=lat=>{const t=(90-lat)*RAD;return t<1e-6?1:t/Math.sin(t)};

/* ---------- drawing the surface ---------- */
const VERT=`#version 300 es
in vec2 location;
uniform vec3 right,up,view,center;
uniform vec2 screen,translate;
uniform float k,scale;
out vec2 uv;out float grazing;
void main(){
  float theta=location.x,lon=location.y,a=k*theta;
  float r=k>0.000001?sin(a)/k:theta;
  float h=k>0.000001?-2.0*pow(sin(a*0.5),2.0)/k:0.0;
  vec2 bearing=vec2(sin(lon),cos(lon));
  vec3 p=vec3(r*bearing,h)-center;
  grazing=dot(vec3(sin(a)*bearing,cos(a)),view);
  vec2 q=vec2(dot(p,right),dot(p,up))*scale+translate;
  gl_Position=vec4(2.0*q/screen,-dot(p,view)/5.0,1.0);
  uv=vec2(lon/6.28318530718+0.5,theta/3.14159265359);
}`;
const FRAG=`#version 300 es
precision highp float;
uniform sampler2D earth;uniform float limb,grid;
in vec2 uv;in float grazing;out vec4 pixel;
float line(float v){float d=abs(fract(v+0.5)-0.5),a=clamp(fwidth(v),0.00003,0.24);return(1.0-smoothstep(a*0.22,a*1.12,d))*(1.0-smoothstep(0.07,0.24,a));}
void main(){
  if(grazing<0.0)discard;
  vec3 c=texture(earth,uv).rgb;
  float lum=dot(c,vec3(.3,.59,.11));
  c=mix(c,vec3(lum)*vec3(.80,.88,.98),smoothstep(.62,.95,lum)*.45); // calm the ice so the routes stand out
  c*=0.9;
  float g=max(line(uv.y*12.0)*(1.0-smoothstep(0.015,0.033,abs(uv.y-0.5))),line(uv.x*24.0));
  c=mix(c,vec3(.80,.92,1.0),g*.16*grid);
  float e=abs(uv.y-0.5)/max(fwidth(uv.y),0.000001),dash=1.0-smoothstep(0.55,0.73,fract(uv.x*90.0));
  c=mix(c,vec3(1.0,.85,.55),(1.0-smoothstep(.34,1.56,e))*dash*.45*grid);
  float rim=pow(1.0-clamp(grazing,0.0,1.0),2.2);
  c=mix(c,vec3(.03,.07,.16),limb*rim*.62);
  c+=vec3(.20,.42,.80)*limb*pow(1.0-clamp(grazing,0.0,1.0),5.0)*.55;
  pixel=vec4(c,1.0);
}`;
let earthImage,commonMesh;
function mesh(){const rows=128,cols=256,v=[],ix=[];for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++)v.push(PI*i/rows,TAU*j/cols-PI);
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;ix.push(a,b,a+1,b,b+1,a+1)}return[new Float32Array(v),new Uint16Array(ix)]}
function mount(host){
  const layer=document.createElement('canvas'),over=document.createElement('canvas');host.append(layer,over);
  const gl=layer.getContext('webgl2',{alpha:true,antialias:true,depth:true,premultipliedAlpha:false});
  if(!gl)throw Error('This browser needs WebGL 2 to draw the maps.');
  const p=gl.createProgram();
  for(const[type,src]of[[gl.VERTEX_SHADER,VERT],[gl.FRAGMENT_SHADER,FRAG]]){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);
  commonMesh||=mesh();const[vs,ix]=commonMesh;
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,vs,gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(p,'location');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,earthImage);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
  const ext=gl.getExtension('EXT_texture_filter_anisotropic');if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
  const u=Object.fromEntries('right up view center screen translate k scale limb grid'.split(' ').map(n=>[n,gl.getUniformLocation(p,n)]));
  new ResizeObserver(poke).observe(host);
  layer.addEventListener('webglcontextlost',e=>e.preventDefault());
  layer.addEventListener('webglcontextrestored',()=>{layer.remove();over.remove();stages[host.id]=mount(host);poke()},{once:true});
  return{host,layer,over,gl,ctx:over.getContext('2d'),u,count:ix.length};
}

/* ---------- where the camera is ---------- */
// globe: turn it. flat: slide and zoom it. morph: starts where the globe was and lands where the flat map is
const camera={lon:0,lat:0,z:1,tx:0,ty:0,tz:1},flatView={x:0,y:0,z:1,tx:0,ty:0,tz:1},morphView={lon:0,lat:0,z:1,tx:0,ty:0,tz:1};
const basis=(lon,lat)=>({view:point(lat,lon),right:[Math.cos(lon),-Math.sin(lon),0],up:[-Math.sin(lat)*Math.sin(lon),-Math.sin(lat)*Math.cos(lon),Math.cos(lat)]});
const globeScale=(w,h)=>Math.max(1,Math.min(w,h)*.45),flatScale=(w,h)=>globeScale(w,h)/PI,smooth=t=>t*t*(3-2*t);
function fitCap(k,lat,w,h){
  if(k===1)return[globeScale(w,h),0];if(k===0)return[flatScale(w,h),0];
  const tilt=Math.sin(lat),rise=Math.cos(lat);let side=0,low=Infinity,high=-Infinity;
  for(let i=0;i<=48;i++){const th=PI*i/48,r=radial(th,k),z=-2*Math.sin(k*th/2)**2/k+k;side=Math.max(side,r);low=Math.min(low,z*rise-r*Math.abs(tilt));high=Math.max(high,z*rise+r*Math.abs(tilt))}
  return[.45*Math.min(w/side,2*h/(high-low)),(low+high)/2]}
function layout(kind,w,h){
  if(kind==='globe')return{...basis(camera.lon,camera.lat),center:[0,0,-1],x:0,y:0,scale:globeScale(w,h)*camera.z,k:1,limb:1};
  if(kind==='flat')return{...basis(0,PI/2),center:[0,0,0],x:flatView.x,y:flatView.y,scale:flatScale(w,h)*flatView.z,k:0,limb:0};
  const t=smooth(S.t),k=1-S.t,lon=morphView.lon*(1-t),lat=lerp(morphView.lat,PI/2,t);
  const[fit,mid]=fitCap(k,lat,w,h),scale=fit*lerp(morphView.z,flatView.z,t);
  return{...basis(lon,lat),center:[0,0,k?-k:0],x:flatView.x*t,y:flatView.y*t+mid*scale,scale,k,limb:k};
}
function projection(f,w,h){return p=>{const q=xyz(p,f.k).map((x,i)=>x-f.center[i]),a=p[0]*f.k,l=p[1];
  const vis=dot([Math.sin(a)*Math.sin(l),Math.sin(a)*Math.cos(l),Math.cos(a)],f.view);
  return[w/2+f.x+f.scale*dot(q,f.right),h/2+f.y-f.scale*dot(q,f.up),vis]}}

const stages={};
function draw(id,kind){
  const st=stages[id];if(!st||st.gl.isContextLost())return;
  const w=st.host.clientWidth,h=st.host.clientHeight;if(!w||!h)return;
  const{layer,over,gl,ctx,u}=st,dpr=Math.min(devicePixelRatio||1,2.25),dw=Math.round(w*dpr),dh=Math.round(h*dpr);
  for(const c of[layer,over])if(c.width!==dw||c.height!==dh){c.width=dw;c.height=dh}
  const f=layout(kind,w,h);
  gl.viewport(0,0,dw,dh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  for(const n of['right','up','view','center'])gl.uniform3fv(u[n],f[n]);
  gl.uniform2f(u.screen,w,h);gl.uniform2f(u.translate,f.x,-f.y);gl.uniform1f(u.k,f.k);gl.uniform1f(u.scale,f.scale);gl.uniform1f(u.limb,f.limb);gl.uniform1f(u.grid,S.grid?1:0);
  gl.drawElements(gl.TRIANGLES,st.count,gl.UNSIGNED_SHORT,0);
  ctx.setTransform(dw/w,0,0,dh/h,0,0);ctx.clearRect(0,0,w,h);
  if(f.k===1)halo(ctx,f,w,h);
  drawRoutes(ctx,projection(f,w,h),w,h,kind==='flat'?1:kind==='morph'?clamp((S.t-.8)/.2,0,1):0);
}
// a thin glow of air around the globe, fading as it flattens
function halo(ctx,f,w,h){const r=f.scale,cx=w/2+f.x,cy=h/2+f.y;if(r<4)return;
  const g=ctx.createRadialGradient(cx,cy,r*.985,cx,cy,r*1.09);g.addColorStop(0,'rgba(110,170,255,.42)');g.addColorStop(.35,'rgba(80,140,255,.14)');g.addColorStop(1,'rgba(60,120,255,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r*1.09,0,TAU);ctx.arc(cx,cy,r*.985,0,TAU,true);ctx.fill()}

/* ---------- drawing the routes ---------- */
function trace(ctx,segments,project){ctx.beginPath();
  for(const seg of segments){let prev;for(const p of seg){const n=project(p);
    if(!prev){if(n[2]>=0)ctx.moveTo(n[0],n[1])}
    else{if((prev[2]>=0)!==(n[2]>=0)){const f=prev[2]/(prev[2]-n[2]),e=[lerp(prev[0],n[0],f),lerp(prev[1],n[1],f)];if(prev[2]>=0)ctx.lineTo(...e);else ctx.moveTo(...e)}if(n[2]>=0)ctx.lineTo(n[0],n[1])}
    prev=n}}}
const HALO='rgba(4,10,28,.78)';
// flat: how much to show the straight line, which only means something on the flat map
function drawRoutes(ctx,project,w,h,flat){
  const dots=new Map(),sel=routes[S.sel];ctx.lineJoin=ctx.lineCap='round';
  const stroke=(parts,color,width,dash=[],alpha=1,glow=false)=>{trace(ctx,parts.flatMap(p=>p.path),project);ctx.setLineDash(dash);ctx.globalAlpha=alpha;
    ctx.strokeStyle=HALO;ctx.lineWidth=width+3;ctx.stroke();
    if(glow){ctx.strokeStyle=color;ctx.globalAlpha=alpha*.28;ctx.lineWidth=width+7;ctx.stroke();ctx.globalAlpha=alpha}
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1};
  const mark=(c,color,on,kind='dot')=>{const key=c.slice(0,3).join('|')+kind;if(dots.has(key)&&!on)return;const[x,y,v]=project(polar(cityVector(c)));
    if(v<0||x<-20||y<-20||x>w+20||y>h+20)return;dots.set(key,{x,y,name:kind==='dot'?c[0]:'',color,on,kind})};
  const shown=routes.filter((r,i)=>S.all||i===S.sel);
  for(const r of shown)if(r.planned){const on=r===sel;stroke([r.plannedArc],'rgba(255,255,255,.75)',on?2:1.5,[1,6],on?1:.55);mark(r.planned,'#cfd8e6',on)}
  for(const r of shown){if(r===sel)continue;const c=routeColor(r);stroke(r.parts,c,2,[],.62);mark(r.a,c,0);mark(r.b,c,0)}
  if(sel){const c=routeColor(sel);stroke(sel.parts,c,3.2,[],1,true);if(sel.line&&flat>0)stroke([{path:[sel.line]}],STRAIGHT,2.6,[],flat);mark(sel.a,c,1);mark(sel.b,c,1);if(sel.point)mark(sel.point,'#ffc65c',1,'diamond')}
  for(const d of dots.values()){ctx.beginPath();
    if(d.kind==='diamond'){ctx.moveTo(d.x,d.y-7);ctx.lineTo(d.x+7,d.y);ctx.lineTo(d.x,d.y+7);ctx.lineTo(d.x-7,d.y);ctx.closePath()}else ctx.arc(d.x,d.y,d.on?4.6:3.4,0,TAU);
    ctx.fillStyle=d.color;ctx.strokeStyle=d.kind==='diamond'?'#3a2600':'#06122b';ctx.lineWidth=2;ctx.fill();ctx.stroke()}
  ctx.font='600 13px -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,sans-serif';ctx.textBaseline='middle';ctx.lineWidth=4;ctx.strokeStyle=HALO;
  const used=[...dots.values()].map(({x,y})=>[x-6,y-6,x+6,y+6]);
  const place=({x,y,name,on})=>{const wd=ctx.measureText(name).width+4,ht=16;
    for(const[dx,dy]of[[9,0],[-wd-9,0],[-wd/2,-14],[-wd/2,14],[9,-12],[-wd-9,-12],[9,12],[-wd-9,12],[-wd/2,-26],[-wd/2,26]]){
      const l=clamp(x+dx,3,Math.max(3,w-wd-3)),t=clamp(y+dy-ht/2,3,Math.max(3,h-ht-3)),r=l+wd,b=t+ht;
      if(used.some(([a,c,e,f])=>l<e+1&&r>a-1&&t<f+1&&b>c-1))continue;used.push([l,t,r,b]);
      ctx.fillStyle=on?'#fff':'rgba(255,255,255,.72)';ctx.strokeText(name,l+2,t+ht/2);ctx.fillText(name,l+2,t+ht/2);return}};
  const ds=[...dots.values()].filter(d=>d.name).sort((a,b)=>b.on-a.on);for(const d of ds)place(d);
}
