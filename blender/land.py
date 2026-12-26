"""Your own land: building blocks, techniques from the ages, workshops, trees, rocks and tools. python3.11 blender/land.py NAME  -> /tmp/pc/NAME.glb
Units are game units (a person is 1.45). Walls are 2 wide, 2.4 high, .3 thick, centred on whole numbers, so corners close by themselves. Front = -Y.
Materials bm_a (body), bm_t (trim), bm_r (roof) are swapped in the game for whatever the player has brought home; the others keep their colour."""
import sys, random, os
os.environ["NYLIB"] = "1"; ARG = sys.argv[1]; sys.argv[1] = "lib"
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "nyc.py")).read().split('if N == "arch": arch()')[0])
from mathutils import Matrix
N = ARG; random.seed(N); PI = math.pi
A = M("bm_a", (.86, .8, .7)); T = M("bm_t", (.95, .91, .82)); RF = M("bm_r", (.72, .36, .22)); WD = M("wood", (.55, .36, .2)); DW = P("pdark", (.3, .19, .11), .7); IR = P("piron", (.1, .1, .11), .5, .5); BZ = P("pbronze", (.72, .46, .18), .35, .7); GD = P("pgold", (.93, .68, .22), .3, .7); CL = P("pclay", (.73, .36, .2), .75); WT = P("pwhite", (.95, .93, .88)); RD = P("pred", (.78, .16, .12)); BL = P("pblue", (.16, .36, .62)); YE = P("pyel", (.95, .74, .26)); GN = P("pgreen", (.2, .45, .24)); LIT = P("plit", (1, .8, .42), .3); WAT = P("pwater", (.2, .55, .68), .1); LF_ = P("pleaf", (.27, .5, .16), .8); LF2 = P("pleaf2", (.38, .6, .2), .8); PK = P("ppink", (.93, .42, .6)); EA = P("pearth", (.36, .23, .14), .95)
def ry(o, a, loc): o.rotation_euler = (PI / 2, 0, a); o.location = loc; return o
def leaf(o_c, r, n, m, sz=.16, sq=1.0, inner=.55):
    """a crown of real leaves; the shading follows the round of the crown, so it lights softly"""
    V = []; F = []; NN = []
    for _ in range(n):
        a = random.uniform(0, math.tau); u = random.uniform(-1, 1); k = r * (inner + (1 - inner) * random.random() ** .5); s = math.sqrt(1 - u * u); d = Vector((s * math.cos(a), s * math.sin(a), u)); c = Vector(o_c) + Vector((d.x * k, d.y * k, d.z * k * sq))
        t = d.cross(Vector((random.random() - .5, random.random() - .5, random.random() - .5))).normalized(); b = (d * .5 + t.cross(d) + Vector((0, 0, -.35))).normalized(); q = sz * random.uniform(.7, 1.25); i = len(V)
        V += [c - b * q, c + t * q * .42, c + b * q, c - t * q * .42]; F.append((i, i + 1, i + 2, i + 3)); NN += [(d + Vector((0, 0, .35))).normalized()] * 4
    me = bpy.data.meshes.new(nm("lf")); me.from_pydata(V, [], F); me.materials.append(m); me.polygons.foreach_set("use_smooth", [True] * len(F)); ob = link(bpy.data.objects.new(nm("lf"), me)); LEAF.append((ob, NN)); return ob
LEAF = []
def dot(x, y, z, r, m, *_): return lathe(nm('do'), [(.001, -r), (r, 0), (.001, r)], m, (x, y, z), 5)
def frame_wall(holes, h=2.4, w=2.0, trim=True):
    wall(-w / 2, w / 2, 0, h, .3, A, holes, (0, 0, 0), trim=T, tw=.12)
    bx(-w / 2 - .004, w / 2 + .004, -.18, .18, 0, .16, T) if not any(q[1] < .1 for q in holes) else [bx(a, b, -.18, .18, 0, .16, T) for a, b in ((-w / 2, holes[0][0] - holes[0][2] / 2), (holes[0][0] + holes[0][2] / 2, w / 2))]
    bx(-w / 2 - .004, w / 2 + .004, -.19, .19, h - .16, h + .012, T)
def cup(x, y, z, m=WT): cyl(x, y, z, z + .09, .035, .045, m, 10)
def book(x, y, z, w, h, m, d=.2): bx(x, x + w, y, y + d, z, z + h, m)
def books(x0, x1, y, z, h=.26, d=.2):
    C = [RD, BL, GN, YE, DW, CL, WT]; x = x0
    while x < x1 - .05:
        w = random.uniform(.035, .075)
        if random.random() < .08: x += .1; continue
        book(x, y, z, min(w, x1 - x), h * random.uniform(.72, 1), random.choice(C), d * random.uniform(.8, 1)); x += w + .004
def legs(xs, ys, h, r=.035, m=WD): [cyl(x, y, 0, h, r * .8, r, m, 8) for x in xs for y in ys]
def column(h=2.4):
    bx(-.36, .36, -.36, .36, 0, .1, T, .02); lathe(nm("b"), [(.001, 0), (.33, 0), (.35, .05), (.3, .09), (.28, .12), (.3, .16), (.27, .2)], T, (0, 0, .1), 26); fluted_shaft(nm("s"), h - .62, .24, .2, 18, A, (0, 0, .28), 54, 6, .022, .01)
    lathe(nm("c"), [(.2, 0), (.22, .03), (.2, .06), (.22, .1), (.33, .2), (.33, .22), (.001, .22)], T, (0, 0, h - .36), 26); bx(-.36, .36, -.36, .36, h - .15, h, T, .015)
def tiles(w, d, zr, ze, hw, over=.22):
    """a pantiled gable, ridge along X: rows of half-round tiles down each slope"""
    L = math.hypot(hw + over, (zr - ze) * (hw + over) / hw); a = math.atan2(zr - ze, hw)
    for q in (-1, 1):
        o = bx(-w / 2, w / 2, -L / 2, L / 2, -.05, .03, RF); cz = zr - (zr - ze) * (hw + over) / hw / 2; o.rotation_euler = (-q * a, 0, 0); o.location = (0, q * (hw + over) / 2, cz)
        n = round(w / .25); rows = 5
        for i in range(n):
            for r in range(rows):
                P_ = [(.085 * math.cos(PI * k / 5), .085 * math.sin(PI * k / 5) * .9) for k in range(6)]; lt = L / rows; o = prism(nm("t"), P_, lt * 1.08, RF, (0, 0, 0)); u = -L / 2 + lt * (r + .5); x = -w / 2 + w / n * (i + .5)
                o.rotation_euler = (PI / 2 - q * a - .05 * q, 0, 0); c = Vector((0, 0, .03 + (.012 if r % 2 else 0))); dy, dz = q * (hw + over) * (r + .5) / rows, zr - (zr - ze) * (hw + over) / hw * (r + .5) / rows; o.location = (x, dy, dz + .03)
    o = cyl(0, 0, 0, w + .02, .09, .09, RF, 12); o.rotation_euler = (0, PI / 2, 0); o.location = (-w / 2 - .01, 0, zr + .03)
def rock(seed, r, sq, m, n=2, top=None, at=(0, 0, 0)):
    """a boulder with flat, cut faces: a ball with planes sliced off it"""
    rn = random.Random(seed); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=r)
    for _ in range(9):
        d = Vector((rn.uniform(-1, 1), rn.uniform(-1, 1), rn.uniform(-.3, 1))).normalized(); k = r * rn.uniform(.62, .86)
        for v in bm.verts:
            q = v.co.dot(d) - k
            if q > 0: v.co -= d * q
    for v in bm.verts: v.co.z = max(-.12, v.co.z * sq + r * sq * .55)
    o = mesh_from_bm(nm("rk"), bm, m, at); return o
def seam(seed, r, sq, m, k=9):
    rn = random.Random(seed + 9)
    for _ in range(k):
        a = rn.uniform(0, math.tau); u = rn.uniform(.15, .95); s = math.sqrt(1 - u * u); R = r * .8
        o = rock(rn.random() * 99, rn.uniform(.08, .17), 1, m, 1, at=(R * s * math.cos(a), R * s * math.sin(a), R * u * sq + r * sq * .5)); 
def shaft(p0, p1, r0, r1, m, n=7):
    a, b = Vector(p0), Vector(p1); o = lathe(nm("sh"), [(r0, 0), (r1, (b - a).length)], m, (0, 0, 0), n); o.rotation_mode = "QUATERNION"; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(b - a); o.location = a; return o
BK = M("bark", (.42, .29, .18)); BW = P("pbirch", (.86, .84, .78), .8); LP = P("pleafp", (.13, .33, .2), .85); LB = P("pleafb", (.52, .66, .2), .8); SOIL = P("pearth2", (.42, .28, .17), .95); RK = P("prock", (.52, .52, .5), .95); RK2 = P("prock2", (.62, .6, .55), .95); LIME = P("plime", (.9, .87, .76), .95); MAR = P("pmarb", (.95, .94, .92), .5); COAL = P("pcoal", (.07, .07, .08), .4); FE = P("pironore", (.62, .28, .14), .6, .3); CU = P("pcopore", (.16, .56, .46), .5, .3); STL = P("psteel", (.6, .64, .68), .35, .8); AMB = P("pfire", (1, .45, .1), .5)
def ring_arch(cx, z0, r, t, d, a0, a1, n, m1, m2, sq=1.0, y0=0):
    """wedge-shaped stones round an arch, every other one in the second material"""
    for i in range(n):
        a = a0 + (a1 - a0) * i / n + .008; b = a0 + (a1 - a0) * (i + 1) / n - .008
        prism(nm("v"), [(cx + math.cos(q) * R, z0 + math.sin(q) * R * sq) for q, R in ((a, r), (b, r), (b, r + t), (a, r + t))], d, m1 if i % 2 else m2, (0, y0, 0))
def hewn(x0, x1, y0, y1, z0, z1, m, b=.06, k=.018, seed=1):
    """a block somebody has cut by hand: round edges, faces that are not quite flat"""
    rn = random.Random(seed); o = bx(x0, x1, y0, y1, z0, z1, m, 0); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=2, use_grid_fill=True); c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]; h = [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2]; L = [c[i] - o.location[i] for i in range(3)]
    for v in bm.verts:
        q = [v.co[i] - L[i] for i in range(3)]; e = [abs(q[i]) > h[i] - .001 for i in range(3)]; n = sum(e)
        for i in range(3):
            if e[i]: q[i] -= math.copysign((0, 0, .4, .62)[n] * b + (rn.uniform(-k, k) if n == 1 else 0), q[i])
            else: q[i] *= 1.75
        for i in range(3): v.co[i] = q[i] + L[i]
    bm.to_mesh(o.data); bm.free(); return o
if N == "block": hewn(-.5, .5, -.5, .5, 0, 1, A, .09)
elif N == "slab": hewn(-.5, .5, -.5, .5, 0, .5, A, .08)
elif N == "logs":
    for i in range(4):
        z = .125 + i * .25
        if i % 2: o = cyl(0, 0, 0, 1, .135, .135, BK, 10); o.rotation_euler = (0, PI / 2, 0); o.location = (-.5, 0, z); [setattr(q, "location", (-.5, y, z)) for y, q in ((-.36, o),)]; o = cyl(0, 0, 0, 1, .135, .135, BK, 10); o.rotation_euler = (0, PI / 2, 0); o.location = (-.5, .36, z)
        else: o = cyl(0, 0, 0, 1, .135, .135, BK, 10); o.rotation_euler = (0, PI / 2, 0); o.location = (-.5, -.36, z); o = cyl(0, 0, 0, 1, .135, .135, BK, 10); o.rotation_euler = (0, PI / 2, 0); o.location = (-.5, .36, z)
        for y in (-.36, .36):
            for x in (-.5, .492): o = cyl(0, 0, 0, .008, .115, .115, P("ppine", (.82, .62, .38)), 10); o.rotation_euler = (0, PI / 2, 0); o.location = (x, y, z)
            for x in (-.504, .498): o = cyl(0, 0, 0, .006, .06, .06, P("ppine2", (.7, .48, .28)), 9); o.rotation_euler = (0, PI / 2, 0); o.location = (x, y, z)
    bx(-.46, .46, -.3, .3, .02, .98, DW)
