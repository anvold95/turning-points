"""Paris, 1943, in game units (a person is 1.45): the inside of the cafe and its glazed terrace, a bicycle in parts, a bicycle taxi, pigeons, a road block.
python3.11 blender/paris43.py NAME -> /tmp/pc/NAME.glb.  Front = -Y.  bm_a = canopy / paint of a bicycle, bm_t = joinery: chosen in the game."""
import sys, os
_W = sys.argv[1]; sys.argv[1] = "x"
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "wheels.py")).read().split('WF, WR, TR, R0 =')[0]); N = _W
_bx = bx
def bx(*a, **k):
    o = _bx(*a, **k)
    for m in o.modifiers: m.segments = 1
    return o
def pipe(P_, r, m, seg=10):
    c = bpy.data.curves.new(nm("cu"), "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 1 if r < .03 else 2; s = c.splines.new("BEZIER"); s.bezier_points.add(len(P_) - 1); s.resolution_u = 2 if len(P_) > 7 else 3
    if r < .013: c.bevel_resolution = 0
    for b, p in zip(s.bezier_points, P_): b.co = p; b.handle_left_type = b.handle_right_type = "AUTO"
    o = bpy.data.objects.new(nm("cu"), c); link(o); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o, do_unlink=True); me.materials.clear(); me.materials.append(m); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); return link(bpy.data.objects.new(nm("pi"), me))
MOL = P("p4mole", (.42, .07, .06), .55); MAH = P("p4mah", (.27, .11, .05), .4); BRS = P("p4brass", (.80, .58, .22), .3, .8); ZN = P("p4zinc", (.62, .66, .68), .3, .6); MIR = P("p4mir", (.74, .82, .84), .12, .1); GLB = P("plitw", (1, .96, .8), .2); T1 = P("p4tile1", (.86, .82, .72), .6); T2 = P("p4tile2", (.30, .17, .13), .6); CRM = P("p4cream", (.90, .84, .70), .85); OCH = P("p4och", (.74, .55, .30), .85); MBL = P("p4marb", (.90, .89, .86), .35); CAN = P("p4cane", (.80, .62, .36), .75); BEN = P("p4bent", (.36, .19, .09), .45); STO = P("p4stove", (.10, .10, .11), .5, .3); PAPR = P("p4paper", (.88, .84, .74), .9); BLKB = P("p4board", (.08, .10, .09), .9)
def turned(x, y, z, pr, m, k=16): return lathe(nm("tu"), pr, m, (x, y, z), k)
def place(L, x, y, a=0, z=0):
    bpy.context.view_layer.update()
    for o in L: o.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, "Z") @ o.matrix_world
def made(fn):
    b = set(bpy.data.objects); fn(); return [o for o in bpy.data.objects if o not in b]
def bentwood():
    """the bistro chair: a round seat of cane, one bent hoop for the back and an inner loop, splayed legs, a ring that ties them"""
    turned(0, 0, 0, [(.001, .435), (.165, .435), (.17, .45), (.001, .455)], CAN, 18); pipe([(math.cos(i / 10 * math.tau) * .178, math.sin(i / 10 * math.tau) * .178, .442) for i in range(11)], .017, BEN, 6)
    pipe([(-.165, .20, 0), (-.150, .155, .44), (-.150, .20, .70), (-.09, .235, .865), (.09, .235, .865), (.150, .20, .70), (.150, .155, .44), (.165, .20, 0)], .014, BEN, 6)
    pipe([(-.09, .165, .45), (-.092, .20, .66), (-.04, .222, .775), (.04, .222, .775), (.092, .20, .66), (.09, .165, .45)], .010, BEN, 6)
    for s in (-1, 1): pipe([(s * .125, -.115, .44), (s * .14, -.13, .25), (s * .165, -.165, 0)], .014, BEN, 6)
    pipe([(math.cos(i / 8 * math.tau) * .135, math.sin(i / 8 * math.tau) * .135, .20) for i in range(9)], .008, BEN, 6)
def bistro(cups=2):
    turned(0, 0, 0, [(.001, .675), (.285, .675), (.30, .685), (.30, .705), (.285, .712), (.001, .712)], MBL, 24); pipe([(math.cos(i / 12 * math.tau) * .302, math.sin(i / 12 * math.tau) * .302, .695) for i in range(13)], .008, BRS, 6)
    turned(0, 0, 0, [(.001, .675), (.10, .665), (.035, .62), (.022, .50), (.034, .42), (.022, .34), (.03, .14), (.05, .10), (.001, .09)], STO, 12)
    for k in range(3): a = k * math.tau / 3 + .3; pipe([(0, 0, .13), (math.cos(a) * .12, math.sin(a) * .12, .10), (math.cos(a) * .22, math.sin(a) * .22, .015), (math.cos(a) * .26, math.sin(a) * .26, .02)], .016, STO, 6)
    for i in range(cups):
        a = 2.2 + i * 2.7; x, y = math.cos(a) * .16, math.sin(a) * .16; turned(x, y, .712, [(.001, 0), (.055, .004), (.06, .012), (.001, .010)], WT, 12); turned(x, y, .722, [(.001, 0), (.022, 0), (.036, .045), (.031, .045), (.02, .01), (.001, .008)], WT, 12)
    if cups: turned(.02, .02, .712, [(.001, 0), (.045, 0), (.05, .02), (.04, .02), (.001, .012)], MAH, 12)
