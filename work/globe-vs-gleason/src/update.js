/* ---------- always run the newest version ---------- */
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
// build.py stamps the version here and in versions.json. If they differ, this page is an old copy.
const VER=/*VERSION*/;
let newer=null,touched=false,askedAt=0;addEventListener('pointerdown',()=>{touched=true},true);
const upNote=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v);return sessionStorage.getItem(k)}catch{return null}};
async function latest(){const r=await fetch('versions.json?'+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;const n=(await r.json()).flightpaths;return n&&n.at>VER.at?n:null}
// fetch the page again past the browser's saved copy, then reopen it. Where you were is saved
async function getNew(n){try{save()}catch{}upNote('gvg-up',n.v);const p=location.pathname;let ok=false;try{ok=(await(await fetch(p,{cache:'reload'})).text()).includes(n.v)}catch{}
  if(ok&&!location.search)location.reload();else location.replace(p+(ok?'':'?v='+n.v)+location.hash)}
async function checkNew(byHand){if(!VER.at)return;askedAt=Date.now();try{newer=await latest()}catch{if(byHand)toast("Couldn't check. Are you online?");return}
  showVer();if(!newer){if(byHand)toast('You have the newest version');return}
  // just opened, or just came back: update right away. In the middle of something: ask first. Never try the same update by itself twice
  if(byHand||!touched&&upNote('gvg-up')!==newer.v&&upNote('gvg-ok','1'))return getNew(newer);toast('A new version is ready','Refresh',()=>getNew(newer),3e4)}
function showVer(){if(!$('#ver'))return;const d=new Date(VER.at||Date.now());$('#verT').textContent=newer?'Get the new version':'Check for updates';$('#verS').textContent=VER.at?`You have the version from ${MON[d.getMonth()].slice(0,3)} ${d.getDate()}, ${d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}`:'Test build'}
function watchNew(){showVer();if(upNote('gvg-up')===VER.v){upNote('gvg-up',null);toast('Updated to the newest version')}
  const back=()=>{if(document.hidden)return;if(Date.now()-askedAt>2e4){touched=false;checkNew()}};document.addEventListener('visibilitychange',back);addEventListener('pageshow',e=>{if(e.persisted)back()});setInterval(()=>{if(!document.hidden)checkNew()},3e5);checkNew()}
