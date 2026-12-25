"""The wolf: one smooth skin over a skeleton, and all its movements. python3.11 blender/wolf.py  -> m/wolf.glb   (python3.11 blender/wolf.py look -> /tmp/pi/wolf_*.png)
Faces -Y here, +Z in the game. The paws are put where they should be; the legs follow (so nothing slides or steps backwards)."""
import bpy, math, sys, os, random
from mathutils import Vector as V, Matrix as M4, Euler
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.fps = 30; random.seed(5); PI = math.pi; TAU = math.tau
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# ---------- where the joints are, standing still ----------
J = dict(hips=V((0, .34, .66)), spine=V((0, .06, .69)), chest=V((0, -.22, .68)), neck=V((0, -.40, .74)), head=V((0, -.60, .93)), jaw=V((0, -.655, .885)), tail1=V((0, .47, .68)), tail2=V((0, .62, .56)), tail3=V((0, .73, .40)))
END = dict(hips=J["spine"], spine=J["chest"], chest=J["neck"], neck=J["head"], head=V((0, -.90, .88)), jaw=V((0, -.84, .85)), tail1=J["tail2"], tail2=J["tail3"], tail3=V((0, .79, .24)))
PAR = dict(hips="root", spine="hips", chest="spine", neck="chest", head="neck", jaw="head", tail1="hips", tail2="tail1", tail3="tail2")
LEG = {}
for s, n in ((1, "L"), (-1, "R")):
    LEG["F" + n] = [V((.115 * s, -.27, .60)), V((.115 * s, -.18, .36)), V((.105 * s, -.225, .10)), V((.105 * s, -.26, .025))]            # shoulder, elbow, wrist, paw
    LEG["H" + n] = [V((.105 * s, .33, .62)), V((.115 * s, .22, .40)), V((.105 * s, .40, .23)), V((.105 * s, .345, .035))]               # hip, knee, hock, paw
arm = bpy.data.objects.new("wolf", bpy.data.armatures.new("wolf")); S.collection.objects.link(arm); bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode="EDIT"); EB = arm.data.edit_bones
def eb(n, a, b, p):
    e = EB.new(n); e.head, e.tail = a, b; e.roll = 0; e.parent = EB[p] if p else None; return e
eb("root", V((0, 0, 0)), V((0, 0, .2)), None)
for k in J: eb(k, J[k], END[k], PAR[k])
for k, L in LEG.items():
    p = "chest" if k[0] == "F" else "hips"; eb(k + "1", L[0], L[1], p); eb(k + "2", L[1], L[2], k + "1"); eb(k + "3", L[2], L[3], k + "2"); eb(k + "4", L[3], L[3] + V((0, -.09, -.01)), k + "3")
for s, n in ((1, "L"), (-1, "R")): eb("ear" + n, V((.062 * s, -.60, 1.0)), V((.085 * s, -.585, 1.12)), "head")
bpy.ops.object.mode_set(mode="OBJECT"); REST = {b.name: b.matrix_local.copy() for b in arm.data.bones}
# ---------- the skin ----------
VV, FF, WW, CC, UU = [], [], [], [], []       # UU: which way the fur lies there, times how long it is
mixc = lambda a, b, t: tuple(a[i] + (b[i] - a[i]) * max(0, min(1, t)) for i in range(3))
BACK, SIDE, BELLY, DARK = (.23, .215, .235), (.50, .45, .41), (.86, .78, .66), (.075, .065, .07)
def tone(p, up):
    """dark along the back, warm grey on the flanks, cream underneath and inside the legs"""
    c = mixc(SIDE, BACK, (up - .25) * 1.5) if up > .15 else mixc(SIDE, BELLY, (-up + .05) * 1.5); n = math.sin(p.y * 31 + p.x * 17) * math.sin(p.z * 27 + p.x * 40) * .06; return tuple(max(0, x * (1 + n)) for x in c)
