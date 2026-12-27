/* ---------- eclipses ---------- */
const ER=23481.07,RSUN=109.2,RMOON=.2725;
const inE=()=>!!S.ev&&S.mode==='ecl';
// how big and how far apart the Sun and Moon really look from here, in degrees
function discs(q,p=S.place){const v=enuR(moonOf(q),q,p);v[2]-=1;const m=norm(v),s=enuR(q.d,q,p),rm=Math.asin(RMOON/len(v))*R,rs=.26656/q.r,sep=2*Math.asin(Math.min(1,len(sub(m,s))/2))*R;return{m,s,rm,rs,sep}}
// the same, but as the model shows it with the fixes you have on
function discsS(q){const d=discs(q);if(patched()&&FA.size>.9995)return d;const m=moonDir(q),s=enu(q.d,q);return{m,s,rm:d.rm*sizeK(lampAt(moonOf(q),q,MOONF)),rs:d.rs*sizeK(lampAt(q.d,q)),sep:apart(m,s)}}
function covered({rm,rs,sep}){if(sep>=rm+rs)return 0;if(sep<=Math.abs(rm-rs))return rm>=rs?1:(rm/rs)**2;const a=Math.acos(clamp((sep*sep+rs*rs-rm*rm)/(2*sep*rs),-1,1)),b=Math.acos(clamp((sep*sep+rm*rm-rs*rs)/(2*sep*rm),-1,1));return(rs*rs*(a-Math.sin(2*a)/2)+rm*rm*(b-Math.sin(2*b)/2))/(Math.PI*rs*rs)}
// Earth's shadow where the Moon is, in Earth radii
function shade(q){const m=moonOf(q),a=-dot(m,q.d),off=add(m,mul(q.d,a)),ds=q.r*ER;return{a,off,u:1.01-a*(RSUN-1)/ds,p:1.01+a*(RSUN+1)/ds,ax:mul(q.d,-1)}}
function inShade(q){const s=shade(q);if(s.a<0)return 0;return clamp((s.u+RMOON-len(s.off))/(2*RMOON),0,1.5)}
// where the center of the Moon's shadow touches Earth
function touch(q){const m=moonOf(q),ax=norm(sub(m,mul(q.d,q.r*ER))),b=dot(m,ax),c=dot(m,m)-1,d=b*b-c;return d<0?null:add(m,mul(ax,-b-Math.sqrt(d)))}
const toLL=(v,q)=>{const w=norm(toBody(v,q));return[Math.asin(clamp(w[2],-1,1))*R,Math.atan2(w[1],w[0])*R]};
const KIND={solar:{total:'Total solar eclipse',annular:'Annular solar eclipse, a ring of fire',partial:'Partial solar eclipse',hybrid:'Hybrid solar eclipse'},lunar:{total:'Total lunar eclipse',partial:'Partial lunar eclipse',penumbral:'Penumbral lunar eclipse'}};
const solarEv=e=>({k:'solar',t:+e.peak.date,type:e.kind,lat:e.latitude,lon:e.longitude,rim:e.kind==='partial'?rimKind(e):''});
// a few times a century the center of the Moon's shadow just misses Earth, but its edge still brushes the rim. The library calls those partial
function rimKind(e){if(e.distance>6600)return'';const t=e.peak,m=A.GeoMoon(t),s=A.GeoVector('Sun',t,true),v=a=>[a.x*AUK,a.y*AUK,a.z*AUK],M=v(m),d=sub(v(s),M),D1=len(d),u=mul(d,1/D1),h=dot(M,u),P=sub(M,mul(u,h)),q=len(P),Re=6378.137*(1-(P[2]/q)**2/298.257),r=1738.1-h*(696000-1738.1)/D1;return q<Re+Math.abs(r)?(r>0?'total':'annular'):''}
const lunarEv=e=>({k:'lunar',t:+e.peak.date,type:e.kind,pen:e.sd_penum,par:e.sd_partial,tot:e.sd_total});
const UPL=-.8333;
function bothUp(p,a,b,stepMs,lim=UPL){let r=null;for(let t=a;t<=b;t+=stepMs){const q=raw(t),d=enuR(q.d,q,p);if(altOf(d)<lim)continue;const v=enuR(moonOf(q),q,p);v[2]-=1;if(altOf(norm(v))<lim)continue;if(!r)r=[t,t];r[1]=t}return r}
const rawc=new Map(),raw=t=>{let q=rawc.get(t);if(!q){if(rawc.size>9000)rawc.clear();q=sunRaw(t);rawc.set(t,q)}return q};
// a selenelion: the Moon in Earth's shadow while the Sun is up too
function findSel(e,home){const par=e.par*6e4,tot=e.tot*6e4,a=Math.ceil((e.t-par)/12e4)*12e4,b=e.t+par,score=p=>{const w=bothUp(p,a,b,12e4);if(!w)return 0;const o=Math.max(0,Math.min(w[1],e.t+tot)-Math.max(w[0],e.t-tot));if(!tot){const c=Math.max(inShade(raw(w[0])),inShade(raw(w[1])));return c<.02?0:1+(w[1]-w[0])/6e4+400*c}return 1+(w[1]-w[0])/6e4+(tot?(w[1]>=e.t-tot&&w[0]<=e.t+tot?40+o/6e4*8:0):20*inShade(raw(w[0])))};
  let p=home,s=score(home),here=s>0;if(!here){for(const c of ALL){if(Math.abs(c.lat)>80)continue;const z=score(c);if(z>s){s=z;p=c}}
    if(!s){const q=raw(a+Math.round((e.t-a)/12e4)*12e4),L=toLL(q.d,q);for(let i=0;i<360;i+=3){const d=dest(L[0],L[1],i,10007);if(Math.abs(d[0])>66)continue;const c=P('',d[0],w180(d[1]),'');const z=score(c)*(seaPx&&seaAt(c.lat,c.lon)>.5?.5:1);if(z>s){s=z;p=c}}if(!s)return null;p=placeAt(p.lat,p.lon)}}
  const w=bothUp(p,e.t-par,e.t+par,1e4);if(!w)return null;return{...e,k:'sel',here,at:p,w,cov:inShade(sunRaw((w[0]+w[1])/2))}}
