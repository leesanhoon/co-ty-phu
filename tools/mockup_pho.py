# Mockup 2 - con phố là bàn cờ: blender -b --python tools/mockup_pho.py -- <thư mục ra> <rộng> <mẫu/điểm> di,mua,tuyen
# Dùng lại phần vật liệu, nạp mẫu, nhà tự dựng của mockup.py (tới trước mục "bàn cờ").
import os
__file__ = os.path.abspath(__file__)
exec(open(os.path.join(os.path.dirname(__file__), 'mockup.py')).read().split('# ---------- bàn cờ')[0])
C = S.collection; NUA = 19.5; DUONG = 3.0; NHA = 4.9; BUOC = 3.6; HE = .12
FB = os.path.expanduser('~/douyin-vi/fonts/BeVietnamPro-ExtraBold.ttf')
U = [(-1, 0), (0, 1), (1, 0), (0, -1)]; N = [(0, -1), (-1, 0), (0, 1), (1, 0)]   # hướng đi (theo kim đồng hồ), bên trái = dãy ngoài
def vt(k, s, d): return U[k][0] * s + N[k][0] * (NUA + d), U[k][1] * s + N[k][1] * (NUA + d)
def goc_di(k): return math.degrees(math.atan2(U[k][1], U[k][0])) - 90
def quay(k, ben): return goc_di(k) + (90 if ben > 0 else -90)                       # mặt nhà quay ra đường

# ---------- môi giới: một tay mời vào nhà, một tay ôm bảng
giay = vl('giay', (.92, .9, .84), .6); bia = vl('bia', (.35, .06, .04), .5)
def moi_chao(moi):
    a = next(o for o in moi if o.type == 'ARMATURE'); W = a.matrix_world.to_3x3().normalized(); B = a.pose.bones
    xuong = lambda t: next(b for b in B if b.name.startswith(t))
    def huong(t, dau, v2):
        v = W @ (dau.head - t.head); q = W.inverted() @ v.rotation_difference(Vector(v2)).to_matrix() @ W
        t.matrix = Matrix.Translation(t.head) @ q.to_4x4() @ Matrix.Translation(-t.head) @ t.matrix; bpy.context.view_layer.update()
    for ph in 'lr':
        t, c_, h = xuong(f'upperarm_{ph}_'), xuong(f'lowerarm_{ph}_'), xuong(f'hand_{ph}_'); x = 1 if (W @ (h.head - t.head)).x > 0 else -1
        if x > 0: huong(t, c_, (.62, -.2, -.72)); huong(c_, h, (.86, -.42, .22))
        else: huong(t, c_, (-.2, .02, -1)); huong(c_, h, (.35, -.9, .12)); p = a.matrix_world @ h.head
    u = (a.matrix_world @ xuong('head_end').head).z / 1.85
    o = hop(C, (.23 * u, .015 * u, .32 * u), p + Vector((.03, -.07, .1)) * u, bia, (R(-20), 0, 0)); o.name = 'Object_6_bang'; moi.append(o)
    o = hop(C, (.2 * u, .01 * u, .28 * u), p + Vector((.03, -.058, .1)) * u, giay, (R(-20), 0, 0)); o.name = 'Object_6_giay'; moi.append(o)
sys.path.append(os.path.dirname(__file__)); from dang_nu import dang_nu
nap('moigioi', 'f4b22e', 'z', 1.66, dang=dang_nu)

# ---------- nhà miền Tây tự dựng
mt = lambda n, c: vl(n, van='painted_plaster_wall', co=.45, nhuom=c)
nha_ha('mt1', 2.7, 1.8, .35, 3.6, mt('mt1', (.5, .95, .9)), ngoi, xanhgo, False); nha_ha('mt2', 2.5, 1.8, 1.2, 3.6, mt('mt2', (1.2, 1.1, .8)), ngoi, xanhgo, False)
DAY = {0: (['mt2', 'mt1', 'mt2', 'mt1', 'nhasan', 'mt2', 'mt1'], ['mt1', 'mt2', 'mt1', 'mt2']), 1: (['sg1', 'sg4', 'sg2', 'sg3', 'sg1', 'sg2', 'sg4'], ['sg3', 'sg1', 'sg4', 'sg2']),
       2: (['ha1', 'ha2', 'ha3', 'ha1', 'ha2', 'ha3', 'ha1'], ['ha2', 'ha1', 'ha3', 'ha2']), 3: (['pc1', 'hn3', 'pc2', 'pc4', 'hn1', 'pc3', 'hn2'], ['pc3', 'pc4', 'pc1', 'pc2'])}
