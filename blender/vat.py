"""Crowd figures as vertex animation: a rigged citizen, decimated, with walk / idle / talk / run sampled into one table of positions.
   The game reads two rows of the table per figure and blends them, so a hundred people move smoothly for one draw call each model.
   N=man python3.11 blender/vat.py  ->  m/va_man.bin (json header line, then uv u16, index u16, positions i16, normals i8) and m/va_man.jpg"""
import bpy, os, json, struct
import numpy as np
from PIL import Image
name = os.environ["N"]; os.makedirs("/tmp/vat", exist_ok=True)
CL = [("walk", 12, None), ("idle", 6, 4.0), ("talk", 12, 4.0)] + ([("run", 10, None)] if name == "man" else [])
def imp(f, jpg):
    d = json.load(open(f"blender/src/{f}.json")); Image.open(f"blender/src/img/{d['images'][0]['uri']}").convert("RGB").resize((512, 512), Image.LANCZOS).save(f"/tmp/vat/{jpg}.jpg", quality=84); d["images"][0]["uri"] = f"{jpg}.jpg"; p = f"/tmp/vat/{jpg}.gltf"; json.dump(d, open(p, "w"))
    a0 = set(bpy.data.actions); o0 = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=p); obs = [o for o in bpy.data.objects if o not in o0]
    return obs, {a.name.split("_")[0].split(".")[0]: a for a in bpy.data.actions if a not in a0}
bpy.ops.wm.read_factory_settings(use_empty=True)
src = "cit_" + name; obs, acts = imp(src, name); arm = next(o for o in obs if o.type == "ARMATURE"); me = next(o for o in obs if o.type == "MESH" and o.find_armature())
ob2, a2 = imp("pl_boy", name + "_run"); arm2 = next(o for o in ob2 if o.type == "ARMATURE"); acts["run"] = a2["run"]
rest = lambda A: {b.name: b.matrix_local.copy() for b in A.data.bones}
for o in list(bpy.data.objects):
    if o.type == "MESH" and o is not me: bpy.data.objects.remove(o)
def face_guard(me, dc):
    """The face is what people look at: hair and clothes are thinned out, eyes, mouth and cheeks are left as they are."""
    M = me.matrix_world; P = np.array([M @ v.co for v in me.data.vertices]); lo, hi = P.min(0), P.max(0); H = hi[2] - lo[2]; hd = P[:, 2] > lo[2] + .6 * H; y0, y1 = P[hd, 1].min(), P[hd, 1].max(); x0 = P[hd, 0].mean(); hw = (P[hd, 0].max() - P[hd, 0].min()) / 2
    face = hd & (P[:, 2] < lo[2] + .86 * H) & (P[:, 1] < y0 + .46 * (y1 - y0)) & (abs(P[:, 0] - x0) < hw * .86)
    vg = me.vertex_groups.new(name="thin"); vg.add([int(i) for i in np.nonzero(~face)[0]], 1.0, "REPLACE"); vg.add([int(i) for i in np.nonzero(face)[0]], .04, "REPLACE"); dc.vertex_group = "thin"; dc.vertex_group_factor = 1.0; print("face", int(face.sum()), "of", len(P))
bpy.context.view_layer.objects.active = me; me.select_set(True)
w = me.modifiers.new("w", "WELD"); w.merge_threshold = .0008; bpy.ops.object.modifier_move_to_index(modifier="w", index=0)
n = sum(len(p.vertices) - 2 for p in me.data.polygons); dc = me.modifiers.new("d", "DECIMATE"); dc.ratio = min(1, {"today_w": 2000, "child": 1500, "elder": 1450}.get(name, 1400) / n); face_guard(me, dc); bpy.ops.object.modifier_move_to_index(modifier="d", index=1)
def setact(A, a):
    A.animation_data_create(); A.animation_data.action = a
    try: A.animation_data.action_slot = a.slots[0]
    except Exception: pass
    for t in A.animation_data.nla_tracks: t.mute = True
def calm(a, k=.2):
    """The shared standing clip looks round 130 degrees each way. Keep a fifth of it (the game does the same to the full figures)."""
    from mathutils import Quaternion
    try: fc = list(a.fcurves)
    except AttributeError: fc = [c for l in a.layers for st in l.strips for cb in st.channelbags for c in cb.fcurves]
    G = {}
    for c in fc: G.setdefault(c.data_path, {})[c.array_index] = c
    for dp, C in G.items():
        n = min(len(c.keyframe_points) for c in C.values()); V = np.array([[C[i].keyframe_points[t].co[1] for i in sorted(C)] for t in range(n)])
        if dp.endswith("rotation_quaternion") and len(C) == 4:
            V[(V @ V[0]) < 0] *= -1; m = V.mean(0); m = Quaternion(m / np.linalg.norm(m)); V = np.array([m.slerp(Quaternion(v), k)[:] for v in V])
        elif dp.endswith("location"): V = V.mean(0) + (V - V.mean(0)) * k
        else: continue
        for q, i in enumerate(sorted(C)):
            for t in range(n): C[i].keyframe_points[t].co[1] = V[t, q]; C[i].keyframe_points[t].interpolation = "LINEAR"
            C[i].update()