// without air to bend the light, how long is the gap when neither is up?
function gapNoAir(ev,p){let sun=[],moon=[];for(let t=ev.w[0]-18e5;t<=ev.w[1]+18e5;t+=1e4){const q=sunRaw(t),v=enuR(moonOf(q),q,p);v[2]-=1;if(altOf(enuR(q.d,q,p))>-.2667)sun.push(t);if(altOf(norm(v))>-.2667)moon.push(t)}
  if(!sun.length||!moon.length)return 0;const g=Math.max(sun[0]-moon[moon.length-1],moon[0]-sun[sun.length-1]);return g/6e4}
function win(){const e=S.ev,p=S.place;return once('win',e.k+e.t+p.lat+','+p.lon,()=>{
  if(e.k==='sel'){const w=bothUp(p,e.t-e.par*6e4,e.t+e.par*6e4,1e4);if(w)return{a:w[0]-6e5,b:w[1]+6e5,w,seen:true,marks:[[w[0],'Both up'],[w[1],w[1]-w[0]>3e5?'until':'']]};}
  if(e.k!=='solar'){const h=(e.type==='penumbral'?e.pen:e.par)*6e4,m=e.type==='total'?[[e.t-h,''],[e.t-e.tot*6e4,'Total'],[e.t+e.tot*6e4,'until']]:[[e.t-h,'Starts'],[e.t+h,'Ends']];let seen=false;for(let t=e.t-h;t<=e.t+h;t+=6e5){const q=sunRaw(t),v=enuR(moonOf(q),q,p);v[2]-=1;if(altOf(norm(v))>UPL)seen=true}return{a:e.t-h-12e5,b:e.t+h+12e5,marks:m,seen}}
  const l=local(e,p);if(!l)return{a:e.t-54e5,b:e.t+54e5,marks:[],seen:false};const m=[[l.a,'']];if(l.c)m.push([l.c,l.type==='total'?'Total':'Ring'],[l.d,'']);else m.push([l.t,'Most']);m.push([l.b,'']);return{a:l.a-6e5,b:l.b+6e5,marks:m,seen:true,l}})}
function local(e,p){const o=new A.Observer(clamp(p.lat,-89.99,89.99),p.lon,0),l=A.SearchLocalSolarEclipse(new Date(e.t-DAY*.6),o);if(Math.abs(+l.peak.time.date-e.t)>DAY*.6)return null;if(Math.max(l.partial_begin.altitude,l.partial_end.altitude,l.peak.altitude)<0)return null;
  let mx=0;for(let t=+l.partial_begin.time.date;t<=+l.partial_end.time.date;t+=3e5){const q=sunRaw(t),d=discs(q,p);if(altOf(d.s)>UPL)mx=Math.max(mx,covered(d))}if(l.peak.altitude>-.8)mx=Math.max(mx,l.obscuration);
  return{a:+l.partial_begin.time.date,b:+l.partial_end.time.date,t:+l.peak.time.date,c:l.total_begin&&+l.total_begin.time.date,d:l.total_end&&+l.total_end.time.date,type:l.kind,mx,alt:l.peak.altitude}}
