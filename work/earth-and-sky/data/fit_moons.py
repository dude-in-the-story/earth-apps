import sys,json;sys.path.insert(0,'.')
import numpy as np
from moon_points import D,J
D.update({'Deimos':(1.2624407,[(-10045.72652,20390.30421,5765.875518),(12393.18517,19456.65045,-4234.666557),(21235.92671,-2836.157089,-9566.625681),(6801.803059,-22023.51158,-4388.273999),(-15093.66357,-17052.70674,5627.455307),(-20418.54022,6646.953871,9431.429007)]),
'Titan':(15.945448,[(-1240323.348,-89684.53829,169608.8001),(929658.5955,630925.7256,-417750.9392),(-588274.5462,-936812.9054,541477.4051),(-123751.8227,1093565.1,-551451.1884),(564752.8309,-962157.2944,439826.7148),(-1082186.813,601982.8226,-202691.7191)]),
'Titania':(8.705867,[(-397154.66,63327.18579,-169654.1747),(194082.4455,12108.09415,391470.3541),(104324.12,-80787.03736,-415233.3144),(-351157.2763,109731.7452,235203.491),(422783.1782,-83403.48263,65931.01798),(-283816.2592,16148.93189,-329820.2961)]),
'Triton':(5.876854,[(113162.7661,291412.7896,167630.5027),(32313.29925,-248757.5915,-250920.5392),(-169952.6873,146749.4115,274600.5298),(267081.8083,-9905.273887,-233329.4941),(-300669.0575,-129607.6121,136560.865),(262803.2628,238159.8692,-7628.413335)])})
PL=dict(Phobos='Mars',Deimos='Mars',Enceladus='Saturn',Tethys='Saturn',Dione='Saturn',Titan='Saturn',Iapetus='Saturn',Miranda='Uranus',Ariel='Uranus',Umbriel='Uranus',Titania='Uranus',Oberon='Uranus',Triton='Neptune')
def fit(P0,X,idx):
    X=np.array(X);Y=X[idx];d=J[idx]-J[0];_,_,v=np.linalg.svd(Y);best=None
    for sg in(1,-1):
        m=v[2]*sg;a=np.cross([0,0,1],m);a/=np.linalg.norm(a);b=np.cross(m,a);th=np.arctan2(Y@b,Y@a);n0=2*np.pi/P0
        res=np.angle(np.exp(1j*(th-n0*d-th[0]+n0*d[0])));lam=th[0]-n0*d[0]+n0*d+res;r=np.linalg.norm(Y,axis=1);A0=r.mean()
        # unknowns: dl, dn, k, h, da
        M=np.vstack([np.c_[np.ones(len(d)),d,2*np.sin(lam),-2*np.cos(lam),0*d],np.c_[0*d,0*d,-np.cos(lam),-np.sin(lam),1+0*d]]);y=np.r_[res,r/A0-1]
        s=np.linalg.lstsq(M,y,rcond=None)[0];dp=abs(s[1]/n0)
        if best is None or dp<best[0]:best=(dp,dict(a=A0*(1+s[4]),n=n0+s[1],l0=th[0]-n0*d[0]+s[0],k=s[2],h=s[3],A=a,B=b))
    return best
def at(f,t):
    l=f['l0']+f['n']*t;th=l+2*(f['k']*np.sin(l)-f['h']*np.cos(l));r=f['a']*(1-f['k']*np.cos(l)-f['h']*np.sin(l));return r*(f['A']*np.cos(th)+f['B']*np.sin(th))
ang=lambda p,q:np.degrees(np.arccos(np.clip(p@q/np.linalg.norm(p)/np.linalg.norm(q),-1,1)))
O=[]
for k,(P,X) in D.items():
    dp,f=fit(P,X,list(range(6)));lo=[]
    for i in range(1,5):
        _,g=fit(P,X,[j for j in range(6) if j!=i]);lo.append(ang(at(g,J[i]-J[0]),np.array(X[i])))
    print(f"{k:10s} a {f['a']:9.0f} P {2*np.pi/f['n']:.7f} dP {dp:.0e} e {np.hypot(f['k'],f['h']):.4f} fit miss {max(ang(at(f,j-J[0]),np.array(x)) for j,x in zip(J,X)):.2f} deg, held out {max(lo):.2f} deg")
    if k=='Phobos': # its oval turns too fast for one shape to last a year, so keep it round
        X2=np.array(X);l=np.array([np.arctan2(x@f['B'],x@f['A']) for x in X2]);e=np.unwrap(np.angle(np.exp(1j*(l-f['l0']-f['n']*(J-J[0])))));c=np.polyfit(J-J[0],e,1);f.update(k=0.,h=0.,a=9376.,n=f['n']+c[0],l0=f['l0']+c[1]);print('Phobos, round: miss',max(ang(at(f,j-J[0]),x) for j,x in zip(J,X2)))
    O.append([k,PL[k],round(f['a']),*[float(f'{f[q]:.9g}') for q in('n','l0','k','h')],*[round(float(x),6) for x in f['A']],*[round(float(x),6) for x in f['B']]])
open('../src/moons.js','w').write("""// Moons of Mars, Saturn, Uranus and Neptune. Orbits fitted to NASA/JPL Horizons positions from December 27, 2026 to December 27, 2027.
// name, planet, size of orbit in km, turn per day, start angle, two numbers for how oval it is, then two directions in the orbit's plane (J2000 ecliptic)
const MOONS="""+json.dumps(O,separators=(',',':')).replace('],[','],\n[')+";\n")
