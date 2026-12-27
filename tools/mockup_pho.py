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
nap('moigioi', 'a46bc9', 'z', 1.8, giu=['Object_6'], dang=moi_chao)

# ---------- nhà miền Tây tự dựng
mt = lambda n, c: vl(n, van='painted_plaster_wall', co=.45, nhuom=c)
nha_ha('mt1', 2.7, 1.8, .35, 3.6, mt('mt1', (.5, .95, .9)), ngoi, xanhgo, False); nha_ha('mt2', 2.5, 1.8, 1.2, 3.6, mt('mt2', (1.2, 1.1, .8)), ngoi, xanhgo, False)
DAY = {0: (['mt2', 'mt1', 'nhasan', 'mt2', 'mt1'], ['mt1', 'mt2', 'hn4', 'mt1', 'mt2']), 1: (['pc1', 'hn3', 'pc2', 'pc4', 'hn1'], ['pc3', 'pc4', 'hn2', 'pc1', 'pc2']),
       2: (['ha1', 'ha2', 'ha3', 'ha1', 'ha2'], ['ha2', 'ha1', 'ha2', 'ha3', 'ha1']), 3: (['sg1', 'sg4', 'sg2', 'sg3', 'sg1'], ['sg2', 'sg3', 'sg1', 'sg4', 'sg2'])}
THAN = {'pc': 2.0, 'ha': 1.6, 'mt': 1.8}                                             # nửa chiều sâu thân nhà (không tính mái hiên)

# ---------- đất, đường
nhua = vl('nhua', van='asphalt_02', co=.2, nhuom=(.7, .68, .68)); he = vl('he', van='patterned_paving_02', co=.35, nhuom=(1.1, 1.0, .9)); co_ = vl('co', van='leafy_grass', co=.25, nhuom=(.85, 1, .6)); san = vl('san', van='precast_stone_paving', co=.22, nhuom=(1.9, 1.75, 1.5)); bun = vl('bun', van='brown_mud_leaves_01', co=.25)
nuoc = vl('nuoc', (.09, .15, .11), .07); n, l = nuoc.node_tree.nodes, nuoc.node_tree.links; tc = n.new('ShaderNodeTexCoord'); ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 1.4; ns.inputs['Detail'].default_value = 6; bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .16; l.new(tc.outputs['Object'], ns.inputs[0]); l.new(ns.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], n['Principled BSDF'].inputs['Normal'])
vach = vl('vach', (.82, .8, .72), .7); den_nhua = vl('oden', van='asphalt_02', co=.2, nhuom=(.45, .44, .45))
I, E, X = NUA - DUONG, NUA + DUONG, NUA + 13
hop(C, (400, 400, .2), (0, 200 - X, -.12), co_); hop(C, (2 * E, 2 * E, .2), (0, 0, -.1), nhua); hop(C, (2 * I, 2 * I, .3), (0, 0, HE - .15), he, vat=.03)
for s in (-1, 1): hop(C, (2 * X, X - E, .3), (0, s * (X + E) / 2, HE - .15), he, vat=.03); hop(C, (X - E, 2 * E, .3), (s * (X + E) / 2, 0, HE - .152), he, vat=.03)
hop(C, (400, 90, .1), (0, -X - 45, -.5), nuoc); hop(C, (2 * X, .5, .9), (0, -X, -.25), san, vat=.05)
hop(C, (16, 16, .1), (0, 0, HE - .02), co_); tru(C, 6.6, .3, (0, 0, HE - .08), san, canh=80); tru(C, 6.2, .3, (0, 0, HE - .07), nuoc, canh=80); tru(C, 2.6, .4, (0, 0, HE - .05), co_, canh=40); dat('thaprua', 0, 0, HE + .14, 25, 1.05)

# ---------- chữ, biển số, vạch ô
def chu(s, vtri, xoay, co, m, day_=.004):
    t = bpy.data.curves.new('c', 'FONT'); t.body = s; t.font = bpy.data.fonts.load(FB, check_existing=True); t.size = co; t.align_x = t.align_y = 'CENTER'; t.extrude = day_; t.materials.append(m); o = bpy.data.objects.new('c', t); o.location = vtri; o.rotation_euler = xoay; C.objects.link(o)
