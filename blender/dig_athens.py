"""Small places in Athens, 399 BC, after what was dug up in and round the Agora. In metres, front -Y (game +Z). B = simon | mikion | foundry | jail | house | clock | oath | shields | tholos
  Simon: hobnails, bone eyelets, cup foot P 22998. Mikion: house of Mikion and Menon, marble chips on every floor, bone tool with his name. Foundry: casting pits by the Hephaisteion, stairs and all. Jail: the Poros building, a sunken jar and 13 small bottles."""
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
    b = open(f"m/va_{n}.bin", "rb").read(); L = struct.unpack("<I", b[:4])[0]; h = json.loads(b[4:4 + L]); o = 4 + L + (-L % 4); V, F = h["v"], h["f"]; o += V * 4; I = np.frombuffer(b, "<u2", h["i"], o).reshape(-1, 3); o += h["i"] * 2 + (-h["i"] * 2 % 4); P = np.frombuffer(b, "<u2", F * V * 3, o).reshape(F, V, 3) / 65535 * h["s"] + np.array(h["lo"]); p = P[h["clips"][clip][0] + i]; return np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1) * 1.25, I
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
if B == "simon":
    awning(-2.3, 2.3, -1.6, 1.5, 2.15, 2.55, LC); table(-1.35, 1.35, -.55, .25, .66); stool(.05, .75); T = .66
    sheet(lambda u, v: (-.95 + u * .8 + .05 * S(v * 5), -.50 + v * .62 + .04 * S(u * 7), T + .008 + .01 * S(u * 9)), 8, 6, LT); [sandal(x, y, T + .02, a, LD) for x, y, a in ((-.72, -.24, .2), (-.52, -.2, .1))]
    prism(nm("kn"), [(.11 * C(math.pi * t / 8), .11 * S(math.pi * t / 8)) for t in range(9)] + [(.03, .03), (-.03, .03)], .008, IR, (.02, -.2, T + .012), rx=0, rz=.5); rod((.0, -.2, T + .02), (-.05, -.32, T + .02), .017, WO)                 # half-moon knife
    rod((.18, -.05, T + .015), (.30, -.12, T + .015), .012, WO); rod((.30, -.12, T + .015), (.40, -.18, T + .012), .004, IR, 5)                                                                                          # awl
    lathe(nm("di"), [(.0, .01), (.09, .01), (.12, .04), (.11, .04), (.08, .02), (0, .02)], CL, (.52, -.28, T), seg=16); [rod((.52 + R(-.07, .07), -.28 + R(-.07, .07), T + .02), (.52 + R(-.07, .07), -.28 + R(-.07, .07), T + .045), .003, IR, 4) for _ in range(12)]
    for i in range(34): a, r = R(0, 6.28), abs(random.gauss(0, .07)); x, y = .55 + r * C(a), -.02 + r * S(a); cyl(x, y, T + .001 + R(0, .02), .012, .008, IR, 7, .004)     # hobnails
    for i in range(9): x, y = .84 + R(-.09, .09), -.2 + R(-.09, .09); lathe(nm("ey"), [(.008, 0), (.018, 0), (.018, .006), (.008, .006), (.008, 0)], BO, (x, y, T), seg=10)                                       # bone eyelets
    lathe(nm("ky"), [(.0, .012), (.045, .0), (.05, .01), (.018, .03), (.018, .06), (.07, .085), (.115, .13), (.12, .16), (.11, .155), (.06, .095), (0, .085)], BG, (1.14, -.12, T), seg=20); [rod((1.14 + q * .11, -.12, T + .14), (1.14 + q * .19, -.12, T + .15), .009, BG, 6) for q in (-1, 1)]
    o = lathe(nm("kf"), [(.0, .05), (.018, .05), (.02, .025), (.05, .008), (.052, 0), (.0, .004)], BG, (1.10, -.40, T + .052), seg=20); o.rotation_euler = (math.pi, 0, 0); word("ΣΙΜΟΝΟΣ", 1.10, -.40, T + .054, .021, BO, 0)                             # the broken foot, upside down: "Simon's"
    scroll(-1.1, .1, T, .24, .3); scroll(-.35, .08, T, .34, 0, True)
    for x in (1.75, 2.75): rod((x, 1.25, 0), (x, 1.05, 1.9), .045, WD)
    rod((1.7, 1.07, 1.85), (2.8, 1.07, 1.85), .04, WD); rod((1.7, 1.2, .3), (2.8, 1.2, .3), .04, WD); sheet(lambda u, v: (1.85 + u * .8 + .08 * S(v * 6.3) * (1 if u > .5 else -1) * abs(u - .5) * 2, 1.17 - .13 * v, .42 + v * 1.3), 8, 8, LT); [rod((1.85 + u * .8, 1.17 - .13 * v, .42 + v * 1.3), ((1.75 if u < .5 else 2.75), 1.2 - .13 * v, .42 + v * 1.3), .006, RP, 4) for u in (0, 1) for v in (.1, .35, .6, .85)]     # a hide on the stretcher
    rod((-2.3, 1.45, 1.75), (2.3, 1.45, 1.75), .035, WO); [[sandal(x, 1.32, z, a, m) for z in (0,)] and None for x, z, a, m in ()]
    for i in range(7):
        x = -1.9 + i * .42; o = prism(nm("hs"), [(p[0], p[1]) for p in [(.05, -.13), (.055, 0), (.04, .1), (0, .14), (-.045, .1), (-.045, 0), (-.04, -.13), (0, -.155)]], .02, (LT, LD, LC)[i % 3], (x, 1.38, 1.42), rx=math.pi / 2, rz=0); rod((x, 1.38, 1.55), (x, 1.44, 1.75), .007, LD, 4); o2 = prism(nm("hs"), [(.05, -.13), (.055, 0), (.04, .1), (0, .14), (-.045, .1), (-.045, 0), (-.04, -.13), (0, -.155)], .02, (LT, LD, LC)[i % 3], (x + .13, 1.40, 1.38), rx=math.pi / 2); rod((x + .13, 1.4, 1.5), (x + .13, 1.44, 1.75), .007, LD, 4)
    basket(-1.75, -.3, 0, .28, .32); [prism(nm("sc"), [(R(-.1, .1), R(-.1, .1)) for _ in range(4)], .006, (LT, LD, LC)[i % 3], (-1.75 + R(-.13, .13), -.3 + R(-.13, .13), .22 + R(0, .1)), rx=R(-.4, .4), rz=R(0, 6)) for i in range(9)]; [sheet((lambda x, y, s: lambda u, v: (x + (u - .5) * s, y + (v - .5) * s * .4, .012 + .01 * S(u * 6)))(R(-1.6, 1.6), R(-1.2, .8), R(.08, .2)), 3, 1, (LT, LD, LC)[i % 3]) for i in range(16)]
    lathe(nm("bu"), [(.17, 0), (.22, .32), (.20, .32), (.17, .22), (0, .22)], WD, (-1.75, .75, 0), seg=14); pool(.18, -1.75, .75, .235)