function bestSpot(e){if(e.k==='sel')return e.at;if(e.k==='solar'){if(isFinite(e.lat)&&isFinite(e.lon))return placeAt(e.lat,e.lon);let b=ALL[0],s=-1;for(const c of ALL){const d=discs(raw(e.t),c),z=altOf(d.s)>1?covered(d):0;if(z>s){s=z;b=c}}
    if(s<=0){for(let i=0;i<360;i+=6){const q=raw(e.t),L=toLL(q.d,q),d=dest(L[0],L[1],i,9500),c=P('',d[0],w180(d[1]),''),z=covered(discs(q,c));if(z>s){s=z;b=c}}b=placeAt(b.lat,b.lon)}return b}
  let b=ALL[0],s=-9;for(const c of ALL){const q=raw(e.t),v=enuR(moonOf(q),q,c),z=v[2]-Math.abs(v[2]/60-.6)*8*(c.city?1:1.2);if(v[2]>8&&z>s){s=z;b=c}}return b}
function startEv(e,at){const home=S.home||S.place;S.home=home;S.ev=e;S.live=false;S.acc=0;if(S.mode==='year')S.mode='day';S.mode='ecl';S.sub=e.k==='solar'?'sun':'moon';S.face='auto';
  let p=at;if(!p){p=home;const q=raw(e.t),v=enuR(moonOf(q),q,home);if(e.k==='solar'||e.k==='sel'?!(e.k==='sel'&&e.here):v[2]<6)p=bestSpot(e)}
  S.cam.zoom=e.k==='solar'?[1.35,2]:[1,1];go(p,true);const w=win();setT(w.a);S.speed=1;S.playing=true;lastTrack='';sheet(null);sync();
  if(p!==home&&!at)toast(`Showing it from ${p.n.replace(/^N(?=ear)/,'n')}`,`Use ${home.n.replace(/^Near /,'')}`,()=>startEv(e,home))}
