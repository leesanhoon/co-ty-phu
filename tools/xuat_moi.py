# Xuất mẫu đợt "đồ hoạ 2" sang GLB nhẹ: blender -b --python-exit-code 1 --python tools/xuat_moi.py -- <thư mục ra> [tên,tên]
# Chuẩn ra: mặt tiền về -Y (three: +Z), đáy z=0, tâm x/y ở 0. Sau đó nén bằng tools/nen.sh.
import bpy, bmesh, sys, os, math, random, json
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index('--') + 1:]; RA = os.path.abspath(A[0]); os.makedirs(RA, exist_ok=True)
GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'asset', 'goc')

# uid, xoay (độ), theo trục nào, cỡ (đơn vị game), số tam giác tối đa, cỡ ảnh; bo: tên lưới/vật liệu bỏ; cat: hộp giữ lại (toạ độ gốc)
M = {
 'sg5': dict(u='f147ad', xoay=0, theo='x', co=3.5, tam=8000, anh=1024),
 'sg6': dict(u='f2ffe6', xoay=0, theo='x', co=3.5, tam=6000, anh=1024),
 'sg7': dict(u='51ceca', xoay=0, theo='x', co=3.5, tam=5500, anh=1024),
 'cc1': dict(u='a541c1', xoay=-90, theo='x', co=3.6, tam=22000, anh=512, cat=((-4.3, -4.5, .02), (5.0, 4.6, 17.6)), bo=['decal', 'grass', 'dustbin', 'bottle', 'Material.003', 'Material.004']),
 'ha4': dict(u='2f2c7d', xoay=-90, theo='x', co=3.5, tam=16000, anh=512),
 'ha5': dict(u='6bd290', xoay=0, theo='x', co=3.5, tam=14000, anh=512, bo=['Text']),
 'ha6': dict(u='724109', xoay=0, theo='x', co=3.45, tam=9000, anh=1024, nua=-1),
 'ha7': dict(u='724109', xoay=0, theo='x', co=3.45, tam=9000, anh=1024, nua=1),
 'ns2': dict(u='835913', xoay=0, theo='x', co=3.6, tam=12000, anh=1024),
 'ns3': dict(u='fce03a', xoay=0, theo='x', co=3.6, tam=10000, anh=512),
 'ns4': dict(u='2dc6d0', xoay=-270, theo='x', co=3.4, tam=12000, anh=512),
 'cay1': dict(u='d989c0', theo='z', co=5.6, tam=9000, anh=512, la='leaves', giu=.75),
 'cay2': dict(u='a9fabf', theo='z', co=5.2, tam=9000, anh=512, la='DB2X2', giu=.85),
 'dua2': dict(u='08ccca', theo='z', co=4.6, tam=1800, anh=512, la='Material.002', giu=1),
 'bonsai': dict(u='d2edb3', theo='z', co=1.0, tam=2400, anh=512, cat=((-150, -140, -5), (120, 140, 400))),
 'chau': dict(u='9c6ecc', theo='z', co=.85, tam=800, anh=512),
 'phoi': dict(u='6f13cc', theo='y', co=2.6, tam=3500, anh=512),
 'bon': dict(u='1745c9', theo='x', co=1.5, tam=508, anh=512),
 'maihien': dict(u='e8720e', theo='x', co=2.9, tam=466, anh=512),
 'cn1': dict(u='3b9304', theo='x', co=0.8, tam=900, anh=512, cat=((-5.5, -1, 5.8), (-4.45, .1, 6.88))),
 'cn2': dict(u='3b9304', theo='x', co=1.0, tam=900, anh=512, cat=((-4.5, -1, 2.29), (-2.96, .1, 3.41))),
 'cn3': dict(u='3b9304', theo='x', co=0.95, tam=900, anh=512, cat=((-2.32, -1, 5.14), (-0.77, .1, 6.93))),
 'cn4': dict(u='3b9304', theo='x', co=0.85, tam=900, anh=512, cat=((4.52, -1, 4.93), (5.77, .1, 6.34))),
 'cs1': dict(u='3b9304', theo='x', co=1.0, tam=900, anh=512, cat=((-0.19, -1, 4.98), (1.8, .1, 6.97))),
 'cs2': dict(u='3b9304', theo='x', co=1.0, tam=900, anh=512, cat=((2.17, -1, 4.98), (4.21, .1, 7.02))),
 'cs3': dict(u='3b9304', theo='x', co=1.4, tam=900, anh=512, cat=((-5.46, -1, 3.54), (-2.46, .1, 5.68))),
 'sapthit': dict(u='0cd04f', theo='x', co=1.9, tam=2100, anh=512, cat=((-7.6, -3.5, -.1), (.1, 3.6, 4.7))),
}
CHON = A[1].split(',') if len(A) > 1 else list(M)
tam = lambda me: sum(len(p.vertices) - 2 for p in me.polygons)