elif B == "mikion":
    sheet(lambda u, v: ((-2.6 + 5.2 * u) * (1 - .12 * abs(S(v * 9))), (-1.9 + 3.7 * v) * (1 - .1 * abs(S(u * 11))), .006), 10, 8, M("marble_dust", (.92, .90, .86), .95)); awning(-2.6, .1, -.6, 1.7, 2.6, 2.9, WL[0])
    bx(-1.75, -.55, .05, 1.0, 0, .62, MR); bx(-1.60, -.70, .2, .85, .62, .70, MA); statue("woman", "talk", 3, MA, (-1.15, .52, .52), 1.05, [(.16, False)]); [bx(-1.15 + a, -1.15 + a + .22, .72, .98, .62, .62 + h, MR) for a, h in ((-.45, .75), (-.12, .95), (.2, .6))]                                              # she is still standing in the rest of her block
    [cyl(-1.75 + .05 + i * .12, .046, .1 + (i * 7 % 5) * .09, .012, .01, WD, 5) for i in range(0)]
    bx(.9, 2.2, .7, 1.5, 0, .75, MA); bx(1.0, 2.05, .75, 1.45, .75, 1.35, MR); [bx(1.06 + i * .13, 1.10 + i * .13, .735, .752, .82, 1.28, MA) for i in range(7)]; bx(2.0, 2.7, -.5, .1, 0, .5, MR)                                                                                                       # blocks from Penteli, one with chisel rows
    table(.35, 1.75, -1.05, -.45, .62); T = .62
    for i, (x, w) in enumerate(((.5, 0), (.6, .02), (.7, .035), (.82, .05))): rod((x, -.95, T + .015), (x, -.62, T + .015), .012, IR, 8); (w and bx(x - w / 2, x + w / 2, -.985, -.93, T + .006, T + .02, IR))
    lathe(nm("ml"), [(.0, 0), (.055, 0), (.075, .05), (.075, .13), (.05, .17), (0, .17)], WO, (1.02, -.75, T), seg=12); rod((1.02, -.75, T + .17), (1.02, -.75, T + .36), .016, WD)                                                                                                                      # round mallet
    rod((1.16, -.95, T + .02), (1.48, -.88, T + .02), .008, WD); rod((1.17, -.94, T + .03), (1.47, -.87, T + .10), .004, RP, 4); rod((1.33, -.70, T + .02), (1.33, -.98, T + .02), .011, WO)                                                                                                                     # bow drill
    rod((1.50, -.62, T + .012), (1.66, -.70, T + .012), .013, BO, 10, .004); word("ΜΙΚΙΟΝ", 1.562, -.651, T + .0235, .017, DK_, 0, -.464, .0015)
    lathe(nm("ld"), [(.05, 0), (.07, .04), (.06, .04), (0, .02)], LE, (1.62, -.92, T), seg=10)
    for i in range(150): a, r = R(0, 6.28), abs(random.gauss(0, 1.0)); x, y = -1.0 + r * C(a), -.35 + r * S(a) * .55; s = R(.02, .085); prism(nm("ch"), [(R(.4, 1) * s * C(t), R(.4, 1) * s * S(t)) for t in (0, 1.4, 2.9, 4.5)], s * .5, (MA, MR)[i % 2], (x, y, .01 + s * .3), rx=R(-.4, .4), rz=R(0, 6))
    for i in range(6): basket(-2.35, -.9, 0, .27, .26) if i == 0 else prism(nm("ch"), [(.09 * C(t + i), .07 * S(t + i)) for t in (0, 1.4, 2.9, 4.5)], .05, MA, (-2.35 + R(-.12, .12), -.9 + R(-.12, .12), .2 + R(0, .08)), rx=.3, rz=i)
