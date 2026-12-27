"""Look at several screens at once: python3 tests/look.py 'name|js to run, with __gv' ... Saves tests/shots/name.png. W and H set the size"""
import os, sys
from browser import page, HERE
w, h = int(os.environ.get('W', 390)), int(os.environ.get('H', 844))
os.makedirs(os.path.join(HERE, 'shots'), exist_ok=True)
with page(w, h, 2 if w < 1000 else 1) as g:
    g.wait_for_timeout(1500)
    for a in sys.argv[1:]:
        n, js = a.split('|', 1); g.evaluate('(()=>{const f=__gv,S=f.S;' + js + '})()'); g.wait_for_timeout(int(os.environ.get('WAIT', 1800)))
        g.screenshot(path=os.path.join(HERE, 'shots', n + '.png')); print(n, g.errs or 'ok')