KHU = {0: (('DÃY TRỌ THẦY BA GÀ', 2), ('TRẠI RẮN MIỆT VƯỜN', 2), ('NHÀ VƯỜN BÔ LÃO', 3)), 1: (('HẺM BÁNH MÌ PÍU', 2), ('PHÒNG THU CẢM CÚM', 2), ('BIỆT THỰ MÊ XE', 3)),
       2: (('ĐỒI MÍT ƯỚT', 3), ('XÓM 10 CÚP', 4)), 3: (('HẦM BOM XỊT', 2), ('XÓM NHÍM GÁY', 2), ('KHU PHỐ AN LIỂNG', 3))}
QUANH = {0: ('VÉ SỐ', 'QUÁN NHẬU'), 1: ('CƠM TẤM', 'CẦM ĐỒ'), 2: ('THẦY BÓI', 'XE ÔM'), 3: ('NET CỎ', 'XIÊN BẨN')}
THAN = {'pc': 2.0, 'ha': 1.6, 'mt': 1.8}                                             # nửa chiều sâu thân nhà (không tính mái hiên)

# ---------- đất, đường
nhua = vl('nhua', van='asphalt_02', co=.2, nhuom=(.7, .68, .68)); he = vl('he', van='patterned_paving_02', co=.35, nhuom=(1.1, 1.0, .9)); co_ = vl('co', van='leafy_grass', co=.25, nhuom=(.85, 1, .6)); san = vl('san', van='precast_stone_paving', co=.22, nhuom=(1.9, 1.75, 1.5)); bun = vl('bun', van='brown_mud_leaves_01', co=.25)
nuoc = vl('nuoc', (.09, .15, .11), .07); n, l = nuoc.node_tree.nodes, nuoc.node_tree.links; tc = n.new('ShaderNodeTexCoord'); ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 1.4; ns.inputs['Detail'].default_value = 6; bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .16; l.new(tc.outputs['Object'], ns.inputs[0]); l.new(ns.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], n['Principled BSDF'].inputs['Normal'])
vach = vl('vach', (.82, .8, .72), .7); den_nhua = vl('oden', van='asphalt_02', co=.2, nhuom=(.45, .44, .45))
I, E, X = NUA - DUONG, NUA + DUONG, NUA + 13
hop(C, (400, 400, .2), (0, 200 - X, -.12), co_); hop(C, (2 * E, 2 * E, .2), (0, 0, -.1), nhua); hop(C, (2 * I, 2 * I, .3), (0, 0, HE - .15), he, vat=.03)
for s in (-1, 1): hop(C, (2 * X, X - E, .3), (0, s * (X + E) / 2, HE - .15), he, vat=.03); hop(C, (X - E, 2 * E, .3), (s * (X + E) / 2, 0, HE - .152), he, vat=.03)
hop(C, (400, 90, .1), (0, -X - 45, -.5), nuoc); hop(C, (2 * X, .5, .9), (0, -X, -.25), san, vat=.05)
hop(C, (16, 16, .1), (0, 0, HE - .02), co_); tru(C, 6.6, .3, (0, 0, HE - .08), san, canh=80); tru(C, 6.2, .3, (0, 0, HE - .07), nuoc, canh=80); tru(C, 2.6, .4, (0, 0, HE - .05), co_, canh=40); None
if os.environ.get('GIUA') == 'lm81': nap('lm81', 'cf68d0', 'z', float(os.environ.get('CAO', 17))); dat('lm81', 0, 0, HE + .14, 0, 1)
else: dat('thaprua', 0, 0, HE + .14, 25, 1.05)

# ---------- chữ, biển số, vạch ô
def chu(s, vtri, xoay, co, m, day_=.004):
    t = bpy.data.curves.new('c', 'FONT'); t.body = s; t.font = bpy.data.fonts.load(FB, check_existing=True); t.size = co; t.align_x = t.align_y = 'CENTER'; t.extrude = day_; t.materials.append(m); o = bpy.data.objects.new('c', t); o.location = vtri; o.rotation_euler = xoay; C.objects.link(o)