def bottle(x, y, z, m, h=.24, r=.032): turned(x, y, z, [(.001, 0), (r, 0), (r, h * .55), (r * .35, h * .74), (r * .35, h * .96), (r * .45, h), (.001, h)], m, 7)
BOT = [P("p4b1", (.08, .24, .12), .2), P("p4b2", (.40, .16, .05), .2), P("p4b3", (.72, .55, .20), .25), P("p4b4", (.55, .10, .10), .25), P("p4b5", (.80, .84, .80), .15)]
W2 = 7.6; DT = 2.95; DR = 6.15; HR = 2.86; B = 16 / 7; DOOR = .95
if N == "cafe_t":
    # the glazed terrace. Joinery bm_t: a panelled dado, posts with little capitals, glazing bars, a row of transom lights; a double door that stands open
    bx(-W2, W2, -DT, .02, -.02, .012, T1); [bx(-W2, W2, y - .012, y + .012, .010, .014, T2) for y in frange(-DT + .3, -.1, 7)]; [bx(x - .012, x + .012, -DT, 0, .010, .0145, T2) for x in frange(-W2 + .3, W2 - .3, 26)]
    H = 2.62; PX = [-7.55, -5.9, -4.25, -2.6, -DOOR, DOOR, 2.6, 4.25, 5.9, 7.55]
    def pane(P0, P1, side=None):
        """one bay from u0 to u1, along the front or along a side"""
        def b(u0, u1, d0, d1, z0, z1, m, bev=0): return bx(u0, u1, -DT + d0, -DT + d1, z0, z1, m, bev) if side is None else bx(side * W2 - d1 if side > 0 else -W2 + d0, side * W2 - d0 if side > 0 else -W2 + d1, u0, u1, z0, z1, m, bev)
        u0, u1 = P0 + .05, P1 - .05; b(u0, u1, -.02, .05, .02, .62, T, .01); w = (u1 - u0) / 2
        for k in (0, 1): b(u0 + k * w + .07, u0 + (k + 1) * w - .07, -.035, -.015, .13, .52, T, .012)
        b(u0, u1, -.045, .07, .61, .665, T, .01); b(u0, u1, 0, .01, .66, H - .1, GLS); b(u0, u1, -.02, .035, 1.98, 2.03, T, .006); b((u0 + u1) / 2 - .014, (u0 + u1) / 2 + .014, -.012, .025, .66, 1.98, T)
        for k in range(1, 4): x = u0 + (u1 - u0) * k / 4; b(x - .011, x + .011, -.012, .025, 2.02, H - .1, T)
        b(u0, u1, -.03, .045, H - .12, H, T, .008); return b
    for i in range(len(PX) - 1):
        if PX[i] == -DOOR: bx(-DOOR + .05, DOOR - .05, -DT - .02, -DT + .035, 2.10, 2.16, T, .008); bx(-DOOR + .05, DOOR - .05, -DT, -DT + .01, 2.16, H - .1, GLS); [bx(x - .011, x + .011, -DT - .012, -DT + .025, 2.16, H - .1, T) for x in (-.45, 0, .45)]; bx(-DOOR, DOOR, -DT - .03, -DT + .045, H - .12, H, T, .008); continue
        pane(PX[i], PX[i + 1])
    for x in PX:
        bx(x - .055, x + .055, -DT - .05, -DT + .06, 0, H, T, .012); bx(x - .08, x + .08, -DT - .075, -DT + .08, 0, .14, T, .012); bx(x - .075, x + .075, -DT - .07, -DT + .075, H - .20, H - .12, T, .015)
    for s in (-1, 1):
        for a, b_ in ((-DT + .06, -1.5), (-1.5, -.04)): pane(a, b_, s)
        bx(s * W2 - .055, s * W2 + .055, -1.55, -1.45, 0, H, T, .012)
        # the two leaves of the door, folded back against the glass: brass handles and a kick plate
        L = made(lambda: (bx(0, .86, -.022, .022, .02, .60, T, .008), bx(.08, .78, -.032, .032, .12, .50, T, .012), bx(0, .07, -.022, .022, .6, 2.08, T), bx(.79, .86, -.022, .022, .6, 2.08, T), bx(0, .86, -.022, .022, 2.0, 2.08, T), bx(.07, .79, -.004, .004, .6, 2.0, GLS), bx(.42, .445, -.012, .012, .6, 2.0, T), bx(.02, .84, -.03, .03, .03, .09, BRS), pipe([(.75, -.02, .92), (.75, -.075, .95), (.75, -.075, 1.20), (.75, -.02, 1.23)], .011, BRS, 6)))
        bpy.context.view_layer.update()
        for o in L: o.matrix_world = Matrix.Translation((s * (DOOR - .06), -DT + .05, 0)) @ Matrix.Rotation(math.radians(80 if s > 0 else 100), 4, "Z") @ o.matrix_world
    # the roof: boards below, a moulded edge, zinc on top; globes hang under it
    bx(-W2 - .06, W2 + .06, -DT - .1, .06, H, H + .07, CRM, .01); bx(-W2 - .16, W2 + .16, -DT - .20, .06, H + .07, H + .13, T, .015); bx(-W2 - .22, W2 + .22, -DT - .27, .06, H + .13, H + .19, T, .02); [bx(x - .03, x + .03, -DT, 0, H - .05, H, CRM, .01) for x in PX]
    # the awning: striped canvas on iron arms, its edge cut in scallops
    y0, z0, y1, z1 = -DT - .10, H - .02, -DT - 1.55, H - .52; n = 60; V = []; F = []
    for k in range(n + 1):
        x = -W2 - .1 + (2 * W2 + .2) * k / n
        for t in (0, .5, 1): V.append((x, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t - math.sin(t * PI) * .045))
        for q in range(2): V.append((x, y1 - .012, z1 - (.02 if q == 0 else .27 + .07 * abs(math.sin(k * PI / 4)) )))
    for k in range(n):
        for j in range(4): a = k * 5 + j; F.append((a, a + 5, a + 6, a + 1))
    me = bpy.data.meshes.new(nm("aw")); me.from_pydata(V, [], F); me.materials.append(A); o = link(bpy.data.objects.new(nm("aw"), me)); q = o.modifiers.new("s", "SOLIDIFY"); q.thickness = .014
    [rod((x, -DT - .06, 1.86), (x, y1 + .02, z1), .013, STO, 6) for x in (-7.5, -4.25, -DOOR - .02, DOOR + .02, 4.25, 7.5)]; rod((-W2 - .1, y1, z1), (W2 + .1, y1, z1), .016, STO, 6)
    for x in (-6.7, -5.05, -3.4, 3.4, 5.05, 6.7, -1.75, 1.75): rod((x, -1.5, H), (x, -1.5, 2.36), .008, BRS, 6); turned(x, -1.5, 2.33, [(.02, .06), (.045, .05), (.05, .03), (.02, .02)], BRS, 12); ball(x, -1.5, 2.24, .125, GLB, 14)
    for x in (-6.55, -4.95, -3.3, 3.3, 4.95, 6.55):
        place(made(bistro), x, -1.75)
        for a in (0, PI): place(made(bentwood), x + math.cos(a) * .52, -1.75 + math.sin(a) * .1, a - PI / 2 + PI)
