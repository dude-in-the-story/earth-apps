"""Check the opening scene against a 40-digit solver. python3 tests/truth.py  (about a minute). Prints x y for each star"""
import re, subprocess, json
C = r'''
#include <quadmath.h>
#include <stdio.h>
#include <stdlib.h>
#define P 34
typedef __float128 R;
int main(int c,char**v){R m[3],s[12];for(int i=0;i<3;i++)m[i]=strtoflt128(v[1+i],0);for(int i=0;i<12;i++)s[i]=strtoflt128(v[4+i],0);s[4]+=strtoflt128(v[16],0);
int n=c-17;R T[64];for(int i=0;i<n;i++)T[i]=strtoflt128(v[17+i],0);R t=0;int o=0;long steps=0;
while(o<n){static R q[12][P+1];for(int d=0;d<12;d++)q[d][0]=s[d];static R ex[3][P+1],ey[3][P+1],r[3][P+1],u[3][P+1];int I[3]={0,0,1},J[3]={1,2,2};
for(int k=0;k<P;k++){for(int d=0;d<6;d++)q[d][k+1]=q[d+6][k]/(k+1);for(int d=6;d<12;d++)q[d][k+1]=0;
for(int e=0;e<3;e++){int i=I[e],j=J[e];ex[e][k]=q[2*j][k]-q[2*i][k];ey[e][k]=q[2*j+1][k]-q[2*i+1][k];R a=0;for(int l=0;l<=k;l++)a+=ex[e][l]*ex[e][k-l]+ey[e][l]*ey[e][k-l];r[e][k]=a;
if(!k)u[e][0]=1/(a*sqrtq(a));else{R b=0;for(int l=0;l<k;l++)b+=((R)-1.5*(k-l)-l)*r[e][k-l]*u[e][l];u[e][k]=b/(k*r[e][0]);}
R x=0,y=0;for(int l=0;l<=k;l++){x+=ex[e][l]*u[e][k-l];y+=ey[e][l]*u[e][k-l];}
q[6+2*i][k+1]+=m[j]*x;q[7+2*i][k+1]+=m[j]*y;q[6+2*j][k+1]-=m[i]*x;q[7+2*j][k+1]-=m[i]*y;}
for(int d=6;d<12;d++)q[d][k+1]/=k+1;}
R b=0;for(int d=0;d<12;d++)b=fmaxq(b,fabsq(q[d][P]));R h=powq(1/b,(R)1/P)/8;int hit=0;if(t+h>=T[o]){h=T[o]-t;hit=1;}
for(int d=0;d<12;d++){R w=0;for(int k=P;k>=0;k--)w=w*h+q[d][k];s[d]=w;}t+=h;steps++;
if(hit){printf("%g",(double)T[o]);for(int d=0;d<6;d++)printf(" %.7f",(double)s[d]);printf("\n");o++;}}}
'''
open('/tmp/truth.c', 'w').write(C)
subprocess.check_call(['gcc', '-O3', '-march=native', '/tmp/truth.c', '-o', '/tmp/truth', '-lquadmath'])
src = open(__file__.rsplit('/', 2)[0] + '/src/scenes.js' if '/' in __file__ else '../src/scenes.js').read()
for sid in ('three', 'pyth'):
    m, s = [json.loads(re.sub(r'(?<![\d])\.', '0.', a)) for a in re.search(r"id:'%s'.*?m:(\[.*?\]),s:(\[.*?\])" % sid, src).groups()]
    for name, d in (('first', '0'), ('1 mile', repr(1609.344 / 1.495978707e11))):
        out = subprocess.check_output(['/tmp/truth', *map(str, m), *map(str, s), d, '20', '40', '50', '55', '59', '70']).decode()
        print(sid, name); print(out, end='')
