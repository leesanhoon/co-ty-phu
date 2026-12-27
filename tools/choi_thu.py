# Chơi thử bằng chuột thật rồi để máy chạy hết ván: choi_thu.py <thư mục ảnh>
import sys, os, threading, functools, http.server, time
from playwright.sync_api import sync_playwright
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); RA = sys.argv[1]; os.makedirs(RA, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=G + '/game')); threading.Thread(target=s.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); t = b.new_page(viewport={'width': 1280, 'height': 720}); loi = []
    t.on('response', lambda r: loi.append('404 ' + r.url.split('/', 3)[3]) if r.status == 404 else None)
    t.on('console', lambda m: loi.append(m.text) if m.type == 'error' else None); t.on('pageerror', lambda e: loi.append('LOI ' + str(e))); t.set_default_timeout(120000)
    t.goto(f'http://127.0.0.1:{s.server_address[1]}/?nhe&nhanh=3&nghive'); t.wait_for_function('window.XONG || window.HONG'); print('nap', t.evaluate('window.HONG || "ok"'))
    anh = lambda n: (loi.append('CHU HONG ' + n) if t.evaluate("/undefined|NaN|null/.test(document.body.innerText)") else None, t.evaluate('CANH.ve(.5)'), t.screenshot(path=f'{RA}/{n}.png'), print('anh', n, flush=True))
    anh('1menu'); t.click('text=Đấu máy'); t.click('text=Vào phố'); t.wait_for_selector('#o button.c'); t.wait_for_timeout(2500); anh('2luot')
    mua = 0; t0 = time.time(); da = set()
    while time.time() - t0 < 150 and len(da) < 3:
        t.wait_for_selector('#o:not([hidden]) button.c:not(:disabled)'); f = t.evaluate('game.H.pha')
        if f not in da and f in ('mua', 'cuoi', 'dau', 'xeom', 'ngo'): da.add(f); t.wait_for_timeout(2500); anh('3' + f)
        n = t.evaluate('game.H.nLuot'); t.click('#o button.c'); t.wait_for_timeout(300)
    t.wait_for_function('game.ranh'); print('pha da gap', da, 'luot', t.evaluate('game.H.nLuot')); t.keyboard.press('m'); t.wait_for_timeout(5000); anh('4toan'); t.evaluate('game.toan = false')
    t.evaluate('game.tuChoi = true'); t.click('#o button.c') if t.locator('#o:not([hidden]) button.c:not(:disabled)').count() else None
    t0 = time.time()
    while time.time() - t0 < 60 and not t.evaluate("game.H.pha === 'het'"): t.wait_for_timeout(1000)
    print('sau 60s may tu choi: luot', t.evaluate('game.H.nLuot'), 'vong', t.evaluate('game.H.vong'), 'pha', t.evaluate('game.H.pha')); t.wait_for_timeout(1500); anh('5sau')
    print('loi', loi[:6]); b.close()