elif N == "cafe_i":
    # ---- the room behind the arches: tiles, panelling, mirrors, red moleskin, the zinc, the stove Sartre came for
    X = 7.42; y0, y1 = .42, DR
    k = 0
    for i in range(30):
        for j in range(12):
            if (i + j) % 2: x = -X + i * .4947; y = y0 + j * .478; bx(x, x + .4947, y, y + .478, .0, .0125, T2)
    bx(-X, X, y0 - .45, y1, -.02, .010, T1)
    bx(-X, X, y1 - .04, y1 + .02, 0, HR, OCH); [bx(s * X - .03, s * X + .03, y0, y1, 0, HR, OCH) for s in (-1, 1)]; bx(-X, X, y0 - .02, y1, HR, HR + .05, CRM)
    # ceiling: beams with a moulding, a cornice all round
    for y in (1.9, 4.05): bx(-X, X, y - .12, y + .12, HR - .16, HR, CRM, .02); bx(-X, X, y - .16, y + .16, HR - .05, HR, CRM, .015)
    for x in (-3.75, 0, 3.75): bx(x - .10, x + .10, y0, y1, HR - .13, HR, CRM, .02)
    for a, b_ in ((.10, .10), (.17, .05)): bx(-X, X, y1 - a, y1, HR - b_ - .06, HR - b_ + .04, CRM, .015); [bx(s * X - (a if s > 0 else 0), s * X + (0 if s > 0 else a), y0, y1, HR - b_ - .06, HR - b_ + .04, CRM, .015) for s in (-1, 1)]
    # dado panelling
    def dado(u0, u1, side):
        n = max(1, round((u1 - u0) / .62)); w = (u1 - u0) / n
        def b(a, c, d0, d1, z0, z1, m, bev=0): return bx(a, c, y1 - .04 - d1, y1 - .04 - d0, z0, z1, m, bev) if side == 0 else bx(*sorted((side * (X - .03 - d0), side * (X - .03 - d1))), a, c, z0, z1, m, bev)
        b(u0, u1, 0, .025, 0, .92, MAH); b(u0, u1, 0, .055, .90, .95, MAH, .012); b(u0, u1, 0, .04, 0, .12, MAH, .01)
        for i in range(n): b(u0 + i * w + .06, u0 + (i + 1) * w - .06, .02, .04, .2, .82, MAH, .014)
    dado(-X, X, 0); dado(y0, y1, -1); dado(y0, y1, 1)
    def mirror(c, w, z0, z1, side=0):
        def b(a, q, d0, d1, za, zb, m, bev=0): return bx(a, q, y1 - .04 - d1, y1 - .04 - d0, za, zb, m, bev) if side == 0 else bx(*sorted((side * (X - .03 - d0), side * (X - .03 - d1))), a, q, za, zb, m, bev)
        b(c - w / 2, c + w / 2, .0, .015, z0, z1, MIR); [b(c + s * w / 2 - .035, c + s * w / 2 + .035, 0, .05, z0 - .05, z1 + .05, MAH, .012) for s in (-1, 1)]; b(c - w / 2 - .03, c + w / 2 + .03, 0, .05, z0 - .05, z0 + .02, MAH, .012); b(c - w / 2 - .06, c + w / 2 + .06, 0, .07, z1 - .01, z1 + .08, MAH, .015); b(c - w / 2, c + w / 2, 0, .024, z1 - .045, z1 - .03, BRS)
    [mirror(x, 1.35, 1.12, 2.25) for x in (1.55, 3.25, 4.95, 6.60)]; [mirror(y, 1.3, 1.12, 2.25, 1) for y in (1.55, 3.05, 4.55)]; mirror(-4.35, 3.9, 1.72, 2.42)
    # benches of red moleskin, buttoned, on mahogany boxes
    def bench(u0, u1, side):
        L = u1 - u0
        def f():
            bx(0, L, -.50, 0, 0, .30, MAH, .01); bx(.02, L - .02, -.52, -.08, .29, .42, MOL, .045); bx(0, L, -.13, -.02, .42, .92, MOL, .04); bx(0, L, -.15, 0, .92, .97, MAH, .015); [ball(.2 + i * .28, -.135, .68, .012, BRS, 6) for i in range(int((L - .2) / .28))]; [bx(x - .03, x + .03, -.53, 0, 0, .97, MAH, .012) for x in (0, L)]
        o = made(f); place(o, u0, y1 - .10) if side == 0 else place(o, X - .09, u1, -PI / 2)
    bench(.75, 7.0, 0); bench(1.0, 5.2, 1)
    for x in (1.55, 3.25, 4.95): place(made(bistro), x, y1 - .92); place(made(bentwood), x - .05, y1 - 1.45, PI)
    for y in (1.6, 3.1): place(made(bistro), X - .95, y); place(made(bentwood), X - 1.48, y, PI / 2)
    for x, y in ((2.6, 2.6), (4.35, 2.55), (-2.0, 1.75), (-6.3, 1.55)): place(made(bistro), x, y); [place(made(bentwood), x + math.cos(a) * .52, y + math.sin(a) * .52, a - PI / 2) for a in (.4, .4 + PI)]
    # the bar: panelled mahogany, a rounded zinc top, brass foot rail; a corner that turns to the wall
    BX0, BX1, BY = -7.0, -1.6, 4.35
    bx(BX0, BX1, BY, BY + .42, 0, .84, MAH, .015); bx(BX1 - .42, BX1, BY + .42, y1 - .6, 0, .84, MAH, .015); n = 8; w = (BX1 - BX0) / n
    for i in range(n): bx(BX0 + i * w + .06, BX0 + (i + 1) * w - .06, BY - .02, BY + .01, .18, .72, MAH, .016); bx(BX0 + i * w - .035, BX0 + i * w + .035, BY - .04, BY + .01, .05, .84, MAH, .012)
    z = loft([(BX0 - .06, .31, .84, .92, 5, 0), (BX1 + .06, .31, .84, .92, 5, 0)], ZN, 20); bpy.context.view_layer.update(); z.matrix_world = Matrix.Translation((0, BY + .20, 0)) @ Matrix.Rotation(-PI / 2, 4, "Z"); bx(BX1 - .48, BX1 + .08, BY + .2, y1 - .55, .84, .92, ZN, .03)
    pipe([(BX0, BY - .14, .17), (BX1 + .1, BY - .14, .17), (BX1 + .15, BY - .05, .17), (BX1 + .15, y1 - .7, .17)], .02, BRS, 8); [rod((x, BY - .14, .17), (x, BY, .13), .013, BRS, 6) for x in frange(BX0 + .2, BX1 - .2, 5)]
    # shelves with bottles before the long mirror; the percolator, glasses, a rack of cups
    bx(-6.4, -2.3, y1 - .36, y1 - .04, 0, .98, MAH, .012); bx(-6.45, -2.25, y1 - .40, y1 - .04, .98, 1.02, MBL, .01); [bx(-6.3, -2.4, y1 - .24, y1 - .06, z, z + .025, MAH) for z in (1.38, 1.68)]; [bx(x - .02, x + .02, y1 - .25, y1 - .04, 1.02, 1.7, MAH) for x in (-6.3, -4.35, -2.4)]
    rn = random.Random(4)
    for z in (1.02, 1.405):
        for i in range(24):
            if rn.random() < .86: bottle(-6.15 + i * .158, y1 - .16, z, BOT[rn.randrange(5)], rn.uniform(.22, .31), rn.uniform(.028, .038))
    for i in range(14): turned(-6.1 + i * .27, y1 - .15, 1.705, [(.001, 0), (.022, 0), (.036, .06), (.03, .06), (.001, .01)], WT, 10)
    turned(-3.1, BY + .22, .92, [(.001, 0), (.15, 0), (.16, .03), (.13, .05), (.13, .42), (.15, .44), (.12, .50), (.06, .56), (.025, .58), (.025, .63), (.04, .66), (.001, .70)], CHR, 22); [rod((-3.1 + s * .12, BY + .12, 1.02), (-3.1 + s * .17, BY + .02, 1.02), .014, BRS, 6) for s in (-1, 1)]
    for i in range(6): turned(-5.9 + i * .11, BY + .2 + (i % 2) * .09, .92, [(.001, 0), (.026, 0), (.032, .085), (.028, .085), (.022, .01), (.001, .01)], GLS, 10)
    turned(-5.0, BY + .2, .92, [(.001, 0), (.14, .01), (.15, .03), (.001, .02)], WT, 18); [ball(-5.0 + math.cos(a) * .06, BY + .2 + math.sin(a) * .06, .97, .042, CAN, 9) for a in (0, 2.1, 4.2)]
    for x in frange(-6.4, -2.3, 4): turned(x, BY - .52, 0, [(.001, 0), (.15, 0), (.15, .02), (.03, .05), (.022, .56), (.15, .58), (.165, .60), (.165, .65), (.14, .67), (.001, .67)], MAH, 16); turned(x, BY - .52, .66, [(.001, 0), (.14, 0), (.13, .035), (.001, .04)], MOL, 16)
    # the stove, with its pipe up through the ceiling, a coal scuttle and a fender
    sx, sy = .15, 3.55; turned(sx, sy, 0, [(.001, .08), (.22, .08), (.24, .12), (.20, .17), (.20, .62), (.235, .66), (.235, .72), (.14, .78), (.07, .80), (.07, HR), (.001, HR)], STO, 20); [rod((sx + math.cos(a) * .17, sy + math.sin(a) * .17, .1), (sx + math.cos(a) * .24, sy + math.sin(a) * .24, 0), .018, STO, 6) for a in (.8, 2.4, 3.9, 5.5)]; bx(sx - .10, sx + .10, sy - .215, sy - .18, .28, .48, STO, .01); bx(sx - .07, sx + .07, sy - .222, sy - .21, .31, .45, P("plito", (1, .5, .08), .3)); turned(sx, sy, 0, [(.205, .20), (.215, .20), (.215, .225), (.205, .225)], BRS, 20); turned(sx + .42, sy + .1, 0, [(.001, 0), (.09, 0), (.13, .22), (.115, .22), (.08, .02), (.001, .02)], STO, 14); [ball(sx + .42 + rn.uniform(-.06, .06), sy + .1 + rn.uniform(-.06, .06), .19, .04, STO, 6) for _ in range(7)]; bx(sx - .42, sx + .62, sy - .42, sy + .42, .012, .022, ZN, .004)
    # two cast-iron columns, a clock, hat stand with coats, newspapers on their sticks, a slate with today's (short) menu
    for x in (-3.75, 3.75): turned(x, 4.05 if x > 0 else 3.0, 0, [(.001, 0), (.13, 0), (.13, .10), (.085, .14), (.065, .22), (.055, 2.2), (.075, 2.26), (.06, 2.30), (.10, 2.42), (.14, HR - .16), (.001, HR - .16)], STO, 16)
    c = made(lambda: (turned(0, 0, 0, [(.001, 0), (.21, 0), (.23, .02), (.23, .05), (.20, .06), (.19, .035), (.001, .035)], MAH, 26), turned(0, 0, 0, [(.001, .037), (.188, .037), (.188, .039), (.001, .040)], WT, 26), box(nm("h"), .014, .11, .008, (0, .05, .045), BLKB, bevel=0), box(nm("h"), .010, .15, .008, (.06, .03, .046), BLKB, bevel=0)))
    bpy.context.view_layer.update()
    for o in c[:2]: o.matrix_world = Matrix.Translation((.15, y1 - .05, 2.1)) @ Matrix.Rotation(PI / 2, 4, "X") @ o.matrix_world
    c[2].matrix_world = Matrix.Translation((.15, y1 - .098, 2.15)) @ Matrix.Rotation(PI / 2, 4, "X"); c[3].matrix_world = Matrix.Translation((.20, y1 - .10, 2.08)) @ Matrix.Rotation(1.1, 4, "Y") @ Matrix.Rotation(PI / 2, 4, "X")
    hx, hy = -7.0, 3.1; turned(hx, hy, 0, [(.001, 0), (.20, 0), (.20, .03), (.03, .07), (.022, 1.55), (.035, 1.6), (.001, 1.64)], BEN, 14)
    for i in range(4): a = i * PI / 2 + .4; pipe([(hx, hy, 1.42), (hx + math.cos(a) * .13, hy + math.sin(a) * .13, 1.38), (hx + math.cos(a) * .19, hy + math.sin(a) * .19, 1.50)], .012, BEN, 6)
    for a, m in ((.4, P("p4coat", (.16, .17, .22), .95)), (.4 + PI, P("p4coat2", (.36, .27, .18), .95))): o = loft([(-.02, .10, -.10, .10, 2.6), (.10, .13, -.12, .12, 2.6), (.40, .15, -.11, .11, 2.8), (.80, .18, -.12, .12, 2.8)], m, 14); bpy.context.view_layer.update(); o.matrix_world = Matrix.Translation((hx + math.cos(a) * .19, hy + math.sin(a) * .19, 1.42)) @ Matrix.Rotation(-PI / 2, 4, "X")
    for i in range(3): bx(-7.38, -7.33, 1.0 + i * .34, 1.03 + i * .34, .98, 1.95, BEN); bx(-7.36, -7.32, .92 + i * .34 + .05, 1.17 + i * .34 + .03, 1.05, 1.75, PAPR, .01)
    bx(-.62, -.10, y1 - .09, y1 - .05, 1.15, 1.85, BLKB); [bx(a, b_, y1 - .11, y1 - .04, c_, d, BEN, .008) for a, b_, c_, d in ((-.66, -.06, 1.11, 1.16), (-.66, -.06, 1.84, 1.89), (-.66, -.61, 1.11, 1.89), (-.11, -.06, 1.11, 1.89))]; [bx(-.55, -.55 + w_, y1 - .096, y1 - .088, z, z + .018, WT) for z, w_ in ((1.74, .32), (1.62, .24), (1.53, .28), (1.44, .19), (1.28, .36))]
    for x, y in ((-5.6, 2.9), (-1.9, 2.95), (1.9, 2.95), (5.6, 2.95)):
        rod((x, y, HR), (x, y, 2.32), .012, BRS, 6); pipe([(x - .34, y, 2.30), (x - .2, y, 2.22), (x, y, 2.33), (x + .2, y, 2.22), (x + .34, y, 2.30)], .013, BRS, 6); [turned(x + s * .34, y, 2.29, [(.02, .04), (.05, .02), (.05, 0), (.02, -.01)], BRS, 12) and ball(x + s * .34, y, 2.20, .10, GLB, 14) for s in (-1, 1)]
