"""Things on wheels, in parts that fit together: python3.11 blender/wheels.py NAME -> /tmp/pc/NAME.glb.  Front = -Y, ground = 0, one unit = a person is 1.45.
bm_a = the paint, bm_t = seats, bm_r = the roof: chosen in the game."""
import sys, os
WANT = sys.argv[1]; sys.argv[1] = "x"
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "land.py")).read().split('if N == "block"')[0]); N = WANT
RUB = P("prubber", (.045, .045, .05), .9); PLA = P("pplas", (.09, .09, .1), .6); CHR = P("pchrome", (.78, .8, .84), .18, .9); GLS = P("pglass", (.7, .86, .92), .08); LMP = P("plitw", (1, .96, .8), .2); LMR = P("plitr", (.9, .08, .05), .3); MAT = P("pmat", (.16, .16, .17), .95); BAG = P("pcanvas", (.12, .28, .2), .8); STR = P("pstrap", (.75, .6, .35), .7)
def loft(S, m, n=28, e=3.2, name="lo", cap=True):
    """a smooth body through cross-sections (y, half width, z0, z1[, exponent[, x centre]])"""
    V = []; F = []
    for s in S:
        y, w, a, b = s[:4]; k = s[4] if len(s) > 4 else e; cx = s[5] if len(s) > 5 else 0; c = (a + b) / 2; h = (b - a) / 2
        for i in range(n):
            t = i / n * math.tau; C = math.cos(t); Z = math.sin(t); V.append((cx + math.copysign(abs(C) ** (2 / k), C) * w, y, c + math.copysign(abs(Z) ** (2 / k), Z) * h))
    for j in range(len(S) - 1):
        for i in range(n): a = j * n + i; b = j * n + (i + 1) % n; F.append((a, a + n, b + n, b)[::-1])
    if cap: F.append(tuple(range(n))[::-1]); F.append(tuple(range((len(S) - 1) * n, len(S) * n)))
    me = bpy.data.meshes.new(nm(name)); me.from_pydata(V, [], F); me.materials.append(m); o = link(bpy.data.objects.new(nm(name), me)); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    me.polygons.foreach_set("use_smooth", [len(p.vertices) == 4 for p in me.polygons]); return o
def cut(o, *C):
    """arches and openings are cut out of the body"""
    for (x, y, z, r, w) in C:
        bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=r, depth=w, location=(x, y, z), rotation=(0, PI / 2, 0)); c = bpy.context.object; q = o.modifiers.new("b", "BOOLEAN"); q.operation = "DIFFERENCE"; q.object = c; q.solver = "EXACT"; bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier="b"); bpy.data.objects.remove(c, do_unlink=True)
    return o
def pipe(P_, r, m, seg=10):
    """a bent tube through points, rounded at the corners"""
    c = bpy.data.curves.new(nm("cu"), "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 2; s = c.splines.new("BEZIER"); s.bezier_points.add(len(P_) - 1); s.resolution_u = 5
    for b, p in zip(s.bezier_points, P_): b.co = p; b.handle_left_type = b.handle_right_type = "AUTO"
    o = bpy.data.objects.new(nm("cu"), c); link(o); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o, do_unlink=True); me.materials.clear(); me.materials.append(m); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); return link(bpy.data.objects.new(nm("pi"), me))
def arch(x, y, z, r, w, m, a0=-10, a1=190, t=.035):
    """a wheel arch lip"""
    V = []; F = []; k = 16
    for i in range(k + 1):
        a = math.radians(a0 + (a1 - a0) * i / k)
        for (u, v) in ((r, -w / 2), (r + t, -w / 2), (r + t, w / 2), (r, w / 2)): V.append((x + v, y + math.cos(a) * u, z + math.sin(a) * u))
    for i in range(k):
        for j in range(4): a = i * 4 + j; b = i * 4 + (j + 1) % 4; F.append((a, b, b + 4, a + 4))
    me = bpy.data.meshes.new(nm("ar")); me.from_pydata(V, [], F); me.materials.append(m); o = link(bpy.data.objects.new(nm("ar"), me)); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return o
def cushion(x0, x1, y0, y1, z0, z1, m, tilt=0, k=4):
    o = loft([(y0, (x1 - x0) / 2 - .04, z0 + .02, z1 - .03, 6), (y0 + .03, (x1 - x0) / 2, z0, z1, 7), (y1 - .03, (x1 - x0) / 2, z0, z1, 7), (y1, (x1 - x0) / 2 - .04, z0 + .02, z1 - .03, 6)], m, 32); o.location.x = (x0 + x1) / 2; return o