def hopcat(bm, lo, hi):
    for i in range(3):
        for s, v in ((-1, lo[i]), (1, hi[i])):
            n = Vector((0, 0, 0)); n[i] = s; c = Vector((0, 0, 0)); c[i] = v
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=c, plane_no=n, clear_outer=True)

def tia_la(me, giu):
    """Bớt cụm lá rời, phóng to cụm còn lại để tán không thưa."""
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); rd = random.Random(5); con = set(bm.verts); bo = []
    while con:
        v = con.pop(); ch = [v]; vs = [v]
        while ch:
            for e in ch.pop().link_edges:
                for w in e.verts:
                    if w in con: con.discard(w); ch.append(w); vs.append(w)
        if rd.random() > giu: bo += vs; continue
        t = sum((v.co for v in vs), Vector()) / len(vs)
        for v in vs: v.co = t + (v.co - t) * min(1.8, giu ** -.5)
    bmesh.ops.delete(bm, geom=bo, context='VERTS'); bm.to_mesh(me); bm.free()

def giam(o, han):
    t = tam(o.data)
    if t <= han: return
    bm = bmesh.new(); bm.from_mesh(o.data); d = max(o.dimensions) or 1; bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=d * 1e-5); bm.to_mesh(o.data); bm.free()
    m = o.modifiers.new('g', 'DECIMATE'); m.ratio = min(1, han / max(1, tam(o.data))); bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='g')

def anh_rgb(i):
    """Ảnh xám 1 kênh: bộ ghi WebP không nhận, chép sang ảnh RGBA."""
    if i.depth > 8: return i
    import numpy as np
    n = bpy.data.images.new('rgb_' + i.name, *i.size, alpha=False); n.colorspace_settings.name = i.colorspace_settings.name
    a = np.empty(len(i.pixels), dtype=np.float32); i.pixels.foreach_get(a); n.pixels.foreach_set(a); n.pack(); return n

