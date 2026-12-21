"""Render a flat, evenly lit orthographic picture of a building's front for background impostors.
python3.11 blender/facade_render.py in.glb out.jpg width_m height_m"""
import bpy, sys, math
a = sys.argv[1:]; src, out, W, H = a[0], a[1], float(a[2]), float(a[3])
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=src)
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.75, 0.78, 0.85, 1); w.node_tree.nodes["Background"].inputs[1].default_value = 0.9
bpy.ops.object.light_add(type="SUN", rotation=(math.radians(55), 0, math.radians(-30))); bpy.context.object.data.energy = 2.2
bpy.ops.object.camera_add(location=(0, -40, H / 2), rotation=(math.radians(90), 0, 0)); c = bpy.context.object; S.camera = c
c.data.type = "ORTHO"; c.data.ortho_scale = max(W, H)
S.render.engine = "CYCLES"; S.cycles.samples = 32; S.cycles.use_denoising = True
S.render.resolution_x = int(512 * W / max(W, H)) * 2; S.render.resolution_y = int(512 * H / max(W, H)) * 2
S.render.film_transparent = False; S.view_settings.view_transform = "Standard"; S.render.image_settings.file_format = "JPEG"; S.render.image_settings.quality = 85
S.render.filepath = out; bpy.ops.render.render(write_still=True); print("facade", out)
