/* ---------- scenes ----------
   m: weights in Suns. s: start, x y x y x y then speeds. T: how long to run. lap: length of one lap, if it repeats.
   rate: how much time passes per second at 1x. size: how far apart things are, used to decide when two versions have split */
const GOLD='#ffc65c',BLUE='#6db3ff',PINK='#ff6f9f',STARS=['Gold','Blue','Pink'];
const AU=1.495978707e11,FT=.3048,MI=1609.344;
const eq=(a,b)=>[-1,0,1,0,0,0,a,b,a,b,-2*a,-2*b];
// everything turning together at a steady rate w
const ring=(p,w)=>[...p.flat(),...p.flatMap(([x,y])=>[-w*y,w*x])];
const spin=(p,w)=>t=>{const c=Math.cos(w*t),s=Math.sin(w*t);return p.flatMap(([x,y])=>[x*c-y*s,x*s+y*c])};
// put the balance point of the three at the center, standing still
function center(m,s){const n=m.length,M=m.reduce((a,b)=>a+b),o=[...s];for(let k=0;k<4;k++){let c=0;for(let i=0;i<n;i++)c+=m[i]*s[(k>1?2*n:0)+2*i+(k&1)];for(let i=0;i<n;i++)o[(k>1?2*n:0)+2*i+(k&1)]-=c/M}return o}

const TRI=[0,1,2].map(i=>{const a=Math.PI/2+i*2*Math.PI/3;return[Math.cos(a),Math.sin(a)]}),TW=3**-.25,ROW=[[-1,0],[1,0],[0,0]],RW=Math.sqrt(1.25);
const twoStart=()=>{const u=1.6,a=1.3,e=.45,r=a*(1-e),v=Math.sqrt(u*(1+e)/(1-e)/a);return[-r*.6/u,0,r/u,0,0,-v*.6/u,0,v/u]};
const trojan=()=>{const j=1/1047.35,a=5.2,w=Math.sqrt((1+j)/a**3),g=Math.PI/3+.7;return center([1,j,1e-12],[0,0,a,0,a*Math.cos(g),a*Math.sin(g),0,0,0,w*a,-w*a*Math.sin(g),w*a*Math.cos(g)])};
const EM=3.0034893e-6,MM=EM*.0123000371,LD=.00256955;
const moon=()=>{const v=1,u=Math.sqrt((EM+MM)/LD);return center([1,EM,MM],[0,0,1,0,1+LD,0,0,0,0,v,0,v+u])};

const SCENES=[
  {id:'two',g:0,calm:1,n:'Two bodies',sub:'Solved. One formula, forever',m:[1,.6],s:twoStart(),T:7.362662709440334*16,lap:7.362662709440334,rate:2.2,size:1,nud:9},
  {id:'three',g:0,n:'Add a third star',sub:'Same gravity, no formula',m:[.65,.75,1.05],s:[.8175,.173,-.9795,.3762,.1935,-.3759,-.119,.0298,-.6845,-.1015,.5626,.0541],T:59,rate:1.25,size:1,nud:4},
  {id:'pyth',g:0,n:'3, 4, 5',sub:'Three stars let go from a standstill',m:[3,4,5],s:[1,3,-2,-1,1,-1,0,0,0,0,0,0],T:70,rate:1.3,size:3,nud:5},
  {id:'eight',g:1,n:'Figure eight',sub:'Three stars, one track. Found in 1993',m:[1,1,1],s:eq(.3471168881189230,.5327249453880321),T:6.325913982926194*10,lap:6.325913982926194,rate:1.15,size:1,nud:6},
  {id:'tri',g:1,n:'The triangle',sub:'Lagrange, 1772. Pretty and doomed',m:[1,1,1],s:ring(TRI,TW),exact:spin(TRI,TW),T:2*Math.PI/TW*6,lap:2*Math.PI/TW,rate:1.2,size:1,nud:4,turn:1,w:TW},
  {id:'line',g:1,n:'The line',sub:'Euler, 1767. Even worse balance',m:[1,1,1],s:ring(ROW,RW),exact:spin(ROW,RW),T:2*Math.PI/RW*5,lap:2*Math.PI/RW,rate:1,size:1,nud:4,turn:1,w:RW},
  {id:'fly',g:1,n:'Butterfly',sub:'Found in 2013',m:[1,1,1],s:eq(.3068934204645464,.1255065670152372),T:6.234674838729389*12,lap:6.234674838729389,rate:1,size:1,nud:7},
  {id:'moth',g:1,n:'Moth',sub:'Found in 2013',m:[1,1,1],s:eq(.4644451728180660,.3960600146528150),T:14.89430517504219*6,lap:14.89430517504219,rate:1.2,size:1,nud:7},
  {id:'yy',g:1,n:'Yin-yang',sub:'Found in 2013',m:[1,1,1],s:eq(.5139385374604132,.3047359193468348),T:17.32883401862311*5,lap:17.32883401862311,rate:1.2,size:1,nud:7},
  {id:'dragon',g:1,n:'Dragonfly',sub:'Found in 2013',m:[1,1,1],s:eq(.08058422554105160,.5888360897779450),T:21.27233739461601*4,lap:21.27233739461601,rate:1.2,size:1,nud:7},
  {id:'gog',g:1,n:'Goggles',sub:'Found in 2013. The fragile one',m:[1,1,1],s:eq(.08330007185048893,.1278892555197885),T:10.46484952592099*8,lap:10.46484952592099,rate:1.1,size:1,nud:4},
  {id:'yarn',g:1,n:'Yarn',sub:'Found in 2013. One lap takes 9 years',m:[1,1,1],s:eq(.5590642544916891,.3491915648324308),T:55.50242338877835*2,lap:55.50242338877835,rate:1.6,size:1,nud:7},
  {id:'moon',g:2,calm:1,col:[GOLD,BLUE,'#e6ebf7'],n:'Sun, Earth, Moon',sub:'A calm one, because the Sun runs it',m:[1,EM,MM],s:moon(),T:YEAR*3,rate:.42,size:LD,nud:5,turn:1,w:1,lap:YEAR,names:['Sun','Earth','Moon'],zoomMoon:90,ext:1.3,rad:[17,8,4.5]},
  {id:'troj',g:2,calm:1,n:'Jupiter’s Trojans',sub:'Real rocks living in Lagrange’s triangle',m:[1,1/1047.35,1e-12],s:trojan(),T:74.47*25,rate:18,size:5.2,nud:10,turn:1,spun:1,w:Math.sqrt((1+1/1047.35)/5.2**3),names:['Sun','Jupiter','Asteroid'],rad:[17,10,5],lap:74.47,ext:1.12,loop:1,corner:1}];