elif B == "foundry":
    # the pit: a bowl-topped shaft with a stair down into it; you look into it over a kerb of brick (it is built up, the game's ground stays whole)
    n = 22
    for i in range(n):
        a0, a1 = i / n * math.tau, (i + 1) / n * math.tau
        if 1.2 < (a0 + .14) % math.tau < 1.9: continue
        for k in range(3): r0, r1 = 1.22, 1.55; p = [(r0 * C(a0 + .01), r0 * S(a0 + .01)), (r1 * C(a0 + .01), r1 * S(a0 + .01)), (r1 * C(a1 - .01), r1 * S(a1 - .01)), (r0 * C(a1 - .01), r0 * S(a1 - .01))]; prism(nm("br"), p, .13, (MB, CL, MB)[(i + k) % 3], (-1.2, 0, .07 + k * .14), rx=0)
    lathe(nm("pt"), [(1.25, .40), (1.2, .05), (.0, .02)], CD, (-1.2, 0, 0), seg=26); [bx(-1.2 - .42, -1.2 + .42, 1.0 + k * .26, 1.3 + k * .26, 0, .12 + k * .12, MR) for k in range(3)]
    o = statue("man", "walk", 4, CD, (-1.2, .1, .02), 1.04, [(.98, True)], .5); [rod((-1.2 + .3 * C(a), .1 + .3 * S(a), .25), (-1.2 + .3 * C(a), .1 + .3 * S(a), 1.22), .02, WX, 6) for a in (.5, 2.4, 4.4)]; lathe(nm("fu"), [(.06, .0), (.17, .16), (.15, .16), (.05, .02)], CD, (-1.2, .1, 1.08), seg=12); [rod((-1.2 + 1.2 * C(a), 1.2 * S(a), .42), (-1.2 + .25 * C(a), .1 + .25 * S(a), .8), .03, IR, 6) for a in (.2, 2.9, 4.6)]   # clay over wax over a core, with vents
    lathe(nm("fn"), [(.62, 0), (.66, .5), (.52, 1.05), (.33, 1.5), (.30, 1.8), (.22, 1.8), (.24, 1.45), (0, 1.4)], CL, (1.55, .75, 0), seg=20); [lathe(nm("fb"), [(q[1], -.03), (q[1] + .035, 0), (q[1], .04)], CD, (1.55, .75, q[0]), seg=20) for q in ((.35, .655), (.8, .59), (1.3, .43))]; plate([(1.55 + .2 * C(t * math.pi / 8), .12 + .3 * S(t * math.pi / 8)) for t in range(9)], [], .06, FI, (0, .11, 0)); lathe(nm("fg"), [(.22, 0), (0, .02)], FI, (1.55, .75, 1.72), seg=14)
    for q in (0, 1): o = lathe(nm("be"), [(.02, 0), (.05, .1), (.22, .25), (.24, .55), (.12, .72), (0, .74)], LD, (1.05 + q * .1, -.05 - q * .32, .22), seg=12); o.rotation_euler = (0, -1.25, .35); 
    for i in range(18): a, r = R(0, 6.28), R(0, .5); lathe(nm("co"), [(.05, 0), (.06, .04), (.0, .07)], WD, (2.6 + r * C(a), .2 + r * S(a), R(0, .14)), seg=6)
    table(.35, 1.95, -1.55, -1.0, .6); T = .6; statue("man", "idle", 0, WX, (.72, -1.26, T - .92), 1, [(.90, False)], -.3)                                                                                                                             # a head in wax
    statue("man", "walk", 2, BZ, (2.55, -1.0, .02), 1, [(.52, True)], -.6)                                                                                                                                                               # and two legs already in bronze
    [plate([(x + .13 * C(t / 9 * math.tau), 0 + .1 * S(t / 9 * math.tau)) for t in range(9)], [], .05, CD, (0, y, T + .1)) for x, y in ()]; [sheet((lambda x, y, s: lambda u, v: (x + (u - .5) * s, y + (v - .5) * s, T + .01 + .07 * S(u * math.pi) * S(v * math.pi)))(x, -1.3 + (i % 2) * .15, .2), 6, 6, CD) for i, x in enumerate((1.15, 1.4))]
    sheet(lambda u, v: (1.72 + (u - .5) * .23, -1.28 + (v - .5) * .06, T + .008 + .035 * max(0, u - .7) ** 1.2 * 3), 9, 2, LE); [bx(1.63 + k * .013, 1.638 + k * .013, -1.292 + (q * .017), -1.284 + (q * .017), T + .010, T + .0125, IR) for k in range(11) for q in range(3) if (k + q) % 4]                                    # the letter, scratched in lead
