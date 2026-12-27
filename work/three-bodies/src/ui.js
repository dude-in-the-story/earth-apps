/* ---------- state ---------- */
const ARROW=.55,US=/^en-(US|LR)|^my/.test(navigator.language||'en-US');
const DEF={id:'three',t:0,vs:'n',stp:7,nud:4,mode:'t',sel:2,m:null,s:null,own:0,turn:0,lines:1,ring:1,mi:US,split:.5,spd:1,luck:0};
let S={...DEF},R=null,playing=false;const look={x:0,y:0,z:1};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const scene=()=>S.id==='own'?OWN:SCENES.find(s=>s.id===S.id)||SCENES[1];
const OWN={id:'own',g:0,n:'Your own',sub:'Drag the stars, set their speed',names:STARS,rate:1.25,size:1,T:60,nud:4};
const editing=()=>S.own&&!playing&&S.t===0;
// how far the pink one is moved, smallest to largest, in Earth-Sun distances
const STOPS_US=[[1,'1 foot'],[10,'10 feet'],[100,'100 feet'],[1000,'1,000 feet'],[5280,'1 mile'],[52800,'10 miles'],[528000,'100 miles'],[5.28e6,'1,000 miles'],[5.28e7,'10,000 miles'],[5.28e8,'100,000 miles'],[5.28e9,'1 million miles']].map(([f,n])=>[f*FT/AU,n]);
const STOPS_KM=[[1,'1 meter'],[10,'10 meters'],[100,'100 meters'],[1e3,'1 km'],[1e4,'10 km'],[1e5,'100 km'],[1e6,'1,000 km'],[1e7,'10,000 km'],[1e8,'100,000 km'],[1e9,'1 million km']].map(([f,n])=>[f/AU,n]);
// how big each hop is, in days. The bottom view can differ by a nudge (n), by taking bigger hops (s), or show many nudges at once (o)
const DAY=YEAR/365.25,HOPS=[[1/48,'30 minutes'],[1/24,'1 hour'],[.125,'3 hours'],[.25,'6 hours'],[.5,'12 hours'],[1,'1 day'],[2,'2 days'],[5,'5 days'],[10,'10 days']],FAR=[[5,'5 days'],[20,'20 days'],[61,'2 months'],[182,'6 months'],[365,'1 year'],[730,'2 years']];
const nudges=()=>S.mi?STOPS_US:STOPS_KM,hopping=()=>S.vs==='s',stops=()=>hopping()?S.id==='troj'?FAR:S.id==='moon'?HOPS.slice(1,8):HOPS:nudges(),idx=()=>Math.min(hopping()?S.stp:S.nud,stops().length-1),setIdx=i=>{hopping()?S.stp=i:S.nud=i},nudge=()=>stops()[idx()];
const STP={troj:3,moon:3},canOdds=()=>R.sc.g===0&&R.m.length>2;
const short=n=>n.replace(/ feet| foot/,' ft').replace(/ million/,'M').replace(/,000 (mi|km|m)/,'k $1').replace(/ miles?/,' mi').replace(/ meters?/,' m').replace(/ minutes/,' min').replace(/ hours?/,' hr').replace(/ months/,' mo').replace(/ years?/,' yr');

/* ---------- words ---------- */
const nb=s=>s.replace(/(\d|million|billion) (?=(ft|mi|km|m|yr|feet|foot|miles?|meters?|million|billion|years?|months?|days?|laps?)\b)/g,'$1\u00a0'),Cap=s=>s[0].toUpperCase()+s.slice(1),com=n=>n.toLocaleString('en-US');
const two=n=>{const p=10**Math.max(0,Math.floor(Math.log10(Math.max(n,1)))-1);return Math.round(n/p)*p};
function far(au){const m=au*AU,u=S.mi?' miles':' km',v=m/(S.mi?MI:1000);if(v<.2){const f=S.mi?m/FT:m;return com(f<10?Math.max(1,Math.round(f)):two(f))+(S.mi?' feet':' meters')}if(v<9.95)return+v.toFixed(1)+(v.toFixed(1)==='1.0'&&S.mi?' mile':u);if(v<999500)return com(two(v))+u;if(v<9.995e8){const q=v/1e6;return(q<10?+q.toFixed(1):two(q))+' million'+u}return+(v/1e9).toFixed(1)+' billion'+u}
function ages(t){const y=t/YEAR;if(y<1/12){const d=Math.max(1,Math.round(y*365.25));return d+(d===1?' day':' days')}if(y<.96){const m=Math.max(1,Math.round(y*12));return m+(m===1?' month':' months')}const q=y<10?+y.toFixed(1):Math.round(y);return com(q)+(q===1?' year':' years')}
const yr=t=>{const y=t/YEAR;return(y<.05?'0':y<10?y.toFixed(1):com(Math.round(y)))+' yr'};
const laps=()=>R.sc.lap&&!S.own&&R.sc.g===1,when=t=>laps()?'lap '+(Math.floor(t/R.sc.lap)+1):R.sc.id==='moon'?ages(t)+' in':'year '+(t/YEAR<10?(t/YEAR).toFixed(1):Math.round(t/YEAR));
const who=()=>R.sc.names[R.m.length-1],low=s=>STARS.includes(s)?s.toLowerCase():s==='Moon'||s==='Asteroid'?'the '+s.replace('Asteroid','asteroid'):s;

const adj=n=>n.replace(/ (feet|foot)$/,'-foot').replace(/ (mile|meter|minute|hour|day|month|year)s?$/,'-$1').replace(/ km$/,'-km');

/* ---------- work out both futures ---------- */
const gapAt=(A,B,t,p=[],q=[])=>{p=A.pos(Math.min(t,A.T),p);q=B.pos(Math.min(t,B.T),q);let g=0;for(let j=0;j<A.n;j++)g=Math.max(g,Math.hypot(p[2*j]-q[2*j],p[2*j+1]-q[2*j+1]));return g};
const LIMIT=.1;
function twin(i,quick){if(hopping())return makeRun(R.sc,R.m,R.s,R.T,{hop:stops()[i][0]*DAY});const s=[...R.s];s[2*(R.m.length-1)]+=stops()[i][0]*(R.sc.g===2?1:1);return makeRun(R.sc,R.m,s,R.T,{max:quick?6000:60000})}
function splitTime(B){const N=1200;for(let i=1;i<=N;i++){const t=R.T*i/N;if(gapAt(R.A,B,t)>LIMIT*R.sc.size)return t}return null}
function build(quick){const sc=scene(),m=S.own?S.m:sc.m,s=S.own?center(m,S.s):sc.s,rep=!S.own&&(sc.exact||sc.g===1);
  let T=quick?Math.min(sc.T,14):sc.T;R={sc,m,s,T,holds:{n:{},s:{}},hold:null,quick};
  R.A=makeRun(sc,m,s,T,{exact:!S.own&&sc.exact,repeat:rep&&!sc.exact,max:quick?6000:60000});if(!rep)R.T=T=R.A.T;
  let hx=0,hy=0,r0=0;if(rep||sc.g===2||m.length<3){for(let i=0;i<R.A.N;i++)for(let j=0;j<m.length;j++){hx=Math.max(hx,Math.abs(R.A.rows[i*R.A.C+1+2*j]));hy=Math.max(hy,Math.abs(R.A.rows[i*R.A.C+2+2*j]))}const e=sc.ext||1.06;hx*=e;hy*=e;r0=Math.max(hx,hy)}
  else{for(let j=0;j<m.length;j++)r0=Math.max(r0,Math.hypot(s[2*j],s[2*j+1]));hx=hy=r0}
  R.base={hx,hy,r0};R.camA=rep?()=>({cx:0,cy:0,z:1}):camera(R.A,sc,R.base);if(rep)R.camA=()=>({cx:0,cy:0,z:1});
  second();dirty()}
