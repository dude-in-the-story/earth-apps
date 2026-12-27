/* ---------- planets and stars ---------- */
const PL={Mercury:{k:1,a:.387,R:2439.7,c:'#d8c8b4',day:88,win:44,mean:'close to the Sun, so catch it low at dusk or dawn',l2:'Low and bright, near the horizon'},Venus:{k:2,a:.723,R:6051.8,c:'#fff3cf',day:225,win:47,mean:'the brightest thing after the Sun and Moon',l2:'Brighter than any star'},Mars:{k:4,a:1.524,R:3389.5,c:'#ff9c6e',day:687,win:27,mean:'steady and rusty orange',l2:'Steady, and rusty orange'},Jupiter:{k:5,a:5.203,R:69911,c:'#f7dfb6',day:4333,win:15,mean:'very bright, steady and cream colored',l2:'Very bright and steady'},Saturn:{k:6,a:9.537,R:58232,c:'#f1dfa4',day:10759,win:11,mean:'steady and pale gold',l2:'Steady, and pale gold'},Uranus:{k:7,a:19.19,R:25362,c:'#b5eaf0',day:30687,win:5,mean:'pale blue-green and very faint, so bring binoculars',l2:'Very faint. Use binoculars'},Neptune:{k:8,a:30.07,R:24622,c:'#8fb4ff',day:60190,win:4,mean:'too faint for your eyes alone, so bring a telescope',l2:'Too faint without a telescope'}};
const PN=Object.keys(PL);
// where a planet appears from Earth, in AU, in the same frame as everything else
const plOf=(q,n)=>{q.pl=q.pl||{};if(!q.pl[n]){const v=A.GeoVector(n,A.MakeTime(new Date(q.ms)),true);q.pl[n]=eqj()([v.x,v.y,v.z])}return q.pl[n]};
const hms=(h,m,s)=>(h+m/60+s/3600)*15,dms=(d,m,s)=>Math.sign(d)*(Math.abs(d)+m/60+s/3600);
const WOB=[{n:'Proxima Centauri',ra:hms(14,29,42.95),dec:dms(-62,40,46.1),px:768.07,t:'The closest star after the Sun, so the biggest parallax there is'},{n:"Barnard's Star",ra:hms(17,57,48.5),dec:dms(4,41,36),px:546.98,t:'Second closest star system, 6 light-years away'},{n:'Sirius',ra:hms(6,45,8.92),dec:dms(-16,42,58),px:379.21,t:'The brightest star in the night sky'},{n:'61 Cygni',ra:hms(21,6,53.94),dec:dms(38,44,57.9),px:286,t:'The first star ever measured this way, in 1838'},{n:'Gamma Draconis',ra:hms(17,56,36.37),dec:dms(51,29,20),px:21.1,t:'Where James Bradley discovered aberration, in the 1720s'},{n:'Test star above our orbit',lam:0,bet:90,px:500,t:'Made up. Both paths come out as circles'}];
const POL=276,TRAILS=[0,1,3,6,12,24];
// the south has no bright pole star. Sigma Octantis is the closest one you can see
const SIGMA=vecLL(-88.956,317.195),starAt=n=>eqj()(n==='Polaris'?starEq[POL]:SIGMA),poleStar=(p=S.place)=>starAt(p.lat>=0?'Polaris':'South');
const skyAl=q=>S.sub==='stars'?-25:lightAlt(q);
const target=(n,q)=>n==='Polaris'?enu(starAt(n),q):n==='Sun'?enu(q.d,q):n==='Moon'?moonDir(q):enu(norm(plOf(q,n)),q);
const loopMode=()=>S.sub==='planets'&&S.mode==='year',wobMode=()=>S.sub==='stars'&&S.mode==='year';