def tyre(r, w, hub, m2, tread=0, hubm=CHR):
    P_ = [(hub, -w * .42), (hub + .02, -w * .5), (r - .05, -w * .5), (r - .012, -w * .4), (r, -w * .2), (r, w * .2), (r - .012, w * .4), (r - .05, w * .5), (hub + .02, w * .5), (hub, w * .42)]; o = lathe(nm("ty"), P_, RUB, (0, 0, 0), 32); L = [o]
    if tread:
        for i in range(tread):
            a = i / tread * math.tau
            for s in (-1, 1): b = box(nm("tr"), .035, w * .42, .03, (0, 0, 0), RUB, bevel=0); b.matrix_world = Matrix.Rotation(a + s * .07, 4, "Z") @ Matrix.Translation((r + .004, 0, s * w * .22)) @ Matrix.Rotation(PI / 2, 4, "X") @ Matrix.Rotation(s * .5, 4, "X"); L.append(b)
    L.append(lathe(nm("ri"), [(hub + .012, -w * .44), (hub + .012, w * .44), (hub - .012, w * .36), (hub - .03, w * .1), (hub - .03, -w * .44)], hubm, (0, 0, 0), 32)); return L
def lay(L, out=0):
    for o in L: o.matrix_world = Matrix.Rotation(PI / 2, 4, "Y") @ Matrix.Translation((0, 0, out)) @ o.matrix_world
WF, WR, TR, R0 = -.80, .74, .50, .235
if N == "gc_body":
    c = loft([(-1.24, .36, .34, .50, 2.6), (-1.215, .46, .29, .57, 2.8), (-1.13, .54, .25, .66, 3), (-1.0, .575, .235, .75, 3.2), (-.82, .59, .23, .85, 3.6), (-.64, .585, .24, .925, 4.2), (-.545, .57, .27, .96, 5), (-.50, .54, .30, .95, 5)], A, 40); cut(c, (.62, WF, R0, .30, .5), (-.62, WF, R0, .30, .5), (0, -.40, .56, .19, 1.0))
    b = loft([(.02, .50, .30, .58, 5), (.05, .585, .265, .615, 5), (.35, .60, .26, .64, 4.4), (.80, .60, .27, .665, 4), (1.08, .575, .31, .655, 3.4), (1.19, .52, .36, .62, 3), (1.215, .44, .40, .58, 2.8)], A, 40); cut(b, (.62, WR, R0, .305, .5), (-.62, WR, R0, .305, .5))
    for s in (-1, 1):
        for y in (WF, WR): arch(s * .585, y, R0, .292, .05, PLA, -8, 188, .022); cyl(s * .33, y, .18, .3, .06, .06, PLA, 10)
        loft([(-.56, .045, .19, .29, 3, s * .555), (-.4, .05, .18, .28, 3, s * .565), (0, .05, .18, .28, 3, s * .565), (.1, .045, .19, .29, 3, s * .555)], A, 14)
        # lamps: a deep rim, glass that catches the light
        l = lathe(nm("la"), [(.001, 0), (.085, .0), (.105, .02), (.11, .06), (.095, .062), (.085, .035), (.001, .035)], CHR, (0, 0, 0), 22); l.matrix_world = Matrix.Translation((s * .375, -1.165, .535)) @ Matrix.Rotation(PI / 2 - .22, 4, "X") @ Matrix.Rotation(s * .25, 4, "Y"); g = lathe(nm("lg"), [(.001, .058), (.05, .054), (.088, .034)], LMP, (0, 0, 0), 20); g.matrix_world = l.matrix_world
        bx(s * .47 - .055, s * .47 + .055, 1.165, 1.195, .47, .57, LMR, .012); bx(s * .47 - .03, s * .47 + .03, 1.17, 1.198, .425, .46, P("plito", (1, .5, .08), .3), .008)
    bx(-.55, .55, -.56, .06, .20, .245, MAT, .01); [bx(-.5, .5, y, y + .02, .245, .252, PLA) for y in [-.5 + .06 * i for i in range(9)]]
    o = bx(-.5, .5, -.62, -.585, .24, .66, MAT, .01); bx(-.14, .14, .9, 1.0, .1, .26, PLA, .02); rod((-.42, WF, R0), (.42, WF, R0), .028, IR); rod((-.42, WR, R0), (.42, WR, R0), .035, IR); bx(-.12, .12, WR - .1, WR + .1, R0 - .09, R0 + .09, IR, .03)
    # bumpers, badge, plate, tow bar
    pipe([(-.50, -1.12, .30), (-.40, -1.255, .29), (0, -1.30, .29), (.40, -1.255, .29), (.50, -1.12, .30)], .032, PLA); pipe([(-.50, 1.12, .33), (-.40, 1.235, .33), (0, 1.265, .33), (.40, 1.235, .33), (.50, 1.12, .33)], .032, PLA); bx(-.13, .13, 1.205, 1.225, .43, .52, WT, .006); bd = lathe(nm("bd"), [(.001, 0), (.045, 0), (.05, .012), (.001, .016)], CHR, (0, 0, 0), 18); bd.matrix_world = Matrix.Translation((0, -1.205, .565)) @ Matrix.Rotation(PI / 2 - .42, 4, "X")
    # dashboard: shelf, cup holders, key, battery gauge, pedals
    loft([(-.60, .53, .82, .945, 5), (-.50, .55, .80, .95, 6), (-.43, .54, .82, .925, 5), (-.41, .52, .84, .90, 4)], PLA, 28); [lathe(nm("cu"), [(.045, 0), (.055, 0), (.055, .035), (.045, .035)], CHR, (x, -.47, .935), 16) for x in (.02, .14)]; bx(-.36, -.20, -.415, -.40, .845, .895, P("plitg", (.35, .95, .55), .3), .004); cyl(-.08, -.405, .86, .875, .014, .014, CHR, 8)
    for x, w in ((-.32, .05), (-.20, .075)): q = bx(x - w / 2, x + w / 2, -.60, -.575, .28, .38, IR, .006); q.rotation_euler = (-.35, 0, 0)
