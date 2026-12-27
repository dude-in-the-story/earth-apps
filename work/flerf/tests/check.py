"""Quick check: the math first, then every main control. python3 build.py && python3 tests/check.py"""
import json, os
from browser import page, HERE
bad = []
def ok(what, cond, got=''):
    print('ok  ' if cond else 'FAIL', what, got)
    if not cond: bad.append(what)
with page(500, 700) as g:
    r = json.loads(g.evaluate(open(os.path.join(HERE, 'math.js')).read())); ok('No errors in the math', not g.errs, g.errs)
ok('All fixes on, Sun height vs library, deg', r['sun'] < .01, r['sun']); ok('Moon height vs library, deg', r['moon'] < .01, r['moon']); ok('Mars height vs library, deg', r['mars'] < .01, r['mars'])
ok('Sunrise and sunset vs library, sec', r['rise'] < 15, r['rise'])
ok('Sun over the Tropic of Cancer at the Eratosthenes height, miles', abs(r['height'][0] - r['height'][1]) < 3 and abs(r['height'][1] - 3938) < 1, r['height']); ok('That height gives a 7.2 deg shadow', abs(r['shadow'] - 7.2) < 1e-6, r['shadow'])
ok('Polaris straight from LA, two ways, due north', abs(r['polaris'][0] - r['polaris'][1]) < 1e-6 and r['polaris'][2] % 360 < 1e-6, r['polaris'])
ok('Bare model: the Sun never gets near the horizon', r['lowest'][0] > 8, r['lowest']); ok('Bare model: no sunset', r['never'], '')
ok('Bent light only fixes height, the mirror only fixes direction', r['split'] == [True, True], r['split'])
ok('Round beam gets some places wrong', .02 < r['beam'] < .4, r['beam']); ok('McMurdo in December: shaped beam lights it, round beam leaves it dark part of the day', r['mcmLit'] and r['mcmDark'] > 0, r['mcmDark'])
ok('Flat shadow is on the line through both lamps', r['line'] < 1e-9, r['line']); ok('Real and flat shadows differ', r['missMi'] > 100, r['missMi'])
ok('Sydney to Santiago, about 7,050 real miles and 15,961 flat ones', abs(r['dist'][0] - 7050) < 25 and abs(r['dist'][1] - 15961) < 25, r['dist']); ok('Sight lines miss', r['sight'][0] > 4 and r['sight'][1] > 200, r['sight'])
ok('Light arrives from where you see the Sun, within the step of the drawn curve, deg', r['arrive'] < 3, r['arrive'])
with page() as g:
    def tap(q): g.click(q); g.wait_for_timeout(300)
    sub = lambda b: (tap('#subj'), tap(f'#blist [data-b={b}]'))
    st = lambda: g.evaluate("[__fl.S.sub,__fl.S.mode,__fl.S.ev&&__fl.S.ev.k,__fl.S.place.n]"); fx = lambda: g.evaluate("__fl.FX.map(f=>+__fl.S.fx[f.k]).join('')"); pill = lambda: g.inner_text('#fixb')
    tap('#fixb'); tap('#fx [data-fx=bend]'); ok('One fix off', fx() == '0111111' and '6 of 7' in pill(), (fx(), pill())); tap('#fxall'); ok('All back on', fx() == '1111111' and '7 fixes on' in pill(), pill()); tap('#fxall'); ok('All off', fx() == '0000000' and 'No fixes' in pill(), pill()); tap('#fxall'); tap('#fixb')
    for k, n in (('sun', 5), ('moon', 3), ('stars', 4), ('planets', 2)):
        for i in range(n):
            sub(k); tap('#why'); g.locator('#tours button').nth(i).click(); g.wait_for_timeout(500); ok(f'Guided view: {k} {i}', st()[0] == k and g.evaluate('__fl.S.playing'), (st(), fx()))
            tap('#play'); tap('#why'); h = g.inner_text('#sWhy'); ok('  has an explanation', len(h) > 200 and 'undefined' not in h and 'NaN' not in h, h.split('\n')[0]); tap('#sWhy .done')
    sub('sun'); tap('#modeseg [data-m=day]')
    for k in ('solar', 'lunar', 'sel'):
        sub('ecl'); tap(f'#eseg [data-k={k}]'); g.wait_for_timeout(1500); g.locator('#elist button').nth(1).click(); g.wait_for_timeout(700); ok('Eclipse: ' + k, st()[1:3] == ['ecl', k], st()); tap('#why'); h = g.inner_text('#sWhy'); ok('  has an explanation', 'undefined' not in h and 'NaN' not in h, h.split('\n')[0]); tap('#sWhy .done')
    tap('#why'); g.locator('#tours button').nth(1).click(); g.wait_for_timeout(700); ok('Lunar eclipse with no shadow object', fx() == '1111101' and 'Nothing is covering' in g.inner_text('#l1'), g.inner_text('#l1'))
    sub('led'); t = g.inner_text('#llist'); ok('Ledger', all(w in t for w in ('Bent light', 'Star wobble', '15,961', 'Nothing fixes these')) and 'NaN' not in t, len(t)); g.locator('#llist [data-fx=shade]').click(); ok('Fix from the ledger', fx() == '1111111', fx()); tap('#sLed .done')
    sub('moon'); tap('#modeseg [data-m=year]'); tap('#cbtn'); tap('#lens [data-l=wide]'); tap('#lens [data-l=fish]'); tap('[data-f=up]'); tap('[data-f="90"]'); tap('#lens [data-l=nat]'); tap('#finds [data-t=Polaris]'); sub('sun'); tap('#modeseg [data-m=day]')
    tap('#place'); g.fill('#q', 'sydney'); g.locator('#plist button').first.click(); ok('Pick a place', st()[3] == 'Sydney', st()); tap('#viewseg [data-v="1"]'); g.wait_for_timeout(1500); b = g.locator('#oS').bounding_box(); g.mouse.click(b['x'] + b['width'] / 2 + 6, b['y'] + b['height'] / 2 + 8); g.wait_for_timeout(500); la = g.evaluate('__fl.S.place.lat'); ok('Tap the middle of the map to go north', la > 60, la)
    tap('#when'); g.locator('#short button').nth(1).click(); g.wait_for_timeout(300); tap('#more'); tap('[data-sw=sight]'); tap('[data-sw=lines]'); tap('#sMore .done'); ok('Sight lines say how far they miss', 'miss it by' in g.inner_text('#l2'), g.inner_text('#l2')); tap('#more'); tap('[data-sw=sight]'); tap('#sMore .done'); tap('[data-full="1"]'); tap('[data-full="1"]')
    tap('#fixb'); tap('#fx [data-fx=mirror]'); g.wait_for_timeout(900); u = g.evaluate('location.hash'); w = st(); g.goto('about:blank'); g.goto('file://' + os.path.join(os.path.dirname(HERE), 'dev.html') + u); g.wait_for_timeout(900); ok('A shared link brings it all back', st()[0] == w[0] and fx() == '1011111', (u, fx()))
    for wd in (390, 360):
        g.set_viewport_size({'width': wd, 'height': 640}); g.evaluate("__fl.subject('planets')"); g.wait_for_timeout(400); x = g.evaluate("['#compass','#fixb','#pick','#pK .br:last-child'].map(q=>{const r=document.querySelector(q).getBoundingClientRect();return[Math.round(r.left),Math.round(r.right)]})"); ok(f'Bottom row fits a {wd} px phone', all(x[i][1] <= x[i + 1][0] for i in range(3)), x)
    ok('No page errors', not g.errs, g.errs)
print('\nALL GOOD' if not bad else f'\n{len(bad)} FAILED: {bad}'); raise SystemExit(bool(bad))
