"""Quick check: the math first, then the main controls. python3 build.py && python3 tests/check.py"""
import math
from browser import page
bad = []
def ok(what, cond, got=''):
    print('ok  ' if cond else 'FAIL', what, got)
    if not cond: bad.append(what)
R = 6371.0
def vec(lat, lon):
    la, lo = math.radians(lat), math.radians(lon)
    return [math.cos(la) * math.cos(lo), math.cos(la) * math.sin(lo), math.sin(la)]
def globe(a, b):
    """Great circle distance, the haversine way. Shares no code with the page"""
    p1, p2, dl = math.radians(a[0]), math.radians(b[0]), math.radians(b[1] - a[1])
    h = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(h))
def gleason_xy(v):
    """A point on the Gleason map: distance from the North Pole is true, longitude is the angle"""
    th = math.acos(max(-1, min(1, v[2]))); lon = math.atan2(v[1], v[0])
    return R * th * math.cos(lon), R * th * math.sin(lon)
def gleason(a, b, n=40000):
    """Walk the great circle in tiny steps and add up the steps as they land on the Gleason map"""
    u, w = vec(*a), vec(*b); om = math.acos(max(-1, min(1, sum(x * y for x, y in zip(u, w)))))
    tot, prev = 0.0, None
    for i in range(n + 1):
        t = i / n; s1, s2 = math.sin((1 - t) * om) / math.sin(om), math.sin(t * om) / math.sin(om)
        q = gleason_xy([s1 * x + s2 * y for x, y in zip(u, w)])
        if prev: tot += math.hypot(q[0] - prev[0], q[1] - prev[1])
        prev = q
    return tot
