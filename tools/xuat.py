# Xuất từng mẫu sang GLB nhẹ cho trình duyệt:
# blender -b --python-exit-code 1 --python tools/xuat.py -- <thư mục ra> 64 1 toan [tên,tên]
# Vân lặp (tường, mái, gỗ) không nhúng vào GLB: vật liệu mang extras van + nhuom, trình duyệt gắn vân dùng chung.
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); __file__ = os.path.join(HERE, 'mockup_pho.py')
exec(open(__file__).read().split('# ---------- đất, đường')[0])
os.makedirs(RA, exist_ok=True)
exec(open(os.path.join(HERE, 'bieu_tuong.py')).read())
CHON = A[4].split(',') if len(A) > 4 else list(KHO)
NGAN = {'chuacau': 30000, 'lm81': 9000, 'moigioi': 14000, 'q_aodai': 12000, 'q_doanhnhan': 12000, 'q_cub': 12000, 'q_xichlo': 12000, 'q_banhmi': 8000, 'thaprua': 12000, 'khuevan': 9000, 'nhatho': 12000, 'mieu': 9000,
        'da': 5000, 'dua': 2500, 'chuoi': 2000, 'ghenhua': 500, 'cot': 1500, 'gio': 1200, 'den1': 700, 'den2': 700, 'den3': 700, 'den4': 700}
MAC, ANH = 8000, 1024
THO = {'mieu': .05, 'khuevan': .02}                      # gộp đỉnh thô: mẫu ở xa, nhiều mảnh rời
NHO = {'mieu', 'khuevan', 'nhatho', 'motcot', 'su1', 'su2', 'den1', 'den2', 'den3', 'den4', 'gio', 'ghenhua', 'cot', 'dua', 'chuoi', 'ghe', 'xenuoc', 'q_ganh'}  # vân 512
def tach_manh(bm):
    con = set(bm.verts); ra = []
    while con:
        v = con.pop(); chong = [v]; vs = [v]
        while chong:
            for e in chong.pop().link_edges:
                for w in e.verts:
                    if w in con: con.discard(w); chong.append(w); vs.append(w)
        ra.append(vs)
    return ra
def tia_la(me, giu):
    """Bỏ bớt cụm lá rời, phóng to cụm còn lại để tán không thưa."""
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); rd = random.Random(5); bo = []
    for vs in tach_manh(bm):
        if len(vs) > 60: continue
        if rd.random() > giu: bo += vs; continue
        t = sum((v.co for v in vs), Vector()) / len(vs)
        for v in vs: v.co = t + (v.co - t) * min(2.2, giu ** -.5)
    bmesh.ops.delete(bm, geom=bo, context='VERTS'); bm.to_mesh(me); bm.free()
def anh_mau(i):
    """Ảnh xám 1 kênh: bộ ghi WebP không nhận, chép sang ảnh RGBA."""
    if i.depth > 8: return i
    import numpy as np
    if i.name not in kho_anh:
        n = bpy.data.images.new('rgb_' + i.name, *i.size, alpha=False); n.colorspace_settings.name = i.colorspace_settings.name
        a = np.empty(len(i.pixels), dtype=np.float32); i.pixels.foreach_get(a); n.pixels.foreach_set(a); n.pack(); kho_anh[i.name] = n
    return kho_anh[i.name]
kho_anh = {}
kho_vl = {}

def doc_van(m):
    if not m or not m.use_nodes: return None
    t = next((n for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.projection == 'BOX' and n.image.filepath.endswith('_mau.jpg')), None)
    if not t: return None
    mp = next(n for n in m.node_tree.nodes if n.type == 'MAPPING'); mx = next((n for n in m.node_tree.nodes if n.type == 'MIX'), None)
    return os.path.basename(t.image.filepath)[:-8], mp.inputs['Scale'].default_value[0], tuple(round(q, 3) for q in mx.inputs[7].default_value[:3]) if mx else (1, 1, 1)