elif N == "turf":
    hewn(-.5, .5, -.5, .5, 0, .9, SOIL, .08, .03, 3); hewn(-.52, .52, -.52, .52, .8, 1.0, P("pturf", (.2, .42, .1), .95), .1, .02, 5); random.seed(4)
    for q in range(26): a = random.uniform(0, 6.28); e = random.choice((0, 1)); s = random.choice((-1, 1)); t = random.uniform(-.48, .48); x, y = (s * .5, t) if e else (t, s * .5); shaft((x, y, .84), (x * 1.06, y * 1.06, .84 - random.uniform(.08, .2)), .03, .006, P("pturf", (.2, .42, .1), .95), 4)
elif N == "cobble":
    rn = random.Random(6); bx(-.44, .44, -.44, .44, .03, .97, P("pmort", (.45, .42, .37), .95))
    for r in range(4):
        z = r * .25
        for f in range(4):
            x = -.5
            while x < .46:
                w = min(rn.uniform(.22, .42), .5 - x); w = .5 - x if .5 - x - w < .14 else w; X = (x + .01, x + w - .01); Y = (-.5 + rn.uniform(0, .02), -.36); q = [(X, Y), ((-Y[1], -Y[0]), X), ((-X[1], -X[0]), (-Y[1], -Y[0])), (Y, (-X[1], -X[0]))][f]; hewn(q[0][0], q[0][1], q[1][0], q[1][1], z + .01, z + .24, A if rn.random() < .65 else T, .05, .008, rn.random()); x += w
    hewn(-.46, .46, -.46, .46, .9, 1.0, A, .06, .012, 9)
elif N == "torch":
    rod((0, 0, 0), (0, 0, .72), .035, BK, 7); lathe(nm("tb"), [(.03, 0), (.075, .05), (.08, .14), (.05, .17)], IR, (0, 0, .68), 9); ball(0, 0, .84, .055, COAL, 8)
elif N == "ramp":
    prism(nm("w"), [(-.5, 0), (.5, 0), (.5, 1)], 1, A, (0, 0, 0), rz=PI / 2)
elif N == "beam":
    bx(-1, 1, -.14, .14, 0, .28, WD, .02)
elif N == "post":
    bx(-.14, .14, -.14, .14, 0, 2.4, WD, .02); bx(-.2, .2, -.2, .2, 0, .14, T, .02)
elif N == "deck":
    [bx(-1 + i * .25 + .008, -.75 + i * .25 - .008, -1, 1, .1, .2, WD, .008) for i in range(8)]; [bx(-1, 1, y - .07, y + .07, 0, .1, DW) for y in (-.8, 0, .8)]
elif N == "stairs":        # up one whole storey: 2 wide, 4 long, 2.6 high
    for i in range(13): bx(-.9, .9, -2 + i * 4 / 13, -2 + (i + 1.15) * 4 / 13, i * .2 + .1, i * .2 + .2, WD, .008); bx(-.86, .86, -2 + (i + 1) * 4 / 13 - .04, -2 + (i + 1) * 4 / 13, i * .2 + .2 - .12, i * .2 + .32, A)
    for q in (-1, 1):
        prism(nm("st"), [(-2, 0), (-1.55, 0), (2, 2.3), (2, 2.6), (-2, .1)], .1, T, (q * .93, 0, 0), rz=PI / 2)
        [rod((q * .93, -1.8 + i * 1.2, .2 + i * .78), (q * .93, -1.8 + i * 1.2, 1.1 + i * .78), .03, DW, 6) for i in range(4)]; rod((q * .93, -1.9, 1.04), (q * .93, 1.95, 3.52), .04, WD, 8)
elif N == "rail":
    [lathe(nm("ba"), [(.05, 0), (.05, .08), (.03, .14), (.07, .34), (.03, .56), (.05, .62), (.05, .7)], A, (-.85 + i * .34, 0, .08), 10) for i in range(6)]; bx(-1, 1, -.1, .1, 0, .08, T, .01); bx(-1, 1, -.12, .12, .78, .9, T, .015)
elif N == "drystone":
    rn = random.Random(4); z = 0
    for r in range(4):
        x = -1; h = .25
        while x < .98:
            w = min(rn.uniform(.24, .5), 1 - x); w = 1 - x if 1 - x - w < .16 else w; [bx(x + .008, x + w - .008, y0 + rn.uniform(-.02, .02), y0 + .19 - r * .012, z + .006, z + h - .006, A if rn.random() < .6 else T, .035) for y0 in (-.21 + r * .012, .02)]; x += w
        z += h
    [bx(-1 + i * .2 + .006, -.8 + i * .2 - .006, -.2, .2, 1.0, 1.17 + rn.uniform(-.03, .03), A, .03) for i in range(10)]
elif N == "bigarch":       # the Roman arch: 4 wide, a road goes through
    r = 1.45; prism(nm("sp"), [(-2, 0), (-r, 0), (-r, 1.5)] + [(-r * math.cos(k / 14 * PI), 1.5 + r * math.sin(k / 14 * PI)) for k in range(1, 14)] + [(r, 1.5), (r, 0), (2, 0), (2, 3.5), (-2, 3.5)], .7, A, (0, 0, 0)); ring_arch(0, 1.5, r, .3, .8, 0, PI, 13, T, T); [bx(q * 1.75 - .33, q * 1.75 + .33, -.42, .42, 1.36, 1.5, T, .015) for q in (-1, 1)]; [bx(q * 1.74 - .3, q * 1.74 + .3, -.4, .4, 0, .2, T, .015) for q in (-1, 1)]; bx(-2.08, 2.08, -.46, .46, 3.5, 3.72, T, .02); bx(-2.0, 2.0, -.4, .4, 3.3, 3.38, T)
elif N == "horseshoe":     # Cordoba: more than half a circle, red and cream
    r = .74; z = 1.36; a = .42; P_ = [(-1, 0), (-.62, 0), (-.62, z - r * math.sin(a))] + [(-r * math.cos(-a + k / 18 * (PI + 2 * a)), z + r * math.sin(-a + k / 18 * (PI + 2 * a))) for k in range(19)] + [(.62, z - r * math.sin(a)), (.62, 0), (1, 0), (1, 2.4), (-1, 2.4)]
    prism(nm("hs"), P_, .3, A, (0, 0, 0)); ring_arch(0, z, r, .22, .36, -a, PI + a, 15, RD, WT); [cyl(q * .74, 0, .14, z - r * math.sin(a) - .16, .09, .08, T, 14) for q in (-1, 1)]; [lathe(nm("cp"), [(.08, 0), (.17, .16), (.17, .2)], T, (q * .74, 0, z - r * math.sin(a) - .2), 12) for q in (-1, 1)]; bx(-1.004, 1.004, -.19, .19, 2.26, 2.412, T)
elif N == "vault":         # barrel vault, 2 along, spans 4
    n = 16; P_ = [(-2.0 * math.cos(k / n * PI), 1.7 * math.sin(k / n * PI)) for k in range(n + 1)] + [(1.78 * math.cos(k / n * PI), 1.48 * math.sin(k / n * PI)) for k in range(n + 1)]; prism(nm("va"), P_, 2, A, (0, 0, 0), rz=PI / 2); P_ = [(-2.0 * math.cos(k / n * PI) * 1.02, 1.7 * math.sin(k / n * PI) * 1.03) for k in range(n + 1)] + [(1.7 * math.cos(k / n * PI), 1.4 * math.sin(k / n * PI)) for k in range(n + 1)]; prism(nm("vr"), P_, .26, T, (0, 0, 0), rz=PI / 2)
elif N == "stepgable":     # Konigsberg: a gable that goes up in steps
    for i in range(5): bx(-.15, .15, -2.05 + i * .41, 2.05 - i * .41, i * .36, (i + 1) * .36, A); [bx(-.19, .19, q * (2.05 - i * .41) - .22 * (q > 0) - .02, q * (2.05 - i * .41) + .22 * (q < 0) + .02, (i + 1) * .36, (i + 1) * .36 + .06, T, .008) for q in (-1, 1)]
    [bx(-.17, .17, y - .12, y + .12, .3, .3 + h, P("pglass", (.16, .24, .3), .15)) for y, h in ((-.8, .55), (0, .95), (.8, .55))]; bx(-.19, .19, -.45, .45, 1.8, 1.87, T); ball(0, 0, 1.98, .1, T, 10)
elif N == "bridge":        # 2 wide, 6 long
    n = 12; f = lambda y: .72 * (1 - (y / 3) ** 2)
    top = [(-3 + k * .5, f(-3 + k * .5) + .12) for k in range(13)]; bot = [(2.1 * math.cos(k / 12 * PI), -1.1 + 1.55 * math.sin(k / 12 * PI)) for k in range(13)]; prism(nm("br"), top + [(3, -1.2), (2.1, -1.2)] + bot[1:-1] + [(-2.1, -1.2), (-3, -1.2)], 2, A, (0, 0, 0), rz=PI / 2)
    for q in (-1, 1):
        for k in range(12):
            y = -3 + k * .5; prism(nm("pa"), [(y, f(y) + .1), (y + .5, f(y + .5) + .1), (y + .5, f(y + .5) + .72), (y, f(y) + .72)], .16, A if k % 2 else T, (q * .94, 0, 0), rz=PI / 2)
elif N == "buttress":
    prism(nm("bu"), [(-.15, 0), (1.2, 0), (1.2, .5), (.7, .9), (.7, 1.5), (.3, 1.9), (.3, 2.2), (-.15, 2.4)], .5, A, (0, 0, 0), rz=-PI / 2); prism(nm("b2"), [(.66, .94), (1.26, .46), (1.26, .54), (.66, 1.02)], .56, T, (0, 0, 0), rz=-PI / 2); prism(nm("b3"), [(.26, 1.94), (.76, 1.46), (.76, 1.54), (.26, 2.02)], .56, T, (0, 0, 0), rz=-PI / 2)
elif N == "steelframe":
    [bx(x - .08, x + .08, -.02, .02, 0, 2.4, STL) for x in (-.92, .92)]; [bx(x + q * .07 - .015, x + q * .07 + .015, -.1, .1, 0, 2.4, STL) for x in (-.92, .92) for q in (-1, 1)]; [bx(-1, 1, -.1, .1, z, z + .1, STL) for z in (0, 2.3)]; [rod((-.85, 0, .1 if q > 0 else 2.3), (.85, 0, 2.3 if q > 0 else .1), .025, STL, 6) for q in (-1, 1)]; cyl(0, 0, 0, .04, .12, .12, STL, 12).__setattr__("rotation_euler", (PI / 2, 0, 0)); bpy.data.objects[-1]
