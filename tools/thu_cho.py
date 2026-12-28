# Kiểm chỗ đứng (giữa ô số, không chồng nhau) và bảng nhà đối thủ trong 12 bước. Cần cổng 18190
import os
from playwright.sync_api import sync_playwright
os.makedirs('asset/cho', exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for ten, w, h in (('dt', 360, 640), ('may', 1920, 1080)):
        c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if ten == 'dt' else 1, is_mobile=ten == 'dt', has_touch=ten == 'dt'); t = c.new_page(); t.set_default_timeout(150000); loi = []; t.on('pageerror', lambda e: loi.append(str(e)))
        for man in ('mua', 'nha'):
            t.goto(f'http://127.0.0.1:18190/?nghive&so=4&man={man}' + ('&nhe' if ten == 'may' else '')); t.wait_for_function('window.XONG||window.HONG'); t.wait_for_timeout(800); t.evaluate("document.querySelectorAll('dialog').forEach(d=>d.close())")
            print(ten, man, t.evaluate(r"""()=>{const H=game.H,i=H.cho,g=[...document.querySelectorAll('#gan .the')].map(e=>e.innerText.replace(/\n/g,' '));const dung=LUAT.NHA.map(o=>[LUAT.BAN[o].so,(o-H.ng[i].o+40)%40,H.nha[o]]).filter(x=>x[1]>0&&x[1]<=12&&x[2].chu>=0&&x[2].chu!==i&&!x[2].cam).sort((a,b)=>a[1]-b[1]).map(x=>x[0]+':'+x[1]);return JSON.stringify({hien:g,dung})}"""), loi)
            t.evaluate('game.camera(1,true);game.camera(1,true);CANH.ve(.6)'); t.wait_for_timeout(200); t.evaluate('CANH.ve(.6)'); t.screenshot(path=f'asset/cho/{ten}_{man}.png')
        if ten == 'may':
            print(t.evaluate(r"""()=>{let lech=0,gan=99;const ng=game.ng,q=new THREE.Vector3();for(let o=0;o<40;o++){for(let i=0;i<4;i++)game.datNg(i,(o+20+i)%40);game.datNg(0,o);if(CANH.lo[o]){CANH.lo[o].nen.getWorldPosition(q);lech=Math.max(lech,Math.hypot(q.x-ng[0].g.position.x,q.z-ng[0].g.position.z))}
              for(let n=1;n<4;n++){game.datNg(n,o);if(CANH.lo[o])lech=Math.max(lech,Math.hypot(q.x-ng[n].g.position.x,q.z-ng[n].g.position.z));for(let a=0;a<=n;a++)for(let b=0;b<a;b++)gan=Math.min(gan,ng[a].g.position.distanceTo(ng[b].g.position))}}return {lechGiuaO:+lech.toFixed(3),haiNguoiGanNhat:+gan.toFixed(2)}}"""))
        c.close()
    b.close()
