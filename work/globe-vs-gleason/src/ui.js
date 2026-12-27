/* ---------- state ---------- */
const DEF={routes:['LAX~IST'],sel:0,mi:false,mode:'maps',t:0,split:.5,all:true,grid:true};
let S={...DEF};
const sel=()=>routes[S.sel];

/* ---------- words ---------- */
const com=n=>Math.round(n).toLocaleString('en-US'),esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';');
const dist=km=>com(S.mi?km*KM_MI:km)+(S.mi?' mi':' km'),nb=s=>s.replace(/(\d) (mi|km|h)\b/g,'$1\u00a0$2');
const about=km=>{const[a,b]=flightTime(km);return half((a+b)/2)+' h'};
const times=km=>{const[a,b]=flightTime(km);return half(a)+'–'+half(b)+' h'};
const ratio=r=>'×'+(r.gleason/r.globe).toFixed(2);
const latWord=lat=>Math.round(lat)===0?'the equator':Math.round(Math.abs(lat))+'°'+(lat<0?'S':'N');
const lengthAt=(r,t)=>t<=0?r.globe:t>=1?r.gleason:partsLength(r.parts,1-t);
function say(){
  const r=sel();if(!r)return['Add a route','Tap the route button at the top to pick two cities.'];
  const g=r.gleason/r.globe,more=`The Gleason map makes it ${dist(r.gleason)}, ${g.toFixed(2)}× longer.`;
  if(S.mode==='morph'&&S.t>0){const L=lengthAt(r,S.t),p=Math.round(S.t*100);
    if(p>=100)return[`On the Gleason map it's ${dist(r.gleason)}`,`${g.toFixed(2)}× the real distance. Slide back to bend it into a globe again.`];
    return[`${p}% of the way to the Gleason map`,`The route is ${dist(L)} now, ${(L/r.globe).toFixed(2)}× the real distance.`]}
  if(r.emergency)return[`${r.code||'This flight'} landed in ${r.b[0]}`,`It was flying to ${r.planned[0]}. It flew ${dist(r.globe)}. ${r.point?'The Gleason map makes that '+dist(r.gleason)+'.':'The Gleason map makes it '+dist(r.gleason)+'.'}`];
  const head=`${r.a[0]} to ${r.b[0]} is ${dist(r.globe)}`;
  if(S.mode==='morph')return[head,'Press play to flatten the globe into the Gleason map.'];
  if(g<1.03)return[head,'The Gleason map gets this one about right. It stays close to the North Pole, where the map is true.'];
  return[head,more+(g>1.6?' Routes stretch more the farther south they go.':'')]}

/* ---------- the slider: globe on the left, Gleason map on the right ---------- */
let trackKey='';
function drawTrack(){
  const sc=$('#scrub'),W=sc.clientWidth,r=sel();$('#thumb').style.left=S.t*W+'px';
  sc.setAttribute('aria-valuenow',Math.round(S.t*100));sc.setAttribute('aria-valuetext',r?Math.round(S.t*100)+'% Gleason, '+dist(lengthAt(r,S.t)):Math.round(S.t*100)+'% Gleason');
  const key=[W,r&&r.id,S.mi,S.mode==='morph'&&S.t>0&&S.t<1&&Math.round(S.t*200)].join();if(key===trackKey)return;trackKey=key;
  const c=$('#track'),d=Math.min(devicePixelRatio||1,2),w=c.clientWidth,h=c.clientHeight;c.width=w*d;c.height=h*d;const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);
  x.save();x.beginPath();x.roundRect(0,0,w,h,6);x.clip();x.fillStyle='rgba(255,255,255,.1)';x.fillRect(0,0,w,h);
  if(r){const lo=r.globe,hi=Math.max(r.gleason,lo*1.0001),g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#5fe0e6');g.addColorStop(1,'#ff86ab');
    x.beginPath();x.moveTo(0,h);for(let i=0;i<=64;i++)x.lineTo(i/64*w,h-(.25+.75*(r.profile[i]-lo)/(hi-lo))*h);x.lineTo(w,h);x.closePath();x.globalAlpha=.85;x.fillStyle=g;x.fill()}
  x.restore();
  const m=$('#marks');m.innerHTML='';if(!r)return;
  const add=(t,c,at)=>{const s=document.createElement('span');s.className=c;s.textContent=t;m.append(s);const sw=s.offsetWidth;s.style.left=clamp(at*W-sw/2,0,W-sw)+'px';return[clamp(at*W-sw/2,0,W-sw),sw]};
  const[a,aw]=add('Globe '+dist(r.globe),'g',0),[b]=add('Gleason '+dist(r.gleason),'f',1);
  if(S.mode==='morph'&&S.t>0&&S.t<1){const[l,lw]=add(dist(lengthAt(r,S.t)),'',S.t);if(l<a+aw+8||l+lw>b-8)m.lastChild.remove()}}

