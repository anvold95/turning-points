"""One small picture per piece for the build menu, laid out in a sheet: m/pieces.webp + the order in m/pieces.txt"""
import bpy, sys, os, math, glob
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.device = "CPU"; S.cycles.samples = 20; S.cycles.use_denoising = False
try: S.cycles.use_denoising = True
except Exception: pass
S.render.resolution_x = S.render.resolution_y = 144; S.render.film_transparent = True; S.view_settings.view_transform = "Standard"
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.75, .86, 1, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .55
sun = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN")); sun.data.energy = 2.6; sun.data.angle = .1; sun.data.color = (1, .93, .8); sun.rotation_euler = (.7, .15, -.6); S.collection.objects.link(sun)
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); cam.data.type = "ORTHO"; S.collection.objects.link(cam); S.camera = cam
L = sys.argv[1:]; os.makedirs("/tmp/pi", exist_ok=True)
def add(f):
    b = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f); return [o for o in bpy.data.objects if o not in b]
for n in L:
    O = add(f"/tmp/pc/{n}.glb") if n not in ("swing", "catapult", "chest") else add(f"/tmp/pc/{n}_f.glb" if n == "swing" else "/tmp/pc/catapult.glb" if n == "catapult" else "/tmp/pc/chest_b.glb")
    if n == "swing": q = add("/tmp/pc/swing_s.glb"); [setattr(o, "location", o.location + Vector((0, 0, 2.55))) for o in q if o.parent is None]; O += q
    if n == "catapult": q = add("/tmp/pc/catapult_s.glb"); [setattr(o, "location", o.location + Vector((0, 0, .75))) for o in q if o.parent is None]; O += q
    if n == "chest": q = add("/tmp/pc/chest_l.glb"); [setattr(o, "location", o.location + Vector((0, .28, .42))) for o in q if o.parent is None]; O += q
    bpy.context.view_layer.update(); P = [o.matrix_world @ Vector(c) for o in O if o.type == "MESH" for c in o.bound_box]; lo = Vector([min(p[i] for p in P) for i in range(3)]); hi = Vector([max(p[i] for p in P) for i in range(3)]); c = (lo + hi) / 2
    d = Vector((-.62, -1, .5)).normalized(); cam.location = c + d * 20; cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler(); bpy.context.view_layer.update(); mi = cam.matrix_world.inverted(); Q = [mi @ p for p in P]
    ex = max(max(abs(q.x) for q in Q), max(abs(q.y) for q in Q)) * 2.12; cam.data.ortho_scale = ex; S.render.filepath = f"/tmp/pi/{n}.png"; bpy.ops.render.render(write_still=True)
    for o in O: bpy.data.objects.remove(o, do_unlink=True)
