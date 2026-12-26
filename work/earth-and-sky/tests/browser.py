"""Open dev.html in headless Chrome. Needs playwright and Google Chrome (or set CHROME to its path)."""
import os, shutil
from contextlib import contextmanager
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
URL = 'file://' + os.path.join(os.path.dirname(HERE), 'dev.html')
CHROME = os.environ.get('CHROME') or shutil.which('google-chrome') or shutil.which('chromium')
@contextmanager
def page(w=390, h=760, scale=1):
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        g = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=scale, has_touch=w < 700).new_page()
        g.errs = []
        g.on('pageerror', lambda e: g.errs.append(str(e)[:300]))
        g.on('console', lambda m: g.errs.append(m.text[:300]) if m.type == 'error' and 'net::' not in m.text else None)
        g.goto(URL); g.wait_for_timeout(900)
        yield g
        b.close()
