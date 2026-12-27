# Tìm ảnh hỏng và phần nặng: blender -b --python tools/soi_xuat.py -- x 64 1 toan
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); __file__ = os.path.join(HERE, 'mockup_pho.py')
exec(open(__file__).read().split('# ---------- đất, đường')[0])
for ten in ('su1', 'su2', 'cot', 'q_xichlo', 'q_aodai'):
    for m in {m for o in KHO[ten].objects if o.type == 'MESH' for m in o.data.materials if m and m.use_nodes}:
        for n in m.node_tree.nodes:
            if n.type == 'TEX_IMAGE' and n.image: i = n.image; print('ANH', ten, m.name, i.name, tuple(i.size), i.channels, i.depth, i.file_format, i.colorspace_settings.name, 'data', i.has_data, 'goi', bool(i.packed_file))
for ten in ('mieu', 'khuevan', 'da'):
    bm = bmesh.new()
    for o in KHO[ten].objects:
        if o.type == 'MESH': bm.from_mesh(o.data)
    a = len(bm.faces); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); con = set(bm.verts); dao = []
    while con:
        v = con.pop(); chong = [v]; f = set()
        while chong:
            q = chong.pop(); f.update(q.link_faces)
            for e in q.link_edges:
                w = e.other_vert(q)
                if w in con: con.discard(w); chong.append(w)
        dao.append(len(f))
    dao.sort(reverse=True); print('LUOI', ten, 'doi tuong', len(KHO[ten].objects), 'mat', a, '->', len(bm.faces), 'manh', len(dao), 'manh duoi 20 mat', sum(d < 20 for d in dao), 'lon nhat', dao[:8]); bm.free()