elif N == "bracket":       # Daliang: the wooden arms that carry a roof
    bx(-.14, .14, -.14, .14, 0, 2.0, RD, .02); [(bx(-w, w, -.09, .09, z, z + .14, WD, .02), bx(-.09, .09, -w, w, z, z + .14, WD, .02)) for w, z in ((.34, 2.0), (.56, 2.18))]; [bx(x - .09, x + .09, y - .09, y + .09, 2.14, 2.18, GN) for x, y in ((-.28, 0), (.28, 0), (0, -.28), (0, .28))]; bx(-.62, .62, -.62, .62, 2.32, 2.4, T, .01); bx(-.22, .22, -.22, .22, 0, .12, T, .02)
elif N == "wheel":         # a water wheel, turns
    for q in (-1, 1): o = lathe(nm("rm"), [(1.12, -.03), (1.28, -.03), (1.28, .03), (1.12, .03), (1.12, -.03)], WD, (q * .3, 0, 0), 24); o.rotation_euler = (0, PI / 2, 0); [rod((q * .3, 0, 0), (q * .3, 1.2 * math.cos(k * PI / 4), 1.2 * math.sin(k * PI / 4)), .035, WD, 6) for k in range(8)]
    for k in range(16): a = k * PI / 8; o = bx(-.33, .33, -.02, .02, -.17, .17, DW); o.rotation_euler = (a + PI / 2 + .3, 0, 0); o.location = (0, 1.22 * math.cos(a), 1.22 * math.sin(a))
    o = cyl(0, 0, -.6, .6, .07, .07, IR, 10); o.rotation_euler = (0, PI / 2, 0); o.location = (-.6, 0, 0)
elif N == "wheel_f":
    [(rod((q * .55, -.5, -.3), (q * .55, 0, 1.3), .07, WD, 8), rod((q * .55, .5, -.3), (q * .55, 0, 1.3), .07, WD, 8), bx(q * .55 - .1, q * .55 + .1, -.14, .14, 1.16, 1.36, DW, .02)) for q in (-1, 1)]
elif N == "bench_w":       # the workbench
    bx(-.95, .95, -.38, .38, .74, .86, WD, .02); [bx(x - .06, x + .06, y - .06, y + .06, 0, .74, DW) for x in (-.8, .8) for y in (-.26, .26)]; bx(-.8, .8, -.26, .26, .2, .26, WD); bx(.5, .78, -.5, -.38, .6, .86, IR, .02); rod((.64, -.66, .72), (.64, -.4, .72), .02, STL, 8); rod((.52, -.62, .72), (.76, -.62, .72), .012, WD, 6)
    bx(-.7, -.2, -.1, .02, .86, .9, WD); bx(-.72, -.3, .1, .22, .86, .96, P("ppine", (.82, .62, .38)), .01); o = bx(-.05, .3, .1, .13, .86, .98, STL); rod((.05, -.2, .88), (.4, -.12, .88), .018, WD, 8); bx(.38, .46, -.2, -.02, .86, .94, IR, .01); [bx(-.9 + k * .14, -.8 + k * .14, .1, .3, .26, .34, WD) for k in range(6)]
elif N == "kiln":          # a beehive kiln with a fire in it
    lathe(nm("kl"), [(.85, 0), (.88, .3), (.82, .75), (.62, 1.15), (.34, 1.42), (.24, 1.5), (.24, 1.85), (.16, 1.85), (.16, 1.5)], A, (0, 0, 0), 26); [lathe(nm("kb"), [(r, 0), (r + .04, .02), (r + .04, .07), (r, .09)], T, (0, 0, z), 26) for r, z in ((.87, .28), (.72, .92), (.24, 1.76))]
    prism(nm("mo"), arch_pts(0, 0, .62, .62), .2, DW, (0, -.8, .02)); prism(nm("fi"), arch_pts(0, 0, .46, .46), .03, AMB, (0, -.915, .04)); ring_arch(0, .33, .31, .1, .24, 0, PI, 7, T, T, 1, -.8); [rod((-.2 + k * .13, -.95, .06), (-.1 + k * .1, -.78, .14), .03, BK, 6) for k in range(4)]; [bx(.75 + .02 * k, 1.05, -.5 + .16 * k, -.36 + .16 * k, 0, .1, CL, .01) for k in range(3)]
elif N == "forge":
    bx(-.8, .8, -.5, .5, 0, .8, A, .04); bx(-.7, .3, -.4, .4, .8, .84, COAL); bx(-.55, .15, -.25, .25, .83, .87, AMB, .02); bx(-.8, .3, .3, .5, .8, 1.5, A, .03); prism(nm("hd"), [(-.8, 1.5), (.3, 1.5), (-.05, 2.0), (-.45, 2.0)], .5, IR, (0, .26, 0)); bx(-.42, -.08, .1, .42, 2.0, 2.9, A, .02)
    cyl(.95, -.75, 0, .45, .2, .18, BK, 12); bx(.72, 1.2, -.86, -.64, .5, .64, IR, .02); bx(.84, 1.06, -.82, -.68, .44, .52, IR); prism4(1.3, -.75, .55, .08, .1, IR)
elif N == "sign":          # the sign that makes what you built into a place
    bx(-.05, .05, -.05, .05, 0, 1.5, WD, .01); bx(-.62, .62, -.07, -.03, .92, 1.36, WD, .015); bx(-.56, .56, -.085, -.065, .97, 1.31, T); prism(nm("rf"), [(-.74, 1.42), (0, 1.66), (.74, 1.42), (.74, 1.48), (0, 1.73), (-.74, 1.48)], .3, RF, (0, 0, 0)); [ball(x, -.09, 1.33, .025, GD, 8) for x in (-.5, .5)]
elif N == "well":
    lathe(nm("we"), [(.5, 0), (.72, 0), (.72, .7), (.78, .72), (.78, .82), (.5, .82), (.5, 0)], A, (0, 0, 0), 20); cyl(0, 0, .3, .32, .5, .5, WAT, 20); [bx(q * .66 - .06, q * .66 + .06, -.06, .06, .8, 1.9, WD) for q in (-1, 1)]; o = cyl(0, 0, 0, 1.3, .06, .06, WD, 10); o.rotation_euler = (0, PI / 2, 0); o.location = (-.65, 0, 1.6); prism(nm("wr"), [(-.8, 1.85), (0, 2.4), (.8, 1.85), (.8, 1.93), (0, 2.5), (-.8, 1.93)], 1.9, RF, (0, 0, 0), rz=PI / 2); rod((.1, 0, 1.6), (.1, 0, 1.1), .012, YE, 5); cyl(.1, 0, .86, 1.1, .1, .13, WD, 12)
elif N in ("oak", "oak2"):
    s = 1 if N == "oak" else .82; random.seed(N); shaft((0, 0, -.1), (0, .03, 1.5 * s), .27 * s, .17 * s, BK, 9); [shaft((0, 0, .1), (math.cos(a) * .42, math.sin(a) * .42, -.05), .13, .05, BK, 5) for a in (.4, 2.3, 4.4)]
    [shaft((0, .02, 1.25 * s), (x, y, z), .09, .04, BK, 5) for x, y, z in ((.6, .1, 2.1 * s), (-.5, .35, 2.2 * s), (-.1, -.55, 2.1 * s))]
    for x, y, z, r in ((0, 0, 2.7, .92), (.72, .15, 2.25, .66), (-.62, .42, 2.35, .7), (-.2, -.72, 2.2, .64)): (leaf((x * s, y * s, z * s), r * s, 95, LF_ if r < .9 else LF2, .25, .82, .84), rock(r * 7, r * s * .8, .82, LF_, 2, at=(x * s, y * s, z * s - r * s * .45)))
elif N == "pine":
    random.seed(5); shaft((0, 0, -.1), (0, 0, 3.4), .2, .04, BK, 7)
    for i in range(6):
        z = .75 + i * .5; r = 1.12 - i * .17; n = 13; bm = bmesh.new(); t = bm.verts.new((0, 0, z + .82)); R = []
        for k in range(n * 2): a = k / (n * 2) * math.tau + i; q = r * (1 if k % 2 else .7) * random.uniform(.92, 1.06); R.append(bm.verts.new((q * math.cos(a), q * math.sin(a), z - (.12 if k % 2 else 0))))
        [bm.faces.new((t, R[k], R[(k + 1) % len(R)])) for k in range(len(R))]; c = bm.verts.new((0, 0, z + .1)); [bm.faces.new((c, R[(k + 1) % len(R)], R[k])) for k in range(len(R))]; mesh_from_bm(nm("pn"), bm, LP, (0, 0, 0))
elif N == "birch":
    random.seed(8); shaft((0, 0, -.1), (.08, 0, 2.6), .12, .05, BW, 8); [bx(-.1, .1, -.1, -.02, z, z + .05, COAL).__setattr__("location", (.02, 0, 0)) for z in (.4, .8, 1.05, 1.5)]
    for x, y, z, r in ((.05, 0, 2.95, .55), (.3, .1, 2.35, .46), (-.28, .05, 2.45, .46), (.02, -.25, 1.95, .38)): (leaf((x, y, z), r, 70, LB, .19, 1.15, .75), rock(r * 5, r * .74, 1.1, LB, 1, at=(x, y, z - r * .6)))
elif N == "sapling":
    shaft((0, 0, 0), (0, 0, .5), .025, .015, BK, 5); leaf((0, 0, .6), .2, 22, LF2, .14, .9, .4)
elif N == "stump":
    lathe(nm("su"), [(.33, 0), (.27, .1), (.25, .34)], BK, (0, 0, 0), 10); cyl(0, 0, .33, .35, .25, .24, P("ppine", (.82, .62, .38)), 10); cyl(0, 0, .35, .355, .13, .13, P("ppine2", (.7, .48, .28)), 10)
elif N == "log":
    o = cyl(0, 0, 0, 1.0, .15, .15, BK, 9); o.rotation_euler = (0, PI / 2, 0); o.location = (-.5, 0, .15); o = cyl(0, 0, 0, 1.01, .125, .125, P("ppine", (.82, .62, .38)), 9); o.rotation_euler = (0, PI / 2, 0); o.location = (-.505, 0, .15)
elif N == "rk1": rock(3, .75, .8, RK); rock(4, .32, .8, RK2, 1, at=(.72, .3, 0))
elif N == "rk2": rock(7, .6, 1.15, RK2); rock(8, .42, .7, RK, 1, at=(-.6, -.2, 0))
elif N == "rkiron": rock(11, .72, .85, RK); seam(11, .72, .85, FE)
elif N == "rkcopper": rock(12, .72, .85, RK2); seam(12, .72, .85, CU)
elif N == "rkcoal": rock(13, .7, .8, RK); seam(13, .7, .8, COAL, 12)
elif N == "rklime": rock(15, .74, .9, LIME); rock(16, .36, .9, LIME, 1, at=(.66, -.3, 0))
elif N == "rkmarble": rock(17, .78, .95, MAR); [rod((-.3 + k * .3, -.5, .3 + k * .2), (-.1 + k * .3, -.62, .75), .012, RK2, 4) for k in range(3)]
elif N == "reed":
    random.seed(2)
    for k in range(16): a = random.uniform(0, 6.28); r = random.uniform(0, .38); x, y = r * math.cos(a), r * math.sin(a); h = random.uniform(.8, 1.45); shaft((x, y, 0), (x + random.uniform(-.12, .12), y + random.uniform(-.12, .12), h), .018, .008, GN if k % 3 else LB, 4); (k % 3 == 0) and shaft((x, y, h * .8), (x, y, h * .8 + .2), .035, .03, BK, 6)
