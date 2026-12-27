# Mockup bàn cờ: blender -b --python tools/mockup.py -- <ra.png> <rộng> <mẫu/điểm> [toan|quan|bac|dong|tay|nam|giua]
# Dựng từ chính các mẫu trong asset/goc. Riêng nhà Hội An, xúc xắc, quang gánh, dây điện là tự dựng.
import bpy, bmesh, sys, os, math, random
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index('--') + 1:]
RA, RONG, SPP = os.path.abspath(A[0]), int(A[1]), int(A[2]); GOC = A[3] if len(A) > 3 else 'toan'
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); R = math.radians
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; random.seed(7)

# ---------- vật liệu
def anh(p, mau=True):
    i = bpy.data.images.load(p, check_existing=True)
    if not mau: i.colorspace_settings.name = 'Non-Color'
    return i
def vl(ten, mau=(1, 1, 1), nham=.6, kim=0, van=None, co=1.0, nhuom=None, phat=0):
    m = bpy.data.materials.new(ten); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*mau, 1); b.inputs['Roughness'].default_value = nham; b.inputs['Metallic'].default_value = kim
    if phat: b.inputs['Emission Color'].default_value = (*mau, 1); b.inputs['Emission Strength'].default_value = phat
    if van:
        tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (co,) * 3; l.new(tc.outputs['Object'], mp.inputs[0])
        def t(k, mau):
            x = n.new('ShaderNodeTexImage'); x.image = anh(f'{G}/asset/van/{van}_{k}.jpg', mau); x.projection = 'BOX'; x.projection_blend = .1; l.new(mp.outputs[0], x.inputs[0]); return x
        c = t('mau', True)
        if nhuom:
            mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[7].default_value = (*nhuom, 1)
            l.new(c.outputs[0], mx.inputs[6]); l.new(mx.outputs[2], b.inputs['Base Color'])
        else: l.new(c.outputs[0], b.inputs['Base Color'])
        l.new(t('nham', False).outputs[0], b.inputs['Roughness'])
        nm = n.new('ShaderNodeNormalMap'); nm.inputs[0].default_value = .8; l.new(t('loi', False).outputs[0], nm.inputs[1]); l.new(nm.outputs[0], b.inputs['Normal'])
    return m
def hop(c, kich, vt, m, xoay=(0, 0, 0), vat=0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=kich, verts=bm.verts)
    if vat: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=vat, segments=3, affect='EDGES', profile=.5)
    me = bpy.data.meshes.new('hop'); bm.to_mesh(me); bm.free(); me.materials.append(m); o = bpy.data.objects.new('hop', me); o.location = vt; o.rotation_euler = xoay; c.objects.link(o); return o
def tru(c, r, h, vt, m, xoay=(0, 0, 0), r2=None, canh=48):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=canh, radius1=r, radius2=r if r2 is None else r2, depth=h)
    for f in bm.faces: f.smooth = len(f.verts) == 4
    me = bpy.data.meshes.new('tru'); bm.to_mesh(me); bm.free(); me.materials.append(m); o = bpy.data.objects.new('tru', me); o.location = vt; o.rotation_euler = xoay; c.objects.link(o); return o
