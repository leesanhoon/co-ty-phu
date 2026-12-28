# Soi giao diện điện thoại: soi_dt.py <thư mục ra> [màn,màn]. Ảnh từng màn ở 2 cỡ, kèm lỗi tràn, nút nhỏ, nút bị che
import sys, os, threading, functools, http.server
from PIL import Image
from playwright.sync_api import sync_playwright
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); RA = sys.argv[1]; os.makedirs(RA, exist_ok=True)
M = (sys.argv[2] if len(sys.argv) > 2 else 'menu,chon,phong,mua,nha,ngo,toan,het').split(',')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=G + '/game')); threading.Thread(target=s.serve_forever, daemon=True).start()
DO = r"""()=>{const ra=[],W=innerWidth,H=innerHeight;if(document.documentElement.scrollWidth>W)ra.push('trang tran ngang');
for(const b of document.querySelectorAll('button,input,select,a')){const r=b.getBoundingClientRect();if(!r.width||getComputedStyle(b).visibility==='hidden')continue;const t=(b.textContent||b.name||b.tagName).trim().slice(0,22);
if(r.left<-1||r.right>W+1)ra.push('tran ngang: '+t);if(r.height<40)ra.push('thap '+Math.round(r.height)+': '+t);const x=r.left+r.width/2,y=r.top+r.height/2;if(y>0&&y<H&&x>0&&x<W){const e=document.elementFromPoint(x,y);const d=document.querySelector('dialog[open]');if(e&&e!==b&&!b.contains(e)&&!(e.contains(b))&&!(d&&!d.contains(b)))ra.push('bi che: '+t+' boi '+(e.id||e.className||e.tagName))}else ra.push('ngoai man: '+t)}
const K=[...document.querySelectorAll('#o,#nutphu,.ng,#gan .the,#nhan div')].filter(e=>e.offsetWidth&&getComputedStyle(e).display!=='none').map(e=>[e.id||e.textContent.slice(0,16),e.getBoundingClientRect()]);for(let i=0;i<K.length;i++)for(let j=0;j<i;j++){const a=K[i][1],b=K[j][1];if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)ra.push('de nhau: '+K[i][0]+' / '+K[j][0])}
for(const e of document.querySelectorAll('#gan .the,.ng strong,.ng small,#nutphu button,#o button,dd'))if(e.scrollWidth>e.clientWidth+1&&e.clientWidth)ra.push('cat chu: '+e.textContent);{const o=document.querySelector('#o');if(o&&o.offsetWidth){const q=o.getBoundingClientRect();for(const e of o.querySelectorAll('dd,dt,p,small,button')){const g=document.createRange();g.selectNodeContents(e);const r=g.getBoundingClientRect();if(r.width&&(r.right>q.right-4||r.left<q.left+4))ra.push('tran bang: '+e.textContent)}}}const cv=document.createElement('canvas').getContext('2d');for(const e of document.querySelectorAll('select')){if(!e.offsetWidth)continue;const c=getComputedStyle(e);cv.font=c.font;const w=cv.measureText(e.selectedOptions[0].text).width,c2=e.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)-18;if(w>c2)ra.push('select cat chu: '+e.selectedOptions[0].text)}return ra}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    CO = {'doc': (390, 844), 'ngang': (844, 390), 'nho': (360, 640), 'nhongang': (667, 375), 'bang': (820, 1180)}
    for ten in (sys.argv[3] if len(sys.argv) > 3 else 'doc,ngang').split(','):
        w, h = CO[ten]
        c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, is_mobile=True, has_touch=True); im = []
        for m in M:
            t = c.new_page(); t.set_default_timeout(150000); loi = []; t.on('pageerror', lambda e: loi.append(str(e)))
            t.goto(f'http://127.0.0.1:{s.server_address[1]}/?nghive&so=' + (sys.argv[4] if len(sys.argv) > 4 else '3') + ('' if m == 'menu' else '&man=' + m)); t.wait_for_function('window.XONG||window.HONG'); t.wait_for_timeout(1500); t.evaluate('game.camera(1,true);game.camera(1,true);CANH.ve(.6)'); t.wait_for_timeout(200); t.evaluate('CANH.ve(.6)')
            t.screenshot(path=f'{RA}/{ten}_{m}.png'); im.append(Image.open(f'{RA}/{ten}_{m}.png').convert('RGB')); print(ten, m, t.evaluate(DO), loi, flush=True); t.close()
        k = 4 if h > w else 2; a = 480 if h > w else 960; d = round(a * h / w); g = Image.new('RGB', (a * k, d * -(-len(im) // k)))
        for i, x in enumerate(im): g.paste(x.resize((a, d)), (i % k * a, i // k * d))
        g.save(f'{RA}/{ten}.png'); c.close()
    b.close()
