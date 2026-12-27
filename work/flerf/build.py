"""Pack Flerf into one page. The pictures, star list and astronomy library are shared with ../earth-and-sky.
  python3 build.py        writes dev.html (has the window.__fl test hook, not committed)
  python3 build.py ship   also writes ../../flerf.html, the live page, without the hook"""
import json, os, re, sys, time
os.chdir(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: open(p, encoding='utf-8').read()
ES = '../earth-and-sky/'
page = rd('src/app.html')
core = rd('src/core.js'); assert core.count('/*FLAT*/') == 1
code = '\n'.join([core.replace('/*FLAT*/', '')] + [rd(f'src/{n}.js') for n in ('flat', 'model', 'sky', 'words', 'stars', 'explain', 'update', 'eclipses', 'ui')])
data = rd(ES + 'data/data.js'); data, n = re.subn(r'"cloud": ?"[^"]*", ?', '', data); assert n == 1  # clouds aren't used here
for mark, text in (('/*DATA*/', data), ('/*LINES*/', rd('data/lines.js')),
                   ('/*ASTRO*/', rd(ES + 'vendor/astronomy.browser.min.js').replace('</script', '<\\/script')), ('/*MAIN*/', code)):
    assert page.count(mark) == 1, mark
    page = page.replace(mark, text)
assert page.count('/*VERSION*/') == 1
open('dev.html', 'w', encoding='utf-8').write(page.replace('/*VERSION*/', '{v:"dev",at:0}'))
print('dev.html', len(page))
if 'ship' in sys.argv[1:]:
    live, n = re.subn(r'/\*DEV\*/.*?/\*END\*/', '', page, flags=re.S)
    assert n == 1 and 'window.__fl=' not in live
    # the page checks this file each time it opens, to see if it is an old copy. Every app keeps its own line in it
    now = int(time.time()); ver = {'v': time.strftime('fl-%Y%m%d-%H%M%S', time.gmtime(now)), 'at': now * 1000}
    live = live.replace('/*VERSION*/', json.dumps(ver))
    p = '../../versions.json'; allv = json.load(open(p)); allv['flerf'] = ver; json.dump(allv, open(p, 'w')); print('version', ver['v'])
    open('../../flerf.html', 'w', encoding='utf-8').write(live)
    print('flerf.html', len(live))