function second(){R.hold=R.holds[hopping()?'s':'n'];if(!R.swarm||R.swarm.key!==nudges()[Math.min(S.nud,nudges().length-1)][0])R.swarm={key:nudges()[Math.min(S.nud,nudges().length-1)][0],runs:[]};const i=idx(),sc=R.sc;R.B=twin(i,R.quick);const c=camera(R.B,sc,R.base);
  // how far apart the two versions are, and whether the twin still follows the pattern
  const N=700,G=new Float32Array(N+1),p=[],q=[];for(let k=0;k<=N;k++)G[k]=gapAt(R.A,R.B,R.T*k/N,p,q)/sc.size;R.G=G;R.N=N;const W=R.W=G.slice();for(let k=1;k<=N;k++)W[k]=Math.max(W[k],W[k-1]);
  R.broke=null;const rep=!S.own&&(sc.exact||sc.g===1);if(rep){const A=R.A,st=Math.max(1,Math.ceil(A.N/900)),M=500,seg=(a,b,j)=>{const w=A.rows,i=a*A.C+1+2*j,k=b*A.C+1+2*j,x=q[2*j]-w[i],y=q[2*j+1]-w[i+1],u=w[k]-w[i],v=w[k+1]-w[i+1],h=clamp((x*u+y*v)/(u*u+v*v||1),0,1);return Math.hypot(x-u*h,y-v*h)};for(let k=0;k<=M&&R.broke===null;k++){R.B.pos(R.T*k/M,q);for(let j=0;j<3;j++){let b=9;for(let e=0;e<A.N-1;e+=st)b=Math.min(b,seg(e,Math.min(e+st,A.N-1),j));if(b>.14){R.broke=R.T*k/M;break}}}}
  R.camB=rep?t=>{const u=c(t),w=R.broke===null?0:ease(R.broke-.4,R.broke+3,t);return{cx:u.cx*w,cy:u.cy*w,z:lerp(1,Math.max(1,u.z),w)}}:c;
  R.ts=R.hold[i]=splitTime(R.B);R.lost=[R.A,R.B].map(r=>rep&&r===R.A||m2()?null:thrown(r));
  const calm=sc.calm||rep;R.heat=t=>{const g=gapNow(t);return rep?(R.broke===null?0:ease(R.broke-1.5,R.broke+1.5,t)):calm?0:ease(-1.6,-.35,Math.log10(g+1e-9))};trackKey='';dirty()}
const m2=()=>R.m.length<3||R.sc.g===2;
const gapNow=t=>{const u=clamp(t/R.T,0,1)*R.N,i=Math.min(R.N-1,u|0);return lerp(R.G[i],R.G[i+1],u-i)};
// did one get thrown out for good? It has to be far off, moving away, and too fast to fall back
function thrown(r){const e=r.end;if(!e)return null;const d=(a,b)=>Math.hypot(e[2*a]-e[2*b],e[2*a+1]-e[2*b+1]),D=[d(1,2),d(0,2),d(0,1)],k=D.indexOf(Math.min(...D)),[a,b]=[0,1,2].filter(v=>v!==k),M=r.m[a]+r.m[b],rel=c=>e[c+2*k]-(e[c+2*a]*r.m[a]+e[c+2*b]*r.m[b])/M,x=rel(0),y=rel(1),u=rel(6),v=rel(7),q=Math.hypot(x,y);
  if(q<2.2*R.base.r0||x*u+y*v<=0||(u*u+v*v)/2<(M+r.m[k])/q)return null;let t=r.T;const p=[];while(t>0){r.pos(t,p);const c=[0,1].map(o=>(p[2*a+o]*r.m[a]+p[2*b+o]*r.m[b])/M);if(Math.hypot(p[2*k]-c[0],p[2*k+1]-c[1])<2*R.base.r0)break;t-=r.T/500}return{k,t}}
// the other nudges, a few at a time when nothing else is going on
let idle=0;function fill(){clearTimeout(idle);idle=setTimeout(()=>{if(!R||R.quick||busy)return fill();if((S.vs==='o'||TOUR[tour]?.warm)&&canOdds()&&R.swarm.runs.length<MANY){one();need=true;return fill()}const n=stops().length,o=[hopping()?Math.min(1,idx()):Math.max(0,idx()-3),...Array.from({length:n},(_,i)=>i)].find(i=>!(i in R.hold));if(o===undefined)return;const r=R;const t=splitTime(twin(o));if(r===R){R.hold[o]=t;trackKey='';need=true;if(sheet==='nud')holds()}fill()},S.vs==='o'&&R.swarm.runs.length<MANY?12:playing?220:40)}
// Odds: one more version, moved a random amount in a random direction. The same versions every time, so a run can be repeated
const MANY=24;function one(){const w=R.swarm,k=w.runs.length,h=v=>{v=Math.sin(v*127.1+k*311.7)*43758.5453;return v-Math.floor(v)},a=h(1)*2*Math.PI,r=Math.sqrt(h(2))*w.key,s=[...R.s],c=2*(R.m.length-1);s[c]+=r*Math.cos(a);s[c+1]+=r*Math.sin(a);const run=makeRun(R.sc,R.m,s,R.T,{light:1,max:30000});w.runs.push({run,out:thrown(run)});if(w.runs.length<MANY)return;
  // pull back just enough to keep most of them in view
  const M=140,p=[],z=[];for(let i=0;i<=M;i++){const d=[];for(const{run}of w.runs){run.pos(R.T*i/M,p);for(let j=0;j<run.n;j++)d.push(Math.hypot(p[2*j],p[2*j+1]))}d.sort((a,b)=>a-b);z.push(clamp(d[Math.floor(d.length*.78)]/R.base.r0*1.08,1,4.5))}
  const q=z.map((_,i)=>{let a=0,b=0;for(let j=-6;j<=6;j++){const g=Math.exp(-j*j/12);a+=g*z[clamp(i+j,0,M)];b+=g}return a/b});w.cam=t=>{const u=clamp(t/R.T,0,1)*M,i=Math.min(M-1,u|0);return{cx:0,cy:0,z:lerp(q[i],q[i+1],u-i)}}}
