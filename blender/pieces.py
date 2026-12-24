"""Everything the player can build, modelled as a set that fits together. python3.11 blender/pieces.py NAME  -> /tmp/pc/NAME.glb
Units are game units (a person is 1.45). Walls are 2 wide, 2.4 high, .3 thick, centred on whole numbers, so corners close by themselves. Front = -Y.
Materials bm_a (body), bm_t (trim), bm_r (roof) are swapped in the game for whatever the player has brought home; the others keep their colour."""
import sys, random, os
os.environ["NYLIB"] = "1"; ARG = sys.argv[1]; sys.argv[1] = "lib"
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "nyc.py")).read().split('if N == "arch": arch()')[0])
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
if N == "wall":
    frame_wall([])
elif N == "door":
    frame_wall([(0, -.02, 1.1, 1.96, "round")]); ry(prism(nm("dr"), arch_pts(0, 0, 1.0, 1.88), .06, WD, (0, 0, 0)), 0, (0, 0, 0)).rotation_euler = (PI / 2, 0, -1.9); o = bpy.context.view_layer.objects; d = bpy.data.objects[-1] if 0 else None
    for ob in list(bpy.data.objects):
        if ob.name.startswith("dr"): ob.location = (-.5 + .5 * math.cos(-1.9), .1 + .5 * math.sin(-1.9) * -1 + 0, .02); ob.rotation_euler = (PI / 2, 0, 1.9)
elif N == "window":
    frame_wall([(0, .8, .95, 1.15, "flat")]); [bx(x - .025, x + .025, -.03, .03, .8, 1.95, WD) for x in (-.45, 0, .45)]; [bx(-.475, .475, -.03, .03, z - .025, z + .025, WD) for z in (.83, 1.45, 1.92)]; bx(-.62, .62, -.27, .2, .7, .8, T, .015); bx(-.6, .6, -.2, .2, 1.95, 2.08, T)
    for q in (-1, 1): x = q * .74; bx(x - .24, x + .24, -.2, -.155, .8, 1.95, BL); [bx(x - .2, x + .2, -.215, -.195, .86 + k * .1, .92 + k * .1, BL) for k in range(11)]
    bx(-.42, .42, -.42, -.26, .8, .94, CL); leaf((0, -.34, 1.02), .16, 60, LF_, .07, .7); [leaf((x, -.34, 1.02), .05, 1, LF_, .05) for x in (-.25, .25)]; [dot(random.uniform(-.38, .38), -.36 + random.uniform(-.06, .06), random.uniform(1.0, 1.12), .035, random.choice((RD, PK)), 6) for _ in range(14)]
elif N == "archway":
    frame_wall([(0, -.02, 1.62, 2.14, "round")])
elif N == "half":
    wall(-1, 1, 0, .8, .26, A, [], (0, 0, 0)); bx(-1.004, 1.004, -.19, .19, .8, .92, T); bx(-1, 1, -.16, .16, 0, .12, T)
elif N == "column": column()
elif N == "gable":     # the triangle that closes a roof; stands on a 4-wide end wall
    prism(nm("g"), [(-2.05, 0), (2.05, 0), (0, 1.1)], .28, A, (0, 0, 0), rz=PI / 2); lathe(nm("o"), [(.2, -.2), (.3, -.2), (.3, .2), (.2, .2)], T, (0, 0, 0), 20).rotation_euler = (0, PI / 2, 0); [setattr(o, "location", (0, 0, .48)) for o in bpy.data.objects if o.name.startswith("o") and not o.name.startswith("ob")]; o = cyl(0, 0, 0, .3, .2, .2, P("pglass", (.16, .24, .3), .15), 20); o.rotation_euler = (0, PI / 2, 0); o.location = (-.15, 0, .48)
elif N == "roof":      # 2 along the ridge, spans 4
    tiles(2.0, 4, 1.18, .02, 2.0); [bx(x - .05, x + .05, -2.0, 2.0, -.02, .08, WD) for x in (-.9, 0, .9)]
elif N == "flat":
    bx(-1, 1, -1, 1, 0, .16, WD); [bx(-1, 1, y - .07, y + .07, -.12, 0, DW) for y in (-.66, 0, .66)]; bx(-1.02, 1.02, -1.02, 1.02, .16, .26, T)
elif N == "dome":      # sits on 4 x 4
    bx(-2.1, 2.1, -2.1, 2.1, 0, .22, T, .03); lathe(nm("dr"), [(1.75, 0), (1.75, .5), (1.86, .52), (1.86, .62), (1.7, .64)], A, (0, 0, .22), 40); lathe(nm("do"), [(1.7 * math.cos(a), 1.62 * math.sin(a)) for a in frange(0, PI / 2 - .02, 14)], RF, (0, 0, .86), 40)
    for k in range(12): a = k / 12 * math.tau; [rod((1.72 * math.cos(b0) * math.cos(a), 1.72 * math.cos(b0) * math.sin(a), .86 + 1.64 * math.sin(b0)), (1.72 * math.cos(b1) * math.cos(a), 1.72 * math.cos(b1) * math.sin(a), .86 + 1.64 * math.sin(b1)), .03, T, 6) for b0, b1 in ((0, .5), (.5, 1.0), (1.0, 1.5))]; o = bx(-.12, .12, 1.72, 1.79, .32, .66, P("pglass", (.16, .24, .3), .15)); o.rotation_euler = (0, 0, a); o.location = (-1.755 * math.sin(a), 1.755 * math.cos(a), .49)
    cyl(0, 0, 2.46, 2.62, .22, .16, T, 16); ball(0, 0, 2.76, .14, GD, 14); cyl(0, 0, 2.86, 3.25, .025, .005, GD, 8)
