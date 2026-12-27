/* ---------- words ---------- */
const com=n=>Math.round(n).toLocaleString('en-US'),one=n=>String(+n.toFixed(1));
function size(m){if(S.mi){const f=m/FT;return f<.95?Math.max(1,Math.round(f*12))+' in':f<20?one(f)+' ft':com(f)+' ft'}return m<1?Math.max(1,Math.round(m*100))+' cm':m<20?one(m)+' m':com(m)+' m'}
function dist(m){const d=m/(S.mi?MI:1000);return(d<.1?d.toFixed(2):d<100?one(d):com(d))+(S.mi?' mi':' km')}
const Cap=s=>s[0].toUpperCase()+s.slice(1),span=(c,t)=>`<b class="${c}">${t}</b>`,esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';');
// the air in real units: refractive index at the water and higher up, and the temperature change that does it
function airFacts(){const z=S.mi?100*FT:100,c=warmBy(S.k,z)*(S.mi?1.8:1),n=v=>v.toFixed(7);return{up:S.mi?'100 ft':'100 m',a:n(N0),b:n(indexAt(S.k,z)),t:Math.abs(c)<.05?'the same temperature':`${Math.abs(c).toFixed(1)}°${S.mi?'F':'C'} ${c>0?'warmer':'cooler'}`}}
const airSays=()=>{const f=airFacts();return`Refractive index ${f.a} at the water, ${f.b} at ${f.up} up, where it's ${f.t}`.replace(/(\d) (ft|m)\b/g,'$1\u00a0$2')};
const amt=m=>m>0?size(m):'nothing';
function words(o){return say2(o).map(s=>s.replace(/(\d) (ft|in|mi|km|cm|m)\b/g,'$1\u00a0$2'))}
function say2(o){const n=o.b.the,p=o.f*100;
  if(S.flat)return[`All of ${n} would show`,S.eye?'With no zoom, this is how small it is.':'With no curve, nothing hides it at any distance.'];
  if(o.vis<=0&&(['willis','hancock'].includes(o.b.sh))&&o.hh<o.z0+o.H*Math.max(...SH[o.b.sh].flat().map(p=>p[1])))return[`The roof of ${n} is hidden`,'Only its antennas still show.'];
  if(o.vis<=0){const e=eyeFor(o.D,o.z1,o.R);return[`${Cap(n)} is completely hidden`,`Raise your eyes to about ${size(e*1.005)} and the top starts to show.`]}
  if(o.hid<=0)return[`All of ${n} shows`,o.D<=o.sH?`It's closer than your horizon, ${dist(o.sH)} away.`:'It sits just past your horizon, but nothing is hidden yet.'];
  const head=p<1?`Just the tip of ${n} shows`:p>99?`Almost all of ${n} shows`:`${Math.round(p)}% of ${n} shows`;
  if(S.eye)return[head,'With no zoom, this is how small it is.'];
  const c=(o.b.cut||[]).filter(c=>o.hid/o.H>=c[0]).pop();if(c)return[head,c[1]];
  const fl=o.b.fl||(o.p.fl?Math.round(o.H/o.p.fl):0);if(fl>3){const k=Math.round(o.hid/((o.p.thing?o.H:o.b.roof)/fl));if(k>=fl)return[head,'Every floor is hidden. Only the spire shows.'];if(k>1)return[head,`About ${k} of its ${fl} floors are behind the curve.`]}
  return[head,`The bottom ${size(o.hid)} is behind the curve.`]}

