// Find starts where three stars stay together for years, never touch, and end with one thrown out for good,
// and where moving the last star 100 feet to 100 miles changes which one. gcc -O3 -march=native -ffast-math find.c -lm; ./a.out seed seconds
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <time.h>
#define P 20
static const int I[3]={0,0,1},J[3]={1,2,2};
static double q[12][P+1],ex[3][P+1],ey[3][P+1],r2[3][P+1],u[3][P+1];
static double step(const double*m,double*s,double hmax,double*near){for(int d=0;d<12;d++)q[d][0]=s[d];
 for(int k=0;k<P;k++){for(int d=0;d<6;d++)q[d][k+1]=q[d+6][k]/(k+1);for(int d=6;d<12;d++)q[d][k+1]=0;
  for(int e=0;e<3;e++){int i=I[e],j=J[e];ex[e][k]=q[2*j][k]-q[2*i][k];ey[e][k]=q[2*j+1][k]-q[2*i+1][k];double a=0;for(int l=0;l<=k;l++)a+=ex[e][l]*ex[e][k-l]+ey[e][l]*ey[e][k-l];r2[e][k]=a;
   if(!k){u[e][0]=1/(a*sqrt(a));if(a<*near)*near=a;}else{double b=0;for(int l=0;l<k;l++)b+=(-1.5*(k-l)-l)*r2[e][k-l]*u[e][l];u[e][k]=b/(k*r2[e][0]);}
   double x=0,y=0;for(int l=0;l<=k;l++){x+=ex[e][l]*u[e][k-l];y+=ey[e][l]*u[e][k-l];}
   q[6+2*i][k+1]+=m[j]*x;q[7+2*i][k+1]+=m[j]*y;q[6+2*j][k+1]-=m[i]*x;q[7+2*j][k+1]-=m[i]*y;}
  for(int d=6;d<12;d++)q[d][k+1]/=k+1;}
 double a=0,b=0;for(int d=0;d<12;d++){a=fmax(a,fabs(q[d][P-1]));b=fmax(b,fabs(q[d][P]));}double h=fmin(pow(1/a,1./(P-1)),pow(1/b,1./P))/7.389*.9638;if(h>hmax)h=hmax;
 for(int d=0;d<12;d++){double w=0;for(int k=P;k>=0;k--)w=w*h+q[d][k];s[d]=w;}return h;}
static int out(const double*m,const double*s,double r0){double D[3];for(int e=0;e<3;e++)D[e]=hypot(s[2*I[e]]-s[2*J[e]],s[2*I[e]+1]-s[2*J[e]+1]);int e=D[0]<D[1]?(D[0]<D[2]?0:2):(D[1]<D[2]?1:2),a=I[e],b=J[e],k=3-a-b;double M=m[a]+m[b],v[4];for(int c=0;c<4;c++){int o=(c>1?6:0)+(c&1);v[c]=s[o+2*k]-(s[o+2*a]*m[a]+s[o+2*b]*m[b])/M;}double R=hypot(v[0],v[1]);
 return R>2.6*r0&&v[0]*v[2]+v[1]*v[3]>0&&(v[2]*v[2]+v[3]*v[3])/2>1.02*(M+m[k])/R?k:-1;}
static double rn(){return drand48();}
int main(int c,char**v){srand48(atol(v[1]));time_t end=time(0)+atoi(v[2]);const double mi=1609.344/1.495978707e11;
 while(time(0)<end){double m[3],s0[12],s[12];for(int i=0;i<3;i++)m[i]=round((.6+rn()*.9)*20)/20;double M=m[0]+m[1]+m[2];int ok=0;
  while(!ok){for(int i=0;i<3;i++){double r=.4+.8*sqrt(rn()),a=rn()*6.2832;s0[2*i]=r*cos(a);s0[2*i+1]=r*sin(a);}ok=1;for(int e=0;e<3;e++)if(hypot(s0[2*I[e]]-s0[2*J[e]],s0[2*I[e]+1]-s0[2*J[e]+1])<.7)ok=0;}
  for(int i=0;i<3;i++){double r=.75*rn(),a=rn()*6.2832;s0[6+2*i]=r*cos(a);s0[7+2*i]=r*sin(a);}for(int o=0;o<4;o++){int b=(o>1?6:0)+(o&1);double g=0;for(int i=0;i<3;i++)g+=m[i]*s0[b+2*i]/M;for(int i=0;i<3;i++)s0[b+2*i]=round((s0[b+2*i]-g)*1e4)/1e4;}
  double r0=0;for(int i=0;i<3;i++){s[0]=0;r0=fmax(r0,hypot(s0[2*i],s0[2*i+1]));}
  int k[6],bw=0;double T[6];double nudges[6]={0,mi,mi/5.28,mi*10,mi*100,mi/52.8};int bad=0;for(int w=0;w<6&&!bad;w++){if(bw)break;for(int d=0;d<12;d++)s[d]=s0[d];s[4]+=nudges[w];double t=0,near=9;k[w]=-1;long n=0;while(t<78){t+=step(m,s,1,&near);if(near<.006*.006||++n>12000){bad=1;break;}for(int i=0;i<3;i++)if(w==0&&t<20&&hypot(s[2*i],s[2*i+1])>2.3){bad=1;break;}if(bad)break;k[w]=out(m,s,r0);if(k[w]>=0)break;}T[w]=t;if(w==0&&(k[w]<0||t<26))bad=1;if(w&&bad){bad=0;k[w]=-1;continue;}if(w&&k[w]>=0&&k[w]!=k[0])bw=w;}if(!bad&&!bw)bad=1;
  if(bad)continue;double te=fmin(78,ceil(fmax(T[0],T[bw])+3)),a[12],b[12],f[12],n1=9;for(int d=0;d<12;d++)a[d]=b[d]=f[d]=s0[d];b[4]+=2e-15;f[4]+=nudges[bw];double ts=-1;double ta=0,tb=0,tf=0,z=9;
  for(double g=.1;g<=te+1e-9;g+=.1){while(ta<g-1e-12)ta+=step(m,a,g-ta,&z);while(tb<g-1e-12)tb+=step(m,b,g-tb,&z);while(tf<g-1e-12)tf+=step(m,f,g-tf,&z);if(ts<0)for(int i=0;i<3;i++)if(hypot(a[2*i]-f[2*i],a[2*i+1]-f[2*i+1])>.1)ts=g;}
  n1=0;for(int i=0;i<3;i++)n1=fmax(n1,hypot(a[2*i]-b[2*i],a[2*i+1]-b[2*i+1]));if(n1>.05||ts<0||ts>.85*te)continue;
  printf("{\"mi\":%g,\"T\":%g,\"ts\":%.2f,\"k\":[%d,%d],\"t\":[%.1f,%.1f],\"noise\":%.0e,\"near\":%.3f,\"m\":[%g,%g,%g],\"s\":[",nudges[bw]/mi,te,ts/te,k[0],k[bw],T[0],T[bw],n1,sqrt(z),m[0],m[1],m[2]);for(int d=0;d<12;d++)printf("%g%s",s0[d],d<11?",":"]}\n");fflush(stdout);}}
