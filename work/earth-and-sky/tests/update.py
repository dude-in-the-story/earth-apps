"""Does an old copy update itself? Serves the live page like GitHub does (saved for 10 minutes), then publishes a newer one.
  python3 tests/update.py   (run build.py ship first)"""
import http.server, json, os, sys, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import browser
from playwright.sync_api import sync_playwright
top = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')
page = open(os.path.join(top, 'earthandsky.html'), encoding='utf-8').read(); ver = json.load(open(os.path.join(top, 'versions.json')))
v0 = ver['earthandsky']; now = {'v': v0['v'], 'at': v0['at'], 'broken': False, 'hits': 0}
def body(): return page.replace(json.dumps(v0), json.dumps({'v': now['v'], 'at': now['at']}))
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        p = self.path.split('?')[0]
        if p == '/earthandsky.html': now['hits'] += 1; t, b = 'text/html', (page if now['broken'] else body())
        elif p == '/versions.json': t, b = 'application/json', json.dumps({'earthandsky': {'v': now['v'], 'at': now['at']}})
        else: self.send_response(404); self.end_headers(); return
        b = b.encode(); self.send_response(200); self.send_header('Content-Type', t); self.send_header('Cache-Control', 'max-age=600'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=s.serve_forever, daemon=True).start()
U = f'http://127.0.0.1:{s.server_port}/earthandsky.html'; bad = 0
def ok(n, c, i=''):
    global bad; bad += not c; print('ok  ' if c else 'FAIL', n, i)
def publish(k): now.update(v=f'es-test-{k}', at=v0['at'] + k * 60000)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=browser.CHROME, args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    c = b.new_context(viewport={'width': 393, 'height': 852}); g = c.new_page(); E = []; g.on('pageerror', lambda e: E.append(str(e)))
    has = lambda v: v in g.content(); toast = lambda: g.inner_text('#toast')
    g.goto(U); g.wait_for_timeout(1500); ok('Newest version stays put', has(v0['v']) and now['hits'] == 1, now['hits'])
    publish(1); g.goto('about:blank'); g.goto(U); g.wait_for_timeout(3500); ok('An old saved copy updates itself on open', has('es-test-1'), toast())
    g.click('#subj'); g.click('#blist [data-b=mis]'); g.click('#mlist [data-m=cassini]'); g.wait_for_timeout(500); publish(2)
    g.click('#more'); g.click('#ver'); g.wait_for_timeout(4000); ok('Check for updates gets it, and keeps your place', has('es-test-2') and 'Cassini' in g.inner_text('#place'), g.url[-40:])
    g.click('#more'); g.click('#ver'); g.wait_for_timeout(700); ok('Says so when there is nothing new', 'newest' in toast(), toast())
    now['broken'] = True; publish(3); h = now['hits']; g.goto('about:blank'); g.goto(U); g.wait_for_timeout(6000); ok('A bad publish cannot make it reload forever', now['hits'] - h <= 4, now['hits'] - h)
    ok('No page errors', not E, E); b.close()
print('ALL GOOD' if not bad else f'{bad} FAILED'); sys.exit(bool(bad))
