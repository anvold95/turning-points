"""Crowd figures as vertex animation: a rigged citizen, decimated, with walk / idle / talk / run sampled into one table of positions.
   The game reads two rows of the table per figure and blends them, so a hundred people move smoothly for one draw call each model.
   N=man python3.11 blender/vat.py  ->  m/va_man.bin (json header line, then uv u16, index u16, positions i16, normals i8) and m/va_man.jpg"""
import bpy, os, json, struct, math
import numpy as np
from PIL import Image
name = os.environ["N"]; os.makedirs("/tmp/vat", exist_ok=True)
CL = [("walk", 12, None), ("idle", 6, 4.0), ("talk", 12, 4.0)] + ([("run", 10, None)] if name in ("man", "child") else []) + [("sit", 6, 5.0), ("sitg", 4, 5.0), ("work", 8, 1.1), ("sweep", 8, 1.7), ("carry", 8, None)]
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
n = sum(len(p.vertices) - 2 for p in me.data.polygons); dc = me.modifiers.new("d", "DECIMATE"); dc.ratio = min(1, {"today_w": 3000}.get(name, 2600) / n); face_guard(me, dc); bpy.ops.object.modifier_move_to_index(modifier="d", index=1)
# ---- what the clips do not have: sitting, hammering, sweeping, carrying. Limbs are aimed in world space (figure faces -Y, up Z) on top of standing or walking
HD = {}; HDS = []
def bone(n): return next((b for b in arm.pose.bones if b.name.split(":")[-1] == n), None)
def turn(n, R, at=None):
    from mathutils import Matrix
    pb = bone(n)
    if not pb: return
    W = arm.matrix_world; M = W @ pb.matrix; c = at or M.translation.copy(); pb.matrix = W.inverted() @ (Matrix.Translation(c) @ R.to_matrix().to_4x4() @ Matrix.Translation(-c) @ M); bpy.context.view_layer.update()
def aim(n, child, d):
    from mathutils import Vector
    a, b = bone(n), bone(child); W = arm.matrix_world; v = (W @ b.head) - (W @ a.head); turn(n, v.rotation_difference(Vector(d)))
def shift(d):
    from mathutils import Vector, Matrix
    pb = bone("Hips"); W = arm.matrix_world; M = W @ pb.matrix; pb.matrix = W.inverted() @ (Matrix.Translation(Vector(d)) @ M); bpy.context.view_layer.update()
