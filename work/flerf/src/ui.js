/* ---------- actions ---------- */
function go(p,quiet){const same=S.mode==='year'?S.t+off():null;S.place=p;if(same!==null){S.yOff=tzOff(S.t,p);setT(same-S.yOff)}
  S.cam.to=p.lon*D+(sideways()?.5:.35);if(S.face==='free')S.face='auto';lastTrack='';poke();sync()}
function mode(m){if(S.ev){if(m==='year')m='ecl';if(m===S.mode)return;S.mode=m;if(m==='ecl'){const w=win();if(S.t<w.a||S.t>w.b)setT(w.a)}lastTrack='';sync();return}if(m===S.mode)return;if(m==='year'){S.yOff=tzOff(S.t,S.place);S.mode=m;S.live=false;noonFix()}
  else{const l=loc();S.mode=m;setT(fromLocal(l.getUTCFullYear(),l.getUTCMonth(),l.getUTCDate(),l.getUTCHours()*60+l.getUTCMinutes()))}
  S.acc=0;if(S.face==='free')S.face='auto';lastTrack='';sync()}
function noonFix(){if(S.sub!=='sun'||S.mode!=='year')return;const q0=sunRaw(S.t);if(altOf(enu(q0.d,q0))>=0)return;const d=loc(),t=fromLocal(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),720),q=sunRaw(t);if(altOf(enu(q.d,q))>0){setT(t);toast('Set to noon so the Sun is up')}}
const NAMES={sun:'Sun',moon:'Moon',planets:'Planets',stars:'Stars',ecl:'Eclipses'};
function subject(b){if(b==='led'){listLedger();sheet('sLed');return}if(b==='ecl'){listEv();sheet('sEcl');return}S.find=null;if(S.face==='find'||S.face==='free')S.face='auto';if(S.ev)endEv();else if(b===S.sub)return;S.sub=b;S.acc=0;if((b==='planets'||b==='stars')&&S.mode==='day'&&evening())toast('Set to this evening, after dark');noonFix();lastTrack='';sync()}
// between daily steps, Earth and the Moon glide on while the clock holds still
const now=()=>{const f=S.mode==='year'?S.acc:0,q=sunRaw(S.t+f*DAY);q.th-=f*TAU;q.v=enu(q.d,q);q.s=body(q);return q};
const PLAY='<svg width="24" height="24" viewBox="0 0 24 24"><path d="M8 5.2v13.6c0 .9 1 1.4 1.7.9l10-6.8c.7-.4.7-1.4 0-1.8l-10-6.8C9 3.800 8 4.300 8 5.200z"/></svg>',PAUSE='<svg width="24" height="24" viewBox="0 0 24 24"><rect x="6.500" y="4.500" width="4" height="15" rx="1.400"/><rect x="13.500" y="4.500" width="4" height="15" rx="1.400"/></svg>';
const BIG='<svg width="20" height="20" viewBox="0 0 24 24"><path d="M14 4.500h5.500V10M10 19.500H4.500V14M19 5l-5.500 5.500M5 19l5.500-5.500"/></svg>',SMALL='<svg width="20" height="20" viewBox="0 0 24 24"><path d="M19.500 10H14V4.500M4.500 14H10v5.500M14.500 9.500L20 4M9.500 14.500L4 20"/></svg>';
function sync(){$('#play').innerHTML=S.playing?PAUSE:PLAY;$('#play').setAttribute('aria-label',S.playing?'Pause':'Play');
  $$('#modeseg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===S.mode));$('#modeseg').firstElementChild.textContent=S.sub==='stars'?'Night':'Day';$('#modeseg').lastElementChild.textContent=S.ev?'Eclipse':S.sub==='moon'?'Month':'Year';if(S.ev)$('#modeseg').lastElementChild.setAttribute('aria-pressed',S.mode==='ecl');
  {const k=S.ev?'ecl':S.sub;$('#subj span').textContent=NAMES[k];$$('#blist button').forEach(b=>b.setAttribute('aria-current',b.dataset.b===k))}
  $$('#finds button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===S.find));$$('#lens button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===S.lens));$$('#viewseg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===S.view));$$('#dirs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===S.face));
  $('#speed').textContent=(S.speed===.5?'½':S.speed===.25?'¼':S.speed)+'×';$('#speed').setAttribute('aria-label',`Speed ${S.speed} times. Change speed`);
  $$('[data-sw]').forEach(b=>b.setAttribute('aria-checked',!!S[b.dataset.sw]));$$('[data-fx]').forEach(b=>b.setAttribute('aria-checked',!!S.fx[b.dataset.fx]));
  {const n=fxOn(),b=$('#fixb');put(b.lastElementChild,n===7?'7 fixes on':n?`${n} of 7 fixes`:'No fixes on');b.classList.toggle('some',n<7);const a=$('#fxall');a.textContent=n===7?'Turn all off':n?'Turn all on':'Turn all on';a.dataset.on=n===7?'0':'1'}
  $$('[data-full]').forEach(b=>{const on=S.splitT===+b.dataset.full;b.innerHTML=on?SMALL:BIG;b.setAttribute('aria-label',on?'Show both views':b.dataset.full==='1'?'Fill the screen with the model':'Fill the screen with the sky')});poke();save()}
let tt;function toast(m,act,fn,ms){const t=$('#toast');t.firstChild.textContent=m;const b=t.lastChild;b.hidden=!act;b.textContent=act||'';b.onclick=()=>{t.classList.remove('on');fn&&fn()};t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),ms||(act?5000:2600))}
// where you are, when it is and which fixes are on, kept in the address so a view can be shared
let svT;function save(){clearTimeout(svT);svT=setTimeout(()=>{const o={a:+S.place.lat.toFixed(3),o:+S.place.lon.toFixed(3),m:S.mode,v:S.view,t:Math.round(S.t),l:+S.live,s:+S.starsDay,c:+S.lines,sp:+S.splitT.toFixed(2),w:S.sub,f:S.lens,p:S.pls.join('.')||'none',x:S.star,h:S.trail,e:S.ev?S.ev.k+'.'+S.ev.t:'',b:FX.map(f=>+S.fx[f.k]).join('')};
  try{localStorage.setItem('flerf',JSON.stringify(o))}catch(e){}
  try{history.replaceState(null,'','#'+[...(o.e?['e']:[]),...(o.w==='planets'?['p']:o.w==='stars'?['x']:[]),'w','a','o','m','v','b'].map(k=>k+'='+o[k]).join('&')+(S.live?'':'&t='+o.t))}catch(e){}},500)}