let busy=0;

/* ---------- what the words on screen say ---------- */
const sideways=()=>innerWidth>=700||innerWidth>innerHeight;
function words(){const[up,down]=sideways()?['On the left','On the right']:['Up there','Down here'],T=TOUR[tour],t=S.t,n=nudge()[1],g=gapNow(t),sc=R.sc,w=who(),lw=low(w),ts=R.ts,rep=!S.own&&(sc.exact||sc.g===1);
  if(T)return[T.h,typeof T.p==='function'?T.p({g:far(g*sc.size),out:g>LIMIT}):T.p];
  if(S.vs==='o')return manyWords(t,n,lw,g);if(hopping()&&!(t===0&&editing()))return hopWords(t,n,g,rep);
  if(t===0)return editing()?['Set it up','Drag a star to move it. Drag its arrow to change its speed.']:['Same start, one tiny change',`${down}, ${lw} starts ${n} out of place. Nothing else is different.`];
  const grew=`The ${adj(n)} gap is now ${far(g*sc.size)}`;
  if(R.lost[0]&&R.lost[1]&&t>=Math.max(R.lost[0].t,R.lost[1].t)&&g>LIMIT){const[a,b]=R.lost;return a.k!==b.k?['Same start, different ending',`${up}, ${low(sc.names[a.k])} gets thrown out. ${down}, it’s ${low(sc.names[b.k])}. All from ${n==='1 mile'?'one mile':n}.`]:['Same loser, different exit',`${Cap(low(sc.names[a.k]))} gets thrown out of both, at a different time or in a different direction.`]}
  if(sc.id==='moon'&&g>8)return['You lost the Moon',`Moving it ${n} was enough to pull it off Earth.`];
  if(rep&&R.broke!==null&&t>=R.broke)return['The pattern broke',`It lasted ${(R.broke/sc.lap).toFixed(1)} laps. The perfect start ${sideways()?'on the left':'up top'} goes around forever.`];
  if(ts===null||t<ts)return g<.015?['Still twins',grew+'. You can’t see it.']:['Starting to slip',grew+'.'];
  if(sc.calm||rep)return['Out of step, same dance',sc.g===2?grew+', but nothing goes wild.':`The ${adj(n)} nudge adds up, but the pattern holds.`];
  const i=Math.max(0,idx()-3),h=R.hold[i],b=stops()[i][1];let p=`They split in ${when(ts)}.`;if(i<idx()&&i in R.hold)p+=h===null?` Get ${lw} within ${b} and they’d match to the end of this run.`:h/ts>4?` Get ${lw} within ${b} and they’d match far longer.`:h>ts?` Getting ${lw} within ${b} would buy only ${ages(h-ts).replace(' ',' more ')}.`:'';
  return['Two different futures',p]}
function hopWords(t,n,g,rep){const sc=R.sc,ts=R.ts,A=adj(n),off=`${A} hops, off by ${far(g*sc.size)} so far.`,[a,b]=R.lost;
  if(t===0)return['Same start, bigger steps',`Down here, time moves in ${A} hops. The other view uses tiny ones, and tinier still when stars get close.`.replace('Down here',sideways()?'On the right':'Down here')];
  if(rep&&R.broke!==null&&t>=R.broke)return['The pattern broke',`The start was perfect. The ${A} hops weren’t.`];
  if(ts===null||t<ts)return g<.015?['Keeping up',off]:['Starting to miss',off];
  if(sc.calm||rep)return['Out of step','Every hop misses by a little, and it adds up.'];
  if(b&&t>=b.t&&(!a||a.k!==b.k))return['A wrong ending',`${A} hops threw out ${low(sc.names[b.k])}. Careful steps say ${a?low(sc.names[a.k]):'nobody leaves in this run'}.`];
  const i=Math.min(1,idx()),h=R.hold[i];return['The wrong answer',`${A} hops went wrong after ${ages(ts)}.`+(i<idx()&&h?` ${Cap(adj(stops()[i][1]))} hops last ${ages(h)}. Close passes happen too fast for either.`:' Close passes happen too fast for them.')]}
function tally(t){const c=R.m.map(()=>0);let k=0;for(const{out}of R.swarm.runs)if(out&&t>=out.t){c[out.k]++;k++}return{k,left:R.swarm.runs.length-k,say:c.map((v,j)=>v?`${low(R.sc.names[j])} ${v}`:'').filter(Boolean).join(', ')}}
function manyWords(t,n,lw,g){const N=R.swarm.runs.length;if(N<MANY)return[`Working out version ${N+1} of ${MANY}`,`In each one, ${lw} starts up to ${n} off, in a random direction.`];
  if(t===0)return[`${MANY} versions at once`,`In each one, ${lw} starts up to ${n} off, in a random direction.`];const c=tally(t);
  if(c.k)return['Count the endings',`Thrown out so far: ${c.say}. Still together: ${c.left}.`];
  return g>LIMIT?['Now nobody can say',`${MANY} versions, ${MANY} different places. There’s no telling which you’d get.`]:['One blur, for now',`${MANY} versions, each off by up to ${n}. They still agree.`]}

/* ---------- the walkthrough ----------
   Each stop sets up the real thing and lets it run while the words explain it. solo fills the screen with one version */
const ASK=[['Solved','#7de8c8'],['Not solved','#ff8a5c'],['Why it can’t be','#ff8a5c'],['What we do, 1 of 3','#cfe3ff'],['Why that runs out','#ff8a5c'],['What we do, 2 of 3','#cfe3ff'],['What we do, 3 of 3','#cfe3ff'],['Good enough','#ffc65c']];
const TOUR=[
  {id:'two',solo:1,h:'Two bodies',p:'One formula gives you any date, past or future. Newton had this done in 1687.'},
  {id:'three',solo:1,h:'Add one star',p:'Same gravity, but the formula is gone. You can’t skip ahead to the ending. You have to go through it.'},
  {id:'three',solo:1,keep:1,h:'Not enough rules',p:'Three bodies take 18 numbers to describe. Physics gives you 10 rules to pin them down. By 1890 it was proven there are no more of that kind to find.'},
  {id:'three',vs:'s',stp:7,spd:.25,h:'Take small steps',p:()=>`Work out the pulls (arrows), move a bit, repeat. The ${sideways()?'left':'top'} view takes tiny steps. This one hops 5 days at a time. Oops.`},
  {id:'three',nud:4,t:19,h:'Errors multiply',p:o=>`Tiny steps in both now. Pink just starts ${nudge()[1]} off in this one. The miss is ${o.g}${o.out?', and they’ve parted ways':' and growing'}.`},
  {id:'eight',solo:1,h:'Hunt for perfect starts',p:'Start exactly like this and it repeats forever, so its whole future is known. Computers have found thousands of these.'},
  {id:'three',vs:'o',nud:4,t:12,h:'Play the odds',p:()=>{const c=tally(S.t),N=R.swarm.runs.length;return N<MANY?`Working out version ${N+1} of ${MANY}, each with pink up to ${nudge()[1]} off.`:c.k?`Nobody can say which one you’d get, but you can count. Thrown out so far: ${c.say}. Still together: ${c.left}.`:`${MANY} versions, each with pink up to ${nudge()[1]} off. Nobody can say which one you’d get.`}},
  {id:'moon',solo:1,turn:1,h:'Why spaceflight still works',p:'The Sun does nearly all the pulling, so small steps hold up for millions of years. By 100 million, even Earth’s spot in its orbit is a guess.'}];