elif N == "bk_frame":
    # the diamond, lugs, saddle on springs, a rack, chain case, rear mudguard, stays. rear axle (0,.42), bottom bracket (0,.02), head at -.36
    R = .285; ax = (0, .43, R); bb = (0, .03, .27); st_ = (0, .16, .615); h0 = (0, -.335, .64); h1 = (0, -.355, .535)
    for a, b_, r in ((bb, st_, .0155), (st_, h0, .0145), (bb, h1, .0175), (h0, h1, .022)): rod(a, b_, r, A, 10)
    for p in (bb, st_, h0, h1): ball(*p, .024 if p != bb else .032, A, 10)
    for s in (-1, 1): rod((s * .022, .045, .27), (s * .045, .43, R), .0095, A, 8); rod((s * .012, .165, .60), (s * .045, .43, R), .008, A, 8); rod((s * .05, .43, R), (s * .075, .50, .60), .006, IR, 6); cyl(s * .055, .43, R - .012, R + .012, .012, .012, CHR, 8)
    rod(st_, (0, .185, .70), .011, CHR, 8); q = loft([(-.05, .018, .705, .735, 2.6), (.03, .034, .70, .74, 2.6), (.12, .066, .70, .745, 2.6), (.19, .078, .70, .755, 2.8), (.235, .058, .71, .755, 2.6)], P("p4leath", (.36, .18, .08), .5), 18); [pipe([(s * .045, .20, .70), (s * .05, .215, .68), (s * .045, .205, .665), (s * .05, .19, .65)], .006, CHR, 6) for s in (-1, 1)]
    def guard(cy, a0, a1, w=.036):
        V = []; F = []; n = 18
        for i in range(n + 1):
            a = math.radians(a0 + (a1 - a0) * i / n)
            for x, d in ((-w, -.012), (-w * .6, .010), (0, .016), (w * .6, .010), (w, -.012)): V.append((x, cy + math.cos(a) * (R + .028 + d), R + math.sin(a) * (R + .028 + d)))
        for i in range(n):
            for j in range(4): a = i * 5 + j; F.append((a, a + 1, a + 6, a + 5))
        me = bpy.data.meshes.new(nm("gu")); me.from_pydata(V, [], F); me.materials.append(A); me.polygons.foreach_set("use_smooth", [True] * len(F)); o = link(bpy.data.objects.new(nm("gu"), me)); q = o.modifiers.new("s", "SOLIDIFY"); q.thickness = .005; return o
    guard(.43, -10, 150); pipe([(-.07, .21, .60), (-.07, .55, .60), (-.03, .60, .60), (.03, .60, .60), (.07, .55, .60), (.07, .21, .60)], .007, IR, 6); [rod((-.07, y, .60), (.07, y, .60), .005, IR, 6) for y in (.29, .38, .47, .55)]; rod((0, .02, .60), (.0, .04, .60), .001, IR, 4)
    c = loft([(-.075, .010, .215, .325, 2.4, .048), (-.03, .014, .195, .345, 2.6, .048), (.06, .014, .215, .33, 3, .048), (.38, .012, .245, .325, 3, .048), (.47, .009, .26, .31, 2.4, .048)], A, 16); lathe(nm("lr"), [(.001, 0), (.022, 0), (.024, .03), (.001, .036)], LMR, (0, 0, 0), 12).matrix_world = Matrix.Translation((0, .715, .52)) @ Matrix.Rotation(-PI / 2, 4, "X") @ Matrix.Translation((0, 0, 0))
    bpy.data.objects.remove(max((o for o in bpy.data.objects if o.name.startswith("lr")), key=lambda o: o.name), do_unlink=True); ball(0, .742, .33, .022, LMR, 10)
    # a wicker basket of leeks on the rack
    L = made(lambda: ([pipe([(math.cos(i / 10 * math.tau) * (.105 + z * .12), math.sin(i / 10 * math.tau) * (.085 + z * .12), z) for i in range(11)], .009, CAN, 6) for z in (0, .035, .07, .105, .14, .17)], [rod((math.cos(a) * .10, math.sin(a) * .08, 0), (math.cos(a) * .127, math.sin(a) * .107, .175), .006, CAN, 5) for a in [i / 14 * math.tau for i in range(14)]], bx(-.09, .09, -.07, .07, 0, .012, CAN), [rod((x, -.03 + i * .02, .03), (x * 1.5, .06 + i * .03, .33 - i * .02), .013, WT if i % 2 else GR if "GR" in globals() else BOT[0], 6) for i, x in enumerate((-.05, -.02, .02, .05))])); place(L, 0, .43, 0, .607)