function restore(){let o=null;const h=location.hash.slice(1);if(h.includes('a=')){o={};for(const kv of h.split('&')){const[k,v]=kv.split('=');o[k]='mwepfb'.includes(k)?v:+v}o.l=o.t===undefined?1:0}
  else try{o=JSON.parse(localStorage.getItem('flerf'))}catch(e){}
  if(!o||!isFinite(o.a)||!isFinite(o.o))return;const p=ALL.find(c=>Math.abs(c.lat-o.a)<.02&&Math.abs(c.lon-o.o)<.02);S.place=p||placeAt(clamp(o.a,-90,90),clamp(o.o,-180,180));
  S.live=!!o.l;if(!S.live&&isFinite(o.t))S.t=clamp(o.t,T0,T1);S.view=S.k=o.v?1:0;if(['nat','wide','fish'].includes(o.f))S.lens=o.f;if(o.p)setPls(String(o.p).split('.'));if(WOB[o.x])S.star=o.x;if(TRAILS[o.h]!==undefined)S.trail=o.h;if(['moon','planets','stars'].includes(o.w))S.sub=o.w;S.starsDay=!!o.s;if(o.c===0)S.lines=false;if(isFinite(o.sp))S.split=S.splitT=clamp(o.sp,0,1);
  if(/^[01]{7}$/.test(o.b))FX.forEach((f,i)=>{S.fx[f.k]=o.b[i]==='1';FA[f.k]=+o.b[i]});
  if(o.e){const[k,t]=String(o.e).split('.');try{let e=k==='solar'?solarEv(A.SearchGlobalSolarEclipse(new Date(+t-5*DAY))):lunarEv(A.SearchLunarEclipse(new Date(+t-5*DAY)));if(Math.abs(e.t-t)<DAY){if(k==='sel')e={...e,k:'sel',at:S.place};S.ev=e;S.sub=k==='solar'?'sun':'moon';if(o.m==='ecl')S.mode='ecl';S.live=false}}catch(x){}}
  if(o.m==='year'){S.yOff=tzOff(S.t,S.place);S.mode='year';S.live=false}}

