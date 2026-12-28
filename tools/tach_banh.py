# Tách bánh, giò đạp, chân chống ra khỏi thân xe để chuyển động được: blender -b --python-exit-code 1 --python tools/tach_banh.py -- <thư mục vào> <thư mục ra>
# Toạ độ Blender: mặt trước là -Y. Tên ra: than, banhT* (trước), banhS* (sau), dia (giò đạp), bdT/bdP (bàn đạp), chong
import bpy, sys, numpy as np
VAO, RA = sys.argv[sys.argv.index('--') + 1:][:2]
def banh(cy, cz, r, day, vl=None, xa=0): # mảnh nằm gọn trong hình tròn bánh
    def f(a, b, m):
        q = max(np.hypot(y - cy, z - cz) for y, z in ((a[1], (a[2] + b[2]) / 2), (b[1], (a[2] + b[2]) / 2), ((a[1] + b[1]) / 2, a[2]), ((a[1] + b[1]) / 2, b[2])))
        return q < r * 1.03 and max(abs(a[0]), abs(b[0])) < day and min(abs(a[0]), abs(b[0])) >= xa and (vl is None or m in vl)
    f.tam = (None, cy, cz); return f
def hopT(a0, b0, tam):
    f = lambda a, b, m: all(a[i] >= a0[i] - .006 and b[i] <= b0[i] + .006 for i in range(3)); f.tam = tam; return f
def ben(f, s): g = lambda a, b, m: (a[0] + b[0]) * s > 0 and f(a, b, m); g.tam = f.tam; return g
VL = ('Tire', 'SilverWheel', 'BlackWheel', 'BrakeDisc', 'Logo'); st, ss = banh(-1.64, .34, .345, .9, VL, .6), banh(1.28, .34, .345, .9, VL, .6)
XE = {'xedap': [('banhT', banh(-.55, .365, .356, .034)), ('banhS', banh(.55, .355, .356, .034)), ('bdT', hopT((.07, .06, .46), (.17, .15, .5), (.12, .105, .48))), ('bdP', hopT((-.17, .06, .1), (-.07, .15, .14), (-.12, .1, .12))), ('dia', hopT((-.18, .02, .1), (.18, .19, .5), (0, .1, .305)))],
      'vespa': [('chong', hopT((-.14, -.07, 0), (.14, .01, .15), (0, 0, .14))), ('banhT', banh(-.355, .125, .119, .024)), ('banhS', banh(.295, .115, .119, .024))],
      'xesang': [('banhT1', ben(st, 1)), ('banhT2', ben(st, -1)), ('banhS1', ben(ss, 1)), ('banhS2', ben(ss, -1))]}
for ten, NH in XE.items():
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{VAO}/{ten}.glb'); o = [x for x in bpy.context.scene.objects if x.type == 'MESH']; assert len(o) == 1; o = o[0]
    W = o.matrix_world.copy(); o.parent = None; o.data.transform(W); o.matrix_world.identity(); [bpy.data.objects.remove(x) for x in list(bpy.context.scene.objects) if x is not o]
    me = o.data; V = np.array([v.co for v in me.vertices]); key = {}; idx = [key.setdefault(tuple(np.round(p, 4)), i) for i, p in enumerate(V)]; ph = list(range(len(V)))
    def goc(a):
        while ph[a] != a: ph[a] = ph[ph[a]]; a = ph[a]
        return a
    for p in me.polygons:
        q = [goc(idx[i]) for i in p.vertices]
        for a in q[1:]: ph[goc(a)] = goc(q[0])
    G = {}
    for p in me.polygons: G.setdefault(goc(idx[p.vertices[0]]), []).append(p.index)
    lop = {}
    for ps in G.values():
        P = V[[i for k in ps for i in me.polygons[k].vertices]]; a, b, m = P.min(0), P.max(0), me.materials[me.polygons[ps[0]].material_index].name
        lop.setdefault(next((n for n, f in NH if f(a, b, m)), 'than'), []).extend(ps)
    print('TB', ten, {k: len(v) for k, v in lop.items()}); assert all(n in lop for n, _ in NH), (ten, 'thiếu nhóm')
    for n, f in NH:
        x = o.copy(); x.data = me.copy(); x.name = n; bpy.context.scene.collection.objects.link(x); giu = set(lop[n]); P = V[[i for k in giu for i in me.polygons[k].vertices]]
        import bmesh
        bm = bmesh.new(); bm.from_mesh(x.data); bmesh.ops.delete(bm, geom=[q for q in bm.faces if q.index not in giu], context='FACES'); bm.to_mesh(x.data); bm.free()
        t = list(f.tam); t[0] = float((P[:, 0].min() + P[:, 0].max()) / 2) if t[0] is None else t[0]
        x.data.transform(__import__('mathutils').Matrix.Translation([-q for q in t])); x.location = t
    import bmesh
    bm = bmesh.new(); bm.from_mesh(me); giu = set(lop['than']); bmesh.ops.delete(bm, geom=[q for q in bm.faces if q.index not in giu], context='FACES'); bm.to_mesh(me); bm.free(); o.name = 'than'
    bpy.ops.export_scene.gltf(filepath=f'{RA}/{ten}.glb', export_format='GLB', export_image_format='WEBP', export_image_quality=85, export_animations=False, export_yup=True)
