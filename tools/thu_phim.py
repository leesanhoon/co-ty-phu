# Kiểm cảnh quay trong ván thật: cảnh nào nổ, mấy lần, bấm bỏ qua, nút tắt, tải lại ván dở. thu_phim.py
import os, sys, threading, functools, http.server, time
from playwright.sync_api import sync_playwright
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=G)); threading.Thread(target=s.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{s.server_address[1]}/?nhe&nghive'
GHI = "()=>{window.LOG=[];const q=PHIM.quay,d=PHIM.dau;PHIM.dau=k=>{const r=d(k);if(r)LOG.push(k);return r};PHIM.quay=(x,c)=>{LOG.push('quay'+x.length);return q(x,c)}}"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); t = b.new_page(viewport={'width': 960, 'height': 540}); t.set_default_timeout(120000); loi = []
    t.on('pageerror', lambda e: loi.append(str(e)[:300])); t.on('console', lambda m: loi.append(m.text[:300]) if m.type == 'error' else None)
    def nap(q=''): t.goto(U + q); t.wait_for_function('window.XONG||window.HONG'); t.evaluate(GHI)
    def vao(): t.click('text=Đấu máy'); t.click('text=Vào phố'); t.wait_for_timeout(500)
    nap(); vao(); print('1 mo man dang quay', t.evaluate('PHIM.dang'), 'hud an', t.evaluate("getComputedStyle(document.querySelector('#ng')).visibility"))
    t.mouse.click(480, 270); t.wait_for_timeout(700); print('2 bam bo qua: dang', t.evaluate('PHIM.dang'), 'bang hoi hien', t.locator('#o:not([hidden]) button.c').count())
    t.click('#o button.c'); t.wait_for_timeout(900); d = t.evaluate('PHIM.dang'); t.keyboard.press('Space'); t.wait_for_timeout(300); print('3 tung: quay', d, 'phim cach bo qua', not t.evaluate('PHIM.dang'), 'luot van tiep', t.evaluate('game.H.pha'))
    nap('&nhanh=4'); 
    if t.locator('text=Chơi tiếp ván dở').count(): t.click('text=Chơi tiếp ván dở'); t.wait_for_timeout(600); print('4 van do khong mo man:', not t.evaluate('PHIM.dang'), t.evaluate('LOG'))
    nap('&nhanh=6'); vao(); t.evaluate('game.tuChoi=true'); t.wait_for_function('!PHIM.dang'); t0 = time.time()
    if t.locator('#o:not([hidden]) button.c:not(:disabled)').count(): t.click('#o button.c')
    while time.time() - t0 < 300 and not t.evaluate("document.querySelector('#hop').open&&game.H.pha==='het'"): t.wait_for_timeout(1000)
    L = t.evaluate('LOG'); print('5 het van sau', round(time.time() - t0), 's, luot', t.evaluate('game.H.nLuot'), t.evaluate('game.H.pha'), 'bang ket', t.evaluate("document.querySelector('#hop').open")); print('  canh', L); K = [x for x in L if not x.startswith('quay')]; print('  trung lap', len(K) - len(set(K)))
    nap(); t.click('text=Cảnh quay: đang bật'); vao(); print('6 tat: dang', t.evaluate('PHIM.dang'), 'luu', t.evaluate("localStorage.getItem('ctp-phim')")); nap(); print('  tai lai van tat', t.evaluate('PHIM.tat'))
    print('loi', loi[:5]); b.close()