/* ---------- sheets ---------- */
let open=null,from=null;
function sheet(id){if(open){$('#'+open).classList.remove('on');$('#'+open).style.transform=''}const was=open;open=id;$('#scrim').classList.toggle('on',!!id);if(id){from=from&&was?from:document.activeElement;const s=$('#'+id);s.classList.add('on');s.querySelector('.body').scrollTop=0;s.tabIndex=-1;s.focus({preventScroll:true})}else if(from){from.focus({preventScroll:true});from=null}}
$('#scrim').onclick=()=>sheet(null);$$('.done').forEach(b=>b.onclick=()=>sheet(null));
$$('.sheet header').forEach(h=>{let y0=null,s=h.parentNode;h.onpointerdown=e=>{if(e.target.closest('button'))return;y0=e.clientY;h.setPointerCapture(e.pointerId);s.style.transition='none'};
  h.onpointermove=e=>{if(y0!==null)s.style.transform=`translateY(${Math.max(0,e.clientY-y0)}px)`};h.onpointerup=h.onpointercancel=e=>{if(y0===null)return;const d=e.clientY-y0;y0=null;s.style.transition='';s.style.transform='';if(d>70)sheet(null)}});
function listPlaces(){const f=$('#q').value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ø/g,'o'),nn=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ø/g,'o');
  const row=c=>`<button class="line" data-p="${ALL.indexOf(c)}" aria-current="${c===S.place}"><span>${c.n}</span><span class="v">${latS(c.lat)}</span></button>`;
  const hit=ALL.filter(c=>nn(c.n).includes(f));
  $('#plist').innerHTML=f?(hit.length?`<div class="group">${hit.map(row).join('')}</div>`:`<p>No match for that. Try a bigger city nearby, or close this and tap the map.</p>`)
   :`<div class="group"><div class="line lat"><div><label for="latr">Latitude</label><span class="v" id="latv"></span></div><input type="range" id="latr" min="-90" max="90" step="0.5"></div></div><p class="fine">Slide to travel north or south from where you are. You can also tap the map.</p><h3>Good places to start</h3><div class="group">${TOP.map(row).join('')}</div><h3>Cities</h3><div class="group">${CITY.map(row).join('')}</div>`;
  const r=$('#latr');if(r){r.value=S.place.lat;$('#latv').textContent=latS(S.place.lat);r.oninput=()=>{const v=+r.value,b=S.place;$('#latv').textContent=latS(v);go(P(v===90?'North Pole':v===-90?'South Pole':v===0?'The equator':`Latitude ${latS(v)}`,v,b.lon,b.tz),true)}}}
$('#q').oninput=listPlaces;$('#q').onkeydown=e=>{if(e.key==='Enter'){const b=$('#plist .group button');if(b&&$('#q').value)b.click()}};
$('#plist').onclick=e=>{const b=e.target.closest('[data-p]');if(b){go(ALL[+b.dataset.p]);sheet(null)}};
$('#place').onclick=()=>{if(loopMode()||wobMode()){listPick();sheet('sPick');return}$('#q').value='';listPlaces();sheet('sPlace')};
function fillWhen(){const d=loc(),y=d.getUTCFullYear(),z=n=>String(n).padStart(2,'0');$('#dIn').value=`${y}-${z(d.getUTCMonth()+1)}-${z(d.getUTCDate())}`;$('#tIn').value=`${z(d.getUTCHours())}:${z(d.getUTCMinutes())}`;$('#tzn').textContent=S.place.tz?`On the clock in ${S.place.n.replace(/^Near /,'')}`:'Approximate local time';
  const s=A.Seasons(y),N=S.place.lat>=0;$('#shH').textContent=`Turning points in ${y}`;
  if(S.sub==='moon'){$('#shH').textContent='Coming up';let t=new Date(S.t),q=A.SearchMoonQuarter(t),H='';for(let i=0;i<4;i++){const l=new Date(+q.time.date+tzOff(+q.time.date,S.place));H+=`<button class="line" data-ms="${+q.time.date}"><span>${['New Moon','First quarter','Full Moon','Last quarter'][q.quarter]}</span><span class="v">${MON[l.getUTCMonth()].slice(0,3)} ${l.getUTCDate()}</span></button>`;q=A.NextMoonQuarter(q)}$('#short').innerHTML=H+polar();return}
  $('#short').innerHTML=[['mar_equinox','March equinox'],['jun_solstice','June solstice'],['sep_equinox','September equinox'],['dec_solstice','December solstice']].map(([k,n])=>{const t=new Date(+s[k].date+tzOff(+s[k].date,S.place));return`<button class="line" data-md="${t.getUTCMonth()},${t.getUTCDate()}"><span>${n}</span><span class="v">${MON[t.getUTCMonth()].slice(0,3)} ${t.getUTCDate()}</span></button>`}).join('')+polar()}