let tour=-1,before=null;
function go(i){if(tour<0)before={spd:S.spd,split:S.split};if(i>=TOUR.length||i<0)return leave(i>0);const o=TOUR[i],same=o.keep&&tour===i-1;tour=i;S.seen=1;S.spd=o.spd||1;S.split=o.solo?0:sideways()?.5:.44;boxes[0]=boxes[1]=null;
  if(!same){choose(o.id,false,true);S.vs=o.vs||'n';if(o.stp!=null)S.stp=o.stp;if(o.nud!=null)S.nud=Math.min(o.nud,nudges().length-1);S.turn=o.turn||0;second();S.t=o.t||0}sync();if(!still&&!playing)play()}
function leave(done){if(tour<0)return;tour=-1;Object.assign(S,before);if(!S.split)S.split=DEF.split;boxes[0]=boxes[1]=null;if(done)choose('three',false);else sync()}

/* ---------- the slider ---------- */
const WR=[.1,10],toP=()=>S.mode==='t'?S.t/R.T:S.mode==='n'?idx()/(stops().length-1):Math.log(R.m[S.sel]/WR[0])/Math.log(WR[1]/WR[0]);
let trackKey='',need=true;const poke=()=>{need=true},dirty=()=>{trackKey='';need=true;fill()};
const shade=t=>{const g=R.W[Math.round(clamp(t/R.T,0,1)*R.N)],sc=R.sc,rep=!S.own&&(sc.exact||sc.g===1),u=ease(-2,-.6,Math.log10(g+1e-9)),broke=rep?(R.broke===null?0:ease(R.broke-.6,R.broke+.6,t)):sc.calm?0:u;return MINT.map((v,i)=>lerp(lerp(v,SAND[i],u),EMBER[i],broke))};
function drawTrack(){const sc=$('#scrub'),r=sc.clientWidth,p=clamp(toP(),0,1);$('#thumb').style.left=p*r+'px';sc.setAttribute('aria-valuenow',Math.round(p*100));sc.setAttribute('aria-label',{t:'Time',n:'How far it is moved',w:'Weight'}[S.mode]);sc.setAttribute('aria-valuetext',S.mode==='t'?when(S.t):S.mode==='n'?nudge()[1]:R.m[S.sel]+' Suns');
  const key=[r,S.mode,tour,S.vs,S.mi,S.sel,Object.keys(R.hold).length].join();if(key===trackKey)return;trackKey=key;const{x,W,H}=prep($('#track')),marks=$('#marks');marks.innerHTML='';x.save();x.beginPath();x.roundRect(0,0,W,H,6);x.clip();
  const put=(t,c)=>{const s=document.createElement('span');s.textContent=nb(t);marks.append(s);const w=s.offsetWidth;s.style.left=clamp(c-w/2,0,W-w)+'px';return[clamp(c-w/2,0,W-w),w]};
  if(TOUR[tour]?.solo){x.fillStyle='rgba(207,227,255,.34)';x.fillRect(0,0,W,H);put('Slide to move through time',W/2)}
  else if(S.mode==='t'){const g=x.createLinearGradient(0,0,W,0);for(let i=0;i<=90;i++)g.addColorStop(i/90,`rgb(${shade(R.T*i/90).map(Math.round)})`);x.fillStyle=g;x.fillRect(0,0,W,H);
    const rep=!S.own&&(R.sc.exact||R.sc.g===1),b=rep&&R.broke!==null?R.broke:R.ts;put(b===null?`${hopping()?'Good for':'No split in'} ${rep?Math.round(R.T/R.sc.lap)+' laps':ages(R.T)}`:rep&&R.broke!==null?`Breaks in lap ${Math.floor(b/R.sc.lap)+1}`:hopping()&&!R.sc.calm&&!rep?`Wrong after ${ages(b)}`:`${R.sc.calm||rep?'Out of step':'Split'} ${when(b)}`,b===null?W/2:b/R.T*W)}
  else if(S.mode==='n'){const n=stops().length;x.fillStyle=`rgba(${EMBER},.75)`;x.fillRect(0,0,W,H);x.fillStyle=`rgb(${MINT})`;x.beginPath();x.moveTo(0,H);let last=1;for(let i=0;i<n;i++){const h=i in R.hold?(R.hold[i]===null?1:R.hold[i]/R.T):last;last=h;x.lineTo(i/(n-1)*W,H-h*H)}x.lineTo(W,H);x.closePath();x.fill();put(short(stops()[0][1]),0);put('Green: how long they match',W/2);put(short(stops()[n-1][1]),W)}
  else{const g=x.createLinearGradient(0,0,W,0),c=(R.sc.col||[GOLD,BLUE,PINK])[S.sel];g.addColorStop(0,rgba(c,.22));g.addColorStop(1,c);x.fillStyle=g;x.fillRect(0,0,W,H);put('0.1',0);put('1 Sun',W/2);put('10',W)}
  x.restore()}
function slide(p){if(S.mode==='t'){S.t=p>.997?R.T:p<.004?0:p*R.T;poke()}
  else if(S.mode==='n'){const n=Math.round(p*(stops().length-1));if(n!==idx()){setIdx(n);later(second)}}
  else{let v=WR[0]*(WR[1]/WR[0])**p;v=Math.abs(v-1)<.06?1:+v.toPrecision(2);if(v!==R.m[S.sel]){own();S.m[S.sel]=v;later(()=>build(true))}}
  save()}
let lt=null;function later(fn){lt=fn;need=true}
// change a famous one and it becomes yours
function own(){leave();if(S.own)return;const n=scene();S.m=[...R.m];S.s=[...R.s];S.own=1;OWN.rate=n.rate;OWN.T=Math.min(Math.max(n.T,40),75);OWN.size=n.size;S.id='own';S.turn=0;sync()}

