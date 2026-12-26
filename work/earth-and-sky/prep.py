"""Pack data/raw into data/data.js: star list and compressed pictures. Only needed when the raw data changes.
Needs opencv-python. Run from anywhere: python3 prep.py"""
import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
import json,cv2,base64
P='data/raw/'
d=cv2.imread(P+'earth_atmos_4096.jpg'); d=cv2.resize(d,(2048,1024),interpolation=cv2.INTER_AREA)
l=cv2.resize(cv2.imread(P+'earth_lights_2048.png',0),(1024,512),interpolation=cv2.INTER_AREA)
s=cv2.imread(P+'earth_specular_2048.jpg',0)
def b(im,q):
    j=cv2.imencode('.jpg',im,[cv2.IMWRITE_JPEG_QUALITY,q,cv2.IMWRITE_JPEG_PROGRESSIVE,1])[1]; print(len(j)); return 'data:image/jpeg;base64,'+base64.b64encode(j).decode()
c=cv2.imread(P+'earth_clouds_1024.png',cv2.IMREAD_UNCHANGED);c=c[...,3] if c.ndim==3 and c.shape[2]==4 else (c if c.ndim==2 else c[...,0])
tex={'cloud':b(c,58),'day':b(d,78),'night':b(l,62),'sea':b(s,40),'moon':b(cv2.resize(cv2.imread(P+'moon_1024.jpg'),(1024,512),interpolation=cv2.INTER_AREA),72)}
names=json.load(open('data/raw/starnames.json')); out=[];lab={}
for f in json.load(open('data/raw/stars.6.json'))['features']:
    m=f['properties']['mag']
    if m>5.6: continue
    ra,de=f['geometry']['coordinates']
    try: bv=float(f['properties']['bv'])
    except: bv=0.6
    out.append([round(ra%360,2),round(de,2),round(m,1),round(bv,1)])
    n=names.get(str(f['id']),{}).get('name','')
    if n and (m<0.7 or n=='Polaris'): lab[len(out)-1]=n
print(len(out),lab)
flat=[x for r in out for x in r]
open('data/data.js','w').write('const STAR_DATA='+json.dumps(flat,separators=(',',':'))+';const STAR_NAMES='+json.dumps(lab,ensure_ascii=False)+';const TEX='+json.dumps(tex)+';')