function polar(){if(Math.abs(S.place.lat)<60)return'';return[true,false].map(u=>{const d=nextAll(u);if(!d)return'';const l=new Date(d+tzOff(d,S.place)+36e5);return`<button class="line" data-ms="${d+DAY/2}"><span>Next day the ${S.sub==='moon'?'Moon':'Sun'} ${u?'never sets':'never rises'} here</span><span class="v">${MON[l.getUTCMonth()].slice(0,3)} ${l.getUTCDate()}</span></button>`}).join('')}
$('#when').onclick=()=>{fillWhen();sheet('sWhen')};
const setLocal=()=>{const m=$('#dIn').value.match(/^(\d{4})-(\d\d)-(\d\d)$/),t=$('#tIn').value.match(/^(\d\d):(\d\d)/);if(!m||!t||+m[1]<1900||+m[1]>2100)return;S.live=false;if(S.mode==='ecl')S.mode='day';setT(fromLocal(+m[1],m[2]-1,+m[3],t[1]*60+ +t[2]));sync()};
$('#dIn').onchange=()=>{setLocal();if($('#dIn').value)fillWhen()};$('#tIn').onchange=setLocal;
$('#short').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.live=false;S.acc=0;if(S.ev&&S.mode==='ecl')S.mode='day';if(b.dataset.ms){const l=new Date(+b.dataset.ms+tzOff(+b.dataset.ms,S.place)),c=loc();setT(fromLocal(l.getUTCFullYear(),l.getUTCMonth(),l.getUTCDate(),c.getUTCHours()*60+c.getUTCMinutes()));sheet(null);sync();return}const[m,d]=b.dataset.md.split(',').map(Number),l=loc();setT(fromLocal(l.getUTCFullYear(),m,d,l.getUTCHours()*60+l.getUTCMinutes()));fillWhen();sheet(null);sync()};
$('#now').onclick=()=>{S.playing=false;if(S.ev)endEv();if(S.mode==='year')mode('day');S.live=true;setT(Date.now());sheet(null);sync()};
$('#more').onclick=()=>sheet('sMore');$('#why').onclick=()=>{explain();sheet('sWhy')};
$$('[data-sw]').forEach(b=>b.onclick=()=>{const k=b.dataset.sw;S[k]=!S[k];sync();if(k==='sight'&&S.sight){if(S.ev)endEv();if(S.sub!=='sun')subject('sun');if(S.mode==='year')mode('day')}});
// the fixes, as a strip you can reach while you watch the sky
$('#fx').innerHTML='<button id="fxall"></button>'+FX.map(f=>`<button role="switch" data-fx="${f.k}"><i class="ck"><svg width="13" height="13" viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></i>${f.n}</button>`).join('');
const strip=o=>{document.body.classList.toggle('fixing',o);$('#fixb').setAttribute('aria-expanded',o);if(o&&$('#compass').classList.contains('open'))$('#cbtn').click()};
$('#fixb').onclick=()=>strip(!document.body.classList.contains('fixing'));
$('#fx').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='fxall'){setFx('all',b.dataset.on==='1');return}setFx(b.dataset.fx,!S.fx[b.dataset.fx])};