trg = vl('chutrang', (.95, .93, .88), .5); xanhmen = vl('xanhmen', (.01, .07, .3), .25); sat = vl('sat', (.03, .03, .03), .5)
CHU = {'H': vl('cam', (.75, .2, .03), .55), 'L': vl('lam', (.03, .22, .6), .55), 'M': vl('luc', (.04, .33, .11), .55), 'T': vl('tim', (.25, .08, .45), .55)}
VUNG = [vl('v0', (.05, .4, .16), .6), vl('v1', (.72, .1, .06), .6), vl('v2', (.85, .5, .04), .6), vl('v3', (.04, .28, .62), .6)]
SOHUU = {2: 'L', 4: 'M', 7: 'H', 9: 'T', 12: 'L', 16: 'M', 19: 'H', 22: 'L', 24: 'M', 25: 'H', 28: 'T'}; BAN = 27
MAUKHU = [vl(f'khu{i}', c, .5) for i, c in enumerate(((.05, .4, .16), (.35, .42, .03), (.02, .32, .32), (.75, .25, .03), (.3, .07, .45), (.6, .02, .02), (.02, .36, .2), (.04, .2, .5), (.2, .2, .22), (.42, .2, .06), (.55, .015, .03)))]
vangk = vl('vangkhu', (1, .76, .2), .4)
def o_so(so): k, i = divmod(so - 1, 7); return k, -10.8 + 3.6 * i, 1, i
def dat_nha(ten, k, s, ben):
    c = KHO[ten]; q = quay(k, ben); vs = [v.co for o in c.objects if o.type == 'MESH' for v in o.data.vertices]
    if ten[:2] in THAN: sc = {'pc': 1.4, 'ha': 1.2, 'mt': 1.25}[ten[:2]]; sc = min(sc, 3.55 / max(o.dimensions.x for o in c.objects if o.type == 'MESH')); truoc = THAN[ten[:2]] * sc; mep = NHA - .85 * sc; cao = 1.78 * sc
    elif ten == 'nhasan': sc = .76; truoc = -min(v.y for v in vs) * sc; mep = NHA - .1; cao = 2.2
    else: sc = 1.5; truoc = -min(v.y for v in vs) * sc; mep = NHA - .06; cao = 2.75
    dat(ten, *vt(k, s, ben * (NHA + truoc)), HE, q, sc); return q, mep, cao
def o_dung(k, s, ben, m, vien, t, co_chu):
    x, y = vt(k, s, ben * 1.5); th = R(goc_di(k)); tay = Vector((U[k][0], U[k][1], 0)); hop(C, (2.3, 1.62, .012), (x, y, .004), m or vach, (0, 0, th))
    if not m: hop(C, (2.14, 1.46, .014), (x, y, .006), den_nhua, (0, 0, th))
    hop(C, (2.14, .16, .016), Vector((x, y, .008)) - tay * .65, vien, (0, 0, th)); nx, ny = vt(k, s, ben * (2.2 if t.isdigit() else 1.5)); chu(t, (nx + tay.x * .08, ny + tay.y * .08, .02), (0, 0, th), co_chu * (.8 if t.isdigit() else 1), trg, .001)
def cong(k, s, ten, m):
    th = R(goc_di(k)); tay = Vector((U[k][0], U[k][1], 0)); rong = max(4.6, .43 * len(ten) + .5)
    for b in (-1, 1):
        x, y = vt(k, s, b * 3.2); hop(C, (.34, .34, 5.3), (x, y, HE + 2.65), m, (0, 0, th), .03); hop(C, (.5, .5, .5), (x, y, HE + .25), san, (0, 0, th), .03); hop(C, (.46, .46, .12), (x, y, HE + 4.55), vangk, (0, 0, th), .02)
    x, y = vt(k, s, 0); hop(C, (6.74, .2, .16), (x, y, HE + 4.6), vangk, (0, 0, th), .02); hop(C, (6.74, .24, .8), (x, y, HE + 5.08), m, (0, 0, th), .03); hop(C, (6.9, .5, .1), (x, y, HE + 5.53), ngoi, (0, 0, th), .02)
    co = min(.56, 6.2 / (.66 * len(ten)))
    for d, xo in ((-1, 0), (1, 180)): chu(ten, Vector((x, y, HE + 5.08)) + tay * d * .125, (R(90), 0, th + R(xo)), co, vangk)
kimv = vl('kimvang', (1, .62, .12), .22, 1)
def cup(x, y, z, th, c=1):
    hop(C, (.34 * c, .34 * c, .14 * c), (x, y, z + .07 * c), den_, (0, 0, th), .015); tru(C, .05 * c, .2 * c, (x, y, z + .24 * c), kimv, canh=20)
    tru(C, .08 * c, .36 * c, (x, y, z + .5 * c), kimv, r2=.21 * c, canh=28); tru(C, .23 * c, .04 * c, (x, y, z + .69 * c), kimv, canh=28)
    for b in (-1, 1):
        d = [(b * (.17 + .13 * math.sin(math.pi * i / 8)) * c, (.36 + .28 * i / 8) * c) for i in range(9)]
        day(C, [(x + u * math.cos(th), y + u * math.sin(th), z + h) for u, h in d], .022 * c, kimv)
