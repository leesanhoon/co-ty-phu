# Chơi thử bằng chạm trên khung điện thoại: menu, đấu máy, vài lượt, kéo xoay, toàn phố, xoay máy
import sys, os, threading, functools, http.server
from playwright.sync_api import sync_playwright
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game'); RA = sys.argv[1]; os.makedirs(RA, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=G)); threading.Thread(target=s.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True); t = c.new_page(); t.set_default_timeout(60000); loi = []
    t.on('pageerror', lambda e: loi.append(str(e))); t.on('console', lambda m: loi.append(m.text[:200]) if m.type == 'error' else None); t.on('response', lambda r: loi.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    t.goto(f'http://127.0.0.1:{s.server_address[1]}/?nghive&nhanh=6'); t.wait_for_function('window.XONG||window.HONG', timeout=150000)
    print('ban dien thoai', t.evaluate('CANH.dt'), 'do net', t.evaluate('CANH.R3.getPixelRatio()'))
    t.tap('[data-m=may]'); t.tap('#vao'); luot = 0
    for _ in range(60):
        t.wait_for_timeout(500)
        if t.evaluate("document.querySelector('dialog').open"): break
        n = t.locator('#o:not([hidden]) .nut button:not([disabled])')
        if n.count():
            k = t.locator('#o:not([hidden]) .nut button.c:not([disabled])'); (k if k.count() else n).first.tap(); luot += 1
        if luot >= 14: break
    print('so lan cham', luot, 'luot van', t.evaluate('game.H.nLuot'))
    t.tap('[data-l=toan]'); t.wait_for_timeout(400); print('toan pho', t.evaluate("document.body.classList.contains('toan')"), t.inner_text('[data-l=toan]')); t.tap('[data-l=toan]'); t.wait_for_timeout(400)
    t.set_viewport_size({'width': 844, 'height': 390}); t.wait_for_timeout(800)
    print('xoay ngang', t.evaluate("[CANH.cam.aspect.toFixed(2),document.documentElement.scrollWidth<=innerWidth]"))
    t.evaluate('CANH.ve(.6)'); t.screenshot(path=RA + '/xoay.png'); print('chu hong', t.evaluate("/undefined|NaN|null/.test(document.body.innerText)"), 'loi', loi); b.close()