elif N in ("wheat1", "wheat2"):
    rn = random.Random(3); ripe = N == "wheat2"; W_ = P("pwheat", (.93, .70, .25), .8) if ripe else P("pshoot", (.40, .66, .20), .8)
    for i in range(5):
        for k in range(5):
            x, y = -.4 + i * .2 + rn.uniform(-.04, .04), -.4 + k * .2 + rn.uniform(-.04, .04); h = rn.uniform(.62, .82) if ripe else rn.uniform(.16, .28); dx, dy = rn.uniform(-.08, .08), rn.uniform(-.08, .08)
            shaft((x, y, 0), (x + dx, y + dy, h), .012, .007, W_, 4)
            if ripe: o = lathe(nm("ea"), [(.001, 0), (.034, .05), (.03, .13), (.001, .2)], P("pear", (.86, .56, .16), .8), (x + dx, y + dy, h - .03), 5); o.rotation_euler = (rn.uniform(-.3, .3), rn.uniform(-.3, .3), 0)
elif N == "sheep_b":
    WO = P("pwool", (.95, .92, .85), .95); FA = P("pface", (.24, .19, .17), .8); rn = random.Random(5)
    rock(5, .33, .86, WO, 2, at=(0, .02, .26)); [rock(20 + i, rn.uniform(.13, .19), .95, WO, 2, at=(rn.uniform(-.17, .17), rn.uniform(-.24, .26), rn.uniform(.36, .54))) for i in range(11)]
    lathe(nm("hd"), [(.001, -.16), (.07, -.14), (.1, -.03), (.105, .06), (.07, .13), (.001, .15)], FA, (0, 0, 0), 12).rotation_euler = (1.25, 0, 0); bpy.data.objects[-1]; [setattr(o, "location", (0, -.42, .62)) for o in bpy.data.objects if o.name.startswith("hd")]; rock(44, .11, .8, WO, 2, at=(0, -.36, .66))
    [shaft((q * .08, -.38, .68), (q * .2, -.36, .64), .035, .015, FA, 6) for q in (-1, 1)]; [ball(q * .062, -.51, .655, .02, WT, 8) for q in (-1, 1)]; [ball(q * .068, -.525, .655, .012, COAL, 6) for q in (-1, 1)]; ball(0, .33, .5, .06, WO, 8)
elif N == "goat_b":
    WO = P("pgoat", (.72, .52, .36), .9); WH = P("pgoat2", (.93, .88, .8), .9); FA = COAL
    lathe(nm("bo"), [(.001, -.34), (.13, -.31), (.17, -.12), (.18, .1), (.14, .3), (.001, .34)], WO, (0, 0, 0), 14).rotation_euler = (PI / 2, 0, 0); [setattr(o, "location", (0, 0, .5)) for o in bpy.data.objects if o.name.startswith("bo")]; shaft((0, -.26, .54), (0, -.4, .78), .1, .075, WO, 9)
    lathe(nm("hd"), [(.001, -.14), (.045, -.13), (.075, -.02), (.08, .05), (.001, .1)], WH, (0, 0, 0), 10).rotation_euler = (1.15, 0, 0); [setattr(o, "location", (0, -.46, .82)) for o in bpy.data.objects if o.name.startswith("hd")]
    for q in (-1, 1): shaft((q * .035, -.42, .89), (q * .07, -.33, 1.03), .022, .014, P("phorn", (.4, .34, .27)), 6); shaft((q * .07, -.33, 1.03), (q * .1, -.24, 1.05), .014, .004, P("phorn", (.4, .34, .27)), 6); shaft((q * .06, -.41, .86), (q * .17, -.39, .83), .03, .012, WO, 5); ball(q * .062, -.5, .85, .014, FA, 6)
    shaft((0, -.55, .74), (0, -.54, .62), .02, .004, WH, 5); shaft((0, .32, .56), (0, .4, .64), .035, .012, WH, 5)
elif N == "hen_b":
    WO = P("phen", (.86, .46, .2), .9); lathe(nm("bo"), [(.001, -.17), (.09, -.13), (.12, 0), (.1, .1), (.001, .17)], WO, (0, 0, 0), 12).rotation_euler = (PI / 2 + .25, 0, 0); [setattr(o, "location", (0, .02, .24)) for o in bpy.data.objects if o.name.startswith("bo")]; shaft((0, -.09, .28), (0, -.13, .42), .065, .045, WO, 9); ball(0, -.135, .43, .055, WO, 10); shaft((0, -.18, .425), (0, -.24, .415), .018, .002, YE, 5)
    [ball(0, -.12 + k * .025, .485, .018, RD, 6) for k in range(3)]; ball(0, -.185, .39, .016, RD, 6); [ball(q * .043, -.165, .44, .01, COAL, 6) for q in (-1, 1)]; [shaft((q * .03, .13, .3), (q * .05, .24, .42 + .03 * abs(q)), .035, .01, P("phen2", (.36, .2, .12), .9), 5) for q in (-1, 0, 1)]; [rock(60 + q, .075, .5, P("phen2", (.36, .2, .12), .9), 1, at=(q * .1, .03, .21)) for q in (-1, 1)]
elif N in ("leg_s", "leg_g", "leg_h"):
    h, r, m = {"leg_s": (.3, .038, P("pface", (.24, .19, .17), .8)), "leg_g": (.4, .036, P("pgoat", (.72, .52, .36), .9)), "leg_h": (.13, .012, YE)}[N]; shaft((0, 0, 0), (0, 0, -h + .03), r, r * .75, m, 6); shaft((0, 0, -h + .05), (0, 0, -h), r * .95, r * 1.05, COAL if N != "leg_h" else YE, 6)
elif N == "bobber":
    lathe(nm("bb"), [(.001, -.05), (.045, -.02), (.05, 0)], WT, (0, 0, 0), 10); lathe(nm("bc"), [(.05, 0), (.04, .035), (.012, .055), (.01, .11)], RD, (0, 0, 0), 10)
elif N == "t_rod":
    rod((0, 0, -.25), (0, 0, .2), .02, WD, 8); shaft((0, 0, .2), (0, 0, 1.25), .014, .004, YE, 6); cyl(0, 0, -.06, .02, .035, .035, IR, 10)
elif N == "fish":
    lathe(nm("fi"), [(.001, -.17), (.04, -.12), (.06, -.02), (.045, .1), (.012, .16)], P("pfish", (.46, .66, .76), .3, .4), (0, 0, 0), 10); prism(nm("ta"), [(0, 0), (.08, .1), (0, .07), (-.08, .1)], .012, P("pfish2", (.3, .5, .62), .4), (0, 0, .14)); ball(.04, -.03, -.1, .01, COAL, 6)
elif N == "wolf_b":
    FU = P("pwolf", (.42, .42, .46), .95); FD = P("pwolf2", (.27, .27, .31), .95); FL = P("pwolf3", (.80, .78, .74), .95); YW = P("pwolfe", (.96, .74, .2), .4)
    lathe(nm("bo"), [(.001, -.44), (.13, -.40), (.19, -.24), (.17, .02), (.14, .24), (.12, .36), (.001, .42)], FU, (0, 0, 0), 14).rotation_euler = (PI / 2, 0, 0); [setattr(o, "location", (0, 0, .56)) for o in bpy.data.objects if o.name.startswith("bo")]
    [setattr(rock(70 + i, .13 - i * .008, .62, FD, 1, at=(0, -.30 + i * .15, .62 - i * .01)), "name", nm("mn")) for i in range(5)]; rock(81, .17, .95, FL, 2, at=(0, -.40, .34)); shaft((0, -.34, .60), (0, -.52, .78), .15, .11, FU, 10)
    lathe(nm("hd"), [(.001, -.13), (.08, -.11), (.115, -.02), (.10, .07), (.001, .12)], FU, (0, 0, 0), 12).rotation_euler = (1.45, 0, 0); [setattr(o, "location", (0, -.58, .84)) for o in bpy.data.objects if o.name.startswith("hd")]
    shaft((0, -.64, .82), (0, -.86, .775), .062, .036, FL, 8); ball(0, -.87, .785, .024, COAL, 8); [shaft((q * .055, -.54, .91), (q * .085, -.52, 1.06), .042, .004, FD, 5) for q in (-1, 1)]; [ball(q * .05, -.685, .87, .016, YW, 8) for q in (-1, 1)]; [shaft((q * .025, -.80, .765), (q * .024, -.805, .725), .010, .002, WT, 4) for q in (-1, 1)]
    shaft((0, .36, .60), (0, .56, .52), .045, .085, FU, 8); shaft((0, .56, .52), (0, .82, .40), .085, .01, FD, 8)
elif N == "leg_w": shaft((0, 0, .02), (0, .02, -.24), .06, .036, P("pwolf", (.42, .42, .46), .95), 7); shaft((0, .02, -.24), (0, 0, -.46), .034, .028, P("pwolf3", (.80, .78, .74), .95), 6); rock(3, .05, .6, P("pwolf3", (.80, .78, .74), .95), 1, at=(0, -.025, -.48))
elif N == "w_club": lathe(nm("cl"), [(.022, -.12), (.024, .1), (.045, .3), (.075, .48), (.07, .6), (.001, .66)], BK, (0, 0, 0), 9); [shaft((.05 * math.cos(a), .05 * math.sin(a), z), (.12 * math.cos(a), .12 * math.sin(a), z + .01), .016, .003, STL, 5) for a, z in ((.3, .5), (2.4, .46), (4.5, .52), (1.4, .4), (3.5, .56), (5.4, .42))]
elif N == "w_spear": rod((0, 0, -.7), (0, 0, .72), .019, WD, 8); lathe(nm("sp"), [(.022, 0), (.05, .07), (.03, .2), (.001, .3)], BZ, (0, 0, .68), 4).scale = (1, .35, 1); [rod((0, 0, .60 + k * .025), (0, 0, .612 + k * .025), .025, RD, 8) for k in range(3)]; shaft((0, 0, -.7), (0, 0, -.8), .02, .004, BZ, 6)
elif N == "w_sword": rod((0, 0, -.09), (0, 0, .09), .018, WD, 8); ball(0, 0, -.11, .035, BZ, 10); bx(-.075, .075, -.022, .022, .09, .125, BZ, .01); prism(nm("bl"), [(-.034, .125), (.034, .125), (.036, .52), (0, .68), (-.036, .52)], .014, STL, (0, 0, 0)); bx(-.006, .006, -.01, .01, .13, .5, P("psteel2", (.8, .84, .88), .25, .8))
elif N == "w_bow":
    pts = [(0, .10 - .20 * abs(math.cos(a)) ** 1.6 + (.05 if abs(a) > 1.3 else 0), .56 * math.sin(a)) for a in frange(-1.5, 1.5, 14)]; pts = [(0, -.02 + .17 * (z / .56) ** 2 - (.05 * max(0, abs(z / .56) - .85) / .15), z) for _, _, z in pts]
    [rod(a, b, .017 if abs(a[2]) < .3 else .012, WD if abs(a[2]) > .08 else RD, 7) for a, b in zip(pts, pts[1:])]; rod(pts[0], pts[-1], .004, WT, 4)
elif N == "w_xbow":
    bx(-.022, .022, -.035, .03, -.22, .42, WD, .008); bx(-.02, .02, -.08, -.03, -.24, -.12, WD, .01); [rod((x0, 0, .40 - abs(x0) * .25), (x1, 0, .40 - abs(x1) * .25), .016, DW, 6) for x0, x1 in ((-.32, -.16), (-.16, 0), (0, .16), (.16, .32))]; [rod((q * .32, 0, .32), (0, .03, .12), .004, WT, 4) for q in (-1, 1)]; bx(-.016, .016, .02, .045, .08, .13, BZ, .004); rod((0, .036, .12), (0, .036, .46), .007, YE, 5); rod((0, -.05, .02), (0, -.09, -.03), .008, BZ, 5)
