"""Pack src/, vendor/ and data/ into one page.
  python3 build.py        writes dev.html (has the window.__es test hook, not committed)
  python3 build.py ship   also writes ../../earthandsky.html, the live page, without the hook"""
import json, os, re, sys, time
os.chdir(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: open(p, encoding='utf-8').read()
page = rd('src/app.html')
for mark, text in (('/*DATA*/', rd('data/data.js')),
                   ('/*ASTRO*/', rd('vendor/astronomy.browser.min.js').replace('</script', '<\\/script')),
                   ('/*MAIN*/', rd('src/main.js')),
                   ('/*STARS*/', rd('src/stars.js')),
                   ('/*FLIGHTS*/', rd('src/flights.js')),
                   ('/*ORBIT*/', rd('src/orbit.js')),
                   ('/*MISSIONS*/', rd('src/missions.js')),
                   ('/*SHIPS*/', rd('src/ships.js')),
                   ('/*MOONS*/', rd('src/moons.js')),
                   ('/*WORLDS*/', rd('src/worlds.js')),
                   ('/*UPDATE*/', rd('src/update.js'))):
    assert page.count(mark) == 1, mark
    page = page.replace(mark, text)
assert page.count('/*VERSION*/') == 1
open('dev.html', 'w', encoding='utf-8').write(page.replace('/*VERSION*/', '{v:"dev",at:0}'))
print('dev.html', len(page))
if 'ship' in sys.argv[1:]:
    live, n = re.subn(r'/\*DEV\*/.*?/\*END\*/', '', page, flags=re.S)
    assert n == 1 and 'window.__es=' not in live
    # the page checks this file each time it opens, to see if it is an old copy
    now = int(time.time()); ver = {'v': time.strftime('es-%Y%m%d-%H%M%S', time.gmtime(now)), 'at': now * 1000}
    live = live.replace('/*VERSION*/', json.dumps(ver))
    p = '../../versions.json'; allv = json.load(open(p)); allv['earthandsky'] = ver; json.dump(allv, open(p, 'w'))  # every app keeps its own line; print('version', ver['v'])
    open('../../earthandsky.html', 'w', encoding='utf-8').write(live)
    print('earthandsky.html', len(live))