/* ---------- the slider ---------- */
const hMin=.3,rng={d:o=>[o.min,o.max],h:()=>[hMin,Math.max(12000,S.h)],t:()=>[.5,Math.max(9000,S.H)],k:()=>[-.2,.8]},line01=()=>S.mode==='d'||S.mode==='k',bendy=k=>Math.round(k*100)+'%';// air bend: how much light bends, next to how much the Earth does
const toP=(o,v)=>{const[a,b]=rng[S.mode](o);return clamp(line01()?(v-a)/(b-a):Math.log(v/a)/Math.log(b/a),0,1)},fromP=(o,p)=>{const[a,b]=rng[S.mode](o);return line01()?lerp(a,b,p):a*(b/a)**p};
const val=()=>S.mode==='k'?S.k:S.mode==='d'?S.D:S.mode==='h'?S.h:S.H;
function tidy(v,big){if(S.mode==='k'){const n=Object.values(AIR).find(k=>Math.abs(k-v)<.014);return n??Math.round(v*100)/100}const u=S.mi?(big?MI:FT):(big?1000:1),q=v/u,st=big?.1:q<20?.5:q<200?1:q<2000?10:50;return Math.max(st,Math.round(q/st)*st)*u}
function setVal(v){if(S.mode==='d'){S.D=v;S.spot=null}else if(S.mode==='h')S.h=v;else if(S.mode==='k')S.k=v;else S.H=v}
let trackKey='';
function drawTrack(o){const r=$('#scrub').clientWidth,p=toP(o,val());$('#thumb').style.left=p*r+'px';const sc=$('#scrub');sc.setAttribute('aria-valuenow',Math.round(p*100));sc.setAttribute('aria-valuetext',S.mode==='d'?dist(S.D):S.mode==='k'?bendy(S.k):size(val()));sc.setAttribute('aria-label',{d:'Distance',h:'Your eye height',t:'Its height',k:'How much the air bends light'}[S.mode]);
  const key=[r,S.mode,S.what,S.t,S.mode!=='k'&&S.k,S.flat,S.mi,S.mode!=='h'&&S.h,S.mode!=='d'&&S.D,o.H,o.max].join();if(key===trackKey)return;trackKey=key;
  const{x,W,H}=prep($('#track'));x.save();x.beginPath();x.roundRect(0,0,W,H,6);x.clip();x.fillStyle='rgba(95,224,230,.42)';x.fillRect(0,0,W,H);
  const fr=q=>{if(S.flat)return 1;const v=fromP(o,q);return S.mode==='d'?fracAt(o,v,S.h):S.mode==='k'?fracAt({...o,R:bigR(v)},S.D,S.h):S.mode==='h'?fracAt(o,S.D,v):fracAt(o,S.D,S.h,v)};
  x.beginPath();x.moveTo(0,0);let a=null,b=null;for(let i=0;i<=W;i++){const q=fr(i/W);x.lineTo(i,q>0?Math.max(1.5,q*H):0);if(S.mode==='d'){if(a===null&&q<.9999)a=i;if(b===null&&q<=0)b=i}else{if(a===null&&q>0)a=i;if(b===null&&q>=.9999)b=i}}x.lineTo(W,0);x.closePath();x.fillStyle='#ffc65c';x.fill();x.restore();
  const m=$('#marks');m.innerHTML='';if(S.flat){m.innerHTML=`<span style="left:0">${S.mode==='k'?'The flat view leaves the air out':'Shows at any distance'}</span>`;return}
  if(S.mode==='k'){for(const n in AIR){const e=document.createElement('span');e.textContent=n;m.append(e);const w=e.offsetWidth;e.style.left=clamp(toP(o,AIR[n])*W-w/2,0,W-w)+'px'}return}
  const T={d:['Starts to sink','Gone'],h:['Top shows','All shows'],t:['Shows','']}[S.mode],num=i=>{const v=fromP(o,i/W);return S.mode==='d'?dist(v).replace(/\.\d+/,s=>v/(S.mi?MI:1000)<10?s:''):size(v)};let end=-99;
  [[a,T[0]],[b,T[1]]].forEach(([i,t],n)=>{if(i===null||!t||i===0&&S.mode!=='d'||S.mode==='t'&&n)return;const s=document.createElement('span');s.textContent=t+' '+num(i);m.append(s);const w=s.offsetWidth,l=clamp(i-w/2,0,W-w);if(l<end+10){s.remove();return}s.style.left=l+'px';end=l+w})}