/* ---------- the sky held still against the stars: a planet's loop ---------- */
const lamOf=v=>Math.atan2(v[1],v[0])*R;
const plYear=(n=S.pl)=>{const y=loc().getUTCFullYear();return once('ply'+n,y,()=>{const a=Date.UTC(y,0,1)-130*DAY,o=[];for(let i=0;i<=625;i+=2){const z={ms:a+i*DAY},v=norm(plOf(z,n));o.push({ms:z.ms,v})}
  for(let i=1;i<o.length-1;i++)o[i].back=w180(lamOf(o[i+1].v)-lamOf(o[i-1].v))<0;o[0].back=o[1].back;o[o.length-1].back=o[o.length-2].back;return o})};
const backing=(n,ms)=>{const Y=plYear(n);return Y[Math.max(0,Y.findIndex(o=>o.ms>=ms))].back};
function retro(){const o=plYear(),y=loc().getUTCFullYear(),r=[];let s=null;for(const p of o){if(p.back&&!s)s=p.ms;if(!p.back&&s){r.push([s-DAY,p.ms-DAY]);s=null}}return r.filter(([a,b])=>new Date(b).getUTCFullYear()>=y&&new Date(a).getUTCFullYear()<=y)}
const md=ms=>{const d=new Date(ms);return MON[d.getUTCMonth()].slice(0,3)+' '+d.getUTCDate()};
function starFrame(F,s,w,h){const G=norm(cross(F,[0,0,1])),U=cross(G,F),cx=w/2,cy=h*.56;return{F,G,U,p:v=>{const z=dot(v,F);return z<.12?null:[cx+s*dot(v,G)/z,cy-s*dot(v,U)/z]},cx,cy}}
// one planet's path in one box. With several planets, each gets a box of its own
function loopIn(n,c,small){const x=xK,sc=dpr,H=oK.height,q=cur,P=PL[n],J=eqj(),Y=plYear(n),near=Y.filter(o=>Math.abs(o.ms-q.ms)<100*DAY),F=norm(near.reduce((a,o)=>add(a,o.v),[0,0,0])),s=(Math.min(c.w,c.h*(small?2.6:1.5))/2)/Math.tan(P.win*D)*S.zoomL,G=norm(cross(F,[0,0,1])),U=cross(G,F),cx=c.x+c.w/2,cy=c.y+c.h*(small?.58:.56),pr=v=>{const z=dot(v,F);return z<.12?null:[cx+s*dot(v,G)/z,cy-s*dot(v,U)/z]},g=kGL.g;
  if(small){g.enable(g.SCISSOR_TEST);g.scissor(c.x*sc,H-(c.y+c.h)*sc,c.w*sc,c.h*sc)}kGL.stars({res:[oK.width,H],cen:[cx*sc,H-cy*sc],foc:s*sc,F,G,U,M:matOf(J),px:sc,mode:0,vis:small?.8:1});if(small)g.disable(g.SCISSOR_TEST);
  x.save();if(small){x.beginPath();x.roundRect(c.x,c.y,c.w,c.h,12);x.fillStyle='rgba(140,170,255,.06)';x.fill();x.strokeStyle='rgba(255,255,255,.14)';x.lineWidth=1;x.stroke();x.clip()}const pts=Y.map(o=>pr(o.v)),X1=c.x+c.w;
  if(!small)for(const i in STAR_NAMES){const p=pr(J(starEq[i]));if(p&&p[1]>90&&p[0]>0&&p[0]<c.w-50)text(x,STAR_NAMES[i],p[0]+8,p[1],{z:12,c:'rgba(225,234,255,.6)'})}
  stroke(x,pts,'rgba(207,227,255,.5)',small?1.4:1.8);stroke(x,pts.map((p,i)=>Y[i].back?p:null),'#ff8a4c',small?2.4:3.4);
  if(!small){let lx=-99,ly=0;Y.forEach((o,i)=>{const d=new Date(o.ms);if(d.getUTCDate()>2||!pts[i])return;const p=pts[i];if(p[0]<0||p[0]>c.w)return;disc(x,p,2.6,'#fff');if(Math.hypot(p[0]-lx,p[1]-ly)<34)return;lx=p[0];ly=p[1];text(x,MON[d.getUTCMonth()].slice(0,3),p[0],p[1]+13,{al:'center',z:11,c:'rgba(255,255,255,.75)'})})}
  const sp=pr(q.d);if(sp&&sp[0]>c.x-20&&sp[0]<X1+20){disc(x,sp,small?6:11,'#fff1c4');text(x,'Sun',sp[0],sp[1]+(small?14:22),{al:'center',z:small?10:12,c:'#ffe2a0'})}
  const p=pr(norm(plOf(q,n)));if(p){const k=small?.62:1,g2=x.createRadialGradient(p[0],p[1],2*k,p[0],p[1],20*k);g2.addColorStop(0,P.c);g2.addColorStop(1,'rgba(255,255,255,0)');x.globalAlpha=.6;disc(x,p,20*k,g2);x.globalAlpha=1;disc(x,p,6*k,P.c);if(!small)text(x,n,p[0],p[1]-18,{al:'center',z:14,w:650})}
  if(small)text(x,n,c.x+10,c.y+13,{z:12,w:650,c:backing(n,q.ms)?'#ffb18a':'#fff'});x.restore()}
