# Chụp cảnh phố trong trình duyệt: chup_canh.py <thư mục ra> [góc,góc] [nhe]
import sys, os, threading, functools, http.server, time
from playwright.sync_api import sync_playwright
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); RA = sys.argv[1]; os.makedirs(RA, exist_ok=True)
MAY = {'cc': ((-19.8, -3.6, 2.6), (-25, -3.6, 2.6), 62), 'cc2': ((-20.5, -1.8, 2.6), (-14, -1.8, 2.6), 62), 'cay': ((-6.5, -17, 3), (-12.2, -12.2, 2.6), 55), 'lung': ((-44, -14, 9), (-25, 0, 4), 50), 'toan': ((0, -62, 50), (0, 2, 0), 45), 'mt': ('0', -3, 0), 'sg': ('1', -3, 0), 'tr': ('2', -3, 0), 'hn': ('3', -3, 0), 'giua': ((9, -13, 6), (0, 0, 1.5), 50), 'lm': ((-14, -14, 9), (-52, 3, 14), 60), 'cau': ((9, 25, 9), (0, 41, 3), 55), 'rua': ((33, -12, 8), (50, 2, 3), 55), 'cho': ((8, -24, 9), (-2, -40, 0), 55)}
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=G + '/game')); threading.Thread(target=s.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); t = b.new_page(viewport={'width': 1280, 'height': 720}); loi = []
    t.on('console', lambda m: loi.append(m.text) if m.type in ('error', 'warning') and 'GPU stall' not in m.text else None); t.on('pageerror', lambda e: loi.append('LOI ' + str(e))); t.set_default_timeout(240000)
    t.goto(f'http://127.0.0.1:{s.server_address[1]}/thu.html' + ('?nhe' if 'nhe' in sys.argv else '')); t0 = time.time()
    t.wait_for_function('window.XONG || window.HONG'); print('nap', round(time.time() - t0, 1), 's', t.evaluate('window.HONG || "ok"'))
    for g in (sys.argv[2].split(',') if len(sys.argv) > 2 else MAY):
        m = MAY[g]; t.evaluate('''m => { const c = CANH.cam; let a, b, f = 58; if (typeof m[0] === 'string') { const k = +m[0]; a = CANH.V(...CANH.vt(k, m[1] - 5.2, .2), 3.3); b = CANH.V(...CANH.vt(k, m[1] + 4, .3), 1.7); } else { a = CANH.V(...m[0]); b = CANH.V(...m[1]); f = m[2]; } c.fov = f; c.position.copy(a); c.lookAt(b); c.updateProjectionMatrix(); CANH.R3.info.autoReset = false; CANH.R3.info.reset(); for (let i = 0; i < 2; i++) CANH.ve(2); }''', m)
        t.screenshot(path=f'{RA}/{g}.png'); print(g, t.evaluate('[CANH.R3.info.render.calls/2|0, CANH.R3.info.render.triangles/2|0]'), flush=True)
    print('loi', loi[:8]); b.close()