elif N == "gc_seat":
    bx(-.53, .53, .08, .60, .60, .665, PLA, .02)
    for s in (-1, 1): cushion(s * .265 - .255, s * .265 + .255, .03, .55, .655, .765, T); q = cushion(s * .265 - .25, s * .265 + .25, -.045, .045, 0, .40, T); q.matrix_world = Matrix.Translation((s * .265, .585, .83)) @ Matrix.Rotation(-.16, 4, "X"); [setattr(z, "matrix_world", Matrix.Translation((0, 0, 0)) @ z.matrix_world) for z in ()]; pipe([(s * .545, .12, .66), (s * .555, .10, .86), (s * .555, .30, .90), (s * .55, .56, .88), (s * .54, .60, .72)], .017, CHR)
    pipe([(-.42, .62, .66), (-.42, .665, .86), (-.42, .72, 1.20), (0, .735, 1.245), (.42, .72, 1.20), (.42, .665, .86), (.42, .62, .66)], .016, PLA)
    [bx(x - .012, x + .012, .035, .05, .70, .72, CHR) for x in (-.4, -.13, .13, .4)]
elif N == "gc_wheel_st":
    # turned in the game: the axis runs along z of this piece, the origin sits on the column
    tor_ = []; k = 26
    pipe([(math.cos(i / 12 * math.tau) * .155, math.sin(i / 12 * math.tau) * .155, 0) for i in range(13)], .017, PLA); lathe(nm("hb"), [(.001, -.02), (.045, -.02), (.04, .02), (.001, .028)], PLA, (0, 0, 0), 16); [rod((0, 0, 0), (math.cos(a) * .15, math.sin(a) * .15, 0), .011, CHR, 6) for a in (-PI / 2, PI / 6, PI * 5 / 6)]
elif N == "gc_column": rod((0, 0, -.42), (0, 0, 0), .022, PLA, 8); rod((0, 0, -.16), (0, 0, -.02), .034, PLA, 10); rod((-.13, 0, -.06), (0, 0, -.06), .008, CHR, 6)
elif N in ("gc_roof", "gc_roofl"):
    e = 1.32 if N == "gc_roofl" else .80
    for s in (-1, 1): pipe([(s * .50, -.565, .90), (s * .505, -.545, 1.2), (s * .505, -.50, 1.86), (s * .495, -.40, 1.93)], .019, PLA); pipe([(s * .50, .66 if e < 1 else 1.16, .60), (s * .51, .68 if e < 1 else 1.2, 1.0), (s * .505, .66 if e < 1 else 1.18, 1.93)], .019, PLA); bx(s * .5 - .02, s * .5 + .02, -.40, e - .1, 1.925, 1.95, PLA)
    loft([(-.80, .52, 1.955, 1.985, 4), (-.77, .60, 1.94, 2.01, 5), (-.55, .635, 1.935, 2.045, 5), (0, .645, 1.935, 2.065, 5), (e - .28, .635, 1.935, 2.045, 5), (e - .03, .60, 1.94, 2.01, 5), (e, .52, 1.955, 1.985, 4)], RF, 40)
    for s in (-1, 1): pipe([(s * .615, -.70, 1.945), (s * .655, -.4, 1.94), (s * .66, e / 2, 1.94), (s * .615, e - .08, 1.945)], .014, PLA)