/* ---------- controls ---------- */
function toggle(){S.playing=!S.playing;if(S.playing&&inE()&&S.t>=win().b-2e3)S.t=win().a;S.live=false;sync()}
$('#play').onclick=toggle;$('#eseg').onclick=e=>{if(e.target.dataset.k){tab=e.target.dataset.k;listEv()}};$('#pseg').onclick=e=>{if(e.target.dataset.p){past=!!+e.target.dataset.p;setPick(null)}};
const setPick=p=>{pickd=p;if(!p||p.t)$('#yIn').value='';$('#yMsg').hidden=true;listEv()};
$('#yIn').oninput=()=>{const s=$('#yIn').value.replace(/\D/g,'').slice(0,4),y=+s;$('#yIn').value=s;if(s.length===4&&y>=1900&&y<=2100)setPick({y});else{$('#yMsg').hidden=s.length<4;if(!s&&pickd)setPick(null)}};$('#yIn').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
$('#yCal').onclick=e=>{const i=e.target;if(!i.value)i.value=new Date().toISOString().slice(0,10);try{i.showPicker()}catch{}};$('#yCal').onchange=()=>{const m=$('#yCal').value.match(/^(\d{4})-(\d\d)-(\d\d)$/);if(m&&+m[1]>=1900&&+m[1]<=2100)setPick({t:Date.UTC(+m[1],m[2]-1,+m[3],12)})};$('#decs').onclick=e=>{if(e.target.dataset.d){dec=+e.target.dataset.d;listEv()}};$('#late').onclick=()=>{span=[span[0],span[1]+8];listEv()};
$('#subj').onclick=()=>sheet('sSubj');$('#blist').onclick=e=>{const b=e.target.closest('[data-b]');if(b){if(b.dataset.b!=='ecl'&&b.dataset.b!=='led')sheet(null);subject(b.dataset.b)}};$('#finds').onclick=e=>{if(e.target.dataset.t){setFind(e.target.dataset.t);if(S.find)$('#cbtn').click()}};
$('#pick').onclick=()=>{if(S.sub==='stars'&&!wobMode()){S.trail=(S.trail+1)%TRAILS.length;sync();return}listPick();sheet('sPick')};$('#klist').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tg||b.dataset.only||b.dataset.all){const n=b.dataset.tg;setPls(b.dataset.all?(+b.dataset.all?PN:[]):b.dataset.only?[b.dataset.only]:S.pls.includes(n)?S.pls.filter(k=>k!==n):[...S.pls,n]);markPls();sync();return}S.star=+b.dataset.i;S.zoomL=1;S.face='auto';S.find=null;V.init=false;lastTrack='';sheet(null);sync()};$('#lens').onclick=e=>{if(!e.target.dataset.l)return;S.lens=e.target.dataset.l;if(S.face==='free')S.face='auto';sync()};$('#speed').onclick=()=>{const a=[.25,.5,1,2,4];S.speed=a[(a.indexOf(S.speed)+1)%5];sync()};
$('#modeseg').onclick=e=>e.target.dataset.m&&mode(e.target.dataset.m);$('#viewseg').onclick=e=>{if(e.target.dataset.v){S.view=+e.target.dataset.v;sync()}};
$$('[data-full]').forEach(b=>b.onclick=()=>{const f=+b.dataset.full;S.splitT=S.splitT===f?.5:f;sync()});
$('#cbtn').onclick=()=>{const o=$('#compass').classList.toggle('open');$('#cbtn').setAttribute('aria-expanded',o);if(o)strip(false)};
$('#dirs').onclick=e=>{if(e.target.dataset.f){S.face=e.target.dataset.f;sync()}};
{const s=$('#scrub');let on=false;const mv=e=>{const r=s.getBoundingClientRect();scrubTo((e.clientX-r.left)/r.width)};
  s.onpointerdown=e=>{on=true;s.setPointerCapture(e.pointerId);s.classList.add('on');mv(e)};s.onpointermove=e=>on&&mv(e);s.onpointerup=s.onpointercancel=()=>{on=false;s.classList.remove('on');save()};
  s.onkeydown=e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!d)return;e.preventDefault();S.live=false;setT(S.t+d*(inE()?(win().b-win().a)/100:S.mode==='day'?(e.shiftKey?36e5:6e5):(e.shiftKey?30:1)*DAY));save()}}
const sideways=()=>getComputedStyle($('#panes')).flexDirection==='row';
{const g=$('#grip');let on=false;g.onpointerdown=e=>{on=true;g.setPointerCapture(e.pointerId)};g.onpointermove=e=>{if(!on)return;const r=$('#panes').getBoundingClientRect();let f=sideways()?(e.clientX-r.left)/r.width:(e.clientY-r.top)/r.height;f=f<.16?0:f>.84?1:clamp(f,.25,.75);S.splitT=f;if(f>0&&f<1)S.split=f;poke()};g.onpointerup=g.onpointercancel=()=>{on=false;sync()};g.ondblclick=()=>{S.splitT=.5;sync()};
  g.onkeydown=e=>{const d={ArrowDown:.05,ArrowRight:.05,ArrowUp:-.05,ArrowLeft:-.05}[e.key];if(d){e.preventDefault();S.splitT=clamp(S.splitT+d,0,1);sync()}}}