def tube(rings, n=14, cap=(1, 1), col=None, fur=None):
    """rings: (centre, half width, half height, weights, tilt)"""
    b = len(VV)
    for i, (c, rx, rz, w, tl) in enumerate(rings):
        a0, a1 = rings[max(0, i - 1)][0], rings[min(len(rings) - 1, i + 1)][0]; d = (a1 - a0).normalized(); up = (V((0, 0, 1)) if abs(d.z) < .8 else V((0, -1, 0))) if i == 0 else pu; up = (up - d * up.dot(d)).normalized(); pu = up; side = up.cross(d).normalized()
        for k in range(n):
            a = k / n * TAU; p = c + side * math.sin(a) * rx + up * (math.cos(a) * rz + (tl * math.cos(2 * a) if tl else 0)); VV.append(p); WW.append(w); nz = (side * math.sin(a) / rx + up * math.cos(a) / rz).normalized().z; CC.append((col or tone)(p, nz)); UU.append(fur(p, nz, (a1 - a0).normalized()) if fur else V((0, 0, 0)))
    for i in range(len(rings) - 1):
        for k in range(n): q = (k + 1) % n; FF.append((b + i * n + k, b + i * n + q, b + (i + 1) * n + q, b + (i + 1) * n + k))
    for e, i in ((cap[0], 0), (cap[1], len(rings) - 1)):
        if not e: continue
        c, rx, rz, w, tl = rings[i]; o = rings[1 if i == 0 else i - 1][0]; VV.append(c + (c - o).normalized() * min(rx, rz) * .55 * e); WW.append(w); CC.append(CC[b + i * n + n // 4]); UU.append(UU[b + i * n + n // 4]); m = len(VV) - 1
        for k in range(n): q = (k + 1) % n; FF.append((m, b + i * n + (k if i else q), b + i * n + (q if i else k)))
W = lambda **k: k
def fbody(p, up, d): t = cl0((-.10 - p.y) / .22); return (V((0, .85, 0)) + V((0, 0, -.75 - .5 * t)) * (1 - max(0, up) * .7)).normalized() * (.050 + .062 * t + .012 * max(0, -up))
def cl0(x): return max(0., min(1., x))
def fleg(p, up, d): return (V((0, .35, -1))).normalized() * (.008 + .042 * cl0((p.z - .24) / .26))
def ftail(p, up, d): return (d + V((0, .15, -.25))).normalized() * (.055 + .055 * cl0((p.y - .5) / .15) * cl0((.86 - p.y) / .07))
def fhead(p, up, d): t = cl0((p.y + .72) / .13); return V((p.x * 3, 1, -.35 - .4 * cl0(-up))).normalized() * (.006 + .060 * t * (1 - .45 * cl0(up)))
R = [(V((0, .50, .655)), .060, .075, W(hips=1), 0), (V((0, .45, .655)), .115, .130, W(hips=1), 0), (V((0, .35, .650)), .148, .165, W(hips=1), 0), (V((0, .22, .655)), .140, .150, W(hips=.75, spine=.25), 0), (V((0, .08, .650)), .134, .150, W(hips=.3, spine=.7), 0), (V((0, -.06, .640)), .150, .175, W(spine=.75, chest=.25), 0), (V((0, -.18, .635)), .168, .205, W(spine=.25, chest=.75), 0), (V((0, -.29, .650)), .176, .215, W(chest=1), 0), (V((0, -.38, .695)), .172, .205, W(chest=.8, neck=.2), 0), (V((0, -.445, .760)), .158, .180, W(chest=.4, neck=.6), 0), (V((0, -.505, .835)), .138, .150, W(neck=1), 0), (V((0, -.555, .900)), .124, .124, W(neck=.55, head=.45), 0), (V((0, -.60, .935)), .108, .104, W(neck=.15, head=.85), 0)]
tube(R, 22, (1, 0), None, fbody)
def face(p, up):
    if p.y < -.70: return mixc((.20, .17, .17), BELLY, (.30 - up) * 1.6) if abs(p.x) < .2 else BELLY
    return mixc(BACK, SIDE, .35 + p.x * p.x * 40) if up > .3 else mixc(BELLY, SIDE, up + .3)
HD = W(head=1)
tube([(V((0, -.515, .900)), .080, .078, W(neck=.4, head=.6), 0), (V((0, -.60, .940)), .115, .108, HD, 0), (V((0, -.66, .945)), .102, .092, HD, 0), (V((0, -.705, .932)), .078, .068, HD, 0), (V((0, -.75, .915)), .052, .046, HD, 0), (V((0, -.82, .905)), .043, .037, HD, 0), (V((0, -.875, .900)), .036, .031, HD, 0), (V((0, -.898, .900)), .026, .023, HD, 0)], 16, (0, 1), face, fhead)
tube([(V((0, -.655, .872)), .058, .030, W(jaw=1), 0), (V((0, -.74, .866)), .042, .020, W(jaw=1), 0), (V((0, -.82, .864)), .034, .015, W(jaw=1), 0), (V((0, -.862, .867)), .022, .010, W(jaw=1), 0)], 10, (1, 1), lambda p, u: BELLY if u < .3 else (.45, .13, .13))
tube([(V((0, -.905, .912)), .021, .015, HD, 0), (V((0, -.922, .914)), .021, .017, HD, 0), (V((0, -.932, .910)), .014, .011, HD, 0)], 8, (1, 1), lambda p, u: (.03, .025, .03))
for i, (x, y) in enumerate([(.030, -.868), (-.030, -.868), (.036, -.80), (-.036, -.80), (.022, -.885), (-.022, -.885)]):         # teeth
    l = .034 if i < 2 else .018; tube([(V((x, y, .884)), .0075, .0075, HD, 0), (V((x, y, .884 - l)), .0015, .0015, HD, 0)], 5, (0, 0), lambda p, u: (.95, .92, .82))
for s in (1, -1):
    e = "ear" + ("L" if s > 0 else "R"); w = {e: 1}
    def ec(p, u, s=s): return mixc(BACK, DARK, (p.z - 1.02) * 10)
    tube([(V((.060 * s, -.592, .990)), .046, .026, {e: .4, "head": .6}, 0), (V((.068 * s, -.594, 1.035)), .040, .020, w, 0), (V((.076 * s, -.594, 1.085)), .024, .013, w, 0), (V((.083 * s, -.592, 1.128)), .004, .004, w, 0)], 9, (0, 0), ec, lambda p, u, d: V((0, .5, .8)) * .012)
    tube([(V((.061 * s, -.612, 1.005)), .026, .010, w, 0), (V((.069 * s, -.613, 1.045)), .021, .008, w, 0), (V((.077 * s, -.608, 1.090)), .004, .004, w, 0)], 7, (0, 0), lambda p, u: (.55, .38, .33))
    k = "L" if s > 0 else "R"; F, H = LEG["F" + k], LEG["H" + k]; f1, f2, f3, f4 = ["F" + k + c for c in "1234"]; h1, h2, h3, h4 = ["H" + k + c for c in "1234"]; pale = lambda p, u: mixc(BELLY, SIDE, (p.z - .22) * 3.2); mid = V((.02 * s, 0, 0))
    tube([(F[0] + V((-.02 * s, -.01, .10)), .050, .070, {"chest": .7, f1: .3}, 0), (F[0], .074, .110, {f1: .7, "chest": .3}, 0), (F[0].lerp(F[1], .55), .060, .086, {f1: 1}, 0), (F[1], .046, .056, {f1: .5, f2: .5}, 0), (F[1].lerp(F[2], .4), .035, .040, {f2: 1}, 0), (F[1].lerp(F[2], .85), .028, .030, {f2: 1}, 0), (F[2], .030, .032, {f2: .5, f3: .5}, 0), (F[3] + V((0, .012, .035)), .031, .034, {f3: .6, f4: .4}, 0)], 11, (1, 1), pale, fleg)
    tube([(H[0] + V((-.02 * s, .02, .07)), .062, .090, {"hips": .7, h1: .3}, 0), (H[0] + V((0, .0, -.02)), .080, .135, {h1: .75, "hips": .25}, 0), (H[0].lerp(H[1], .6), .070, .108, {h1: 1}, 0), (H[1], .052, .070, {h1: .5, h2: .5}, 0), (H[1].lerp(H[2], .5), .036, .046, {h2: 1}, 0), (H[2], .028, .034, {h2: .5, h3: .5}, 0), (H[2].lerp(H[3], .6), .025, .027, {h3: 1}, 0), (H[3] + V((0, .012, .02)), .030, .031, {h3: .5, h4: .5}, 0)], 11, (1, 1), pale, fleg)
    for Q, b in ((F[3], f4), (H[3], h4)): tube([(Q + V((0, .045, .012)), .030, .026, {b: 1}, 0), (Q + V((0, 0, .010)), .043, .033, {b: 1}, 0), (Q + V((0, -.05, .004)), .043, .028, {b: 1}, 0), (Q + V((0, -.082, -.004)), .030, .018, {b: 1}, 0)], 10, (1, 1), lambda p, u: mixc(BELLY, (.5, .43, .38), .3)); [tube([(Q + V((x, -.085, -.004)), .007, .007, {b: 1}, 0), (Q + V((x * 1.1, -.112, -.02)), .002, .002, {b: 1}, 0)], 5, (0, 0), lambda p, u: DARK) for x in (-.024, -.008, .008, .024)]
tube([(V((0, .46, .675)), .055, .055, W(hips=.5, tail1=.5), 0), (V((0, .54, .635)), .062, .064, W(tail1=1), 0), (V((0, .62, .555)), .078, .080, W(tail1=.5, tail2=.5), 0), (V((0, .69, .455)), .080, .084, W(tail2=1), 0), (V((0, .745, .355)), .064, .068, W(tail2=.4, tail3=.6), 0), (V((0, .785, .255)), .036, .038, W(tail3=1), 0), (V((0, .80, .195)), .008, .008, W(tail3=1), 0)], 12, (0, 1), lambda p, u: mixc(tone(p, u), DARK, (.34 - p.z) * 6), ftail)
me = bpy.data.meshes.new("skin"); me.from_pydata(VV, [], FF); ob = bpy.data.objects.new("skin", me); S.collection.objects.link(ob); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); ca = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
for i, c in enumerate(CC): ca.data[i].color = (*[max(0, x) ** 1.75 for x in c], 1)
fa = me.attributes.new('_FUR', 'FLOAT_VECTOR', 'POINT')
for i, u in enumerate(UU): fa.data[i].vector = (u.x, u.z, -u.y)
import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
mt = bpy.data.materials.new("wolf"); mt.use_nodes = True; nt = mt.node_tree; bs = nt.nodes["Principled BSDF"]; bs.inputs["Roughness"].default_value = .92; vc = nt.nodes.new("ShaderNodeVertexColor"); vc.layer_name = "Col"; nt.links.new(vc.outputs[0], bs.inputs["Base Color"]); me.materials.append(mt)
for b in arm.data.bones: ob.vertex_groups.new(name=b.name)
for i, w in enumerate(WW):
    t = sum(w.values())
    for k, x in w.items(): ob.vertex_groups[k].add([i], x / t, "REPLACE")
ob.parent = arm; ob.modifiers.new("a", "ARMATURE").object = arm
def eye(s):
    for r, c, y, nmm in ((.0185, (.80, .44, .05), 0, "eyey"), (.0125, (.02, .015, .01), -.0095, "eyeb")):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=r, location=((.067 + (.003 if y else 0)) * s, -.694 + y, .957)); o = bpy.context.object; o.name = "eye"; bpy.ops.object.shade_smooth(); q = bpy.data.materials.get(nmm) or bpy.data.materials.new(nmm); q.use_nodes = True; q.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*c, 1); q.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = .3
        o.data.materials.append(q); g = o.vertex_groups.new(name="head"); g.add(range(len(o.data.vertices)), 1, "REPLACE"); o.parent = arm; o.modifiers.new("a", "ARMATURE").object = arm