def day(c, diem, r, m):
    cu = bpy.data.curves.new('day', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; s = cu.splines.new('POLY'); s.points.add(len(diem) - 1)
    for p, q in zip(s.points, diem): p.co = (*q, 1)
    o = bpy.data.objects.new('day', cu); cu.materials.append(m); c.objects.link(o); return o
def vong(a, b, chung, k=14): return [tuple(a[j] + (b[j] - a[j]) * i / k - (chung * 4 * (i / k) * (1 - i / k) if j == 2 else 0) for j in range(3)) for i in range(k + 1)]

# ---------- nạp mẫu: chuẩn hoá mặt trước về -Y, đáy z=0, tâm 0,0
KHO = {}
def nap(ten, uid, theo, co, xoay=0, giu=None, bo=None, nhuom=None, dang=None):
    cu = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{G}/asset/goc/{uid}.glb'); moi = [o for o in bpy.data.objects if o not in cu]
    bpy.context.view_layer.update()
    if dang: dang(moi); bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get(); X = Matrix.Rotation(R(xoay), 4, 'Z'); ms = []
    for o in moi:
        if o.type != 'MESH' or (giu and not any(o.name.startswith(g) for g in giu)) or (bo and any(o.name.startswith(g) for g in bo)): continue
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); T = X @ o.matrix_world; me.transform(T)
        if T.determinant() < 0: me.flip_normals()
        ms.append(me)
    assert ms, (ten, 'rong')
    P = [v.co for me in ms for v in me.vertices]; lo = Vector([min(p[i] for p in P) for i in range(3)]); hi = Vector([max(p[i] for p in P) for i in range(3)]); d = hi - lo
    k = co / d['xyz'.index(theo)]; N = Matrix.Scale(k, 4) @ Matrix.Translation((-(lo.x + hi.x) / 2, -(lo.y + hi.y) / 2, -lo.z))
    c = bpy.data.collections.new(ten)
    for me in ms: me.transform(N); c.objects.link(bpy.data.objects.new(ten, me))
    for o in moi: bpy.data.objects.remove(o, do_unlink=True)
    if nhuom:
        for m in {m for me in ms for m in me.materials if m and m.use_nodes}:
            n, l = m.node_tree.nodes, m.node_tree.links; b = next((x for x in n if x.type == 'BSDF_PRINCIPLED'), None)
            if not b: continue
            i = b.inputs['Base Color']; mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[7].default_value = (*nhuom, 1); mx.inputs[6].default_value = i.default_value
            if i.is_linked: l.new(i.links[0].from_socket, mx.inputs[6])
            l.new(mx.outputs[2], i)
    KHO[ten] = c; print('NAP', ten, tuple(round(x * k, 2) for x in d), flush=True)
def dat(ten, x, y, z=0, xoay=0, co=1):
    e = bpy.data.objects.new(ten, None); e.instance_type = 'COLLECTION'; e.instance_collection = KHO[ten]; e.location = (x, y, z); e.rotation_euler.z = R(xoay); e.scale = (co,) * 3; S.collection.objects.link(e); return e
def ha_tay(moi):
    a = next(o for o in moi if o.type == 'ARMATURE'); W = a.matrix_world.to_3x3().normalized()
    for ph in 'lr':
        t = next(b for b in a.pose.bones if b.name.startswith(f'upperarm_{ph}_')); h = next(b for b in a.pose.bones if b.name.startswith(f'hand_{ph}_'))
        v = W @ (h.head - t.head); q = v.rotation_difference(Vector((.16 * (1 if v.x > 0 else -1), -.06, -1))).to_matrix(); q = W.inverted() @ q @ W
        t.matrix = Matrix.Translation(t.head) @ q.to_4x4() @ Matrix.Translation(-t.head) @ t.matrix; bpy.context.view_layer.update()

kem, vang, xanh = (1, .93, .8), (1, .84, .52), (.8, .93, .87)
NHE = GOC == 'quan'
if not NHE:
    for t, u, h, m in [('hn1', 'e0c807', 5.4, vang), ('hn2', '7d5702', 5.6, kem), ('hn3', 'bdc749', 5.0, xanh), ('hn4', 'db2db8', 4.3, vang), ('sg1', '3c98a8', 5.9, None), ('sg2', '49b538', 5.4, kem), ('sg3', 'aca381', 4.9, xanh), ('sg4', '81b9bd', 4.8, None)]: nap(t, u, 'z', h, nhuom=m)
    nap('thaprua', 'a22adc', 'z', 4.6); nap('khuevan', 'bd9783', 'z', 4.6); nap('motcot', '8475a1', 'x', 5.6)
    nap('nhatho', 'c3dfdc', 'x', 9.5, xoay=-90); nap('mieu', '5b0d5e', 'y', 12, xoay=90)
    nap('nhasan', '73b917', 'x', 4.6, nhuom=(1, .9, .75)); nap('thuyen', '15f42c', 'x', 5.2); nap('ghe', 'bbe154', 'y', 3.6); nap('dua', '26e787', 'z', 4.6); nap('chuoi', '7186eb', 'z', 2.2)
    nap('su1', '49d2bb', 'z', 2.0); nap('su2', 'fce556', 'z', 2.2); nap('da', '730023', 'z', 5.0); nap('cot', '862dec', 'z', 5.6); nap('trong', '21e418', 'x', 5.4)
    nap('du', '49ebdc', 'z', 1.35); nap('rau', 'a3c935', 'x', 2.6); nap('ghenhua', 'f07bfe', 'z', .26); nap('vespa', '358a77', 'y', .95); nap('xenuoc', 'bb36c6', 'z', 1.15); nap('xoi', 'f45b8d', 'z', 1.1)
