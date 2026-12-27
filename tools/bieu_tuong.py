# Biểu tượng vùng tự dựng, chạy trong xuat.py (dùng hop, tru, vl, KHO của mockup.py). Mặt trước quay về -Y.
def bo_moi(ten): c = bpy.data.collections.new(ten); KHO[ten] = c; return c
def tam_luoi(c, dinh, mat, m):
    me = bpy.data.meshes.new('tam'); me.from_pydata(dinh, [], mat); me.materials.append(m); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('tam', me); c.objects.link(o); return o
def mai_cong(c, dai, rong, cao, z, m, bo_, hech=.35):
    """Mái hai dốc, lưng hơi võng, đầu mái hếch lên."""
    n = 16; day_ = .1
    for s in (-1, 1):
        tren = []
        for i in range(n + 1):
            u = i / n * 2 - 1; x = u * dai / 2; h = hech * abs(u) ** 3
            for j in range(7): v = j / 6; tren.append((x, s * v * rong / 2, z + cao * (1 - v) ** 1.25 + h + .12 * v ** 4))
        k = len(tren); d = tren + [(x, y, q - day_) for x, y, q in tren]; f = []
        for i in range(n):
            for j in range(6): a = i * 7 + j; f += [(a, a + 1, a + 8, a + 7), (a + k, a + k + 7, a + k + 8, a + k + 1)]
        for i in range(n): a = i * 7 + 6; f.append((a, a + k, a + k + 7, a + 7))
        for j in range(6):
            for a in (j, n * 7 + j): f.append((a, a + 1, a + 1 + k, a + k))
        tam_luoi(c, d, f, m)
    for i in range(n):
        u = (i + .5) / n * 2 - 1; hop(c, (dai / n + .03, .2, .2), (u * dai / 2, 0, z + cao + hech * abs(u) ** 3 + .04), bo_, (0, -math.atan2(3 * hech * u * abs(u), dai / 2), 0))

# ---------- Chùa Cầu: cầu đá vòm, nhà gỗ có mái, gian giữa cao hơn, miếu nhỏ phía sau
c = bo_moi('chuacau'); da_ = vl('dacau', van='precast_stone_paving', co=.4, nhuom=(1.35, 1.2, .95)); godo = vl('godo', van='brown_planks_05', co=.7, nhuom=(.62, .16, .1)); hong = vl('tuonghong', van='painted_plaster_wall', co=.4, nhuom=(1.2, .62, .5)); ngoic = vl('ngoicau', van='clay_roof_tiles_02', co=.5, nhuom=(.62, .5, .42))
DAI = 11; san_ = lambda x: 1.55 + .5 * (1 - (x / (DAI / 2)) ** 2)
def mat_vom(y):
    xs = [-DAI / 2 + DAI * i / 66 for i in range(67)]
    def duoi(x):
        for t in (-3.4, 0, 3.4):
            r = 1.25
            if abs(x - t) < r: return math.sqrt(r * r - (x - t) ** 2) * 1.05
        return -.6
    return [((x, y, duoi(x)), (x, y, san_(x))) for x in xs]
A_, B_ = mat_vom(-1.7), mat_vom(1.7); d = [p for q in A_ for p in q] + [p for q in B_ for p in q]; k = len(A_) * 2; f = []
for i in range(len(A_) - 1): a = i * 2; f += [(a, a + 2, a + 3, a + 1), (a + k, a + k + 1, a + k + 3, a + k + 2), (a, a + k, a + k + 2, a + 2), (a + 1, a + 3, a + k + 3, a + k + 1)]
tam_luoi(c, d, f, da_)
for s in (-1, 1):
    hop(c, (1.6, 3.42, 2.17), (s * (DAI / 2 + .7), 0, .485), da_); hop(c, (1.3, 3.0, 2.5), (s * (DAI / 2 + .35), 0, 2.75), hong, vat=.03); hop(c, (.1, 1.7, 1.9), (s * (DAI / 2 + 1.01), 0, 2.45), toi)
    mai_cong(c, 2.3, 4.2, .85, 3.95, ngoic, trang, .16); 
    for o in list(c.objects)[-18:]: o.location.x += s * (DAI / 2 + .35)
    for i in range(11):
        x = -DAI / 2 + .5 + (DAI - 1) * i / 10; tru(c, .085, 2.0, (x, s * 1.5, san_(x) + 1.0), godo, canh=12)
    for i in range(10):
        x = -DAI / 2 + 1 + (DAI - 1) * i / 10; z = san_(x); g = -math.atan2(san_(x + .4) - san_(x - .4), .8)
        for h in (.18, .75): hop(c, (1.05, .07, .09), (x, s * 1.5, z + h), godo, (0, g, 0))
        for j in range(5): hop(c, (.05, .04, .55), (x - .4 + j * .2, s * 1.5, z + .46), godo)
        hop(c, (1.05, .05, .32), (x, s * 1.5, z + 1.78), godo, (0, g, 0))