/* ---------- keep the controls in step ---------- */
const DOWN='<svg width="16" height="16" viewBox="0 0 24 24" stroke-width="2.6"><path d="M6 9.5l6 6 6-6"/></svg>',BIG='<svg width="20" height="20" viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>',SMALL='<svg width="20" height="20" viewBox="0 0 24 24"><path d="M20 10h-6V4M14 10l7-7M4 14h6v6M10 14l-7 7"/></svg>',PLAY='<svg width="24" height="24" viewBox="0 0 24 24"><path d="M8 5.2v13.6L19 12z"/></svg>',STOP='<svg width="24" height="24" viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
const sideways=()=>matchMedia('(orientation:landscape) and (max-height:520px)').matches;
function sync(){
  const r=sel(),m=S.mode==='morph',row=sideways();
  const tl=r&&r.emergency?['','g','f','']:['g','','f',''];
  $('#tiles').innerHTML=tl.map(c=>`<button class="tile ${c}" aria-haspopup="dialog"><b><em></em><i></i></b><span></span></button>`).join('');
  $$('.tile').forEach(b=>b.onclick=()=>open('nums'));
  $('#subj span').textContent=r?r.name.replace(' to ',' → '):'Add a route';$('#subj i').style.background=r?routeColor(r):'#fff';$('#subj i').hidden=!r;
  $$('#mseg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===S.mode));
  const sp=m?0:S.split;$('#pG').style.flex=`${sp} 1 0`;$('#pF').style.flex=`${1-sp} 1 0`;$('#pG').hidden=sp<=0;$('#pF').hidden=sp>=1;
  const g=$('#grip');g.hidden=m||sp<=0||sp>=1;g.style.top=row?0:sp*100+'%';g.style.left=row?sp*100+'%':0;
  document.body.classList.toggle('ftop',m||sp<=0||row);$('#subj').style.left=row&&sp>0&&!m?sp*50+'%':'50%';
  $$('[data-full]').forEach(b=>{const on=S.split===(b.dataset.full==='G'?1:0);b.hidden=m;b.innerHTML=on?SMALL:BIG;b.setAttribute('aria-label',on?'Show both maps':b.dataset.full==='G'?'Fill the screen with the globe':'Fill the screen with the Gleason map')});
  $('#mF').setAttribute('aria-label',m?'The globe flattening into the Gleason map. Drag to turn it, pinch or scroll to zoom':'The routes on the Gleason map. Drag to move it, pinch or scroll to zoom');
  trackKey='';poke();save()}
let need=true;const poke=()=>{need=true};
function live(){
  const r=sel(),t=$$('.tile'),set=(i,v,b)=>{if(!t[i])return;const[n,u]=v.split(' '),N=t[i].querySelector('em'),U=t[i].querySelector('i'),E=t[i].lastChild;if(N.textContent!==n)N.textContent=n;if(U.textContent!==(u?' '+u:''))U.textContent=u?' '+u:'';if(E.textContent!==b)E.textContent=b};
  if(r&&r.emergency){set(0,dist(r.plannedArc.distance(1)),'Planned');set(1,dist(r.globe),'Flown');set(2,dist(r.gleason),'Gleason '+ratio(r));set(3,dist(r.plannedArc.distance(0)),'Gleason plan')}
  else if(r){set(0,dist(r.globe),'Globe');set(1,about(r.globe),'Flight time');set(2,dist(r.gleason),'Gleason '+ratio(r));set(3,dist(r.flat),'Straight line')}
  else ['—','—','—','—'].forEach((v,i)=>set(i,v,['Globe','Flight time','Gleason','Straight line'][i]));
  const T=$('#tiles'),key=innerWidth+t.map(e=>e.textContent).join();if(T.dataset.key!==key){T.dataset.key=key;T.classList.remove('tight');T.classList.toggle('tight',[...T.children].some(e=>e.scrollWidth>e.clientWidth+1||e.firstChild.scrollWidth>e.firstChild.clientWidth+1||e.lastChild.scrollWidth>e.lastChild.clientWidth+1))}
  const[a,b]=say().map(nb),h=$('#say h1'),q=$('#say p');if(h.textContent!==a)h.textContent=a;if(q.textContent!==b)q.textContent=b;q.hidden=$('#pF').clientHeight<230;
  $('[data-reset=G]').hidden=S.mode==='morph'||$('#pG').hidden||Math.abs(camera.tz-1)<.01;
  $('[data-reset=F]').hidden=S.mode==='morph'?Math.abs(morphView.tz-1)<.01&&Math.abs(flatView.tz-1)<.01&&!flatView.tx&&!flatView.ty:Math.abs(flatView.tz-1)<.01&&!flatView.tx&&!flatView.ty}

/* ---------- moving ---------- */
const ease=(v,to,k,eps)=>Math.abs(v-to)<eps?to:lerp(v,to,k);
const stepTurn=(s,k)=>{s.lon=ease(s.lon,s.tx,k,1e-4);s.lat=ease(s.lat,s.ty,k,1e-4);s.z=ease(s.z,s.tz,k,1e-3);return s.lon!==s.tx||s.lat!==s.ty||s.z!==s.tz};
const stepSlide=k=>{const v=flatView;v.x=ease(v.x,v.tx,k,.08);v.y=ease(v.y,v.ty,k,.08);v.z=ease(v.z,v.tz,k,1e-3);return v.x!==v.tx||v.y!==v.ty||v.z!==v.tz};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;let last=0,playing=false,dir=1;
function frame(now){
  const dt=Math.min(64,now-last||16);last=now;const k=still?1:1-Math.exp(-dt/66);
  let mv=stepSlide(k);mv=(S.mode==='morph'?stepTurn(morphView,k):stepTurn(camera,k))||mv;
  if(playing){S.t=clamp(S.t+dir*dt/6000,0,1);if(S.t===0&&dir<0||S.t===1&&dir>0)stop();mv=true}
  if(mv||need){need=false;live();if(S.mode==='morph')draw('mF','morph');else{if(!$('#pG').hidden)draw('mG','globe');if(!$('#pF').hidden)draw('mF','flat')}drawTrack()}
  requestAnimationFrame(frame)}
function stop(){if(!playing)return;playing=false;$('#play').innerHTML=PLAY;$('#play').setAttribute('aria-label','Play the morph');save();poke()}
function play(){if(playing)return stop();if(S.mode!=='morph')setMode('morph');if(S.t>=1)dir=-1;else if(S.t<=0)dir=1;playing=true;$('#play').innerHTML=STOP;$('#play').setAttribute('aria-label','Pause')}
function setMode(m){if(S.mode===m)return;stop();
  if(m==='morph'){stages.mF||=mount($('#mF'));const lon=wrap(camera.lon);Object.assign(morphView,{lon,lat:camera.lat,z:camera.z,tx:lon,ty:camera.lat,tz:camera.z})}
  else{S.t=0}S.mode=m;sync()}
function focusRoute(r){if(!r)return;const[th,lon]=polar(r.focus);for(const v of[camera,morphView]){v.tx=v.lon+wrap(lon-v.lon);v.ty=PI/2-th}poke()}
function pick(i){S.sel=clamp(i,0,routes.length-1);focusRoute(sel());sync()}
function addRoute(r,quiet){if(!r)return;const same=routes.findIndex(x=>x.key===r.key);if(same>=0){pick(same);return}routes.push(r);S.routes=routes.map(x=>x.key);pick(routes.length-1);if(!quiet)toast('Added '+r.name)}
function removeRoute(i){routes.splice(i,1);S.routes=routes.map(x=>x.key);if(S.sel>=routes.length)S.sel=routes.length-1;if(S.sel<0)S.sel=0;focusRoute(sel());sync()}

/* ---------- picking a place ---------- */
// a text box that finds cities, airport codes or typed points, with a list under it
function placeBox(id,label,done){
  const root=$('#'+id),inp=root.querySelector('input'),list=root.querySelector('.list');let place=null,opts=[],at=-1;
  const close=()=>{list.hidden=true;inp.setAttribute('aria-expanded','false');inp.removeAttribute('aria-activedescendant');at=-1};
  const choose=p=>{place=p;inp.value=p[0];close();root.classList.add('ok');done()};
  function show(){const q=inp.value.trim();place=null;root.classList.remove('ok');list.innerHTML='';at=-1;if(!q){close();done();return}
    const c=typedPlace(q),hits=c?[[0,c]]:findPlaces(q),exact=hits.filter(h=>h[0]<2),strong=exact.filter(h=>h[0]===0);
    if(strong.length===1)place=strong[0][1];else if(exact.length===1&&!['paris','springfield'].includes(norm(q)))place=exact[0][1];
    if(place)root.classList.add('ok');
    opts=(exact.length>1?exact:hits).slice(0,10).map(h=>h[1]);
    list.innerHTML=opts.length?opts.map((p,i)=>`<button class="line" role="option" id="${id}-o${i}" aria-selected="false" tabindex="-1"><span class="tx">${esc(p[0])}<small>${esc(placeNote(p))}</small></span></button>`).join(''):'<div class="none">No match. Try an airport code, like LAX, or a point, like 33.9, -118.4.</div>';
    [...list.querySelectorAll('button')].forEach((b,i)=>{b.onpointerdown=e=>e.preventDefault();b.onclick=()=>choose(opts[i])});
    list.hidden=false;inp.setAttribute('aria-expanded','true');done()}
  inp.oninput=show;inp.onfocus=()=>{if(!place&&inp.value)show()};inp.onblur=()=>setTimeout(close,150);
  inp.onkeydown=e=>{if(e.key==='Escape'&&!list.hidden){e.preventDefault();e.stopPropagation();close();return}if(list.hidden||!opts.length)return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();at=clamp(at+(e.key==='ArrowDown'?1:-1),0,opts.length-1);[...list.children].forEach((n,i)=>n.setAttribute('aria-selected',i===at));inp.setAttribute('aria-activedescendant',id+'-o'+at);list.children[at].scrollIntoView({block:'nearest'})}
    else if(e.key==='Enter'&&(at>=0||!place)){e.preventDefault();if(at>=0)choose(opts[at])}};
  return{get place(){return place}}}
