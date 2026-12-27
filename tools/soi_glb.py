# Soi các GLB đã xuất, gắn lại vân lặp như trình duyệt: blender -b --python tools/soi_glb.py -- <thư mục ảnh> <góc> tên tên ...
import bpy, sys, os, math
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]; G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); RA = os.path.abspath(A[0]); goc = math.radians(float(A[1])); os.makedirs(RA, exist_ok=True)
for ten in A[2:]:
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; bpy.ops.import_scene.gltf(filepath=f'{G}/asset/web/{ten}.glb')
    for m in bpy.data.materials:
        if 'van' not in m: continue
        n, l = m.node_tree.nodes, m.node_tree.links; b = next(x for x in n if x.type == 'BSDF_PRINCIPLED'); t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f"{G}/asset/van/{m['van']}_mau.jpg", check_existing=True)
        x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*m['nhuom'], 1); l.new(t.outputs[0], x.inputs[6]); l.new(x.outputs[2], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .8
    P = [o.matrix_world @ v.co for o in s.objects if o.type == 'MESH' for v in o.data.vertices]; lo, hi = [Vector([g(p[i] for p in P) for i in range(3)]) for g in (min, max)]; c = (lo + hi) / 2; r = (hi - lo).length
    for d, e in (((.5, .6, -.8), 3.6), ((-.8, .3, -.4), .8)):
        q = bpy.data.lights.new('l', 'SUN'); q.energy = e; o = bpy.data.objects.new('l', q); s.collection.objects.link(o); o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler()
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.45, .55, .68, 1)
    k = bpy.data.cameras.new('c'); k.type = 'ORTHO'; k.ortho_scale = r * .95; k.clip_end = r * 20; o = bpy.data.objects.new('c', k); s.collection.objects.link(o); s.camera = o
    d = Vector((math.sin(goc), -math.cos(goc), .32)).normalized(); o.location = c + d * r * 3; o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 24; s.cycles.use_denoising = True; s.render.resolution_x = s.render.resolution_y = 700; s.view_settings.view_transform = 'AgX'
    s.render.filepath = f'{RA}/{ten}.png'; bpy.ops.render.render(write_still=True); print('SG', ten, [round(v, 2) for v in hi - lo], flush=True)
