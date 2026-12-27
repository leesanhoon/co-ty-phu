# Xuất xe (bánh rời để quay) và người (còn xương), đơn vị mét, chân chạm z=0, mặt trước quay về -Y (trong trình duyệt là +Z):
# blender -b --python-exit-code 1 --python tools/xuat_xe_nguoi.py -- <thư mục ra> <thư mục ảnh soi> [tên,tên]
import bpy, sys, os, math
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index('--') + 1:]
RA, SOI = os.path.abspath(A[0]), os.path.abspath(A[1]); os.makedirs(RA, exist_ok=True); os.makedirs(SOI, exist_ok=True)
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'asset', 'goc')
# tên: mã, loại, cỡ (xe: dài, người: cao), xoay quanh Z (độ), số tam giác tối đa, bỏ các nhánh có tên bắt đầu bằng
MAU = {'xedap': ('577376', 'xe', 1.8, -90, 9000, ()), 'oto': ('d7ac46', 'xe', 4.1, 0, 18000, ('Shadow',)), 'xesang': ('bf29ac', 'xe', 5.1, 180, 30000, ('Background',)),
       'ng_nam1': ('304bad', 'nguoi', 1.70, 0, 13000, ()), 'ng_nam2': ('355782', 'nguoi', 1.72, 0, 13000, ()), 'ng_nu1': ('c659bd', 'nguoi', 1.64, 0, 13000, ())}
tam = lambda me: sum(len(p.vertices) - 2 for p in me.polygons)

def hop(obs):
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); P = []
    for o in obs:
        e = o.evaluated_get(dg); m = e.to_mesh(); P += [e.matrix_world @ v.co for v in m.vertices]; e.to_mesh_clear()
    return [Vector([g(p[i] for p in P) for i in range(3)]) for g in (min, max)]
def to_tien(o):
    while o: yield o; o = o.parent
def giam(o, han):
    t = tam(o.data)
    if t > han:
        d = o.modifiers.new('giam', 'DECIMATE'); d.ratio = han / t
        bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='giam')
def gop(obs, ten):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = ten; return o
def thu_anh(to):
    import numpy as np
    doi_anh = {}  # ảnh xám 1 kênh: bộ ghi WebP không nhận, chép sang ảnh 3 kênh
    for m in bpy.data.materials:
        for n in (m.node_tree.nodes if m.use_nodes else []):
            if n.type != 'TEX_IMAGE' or not n.image or n.image.depth > 8 or not n.image.size[0]: continue
            i = n.image
            if i.name not in doi_anh:
                q = bpy.data.images.new('rgb_' + i.name, *i.size, alpha=False); q.colorspace_settings.name = i.colorspace_settings.name
                a = np.empty(len(i.pixels), dtype=np.float32); i.pixels.foreach_get(a); q.pixels.foreach_set(a); q.pack(); doi_anh[i.name] = q
            n.image = doi_anh[i.name]
    for i in bpy.data.images:
        if i.size[0] and max(i.size) > to: k = to / max(i.size); i.scale(max(1, int(i.size[0] * k)), max(1, int(i.size[1] * k)))

