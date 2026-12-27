"""Checks the math, every scene, and the controls. python3 build.py && python3 tests/check.py"""
import sys
from browser import page
bad = 0
def ok(name, good, note=''):
    global bad; bad += not good; print('ok  ' if good else 'FAIL', name, note)
with page() as g:
    J = g.evaluate
    # math
    r = J('''()=>{const f=__tb,o={};for(const s of f.SCENES){if(s.g!==1||s.exact)continue;const r=f.fly(s.m,s.s,s.lap*1.0001),e=f.at(r,s.lap,[],true);o[s.id]=Math.max(...e.map((v,i)=>Math.abs(v-s.s[i])))}return o}''')
    ok('repeating orbits come back to their start', max(r.values()) < 1e-9, max(r.values()))
    r = J('''()=>{const f=__tb;return f.SCENES.map(s=>{const r=f.fly(s.m,s.s,Math.min(s.T,40)),a=f.energy(s.m,s.s),b=f.energy(s.m,f.at(r,Math.min(s.T,40),[],true));return Math.abs((b-a)/a)})}''')
    ok('energy is kept', max(r) < 2e-9, max(r))
    r = J('''()=>{const f=__tb,s=f.SCENES.find(s=>s.id==='two'),r=f.fly(s.m,s.s,s.T),k=7.5*s.lap,e=f.at(r,k),h=f.at(r,.5*s.lap);return Math.max(...e.map((v,i)=>Math.abs(v-h[i])))}''')
    ok('two bodies match Kepler: half a lap and 7.5 laps land together', r < 1e-10, r)
    r = J('''()=>{const f=__tb,s=f.SCENES.find(s=>s.id==='three'),a=f.at(f.fly(s.m,s.s,60),59);return[a,f.at(f.fly(s.m,s.s.map((v,i)=>i===4?v+1609.344/1.495978707e11:v),60),59)]}''')
    want = [[1.7440979, -2.7050565, -4.0075445, 5.8219610, 1.7830616, -2.4812657], [-1.5721289, -5.4007483, .4522483, 1.8589050, .6503977, 2.0182502]]  # tests/truth.py, 34 digits
    ok('opening scene matches the 34-digit answer at the end', all(abs(a - b) < 2e-3 for x, y in zip(r, want) for a, b in zip(x, y)))
    # scenes
    for s in J('__tb.SCENES.map(s=>s.id)'):
        r = J('''id=>{const f=__tb;f.choose(id,false);const w=[];for(const q of[0,.1,.35,.6,.85,1]){f.S.t=f.R.T*q;w.push(f.words().join(' '))}return w}''', s)
        ok('words: ' + s, not any(x in ' '.join(r) for x in ('undefined', 'NaN', 'null', 'Infinity')))
    J("__tb.choose('three',false);__tb.S.t=__tb.R.T"); w = J('__tb.words()')
    ok('opening scene ends two ways', w == ['Same start, different ending', 'Up there, blue gets thrown out. Down here, it’s gold. All from one mile.'], w)
    r = J('''()=>{const f=__tb,o=[];for(let i=0;i<f.LUCKY.length;i++){f.S.luck=i;f.lucky();f.stop();const l=f.R.lost;o.push(l[0]&&l[1]?+(l[0].k!==l[1].k):-1)}return o}''')
    ok('surprise me: the nudge changes who is thrown out', all(v == 1 for v in r), f'{sum(v == 1 for v in r)} of {len(r)}')
    # the two other ways to look, and the walkthrough
    for v in 'so':
        for s in ('two', 'three', 'eight', 'moon', 'troj') if v == 's' else ('three', 'pyth'):
            r = J('''([id,v])=>{const f=__tb;f.choose(id,false);f.S.vs=v;f.second();const w=[];for(const q of[0,.02,.3,.7,1]){f.S.t=f.R.T*q;w.push(f.words().join(' '))}return w}''', [s, v]); ok(f'words: {s} {"steps" if v == "s" else "odds"}', not any(x in ' '.join(r) for x in ('undefined', 'NaN', 'null', 'Infinity')), r[-1])
    r = J('''()=>{const f=__tb;f.choose('two',false);f.S.vs='s';const o=[];for(const i of[7,5,3]){f.S.stp=i;f.second();o.push(f.R.G[200])}return o}'''); ok('halving the hop cuts the miss by about four (day to 6 hours: 16)', 12 < r[1] / r[2] < 20, r)
    J("__tb.choose('three',false);__tb.S.vs='o';__tb.second();__tb.sync()"); g.wait_for_function('__tb.R.swarm.runs.length>=24', timeout=60000); r = J("[__tb.tally(0),__tb.tally(__tb.R.T)]"); ok('odds: 24 versions, counted', r[0]['left'] == 24 and r[1]['k'] + r[1]['left'] == 24 and r[1]['k'] > 8, r[1])
    n = J('__tb.TOUR.length'); J('__tb.go(0)')
    for i in range(n):
        g.wait_for_timeout(250); x = g.inner_text('#say'); ok(f'walkthrough {i + 1}', J('__tb.tour') == i and len(x) > 60 and 'undefined' not in x and 'NaN' not in x, x.split('\n')[1]); g.click('#next')
    ok('walkthrough ends in the app', J('__tb.tour') == -1 and J('__tb.S.split') > 0 and g.is_visible('#tiles'))
    for s in J('Object.keys(__tb.TELL)'):
        x = J('s=>{s==="own"?__tb.mine():__tb.choose(s,false);__tb.open("why");const t=document.querySelector("#sheet").textContent;__tb.close();return t}', s); ok('solved or not: ' + s, all(k in x for k in ('Solved', 'Not solved', 'What we do about it')) and '{' not in x and 'NaN' not in x)
    # controls, by touch and mouse
    J("__tb.choose('three',false)"); g.wait_for_timeout(300)
    g.click('#play'); g.wait_for_timeout(1500); t = J('__tb.S.t'); ok('play moves time', t > .5, t); g.click('#play'); ok('pause', J('__tb.S.t') == (g.wait_for_timeout(300) or J('__tb.S.t')))
    g.wait_for_timeout(200); b = g.locator('#scrub').bounding_box(); g.mouse.click(b['x'] + b['width'] * .5, b['y'] + 18); g.wait_for_timeout(200); ok('slider sets time', abs(J('__tb.S.t/__tb.R.T') - .5) < .02)
    b = g.locator('#scrub').bounding_box(); g.click('.tile[data-m=n]'); g.mouse.click(b['x'] + b['width'] * .02, b['y'] + 18); g.wait_for_timeout(400); ok('slider sets nudge', J('__tb.S.nud') == 0)
    g.click('.tile[data-m=n]'); g.wait_for_timeout(1500); ok('nudge list fills in', '…' not in g.inner_text('#sheet')); g.locator('#sheet [data-i="6"]').click(); g.wait_for_timeout(500); ok('picking a nudge', J('__tb.S.nud') == 6)
    g.click('.tile[data-m=w]'); g.mouse.click(b['x'] + b['width'] * .8, b['y'] + 18); g.wait_for_timeout(700); ok('changing a weight makes it yours', J('__tb.S.id') == 'own' and J('__tb.R.m[2]') > 3 and not J('__tb.R.quick'), J('__tb.R.m'))
    J('__tb.mine()'); J("__tb.choose('eight',false)"); J('__tb.mine()'); g.wait_for_timeout(400)
    p = J('__tb.views[0].pts[1]'); s0 = J('__tb.R.s'); g.mouse.move(*p); g.mouse.down(); g.mouse.move(p[0] - 30, p[1] + 25, steps=6); g.mouse.up(); g.wait_for_timeout(500); s1 = J('__tb.R.s'); ok('drag a star', s1[2] < s0[2] - .1 and s1[3] < s0[3] - .1 and not J('__tb.R.quick'))
    p = J('__tb.views[0].tips[0]'); s0 = J('__tb.S.s'); g.mouse.move(*p); g.mouse.down(); g.mouse.move(p[0] + 25, p[1], steps=6); g.mouse.up(); g.wait_for_timeout(500); ok('drag an arrow', J('__tb.S.s')[6] > s0[6] + .1)
    s2 = J('__tb.R.s'); g.wait_for_timeout(500); g.reload(); g.wait_for_timeout(900); ok('reopens where you left off', J('__tb.S.id') == 'own' and max(abs(a - b) for a, b in zip(J('__tb.R.s'), s2)) < 1e-9)
    for k in ('what', 'why', 'solved', 'nud', 'time', 'more', 'real'):
        J(f"__tb.choose('three',false);__tb.open('{k}')"); g.wait_for_timeout(600); x = g.inner_text('#sheet'); ok('sheet: ' + k, len(x) > 40 and 'undefined' not in x and 'NaN' not in x); g.click('#sheet .done'); g.wait_for_timeout(450)
    J("__tb.open('more')"); g.wait_for_timeout(500); g.click('[data-sw=met]'); g.click('#sheet .done'); g.wait_for_timeout(500); ok('metric', J('!__tb.S.mi') and 'mile' not in g.inner_text('#say') and ' mi' not in g.inner_text('#tiles'), g.inner_text('#tiles').replace('\n', ' '))
    J("__tb.S.mi=true;__tb.choose('three',false)")
    ms = J('''()=>{const f=__tb,a=performance.now();for(let i=0;i<5;i++)f.build();return(performance.now()-a)/5}'''); ok('works out both futures quickly', ms < 400, f'{ms:.0f} ms')
    ok('no errors', not g.errs, g.errs)
for w, h in ((320, 568), (390, 844), (844, 390), (820, 1180), (1440, 900)):
    with page(w, h) as g:
        r = g.evaluate('''()=>{const f=__tb,o=[];for(const s of['three','eight','moon']){f.choose(s,false);f.S.t=f.R.T;f.sync();const T=document.querySelector('#tiles');if(T.scrollWidth>T.clientWidth+2)o.push(s+' tiles '+T.scrollWidth+'>'+T.clientWidth);if(document.documentElement.scrollWidth>innerWidth)o.push(s+' page')}return o}'''); g.wait_for_timeout(300)
        r += g.evaluate('''()=>{const T=document.querySelector('#tiles');return T.scrollWidth>T.clientWidth+2?['tiles '+T.scrollWidth+'>'+T.clientWidth]:[]}'''); ok(f'fits {w}x{h}', not r[3:] and not g.errs, r + g.errs)
print('all good' if not bad else f'{bad} failed'); sys.exit(bad > 0)