def vl_moi(m, v):
    if m.name not in kho_vl:
        n = bpy.data.materials.new('x_' + m.name); n.use_nodes = True; n['van'] = v[0]; n['nhuom'] = list(v[2])
        n.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*(min(1, q) for q in v[2]), 1); kho_vl[m.name] = n
    return kho_vl[m.name]

def trai_uv(me):
    """Trải UV kiểu hộp theo toạ độ riêng của khối, giống phép chiếu BOX lúc dựng mockup."""
    v = [doc_van(m) for m in me.materials]
    if me.uv_layers: me.uv_layers[0].name = 'UVMap'
    if not any(v): return
    uv = me.uv_layers[0] if me.uv_layers else me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        if p.material_index >= len(v) or not v[p.material_index]: continue
        c = v[p.material_index][1]; n = p.normal; a = max(range(3), key=lambda i: abs(n[i])); i, j = ((1, 2), (0, 2), (0, 1))[a]
        for l in p.loop_indices: q = me.vertices[me.loops[l].vertex_index].co; uv.data[l].uv = (q[i] * c, q[j] * c)
    for i, x in enumerate(v):
        if x: me.materials[i] = vl_moi(me.materials[i], x)

tam = lambda me: sum(len(p.vertices) - 2 for p in me.polygons)
BC = {}
for ten in CHON:
    e = dat(ten, 0, 0); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); ra = []
    for it in dg.object_instances:
        if not it.is_instance or not it.parent or it.parent.original != e or it.object.type not in ('MESH', 'CURVE', 'FONT'): continue
        ra.append((bpy.data.meshes.new_from_object(it.object, preserve_all_data_layers=True, depsgraph=dg), it.matrix_world.copy()))
    bpy.data.objects.remove(e); obs = []
    assert ra, (ten, 'không có lưới')
    for me, M in ra:
        trai_uv(me); me.transform(M)
        if M.determinant() < 0: me.flip_normals()
        o = bpy.data.objects.new(ten, me); C.objects.link(o); obs.append(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; truoc = tam(o.data); han = NGAN.get(ten, MAC); anh_to = 512 if ten in NHO else ANH
    if ten == 'da': tia_la(o.data, .3)
    if truoc > han:
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=THO.get(ten, 1e-5)); bm.to_mesh(o.data); bm.free()
        d = o.modifiers.new('giam', 'DECIMATE'); d.ratio = han / max(han, tam(o.data)); bpy.ops.object.modifier_apply(modifier='giam')
    for m in o.data.materials:
        if not m or not m.use_nodes: continue
        for n in m.node_tree.nodes:
            if n.type != 'TEX_IMAGE' or not n.image: continue
            n.image = anh_mau(n.image)
            if max(n.image.size) > anh_to: k = anh_to / max(n.image.size); n.image.scale(max(1, int(n.image.size[0] * k)), max(1, int(n.image.size[1] * k)))
    f = f'{RA}/{ten}.glb'
    bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', use_selection=True, export_image_format='WEBP', export_image_quality=82, export_extras=True, export_animations=False, export_yup=True)
    P = [v.co for v in o.data.vertices]; hop_ = [[round(g(p[i] for p in P), 3) for i in range(3)] for g in (min, max)]
    BC[ten] = dict(truoc=truoc, sau=tam(o.data), kb=os.path.getsize(f) // 1024, vl=len(o.data.materials), hop=hop_)
    print('XUAT', ten, truoc, '->', BC[ten]['sau'], 'tam giac,', BC[ten]['kb'], 'KB,', BC[ten]['vl'], 'vl', flush=True); bpy.data.objects.remove(o)
p = f'{RA}/mau.json'; cu = json.load(open(p)) if os.path.exists(p) else {}; cu.update(BC); json.dump(cu, open(p, 'w'), ensure_ascii=False, indent=0)
print('XUAT XONG', len(BC), 'mau', sum(b['sau'] for b in BC.values()), 'tam giac', sum(b['kb'] for b in BC.values()), 'KB')