for i in range(1, 5): nap(f'den{i}', 'e08d22', 'z', .62, giu=[f'lantern {i}'])
nap('q_cub', 'dfac2b', 'x', 1.75, nhuom=(.55, 1, .95)); nap('q_xichlo', '704a94', 'y', 1.9, bo=['Plane_0']); nap('q_banhmi', '6cdfd5', 'z', 1.6)
nap('q_aodai', 'f292f0', 'z', 1.75); nap('q_doanhnhan', 'a46bc9', 'z', 1.8, giu=['Object_6'], dang=ha_tay)
nap('gio', '015fa8', 'x', .6, giu=['Basket_WithCoconuts'])

# ---------- tự dựng: nhà Hội An, quang gánh, xúc xắc
tuong = vl('tuong', van='painted_plaster_wall', co=.45, nhuom=(1.25, .78, .22)); ngoi = vl('ngoi', van='clay_roof_tiles_02', co=.55, nhuom=(.75, .55, .45)); go = vl('go', van='brown_planks_05', co=.8, nhuom=(.34, .17, .09)); xanhgo = vl('xanhgo', van='brown_planks_05', co=.8, nhuom=(.16, .34, .27))
toi = vl('toi', (.02, .015, .01), .8); trang = vl('trang', (.85, .8, .7), .7); dong = vl('dong', (.72, .48, .2), .32, 1); tre = vl('tre', (.62, .45, .2), .5)
def nha_ha(ten, w, h1, h2, dai=3.2, tuong=tuong, ngoi=ngoi, xanhgo=xanhgo, den=True):
    c = bpy.data.collections.new(ten); KHO[ten] = c; H = h1 + h2; y0 = -dai / 2
    hop(c, (w, dai, H), (0, 0, H / 2), tuong); hop(c, (w + .06, dai + .06, .16), (0, 0, .08), trang)
    n = 6; ww = w * .8
    hop(c, (ww + .16, .06, h1 * .78), (0, y0 - .01, h1 * .39 + .05), toi)
    for i in range(n): hop(c, (ww / n - .03, .07, h1 * .72), (-ww / 2 + ww / n * (i + .5), y0 - .04, h1 * .38 + .06), go, vat=.008)
    hop(c, (ww + .24, .1, .1), (0, y0 - .05, h1 * .8), go)
    for s in (-1, 1): tru(c, .055, h1 * .92, (s * w * .46, y0 - .62, h1 * .46), go)
    L = .95; hop(c, (w + .2, L, .07), (0, y0 - .4, h1 * .98), ngoi, (R(24), 0, 0)); hop(c, (w + .1, .07, .07), (0, y0 - .66, h1 * .86), go)
    if h2 > .8:
        for x in ((-.28, .28) if w < 3 else (-.33, 0, .33)):
            hop(c, (.5, .05, h2 * .56), (x * w, y0 - .01, h1 + h2 * .52), toi)
            for s in (-1, 1): hop(c, (.25, .05, h2 * .56), (x * w + s * .3, y0 - .05, h1 + h2 * .52), xanhgo, (0, 0, R(s * -20)), vat=.006)
        hop(c, (w, .08, .08), (0, y0 - .03, H - .1), trang)
    d = 26; nua = dai / 2 + .32; L = nua / math.cos(R(d)); z = H + math.tan(R(d)) * nua - .16
    for s in (-1, 1): hop(c, (w + .3, L, .08), (0, s * nua / 2, z - math.tan(R(d)) * nua / 2), ngoi, (R(-s * d), 0, 0))
    hop(c, (w + .34, .16, .15), (0, 0, z + .05), trang, vat=.03)
    bm = bmesh.new()
    for s in (-1, 1):
        v = [bm.verts.new((s * w / 2, -dai / 2, H)), bm.verts.new((s * w / 2, dai / 2, H)), bm.verts.new((s * w / 2, 0, H + math.tan(R(d)) * dai / 2))]; bm.faces.new(v)
    me = bpy.data.meshes.new('hoi'); bm.to_mesh(me); bm.free(); me.materials.append(tuong); c.objects.link(bpy.data.objects.new('hoi', me))
    for i, x in enumerate((-.3, .3) if den else ()):
        e = bpy.data.objects.new('d', None); e.instance_type = 'COLLECTION'; e.instance_collection = KHO[f'den{(i + int(w * 10)) % 4 + 1}']; e.location = (x * w, y0 - .72, h1 * .86 - .66); c.objects.link(e)
