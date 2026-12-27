"""Quick check: the math first, then the main controls. python3 build.py && python3 tests/check.py"""
import json, math, os
from browser import page, HERE
bad = []
def ok(what, cond, got=''):
    print('ok  ' if cond else 'FAIL', what, got)
    if not cond: bad.append(what)
RE = 6371000.0
def ray(h, s, R):
    """Hidden height the slow way: shoot a line at the horizon and see where it crosses the target's upright. Shares no code with the page"""
    a = math.asin(R / (R + h)); t = s / R                     # angle at the eye between straight down and the horizon
    if t <= math.pi / 2 - a: return 0.0
    dx, dy = math.sin(a), -math.cos(a); ux, uy = math.sin(t), math.cos(t)
    r = (-(R + h) * dx) / (dx * uy - dy * ux) * -1            # solve eye + q*d = r*u
    return r - R
def bend(h, s, k, n=20000):
    """Walk a ray over the real Earth from the eye, just grazing the water, turning it down by k/R per metre. Returns its height at distance s"""
    def walk(a, far):
        x, y, low = 0.0, RE + h, 1e9; dl = s * 1.02 / n
        while math.atan2(x, y) < far:
            a -= k / RE * dl / 2; x += math.cos(a) * dl; y += math.sin(a) * dl; a -= k / RE * dl / 2; low = min(low, math.hypot(x, y) - RE)
        return low, math.hypot(x, y) - RE
    lo, hi = -.1, 0.0
    for _ in range(40):
        m = (lo + hi) / 2
        if walk(m, s / RE)[0] < 0: lo = m
        else: hi = m
    return walk(hi, s / RE)[1]