/* ---------- controls ---------- */
const BIG='<svg width="20" height="20" viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>',SMALL='<svg width="20" height="20" viewBox="0 0 24 24"><path d="M20 10h-6V4M14 10l7-7M4 14h6v6M10 14l-7 7"/></svg>',PLAY='<svg width="24" height="24" viewBox="0 0 24 24"><path d="M8 5.2v13.6L19 12z"/></svg>',STOP='<svg width="24" height="24" viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
const canWeigh=()=>R.sc.g!==2;
function sync(){if(S.mode==='w'&&!canWeigh())S.mode='t';if(S.sel>=R.m.length)S.sel=R.m.length-1;
  $('#tiles').innerHTML=['t','n',...(canWeigh()?['w']:[]),'x'].map(m=>`<button class="tile" data-m="${m}"${m==='x'?'':` aria-pressed="${S.mode===m}"`}><b><i></i></b><span></span></button>`).join('');
  $$('.tile').forEach(b=>b.onclick=()=>{const m=b.dataset.m;leave();if(m==='x'){const u=R.broke??R.ts;if(u===null)return toast('These two match for the whole run');stop();glide(Math.max(0,u-R.sc.rate*2.5),true);S.mode='t';return sync()}if(S.mode===m){if(m==='n')return open('nud');if(m==='w'){S.sel=(S.sel+1)%R.m.length;return sync()}return open('time')}if(m!=='t')stop();S.mode=m;sync()});
  const sc=scene(),[sa,sb]=STATUS[TELL[sc.id].st];$('#subj span').textContent=sc.n;$('#subj em').textContent=sa;$('#subj i').style.background=sb;
  if(S.vs==='o'&&!canOdds())S.vs='n';const T=TOUR[tour];$('#vseg').hidden=!!T;$('#vseg [data-v=o]').hidden=!canOdds();$$('#vseg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S.vs));$('#tour').hidden=!T;$('#tiles').hidden=!!T;$('#ask').hidden=!T;if(T){$('#ask').textContent=ASK[tour][0];$('#ask').style.color=ASK[tour][1];$('#prev').textContent=tour?'Back':'Skip';$('#next').textContent=tour===TOUR.length-1?'Done':'Next';$('#dots').innerHTML=TOUR.map((_,i)=>`<i${i===tour?' class="on"':''}></i>`).join('');$('#dots').setAttribute('aria-label',`${tour+1} of ${TOUR.length}`)}$('#sseg').hidden=!sc.turn||!!S.own;$$('#sseg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.r===S.turn));$('#spd').textContent=S.spd===.5?'½×':S.spd===.25?'¼×':S.spd+'×';
  const v=innerWidth>=700||innerWidth>innerHeight,sp=S.split;$('#pS').style.flex=`${sp} 1 0`;$('#pK').style.flex=`${1-sp} 1 0`;$('#pS').hidden=sp<=0;$('#pK').hidden=sp>=1;const g=$('#grip');g.hidden=sp<=0||sp>=1;g.style.top=v?0:sp*100+'%';g.style.left=v?sp*100+'%':0;
  document.body.classList.toggle('konly',sp<=0);$('#subj').style.left=v&&sp>0&&sp<1?sp*50+'%':'50%';
  $$('[data-full]').forEach(b=>{const on=S.split===(b.dataset.full==='1'?0:1);b.innerHTML=on?SMALL:BIG;b.setAttribute('aria-label',on?'Show both views':b.dataset.full==='1'?'Fill the screen with the nudged version':'Fill the screen with the first version')});try{if(location.hash.slice(1)!==S.id)history.replaceState(null,'','#'+S.id)}catch{}trackKey='';poke();save()}
function live(){const t=$$('.tile'),set=(m,a,b)=>{const e=t.find(q=>q.dataset.m===m);if(!e)return;const B=e.querySelector('i'),E=e.lastChild;if(B.textContent!==a)B.textContent=a;if(E.textContent!==b)E.textContent=b};
  const L=laps(),w=who();set('t',nb(yr(S.t)),L?`Lap ${Math.min(Math.floor(S.t/R.sc.lap)+1,Math.round(R.T/R.sc.lap))} of ${Math.round(R.T/R.sc.lap)}`:'Time');set('n',nb(short(nudge()[1])),hopping()?'Each hop':'Nudge');set('w',+R.m[S.sel].toPrecision(2)+(R.m[S.sel]===1?' Sun':' Suns'),'Weight');{const e=t.find(q=>q.dataset.m==='w');if(e)e.firstChild.style.color=(R.sc.col||[GOLD,BLUE,PINK])[S.sel]};
  const u=R.broke??R.ts,rep=!S.own&&(R.sc.exact||R.sc.g===1);set('x',u===null?'None':nb(yr(u)),u===null?'No split':R.broke!==null?'It breaks':R.sc.calm||rep?'Out of step':hopping()?'Wrong at':'They split');
  const T=$('#tiles'),key=innerWidth+S.mode+t.map(e=>e.textContent.length).join();if(T.dataset.key!==key){T.dataset.key=key;T.classList.remove('tight');T.classList.toggle('tight',T.scrollWidth>T.clientWidth+1)}
  const[a,b]=words().map(nb),h=$('#say h1'),q=$('#say p');if(h.textContent!==a)h.textContent=a;if(q.textContent!==b)q.textContent=b}
let last=0,gl=null;const glide=(to,go)=>{gl={a:S.t,b:to,q:0,go}};
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;
  if(lt){const f=lt;lt=null;f();sync()}
  if(gl){gl.q+=dt/.7;const q=still?1:Math.min(1,gl.q),e=1-(1-q)**3;S.t=lerp(gl.a,gl.b,e);if(q>=1){const g=gl;gl=null;if(g.go)play()}need=true}
  if(playing){S.t+=dt*R.sc.rate*S.spd;if(S.t>=R.T){S.t=R.T;stop()}need=true}
  if(need){need=false;live();drawPane(0,R,S.t);drawPane(1,R,S.t);if(boxes[0]&&boxes[1]&&boxes.key!==boxes.join()){boxes.key=boxes.join();need=true}drawTrack()}
  requestAnimationFrame(frame)}
function stop(){gl=null;if(playing){playing=false;$('#play').innerHTML=PLAY;$('#play').setAttribute('aria-label','Play');save();poke()}}
function play(){if(playing)return stop();if(R.quick)build();if(S.t>=R.T-1e-6)S.t=0;if(S.mode!=='t'){S.mode='t';sync()}playing=true;$('#play').innerHTML=STOP;$('#play').setAttribute('aria-label','Pause');poke()}
function choose(id,go=true,touring){if(!touring)leave();stop();const sc=SCENES.find(s=>s.id===id);if(id!=='own'){S.own=0;S.id=id;S.nud=Math.min(sc.nud,nudges().length-1);S.turn=sc.spun?1:0}S.vs='n';S.stp=STP[id]??7;S.t=0;S.mode='t';S.sel=2;look.x=look.y=0;look.z=1;build();sync();if(go&&!still)play()}
function lucky(){leave();S.vs='n';S.stp=7;const L=LUCKY[S.luck++%LUCKY.length];stop();S.own=1;S.id='own';S.m=[...L[0]];S.s=[...L[1]];OWN.T=L[2];OWN.rate=1.25;OWN.size=1;S.nud=Math.min(L[3],nudges().length-1);S.t=0;S.mode='t';look.x=look.y=0;look.z=1;build();sync();if(!still)play()}
function mine(){leave();S.vs='n';S.stp=7;stop();if(!S.own){S.m=[1,1,1];S.s=[-.9,.5,.95,.35,-.05,-.85,.25,.45,-.4,.35,.15,-.8];OWN.T=60;OWN.rate=1.25;OWN.size=1;S.own=1;S.id='own';S.nud=4}S.turn=0;S.t=0;S.mode='t';look.x=look.y=0;look.z=1;build();sync()}