function gestures(el,o){const m=new Map();let pin=0,mv=0,t0=0,multi=false;
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);m.set(e.pointerId,[e.clientX,e.clientY]);if(m.size===1){mv=0;multi=false;t0=performance.now()}if(m.size===2){multi=true;const[a,b]=[...m.values()];pin=Math.hypot(a[0]-b[0],a[1]-b[1])}});
  el.addEventListener('pointermove',e=>{const p=m.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];mv+=Math.abs(dx)+Math.abs(dy);m.set(e.pointerId,[e.clientX,e.clientY]);if(m.size===1){if(mv>6)o.drag(dx,dy)}else if(m.size===2){const[a,b]=[...m.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin>0)o.zoom(d/pin);pin=d}poke()});
  const end=e=>{if(!m.has(e.pointerId))return;m.delete(e.pointerId);if(!m.size&&e.type==='pointerup'&&!multi&&mv<7&&performance.now()-t0<450&&o.tap){const r=el.getBoundingClientRect();o.tap(e.clientX-r.left,e.clientY-r.top)}};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  el.addEventListener('wheel',e=>{e.preventDefault();o.zoom(Math.exp(-e.deltaY*.0015));poke()},{passive:false})}
gestures(oS,{drag(dx,dy){const c=S.cam,v=S.view;c.to=null;c.yaw-=dx*.007;c.pitch[v]=clamp(c.pitch[v]+dy*.006,.035,1.565)},zoom(f){const c=S.cam,v=S.view;c.zoom[v]=clamp(c.zoom[v]*f,.7,7)},
  tap(x,y){if($('#compass').classList.contains('open'))$('#cbtn').click();if(!C)return;const d=norm(add(C.F,add(mul(C.G,(x-C.cx)/C.foc),mul(C.U,-(y-C.cy)/C.foc))));if(d[2]>-1e-4)return;const p=add(C.pos,mul(d,-C.pos[2]/d[2]));if(Math.hypot(p[0],p[1])>1)return;
    const[la,lo]=spotLL(p[0],p[1]),old=S.place,ot=S.t,to=S.cam.yaw;go(placeAt(la,lo));S.cam.to=null;toast('Moved to '+S.place.n.replace(/^N(?=ear)/,'n'),'Undo',()=>{go(old);S.cam.to=null;S.cam.yaw=to;if(S.mode==='year')setT(ot)})}});