trg = vl('chutrang', (.95, .93, .88), .5); xanhmen = vl('xanhmen', (.01, .07, .3), .25); sat = vl('sat', (.03, .03, .03), .5)
CHU = {'H': vl('cam', (.75, .2, .03), .55), 'L': vl('lam', (.03, .22, .6), .55), 'M': vl('luc', (.04, .33, .11), .55), 'T': vl('tim', (.25, .08, .45), .55)}
VUNG = [vl('v0', (.05, .4, .16), .6), vl('v1', (.72, .1, .06), .6), vl('v2', (.85, .5, .04), .6), vl('v3', (.04, .28, .62), .6)]
SOHUU = {12: 'H', 13: 'L', 17: 'M', 18: 'H', 20: 'T', 4: 'L', 7: 'M', 22: 'H', 25: 'T', 28: 'L', 31: 'M', 36: 'H', 39: 'L'}; BAN = 15
def o_so(so):
    k, i = divmod(so - 1, 10); ben = 1 if so % 2 else -1; return k, -8.1 + 1.8 * i, ben, i // 2
for so in range(1, 41):
    k, s, ben, j = o_so(so); ten = DAY[k][0 if ben > 0 else 1][j]; c = KHO[ten]; q = quay(k, ben); th = R(goc_di(k)); chu_nha = SOHUU.get(so)
    vs = [v.co for o in c.objects if o.type == 'MESH' for v in o.data.vertices]
    if ten[:2] in THAN: sc = {'pc': 1.4, 'ha': 1.2, 'mt': 1.25}[ten[:2]]; sc = min(sc, 3.55 / max(o.dimensions.x for o in c.objects if o.type == 'MESH')); truoc = THAN[ten[:2]] * sc; mep = NHA - .85 * sc; cao = 1.78 * sc
    elif ten == 'nhasan': sc = .76; truoc = -min(v.y for v in vs) * sc; mep = NHA - .1; cao = 2.2
    else: sc = 1.5; truoc = -min(v.y for v in vs) * sc; mep = NHA - .06; cao = 2.75
    dat(ten, *vt(k, s, ben * (NHA + truoc)), HE, q, sc)
    # biển số gắn mặt nhà + biển số treo ngang nhìn dọc phố
    x, y = vt(k, s, ben * mep); f = Vector((math.sin(R(q)), -math.cos(R(q)), 0)); qr = R(q)
    hop(C, (.86, .05, .58), (x, y, cao + .12), trg, (0, 0, qr), .012); hop(C, (.8, .06, .52), (x, y, cao + .12), xanhmen, (0, 0, qr), .012); chu(str(so), Vector((x, y, cao + .12)) + f * .034, (R(90), 0, qr), .44, trg)
    zb = 3.75; ds = s + 1.35
    x, y = vt(k, ds, ben * (NHA - .75)); tay = Vector((U[k][0], U[k][1], 0))
    a, b = vt(k, ds, ben * (NHA + .3)), vt(k, ds, ben * (NHA - 1.3)); day(C, [(*a, zb + .47), (*b, zb + .47)], .025, sat)
    hop(C, (1.06, .06, .8), (x, y, zb), trg, (0, 0, th), .015); hop(C, (.98, .07, .72), (x, y, zb), xanhmen, (0, 0, th), .015); chu(str(so), Vector((x, y, zb)) - tay * .04, (R(90), 0, th), .62, trg)
    if chu_nha:
        hop(C, (.86, .03, 1.05), (x, y, zb - .98), CHU[chu_nha], (0, 0, th)); chu(chu_nha, Vector((x, y, zb - .95)) - tay * .02, (R(90), 0, th), .62, trg)
    # ô dừng trên đường
    x, y = vt(k, s, ben * 1.5); m = CHU[chu_nha] if chu_nha else vach
    hop(C, (2.3, 1.62, .012), (x, y, .004), m, (0, 0, th)); 
    if not chu_nha: hop(C, (2.14, 1.46, .014), (x, y, .006), den_nhua, (0, 0, th))
    hop(C, (2.14, .16, .016), Vector((x, y, .008)) - tay * .65, VUNG[k], (0, 0, th)); chu(str(so), (x + tay.x * .08, y + tay.y * .08, .02), (0, 0, th), .95, trg, .001)