elif N == "awning":
    C = [RD, WT]; [prism(nm("aw"), [(0, 0), (1.5, -.42), (1.5, -.62), (1.47, -.62), (1.47, -.44), (0, -.04)], .222, C[i % 2], (-1 + .111 + i * .2222, -.0, .62), rz=-PI / 2) for i in range(9)]; [rod((x, 0, .1), (x, -1.45, .22), .02, WD, 6) for x in (-.95, .95)]
elif N == "floor":
    k = 0
    for i in range(4):
        x = -1; r = i
        for w in ((.7, .6, .7), (.4, .8, .8))[i % 2]: bx(x + .012, x + w - .012, -1 + i * .5 + .012, -.5 + i * .5 - .012, 0, .085 + random.random() * .012, A if (k * 7 + i) % 3 else T, .012); x += w; k += 1
    bx(-1, 1, -1, 1, 0, .06, T)
elif N == "steps":
    for i in range(4): bx(-1, 1, -.9 + i * .45, .9, i * .15, (i + 1) * .15, A if i % 2 else T, .012)
elif N == "stage":
    bx(-.98, .98, -.98, .98, 0, .42, DW); [bx(-1 + i * .25 + .008, -.75 + i * .25 - .008, -1, 1, .42, .5, WD, .006) for i in range(8)]; [bx(-1, 1, y - .02, y + .02, .3, .42, T) for y in (-.99, .99)]; [bx(x - .02, x + .02, -1, 1, .3, .42, T) for x in (-.99, .99)]
elif N == "fence":
    [(bx(x - .05, x + .05, -.05, .05, 0, .95, WD), prism4(x, 0, .95, .06, .08, WD)) for x in (-.95, 0, .95)]; [bx(-1, 1, -.025, .025, z - .04, z + .04, WD) for z in (.35, .75)]; [bx(-.95 + k * .19 - .03, -.95 + k * .19 + .03, -.045, -.02, .1, .84, WT) for k in range(11)]
elif N == "bench":
    bx(-1, 1, -.27, .27, .28, .37, T, .02)
    for q in (-1, 1): prism(nm("l"), [(-.2, 0), (.2, 0), (.2, .07), (.12, .11), (.12, .2), (.22, .28), (-.22, .28), (-.12, .2), (-.12, .11), (-.2, .07)], .16, A, (q * .72, 0, 0), rz=PI / 2)
elif N == "stool":
    cyl(0, 0, .26, .32, .24, .25, WD, 20); [rod((.17 * math.cos(a), .17 * math.sin(a), .27), (.24 * math.cos(a), .24 * math.sin(a), 0), .025, WD, 8) for a in (.5, 2.07, 3.64, 5.21)]; lathe(nm("cu"), [(.001, 0), (.22, .0), (.235, .04), (.2, .08), (.001, .085)], RD, (0, 0, .32), 20)
elif N == "table":
    cyl(0, 0, .66, .73, .62, .64, WD, 30); cyl(0, 0, .06, .66, .09, .06, DW, 12); [bx(-.4, .4, -.05, .05, 0, .09, DW, .02).__setattr__("rotation_euler", (0, 0, a)) for a in (0, PI / 2)]; lathe(nm("jg"), [(.001, 0), (.08, 0), (.11, .1), (.05, .22), (.07, .28)], CL, (.1, .15, .73), 16); cup(-.25, -.15, .73); cup(.3, -.2, .73, BL); cyl(-.15, .25, .73, .77, .15, .2, CL, 18); [ball(-.15 + .08 * math.cos(a), .25 + .08 * math.sin(a), .81, .05, m, 10) for a, m in ((0, RD), (2, YE), (4, GN))]
elif N == "longtable":
    bx(-1.45, 1.45, -.42, .42, .64, .72, WD, .02); [prism(nm("tr"), [(-.34, 0), (-.24, 0), (.0, .5), (.24, 0), (.34, 0), (.08, .64), (-.08, .64)], .08, WD, (x, 0, 0), rz=PI / 2) for x in (-1.1, 1.1)]; bx(-1.1, 1.1, -.03, .03, .25, .32, WD); bx(-1.0, 1.0, -.16, .16, .72, .728, RD)
    for x, y in ((-1.1, -.25), (-.5, .26), (.3, -.27), (1.0, .25)): cyl(x, y, .72, .735, .13, .15, WT, 18); cup(x + .22, y, .72, BZ)
    o = lathe(nm("br"), [(.001, 0), (.13, .02), (.15, .07), (.1, .13), (.001, .15)], P("pbread", (.8, .52, .24)), (-.1, 0, .73), 16); [cyl(x, 0, .73, .9, .025, .02, WT, 8) for x in (-.7, .65)]; [ball(x, 0, .94, .03, LIT, 8) for x in (-.7, .65)]
elif N == "rug":
    bx(-1.4, 1.4, -.95, .95, 0, .02, RD); bx(-1.28, 1.28, -.83, .83, .02, .026, YE); bx(-1.2, 1.2, -.75, .75, .026, .031, BL); bx(-1.05, 1.05, -.6, .6, .031, .036, RD)
    for x in (-.65, 0, .65):
        for r, m in ((.32, YE), (.23, BL), (.12, WT)): o = cyl(x, 0, .036, .04 + (.35 - r) * .02, r, r, m, 4 if r > .2 else 8)
    [bx(q * 1.4, q * 1.4 + q * .1 if q > 0 else q * 1.4, y - .012, y + .012, .002, .014, WT) if q > 0 else bx(-1.5, -1.4, y - .012, y + .012, .002, .014, WT) for q in (-1, 1) for y in frange(-.9, .9, 24)]