if "idle" in acts: calm(acts["idle"])
FP = bpy.context.scene.render.fps; key = None; P = []; NR = []; meta = {}; row = 0; dur = {}
for nm, k, cut in CL:
    a = acts.get(nm) or acts["idle"]; f0, f1 = a.frame_range; L = (f1 - f0) if cut is None else min(f1 - f0, cut * FP); dur[nm] = L / FP
    setact(arm2 if nm == "run" else arm, a); feet = []
    if nm == "run":   # same skeleton, slightly other rest pose: copy each bone's turn away from rest, in world space
        arm.animation_data.action = None; RA, RB = rest(arm), rest(arm2)
    for i in range(k):
        v = f0 + L * i / k; bpy.context.scene.frame_set(int(v), subframe=v - int(v))
        if nm == "run":
            for b in [b for b in arm.data.bones]:
                pb, qb = arm.pose.bones[b.name], arm2.pose.bones.get(b.name)
                if not qb: continue
                M = qb.matrix.to_3x3().normalized() @ RB[b.name].to_3x3().normalized().inverted() @ RA[b.name].to_3x3().normalized(); T = M.to_4x4(); T.translation = pb.matrix.translation if b.parent else RA[b.name].translation + (qb.matrix.translation - RB[b.name].translation) * (RA[b.name].translation.length / max(1e-6, RB[b.name].translation.length))
                pb.matrix = T; bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get(); ev = me.evaluated_get(dg); m = ev.to_mesh(); m.transform(me.matrix_world); m.calc_loop_triangles(); uv = m.uv_layers.active.data
        if key is None:
            key = {}; idx = []; vs = []; uvs = []
            for t in m.loop_triangles:
                for li in t.loops:
                    q = (m.loops[li].vertex_index, round(uv[li].uv[0], 4), round(uv[li].uv[1], 4))
                    if q not in key: key[q] = len(vs); vs.append(q[0]); uvs.append(q[1:])
                    idx.append(key[q])
        co = np.array([m.vertices[j].co[:] for j in vs]); nn = np.array([m.vertices[j].normal[:] for j in vs]); P.append(co[:, [0, 2, 1]] * [1, 1, -1]); NR.append(nn[:, [0, 2, 1]] * [1, 1, -1])
        feet.append([(arm.matrix_world @ arm.pose.bones[b].head)[:] for b in ("LeftToeBase", "RightToeBase")]); ev.to_mesh_clear()
    F = np.array(feet)[:, :, [0, 2, 1]] * [1, 1, -1]; y = F[:, :, 1]; z = F[:, :, 2]; dz = (np.roll(z, -1, 0) - np.roll(z, 1, 0)) / (2 * L / FP / k); low = y < np.percentile(y, 40); sp = float(np.median(-dz[low])) if nm in ("walk", "run") else 0
    meta[nm] = [row, k, round(L / FP, 3), round(sp, 3)]; row += k
P = np.array(P); NR = np.array(NR); lo = P.min((0, 1)); hi = P.max((0, 1)); rng = (hi - lo).max(); Q = np.round((P - lo) / rng * 65535).astype("<u2"); U = np.clip(np.round(np.array(uvs) % 1.0001 * 65535), 0, 65535).astype("<u2")
nz = np.linalg.norm(NR, axis=2, keepdims=True); N8 = np.round(NR / np.maximum(nz, 1e-6) * 127).astype("i1")
h = json.dumps({"v": len(vs), "i": len(idx), "f": len(P), "lo": [round(float(x), 5) for x in lo], "s": round(float(rng), 5), "clips": meta}).encode()
open(f"m/va_{name}.bin", "wb").write(struct.pack("<I", len(h)) + h + b" " * (-len(h) % 4) + U.tobytes() + np.array(idx, "<u2").tobytes() + b"\0" * ((-len(idx) * 2) % 4) + Q.tobytes() + b"\0" * ((-Q.nbytes) % 4) + N8.tobytes())
os.replace(f"/tmp/vat/{name}.jpg", f"blender/src/img/va_{name}.jpg"); print("VAT", name, h.decode(), os.path.getsize(f"m/va_{name}.bin"))
