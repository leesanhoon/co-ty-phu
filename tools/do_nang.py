# Đếm khối lượng vẽ và thời gian tính của từng đợt trời ở bản điện thoại, CPU ép chậm 6 lần. do_nang.py
import os, threading, functools, http.server
from playwright.sync_api import sync_playwright
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=G + '/game')); threading.Thread(target=s.serve_forever, daemon=True).start()
DO = """(l)=>{game.camera(1,true);TROI.dat(l);for(let i=0;i<40;i++)TROI.di(.1,game.ng);const r=CANH.R3,a=r.info.autoReset;r.info.autoReset=false;r.info.reset();CANH.ve(.016);const v={lenh:r.info.render.calls,tamgiac:r.info.render.triangles,vach:r.info.render.lines};r.info.autoReset=a;const t=performance.now();for(let i=0;i<300;i++)TROI.di(.016,game.ng);v.tinh_ms=+((performance.now()-t)/300).toFixed(3);return v}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True); t = c.new_page(); t.set_default_timeout(100000); loi = []; t.on('pageerror', lambda e: loi.append(str(e)))
    t.goto(f'http://127.0.0.1:{s.server_address[1]}/?nghive&man=nha'); t.wait_for_function('window.XONG||window.HONG'); print(t.evaluate("window.HONG||'ok'"), 'dt', t.evaluate('CANH.dt')); t.evaluate("document.querySelectorAll('dialog').forEach(d=>d.close())")
    c.new_cdp_session(t).send('Emulation.setCPUThrottlingRate', {'rate': 6})
    for o, l in [(5, None), (5, 'chonoi'), (12, None), (12, 'trieu'), (22, None), (22, 'mua'), (22, 'bao'), (32, None), (32, 'tac')]:
        t.evaluate('o=>{game.H.luot=0;game.datNg(0,o)}', o); print('o', o, l or 'quang', t.evaluate(DO, l), flush=True)
    print('loi', loi); b.close()