function drawLoop(){const W=oK.width,H=oK.height;if(W<4||H<4)return;const x=xK,sc=dpr,w=W/sc,h=H/sc,g=kGL.g,L=S.pls;g.viewport(0,0,W,H);kGL.quad(pBK,{res:[W,H]});x.setTransform(sc,0,0,sc,0,0);x.clearRect(0,0,w,h);
  if(L.length===1){cellsK=[];return loopIn(L[0],{x:0,y:0,w,h})}cellsK=grid(L,10,98,w-20,h-110,2.4,8);for(const c of cellsK)loopIn(c.n,c,true)}

/* ---------- several planets at once ---------- */
const PN5=PN.filter(n=>n!=='Uranus'&&n!=='Neptune'),many=()=>S.sub==='planets'&&S.pls.length!==1;
function setPls(L){S.pls=PN.filter(n=>L.includes(n));if(S.pls.length&&!S.pls.includes(S.pl))S.pl=S.pls[0];S.zoomL=1;S.find=null;S.face='auto';lastTrack=''}
const plName=()=>{const L=S.pls;return!L.length?'Choose planets':L.length<3?L.join(' and '):L.length===PN.length?`All ${L.length} planets`:`${L.length} planets`};
let cellsS=[],cellsK=[];
// boxes that fill the space as evenly as they can. ar is how wide a box likes to be for its height
function grid(L,x0,y0,w,h,ar,gap=0){const n=L.length;if(!n||w<20||h<20)return[];let b=null;for(let c=1;c<=n;c++){const r=Math.ceil(n/c),s=Math.min(w/c/ar,h/r)*(1-.04*(c*r-n));if(!b||s>b.s)b={s,c,r}}
  const cw=w/b.c,ch=h/b.r;return L.map((m,i)=>{const r=Math.floor(i/b.c),k=Math.min(b.c,n-r*b.c);return{n:m,x:x0+(w-k*cw)/2+(i%b.c)*cw+gap/2,y:y0+r*ch+gap/2,w:cw-gap,h:ch-gap}})}
