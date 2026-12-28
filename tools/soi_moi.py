# Soi các sự kiện mới: soi_moi.py [dt] [tên,tên]. Ảnh asset/moi/<may|dt>.png. Tự mở máy chủ
import os, sys, threading, functools, http.server
from PIL import Image
from playwright.sync_api import sync_playwright
A = sys.argv[1:]; DT = 'dt' in A; loc = [a for a in A if a != 'dt']; W, Hh = (390, 844) if DT else (1280, 720)
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); RA = G + '/asset/moi'; os.makedirs(RA, exist_ok=True); DAU = 'dt' if DT else 'may'
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
sv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Hd, directory=G + '/game')); threading.Thread(target=sv.serve_forever, daemon=True).start()
def dung(i, bac, tu, buoc, loai, sau, tien, them=''):
    return f"await dat({i},{bac},{tu}); await game.dungThu({{t:'dung',i:{i},tu:{tu},buoc:{buoc},loai:'{loai}',sau:{sau},tien:{tien}{them}}})"
def gap(i, bac, tu, buoc, loai, sau, tien):
    return f"await dat({i},{bac},{tu}); window.CHO=game.gapThu({i},{tu},{buoc},{{loai:'{loai}',sau:{sau},tien:{tien},chu:''}})"
def troi(l, i, o):
    return f"await dat({i},1,{o}); window.CHO=game.dienThu({{t:'troi',loai:'{l}'}})"
CA = [('dendo', dung(0, 1, 6, 8, 'dendo', 4, 0), ''), ('khach', dung(0, 1, 21, 7, 'khach', 4, 0, ',den:35'), ''), ('khach3', dung(1, 1, 2, 8, 'khach', 5, 0, ',den:17'), ''),
      ('cuop', dung(0, 1, 11, 8, 'cuop', 4, 50), ''), ('cuop_oto', dung(2, 2, 32, 7, 'cuop', 3, 80), ''),
      ('kip', dung(0, 1, 11, 8, 'cuop', 4, 50) + "; await game.dienThu({t:'duoi',i:0,a:4,b:4,kip:true,tien:50})", ''),
      ('cuoi', gap(0, 1, 21, 8, 'damcuoi', 4, 30), 'DUONG.rap.visible'), ('cuoi_oto', gap(1, 2, 1, 8, 'damcuoi', 4, 40), 'DUONG.rap.visible'), ('cuoi_dap', gap(2, 0, 31, 8, 'damcuoi', 4, 20), 'DUONG.rap.visible'),
      ('chetmay', "TROI.dat('mua'); " + gap(0, 1, 13, 7, 'chetmay', 3, 40), 'game.canhGap'),
      ('cho', "await dat(0,1,24); await game.dienThu({t:'khach',i:0,len:true,den:30}); game.xongThu()", ''),
      ('mua', troi('mua', 0, 22), 'TROI.loai'), ('chonoi', troi('chonoi', 0, 5), 'game.canhGap'), ('trieu', troi('trieu', 0, 12), 'game.canhGap'), ('bao', troi('bao', 0, 22), 'game.canhGap'), ('tac', troi('tac', 0, 32), 'game.canhGap')]
if loc: CA = [c for c in CA if c[0] in loc[0].split(',')]
SAN = """()=>{document.querySelectorAll('dialog').forEach(d=>d.close());window.dat=async(i,b,o)=>{game.xongThu();for(let j=0;j<3;j++){if(j!==i)game.datNg(j,(o+20+j)%40);game.H.ng[j].khach=null}game.H.troi=null;game.khachSync();game.H.luot=i;game.ng[i].bac(b);game.datNg(i,o)}}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': W, 'height': Hh}, is_mobile=DT, has_touch=DT); t = c.new_page(); t.set_default_timeout(100000); loi = []
    t.on('pageerror', lambda e: loi.append(str(e))); t.on('console', lambda m: loi.append(m.text[:300]) if m.type == 'error' else None)
    t.goto(f'http://127.0.0.1:{sv.server_address[1]}/?nghive&man=nha' + ('' if DT else '&nhe')); t.wait_for_function('window.XONG||window.HONG'); print(t.evaluate("window.HONG||'ok'")); t.evaluate(SAN)
    a, d = (300, 649) if DT else (800, 450); k = 4 if DT else 2; im = Image.new('RGB', (a * k, d * -(-len(CA) // k)))
    for n, (ten, js, cho) in enumerate(CA):
        t.evaluate("()=>{TROI.dat(null);document.querySelector('#bao').innerHTML=''}"); t.evaluate('async()=>{' + js + '}')
        if cho: t.wait_for_function(cho, polling=30); t.wait_for_timeout(500)
        t.evaluate('()=>{game.camera(1,true);game.camera(1,true);for(let i=0;i<30;i++)TROI.di(.1,game.ng);CANH.ve(.6)}')
        f = f'{RA}/{DAU}_{ten}.png'; t.screenshot(path=f); im.paste(Image.open(f).convert('RGB').resize((a, d)), (n % k * a, n // k * d)); im.save(f'{RA}/{DAU}.png'); print(ten, loi[-2:], flush=True)
        if cho: t.evaluate('()=>window.CHO')
    print('loi', loi[:5]); b.close()