/* ---------- keep the controls in step ---------- */
const DOWN='<svg width="13" height="13" viewBox="0 0 24 24" stroke-width="3"><path d="M6 9.5l6 6 6-6"/></svg>',BIG='<svg width="20" height="20" viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>',SMALL='<svg width="20" height="20" viewBox="0 0 24 24"><path d="M20 10h-6V4M14 10l7-7M4 14h6v6M10 14l-7 7"/></svg>',PLAY='<svg width="24" height="24" viewBox="0 0 24 24"><path d="M8 5.2v13.600L19 12z"/></svg>',STOP='<svg width="24" height="24" viewBox="0 0 24 24"><path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/></svg>';
function sync(){const p=place();$('#tiles').innerHTML=['d','h','t','k'].map(m=>`<button class="tile${m==='t'&&!p.thing?' list':''}" data-m="${m}" aria-pressed="${S.mode===m}"><b><i></i>${DOWN}</b><span></span></button>`).join('');
  $$('.tile').forEach(b=>b.onclick=()=>{const m=b.dataset.m;if(m==='t'&&!p.thing)return open('list');if(S.mode===m)return open(m==='k'?'air':m);stop();S.mode=m;if(m==='k'){G.real=A.real;S.real=0;if(S.split<=0)S.split=DEF.split}sync()});S.air=sheet==='air'||S.mode==='k'?1:0;
  $('#subj span').textContent=p.n;$('#whatif').hidden=!S.flat;
  $$('#cseg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.c===S.flat));$$('#sseg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.r===S.real));
  $('#mag').setAttribute('aria-label',S.eye?'Zoom in':'See it with no zoom');
  const v=innerWidth>=700||innerWidth>innerHeight,sp=!v&&S.mode==='k'&&S.split===DEF.split?.51:S.split;$('#pS').style.flex=`${sp} 1 0`;$('#pK').style.flex=`${1-sp} 1 0`;$('#pS').hidden=S.split<=0;$('#pK').hidden=S.split>=1;const g=$('#grip');g.hidden=S.split<=0||S.split>=1;g.style.top=v?0:sp*100+'%';g.style.left=v?sp*100+'%':0;
  document.body.classList.toggle('konly',S.split<=0);const mid=v&&S.split>0?S.split*50+'%':'50%';$('#subj').style.left=$('#whatif').style.left=mid;
  $$('[data-full]').forEach(b=>{const on=S.split===(b.dataset.full==='1'?0:1);b.innerHTML=on?SMALL:BIG;b.setAttribute('aria-label',on?'Show both views':b.dataset.full==='1'?'Fill the screen with what you see':'Fill the screen with the side view')});
  poke();save()}
let need=true;const poke=()=>{need=true};
function live(o){const t=$$('.tile'),set=(i,a,b)=>{const B=t[i].querySelector('i'),E=t[i].lastChild;if(B.textContent!==a)B.textContent=a;if(E.textContent!==b)E.textContent=b};
  set(0,dist(S.D),S.spot!=null&&o.p.spots?o.p.spots[S.spot].n:'Distance');set(1,size(S.h),'Your eyes');set(2,size(o.H),o.p.thing?'Its height':o.b.n);set(3,bendy(S.k),'Light bend');
  const N=$('#airnote'),x=airSays();N.hidden=S.mode!=='k'||!!S.flat;if(N.textContent!==x)N.textContent=x
  const T=$('#tiles'),key=innerWidth+S.mode+t.map(e=>e.textContent).join();if(T.dataset.key!==key){T.dataset.key=key;T.classList.remove('tight');T.classList.toggle('tight',T.scrollWidth>T.clientWidth+1)}
  const[a,b]=words(o),h=$('#say h1'),q=$('#say p');if(h.textContent!==a)h.textContent=a;if(q.textContent!==b)q.textContent=b;q.hidden=$('#pK').clientHeight<245&&S.split<1}
let last=0;
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;let mv=false;
  for(const k in A){if(A[k]!==S[k]){const st=dt/.65;G[k]=clamp((G[k]??A[k])+(S[k]?st:-st),0,1);const q=G[k];A[k]=still?S[k]:q<=0||q>=1?S[k]:q*q*(3-2*q);if(still)G[k]=S[k];mv=true}}
  if(tw){tw.t+=dt/.8;const q=still?1:Math.min(1,tw.t),e=1-(1-q)**3;S.D=tw.a+(tw.b-tw.a)*e;if(tw.h)S.h=tw.h[0]*(tw.h[1]/tw.h[0])**e;if(q>=1)tw=null;mv=true}
  if(playing){const o=solve();let p=toP(o,val())+dt/10;const end=playEnd;if(p>=end){p=end;stop()}setVal(fromP(o,p));mv=true}
  if(!mv&&!need&&A.air>0&&!still&&!$('#pS').hidden)drawSide(solve());
  if(mv||need){need=false;const o=solve();live(o);if(!$('#pS').hidden)drawSide(o);if(!$('#pK').hidden)drawView(o);drawTrack(o)}
  requestAnimationFrame(frame)}
const G={},still=matchMedia('(prefers-reduced-motion:reduce)').matches;let tw=null,playing=false,playEnd=1;
function stop(){if(playing){playing=false;$('#play').innerHTML=PLAY;$('#play').setAttribute('aria-label','Play');save();poke()}}
function play(){if(playing)return stop();tw=null;const o=solve();playEnd=S.mode==='d'?toP(o,o.gone*1.04):S.mode==='h'?clamp(toP(o,Math.max(eyeFor(S.D,o.z0||.1,o.R)*1.6,30)),0,1):S.mode==='k'?toP(o,AIR.Strong):1;if(toP(o,val())>=playEnd-.01)setVal(S.mode==='k'?0:fromP(o,0));playing=true;$('#play').innerHTML=STOP;$('#play').setAttribute('aria-label','Pause')}

/* ---------- choosing things ---------- */
function stand(i,glide){const p=place(),s=p.spots[i],b=target(),[vx,vy]=p.xy(s.la,s.lo),dx=vx-b.x,dy=vy-b.y,l=Math.hypot(dx,dy),D=arc(s.la,s.lo,b.la,b.lo),h=s.h||(p.spots.some(q=>q.h)?6*FT:S.h);S.spot=i;S.brg=[dx/l,dy/l];if(glide)tw={t:0,a:S.D,b:D,h:h!==S.h?[S.h,h]:null};else{S.D=D;S.h=h}}
function choose(id){stop();tw=null;const old=place(),p=ALL.find(q=>q.id===id);if(old.spots&&old.spots.some(s=>s.h)&&S.h>40)S.h=6*FT;S.what=id;S.t=0;zoom=1;panX=panY=0;if(p.thing){S.H=p.H;S.D=p.D;S.spot=null;S.brg=null}else{if(S.mode==='t')S.mode='d';stand(p.at)}sync()}
// a different building, from where you already are
function aim(i){const p=place(),a=target(),b=p.b[i];if(!b||a===b)return;tw=null;const u=S.brg||[0,-1],vx=a.x+u[0]*S.D-b.x,vy=a.y+u[1]*S.D-b.y,l=Math.hypot(vx,vy);S.t=i;panX=panY=0;S.brg=[vx/l,vy/l];S.D=l;if(S.spot!=null){const s=p.spots[S.spot];S.D=arc(s.la,s.lo,b.la,b.lo)}sync()}