for w_, z, dl, o_ in ((4.4, 3.75, 9.8, 0), (4.0, 4.55, 4.2, 0)): mai_cong(c, dl, w_, 1.0, z, ngoic, trang, .3)
hop(c, (3.6, 2.6, .9), (0, 0, 4.3), godo); hop(c, (2.0, .08, .5), (0, -1.36, 4.3), dong)
hop(c, (3.4, 2.4, 1.9), (0, 2.8, .8), da_); hop(c, (3.2, 2.2, 2.3), (0, 2.8, 2.8), hong, vat=.03); mai_cong(c, 4.1, 3.3, .95, 3.9, ngoic, trang, .28)
for o in list(c.objects)[-18:]: o.location.y += 2.8

# ---------- Landmark 81: bó ống vuông cao thấp khác nhau, mặt kính kẻ tầng bằng ảnh tự vẽ
import numpy as np
def anh_kinh():
    n = 256; a = np.ones((n, n, 4), dtype=np.float32); rd = np.random.default_rng(4)
    for i in range(8):
        for j in range(8):
            v = rd.uniform(.75, 1.2); a[i * 32:i * 32 + 32, j * 32:j * 32 + 32, :3] = np.array((.17, .33, .46)) * v
    for i in range(8): a[i * 32:i * 32 + 6, :, :3] = (.62, .68, .72); a[:, i * 32:i * 32 + 3, :3] = (.74, .78, .8)
    im = bpy.data.images.new('kinh81', n, n); im.pixels.foreach_set(a.ravel()); im.pack(); return im
kinh = bpy.data.materials.new('kinh81'); kinh.use_nodes = True; q = kinh.node_tree.nodes; t = q.new('ShaderNodeTexImage'); t.image = anh_kinh(); b = q['Principled BSDF']; kinh.node_tree.links.new(t.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .16; b.inputs['Metallic'].default_value = .55
c = bo_moi('lm81'); bac = vl('bac81', (.8, .84, .87), .3, .7); O_ = 1.5
CAO81 = [[13, 17, 20, 16, 12], [18, 24, 29, 23, 17], [21, 30, 36, 31, 22], [17, 25, 28, 24, 18], [12, 16, 21, 17, 13]]
for i in range(5):
    for j in range(5):
        h = CAO81[i][j]; x, y, r = (j - 2) * O_, (i - 2) * O_, O_ / 2 - .035; P, F, UV = [], [], []
        for a, (p, q_) in enumerate((((-r, -r), (r, -r)), ((r, -r), (r, r)), ((r, r), (-r, r)), ((-r, r), (-r, -r)))):
            P += [(x + p[0], y + p[1], 0), (x + q_[0], y + q_[1], 0), (x + q_[0], y + q_[1], h), (x + p[0], y + p[1], h)]; F.append(tuple(range(a * 4, a * 4 + 4))); UV += [(0, 0), (.5, 0), (.5, h / 3.2), (0, h / 3.2)]
        me = bpy.data.meshes.new('ong'); me.from_pydata(P, [], F); uv = me.uv_layers.new(name='UVMap')
        for l, u in zip(uv.data, UV): l.uv = u
        me.materials.append(kinh); c.objects.link(bpy.data.objects.new('ong', me)); hop(c, (O_ - .02, O_ - .02, .22), (x, y, h + .1), bac)
        for sx in (-1, 1):
            for sy in (-1, 1): hop(c, (.09, .09, h + .5), (x + sx * r, y + sy * r, h / 2 + .25), bac)
tru(c, .28, 5, (0, 0, 38.4), bac, r2=.04, canh=12); hop(c, (10.5, 10.5, 1.7), (0, 0, .85), kinh); hop(c, (10.9, 10.9, .2), (0, 0, 1.8), bac)