// names that move out of each other's way
function tagger(x){const used=[];return(t,p,r,o)=>{const z=o.z||12,w=t.length*z*.56;for(const[al,X,Y]of[['center',p[0],p[1]+r+z*.8],['center',p[0],p[1]-r-z*.7],['left',p[0]+r+5,p[1]],['right',p[0]-r-5,p[1]]]){const l=al==='center'?X-w/2:al==='left'?X:X-w,b=[l,Y-z*.55,l+w,Y+z*.55];if(used.some(u=>b[0]<u[2]&&b[2]>u[0]&&b[1]<u[3]&&b[3]>u[1]))continue;used.push(b);text(x,t,X,Y,{...o,al});return}}}
// today's path for each planet, and who is up
const upNow=q=>S.pls.map(n=>{const v=enu(norm(plOf(q,n)),q);return{n,v,a:altOf(v),az:azOf(v)}}).filter(o=>o.a>-.57).sort((a,b)=>b.a-a.a);
function drawPaths(x,pr){for(const n of S.pls){const v=once('pp'+n,day0()+wi()+S.place.lat+','+S.place.lon,()=>daySamples().map(q=>lift(enu(norm(plOf(q,n)),q))));stroke(x,v.map(a=>a[2]>=0?pr(a):null),PL[n].c+'70',1.5)}}
// face wherever the most chosen planets fit in view at once
function flock(q){const L=upNow(q);let b=null;for(const o of L){const N=L.filter(k=>Math.abs(w180(k.az-o.az))<27&&Math.abs(k.a-o.a)<32),s=N.length+N.reduce((t,k)=>t+k.a,0)/900;if(!b||s>b.s)b={s,m:norm(N.reduce((t,k)=>add(t,k.v),[0,0,0]))}}return b&&b.m}
// the ones up there but out of view, named at the edge you'd turn toward
function drawEdges(x,pr,w,h,q){sideTags(x,pr,w,h,upNow(q).map(o=>({n:o.n,v:lift(o.v),az:o.az,c:PL[o.n].c})))}
function sideTags(x,pr,w,h,list){const L=[],Rr=[];for(const o of list){const p=pr(o.v);if(p&&p[0]>8&&p[0]<w-8&&p[1]>4&&p[1]<h)continue;(w180(o.az-V.az)>0?Rr:L).push(o)}
  [[L,0],[Rr,1]].forEach(([A0,r])=>A0.sort((a,b)=>Math.abs(w180(a.az-V.az))-Math.abs(w180(b.az-V.az))).forEach((o,i)=>{const X=r?w-14:14,Y=Math.max(118,h*.36)+i*21,c=o.c;if(Y>h-70)return;x.strokeStyle=c;x.lineWidth=2;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(X-(r?3:-3),Y-5);x.lineTo(X+(r?2:-2),Y);x.lineTo(X-(r?3:-3),Y+5);x.stroke();text(x,o.n,r?X-10:X+10,Y,{al:r?'right':'left',z:13,w:600,c})}))}
function solo(n){const was=S.pls;setPls([n]);sync();toast(`Just ${n}`,'Undo',()=>{setPls(was);sync()})}

/* ---------- star wobble ---------- */
const PXC='#7cc7ff',ABC='#ffb940';
function sway(ms,st){const J=eqj(),e=A.e_tilt(A.MakeTime(new Date(S.t))).tobl*D,u=st.lam!==undefined?vecLL(st.bet,st.lam):J(vecLL(st.dec,st.ra)),E=norm(cross(Math.abs(u[2])>.9999?[1,0,0]:[0,0,1],u)),N=cross(u,E),h=t=>{const v=A.HelioVector('Earth',A.MakeTime(new Date(t)));return J([v.x,v.y,v.z])},r=h(ms),a=h(ms-36e5),b=h(ms+36e5),V=mul(sub(b,a),12),pi=st.px/1000,k=206264.806/173.144633;
  // a near star shifts opposite to where Earth is; every star leans toward where Earth is going
  return{u,r,V,p:[-pi*dot(r,E),-pi*dot(r,N)],a:[k*dot(V,E),k*dot(V,N)]}}