const box=(id,label,ph)=>`<div class="field" id="${id}"><label for="${id}-in">${label}</label><input id="${id}-in" placeholder="${ph||'City, airport code or point'}" autocomplete="off" autocapitalize="words" spellcheck="false" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-list"><div class="list" id="${id}-list" role="listbox" hidden></div></div>`;

/* ---------- sheets ---------- */
const row=(a,b,c='')=>`<div class="line"><span class="tx${c?' '+c:''}">${a}</span><span class="v">${b}</span></div>`;
const SHEETS={
  routes:{t:'Your routes',b(){return(routes.length?`<div class="group">${routes.map((r,i)=>`<div class="line pick"${i===S.sel?' aria-current="true"':''}><button class="tx" data-i="${i}"><i class="dot" style="background:${routeColor(r)}"></i><span>${esc(r.name)}<small>${r.emergency?'Landed in '+esc(r.b[0])+' · ':''}${dist(r.globe)} · Gleason ${ratio(r)}</small></span></button><button class="x" data-del="${i}" aria-label="Remove ${esc(r.name)}">×</button></div>`).join('')}</div>`:'<p>No routes yet.</p>')+
      `<button class="soft main" id="goadd">Add a route</button><button class="soft" id="godiv">Emergency landings</button><h3>Try these</h3><div class="chips">${PRESETS.map(([a,b],i)=>`<button data-p="${i}">${esc(lookup(a)[0])} to ${esc(lookup(b)[0])}</button>`).join('')}</div>`},
    on(){$$('#sheet [data-i]').forEach(b=>b.onclick=()=>{close();pick(+b.dataset.i)});$$('#sheet [data-del]').forEach(b=>b.onclick=()=>{removeRoute(+b.dataset.del);open('routes')});
      $('#goadd').onclick=()=>open('add');$('#godiv').onclick=()=>open('divert');$$('#sheet [data-p]').forEach(b=>b.onclick=()=>{const[a,c]=PRESETS[b.dataset.p];close();addRoute(makeRoute(lookup(a),lookup(c)),1)})}},
  add:{t:'Add a route',b(){return box('fa','From')+box('fb','To')+'<button class="soft main" id="addgo" disabled>Add</button><p class="fine">Type a city, an airport code like LAX, or a point like 33.9, -118.4.</p>'},
    on(){const go=$('#addgo'),ok=()=>{go.disabled=!(a.place&&b.place)},a=placeBox('fa','From',ok),b=placeBox('fb','To',ok);go.onclick=()=>{if(!go.disabled){close();addRoute(makeRoute(a.place,b.place),1)}};setTimeout(()=>$('#fa-in').focus({preventScroll:true}),430)}},
  divert:{t:'Emergency landings',b(){return`<h3>Real diversions</h3><div class="group">${DIVERTS.map(([code,a,b,c],i)=>`<button class="line" data-x="${i}"><span class="tx">${code} · ${esc(lookup(a)[0])} to ${esc(lookup(c)[0])}<small>Was flying to ${esc(lookup(b)[0])}</small></span></button>`).join('')}</div>
      <h3>Your own</h3>${box('da','Took off from')+box('dp','Was flying to')+box('dl','Landed at')}<button class="soft main" id="divgo" disabled>Add</button><p class="fine">The points where the real flights turned around are rough, so their flown distances are estimates.</p>`},
    on(){$$('#sheet [data-x]').forEach(b=>b.onclick=()=>{close();addRoute(routeFromKey('x'+b.dataset.x),1)});const go=$('#divgo'),ok=()=>{go.disabled=!(a.place&&p.place&&l.place)},a=placeBox('da','',ok),p=placeBox('dp','',ok),l=placeBox('dl','',ok);
      go.onclick=()=>{if(!go.disabled){close();addRoute(makeRoute(a.place,l.place,{planned:p.place,point:null}),1)}}}},
  nums:{t:'All the numbers',b(){const r=sel();if(!r)return'<p>Add a route first.</p>';$('#sheet h2').textContent=r.name;
      let s=`<div class="group">${r.emergency?row('Planned, on the globe',dist(r.plannedArc.distance(1)))+row('Flown, on the globe',dist(r.globe),'gl'):row('On the globe',dist(r.globe),'gl')}${row('On the Gleason map',dist(r.gleason),'fl')+row('Gleason vs. globe',ratio(r))+row('Straight line on the map',dist(r.flat))}</div>`;
      s+=`<h3>Flight time</h3><div class="group">${row('About',nb(about(r.globe)))+row('Range',nb(times(r.globe)))}</div>`;
      s+=`<h3>Places</h3><div class="group">${row(esc(r.a[0]),where(r.a[1],r.a[2]))}${r.point?row('Turned around',where(r.point[1],r.point[2])):''}${row(esc(r.b[0]),where(r.b[1],r.b[2]))}${r.planned?row(esc(r.planned[0])+', planned',where(r.planned[1],r.planned[2])):''}</div>`;
      if(!r.emergency){const f=[['Flights',flightsBetween(r.a,r.b)],['Coming back',flightsBetween(r.b,r.a)]];
        s+=`<h3>Nonstop flights on file</h3>`+(f.some(x=>x[1].length)?`<div class="group">${f.map(([n,l])=>`<div class="line"><span class="tx">${n}<small>${l.length?esc(l.join(', ')):'None on file'}</small></span></div>`).join('')}</div>`:'<p class="fine">None on file for this pair.</p>')}
      return s+`<p class="fine">Flight time is the globe distance at 800 to 950 km/h, plus 45 minutes. It's a rough guide, not a schedule. Flight numbers come from Virtual Radar Server's standing data and may be out of date.</p>`},on(){}},
  why:{t:"What's going on",b(){const r=sel();
      let s=`<p>The globe at the top is the real shape. <span class="gl">Its distances are real</span>, the ones airlines fly and charge for.</p><p>The Gleason map below is the same Earth peeled flat around the North Pole, like a rind laid on a table. Every line through the pole keeps its true length, so going straight north or south is right. <span class="fl">Going east or west gets stretched</span>, and more the farther south you go.</p>`;
      s+=`<div class="group">${[60,30,0,-30,-45,-60].map(l=>row('At '+latWord(l),'×'+stretchAt(l).toFixed(2)+' east to west')).join('')}</div>`;
      if(r){const g=r.gleason/r.globe,south=90-r.south/RAD;s+=`<h3>${esc(r.name)}</h3><p>This route goes as far south as ${latWord(south)}. On the Gleason map it's ${dist(r.gleason)}, ${g.toFixed(2)}× the ${dist(r.globe)} on the globe.${g>1.5?" That's why it looks so long down there.":''}</p><p>The straight line across the map is ${dist(r.flat)}. If the map were the real shape of the Earth, that would be the shortest possible trip. ${r.flat>r.globe*1.1?`Real flights take about ${nb(times(r.globe))}, which matches the globe, not the map.`:''}</p>`}
      return s+`<p>Morph bends one into the other. The routes stay on the same ground the whole way, so you can watch each one stretch.</p><p class="fine">The globe is treated as a perfect sphere, which is off by under half a percent.</p>`},on(){}},
  more:{t:'Options',b(){return`<div class="group"><button class="line" role="switch" data-sw="mi" aria-checked="${!S.mi}"><span class="tx">Metric</span><i class="sw"></i></button><button class="line" role="switch" data-sw="all" aria-checked="${S.all}"><span class="tx">Show all routes<small>Off shows only the one you picked</small></span><i class="sw"></i></button><button class="line" role="switch" data-sw="grid" aria-checked="${S.grid}"><span class="tx">Latitude and longitude lines</span><i class="sw"></i></button></div>
      <div class="group" style="margin-top:14px"><button class="line" id="link"><span class="tx">Copy a link to these routes</span></button><button class="line" id="fresh"><span class="tx">Start over</span></button><button class="line" id="ver"><span class="tx"><span id="verT"></span><small id="verS"></small></span></button></div>
      <p class="fine">Airports: <a href="https://ourairports.com/data/" target="_blank" rel="noopener">OurAirports</a>, public domain. Cities: <a href="https://www.geonames.org/export/" target="_blank" rel="noopener">GeoNames</a>, CC BY 4.0. Flights: <a href="https://github.com/vradarserver/standing-data" target="_blank" rel="noopener">Virtual Radar Server</a>. Earth picture: NASA, by way of three.js.</p>`},
    on(){$$('#sheet [data-sw]').forEach(b=>b.onclick=()=>{const k=b.dataset.sw;S[k]=!S[k];b.setAttribute('aria-checked',k==='mi'?!S.mi:S[k]);trackKey='';sync()});
      $('#link').onclick=()=>{close();saveNow();(navigator.clipboard?navigator.clipboard.writeText(location.href):Promise.reject()).then(()=>toast('Link copied'),()=>toast("Couldn't copy. Use the address bar."))};
      $('#fresh').onclick=()=>{close();const mi=S.mi;S={...DEF,mi};loadRoutes();resetViews();sync()};$('#ver').onclick=()=>checkNew(true);showVer()}}
};
let sheet=null,from=null;
function open(k){stop();const s=SHEETS[k],e=$('#sheet');if(!sheet)from=document.activeElement;sheet=k;e.querySelector('h2').textContent=s.t;const b=e.querySelector('.body');b.innerHTML=s.b();b.scrollTop=0;s.on();e.style.transform='';e.classList.add('on');$('#scrim').classList.add('on');if(k!=='add')e.focus({preventScroll:true})}
function close(){if(!sheet)return;sheet=null;$('#sheet').classList.remove('on');$('#sheet').style.transform='';$('#scrim').classList.remove('on');if(document.activeElement)document.activeElement.blur();if(from&&from.isConnected)from.focus({preventScroll:true});poke()}
let tt;function toast(m,act,fn,ms){const t=$('#toast');t.firstChild.textContent=m;const b=t.lastChild;b.hidden=!act;b.textContent=act||'';b.onclick=()=>{t.classList.remove('on');fn&&fn()};t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),ms||(act?5000:2200))}