/* ---------- sheets ---------- */
let sheet=null,from=null;const icons={};
const line=(a,t,s='',v='',cur)=>`<button class="line" ${a}${cur?' aria-current="true"':''}><span class="tx">${t}${s?`<small>${s}</small>`:''}</span>${v?`<span class="v">${v}</span>`:''}</button>`,row=(a,b)=>`<div class="line"><span class="tx">${a}</span><span class="v">${b}</span></div>`;
function icon(sc){const c=document.createElement('canvas');c.width=c.height=132;const x=c.getContext('2d'),T=sc.id==='moon'?YEAR:sc.id==='troj'?sc.lap*13:sc.lap||26,r=makeRun(sc,sc.m,sc.s,T,{exact:sc.exact,repeat:sc.g===1&&!sc.exact}),Z=sc.zoomMoon||0,w=sc.id==='troj'?sc.w:0;let e=0;const g=(i,j)=>{const o=i*r.C+1;let u=r.rows[o+2*j],v=r.rows[o+2*j+1];if(Z&&j===2){u=r.rows[o+2]+(u-r.rows[o+2])*Z;v=r.rows[o+3]+(v-r.rows[o+3])*Z}if(w){const q=w*r.rows[i*r.C],c=Math.cos(q),s=Math.sin(q);return[u*c+v*s,v*c-u*s]}return[u,v]};
  for(let i=0;i<r.N;i++)for(let j=0;j<r.n;j++)e=Math.max(e,...g(i,j).map(Math.abs));x.translate(66,66);x.lineWidth=3.4;x.lineJoin='round';x.globalCompositeOperation='lighter';const col=sc.col||[GOLD,BLUE,PINK];for(let j=0;j<r.n;j++){x.strokeStyle=rgba(col[j],.85);x.beginPath();for(let i=0;i<r.N;i++){const[u,v]=g(i,j);x.lineTo(u/e*58,-v/e*58)}x.stroke()}
  if(sc.g===2||sc.id==='tri'||sc.id==='line'){x.globalCompositeOperation='source-over';for(let j=0;j<r.n;j++){const[u,v]=g(0,j);x.fillStyle=col[j];x.beginPath();x.arc(u/e*58,-v/e*58,sc.g===2?[11,7,5][j]:9,0,7);x.fill()}}return c}
