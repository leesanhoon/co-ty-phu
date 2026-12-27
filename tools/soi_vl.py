# Liệt kê vật liệu, vân và cỡ của các mẫu người
from playwright.sync_api import sync_playwright
import base64
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); t = b.new_page(viewport={'width': 1600, 'height': 1200}); t.on('console', lambda m: print('CONSOLE', m.text[:600]) if m.type in ('error', 'warning') and 'ReadPixels' not in m.text else None); t.set_default_timeout(150000)
    t.goto('http://127.0.0.1:18190/thu-nguoi.html'); t.wait_for_function('window.XONG||window.HONG'); print(t.evaluate("window.HONG||'ok'"))
    r = t.evaluate(r"""()=>{const ra=[];for(const k of ['ng_nam1','ng_nam2','ng_nu1'])CANH.kho[k].traverse(o=>{if(o.isMesh){const m=o.material,i=m.map&&m.map.image;let u='';if(i){const c=document.createElement('canvas');c.width=c.height=512;c.getContext('2d').drawImage(i,0,0,512,512);u=c.toDataURL('image/png').split(',')[1]}ra.push([k,o.name,m.name,m.color.getHexString(),i?i.width+'x'+i.height:'',o.geometry.attributes.position.count,u])}});return ra}""")
    from PIL import Image, ImageDraw; import io
    im = Image.new('RGB', (4 * 400, 400 * ((len([x for x in r if x[6]]) + 3) // 4)), '#888'); d = ImageDraw.Draw(im); i = 0
    for x in r:
        print(x[:6])
        if x[6]: a = Image.open(io.BytesIO(base64.b64decode(x[6]))).convert('RGB').resize((400, 400)); im.paste(a, (i % 4 * 400, i // 4 * 400)); d.text((i % 4 * 400 + 6, i // 4 * 400 + 6), x[0] + ' ' + x[2], fill='red'); i += 1
    im.save('asset/bang/van_nguoi.png'); t.evaluate("CHUP(.6,.9)"); t.screenshot(path='asset/nguoi/cheo.png'); b.close()