eye(1); eye(-1)
# ---------- movement ----------
PB = arm.pose.bones
for p in PB: p.rotation_mode = "QUATERNION"
def ik(a, c, l1, l2, bend):
    d = c - a; L = max(1e-4, min(l1 + l2 - .002, d.length)); d = d.normalized(); x = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = math.sqrt(max(0, l1 * l1 - x * x)); b = bend - d * bend.dot(d); b.normalize(); return a + d * x + b * h, a + d * L
def along(n, a, b):
    """the bone n, lying from a towards b, turned as little as possible from how it was made"""
    r = REST[n]; d0 = (r.to_3x3() @ V((0, 1, 0))).normalized(); q = d0.rotation_difference((b - a).normalized()); return M4.Translation(a) @ q.to_matrix().to_4x4() @ r.to_3x3().to_4x4()
def pose(P):
    """P: z,y body shift; pit, rol, yaw; sp spine bend; sy spine turn; nk, ny neck; hd, hy, hr head; jw jaw; tl, ty tail; er ears; legs {FL:(dy,dz,toe)...}"""
    g = P.get; X = {}; rt = M4.Translation(V((g("x", 0), g("y", 0), g("z", 0)))) @ M4.Translation(V((0, .05, .62))) @ Euler((g("pit", 0), g("rol", 0), g("yaw", 0))).to_matrix().to_4x4() @ M4.Translation(V((0, -.05, -.62))); X["root"] = REST["root"]
    def ch(n, rot, par=None):
        p = PAR[n]; pm = X[p] @ REST[p].inverted() if p != "root" else rt; piv = J[n] if n in J else None; X[n] = pm @ M4.Translation(piv) @ rot.to_matrix().to_4x4() @ M4.Translation(-piv) @ REST[n]
    sp = g("sp", 0); sy = g("sy", 0); ch("hips", Euler((-sp * .5, 0, -sy * .5))); ch("spine", Euler((sp * .6, 0, sy * .5))); ch("chest", Euler((sp * .5, 0, sy * .5))); ch("neck", Euler((g("nk", 0), 0, g("ny", 0)))); ch("head", Euler((g("hd", 0), g("hr", 0), g("hy", 0)))); ch("jaw", Euler((g("jw", 0), 0, 0)))
    tl = g("tl", 0); ty = g("ty", 0); ch("tail1", Euler((tl, 0, ty))); ch("tail2", Euler((tl * .55, 0, ty * .8))); ch("tail3", Euler((tl * .35, 0, ty * .6)))
    for s, n in ((1, "earL"), (-1, "earR")): h = V((.062 * s, -.60, 1.0)); X[n] = X["head"] @ REST["head"].inverted() @ M4.Translation(h) @ Euler((-g("er", 0), -s * g("er", 0) * .5, 0)).to_matrix().to_4x4() @ M4.Translation(-h) @ REST[n]
    body = None
    for k, L in LEG.items():
        b = "chest" if k[0] == "F" else "hips"; T = X[b] @ REST[b].inverted(); a = T @ L[0]; o = P["legs"].get(k, (0, 0, 0)); toe = o[2]; free = len(o) > 3; pw = (T @ L[3] if free else L[3]) + V((0, o[0], o[1])); u = L[2] - L[3]; u = Euler((toe, 0, 0)).to_matrix() @ u; w = pw + u; l1 = (L[1] - L[0]).length; l2 = (L[2] - L[1]).length
        e, w2 = ik(a, w, l1, l2, V((0, 1, 0)) if k[0] == "F" else V((0, -1, 0))); X[k + "1"] = along(k + "1", a, e); X[k + "2"] = along(k + "2", e, w2); pw = pw + (w2 - w); X[k + "3"] = along(k + "3", w2, pw); X[k + "4"] = M4.Translation(pw) @ Euler((toe * .8, 0, 0)).to_matrix().to_4x4() @ REST[k + "4"].to_3x3().to_4x4()
    return X
