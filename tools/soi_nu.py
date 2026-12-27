import bpy, os, sys
from mathutils import Vector
D = os.path.dirname(os.path.abspath(__file__)); sys.path.append(D); from dang_nu import dang_nu
bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; bpy.ops.import_scene.gltf(filepath=D + '/../asset/goc/f4b22e.glb'); bpy.context.view_layer.update(); dang_nu(list(s.objects))
for d, e in (((.5, .8, -.8), 3.2), ((-.8, .4, -.3), 1.2)): l = bpy.data.lights.new('l', 'SUN'); l.energy = e; o = bpy.data.objects.new('l', l); s.collection.objects.link(o); o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler()
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.4, .42, .45, 1)
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; co = bpy.data.objects.new('c', cam); s.collection.objects.link(co); s.camera = co
s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 16; s.cycles.use_denoising = True; s.render.resolution_x = s.render.resolution_y = 600
for n, d, c, r in (('truoc', (0, -1, .1), (0, 0, 0), 2.2), ('cheo', (.7, -.7, .1), (0, 0, 0), 2.2), ('vai', (0, -1, .1), (0, 0, .5), .9), ('sau', (-.5, .85, .1), (0, 0, .4), 1.1)):
    d = Vector(d).normalized(); cam.ortho_scale = r; co.location = Vector(c) + d * 6; co.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); s.render.filepath = D + f'/../asset/soi_mat/nu_{n}.png'; bpy.ops.render.render(write_still=True)
print('NU XONG')
