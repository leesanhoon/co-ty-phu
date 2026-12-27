# Soi người và xe: chup_nguoi.py <thư mục ra>. Cột: đi bộ, xe đạp, xe máy, ô tô, xe sang. Hàng: 3 người.
import sys, os, threading, functools, http.server
from playwright.sync_api import sync_playwright
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); RA = sys.argv[1]; os.makedirs(RA, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=G + '/game')); threading.Thread(target=s.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); t = b.new_page(viewport={'width': 1800, 'height': 1080}); loi = []
    t.on('console', lambda m: loi.append(m.text) if m.type == 'error' else None); t.on('pageerror', lambda e: loi.append('LOI ' + str(e))); t.set_default_timeout(200000)
    t.goto(f'http://127.0.0.1:{s.server_address[1]}/thu-nguoi.html'); t.wait_for_function('window.XONG || window.HONG'); print(t.evaluate('window.HONG || "ok"'))
    if t.evaluate('!!window.XONG'):
        for ten, g in (('ngang', 'Math.PI/2'), ('cheo', '.7')):
            d = t.evaluate(f"(CHUP({g},1), CANH.R3.domElement.toDataURL('image/png'))"); import base64; open(f'{RA}/{ten}.png', 'wb').write(base64.b64decode(d.split(',')[1]))
    print('loi', loi[:6]); b.close()