elif N == "cushions":
    for x, y, m, a in ((-.45, 0, BL, .3), (.35, -.25, RD, -.4), (.25, .42, YE, .9)): o = lathe(nm("cu"), [(.001, 0), (.3, .01), (.4, .08), (.32, .17), (.001, .2)], m, (x, y, 0), 22); ball(x, y, .2, .03, WT, 8)
elif N == "brazier":
    [rod((.36 * math.cos(a), .36 * math.sin(a), 0), (.14 * math.cos(a + .5), .14 * math.sin(a + .5), .75), .028, BZ, 8) for a in (0, 2.094, 4.189)]; [rod((.27 * math.cos(a), .27 * math.sin(a), .22), (.27 * math.cos(a + 2.094), .27 * math.sin(a + 2.094), .22), .014, BZ, 6) for a in (0, 2.094, 4.189)]; lathe(nm("bw"), [(.001, .0), (.16, .02), (.34, .16), (.4, .28), (.43, .3), (.4, .32), (.32, .2), (.001, .14)], BZ, (0, 0, .7), 28); [ball(random.uniform(-.24, .24), random.uniform(-.24, .24), .93 + random.random() * .05, .08, random.choice((DW, IR, LIT)), 7) for _ in range(16)]
    [lathe(nm("rg"), [(.05, -.012), (.07, 0), (.05, .012), (.035, 0), (.05, -.012)], BZ, (0, 0, 0), 14).__setattr__("location", (.43 * math.cos(a), .43 * math.sin(a), .9)) for a in (1, 3.1, 5.2)]
elif N == "lamp":
    cyl(0, 0, 0, .12, .2, .16, IR, 8); cyl(0, 0, .12, 2.0, .045, .03, IR, 10); bx(-.13, .13, -.13, .13, 2.0, 2.04, IR); [rod((x, y, 2.04), (x * 1.35, y * 1.35, 2.42), .012, IR, 5) for x in (-.11, .11) for y in (-.11, .11)]; lathe(nm("lt"), [(.001, 0), (.075, .02), (.1, .2), (.04, .3), (.001, .32)], LIT, (0, 0, 2.05), 12); prism4(0, 0, 2.42, .17, .2, IR); ball(0, 0, 2.66, .04, GD, 8); bx(-.28, .28, -.012, .012, 1.86, 1.885, IR)
elif N == "lanterns":
    [(cyl(x, 0, 0, 2.5, .05, .035, WD, 8), ball(x, 0, 2.54, .06, RD, 10)) for x in (-1.95, 1.95)]; f = lambda x: 2.42 - .42 * (1 - (x / 1.95) ** 2); X = frange(-1.95, 1.95, 17); [rod((a, 0, f(a)), (b, 0, f(b)), .008, DW, 4) for a, b in zip(X, X[1:])]
    for i, x in enumerate(frange(-1.45, 1.45, 5)): z = f(x) - .27; ball(x, 0, z, .17, (P("plit_r", (1, .3, .15), .4), P("plit_y", (1, .75, .3), .4))[i % 2], 16, .92); [cyl(x, 0, z + d, z + d + .03, .07, .07, GD, 12) for d in (.13, -.17)]; rod((x, 0, z + .16), (x, 0, f(x)), .006, DW, 4); cyl(x, 0, z - .32, z - .17, .012, .006, RD, 6)
elif N == "candles":
    cyl(0, 0, 0, .06, .22, .2, IR, 16); cyl(0, 0, .06, 1.25, .03, .02, IR, 8)
    for a, r, z in ((0, 0, 1.25), (0, .28, 1.05), (2.09, .28, 1.05), (4.19, .28, 1.05)): x, y = r * math.cos(a), r * math.sin(a); r and rod((0, 0, .9), (x, y, z), .015, IR, 6); cyl(x, y, z, z + .02, .07, .07, GD, 12); cyl(x, y, z + .02, z + .2, .03, .027, WT, 10); ball(x, y, z + .245, .03, LIT, 8, 1.6)
elif N == "tree":
    B = M("bark", (.4, .28, .18)); lathe(nm("tk"), [(.001, 0), (.2, 0), (.13, .2), (.1, .8), (.09, 1.3), (.05, 1.8)], B, (0, 0, 0), 12); [rod((0, 0, .95 + k * .1), (.55 * math.cos(a), .55 * math.sin(a), 1.65 + (k % 2) * .25), .045, B, 7) for k, a in enumerate((.3, 1.7, 3.0, 4.4, 5.5))]
    for c, r, n in (((0, 0, 2.15), .8, 620), ((.55, .1, 1.8), .5, 230), ((-.5, .3, 1.85), .52, 240), ((.05, -.55, 1.8), .5, 230), ((-.2, .1, 2.65), .5, 220)): leaf(c, r, n, LF_ if n > 235 else LF2, .13, .85, .7)
