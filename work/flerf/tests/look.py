"""Look at several screens at once: python3 tests/look.py 'name|js to run, with __fl' ... Saves tests/shots/name.png. W and H set the size, CLIP=x,y,w,h crops"""
import os, sys
from browser import page, HERE
w, h = int(os.environ.get('W', 390)), int(os.environ.get('H', 844)); clip = os.environ.get('CLIP')
os.makedirs(os.path.join(HERE, 'shots'), exist_ok=True)
with page(w, h, 2 if w < 1000 else 1) as g:
    for a in sys.argv[1:]:
        n, js = a.split('|', 1); g.evaluate('(()=>{const f=__fl,S=f.S;S.live=false;' + js + '})()'); g.wait_for_timeout(int(os.environ.get('WAIT', 2600)))
        kw = {'clip': dict(zip(('x', 'y', 'width', 'height'), map(float, clip.split(','))))} if clip else {}
        g.screenshot(path=os.path.join(HERE, 'shots', n + '.png'), **kw); print(n, g.errs or 'ok')
