/* ---------- state ---------- */
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,US=/^en-(US|LR)|^my/.test(navigator.language||'en-US');
const AIR={None:0,Normal:.17,Strong:.4};
const DEF={what:'chi',t:0,D:0,brg:null,spot:null,h:6*FT,H:100,k:.17,mi:US,mode:'d',flat:0,real:0,eye:0,xray:1,split:.44,bent:1,air:0};// bent: curve the light, or flatten the Earth instead. air: the air sheet is open
let S={...DEF},zoom=1,panX=0,panY=0;
const A={flat:0,real:0,eye:0,bent:1,air:0};// the same switches as S, but gliding between 0 and 1
const place=()=>ALL.find(p=>p.id===S.what)||ALL[0],target=()=>{const p=place();return p.b[S.t]||p.b[0]};
const tall=()=>place().thing?S.H:target().H;

/* everything the screens need, worked out once per frame */
function solve(){const p=place(),b=target(),H=tall(),R=bigR(S.k),z0=p.base,z1=z0+H;
  const o={p,b,H,R,z0,z1,h:S.h,D:S.D,sH:horizonOf(S.h,R),hh:hiddenAt(S.h,S.D,R)};
  o.hid=clamp(o.hh-z0,0,H);o.vis=H-o.hid;o.f=o.vis/H;o.gone=goneAt(S.h,z1,R);
  const far=p.spots?Math.max(...p.spots.map(s=>arc(s.la,s.lo,b.la,b.lo))):0;
  // the air must not change the scale of the picture, or the building seems to move
  o.max=Math.max(goneAt(S.h,z1,bigR(.17))*1.2,far*1.04,p.near*4);o.min=Math.min(p.near,o.max/20);if(S.D>o.max)o.max=S.D*1.02;return o}
const fracAt=(o,D,h,H=o.H)=>1-clamp(hiddenAt(h,D,o.R)-o.z0,0,H)/H;

/* ---------- drawing helpers ---------- */
let DPR=1;
function prep(c){const r=c.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height);DPR=Math.min(devicePixelRatio||1,2.5);const W=Math.round(w*DPR),H=Math.round(h*DPR);if(c.width!==W||c.height!==H){c.width=W;c.height=H}const x=c.getContext('2d');x.setTransform(DPR,0,0,DPR,0,0);x.clearRect(0,0,w,h);return{x,W:w,H:h}}
const grad=(x,y0,y1,st)=>{const g=x.createLinearGradient(0,y0,0,y1===y0?y0+1:y1);st.forEach(([a,c])=>g.addColorStop(a,c));return g};
const FONT='-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,sans-serif';
function trace(x,sh,fx,fy){x.beginPath();for(const poly of sh){poly.forEach(([a,b],i)=>i?x.lineTo(fx(a),fy(b)):x.moveTo(fx(a),fy(b)));x.closePath()}}
const wide=sh=>Math.max(...sh.flat().map(p=>Math.abs(p[0])));
function chip(x,big,small,cx,cy,color,left){x.font=`650 15px ${FONT}`;const a=x.measureText(big).width;x.font=`500 13px ${FONT}`;const b=x.measureText(small).width,w=a+b+25,l=left?cx-w:cx;
  x.fillStyle='rgba(6,14,34,.8)';x.beginPath();x.roundRect(l,cy-14,w,28,14);x.fill();x.textBaseline='middle';x.textAlign='left';x.fillStyle=color;x.font=`650 15px ${FONT}`;x.fillText(big,l+10,cy+.5);x.fillStyle='rgba(255,255,255,.85)';x.font=`500 13px ${FONT}`;x.fillText(small,l+15+a,cy+.5);return w}
function tag(x,t,cx,cy,W,color='#fff',al='center',wt=600){x.font=`${wt} 13px ${FONT}`;const w=x.measureText(t).width;let l=al==='center'?cx-w/2:al==='right'?cx-w:cx;l=clamp(l,10,W-10-w);x.textAlign='left';x.textBaseline='middle';x.lineWidth=3.5;x.lineJoin='round';x.strokeStyle='rgba(4,12,32,.7)';x.strokeText(t,l,cy);x.fillStyle=color;x.fillText(t,l,cy)}