def pose(nm, u):
    from mathutils import Quaternion, Vector
    W = arm.matrix_world; S = math.sin; C = math.cos; t = u * math.tau; X = Vector((1, 0, 0)); Z = Vector((0, 0, 1)); mix = lambda a, b, q: Vector(a).lerp(Vector(b), q)
    sd = {k: (1 if (W @ bone(k + "Arm").head).x > 0 else -1) for k in ("Left", "Right")}; ft = {k: (W @ bone(k + "Foot").matrix).to_quaternion() for k in sd}
    def feet():
        for k in sd: q = (W @ bone(k + "Foot").matrix).to_quaternion(); turn(k + "Foot", ft[k] @ q.inverted())
    L = lambda k, a, b: ((W @ bone(k + a).head) - (W @ bone(k + b).head)).length
    if nm == "sit":
        th = L("Left", "UpLeg", "Leg"); shift((0, th * .45, -th * .92)); turn("Spine", Quaternion(X, .10 + .03 * S(t)))
        for k, s in sd.items():
            aim(k + "UpLeg", k + "Leg", (s * .16, -1, -.06)); aim(k + "Leg", k + "Foot", (0, -.10 if s > 0 else .10, -1)); g = max(0, S(t)) if s > 0 else 0
            aim(k + "Arm", k + "ForeArm", mix((s * .30, -.42, -.86), (s * .36, -.62, -.60), g)); aim(k + "ForeArm", k + "Hand", mix((-s * .35, -.92, -.12), (-s * .05, -.75, .72), g))
        feet(); HD["sit"] = (W @ bone("Hips").head)[:]
    elif nm == "sitg":
        hz = (W @ bone("Hips").head).z; shift((0, .06, -(hz - .185))); turn("Spine", Quaternion(X, .16 + .03 * S(t)))
        for k, s in sd.items(): aim(k + "UpLeg", k + "Leg", (s * .34, -.86, .52)); aim(k + "Leg", k + "Foot", (-s * .10, -.52, -.86)); aim(k + "Arm", k + "ForeArm", (s * .28, -.72, -.55)); aim(k + "ForeArm", k + "Hand", (-s * .45, -.85, .05))
        feet()
    elif nm == "work":
        g = .5 - .5 * C(min(u / .62, 1) * math.pi) if u < .62 else 1 - ((u - .62) / .38) ** .6; turn("Spine", Quaternion(X, .22 - .12 * g))
        for k, s in sd.items():
            if s < 0: aim(k + "Arm", k + "ForeArm", mix((s * .15, -.70, -.62), (s * .42, -.50, .55), g)); aim(k + "ForeArm", k + "Hand", mix((.12, -1, -.18), (.10, -.35, .95), g))
            else: aim(k + "Arm", k + "ForeArm", (s * .22, -.55, -.80)); aim(k + "ForeArm", k + "Hand", (-s * .40, -.95, -.10))
    elif nm == "sweep":
        w = S(t); turn("Spine", Quaternion(X, .20)); turn("Spine", Quaternion(Z, .34 * w))
        for k, s in sd.items():
            h = (W @ bone(k + "Arm").head); aim(k + "Arm", k + "ForeArm", (s * .10 + .28 * w, -.62, -.74 if s < 0 else -.55)); aim(k + "ForeArm", k + "Hand", (-s * .42 + .25 * w, -.90, -.22 if s < 0 else .20))
    elif nm == "carry":
        for k, s in sd.items(): aim(k + "Arm", k + "ForeArm", (s * .20, -.45, -.86)); aim(k + "ForeArm", k + "Hand", (-s * .16, -1, .12))
    H = [(W @ bone(k + "Hand").head)[:] for k in sd]; return H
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
# ---- the full figure for those who stand near you: every face kept, moved by bones. One table of bone matrices, same rows as the crowd
def full(kinds=("ARMATURE", "DECIMATE")):
    off = [m for m in me.modifiers if m.type in kinds]; [setattr(m, "show_viewport", False) for m in off]; dg = bpy.context.evaluated_depsgraph_get(); ev = me.evaluated_get(dg); m = ev.to_mesh(); W = me.matrix_world; m.transform(W); m.calc_loop_triangles(); uv = m.uv_layers.active.data
    bn = [b.name for b in arm.data.bones]; gi = {g.index: bn.index(g.name) for g in me.vertex_groups if g.name in bn}; k = {}; V = []; T = []
    for t in m.loop_triangles:
        for li in t.loops:
            q = (m.loops[li].vertex_index, round(uv[li].uv[0], 4), round(uv[li].uv[1], 4))
            if q not in k: k[q] = len(V); V.append(q)
            T.append(k[q])
    co = np.array([m.vertices[q[0]].co[:] for q in V]); no = np.array([m.vertices[q[0]].normal[:] for q in V]); J = np.zeros((len(V), 4), "u1"); Q = np.zeros((len(V), 4))
    for i, q in enumerate(V):
        for a, (w, b) in enumerate(sorted(((g.weight, gi[g.group]) for g in m.vertices[q[0]].groups if g.group in gi), reverse=True)[:4]): J[i, a] = b; Q[i, a] = w
    Q /= np.maximum(Q.sum(1, keepdims=True), 1e-6); q8 = np.round(Q * 255).astype(int); q8[:, 0] += 255 - q8.sum(1); ev.to_mesh_clear(); [setattr(m, "show_viewport", True) for m in off]; return bn, co, no, np.array([q[1:] for q in V]), np.array(T, "<u2"), J, q8.astype("u1")
AX = np.array([[1, 0, 0, 0], [0, 0, 1, 0], [0, -1, 0, 0], [0, 0, 0, 1.]]); FU = full(); LOW = full(("ARMATURE",)); BM_ = []
def bones():
    W = arm.matrix_world; Wi = W.inverted(); return [(AX @ np.array(W @ arm.pose.bones[n].matrix @ arm.data.bones[n].matrix_local.inverted() @ Wi) @ AX.T)[:3] for n in FU[0]]
