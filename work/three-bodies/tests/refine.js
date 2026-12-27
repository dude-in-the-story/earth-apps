// Sharpen the published 6-digit starting speeds until each orbit closes on itself to about 14 digits
const fs=require('fs');eval(fs.readFileSync(__dirname+'/../src/gravity.js','utf8')+';globalThis.G={fly,at,energy}');
const L={eight:[.347111,.532728,6.324449],butterfly:[.306893,.125507,6.235641],moth:[.464445,.396060,14.893911],goggles:[.083300,.127889,10.466818],dragonfly:[.080584,.588836,21.270975],yinyang:[.513938,.304736,17.328370],bumblebee:[.184279,.587188,63.534541],yarn:[.559064,.349192,55.501762],butterfly3:[.405916,.230163,13.865763],moth2:[.439166,.452968,28.670278],butterfly2:[.392955,.097579,7.003707],moth3:[.383444,.377364,25.840618],yinyang2:[.282699,.327209,10.962563]};
const st=(a,b)=>[-1,0,1,0,0,0,a,b,a,b,-2*a,-2*b];
const miss=(a,b,T)=>{const s=st(a,b),f=G.fly([1,1,1],s,T*1.0001+.01),e=G.at(f,T,[],true);return e.map((v,i)=>v-s[i])};
const N=v=>Math.sqrt(v.reduce((q,w)=>q+w*w,0));
for(const k in L){let p=[...L[k]],r=miss(...p),r0=N(r);
  for(let it=0;it<12;it++){const J=[];for(let j=0;j<3;j++){const h=1e-7*(j==2?10:1),q=[...p],w=[...p];q[j]+=h;w[j]-=h;const A=miss(...q),B=miss(...w);J.push(A.map((v,i)=>(v-B[i])/(2*h)))}
    // least squares, 12 equations and 3 unknowns
    const M=[0,1,2].map(i=>[...[0,1,2].map(j=>J[i].reduce((s,v,l)=>s+v*J[j][l],0)),-J[i].reduce((s,v,l)=>s+v*r[l],0)]);
    for(let i=0;i<3;i++){let q=i;for(let j=i+1;j<3;j++)if(Math.abs(M[j][i])>Math.abs(M[q][i]))q=j;[M[i],M[q]]=[M[q],M[i]];for(let j=0;j<3;j++)if(j!==i){const c=M[j][i]/M[i][i];for(let l=i;l<4;l++)M[j][l]-=c*M[i][l]}}
    const n=p.map((v,i)=>v+M[i][3]/M[i][i]),R=miss(...n);if(!(N(R)<N(r)))break;p=n;r=R}
  console.log(k.padEnd(11),r0.toExponential(1),'->',N(r).toExponential(1),p.map(v=>v.toPrecision(16)).join(', '))}