elif N == "bk_fork":
    # turns about the head tube: origin at the front axle's height, on the steering axis (y = 0 at the head)
    R = .285
    for s in (-1, 1): pipe([(s * .03, .0, .50), (s * .042, -.02, .40), (s * .046, -.055, .10 + .185), (s * .046, -.085, R)][:2] + [(s * .046, -.05, .33), (s * .046, -.085, R)], .010, A, 8)
    bx(-.035, .035, -.018, .018, .485, .515, A, .008); rod((0, 0, .50), (0, .035, .76), .012, CHR, 8)
    pipe([(-.215, .165, .755), (-.225, .06, .775), (-.17, .0, .79), (-.05, .01, .775), (.05, .01, .775), (.17, .0, .79), (.225, .06, .775), (.215, .165, .755)], .0095, CHR, 8); [rod((s * .216, .165, .755), (s * .222, .075, .772), .0155, P("p4leath", (.36, .18, .08), .5), 8) for s in (-1, 1)]; [pipe([(s * .20, .02, .778), (s * .205, .02, .752), (s * .212, .12, .735)], .005, CHR, 6) for s in (-1, 1)]
    l = lathe(nm("la"), [(.001, 0), (.03, 0), (.045, .03), (.05, .06), (.044, .062), (.001, .045)], CHR, (0, 0, 0), 16); l.matrix_world = Matrix.Translation((0, -.02, .66)) @ Matrix.Rotation(PI / 2, 4, "X"); g = lathe(nm("lg"), [(.001, .068), (.03, .064), (.044, .058)], LMP, (0, 0, 0), 14); g.matrix_world = l.matrix_world; ball(-.10, .0, .80, .022, CHR, 10)
    V = []; F = []; n = 14; w = .034
    for i in range(n + 1):
        a = math.radians(-12 + 128 * i / n)
        for x, d in ((-w, -.012), (-w * .6, .010), (0, .016), (w * .6, .010), (w, -.012)): V.append((x, -.085 + math.cos(a) * (R + .028 + d), R + math.sin(a) * (R + .028 + d)))
    for i in range(n):
        for j in range(4): a = i * 5 + j; F.append((a, a + 1, a + 6, a + 5))
    me = bpy.data.meshes.new(nm("gu")); me.from_pydata(V, [], F); me.materials.append(A); me.polygons.foreach_set("use_smooth", [True] * len(F)); o = link(bpy.data.objects.new(nm("gu"), me)); q = o.modifiers.new("s", "SOLIDIFY"); q.thickness = .005
