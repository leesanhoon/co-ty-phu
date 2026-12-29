# Quay video các cảnh điện ảnh bằng đồng hồ giả: quay_phim.py <ra.mp4> [dt]
# CDP=http://127.0.0.1:19333 MAY=192.168.100.186: vẽ bằng Chrome trên máy nhà (xem quay_rtx.sh); không có thì vẽ bằng CPU, rất chậm
import os, sys, threading, functools, http.server, subprocess
from playwright.sync_api import sync_playwright
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game'); RA = sys.argv[1]; DT = 'dt' in sys.argv; FPS = 24; W, HH = (412, 892) if DT else (1280, 720)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('0.0.0.0' if os.environ.get('CDP') else '127.0.0.1', 0), functools.partial(H, directory=G)); threading.Thread(target=s.serve_forever, daemon=True).start()
GIA = "(()=>{let on=false,T=0,q=[],h=[],id=1e6;const R=requestAnimationFrame.bind(window),S=setTimeout.bind(window),C=clearTimeout.bind(window),N=performance.now.bind(performance);performance.now=()=>on?T:N();window.requestAnimationFrame=f=>on?(q.push(f),1):R(t=>on?q.push(f):f(t));window.setTimeout=(f,d=0,...a)=>{if(!on)return S(f,d,...a);h.push({i:++id,t:T+d,f:()=>f(...a)});return id};window.clearTimeout=i=>{h=h.filter(x=>x.i!==i);C(i)};window.BATDAU=()=>{T=N();on=true};window.BUOC=async d=>{T+=d;for(const x of h.filter(x=>x.t<=T)){h=h.filter(y=>y!==x);x.f()}const p=q;q=[];p.forEach(f=>f(T));for(let i=0;i<8;i++)await Promise.resolve()}})()"
with sync_playwright() as p:
    CDP = os.environ.get('CDP'); MAY = os.environ.get('MAY', '127.0.0.1'); b = p.chromium.connect_over_cdp(CDP) if CDP else p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); t = b.new_context(viewport={'width': W, 'height': HH}, has_touch=DT, is_mobile=DT).new_page(); t.set_default_timeout(300000); loi = []; t.on('pageerror', lambda e: loi.append(str(e)[:300])); t.add_init_script(GIA)
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '21', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', RA], stdin=subprocess.PIPE); n = 0
    def nap(q): t.goto(f'http://{MAY}:{s.server_address[1]}/?{q}'); t.wait_for_function('window.XONG||window.HONG'); t.wait_for_timeout(5000)
    def quay(giay, dung=None):
        global n
        for i in range(int(giay * FPS)):
            t.evaluate('d=>BUOC(d)', 1000 / FPS); ff.stdin.write(t.screenshot(type='jpeg', quality=92)); n += 1
            if dung and i > 12 and t.evaluate(dung): break
        print('khung', n, loi[-2:], flush=True)
    nap('phim=1'); t.click('text=Đấu máy'); t.evaluate('BATDAU()'); t.evaluate("document.querySelector('#vao').click()"); quay(16, '!PHIM.dang'); quay(.8)
    t.evaluate("document.querySelector('#o button.c').click()"); quay(7, '!PHIM.dang&&game.ranh'); quay(.5)
    D = "e=>{window.X=0;document.querySelector('#o').hidden=true;game.dienThu(e).then(()=>X=1)}"
    def canh(chuan, e, d): t.evaluate(chuan); t.evaluate('()=>BUOC(1)'); t.evaluate(D, e); quay(d, 'window.X')
    canh("()=>{game.H.luot=0;game.datNg(0,11)}", dict(t='mua', i=0, o=11, gia=200), 5)
    canh("()=>{game.H.luot=0;game.datNg(0,24)}", dict(t='xay', i=0, o=24, tang=1), 5)
    canh("()=>{game.H.luot=1;game.ng[1].bac(1);game.datNg(1,28);game.H.nha[28].chu=0;game.H.nha[28].tang=2;CANH.nha(28,0,2,false)}", dict(t='thue', i=1, chu=0, o=28, tien=1200), 6)
    t.evaluate("()=>{window.X=0;game.ng[0].bac(1);game.dungThu({i:0,tu:12,loai:'cuop',sau:3,buoc:6,tien:200}).then(()=>X=1).catch(e=>X=String(e))}"); quay(9, 'window.X'); print('cuop', t.evaluate('X')); t.evaluate('()=>{game.xongThu()}')
    canh("()=>{game.H.luot=2;game.datNg(2,34)}", dict(t='phasan', i=2), 7)
    nap('man=het&phim=1&nghive'); t.evaluate('BATDAU()'); t.evaluate("()=>{game.nghiVe=false;PHIM.xoa();document.querySelector('#hop').close();game.vao([0,1,2].map(i=>({ten:i?'Máy '+i:'Hoon',loai:i,may:null})),game.V.xem())}"); quay(13, "document.querySelector('#hop').open"); quay(1)
    ff.stdin.close(); ff.wait(); print('xong', n, 'khung', round(n / FPS, 1), 's loi', loi[:4]); b.close()
