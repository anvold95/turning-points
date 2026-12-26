"""Hand-keyed moves for lifting, carrying, throwing, flying, landing: one library, solved on the player's bones, played on every figure.
   Space: x = the figure's left, y up, z forward, figure 1.28 high, feet at 0. Each clip stores every bone's turn away from its rest pose.
   python3.11 blender/anim.py            -> m/anim.json
   SHOW=lift_over+up_over,... python3.11 blender/anim.py  -> /tmp/anim/<clip>.png, a strip of the move with both bodies"""
import bpy, json, os, sys, math
import numpy as np
from mathutils import Matrix, Vector, Quaternion
FPS = 30
J = {}; PAR = {}
bpy.ops.wm.read_factory_settings(use_empty=True)
def imp(f):
    o0 = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f"blender/src/{f}.json"); ob = [o for o in bpy.data.objects if o not in o0]
    A = next(o for o in ob if o.type == "ARMATURE"); M = next(o for o in ob if o.type == "MESH" and o.find_armature())
    for o in ob:
        if o.type == "MESH" and o is not M: bpy.data.objects.remove(o)
    A.animation_data_clear(); return A, M
ARM, MESH = imp("pl_boy")
G = lambda v: np.array([v[0], v[2], -v[1]]); B = lambda v: Vector((v[0], -v[2], v[1]))
for b in ARM.data.bones: J[b.name] = G(ARM.matrix_world @ b.head_local); PAR[b.name] = b.parent.name if b.parent else None
BONES = [b.name for b in ARM.data.bones if b.name not in ("head_end", "headfront")]
N = lambda v: np.asarray(v, float) / max(1e-9, np.linalg.norm(v))
def rx(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def ry(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rz(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def E(p=0, y=0, r=0): p, y, r = map(math.radians, (p, y, r)); return ry(y) @ rx(p) @ rz(r)     # pitch forward +, yaw to the left +, roll to the right shoulder -
def BA(up, face): y = N(up); z = N(np.array(face, float) - y * np.dot(face, y)); return np.stack([np.cross(y, z), y, z], 1)   # where the body's long axis and its face point
def fr(u, n): u = N(u); n = N(n - u * np.dot(n, u)); return np.stack([u, n, np.cross(u, n)], 1)
ARMR = {s: ((J[s + "ForeArm"] - J[s + "Arm"]), (J[s + "Hand"] - J[s + "ForeArm"])) for s in ("Left", "Right")}
LEGR = {s: ((J[s + "Leg"] - J[s + "UpLeg"]), (J[s + "Foot"] - J[s + "Leg"])) for s in ("Left", "Right")}
def ik(root, goal, pole, a, b, st=1.):
    a *= st; b *= st; d = goal - root; L = np.linalg.norm(d); D = min(max(L, abs(a - b) + .01), a + b - .004); u = N(d); c = (a * a + D * D - b * b) / (2 * a * D); p = N(pole - u * np.dot(pole, u)); k = root + u * a * c + p * a * math.sqrt(max(0, 1 - c * c)); return k, root + u * D
def solve(P):
    """params -> {bone: 3x3 turn}, hips offset, joints. P: hip off, hr 3x3, sp [pitch,yaw,roll], hd, lh rh (hand targets), le re (elbow poles), lf rf (foot targets), lk rk (knee poles), ft (foot turns), loc (targets ride with the body), st (arm stretch), sh (shrug)"""
    D = {}; Q = {}; hip = J["Hips"] + np.array(P.get("hip", (0, 0, 0)), float); H = P.get("hr", np.eye(3)); D["Hips"] = H; Q["Hips"] = hip; sp = P.get("sp", (0, 0, 0)); S = E(*[v / 3 for v in sp]); cur = H; o = hip; prev = "Hips"
    for b in ("Spine02", "Spine01", "Spine"): o = o + cur @ (J[b] - J[prev]); Q[b] = o; cur = cur @ S; D[b] = cur; prev = b
    hd = P.get("hd", (0, 0, 0)); Q["neck"] = o + cur @ (J["neck"] - J["Spine"]); D["neck"] = cur @ E(*[v * .35 for v in hd]); Q["Head"] = Q["neck"] + D["neck"] @ (J["Head"] - J["neck"]); D["Head"] = cur @ E(*hd)
    loc = P.get("loc", 0); st = P.get("st", 1.)
    for s, k, sg in (("Left", "l", 1), ("Right", "r", -1)):
        sh = s + "Shoulder"; Q[sh] = o + cur @ (J[sh] - J["Spine"]); D[sh] = cur @ E(0, 0, sg * P.get("sh", 0)); r = Q[sh] + D[sh] @ (J[s + "Arm"] - J[sh]); Q[s + "Arm"] = r
        g = np.array(P.get(k + "h", (sg * .2, .52, .06)), float); pole = np.array(P.get(k + "e", (sg * .6, -.5, -1)), float)
        if loc: g = r + cur @ (g - J[s + "Arm"]); pole = cur @ pole
        ra, rb = ARMR[s]; e, h = ik(r, g, pole, np.linalg.norm(ra), np.linalg.norm(rb), st); n0 = np.cross(ra, (0, 0, 1)); n = np.cross(e - r, h - e)
        if np.linalg.norm(n) < 1e-4: n = np.cross(e - r, -pole)
        D[s + "Arm"] = fr(e - r, n) @ fr(ra, n0).T; D[s + "ForeArm"] = D[s + "Hand"] = fr(h - e, n) @ fr(rb, n0).T; Q[s + "ForeArm"] = e; Q[s + "Hand"] = h
        u = s + "UpLeg"; r = hip + H @ (J[u] - J["Hips"]); Q[u] = r; g = np.array(P.get(k + "f", (sg * .09, .08, .02)), float); pole = np.array(P.get(k + "k", (sg * .25, 0, 1)), float)
        if loc: g = hip + H @ (g - J["Hips"]); pole = H @ pole
        ra, rb = LEGR[s]; e, h = ik(r, g, pole, np.linalg.norm(ra), np.linalg.norm(rb)); n0 = np.cross(ra, (0, 0, -1)); n = np.cross(e - r, h - e)
        if np.linalg.norm(n) < 1e-4: n = np.cross(e - r, -pole)
        D[u] = fr(e - r, n) @ fr(ra, n0).T; D[s + "Leg"] = fr(h - e, n) @ fr(rb, n0).T; Q[s + "Leg"] = e; Q[s + "Foot"] = h; f = P.get(k + "t")
        D[s + "Foot"] = (H if loc else np.eye(3)) @ E(*(f if f is not None else (0, sg * 12, 0))); D[s + "ToeBase"] = D[s + "Foot"] @ E(P.get(k + "b", 0)); Q[s + "ToeBase"] = h + D[s + "Foot"] @ (J[s + "ToeBase"] - J[s + "Foot"])
    return D, hip - J["Hips"], Q
def q4(M): q = Matrix(M.tolist()).to_quaternion(); return np.array([q.x, q.y, q.z, q.w])
def slerp(a, b, t): return np.array(Quaternion((a[3], *a[:3])).slerp(Quaternion((b[3], *b[:3])), t).to_matrix())
def ease(u, k):   # s smooth, i accelerate, o decelerate, l straight, b past the mark and back
    return {"s": u * u * (3 - 2 * u), "i": u * u, "o": 1 - (1 - u) ** 2, "l": u, "b": 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2}[k]
def tr(*K):
    """keys (time, value[, ease into it]); 3x3 values are slerped"""
    def f(t):
        if t <= K[0][0]: return K[0][1]
        for a, b in zip(K, K[1:]):
            if t <= b[0]:
                u = ease((t - a[0]) / (b[0] - a[0]), b[2] if len(b) > 2 else "s"); A, C = np.asarray(a[1], float), np.asarray(b[1], float)
                return slerp(q4(A), q4(C), min(1, max(0, u))) if A.shape == (3, 3) else A + (C - A) * u
        return K[-1][1]
    return f
CLIPS = {}
def clip(name, dur, loop=0, **kw): CLIPS[name] = (dur, loop, lambda t: {k: (v(t) if callable(v) else v) for k, v in kw.items() if k != "marks"}, kw.get("marks", {}))
exec(open("blender/moves.py").read())
W3 = lambda t, f, p=0: math.sin((t * f + p) * 2 * math.pi)
if __name__ == "__main__" and not os.environ.get("SHOW"):
    out = {"fps": FPS, "bones": BONES, "par": [BONES.index(PAR[b]) if PAR[b] else -1 for b in BONES], "hip": round(float(J["Hips"][1]), 4), "dir": {b: [round(float(x), 4) for x in N(v)] for s in ("Left", "Right") for b, v in ((s + "Arm", ARMR[s][0]), (s + "ForeArm", ARMR[s][1]), (s + "UpLeg", LEGR[s][0]), (s + "Leg", LEGR[s][1]))}, "clips": {}}
    for nm, (d, loop, f, mk) in CLIPS.items():
        n = int(round(d * FPS)) + (0 if loop else 1); sv = [round(float(f(i / FPS).get("st", 1)), 3) for i in range(n)]; q = []; h = []; o = []; last = {}
        for i in range(n):
            P = f(i / FPS); D, off, _ = solve(P)
            for b in BONES:
                v = q4(D[b]); v = -v if b in last and np.dot(last[b], v) < 0 else v; last[b] = v; q += [int(round(x * 9999)) for x in v]
            h += [round(float(x), 3) for x in off]
            if "op" in P: v = q4(P["oq"]); v = -v if "o" in last and np.dot(last["o"], v) < 0 else v; last["o"] = v; o += [round(float(x), 3) for x in P["op"]] + [round(float(x), 4) for x in v]
        out["clips"][nm] = {"n": n, "loop": loop, "q": q, "h": h, **({"o": o} if o else {}), **({"st": sv} if max(sv) > 1.01 else {}), **mk}
    # quaternions as base64 int16
    import base64
    for c in out["clips"].values(): c["q"] = base64.b64encode(np.array(c["q"], "<i2").tobytes()).decode()
    json.dump(out, open("m/anim.json", "w"), separators=(",", ":")); print("ANIM", len(CLIPS), os.path.getsize("m/anim.json"))
elif os.environ.get("SHOW"):
    os.makedirs("/tmp/anim", exist_ok=True); sc = bpy.context.scene; ARM2 = ARM; mats = {}
    R0 = {b.name: b.matrix_local.to_3x3() for b in ARM.data.bones}; S = ARM.matrix_world.to_scale()[0]; RW = ARM.matrix_world.to_3x3().normalized(); C = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))  # game -> blender
    def freeze(P, dx, dz, tint, root=None):
        D, off, Q = solve(P); st = P.get("st", 1)
        for b in ARM.data.bones:
            if b.name not in D: continue
            M = C @ Matrix(D[b.name].tolist()) @ C.transposed(); L = (RW.transposed() @ M @ RW @ R0[b.name]).to_4x4(); L.translation = ARM.matrix_world.inverted() @ B(Q[b.name]); ARM.pose.bones[b.name].matrix = L; bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(MESH.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.transform(MESH.matrix_world)
        if root is not None: p, R = root; T = (C @ Matrix(R.tolist()) @ C.transposed()).to_4x4(); T.translation = B(p); me.transform(T @ Matrix.Translation(-B(J["Hips"])))
        me.transform(Matrix.Translation((dx, 0, dz))); ob = bpy.data.objects.new("f", me); sc.collection.objects.link(ob)
        if tint:
            m = mats.get("t") or bpy.data.materials.new("t"); mats["t"] = m; m.use_nodes = True; m.node_tree.nodes["Principled BSDF"].inputs[0].default_value = (.85, .35, .12, 1); me.materials.clear(); me.materials.append(m)
        return ob
    sc.render.engine = "CYCLES"; sc.cycles.samples = 6; sc.cycles.use_denoising = False; sc.world = bpy.data.worlds.new("w"); sc.world.use_nodes = True; sc.world.node_tree.nodes["Background"].inputs[0].default_value = (.75, .82, .95, 1)
    sun = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN")); sun.data.energy = 2.5; sun.rotation_euler = (.7, .3, .5); sc.collection.objects.link(sun)
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = "ORTHO"; sc.view_settings.view_transform = "Standard"
    bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, 0)); fl = bpy.context.object; MESH.hide_render = True
    K = int(os.environ.get("K", 8)); GAP = float(os.environ.get("GAP", 1.7))
    for item in os.environ["SHOW"].split(","):
        a, _, v = item.partition("+"); d, loop, f, mk = CLIPS[a]; obs = []; ANG = float(os.environ.get("ANG", 55))
        cam.location = (GAP * (K - 1) / 2, 0, 0); cr = math.radians(ANG)
        for i in range(K):
            t = d * i / (K - (0 if loop else 1)); P = f(t); r = ry(-cr); P0 = dict(P)
            o = freeze(P, 0, 0, 0); T = Matrix.Translation((GAP * i, 0, 0)) @ Matrix.Rotation(-cr, 4, "Z"); o.data.transform(T); obs.append(o)
            def bar(p, q, r, c):
                import mathutils; p, q = B(p), B(q); bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=(q - p).length, location=(0, 0, 0), vertices=12); x = bpy.context.object; me = x.data; me.transform(Matrix.Translation((p + q) / 2) @ (q - p).to_track_quat("Z", "Y").to_matrix().to_4x4()); me.transform(T); m = mats.get(c) or bpy.data.materials.new("c"); mats[c] = m; m.use_nodes = True; m.node_tree.nodes["Principled BSDF"].inputs[0].default_value = (*c, 1); me.materials.clear(); me.materials.append(m); obs.append(x)
            if a.startswith("nc_"): Q = solve(P)[2]; h = Q["RightHand"]; o2 = np.asarray(P["op"]); d1 = N(o2 - h); bar(h - d1 * .08, h + d1 * .20, .019, (.5, .1, .05)); bar(h + d1 * .20, o2, .006, (.2, .2, .2)); bar(o2, o2 + np.asarray(P["oq"])[:, 1] * .28, .019, (.5, .1, .05))
            if a.startswith("bz_"): Q = solve(P)[2]; h = Q["RightHand"]; u = tr((0, 0.), (.3, .95), (1.55, .95), (2.0, 0.))(t) if a == "bz_load" else .0; f3 = np.array([0, math.sin(u), math.cos(u)]); u3 = np.array([0, math.cos(u), -math.sin(u)]); c = h + u3 * .11; bar(c - f3 * .40, c + f3 * .42, .058, (.25, .4, .2)); bar(h, c, .014, (.5, .3, .1))
            if "op" in P and v:
                vd, vl, vf, _ = CLIPS[v]; o = freeze(vf(t % vd), 0, 0, 1, (P["op"], np.asarray(P["oq"]))); o.data.transform(T); obs.append(o)
        cam.location = (GAP * (K - 1) / 2, -20, 5.2); cam.rotation_euler = (math.radians(77), 0, 0); cam.data.ortho_scale = GAP * K; sc.render.resolution_x = 1600; sc.render.resolution_y = int(1600 * 2.3 / (GAP * K)); cam.data.shift_y = .0
        cam.location.z = .85 + 20 * math.tan(math.radians(13)); sc.render.image_settings.file_format = "PNG"; sc.render.filepath = f"/tmp/anim/{a}.png"; bpy.ops.render.render(write_still=True)
        for o in obs: bpy.data.objects.remove(o)
