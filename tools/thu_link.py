# Hai trình duyệt chơi chung phòng bằng chuột thật: thu_link.py <thư mục ảnh>
import sys, os, threading, functools, http.server, subprocess, time
from playwright.sync_api import sync_playwright
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); RA = sys.argv[1]; os.makedirs(RA, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=G + '/game')); threading.Thread(target=s.serve_forever, daemon=True).start()
sv = subprocess.Popen(['node', G + '/server/server.js', '--port', '18108', '--nhip', '.4']); time.sleep(1); U = f'http://127.0.0.1:{s.server_address[1]}/?nhe&nhanh=4&nghive&ws=ws://127.0.0.1:18108'; loi = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        def mo(u):
            t = b.new_context(viewport={'width': 1280, 'height': 720}).new_page(); t.set_default_timeout(90000); t.on('pageerror', lambda e: loi.append(str(e))); t.on('console', lambda m: loi.append(m.text) if m.type == 'error' else None); t.add_init_script("window.TIN=[];const W=WebSocket;window.WebSocket=class extends W{constructor(u){super(u);this.addEventListener('message',e=>TIN.push(e.data.slice(0,90)));this.addEventListener('close',e=>TIN.push('dong '+e.code))}send(d){TIN.push('gui '+String(d).slice(0,90));super.send(d)}}"); t.goto(u); t.wait_for_function('window.XONG || window.HONG'); return t
        def anh(t, n): t.evaluate('CANH.ve(.5)'); t.screenshot(path=f'{RA}/{n}.png')
        A = mo(U); A.click('text=Mời bạn qua link'); A.fill('#tenm', 'Hoon'); A.click('#vaop'); A.wait_for_selector('#chep'); code = A.evaluate("new URLSearchParams(location.search).get('phong')"); print('phong', code)
        C = mo(U + '&phong=' + code); C.fill('#tenm', 'Lan'); C.select_option('#loaim', '2'); C.click('#vaop'); C.wait_for_selector('text=Chờ chủ phòng'); A.wait_for_selector('text=Lan'); anh(A, '1phong'); A.select_option('#them', '1'); A.click('#bd')
        try:
            for t in (A, C): t.wait_for_selector('#ng .ng', timeout=25000)
        except Exception:
            for t in (A, C): print('KHONG VAO', t.evaluate("({an: document.hidden, hud: document.querySelector('#hud').hidden, menu: document.querySelector('#menu').innerText.slice(0, 300), H: !!game.H, tin: window.TIN})"))
            print('loi', loi[:6]); raise SystemExit(1)
        t0 = time.time(); bam = [0, 0]
        while time.time() - t0 < 60:
            for i, t in enumerate((A, C)):
                q = t.locator('#o:not([hidden]) button.c:not(:disabled)')
                if q.count() and t.evaluate('game.ranh'):
                    try: q.first.click(timeout=1500); bam[i] += 1
                    except Exception: pass
            A.wait_for_timeout(150)
        print('bam', bam, 'luot', A.evaluate('game.H.nLuot'), C.evaluate('game.H.nLuot')); anh(A, '2A'); anh(C, '3C')
        C.reload(); C.wait_for_function('window.XONG'); C.wait_for_selector('#ng .ng', timeout=60000); print('tai lai vao dung ghe', C.evaluate("game.ng.length"), C.evaluate('game.H.ng.map(p => p.ten).join()')); print('loi', loi[:6]); b.close()
finally: sv.kill()
