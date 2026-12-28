# Cảnh lên đời trong ván: từng người, từng bậc
from PIL import Image
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); t = b.new_page(viewport={'width': 1280, 'height': 720}); t.set_default_timeout(200000); loi = []
    t.on('pageerror', lambda e: loi.append(str(e))); t.on('console', lambda m: loi.append(m.text[:300]) if m.type == 'error' else None)
    t.goto('http://127.0.0.1:18190/?nghive&man=nha'); t.wait_for_function('window.XONG||window.HONG'); print(t.evaluate("window.HONG||'ok'")); t.evaluate("document.querySelectorAll('dialog').forEach(d=>d.close())")
    print('goc bi che (nguoi, bac, o):', t.evaluate("()=>{const ra=[];let n=0;const t0=performance.now();for(let i=0;i<3;i++)for(let k=1;k<4;k++)for(let o=0;o<40;o++){const p=game.ng[i];for(let j=0;j<3;j++)if(j!==i)game.datNg(j,(o+18+j)%40);game.datNg(i,o);p.bac(k);p.khoe=true;p.buoc(0,0);const g=game.gocKhoe(p);p.khoe=false;n++;if(g.che)ra.push([i,k,o,g.che])}return JSON.stringify({thu:n,che:ra,ms:Math.round((performance.now()-t0)/n)})}"))
    im = Image.new('RGB', (1920, 1620))
    for n, (i, k, o) in enumerate([(0, 1, 3), (1, 3, 14), (2, 3, 24), (1, 1, 33), (2, 2, 10), (0, 3, 0)]):
        t.evaluate("([i,k,o])=>{game.datNg(i,o);game.khoeThu(i,k);game.camera(1,true)}", [i, k, o]); t.wait_for_timeout(300); t.evaluate("game.camera(1,true);CANH.ve(.3)"); t.screenshot(path='asset/bang/k.png')
        im.paste(Image.open('asset/bang/k.png').convert('RGB').resize((960, 540)), (n % 2 * 960, n // 2 * 540)); t.wait_for_timeout(5000)
    im.save('asset/bang/khoe.png'); print('loi', loi[:4]); b.close()