if not NHE: nha_ha('ha1', 2.7, 1.75, 1.45); nha_ha('ha2', 3.3, 1.7, 1.25); nha_ha('ha3', 2.4, 1.8, .3)
if not NHE:
    ngoi2 = vl('ngoi2', van='clay_roof_tiles_02', co=.55, nhuom=(.5, .36, .3)); T = lambda n, c: vl(n, van='painted_plaster_wall', co=.45, nhuom=c)
    nau = vl('naugo', van='brown_planks_05', co=.8, nhuom=(.4, .22, .12))
    for t, w_, a, b, c_, g_ in (('pc1', 2.2, 1.8, 1.5, (1.2, .92, .5), xanhgo), ('pc2', 2.0, 1.75, 1.9, (.95, 1.0, .82), nau), ('pc3', 2.4, 1.8, 1.3, (1.15, 1.05, .85), xanhgo), ('pc4', 2.1, 1.85, 1.7, (1.15, .72, .45), nau)): nha_ha(t, w_, a, b, 4.0, T(t, c_), ngoi2, g_, False)
def bien(chu_, x, y, z, nen, mau):
    n = chu_.count('\n') + 1; h = .36 * n + .16; w = .3 * max(len(q) for q in chu_.split('\n')) + .12
    hop(S.collection, (w, .07, h), (x, y, z), nen, vat=.015)
    t = bpy.data.curves.new('b', 'FONT'); t.body = chu_; t.font = bpy.data.fonts.load(os.path.expanduser('~/douyin-vi/fonts/BeVietnamPro-Bold.ttf'), check_existing=True); t.size = .34; t.space_line = .85; t.align_x = 'CENTER'; t.align_y = 'CENTER'; t.extrude = .004; t.materials.append(mau)
    o = bpy.data.objects.new('b', t); o.location = (x, y - .042, z); o.rotation_euler.x = R(90); S.collection.objects.link(o)
c = KHO['q_ganh'] = bpy.data.collections.new('ganh')
day(c, [(x / 10 * 1.0, 0, 1.12 - .13 * (x / 10) ** 2) for x in range(-10, 11)], .026, tre)
for s in (-1, 1):
    e = bpy.data.objects.new('g', None); e.instance_type = 'COLLECTION'; e.instance_collection = KHO['gio']; e.location = (s * .9, 0, 0); c.objects.link(e)
    for a in range(4): q = R(45 + a * 90); day(c, [(s * .9, 0, 1.0), (s * .9 + .29 * math.cos(q), .29 * math.sin(q), .2)], .008, tre)
do_ = vl('cham do', (.6, .02, .02), .35); den_ = vl('cham den', (.02, .02, .02), .35); nga = vl('nga', (.9, .86, .76), .28)
CH = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, 1), (-1, 1), (1, -1)], 5: [(-1, -1), (1, 1), (-1, 1), (1, -1), (0, 0)], 6: [(-1, -1), (1, 1), (-1, 1), (1, -1), (-1, 0), (1, 0)]}
def xucxac(ten, tren, truoc, phai, a=.85):
    c = KHO[ten] = bpy.data.collections.new(ten); hop(c, (a, a, a), (0, 0, a / 2), nga, vat=a * .12); o = a * .25; e = a / 2 + .001
    for so, f, x in ((tren, lambda u, v: (u, v, a / 2 + e), (0, 0, 0)), (truoc, lambda u, v: (u, -e, a / 2 + v), (R(90), 0, 0)), (phai, lambda u, v: (e, u, a / 2 + v), (0, R(90), 0))):
        for u, v in CH[so]: tru(c, a * (.13 if so == 1 else .085), .012, f(u * o, v * o), do_ if so in (1, 4) else den_, x, canh=28)
xucxac('xx1', 5, 1, 3); xucxac('xx2', 3, 2, 6)