/* ---------- saving: this device remembers, and the address holds the routes so a link opens the same thing ---------- */
let st;function save(){clearTimeout(st);st=setTimeout(saveNow,250)}
function saveNow(){try{localStorage.setItem('globe-gleason',JSON.stringify(S))}catch{}const q=new URLSearchParams();q.set('r',routes.map(r=>r.key).join(','));q.set('s',S.sel);if(S.mi)q.set('u','mi');if(S.mode==='morph')q.set('t',S.t.toFixed(2));try{history.replaceState(null,'','#'+q.toString().replace(/%7E/g,'~').replace(/%2C/g,',').replace(/%40/g,'@'))}catch{}}
function loadRoutes(){routes=[];for(const k of S.routes){const r=routeFromKey(k);if(r&&!routes.some(x=>x.key===r.key))routes.push(r)}routes.forEach((r,i)=>{if(!r.emergency)r.color=routes.slice(0,i).filter(x=>!x.emergency).length});S.routes=routes.map(r=>r.key);S.sel=clamp(S.sel|0,0,Math.max(0,routes.length-1))}
function restore(){let s={};try{s=JSON.parse(localStorage.getItem('globe-gleason'))||{}}catch{}
  const q=new URLSearchParams(location.hash.slice(1));if(q.has('r')){s={...s,routes:q.get('r').split(',').filter(Boolean),sel:+q.get('s')||0,mi:q.get('u')==='mi'||(q.has('u')?false:s.mi),mode:q.has('t')?'morph':'maps',t:+q.get('t')||0}}
  S={...DEF};if(Array.isArray(s.routes))S.routes=s.routes.filter(k=>typeof k==='string').slice(0,30);if(typeof s.sel==='number')S.sel=s.sel;
  for(const k of['mi','all','grid'])if(typeof s[k]==='boolean')S[k]=s[k];if(typeof s.split==='number'&&s.split>=0&&s.split<=1)S.split=s.split;
  loadRoutes();if(s.mode==='morph'&&typeof s.t==='number'){setMode('morph');S.t=clamp(s.t,0,1)}}