function holds(){$$('#sheet [data-i] .v').forEach((e,i)=>{const h=R.hold[i],rep=!S.own&&(R.sc.exact||R.sc.g===1);e.textContent=!(i in R.hold)?'…':h===null?'never, in this run':rep?(h/R.sc.lap).toFixed(1)+' laps':ages(h)})}
const SHEETS={
  what:{t:'Three bodies',b(){const G=['Start here','Solved, one perfect start at a time','Up there right now'];return`<button class="soft" id="walk" style="margin:0 0 20px">Walk me through it</button>`+G.map((g,k)=>`<h3>${g}</h3><div class="group">${SCENES.filter(s=>s.g===k).map(s=>line(`data-id="${s.id}"`,s.n,s.sub,'',S.id===s.id)).join('')}</div>`).join('')+`<h3>Yours</h3><div class="group">${line('id="luck"','Surprise me','A fresh trio, headed for trouble')+line('id="own"','Make your own',OWN.sub,'',S.id==='own')}</div>`},
    on(){$('#walk').onclick=()=>{close();go(0)};const L=$$('#sheet [data-id]');L.forEach(b=>{const h=document.createElement('i');h.className='ic';b.prepend(h);b.onclick=()=>{close();choose(b.dataset.id)}});$('#luck').onclick=()=>{close();lucky()};$('#own').onclick=()=>{close();mine()};
      let i=0;const next=()=>{if(sheet!=='what'||i>=L.length)return;const b=L[i++],id=b.dataset.id,c=icons[id]||(icons[id]=icon(SCENES.find(s=>s.id===id)));b.firstChild.replaceChildren(c);c.className='on';setTimeout(next,icons.done?0:12);if(i===L.length)icons.done=1};setTimeout(next,icons.done?0:380)}},
  why:{t:'What’s solved here?',b(){const w=TELL[R.sc.id],f=s=>s.replace('{lap}',R.sc.lap?ages(R.sc.lap):'').replace('{near}',far(R.A.near)),h=(c,t)=>`<h3 style="color:${c}">${t}</h3>`;return h('#7de8c8','Solved')+`<p>${f(w.yes)}</p>`+h('#ff8a5c','Not solved')+`<p>${f(w.no)}</p>`+h('#cfe3ff','What we do about it')+`<p>${f(w.how)}</p>`+(w.fine||'')+'<button class="soft" id="solved">The short version of the whole thing</button>'},on(){$('#sheet h2').textContent=R.sc.n;$('#solved').onclick=()=>open('solved')}},
  solved:{t:'The short version',b(){const h=(c,t)=>`<h3 style="color:${c}">${t}</h3>`;return h('#7de8c8','What’s solved')+'<p>Two bodies, completely. One formula, any date. With three, only certain perfect starts that repeat, like the figure eight.</p>'+h('#ff8a5c','What’s not')+'<p>Everything else. Put three stars anywhere and no usable formula tells you where they end up.</p>'+h('#ff8a5c','Why it can’t be')+'<p><b>Not enough rules.</b> Three bodies take 18 numbers to describe, and physics gives you 10 rules to pin them down. Bruns in 1887 and Poincaré in 1890 proved there are no more of that kind to find.</p><p><b>And chaos.</b> Tiny errors multiply until the answer is garbage.</p>'+h('#cfe3ff','What we do instead')+'<p><b>Small steps.</b> Work out the pull, move a little, repeat.</p><p><b>Perfect starts.</b> Hunt by computer for ones that repeat. One 2023 search listed 12,409.</p><p><b>Odds.</b> Run lots of versions and count how they end.</p><h3>The fine print</h3><p>There is an exact answer. Karl Sundman found it in 1912. It’s an endless sum, and using it would take about 10<sup>8,000,000</sup> terms. That’s a 1 with eight million zeros. Nobody has the afternoon free.</p><button class="soft" id="walk">Show me, step by step</button>'},on(){$('#walk').onclick=()=>{close();go(0)}}},
  nud:{t:'How far is it moved?',b(){return`<p>${hopping()?'Both versions start the same. This one moves ahead in hops of this size. Here is how long it stays right.':`Both versions start the same, except ${low(who())} is out of place by this much. Here is how long they match.`}</p><div class="group">${stops().map((s,i)=>line(`data-i="${i}"`,s[1],'','…',i===idx())).join('')}</div>`},on(){if(hopping())$('#sheet h2').textContent='How big is each hop?';holds();fill();$$('#sheet [data-i]').forEach(b=>b.onclick=()=>{close();setIdx(+b.dataset.i);second();sync()})}},
  time:{t:'Jump to',b(){const u=R.broke??R.ts,L=R.lost.filter(Boolean),a=[['The start',0]];if(u!==null)a.push([R.broke!==null?'The pattern breaks':R.sc.calm?'Out of step':'They split',u]);R.lost.forEach((l,i)=>l&&a.push([`${R.sc.names[l.k]} thrown out ${i?'(nudged)':'(first version)'}`,l.t]));a.push(['The end of this run',R.T]);return`<div class="group">${a.sort((p,q)=>p[1]-q[1]).map(([n,t])=>line(`data-t="${t}"`,n,'',t?ages(t):'')).join('')}</div>`},on(){$$('#sheet [data-t]').forEach(b=>b.onclick=()=>{close();stop();glide(+b.dataset.t)})}},
  more:{t:'Options',b(){const sw=(k,t,on)=>`<button class="line" role="switch" data-sw="${k}" aria-checked="${!!on}"><span class="tx">${t}</span><i class="sw"></i></button>`;return`<div class="group">${sw('ring','Mark the first version with rings',S.ring)+sw('lines','Show gravity as rings of equal pull',S.lines)+sw('met','Metric',!S.mi)}</div><div class="group" style="margin-top:14px">${line('id="walk"','Walk me through it')+line('id="solved"','The short version')+line('id="real"','How real is this?')}<button class="line" id="ver" hidden><span class="tx"><span id="verT"></span><small id="verS"></small></span></button></div>`},
    on(){$$('#sheet [data-sw]').forEach(b=>b.onclick=()=>{const k=b.dataset.sw;if(k==='met'){S.mi=!S.mi;S.nud=Math.min(S.nud,nudges().length-1);R.holds.n={};second()}else S[k]=+!S[k];b.setAttribute('aria-checked',k==='met'?!S.mi:!!S[k]);sync()});$('#walk').onclick=()=>{close();go(0)};$('#solved').onclick=()=>open('solved');$('#real').onclick=()=>open('real');if(VER.at){$('#ver').hidden=false;$('#ver').onclick=()=>checkNew(true);showVer()}}},
  real:{t:'How real is this?',b(){const near=Math.min(R.A.near,R.B.near);return`<p><b>Real:</b> Newton’s gravity, worked out to about 16 digits. Weights are in Suns, distances and years are true to them.</p><p><b>Simplified:</b> each body is a single point, everything stays in one flat plane, and Einstein is left out.</p>${R.sc.g===2||R.m.length<3?'':`<p><b>Closest pass in this run:</b> ${far(near)}. ${near<.0093?'Real stars that size would have hit each other.':'Real stars like the Sun would clear each other.'}</p>`}<p><b>Not even the first view is the truth.</b> The computer rounds off the 17th digit, and chaos grows that error too. The two versions are both honest answers to slightly different questions.</p><p><b>Bigger than life:</b> the bodies are drawn far too large. At true size you couldn’t see them.</p>`},on(){}}
};
function open(k){stop();const s=SHEETS[k],e=$('#sheet');if(!sheet)from=document.activeElement;sheet=k;e.querySelector('h2').textContent=s.t;const b=e.querySelector('.body');b.innerHTML=s.b();b.scrollTop=0;s.on();e.style.transform='';e.classList.add('on');$('#scrim').classList.add('on');e.focus({preventScroll:true})}
function close(){if(!sheet)return;sheet=null;$('#sheet').classList.remove('on');$('#sheet').style.transform='';$('#scrim').classList.remove('on');if(document.activeElement)document.activeElement.blur();if(from&&from.isConnected)from.focus({preventScroll:true});poke()}
let tt;function toast(m,act,fn,ms){const t=$('#toast');t.firstChild.textContent=m;const b=t.lastChild;b.hidden=!act;b.textContent=act||'';b.onclick=()=>{t.classList.remove('on');fn&&fn()};t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),ms||(act?5000:2600))}

/* ---------- saving ---------- */
let st;function save(){clearTimeout(st);st=setTimeout(saveNow,300)}
function saveNow(){try{localStorage.setItem('three-bodies',JSON.stringify({...S,...(tour>=0?before:{}),ot:[OWN.T,OWN.rate,OWN.size]}))}catch{}}
function restore(){let s=null;try{s=JSON.parse(localStorage.getItem('three-bodies'))}catch{}const num=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b,h=location.hash.slice(1);
  if(s)for(const k of['turn','lines','ring'])if(s[k]===0||s[k]===1)S[k]=s[k];if(s&&typeof s.mi==='boolean')S.mi=s.mi;if(s&&num(s.split,0,1))S.split=s.split;if(s&&num(s.luck,0,1e6))S.luck=s.luck;if(s&&[.25,.5,1,2,4].includes(s.spd))S.spd=s.spd;
  S.seen=s&&s.seen?1:0;if(SCENES.some(q=>q.id===h)&&!(s&&s.id===h))return choose(h);
  if(!s||!S.seen){choose('three',false);return go(0)}
  if(!(s.id==='own'||SCENES.some(q=>q.id===s.id)))return choose('three');
  if(s.id==='own'){const ok=Array.isArray(s.m)&&Array.isArray(s.s)&&[2,3].includes(s.m.length)&&s.s.length===4*s.m.length&&s.m.every(v=>num(v,.01,100))&&s.s.every(v=>num(v,-50,50));if(!ok)return choose('three');S.own=1;S.m=s.m;S.s=s.s;if(Array.isArray(s.ot)&&s.ot.every(v=>num(v,.1,2e3)))[OWN.T,OWN.rate,OWN.size]=s.ot}
  S.id=s.id;if(num(s.nud,0,nudges().length-1))S.nud=s.nud|0;if(num(s.stp,0,HOPS.length-1))S.stp=s.stp|0;if('nso'.includes(s.vs)&&s.vs)S.vs=s.vs;build();if(num(s.t,0,R.T))S.t=s.t;if('tnw'.includes(s.mode)&&s.mode)S.mode=s.mode;if(num(s.sel,0,2))S.sel=s.sel;sync()}