for k, (t, p) in enumerate((('XUẤT PHÁT', 'nhận 200 tr'), ('KẸT XE', 'ghé qua'), ('QUÁN CÓC', 'nghỉ chân'), ('THỔI CÒI', 'tới Kẹt xe'))):
    x, y = vt(k, -NUA, 0); th = R(goc_di(k)); hop(C, (5.4, 5.4, .012), (x, y, .004), trg, (0, 0, th)); hop(C, (5.1, 5.1, .014), (x, y, .006), do_ if k == 0 else den_nhua, (0, 0, th)); tay = Vector((U[k][0], U[k][1], 0))
    chu(t, Vector((x, y, .02)) + tay * .5, (0, 0, th), .82, trg, .001); chu(p, Vector((x, y, .02)) - tay * .7, (0, 0, th), .55, trg, .001)

# ---------- môi giới + bảng bán nhà ở căn đang dừng, và ở vài căn chưa có chủ
def moi_gioi(so, lech, bang=True):
    k, s, ben, j = o_so(so); q = quay(k, ben); x, y = vt(k, s + lech, ben * 3.35); dat('moigioi', x, y, HE, q, 1)
    if bang:
        x, y = vt(k, s - ben * 1.25, ben * 3.35); f = Vector((math.sin(R(q)), -math.cos(R(q)), 0)); hop(C, (.8, .05, 1.0), (x, y, HE + .52), do_, (R(-8), 0, R(q)), .015)
        for i, t in enumerate(('NHÀ', 'BÁN')): chu(t, Vector((x, y, HE + .72 - i * .34)) + f * (.05 if i else .008), (R(82), 0, R(q)), .3, trg)
moi_gioi(BAN, -.35)
for so in (11, 14, 16, 19, 2, 9, 23, 33): moi_gioi(so, 0, so in (14, 19, 23))
# quân đi
QUAN = lambda t, so, xo, co=1: dat(t, *vt(o_so(so)[0], o_so(so)[1], o_so(so)[2] * 1.5), .02, goc_di(o_so(so)[0]) + xo, co)

# ---------- đồ phố, dây điện, cây, công trình
dd = vl('daydien', (.02, .02, .02), .6)
for k in (1, 3):
    for ben in (1,):
        ss = (-11.6, .9, 11.6)
        for s in ss: dat('cot', *vt(k, s, ben * 3.35), HE, 90 * 0, 1.15)
        for a, b in zip(ss, ss[1:]):
            for q in range(5): d = ben * 3.35 + (q - 2) * .26; z = 5.75 - (q % 2) * .35; day(C, vong((*vt(k, a, d), z), (*vt(k, b, d), z), .35 + q * .07), .014, dd)
for k, s, ben, t, c in ((1, -5.6, -1, 'du', 1), (1, 3.1, 1, 'xoi', 1), (1, 7.4, -1, 'rau', .55), (1, -10.6, 1, 'vespa', 1.7), (3, -2.8, 1, 'xenuoc', 1), (3, 2.5, -1, 'du', 1), (0, 1.4, 1, 'du', 1)): dat(t, *vt(k, s, ben * 3.75), HE, quay(k, ben), c)
for i in range(4): x, y = vt(1, -5.6, -3.75); dat('ghenhua', x + .55 * math.cos(i * 1.57 + .5), y + .55 * math.sin(i * 1.57 + .5), HE, i * 40)
dat('q_banhmi', *vt(1, 9.9, 3.6), HE, quay(1, 1)); dat('q_ganh', *vt(1, 11.2, -3.7), HE, 60)
for k in (2,):                                                                       # đèn lồng ngang phố Hội An
    for s in (-9.9, -6.3, -2.7, .9, 4.5, 8.1):
        p = vong((*vt(k, s, 4.6), 4.3), (*vt(k, s, -4.6), 4.3), .6, 10); day(C, p, .015, dd)
        for j, q in enumerate(p[1:-1]): dat(f'den{j % 4 + 1}', q[0], q[1], q[2] - .85, 0, 1.35)