function resetViews(){Object.assign(flatView,{tx:0,ty:0,tz:1});camera.tz=morphView.tz=1;focusRoute(sel())}

/* ---------- touch, mouse, keys ---------- */
function gestures(host){
  const pts=new Map();let prev,tap,lastTap,multi;
  const kind=()=>host.id==='mG'?'globe':S.mode==='morph'?'morph':'flat';
  const snap=()=>{const p=[...pts.values()];if(!p.length)return null;const x=p.reduce((s,v)=>s+v.x,0)/p.length,y=p.reduce((s,v)=>s+v.y,0)/p.length;return{x,y,spread:p.length>1?Math.sqrt(p.reduce((s,v)=>s+(v.x-x)**2+(v.y-y)**2,0)/p.length):0}};
  const slide=(a,b,z)=>{const v=flatView,r=host.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,n=clamp(v.tz*z,.55,10),q=n/v.tz,lim=Math.max(r.width,r.height)*n;
    v.tx=clamp(b.x-cx-(a.x-cx-v.tx)*q,-lim,lim);v.ty=clamp(b.y-cy-(a.y-cy-v.ty)*q,-lim,lim);v.tz=n};
  const move=(a,b,z)=>{const k=kind();if(k==='flat'||k==='morph'&&S.t>=1)slide(a,b,z);else{const s=k==='globe'?camera:morphView,g=.0065/Math.sqrt(s.tz);s.tx-=(b.x-a.x)*g;s.ty=clamp(s.ty+(b.y-a.y)*g,-PI/2,PI/2);s.tz=clamp(s.tz*z,.55,10);if(k==='morph'&&z!==1)slide(a,b,z)}poke()};
  host.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;stop();host.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});prev=snap();if(pts.size===1){tap={...prev,time:performance.now()};multi=false}else multi=true});
  host.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const n=snap(),z=prev.spread>2&&n.spread>2?n.spread/prev.spread:1;if(tap&&Math.hypot(n.x-tap.x,n.y-tap.y)>9)multi=true;move(prev,n,z);prev=n});
  const up=e=>{if(!pts.delete(e.pointerId))return;prev=snap();
    if(!pts.size&&!multi&&tap&&e.type==='pointerup'&&performance.now()-tap.time<250){if(lastTap&&tap.time-lastTap.time<360&&Math.hypot(tap.x-lastTap.x,tap.y-lastTap.y)<28){resetPane(host.id==='mG'?'G':'F');lastTap=null}else lastTap=tap}};
  for(const t of['pointerup','pointercancel','lostpointercapture'])host.addEventListener(t,up);
  host.addEventListener('wheel',e=>{e.preventDefault();const p={x:e.clientX,y:e.clientY},u=e.deltaMode===1?15:e.deltaMode===2?host.clientHeight:1;move(p,p,Math.exp(-clamp(e.deltaY*u,-250,250)*.0018))},{passive:false})}