elif B == "jail":
    wallrun([(-3.0, -1.6), (-3.0, 2.2), (3.0, 2.2), (3.0, -1.6)], 2.3)
    lathe(nm("pi"), [(.30, 0), (.52, .18), (.60, .42), (.50, .60), (.56, .66), (.44, .66), (.42, .5), (0, .5)], CL, (-1.95, .9, 0), seg=22); pool(.43, -1.95, .9, .56); lathe(nm("ba"), [(.30, 0), (.42, .13), (.40, .14), (.28, .04), (0, .04)], CL, (-1.05, 1.0, .0), seg=20); jar(-2.6, 1.7, 0, .8, CL)                                      # a big jar set in the floor, a basin: a place to wash
    bx(.55, 2.5, 1.72, 2.02, 1.0, 1.05, WO); [prism(nm("bk"), [(0, 0), (.24, 0), (0, -.22)], .05, WD, (x, 2.02, 1.0), rx=math.pi / 2, rz=-math.pi / 2) for x in (.75, 2.3)]
    for i in range(13): x = .66 + i * .145; lathe(nm("vi"), [(.022, 0), (.036, .012), (.038, .045), (.014, .066), (.013, .085), (.021, .092), (.012, .092)], CL if i % 3 else BG, (x, 1.86, 1.05), seg=12)     # thirteen
    table(1.2, 2.3, -.1, .5, .62); lathe(nm("mo"), [(.09, 0), (.16, .09), (.15, .10), (.08, .03), (0, .03)], MR, (1.5, .2, .62), seg=14); rod((1.5, .2, .66), (1.62, .26, .82), .022, MR); lathe(nm("cu"), [(.04, 0), (.06, .09), (.055, .09), (.035, .015), (0, .015)], BG, (1.95, .12, .62), seg=16); [rod((2.1, .3 + i * .03, .635), (2.24, .36 + i * .02, .635), .007, M("herb", (.32, .46, .22), .9), 5) for i in range(5)]
    bx(-.45, .85, 1.0, 1.62, .32, .40, WO); [rod((x, y, 0), (x, y, .34), .04, WD) for x in (-.35, .75) for y in (1.08, 1.54)]; sheet(lambda u, v: (-.45 + 1.3 * u, 1.0 + .62 * v, .415 + .02 * S(u * 9)), 8, 4, WL[0])
    [lathe(nm("ri"), [(.045, -.008), (.06, 0), (.045, .008)], IR, (.0 + k * .10, .86, .02 + (k % 2) * .012), seg=12) for k in range(7)]; lathe(nm("fe"), [(.09, -.012), (.105, 0), (.09, .012)], IR, (-.18, .84, .02), seg=16); lathe(nm("fe"), [(.09, -.012), (.105, 0), (.09, .012)], IR, (.80, .84, .02), seg=16)