/* ---------- sheets ---------- */
let sheet=null,from=null;
function icon(sh){const c=document.createElement('canvas');c.className='ic';c.width=c.height=102;const x=c.getContext('2d'),s=SH[sh],top=Math.max(...s.flat().map(p=>p[1])),k=Math.min(92/top,46/wide(s)),yk=k*top<24?24/top:k;trace(x,s,a=>51+a*k,b=>(k*top<70?51+yk*top/2:97)-b*yk);x.fillStyle='#ffc65c';x.fill();return c}
const field=(v,u,l)=>`<label class="field"><input inputmode="decimal" autocomplete="off" aria-label="${l}" value="${v}"><span>${u}</span></label>`,line=(a,t,s='',v='',cur)=>`<button class="line" ${a}${cur?' aria-current="true"':''}><span class="tx">${t}${s?`<small>${s}</small>`:''}</span>${v?`<span class="v">${v}</span>`:''}</button>`;
const pct=f=>f<=0?'hidden':f>=1?'all shows':f<.01?'tip shows':Math.min(99,Math.round(f*100))+'% shows',row=(a,b)=>`<div class="line"><span class="tx">${a}</span><span class="v">${b}</span></div>`;
const EYES=[['Swimming',.5],['Sitting on the sand',3],['Standing on the shore',6],['On a pier',30],['Tenth floor',110],['On a high bluff',300],['Airliner window',35000]];
function typed(fn,big){const i=$('#sheet input');i.onfocus=()=>i.select();i.oninput=()=>{const v=parseFloat(i.value.replace(/,/g,''));if(v>0&&isFinite(v)){fn(Math.min(v*(S.mi?(big?MI:FT):(big?1000:1)),big?9e6:4e5));poke();save()}};i.onkeydown=e=>{if(e.key==='Enter')close()}}
const raw=(m,big)=>String(+(m/(S.mi?(big?MI:FT):(big?1000:1))).toFixed(big?2:1));
const SHEETS={
  what:{t:'What are you looking at?',b(){return`<h3>Real places</h3><div class="group">${REAL.map(p=>line(`data-id="${p.id}"`,p.n,p.sub,'',S.what===p.id)).join('')}</div><h3>Set your own</h3><div class="group">${THINGS.map(p=>line(`data-id="${p.id}"`,p.n,p.sub,'',S.what===p.id)).join('')}</div>`},
    on(){$$('#sheet [data-id]').forEach(b=>{b.prepend(icon(ALL.find(p=>p.id===b.dataset.id).icon));b.onclick=()=>{close();choose(b.dataset.id)}})}},
  d:{t:'How far away is it?',b(o){const sp=o.p.spots;return field(raw(S.D,1),S.mi?'miles':'km','Distance')+(sp?`<h3>Stand at</h3><div class="group">${sp.map((s,i)=>{const D=arc(s.la,s.lo,o.b.la,o.b.lo),h=s.h||(sp.some(q=>q.h)?6*FT:S.h);return line(`data-i="${i}"`,s.n,s.h?`${size(h)} up`:'',`${dist(D)}, ${pct(fracAt(o,D,h))}`,S.spot===i)}).join('')}</div>`:'')+`<p class="fine">Measure it on a map, in a straight line across the water.</p>`},
    on(){typed(v=>{tw=null;S.D=v;S.spot=null},1);$$('#sheet [data-i]').forEach(b=>b.onclick=()=>{close();stop();stand(+b.dataset.i,1);sync()})}},
  h:{t:'How high are your eyes?',b(o){return field(raw(S.h),S.mi?'feet':'meters','Eye height')+`<div class="group">${EYES.map(([n,f],i)=>line(`data-i="${i}"`,n,'',`${size(f*FT)}, ${pct(fracAt(o,S.D,f*FT))}`,Math.abs(S.h-f*FT)<.02)).join('')}</div><p class="fine">Count from the water, not from the ground you're on. A 20 foot dune adds 20 feet.</p>`},
    on(){typed(v=>{S.h=v});$$('#sheet [data-i]').forEach(b=>b.onclick=()=>{close();stop();const v=EYES[b.dataset.i][1]*FT;tw={t:0,a:S.D,b:S.D,h:[S.h,v]};save()})}},
  t:{t:'How tall is it?',b(){return field(raw(S.H),S.mi?'feet':'meters','Its height')+'<p class="fine">Count from the water to the very top. If it stands on a hill, add the hill.</p>'},on(){typed(v=>{S.H=v})}},
  list:{t:'Pick a building',b(o){const u=S.brg;return`<div class="group">${o.p.b.map((b,i)=>{const D=b===o.b?S.D:Math.hypot(o.b.x+u[0]*S.D-b.x,o.b.y+u[1]*S.D-b.y),f=S.flat?1:1-clamp(hiddenAt(S.h,D,o.R)-o.z0,0,b.H)/b.H,q=Math.round(f*100);return`<button class="line" data-i="${i}"${i===S.t?' aria-current="true"':''}><i class="bar" style="background:linear-gradient(#ffc65c ${q}%,rgba(95,224,230,.45) ${q}%)"></i><span class="tx">${b.n}<small>${size(b.H)} tall</small></span><span class="v">${pct(f)}</span></button>`}).join('')}</div><p class="fine">You can also tap a building in the view.</p>`},
    on(){if(place().b.length<2)$('#sheet h2').textContent=target().n;$$('#sheet [data-i]').forEach(b=>b.onclick=()=>{close();aim(+b.dataset.i)})}},
  why:{t:"What's going on",b(o){const n=o.b.the,past=o.D-o.sH;let s=(S.flat?'<p>You have the curve switched off. This is what happens on the real Earth.</p>':'')+`<p>${span('me','Your eyes')} are ${size(S.h)} above the water. From there the water drops out of sight ${dist(o.sH)} away. That's your horizon.</p>`;
      if(past<=0)s+=`<p>${Cap(n)} is closer than that, so nothing is in the way. Slide it farther out and the bottom goes first.</p>`;
      else s+=`<p>${Cap(n)} is ${dist(past)} past it, and the surface keeps curving down the whole way.</p><p>By then, anything lower than ${size(o.hh)} above the water is below your line of sight.${o.z0?` The ground there is about ${size(o.z0)} up.`:''} ${o.hid<=0?'So nothing is hidden yet.':o.vis<=0?`At ${size(o.H)}, all of it is ${span('hid','hidden')}.`:`So ${span('hid',size(o.hid)+' is hidden')} and ${span('see',size(o.vis)+' shows')}.`}</p>`;
      const at=k=>1-fracAt({...o,R:bigR(k)},S.D,S.h),b=S.h<20*FT?20*FT:S.h*2;
      s+=`<h3>Checking a real photo</h3><p><b>Get your height right.</b> With your eyes at ${size(b)} instead, ${amt((1-fracAt(o,S.D,b))*o.H)} would be hidden.</p><p><b>Zoom doesn't bring it back.</b> It makes the top bigger. The bottom is still behind water.</p><p><b>Expect a range.</b> Air bends light, and it changes by the hour. With no bending, ${amt(at(0)*o.H)} would be hidden. With strong bending, ${amt(at(.4)*o.H)}.</p><button class="soft" id="see">Watch the light bend</button><button class="soft" id="nums">All the numbers</button>`;return s},on(){$('#nums').onclick=()=>open('nums');$('#see').onclick=()=>open('air')}},
  nums:{t:'All the numbers',b(o){const mi=o.D/MI,at=k=>{const h=clamp(hiddenAt(S.h,S.D,bigR(k))-o.z0,0,o.H);return h>=o.H?'all of it':h<=0?'none':size(h)},deg=a=>(a/D2R).toFixed(3)+'°',R=o.R;
      return`<div class="group">${row('Distance',dist(o.D))+row('Your eyes',size(S.h))+row('Its height',size(o.H))+row('Shows',o.vis?size(o.vis):'none')+row('Hidden',o.hid?size(o.hid):'none')}</div><h3>Your horizon</h3><div class="group">${row('How far',dist(o.sH))+row('Below eye level',deg(dipOf(S.h,R)))+row('It stands past that by',o.D>o.sH?dist(o.D-o.sH):"it's closer")}</div><h3>In your view</h3><div class="group">${row('Top above the horizon',deg(angleTo(S.h,S.D,o.z1,R)+dipOf(S.h,R)))+row('Leans away from you',deg(S.D/RE))}</div><h3>Hidden, by how much the air bends light</h3><div class="group">${Object.entries(AIR).map(([n,k])=>row(n,at(k))).join('')}</div><h3>The air right now</h3><div class="group">${(f=>row('Light bends',bendy(S.k)+' of the curve')+row('Surveyors call it','k = '+S.k.toFixed(2))+row('Index at the water',f.a)+row('Index '+f.up+' up',f.b)+row('Air '+f.up+' up is',f.t))(airFacts())}</div><h3>The famous rule</h3><div class="group">${row('8 inches × miles²',size(8*mi*mi*FT/12))+row('Real drop below level',size(dropAt(S.D)))}</div><p class="fine">That rule gives how far the surface falls below a level line at your feet. It isn't how much is hidden, because it leaves out how high your eyes are.</p><p class="fine">Hidden height = R ÷ cos(distance ÷ R − horizon angle) − R. R is Earth's radius, 3,959 miles, made bigger by 1 ÷ (1 − ${+S.k.toFixed(2)}) to allow for the air.</p>`},on(){}},
  air:{t:'How the air bends light',b(){return`<div class="group pad"><div class="seg" id="air">${Object.keys(AIR).map(n=>`<button data-k="${AIR[n]}">${n}</button>`).join('')}</div><input type="range" min="-0.2" max="0.8" step="0.01" value="${S.k}" aria-label="Fine air bending"><p class="fine" id="kt"></p></div>
      <div class="group pad" style="margin-top:12px"><div class="seg" id="how"><button data-b="1">Bend the light</button><button data-b="0">Flatten Earth</button></div><p class="fine" id="ht"></p></div><p class="fine" id="ix"></p>`},
    on(){const say=()=>{const o=solve(),d=clamp(hiddenAt(S.h,S.D,RE)-o.z0,0,o.H)-o.hid,q=S.flat?'The flat view leaves the air out.':S.k===0?'No air, so light goes straight.':S.k===.17?'An average day.':S.k===.4?'Warm air over cold water.':S.k<0?'Hot water or ground. Light bends up.':S.k>.6?'Rare. Mirages start around here.':`Light bends ${bendy(S.k)} as much as the Earth curves.`;
        $('#kt').innerHTML=q+(S.flat||S.k===0?'':Math.abs(d)<.03?' It makes no difference to this view.':d>0?` You see ${span('see',size(d)+' more')} than you would with no air.`:` You see ${span('hid',size(-d)+' less')} than you would with no air.`);
        $('#ht').textContent=S.bent?'What really happens. Earth stays the same and light curves over it. The pink dashes are the straight path, with no air.':'A shortcut calculators use. Light is drawn straight, so Earth has to look flatter. The white dashes are the real Earth. Same answer.';
        $('#ix').textContent=`${airSays()}. Every bit of air has nearly the same refractive index. Light bends because the index changes as you go up, so that change is what the slider sets. Surveyors call this k, and ${bendy(S.k)} is k = ${S.k.toFixed(2)}. Temperatures assume ${S.mi?'59°F':'15°C'} air at sea level.`;
        $$('#air button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.k===S.k));$$('#how button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.b===S.bent));poke();save()};say();
      const r=$('#sheet input[type=range]');r.oninput=()=>{S.k=+(+r.value).toFixed(2);say()};$$('#air button').forEach(b=>b.onclick=()=>{S.k=+b.dataset.k;r.value=S.k;say()});$$('#how button').forEach(b=>b.onclick=()=>{S.bent=+b.dataset.b;say()})}},
  more:{t:'Options',b(){const k=Object.entries(AIR).find(([,v])=>v===S.k);return`<div class="group">${line('id="goair"','How the air bends light','',k?k[0]:bendy(S.k))}<button class="line" role="switch" data-sw="xray" aria-checked="${!!S.xray}"><span class="tx">Show the hidden part</span><i class="sw"></i></button><button class="line" role="switch" data-sw="met" aria-checked="${!S.mi}"><span class="tx">Metric</span><i class="sw"></i></button></div>
      <div class="group" style="margin-top:14px">${line('id="nums"','All the numbers')+line('id="link"','Copy a link to this view')+line('id="fresh"','Start over')}<button class="line" id="ver"><span class="tx"><span id="verT"></span><small id="verS"></small></span></button></div>
      <p class="fine">Building heights and places are real. The small buildings around them, and the outlines of Catalina and Canigou, are stand-ins. This assumes open, calm water the whole way.</p>`},
    on(){$('#goair').onclick=()=>open('air');
      $$('#sheet [data-sw]').forEach(b=>b.onclick=()=>{if(b.dataset.sw==='xray')S.xray=+!S.xray;else{S.mi=!S.mi;trackKey=''}b.setAttribute('aria-checked',b.dataset.sw==='xray'?!!S.xray:!S.mi);poke();save()});
      $('#nums').onclick=()=>open('nums');$('#link').onclick=()=>{close();save();const u=location.href;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast('Link copied'),()=>toast("Couldn't copy. Use the address bar."))};
      $('#fresh').onclick=()=>{close();const m=S.mi;S={...DEF,mi:m};choose('chi')};$('#ver').onclick=()=>checkNew(true);showVer()}}
};
function open(k){stop();const s=SHEETS[k],e=$('#sheet');if(!sheet)from=document.activeElement;sheet=k;S.air=k==='air'||S.mode==='k'?1:0;if(S.air&&(S.split<=0||S.real)){if(S.split<=0)S.split=DEF.split;G.real=A.real;S.real=0;sync()}$('#scrim').classList.toggle('clear',!!S.air);poke();if(tw){S.D=tw.b;if(tw.h)S.h=tw.h[1];tw=null;poke()}e.querySelector('h2').textContent=s.t;const b=e.querySelector('.body');b.innerHTML=s.b(solve());b.scrollTop=0;s.on();e.style.transform='';e.classList.add('on');$('#scrim').classList.add('on');e.focus({preventScroll:true})}
function close(){if(!sheet)return;sheet=null;S.air=S.mode==='k'?1:0;$('#sheet').classList.remove('on');$('#sheet').style.transform='';$('#scrim').classList.remove('on');if(document.activeElement)document.activeElement.blur();if(from&&from.isConnected)from.focus({preventScroll:true});poke()}
let tt;function toast(m,act,fn,ms){const t=$('#toast');t.firstChild.textContent=m;const b=t.lastChild;b.hidden=!act;b.textContent=act||'';b.onclick=()=>{t.classList.remove('on');fn&&fn()};t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),ms||(act?5000:2600))}

