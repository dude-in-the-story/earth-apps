"""Quick check: the math against the astronomy library, then every main control. python3 build.py && python3 tests/check.py"""
import json, os
from browser import page, HERE
def suite(name):
    with page(500, 700) as g:
        r = json.loads(g.evaluate(open(os.path.join(HERE, name)).read())); assert not g.errs, g.errs; return r
bad = []
def ok(what, cond, got):
    print('ok  ' if cond else 'FAIL', what, got)
    if not cond: bad.append(what)
s = suite('sun.js')
ok('LA, Dec 21, Sun at its highest near 32.5 deg, due south', abs(s['LAnoon'] - 32.5) < .1 and abs(s['az'] - 180) < 1, (s['LAnoon'], s['az']))
ok('McMurdo Dec 21, Sun up all day', s['mcm'][0] == 24, s['mcm'][0]); ok('North Pole Dec 21, Sun down all day', s['np'][0] == 0, s['np'][0])
ok('Sun height vs library, deg', s['maxAltErrDeg'] < .01, s['maxAltErrDeg']); ok('Sunrise and sunset vs library, sec', s['maxRiseSetErrSec'] < 15, s['maxRiseSetErrSec'])
ok('Polaris within 1 deg of 34 deg up from LA', abs(s['polaris'][0] - 34) < 1, s['polaris'][0]); ok('Earth fixed leaves the sky alone', s['geoSame'], s['geoSame'])
m = suite('moon.js')
ok('Moon height vs library, deg', m['altErr'] < .01, m['altErr']); ok('Moonrise and moonset vs library, sec', m['riseErrSec'] < 20, m['riseErrSec'])
ok('Moon lit fraction vs library', m['litErr'] < .005, m['litErr']); ok('75N Sep 29 2026, Moon up all day', '"list":[],"start":true' in m['midnightMoon'], m['midnightMoon'])
e = suite('eclipses.js')
ok('Solar eclipse coverage vs library', e['obscErr'] < .02, e['obscErr'])
ok('Next solar eclipses', e['solar'][1].startswith('2027-08-02') and 'total' in e['solar'][1], e['solar'][:3])
ok('Selenelion from LA, Jun 2029', any(x.startswith('2029-06-26 Los Angeles') for x in e['sel']), e['sel'][3])
t = suite('stars.js')
ok('Proxima parallax near 0.77, aberration near 20.5 arcsec', abs(t['proxima'][0] - .77) < .03 and abs(t['proxima'][1] - 20.6) < .4, t['proxima'])
ok('Planet heights vs library, deg', t['planetErr'] < .01, t['planetErr'])
ok('Mars backs up Jan 10 to about Apr 1, 2027', t['mars'][0][0] == '2027-01-10' and t['mars'][0][1][:7] == '2027-04', t['mars'])
with page() as g:
    def tap(q): g.click(q); g.wait_for_timeout(350)
    sub = lambda b: (tap('#subj'), tap(f'#blist [data-b={b}]'))
    st = lambda: g.evaluate("[__es.S.sub,__es.S.mode,__es.S.ev&&__es.S.ev.k,__es.S.place.n]")
    sub('moon'); tap('#modeseg [data-m=year]'); tap('#play'); tap('#play'); ok('Moon, Month', st()[:2] == ['moon', 'year'], st())
    tap('#when'); tap('#sWhen .done')
    for i in range(3): tap('#why'); tap(f'#tours [data-i="{i}"]')
    for k in ('solar', 'lunar', 'sel'):
        sub('ecl'); tap(f'#eseg [data-k={k}]'); g.wait_for_timeout(1500); g.locator('#elist button').nth(1).click(); g.wait_for_timeout(700)
        ok('Eclipse: ' + k, st()[1:3] == ['ecl', k], st()); tap('#why'); tap('#sWhy .done')
    tap('#modeseg [data-m=day]'); sub('sun'); ok('Leaving an eclipse goes home', st() == ['sun', 'day', None, 'Los Angeles'], st())
    tap('#cbtn'); tap('#lens [data-l=wide]'); tap('#lens [data-l=fish]'); tap('[data-f=up]'); tap('[data-f="90"]'); tap('#lens [data-l=nat]'); tap('#cbtn')
    sub('planets'); tap('#pick'); tap('#klist [data-n=Jupiter]'); tap('#viewseg [data-v="0"]'); tap('#modeseg [data-m=year]'); tap('#why'); tap('#tours [data-i="0"]'); ok('Planets', st()[:2] == ['planets', 'year'], st())
    sub('stars'); tap('#modeseg [data-m=day]'); tap('#pick'); tap('#modeseg [data-m=year]'); tap('#place'); tap('#klist [data-i="2"]'); tap('#why'); tap('#tours [data-i="1"]'); ok('Stars', st()[:2] == ['stars', 'day'], st())
    tap('#cbtn'); tap('#finds [data-t=Polaris]'); sub('sun'); ok('Finder and back to the Sun', st()[0] == 'sun', st())
    tap('#more'); tap('[data-sw=noTilt]'); tap('[data-sw=geo]'); tap('#sMore .done'); tap('#whatif'); tap('#place'); tap('#sPlace .done')
    g.set_viewport_size({'width': 360, 'height': 640}); g.wait_for_timeout(300)
    x = g.evaluate("['#back','#subj','#more'].map(q=>{const r=document.querySelector(q).getBoundingClientRect();return[r.left,r.right]})")
    ok('Top row fits a 360 px phone', x[0][1] <= x[1][0] and x[1][1] <= x[2][0], x)
    ok('No page errors', not g.errs, g.errs)
print('\nALL GOOD' if not bad else f'\n{len(bad)} FAILED: {bad}'); raise SystemExit(bool(bad))
