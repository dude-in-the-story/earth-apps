/* ---------- what you can look at ---------- */
// Shapes are outlines in units of the thing's height: x sideways from the middle, y from 0 (ground) to 1 (its listed height). Antennas go past 1.
const both=r=>[...r,...r.slice().reverse().map(([x,y])=>[-x,y])],box=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]],slab=w=>[box(-w,0,w,1)];
const SH={
  willis:[both([[.078,0],[.078,.455],[.066,.455],[.066,.605],[.052,.605],[.052,.82],[.03,.82],[.03,1]]),box(-.017,1,-.012,1.17),box(.012,1,.017,1.19)],
  trump:[both([[.07,0],[.07,.16],[.058,.16],[.058,.4],[.045,.4],[.045,.66],[.032,.66],[.032,.845],[.009,.845],[.004,.9],[.001,1]])],
  regis:[both([[.03,0],[.026,.12],[.031,.24],[.026,.36],[.031,.48],[.026,.6],[.031,.72],[.026,.84],[.029,1]]),[[-.03,0],[-.085,0],[-.08,.14],[-.086,.28],[-.08,.42],[-.085,.56],[-.08,.7],[-.082,.82],[-.03,.82]],[[.03,0],[.085,0],[.08,.12],[.086,.24],[.08,.36],[.085,.48],[.08,.64],[.03,.64]]],
  aon:slab(.085),
  hancock:[both([[.115,0],[.07,.97],[.07,1]]),box(-.04,1,-.034,1.33),box(.034,1,.04,1.33)],
  franklin:[both([[.1,0],[.1,.45],[.085,.45],[.085,.68],[.065,.68],[.065,.85],[.045,.85],[.04,.88]]),box(-.034,.88,-.029,1),box(.029,.88,.034,1)],
  pru:[both([[.075,0],[.075,.7],[.062,.7],[.062,.8],[.004,.92],[.001,1]])],
  s311:[both([[.09,0],[.09,.72],[.075,.72],[.075,.86],[.055,.86],[.055,1]])],
  n900:[both([[.1,0],[.1,.35],[.075,.35],[.075,.9]]),box(-.075,.9,-.05,1),box(.05,.9,.075,1)],
  cn:[both([[.06,0],[.034,.06],[.022,.2],[.015,.4],[.012,.6],[.03,.607],[.034,.62],[.032,.638],[.02,.655],[.009,.665],[.008,.8],[.016,.804],[.016,.814],[.006,.822],[.004,.9],[.001,1]])],
  fcp:slab(.1),tower:slab(.075),point:[both([[.08,0],[.08,.82],[.05,.86],[.05,1]])],
  building:[both([[.13,0],[.13,.62],[.1,.62],[.1,.9],[.05,.9],[.05,1]])],
  ship:[[[-3.15,0],[3.1,0],[3.33,.3],[3.0,.3],[3.0,.24],[-3.33,.24]],box(-3.1,.24,-2.1,.62),box(-2.05,.24,-1.72,.86),box(-1.67,.24,-.75,.72),box(-.7,.24,.25,.72),box(.3,.24,1.2,.66),box(1.25,.24,1.52,1),box(1.57,.24,2.75,.56)],
  sail:[[[-.4,.075],[-.34,0],[.3,0],[.42,.085]],box(-.008,.07,.008,1),[[-.03,.13],[-.03,.96],[-.34,.13]],[[.03,.1],[.03,.9],[.38,.1]]],
  light:[both([[.16,0],[.13,.035],[.085,.04],[.055,.8],[.085,.81],[.085,.84],[.045,.845],[.045,.94],[.03,.965],[0,1]])],
  turbine:[both([[.026,0],[.015,.595],[.03,.6],[.03,.625]]),[[-.02,.61],[-.026,.72],[0,1],[.016,.72],[.016,.61]],[[0,.6],[.09,.535],[.346,.4],[.1,.572],[.01,.63]],[[0,.6],[-.09,.535],[-.346,.4],[-.1,.572],[-.01,.63]]],
  person:[both([[.05,0],[.055,.03],[.03,.04],[.05,.47],[.075,.48]]),both([[.075,.46],[.075,.62],[.115,.46],[.14,.47],[.115,.78],[.09,.82],[.03,.84],[.03,.87]]),[...Array(16)].map((_,i)=>[.055*Math.cos(i*Math.PI/8),.925+.075*Math.sin(i*Math.PI/8)])],
  peak:[[[-4.2,0],[-3.5,.16],[-3,.2],[-2.4,.4],[-2,.42],[-1.5,.6],[-1.15,.58],[-.75,.8],[-.45,.82],[-.12,.985],[0,1],[.2,.93],[.45,.88],[.75,.66],[1.15,.62],[1.5,.46],[2,.44],[2.5,.24],[3.1,.2],[4.2,0]]],
  // Catalina and Canigou: real heights, stand-in outlines
  catalina:[[[-25,0],[-24.4,.24],[-23,.4],[-20,.62],[-17,.7],[-14,.66],[-11,.8],[-8,.74],[-5.5,.8],[-3.4,.9],[-2.2,.95],[-1.3,.88],[-.5,.96],[0,1],[.8,.93],[2.4,.78],[4,.66],[6,.55],[8,.5],[10,.34],[12.5,.24],[14.4,.03],[15.2,.03],[16.5,.34],[19,.55],[21.5,.86],[23.5,.62],[26,.34],[29,.16],[30,0]]],
  canigou:[[[-14,0],[-12,.3],[-9,.52],[-7,.66],[-5,.78],[-3.6,.86],[-2.6,.9],[-1.8,.955],[-1.2,.93],[-.6,.965],[0,1],[.5,.94],[1,.9],[1.7,.76],[2.6,.7],[3.5,.52],[5,.4],[7,.24],[10,.1],[13,0]]]
};
const FT=.3048,MI=1609.344;
const RAW=[
 {id:'chi',n:'Chicago',sub:'Across Lake Michigan',icon:'willis',base:16*FT,near:3000,
  fill:{n:210,e:500,no:900,se:750,sn:1400,lo:40,hi:250,east:1700},
  spots:[['Whiting, Indiana',41.685,-87.493],['Indiana Dunes',41.6625,-87.063],['Michigan City',41.729,-86.905],['New Buffalo, Michigan',41.799,-86.748],['Grand Mere, Michigan',42.0035,-86.544]],at:1,
  b:[['Willis Tower','willis',41.8789,-87.6359,442.3,108],['Trump Tower','trump',41.8889,-87.6264,423.4,98,357],['The St. Regis','regis',41.8872,-87.6173,363,101],['Aon Center','aon',41.88528,-87.62139,346.3,83],['875 North Michigan','hancock',41.89889,-87.62306,343.7,100],
   ['Franklin Center','franklin',41.8804,-87.6347,306.9,61,270],['Two Prudential Plaza','pru',41.88556,-87.62278,303.3,64,280],['311 South Wacker','s311',41.87744,-87.63558,292.9,65],['NEMA Chicago','tower',41.86694,-87.62306,273.1,76],['900 North Michigan','n900',41.89972,-87.6258,265.5,66],['Water Tower Place','fcp',41.898,-87.6228,262,74]]},
 {id:'tor',n:'Toronto',sub:'Across Lake Ontario',icon:'cn',base:16*FT,near:3000,
  fill:{n:170,e:700,no:900,se:900,sn:1000,lo:40,hi:235,south:-150},
  spots:[['Port Dalhousie, Ontario',43.2075,-79.266],['Niagara-on-the-Lake',43.257,-79.068],['Olcott, New York',43.3385,-78.716]],at:1,
  b:[['CN Tower','cn',43.6426,-79.3871,553.3,0],['SkyTower','point',43.64333,-79.375,351.8,106],['First Canadian Place','fcp',43.64889,-79.38167,298.3,72],['St. Regis Toronto','point',43.64972,-79.38028,276.9,63],['Scotia Plaza','s311',43.64944,-79.37944,275,68],['Aura','tower',43.65944,-79.38278,271.9,78],['TD Canada Trust Tower','point',43.64639,-79.37889,260.9,53],['One Bloor','tower',43.67,-79.38611,257.3,78],['CIBC Square II','tower',43.64528,-79.37889,243.1,53],['Commerce Court West','aon',43.64833,-79.37944,239,57]],
  cut:{cn:[[.05,'The base is hidden. The round pod still shows.'],[.6,'The pod is going under.'],[.66,'Even the pod is hidden. Only the mast shows.']]}},
 {id:'cat',n:'Catalina Island',sub:'Off the Southern California coast',icon:'catalina',base:0,near:9000,wide:30000,mid:1500,land:1,
  spots:[['Point Fermin, San Pedro',33.705,-118.294],['Long Beach',33.758,-118.17],['Huntington Beach',33.6545,-118.005],['Newport Beach',33.607,-117.929],['Dana Point',33.46,-117.7]],at:2,
  b:[['Mount Orizaba','catalina',33.37515,-118.41969,639.2,0]],cut:{catalina:[[.008,'The shore is hidden. Avalon and the beaches are behind the curve.'],[.04,'The low middle at Two Harbors is hidden, so it can look like two islands.'],[.5,'Only the high ridges show.']]}},
 {id:'can',n:'Mount Canigou',sub:'The Pyrenees, seen from Marseille',icon:'canigou',base:0,near:30000,wide:30000,land:1,
  spots:[['Notre-Dame de la Garde, Marseille',43.284,5.3712,150],['The hill above Allauch',43.339,5.49,310]],at:0,
  b:[['Mount Canigou','canigou',42.51944,2.45611,2784,0]],cut:{canigou:[[.01,'Only its upper slopes clear the curve. People catch it against the setting Sun a few days a year.'],[.8,'Only the very top clears the curve. People catch it against the setting Sun a few days a year.']]}}
];
const THINGS=[
 {id:'bld',n:'Building',sub:'Any height, any distance',the:'the building',icon:'building',H:300*FT,D:15*MI,fl:3.7},
 {id:'shp',n:'Cargo ship',sub:'Watch the hull go first',the:'the ship',icon:'ship',H:200*FT,D:14*MI,cut:[[.02,'The waterline is hidden and the hull is starting to go.'],[.24,'The hull is hidden. Only what is stacked on top shows.'],[.72,'Only the bridge shows.']]},
 {id:'sai',n:'Sailboat',sub:'A 50 foot mast',the:'the sailboat',icon:'sail',H:50*FT,D:8*MI,cut:[[.02,'The hull is going under.'],[.085,'The hull is hidden. Only the sails show.'],[.8,'Only the top of the mast shows.']]},
 {id:'lit',n:'Lighthouse',sub:'How far out can you see it?',the:'the lighthouse',icon:'light',H:150*FT,D:14*MI,cut:[[.84,'Only the lamp room shows.']]},
 {id:'tur',n:'Wind turbine',sub:'Offshore, to the blade tip',the:'the turbine',icon:'turbine',H:650*FT,D:26*MI,cut:[[.62,'The tower is hidden. Only the blades come up over the horizon.']]},
 {id:'mtn',n:'Mountain',sub:'The long distance test',the:'the mountain',icon:'peak',H:5000*FT,D:70*MI,land:1,wide:1},
 {id:'per',n:'Person',sub:'Standing at the water',the:'the person',icon:'person',H:6*FT,D:5.5*MI,cut:[[.02,'Their feet are hidden.'],[.28,'Hidden to the knees.'],[.47,'Hidden to the waist.'],[.8,'Only their head shows.']]}
].map(t=>({...t,thing:1,base:0,near:200,b:[{n:t.n,the:t.the,sh:t.icon,x:0,y:0,H:t.H,roof:t.H,cut:t.cut}]}));
const REAL=RAW.map(p=>{const[la,lo]=[p.b[0][2],p.b[0][3]],xy=(a,b)=>[(b-lo)*D2R*RE*Math.cos((a+la)/2*D2R),(a-la)*D2R*RE];
  const b=p.b.map(([n,sh,a,o,H,fl,roof])=>{const[x,y]=xy(a,o);return{n,the:/^(CN|Aon|Franklin)/.test(n)?'the '+n:n,sh,la:a,lo:o,x,y,H,fl,roof:roof||H,cut:p.cut&&p.cut[sh]}});
  let q=7;const rnd=()=>(q=q*16807%2147483647)/2147483647,g=()=>rnd()+rnd()+rnd()-1.5,f=p.fill,city=[];
  if(f)while(city.length<f.n){const x=f.e+g()*f.se*1.6,y=f.no+g()*f.sn*1.6;if(x>(f.east??1e9)||y<(f.south??-1e9))continue;city.push({x,y,H:f.lo+(f.hi-f.lo)*rnd()**1.7,w:14+rnd()*18,s:rnd()})}
  return{...p,b,city,xy,spots:p.spots.map(([n,a,o,h])=>({n,la:a,lo:o,h}))}});
const ALL=[...REAL,...THINGS];
