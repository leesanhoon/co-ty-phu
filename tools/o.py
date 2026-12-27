# Vẽ mặt 36 ô bàn cờ: asset/o/<i>.png. Ô 0 là góc xuất phát (dưới phải), đi theo chiều kim đồng hồ.
import os, json, math
from PIL import Image, ImageDraw, ImageFont
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
O = G + '/asset/o'; os.makedirs(O, exist_ok=True)
F = os.path.expanduser('~/douyin-vi/fonts/BeVietnamPro-')
eb = lambda s: ImageFont.truetype(F + 'ExtraBold.ttf', s)
bd = lambda s: ImageFont.truetype(F + 'Bold.ttf', s)
KEM, MUC = (246, 236, 214), (52, 36, 26)
# (tên, giá, màu) ; giá None = ô đặc biệt (tên, dòng phụ, biểu tượng)
O_BAN = [
 ('XUẤT PHÁT', 'Nhận 200 triệu', 'di'),
 ('Bến Ninh Kiều', 60, '#2f8f5b'), ('Chợ nổi\nCái Răng', 60, '#2f8f5b'), ('LỘC TRỜI', 'Rút 1 thẻ', 'loc'), ('Vườn dừa\nBến Tre', 80, '#2f8f5b'),
 ('Bến phà\nVàm Cống', 200, None), ('Làng hoa\nSa Đéc', 100, '#7bbf3a'), ('Tiền điện', 'Trả 100 triệu', 'dien'), ('Rừng tràm\nTrà Sư', 120, '#7bbf3a'),
 ('KẸT XE', 'Ghé qua thì\nkhông sao', 'ket'),
 ('Hàng Mã', 140, '#d9782d'), ('Tạ Hiện', 140, '#d9782d'), ('KHÍ VẬN', 'Rút 1 thẻ', 'van'), ('Hàng Đào', 160, '#d9782d'),
 ('Ga\nHà Nội', 200, None), ('Đồng Xuân', 180, '#b8323a'), ('Thuế\nmặt bằng', 'Trả 150 triệu', 'thue'), ('Tràng Tiền', 200, '#b8323a'),
 ('QUÁN CÓC', 'Nghỉ chân,\nuống trà đá', 'coc'),
 ('Chợ\nĐông Ba', 220, '#7a4fa3'), ('Lê Lợi\nHuế', 220, '#7a4fa3'), ('LỘC TRỜI', 'Rút 1 thẻ', 'loc'), ('Vỹ Dạ', 240, '#7a4fa3'),
 ('Ga\nĐà Nẵng', 200, None), ('Trần Phú\nHội An', 260, '#e0a81c'), ('Tiền nước', 'Trả 100 triệu', 'nuoc'), ('Chùa Cầu', 280, '#e0a81c'),
 ('THỔI CÒI', 'Tới ô Kẹt xe', 'coi'),
 ('Bùi Viện', 300, '#2b7fb8'), ('Chợ Lớn', 300, '#2b7fb8'), ('KHÍ VẬN', 'Rút 1 thẻ', 'van'), ('Lê Lợi\nSài Gòn', 320, '#2b7fb8'),
 ('Bến\nBạch Đằng', 200, None), ('Đồng Khởi', 350, '#1f3f7a'), ('Thuế\nxa xỉ', 'Trả 200 triệu', 'thue'), ('Nguyễn Huệ', 400, '#1f3f7a'),
]
assert len(O_BAN) == 36
def giua(d, y, s, f, fill, W, cach=1.12):
    for dong in s.split('\n'):
        w = d.textlength(dong, font=f)
        assert w < W - 24, (dong, w, W)
        d.text(((W - w) / 2, y), dong, font=f, fill=fill); y += int(f.size * cach)
    return y
