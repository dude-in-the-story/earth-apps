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
r = suite('missions.js')
ok('Flight paths vs NASA positions held back, under 1 million km', max(h[2] for h in r['held']) < 1e6, r['held'])
ok('Flybys at the real distance and time', all(abs(f[2]) < .02 and (abs(f[3]) < 3600 or f[:2] == ['cassini', 'Jupiter']) for f in r['fly']), max(r['fly'], key=lambda f: abs(f[2])))
ok('Flight paths have no jumps', r['jump'] < .02, (r['jump'], r['jumpAt']))
ok('Voyager 1 about 173 AU away, Dec 2026', abs(r['v1'] - 173) < 1, r['v1']); ok('Parker 6.9 million km from the Sun', abs(r['parker'] / 6.87e6 - 1) < .01, r['parker'])
ok('Apollo 11 never closer than its Moon orbit', r['apollo'] > 1840, r['apollo']); ok('Artemis II about 413,000 km out', abs(r['artemis'] - 413100) < 1500, r['artemis'])
r = suite('worlds.js')
ok('Moons vs NASA positions, under 2 deg', max(r['moons'].values()) < 2, r['moons'])
# Mars: 88 days past its September 30, 2026 spring equinox, about 42 degrees around the Sun, so asin(sin 25.2 * sin 42) = 16.5
ok('Where the Sun is overhead: Mars 16.5N, Saturn 9S, Uranus 74N', abs(r['sub']['Mars'] - 16.5) < 1.5 and abs(r['sub']['Saturn'] + 9) < 3 and abs(r['sub']['Uranus'] - 74) < 4, r['sub'])
ok('One day on each world is 24 local hours', max(r['day'].values()) < .1, r['day'])
ok('Phobos rises in the west, Deimos in the east', r['rise'][0] > 180 and r['rise'][1] < 180, r['rise'])
ok('Earth overhead from the middle of the Moon', r['earth'] < 11, r['earth'])
r = suite('history.js')
# NASA's catalog for 1901 to 2000 (eclipse.gsfc.nasa.gov/SEcat5/SE1901-2000.html and LEcat5/LE1901-2000.html):
# 228 solar (78 partial, 150 annular, total or both) and 229 lunar (83 penumbral, 65 partial, 81 total).
# March 3, 1988 covered 0.04% of the Moon. NASA's catalog rounds it to penumbral, our library to partial, so it is counted apart
ok('20th century solar eclipses, by kind', r['solar'] == {'partial': 78, 'central': 150}, r['solar']); ok('20th century lunar eclipses, by kind', r['lunar'] == {'penumbral': 82, 'partial': 65, 'total': 81, 'tossup': 1}, r['lunar'])
ok('Six famous total eclipses, within 3 minutes', all(v[0] == 'total' and abs(v[1]) <= 3 for v in r['known'].values()), r['known'])
with page() as g:
    def tap(q): g.click(q); g.wait_for_timeout(350)
    sub = lambda b: (tap('#subj'), tap(f'#blist [data-b={b}]'))
    st = lambda: g.evaluate("[__es.S.sub,__es.S.mode,__es.S.ev&&__es.S.ev.k,__es.S.place.n]")
    sub('moon'); tap('#modeseg [data-m=year]'); tap('#play'); tap('#play'); ok('Moon, Month', st()[:2] == ['moon', 'year'], st())
    tap('#when'); tap('#sWhen .done')
    for i in range(3): tap('#why'); tap(f'#tours [data-i="{i}"]')
    home, away = st()[3], []  # the guided views above can move you, so remember where the eclipses start from
    for k in ('solar', 'lunar', 'sel'):
        sub('ecl'); tap(f'#eseg [data-k={k}]'); g.wait_for_timeout(1500); g.locator('#elist button').nth(1).click(); g.wait_for_timeout(700)
        ok('Eclipse: ' + k, st()[1:3] == ['ecl', k], st()); away.append(st()[3]); tap('#why'); tap('#sWhy .done')
    sub('ecl'); tap('#eseg [data-k=solar]'); tap('#pseg [data-p="1"]'); g.wait_for_timeout(2500); L = g.locator('#elist button'); top = L.first.inner_text()
    g.locator('#decs [data-d="1990"]').click(); g.wait_for_timeout(2500); yrs = [int(x.split('\n')[0].split(', ')[1]) for x in L.all_inner_texts()]; ok('Past eclipses: newest first, one decade at a time', '2026' in top and len(yrs) > 20 and yrs == sorted(yrs, reverse=True) and yrs[0] == 1999 and yrs[-1] == 1990, (top[:20], len(yrs)))
    g.fill('#yIn', '1999'); g.wait_for_timeout(1200); t = L.all_inner_texts(); ok('Go to a year', len(t) == 2 and 'August 11, 1999' in t[1], t); g.fill('#yIn', '1500'); ok('Out of range says so', g.is_visible('#yMsg'), '')
    g.evaluate("(()=>{const i=document.querySelector('#yCal');i.value='1991-07-04';i.dispatchEvent(new Event('change'))})()"); g.wait_for_timeout(1500); c = [x for x in L.all_inner_texts() if 'Closest' in x]; ok('Go to a date', len(c) == 1 and 'July 12, 1991' in c[0], c)  # home is Sydney by now, a day ahead of Los Angeles
    g.locator('#elist button', has_text='July 12, 1991').click(); g.wait_for_timeout(700); ok('Watch the 1991 total eclipse', '1991' in g.inner_text('#dock'), g.inner_text('#dock')[:60])
    tap('#modeseg [data-m=day]'); sub('sun'); ok('Leaving an eclipse goes home', st() == ['sun', 'day', None, home] and any(a != home for a in away), (home, away, st()))
    tap('#cbtn'); tap('#lens [data-l=wide]'); tap('#lens [data-l=fish]'); tap('[data-f=up]'); tap('[data-f="90"]'); tap('#lens [data-l=nat]'); tap('#cbtn')
    sub('planets'); tap('#pick'); tap('#klist [data-all="0"]'); a0 = g.evaluate('__es.S.pls.length'); tap('#klist [data-all="1"]'); a7 = g.evaluate('__es.S.pls.length'); tap('#klist [data-tg=Venus]'); a6 = g.evaluate('__es.S.pls.length'); tap('#klist [data-only=Jupiter]'); ok('Planet checklist: none, all, one off, only one', [a0, a7, a6, g.evaluate('__es.S.pls')] == [0, 7, 6, ['Jupiter']], [a0, a7, a6]); tap('#sPick .done'); tap('#viewseg [data-v="0"]'); tap('#modeseg [data-m=year]'); tap('#why'); tap('#tours [data-i="0"]'); ok('Planets', st()[:2] == ['planets', 'year'], st())
    sub('stars'); tap('#modeseg [data-m=day]'); tap('#pick'); tap('#modeseg [data-m=year]'); tap('#place'); tap('#klist [data-i="2"]'); tap('#why'); tap('#tours [data-i="1"]'); ok('Stars', st()[:2] == ['stars', 'day'], st())
    tap('#cbtn'); tap('#finds [data-t=Polaris]'); sub('sun'); ok('Finder and back to the Sun', st()[0] == 'sun', st())
    for k in ('Moon', 'Mars', 'Saturn', 'Uranus'):
        tap('#subj'); tap('#blist [data-b=wld]'); g.locator(f'#wlist [data-w={k}]').click(); g.wait_for_timeout(500); tap('#why'); tap('#sWhy .done'); tap('#play'); g.wait_for_timeout(300); tap('#play'); tap('#cbtn'); tap('#dirs [data-f="90"]'); tap('#finds [data-t=Sun]')
        ok('Stand on ' + k, g.evaluate('__es.S.w&&__es.S.w.n') == k, k)
    f0 = g.evaluate("(()=>{__es.wScrub(.25);return __es.lstOf(__es.S.w,__es.S.t)})()"); ok('Slider sets the local time', abs(f0 - 6) < .1, f0)
    tap('#place'); tap('#wlist [data-w=Home]'); ok('Back to Earth', g.evaluate('__es.S.w') is None, '')
    tap('#place'); g.fill('#q', 'mars'); tap('#plist [data-w=Mars]'); ok('Search finds Mars', g.evaluate('__es.S.w.n') == 'Mars', ''); tap('#nexts'); ok('Yellow button goes home', g.evaluate('__es.S.w') is None, '')
    ms = lambda: g.evaluate("[__es.S.ms&&__es.S.ms.m.id,__es.S.mu]")
    for k in ('voyager1', 'apollo11', 'parker', 'iss'):
        tap('#subj'); tap('#blist [data-b=mis]'); g.locator(f'#mlist [data-m={k}]').click(); g.wait_for_timeout(400); ok('Board ' + k, ms() == [k, 0], ms())
        tap('#cbtn'); [tap(f'#mdirs [data-k={d}]') for d in ('ahead', 'back', 'sun', 'earth', 'auto')]; tap('#cbtn'); tap('#speed'); tap('#play'); tap('#play'); tap('#why'); tap('#sWhy .done')
    bad = g.evaluate('''()=>{const e=__es,B=[],d=(a,b)=>a.reduce((t,x,i)=>t+x*b[i],0),n=a=>Math.hypot(...a);for(const m of e.MIS){try{const y=e.shipyard();e.board(m.id,.4);const r=e.ride(),k=e.shipFor(m,r.t);e.SHIP[k](y);const A=e.attitude(r),V=y.V;if(!(V.length>3000)||!V.every(isFinite)||!(y.r>1))B.push(m.id+' model');if(A.some((a,i)=>Math.abs(n(a)-1)>1e-6||Math.abs(d(a,A[(i+1)%3]))>1e-6))B.push(m.id+' attitude')}catch(x){B.push(m.id+' '+x.message)}}
      e.board('voyager1',.6);let r=e.ride(),E=r.c.find(x=>x.b==='Earth').q;if(d(e.attitude(r)[2],E)/n(E)<.9999)B.push('Voyager dish not at Earth');e.board('parker',.5);r=e.ride();E=r.c.find(x=>x.b==='Sun').q;if(d(e.attitude(r)[2],E)/n(E)<.9999)B.push('Parker shield not at Sun');return B}''')
    ok('Every mission has a ship that points the right way', not bad, bad); tap('#shipb'); c0 = g.evaluate('__es.S.chase'); tap('#shipb'); ok('Ship button hides and shows it', [c0, g.evaluate('__es.S.chase')] == [False, True], c0)
    tap('#place'); g.locator('#mlist [data-m=voyager2]').click(); tap('#viewseg [data-v="1"]'); tap('#viewseg [data-v="0"]'); bt = lambda: g.inner_text('#nexts')
    seq = [bt()]; tap('#nexts'); g.wait_for_timeout(300); seq += [bt()]; tap('#nexts'); g.wait_for_timeout(300); seq += [bt()]; mid = ms()[1]; tap('#play'); g.wait_for_timeout(300); ok('Start, Pause, Start, then start over', seq == ['Start', 'Pause', 'Start'] and mid > 0 and ms()[1] == 0, (seq, mid, ms()))
    tap('#when'); g.locator('#klist button').nth(1).click(); g.wait_for_timeout(8000)
    ok('One tap flies to Jupiter and stops', abs(ms()[1] - g.evaluate("__es.S.ms.u(__es.S.ms.F[1].t)")) < 1e-6 and not g.evaluate('__es.S.playing'), ms())
    tap('#when'); g.locator('#klist button').last.click(); g.wait_for_timeout(8000); ok('Go to Today', ms()[1] == 1 and bt() == 'Start over', (ms(), bt()))
    sub('sun'); ok('Leaving the ship', ms()[0] is None and st()[0] == 'sun', st())
    tap('#more'); tap('[data-sw=noTilt]'); tap('[data-sw=geo]'); tap('#sMore .done'); tap('#whatif'); tap('#place'); tap('#sPlace .done')
    g.set_viewport_size({'width': 360, 'height': 640}); g.wait_for_timeout(300)
    x = g.evaluate("['#back','#subj','#more'].map(q=>{const r=document.querySelector(q).getBoundingClientRect();return[r.left,r.right]})")
    ok('Top row fits a 360 px phone', x[0][1] <= x[1][0] and x[1][1] <= x[2][0], x)
    ok('No page errors', not g.errs, g.errs)
print('\nALL GOOD' if not bad else f'\n{len(bad)} FAILED: {bad}'); raise SystemExit(bool(bad))
