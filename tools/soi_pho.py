# Soi đời phố từ nhiều góc: soi_pho.py <ảnh ghép ra>
import sys
from PIL import Image
from playwright.sync_api import sync_playwright
G = {'sg_goc': "[V(...vt(1,-23,-1),3),V(...vt(1,-12,6),1.6)]", 'sg_lung': "[V(...vt(1,2,22),8),V(...vt(1,0,8),3)]", 'giua': "[V(9,-10,6),V(-9,3,3)]", 'hn_goc': "[V(...vt(3,-23,-1),3),V(...vt(3,-12,6),1.6)]", 'doi': "[V(...vt(2,-17,2),5),V(...vt(2,-7,11),2.5)]", 'mt_goc': "[V(...vt(0,-23,-1),3),V(...vt(0,-12,6),1.6)]"}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); t = b.new_page(viewport={'width': 1280, 'height': 720}); t.set_default_timeout(200000); loi = []
    t.on('pageerror', lambda e: loi.append(str(e))); t.on('console', lambda m: loi.append(m.text) if m.type == 'error' else None); t.goto('http://127.0.0.1:18190/?nghive'); t.wait_for_function('window.XONG||window.HONG'); print('nap', t.evaluate("window.HONG||'ok'"))
    t.evaluate("document.querySelector('#menu').hidden=true"); im = Image.new('RGB', (1920, 1620))
    for i, (n, g) in enumerate(G.items()):
        r = t.evaluate("g=>{const {V,vt}=CANH,[a,b]=eval(g),c=CANH.cam;window.requestAnimationFrame=()=>0;c.position.copy(a);c.lookAt(b);const i=CANH.R3.info;i.autoReset=false;i.reset();CANH.ve(.02);return [i.render.triangles,i.render.calls]}", g)
        t.screenshot(path='/tmp/x.png' if 0 else sys.argv[1] + '.tam.png'); im.paste(Image.open(sys.argv[1] + '.tam.png').convert('RGB').resize((960, 540)), (i % 2 * 960, i // 2 * 540)); print(n, r, flush=True)
    im.save(sys.argv[1]); print('loi', loi[:5]); b.close()