elif N in ("bk_wheel", "vt_wheel"):
    # axis along x, centred on the hub
    R = .285 if N == "bk_wheel" else .33; w = .034 if N == "bk_wheel" else .045
    L = [lathe(nm("ty"), [(R - w, -w * .30), (R - w * .5, -w * .5), (R - .004, -w * .28), (R, 0), (R - .004, w * .28), (R - w * .5, w * .5), (R - w, w * .30)], RUB, (0, 0, 0), 36), lathe(nm("ri"), [(R - w - .012, -w * .30), (R - w + .004, -w * .36), (R - w + .004, w * .36), (R - w - .012, w * .30), (R - w - .012, -w * .30)], CHR, (0, 0, 0), 36), lathe(nm("hu"), [(.001, -.034), (.010, -.034), (.021, -.028), (.021, -.022), (.011, -.018), (.011, .018), (.021, .022), (.021, .028), (.010, .034), (.001, .034)], CHR, (0, 0, 0), 12)]
    for i in range(20): a = i / 20 * math.tau; b_ = a + (.45 if i % 4 < 2 else -.45); s = 1 if i % 2 else -1; L.append(rod((math.cos(b_) * .02, math.sin(b_) * .02, s * .025), (math.cos(a) * (R - w), math.sin(a) * (R - w), 0), .0022, CHR, 4))
    bpy.context.view_layer.update(); lay(L)
elif N == "bk_crank":
    L = [lathe(nm("cr"), [(.001, .040), (.055, .040), (.060, .043), (.055, .046), (.001, .046)], CHR, (0, 0, 0), 20)]; bpy.context.view_layer.update(); lay(L); rod((-.06, 0, 0), (.06, 0, 0), .010, CHR, 8)
    for s in (-1, 1): rod((s * .062, 0, 0), (s * .068, 0, s * .125), .009, CHR, 8)