elif N in ("w_musket", "w_rifle"):
    L = .86 if N == "w_musket" else .72; prism(nm("st"), [(-.05, -.30), (.02, -.30), (.03, -.04), (.022, .1), (.018, L * .72), (-.016, L * .72), (-.02, .1), (-.028, 0)], .042, WD, (0, 0, 0), rz=PI / 2); rod((0, .032, .0), (0, .032, L), .017 if N == "w_musket" else .013, IR if N == "w_rifle" else STL, 9); bx(-.03, .012, .0, .055, -.02, .08, BZ if N == "w_musket" else IR, .006); rod((-.03, .05, .02), (-.03, .09, -.01), .009, BZ if N == "w_musket" else IR, 6); rod((0, -.045, .0), (0, -.045, .06), .005, IR, 5)
    [rod((0, .032, z), (0, .032, z + .018), .026, BZ if N == "w_musket" else IR, 9) for z in (.3, L * .7)]; bx(-.004, .004, .048, .066, L - .03, L - .01, IR); (N == "w_rifle") and (bx(-.014, .014, -.09, -.03, .06, .13, IR, .004), rod((.02, .04, .0), (.07, .02, -.01), .008, IR, 6))
elif N == "w_pistol": prism(nm("st"), [(-.10, -.10), (-.05, -.12), (-.012, -.02), (.02, .0), (.02, .22), (-.012, .22), (-.02, .06), (-.05, .0)], .034, WD, (0, 0, 0), rz=PI / 2); rod((0, .024, .0), (0, .024, .30), .014, STL, 9); bx(-.024, .01, .0, .045, .0, .06, BZ, .005); rod((-.022, .04, .02), (-.022, .075, -.01), .008, BZ, 6)
elif N == "w_net": lathe(nm("tb"), [(.035, -.2), (.04, .1), (.05, .2), (.09, .42), (.085, .42), (.045, .2)], P("pnet", (.95, .55, .15), .5), (0, 0, 0), 12); bx(-.02, .02, -.13, -.03, -.1, -.04, IR, .01); bx(-.02, .02, -.12, -.03, .08, .13, IR, .01); rod((-.05, 0, -.06), (-.05, 0, .1), .024, GN, 8)
elif N == "w_bazooka":     # the grip of the right hand is the origin; the tube lies above it (blender +y)
    TG = P("pbzg", (.40, .54, .34), .55, .25); TD = P("pbzd", (.24, .34, .22), .6, .2); CR = P("pbzc", (.95, .86, .62), .7); y = .115
    [setattr(o, "location", (0, y, 0)) for o in (lathe(nm("bt"), [(.050, .46), (.058, .47), (.062, .45), (.062, -.30), (.066, -.34), (.092, -.44), (.090, -.455), (.060, -.36), (.050, -.30), (.050, .46)], TG, (0, 0, 0), 20), lathe(nm("mz"), [(.050, .475), (.074, .475), (.076, .45), (.076, .425), (.063, .41)], TD, (0, 0, 0), 20))]
    [setattr(lathe(nm("st"), [(.0625, z), (.0655, z + .004), (.0655, z + .022), (.0625, z + .026)], m, (0, 0, 0), 20), "location", (0, y, 0)) for z, m in ((.34, CR), (.375, RD), (-.24, CR), (-.18, TD), (.05, TD))]
    [setattr(lathe(nm("sl"), [(.063, -.14), (.072, -.13), (.072, .02), (.063, .03)], WD, (0, 0, 0), 16), "location", (0, y, 0))]; [bx(-.075, .075, y + .002 - .004, y + .002 + .004, z, z + .006, DW) for z in (-.10, -.055, -.01)]
    prism(nm("gr"), [(-.075, -.028), (-.070, .012), (.058, .026), (.062, -.012)], .032, WD, (0, 0, 0), rz=PI / 2); prism(nm("g2"), [(-.035, .108), (-.033, .142), (.058, .148), (.058, .102)], .030, WD, (0, 0, 0), rz=PI / 2)
    bx(-.012, .012, .045, .062, -.02, .085, IR, .004); rod((0, .05, .03), (0, .012, .045), .005, IR, 6); rod((0, .012, .045), (0, .012, .075), .005, IR, 6); rod((0, .012, .075), (0, .05, .085), .005, IR, 6)
    bx(-.008, .008, y + .06, y + .105, .18, .20, IR, .003); rod((-.026, y + .118, .19), (.026, y + .118, .19), .005, IR, 6); rod((0, y + .10, .19), (0, y + .135, .19), .004, GD, 6); bx(-.010, .010, y + .06, y + .12, -.05, -.03, IR, .003); ball(0, y + .122, -.04, .010, GD, 7)
elif N == "w_rocket":      # along +z, the middle is the origin
    CR = P("pbzc", (.95, .86, .62), .7); lathe(nm("rb"), [(.001, -.17), (.026, -.17), (.030, -.12), (.042, -.06), (.042, .06), (.044, .065), (.044, .078), (.040, .08)], CR, (0, 0, 0), 16); lathe(nm("rn"), [(.040, .08), (.036, .12), (.022, .165), (.001, .19)], RD, (0, 0, 0), 16); lathe(nm("rr"), [(.0425, -.02), (.0445, -.016), (.0445, .004), (.0425, .008)], RD, (0, 0, 0), 16)
    [prism(nm("fi"), [(.02, -.17), (.075, -.185), (.075, -.13), (.034, -.075)], .007, P("pbzf", (.30, .46, .62), .5), (0, 0, 0), rz=k * PI / 2) for k in range(4)]
elif N == "w_nun":         # one stick; the hand is the origin, the swivel sits at the top
    LQ = P("pnunl", (.52, .12, .07), .35, .1); lathe(nm("ns"), [(.001, -.092), (.017, -.09), (.0225, -.07), (.0215, .10), (.018, .165), (.016, .172), (.001, .173)], LQ, (0, 0, 0), 8)
    [lathe(nm("nb"), [(.0222, z), (.0242, z + .004), (.0242, z + .018), (.0222, z + .022)], m, (0, 0, 0), 8) for z, m in ((-.075, GD), (.075, GD), (.115, DW))]; [lathe(nm("nw"), [(.0218, z), (.0236, z + .005), (.0218, z + .010)], DW, (0, 0, 0), 8) for z in (-.045, -.030, -.015, 0, .015, .030, .045)]
    lathe(nm("nc"), [(.0175, .160), (.020, .165), (.019, .185), (.008, .192), (.001, .192)], STL, (0, 0, 0), 12); ball(0, 0, .196, .009, GD, 8)
elif N == "w_arrow": rod((0, 0, -.3), (0, 0, .26), .008, YE, 5); shaft((0, 0, .26), (0, 0, .34), .02, .002, STL, 5); [prism(nm("fe"), [(0, -.3), (.035, -.32), (.035, -.24), (0, -.2)], .004, WT if q else RD, (0, 0, 0), rz=q * 2.1) for q in range(3)]
elif N == "net": [rod((math.cos(a) * .7, math.sin(a) * .7, 0), (0, 0, .28), .012, YE, 4) for a in frange(0, 5.6, 9)]; [rod((math.cos(a) * r, math.sin(a) * r, .28 * (1 - r / .7)), (math.cos(a + .63) * r, math.sin(a + .63) * r, .28 * (1 - r / .7)), .010, YE, 4) for r in (.25, .48, .7) for a in frange(0, 5.65, 9)]
elif N == "campfire":
    rn = random.Random(4); [rock(90 + i, .11, .8, RK if i % 2 else RK2, 1, at=(.46 * math.cos(i * .7), .46 * math.sin(i * .7), 0)) for i in range(9)]; [shaft((math.cos(a) * .34, math.sin(a) * .34, .03), (math.cos(a) * -.05, math.sin(a) * -.05, .38), .05, .04, BK, 7) for a in (.2, 1.4, 2.7, 3.9, 5.2)]; rock(99, .2, .4, COAL, 1, at=(0, 0, -.02)); [ball(.13 * math.cos(q * 2.4), .13 * math.sin(q * 2.4), .05 + .02 * (q % 3), .06, AMB if q % 2 else COAL, 7) for q in range(7)]
elif N == "palisade":
    rn = random.Random(8)
    for i in range(7): x = -1 + .143 + i * .2857; h = rn.uniform(1.75, 2.0); shaft((x, 0, -.3), (x + rn.uniform(-.02, .02), 0, h), .142, .13, BK, 8); shaft((x, 0, h), (x, 0, h + .3), .13, .01, P("ppine", (.82, .62, .38)), 8)
    [bx(-1, 1, .10, .17, z - .05, z + .05, WD) for z in (.6, 1.4)]
elif N == "tower":
    [shaft((x * .95, y * .95, -.3), (x * .78, y * .78, 3.1), .1, .085, BK, 8) for x in (-1, 1) for y in (-1, 1)]; [rod((x * .9, y * .9, .2), (-x * .8 if k else x * .8, y * .8 if k else -y * .8, 2.6), .035, WD, 6) for x, y, k in ((-1, -1, 1), (1, 1, 1), (-1, 1, 0), (1, -1, 0))]; [bx(-1 + i * .25 + .008, -.75 + i * .25 - .008, -1, 1, 3.0, 3.1, WD, .008) for i in range(8)]
    [bx(x0, x1, y0, y1, 3.55, 3.63, WD) for x0, x1, y0, y1 in ((-1, 1, -1, -.93), (-1, 1, .93, 1), (-1, -.93, -1, 1), (.93, 1, -1, 1))]; [shaft((x * .92, y * .92, 3.1), (x * .92, y * .92, 4.6), .05, .045, WD, 7) for x in (-1, 1) for y in (-1, 1)]; prism4(0, 0, 4.55, 1.3, .8, P("pthatch", (.78, .62, .32), .95)); [bx(-.25, .25, -1.12, -1.05, k * .3 + .1, k * .3 + .15, WD) for k in range(10)]; [bx(q * .28 - .03, q * .28 + .03, -1.12, -1.06, 0, 3.1, WD) for q in (-1, 1)]
elif N == "banner": rod((0, 0, 0), (0, 0, 2.9), .03, WD, 7); bx(-.02, .62, -.02, .02, 2.72, 2.76, WD); prism(nm("bn"), [(.02, 1.55), (.31, 1.75), (.60, 1.55), (.60, 2.72), (.02, 2.72)], .02, RD, (0, 0, 0)); ball(0, 0, 2.94, .05, GD, 8)
elif N == "hut":           # a round house with a thatched roof
    lathe(nm("hw"), [(1.5, 0), (1.5, 1.5), (1.38, 1.5), (1.38, 0)], A, (0, 0, 0), 22); lathe(nm("hr"), [(1.95, 0), (1.1, .85), (.35, 1.65), (.001, 1.85), (.001, 1.7), (1.8, -.05)], P("pthatch", (.78, .62, .32), .95), (0, 0, 1.45), 22); prism(nm("dr"), arch_pts(0, 0, .8, 1.3), .12, DW, (0, -1.46, 0)); ring_arch(0, .9, .4, .1, .2, 0, PI, 7, WD, WD, 1, -1.48); [shaft((1.92 * math.cos(a), 1.92 * math.sin(a), 1.42), (1.7 * math.cos(a), 1.7 * math.sin(a), 1.62), .05, .02, P("pthatch2", (.64, .48, .22), .95), 4) for a in frange(0, 6.1, 26)]