elif N == "gc_glass":
    g = bx(-.485, .485, -.006, .006, 0, .93, GLS); g.matrix_world = Matrix.Translation((0, -.52, .96)) @ Matrix.Rotation(-.03, 4, "X") @ g.matrix_world; bx(-.49, .49, -.535, -.515, 1.42, 1.445, PLA)
elif N == "gc_back":
    # two more seats, looking back over the course
    bx(-.52, .52, .72, 1.22, .62, .70, PLA, .02); [cushion(s * .26 - .25, s * .26 + .25, .78, 1.24, .69, .79, T) for s in (-1, 1)]
    for s in (-1, 1): q = cushion(s * .26 - .245, s * .26 + .245, -.04, .04, 0, .38, T); q.matrix_world = Matrix.Translation((s * .26, .76, .84)) @ Matrix.Rotation(.12, 4, "X"); pipe([(s * .53, 1.18, .66), (s * .545, 1.2, .88), (s * .545, .98, .93), (s * .53, .80, .90)], .017, CHR)
    bx(-.46, .46, 1.24, 1.60, .27, .30, CHK if "CHK" in globals() else IR, .008); [bx(-.42, .42, y, y + .02, .30, .306, PLA) for y in (1.29, 1.36, 1.43, 1.50)]; [rod((s * .44, 1.18, .40), (s * .44, 1.58, .29), .016, IR) for s in (-1, 1)]; pipe([(-.44, 1.58, .30), (-.44, 1.60, .62), (0, 1.61, .66), (.44, 1.60, .62), (.44, 1.58, .30)], .016, CHR)
elif N == "gc_bed":
    bx(-.55, .55, .72, 1.42, .64, .68, IR, .01); [bx(-.5, .5, y, y + .02, .68, .69, IR) for y in [.78 + .1 * i for i in range(7)]]
    for (a, b, c, d) in ((-.57, -.54, .72, 1.44), (.54, .57, .72, 1.44), (-.57, .57, .70, .73), (-.57, .57, 1.41, 1.44)): bx(a, b, c, d, .66, .92, A, .012)
    pipe([(-.555, .72, .93), (-.555, 1.42, .93), (0, 1.44, .93), (.555, 1.42, .93), (.555, .72, .93)], .016, PLA); [bx(x - .02, x + .02, 1.44, 1.455, .7, .9, PLA) for x in (-.4, .4)]
elif N == "gc_bags":
    # a wire basket, and two bags of clubs strapped behind the seats
    pipe([(-.5, .74, .78), (-.5, 1.14, .74), (0, 1.17, .73), (.5, 1.14, .74), (.5, .74, .78)], .012, CHR); [rod((x, 1.13, .60), (x, 1.15, .74), .006, CHR, 5) for x in [-.45 + .1 * i for i in range(10)]]; pipe([(-.5, .82, 1.12), (0, .84, 1.14), (.5, .82, 1.12)], .014, CHR)
    for s, m in ((-1, BAG), (1, RD)):
        T_ = Matrix.Translation((s * .25, 1.02, .56)) @ Matrix.Rotation(-.12, 4, "X"); L = [lathe(nm("bg"), [(.001, 0), (.125, 0), (.14, .04), (.125, .3), (.13, .62), (.145, .70), (.14, .74), (.11, .74), (.10, .66), (.001, .64)], m, (0, 0, 0), 20), lathe(nm("st"), [(.128, .40), (.137, .41), (.137, .45), (.128, .46)], STR, (0, 0, 0), 20), box(nm("po"), .16, .06, .24, (0, .135, .22), m, bevel=.02)]
        rn = random.Random(3 + s)
        for i in range(7):
            a = i / 7 * math.tau; r = .065; x = math.cos(a) * r; y = math.sin(a) * r; h = rn.uniform(.98, 1.16); L.append(rod((x, y, .6), (x * 1.5, y * 1.5, h), .008, CHR, 5)); L.append(ball(x * 1.5, y * 1.5, h + .01, .036, [WD, IR, WT, BL][i % 4], 9) if i % 3 == 0 else box(nm("hd"), .075, .026, .05, (x * 1.5 + .025, y * 1.5, h), CHR, bevel=.008))
        bpy.context.view_layer.update()
        for o in L: o.matrix_world = T_ @ o.matrix_world