function resetPane(p){if(p==='G'||S.mode==='morph'){camera.tz=morphView.tz=1}if(p==='F')Object.assign(flatView,{tx:0,ty:0,tz:1});poke()}

async function start(){
  const[img]=await Promise.all([loadEarth(),loadData()]);earthImage=img;
  stages.mG=mount($('#mG'));stages.mF=mount($('#mF'));gestures($('#mG'));gestures($('#mF'));
  $('#subj').onclick=()=>open('routes');$('#more').onclick=()=>open('more');$('#why').onclick=()=>open('why');$('#scrim').onclick=close;$('#sheet .done').onclick=close;
  $('#play').innerHTML=PLAY;$('#play').onclick=play;
  $$('#mseg button').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
  $$('[data-full]').forEach(b=>b.onclick=()=>{const v=b.dataset.full==='G'?1:0;S.split=S.split===v?DEF.split:v;sync()});
  $$('[data-reset]').forEach(b=>b.onclick=()=>resetPane(b.dataset.reset));
  // slider: dragging it starts the morph
  const sc=$('#scrub'),at=e=>{const r=sc.getBoundingClientRect();if(S.mode!=='morph')setMode('morph');const t=clamp((e.clientX-r.left)/r.width,0,1);S.t=t<.015?0:t>.985?1:t;poke();save()};// the ends snap, so a finger can land on the globe or the map exactly
  sc.onpointerdown=e=>{stop();sc.setPointerCapture(e.pointerId);sc.classList.add('on');at(e)};sc.onpointermove=e=>{if(sc.classList.contains('on'))at(e)};sc.onpointerup=sc.onpointercancel=()=>sc.classList.remove('on');
  sc.onkeydown=e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10,Home:-100,End:100}[e.key];if(!d)return;e.preventDefault();stop();if(S.mode!=='morph')setMode('morph');S.t=clamp(S.t+d*.02,0,1);poke();save()};
  // divider between the two maps
  const gr=$('#grip');gr.onpointerdown=e=>{gr.setPointerCapture(e.pointerId);gr.on=1};gr.onpointermove=e=>{if(!gr.on)return;const r=$('#panes').getBoundingClientRect(),v=sideways();S.split=clamp(v?(e.clientX-r.left)/r.width:(e.clientY-r.top)/r.height,.3,.7);sync()};gr.onpointerup=gr.onpointercancel=()=>{gr.on=0};
  // pull a sheet down to close it
  const sh=$('#sheet'),hd=sh.querySelector('header');let y0=null;hd.onpointerdown=e=>{if(e.target.closest('button'))return;y0=e.clientY;hd.setPointerCapture(e.pointerId);sh.style.transition='none'};hd.onpointermove=e=>{if(y0!==null)sh.style.transform=`translateY(${Math.max(0,e.clientY-y0)}px)`};hd.onpointerup=hd.onpointercancel=e=>{if(y0===null)return;const d=e.clientY-y0;y0=null;sh.style.transition='';d>70?close():sh.style.transform=''};
  addEventListener('keydown',e=>{if(e.key==='Escape')close();else if(e.key==='Tab'&&sheet){const f=[...sh.querySelectorAll('button:not([disabled]),input')].filter(n=>n.offsetParent),a=document.activeElement;if(e.shiftKey?a===f[0]||a===sh:a===f[f.length-1]){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}else if(e.key===' '&&!sheet&&!/BUTTON|INPUT|A/.test(document.activeElement.tagName)){e.preventDefault();play()}});
  addEventListener('resize',()=>{trackKey='';sync()});addEventListener('pagehide',saveNow);document.addEventListener('gesturestart',e=>e.preventDefault());
  restore();focusRoute(sel());Object.assign(camera,{lon:camera.tx,lat:camera.ty});Object.assign(morphView,{lon:morphView.tx,lat:morphView.ty});sync();
  requestAnimationFrame(t=>{last=t;frame(t)});watchNew();
  /*DEV*/window.__gv={get S(){return S},get routes(){return routes},arc,straight,partsLength,stretchAt,makeRoute,routeFromKey,lookup,placeOf,keyOf,findPlaces,flightsBetween,open,close,pick,addRoute,removeRoute,setMode,sync,poke,say,camera,flatView,morphView,R};/*END*/
}