/* ---------- saving ---------- */
let st;const KEYS=['what','t','D','h','H','k','mode','flat','spot'];
function save(){clearTimeout(st);st=setTimeout(saveNow,250)}
function saveNow(){try{localStorage.setItem('curve-calc',JSON.stringify(S))}catch{}const q=new URLSearchParams();for(const k of KEYS)if(S[k]!=null&&!(k==='H'&&!place().thing))q.set(k,typeof S[k]==='number'?+S[k].toFixed(k==='D'?0:3):S[k]);if(S.brg)q.set('brg',S.brg.map(v=>v.toFixed(4)).join('_'));try{history.replaceState(null,'','#'+q)}catch{}}
function restore(){let s={};try{s=JSON.parse(localStorage.getItem('curve-calc'))||{}}catch{}const q=new URLSearchParams(location.hash.slice(1));if(q.get('what')){s={...s,spot:null,brg:null};for(const k of KEYS)if(q.has(k))s[k]=['what','mode'].includes(k)?q.get(k):+q.get(k);if(q.has('brg'))s.brg=q.get('brg').split('_').map(Number)}
  const ok=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b;S={...DEF};if(!ALL.some(p=>p.id===s.what)){choose('chi');return}
  S.what=s.what;const p=place();if(ok(s.t,0,p.b.length-1))S.t=s.t|0;if(ok(s.h,.01,4e5))S.h=s.h;if(ok(s.H,.05,4e5))S.H=s.H;else if(p.thing)S.H=p.H;if(ok(s.k,-1,.95))S.k=s.k;if('dhtk'.includes(s.mode)&&s.mode)S.mode=s.mode;if(!p.thing&&S.mode==='t')S.mode='d';
  for(const k of['flat','real','eye','xray','bent'])if(s[k]===0||s[k]===1)S[k]=s[k];if(typeof s.mi==='boolean')S.mi=s.mi;if(ok(s.split,0,1))S.split=s.split;
  if(p.spots)stand(ok(s.spot,0,p.spots.length-1)&&s.spot!=null?s.spot:p.at);if(ok(s.h,.01,4e5))S.h=s.h;
  if(ok(s.D,1,9e6)){if(s.spot==null)S.spot=null;S.D=s.D}else if(p.thing)S.D=p.D;if(s.spot==null&&Array.isArray(s.brg)&&s.brg.length===2&&s.brg.every(isFinite)&&Math.hypot(...s.brg)>.5)S.brg=s.brg;Object.assign(A,{flat:S.flat,real:S.real,eye:S.eye,bent:S.bent});sync();A.air=S.air}

