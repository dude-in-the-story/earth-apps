"""Pack the Curvature Calculator into one page.
  python3 build.py        writes dev.html (has the window.__cv test hook, not committed)
  python3 build.py ship   also writes ../../hulldown.html, the live page, without the hook"""
import json, os, re, sys, time
os.chdir(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: open(p, encoding='utf-8').read()
page = rd('src/app.html')
for mark, text in (('/*OPTICS*/', rd('src/optics.js')), ('/*PLACES*/', rd('src/places.js')),
                   ('/*MAIN*/', rd('src/draw.js') + rd('src/ui.js')), ('/*UPDATE*/', rd('src/update.js'))):
    assert page.count(mark) == 1, mark
    page = page.replace(mark, text)
assert page.count('/*VERSION*/') == 1
open('dev.html', 'w', encoding='utf-8').write(page.replace('/*VERSION*/', '{v:"dev",at:0}'))
print('dev.html', len(page))
if 'ship' in sys.argv[1:]:
    live, n = re.subn(r'/\*DEV\*/.*?/\*END\*/', '', page, flags=re.S)
    assert n == 1 and 'window.__cv=' not in live
    # the page checks this file each time it opens, to see if it is an old copy. Every app keeps its own line in it
    now = int(time.time()); ver = {'v': time.strftime('cv-%Y%m%d-%H%M%S', time.gmtime(now)), 'at': now * 1000}
    live = live.replace('/*VERSION*/', json.dumps(ver))
    p = '../../versions.json'; allv = json.load(open(p)); allv['hulldown'] = ver; json.dump(allv, open(p, 'w')); print('version', ver['v'])
    open('../../hulldown.html', 'w', encoding='utf-8').write(live)
    print('hulldown.html', len(live))