elif N == "arena":          # a small walled bastide in Languedoc, in the 1350s: narrow streets, two squares. Laid out by arena.txt, two units a letter
    G = [l.rstrip() for l in open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "arena.txt"))]; HR, HC = len(G), len(G[0]); rn = random.Random(12)
    LIME = P("plime", (.86, .77, .60), .95); LIM2 = P("plime2", (.78, .67, .50), .95); OCH = P("pochre", (.88, .66, .38), .95); ROS = P("prose", (.84, .55, .42), .95); PLA = P("pplas", (.93, .88, .76), .95); TER = P("pterra", (.76, .36, .20), .9); TE2 = P("pterra2", (.66, .29, .17), .9); PAV = P("ppav", (.72, .64, .51), .95); PA2 = P("ppav2", (.64, .56, .45), .95); PA3 = P("ppav3", (.78, .70, .57), .95); SHU = [P("pshu1", (.20, .42, .52), .7), P("pshu2", (.30, .46, .28), .7), P("pshu3", (.52, .20, .16), .7)]; HOL = P("phole", (.10, .08, .08), .9); CRA = P("pcrate", (.62, .42, .22), .85); CR2 = P("pcrate2", (.42, .27, .14), .85)
    cx = lambda c: (c - HC / 2) * 2; cy = lambda r: -(r - HR / 2) * 2; at = lambda r, c: G[r][c] if 0 <= r < HR and 0 <= c < HC else "#"; done = set()
    for r in range(HR):
        for c in range(HC):
            if G[r][c] == "#": continue
            x, y = cx(c), cy(r)
            for i in range(2):
                for j in range(2): bx(x + i + .012, x + i + .988, y - j - .988, y - j - .012, -.12, .02 + rn.random() * .012, rn.choice([PAV, PAV, PA2, PA3]))
    for r in range(HR):
        for c in range(HC):
            if G[r][c] != "#" or (r, c) in done: continue
            w = 1
            while c + w < HC and G[r][c + w] == "#" and (r, c + w) not in done and w < 4: w += 1
            h = 1
            while r + h < HR and h < 4 and all(G[r + h][c + k] == "#" and (r + h, c + k) not in done for k in range(w)): h += 1
            done.update((r + a, c + b) for a in range(h) for b in range(w)); x0, x1, y1, y0 = cx(c), cx(c + w), cy(r), cy(r + h); H = rn.uniform(3.4, 5.4) if min(w, h) > 1 or w * h > 2 else rn.uniform(3.0, 3.8); m = rn.choice([LIME, LIM2, OCH, ROS, PLA, LIME]); bx(x0, x1, y0, y1, -.3, H, m); bx(x0 - .05, x1 + .05, y0 - .05, y1 + .05, -.3, .55, LIM2 if m != LIM2 else LIME); bx(x0 - .09, x1 + .09, y0 - .09, y1 + .09, H - .16, H + .02, TER)
            gab = w * h > 2 and rn.random() < .8; L, D = (x1 - x0, y1 - y0); alx = L >= D; hw = (D if alx else L) / 2 + .22; ln = (L if alx else D) + .36; mx, my = (x0 + x1) / 2, (y0 + y1) / 2
            if gab:
                rise = hw * .5; n = max(3, round(hw / .42))
                for q in (-1, 1):
                    for k in range(n):
                        a, b = hw * (1 - k / n), hw * (1 - (k + 1) / n); z0, z1 = H + rise * k / n, H + rise * (k + 1) / n; pts = [(q * (a + .05), z0), (q * b, z1), (q * b, z1 - .10), (q * (a + .05), z0 - .10)]; pts = pts if q > 0 else pts[::-1]; o = prism(nm("ro"), pts, ln, TER if (k + (q > 0)) % 2 else TE2, (0, 0, 0)); o.rotation_euler = (PI / 2, 0, PI / 2 if alx else 0); o.location = (mx, my, 0)
                pts = [(-hw + .2, H), (hw - .2, H), (0, H + rise - .1)]
                for e in (-1, 1): o = prism(nm("gb"), pts, .1, m, (0, 0, 0)); o.rotation_euler = (PI / 2, 0, PI / 2 if alx else 0); o.location = (mx + e * (L / 2 - .05) if alx else mx, my if alx else my + e * (D / 2 - .05), 0)
                o = cyl(0, 0, 0, ln, .08, .08, TER, 8); o.rotation_euler = (0, PI / 2, 0) if alx else (PI / 2, 0, 0); o.location = (mx - ln / 2, my, H + rise + .02) if alx else (mx, my + ln / 2, H + rise + .02)
            else:
                for (a, b, d, e) in ((x0, x1, y0, y0 + .2), (x0, x1, y1 - .2, y1), (x0, x0 + .2, y0, y1), (x1 - .2, x1, y0, y1)): bx(a, b, d, e, H, H + .4, m)
            # windows and doors where the wall faces the street
            for a in range(h):
                for b in range(w):
                    for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                        rr, cc = r + a + dr, c + b + dc
                        if r <= rr < r + h and c <= cc < c + w or at(rr, cc) in "#a" or not (0 <= rr < HR and 0 <= cc < HC): continue
                        px, py = cx(c + b) + 1, cy(r + a) - 1; nx, ny = dc, -dr; fx, fy = px + nx, py + ny; ux, uy = -ny, nx; k = rn.random()
                        def slab(u0, u1, z0, z1, d0, d1, mm): X = sorted((fx + ux * u0 + nx * d0, fx + ux * u1 + nx * d1)); Y = sorted((fy + uy * u0 + ny * d0, fy + uy * u1 + ny * d1)); bx(X[0], X[1], Y[0], Y[1], z0, z1, mm)
                        if k < .17: slab(-.48, .48, 0, 1.95, -.01, .04, LIM2); slab(-.38, .38, 0, 1.85, 0, .06, rn.choice(SHU)); [slab(u - .012, u + .012, .05, 1.8, 0, .068, HOL) for u in (-.19, 0, .19)]
                        elif k < .60:
                            s = rn.choice(SHU); slab(-.32, .32, 1.5, 2.4, -.01, .035, LIM2); slab(-.25, .25, 1.57, 2.33, 0, .05, HOL); slab(-.62, -.33, 1.52, 2.38, 0, .07, s); slab(.33, .62, 1.52, 2.38, 0, .07, s); slab(-.40, .40, 1.42, 1.50, 0, .12, LIME)
                            if rn.random() < .3: slab(-.36, .36, 1.50, 1.62, .04, .22, TER); [ball(fx + ux * u + nx * .13, fy + uy * u + ny * .13, 1.68, .09, rn.choice([GN, RD, GN]), 6) for u in (-.24, -.08, .08, .24)]
                        if H > 4.3 and rn.random() < .7: slab(-.26, .26, 3.0, 3.75, -.01, .035, LIM2); slab(-.19, .19, 3.07, 3.68, 0, .05, HOL)
                        if H > 3.9 and rn.random() < .16: slab(-.03, .03, 2.7, 2.76, 0, .62, DW); slab(-.2, .2, 2.02, 2.68, .30, .36, rn.choice(SHU))
    for r in range(HR):
        for c in range(HC):
            k = G[r][c]; x, y = cx(c) + 1, cy(r) - 1; j = random.Random(r * 40 + c)
            if k in "cC":
                def crate(x, y, z, s, q): o = [bx(-s / 2 + .03, s / 2 - .03, -s / 2 + .03, s / 2 - .03, .02, s - .02, CRA)] + [bx(a, b, d, e, f, g_, CR2) for a, b, d, e, f, g_ in [(-s / 2, s / 2, -s / 2, -s / 2 + .08, 0, .12), (-s / 2, s / 2, s / 2 - .08, s / 2, 0, .12), (-s / 2, s / 2, -s / 2, -s / 2 + .08, s - .12, s), (-s / 2, s / 2, s / 2 - .08, s / 2, s - .12, s), (-s / 2, -s / 2 + .08, -s / 2, s / 2, s - .12, s), (s / 2 - .08, s / 2, -s / 2, s / 2, s - .12, s), (-s / 2, -s / 2 + .1, -s / 2, -s / 2 + .1, 0, s), (s / 2 - .1, s / 2, -s / 2, -s / 2 + .1, 0, s), (-s / 2, -s / 2 + .1, s / 2 - .1, s / 2, 0, s), (s / 2 - .1, s / 2, s / 2 - .1, s / 2, 0, s)]]; [setattr(b, "location", b.location + Vector((x, y, z))) for b in o]
                crate(x, y, 0, 1.5 if k == "c" else 1.6, 0)
                if k == "C": crate(x + .15, y - .1, 1.6, 1.1, 0)
                else: lathe(nm("br"), [(.24, 0), (.31, .3), (.31, .42), (.24, .75), (.001, .75)], WD, (x + .55 * j.choice((-1, 1)) , y + .98, 0), 12) if j.random() < .4 and at(r - 1, c) == "." else None
            elif k == "l": bx(x - 1, x + 1, y - .3, y + .3, 0, .9, LIME); bx(x - 1.04, x + 1.04, y - .36, y + .36, .84, .98, LIM2)
            elif k == "a": # a street running east and west under a house
                bx(x - 1, x + 1, y - 1, y + 1, 2.5, 3.7, PLA); [bx(x - 1, x + 1, y + q * 1 - (.22 if q > 0 else 0), y + q * 1 + (.22 if q < 0 else 0), 2.1, 2.5, LIM2) for q in (-1, 1)]; [bx(x - 1.02 + q * .5, x - .94 + q * .5, y - 1, y + 1, 2.38, 2.5, DW) for q in range(5)]; bx(x - 1.1, x + 1.1, y - 1, y + 1, 3.7, 3.82, TER)
    for L, m in (("A", P("psgnA", (.16, .42, .62), .8)), ("B", P("psgnB", (.78, .24, .16), .8))):      # the two squares: a painted ring and a letter on the ground
        Q = [(r, c) for r in range(HR) for c in range(HC) if G[r][c] == L or L == "A" and G[r][c] == "C" and r == 5 or L == "B" and G[r][c] in "cC" and r == 6 and c > 20]; X = sum(cx(c) + 1 for r, c in Q) / len(Q); Y = sum(cy(r) - 1 for r, c in Q) / len(Q)
        for i in range(40): a = i / 40 * math.tau; a2 = (i + 1.02) / 40 * math.tau; prism(nm("rg"), [(math.cos(a) * 3.3, math.sin(a) * 3.3), (math.cos(a) * 3.65, math.sin(a) * 3.65), (math.cos(a2) * 3.65, math.sin(a2) * 3.65), (math.cos(a2) * 3.3, math.sin(a2) * 3.3)], .012, m, (X, Y, .042), rx=0)
        S_ = {"A": [((-.8, -1.1), (0, 1.1)), ((0, 1.1), (.8, -1.1)), ((-.45, -.3), (.45, -.3))], "B": [((-.6, -1.1), (-.6, 1.1)), ((-.6, 1.1), (.4, .9)), ((.4, .9), (.4, .15)), ((.4, .15), (-.6, 0)), ((.4, .15), (.65, -.3)), ((.65, -.3), (.5, -1.0)), ((.5, -1.0), (-.6, -1.1))]}[L]
        for (a, b), (c_, d) in S_:
            u = Vector((c_ - a, d - b, 0)); n_ = Vector((-u.y, u.x, 0)).normalized() * .16; p0, p1 = Vector((a, b, 0)) - u.normalized() * .1, Vector((c_, d, 0)) + u.normalized() * .1; prism(nm("lt"), [((p0 + n_).x, (p0 + n_).y), ((p0 - n_).x, (p0 - n_).y), ((p1 - n_).x, (p1 - n_).y), ((p1 + n_).x, (p1 + n_).y)], .012, m, (X, Y + 2.0 if L == "A" else Y + 1.9, .044), rx=0)
    for i in range(7):         # lines of washing over the streets
        r, c = [(3, 11), (9, 15), (13, 15), (19, 13), (12, 3), (14, 27), (18, 21)][i]; x, y = cx(c), cy(r) - 1; rod((x - 1.6, y, 3.1), (x + 3.6, y, 3.1), .012, DW, 4); [bx(x - 1.2 + q * .75, x - .72 + q * .75, y - .012, y + .012, 2.45 + (q % 2) * .12, 3.1, [WT, RD, YE, BL, WT, GN][(q + i) % 6]) for q in range(6)]