with page() as g:
    ev = g.evaluate; tap = lambda q: (g.click(q), g.wait_for_timeout(250)); h1 = lambda: g.inner_text('#say h1').replace('\u00a0', ' '); p1 = lambda: g.inner_text('#say p').replace('\u00a0', ' ')
    worst = 0
    for h in (.5, 1.83, 30, 300, 10000):
        for s in (3e3, 2e4, 53e3, 1.2e5, 4e5):
            for k in (0, .17, .4): worst = max(worst, abs(ev(f'__cv.hiddenAt({h},{s},__cv.bigR({k}))') - ray(h, s, RE / (1 - k))))
    ok('Hidden height matches a second method, worst miss in metres', worst < .01, worst)
    d = ev('__cv.horizonOf(6*__cv.FT,__cv.bigR(.17))') / 1852; ok("Horizon at 6 ft matches the navigators' rule 1.17 x sqrt(feet), nautical miles", abs(d - 1.17 * 6 ** .5) < .02, (d, 1.17 * 6 ** .5))
    ok('With no air, 6 ft gives about 3.0 miles', abs(ev('__cv.horizonOf(6*__cv.FT,__cv.bigR(0))/__cv.MI') - 3.0) < .02)
    d = ev("(()=>{const p=__cv.ALL.find(p=>p.id==='can');return __cv.arc(p.spots[0].la,p.spots[0].lo,p.b[0].la,p.b[0].lo)/1000})()"); ok('Marseille to Canigou, against the 252.4 km from the Paris Observatory', abs(d - 252.4) < .6, d)
    m = []
    for h, s, k in ((1.83, 53e3, .17), (1.83, 53e3, .4), (150, 252e3, .17)): m.append((round(bend(h, s, k, 3000), 1), round(ev(f'__cv.rayZ({h},-__cv.dipOf({h},__cv.bigR({k})),{s},__cv.bigR({k}))'), 1), round(ev(f'__cv.hiddenAt({h},{s},__cv.bigR({k}))'), 1)))
    ok('Drawn light path matches a ray walked over the real Earth, metres', all(abs(a - b) < max(1.5, a * .01) and abs(b - c) < .1 for a, b, c in m), m)
    ok('Normal bend is what the standard atmosphere gives, 6.5 C cooler per km', abs(ev('__cv.warmBy(.17,1000)') + 6.5) < .3, ev('__cv.warmBy(.17,1000)'))
    a = (1.000277 - ev('__cv.indexAt(.17,100)')) / 100 * RE; ok('Index drop times Earth radius gives the bend back', abs(a - .17) < 1e-6, a)
    ok('Flat math: a line of sight to eye level is level', abs(ev('__cv.angleTo(100,50000,100,1e14)')) < 1e-9)
    ok('Going under and rising to see it agree', ev("(()=>{const f=__cv,R=f.bigR(.17),D=f.goneAt(2,300,R);return Math.abs(f.eyeFor(D,300,R)-2)<1e-3&&Math.abs(f.hiddenAt(2,D,R)-300)<.01})()"))
    st = lambda: ev('({...__cv.S})')
    ok('Opens on Chicago from Indiana Dunes', '67% of Willis Tower' in h1() and '33.1 mi' in g.inner_text('#tiles'), (h1(), p1()))
    for id in ev('__cv.ALL.map(p=>p.id)'):
        tap('#subj'); tap(f'#sheet [data-id={id}]'); g.wait_for_timeout(200); t = h1() + ' | ' + p1(); s = ev('(()=>{const o=__cv.solve();return[o.hid,o.vis,o.H]})()')
        ok('Look at: ' + id, abs(s[0] + s[1] - s[2]) < 1e-6 and not any(w in t for w in ('NaN', 'undefined', 'Infinity')), t)
        for k in ('#why', '#more'):
            tap(k); tap('#nums'); t = g.inner_text('#sheet'); ok('  numbers read right', not any(w in t for w in ('NaN', 'undefined', 'Infinity')), len(t)); tap('#sheet .done')
    tap('#subj'); tap('#sheet [data-id=chi]'); tap('.tile[data-m=d]'); g.locator('#sheet [data-i="4"]').click(); g.wait_for_timeout(1100); ok('Grand Mere on a normal day: roof hidden, antennas show', 'roof' in h1(), (h1(), p1()))
    tap('#more'); tap('#goair'); g.wait_for_timeout(900); a = ev('[...__cv.side.at]'); tap('#air [data-k="0.4"]'); g.wait_for_timeout(200); b = ev('[...__cv.side.at]'); ok('More bending leaves the building and Earth where they are', math.hypot(a[0] - b[0], a[1] - b[1]) < .01, (a, b))
    t = h1(); tap('#how [data-b="0"]'); g.wait_for_timeout(900); b = ev('[...__cv.side.at]'); ok('Flatten Earth: same answer, same distance, Earth rises', h1() == t and abs(a[0] - b[0]) < 1.5 and b[1] < a[1] - 3, (a, b)); tap('#how [data-b="1"]'); tap('#sheet .done'); ok('Strong bending brings some back', '%' in h1(), h1()); tap('#more'); tap('#goair'); tap('#air [data-k="0.17"]'); tap('#sheet .done')
    tap('.tile[data-m=t]'); g.locator('#sheet [data-i="4"]').click(); g.wait_for_timeout(300); ok('Pick another building, same spot', st()['t'] == 4 and st()['spot'] == 4, h1())
    tap('.tile[data-m=d]'); g.fill('#sheet input', '20'); tap('#sheet .done'); ok('Type a distance', abs(st()['D'] - 20 * 1609.344) < 1 and st()['spot'] is None, st()['D'])
    tap('.tile[data-m=h]'); b = g.locator('#scrub').bounding_box(); g.mouse.click(b['x'] + b['width'] * .6, b['y'] + 18); ok('Slider moves your eyes', st()['h'] > 30, st()['h'])
    a = st()['h']; tap('#play'); g.wait_for_timeout(500); tap('#play'); ok('Play moves it', st()['h'] != a, (a, st()['h']))
    tap('#cseg [data-c="1"]'); g.wait_for_timeout(900); ok('Flat shows everything, and is labeled', h1().startswith('All of') and g.is_visible('#whatif'), h1()); tap('#whatif'); g.wait_for_timeout(900); ok('Back to the real Earth', st()['flat'] == 0)
    tap('#mag'); g.wait_for_timeout(900); ok('No zoom reads 1x', g.inner_text('#mag') == '1×', g.inner_text('#mag')); tap('#mag'); tap('#sseg [data-r="1"]'); g.wait_for_timeout(900); tap('#sseg [data-r="0"]')
    b = g.locator('#cS').bounding_box(); a = st()['D']; g.mouse.move(b['x'] + 250, b['y'] + 200); g.mouse.down(); g.mouse.move(b['x'] + 300, b['y'] + 200, steps=4); g.mouse.up(); ok('Drag the side view to move it farther', st()['D'] > a, (a, st()['D']))
    for k in ('0', '1'): tap(f'[data-full="{k}"]'); tap(f'[data-full="{k}"]')
    g.wait_for_timeout(400); u = ev('location.hash'); w = st(); g.goto('about:blank'); g.goto('file://' + os.path.join(os.path.dirname(HERE), 'dev.html') + u); g.wait_for_timeout(700); s = st(); ok('A shared link brings it back', s['what'] == w['what'] and s['t'] == w['t'] and abs(s['D'] - w['D']) < 1 and abs(s['h'] - w['h']) < .01, u)
    g.goto('about:blank'); g.goto('file://' + os.path.join(os.path.dirname(HERE), 'dev.html') + '#what=nope&D=-4&h=abc'); g.wait_for_timeout(500); ok('A broken link still opens', '%' in h1(), h1())
    for wd in (390, 360, 320):
        g.set_viewport_size({'width': wd, 'height': 640}); g.wait_for_timeout(300); x = ev("['#mag','#cseg','#pK .br'].map(q=>{const r=document.querySelector(q).getBoundingClientRect();return[Math.round(r.left),Math.round(r.right)]})"); ok(f'Bottom row fits a {wd} px phone', x[0][1] <= x[1][0] and x[1][1] <= x[2][0], x)
    g.set_viewport_size({'width': 390, 'height': 844}); tap('#subj'); tap('#sheet [data-id=chi]'); tap('.tile[data-m=k]'); g.wait_for_timeout(900); b = g.locator('#scrub').bounding_box(); a = ev('__cv.solve().hid')
    g.mouse.click(b['x'] + b['width'] * .603, b['y'] + 18); g.wait_for_timeout(200); s = st(); ok('Light bend: the slider bends the light, and catches on Strong', s['k'] == .4 and ev('__cv.solve().hid') < a, (s['k'], a, ev('__cv.solve().hid')))
    ok('Light bend: index and temperature note', all(w in g.inner_text('#airnote') for w in ('1.0002770', '1.0002751', '1.7°F warmer')), g.inner_text('#airnote'))
    ok('Light bend: named stops under the slider', g.inner_text('#marks').split() == ['None', 'Normal', 'Strong'], g.inner_text('#marks')); tap('#play'); g.wait_for_timeout(400); tap('#play'); ok('Light bend: play sweeps up from none', 0 < st()['k'] < .2, st()['k'])
    tap('.tile[data-m=k]'); ok('Light bend: tap again for the details', g.is_visible('#how')); tap('#sheet .done'); tap('.tile[data-m=d]'); g.wait_for_timeout(900); ok('Leaving it restores the side view', ev('__cv.A.air') == 0)
    for wd, hh in ((390, 6), (360, 6), (320, 6), (390, 35000), (360, 35000)):
        ev('h=>{__cv.S.h=h*__cv.FT;__cv.S.mode="h";__cv.sync()}', hh); g.set_viewport_size({'width': wd, 'height': 740}); g.wait_for_timeout(200); x = ev("[...document.querySelectorAll('.tile')].map(t=>{const r=document.createRange();r.selectNodeContents(t.firstChild);const l=t.lastChild;return[t.getBoundingClientRect().right,r.getBoundingClientRect().right,l.scrollWidth>l.clientWidth&&/eyes|bend/.test(l.textContent)]})"); ok(f'Four numbers fit a {wd} px phone at {hh} ft, labels too', all(b <= a + .5 and not c for a, b, c in x) and x[-1][0] <= wd, x)
    g.set_viewport_size({'width': 390, 'height': 844}); ev('(()=>{__cv.S.h=10668;__cv.poke()})()'); g.wait_for_timeout(200); x = ev('[__cv.view.hits.find(h=>h.i===__cv.S.t).top,document.querySelector("#cK").clientHeight]'); ok('From an airliner the building stays in view', 0 < x[0] < x[1], x)
    ok('No page errors', not g.errs, g.errs)
print('\nALL GOOD' if not bad else f'\n{len(bad)} FAILED: {bad}'); raise SystemExit(bool(bad))