const wobYear=()=>{const y=loc().getUTCFullYear(),st=WOB[S.star];return once('wob',S.star+'y'+y,()=>Array.from({length:74},(_,i)=>sway(Date.UTC(y,0,1)+i*5*DAY,st)))};
function drawWobble(){const W=oK.width,H=oK.height;if(W<4||H<4)return;const x=xK,sc=dpr,w=W/sc,h=H/sc,st=WOB[S.star],Y=wobYear(),n=sway(cur.ms,st),g=kGL.g;g.viewport(0,0,W,H);
  kGL.quad(pBK,{res:[W,H]});x.setTransform(sc,0,0,sc,0,0);x.clearRect(0,0,w,h);const wide=w>600,top=wide?120:66,rad=Math.min(w/4-13,(h-top-(wide?110:46))/2),cy=top+rad,pi=st.px/1000;
  [['p','Parallax','different for every star',PXC,pi*1.25],['a','Aberration','the same for every star',ABC,25.5]].forEach(([k,t,sub,c,fov],i)=>{const cx=w*(i?.75:.25)+(i?-3:3),z=rad/fov,pt=o=>[cx-o[k][0]*z,cy-o[k][1]*z];
    x.save();x.beginPath();x.arc(cx,cy,rad,0,TAU);x.clip();x.fillStyle='rgba(8,14,34,.92)';x.fillRect(cx-rad,cy-rad,rad*2,rad*2);x.strokeStyle='rgba(255,255,255,.10)';x.lineWidth=1;const gs=k==='a'?10:pi>.4?.5:pi>.1?.2:.01;for(let a=-4;a<=4;a++){x.beginPath();x.moveTo(cx+a*gs*z,cy-rad);x.lineTo(cx+a*gs*z,cy+rad);x.moveTo(cx-rad,cy+a*gs*z);x.lineTo(cx+rad,cy+a*gs*z);x.stroke()}
    stroke(x,Y.map(pt),c+(FA.wob>.5?'88':'44'),1.6,FA.wob>.5?null:[2,5]);const now=mid([cx,cy],pt(n),FA.wob);stroke(x,[[cx,cy],now],c,1.4,[2,5]);disc(x,[cx,cy],2,'rgba(255,255,255,.6)');const G=x.createRadialGradient(now[0],now[1],0,now[0],now[1],15);G.addColorStop(0,'#fff');G.addColorStop(.3,c);G.addColorStop(1,c+'00');disc(x,now,15,G);disc(x,now,3.4,'#fff');
    x.restore();x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=1.4;x.beginPath();x.arc(cx,cy,rad,0,TAU);x.stroke();
    text(x,`one square is ${gs}″`,cx,cy+rad*.86,{al:'center',z:11,c:'rgba(255,255,255,.75)'});text(x,t,cx,cy+rad+16,{al:'center',z:15,w:650,c});text(x,sub,cx,cy+rad+33,{al:'center',z:12,c:'rgba(255,255,255,.8)'})})}

/* ---------- finding things: which way to face and how high to look ---------- */
function drawFinder(x,pr,w,h,q){if(!S.find)return;const v=lift(target(S.find,q)),al=altOf(v),az=azOf(v),c='#ffc857',p=pr(v),base=pr(aa(az,0)),deg=Math.round(mod(az,360))%360;
  if(al>1&&V.al<80){const L=[];for(let i=0;i<=24;i++)L.push(pr(aa(az,al*i/24)));stroke(x,L,c,1.6,[2,6]);const m=pr(aa(az,al*.5));if(m&&base&&p&&Math.hypot(p[0]-base[0],p[1]-base[1])>70)text(x,`${Math.round(al)}° up`,m[0]+10,m[1],{z:13,w:600,c});if(base){disc(x,base,4,c);if(base[1]<h-8)text(x,`${deg}° ${dirW(az)}`,base[0],base[1]+(Math.abs(w180(az/90*90-Math.round(az/90)*90))<12?32:17),{al:'center',z:13,w:600,c})}}
  const on=p&&p[0]>14&&p[0]<w-14&&p[1]>14&&p[1]<h-14;
  if(on){x.strokeStyle=c;x.lineWidth=2;x.setLineDash(al<0?[3,4]:[]);x.beginPath();x.arc(p[0],p[1],15,0,TAU);x.stroke();x.setLineDash([]);text(x,S.find,p[0]+21,p[1]-9,{z:14,w:650,c})}
  else{const right=w180(az-V.az)>0,X=right?w-26:26,Y=h*.55;x.strokeStyle=c;x.lineWidth=3;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(X-(right?5:-5),Y-9);x.lineTo(X+(right?4:-4),Y);x.lineTo(X-(right?5:-5),Y+9);x.stroke();text(x,S.find,right?X-14:X+14,Y,{al:right?'right':'left',z:14,w:650,c})}}