function endEv(){if(!S.ev)return;S.ev=null;S.cam.zoom=[1,1];if(S.mode==='ecl')S.mode='day';S.playing=false;const h=S.home;S.home=null;if(h&&h!==S.place)go(h,true)}
/* the list */
let tab='solar',span=[0,8],job=0,past=false,pickd=null,dec=Math.floor(new Date().getUTCFullYear()/10)*10;
const DECS=Array.from({length:11},(_,i)=>dec-i*10);
function listEv(){const n=++job,box=$('#elist'),home=S.home||S.place,y=864e5*365.25,from=pickd?pickd.y?Date.UTC(pickd.y,0,1):pickd.t-550*DAY:past?Date.UTC(dec,0,1):Date.now()-DAY,to=pickd?pickd.y?Date.UTC(pickd.y+1,0,1):pickd.t+550*DAY:past?Math.min(Date.UTC(dec+10,0,1),Date.now()-DAY):Date.now()+span[1]*y,rows=[];box.innerHTML='';$$('#pseg button').forEach(b=>b.setAttribute('aria-pressed',!pickd&&!!+b.dataset.p===past));$('#late').hidden=past||!!pickd;const dc=$('#decs');dc.hidden=!past||!!pickd;if(!dc.children.length)dc.innerHTML=DECS.map(d=>`<button data-d="${d}">${d}s</button>`).join('');[...dc.children].forEach(b=>b.setAttribute('aria-pressed',+b.dataset.d===dec));$$('#eseg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===tab));
  $('#enote').textContent=pickd?pickd.y?`${{solar:'Solar',lunar:'Lunar',sel:'Selenelion'}[tab]} eclipses in ${pickd.y}`.replace('Selenelion eclipses','Selenelions'):`Around ${new Date(pickd.t).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'})}`:{solar:'The lamps line up over one place. Pick one to compare the real shadow with the one this model would cast.',lunar:'A dark object crosses the Moon. Without that fix, nothing happens at all.',sel:'The eclipsed Moon and the Sun, both above the horizon at once, for a few minutes at sunrise or sunset.'}[tab];
  const g=document.createElement('div');g.className='group';if(past&&!pickd)g.innerHTML='<div class="line">Finding them…</div>';box.append(g);let e=tab==='solar'?A.SearchGlobalSolarEclipse(new Date(from)):A.SearchLunarEclipse(new Date(from));
  const step=()=>{if(n!==job)return;const t0=performance.now();while(performance.now()-t0<24){if(+e.peak.date>to){if(past&&!pickd)g.replaceChildren(...rows.map(r=>r.b).reverse());if(!g.children.length)g.innerHTML=`<div class="line">None in ${pickd&&pickd.y||'these years'}</div>`;else if(pickd&&pickd.t){const c=rows.reduce((a,r)=>Math.abs(r.t-pickd.t)<Math.abs(a.t-pickd.t)?r:a),i=document.createElement('small');i.className='near';i.textContent='Closest to your date';c.b.firstChild.append(i);c.b.scrollIntoView({block:'center'})}return}
      let v=tab==='solar'?solarEv(e):lunarEv(e);const d=new Date(v.t+tzOff(v.t,home)),date=`${MON[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;let s='',ok=true;const hn=home.n.replace(/^Near /,'');
      if(tab==='solar'){const l=local(v,home);s=l&&l.mx>.005?`${Math.round(l.mx*100)}% covered from ${hn}`:`Not visible from ${hn}`}
      else if(tab==='lunar'){const h=(v.type==='penumbral'?v.pen:v.par)*6e4;let a=0;for(let i=-4;i<=4;i++){const q=raw(v.t+i*h/4),w=enuR(moonOf(q),q,home);if(w[2]>1)a++}s=v.type==='penumbral'?'A faint dimming, easy to miss':a===9?`All of it visible from ${hn}`:a?`Part of it visible from ${hn}`:`Not visible from ${hn}`}
      else{ok=v.type!=='penumbral'&&(v=findSel(v,home));if(ok){const m=(v.w[1]-v.w[0])/6e4;s=`${v.here?'Visible from '+hn:v.at.n}, ${m<1.5?'about a minute':'about '+Math.round(m)+' minutes'} with both up`}}
      if(ok){const b=document.createElement('button');b.className='line';b.innerHTML=`<span>${date}<small></small><small></small></span><svg width="18" height="18" viewBox="0 0 24 24" style="flex:none;opacity:.55"><path d="M9 5l7 7-7 7"/></svg>`;const sm=b.querySelectorAll('small');sm[0].textContent=tab==='sel'?(v.cov>=1?'Total lunar eclipse':`Moon ${Math.round(v.cov*100)}% covered`):v.rim?`${v.rim==='total'?'Total':'Annular'} solar eclipse, but only at the very edge of Earth`:KIND[v.k][v.type]||'Solar eclipse';sm[1].textContent=s;b.onclick=()=>{job++;if(S.ev)S.home=home;startEv(v)};rows.push({b,t:v.t});if(!past||pickd)g.append(b)}
      e=tab==='solar'?A.NextGlobalSolarEclipse(e.peak):A.NextLunarEclipse(e.peak)}setTimeout(step)};setTimeout(step,30)}
function evWords(q){const e=S.ev,W=win(),sa=altOf(q.v),ma=altOf(S.sub==='moon'?q.s:discs(q).m),deg=h=>{const v=h>-1?h+refr(h)*FA.bend:h;return Math.abs(v)<9.95?Math.max(0,v).toFixed(1):Math.round(v)};
  if(e.k==='solar'){const d=discsS(q),c=covered(d),r=covered(discs(q)),up=sa>UPL,pc=v=>v>=1?'total':Math.max(1,Math.min(99,Math.round(v*100)))+'%';
    if(!patched()&&r>.005&&Math.abs(r-c)>.02)return[c<=0?'The Moon misses the Sun':`${pc(c)} covered`.replace('total covered','Total eclipse'),r>=1?'Really, this is a total eclipse':`Really, ${pc(r)} of it is covered`];
    return[!W.seen?"This eclipse can't be seen from here":!up?'The Sun is below the horizon':c>=1?'Total eclipse':c<=0?"The Moon hasn't reached the Sun":d.sep<d.rs-d.rm?'A ring of fire':`${pc(c)} of the Sun is covered`,up?`The Sun is ${deg(sa)}° up, ${dirW(azOf(q.v))}`:'Tap the place name to move']}
  const f=inShade(q),s=shade(q),pen=len(s.off)<s.p+RMOON,up=ma>UPL,sh=f>=1?'Totally eclipsed':f>0?`${Math.max(1,Math.round(f*100))}% covered by the shadow object`:pen?'The shadow object is close':'Not eclipsed yet';
  if(!S.fx.shade)return['Nothing is covering the Moon',f>=1?"Really, it's totally eclipsed":f>0?`Really, it's ${Math.max(1,Math.round(f*100))}% eclipsed`:"Really, it's not eclipsed yet"];
  if(e.k==='sel')return[sa>UPL&&up?'Both are up':sa>UPL?'Only the Sun is up':up?'Only the Moon is up':'Neither is up',`${sa>UPL?`Sun ${deg(sa)}° up`:W.w&&S.t<W.w[0]?"Sun hasn't risen":'Sun has set'}, ${up?`Moon ${deg(ma)}° up`:W.w&&S.t<W.w[0]?"Moon hasn't risen":'Moon has set'}`];
  return[up?sh:'The Moon is below the horizon',up?`The Moon is ${deg(ma)}° up, ${dirW(azOf(q.s))}`:sh]}