elif N == "bk_pedal": bx(-.034, .034, -.036, .036, -.010, .010, RUB, .004); bx(-.036, .036, -.012, .012, -.012, .012, CHR, .003)
elif N == "vt_cab":
    # a one-seat cabin of plywood and canvas on two wheels, coupled to the seat post. axle at y = 0
    q = loft([(-.52, .26, .30, .50, 4), (-.46, .36, .24, .58, 5), (-.20, .40, .22, .60, 5), (.10, .41, .24, .92, 5), (.36, .39, .30, 1.0, 5), (.46, .33, .38, .95, 4)], A, 36); o = bx(-.34, .34, -.60, .30, .30, 1.7, A, .05); m_ = q.modifiers.new("c", "BOOLEAN"); m_.operation = "DIFFERENCE"; m_.object = o; m_.solver = "EXACT"; bpy.context.view_layer.objects.active = q; bpy.ops.object.modifier_apply(modifier="c"); bpy.data.objects.remove(o, do_unlink=True)
    bx(-.34, .34, -.50, .28, .27, .31, MAH, .01); cushion(-.32, .32, -.02, .27, .46, .56, MOL); bx(-.32, .32, .0, .26, .30, .47, MAH); q = cushion(-.32, .32, -.04, .04, 0, .42, MOL); q.matrix_world = Matrix.Translation((0, .29, .56)) @ Matrix.Rotation(-.14, 4, "X")
    CV = P("p4canv", (.30, .30, .26), .95); HO = [[(-.40, .30, .92), (-.41, .26, 1.28), (-.30, .22, 1.46), (0, .21, 1.50), (.30, .22, 1.46), (.41, .26, 1.28), (.40, .30, .92)], [(-.41, .06, .92), (-.42, .02, 1.34), (-.31, -.02, 1.53), (0, -.03, 1.575), (.31, -.02, 1.53), (.42, .02, 1.34), (.41, .06, .92)], [(-.41, -.12, .98), (-.42, -.30, 1.34), (-.31, -.36, 1.50), (0, -.38, 1.54), (.31, -.36, 1.50), (.42, -.30, 1.34), (.41, -.12, .98)]]
    for h in HO: pipe(h, .010, STO, 6)
    back = [(x * .97, .44, .92 + (z - .92) * .84) for x, y, z in HO[0]]; R_ = [back] + HO; V = [p for r in R_ for p in r]; F = [(j * 7 + i, j * 7 + i + 1, (j + 1) * 7 + i + 1, (j + 1) * 7 + i) for j in range(3) for i in range(6)] + [tuple(range(7))]; me = bpy.data.meshes.new(nm("cv")); me.from_pydata(V, [], F); me.materials.append(CV); o = link(bpy.data.objects.new(nm("cv"), me)); q = o.modifiers.new("s", "SUBSURF"); q.levels = 2; q.subdivision_type = "SIMPLE"; q = o.modifiers.new("t", "SOLIDIFY"); q.thickness = .012; bx(-.14, .14, .445, .46, 1.10, 1.26, GLS)
    for s in (-1, 1): pipe([(s * .36, -.50, .30), (s * .22, -.72, .34), (s * .03, -.92, .52), (0, -1.02, .60)], .015, STO, 8); arch(s * .47, 0, .33, .355, .08, A, 5, 175, .012); rod((s * .38, 0, .33), (s * .47, 0, .33), .015, IR, 8); l = lathe(nm("la"), [(.001, 0), (.03, 0), (.04, .04), (.001, .045)], CHR, (0, 0, 0), 14); l.matrix_world = Matrix.Translation((s * .37, -.40, .66)) @ Matrix.Rotation(PI / 2, 4, "X"); ball(s * .37, -.445, .66, .032, LMP, 10)
    bx(-.20, .20, .462, .472, .52, .70, WT, .004); [bx(-.16 + i * .075, -.115 + i * .075, .470, .476, .57, .65, BLKB) for i in range(5)]
elif N == "pig_body":
    # a rock pigeon: full breast, small head, the two dark bars are on the wings
    GRY = P("p4pg", (.46, .50, .56), .8); DRK = P("p4pd", (.20, .22, .27), .8); NEC = P("p4pn", (.20, .42, .36), .45, .2); PIN = P("p4pp", (.62, .24, .20), .7)
    loft([(.155, .012, .098, .112, 2.2), (.12, .034, .078, .128, 2.3), (.06, .055, .062, .150, 2.2), (0, .066, .054, .172, 2.1), (-.05, .064, .062, .192, 2.0), (-.082, .046, .092, .206, 2.0), (-.092, .030, .125, .212, 2.0)], GRY, 18)
    loft([(-.030, .040, .148, .185, 2.0), (-.070, .038, .150, .222, 2.0), (-.090, .031, .175, .246, 2.0), (-.100, .026, .205, .262, 2.0)], NEC, 14); q = ball(0, -.108, .262, .029, GRY, 14); q.scale = (.92, 1.15, 1); lathe(nm("bk"), [(.009, 0), (.007, .018), (.002, .034)], DRK, (0, 0, 0), 8).matrix_world = Matrix.Translation((0, -.136, .258)) @ Matrix.Rotation(PI / 2 + .35, 4, "X"); [ball(s * .0255, -.118, .268, .0065, P("p4eye", (.85, .32, .08), .3), 8) for s in (-1, 1)]; ball(0, -.140, .266, .0065, WT, 6)
    for i in range(7): a = (i - 3) * .115; o = bx(-.014, .014, 0, .125, -.0025, .0025, DRK if i % 2 else GRY, .002); o.matrix_world = Matrix.Translation((0, .115, .112)) @ Matrix.Rotation(-a, 4, "Z") @ Matrix.Rotation(-.10, 4, "X") @ o.matrix_world
    for s in (-1, 1): rod((s * .022, .005, .065), (s * .024, .0, .008), .0045, PIN, 6); [rod((s * .024, .0, .007), (s * .024 + math.sin(a) * .03, -math.cos(a) * .03, .004), .0032, PIN, 5) for a in (-.6, 0, .6, PI)]
elif N == "pig_wing":
    # stretched out along +x from the shoulder; folded or beaten in the game. feathers overlap
    GRY = P("p4pg", (.46, .50, .56), .8); DRK = P("p4pd", (.20, .22, .27), .8); L8 = P("p4pl", (.62, .66, .70), .85)
    loft([(-.030, .001, -.004, .004, 2), (-.020, .075, -.008, .008, 2.4, .075), (.03, .080, -.006, .006, 2.6, .080), (.055, .070, -.003, .003, 2.6, .075)], L8, 14)
    for i in range(8): u = i / 7; a = -.05 - u * .10; o = bx(-.015, .015, 0, .105, -.002, .002, DRK if i in (2, 5) else GRY, .002); o.matrix_world = Matrix.Translation((.015 + u * .13, .035, -.001 + .0008 * i)) @ Matrix.Rotation(a, 4, "Z") @ o.matrix_world
    for i in range(8): u = i / 7; a = -.25 - u * 1.25; o = bx(-.012, .012, 0, .135 + .035 * math.sin(u * PI), -.002, .002, DRK if i > 3 else GRY, .002); o.matrix_world = Matrix.Translation((.148 + u * .012, .02 - u * .035, .002 * u)) @ Matrix.Rotation(a, 4, "Z") @ o.matrix_world