LAST = {}
def key(X, f):
    for b in arm.data.bones:
        n = b.name; m = X[n]; p = b.parent; lo = (REST[p.name].inverted() @ REST[n]).inverted() @ (X[p.name].inverted() @ m) if p else REST[n].inverted() @ m; pb = PB[n]; q = lo.to_quaternion(); l = LAST.get(n)
        if l and l.dot(q) < 0: q.negate()
        LAST[n] = q; pb.rotation_quaternion = q; pb.keyframe_insert("rotation_quaternion", frame=f)
        if n in ("hips", "root") or n[-1] == "1" and n[0] in "FH": pb.location = lo.to_translation(); pb.keyframe_insert("location", frame=f)
def clip(name, T, fn, step=1):
    a = bpy.data.actions.new(name); arm.animation_data_create(); arm.animation_data.action = a; LAST.clear(); n = round(T * 30)
    for f in range(0, n + 1, step): key(pose(fn(f / n)), f)
    t = arm.animation_data.nla_tracks.new(); t.name = name; t.strips.new(name, 0, a); arm.animation_data.action = None
s1 = lambda u: math.sin(u * TAU); c1 = lambda u: math.cos(u * TAU); sm = lambda u: u * u * (3 - 2 * u); cl = lambda u: max(0, min(1, u))
def tr(u, *K):
    """a value moving smoothly through (time, value) pairs"""
    for (a, x), (b, y) in zip(K, K[1:]):
        if u <= b: return x + (y - x) * sm(cl((u - a) / (b - a)))
    return K[-1][1]
