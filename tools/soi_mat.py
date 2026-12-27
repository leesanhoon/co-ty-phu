# Soi cận mặt + in xương, lưới: blender -b --python tools/soi_mat.py -- <thư mục ra> uid uid ...
import bpy, sys, os
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]; OUT = os.path.abspath(A[0]); os.makedirs(OUT, exist_ok=True)
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'asset', 'goc')
for uid in A[1:]:
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
    bpy.ops.import_scene.gltf(filepath=f'{G}/{uid}.glb'); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); P = []
    for o in s.objects:
        if o.type == 'ARMATURE': print('XUONG', uid, [b.name for b in o.pose.bones][:70])
        if o.type != 'MESH': continue
        e = o.evaluated_get(dg); m = e.to_mesh(); q = [e.matrix_world @ v.co for v in m.vertices]; P += q
        print('LUOI', uid, o.name, len(q), 'x', round(min(p.x for p in q), 2), round(max(p.x for p in q), 2), 'z', round(min(p.z for p in q), 2), round(max(p.z for p in q), 2), [x.name for x in m.materials if x]); e.to_mesh_clear()
    z0, z1 = min(p.z for p in P), max(p.z for p in P); H = z1 - z0; dau = [p for p in P if p.z > z1 - .13 * H]
    c = Vector((sum(p.x for p in dau) / len(dau), sum(p.y for p in dau) / len(dau), z1 - .075 * H))
    for d, e, col in (((.5, .8, -.8), 3.2, (1, .95, .88)), ((-.8, .4, -.3), 1.2, (.8, .88, 1))):
        l = bpy.data.lights.new('l', 'SUN'); l.energy = e; l.color = col; o = bpy.data.objects.new('l', l); s.collection.objects.link(o); o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler()
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.4, .42, .45, 1)
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = .26 * H; cam.clip_start = H * .01; cam.clip_end = H * 20; co = bpy.data.objects.new('c', cam); s.collection.objects.link(co); s.camera = co
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 16; s.cycles.use_denoising = True; s.render.resolution_x = s.render.resolution_y = 500
    for n, d in (('thang', Vector((0, -1, 0))), ('cheo', Vector((.64, -.77, 0)))):
        co.location = c + d * H * 3; co.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); s.render.filepath = f'{OUT}/{uid}_{n}.png'; bpy.ops.render.render(write_still=True)
    print('MAT XONG', uid, flush=True)