SCENES.forEach(s=>{s.names=s.names||STARS});
/* ---------- what's solved, what isn't, and how it's handled, for each scene ----------
   st: the label under the name. 0 solved, 1 solved for this one start, 2 not solved, 3 not solved but predictable */
const STATUS=[['Solved','#7de8c8'],['Solved, for this one start','#7de8c8'],['Not solved','#ff8a5c'],['Not solved, but predictable','#ffc65c']];
const RULE='The rule. At any moment we know exactly how hard each star pulls on the others.',HUNT='Guess a start, run one lap, see how far off it lands, adjust, repeat. This app did the same to sharpen each one.';
const FOUND='<p class="fine">One of 13 found by Milovan Šuvakov and Veljko Dmitrašinović in 2013. Until then only three kinds of repeating orbit were known.</p>';
const kin=(extra='')=>({st:1,yes:'This exact start. It comes back to itself every {lap}, so you know its whole future.',no:'What happens if you miss. Some of these shrug off a nudge and some fall apart, and there’s no formula that says which. Slide Nudge and see.',how:HUNT,fine:extra+FOUND});
const TELL={
  two:{st:0,yes:'All of it. Two bodies trace the same ovals forever, and one formula hands you any date.',no:'Nothing. Even a mistake behaves. A small miss at the start grows slowly and evenly.',how:'Plug in the date and skip straight to it. Newton had this done in 1687.'},
  three:{st:2,yes:RULE,no:'Where they end up. No usable formula gives it, and here one mile decides which star gets thrown out for good.',how:'Tiny steps, which you can watch under <b>Steps</b>. When those run out, run lots of versions and count the endings, under <b>Odds</b>.'},
  pyth:{st:2,yes:RULE,no:'A shortcut. The only way to learn the ending is to go through all ten years of it.',how:'Tiny steps, made even tinier when two stars pass close. The closest pass here is {near}. Get that one wrong and everything after it is wrong.',fine:'<p class="fine">Three stars weighing 3, 4 and 5 Suns, let go from the corners of a 3-4-5 triangle. First worked through in 1913. The lightest gets thrown out and the other two pair up, which is how nearly all trios end.</p>'},
  eight:{st:1,yes:'This exact start. It comes back to itself every {lap}, so you know its whole future.',no:'A recipe for finding more like it. No formula hands you these.',how:HUNT,fine:'<p class="fine">Cris Moore found it by computer in 1993. Mathematicians proved it was real in 2000. It’s sturdy: nudge a star 1,000 miles and the dance goes on.</p>'},
  tri:{st:1,yes:'The shape, exactly. Equal sides, the right spin, and it holds. Lagrange worked it out in 1772.',no:'Keeping it there. With equal stars it’s a pencil standing on its point. Move one star a foot and it comes apart about six laps in.',how:'Nudge it and see if the miss grows. Here it does. Make one body far heavier and it doesn’t, which is why Jupiter’s Trojans exist.'},
  line:{st:1,yes:'The shape, exactly. Three in a row, turning like a baton. Euler’s, from 1767, and the oldest exact three-body answer there is.',no:'Keeping it there. A one-foot nudge wrecks it in under three laps.',how:'Keep correcting. The Webb telescope circles a balance point like this one, in line with the Sun and Earth, and fires small thrusters every few weeks to stay there.'},
  fly:kin(),moth:kin(),yy:kin(),dragon:kin(),gog:kin(),yarn:kin(),
  moon:{st:3,yes:'Not exactly. It’s three bodies, so there’s no formula here either. But it’s close enough to print eclipse dates a century ahead.',no:'The far future. Be wrong about where Earth is by 15 meters today, and in 100 million years you’re wrong by 150 million km.',how:'Treat it as two easy problems, Earth around the Sun and the Moon around Earth. Then fix what’s left with small steps. It works because the Sun does nearly all the pulling.',fine:'<p class="fine">The Moon’s distance is drawn 90 times too big so you can see it. The orbits start as flat circles. The 100 million year figure is Jacques Laskar’s.</p>'},
  troj:{st:3,yes:'The balance points. Lagrange’s triangle says a small body can ride 60 degrees ahead of Jupiter, and thousands of real asteroids do.',no:'Each rock’s exact path forever. They wander around the corner instead of sitting on it.',how:'Small steps, one asteroid at a time. In Turning view Jupiter holds still, so you can watch this one roam and come back.',fine:'<p class="fine">This asteroid is a stand-in, not a particular one.</p>'},
  own:{st:2,yes:RULE,no:'The ending. Nobody has ever run this one.',how:'Press play, which takes it in tiny steps. Then try <b>Odds</b> to see how sure you can be.',fine:'<p class="fine">Go back to the start and drag a star to move it, or drag its arrow to change its speed. Tap Weight to make one heavier.</p>'}};