# Ô có chữ Hán trong ảnh vân của 724109 (ảnh 1024, gốc trên trái): tô phẳng bằng màu nền của chính ô đó
O_CHU = [(872,16,1016,276),(866,300,1018,540),(926,750,1006,1000),(24,838,210,906),(276,836,515,916),(705,826,866,888),(22,938,238,1018),(254,926,418,988),(430,922,560,992),(568,924,702,988),(750,928,878,982)]
def xoa_chu(i):
    import numpy as np
    w, h = i.size; a = np.empty(w * h * 4, dtype=np.float32); i.pixels.foreach_get(a); a = a.reshape(h, w, 4)
    for x0, y0, x1, y1 in O_CHU:
        o = a[h - y1 * h // 1024:h - y0 * h // 1024, x0 * w // 1024:x1 * w // 1024]; o[:] = np.median(o.reshape(-1, 4), axis=0)
    i.pixels.foreach_set(a.ravel()); i.update(); i.pack()

KQ = {}
for ten in CHON:
    c = M[ten]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f"{GOC}/{c['u']}.glb"); bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get(); obs = []
    for o in list(bpy.context.scene.objects):
        if o.type != 'MESH': continue
        nhan = [o.name] + [m.name for m in o.data.materials if m]
        if any(b in n for b in c.get('bo', []) for n in nhan): continue
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); T = o.matrix_world.copy(); me.transform(T)
        if T.determinant() < 0: me.flip_normals()
        me.name = nhan[-1]; obs.append(me)
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    lo, hi = c.get('cat', (None, None))
    if 'nua' in c:  # dãy hai căn: bỏ đế tròn, cắt đôi ở giữa, bớt phần sân sau
        P = [v.co for me in obs for v in me.vertices if v.co.z > 3]; x0, x1 = min(p.x for p in P), max(p.x for p in P); y0 = min(p.y for p in P); g = (x0 + x1) / 2; r = (x1 - x0) / 2
        lo, hi = ((x0 - .1, y0 - .1, .9), (g, y0 + r * 2.9, 60)) if c['nua'] < 0 else ((g, y0 - .1, .9), (x1 + .1, y0 + r * 2.9, 60))
    if lo:
        for me in obs: bm = bmesh.new(); bm.from_mesh(me); hopcat(bm, lo, hi); bm.to_mesh(me); bm.free()
        obs = [me for me in obs if len(me.polygons)]
    truoc = sum(tam(me) for me in obs); L = []
    for me in obs:
        if c.get('la') and c['la'] in me.name and c['giu'] < 1: tia_la(me, c['giu'])
        o = bpy.data.objects.new(ten, me); bpy.context.scene.collection.objects.link(o); L.append(o)
    bpy.context.view_layer.update(); tong = sum(tam(o.data) for o in L)
    if tong > c['tam']:  # mảnh nhỏ giữ nguyên, phần cắt dồn vào các lưới nặng
        giu_ = c.get('la'); nang = [o for o in L if not (giu_ and giu_ in o.data.name)]; co_dinh = tong - sum(tam(o.data) for o in nang); con = max(400, c['tam'] - co_dinh); nguong = 0
        S = sorted(tam(o.data) for o in nang); du = con
        for i, t in enumerate(S):  # chia đều hạn mức kiểu "đổ nước"
            nguong = du / (len(S) - i)
            if t > nguong: break
            du -= t
        for o in nang: giam(o, int(max(nguong, 12)))
    bpy.ops.object.select_all(action='DESELECT')
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active = L[0]
    if len(L) > 1:
        for o in L:
            if o.data.uv_layers: o.data.uv_layers[0].name = 'UVMap'
        bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.data.transform(Matrix.Rotation(math.radians(c.get('xoay', 0)), 4, 'Z'))
    P = [v.co for v in o.data.vertices]; lo = Vector([min(p[i] for p in P) for i in range(3)]); hi = Vector([max(p[i] for p in P) for i in range(3)]); d = hi - lo; k = c['co'] / d['xyz'.index(c['theo'])]
    o.data.transform(Matrix.Scale(k, 4) @ Matrix.Translation((-(lo.x + hi.x) / 2, -(lo.y + hi.y) / 2, -lo.z)))
    for m in o.data.materials:
        if not m or not m.use_nodes: continue
        for n in m.node_tree.nodes:
            if n.type == 'TEX_IMAGE' and n.image: n.image = anh_rgb(n.image)
            if n.type == 'TEX_IMAGE' and n.image and max(n.image.size) > c['anh']: q = c['anh'] / max(n.image.size); n.image.scale(max(1, int(n.image.size[0] * q)), max(1, int(n.image.size[1] * q)))
    if 'nua' in c:
        for i in {n.image for m in o.data.materials if m and m.use_nodes for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image}: xoa_chu(i)
    f = f'{RA}/{ten}.glb'; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', use_selection=True, export_image_format='WEBP', export_image_quality=82, export_animations=False, export_yup=True)
    KQ[ten] = [truoc, tam(o.data), os.path.getsize(f) // 1024, [round(x * k, 2) for x in d]]; print('XUAT', ten, truoc, '->', KQ[ten][1], 'tam giac', KQ[ten][2], 'KB', 'co', KQ[ten][3], 'vl', len(o.data.materials), flush=True)
print('XUAT XONG', len(KQ), sum(v[1] for v in KQ.values()), 'tam giac', sum(v[2] for v in KQ.values()), 'KB')