FP = bpy.context.scene.render.fps; key = None; P = []; NR = []; meta = {}; row = 0; dur = {}
for nm, k, cut in CL:
    a = acts["walk"] if nm == "carry" else acts.get(nm) or acts["idle"]; f0, f1 = a.frame_range; L = (f1 - f0) if cut is None else min(f1 - f0, cut * FP); dur[nm] = L / FP
    setact(arm2 if nm == "run" else arm, a); feet = []
    if nm == "run":   # same skeleton, slightly other rest pose: copy each bone's turn away from rest, in world space
        arm.animation_data.action = None; RA, RB = rest(arm), rest(arm2)
    for i in range(k):
        v = f0 + (0 if nm in ("work", "sweep", "sitg") else L * i / k); bpy.context.scene.frame_set(int(v), subframe=v - int(v))
        if nm == "run":
            for b in [b for b in arm.data.bones]:
                pb, qb = arm.pose.bones[b.name], arm2.pose.bones.get(b.name)
                if not qb: continue
                M = qb.matrix.to_3x3().normalized() @ RB[b.name].to_3x3().normalized().inverted() @ RA[b.name].to_3x3().normalized(); T = M.to_4x4(); T.translation = pb.matrix.translation if b.parent else RA[b.name].translation + (qb.matrix.translation - RB[b.name].translation) * (RA[b.name].translation.length / max(1e-6, RB[b.name].translation.length))
                pb.matrix = T; bpy.context.view_layer.update()
        if nm in ("sit", "sitg", "work", "sweep", "carry"):
            H = pose(nm, i / k)
            if i == 0: print("HANDS", nm, [[round(c, 3) for c in q] for q in H], HD.get("sit") if nm == "sit" else "")
        hw = arm.matrix_world; hs = sorted([hw @ bone(k + "Hand").head for k in ("Left", "Right")], key=lambda v: -v.x) if nm != "run" else hs; HDS.append([round(c, 3) for v in hs for c in (v.x, v.z, -v.y)])
        dg = bpy.context.evaluated_depsgraph_get(); ev = me.evaluated_get(dg); m = ev.to_mesh(); m.transform(me.matrix_world); m.calc_loop_triangles(); uv = m.uv_layers.active.data; BM_.append(bones())
        if key is None:
            key = {}; idx = []; vs = []; uvs = []
            for t in m.loop_triangles:
                for li in t.loops:
                    q = (m.loops[li].vertex_index, round(uv[li].uv[0], 4), round(uv[li].uv[1], 4))
                    if q not in key: key[q] = len(vs); vs.append(q[0]); uvs.append(q[1:])
                    idx.append(key[q])
        co = np.array([m.vertices[j].co[:] for j in vs]); nn = np.array([m.vertices[j].normal[:] for j in vs]); P.append(co[:, [0, 2, 1]] * [1, 1, -1]); NR.append(nn[:, [0, 2, 1]] * [1, 1, -1])
        feet.append([(arm.matrix_world @ arm.pose.bones[b].head)[:] for b in ("LeftToeBase", "RightToeBase")]); ev.to_mesh_clear()
    F = np.array(feet)[:, :, [0, 2, 1]] * [1, 1, -1]; y = F[:, :, 1]; z = F[:, :, 2]; dz = (np.roll(z, -1, 0) - np.roll(z, 1, 0)) / (2 * L / FP / k); low = y < np.percentile(y, 40); sp = float(np.median(-dz[low])) if nm in ("walk", "run", "carry") else 0
    meta[nm] = [row, k, round(L / FP, 3), round(sp, 3)]; row += k
P = np.array(P); NR = np.array(NR); lo = P.min((0, 1)); hi = P.max((0, 1)); rng = (hi - lo).max(); Q = np.round((P - lo) / rng * 65535).astype("<u2"); U = np.clip(np.round(np.array(uvs) % 1.0001 * 65535), 0, 65535).astype("<u2")
nz = np.linalg.norm(NR, axis=2, keepdims=True); N8 = np.round(NR / np.maximum(nz, 1e-6) * 127).astype("i1")
h = json.dumps({"v": len(vs), "i": len(idx), "f": len(P), "lo": [round(float(x), 5) for x in lo], "s": round(float(rng), 5), "clips": meta, "hands": HDS}).encode()
print("VAT", name, len(LOW[1]), len(LOW[4]) // 3)
# m/hi_<name>.bin: header, positions u16, normals i8, uv u16, bone numbers u8, weights u8, index u16, bone table f32
bn, co, no, uv, T, J, W8 = FU; co = co[:, [0, 2, 1]] * [1, 1, -1]; no = no[:, [0, 2, 1]] * [1, 1, -1]; B_ = np.array(BM_, "<f4"); lo = co.min(0); rg = (co.max(0) - lo).max()
pad = lambda b: b + b"\0" * (-len(b) % 4)
def part(co, no, uv, J, W8, T): return [pad(np.clip(np.round((co - lo) / rg * 65535), 0, 65535).astype("<u2").tobytes()), pad(np.round(no * 127).astype("i1").tobytes()), pad(np.clip(np.round(uv % 1.0001 * 65535), 0, 65535).astype("<u2").tobytes()), J.tobytes(), W8.tobytes(), pad(T.tobytes())]
lb, lc, ln_, lu, lt, lj, lw = LOW; bod = part(co, no, uv, J, W8, T) + part(lc[:, [0, 2, 1]] * [1, 1, -1], ln_[:, [0, 2, 1]] * [1, 1, -1], lu, lj, lw, lt) + [B_.tobytes()]
# check: the bones must put the figure where Blender puts it
i = meta["talk"][0]; h4 = np.c_[co, np.ones(len(co))]; A = B_[i][J]; X = (np.einsum("nkij,nj->nki", A, h4) * (W8 / 255)[:, :, None]).sum(1); print("HI", name, len(co), len(T) // 3, "box", np.round(X.min(0) - P[i].min(0), 3), np.round(X.max(0) - P[i].max(0), 3))
h = json.dumps({"v": len(co), "i": len(T), "f": len(B_), "b": len(bn), "lo": [round(float(x), 5) for x in lo], "s": round(float(rg), 5), "lv": len(lc), "li": len(lt), "clips": meta, "hands": HDS}).encode(); open(f"m/hi_{name}.bin", "wb").write(struct.pack("<I", len(h)) + h + b" " * (-len(h) % 4) + b"".join(bod)); print("HIB", os.path.getsize(f"m/hi_{name}.bin"))
