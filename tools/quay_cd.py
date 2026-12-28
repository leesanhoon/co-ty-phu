# Quay chuyển động thành chuỗi ảnh nhìn ngang để so trước và sau: quay_cd.py <thư mục ra> [tên,tên]
import os, sys, threading, functools, http.server
from PIL import Image
from playwright.sync_api import sync_playwright
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); RA = sys.argv[1]; os.makedirs(RA, exist_ok=True); loc = sys.argv[2].split(',') if len(sys.argv) > 2 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=G + '/game')); threading.Thread(target=s.serve_forever, daemon=True).start()
# mỗi cảnh: loại người, bậc xe (-1 đi bộ), vận tốc m/giây, khoảng cách khung hình (giây)
CA = [('dibo0', 0, -1, 1.2, .14), ('dibo1', 1, -1, 1.0, .14), ('dibo2', 2, -1, 1.15, .14), ('dung', 0, -1, 0, .5), ('xedap', 0, 0, 3, .1), ('xemay', 1, 1, 6.2, .06), ('oto', 2, 2, 6.2, .06), ('xesang', 3, 3, 6.2, .06)]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); t = b.new_page(viewport={'width': 480, 'height': 480}); t.set_default_timeout(100000); loi = []; t.on('pageerror', lambda e: loi.append(str(e)))
    t.goto(f'http://127.0.0.1:{s.server_address[1]}/?nghive&nhe&man=nha'); t.wait_for_function('window.XONG||window.HONG'); print(t.evaluate("window.HONG||'ok'"))
    t.evaluate("()=>{document.querySelectorAll('dialog').forEach(d=>d.close());document.querySelector('#hud').style.display='none';document.querySelector('#bao').style.display='none';CANH.scene.children.forEach(o=>{if(!o.isLight)o.visible=false});const n=new THREE.Mesh(new THREE.PlaneGeometry(60,8),new THREE.MeshStandardMaterial({color:'#8d9296'}));n.rotation.x=-Math.PI/2;n.position.set(0,-.005,21.8);n.receiveShadow=true;CANH.scene.add(n);for(let x=-20;x<20;x+=.5){const v=new THREE.Mesh(new THREE.PlaneGeometry(.03,3),new THREE.MeshBasicMaterial({color:x%1?'#c9ced1':'#ffffff'}));v.rotation.x=-Math.PI/2;v.position.set(x,.002,21.8);CANH.scene.add(v)}}")
    for ten, loai, bac, v, dt in CA:
        if loc and ten not in loc: continue
        t.evaluate("([l,b])=>{if(window.P)CANH.scene.remove(P.g);window.P=NGUOI.tao(l,'#b8542e');P.bac(b);CANH.scene.add(P.g);P.g.position.set(-2,0,21.8);P.g.rotation.y=Math.PI/2}", [loai, bac]); im = Image.new('RGB', (8 * 240, 240))
        for i in range(8):
            t.evaluate("([v,dt,b])=>{for(let k=0;k<4;k++){P.g.position.x+=v*dt/4;P.buoc(dt/4,v)}const c=CANH.cam,x=P.g.position.x,r=b<0?2.9:b<2?3.2:6.4;c.position.set(x,1,21.8+r);c.lookAt(x,.9,21.8);c.updateMatrixWorld();CANH.R3.shadowMap.needsUpdate=true;CANH.ve(.001)}", [v, dt, bac]); f = RA + '/_.png'; t.screenshot(path=f); im.paste(Image.open(f).convert('RGB').resize((240, 240)), (i * 240, 0))
        im.save(f'{RA}/{ten}.png'); print(ten, loi[-1:], flush=True)
    b.close()
ds = [c[0] for c in CA if os.path.exists(f'{RA}/{c[0]}.png')]; g = Image.new('RGB', (1920, 240 * len(ds)))
for i, x in enumerate(ds): g.paste(Image.open(f'{RA}/{x}.png'), (0, i * 240))
g.save(RA + '/tat.png')
