"""Look at a screen: python3 tests/shot.py name [width height] ['js to run first, with __fl']. Saves tests/shots/name.png"""
import os, sys
from browser import page, HERE
a = sys.argv[1:]; name = a[0]; w, h = (int(a[1]), int(a[2])) if len(a) > 2 else (390, 760); js = a[3] if len(a) > 3 else ''
os.makedirs(os.path.join(HERE, 'shots'), exist_ok=True)
with page(w, h, 2 if w < 1000 else 1) as g:
    if js: g.evaluate('(()=>{' + js + '})()')
    g.wait_for_timeout(2200); g.screenshot(path=os.path.join(HERE, 'shots', name + '.png')); print(g.errs or 'ok')