elif N == "lemon":
    lathe(nm("pt"), [(.001, 0), (.24, 0), (.32, .42), (.36, .44), (.36, .5), (.3, .5), (.28, .42)], CL, (0, 0, 0), 24); cyl(0, 0, .4, .44, .28, .28, EA, 18); cyl(0, 0, .4, 1.15, .045, .035, M("bark", (.4, .28, .18)), 8); leaf((0, 0, 1.45), .46, 480, LF_, .1, .95, .72); [ball(.42 * math.sin(b) * math.cos(a), .42 * math.sin(b) * math.sin(a), 1.45 + .42 * math.cos(b), .06, YE, 10, 1.2) for a, b in [(random.uniform(0, 6.28), random.uniform(.7, 2.4)) for _ in range(13)]]
elif N == "cypress":
    cyl(0, 0, 0, .5, .09, .07, M("bark", (.4, .28, .18)), 9); [leaf((0, 0, .7 + k * .36), .42 * math.sin(PI * (k + 1.6) / 9.6) + .06, 170, P("pcyp", (.13, .32, .14), .85), .12, 1.1, .75) for k in range(8)]
elif N == "flowers":
    lathe(nm("e"), [(.78, 0), (.9, 0), (.92, .2), (.8, .22), (.78, .16)], T, (0, 0, 0), 28); cyl(0, 0, .02, .17, .8, .78, EA, 24); leaf((0, 0, .2), .72, 260, LF2, .11, .22, .1)
    for i in range(46): a = random.uniform(0, 6.28); r = .72 * math.sqrt(random.random()); x, y = r * math.cos(a), r * math.sin(a); z = random.uniform(.36, .58); rod((x, y, .15), (x, y, z), .008, GN, 4); m = (RD, PK, YE, WT, P("pvio", (.5, .3, .75)))[i % 5]; [dot(x + .05 * math.cos(b), y + .05 * math.sin(b), z, .034, m, 6) for b in frange(0, 5.03, 5)]; dot(x, y, z + .02, .026, YE if m != YE else DW, 6)
elif N == "hedge":
    bx(-.94, .94, -.26, .26, .1, .82, P("pcyp", (.13, .32, .14), .85), .05); [leaf((x, 0, z), .3, 150, LF_, .1, 1.0, .85) for x in frange(-.78, .78, 6) for z in (.28, .66)]
elif N == "pergola":
    [bx(x - .06, x + .06, y - .06, y + .06, 0, 2.3, WD, .01) for x in (-.94, .94) for y in (-.94, .94)]; [bx(-1.15, 1.15, y - .05, y + .05, 2.3, 2.42, WD) for y in (-.94, .94)]; [bx(x - .035, x + .035, -1.15, 1.15, 2.42, 2.5, WD) for x in frange(-1, 1, 7)]
    for x, y in ((-.94, -.94), (.94, .94)): [leaf((x + random.uniform(-.08, .08), y + random.uniform(-.08, .08), z), .15, 22, LF_, .1) for z in frange(.2, 2.2, 7)]
    [leaf((random.uniform(-.9, .9), random.uniform(-.9, .9), 2.56), .34, 46, random.choice((LF_, LF2)), .12, .4, .2) for _ in range(12)]; [[dot(gx + random.uniform(-.05, .05), gy + random.uniform(-.05, .05), 2.3 - k * .045, .032, P("pvio", (.5, .3, .75)), 6) for k in range(6)] for gx, gy in ((-.5, .2), (.4, -.4), (.1, .6), (-.2, -.6), (.7, .3))]
elif N == "fountain":
    lathe(nm("bs"), [(1.12, 0), (1.2, 0), (1.2, .08), (1.1, .12), (1.1, .4), (1.2, .46), (1.2, .54), (1.0, .54), (.98, .1), (.001, .1)], T, (0, 0, 0), 40); cyl(0, 0, .3, .44, .98, .98, WAT, 36); lathe(nm("st"), [(.2, .1), (.22, .3), (.1, .5), (.13, .8), (.09, 1.0), (.5, 1.16), (.52, 1.2), (.48, 1.2), (.1, 1.08), (.08, 1.45), (.24, 1.55), (.22, 1.58), (.001, 1.52)], A, (0, 0, 0), 28); cyl(0, 0, 1.13, 1.18, .44, .46, WAT, 24)
    for k in range(8): a = k * PI / 4; pts = [(.5 + .16 * t, 1.2 - .85 * t * t + .02) for t in frange(0, 1, 5)]; [rod((p[0] * math.cos(a), p[0] * math.sin(a), p[1]), (q[0] * math.cos(a), q[0] * math.sin(a), q[1]), .016, P("pspray", (.85, .95, 1), .1), 5) for p, q in zip(pts, pts[1:])]
elif N == "pond":
    [ball(1.18 * math.cos(a) * random.uniform(.96, 1.04), .92 * math.sin(a) * random.uniform(.96, 1.04), .05, random.uniform(.13, .2), A if k % 3 else T, 8, .6) for k, a in enumerate(frange(0, 6.05, 24))]; o = cyl(0, 0, .02, .07, 1.1, 1.1, WAT, 36); o.scale = (1.02, .8, 1); [cyl(x, y, .072, .078, r, r, LF2, 10) for x, y, r in ((.4, .3, .15), (.62, .1, .11), (-.5, -.3, .16), (-.3, -.45, .1), (.1, -.35, .12))]
    for x, y in ((.4, .3), (-.5, -.3)): [dot(x + .05 * math.cos(a), y + .05 * math.sin(a), .11, .035, PK, 6, 1.5) for a in frange(0, 5.2, 6)]; ball(x, y, .13, .025, YE, 6)
    for k in range(9): a = random.uniform(2.0, 2.9); x, y = 1.0 * math.cos(a), .78 * math.sin(a); rod((x, y, 0), (x + random.uniform(-.08, .08), y, random.uniform(.6, 1.0)), .012, GN, 4)