/* ---------- from the side ---------- */
let side={};
function drawSide(o){const{x,W,H}=prep($('#cS'));if(W<20||H<20)return;
  const stack=$('#pS').offsetWidth>=innerWidth-2,top=(stack?$('#subj').getBoundingClientRect().bottom+(S.flat?48:$('#pS').clientHeight<270?4:14):$('#subj').getBoundingClientRect().bottom+(S.flat?60:40))+22,bot=H-(stack?62:86);
  const pl=Math.max(40,W*.09),pr=Math.max(46,W*.09),tips=Math.max(...SH[o.b.sh].flat().map(p=>p[1])),zMax=Math.max(o.z0+o.H*tips,o.h)*1.02,stage=lerp(o.max,Math.min(o.max,o.D*1.16),A.air),kx=(W-pl-pr)/stage;
  const drop=RE*hav(stage/RE),kS=Math.max(kx,(Math.max(bot-top,40))/(zMax+drop)),ky=Math.exp(lerp(Math.log(kS),Math.log(kx),A.real));
  const y0=lerp(top+zMax*kS,top+(bot-top)*.45,A.real),un=1/Math.max(1-A.flat,1e-7),R=o.R*un,R0=RE*un;
  // R does the math. Rd is the Earth we draw: the real one when the light bends, a flatter one when the light is kept straight
  const Rd=un/lerp(1/o.R,1/RE,A.bent),P=(s,z)=>{const t=s/Rd;return[pl+(Rd+z)*Math.sin(t)*kx,y0-(z-(Rd+z)*hav(t))*ky]};side={kx,pl,you:null};
  // night air above the water
  x.fillStyle=grad(x,0,H,[[0,'#050a1c'],[.55,'#0b1f47'],[1,'#17407a']]);x.fillRect(0,0,W,H);
  const s0=-(pl+30)/kx,s1=Math.min((W-pl+30)/kx,Rd*1.2),line=[];for(let i=0;i<=140;i++)line.push(P(lerp(s0,s1,i/140),0));
  const path=()=>{x.beginPath();line.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p))};
  for(const[w,a]of[[64,.05],[36,.07],[16,.1],[7,.14]]){path();x.strokeStyle=`rgba(120,200,255,${a})`;x.lineWidth=w;x.stroke()}
  // the Earth
  path();x.lineTo(W+40,H+40);x.lineTo(-40,H+40);x.closePath();x.fillStyle=grad(x,y0,H,[[0,'#1c6f9c'],[.35,'#12466f'],[1,'#0a2348']]);x.fill();
  const Rh=horizonOf(o.h,R),hh=hiddenAt(o.h,o.D,R),eye=P(0,o.h),tp=P(o.D,o.z1),cut=clamp(hh,o.z0,o.z1),pc=P(o.D,cut);
  const ray=(e,a,b,r=R)=>{const q=[];for(let i=0;i<=48;i++){const v=lerp(a,b,i/48);q.push(P(v,rayZ(o.h,e,v,r)))}return q},go=q=>q.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p)),to=z=>angleTo(o.h,o.D,z,R),low=-dipOf(o.h,R),past=Rh<o.D;
  // what gets through to your eye, and what doesn't
  if(hh<o.z1){x.beginPath();go([...ray(to(cut),0,o.D),...ray(to(o.z1),0,o.D).reverse()]);x.closePath();const g=x.createLinearGradient(eye[0],0,tp[0],0);g.addColorStop(0,'rgba(255,198,92,.34)');g.addColorStop(1,'rgba(255,198,92,.13)');x.fillStyle=g;x.fill()}
  if(past){const q=[];for(let i=0;i<=40;i++)q.push(P(lerp(o.D,Rh,i/40),0));x.beginPath();go([...ray(low,Rh,o.D),...q]);x.closePath();x.fillStyle='rgba(95,224,230,.17)';x.fill();
    x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=1.2;x.beginPath();go(ray(low,o.D,Math.min((W+20-pl)/kx,R*1.2)));x.stroke()}
  // for comparison: the straight line light would take with no air, or the real Earth under the flattened one
  const cmp=(1-A.flat)*(S.k?1:0);if(cmp>.01){const c1=A.bent*lerp(.38,1,A.air),c2=(1-A.bent)*A.air;x.setLineDash([5,5]);x.lineWidth=1.5;
    if(c1>.01&&horizonOf(o.h,R0)<o.D){x.strokeStyle=`rgba(255,157,187,${c1*cmp*.9})`;x.beginPath();go(ray(-dipOf(o.h,R0),0,o.D,R0));x.stroke()}
    if(c2>.01){x.strokeStyle=`rgba(255,255,255,${c2*.6})`;x.beginPath();for(let i=0;i<=60;i++){const v=lerp(0,s1,i/60),t=v/R0;x.lineTo(pl+R0*Math.sin(t)*kx,y0+R0*hav(t)*ky)}x.stroke()}x.setLineDash([])}
  x.strokeStyle='#fff';x.lineWidth=1.8;x.beginPath();go(ray(past?low:to(cut),0,o.D));x.stroke();
  // light on its way to you, while you're setting the air
  if(A.air>.05&&hh<o.z1){const e=to((cut+o.z1)/2),n=7,ph=still?0:performance.now()/2600%1;for(let i=0;i<n;i++){const u=((i+ph)/n)%1,v=o.D*(1-u);x.fillStyle=`rgba(255,226,160,${A.air*Math.min(1,u*8,(1-u)*8)})`;x.beginPath();x.arc(...P(v,rayZ(o.h,e,v,R)),2.6,0,7);x.fill()}}
  path();x.strokeStyle='#8fdcff';x.lineWidth=2;x.stroke();
  // the thing you're looking at
  const g0=P(o.D,o.z0),sh=SH[o.b.sh],px=(g0[1]-tp[1]),sq=Math.min(px,Math.min(24,W*.055)/wide(sh)),fx=a=>g0[0]+(tp[0]-g0[0])*0+a*Math.max(sq,3/wide(sh)),fy=b=>lerp(g0[1],tp[1],b);
  x.save();x.beginPath();x.rect(0,-1e4,W,pc[1]+1e4);x.clip();trace(x,sh,fx,fy);x.fillStyle='#ffc65c';x.fill();x.restore();
  x.save();x.beginPath();x.rect(0,pc[1],W,1e4);x.clip();trace(x,sh,fx,fy);x.fillStyle='#5fe0e6';x.fill();x.restore();
  const nm=o.b.n;if(A.real>.6){x.globalAlpha=(A.real-.6)*2.5;x.strokeStyle='#ffc65c';x.lineWidth=1.5;x.beginPath();x.arc(g0[0],(g0[1]+tp[1])/2,13,0,7);x.stroke();tag(x,nm,g0[0],g0[1]-27,W,'#ffd98f');x.globalAlpha=1}
  if(A.real<.4){x.globalAlpha=1-A.real*2.5;tag(x,nm,g0[0],Math.max(top-14,tp[1]-px*(tips-1)-14),W,'#ffd98f');x.globalAlpha=1}
  // horizon, then you
  if(Rh<stage){const p=P(Rh,0);x.fillStyle='#fff';x.beginPath();x.arc(p[0],p[1],3.6,0,7);x.fill();const lo=p[1]+(p[0]-pl<70?34:26),up=lo>bot+(stack?0:14),ly=up?p[1]-15:lo;if(!up){x.strokeStyle='rgba(255,255,255,.45)';x.lineWidth=1;x.beginPath();x.moveTo(p[0],p[1]+6);x.lineTo(p[0],ly-9);x.stroke()}tag(x,'Horizon '+dist(Rh),up?Math.max(p[0]+2,eye[0]+22):p[0]-12,ly,W,'#fff','left')}
  const g=P(0,0);x.strokeStyle='#ff5d8f';x.lineWidth=2.5;x.beginPath();x.moveTo(...g);x.lineTo(...eye);x.stroke();x.fillStyle='rgba(255,93,143,.28)';x.beginPath();x.arc(eye[0],eye[1],11,0,7);x.fill();x.fillStyle='#ff5d8f';x.beginPath();x.arc(eye[0],eye[1],5.5,0,7);x.fill();tag(x,'You',eye[0],eye[1]-20,W,'#ff9dbb');side.you=eye;
  side.at=g0;const st=ky/kx,bt=$('#sseg').firstElementChild,t=S.real||st<1.5?'Stretched':`Heights ×${st<10?st.toFixed(1):Math.round(st).toLocaleString()}`;if(A.real===S.real&&bt.textContent!==t)bt.textContent=t}

