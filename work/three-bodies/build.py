"""Pack the Three Bodies into one page.
  python3 build.py        writes dev.html (has the window.__tb test hook, not committed)
  python3 build.py ship   also writes ../../threebodies.html, the live page, without the hook"""
import json, os, re, sys, time
os.chdir(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: open(p, encoding='utf-8').read()
page = rd('src/app.html')
for mark, text in (('/*GRAVITY*/', rd('src/gravity.js')), ('/*SCENES*/', rd('src/scenes.js')),
                   ('/*MAIN*/', rd('src/draw.js') + rd('src/ui.js')), ('/*UPDATE*/', rd('src/update.js'))):
    assert page.count(mark) == 1, mark
    page = page.replace(mark, text)
assert page.count('/*VERSION*/') == 1
open('dev.html', 'w', encoding='utf-8').write(page.replace('/*VERSION*/', '{v:"dev",at:0}'))
print('dev.html', len(page))
if 'preview' in sys.argv[1:]:
    # a private copy to try outside the repo: no test hook, no version check, no link back to the launcher
    p = re.sub(r'/\*DEV\*/.*?/\*END\*/|<!--BACK-->.*?<!--/BACK-->', '', page, flags=re.S).replace('/*VERSION*/', '{v:"preview",at:0}')
    os.makedirs('preview', exist_ok=True); open('preview/index.html', 'w', encoding='utf-8').write(p); print('preview/index.html', len(p))
if 'ship' in sys.argv[1:]:
    live, n = re.subn(r'/\*DEV\*/.*?/\*END\*/', '', page, flags=re.S)
    assert n == 1 and 'window.__tb=' not in live
    # the page checks this file each time it opens, to see if it is an old copy. Every app keeps its own line in it
    now = int(time.time()); ver = {'v': time.strftime('tb-%Y%m%d-%H%M%S', time.gmtime(now)), 'at': now * 1000}
    live = live.replace('/*VERSION*/', json.dumps(ver))
    p = '../../versions.json'; allv = json.load(open(p)); allv['threebodies'] = ver; json.dump(allv, open(p, 'w')); print('version', ver['v'])
    open('../../threebodies.html', 'w', encoding='utf-8').write(live)
    print('threebodies.html', len(live))
