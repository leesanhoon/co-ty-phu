# Render mọi GLB trong asset/goc cùng ánh sáng: blender -b --python tools/soi.py -- <thư mục ra> <góc,góc> [uid ...]
import bpy, sys, math, os, glob, time
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]
OUT = os.path.abspath(A[0]); angs = [float(x) for x in A[1].split(',')]; ids = A[2:]
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'asset', 'goc')
os.makedirs(OUT, exist_ok=True)
fs = [f'{G}/{i}.glb' for i in ids] if ids else sorted(glob.glob(G + '/*.glb'), key=os.path.getsize)
for f in fs:
    n = os.path.basename(f)[:-4]; t = time.time()
    todo = [a for a in angs if not os.path.exists(f'{OUT}/{n}_{int(a)}.png')]
    if not todo: continue
    try:
        bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
        bpy.ops.import_scene.gltf(filepath=f)
        bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
        P = []; tri = 0
        for o in s.objects:
            if o.type == 'MESH' and not o.hide_render:
                e = o.evaluated_get(dg); m = e.to_mesh(); tri += len(m.polygons)
                P += [e.matrix_world @ v.co for v in m.vertices][::max(1, len(m.vertices) // 3000)]; e.to_mesh_clear()
        lo = Vector([min(p[i] for p in P) for i in range(3)]); hi = Vector([max(p[i] for p in P) for i in range(3)])
        c = (lo + hi) / 2; r = (hi - lo).length
        def light(d, e, col):
            l = bpy.data.lights.new('l', 'SUN'); l.energy = e; l.angle = .1; l.color = col
            o = bpy.data.objects.new('l', l); s.collection.objects.link(o); o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler()
        light((.6, .7, -1), 3.5, (1, .95, .88)); light((-.8, .3, -.4), 1.2, (.8, .88, 1))
        w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .38, .42, 1)
        cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = r * 1.02; cam.clip_start = r * .01; cam.clip_end = r * 20
        co = bpy.data.objects.new('c', cam); s.collection.objects.link(co); s.camera = co
        s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 12; s.cycles.use_denoising = True; s.cycles.max_bounces = 4
        s.render.resolution_x = s.render.resolution_y = 400
        for a in todo:
            q = math.radians(a); d = Vector((math.sin(q), -math.cos(q), .4)).normalized()
            co.location = c + d * r * 3; co.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
            s.render.filepath = f'{OUT}/{n}_{int(a)}.png'; bpy.ops.render.render(write_still=True)
        dm = hi - lo
        print(f'SOI {n} tri={tri} kich={dm.x:.2f}x{dm.y:.2f}x{dm.z:.2f} mesh={sum(o.type=="MESH" for o in s.objects)} xuong={sum(o.type=="ARMATURE" for o in s.objects)} {time.time()-t:.0f}s', flush=True)
    except Exception as e: print('SOI', n, 'LOI', e, flush=True)
print('SOI xong', flush=True)
