/* ---------- the airport and city list ---------- */
// cities: [name, lat, lon, country, state, codes, other names], then its place in the list. iata: code to place
let data,cityIndex=[];
const national=new Intl.DisplayNames(['en'],{type:'region'}),country=id=>id==='TW'?'Taiwan':national.of(id);
const STATES=Object.fromEntries('AL:Alabama|AK:Alaska|AZ:Arizona|AR:Arkansas|CA:California|CO:Colorado|CT:Connecticut|DE:Delaware|DC:District of Columbia|FL:Florida|GA:Georgia|HI:Hawaii|ID:Idaho|IL:Illinois|IN:Indiana|IA:Iowa|KS:Kansas|KY:Kentucky|LA:Louisiana|ME:Maine|MD:Maryland|MA:Massachusetts|MI:Michigan|MN:Minnesota|MS:Mississippi|MO:Missouri|MT:Montana|NE:Nebraska|NV:Nevada|NH:New Hampshire|NJ:New Jersey|NM:New Mexico|NY:New York|NC:North Carolina|ND:North Dakota|OH:Ohio|OK:Oklahoma|OR:Oregon|PA:Pennsylvania|RI:Rhode Island|SC:South Carolina|SD:South Dakota|TN:Tennessee|TX:Texas|UT:Utah|VT:Vermont|VA:Virginia|WA:Washington|WV:West Virginia|WI:Wisconsin|WY:Wyoming|PR:Puerto Rico'.split('|').map(s=>s.split(':')));
async function loadData(){
  const bytes=Uint8Array.from(atob($('#catalog').textContent.trim()),c=>c.charCodeAt(0));
  data=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
  indexFlights();
  cityIndex=data.cities.map((c,i)=>{c[7]=i;return{city:c,name:norm(c[0]),codes:c[5].map(norm),aliases:c[6].map(norm)}});
}
function loadEarth(){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(Error("The Earth picture couldn't be loaded."));im.src=EARTH})}

// flight numbers on file, packed as small numbers. This finds where each pair of cities starts
const varint=(s,at)=>{let n=0,sh=0,b;do{b=s.charCodeAt(at.i++);n+=(b&127)*2**sh;sh+=7}while(b&128);return n};
function indexFlights(){const s=data.schedule=atob(data.schedule),at={i:0},rows=[];
  for(const c of data.cities){const count=varint(s,at),row=new Map();let to=0;
    for(let i=0;i<count;i++){to+=varint(s,at);row.set(to,at.i);const n=varint(s,at);for(let k=0;k<n;k++){varint(s,at);at.i++}}rows.push(row)}
  if(at.i!==s.length)throw Error("The list of flights couldn't be read.");data.rows=rows}
function flightsBetween(a,b){const row=data.rows[a[7]],o=row&&b[7]!==undefined?row.get(b[7]):undefined;if(o===undefined)return[];
  const at={i:o},count=varint(data.schedule,at),out=[];let n=0;for(let i=0;i<count;i++){n+=varint(data.schedule,at);out.push(data.brands[data.schedule.charCodeAt(at.i++)]+n)}return out}

/* ---------- finding a place ---------- */
const norm=v=>v.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[łøđı]/g,c=>({ł:'l',ø:'o',đ:'d',ı:'i'})[c]).replace(/ß/g,'ss').replace(/[^\p{L}\p{N}]+/gu,'');
const where=(lat,lon)=>Math.abs(lat).toFixed(2)+'°'+(lat<0?'S':'N')+' '+Math.abs(lon).toFixed(2)+'°'+(lon<0?'W':'E');
function typedPlace(s){
  const d=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*[,;\s]\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*$/.exec(s),c=/^\s*(\d+(?:\.\d+)?|\.\d+)\s*°?\s*([NS])\s*[,;]?\s*(\d+(?:\.\d+)?|\.\d+)\s*°?\s*([EW])\s*$/i.exec(s);
  if(!d&&!c)return null;const lat=d?+d[1]:+c[1]*(c[2].toUpperCase()==='S'?-1:1),lon=d?+d[2]:+c[3]*(c[4].toUpperCase()==='W'?-1:1);
  return Math.abs(lat)<=90&&Math.abs(lon)<=180?[where(lat,lon),lat,lon]:null}
function findPlaces(query){const q=norm(query);if(!q)return[];const out=[];
  for(const e of cityIndex){
    if(e.codes.includes(q)||e.aliases.includes(q))out.push([0,e.city]);else if(e.name===q)out.push([1,e.city]);
    else if(e.name.startsWith(q)||e.aliases.some(s=>s.startsWith(q)))out.push([2,e.city]);
    else if(q.length>1&&e.codes.some(s=>s.startsWith(q)))out.push([3,e.city]);else if(q.length>2&&e.name.includes(q))out.push([4,e.city])}
  return out.sort((a,b)=>a[0]-b[0]||String(a[1][5]?.[0]).length-String(b[1][5]?.[0]).length||a[1][0].localeCompare(b[1][0]))}
const placeNote=c=>c[3]?[STATES[c[4]],country(c[3]),c[5].filter(x=>/^[A-Z]{3}$/.test(x)).slice(0,5).join(', ')].filter(Boolean).join(' · '):'A point you typed';