for x, y in ((-12.5, -12.5), (12.5, -12.5), (-12.5, 12.5), (12.5, 12.5), (6.2, 6.2), (-6.4, 6.0), (6.3, -6.2)): dat('da', x, y, HE, x * 17 + y, .95)
rd = random.Random(3)
dat('khuevan', -30, 14.5, HE, 90, 1.25); dat('mieu', 0, 41, HE, 0, 1.0); dat('nhatho', 45, 6, HE, -90, 1.05); dat('motcot', -31, -15.5, HE, 90, .9)
for x, y in ((-29.5, 29), (-24, 31), (29.5, 29), (24, 31), (30, 17), (30.5, -14), (30, -20)): dat('da', x, y, HE, x * 7, 1.0)
for x in (-31, -26, -21, -15.5, 15.5, 21, 26, 31): dat('dua', x, -30.5 + rd.uniform(-2, 1), HE, x * 23, rd.uniform(.9, 1.3))
for x in (-28, -18, 18, 24): dat('chuoi', x, -28.5, HE, x * 9, 1)
for x, y, t, xo in ((-17, -39, 'thuyen', 8), (-6, -38.5, 'ghe', 80), (0, -40, 'ghe', 97), (6, -38.6, 'ghe', 88), (15, -40, 'thuyen', 170)): dat(t, x, y, -.85 if t == 'thuyen' else -.73, xo, 1.15)
for sd in (-1, 1):
    for y in range(-30, 60, 5):
        for g in range(3):
            if not (sd > 0 and g == 0 and -8 < y < 20): dat('da', sd * (39 + g * 7 + rd.uniform(-1.5, 1.5)) if not (sd > 0 and -8 < y < 20) else 62 + g * 6, y + rd.uniform(-1.5, 1.5), -.05, rd.uniform(0, 360), rd.uniform(1, 1.5))
for g in range(4):
    for x in range(-60, 61, 5): dat('da', x + rd.uniform(-1.5, 1.5), 52 + g * 8, -.05, rd.uniform(0, 360), rd.uniform(1.1, 1.7))

# ---------- ánh sáng, máy quay
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links; e = n.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{G}/asset/van/kloofendal_48d_partly_cloudy_puresky.hdr'); l.new(e.outputs[0], n['Background'].inputs[0]); n['Background'].inputs[1].default_value = .75
s = bpy.data.lights.new('nang', 'SUN'); s.energy = 3.6; s.angle = .025; s.color = (1, .88, .7); so = bpy.data.objects.new('nang', s); C.objects.link(so); so.rotation_euler = Vector((-.5, .42, -.76)).to_track_quat('-Z', 'Y').to_euler()
cam = bpy.data.cameras.new('c'); cam.clip_end = 600; co = bpy.data.objects.new('c', cam); C.objects.link(co); S.camera = co
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.max_bounces = 5; S.cycles.transparent_max_bounces = 16; S.cycles.sample_clamp_indirect = 4; S.render.use_persistent_data = True
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .4
S.render.resolution_x = RONG; S.render.resolution_y = RONG * 9 // 16; S.render.image_settings.file_format = 'PNG'
os.makedirs(RA, exist_ok=True)
sB = o_so(BAN)[1]
MAY = {'di': ((*vt(1, -14.2, -.3), 4.3), (*vt(1, -1.5, 0), 1.5), 25), 'mua': ((*vt(1, sB - 2.7, -3.0), 2.6), (*vt(1, sB + .1, 4.2), .95), 24), 'tuyen': ((0, -62, 55), (0, -3.6, 0), 35)}
for v in GOC.split(','):
    qs = [QUAN('q_xichlo', 12 if v == 'di' else BAN, 180, .95), QUAN('q_cub', 18, 90), QUAN('q_aodai', 24, 180), QUAN('q_cub', 5, 90)]
    if v == 'di': qs += [dat('xx1', *vt(1, -2.7, .55), .02, 24, .62), dat('xx2', *vt(1, -2.2, -.55), .02, -17, .62)]
    p, t, f = MAY[v]; cam.lens = f; co.location = p; co.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    S.render.filepath = f'{RA}/{v}.png'; bpy.ops.render.render(write_still=True); print('MOCKUP XONG', v, flush=True)
    for o in qs: bpy.data.objects.remove(o)