def step(u, ph, duty, stride, lift, toe=.7, off=0):
    """where one paw is: on the ground it goes evenly back, in the air it swings forward (forward is -y)"""
    p = (u + ph) % 1
    if p < duty: k = p / duty; return (-stride / 2 + stride * k + off, 0, tr(k, (0, 0), (.6, 0), (1, toe * .8)))
    k = (p - duty) / (1 - duty); return (stride / 2 - stride * sm(k) + off, lift * math.sin(PI * k) ** .8, toe * (.8 - 1.5 * k) if k < .7 else toe * (-.25 + .25 * (k - .7) / .3))
def walk(low=0):
    def f(u): return dict(z=-low + .012 * c1(2 * u), pit=.02 * low, rol=.03 * s1(u), sy=.06 * s1(u), nk=(.42 if low else .10) + .04 * s1(2 * u), hd=(-.32 if low else -.05) - .03 * s1(2 * u), er=.7 if low else 0, tl=.05 if low else .22, ty=.16 * s1(u), jw=0, legs={"HL": step(u, 0, .64, .46, .075), "FL": step(u, .78, .64, .46, .07), "HR": step(u, .5, .64, .46, .075), "FR": step(u, .28, .64, .46, .07)})
    return f
clip("walk", 1.0, walk()); clip("stalk", 1.2, walk(.11))
clip("trot", .6, lambda u: dict(z=.02 + .026 * c1(2 * u + .1), pit=.01, sy=.05 * s1(u), nk=.18 + .03 * s1(2 * u), hd=-.10, tl=.45, ty=.10 * s1(u), er=.15, legs={"HL": step(u, 0, .44, .62, .11), "FR": step(u, .02, .44, .62, .11), "HR": step(u, .5, .44, .62, .11), "FL": step(u, .52, .44, .62, .11)}))
clip("run", .5, lambda u: dict(z=.03 + .05 * c1(u - .32), pit=.10 * c1(u - .02), sp=.30 * c1(u - .55), nk=.42 + .14 * c1(u - .1), hd=-.36 - .10 * c1(u - .1), tl=1.05 + .15 * s1(u), ty=.05 * s1(u), er=.6, jw=.12, legs={"HL": step(u, 0, .27, .86, .14, .9, -.05), "HR": step(u, -.09, .27, .86, .14, .9, -.05), "FL": step(u, -.45, .27, .84, .15, .9, -.04), "FR": step(u, -.56, .27, .84, .15, .9, -.04)}))
ST = {k: (0, 0, 0) for k in LEG}
clip("idle", 3.0, lambda u: dict(z=.006 * s1(2 * u), sp=.015 * s1(2 * u), nk=.04 + .03 * s1(u), ny=.30 * tr(u, (0, 0), (.2, 0), (.35, 1), (.6, 1), (.75, 0), (1, 0)), hy=.2 * tr(u, (0, 0), (.18, 0), (.32, 1), (.6, 1), (.75, 0), (1, 0)), hd=-.04, tl=.12, ty=.18 * s1(u), er=.25 * tr(u, (0, 0), (.45, 0), (.5, 1), (.55, 0), (1, 0)), legs=ST))
clip("growl", 1.2, lambda u: dict(z=-.085 + .006 * s1(3 * u), y=.03, pit=.10, sp=-.06, nk=.52 + .02 * s1(6 * u), hd=-.40 + .02 * s1(5 * u), hr=.05 * s1(u), jw=.16 + .05 * s1(6 * u), er=1.0, tl=.75, ty=.06 * s1(2 * u), legs={"FL": (-.07, 0, 0), "FR": (.04, 0, 0), "HL": (.05, 0, 0), "HR": (-.03, 0, 0)}))
def leap(u):      # crouch, spring, bite, land
    air = tr(u, (0, 0), (.22, 0), (.46, 1), (.62, .85), (.78, 0), (1, 0)); back = tr(u, (0, 0), (.2, 1), (.34, 0), (1, 0)); ext = tr(u, (0, 0), (.2, 0), (.42, 1), (.6, .7), (.76, 0), (1, 0)); ld = tr(u, (0, 0), (.72, 0), (.82, 1), (1, 0)); F = (-.34 * ext + .04 * back, .30 * air, -.7 * ext); H = (.36 * ext, .24 * air, 1.0 * ext)
    return dict(z=-.15 * back + .26 * air - .10 * ld, y=.10 * back - .06 * ext, pit=.05 * back - .42 * tr(u, (0, 0), (.2, 0), (.36, 1), (.55, .1), (.72, -.7), (.9, 0), (1, 0)), sp=-.25 * back + .10 * ext, nk=.30 * back + .20 * ext, hd=-.2 * back - .30 * ext, jw=tr(u, (0, .1), (.2, .15), (.42, .85), (.56, .80), (.62, 0), (1, .05)), er=1, tl=.4 + .8 * ext, legs={"FL": F, "FR": (F[0] + .05, F[1] * .9, F[2]), "HL": H, "HR": (H[0] - .05, H[1] * 1.05, H[2])})
