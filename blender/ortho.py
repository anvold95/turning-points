"""Orthographic front view of a GLB at a given scale, to lay over a measured drawing.
python3.11 blender/ortho.py in.glb out.png W H px_per_m cx cz   (cx, cz: world point at the image centre)"""
import bpy, sys, math
src, out = sys.argv[1:3]; W, H = int(sys.argv[3]), int(sys.argv[4]); ppm, cx, cz = map(float, sys.argv[5:8])
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=src)
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .55
bpy.ops.object.light_add(type="SUN", rotation=(math.radians(50), 0, math.radians(-35))); bpy.context.object.data.energy = 2.5
bpy.ops.object.camera_add(location=(cx, -200, cz), rotation=(math.pi / 2, 0, 0)); c = bpy.context.object; S.camera = c
c.data.type = "ORTHO"; c.data.ortho_scale = max(W, H) / ppm; c.data.clip_end = 500
S.render.engine = "CYCLES"; S.cycles.samples = 12; S.cycles.use_denoising = True; S.render.film_transparent = True
S.render.resolution_x, S.render.resolution_y = W, H
if len(sys.argv) > 8:   # side view: camera looks along the given yaw (degrees), e.g. 90 = from +X
    a = math.radians(float(sys.argv[8])); c.location = (math.sin(a) * 200, -math.cos(a) * 200, cz) if True else 0; c.rotation_euler = (math.pi / 2, 0, a); c.location.x += math.cos(a) * cx; c.location.y += math.sin(a) * cx
S.view_settings.view_transform = "Standard"; S.render.filepath = out; bpy.ops.render.render(write_still=True)