elif N == "roadblock":
    # two trestles and a red and white bar, a board, lanterns: ROUTE BARREE
    RD_ = P("p4red", (.74, .10, .07), .6)
    for s in (-1, 1):
        for y in (-1, 1): rod((s * 1.25 - .0, y * .30, 0), (s * 1.25, y * .03, .92), .035, DW, 6); rod((s * 1.05, y * .30, 0), (s * 1.05, y * .03, .92), .035, DW, 6)
        bx(s * 1.15 - .16, s * 1.15 + .16, -.06, .06, .88, .95, DW, .01); [bx(s * 1.15 - .13, s * 1.15 + .13, y * .20 - .015, y * .20 + .015, .32, .38, DW) for y in (-1, 1)]
    for z in (.72, .40):
        for i in range(9): bx(-1.62 + i * .36, -1.62 + (i + 1) * .36, -.10 if z > .5 else -.20, -.065 if z > .5 else -.165, z, z + .15, RD_ if i % 2 == 0 else WT, .004)
    for s in (-1, 1): turned(s * 1.15, 0, .95, [(.001, 0), (.06, 0), (.06, .02), (.045, .03), (.045, .13), (.06, .14), (.03, .19), (.001, .20)], STO, 12); turned(s * 1.15, 0, .95, [(.047, .035), (.052, .08), (.047, .125)], LMR, 12); pipe([(s * 1.15 - .05, 0, 1.10), (s * 1.15, 0, 1.20), (s * 1.15 + .05, 0, 1.10)], .005, STO, 6)
    bx(-.52, .52, -.125, -.10, .93, 1.27, WT, .006); [bx(x - .02, x + .02, -.10, -.075, .5, 1.27, DW) for x in (-.4, .4)]
elif N == "chair43": bentwood()
elif N == "table43": bistro()
elif N == "morris":
    # a Morris column: a drum for the posters, a moulded base and cornice, a scaled dome with its finial
    GN = P("p4green", (.05, .20, .14), .5); turned(0, 0, 0, [(.001, 0), (.86, 0), (.86, .10), (.80, .14), (.80, .34), (.84, .38), (.84, .44), (.74, .48), (.74, 2.42), (.80, 2.46), (.80, 2.54), (.92, 2.60), (.98, 2.70), (.98, 2.78), (.90, 2.82), (.001, 2.84)], GN, 32)
    for k in range(8): a = k * math.tau / 8; bx(-.03, .03, -.03, .03, .46, 2.44, GN, .008).matrix_world = Matrix.Translation((math.cos(a) * .755, math.sin(a) * .755, 1.45)) @ Matrix.Rotation(a, 4, "Z")
    for k in range(16): a = k * math.tau / 16; o = bx(-.05, .05, -.04, .04, -.07, .07, GN, .015); o.matrix_world = Matrix.Translation((math.cos(a) * .87, math.sin(a) * .87, 2.56)) @ Matrix.Rotation(a, 4, "Z"); ball(math.cos(a) * .95, math.sin(a) * .95, 2.84, .045, GN, 8)
    turned(0, 0, 2.80, [(.80, 0), (.80, .06), (.74, .10), (.70, .26), (.56, .46), (.34, .60), (.16, .68), (.12, .76), (.15, .80), (.08, .86), (.04, 1.02), (.075, 1.08), (.04, 1.15), (.001, 1.26)], GN, 24)
    for j, (r, z) in enumerate(((.735, 2.96), (.68, 3.08), (.60, 3.20), (.48, 3.31))):
        n = 22 - j * 3
        for k in range(n): a = (k + j * .5) * math.tau / n; o = bx(-.012, .012, -r * PI / n * .92, r * PI / n * .92, -.075, .065, GN, .012); o.matrix_world = Matrix.Translation((math.cos(a) * r, math.sin(a) * r, z)) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Rotation(-.22 - j * .22, 4, "Y")
elif N == "plan":
    # a lost drawing: an old chest-top of planks, the sheet held flat by a stone and an inkwell, two more rolled up with a red ribbon
    for i in range(3): bx(-.36, .36, -.24 + i * .16, -.085 + i * .16, .30, .335, DW, .008)
    for s in (-1, 1): bx(s * .30 - .025, s * .30 + .025, -.23, .23, 0, .30, DW, .008); [bx(-.33, .33, s * .215 - .012, s * .215 + .012, z, z + .13, DW, .006) for z in (.02, .16)]
    PA = P("p4sheet", (.93, .84, .62), .9); INK = P("p4ink", (.22, .16, .30), .8); n = 14; V = []; F = []
    for i in range(n + 1):
        x = -.25 + .50 * i / n; u = i / n; z = .340 + (.075 * max(0, u - .82) / .18 if u > .82 else 0) + (.05 * max(0, .12 - u) / .12)
        V += [(x, -.17, z), (x, .17, z + .004)]
    F = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)]; me = bpy.data.meshes.new(nm("sh")); me.from_pydata(V, [], F); me.materials.append(PA); o = link(bpy.data.objects.new(nm("sh"), me)); q = o.modifiers.new("s", "SOLIDIFY"); q.thickness = .004
    for a, b_, c_, d in ((-.12, .10, -.09, -.086), (-.12, .10, .086, .09), (-.12, -.116, -.09, .09), (.096, .10, -.09, .09), (-.18, .16, -.002, .002)): bx(a, b_, c_, d, .3455, .3475, INK)
    pipe([(math.cos(i / 14 * math.tau) * .055 - .01, math.sin(i / 14 * math.tau) * .055, .347) for i in range(15)], .0022, INK, 4); [bx(.12, .12 + w, y, y + .004, .3465, .3480, INK) for y, w in ((.10, .06), (.085, .05), (.07, .06), (-.10, .05))]
    hewn(-.21, -.14, .07, .13, .345, .385, P("p4st", (.52, .50, .47), .9), .015, .004, 3); turned(.24, -.12, .336, [(.001, 0), (.032, 0), (.036, .03), (.018, .042), (.022, .05), (.001, .046)], BLKB, 12); rod((.24, -.12, .37), (.31, -.05, .50), .004, WT, 5)
    for y, r, a in ((.19, .030, .06), (.13, .024, -.08)):
        L = made(lambda: (lathe(nm("ro"), [(.010, -.21), (r, -.21), (r, .21), (.010, .21), (.010, -.21)], PA, (0, 0, 0), 14), lathe(nm("rb"), [(r, -.02), (r + .004, -.02), (r + .004, .02), (r, .02)], RD, (0, 0, 0), 14))); bpy.context.view_layer.update()
        for o in L: o.matrix_world = Matrix.Translation((.05, y, .365 + (.03 if r < .03 else 0))) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Rotation(PI / 2, 4, "Y") @ o.matrix_world
else: raise SystemExit("unknown " + N)
finish(f"/tmp/pc/{N}.glb", 10)