/* ---------- touch, mouse, keys ---------- */
function start(){
  fields=[glow($('#gS')),glow($('#gK'))];
  $('#subj').onclick=()=>open('what');$('#more').onclick=()=>open('more');$('#why').onclick=()=>open('why');$('#scrim').onclick=close;$('#sheet .done').onclick=close;$('#play').innerHTML=PLAY;$('#play').onclick=play;
  $$('#sseg button').forEach(b=>b.onclick=()=>{S.turn=+b.dataset.r;sync()});$$('#vseg button').forEach(b=>b.onclick=()=>{if(S.vs===b.dataset.v)return;S.vs=b.dataset.v;if(S.mode==='n')S.mode='t';if(S.t>=R.T)S.t=0;second();sync()});$('#prev').onclick=()=>tour?go(tour-1):leave(1);$('#next').onclick=()=>go(tour+1);
  $('#spd').onclick=()=>{S.spd={1:2,2:4,4:.25,.25:.5,.5:1}[S.spd]||1;sync()};
  $$('[data-full]').forEach(b=>b.onclick=()=>{const v=b.dataset.full==='1'?0:1;S.split=S.split===v?DEF.split:v;boxes[0]=boxes[1]=null;sync()});
  const sc=$('#scrub'),pull=e=>{const r=sc.getBoundingClientRect();slide(clamp((e.clientX-r.left)/r.width,0,1))},let_go=()=>{if(!sc.classList.contains('on'))return;sc.classList.remove('on');busy=0;if(S.mode==='w'&&S.own)later(()=>{build();S.t=0});fill()};
  sc.onpointerdown=e=>{stop();if(tour>=0&&S.mode!=='t')leave();if(S.mode==='w'&&S.t)S.t=0;busy=1;sc.setPointerCapture(e.pointerId);sc.classList.add('on');pull(e)};sc.onpointermove=e=>{if(sc.classList.contains('on'))pull(e)};sc.onpointerup=sc.onpointercancel=let_go;
  sc.onkeydown=e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10}[e.key];if(!d)return;e.preventDefault();stop();const n=stops().length-1;slide(clamp(toP()+(S.mode==='n'?Math.sign(d)/n:d*.01),0,1));if(R.quick||S.mode==='w')later(()=>{build();S.t=0})};
  // both views: drag to move around, pinch or scroll to zoom. At the start of your own, drag stars and arrows
  [['#cS',0],['#cK',1]].forEach(([id,i])=>{const c=$(id),pt=new Map();let pin=0,moved=0,hold=null;
    const zoom=(k,cx,cy)=>{const r=c.getBoundingClientRect(),z=clamp(look.z*k,.35,14),q=z/look.z,b=boxOf(i,r.width,r.height),x=cx-r.left-(b.l+b.r)/2,y=cy-r.top-(b.t+b.b)/2;look.z=z;look.x=(look.x-x)*q+x;look.y=(look.y-y)*q+y;poke()};
    const hit=e=>{const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,V=views[i];let b=null,d0=34;(V.tips||[]).forEach((p,j)=>{const d=Math.hypot(p[0]-x,p[1]-y);if(d<d0){d0=d;b={j,tip:1}}});(V.pts||[]).forEach((p,j)=>{const d=Math.hypot(p[0]-x,p[1]-y)-4;if(d<d0){d0=d;b={j,tip:0}}});return b};
    c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);if(!pt.size)moved=0;pt.set(e.pointerId,[e.clientX,e.clientY]);pin=0;hold=pt.size===1&&!i&&editing()?hit(e):null;if(hold){busy=1;hold.k=views[0].k;hold.s=[...R.s]}};
    c.onpointermove=e=>{const p=pt.get(e.pointerId);if(!p){if(!i)c.style.cursor=editing()&&hit(e)?'move':'';return}const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);pt.set(e.pointerId,[e.clientX,e.clientY]);
      if(hold&&pt.size===1){if(moved<4)return;const j=hold.j,n=S.m.length,s=hold.s;if(hold.tip){const o=2*n+2*j;s[o]=clamp(s[o]+dx/hold.k/ARROW,-3,3);s[o+1]=clamp(s[o+1]-dy/hold.k/ARROW,-3,3)}else{s[2*j]=clamp(s[2*j]+dx/hold.k,-3,3);s[2*j+1]=clamp(s[2*j+1]-dy/hold.k,-3,3)}S.s=[...s];later(()=>{build(true)});return}
      if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin)zoom(d/pin,(a[0]+b[0])/2,(a[1]+b[1])/2);pin=d;moved=99}else if(moved>6){look.x+=dx;look.y+=dy;poke()}};
    c.onpointerup=c.onpointercancel=e=>{pt.delete(e.pointerId);pin=0;if(hold){hold=null;busy=0;if(moved>=4)later(()=>build());save();return}
      if(moved<7&&!pt.size&&e.type==='pointerup'){const h=hit(e);if(h&&canWeigh()&&tour<0){S.sel=h.j;S.mode='w';stop();sync()}}};
    c.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0016),e.clientX,e.clientY)},{passive:false});c.ondblclick=()=>{look.x=look.y=0;look.z=1;poke()}});
  const gr=$('#grip');gr.onpointerdown=e=>{gr.setPointerCapture(e.pointerId);gr.on=1};gr.onpointermove=e=>{if(!gr.on)return;const r=$('#panes').getBoundingClientRect(),v=innerWidth>=700||innerWidth>innerHeight;S.split=clamp(v?(e.clientX-r.left)/r.width:(e.clientY-r.top)/r.height,.34,.66);sync()};gr.onpointerup=gr.onpointercancel=()=>{gr.on=0};
  const sh=$('#sheet'),hd=sh.querySelector('header');let y0=null;hd.onpointerdown=e=>{if(e.target.closest('button'))return;y0=e.clientY;hd.setPointerCapture(e.pointerId);sh.style.transition='none'};hd.onpointermove=e=>{if(y0!==null)sh.style.transform=`translateY(${Math.max(0,e.clientY-y0)}px)`};hd.onpointerup=hd.onpointercancel=e=>{if(y0===null)return;const d=e.clientY-y0;y0=null;sh.style.transition='';d>70?close():sh.style.transform=''};
  addEventListener('keydown',e=>{if(e.key==='Escape')close();else if(e.key==='Tab'&&sheet){const f=[...sh.querySelectorAll('button,input')],a=document.activeElement;if(e.shiftKey?a===f[0]||a===sh:a===f[f.length-1]){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}else if(e.key===' '&&!sheet&&!/BUTTON|INPUT|A/.test(document.activeElement.tagName)){e.preventDefault();play()}});
  addEventListener('resize',()=>{boxes[0]=boxes[1]=null;sync()});addEventListener('pagehide',saveNow);document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow()});
  restore();requestAnimationFrame(t=>{last=t;frame(t)});watchNew();
  /*DEV*/window.__tb={go,leave,get tour(){return tour},TOUR,TELL,tally,nudges,get S(){return S},get R(){return R},look,choose,lucky,mine,open,close,sync,build,second,play,stop,poke,words,SCENES,LUCKY,fly,at,energy,stops,views,save};/*END*/
}