elif N == "amphora":
    lathe(nm("am"), [(.001, 0), (.07, .0), (.08, .04), (.06, .07), (.19, .3), (.24, .5), (.2, .68), (.09, .8), (.075, .95), (.12, .98), (.11, 1.0), (.06, .98)], CL, (0, 0, 0), 28); [cyl(0, 0, z, z + .03, r, r, DW, 28) for z, r in ((.36, .218), (.56, .238), (.62, .226))]
    for q in (-1, 1): P_ = [(.08, .93), (.17, .93), (.2, .84), (.19, .7)]; [rod((q * a[0], 0, a[1]), (q * b[0], 0, b[1]), .018, CL, 7) for a, b in zip(P_, P_[1:])]
elif N == "shelf":
    bx(-.75, -.69, -.17, .17, 0, 1.9, WD); bx(.69, .75, -.17, .17, 0, 1.9, WD); bx(-.75, .75, .14, .17, 0, 1.9, DW); [bx(-.7, .7, -.16, .15, z, z + .035, WD) for z in (.08, .5, .92, 1.34)]; bx(-.8, .8, -.2, .19, 1.86, 1.94, WD, .015); [books(-.68, .68, -.11, z + .035, .34) for z in (.08, .5, .92, 1.34)]; ball(-.5, 0, 2.06, .12, BL, 14); lathe(nm("jj"), [(.001, 0), (.06, 0), (.09, .1), (.04, .18), (.05, .22)], CL, (.45, 0, 1.94), 14)
elif N == "lectern":
    bx(-.3, .3, -.24, .24, 0, .1, DW, .02); bx(-.09, .09, -.09, .09, .1, 1.0, WD); o = bx(-.34, .34, -.26, .26, -.03, .03, WD, .01); o.rotation_euler = (-.5, 0, 0) if 0 else (.45, 0, 0); o.location = (0, 0, 1.06)
    for q in (-1, 1): o = bx(-.13, .13, -.19, .19, 0, .03, WT); o.rotation_euler = (.45, q * -.08, 0); o.location = (q * .135, -.02, 1.11)
    bx(-.2, .2, -.1, -.08, .35, .8, GD)
elif N == "board":
    for q in (-1, 1): rod((q * .8, 0, 0), (q * .8, 0, 1.75), .035, WD, 8); rod((q * .8, .45, 0), (q * .8, .02, 1.3), .025, WD, 8)
    bx(-.85, .85, -.05, -.01, .6, 1.7, P("pboard", (.09, .17, .15), .9)); [bx(a, b, -.075, .0, c, d, WD) for a, b, c, d in ((-.9, .9, .55, .62), (-.9, .9, 1.68, 1.75), (-.9, -.83, .55, 1.75), (.83, .9, .55, 1.75))]; bx(-.5, .5, -.16, -.05, .54, .57, WD); txt("WHY?", -.3, -.052, 1.35, .34, WT, .004); CH = P("pchalk", (.9, .9, .82), .95)
    [rod((a[0], -.056, a[1]), (b[0], -.056, b[1]), .008, CH, 4) for a, b in (((.2, .8), (.7, .8)), ((.7, .8), (.45, 1.25)), ((.45, 1.25), (.2, .8)))]; cc = [(.45 + .15 * math.cos(a), .95 + .15 * math.sin(a)) for a in frange(0, math.tau, 17)]; [rod((a[0], -.056, a[1]), (b[0], -.056, b[1]), .006, CH, 4) for a, b in zip(cc, cc[1:])]; [rod((-.7, -.056, z), (-.7 + l, -.056, z), .007, CH, 4) for z, l in ((1.05, .6), (.93, .7), (.81, .45))]; bx(-.2, -.1, -.13, -.08, .57, .59, WT); bx(.2, .34, -.14, -.07, .57, .62, RD)
elif N == "globe":
    cyl(0, 0, 0, .06, .26, .22, DW, 20); cyl(0, 0, .06, .5, .05, .035, WD, 10); ball(0, 0, .95, .34, BL, 26); random.seed(5); LD = P("pland", (.55, .62, .28))
    for a, u, r in ((.2, .3, .17), (.6, .1, .15), (.45, -.3, .13), (2.2, .45, .2), (2.7, .3, .19), (3.2, .5, .16), (3.0, -.35, .1), (4.3, .3, .15), (4.6, -.1, .14), (4.8, -.4, .1), (5.4, .6, .12)): s = math.sqrt(1 - u * u); d = Vector((s * math.cos(a), s * math.sin(a), u)); o = ball(0, 0, 0, r, LD, 12, .16); o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); o.location = Vector((0, 0, .95)) + d * .335
    R_ = [(.4 * math.cos(a), .95 + .4 * math.sin(a)) for a in frange(-PI * .5, PI * .5, 15)]; [rod((a[0], 0, a[1]), (b[0], 0, b[1]), .016, BZ, 6) for a, b in zip(R_, R_[1:])]; rod((0, 0, .5), (0, 0, .6), .02, BZ); lathe(nm("rr"), [(.42, -.015), (.5, -.015), (.5, .015), (.42, .015), (.42, -.015)], WD, (0, 0, .95), 30); [rod((.46 * math.cos(a), .46 * math.sin(a), .94), (.2 * math.cos(a), .2 * math.sin(a), .06), .02, WD, 7) for a in (.8, 2.4, 3.9, 5.5)]
