"""Background crowd: the rigged citizens, decimated to ~1200 triangles and baked into held poses (6 walk drawings, 2 idle, 2 talk) for instancing."""
import bpy, sys, os, json
name = os.environ["N"]; out = f"m/_raw_th_{name}.glb"
bpy.ops.wm.read_factory_settings(use_empty=True)
src = f"/tmp/lo/{name}.gltf"; d = json.load(open(f"m/{name}.json"))
from PIL import Image
im = Image.open(f"m/{d['images'][0]['uri']}").convert("RGB").resize((256, 256)); im.save(f"/tmp/lo/{name}.jpg", quality=82); d["images"][0]["uri"] = f"{name}.jpg"; json.dump(d, open(src, "w"))
bpy.ops.import_scene.gltf(filepath=src)
arm = next(o for o in bpy.data.objects if o.type == "ARMATURE"); me = next(o for o in bpy.data.objects if o.type == "MESH" and o.find_armature())
for o in list(bpy.data.objects):
    if o.type == "MESH" and o is not me: bpy.data.objects.remove(o)
bpy.context.view_layer.objects.active = me; me.select_set(True)
w = me.modifiers.new("w", "WELD"); w.merge_threshold = .0008; bpy.ops.object.modifier_move_to_index(modifier="w", index=0)
n = sum(len(p.vertices) - 2 for p in me.data.polygons)
dc = me.modifiers.new("d", "DECIMATE"); dc.ratio = min(1, 1250 / n); bpy.ops.object.modifier_move_to_index(modifier="d", index=1)
acts = {a.name.split("_")[0].split(".")[0]: a for a in bpy.data.actions}; print("ACTS", list(acts))
def pose(a, f):
    arm.animation_data_create(); arm.animation_data.action = a
    try: arm.animation_data.action_slot = a.slots[0]
    except Exception: pass
    for t in arm.animation_data.nla_tracks: t.mute = True
    f0, f1 = a.frame_range; v = f0 + (f1 - f0) * f; bpy.context.scene.frame_set(int(v), subframe=v - int(v))
R = []
walk = acts.get("walk"); idle = acts.get("idle"); talk = acts.get("talk") or idle
for nm, a, f in [(f"w{i}", walk, i / 6) for i in range(6)] + [("i0", idle, .1), ("i1", idle, .6), ("t0", talk, .2), ("t1", talk, .7)]:
    pose(a, f); dg = bpy.context.evaluated_depsgraph_get(); ev = me.evaluated_get(dg); m = bpy.data.meshes.new_from_object(ev, depsgraph=dg); o = bpy.data.objects.new(nm, m); m.transform(me.matrix_world); m.name = nm; R.append(o)
bpy.data.objects.remove(me); bpy.data.objects.remove(arm)
for o in list(bpy.data.objects):
    if o not in R: bpy.data.objects.remove(o)
for o in R: bpy.context.collection.objects.link(o)
zs = [v.co.z for o in R for v in o.data.vertices]; print("TRIS", sum(len(p.vertices) - 2 for p in R[0].data.polygons), "H", max(zs) - min(zs))
bpy.ops.object.select_all(action="SELECT"); bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_yup=True, export_image_format="JPEG", export_apply=True)