elif N == "bomb":           # the paint barrel
    lathe(nm("br"), [(.001, 0), (.2, 0), (.26, .16), (.27, .28), (.26, .4), (.2, .56), (.001, .56)], WD, (0, 0, 0), 16); [lathe(nm("h"), [(r, z), (r + .012, z), (r + .012, z + .04), (r, z + .04)], IR, (0, 0, 0), 16) for r, z in ((.238, .1), (.238, .42))]; [prism(nm("s"), [(-.05, .0), (.06, -.02), (.08, .14), (-.02, .2), (-.08, .1)], .03, q, (.262 * math.cos(a), .262 * math.sin(a), .2), rz=a + PI / 2) for a, q in ((-1.57, RD), (-.4, BL), (.9, YE), (2.3, GN), (3.6, RD))]; rod((0, 0, .55), (.06, 0, .72), .014, YE, 6); ball(.06, 0, .73, .03, RD, 8)
elif N[:2] in ("a_", "b_"):  # what is worn: a_ on the head (the head is a ball of radius 1 round 0,0,0), b_ round the body (the body fills -1..1 each way, height too)
    BRZ = P("pgbrz", (.74, .48, .18), .35, .6); IRN = P("pgirn", (.52, .55, .60), .4, .6); IR2 = P("pgir2", (.34, .37, .42), .45, .5); BLU = P("pgblu", (.36, .46, .56), .5, .3); RDD = P("pgred", (.76, .14, .10), .85); LEA = P("pglea", (.42, .25, .14), .8); LE2 = P("pgle2", (.28, .17, .10), .85); QUI = P("pgqui", (.82, .74, .56), .95); TEAM = P("pteam", (.9, .9, .9), .9); FU1 = P("pgfu1", (.36, .33, .31), .98); FU2 = P("pgfu2", (.20, .18, .19), .98); FU3 = P("pgfu3", (.70, .64, .55), .98)
    def shell(prof, m, th=.05, seg=30, cut=None):
        """a bowl turned round z: (radius, height) pairs; cut(angle, z) -> True takes a piece away (front is -y, angle 0)"""
        V = []; F = []; n = len(prof)
        for s_ in (0, 1):
            for r, z in prof:
                for k in range(seg): a = k / seg * math.tau; q = max(.001, r - th * s_); V.append((math.sin(a) * q, -math.cos(a) * q, z - (th * .5 if s_ and r < .5 else 0)))
        keep = lambda i, k: not (cut and cut(((k + .5) / seg * 360 + 180) % 360 - 180, (prof[i][1] + prof[i + 1][1]) / 2))
        for i in range(n - 1):
            for k in range(seg):
                if not keep(i, k): continue
                q = (k + 1) % seg; o = n * seg; F += [(i * seg + k, i * seg + q, (i + 1) * seg + q, (i + 1) * seg + k), (o + i * seg + q, o + i * seg + k, o + (i + 1) * seg + k, o + (i + 1) * seg + q)]
                for (a, b, i2, k2) in ((i * seg + k, (i + 1) * seg + k, i, (k - 1) % seg), ((i + 1) * seg + q, i * seg + q, i, q)):
                    if not keep(i2, k2): F.append((a, b, b + o, a + o))
                if i == 0 or not keep(i - 1, k): F.append((i * seg + q, i * seg + k, i * seg + k + o, i * seg + q + o))
                if i == n - 2 and prof[-1][0] > .05 or i < n - 2 and not keep(i + 1, k): F.append(((i + 1) * seg + k, (i + 1) * seg + q, (i + 1) * seg + q + o, (i + 1) * seg + k + o))
        bm = bmesh.new(); vs = [bm.verts.new(v) for v in V]; [bm.faces.new([vs[j] for j in f]) for f in F]; bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS"); o = mesh_from_bm(nm("sh"), bm, m, (0, 0, 0)); [setattr(p, "use_smooth", True) for p in o.data.polygons]; o.modifiers.new("e", "EDGE_SPLIT").split_angle = .9; return o
    dome = lambda r=1.0, h=1.0, z=0, n=7: [(r * math.cos(i / n * PI / 2), z + h * math.sin(i / n * PI / 2)) for i in range(n)] + [(.02, z + h)]
    def rivets(r, z, k, m, s=.035): [ball(math.sin(a) * r, -math.cos(a) * r, z, s, m, 6) for a in [i / k * math.tau for i in range(k)]]
    if N == "a_kettle": shell([(1.42, -.10), (1.36, -.03), (1.10, .10), (1.05, .16)] + [(x, z + .16) for x, z in dome(1.03, .92)], IRN); rivets(1.07, .22, 14, BRZ); [rod((s * 1.0, -.1, .05), (s * .72, -.55, -.75), .035, LEA, 6) for s in (-1, 1)]
    elif N == "a_hoplite":
        shell([(1.05, -.95), (1.07, -.6), (1.08, -.3), (1.07, 0), (1.05, .2)] + [(x, z + .2) for x, z in dome(1.05, .88)], BRZ, .05, 36, lambda a, z: z < .10 and abs(a) < 62 and not (abs(a) > 34 and z < -.12) and not (abs(a) < 6 and z > -.42) and abs(a) < 62 or z < -.45 and abs(a) > 96 and abs(a) < 116)
        shell([(1.10, .06), (1.12, .10), (1.12, .16), (1.10, .20)], BRZ, .06, 36); bx(-.06, .06, -.82, .95, 1.02, 1.14, LE2, .02)
        for i in range(24): a = -.95 + i * .125; c = Vector((0, -math.sin(a * -1) * -1 if 0 else math.sin(a) * 1.05, .14 + math.cos(a) * 1.02)); d = Vector((0, math.sin(a), math.cos(a))); o = prism(nm("cr"), [(-.075, 0), (.075, 0), (.10, .50), (0, .56), (-.10, .50)], .13, RDD, (0, 0, 0)); o.rotation_euler = (0, 0, 0); o.matrix_world = Matrix.Translation(c) @ d.to_track_quat("Z", "X").to_matrix().to_4x4() @ Matrix.Rotation(PI / 2, 4, "X")
    elif N == "a_galea":
        shell([(1.06, 0), (1.06, .16)] + [(x, z + .16) for x, z in dome(1.05, .90)], IRN); shell([(1.12, .04), (1.15, .10), (1.12, .17)], BRZ, .06); shell([(1.52, -.34), (1.30, -.20), (1.06, -.02), (1.05, .05)], IRN, .05, 36, lambda a, z: abs(a) < 118)
        shell([(1.05, -.92), (1.06, -.6), (1.06, -.3), (1.05, .02)], IRN, .05, 40, lambda a, z: not (48 - (z + .9) * 6 < abs(a) < 86 - (-z) * 14)); rod((0, 0, 1.02), (0, 0, 1.24), .05, BRZ, 8)
        for i in range(21): a = -1.05 + i * .105; c = Vector((math.sin(a) * .98, 0, .20 + math.cos(a) * 1.02)); d = Vector((math.sin(a), 0, math.cos(a))); o = prism(nm("cr"), [(-.07, 0), (.07, 0), (.09, .42), (0, .47), (-.09, .42)], .16, RDD, (0, 0, 0)); o.matrix_world = Matrix.Translation(c) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4() @ Matrix.Rotation(PI / 2, 4, "X")
    elif N == "a_adrian": shell([(1.36, -.12), (1.28, -.02), (1.08, .08), (1.06, .14)] + [(x, z + .14) for x, z in dome(1.05, .96)], BLU); [prism(nm("rg"), [(-.045, 0), (.045, 0), (.03, .11), (-.03, .11)], .16, BLU, (0, 0, 0)).__setattr__("matrix_world", Matrix.Translation(Vector((0, math.sin(a) * 1.03, .14 + math.cos(a) * .98))) @ Vector((0, math.sin(a), math.cos(a))).to_track_quat("Z", "X").to_matrix().to_4x4() @ Matrix.Rotation(PI / 2, 4, "X")) for a in [-1.1 + i * .13 for i in range(18)]]; prism(nm("bd"), [(-.16, .30), (0, .22), (.16, .30), (.13, .55), (0, .62), (-.13, .55)], .05, GD, (0, -1.02, 0)); [rod((s * 1.0, -.1, .05), (s * .70, -.58, -.78), .035, LE2, 6) for s in (-1, 1)]
    elif N == "a_paint": shell([(1.10, -.25), (1.10, .05)] + [(x, z + .05) for x, z in dome(1.09, .98)], TEAM, .06, 30, lambda a, z: z < 0 and abs(a) < 70); shell([(1.13, .02), (1.15, .06), (1.13, .12)], LE2, .05); shell([(1.17, -.24), (1.20, -.02)], P("pgvis", (.25, .55, .75), .15), .03, 30, lambda a, z: abs(a) > 62); [ball(math.sin(a) * .62, -math.cos(a) * .62, .86, .07, LE2, 8, .5) for a in (0, 1.05, 2.1, 3.14, 4.2, 5.2)]
    elif N == "a_wolf":
        rn = random.Random(3); shell([(1.12, -.55), (1.14, -.2), (1.12, .1)] + [(x, z + .1) for x, z in dome(1.10, .95)], FU1, .08, 30, lambda a, z: z < .02 and abs(a) < 74)
        for z, r in ((-.5, 1.12), (-.25, 1.15), (0, 1.15), (.28, 1.10), (.52, .98), (.74, .78), (.92, .5)):
            k = int(20 * r)
            for i in range(k):
                a = (i + rn.random() * .5) / k * math.tau; aa = math.degrees((a + PI) % math.tau - PI)
                if z < .05 and abs(aa) < 72: continue
                p = Vector((math.sin(a) * r, -math.cos(a) * r, z)); d = Vector((math.sin(a) * .55, -math.cos(a) * .55 + .35, -1)).normalized(); shaft(p, p + d * rn.uniform(.26, .40), .10, .008, rn.choice([FU1, FU1, FU2, FU3]), 5)
        lathe(nm("sn"), [(.001, -.02), (.10, 0), (.17, .10), (.24, .28), (.34, .52), (.36, .7)], FU2, (0, 0, 0), 14).__setattr__("matrix_world", Matrix.Translation(Vector((0, -1.72, .40))) @ Vector((0, 1, .26)).to_track_quat("Z", "X").to_matrix().to_4x4()); ball(0, -1.73, .43, .085, BK, 10)
        for s in (-1, 1): ball(s * .24, -1.10, .72, .07, YE, 10); ball(s * .25, -1.155, .725, .035, BK, 8); shaft((s * .52, -.12, .86), (s * .72, -.06, 1.50), .24, .02, FU2, 8); shaft((s * .53, -.19, .92), (s * .71, -.13, 1.38), .15, .01, P("pgear", (.62, .42, .36), .95), 8); shaft((s * .10, -1.56, .33), (s * .10, -1.56, .17), .03, .004, WT, 6)
    elif N in ("b_vest", "b_cuirass", "b_mail", "b_fur", "b_paint"):
        def tor(prof, m, th, cut=None, seg=36): o = shell(prof, m, th, seg, cut); return o
        arm = lambda a, z: z > .18 and 58 < abs(a) < 122
        neck = lambda a, z: z > .72 and abs(a) < 44 or z > .82 and abs(a) > 136
        c = lambda a, z: arm(a, z) or neck(a, z)
        if N != "b_fur": mm = {"b_vest": QUI, "b_cuirass": BRZ, "b_mail": IR2, "b_paint": TEAM}[N]; [prism(nm("ss"), [(-.86, .80), (-.80, .94), (-.50, 1.10), (0, 1.16), (.50, 1.10), (.80, .94), (.86, .80), (.76, .80), (.45, 1.0), (0, 1.06), (-.45, 1.0), (-.76, .80)], .26, mm, (0, 0, 0)).__setattr__("matrix_world", Matrix.Translation(Vector((q * .56, 0, 0))) @ Matrix.Rotation(PI / 2, 4, "Z") @ Matrix.Rotation(PI / 2, 4, "X")) for q in (-1, 1)]
        if N == "b_vest": tor([(1.10, -1.0), (1.13, -.8), (1.10, -.55), (1.09, -.3), (1.10, 0), (1.10, .2), (1.10, .45), (1.08, .7), (1.0, .85), (.80, 1.0)], QUI, .10, c); [shaft((math.sin(a) * 1.115, -math.cos(a) * 1.115, -.98), (math.sin(a) * 1.10, -math.cos(a) * 1.10, .72 if not 58 < abs(math.degrees((a + PI) % math.tau - PI)) < 122 else .14), .045, .04, QUI, 6) for a in [i / 26 * math.tau for i in range(26)]]; shell([(1.15, -.52), (1.17, -.45), (1.15, -.36)], LEA, .06); bx(-.10, .10, -1.24, -1.14, -.53, -.35, BRZ, .02)
        elif N == "b_cuirass": tor([(1.12, -1.0), (1.05, -.75), (1.03, -.5), (1.10, -.2), (1.16, .1), (1.18, .35), (1.14, .6), (1.02, .8), (.82, .98)], BRZ, .07, c); [ball(s * .40, -.76, .36, .44, BRZ, 18, .62) for s in (-1, 1)]; [ball(s * .17, -.93, z, .19, BRZ, 12, .7) for s in (-1, 1) for z in (-.12, -.42)]; [bx(-.13 + math.sin(a) * 1.05, .13 + math.sin(a) * 1.05, -.03 - math.cos(a) * 1.05, .03 - math.cos(a) * 1.05, -1.42, -.92, LEA, .02).__setattr__("rotation_euler", (0, 0, a)) for a in [i / 16 * math.tau for i in range(16)]]
        elif N == "b_mail": tor([(1.18, -1.35), (1.14, -1.0), (1.10, -.6), (1.09, -.2), (1.11, .1), (1.11, .4), (1.08, .7), (1.0, .85), (.80, 1.0)], IR2, .07, c); [shell([(1.10 + .06 * (z < -.8), z), (1.135 + .06 * (z < -.8), z + .03), (1.10 + .06 * (z < -.8), z + .06)], IRN, .04, 36, c if z > .1 else None) for z in [-1.3 + i * .14 for i in range(14)]]; shell([(1.16, -.50), (1.18, -.43), (1.16, -.34)], LEA, .06)
        elif N == "b_paint": tor([(1.10, -.85), (1.13, -.6), (1.12, -.2), (1.13, .1), (1.12, .45), (1.08, .7), (1.0, .85), (.80, 1.0)], TEAM, .10, c); [bx(-.26 + x, .26 + x, -1.30, -1.05, -.62, -.18, LE2, .05) for x in (-.33, .33)]; [bx(-.26 + x, .26 + x, -1.32, -1.28, -.32, -.18, LEA, .03) for x in (-.33, .33)]; shell([(1.15, -.78), (1.17, -.72), (1.15, -.66)], LE2, .06); bx(-.42, .42, 1.02, 1.22, -.1, .45, LE2, .06); bx(.2, .52, -1.22, -1.1, .28, .48, LEA, .03)
        else:
            rn = random.Random(4); tor([(1.20, .15), (1.20, .45), (1.12, .72), (1.0, .9), (.78, 1.04)], FU1, .08, lambda a, z: abs(a) < 20)
            for z, r in ((.2, 1.18), (.42, 1.20), (.62, 1.16), (.82, 1.05), (.98, .85)):
                k = 22
                for i in range(k):
                    a = (i + rn.random() * .5) / k * math.tau; aa = math.degrees((a + PI) % math.tau - PI)
                    if abs(aa) < 20: continue
                    p = Vector((math.sin(a) * r, -math.cos(a) * r, z)); d = Vector((math.sin(a) * .5, -math.cos(a) * .5, -1)).normalized(); shaft(p, p + d * rn.uniform(.35, .55), .13, .01, rn.choice([FU1, FU1, FU2, FU3]), 5)
            ball(0, -1.12, .55, .11, BRZ, 10)
