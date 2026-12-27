# Ghép ảnh xem trước của các mẫu Sketchfab thành bảng: bang_anh.py ra.png uid uid ...
import json, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'asset')
allm = json.load(open(S + '/tim.json'))
os.makedirs(S + '/anh', exist_ok=True)
def th(m):
    p = f"{S}/anh/{m['uid'][:6]}.jpg"
    if not os.path.exists(p):
        try:
            d = urllib.request.urlopen(urllib.request.Request(m['thumb'], headers={'User-Agent': 'Mozilla/5.0'}), timeout=40).read()
            open(p, 'wb').write(d)
        except Exception as e:
            print('LOI', m['uid'][:6], e); return None
    return p
out, ids = sys.argv[1], sys.argv[2:]
if ids[0].startswith('by='):
    ids = [k[:6] for k, v in allm.items() if v['by'] == ids[0][3:]] + ids[1:]
ms = []
for i in ids:
    m = next((v for k, v in allm.items() if k.startswith(i)), None)
    if m: ms.append(m)
    else: print('khong co', i)
with ThreadPoolExecutor(6) as ex: ps = list(ex.map(th, ms))
W, H, C = 320, 205, 6
im = Image.new('RGB', (W * C, H * ((len(ms) + C - 1) // C)), '#222'); d = ImageDraw.Draw(im)
for i, (m, p) in enumerate(zip(ms, ps)):
    x, y = i % C * W, i // C * H
    if p:
        t = Image.open(p).convert('RGB'); t.thumbnail((W, 180)); im.paste(t, (x, y))
    d.text((x + 3, y + 184), f"{m['uid'][:6]} {m['name'][:32]} {m['faces']}".encode('ascii', 'replace').decode(), fill='white')
im.save(out); print(out, len(ms))