def bieu(d, k, cx, cy, r, c):
    L = max(6, int(r * .13)); do = '#c2362b'
    if k == 'loc':  # bao lì xì
        d.rounded_rectangle((cx - r * .68, cy - r, cx + r * .68, cy + r), r * .12, fill=do); d.pieslice((cx - r * .68, cy - r * 1.5, cx + r * .68, cy - r * .1), 0, 180, fill='#a32a21')
        d.ellipse((cx - r * .3, cy - r * .42, cx + r * .3, cy + r * .18), fill='#f0c04a'); d.rectangle((cx - r * .1, cy - r * .22, cx + r * .1, cy - r * .02), fill=do)
    elif k == 'van':  # đồng tiền lỗ vuông
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill='#c9962e'); d.ellipse((cx - r * .84, cy - r * .84, cx + r * .84, cy + r * .84), outline='#7d5a16', width=L)
        d.rectangle((cx - r * .3, cy - r * .3, cx + r * .3, cy + r * .3), fill=KEM, outline='#7d5a16', width=L)
    elif k == 'dien':
        d.polygon([(cx + r * .25, cy - r), (cx - r * .6, cy + r * .15), (cx - r * .05, cy + r * .15), (cx - r * .25, cy + r), (cx + r * .6, cy - r * .2), (cx + r * .05, cy - r * .2)], fill='#e0a81c')
    elif k == 'nuoc':
        d.ellipse((cx - r * .62, cy - r * .25, cx + r * .62, cy + r), fill='#2b7fb8'); d.polygon([(cx, cy - r), (cx - r * .56, cy + r * .15), (cx + r * .56, cy + r * .15)], fill='#2b7fb8')
    elif k == 'thue':  # tờ hoá đơn
        d.rectangle((cx - r * .65, cy - r, cx + r * .65, cy + r), fill='white', outline=MUC, width=L)
        for i in range(4): d.line((cx - r * .4, cy - r * .6 + i * r * .36, cx + r * (.4 if i < 3 else 0), cy - r * .6 + i * r * .36), fill=MUC if i else do, width=L)
    elif k == 'di':  # mũi tên sang trái
        d.polygon([(cx - r, cy), (cx - r * .1, cy - r * .8), (cx - r * .1, cy - r * .32), (cx + r, cy - r * .32), (cx + r, cy + r * .32), (cx - r * .1, cy + r * .32), (cx - r * .1, cy + r * .8)], fill=do)
    elif k == 'ket':  # đèn giao thông
        d.rounded_rectangle((cx - r * .42, cy - r, cx + r * .42, cy + r), r * .2, fill=MUC)
        for i, m in enumerate(('#e0453a', '#e8b52c', '#4a8f54')): d.ellipse((cx - r * .24, cy - r * .86 + i * r * .6, cx + r * .24, cy - r * .38 + i * r * .6), fill=m)
    elif k == 'coc':  # ly trà đá
        d.polygon([(cx - r * .6, cy - r * .8), (cx + r * .6, cy - r * .8), (cx + r * .42, cy + r), (cx - r * .42, cy + r)], fill='#d99a3c', outline=MUC)
        d.line((cx + r * .1, cy + r * .6, cx + r * .5, cy - r * 1.3), fill=do, width=L)
        for a, b in ((-.3, -.5), (.12, -.35), (-.1, -.05)): d.rectangle((cx + r * a, cy + r * b, cx + r * (a + .3), cy + r * (b + .3)), fill='#f6e3bd')
    elif k == 'coi':
        d.ellipse((cx - r * .9, cy - r * .5, cx + r * .4, cy + r * .8), fill='#2b7fb8'); d.rectangle((cx - r * .25, cy - r * .5, cx + r, cy - r * .02), fill='#2b7fb8'); d.ellipse((cx - r * .5, cy - r * .1, cx, cy + r * .4), fill=KEM)
for i, (ten, gia, m) in enumerate(O_BAN):
    goc = i % 9 == 0; W, H = (900, 900) if goc else (600, 900)
    im = Image.new('RGB', (W, H), KEM); d = ImageDraw.Draw(im)
    d.rectangle((14, 14, W - 15, H - 15), outline=(150, 118, 78), width=6)
    if goc:
        bieu(d, m, W / 2, 330, 190, MUC); giua(d, 580, ten, eb(116), MUC, W); giua(d, 722, gia, bd(56), MUC, W)
    elif isinstance(gia, int):
        d.rectangle((14, 14, W - 15, 190), fill=m or MUC)
        if m is None: giua(d, 62, 'BẾN XE', eb(64), KEM, W)
        f = eb(98 if max(len(x) for x in ten.split('\n')) <= 8 else 80)
        n = ten.count('\n') + 1; giua(d, 445 - n * f.size * .6, ten, f, MUC, W)
        d.line((W / 2 - 90, 655, W / 2 + 90, 655), fill=(150, 118, 78), width=6)
        giua(d, 700, f'{gia} tr', eb(92), '#a32a21', W)
    else:
        bieu(d, m, W / 2, 265, 130, MUC); f = eb(88); n = ten.count('\n') + 1
        giua(d, 580 - n * f.size * .6, ten, f, MUC, W); giua(d, 740, gia, bd(56), MUC, W)
    im.save(f'{O}/{i}.png')
json.dump([dict(ten=t.replace('\n', ' '), gia=g if isinstance(g, int) else None, mau=m if isinstance(g, int) else None, phu=None if isinstance(g, int) else g) for t, g, m in O_BAN], open(G + '/design/o.json', 'w'), ensure_ascii=False, indent=1)
s = Image.new('RGB', (9 * 210, 4 * 310), '#333')
for i in range(36): t = Image.open(f'{O}/{i}.png'); t.thumbnail((205, 300)); s.paste(t, (i % 9 * 210, i // 9 * 310))
s.save(G + '/asset/o_bang.png'); print('ok')
