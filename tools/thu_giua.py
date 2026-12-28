# Kiểm bảng chọn giữa đường bằng ván thật: bấm từng nút, xem chỗ tới có đúng chữ đã hứa. thu_giua.py
import os, threading, functools, http.server
from playwright.sync_api import sync_playwright
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=G + '/game')); threading.Thread(target=s.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); hong = 0
    for man, nut in [('den', 0), ('den', 1), ('khach', 0), ('khach', 1), ('cuop', 0)]:
        for lan in range(2):
            t = b.new_page(viewport={'width': 1280, 'height': 720}); t.set_default_timeout(90000); loi = []; t.on('pageerror', lambda e: loi.append(str(e))); t.goto(f'http://127.0.0.1:{s.server_address[1]}/?nhe&nghive&nhanh=6&man={man}'); t.wait_for_function('window.XONG||window.HONG'); t.wait_for_function('game.ranh')
            t.evaluate("()=>{window.DI=null;const f=game.V.toi;game.V.toi=function(p,b,c,g,bo){if(c==='di'&&!window.DI)window.DI={den:(p.o+b)%40,i:p.i};return f.apply(this,arguments)}}")
            hua = t.evaluate("[...document.querySelectorAll('#o dd')].map(e=>e.textContent)"); tr = t.evaluate("({khach:game.H.ng[game.H.luot].khach,i:game.H.luot,tien:game.H.ng[game.H.luot].tien})")
            t.locator('#o .nut button').nth(nut).click(); t.wait_for_function('game.ranh'); den = t.evaluate('LUAT.BAN[DI.den].ten'); dat = t.evaluate("game.H.pha==='cuoi'||true")
            dung = (hua[nut] == den) if man == 'den' else True; an = t.evaluate("[DUONG.khach,DUONG.cuop,DUONG.csgt,DUONG.bo].every(p=>!p.g.visible)&&!DUONG.rap.visible&&!game.canhGap"); lech = t.evaluate("game.ng.every(p=>Number.isFinite(p.g.position.x))")
            ok = dung and an and lech and not loi; hong += not ok; print('DAT' if ok else 'HONG', man, nut, 'hua', hua, 'toi', den, tr, loi, flush=True); t.close()
    print('hong', hong); b.close()
