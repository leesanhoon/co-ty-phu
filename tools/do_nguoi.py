# Đo thời gian tính động tác người, cây, thuyền mỗi khung ở bản điện thoại, CPU ép chậm 6 lần. do_nguoi.py
import os, threading, functools, http.server
from playwright.sync_api import sync_playwright
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=G + '/game')); threading.Thread(target=s.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True); t = c.new_page(); t.set_default_timeout(150000); loi = []; t.on('pageerror', lambda e: loi.append(str(e)))
    t.goto(f'http://127.0.0.1:{s.server_address[1]}/?nghive&man=nha'); t.wait_for_function('window.XONG||window.HONG'); print(t.evaluate("window.HONG||'ok'"), 'dt', t.evaluate('CANH.dt'))
    c.new_cdp_session(t).send('Emulation.setCPUThrottlingRate', {'rate': 6})
    for o in (5, 12, 22, 32):
        print('o', o, t.evaluate("""o=>{game.datNg(0,o);game.camera(1,true);const tk=a=>{a.sort((x,y)=>x-y);return{tb:+(a.reduce((x,y)=>x+y)/a.length).toFixed(2),p95:+a[Math.floor(a.length*.95)].toFixed(2)}},A=[],B=[],p=game.ng[0];p.bac(1);for(let i=0;i<120;i++){let t0=performance.now();PHO.di(1/60);NGUOI.di(game.ng,1/60,2);A.push(performance.now()-t0);t0=performance.now();p.buoc(1/60,5);B.push(performance.now()-t0)}return{pho_va_nguoi_ms:tk(A),mot_xe_dang_chay_ms:tk(B)}}""", o), flush=True)
    print('loi', loi); b.close()