elif N == "gc_w1":
    lay(tyre(R0, .17, .13, 0, 0)); L = [lathe(nm("cp"), [(.001, .075), (.03, .078), (.05, .06), (.09, .045), (.122, .062)], WT, (0, 0, 0), 24)] + [box(nm("sl"), .05, .018, .012, (math.cos(a) * .085, math.sin(a) * .085, .058), PLA) for a in ()]
    for i in range(6): a = i / 6 * math.tau; L.append(lathe(nm("ho"), [(.001, .056), (.014, .056), (.014, .062), (.001, .062)], PLA, (math.cos(a) * .088, math.sin(a) * .088, 0), 10))
    bpy.context.view_layer.update(); lay(L, .028)
elif N == "gc_w2":
    lay(tyre(.31, .24, .15, 0, 15, IR)); L = [lathe(nm("cp"), [(.001, .06), (.04, .06), (.05, .03), (.14, .02)], IR, (0, 0, 0), 24)] + [rod((math.cos(a) * .03, math.sin(a) * .03, .05), (math.cos(a) * .14, math.sin(a) * .14, .07), .018, GD if "GD" in globals() else CHR, 6) for a in [i / 5 * math.tau for i in range(5)]]
    bpy.context.view_layer.update(); lay(L, .06)
elif N == "gc_w3":
    lay(tyre(.25, .17, .145, 0, 0)); L = [lathe(nm("ww"), [(.185, .087), (.215, .087), (.215, .083), (.185, .083)], WT, (0, 0, 0), 32)] + [rod((math.cos(a) * .02, math.sin(a) * .02, .055), (math.cos(a + (.25 if i % 2 else -.25)) * .14, math.sin(a + (.25 if i % 2 else -.25)) * .14, .06 if i % 2 else .02), .006, CHR, 5) for i, a in enumerate([i / 20 * math.tau for i in range(20)])] + [lathe(nm("cp"), [(.001, .085), (.02, .083), (.035, .06), (.035, .0)], CHR, (0, 0, 0), 16)]
    bpy.context.view_layer.update(); lay(L, .022)
elif N == "gc_bar":
    rod((-.46, -.72, 2.10), (.46, -.72, 2.10), .02, PLA); [(cyl(x, -.72, 2.05, 2.05 + .001, .01, .01, PLA, 6)) for x in ()]
    for x in (-.36, -.12, .12, .36):
        l = lathe(nm("la"), [(.001, 0), (.06, 0), (.08, .03), (.082, .07), (.07, .072), (.001, .055)], PLA, (0, 0, 0), 18); l.matrix_world = Matrix.Translation((x, -.70, 2.15)) @ Matrix.Rotation(PI / 2, 4, "X"); g = lathe(nm("lg"), [(.001, .072), (.069, .066)], LMP, (0, 0, 0), 16); g.matrix_world = l.matrix_world
    [rod((x, -.70, 2.0), (x, -.72, 2.11), .016, PLA) for x in (-.4, .4)]
elif N == "gc_bull":
    pipe([(-.42, -1.20, .28), (-.42, -1.34, .34), (-.38, -1.37, .62), (0, -1.39, .66), (.38, -1.37, .62), (.42, -1.34, .34), (.42, -1.20, .28)], .024, CHR); pipe([(-.40, -1.36, .47), (0, -1.385, .48), (.40, -1.36, .47)], .018, CHR); [rod((x, -1.375, .33), (x, -1.38, .65), .014, CHR) for x in (-.14, .14)]; pipe([(-.42, -1.34, .34), (0, -1.38, .32), (.42, -1.34, .34)], .02, CHR)
elif N == "gc_flag": rod((.50, 1.14, .60), (.52, 1.18, 2.35), .008, WT, 5); prism(nm("fl"), [(0, 0), (.34, .1), (0, .22)], .01, RD, (.52, 1.18, 2.10), rz=0)
else: raise SystemExit("unknown " + N)
os.makedirs("/tmp/pc", exist_ok=True); finish(f"/tmp/pc/{N}.glb", 10)