elif N == "telescope":
    [rod((0, 0, 1.0), (.42 * math.cos(a), .42 * math.sin(a), 0), .028, WD, 8) for a in (.52, 2.62, 4.71)]; cyl(0, 0, .97, 1.1, .06, .05, BZ, 12); L = [(-.45, .055, .055), (-.1, .07, .07), (.35, .085, .085)]
    def tube(a, b, r, m): o = cyl(0, 0, 0, b - a, r, r, m, 18); d = Vector((0, -math.cos(.6), math.sin(.6))); o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); o.location = Vector((0, 0, 1.18)) + d * a
    tube(-.55, -.1, .045, BZ); tube(-.12, .35, .062, RD); tube(.33, .85, .08, RD); [tube(a, a + .04, r, GD) for a, r in ((-.56, .055), (-.12, .072), (.32, .09), (.82, .092))]
elif N == "bell":
    [bx(x - .08, x + .08, -.08, .08, 0, 2.2, WD, .01) for x in (-.7, .7)]; bx(-.95, .95, -.09, .09, 2.1, 2.28, WD, .02); [rod((x, 0, 1.75), (x * .5, 0, 2.12), .04, WD, 6) for x in (-.7, .7)]; prism(nm("rf"), [(-.4, 2.28), (.4, 2.28), (0, 2.62)], 2.1, RF, (0, 0, 0), rz=PI / 2)
    lathe(nm("be"), [(.34, 0), (.36, .02), (.3, .1), (.25, .3), (.22, .45), (.12, .54), (.001, .56)], BZ, (0, 0, 1.4), 28); lathe(nm("be"), [(.33, 0), (.23, .3), (.001, .5)], DW, (0, 0, 1.4), 20); rod((0, 0, 1.95), (0, 0, 2.12), .03, IR); rod((0, 0, 1.75), (0, 0, 1.36), .02, IR); ball(0, 0, 1.36, .06, IR, 10); rod((0, 0, 1.3), (0, 0, .7), .012, YE, 5); ball(0, 0, .68, .035, YE, 8)
elif N == "drum":
    lathe(nm("dr"), [(.28, 0), (.36, .1), (.42, .4), (.36, .7), (.3, .8)], RD, (0, 0, 0), 28); cyl(0, 0, .78, .82, .33, .33, WT, 28); cyl(0, 0, 0, .03, .3, .3, WT, 24); [lathe(nm("rg"), [(r, z), (r + .025, z), (r + .025, z + .05), (r, z + .05)], GD, (0, 0, 0), 28) for r, z in ((.31, .74), (.29, .04))]; [rod((.34 * math.cos(a), .34 * math.sin(a), .74), (.31 * math.cos(a + (.26 if k % 2 else -.26)), .31 * math.sin(a + (.26 if k % 2 else -.26)), .08), .012, YE, 5) for k, a in enumerate(frange(0, 5.9, 16))]; rod((-.2, -.1, .85), (.2, .12, .87), .02, WD, 7); rod((-.12, .18, .85), (.22, -.12, .89), .02, WD, 7)
elif N == "swing_f":   # the frame; the seat is a piece of its own so that it can swing
    for q in (-1, 1): [rod((q * 1.1, y, 0), (q * .95, 0, 2.6), .06, WD, 8) for y in (-.7, .7)]; rod((q * 1.06, -.36, 1.2), (q * 1.06, .36, 1.2), .035, WD, 6)
    rod((-1.2, 0, 2.6), (1.2, 0, 2.6), .07, WD, 10); [ball(x, 0, 2.6, .1, YE, 10) for x in (-1.24, 1.24)]; [rod((x, 0, 2.5), (x, 0, 2.6), .1, DW, 8) for x in (-.36, .36)]
elif N == "swing_s":   # hangs from 0,0,0
    [rod((x, 0, 0), (x, 0, -2.2), .014, YE, 6) for x in (-.36, .36)]; bx(-.44, .44, -.16, .16, -2.24, -2.19, WD, .01)
