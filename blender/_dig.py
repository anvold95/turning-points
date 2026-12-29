"""What the small places share: materials, turned pots, rods, sheets, words, jars, tables, statues."""
import os, sys, math, random, json, struct
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _kit import *
import _common; _common._nosoft.append(1)      # the small places round their own edges
import numpy as np
B = os.environ["B"]; OUT = f"m/_raw_d_{B}.glb"; random.seed(5); R = random.uniform; S, C = math.sin, math.cos
WO = M("wood", (.50, .33, .19), .85); WD = M("wood_dark", (.32, .20, .12), .85); MA = M("marble", (.90, .88, .83), .8); MR = M("marble_rough", (.80, .77, .70), .95); CL = M("clay", (.72, .40, .25), .9); CD = M("clay_dark", (.46, .26, .18), .92); BG = M("black_glaze", (.05, .045, .05), .35); BZ = M("bronze", (.62, .43, .18), .4, .5); IR = M("iron", (.20, .20, .21), .6, .3); BO = M("bone", (.90, .84, .68), .7); LT = M("leather", (.55, .30, .16), .85); LD = M("leather_dark", (.33, .17, .10), .85); LC = M("leather_pale", (.78, .60, .40), .88); LE = M("lead", (.55, .53, .50), .7); MB = M("mud_brick", (.70, .55, .38), .95); DK_ = M('scratch', (.22, .15, .10), .9); RP = M("rope", (.66, .54, .34), .95); WX = M("wax", (.86, .66, .30), .6); PA = M("papyrus", (.90, .82, .60), .9); RD = M("red_paint", (.62, .14, .08), .8); WA = M("water_still", (.24, .42, .48), .15); FI = M("fire_glow", (1., .45, .10), .8); WL = [M("wool_white", (.92, .88, .80), .95), M("wool_red", (.62, .16, .14), .95), M("wool_blue", (.20, .32, .52), .95)]
FI.use_nodes and [n.inputs["Emission Color"].default_value.__setitem__(slice(0, 4), (1, .38, .06, 1)) or n.inputs["Emission Strength"].__setattr__("default_value", 2.2) for n in FI.node_tree.nodes if n.type == "BSDF_PRINCIPLED"]
_lathe = lathe; _box = box
def _soft(o, ang=.6):      # round where it is round, sharp where it is sharp
    [setattr(p, "use_smooth", True) for p in o.data.polygons]; e = o.modifiers.new("e", "EDGE_SPLIT"); e.split_angle = ang; return o
def box(name, sx, sy, sz, loc, mat, bevel=0.0, rz=0.0):      # nothing made by hand has a knife-sharp edge
    lo, hi = min(abs(sx), abs(sy), abs(sz)), max(abs(sx), abs(sy), abs(sz)); o = _box(name, sx, sy, sz, loc, mat, 0, rz); b = bevel or (min(.014, lo * .22) if lo > .011 else 0)
    if b: m = o.modifiers.new("bev", "BEVEL"); m.width = b; m.segments = 3 if hi > .3 and lo > .04 else 2 if hi > .08 else 1; m.limit_method = "ANGLE"; m.harden_normals = False; [setattr(p, "use_smooth", True) for p in o.data.polygons]; w = o.modifiers.new("wn", "WEIGHTED_NORMAL"); w.keep_sharp = False
    return o
def bx(x0, x1, y0, y1, z0, z1, m, bev=0.0): return box(nm("b"), x1 - x0, y1 - y0, z1 - z0, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), m, bevel=bev)
def _curve(P):      # a potter's line: soft through the points, except where the profile really turns a corner
    P = [Vector((a, b)) for a, b in P]; n = len(P); K = [0]
    for i in range(1, n - 1):
        a, b = P[i] - P[i - 1], P[i + 1] - P[i]
        if a.length < 1e-6 or b.length < 1e-6 or a.angle(b) > 1.0: K.append(i)
    K.append(n - 1); O = [P[0]]
    for s, e in zip(K, K[1:]):
        if e - s < 2: O.append(P[e]); continue
        Q = [P[s] * 2 - P[s + 1]] + P[s:e + 1] + [P[e] * 2 - P[e - 1]]
        for i in range(1, len(Q) - 2):
            a, b, c, d = Q[i - 1:i + 3]; k = 4 if (c - b).length > .03 else 2
            for q in range(1, k + 1): t = q / k; O.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return [(max(0, v.x), v.y) for v in O]