oS.addEventListener('dblclick',()=>{S.cam.zoom=[1,1];S.cam.pitch=[.37,1.5];S.cam.to=S.place.lon*D+.35;poke()});
function free(){if(S.face==='free')return;const L=lens();if(V.al>89)V.x=V.y=0;else if(L==='wide'){V.az=mod(V.az+2*Math.atan(-V.x/V.s/2)*R,360);V.x=0;V.al=0}else{const v=unst(basis(V.az,V.al),-V.x/V.s,V.y/V.s);V.az=azOf(v);V.al=clamp(altOf(v),-20,88);V.x=V.y=0}S.face='free';sync()}
const lim=()=>{const h=oK.h||300;V.y=clamp(V.y,-h*.42,Math.max(h*.42,V.s*2.1-h*.2))};
gestures(oK,{drag(dx,dy){if(loopMode()||wobMode())return;free();if(V.al>89){V.az=mod(V.az+dx*.4,360);return}const W=lens()==='wide';V.az=mod(V.az-dx/V.s*R/(W?1:Math.max(.3,Math.cos(V.al*D))),360);if(!W)V.al=clamp(V.al+dy/V.s*R,-20,88);else{V.y+=dy;lim()}},zoom(f){if(loopMode()){S.zoomL=clamp(S.zoomL*f,.4,6);return}if(wobMode())return;free();const o=V.s;V.s=clamp(V.s*f,lens()==='nat'?(oK.w||390)/2.6:50,9000);V.y*=V.s/o;if(lens()==='wide')lim()},tap(x,y){if($('#compass').classList.contains('open'))$('#cbtn').click();if(loopMode()){const c=cellsK.find(c=>x>c.x&&x<c.x+c.w&&y>c.y&&y<c.y+c.h);if(c)solo(c.n)}}});
oK.addEventListener('dblclick',()=>{S.face='auto';sync()});
for(const n of['gesturestart','gesturechange'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open)sheet(null);else if(e.key===' '&&!open&&!e.target.closest('button,a,input')){e.preventDefault();toggle()}
  else if(e.key==='Tab'&&open){const f=[...$('#'+open).querySelectorAll('button,input,a')].filter(x=>x.offsetParent),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
addEventListener('resize',()=>{V.init=false;poke()});document.addEventListener('visibilitychange',poke);

/* ---------- loop ---------- */
let last=0,lastLive=0;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function step(dt){if(S.playing){if(inE()){const w=win();S.t+=dt*S.speed*(w.b-w.a)/26;if(S.t>=w.b){S.t=w.b;S.playing=false;sync()}}else if(S.mode==='day')S.t+=dt*S.speed*72e5;else{S.acc+=dt*S.speed*(S.sub==='moon'?2.46:30.4);const n=Math.floor(S.acc);S.acc-=n;S.t+=n*DAY}if(S.t>=T1){S.t=T1;S.playing=false;sync()}dirty=true}
  else if(S.acc){S.acc+=dt*Math.max(1,S.speed)*(S.sub==='moon'?2.46:30.4);if(S.acc>=1){S.acc=0;S.t+=DAY;save()}dirty=true}
  const ek=still?1:1-Math.exp(-dt*5),glide=(o,k,to,e=ek)=>{const d=to-o[k];if(Math.abs(d)<.0008){if(d){o[k]=to;dirty=true}}else{o[k]+=d*e;dirty=true}};glide(S,'k',S.view);glide(S,'split',S.splitT);for(const f of FX)glide(FA,f.k,+S.fx[f.k],still?1:1-Math.exp(-dt*3.4));
  const c=S.cam;if(c.to!==null){const d=w180((c.to-c.yaw)*R)*D;if(Math.abs(d)<.002)c.to=null;else{c.yaw+=d*ek;dirty=true}}}
function render(dt){dirty=false;$('#pS').style.flexGrow=Math.max(S.split,1e-5);$('#pK').style.flexGrow=Math.max(1-S.split,1e-5);
  $('#pS').style.visibility=S.split<.01?'hidden':'';$('#pK').style.visibility=S.split>.99?'hidden':'';
  const g=$('#grip').style,pc=clamp(S.split,.02,.98)*100+'%',ps=$('#subj').style;if(sideways()){g.left=pc;g.top='0';ps.left=S.split<.25||S.split>.75?'50%':S.split*50+'%'}else{g.top=pc;g.left='0';ps.left='50%'}
  document.body.classList.toggle('skyonly',S.split<.12&&!sideways());
  fit();cur=now();easeView(still?9:dt,oK.w||300,oK.h||300);if(viewMoving)dirty=true;drawModel();drawSky();words()}
function frame(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;if(S.live&&t-lastLive>1000){lastLive=t;S.t=Date.now();dirty=true}step(dt);if(dirty&&!document.hidden)render(dt);requestAnimationFrame(frame)}
try{initGL();restore();if(S.live)S.t=Date.now();S.cam.yaw=S.place.lon*D+(sideways()?.5:.35);sync();/*DEV*/window.__fl={S,FA,FX,setFx,render,step,lampAt,straight,enu,enuR,moonDir,moonR,moonOf,sunRaw,altOf,azOf,apart,lightAlt,flatShadow,touch,toLL,spot,spotLL,sizeK,sightLines,riseSet,now:()=>cur,go,mode,setT,subject,startEv,solarEv,lunarEv,discs,discsS,covered,inShade,win,starEq,eqj,poleStar,plOf,plYear,setPls,sway,WOB,TOP,ALL,sync,sheet,ledger,HD,SUNMI,RMI,hav,flatMi,toBody,daylight,lightPath,inModel,listLedger,strip};/*END*/requestAnimationFrame(frame)}
catch(e){console.error(e);const f=document.createElement('div');f.id='fail';f.innerHTML='<p>Flerf needs WebGL 2 to draw. Update your browser, or turn on hardware acceleration, then reload.</p>';$('#app').appendChild(f)}
// on its own, so an update can still get through if something above breaks
try{watchNew()}catch(e){console.error(e)}