/* starts found by tests/find.c: they stay together a while, one gets thrown out, and the nudge changes which one.
   weights, start, how long to run, which nudge */
const LUCKY=[
  [[.6,.75,.95],[-1.3363,.0496,.2489,.4682,.6475,-.4009,-.4487,-.5809,-.3162,.1413,.5331,.2553],49,4],
  [[.7,.7,.85],[-.8423,-.5742,.9338,.1356,-.0754,.3612,.2172,.0289,.4913,-.4071,-.5834,.3115],66,3],
  [[.9,.7,1.1],[.8528,.6407,.1223,.2531,-.7755,-.6853,-.0443,.7252,-.0212,.1305,.0497,-.6764],41,5],
  [[1.05,.95,1.45],[.9215,-.6659,-1.0785,-.3091,.0393,.6847,.0259,-.0382,.0485,.105,-.0506,-.0412],43,5],
  [[1.15,1.1,1.05],[.1091,-.7379,.618,.0158,-.7669,.7917,-.2484,.3401,.0913,-.5134,.1764,.1654],37,4],
  [[1.05,.75,.9],[-.0168,-1.2521,-.3235,1.0809,.2892,.56,.514,0,-.3176,-.3762,-.335,.3135],77,4],
  [[1.15,1.4,1.45],[.372,-.7578,-.9921,.2175,.6629,.3909,.5046,-.1638,-.3201,.732,-.0912,-.5768],71,5],
  [[1,1.25,.8],[-.8373,.2869,.2734,.5352,.6194,-1.1949,.0838,.2098,-.1815,-.3065,.1788,.2167],67,5],
  [[1.35,.75,.95],[.2858,.5827,.8393,-.268,-1.0688,-.6165,-.1492,-.1471,.1087,-.0503,.1261,.2488],35,4],
  [[.9,1.15,.7],[-1.1976,.0363,.6262,.4466,.511,-.7805,.2099,.0059,-.205,-.0281,.0668,.0385],48,5],
  [[.9,.85,.65],[.0681,.9992,-.5941,-.881,.6827,-.2314,-.0131,-.3202,-.165,.5472,.234,-.2722],57,4],
  [[1.1,1.25,1.05],[.0955,.8744,-.7498,-.9512,.7926,.2164,.1069,.4458,.2093,-.0942,-.3612,-.3548],65,5],
  [[1.05,.6,1.25],[.645,.287,-.7577,.8514,-.1781,-.6497,.3789,.1578,-.1187,-.4361,-.2613,.0768],70,3],
  [[1.4,1.45,.7],[.0096,1.1673,-.4702,-1.0111,.9549,-.2403,.4821,.0085,-.5732,.0735,.2231,-.1694],57,4],
  [[1.45,.6,.85],[-.1375,-.5404,-.8599,-.2024,.8416,1.0647,.275,.1765,-.2437,.0458,-.2972,-.3333],34,2],
  [[.65,.8,1.05],[-1.204,-.0861,.4897,-.5957,.3723,.5072,-.4237,.0904,-.3299,.3072,.5137,-.29],67,5],
  [[.75,.7,.6],[-.2741,-.8506,-.4378,1.0826,.8534,-.1997,.4385,-.1141,-.474,.0374,.0048,.0989],64,4],
  [[.8,1.45,.95],[-.1481,-.7577,-.6961,.7908,1.1871,-.5689,.1886,.2641,-.3077,-.3079,.3108,.2475],48,6],
  [[.8,.85,1.1],[-.4018,.6641,-.2026,-1.4332,.4488,.6245,.4211,.3344,-.5325,.1331,.1052,-.3461],39,6],
  [[.6,1.05,.85],[1.1318,-.0002,-1.1354,-.4323,.6036,.5342,.3728,.2235,.0647,-.4347,-.343,.3793],38,6],
  [[.7,.7,1.3],[-.102,1.2575,1.0706,-.1045,-.5216,-.6208,.0949,.0893,.4234,.1243,-.2791,-.115],75,6],
  [[1.25,1,1.4],[.2481,.9465,.6931,.3888,-.7165,-1.1229,.1242,-.518,.4373,.0635,-.4233,.4172],32,6],
  [[1,1.25,.6],[-.5725,.7491,.3749,-.741,.1732,.2951,.3127,.3373,-.5026,-.3448,.526,.1562],30,6],
  [[1,.8,.75],[.1028,.9309,.1577,-1.1523,-.3054,-.0121,.0135,.5563,-.1145,-.6704,.1041,-.0266],31,6],
  [[.95,.75,.75],[.2759,-.9078,.5106,.4754,-.8601,.6744,-.3649,.3486,.3219,.2586,.1404,-.7002],38,6],
  [[1.25,.8,.75],[-.4178,.0676,.4056,.8948,.2638,-1.0671,-.1047,.3427,.3587,-.4346,-.2082,-.1076],54,6],
  [[1.05,.6,.6],[-.7903,.2922,.8495,-1.1989,.5336,.6876,.2554,-.1156,-.2756,-.0051,-.1714,.2073],45,6],
  [[1.2,.95,.8],[-.9159,-.0652,.7965,.7226,.428,-.7604,-.0207,-.4971,-.1413,.8028,.1989,-.2076],50,6],
  [[1,1.1,.7],[.5833,.7493,.1585,-.9026,-1.0824,.3479,-.1085,.3346,-.1536,-.0728,.3965,-.3636],43,6],
  [[.65,.7,1.45],[-.7324,-1.1293,-.7938,.8993,.7115,.0721,.2763,-.1338,.5404,-.1254,-.3847,.1205],64,6],
  [[.95,.7,.7],[-.9339,-.6191,.2825,.5278,.9849,.3124,.0171,.3056,-.0385,-.4611,.0153,.0463],34,4],
  [[1.05,.75,1.3],[.8359,.2504,-1.0663,.8216,-.06,-.6762,-.3723,.3423,-.093,-.0677,.3544,-.2374],43,5],
  [[1.2,1.3,1.2],[.7217,.5908,.1848,-.74,-.9219,.2108,.2888,.0233,-.2674,.417,.0009,-.4751],35,5],
  [[.85,.7,1.45],[-.3205,-1.0461,1.1029,-.7365,-.3445,.9688,.0014,-.1372,-.3412,.2951,.1639,-.062],62,4],
  [[.8,1.3,.85],[.4639,.752,-.988,-.0993,1.0745,-.5559,.6108,-.1514,-.3007,.0305,-.115,.0959],66,5],
  [[1.5,.7,1.05],[-.6972,.288,1.2449,.7562,.1661,-.9156,-.1853,-.2632,-.2297,.3035,.4179,.1736],35,5],
  [[1.5,1,.75],[.2531,-.7724,-.6821,1.218,.4034,-.0793,.3897,.0055,-.5874,-.1542,.0039,.1947],47,3],
  [[1.25,.85,.9],[-.3221,-.1375,1.2803,-.3833,-.7619,.553,.1059,.5162,.0545,-.1648,-.1985,-.5614],41,5],
  [[.6,.8,1.1],[1.1623,.4921,-.7481,.3174,-.0899,-.4993,-.2175,-.0893,.221,-.3178,-.0421,.2798],33,4],
  [[1,.85,.9],[-.3934,-.8072,1.0981,.7595,-.6,.1796,.1996,.2231,-.1937,-.06,-.0389,-.1912],51,5]];