clip("leap", .8, leap)
clip("bite", .5, lambda u: dict(z=-.03 * tr(u, (0, 0), (.3, 1), (1, 0)), y=tr(u, (0, 0), (.25, .05), (.45, -.13), (.7, -.05), (1, 0)), nk=tr(u, (0, .2), (.25, -.05), (.45, .55), (1, .2)), hd=tr(u, (0, -.1), (.25, -.35), (.45, -.35), (1, -.1)), hr=tr(u, (0, 0), (.45, 0), (.6, .3), (.75, -.3), (1, 0)), jw=tr(u, (0, .1), (.28, .85), (.46, .7), (.52, 0), (1, .05)), er=1, tl=.6, legs=ST))
clip("hurt", .45, lambda u: (lambda a: dict(z=-.09 * a, y=.08 * a, rol=.16 * a, pit=-.06 * a, sy=.28 * a, nk=-.18 * a, hd=.10 * a, hy=.5 * a, jw=.45 * a, er=a, tl=-.35 * a, legs=ST))(tr(u, (0, 0), (.28, 1), (1, 0))))
def fall(u):
    a = tr(u, (0, 0), (.55, 1), (1, 1)); k = tr(u, (0, 0), (.2, 1), (.5, 0), (1, 0)); b = tr(u, (0, 0), (.55, 0), (.66, 1), (.8, 0), (1, 0))
    return dict(z=-.10 * k - .47 * a + .03 * b, x=.16 * a, rol=1.42 * a, sp=.10 * a, nk=.12 * a, hd=-.05 * a, jw=.10 * a + .3 * k, er=.4, tl=-.10 * a, legs={"FL": (-.10 * a, .03 * a, -.3 * a, 1), "FR": (-.03 * a, .10 * a, -.5 * a, 1), "HL": (.02 * a, .02 * a, .2 * a, 1), "HR": (.12 * a, .07 * a, .3 * a, 1)} if a > .02 else ST)