elif N == "keg": lathe(nm("br"), [(.001, 0), (.20, 0), (.27, .17), (.28, .30), (.27, .43), (.20, .60), (.001, .60)], WD, (0, 0, 0), 18); [lathe(nm("h"), [(r, z), (r + .012, z), (r + .012, z + .05), (r, z + .05)], IR, (0, 0, 0), 18) for r, z in ((.246, .09), (.246, .46))]; lathe(nm("rb"), [(.282, .20), (.292, .22), (.292, .38), (.282, .40)], RD, (0, 0, 0), 18); rod((0, 0, .59), (.05, 0, .74), .014, YE, 6); rod((.05, 0, .74), (.13, .02, .80), .012, YE, 6)
elif N in ("stalg", "stalt"):
    # dripstone: a leaning cone in rings, thick at the root, with small ones beside it
    rn = random.Random(3 if N == "stalg" else 8); sg = 1 if N == "stalg" else -1
    for x, y, h, r in ((0, 0, 1.0, .24), (.27, .10, .52, .14), (-.20, .20, .38, .12), (.05, -.27, .28, .10)):
        lx, ly = rn.uniform(-.06, .06), rn.uniform(-.06, .06); pts = [(r * (1 - t) ** .8 * (1 + .13 * math.sin(t * 21 + x * 9)) + .006, h * t) for t in [i / 11 for i in range(12)]]
        o = lathe(nm("st"), [(.001, -.05)] + pts + [(.001, h + .01)], RK2 if x else RK, (x, y, 0), 9)
        for v in o.data.vertices: v.co.x += lx * v.co.z * 2; v.co.y += ly * v.co.z * 2; v.co.z *= sg
        if sg < 0: o.data.flip_normals()
elif N in ("crys1", "crys2"):
    # six-sided crystals, each with its own point, out of one root
    rn = random.Random(11 if N == "crys1" else 23); k = 7 if N == "crys1" else 4
    for i in range(k):
        a = i * 2.4 + rn.random(); t = 0 if not i else rn.uniform(.35, .85); d = Vector((math.cos(a) * math.sin(t), math.sin(a) * math.sin(t), math.cos(t))); L = (.95 if not i else rn.uniform(.35, .75)) * (1 if N == "crys1" else 1.35); r = L * rn.uniform(.13, .18)
        q = Vector((0, 0, 1)).rotation_difference(d); bm = bmesh.new(); R = [[bm.verts.new(q @ Vector((math.cos(j * PI / 3) * w, math.sin(j * PI / 3) * w, z))) for j in range(6)] for w, z in ((r * .8, -.1), (r, L * .3), (r * .92, L * .78))]; tip = bm.verts.new(q @ Vector((r * .2, 0, L)))
        for A1, B1 in zip(R, R[1:]): [bm.faces.new((A1[j], A1[(j + 1) % 6], B1[(j + 1) % 6], B1[j])) for j in range(6)]
        [bm.faces.new((R[2][j], R[2][(j + 1) % 6], tip)) for j in range(6)]; mesh_from_bm(nm("cr"), bm, WT, (0, 0, 0))
elif N == "mprop":
    # a frame of the old mine: two leaning posts, a cap, wedges, a lagging board
    [rod((s * .86, 0, -.1), (s * .70, 0, 1.86), .085, WD, 9) for s in (-1, 1)]; rod((-.98, 0, 1.92), (.98, .02, 1.95), .095, WD, 9); [bx(s * .74 - .09, s * .74 + .09, -.06, .06, 1.80, 1.86, DW, .01) for s in (-1, 1)]; bx(-.8, .8, -.32, -.12, 2.0, 2.04, DW, .01); bx(-.7, .85, .1, .3, 2.0, 2.05, WD, .01)
elif N == "grave": rock(12, .30, .7, RK, 2, at=(0, .05, 0)); bx(-.22, .22, -.02, .10, .08, .78, RK2, .04); prism(nm("tp"), [(-.22, 0), (.22, 0), (.17, .12), (0, .18), (-.17, .12)], .12, RK2, (0, .04, .77)); bx(-.12, .12, -.035, -.015, .52, .55, RK); bx(-.10, .10, -.035, -.015, .42, .45, RK); [rock(60 + i, .10, .7, RK if i % 2 else RK2, 1, at=(-.42 + .21 * i, -.42 - .06 * (i % 2), 0)) for i in range(5)]
elif N == "w_torch": rod((0, 0, -.28), (0, 0, .42), .022, WD, 8); lathe(nm("rg"), [(.001, .36), (.05, .37), (.065, .45), (.055, .56), (.001, .60)], BK, (0, 0, 0), 10); [rod((math.cos(a) * .056, math.sin(a) * .056, .40), (math.cos(a + 1.2) * .058, math.sin(a + 1.2) * .058, .55), .010, YE, 4) for a in (0, 1.57, 3.14, 4.71)]
elif N == "t_axe":
    rod((0, 0, -.25), (0, 0, .55), .024, WD, 8); prism(nm("ax"), [(-.03, .36), (.2, .3), (.24, .43), (.2, .56), (-.03, .5)], .035, STL, (0, 0, 0)); bx(-.06, .03, -.03, .03, .36, .5, IR, .008)
elif N == "t_pick":
    rod((0, 0, -.25), (0, 0, .55), .024, WD, 8); prism(nm("pk"), [(-.36, .4), (-.15, .52), (.15, .52), (.36, .4), (.14, .46), (-.14, .46)], .05, STL, (0, 0, 0)); bx(-.05, .05, -.04, .04, .44, .55, IR, .008)
elif N == "t_shovel":
    rod((0, 0, -.45), (0, 0, .4), .022, WD, 8); rod((-.08, 0, -.45), (.08, 0, -.45), .02, WD, 8); prism(nm("sv"), [(-.11, .36), (.11, .36), (.11, .58), (0, .7), (-.11, .58)], .025, STL, (0, 0, 0))
elif N == "t_hammer":
    rod((0, 0, -.2), (0, 0, .36), .02, WD, 8); bx(-.13, .13, -.045, .045, .3, .4, IR, .012)
else: raise SystemExit("unknown " + N)
os.makedirs("/tmp/pc", exist_ok=True); finish(f"/tmp/pc/{N}.glb", 10)