elif N == "blanket":   # the bouncing cloth
    [(cyl(x, y, 0, .85, .05, .04, WD, 8), ball(x, y, .88, .07, RD, 10)) for x in (-1.05, 1.05) for y in (-1.05, 1.05)]; n = 12; bm = bmesh.new(); f = lambda x, y: .72 - .3 * (1 - x * x) * (1 - y * y); Vv = [[bm.verts.new((x, y, f(x, y))) for x in frange(-1, 1, n)] for y in frange(-1, 1, n)]; bma = bmesh.new(); Va = [[bma.verts.new((x, y, f(x, y) + .004)) for x in frange(-1, 1, n)] for y in frange(-1, 1, n)]
    for i in range(n - 1):
        for j in range(n - 1): (bm.faces.new((Vv[i][j], Vv[i][j + 1], Vv[i + 1][j + 1], Vv[i + 1][j])) if (i // 2 + j // 2) % 2 else bma.faces.new((Va[i][j], Va[i][j + 1], Va[i + 1][j + 1], Va[i + 1][j])))
    mesh_from_bm(nm("bl"), bm, BL); mesh_from_bm(nm("bl"), bma, WT); [rod((x * .98, y * .98, .7), (x * 1.05, y * 1.05, .8), .02, YE, 5) for x in (-1, 1) for y in (-1, 1)]; E = frange(-1, 1, 9); [rod((a, y, .71), (b, y, .71), .025, YE, 5) for a, b in zip(E, E[1:]) for y in (-1, 1)]; [rod((x, a, .71), (x, b, .71), .025, YE, 5) for a, b in zip(E, E[1:]) for x in (-1, 1)]
elif N == "catapult":
    [bx(x - .08, x + .08, -1.1, 1.1, 0, .16, WD, .01) for x in (-.5, .5)]; [bx(-.58, .58, y - .08, y + .08, .1, .24, WD, .01) for y in (-.95, .95)]; [cyl(0, 0, 0, .1, .2, .2, DW, 18).__setattr__("rotation_euler", (0, PI / 2, 0)) for _ in range(1)]
    for q in (-1, 1): [rod((q * .5, y, .12), (q * .5, 0, .72), .05, WD, 7) for y in (-.6, .6)]; o = cyl(0, 0, 0, .08, .22, .22, DW, 20); o.rotation_euler = (0, PI / 2, 0); o.location = (q * .64 - .04, .75, .22); o = cyl(0, 0, 0, .08, .22, .22, DW, 20); o.rotation_euler = (0, PI / 2, 0); o.location = (q * .64 - .04, -.75, .22)
    rod((-.6, 0, .72), (.6, 0, .72), .05, IR, 10); [lathe(nm("tw"), [(.09, -.14), (.12, 0), (.09, .14)], YE, (0, 0, 0), 12)] and None
elif N == "catapult_s":   # the arm, pivots at 0,0,0; the cup at -Y
    bx(-.09, .09, -1.15, .75, -.05, .05, WD, .015); lathe(nm("cp"), [(.001, 0), (.3, .02), (.38, .14), (.34, .14), (.26, .06), (.001, .05)], BZ, (0, -1.15, .04), 22); bx(-.2, .2, .55, .95, -.2, .14, IR, .02)
elif N == "chess":
    cyl(0, 0, 0, .1, .28, .26, A, 20); cyl(0, 0, .1, .6, .1, .08, A, 14); bx(-.42, .42, -.42, .42, .6, .68, T, .015); [bx(-.32 + i * .08, -.24 + i * .08, -.32 + j * .08, -.24 + j * .08, .68, .684, DW if (i + j) % 2 else WT) for i in range(8) for j in range(8)]; [cyl(-.28 + i * .08, y, .684, .684 + (.09 if abs(y) < .25 else .13), .026, .012, m, 8) for i in range(8) for y, m in ((-.28, WT), (-.2, WT), (.2, DW), (.28, DW)) if random.random() < .72]
    for q in (-1, 1): cyl(0, q * .85, 0, .37, .18, .22, A, 18)
elif N == "flag":
    cyl(0, 0, 0, .16, .24, .2, T, 16); cyl(0, 0, .16, 3.4, .04, .025, WD, 8); ball(0, 0, 3.45, .07, GD, 10); n = 10; bm = bmesh.new(); V_ = [[bm.verts.new((.03 + i * .12, .07 * math.sin(i * 1.1), 3.3 - j * .8 * (1 - .35 * i / n))) for j in (0, 1)] for i in range(n)]; [bm.faces.new((a[0], a[1], b[1], b[0])) for a, b in zip(V_, V_[1:])]; mesh_from_bm(nm("fl"), bm, RD)
    rod((.4, -.045, 2.95), (.62, -.05, 2.95), .03, YE, 5)
elif N == "plinth":
    bx(-.42, .42, -.42, .42, 0, .12, T, .02); bx(-.34, .34, -.34, .34, .12, .78, A); bx(-.42, .42, -.42, .42, .78, .9, T, .02)
elif N == "tent":
    [rod((x, y, 0), (x * .06, y * .06, 2.3), .03, WD, 6) for x in (-1.2, 1.2) for y in (-1.2, 1.2)]; C = [YE, WT]
    for k in range(4):
        if k == 0: continue
        a = -PI / 2 + k * PI / 2; c, s = math.cos(a), math.sin(a); L = lambda u, z: ((c * 1 - s * u) * (1 - z / 2.25) * 1.22, (s * 1 + c * u) * (1 - z / 2.25) * 1.22, z)
        for i in range(6): u0, u1 = -1 + i / 3, -1 + (i + 1) / 3; bm = bmesh.new(); q = [bm.verts.new(L(u, z)) for u, z in ((u0, .02), (u1, .02), (u1, 2.15), (u0, 2.15))]; bm.faces.new(q); mesh_from_bm(nm("te"), bm, C[i % 2])
    ball(0, 0, 2.36, .08, RD, 10)
elif N == "chest_b":
    bx(-.45, .45, -.28, .28, .06, .42, WD, .015); [bx(x - .035, x + .035, -.3, .3, .04, .43, IR) for x in (-.32, .32)]; [bx(a - .05, a + .05, b - .05, b + .05, 0, .08, DW) for a in (-.4, .4) for b in (-.22, .22)]; bx(-.4, .4, -.23, .23, .3, .4, DW); bx(-.07, .07, -.32, -.27, .27, .42, GD)
    [ball(random.uniform(-.32, .32), random.uniform(-.16, .16), .41, .05, GD, 8, .5) for _ in range(22)]
elif N == "chest_l":   # the lid, hinged at 0,0,0 (back edge)
    prism(nm("ld"), [(0, 0), (.56, 0), (.54, .09), (.42, .17), (.28, .2), (.14, .17), (.02, .09)], .92, WD, (0, 0, 0), rz=-PI / 2); [prism(nm("lb"), [(-.01, 0), (.575, 0), (.555, .1), (.43, .185), (.28, .215), (.13, .185), (.005, .1)], .07, IR, (x, 0, 0), rz=-PI / 2) for x in (-.32, .32)]; bx(-.06, .06, -.6, -.55, -.08, .06, GD)
elif N == "bed":
    [bx(x - .05, x + .05, y - .05, y + .05, 0, h, WD, .01) for x in (-.55, .55) for y, h in ((-.95, .55), (.95, .95))]; bx(-.55, .55, -.95, .95, .2, .3, WD); bx(-.55, .55, .93, .98, .3, .85, WD); bx(-.55, .55, -.98, -.93, .3, .48, WD); bx(-.5, .5, -.9, .9, .3, .42, WT, .05); bx(-.54, .54, -.92, .35, .36, .47, BL, .05); bx(-.54, .54, .2, .42, .4, .49, YE, .03); bx(-.34, .34, .5, .84, .41, .55, WT, .06)
elif N == "hearth":
    bx(-.8, .8, -.35, .35, 0, .3, A, .02); [bx(q * .8 - (.24 if q > 0 else 0), q * .8 + (0 if q > 0 else .24), -.3, .35, .3, 1.15, A) for q in (-1, 1)]; bx(-.86, .86, -.36, .36, 1.15, 1.32, T, .02); prism(nm("hd"), [(-.74, 1.32), (.74, 1.32), (.34, 2.3), (-.34, 2.3)], .5, A, (0, .1, 0)); bx(-.34, .34, -.15, .35, 2.3, 3.0, A); bx(-.56, .56, .2, .3, .3, 1.15, DW)
    [rod((-.35 + k * .1, -.18, .36 + (k % 3) * .06), (.35 - k * .08, .12, .38 + (k % 2) * .1), .05, DW, 7) for k in range(5)]; [ball(random.uniform(-.3, .3), random.uniform(-.12, .1), .38 + random.random() * .08, .05, LIT, 6) for _ in range(12)]; lathe(nm("pt"), [(.001, .0), (.16, .03), (.2, .16), (.15, .28), (.18, .31)], IR, (0, -.02, .62), 18); rod((0, -.02, .9), (0, -.02, 1.15), .012, IR, 5)
elif N == "barrel":
    lathe(nm("ba"), [(.001, 0), (.27, 0), (.34, .22), (.36, .42), (.34, .62), (.27, .84), (.25, .84), (.24, .8), (.001, .8)], WD, (0, 0, 0), 24); [lathe(nm("ho"), [(r, z), (r + .012, z), (r + .012, z + .05), (r, z + .05)], IR, (0, 0, 0), 24) for r, z in ((.302, .1), (.35, .27), (.35, .54), (.302, .7))]
elif N == "portal":    # a door set against the wall of a house: frame, leaf with nails, step, lamp, a small awning
    bx(-.72, .72, -.42, .05, 0, .12, T, .02); [bx(q * .56 - .1, q * .56 + .1, -.16, .06, .1, 2.02, T, .015) for q in (-1, 1)]; bx(-.76, .76, -.2, .06, 2.0, 2.2, T, .02); bx(-.86, .86, -.27, .06, 2.2, 2.28, T, .015); bx(-.47, .47, -.02, .03, .12, 2.0, DW)
    [bx(-.46 + k * .186, -.46 + k * .186 + .175, -.08, -.02, .13, 1.98, BL) for k in range(5)]; [bx(-.45, .45, -.1, -.07, z - .05, z + .05, WD) for z in (.45, 1.65)]; [dot(-.36 + i * .18, -.105, z, .022, IR) for i in range(5) for z in (.45, 1.65)]; lathe(nm("rg"), [(.055, -.012), (.07, 0), (.055, .012), (.045, 0), (.055, -.012)], GD, (0, 0, 0), 14).__setattr__("location", (.3, -.12, 1.02)); [o.__setattr__("rotation_euler", (PI / 2, 0, 0)) for o in bpy.data.objects if o.name.startswith("rg")]
    rod((.86, .03, 1.75), (.86, -.22, 1.85), .02, IR); bx(.79, .93, -.29, -.15, 1.58, 1.8, LIT, .02); prism4(.86, -.22, 1.8, .1, .1, IR); bx(.78, .94, -.3, -.14, 1.55, 1.58, IR)
elif N == "key":
    lathe(nm("kr"), [(.07, -.018), (.095, 0), (.07, .018), (.05, 0), (.07, -.018)], GD, (0, 0, 0), 18); [o.__setattr__("rotation_euler", (PI / 2, 0, 0)) for o in bpy.data.objects]; rod((0, 0, -.07), (0, 0, -.36), .016, GD, 8); bx(0, .09, -.012, .012, -.35, -.31, GD); bx(0, .065, -.012, .012, -.28, -.25, GD)
elif N == "page":
    bx(-.13, .13, -.17, .17, 0, .035, RD, .008); bx(-.12, .12, -.16, .16, .006, .03, WT); bx(-.09, .09, -.07, -.045, .035, .038, GD); bx(-.06, .06, .02, .04, .035, .038, GD)
else: raise SystemExit("unknown " + N)
os.makedirs("/tmp/pc", exist_ok=True); finish(f"/tmp/pc/{N}.glb", 10)