def blob(at, r, m, flat=.8, rough=.22, n=2):      # a pebble, a lump of amber, a loaf: no two alike
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=1); D = [(Vector((R(-1, 1), R(-1, 1), R(-1, 1))).normalized(), R(-rough, rough), R(1.2, 3)) for _ in range(7)]; e = (R(.75, 1.15), R(.75, 1.15), flat * R(.8, 1.1))
    for v in bm.verts:
        d = v.co.normalized(); k = 1 + sum(a * max(0, d.dot(q)) ** p for q, a, p in D); v.co = Vector((d.x * e[0], d.y * e[1], d.z * e[2])) * k * r
    z = min(v.co.z for v in bm.verts); o = mesh_from_bm(nm("bl"), bm, m, (at[0], at[1], at[2] - z)); o.rotation_euler = (0, 0, R(0, 6)); [setattr(p, "use_smooth", True) for p in o.data.polygons]; return o
def lathe(n, prof, m, at=(0, 0, 0), seg=16):      # thrown on a wheel: round, not faceted, but a sharp edge stays sharp
    r = max(p[0] for p in prof)
    if n.startswith("am") and seg < 9: return blob(at, r * .95, m)
    if seg >= 8: seg = max(seg, 14 if r < .025 else 20 if r < .06 else 28 if r < .15 else 36 if r < .5 else 48); prof = _curve(prof)
    o = _lathe(n, prof, m, at, seg=seg); bpy.context.view_layer.objects.active = o; return _soft(o, .75) if seg >= 8 else o
def cyl(x, y, z, r, h, m, seg=12, r2=None):
    b = min(.006, r * .12, h * .25); t = r if r2 is None else r2; return lathe(nm("c"), [(r - b, 0), (r, b), (t, h - b), (t - b, h), (0, h)], m, (x, y, z), seg=max(seg, 24))
def rod(p, q, r, m, seg=7, r2=None):
    p, q = Vector(p), Vector(q); L = (q - p).length; e = r if r2 is None else r2; big = max(r, e); seg = 4 if big < .003 else 6 if big < .007 else max(seg, 10) if big < .03 else max(seg, 14); bm = bmesh.new(); a = (q - p).normalized(); u = a.orthogonal().normalized(); w = a.cross(u); wood = m in (WO, WD) and big > .02 and L > .45; N = 5 if wood else 1; c = min(.25 * big, .008) if big > .008 else 0
    S_ = [(0, r - c)] * (c > 0) + [((c + (L - 2 * c) * i / N) / L, (r + (e - r) * i / N) * (1 + (R(-.07, .07) if wood and 0 < i < N else 0)), i) for i in range(N + 1)] + [(1, e - c)] * (c > 0); A = []
    for k in S_:
        o_ = (u * R(-.10, .10) + w * R(-.10, .10)) * big if wood and len(k) == 3 and 0 < k[2] < N else Vector((0, 0, 0)); A.append([bm.verts.new(p + (q - p) * k[0] + o_ + (u * C(t * math.tau / seg) + w * S(t * math.tau / seg)) * max(1e-5, k[1])) for t in range(seg)])
    for x, y in zip(A, A[1:]):
        for i in range(seg): bm.faces.new((x[i], x[(i + 1) % seg], y[(i + 1) % seg], y[i]))
    bm.faces.new(A[-1]); bm.faces.new(A[0][::-1]); return _soft(mesh_from_bm(nm("r"), bm, m), .9)
def sheet(f, nu, nv, m):      # f(u,v) -> point; two-sided
    bm = bmesh.new(); G = [[bm.verts.new(f(i / nu, j / nv)) for j in range(nv + 1)] for i in range(nu + 1)]
    for i in range(nu):
        for j in range(nv): bm.faces.new((G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]))
    r = bmesh.ops.duplicate(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:]); bmesh.ops.reverse_faces(bm, faces=[g for g in r["geom"] if isinstance(g, bmesh.types.BMFace)]); o = mesh_from_bm(nm("sh"), bm, m); [setattr(p, "use_smooth", True) for p in o.data.polygons]; return o
def word(t, x, y, z, h, m, rx=math.pi / 2, rz=0, d=.004):
    c = bpy.data.curves.new(nm("t"), "FONT"); c.body = t; c.size = h; c.extrude = d; c.align_x = "CENTER"; c.align_y = "CENTER"; c.resolution_u = 2; c.font = FONT; o = bpy.data.objects.new(nm("t"), c); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); q = bpy.data.objects.new(nm("tx"), me); me.materials.clear(); me.materials.append(m); q.rotation_euler = (rx, 0, rz); q.location = (x, y, z); bpy.context.scene.collection.objects.link(q); return q
