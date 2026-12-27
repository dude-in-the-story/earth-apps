/* ---------- gravity ----------
   Newton's law and nothing else. Units: the Sun's mass, the Earth-Sun distance, and G = 1, so one unit of time is a year / 2 pi.
   Each step writes the motion as a power series of 20 terms, good to about 16 digits, then starts a new series where that one ends.
   State is x0 y0 x1 y1 ... vx0 vy0 ... for n bodies. */
const P=20,YEAR=2*Math.PI;
function fly(m,s0,T,max=60000){
  const n=m.length,D=4*n,W=D*(P+1),pairs=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push([i,j]);
  let buf=new Float64Array(W*256),ts=[0],k=0,t=0,s=Float64Array.from(s0),near=Infinity;const lost=new Float64Array(D);
  const dx=new Float64Array(P+1),dy=new Float64Array(P+1),X=pairs.map(()=>[new Float64Array(P+1),new Float64Array(P+1),new Float64Array(P+1),new Float64Array(P+1)]);
  while(t<T&&k<max){
    if((k+1)*W>buf.length){const b=new Float64Array(buf.length*2);b.set(buf);buf=b}
    const c=buf.subarray(k*W,(k+1)*W);c.fill(0);for(let d=0;d<D;d++)c[d*(P+1)]=s[d];// c[d*(P+1)+q] is term q of coordinate d
    for(let q=0;q<P;q++){
      for(let d=0;d<2*n;d++)c[d*(P+1)+q+1]=c[(d+2*n)*(P+1)+q]/(q+1);
      for(let e=0;e<pairs.length;e++){const[i,j]=pairs[e],[ex,ey,r2,u]=X[e];
        ex[q]=c[2*j*(P+1)+q]-c[2*i*(P+1)+q];ey[q]=c[(2*j+1)*(P+1)+q]-c[(2*i+1)*(P+1)+q];
        let a=0;for(let l=0;l<=q;l++)a+=ex[l]*ex[q-l]+ey[l]*ey[q-l];r2[q]=a;
        if(q===0){u[0]=Math.pow(a,-1.5);if(a<near)near=a}else{let b=0;for(let l=0;l<q;l++)b+=(-1.5*(q-l)-l)*r2[q-l]*u[l];u[q]=b/(q*r2[0])}
        let ax=0,ay=0;for(let l=0;l<=q;l++){ax+=ex[l]*u[q-l];ay+=ey[l]*u[q-l]}
        const vi=(2*n+2*i)*(P+1)+q+1,vj=(2*n+2*j)*(P+1)+q+1;c[vi]+=m[j]*ax;c[vi+P+1]+=m[j]*ay;c[vj]-=m[i]*ax;c[vj+P+1]-=m[i]*ay}
      for(let d=2*n;d<D;d++)c[d*(P+1)+q+1]/=q+1}
    // step size from how fast the last two terms shrink (Jorba and Zou, 2005)
    let a=0,b=0,z=0;for(let d=0;d<D;d++){z=Math.max(z,Math.abs(c[d*(P+1)]));a=Math.max(a,Math.abs(c[d*(P+1)+P-1]));b=Math.max(b,Math.abs(c[d*(P+1)+P]))}z=Math.max(1,z);
    let h=Math.min(Math.pow(z/a,1/(P-1)),Math.pow(z/b,1/P))/Math.E**2*Math.exp(-.7/(P-1));if(!(h>1e-13))break;
    for(let d=0;d<D;d++){let v=0;for(let q=P;q>0;q--)v=(v+c[d*(P+1)+q])*h;const y=v-lost[d],w=s[d]+y;lost[d]=(w-s[d])-y;s[d]=w}// carry the rounding forward
    t+=h;k++;ts.push(t)}
  return{n,m,D,W,buf:buf.slice(0,k*W),ts:Float64Array.from(ts),k,T:Math.min(T,t),near:Math.sqrt(near)}}
// which step holds time t
function stepAt(f,t){let a=0,b=f.k-1;while(a<b){const c=(a+b+1)>>1;f.ts[c]<=t?a=c:b=c-1}return a}
function evalStep(f,i,h,out,all){const o=i*f.W,D=all?f.D:2*f.n;for(let d=0;d<D;d++){const p=o+d*(P+1);let v=f.buf[p+P];for(let q=P-1;q>=0;q--)v=v*h+f.buf[p+q];out[d]=v}return out}
function at(f,t,out=[],all=false){t=Math.max(0,Math.min(f.T,t));const i=stepAt(f,t);return evalStep(f,i,t-f.ts[i],out,all)}
function energy(m,s){const n=m.length;let e=0;for(let i=0;i<n;i++){e+=m[i]*(s[2*n+2*i]**2+s[2*n+2*i+1]**2)/2;for(let j=i+1;j<n;j++)e-=m[i]*m[j]/Math.hypot(s[2*i]-s[2*j],s[2*i+1]-s[2*j+1])}return e}
/* The plain way to do it: work out the pull, hop ahead by a fixed amount of time, repeat (leapfrog, the usual textbook method).
   Used to show why the size of the hop matters. Everything else in the app uses fly */
function hops(m,s0,T,dt){const n=m.length,v=2*n,s=Float64Array.from(s0),a=new Float64Array(v),N=Math.ceil(T/dt-1e-9),skip=Math.max(1,Math.ceil(N/14000)),C=v+1,rows=new Float32Array((Math.floor(N/skip)+2)*C);let near=Infinity,q=0;
  const pull=()=>{a.fill(0);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const x=s[2*j]-s[2*i],y=s[2*j+1]-s[2*i+1],r=x*x+y*y,u=1/(r*Math.sqrt(r));if(r<near)near=r;a[2*i]+=m[j]*x*u;a[2*i+1]+=m[j]*y*u;a[2*j]-=m[i]*x*u;a[2*j+1]-=m[i]*y*u}};pull();
  for(let k=0;k<=N;k++){if(k%skip===0||k===N){rows[q*C]=k*dt;for(let d=0;d<v;d++)rows[q*C+1+d]=s[d];q++}if(k===N)break;for(let d=0;d<v;d++){s[v+d]+=a[d]*dt/2;s[d]+=s[v+d]*dt}pull();for(let d=0;d<v;d++)s[v+d]+=a[d]*dt/2}
  return{rows:rows.subarray(0,q*C),end:Array.from(s),near:Math.sqrt(near)}}
