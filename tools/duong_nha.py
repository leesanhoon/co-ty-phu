# Tính sẵn đường máy quay cho từng căn nhà (game/phim.js, bảng DUONG). Chạy lại khi đổi nhà, cột, cổng: python tools/duong_nha.py
import json, os, re, threading, functools, http.server
from playwright.sync_api import sync_playwright
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=G)); threading.Thread(target=s.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); t = b.new_page(viewport={'width': 480, 'height': 270}); t.set_default_timeout(300000)
    t.goto(f'http://127.0.0.1:{s.server_address[1]}/?nghive&man=nha'); t.wait_for_function('window.XONG||window.HONG'); t.evaluate('()=>{window.requestAnimationFrame=()=>0}')
    r = {}
    for o in t.evaluate('LUAT.NHA'):
        g = t.evaluate('o=>PHIM.duongNha(CANH.lo[o],CANH.lo[o].c.h+1.75)', o); r[o] = [g['s0'], g['s1'], g['d']]; print(o, g, flush=True)
    b.close()
f = G + '/phim.js'; x = open(f).read(); y = re.sub(r'const DUONG = .*?;', lambda m: 'const DUONG = ' + json.dumps(r, separators=(',', ':')).replace('"', '') + ';', x, count=1); assert 'const DUONG' in x; open(f, 'w').write(y)