dem = 0
for k in range(4):
    i = 0
    for ten, n in KHU[k]:
        cong(k, -12.6 + 3.6 * i + (-.2 if i == 0 else 0), ten, MAUKHU[dem])
        if 'CÚP' in ten:
            for j in range(10): cup(*vt(k, -12.6 + 3.6 * i, -2.97 + .66 * j), HE + 5.58, R(goc_di(k)), 1.15)
        for j in range(i, i + n):
            so = k * 7 + j + 1; s = o_so(so)[1]; chu_nha = SOHUU.get(so); q, mep, cao = dat_nha(DAY[k][0][j], k, s, 1); qr = R(q); th = R(goc_di(k)); tay = Vector((U[k][0], U[k][1], 0))
            x, y = vt(k, s, mep); f = Vector((math.sin(qr), -math.cos(qr), 0))
            hop(C, (.86, .05, .58), (x, y, cao + .12), trg, (0, 0, qr), .012); hop(C, (.8, .06, .52), (x, y, cao + .12), xanhmen, (0, 0, qr), .012); chu(str(so), Vector((x, y, cao + .12)) + f * .034, (R(90), 0, qr), .44, trg)
            zb = 3.6; ds = s + 1.2; x, y = vt(k, ds, NHA - .75); day(C, [(*vt(k, ds, NHA + .3), zb + .47), (*vt(k, ds, NHA - 1.3), zb + .47)], .025, sat)
            hop(C, (1.06, .06, .8), (x, y, zb), trg, (0, 0, th), .015); hop(C, (.98, .07, .72), (x, y, zb), xanhmen, (0, 0, th), .015); chu(str(so), Vector((x, y, zb)) - tay * .04, (R(90), 0, th), .62, trg)
            if chu_nha: hop(C, (.86, .03, 1.05), (x, y, zb - .98), CHU[chu_nha], (0, 0, th)); chu(chu_nha, Vector((x, y, zb - .95)) - tay * .02, (R(90), 0, th), .62, trg)
            o_dung(k, s, 1, CHU.get(chu_nha), MAUKHU[dem], str(so), .95)
        i += n; dem += 1
    for j, ten in enumerate(DAY[k][1]):                                               # dãy trong: hai hàng quán, hai nhà dân
        s = -5.4 + 3.6 * j; q, mep, cao = dat_nha(ten, k, s, -1)
        if j not in (0, 3): continue
        t = QUANH[k][j // 3]; qr = R(q); f = Vector((math.sin(qr), -math.cos(qr), 0)); th = R(goc_di(k)); tay = Vector((U[k][0], U[k][1], 0)); m = VUNG[(k + j) % 4]
        x, y = vt(k, s, -(mep - .12)); hop(C, (3.0, .08, .72), (x, y, cao + .3), m, (0, 0, qr), .02); chu(t, Vector((x, y, cao + .3)) + f * .05, (R(90), 0, qr), min(.5, 2.7 / (.68 * len(t))), trg)
        x, y = vt(k, s - .6, -(NHA - .9)); hop(C, (1.5, .08, .62), (x, y, 3.6), m, (0, 0, th), .02); chu(t, Vector((x, y, 3.6)) - tay * .05, (R(90), 0, th), min(.36, 1.35 / (.68 * len(t))), trg)
        o_dung(k, s, -1, None, vangk, t, min(.5, 2.0 / (.68 * len(t))))
for k, (t, p) in enumerate((('XUẤT PHÁT', 'nhận 200 tr'), ('KẸT XE', 'ghé qua'), ('QUÁN CÓC', 'nghỉ chân'), ('THỔI CÒI', 'tới Kẹt xe'))):
    x, y = vt(k, -NUA, 0); th = R(goc_di(k)); hop(C, (5.4, 5.4, .012), (x, y, .004), trg, (0, 0, th)); hop(C, (5.1, 5.1, .014), (x, y, .006), do_ if k == 0 else den_nhua, (0, 0, th)); tay = Vector((U[k][0], U[k][1], 0))
    chu(t, Vector((x, y, .02)) + tay * .5, (0, 0, th), .82, trg, .001); chu(p, Vector((x, y, .02)) - tay * .7, (0, 0, th), .55, trg, .001)

# ---------- môi giới + bảng bán nhà ở căn đang dừng, và ở vài căn chưa có chủ
def moi_gioi(so, lech, bang=True, nguoi=True):
    k, s, ben, j = o_so(so); q = quay(k, ben); x, y = vt(k, s + lech, ben * 3.35)
    if nguoi: dat('moigioi', x, y, HE, q, 1)
    if bang:
        x, y = vt(k, s - ben * 1.25, ben * 3.35); f = Vector((math.sin(R(q)), -math.cos(R(q)), 0)); hop(C, (.8, .05, 1.0), (x, y, HE + .52), do_, (R(-8), 0, R(q)), .015)
        for i, t in enumerate(('NHÀ', 'BÁN')): chu(t, Vector((x, y, HE + .72 - i * .34)) + f * (.05 if i else .008), (R(82), 0, R(q)), .3, trg)
moi_gioi(BAN, -.35)
for so in range(1, 29):
    if so not in SOHUU and so != BAN: moi_gioi(so, 0, True, False)
# quân đi
QUAN = lambda t, so, xo, co=1: dat(t, *vt(o_so(so)[0], o_so(so)[1], o_so(so)[2] * .95), .02, goc_di(o_so(so)[0]) + xo, co)

# ---------- đồ phố, dây điện, cây, công trình
dd = vl('daydien', (.02, .02, .02), .6)
for k in (1, 3):
    for ben in (1,):
        ss = (-13.6, -1.8, 13.4)
        for s in ss: dat('cot', *vt(k, s, ben * 3.75), HE, 0, 1.35)
        for a, b in zip(ss, ss[1:]):
            for q in range(5): d = ben * 3.75 + (q - 2) * .26; z = 6.85 - (q % 2) * .35; day(C, vong((*vt(k, a, d), z), (*vt(k, b, d), z), .35 + q * .07), .014, dd)
for k, s, ben, t, c in ((3, -3.4, -1, 'du', 1), (3, 5.9, -1, 'xoi', 1), (3, 8.6, -1, 'rau', .55), (3, -9.0, 1, 'vespa', 1.7), (1, -1.8, -1, 'xenuoc', 1), (1, 3.4, -1, 'du', 1), (0, 3.4, -1, 'du', 1)): dat(t, *vt(k, s, ben * 3.75), HE, quay(k, ben), c)
for k, s in ((3, -3.4), (1, 3.4), (0, 3.4)):
    for i in range(4): x, y = vt(k, s, -3.75); dat('ghenhua', x + .55 * math.cos(i * 1.57 + .5), y + .55 * math.sin(i * 1.57 + .5), HE, i * 40)
dat('q_banhmi', *vt(1, -9.0, 3.6), HE, quay(1, 1)); dat('q_ganh', *vt(3, 10.6, -3.7), HE, 60)
for k in (2,):                                                                       # đèn lồng ngang phố Hội An
    for s in (-9.9, .9, 4.5, 8.1):
        p = vong((*vt(k, s, 4.6), 4.3), (*vt(k, s, -4.6), 4.3), .6, 10); day(C, p, .015, dd)
        for j, q in enumerate(p[1:-1]): dat(f'den{j % 4 + 1}', q[0], q[1], q[2] - .85, 0, 1.35)
for x, y in ((-12.5, -12.5), (12.5, -12.5), (-12.5, 12.5), (12.5, 12.5), (6.2, 6.2), (-6.4, 6.0), (6.3, -6.2)): dat('da', x, y, HE, x * 17 + y, .95)
rd = random.Random(3)
dat('khuevan', 34, 14.5, HE, -90, 1.25); dat('mieu', 0, 41, HE, 0, 1.0); dat('nhatho', -45, 6, HE, 90, 1.05); dat('motcot', 34, -17.5, HE, -90, .9)
for x, y in ((-29.5, 29), (-24, 31), (29.5, 29), (24, 31), (-33, 19), (-33.5, -16), (-33, -21)): dat('da', x, y, HE, x * 7, 1.0)
for x in (-31, -26, -21, -15.5, 15.5, 21, 26, 31): dat('dua', x, -30.5 + rd.uniform(-2, 1), HE, x * 23, rd.uniform(.9, 1.3))
for x in (-28, -18, 18, 24): dat('chuoi', x, -28.5, HE, x * 9, 1)
for x, y, t, xo in ((-17, -39, 'thuyen', 8), (-6, -38.5, 'ghe', 80), (0, -40, 'ghe', 97), (6, -38.6, 'ghe', 88), (15, -40, 'thuyen', 170)): dat(t, x, y, -.85 if t == 'thuyen' else -.73, xo, 1.15)
for sd in (-1, 1):
    for y in range(-30, 60, 5):
        for g in range(3):
            if not (sd < 0 and g == 0 and -8 < y < 20): dat('da', sd * (39 + g * 7 + rd.uniform(-1.5, 1.5)) if not (sd < 0 and -8 < y < 20) else -62 - g * 6, y + rd.uniform(-1.5, 1.5), -.05, rd.uniform(0, 360), rd.uniform(1, 1.5))
for g in range(4):
    for x in range(-60, 61, 5): dat('da', x + rd.uniform(-1.5, 1.5), 52 + g * 8, -.05, rd.uniform(0, 360), rd.uniform(1.1, 1.7))

# ---------- ánh sáng, máy quay
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links; e = n.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{G}/asset/van/kloofendal_48d_partly_cloudy_puresky.hdr'); l.new(e.outputs[0], n['Background'].inputs[0]); n['Background'].inputs[1].default_value = .75
s = bpy.data.lights.new('nang', 'SUN'); s.energy = 3.6; s.angle = .025; s.color = (1, .88, .7); so = bpy.data.objects.new('nang', s); C.objects.link(so); so.rotation_euler = Vector((.5, .42, -.76)).to_track_quat('-Z', 'Y').to_euler()
cam = bpy.data.cameras.new('c'); cam.clip_end = 600; co = bpy.data.objects.new('c', cam); C.objects.link(co); S.camera = co
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.max_bounces = 5; S.cycles.transparent_max_bounces = 16; S.cycles.sample_clamp_indirect = 4; S.render.use_persistent_data = True
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .4
S.render.resolution_x = RONG; S.render.resolution_y = RONG * 9 // 16; S.render.image_settings.file_format = 'PNG'
os.makedirs(RA, exist_ok=True)
sB = o_so(BAN)[1]
MAY = {'di': ((*vt(3, -2.8, .1), 4.3), (*vt(3, 4.6, 0), 3.2), 20), 'cup': ((*vt(2, -8.6, .2), 3.6), (*vt(2, -1.8, 0), 4.2), 24), 'mua': ((*vt(3, sB - 2.7, -3.0), 2.6), (*vt(3, sB + .1, 4.2), .95), 24), 'tuyen': ((0, -62, 55), (0, -3.6, 0), 35)}
for v in GOC.split(','):
    qs = [QUAN('q_xichlo', 24 if v == 'di' else BAN, 180, .95), QUAN('q_cub', 27 if v == 'di' else 22, 90), QUAN('q_aodai', 18, 180), QUAN('q_cub', 3, 90)]
    if v == 'di': qs += [dat('xx1', *vt(3, 8.3, -.5), .02, 24, .8), dat('xx2', *vt(3, 8.9, -1.6), .02, -17, .8)]
    p, t, f = MAY[v]; cam.lens = f; co.location = p; co.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    if v == 'tuyen':
        import json; from bpy_extras.object_utils import world_to_camera_view as wv; bpy.context.view_layer.update()
        o2 = lambda k, s, d, z: [round(q, 4) for q in wv(S, co, Vector((*vt(k, s, d), z)))[:2]]; D = dict(nha=[], khu=[], quan=[]); a = 0
        for so in range(1, 29): k, s_, _, _ = o_so(so); D['nha'].append([so, SOHUU.get(so, ''), *o2(k, s_, NHA + 2.2, 5.5)])
        for k in range(4):
            i = 0
            for t, n_ in KHU[k]: m_ = MAUKHU[a].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:3]; D['khu'].append([t, k, [round(255 * q ** (1 / 2.2)) for q in m_], *o2(k, -10.8 + 3.6 * (i + (n_ - 1) / 2), NHA + 6.5, 2)]); i += n_; a += 1
            for j in (0, 1): D['quan'].append([QUANH[k][j], *o2(k, -5.4 + 10.8 * j, -NHA - 2, 5)])
        open(f'{RA}/diem.js', 'w').write('window.DIEM=' + json.dumps(D, ensure_ascii=False))
    S.render.filepath = f'{RA}/{v}.png'; bpy.ops.render.render(write_still=True); print('MOCKUP XONG', v, flush=True)
    for o in qs: bpy.data.objects.remove(o)
