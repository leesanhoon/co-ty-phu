# Chụp bản đầy đủ chi tiết ở 1920x1080 và đếm tam giác: soi_dep.py <thư mục ảnh> [màn,màn]
import sys, os
from playwright.sync_api import sync_playwright
RA = sys.argv[1]; os.makedirs(RA, exist_ok=True); M = (sys.argv[2] if len(sys.argv) > 2 else 'menu,mua,cuoi,toan').split(',')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for m in M:
        t = b.new_page(viewport={'width': 1920, 'height': 1080}); t.set_default_timeout(200000); loi = []; t.on('pageerror', lambda e: loi.append(str(e)))
        t.goto('http://127.0.0.1:18190/?nghive' + ('' if m == 'menu' else '&man=' + m)); t.wait_for_function('window.XONG||window.HONG'); t.wait_for_timeout(3500)
        r = t.evaluate("(()=>{const i=CANH.R3.info;i.autoReset=false;i.reset();CANH.ve(.5);return [i.render.triangles,i.render.calls]})()"); t.screenshot(path=f'{RA}/{m}.png'); print(m, 'tam giac', f'{r[0]:,}', 'lenh ve', r[1], loi[:3], flush=True); t.close()
    b.close()