elif B == "house":
    wallrun([(-3.2, -1.4), (-3.2, 2.4), (3.2, 2.4), (3.2, -1.4)], 2.2, M("limewash", (.90, .85, .74), .95))
    for x in (-2.5, -.7): rod((x, 1.75, 0), (x, 2.05, 2.05), .05, WD)
    rod((-2.65, 1.98, 1.95), (-.55, 1.98, 1.95), .05, WO, 10); rod((-2.6, 1.72, .62), (-.6, 1.72, .62), .025, WO)
    for i in range(34): x = -2.42 + i * .05; rod((x, 1.95, 1.9), (x + R(-.008, .008), 1.74 + (.10 if i % 2 else 0), .42), .005, WL[0], 4)
    sheet(lambda u, v: (-2.44 + u * 1.7, 1.945 - .13 * v, 1.88 - .72 * v), 14, 8, WL[0]); [sheet((lambda z, m: lambda u, v: (-2.445 + u * 1.71, 1.937 - .13 * ((1.88 - z + v * .05) / .72), z - v * .05))(z, m), 14, 1, m) for z, m in ((1.72, WL[1]), (1.62, WL[2]), (1.40, WL[1]), (1.33, WL[1]), (1.24, WL[2]))]
    for i in range(17): x = -2.40 + i * .1; prism(nm("lw"), [(-.03, 0), (.03, 0), (.012, .085), (-.012, .085)], .045, CL if i % 4 else CD, (x, 1.74 + (.10 if i % 2 else 0), .32), rx=math.pi / 2)                                         # the clay weights that keep the threads straight
    basket(-.35, 1.3, 0, .24, .3); [lathe(nm("wo"), [(.0, 0), (.09, .05), (.09, .1), (0, .15)], WL[i % 3], (-.35 + R(-.1, .1), 1.3 + R(-.1, .1), .16 + i * .03), seg=9) for i in range(5)]
    x, y = .75, .3; lathe(nm("po"), [(.17, 0), (.15, .05), (.11, .16), (.13, .28), (.19, .30), (.20, .33), (.19, .36), (.13, .36), (.11, .31), (0, .30)], CL, (x, y, 0), seg=20); [lathe(nm("pb"), [(r, z), (r + .006, z + .012), (r, z + .024)], BG, (x, y, 0), seg=20) for z, r in ((.03, .162), (.10, .131), (.24, .120), (.33, .20))]; sheet(lambda u, v: (x + (.19 + .02 * v) * C(math.pi * (.08 + .84 * u)), y + (.19 + .02 * v) * S(math.pi * (.08 + .84 * u)), .34 + .2 * v), 12, 3, CL)          # the little chair with a hole in it
    lathe(nm("ra"), [(.0, 0), (.035, .02), (.04, .05), (.012, .08), (.01, .16), (0, .16)], CL, (.98, .05, .02), seg=10).rotation_euler = (0, 1.3, .4)
    lathe(nm("es"), [(.26, 0), (.30, .16), (.33, .30), (.28, .30), (.24, .18), (0, .18)], CD, (2.1, 1.2, 0), seg=18); [lathe(nm("ec"), [(.04, 0), (.05, .03), (0, .05)], FI if i % 3 == 0 else WD, (2.1 + .17 * C(i * 1.1), 1.2 + .17 * S(i * 1.1), .18), seg=6) for i in range(9)]; lathe(nm("lo"), [(.10, .02), (.24, .06), (.28, .16), (.24, .17), (.0, .14)], CL, (2.1, 1.2, .28), seg=18); lathe(nm("li"), [(.26, 0), (.12, .06), (.03, .08), (.03, .12), (0, .12)], CL, (2.1, 1.2, .45), seg=18)       # brazier and stewpot
    cyl(1.9, -.55, 0, .30, .10, MR, 14); lathe(nm("qu"), [(.27, .10), (.27, .24), (.06, .24), (.04, .16), (0, .16)], MR, (1.9, -.55, 0), seg=16); rod((2.13, -.5, .22), (2.18, -.45, .42), .018, WO); basket(2.6, -.1, 0, .22, .25); jar(2.75, 1.95, 0, 1.0, CL); jar(2.2, 2.05, 0, .7, CD); stool(-1.5, 1.05, .36); jar(-2.85, .3, 0, .85, CL)