for ten in (A[2].split(',') if len(A) > 2 else MAU):
    ma, loai, co, xoay, han, bo = MAU[ten]
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
    bpy.ops.import_scene.gltf(filepath=f'{G}/{ma}.glb')
    xoa = [o for o in s.objects if any(q.name.startswith(b) for b in bo for q in to_tien(o))]
    arm = next((o for o in s.objects if o.type == 'ARMATURE'), None)
    if loai == 'nguoi':  # bỏ khối hiển thị xương do bộ nhập thêm vào, chỉ giữ lưới có gắn xương
        xoa += [o for o in s.objects if o.type == 'MESH' and not any(m.type == 'ARMATURE' for m in o.modifiers) and o not in xoa]
    for o in xoa: bpy.data.objects.remove(o)
    luoi = [o for o in s.objects if o.type == 'MESH']; assert luoi, (ten, 'không còn lưới')
    if loai == 'nguoi':
        assert arm, (ten, 'không có xương'); arm.animation_data_clear()
        for a in list(bpy.data.actions): bpy.data.actions.remove(a)
        for b in arm.pose.bones: b.matrix_basis = Matrix.Identity(4)
    lo, hi = hop(luoi); k = co / ((hi.z - lo.z) if loai == 'nguoi' else max(hi.x - lo.x, hi.y - lo.y))
    M = Matrix.Rotation(math.radians(xoay), 4, 'Z') @ Matrix.Scale(k, 4) @ Matrix.Translation(-Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z)))
    if loai == 'xe':
        nhom = {}
        for o in luoi:
            b = ([q.name for q in to_tien(o) if q.name.startswith('Wheel')] or ['than'])[-1]; W = M @ o.matrix_world
            o.data = o.data.copy(); o.parent = None; o.data.transform(W); o.matrix_world = Matrix.Identity(4)
            if W.determinant() < 0: o.data.flip_normals()
            nhom.setdefault(b, []).append(o)
        for o in [o for o in s.objects if o.type != 'MESH']: bpy.data.objects.remove(o)
        ra = []
        for b, obs in nhom.items():
            o = gop(obs, 'than' if b == 'than' else 'banh' + str(len([r for r in ra if r.name.startswith('banh')]) + 1)); ra.append(o)
            if b != 'than':  # gốc nằm ở trục bánh
                q = [v.co for v in o.data.vertices]; t = Vector([(min(p[i] for p in q) + max(p[i] for p in q)) / 2 for i in range(3)]); o.data.transform(Matrix.Translation(-t)); o.location = t
        tong = sum(tam(o.data) for o in ra)
        for o in ra: giam(o, int(han * tam(o.data) / tong))
    else:
        goc = bpy.data.objects.new('nguoi', None); s.collection.objects.link(goc)
        for o in [o for o in s.objects if o.parent is None and o is not goc]: o.parent = goc
        goc.matrix_world = M; ra = luoi; tong = sum(tam(o.data) for o in ra)
        for o in ra: giam(o, max(60, int(han * tam(o.data) / tong)))
    thu_anh(1024); lo, hi = hop(ra)
    f = f'{RA}/{ten}.glb'
    bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', export_image_format='WEBP', export_image_quality=85, export_animations=False, export_skins=True, export_yup=True)
    print('XN', ten, tong, '->', sum(tam(o.data) for o in ra), 'tam giac', os.path.getsize(f) // 1024, 'KB', 'kich', [round(q, 2) for q in hi - lo], 'day', round(lo.z, 3), [o.name for o in ra][:8], flush=True)
    # ảnh soi: nhập lại đúng tệp vừa xuất, nhìn chéo từ phía trước
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; bpy.ops.import_scene.gltf(filepath=f)
    for o in list(s.objects):
        if loai == 'nguoi' and o.type == 'MESH' and not any(m.type == 'ARMATURE' for m in o.modifiers): bpy.data.objects.remove(o)
    lo, hi = hop([o for o in s.objects if o.type == 'MESH']); c = (lo + hi) / 2; r = (hi - lo).length
    for d, e in (((.6, .7, -1), 3.5), ((-.8, .3, -.4), 1.2)):
        l = bpy.data.lights.new('l', 'SUN'); l.energy = e; o = bpy.data.objects.new('l', l); s.collection.objects.link(o); o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler()
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .38, .42, 1)
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = r * 1.02; cam.clip_end = r * 20; co_ = bpy.data.objects.new('c', cam); s.collection.objects.link(co_); s.camera = co_
    d = Vector((math.sin(.5), -math.cos(.5), .3)).normalized(); co_.location = c + d * r * 3; co_.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 12; s.cycles.use_denoising = True; s.render.resolution_x = s.render.resolution_y = 400
    s.render.filepath = f'{SOI}/{ten}.png'; bpy.ops.render.render(write_still=True)
print('XN XONG', flush=True)