def pool(r, x, y, z): return prism(nm("wa"), [(r * C(t / 24 * math.tau), r * S(t / 24 * math.tau)) for t in range(24)], .01, WA, (x, y, z), rx=0)
import glob
FONT = bpy.data.fonts.load(next(f for f in glob.glob("/usr/share/fonts/**/DejaVuSerif-Bold.ttf", recursive=True) + glob.glob("/usr/share/fonts/**/DejaVuSans-Bold.ttf", recursive=True)))
def jar(x, y, z, s, m, h=True):
    lathe(nm("j"), [(.10 * s, 0), (.30 * s, .20 * s), (.36 * s, .42 * s), (.27 * s, .64 * s), (.13 * s, .74 * s), (.12 * s, .86 * s), (.17 * s, .90 * s), (.11 * s, .90 * s), (.09 * s, .7 * s)], m, (x, y, z), seg=16)
    if h: [rod((x + q * .13 * s, y, z + .84 * s), (x + q * .29 * s, y, z + .62 * s), .028 * s, m, 6) for q in (-1, 1)]
def basket(x, y, z, r, h):      # coiled: a rope of straw laid round and round
    n = max(5, round(h / .045)); t = h / n; P = [(r * .74, 0)]
    for k in range(n): e = r * (.80 + .24 * ((k + .5) / n) ** .7); P += [(e - t * .10, k * t + t * .06), (e + t * .30, k * t + t * .30), (e + t * .38, k * t + t * .52), (e + t * .28, k * t + t * .74), (e - t * .10, k * t + t * .94)]
    P += [(P[-1][0] - .02, h), (r * .92, h * .96), (r * .80, h * .36), (0, h * .34)]; o = _lathe(nm("bk"), P, RP, (x, y, z), seg=36); _soft(o, 1.4); [rod((x + q * r * .96, y + .06 * C(a), z + h + .05 * S(a)), (x + q * r * .96, y + .06 * C(b), z + h + .05 * S(b)), .012, WO) for q in (-1, 1) for a, b in zip(frange(0, math.pi, 7), frange(0, math.pi, 7)[1:])]
def table(x0, x1, y0, y1, h, m=WO):      # boards laid side by side, a rail under them, legs that lean a little
    n = max(2, round((y1 - y0) / .2)); w = (y1 - y0) / n
    for i in range(n): a = R(-.012, .012); o = bx(x0 + a, x1 + R(-.012, .012), y0 + i * w + .003, y0 + (i + 1) * w - .003, h - .05, h, m)
    for y in (y0 + .07, y1 - .07): bx(x0 + .10, x1 - .10, y - .015, y + .015, h - .14, h - .05, WD)
    for x in (x0 + .13, x1 - .13):
        bx(x - .018, x + .018, y0 + .08, y1 - .08, h - .13, h - .05, WD)
        for y in (y0 + .08, y1 - .08): rod((x + (.05 if x > (x0 + x1) / 2 else -.05), y, 0), (x, y, h - .05), .036, WD, 12, .046)
def stool(x, y, h=.42):
    o = cyl(x, y, h - .045, .20, .045, WO, 28); [rod((x + .17 * C(a), y + .17 * S(a), 0), (x + .11 * C(a), y + .11 * S(a), h - .03), .020, WD, 10, .026) for a in (.6, 2.2, 3.7, 5.3)]; [rod((x + .145 * C(a), y + .145 * S(a), h * .38), (x + .145 * C(b), y + .145 * S(b), h * .38), .012, WD) for a, b in ((.6, 2.2), (3.7, 5.3))]
def body(n, clip, i=0):       # a figure from the baked crowd, as numpy verts (x,y,z up) in metres*1.25 and faces: for statues
    b = open(f"blender/src/va/va_{n}.bin", "rb").read(); L = struct.unpack("<I", b[:4])[0]; h = json.loads(b[4:4 + L]); o = 4 + L + (-L % 4); V, F = h["v"], h["f"]; o += V * 4; I = np.frombuffer(b, "<u2", h["i"], o).reshape(-1, 3); o += h["i"] * 2 + (-h["i"] * 2 % 4); P = np.frombuffer(b, "<u2", F * V * 3, o).reshape(F, V, 3) / 65535 * h["s"] + np.array(h["lo"]); p = P[h["clips"][clip][0] + i]; return np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1) * 1.25, I