elif B == "clock":
    for z, y in ((.62, .28), (0, -.22)): lathe(nm("kl"), [(.17, 0), (.20, .22), (.205, .26), (.185, .26), (.16, .03), (0, .03)], CL, (0, y, z), seg=22); [rod((q * .20, y - .05, z + .19), (q * .25, y, z + .2), .014, CL, 6) and rod((q * .25, y, z + .2), (q * .20, y + .05, z + .19), .014, CL, 6) for q in (-1, 1)]; pool(.185, 0, y, z + .2)
    bx(-.26, .26, .05, .52, 0, .62, MR); rod((0, .10, .66), (0, .04, .655), .012, BZ, 8); rod((0, .04, .652), (0, -.10, .52), .005, WA, 6); rod((0, -.10, .52), (0, -.16, .22), .006, WA, 6); word("ΑΝΤΙΟΧ", 0, .080, .76, .058, BG); word("ΧΧ", 0, .076, .685, .05, BG)
elif B == "oath":
    bx(-1.45, 1.45, -.46, .46, 0, .38, MR); [bx(-1.46 + a, -1.46 + b, -.47, .47, .36, .40, MA) for a, b in ((.1, 1.3), (1.4, 2.8))]; [rod((x, y, .40), (x + .16, y + .05, .41), .02, M("sprig", (.36, .5, .24), .9), 5) for x, y in ((.5, .1), (.62, -.08))]
elif B == "shields":
    for i, x in enumerate((-2.2, 0, 2.2)):
        o = lathe(nm("sh"), [(.50, 0), (.485, .035), (.43, .03), (.38, .06), (.24, .115), (0, .135)], BZ, (x, 0, 1.35), seg=34); o.rotation_euler = (math.pi / 2, 0, 0); [lathe(nm("gu"), [(.018, -.006), (.026, 0), (.018, .006)], BZ, (x + .457 * C(t / 30 * math.tau), -.040, 1.35 + .457 * S(t / 30 * math.tau)), seg=6).__setattr__("rotation_euler", (math.pi / 2, 0, 0)) for t in range(30)]; rod((x, .02, 1.35), (x, .12, 1.35), .05, WD)
        if i == 1: word("ΑΘΗΝΑΙΟΙ", x, -.1275, 1.50, .070, WD); word("ΑΠΟ ΛΑΚΕΔ", x, -.1365, 1.375, .070, WD); word("ΑΙΜΟΝΙΩΝ", x, -.1345, 1.28, .070, WD); word("ΕΚ ΠΥΛΟ", x, -.1265, 1.165, .070, WD)
elif B == "tholos":
    table(-1.0, 1.0, -.35, .35, .62); T = .62
    for i, (x, h, r) in enumerate(((-.75, .30, .11), (-.44, .22, .085), (-.2, .16, .065))): lathe(nm("me"), [(r * .92, 0), (r, .02), (r * .96, h * .5), (r, h), (r * .9, h), (r * .86, .03), (0, .03)], CL, (x, 0, T), seg=20); [lathe(nm("mb"), [(r, z), (r + .006, z + .008), (r, z + .016)], CD, (x, 0, T), seg=20) for z in (h * .2, h * .9)]; word("ΔΗΜΟΣΙΟΝ" if i == 0 else "ΔΕ", x, -r * 1.01, T + h * .52, .028 if i == 0 else .04, BG)
    for i in range(4): x = .2 + i * .2; lathe(nm("cu"), [(.03, 0), (.035, .01), (.05, .05), (.055, .07), (.048, .07), (.04, .015), (0, .012)], BG, (x, -.08 + (i % 2) * .16, T), seg=16); (i == 1 and word("ΔΕ", x, -.08 + .16 - .058, T + .045, .03, BO))
    for i in range(3): bx(.25 + i * .22, .25 + i * .22 + (.13, .10, .075)[i], .22, .22 + (.13, .10, .075)[i], T, T + .03, LE)
finish(OUT, int(os.environ.get("SAMP", "24")))