/* ---------- routes ---------- */
const PRESETS=[['LAX','IST'],['JNB','SYD'],['SCL','SYD'],['ICN','JFK']];
// real diversions: flight, from, was going to, landed at, and a rough point where it turned
const DIVERTS=[['CI008','TPE','LAX','ANC',52.5,-165],['LH543','BOG','FRA','MAN',49,-21],['CX884','HKG','LAX','SYA',51,175],['QR725','DOH','ORD','SVO',54.5,40],
  ['AF116','CDG','PVG','IKT',53.5,95],['EK225','DXB','SFO','SVO',57.5,60],['PK785','ISB','LHR','SVO',52.5,40],['LH727','PVG','MUC','KJA',53.5,100],
  ['AA263','DFW','PEK','YYC',57.5,-110],['KE38','ORD','ICN','DYR',52.5,177.5],['LX40','ZRH','LAX','YFB',61.5,-60],['CI006','TPE','LAX','SFO',41.5,-127.5],
  ['QF64','JNB','SYD','PER',-32.5,102.5],['HA50','HNL','JFK','SFO',34,-135],['HA37','SAN','OGG','OAK',32.5,-120],['HA51','JFK','HNL','SEA',37.5,-112]];
const lookup=code=>code==='SYA'?data.emergency.SYA:code==='OGG'?['Maui',...data.cities[data.iata.OGG].slice(1)]:data.cities[data.iata[code]];
// yellow is the picked route and teal is its straight line, so the others never use those
const PATH='#ffc65c',STRAIGHT='#5fe0e6',COLORS=['#b9a4ff','#ff86ab','#8ee6a0','#ffa36b','#7fb8ff'];
let routes=[],seq=0;
const routeColor=r=>r.emergency?'#ff6b5e':r===sel()?PATH:COLORS[r.color%COLORS.length];
// a place as a short word for links: its airport code, its place in the list, or @lat_lon
function keyOf(c){if(c[7]!=null){const code=c[5].find(x=>/^[A-Z]{3}$/.test(x)&&data.iata[x]===c[7]);return code||'c'+c[7]}const m=DIVERTS.find(d=>lookup(d[3])===c);return m?m[3]:'@'+(+c[1]).toFixed(3)+'_'+(+c[2]).toFixed(3)}
function placeOf(k){if(/^[A-Z]{3}$/.test(k))return k==='SYA'||k==='OGG'||data.iata[k]!=null?lookup(k):null;if(/^c\d+$/.test(k))return data.cities[+k.slice(1)]||null;
  const m=/^@(-?[\d.]+)_(-?[\d.]+)$/.exec(k);if(m&&Math.abs(m[1])<=90&&Math.abs(m[2])<=180)return[where(+m[1],+m[2]),+m[1],+m[2]];return null}
function makeRoute(a,b,div){
  const parts=div&&div.point?[arc(a,div.point),arc(div.point,b)]:[arc(a,b)],emergency=!!div;
  const r={id:++seq,a,b,parts,emergency,color:emergency?0:routes.filter(x=>!x.emergency).length,globe:partsLength(parts,1),gleason:partsLength(parts,0),flat:straight(a,b),...div};
  r.name=emergency&&r.code?r.code:a[0]+' to '+b[0];
  r.south=Math.max(...parts.map(p=>p.south));
  r.profile=Array.from({length:65},(_,i)=>i===0?r.globe:i===64?r.gleason:partsLength(parts,1-i/64));
  if(!div)r.line=mapLine(a,b);
  if(div)r.plannedArc=arc(a,div.planned);
  r.key=div?(div.code?'x'+DIVERTS.findIndex(d=>d[0]===div.code):['d',keyOf(a),keyOf(div.planned),keyOf(b)].join('~')):keyOf(a)+'~'+keyOf(b);
  // a spot a little off the middle of the route, toward the equator, so the whole line shows on the globe
  const n=cross(cityVector(a),cityVector(b));if(len(n)<1e-8)r.focus=r.parts[0].mid;else{let o=unit(n);if(o[2]>0)o=o.map(v=>-v);r.focus=unit(r.parts[0].mid.map((v,i)=>v+o[i]*.25))}
  return r}
function routeFromKey(k){
  if(/^x\d+$/.test(k)){const d=DIVERTS[+k.slice(1)];if(!d)return null;const[code,a,b,c,lat,lon]=d;return makeRoute(lookup(a),lookup(c),{code,planned:lookup(b),point:['Turned here',lat,lon]})}
  const p=k.split('~');if(p[0]==='d'&&p.length===4){const[a,pl,b]=p.slice(1).map(placeOf);return a&&pl&&b?makeRoute(a,b,{planned:pl,point:null}):null}
  if(p.length===2){const[a,b]=p.map(placeOf);return a&&b?makeRoute(a,b):null}return null}
// a rough flight time: the globe distance at 800 to 950 km/h, plus 45 minutes for taxi, climb and landing. Minutes
const flightTime=km=>[950,800].map(v=>45+60*km/v);
const half=m=>{const h=Math.round(m/30)/2;return Math.floor(h)+(h%1?"½":"")};
