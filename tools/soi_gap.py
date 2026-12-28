# Soi sự kiện giữa đường: ba loại, bốn bậc xe, và đo xem có vướng xe người khác không. Cần cổng 18190
import os, sys
from PIL import Image
from playwright.sync_api import sync_playwright
DT = 'dt' in sys.argv[1:]; W, Hh = (390, 844) if DT else (1280, 720); os.makedirs('asset/gap', exist_ok=True)
CA = [(0, 1, 21, 9, 'congan', 4, 40), (1, 2, 1, 7, 'congan', 3, 70), (2, 0, 31, 8, 'congan', 3, 20), (0, 3, 12, 6, 'tainan', 2, 120), (1, 1, 24, 7, 'tainan', 3, 50), (2, 2, 2, 7, 'tainan', 4, 80), (0, 1, 6, 8, 'dendo', 4, 0), (1, 3, 27, 7, 'dendo', 3, 0), (2, 0, 15, 9, 'dendo', 5, 0)]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': W, 'height': Hh}, is_mobile=DT, has_touch=DT); t = c.new_page(); t.set_default_timeout(150000); loi = []
    t.on('pageerror', lambda e: loi.append(str(e))); t.on('console', lambda m: loi.append(m.text[:300]) if m.type == 'error' else None)
    t.goto('http://127.0.0.1:18190/?nghive&man=nha' + ('' if DT else '&nhe')); t.wait_for_function('window.XONG||window.HONG'); print(t.evaluate("window.HONG||'ok'")); t.evaluate("document.querySelectorAll('dialog').forEach(d=>d.close())")
    a, d = (320, 692) if DT else (640, 360); im = Image.new('RGB', (a * 3, d * 3))
    for n, (i, bac, o, buoc, loai, sau, tien) in enumerate(CA):
        t.evaluate("([i,bac,o,buoc,loai,sau,tien])=>{for(let j=0;j<3;j++)if(j!==i)game.datNg(j,(o+20+j)%40);game.ng[i].bac(bac);window.XG=0;game.gapThu(i,o,buoc,{loai,sau,tien,chu:'thử'}).then(()=>window.XG=1)}", [i, bac, o, buoc, loai, sau, tien])
        cho = {'congan': "DUONG.csgt.g.visible", 'tainan': "DUONG.bo.g.visible&&DUONG.bo.g.rotation.x<-1.2", 'dendo': "/đèn đỏ/.test(document.querySelector('#bao').innerText)"}[loai]
        t.wait_for_function(cho, polling=30); t.evaluate('game.camera(1,true);game.camera(1,true);CANH.ve(.6)'); t.screenshot(path='asset/gap/_.png'); im.paste(Image.open('asset/gap/_.png').convert('RGB').resize((a, d)), (n % 3 * a, n // 3 * d)); t.wait_for_function('window.XG'); t.evaluate("document.querySelector('#bao').innerHTML=''")
    im.save('asset/gap/' + ('dt' if DT else 'may') + '.png'); print('loi', loi[:4]); b.close()