function setFind(n){S.find=S.find===n?null:n;if(S.find){S.face='find';if(S.lens==='fish')S.lens='nat';const v=target(n,now()),al=altOf(v)+refr(Math.max(-1,altOf(v)));toast(al>0?`${n}: face ${dirW(azOf(v))}, look ${Math.round(al)}° up`:`${n} is below the horizon right now`)}else if(S.face==='find')S.face='auto';sync()}
// planets show in every night sky
function drawPlanets(x,pr,w,vis,q){const own=S.sub==='planets',tag=[];for(const n of own?S.pls:PN5){if(!own&&vis<.25)continue;const v=enu(norm(plOf(q,n)),q);if(v[2]<-.004)continue;const p=pr(lift(v));if(!p||p[0]<-9||p[0]>w+9)continue;x.globalAlpha=own?1:Math.min(1,vis*1.2);const r=!own?3.4:PN5.includes(n)?(many()?5:6):3.6,G=x.createRadialGradient(p[0],p[1],0,p[0],p[1],r*3);G.addColorStop(0,PL[n].c);G.addColorStop(.3,PL[n].c+'99');G.addColorStop(1,PL[n].c+'00');disc(x,p,r*3,G);disc(x,p,r*.8,'#fff');
    if(S.find!==n){let Y=p[1];while(tag.some(t=>Math.abs(t[1]-Y)<15&&Math.abs(t[0]-p[0])<66))Y+=15;tag.push([p[0],Y]);const rt=p[0]>w-66;text(x,n,p[0]+(rt?-r-7:r+7),Y,{al:rt?'right':'left',z:own?14:12,w:own?650:500,c:own?'#fff':PL[n].c})}x.globalAlpha=1}}
function drawTrails(u,q){const hrs=TRAILS[S.trail];if(!hrs)return;const n=Math.round(clamp(hrs*22,40,240)),e={...u,px:dpr,mode:lens()==='nat'?2:1};for(let i=0;i<n;i++){const z={...q,th:q.th-(i/n)*hrs*15.041*D};kGL.stars({...e,...skyFx(z),vis:(hrs<8?.95:.6)*(1-.8*i/n),sz:.5},hrs>6?520:900)}}

/* ---------- pickers ---------- */
function markPls(){$$('#klist [data-tg]').forEach(b=>b.setAttribute('aria-checked',S.pls.includes(b.dataset.tg)));const k=S.pls.length;$$('#klist [data-all]').forEach(b=>b.disabled=k===(+b.dataset.all?PN.length:0));$('#sPick h2').textContent=k===PN.length?'All planets':k?`${k} of ${PN.length} planets`:'No planets'}
function listPick(){const q=now(),b=$('#klist');if(S.sub==='planets'){b.innerHTML='<div class="both"><button data-all="1">Select all</button><button data-all="0">Deselect all</button></div><div class="group">'+PN.map(n=>{const v=enu(norm(plOf(q,n)),q),a=altOf(v);return`<div class="line pk"><button class="tg" data-tg="${n}" role="checkbox"><i class="ck"><svg width="16" height="16" viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></i><i class="dot" style="background:${PL[n].c}"></i><span>${n}<small>${a>0?`${Math.round(a)}° up in the ${dirW(azOf(v))}${altOf(q.v)>-6?', hidden by daylight':''}`:'Below the horizon now'}</small></span></button><button class="only" data-only="${n}" aria-label="Only ${n}">Only</button></div>`}).join('')+"</div><p class=\"fine\">Uranus is barely visible without help, and only from somewhere very dark. Neptune takes binoculars or a telescope. Earth isn't listed because you're standing on it.</p>";markPls()}
  else{$('#sPick h2').textContent='Stars that wobble';b.innerHTML='<div class="group">'+WOB.map((s,i)=>`<button class="line" data-i="${i}" aria-current="${i===S.star}"><span>${s.n}<small>${s.t}</small></span><span class="v">${(s.px/1000).toFixed(2)}″</span></button>`).join('')+'</div><p class="fine">The number is the parallax. An arcsecond (″) is about the width of a dime seen from more than two miles away.</p>'}}
