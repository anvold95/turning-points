"""What the small places share: materials, turned pots, rods, sheets, words, jars, tables, statues."""
import os, sys, math, random, json, struct
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _kit import *
import numpy as np
B = os.environ["B"]; OUT = f"m/_raw_d_{B}.glb"; random.seed(5); R = random.uniform; S, C = math.sin, math.cos
WO = M("wood", (.50, .33, .19), .85); WD = M("wood_dark", (.32, .20, .12), .85); MA = M("marble", (.90, .88, .83), .8); MR = M("marble_rough", (.80, .77, .70), .95); CL = M("clay", (.72, .40, .25), .9); CD = M("clay_dark", (.46, .26, .18), .92); BG = M("black_glaze", (.05, .045, .05), .35); BZ = M("bronze", (.62, .43, .18), .4, .5); IR = M("iron", (.20, .20, .21), .6, .3); BO = M("bone", (.90, .84, .68), .7); LT = M("leather", (.55, .30, .16), .85); LD = M("leather_dark", (.33, .17, .10), .85); LC = M("leather_pale", (.78, .60, .40), .88); LE = M("lead", (.55, .53, .50), .7); MB = M("mud_brick", (.70, .55, .38), .95); DK_ = M('scratch', (.22, .15, .10), .9); RP = M("rope", (.66, .54, .34), .95); WX = M("wax", (.86, .66, .30), .6); PA = M("papyrus", (.90, .82, .60), .9); RD = M("red_paint", (.62, .14, .08), .8); WA = M("water_still", (.24, .42, .48), .15); FI = M("fire_glow", (1., .45, .10), .8); WL = [M("wool_white", (.92, .88, .80), .95), M("wool_red", (.62, .16, .14), .95), M("wool_blue", (.20, .32, .52), .95)]
FI.use_nodes and [n.inputs["Emission Color"].default_value.__setitem__(slice(0, 4), (1, .38, .06, 1)) or n.inputs["Emission Strength"].__setattr__("default_value", 2.2) for n in FI.node_tree.nodes if n.type == "BSDF_PRINCIPLED"]
_lathe = lathe
def lathe(n, prof, m, at=(0, 0, 0), seg=16):      # thrown on a wheel: round, not faceted, but a sharp edge stays sharp
    o = _lathe(n, prof, m, at, seg=max(seg, 20) if seg >= 12 else seg); me = o.data; [setattr(p, "use_smooth", True) for p in me.polygons]; bpy.context.view_layer.objects.active = o
    e = o.modifiers.new("e", "EDGE_SPLIT"); e.split_angle = .75; return o
def cyl(x, y, z, r, h, m, seg=12, r2=None): return lathe(nm("c"), [(r, 0), (r if r2 is None else r2, h), (0, h)], m, (x, y, z), seg=seg)
def rod(p, q, r, m, seg=7, r2=None):
    p, q = Vector(p), Vector(q); bm = bmesh.new(); a = (q - p).normalized(); u = a.orthogonal().normalized(); w = a.cross(u); A = [[bm.verts.new(c + (u * C(t * math.tau / seg) + w * S(t * math.tau / seg)) * rr) for t in range(seg)] for c, rr in ((p, r), (q, r if r2 is None else r2))]
    for i in range(seg): bm.faces.new((A[0][i], A[0][(i + 1) % seg], A[1][(i + 1) % seg], A[1][i]))
    bm.faces.new(A[1]); bm.faces.new(A[0][::-1]); return mesh_from_bm(nm("r"), bm, m)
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
def basket(x, y, z, r, h):
    lathe(nm("bk"), [(r * .78, 0), (r, h * .7), (r * 1.04, h), (r * .93, h), (r * .86, h * .35), (0, h * .35)], RP, (x, y, z), seg=14); [lathe(nm("bb"), [(r * (.84 + .09 * k) + .01, h * (.2 + .27 * k)), (r * (.86 + .09 * k) + .03, h * (.24 + .27 * k)), (r * (.88 + .09 * k), h * (.29 + .27 * k))], WO, (x, y, z), seg=14) for k in range(3)]
def table(x0, x1, y0, y1, h, m=WO):
    bx(x0, x1, y0, y1, h - .07, h, m); [rod((x, y, 0), (x + .03 * (1 if x < (x0 + x1) / 2 else -1), y, h - .06), .05, WD, 7) for x in (x0 + .12, x1 - .12) for y in (y0 + .1, y1 - .1)]
def stool(x, y, h=.42): bx(x - .21, x + .21, y - .17, y + .17, h - .05, h, WO); [rod((x + p * .19, y + q * .15, 0), (x + p * .14, y + q * .11, h - .05), .025, WD, 6) for p in (-1, 1) for q in (-1, 1)]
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
    sheet(lambda u, v: (x0 + (x1 - x0) * u, y0 - .25 + (y1 - y0 + .25) * v, zf + (zb - zf) * v - sag * S(u * math.pi) * S(max(.02, v) * math.pi) - (.12 + .05 * S(u * 19) if v == 0 else 0)), 12, 7, m)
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