/* ---------- touch, mouse, keys ---------- */
function start(){
  $('#subj').onclick=()=>open('what');$('#more').onclick=()=>open('more');$('#why').onclick=()=>open('why');$('#scrim').onclick=close;$('#sheet .done').onclick=close;$('#play').innerHTML=PLAY;$('#play').onclick=play;
  $$('#cseg button').forEach(b=>b.onclick=()=>{G.flat=A.flat;S.flat=+b.dataset.c;sync()});$('#whatif').onclick=()=>{G.flat=A.flat;S.flat=0;sync()};$$('#sseg button').forEach(b=>b.onclick=()=>{G.real=A.real;S.real=+b.dataset.r;sync()});
  $('#mag').onclick=()=>{G.eye=A.eye;S.eye=+!S.eye;zoom=1;panX=panY=0;sync()};
  $$('[data-full]').forEach(b=>b.onclick=()=>{const v=b.dataset.full==='1'?0:1;S.split=S.split===v?DEF.split:v;sync()});
  // slider
  const sc=$('#scrub'),at=e=>{const r=sc.getBoundingClientRect(),o=solve(),v=fromP(o,clamp((e.clientX-r.left)/r.width,0,1));setVal(clamp(tidy(v,S.mode==='d'),...rng[S.mode](o)));poke();save()};
  sc.onpointerdown=e=>{stop();tw=null;sc.setPointerCapture(e.pointerId);sc.classList.add('on');at(e)};sc.onpointermove=e=>{if(sc.classList.contains('on'))at(e)};sc.onpointerup=sc.onpointercancel=()=>sc.classList.remove('on');
  sc.onkeydown=e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10}[e.key];if(!d)return;e.preventDefault();stop();tw=null;const o=solve();setVal(fromP(o,clamp(toP(o,val())+d*.01,0,1)));poke();save()};
  // side view: drag to move it, drag yourself up and down
  const cs=$('#cS');let g=null;cs.onpointerdown=e=>{stop();tw=null;const r=cs.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;g={m:side.you&&Math.hypot(x-side.you[0],y-side.you[1])<34?'h':'d',x:e.clientX,y:e.clientY,D:S.D,h:S.h,kx:side.kx};cs.setPointerCapture(e.pointerId)};
  cs.onpointermove=e=>{if(!g){const r=cs.getBoundingClientRect();cs.style.cursor=side.you&&Math.hypot(e.clientX-r.left-side.you[0],e.clientY-r.top-side.you[1])<34?'ns-resize':'';return}const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.on&&Math.hypot(dx,dy)<4)return;g.on=1;if(S.mode!==g.m){S.mode=g.m;sync()}const o=solve();if(g.m==='d')setVal(clamp(tidy(g.D+dx/g.kx,1),o.min,o.max));else setVal(clamp(tidy(g.h*Math.exp(-dy/32)),hMin,12000));poke();save()};cs.onpointerup=cs.onpointercancel=()=>{g=null};
  // your view: drag to look around, pinch or scroll to zoom, tap a building
  const ck=$('#cK'),pt=new Map();let pin=0,moved=0;const zm=(k,cx,cy)=>{const r=ck.getBoundingClientRect(),n=clamp(zoom*k,S.eye?1:.05,S.eye?2000:12),q=n/zoom;zoom=n;panX=(panX-(cx-r.left-r.width/2))*q+(cx-r.left-r.width/2);poke()};
  ck.onpointerdown=e=>{ck.setPointerCapture(e.pointerId);if(!pt.size)moved=0;pt.set(e.pointerId,[e.clientX,e.clientY]);pin=0};
  ck.onpointermove=e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin)zm(d/pin,(a[0]+b[0])/2,(a[1]+b[1])/2);pin=d;moved=99}else if(moved>6){panX+=dx;panY=clamp(panY+dy,-ck.clientHeight*.4,ck.clientHeight*.35);poke()}};
  ck.onpointerup=e=>{pt.delete(e.pointerId);pin=0;if(moved<7&&!pt.size&&place().b.length>1){const r=ck.getBoundingClientRect(),x=e.clientX-r.left,h=view.hits.filter(h=>x>h.l-9&&x<h.r+9).sort((a,b)=>Math.abs(a.m-x)-Math.abs(b.m-x))[0];if(h)aim(h.i)}};ck.onpointercancel=e=>{pt.delete(e.pointerId);pin=0};
  ck.addEventListener('wheel',e=>{e.preventDefault();zm(Math.exp(-e.deltaY*.0016),e.clientX,e.clientY)},{passive:false});ck.ondblclick=()=>{zoom=1;panX=panY=0;poke()};
  // divider
  const gr=$('#grip');gr.onpointerdown=e=>{gr.setPointerCapture(e.pointerId);gr.on=1};gr.onpointermove=e=>{if(!gr.on)return;const r=$('#panes').getBoundingClientRect(),v=innerWidth>=700||innerWidth>innerHeight;S.split=clamp(v?(e.clientX-r.left)/r.width:(e.clientY-r.top)/r.height,v?.3:.36,v?.7:.6);sync()};gr.onpointerup=gr.onpointercancel=()=>{gr.on=0};
  // pull a sheet down to close it
  const sh=$('#sheet'),hd=sh.querySelector('header');let y0=null;hd.onpointerdown=e=>{if(e.target.closest('button'))return;y0=e.clientY;hd.setPointerCapture(e.pointerId);sh.style.transition='none'};hd.onpointermove=e=>{if(y0!==null)sh.style.transform=`translateY(${Math.max(0,e.clientY-y0)}px)`};hd.onpointerup=hd.onpointercancel=e=>{if(y0===null)return;const d=e.clientY-y0;y0=null;sh.style.transition='';d>70?close():sh.style.transform=''};
  addEventListener('keydown',e=>{if(e.key==='Escape')close();else if(e.key==='Tab'&&sheet){const f=[...sh.querySelectorAll('button,input')],a=document.activeElement;if(e.shiftKey?a===f[0]||a===sh:a===f[f.length-1]){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}else if(e.key===' '&&!sheet&&!/BUTTON|INPUT|A/.test(document.activeElement.tagName)){e.preventDefault();play()}});
  addEventListener('resize',()=>{trackKey='';sync()});addEventListener('pagehide',saveNow);document.addEventListener('gesturestart',e=>e.preventDefault());
  restore();requestAnimationFrame(t=>{last=t;frame(t)});watchNew();
  /*DEV*/window.__cv={get S(){return S},solve,choose,stand,aim,open,close,sync,poke,A,ALL,get view(){return view},get side(){return side},rayZ,indexAt,warmBy,hiddenAt,horizonOf,angleTo,eyeFor,goneAt,dropAt,bigR,arc,dipOf,words,FT,MI};/*END*/
}