/* ---------- what you see ---------- */
let view={hits:[]};const GL=(()=>{let q=11;const r=()=>(q=q*16807%2147483647)/2147483647;return[...Array(150)].map(()=>[r(),r()**1.7,r()])})();
function drawView(o){const{x,W,H}=prep($('#cK'));if(W<20||H<20)return;
  const R=o.R/Math.max(1-A.flat,1e-7),gam=dipOf(o.h,R),sH=R*gam,say=$('#say').getBoundingClientRect(),pk=$('#pK').getBoundingClientRect(),sayB=say.bottom-pk.top;
  const hy0=clamp(H*.6,sayB+60,H-90),hp=clamp(Math.min(H*.4,hy0-sayB-10),40,420);
  const sh=SH[o.b.sh],sway=wide(sh)*o.H*2,land=o.p.land,want=land?(o.p.thing?sway*1.05:o.p.wide):Math.min(sway*1.12,1e9);
  let f0=hp*o.D/o.H;if(o.p.city)f0=Math.min(f0,W*o.D/2000);f0=Math.min(f0,(W-(land?0:o.p.thing&&sway>o.H*3?24:0))*o.D/want);const v0=land?Math.max(1,hp*o.D/(o.H*f0)):1;
  const f1=.77*Math.min(Math.max(W,320),620),f=Math.exp(lerp(Math.log(f0*zoom),Math.log(f1*Math.max(zoom,.6)),A.eye)),v=Math.exp(lerp(Math.log(v0),0,A.eye));
  // sit the target to one side so its neighbors fit too, and measure it on the empty side
  const u=S.brg||[0,-1],rel=(px,py)=>{const dx=px-o.b.x,dy=py-o.b.y;return[o.D-(dx*u[0]+dy*u[1]),-dx*u[1]+dy*u[0]]};
  const mid=o.p.mid??(o.p.b.length>1?o.p.b.reduce((a,b)=>a+rel(b.x,b.y)[1],0)/o.p.b.length:0),off=clamp(-f*mid/o.D,-W*.12,W*.12)*(1-A.eye);
  // from high up, the thing sits far below the horizon. Follow it down
  const deep=Math.max(0,hy0-f*v*(angleTo(o.h,o.D,o.z0,R)+gam)-(H-100))*(1-A.eye);
  const hy=hy0-deep+panY,cx=W/2+panX+off,Y=(z,s)=>hy-f*v*(angleTo(o.h,s,z,R)+gam);view={hits:[],f,v,mag:f/f1};
  // dusk
  x.fillStyle=grad(x,hy-H*.75,hy,[[0,'#0c1c44'],[.4,'#24467f'],[.7,'#6470a6'],[.9,'#cc9896'],[1,'#f6bd86']]);x.fillRect(0,0,W,hy+1);
  const gl=x.createRadialGradient(cx,hy,0,cx,hy,W*.62);gl.addColorStop(0,'rgba(255,205,140,.38)');gl.addColorStop(1,'rgba(255,190,130,0)');x.fillStyle=gl;x.fillRect(0,0,W,hy);
  x.fillStyle=grad(x,hy,Math.max(H,hy+60),[[0,'#7d7d98'],[.07,'#3f5c88'],[.35,'#1b3a68'],[1,`rgb(${[[10,34],[26,72],[56,122]].map(([a,b])=>lerp(a,b,clamp(deep/H,0,1))|0)})`]]);x.fillRect(0,hy,W,H-Math.min(hy,0));
  for(const[a,b,c]of GL){const y=hy+2+b*(H-hy),l=5+b*46*(.5+c);x.fillStyle=`rgba(255,${200+b*30|0},${160+b*70|0},${(.26*(1-b)+.04)*(.4+c*.6)})`;x.fillRect(a*(W+60)-30-l/2,y,l,.7+b*1.1)}
  // everything standing over there, farthest first
  const list=[];
  if(o.p.city)for(const c of o.p.city){const[s,q]=rel(c.x,c.y);if(s>400)list.push({s,q,c})}
  o.p.b.forEach((b,i)=>{const[s,q]=rel(b.x,b.y);if(s>400||b===o.b)list.push({s:b===o.b?o.D:s,q:b===o.b?0:q,b,i,on:b===o.b})});
  list.sort((a,b)=>b.s-a.s);const X=(q,s)=>cx+f*q/s;
  const over=[];
  for(const t of list){const hid=t.s>sH,Hb=t.b?(t.on?o.H:t.b.H):t.c.H,sp=t.b?SH[t.b.sh]:[box(-t.c.w/Hb,0,t.c.w/Hb,1)],fx=a=>X(t.q+a*Hb,t.s),fy=b=>Y(o.z0+b*Hb,t.s);
    const l=fx(-wide(sp)),r=fx(wide(sp));if(r<-20||l>W+20)continue;if(t.b)view.hits.push({i:t.i,l,r,m:(l+r)/2,top:fy(1)});
    const up=()=>{x.save();x.beginPath();x.rect(0,-9999,W,(hid?hy:1e5)+9999);x.clip()},down=()=>{x.save();x.beginPath();x.rect(0,hy,W,H*3);x.clip()};
    const yT=fy(1),yB=fy(0);
    if(t.on){over.push(t);t.fx=fx;t.fy=fy;t.sp=sp;t.l=l;t.r=r;t.yT=yT;t.yB=yB;t.hid=hid}
    up();trace(x,sp,fx,fy);x.fillStyle=t.on?grad(x,yT,Math.max(yB,yT+1),[[0,'#ffe0a0'],[.5,'#f3b45e'],[1,'#c9803f']]):t.b?grad(x,yT,yB,[[0,'#3a4a78'],[1,'#4d4f74']]):`rgba(${62+t.c.s*22|0},${66+t.c.s*18|0},${106+t.c.s*14|0},.92)`;x.fill();if(t.on){x.strokeStyle='rgba(70,28,16,.6)';x.lineWidth=1;x.stroke()}
    if(t.b&&!land&&!o.p.thing&&yB-yT>40){x.clip();const n=Math.min(40,(yB-yT)/5|0);x.fillStyle=t.on?'rgba(110,55,20,.2)':'rgba(255,214,140,.16)';for(let i=1;i<n;i++)x.fillRect(l,lerp(yB,yT,i/n),r-l,t.on?1.2:1)}
    x.restore();
    if(hid&&S.xray&&A.eye<.5&&!t.on){down();trace(x,sp,fx,fy);x.fillStyle=t.b?'rgba(95,224,230,.10)':'rgba(95,224,230,.035)';x.fill();x.restore()}}
  // the waterline, then the hidden part seen through the water
  x.fillStyle='rgba(255,226,190,.55)';x.fillRect(0,hy-.6,W,1.2);
  const t=over[0];
  if(t&&t.hid&&S.xray&&A.eye<.5){x.save();x.beginPath();x.rect(0,hy+.6,W,H*3);x.clip();trace(x,t.sp,t.fx,t.fy);x.fillStyle='rgba(95,224,230,.24)';x.fill();x.strokeStyle='rgba(120,240,245,.95)';x.lineWidth=1.4;x.setLineDash([5,4]);x.stroke();x.restore()}
  if(t&&A.eye>.5){x.globalAlpha=(A.eye-.5)*2;const m=(Math.min(t.yT,hy)+Math.min(t.yB,hy))/2;x.strokeStyle='#ffc65c';x.lineWidth=1.8;x.beginPath();x.arc(cx,m,Math.max(16,(t.yB-t.yT)*.8),0,7);x.stroke();x.globalAlpha=1}
  if(t&&A.eye<.3&&!(A.flat>0&&A.flat<1)){// measure it, right on the picture
    const wd=t.r-t.l>W*.6&&!land,lf=!land&&!wd&&t.l>132&&(mid>50||t.r+145>W),rm=clamp(land?cx+W*.2:t.r,cx+8,W-24),bx=lf?t.l-13:rm+13,k=lf?-1:1,cutY=t.hid?Math.min(hy,t.yB):t.yB,yt=clamp(t.yT,8,H),room=W-bx,bar=(a,b,c)=>{x.strokeStyle='rgba(4,12,32,.55)';x.lineWidth=5;x.beginPath();x.moveTo(bx,a);x.lineTo(bx,b);x.stroke();x.strokeStyle=c;x.lineWidth=2.5;x.beginPath();x.moveTo(bx-5*k,a);x.lineTo(bx,a);x.lineTo(bx,b);x.lineTo(bx-5*k,b);x.stroke()};
    const left=lf||room<=132,cxp=bx+(left?-10:10),low=H-(W<500?78:84),put=(a,b,c,big,small)=>{b=Math.min(b,H-6);if(b-a>5)bar(a+1.5,b-1.5,c);chip(x,big,small,cxp,clamp(wd&&left?a-20:(a+b)/2,sayB+18,low),c,left)};
    if(o.vis>0&&t.yT<cutY-.5)put(yt,cutY,'#ffc65c',size(A.flat?o.H:o.vis),'shows');
    if(!A.flat&&o.hid>0){const a=Math.max(hy,t.yT),b=t.yB,cy=wd&&left?b+21:clamp((a+Math.min(b,H-6))/2,hy+19,1e9);if(S.xray&&b-a>5)bar(a+1.5,Math.min(b,H-6)-1.5,'#5fe0e6');chip(x,size(o.hid),'hidden',cxp,Math.min(cy,low),'#5fe0e6',left)}}
  const m=view.mag,mt=(m<1.05?'1':m<10?m.toFixed(1):Math.round(m).toLocaleString())+'×';if($('#mag').textContent!==mt)$('#mag').textContent=mt;
  const tt=v>1.3&&A.eye<.5?`Heights ×${v<10?v.toFixed(1):Math.round(v)}, so it fits`:A.eye>.5?'Tap to zoom in':'';if($('#tall').textContent!==tt)$('#tall').textContent=tt}