def statue(n, clip, i, m, at, sc=1, cut=None, rz=0):
    v, f = body(n, clip, i); bm = bmesh.new(); W = [bm.verts.new(q) for q in v * sc]
    for t in f:
        try: bm.faces.new([W[k] for k in t])
        except ValueError: pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.004)
    if cut:
        for z, up in cut: r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, z * sc), plane_no=(0, 0, 1), clear_outer=up, clear_inner=not up); e = [g for g in r["geom_cut"] if isinstance(g, bmesh.types.BMEdge)]; bmesh.ops.holes_fill(bm, edges=e)
    o = mesh_from_bm(nm("st"), bm, m); o.rotation_euler = (0, 0, rz); o.location = at; [setattr(p, "use_smooth", True) for p in o.data.polygons]; return o
def awning(x0, x1, y0, y1, zf, zb, m, sag=.22):
    for x in (x0, x1): rod((x, y0, 0), (x, y0, zf + .1), .055, WD); rod((x, y1, 0), (x, y1, zb + .1), .055, WD)
    f = [R(0, 6) for _ in range(4)]      # cloth hangs between the poles, with folds that run from the corners and a loose front edge
    def P(u, v): g = S(u * math.pi) * S(max(.02, v) * math.pi); e = max(0, 1 - v * 5); return (x0 - .06 + (x1 - x0 + .12) * u, y0 - .25 * (1 - e) - .20 * e - .03 * e * S(u * 23 + f[0]) + (y1 - y0 + .25) * v, zf + (zb - zf) * v - sag * g + .018 * S(u * 17 + v * 5 + f[1]) * (1 - .5 * v) + .010 * S(u * 41 + f[2]) + .012 * S(v * 13 + u * 7 + f[3]) - e * (.17 + .025 * S(u * 23 + f[0])))
    sheet(P, 44, 16, m); [rod(P(i / 22, 0), P((i + 1) / 22, 0), .010, m) for i in range(22)]; [rod((x, y0, zf - .02), (x + (.10 if x == x0 else -.10), y0 - .10, zf - .16), .006, RP) for x in (x0, x1)]
def wallrun(P, h, m=MB, t=.35):
    for (x0, y0), (x1, y1) in zip(P, P[1:]): L = math.hypot(x1 - x0, y1 - y0); a = math.atan2(y1 - y0, x1 - x0); q = [(box(nm("w"), L + t, t, h - .5, ((x0 + x1) / 2, (y0 + y1) / 2, .5 + (h - .5) / 2), m), 0), (box(nm("w"), L + t + .06, t + .1, .5, ((x0 + x1) / 2, (y0 + y1) / 2, .25), MR), 0), (box(nm("w"), L + t + .2, t + .26, .08, ((x0 + x1) / 2, (y0 + y1) / 2, h + .03), CL), 0)]; [setattr(o, "rotation_euler", (0, 0, a)) for o, _ in q]
def scroll(x, y, z, l=.26, rz=0, open_=False):
    if open_: sheet(lambda u, v: (x + (u - .5) * l, y + (v - .5) * .2, z + .008 + .05 * max(0, abs(u - .5) - .36) * 6), 10, 2, PA); [rod((x + q * l * .5, y - .11, z + .03), (x + q * l * .5, y + .11, z + .03), .024, PA, 9) for q in (-1, 1)]
    else: rod((x - C(rz) * l / 2, y - S(rz) * l / 2, z + .03), (x + C(rz) * l / 2, y + S(rz) * l / 2, z + .03), .03, PA, 9)
def sandal(x, y, z, a, m, s=1.):
    pts = [(.05, -.13), (.055, 0), (.04, .1), (0, .14), (-.045, .1), (-.045, 0), (-.04, -.13), (0, -.155)]; o = prism(nm("so"), [(p[0] * s, p[1] * s) for p in pts], .022, m, (x, y, z + .011), rx=0, rz=a); c, d = C(a), S(a)
    for t in (-.07, .01, .07): L = lambda u, v: (x + (u * c - v * d) * s, y + (u * d + v * c) * s); p, q = L(-.05, t), L(.05, t); mid = L(0, t + .02); rod((*p, z + .02), (*mid, z + .075 * s), .008, LD, 5); rod((*mid, z + .075 * s), (*q, z + .02), .008, LD, 5)
def ring(x, y, z, r0, r1, h, m, seg=30):      # flat ring, open in the middle
    bm = bmesh.new(); G = [[bm.verts.new((x + r * C(t / seg * math.tau), y + r * S(t / seg * math.tau), z + q)) for t in range(seg)] for r, q in ((r1, 0), (r1, h), (r0, h), (r0, 0))]
    for a in range(4):
        for i in range(seg): bm.faces.new((G[a][i], G[a][(i + 1) % seg], G[(a + 1) % 4][(i + 1) % seg], G[(a + 1) % 4][i]))
    return mesh_from_bm(nm("ring"), bm, m)