PAIRS = [('LAX~IST', (33.94, -118.41), (40.98, 28.82)), ('JNB~SYD', (-26.13, 28.24), (-33.95, 151.18)), ('SCL~SYD', (-33.39, -70.79), (-33.95, 151.18)), ('ICN~JFK', (37.46, 126.44), (40.64, -73.78))]
with page() as g:
    ev = g.evaluate; g.wait_for_timeout(1500)
    tap = lambda q: (g.click(q), g.wait_for_timeout(300)); h1 = lambda: g.inner_text('#subj span'); now = lambda: g.get_attribute('#scrub', 'aria-valuetext')
    for key, *_ in PAIRS:
        a, b, gl, gs, fl = ev(f"(()=>{{const r=__gv.routeFromKey('{key}');return[[r.a[1],r.a[2]],[r.b[1],r.b[2]],r.globe,r.gleason,r.flat]}})()")
        x, y = gleason_xy(vec(*a)), gleason_xy(vec(*b))
        ok(f'{key}: globe distance matches haversine, km', abs(gl - globe(a, b)) < .5, (round(gl, 1), round(globe(a, b), 1)))
        ok(f'{key}: Gleason length matches a step-by-step walk, km', abs(gs - gleason(a, b)) < gs * 2e-4, (round(gs, 1), round(gleason(a, b), 1)))
        ok(f'{key}: straight line on the map matches', abs(fl - math.hypot(x[0] - y[0], x[1] - y[1])) < .5, round(fl, 1))
    r = ev("(()=>{const r=__gv.routeFromKey('@10_20~@70_20');return[r.globe,r.gleason]})()"); ok('Straight north is true on the Gleason map', abs(r[0] - r[1]) < .01, r)
    ok('East-west stretch at 45 S is 3.33', abs(ev('__gv.stretchAt(-45)') - 3 * math.pi / 4 / math.sin(math.pi / 4)) < 1e-9)
    r = ev("(()=>{const r=__gv.routeFromKey('@0_0~@0_180');return[r.globe,r.gleason]})()"); ok('Half the equator: the map path goes over the pole', abs(r[0] - math.pi * R) < 1 and r[1] > 0, r)
    ok('Opens on Los Angeles to Istanbul', 'Los Angeles → Istanbul' in h1() and not g.errs, (h1(), g.errs))
    txt = lambda: g.inner_text('#tiles') + g.inner_text('#marks')
    clean = lambda t: not any(w in t for w in ('NaN', 'undefined', 'Infinity', 'null'))
    col = lambda q: ev(f"getComputedStyle(document.querySelector('{q}')).color")
    ok('Nothing written over the maps', not g.locator('#say').count())
    ok('Globe and Gleason numbers match the yellow path, straight matches the teal line', [col(f'.tile:nth-child({i}) b') for i in (1, 3, 4)] == ['rgb(255, 198, 92)'] * 2 + ['rgb(95, 224, 230)'], [col(f'.tile:nth-child({i}) b') for i in (1, 3, 4)])
    r = ev("(()=>{const r=__gv.routes[0],p=r.line.map(([t,l])=>[t*Math.sin(l),t*Math.cos(l)]);let s=0;for(let i=1;i<p.length;i++)s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return[s*__gv.R,r.flat]})()"); ok('The drawn straight line is as long as its number', abs(r[0] - r[1]) < .01, r)
    ok('Tiles and words read right', clean(txt()), txt().replace('\n', ' '))
    for k in ('routes', 'why', 'nums', 'more', 'divert'):
        ev(f'__gv.open("{k}")'); g.wait_for_timeout(450); t = g.inner_text('#sheet'); ok('Sheet reads right: ' + k, clean(t) and len(t) > 30, len(t)); tap('#sheet .done')
    tap('#subj'); tap('#goadd'); g.fill('#fa-in', 'JNB'); g.wait_for_timeout(200); g.fill('#fb-in', 'Sydney'); g.wait_for_timeout(200)
    if g.is_enabled('#addgo'): tap('#addgo')
    else: g.locator('#fb-list button').first.click(); g.wait_for_timeout(200); tap('#addgo')
    ok('Add a route by typing', 'Johannesburg' in h1() and len(ev('__gv.routes')) == 2, h1())
    ok('A southern route stretches a lot', ev('__gv.routes[1].gleason/__gv.routes[1].globe') > 2, ev('__gv.routes[1].gleason/__gv.routes[1].globe'))
    tap('#subj'); tap('#godiv'); g.locator('#sheet [data-x="0"]').click(); g.wait_for_timeout(400); ok('Add a real diversion', 'CI008' in h1() and ev('__gv.routes[2].b[0]') == 'Anchorage', h1())
    ok('Diversion tiles read right', clean(txt()) and 'Planned' in g.inner_text('#tiles'), g.inner_text('#tiles').replace('\n', ' '))
    tap('#play'); g.wait_for_timeout(900); t = ev('__gv.S.t'); ok('Play starts the morph', ev('__gv.S.mode') == 'morph' and 0 < t < 1, t); tap('#play')
    ok('Morph words read right', clean(txt() + now()) and '%' in now(), now())
    b = g.locator('#scrub').bounding_box(); g.mouse.click(b['x'] + b['width'] - 2, b['y'] + 18); g.wait_for_timeout(300); ok('Slider to the end is the Gleason map', ev('__gv.S.t') == 1 and now().startswith('100%'), now())
    tap('#mseg [data-m=maps]'); ok('Back to two maps', ev('__gv.S.mode') == 'maps' and g.is_visible('#pG'))
    tap('#more'); g.locator('[data-sw=mi]').click(); g.wait_for_timeout(200); tap('#sheet .done'); ok('Miles', ' mi' in g.inner_text('#tiles'), g.inner_text('#tiles').replace('\n', ' '))
    tap('[data-full=G]'); ok('Globe can fill the screen', not g.is_visible('#pF')); tap('[data-full=G]'); ok('And go back', g.is_visible('#pF'))
    ev('__gv.removeRoute(2)'); ok('Remove a route', len(ev('__gv.routes')) == 2)
    url = g.url; g.wait_for_timeout(400); h = ev('location.hash'); ok('The address holds the routes', 'LAX~IST' in h and 'JNB' in h, h)
    g.evaluate('localStorage.clear()'); g.goto('about:blank'); g.goto(url.split('#')[0] + h); g.wait_for_timeout(1800)
    ok('A link opens the same routes', len(ev('__gv.routes')) == 2 and 'Johannesburg' in h1() and ' mi' in g.inner_text('#tiles'), (h1(), g.inner_text('#tiles').replace('\n', ' ')))
    ok('No errors on the page', not g.errs, g.errs)
for w, h in ((390, 844), (844, 390), (1280, 800)):
    with page(w, h) as g:
        g.wait_for_timeout(1500); s = g.evaluate('[document.documentElement.scrollWidth,innerWidth,[...document.querySelectorAll(".tile")].some(t=>t.scrollWidth>t.clientWidth+1)]')
        ok(f'{w}x{h}: fits, tiles not cut off', s[0] <= s[1] and not s[2] and not g.errs, (s, g.errs))
print('\n' + ('All good' if not bad else f'{len(bad)} failed: ' + '; '.join(bad)))