clip("down", .9, fall)
clip("howl", 2.6, lambda u: (lambda a: dict(z=-.02 * a, pit=-.06 * a, nk=-.55 * a, hd=-.55 * a + .03 * s1(6 * u) * a, jw=.34 * a, er=.9 * a, tl=.15, legs=ST))(tr(u, (0, 0), (.2, 1), (.82, 1), (1, 0))))
if len(sys.argv) > 1 and sys.argv[1] == "look":
    S.render.engine = "BLENDER_WORKBENCH"; S.display.shading.light = "STUDIO"; S.display.shading.color_type = "VERTEX"; S.render.resolution_x, S.render.resolution_y = 300, 230; S.render.film_transparent = False; cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); S.collection.objects.link(cam); S.camera = cam; cam.data.type = "ORTHO"; cam.data.ortho_scale = 2.1; os.makedirs("/tmp/pi/wolf", exist_ok=True); arm.animation_data.action = None
    for t in arm.animation_data.nla_tracks: t.mute = True
    k = 0
    for t in arm.animation_data.nla_tracks:
        t.mute = False; L = t.strips[0].frame_end
        for q in range(6):
            S.frame_set(round(L * q / (6 if t.name in ("walk", "stalk", "trot", "run", "idle", "growl") else 5))); d = V((-1, -.35, .22)).normalized() if t.name != "idle" or q < 4 else V((-.45, -1, .2)).normalized(); cam.location = V((0, 0, .6)) + d * 8; cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler(); S.render.filepath = f"/tmp/pi/wolf/{k:02d}_{q}.png"; bpy.ops.render.render(write_still=True)
        t.mute = True; k += 1
    sys.exit()
bpy.ops.object.select_all(action="SELECT"); bpy.ops.export_scene.gltf(filepath="/tmp/wolf_raw.glb", export_format="GLB", export_animations=True, export_animation_mode="NLA_TRACKS", export_yup=True, export_optimize_animation_size=True, export_apply=False, export_attributes=True)
print("wolf", os.path.getsize("/tmp/wolf_raw.glb") // 1024, "k", len(VV), "verts")
