"""Pack Globe vs. Gleason into one page. The Earth picture is shared with ../earth-and-sky.
  python3 build.py        writes dev.html (has the window.__gv test hook, not committed)
  python3 build.py ship   also writes ../../flight-paths.html, the live page, without the hook"""
import json, os, re, sys, time
os.chdir(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: open(p, encoding='utf-8').read()
page = rd('src/app.html')
earth = re.search(r'"day": ?"(data:image/jpeg;base64,[^"]*)"', rd('../earth-and-sky/data/data.js')).group(1)
for mark, text in (('/*CATALOG*/', rd('data/catalog.b64').strip()), ('/*EARTH*/', json.dumps(earth)),
                   ('/*MAIN*/', '\n'.join(rd(f'src/{n}.js') for n in ('maps', 'routes', 'ui'))), ('/*UPDATE*/', rd('src/update.js'))):
    assert page.count(mark) == 1, mark
    page = page.replace(mark, text)
assert page.count('/*VERSION*/') == 1
open('dev.html', 'w', encoding='utf-8').write(page.replace('/*VERSION*/', '{v:"dev",at:0}'))
print('dev.html', len(page))
if 'ship' in sys.argv[1:]:
    live, n = re.subn(r'/\*DEV\*/.*?/\*END\*/', '', page, flags=re.S)
    assert n == 1 and 'window.__gv=' not in live
    # the page checks this file each time it opens, to see if it is an old copy. Every app keeps its own line in it
    now = int(time.time()); ver = {'v': time.strftime('gv-%Y%m%d-%H%M%S', time.gmtime(now)), 'at': now * 1000}
    live = live.replace('/*VERSION*/', json.dumps(ver))
    p = '../../versions.json'; allv = json.load(open(p)); allv['flightpaths'] = ver; json.dump(allv, open(p, 'w')); print('version', ver['v'])
    open('../../flight-paths.html', 'w', encoding='utf-8').write(live)
    print('flight-paths.html', len(live))