# ---------- bàn cờ
Z = .5; bo = vl('sonmai', van='dark_wooden_planks', co=.12, nhuom=(.42, .16, .1)); san = vl('san', van='precast_stone_paving', co=.22, nhuom=(1.9, 1.75, 1.5)); C = S.collection
hop(C, (23.2, 23.2, .7), (0, 0, .1), bo, vat=.1); hop(C, (22.1, 22.1, .1), (0, 0, Z - .055), toi)
def mat_o(i, x, y, w, h, xoay):
    m = bpy.data.materials.new(f'o{i}'); m.use_nodes = True; n = m.node_tree.nodes; t = n.new('ShaderNodeTexImage'); t.image = anh(f'{G}/asset/o/{i}.png'); b = n['Principled BSDF']; b.inputs['Roughness'].default_value = .5; m.node_tree.links.new(t.outputs[0], b.inputs['Base Color'])
    g = .035; w -= g * 2; h -= g * 2; hop(C, (w, h, .06) if xoay % 180 == 0 else (h, w, .06), (x, y, Z - .032), trang)
    me = bpy.data.meshes.new('o'); me.from_pydata([(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new()
    for l, q in zip(uv.data, ((0, 0), (1, 0), (1, 1), (0, 1))): l.uv = q
    me.materials.append(m); o = bpy.data.objects.new('o', me); o.location = (x, y, Z); o.rotation_euler.z = R(xoay); C.objects.link(o)
VT = {}
for i in range(36):
    k, j = divmod(i, 9); p = 7 - 2 * (j - 1)
    if j == 0: x, y = [(9.5, -9.5), (-9.5, -9.5), (-9.5, 9.5), (9.5, 9.5)][k]; mat_o(i, x, y, 3, 3, 0)
    else: x, y = [(p, -9.5), (-9.5, -p), (-p, 9.5), (9.5, p)][k]; mat_o(i, x, y, 2, 3, [0, -90, 0, 90][k])
    VT[i] = (x, y)
hop(C, (15.9, 15.9, .06), (0, 0, Z - .03), san)
if not NHE:
    tru(C, 3.9, .14, (0, 0, Z + .05), vl('da xanh', van='granite_tile', co=.3, nhuom=(1.5, 1.4, 1.25)), canh=96); tru(C, 3.35, .14, (0, 0, Z + .12), dong, canh=96); tru(C, 3.27, .15, (0, 0, Z + .125), san, canh=96)
    dat('trong', 0, 0, Z - 2.75); ZT = Z - 2.75 + max(v.co.z for o in KHO['trong'].objects for v in o.data.vertices)
    dat('xx1', -.62, -.35, ZT, 24); dat('xx2', .72, .3, ZT, -17)
    def chu(s, y, co):
        t = bpy.data.curves.new('chu', 'FONT'); t.body = s; t.font = bpy.data.fonts.load(os.path.expanduser('~/douyin-vi/fonts/BeVietnamPro-ExtraBold.ttf'), check_existing=True); t.size = co; t.align_x = 'CENTER'; t.extrude = .008; t.materials.append(do_); o = bpy.data.objects.new('chu', t); o.location = (0, y, Z + .03); C.objects.link(o)
    chu('CỜ TỶ PHÚ', -5.75, 1.45); chu('XUYÊN VIỆT', -6.95, .8)
    for x, y, i, xo in ((-5.7, 1.2, 3, 0), (5.7, 1.2, 12, 0)):
        for q in range(7): hop(C, (1.5, 2.1, .045), (x + random.uniform(-.02, .02), y, Z + .03 + q * .05), trang, (0, 0, R(random.uniform(-2, 2))), vat=.008)
        hop(C, (1.5, 2.1, .03), (x, y, Z + .38), do_ if i == 3 else dong, vat=.008); hop(C, (1.1, 1.7, .01), (x, y, Z + .397), dong if i == 3 else do_); hop(C, (1.0, 1.6, .012), (x, y, Z + .4), do_ if i == 3 else dong); tru(C, .3, .014, (x, y, Z + .404), dong if i == 3 else do_)
    for x, y, t in ((-4.9, 5.0, 'su1'), (4.0, 5.0, 'su2'), (-5.0, -3.0, 'su2'), (5.0, -3.0, 'su1')):
        tru(C, .62, .3, (x, y, Z + .14), san, canh=40); tru(C, .54, .31, (x, y, Z + .145), vl('dat', (.12, .07, .04), .9), canh=40); dat(t, x, y, Z + .28, random.uniform(0, 360), .8)
    # nhà đã xây trên ô
    for i, ds in ((13, ['pc1', 'pc2']), (11, ['pc4']), (33, ['sg1', 'sg3']), (35, ['sg2']), (26, ['ha1', 'ha3']), (24, ['ha2'])):
        x, y = VT[i]; k = i // 9
        for j, t in enumerate(ds):
            d = (j - (len(ds) - 1) / 2) * .84; cc = .27 if t[:2] == 'sg' else .32
            if k == 1: dat(t, x + 2.15, y + d, Z, 0, cc)
            elif k == 3: dat(t, x - 2.15, y + d, Z, 0, cc)
            else: dat(t, x + d, y - 2.15, Z, 0, cc)
# quân đi
if NHE:
    for i, (t, x, xo) in enumerate((('q_cub', -4.7, 25), ('q_xichlo', -2.75, 35), ('q_banhmi', -.85, 15), ('q_ganh', 1.45, 12), ('q_aodai', 3.45, -25), ('q_doanhnhan', 4.9, -6))): dat(t, x, 0, 6.0, xo)
    hop(C, (200, 200, .2), (0, 0, 5.9), vl('nen', (.62, .5, .36), .7))
else:
    dat('q_cub', VT[1][0], -10.55, Z, 180, .85); dat('q_xichlo', VT[4][0], -10.5, Z, -90, .75); dat('q_aodai', -9.6, VT[16][1], Z, 30); dat('q_banhmi', VT[31][0] + .1, VT[31][1], Z, -60, .95)

# ---------- cảnh quanh bàn
if not NHE:
    nhua = vl('nhua', van='asphalt_02', co=.2, nhuom=(.62, .6, .6)); he = vl('he', van='patterned_paving_02', co=.35, nhuom=(1, .9, .82)); he2 = vl('he2', van='herringbone_pavement', co=.3, nhuom=(1.3, 1.15, 1.0)); co_ = vl('co', van='leafy_grass', co=.25, nhuom=(.85, 1, .6)); bun = vl('bun', van='brown_mud_leaves_01', co=.25)
    nuoc = vl('nuoc', (.11, .15, .09), .07); n, l = nuoc.node_tree.nodes, nuoc.node_tree.links; tc = n.new('ShaderNodeTexCoord'); ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 1.6; ns.inputs['Detail'].default_value = 6; bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .16; l.new(tc.outputs['Object'], ns.inputs[0]); l.new(ns.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], n['Principled BSDF'].inputs['Normal'])
    vach = vl('vach', (.8, .78, .7), .7)
    hop(C, (400, 400, .2), (0, 187.4, -.62), co_)
    hop(C, (14, 46, .3), (-19, 9, -.4), he); hop(C, (14, 46, .3), (19, 9, -.4), he2); hop(C, (60, 40, .3), (0, 32, -.41), he)
    hop(C, (3.0, 25.6, .3), (-13.4, 1.0, -.37), nhua); hop(C, (3.0, 25.6, .3), (13.4, 1.0, -.37), nhua); hop(C, (29.8, 3.0, .3), (0, 13.4, -.365), nhua)
    for s in (-1, 1):
        for q in range(11): hop(C, (.1, 1.1, .01), (s * 13.4, -9.5 + q * 2.1, -.21), vach)
    for q in range(11): hop(C, (1.1, .1, .01), (-10.5 + q * 2.1, 13.4, -.205), vach)
    hop(C, (400, 60, .1), (0, -42.2, -.62), nuoc)                    # sông
    hop(C, (60, .5, .7), (0, -12.35, -.5), san, vat=.05)               # kè đá
    zp = -.25
    # Hà Nội (trái)
    for y, t in zip((-7.6, -5.2, -2.7, -.4, 1.8), ('pc3', 'pc1', 'pc2', 'pc4', 'pc3')): dat(t, -18.4, y, zp, 90)
    dat('khuevan', -17.6, 5.6, zp, 90); hop(C, (9, 7.4, .3), (-20.6, 14.2, -.36), san, vat=.05); hop(C, (8.4, 6.8, .3), (-20.6, 14.2, -.33), nuoc); tru(C, 2.3, .4, (-20.6, 14.6, -.28), co_, canh=40); dat('thaprua', -20.6, 14.6, -.1, 25, .9)
    dat('da', -23.5, 7.5, zp, 0, 1.0); dat('da', -25.5, -1.5, zp, 60, 1.05)
    dat('xoi', -15.4, -4.0, zp, 90); dat('du', -15.5, -1.6, zp); dat('rau', -15.7, 1.9, zp, 90, .7); dat('vespa', -15.3, -6.6, zp, 70)
    for a in range(4): dat('ghenhua', -15.5 + .5 * math.cos(a * 1.57 + .5), -1.6 + .5 * math.sin(a * 1.57 + .5), zp, a * 40)
    # Huế, Hội An (trên)
    dat('mieu', -7.6, 21.0, zp, 0); hop(C, (13.5, 3.2, .3), (-7.6, 16.6, -.37), co_)
    for x in (-13.4, -2.0): dat('su2', x, 16.6, zp, x * 20, 1.1)
    for x, t in zip((2.6, 5.7, 8.7, 11.4), ('ha1', 'ha2', 'ha1', 'ha3')): dat(t, x, 17.6, zp)
    day_den = vl('dayden', (.05, .04, .03), .8)
    for y in (15.2, 14.6):
        p = vong((.6, y, 3.6), (12.8, y, 3.6), .55, 12); day(C, p, .015, day_den)
        for j, q in enumerate(p[1:-1]): dat(f'den{j % 4 + 1}', q[0], q[1], q[2] - .62)
        for x in (.6, 12.8): tru(C, .05, 3.9, (x, y, 1.7), go)
    # Sài Gòn (phải)
    for y, t in zip((-7.4, -5.0, -2.6, -.2, 2.1), ('sg3', 'sg1', 'sg4', 'sg2', 'sg3')): dat(t, 18.4, y, zp, -90)
    dat('nhatho', 23.2, 8.6, zp, -90, .58); [dat('da', x, y, zp, x * 31, k) for x, y, k in ((13.6, 23.5, .7), (15.2, 19.2, .5), (20.6, 21.5, .7), (24.5, 19.5, .8), (14.5, 28, .9), (20, 28.5, .95), (25.5, 25, 1))]; dat('da', 25, 3, zp, 30)
    dat('xenuoc', 15.4, -3.6, zp, -90); dat('du', 15.6, -6.0, zp); dat('vespa', 15.2, -1.4, zp, -60); dat('vespa', 15.2, -.6, zp, -66)
    for a in range(4): dat('ghenhua', 15.6 + .5 * math.cos(a * 1.57 + .5), -6 + .5 * math.sin(a * 1.57 + .5), zp, a * 40)
    dd = vl('daydien', (.02, .02, .02), .6)
    for x in (-15.05, 15.05):
        ys = (-9.4, -.9, 7.6)
        for y in ys: dat('cot', x, y, zp, 0, .85)
        for a, b in zip(ys, ys[1:]):
            for q in range(5): day(C, vong((x + (q - 2) * .22, a, 4.15 - (q % 2) * .3), (x + (q - 2) * .22, b, 4.15 - (q % 2) * .3), .3 + q * .07), .013, dd)
    # Miền Tây (dưới)
    for s in (-1, 1): hop(C, (12, 7, .5), (s * 19.5, -14.2, -.6), bun, vat=.15)
    dat('nhasan', -17.6, -14.0, -.38, 20); dat('nhasan', 18.4, -14.0, -.38, -25, .9)
    for x, y, r, k in ((-14.6, -13.2, 10, .75), (-21.5, -13.0, 80, 1), (15.0, -13.3, 200, .75), (21.8, -12.6, 140, 1)): dat('dua', x, y, -.4, r, k)
    for x, y in ((-20.6, -15.6), (-15.2, -15.4), (15.6, -15.6), (21.2, -15.4)): dat('chuoi', x, y, -.4, x * 30, .8)
    dat('thuyen', -7.4, -13.9, -.95, 8); dat('ghe', -.6, -13.9, -.84, 82); dat('ghe', 8.6, -14.0, -.84, 100); dat('ghe', 4.0, -13.7, -.84, 93)

if not NHE:
    trg = vl('chutrang', (.95, .92, .85), .5); vg = vl('chuvang', (1, .78, .2), .5); xl = vl('bienxanh', (.02, .16, .3), .4); lc = vl('bienluc', (.02, .22, .12), .4)
    for t, y, n_, m_ in (('PHỞ\nBÒ', -6.3, do_, trg), ('BÚN\nCHẢ', -3.9, lc, vg), ('CÀ\nPHÊ', -1.5, xl, trg), ('HÀNG\nMÃ', .9, do_, vg)): bien(t, -15.75, y, 2.35, n_, m_)
    for t, y, n_, m_ in (('CƠM\nTẤM', -6.2, do_, trg), ('TIỆM\nVÀNG', -3.8, xl, vg), ('HỦ\nTIẾU', -1.4, lc, trg), ('SỬA\nXE', .9, xl, trg)): bien(t, 15.5, y, 2.5, n_, m_)
    # xe chạy trên đường, đi bên phải
    for t, x, y, xo, k in (('q_cub', -12.7, -6, 90, 1), ('q_cub', -14.1, 3.2, -90, 1), ('q_xichlo', -12.7, 6.8, 180, 1), ('vespa', -14.1, -3.5, 0, 1.6), ('q_cub', 14.1, -4.5, 90, 1), ('q_cub', 12.7, 4.4, -90, 1), ('q_cub', 14.0, 7.5, 90, 1), ('q_xichlo', 12.7, -7.5, 0, 1), ('q_xichlo', -5.5, 12.7, 90, 1), ('q_cub', 5.4, 12.7, 0, 1), ('q_banhmi', 1.4, 15.3, 0, 1)): dat(t, x, y, -.215 if t != 'q_banhmi' else zp, xo, k)
    dat('q_ganh', -15.5, 4.0, zp, 80); dat('q_doanhnhan', 15.25, 3.6, zp, -70); dat('q_aodai', 4.2, 15.05, zp, 10)
    # hàng cây nền xa
    rd = random.Random(3)
    for y0, k in ((37, 1.0), (43, 1.25), (51, 1.5), (62, 1.9)):
        x = -75
        while x < 75:
            if not (y0 < 40 and abs(x - 19) < 4): dat('da', x, y0 + rd.uniform(-1.5, 1.5), -.4, rd.uniform(0, 360), k * rd.uniform(.85, 1.2))
            x += rd.uniform(3.2, 4.6) * k
    for sd in (-1, 1):
        for y in range(-6, 36, 4): dat('da', sd * (30 + rd.uniform(-1.5, 3)), y + rd.uniform(-1, 1), -.4, rd.uniform(0, 360), rd.uniform(.9, 1.3))

# ---------- ánh sáng, máy quay
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links; e = n.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{G}/asset/van/kloofendal_48d_partly_cloudy_puresky.hdr'); l.new(e.outputs[0], n['Background'].inputs[0]); n['Background'].inputs[1].default_value = .55
s = bpy.data.lights.new('nang', 'SUN'); s.energy = 3.6; s.angle = .025; s.color = (1, .86, .66); so = bpy.data.objects.new('nang', s); C.objects.link(so); so.rotation_euler = Vector((.1, .72, -.72)).to_track_quat('-Z', 'Y').to_euler()
MAY = {'toan': ((0, -31.5, 23.5), (0, .1, 0), 29.5), 'quan': ((0, -13, 8.9), (0, 0, 6.8), 40), 'bac': ((4, 2, 6.5), (4, 17, 1.5), 32), 'dong': ((5, -8, 6.5), (17, 1, 1.2), 30), 'tay': ((-5, -8, 6.5), (-17, 1, 1.2), 30), 'nam': ((3, -27, 7), (-2, -9, .3), 32), 'giua': ((3, -12, 9), (0, -.6, .8), 36)}
p, t, f = MAY[GOC]; cam = bpy.data.cameras.new('c'); cam.lens = f; cam.clip_end = 500; co = bpy.data.objects.new('c', cam); C.objects.link(co); co.location = p; co.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); S.camera = co
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.max_bounces = 5; S.cycles.transparent_max_bounces = 16; S.cycles.sample_clamp_indirect = 4
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .35
S.render.resolution_x = RONG; S.render.resolution_y = RONG * 9 // 16; S.render.filepath = RA; S.render.image_settings.file_format = 'PNG'
bpy.ops.render.render(write_still=True); print('MOCKUP XONG', RA, flush=True)
