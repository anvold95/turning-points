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
elif N in ("cs_body", "cp_body", "cr_body"):
    # three cars: a small round one, a pick-up, an open sports car
    K = {"cs_body": ([(-1.62, .48, .32, .50, 2.6), (-1.57, .62, .25, .60, 3), (-1.36, .71, .20, .72, 3.4), (-1.0, .745, .19, .79, 3.6), (-.62, .755, .19, .84, 4), (0, .76, .19, .86, 4.6), (.6, .755, .19, .86, 4.2), (1.1, .74, .20, .83, 3.6), (1.42, .70, .24, .73, 3), (1.58, .60, .30, .60, 2.6), (1.62, .46, .36, .52, 2.4)], 1.0, 1.0, .27, (-.60, 1.0), .62),
         "cp_body": ([(-2.0, .66, .42, .74, 3), (-1.96, .76, .34, .86, 3.6), (-1.7, .80, .30, .94, 4.4), (-1.3, .815, .29, .97, 5), (-.7, .82, .29, 1.0, 5.5), (0, .82, .29, 1.0, 6), (.5, .82, .29, 1.0, 6), (1.2, .82, .29, .98, 6), (1.9, .81, .31, .97, 5.5), (1.98, .76, .36, .92, 4.5)], 1.28, 1.22, .34, (-.62, .52), .70),
         "cr_body": ([(-1.78, .44, .26, .38, 2.6), (-1.72, .62, .21, .46, 3), (-1.45, .74, .17, .56, 3), (-1.05, .79, .16, .64, 3.2), (-.6, .785, .16, .68, 3.6), (0, .775, .16, .70, 4), (.5, .785, .16, .72, 3.8), (1.0, .80, .17, .75, 3.2), (1.4, .76, .20, .71, 3), (1.62, .66, .26, .62, 2.7), (1.68, .5, .32, .54, 2.4)], 1.12, 1.02, .28, (-.42, .62), .60)}[N]
    SC, yf, yr, r, cav, cw = K; b = loft(SC, A, 48); xw = max(q[1] for q in SC)
    cut(b, *[(s * xw, y, r, r + .055, .56) for s in (-1, 1) for y in (-yf, yr)])
    q = b.modifiers.new("c", "BOOLEAN"); o = bx(-cw, cw, cav[0], cav[1], .30 if N != "cp_body" else .42, 1.6, A, .06); q.operation = "DIFFERENCE"; q.object = o; q.solver = "EXACT"; bpy.context.view_layer.objects.active = b; bpy.ops.object.modifier_apply(modifier="c"); bpy.data.objects.remove(o, do_unlink=True)
    if N == "cp_body": q = b.modifiers.new("d", "BOOLEAN"); o = bx(-.70, .70, .66, 1.90, .60, 1.6, A, .03); q.operation = "DIFFERENCE"; q.object = o; q.solver = "EXACT"; bpy.context.view_layer.objects.active = b; bpy.ops.object.modifier_apply(modifier="d"); bpy.data.objects.remove(o, do_unlink=True); [bx(-.68, .68, y, y + .025, .60, .61, PLA) for y in [.72 + .12 * i for i in range(10)]]; pipe([(-.76, .62, 1.0), (-.76, 1.92, .99), (.76, 1.92, .99), (.76, .62, 1.0)], .022, PLA)
    fl = .30 if N != "cp_body" else .42; bx(-cw, cw, cav[0], cav[1], fl - .01, fl + .012, MAT); sz = {"cs_body": .30, "cp_body": .43, "cr_body": .28}[N]; sy = {"cs_body": .12, "cp_body": .02, "cr_body": .16}[N]
    for s in (-1, 1):
        cushion(s * .33 - .27, s * .33 + .27, sy - .24, sy + .26, sz, sz + .13, T); q = cushion(s * .33 - .26, s * .33 + .26, -.05, .05, 0, .48, T); q.matrix_world = Matrix.Translation((s * .33, sy + .33, sz + .10)) @ Matrix.Rotation(-.18, 4, "X"); q = cushion(s * .33 - .13, s * .33 + .13, -.035, .035, 0, .13, T); q.matrix_world = Matrix.Translation((s * .33, sy + .425, sz + .60)) @ Matrix.Rotation(-.1, 4, "X")
        for y in (-yf, yr): arch(s * (xw - .012), y, r, r + .05, .05, PLA if N == "cp_body" else A, -6, 186, .028); cyl(s * .4, y, .2, .3, .05, .05, PLA, 8)
        # lamps, mirrors, handles
        zf = {"cs_body": (.40, -1.565, .53, .105), "cp_body": (.56, -1.965, .70, .10), "cr_body": (.50, -1.675, .43, .09)}[N]
        l = lathe(nm("la"), [(.001, 0), (zf[3] * .8, .0), (zf[3], .02), (zf[3] * 1.04, .07), (zf[3] * .9, .072), (zf[3] * .8, .04), (.001, .04)], CHR, (0, 0, 0), 22); l.matrix_world = Matrix.Translation((s * zf[0], zf[1], zf[2])) @ Matrix.Rotation(PI / 2 - .12, 4, "X") @ Matrix.Rotation(s * .16, 4, "Y"); g = lathe(nm("lg"), [(.001, .066), (zf[3] * .5, .062), (zf[3] * .86, .044)], LMP, (0, 0, 0), 20); g.matrix_world = l.matrix_world
        yb = {"cs_body": 1.58, "cp_body": 1.955, "cr_body": 1.62}[N]; zb = {"cs_body": .62, "cp_body": .74, "cr_body": .58}[N]; bx(s * (SC[-2][1] - .13) - .08, s * (SC[-2][1] - .13) + .08, yb - .02, yb + .045, zb - .055, zb + .055, LMR, .015); bx(s * (SC[-2][1] - .13) - .05, s * (SC[-2][1] - .13) + .05, yb - .01, yb + .05, zb - .1, zb - .062, P("plito", (1, .5, .08), .3), .008)
        zt = {"cs_body": .88, "cp_body": 1.04, "cr_body": .74}[N]; rod((s * (xw - .06), cav[0] + .04, zt - .04), (s * (xw + .08), cav[0] + .02, zt + .05), .012, PLA, 6); q = ball(s * (xw + .12), cav[0] + .02, zt + .08, .065, A, 12); q.scale = (1.1, .55, .8); bx(s * (xw + .12) - .05, s * (xw + .12) + .05, cav[0] + .05, cav[0] + .062, zt + .045, zt + .115, CHR, .004)
        bx(s * xw - .012, s * xw + .012, cav[1] - .42, cav[1] - .28, zt - .20, zt - .175, CHR, .006)
        for y in (cav[0] - .02, cav[1] - .16): bx(s * (xw - .004) - .004, s * (xw - .004) + .004, y - .005, y + .005, .26 + (.1 if N == "cp_body" else 0), zt - .09, PLA)
    f = SC[0][0]; k = SC[-1][0]; zz = {"cs_body": .34, "cp_body": .46, "cr_body": .27}[N]; w0 = SC[1][1]; cm = CHR if N != "cp_body" else PLA
    pipe([(-w0 - .06, f + .22, zz), (-w0 * .8, f - .02, zz), (0, f - .055, zz), (w0 * .8, f - .02, zz), (w0 + .06, f + .22, zz)], .042, cm); pipe([(-w0 - .04, k - .2, zz + .02), (-w0 * .8, k + .02, zz + .02), (0, k + .045, zz + .02), (w0 * .8, k + .02, zz + .02), (w0 + .04, k - .2, zz + .02)], .042, cm)
    [bx(-.30, .30, SC[0][0] - .012, SC[0][0] + .05, z, z + .018, PLA if N != "cp_body" else CHR, .004) for z in [zz + .09 + .035 * i for i in range(3 if N != "cp_body" else 6)]]; bx(-.15, .15, k + .0, k + .055, zz + .07, zz + .16, WT, .006)
    # dashboard, dials, pedals, gear stick
    dz = {"cs_body": .80, "cp_body": .97, "cr_body": .66}[N]; loft([(cav[0] - .02, cw - .02, dz - .16, dz + .03, 5), (cav[0] + .12, cw - .01, dz - .17, dz + .04, 6), (cav[0] + .19, cw - .03, dz - .14, dz + .01, 5)], PLA, 28); [lathe(nm("di"), [(.001, 0), (.05, 0), (.05, .012), (.001, .014)], WT, (0, 0, 0), 16) and None for _ in ()]
    for x in (-.40, -.27): d = lathe(nm("di"), [(.001, .016), (.045, .014), (.052, 0)], WT, (0, 0, 0), 18); d.matrix_world = Matrix.Translation((x, cav[0] + .185, dz - .05)) @ Matrix.Rotation(-PI / 2 + PI, 4, "X")
    rod((0, sy - .28, fl), (.0, sy - .34, fl + .26), .01, CHR, 6); ball(0, sy - .345, fl + .27, .028, PLA, 10)
    if N == "cr_body": pipe([(.55, 1.5, .24), (.55, 1.76, .25)], .032, CHR); pipe([(.45, 1.5, .24), (.45, 1.76, .25)], .032, CHR); [cushion(s * .33 - .16, s * .33 + .16, .66, .98, .70, .84, A) for s in (-1, 1)]
    else: pipe([(.5, k - .3, zz - .08), (.5, k + .08, zz - .07)], .028, CHR)
elif N in ("cs_top", "cp_top", "cs_open", "cr_top"):
    R_ = {"cs_top": [(.83, .71, -.74, 1.18), (1.12, .66, -.47, 1.05), (1.36, .59, -.22, .86), (1.42, .565, -.13, .80)], "cs_open": [(.83, .71, -.74, 1.18), (1.12, .66, -.47, 1.05), (1.36, .59, -.22, .86), (1.42, .565, -.13, .80)], "cp_top": [(.98, .775, -.78, .60), (1.26, .74, -.55, .585), (1.52, .69, -.33, .56), (1.58, .67, -.27, .55)], "cr_top": [(.68, .74, -.52, .5), (.92, .66, -.22, .5), (1.0, .64, -.1, .5)]}[N]
    n = 48; e = 5.0
    def ring(q, off=0):
        z, w, a, b = q; c = (a + b) / 2; h = (b - a) / 2 + off; return [Vector((math.copysign(abs(math.cos(t)) ** (2 / e), math.cos(t)) * (w + off), c + math.copysign(abs(math.sin(t)) ** (2 / e), math.sin(t)) * h, z)) for t in [i / n * math.tau for i in range(n)]]
    G = [ring(q) for q in R_]
    def strip(rs, m, sel=None):
        V = [p for r in rs for p in r]; F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(rs) - 1) for i in range(n) if not sel or sel(i)]; me = bpy.data.meshes.new(nm("gl")); me.from_pydata(V, [], F); me.materials.append(m); me.polygons.foreach_set("use_smooth", [True] * len(F)); return link(bpy.data.objects.new(nm("gl"), me))
    front = lambda i: G[0][i].y < (R_[0][2] + .10) and G[0][(i + 1) % n].y < (R_[0][2] + .10)
    if N in ("cs_top", "cp_top"):
        strip(G[:3], GLS); T2 = [ring(q, .012) for q in R_]; zt = R_[-1][0]
        rf = loft([(R_[2][2] - .05, .40, zt - .07, zt - .03, 4), (R_[2][2] + .02, R_[2][1] - .02, zt - .08, zt + .02, 5), ((R_[2][2] + R_[2][3]) / 2, R_[2][1] + .015, zt - .08, zt + .075, 5), (R_[2][3] - .03, R_[2][1] - .02, zt - .08, zt + .02, 5), (R_[2][3] + .03, .40, zt - .07, zt - .03, 4)], RF, 40)
        cor = [i for i in range(n) if abs(abs(G[0][i].x) - R_[0][1] * .93) < .06 and (abs(G[0][i].y - R_[0][2]) < .14 or abs(G[0][i].y - R_[0][3]) < .14)]
        for sx in (-1, 1):
            for far in (0, 1):
                L_ = [min(r, key=lambda p: (p.x - sx * q[1] * .97) ** 2 + (p.y - (q[3] if far else q[2])) ** 2) for r, q in zip(T2, R_)]; pipe([tuple(p) for p in L_[:3]], .034, RF)
            m_ = [Vector((sx * (q[1] + .012), .36 if N == "cs_top" else .5, q[0])) for q in R_[:3]]; pipe([tuple(p) for p in m_], .024, RF)
        r0 = T2[0]; pipe([tuple(p) for p in r0] + [tuple(r0[0])], .018, PLA if N == "cp_top" else CHR, 6)
    else:
        g = strip(G[:3] if N == "cs_open" else G, GLS, front); fr = [i for i in range(n) if front(i)]; ia = min(fr, key=lambda i: G[0][i].x); ib = max(fr, key=lambda i: G[0][i].x); top = G[2] if N == "cs_open" else G[-1]
        arc = sorted([i for i in range(n) if front(i) or front((i - 1) % n)], key=lambda i: G[0][i].x); pipe([tuple(G[0][arc[0]])] + [tuple(top[i]) for i in arc] + [tuple(G[0][arc[-1]])], .02, CHR)
        if N == "cs_open": [pipe([(-.62, y, .86), (-.60, y + .03, 1.02), (0, y + .05, 1.06), (.60, y + .03, 1.02), (.62, y, .86)], .07, RF) for y in (.98,)]; cushion(-.6, .6, .92, 1.2, .84, 1.0, RF)
        else: pipe([(-.52, .62, .72), (-.50, .66, 1.0), (-.18, .67, 1.02), (-.15, .64, .74)], .022, CHR); pipe([(.52, .62, .72), (.50, .66, 1.0), (.18, .67, 1.02), (.15, .64, .74)], .022, CHR)
elif N == "sl_body":
    # a sled of ash: two runners that curl up in front, iron under them, slats across, a rail on each side, a rope loop
    for s in (-1, 1):
        pipe([(s * .36, .98, .045), (s * .36, .2, .03), (s * .36, -.55, .03), (s * .36, -.86, .08), (s * .36, -1.05, .22), (s * .36, -1.06, .40), (s * .36, -.96, .47)], .030, DW); pipe([(s * .36, .98, .012), (s * .36, -.55, -.002), (s * .36, -.88, .045), (s * .36, -1.09, .20)], .014, CHR)
        [rod((s * .36, y, .04), (s * .33, y, .30), .024, DW, 8) for y in (-.55, 0., .55, .90)]; pipe([(s * .33, .96, .31), (s * .33, -.60, .31), (s * .345, -.90, .45)], .024, DW); pipe([(s * .40, .92, .50), (s * .40, -.3, .50), (s * .385, -.72, .42)], .018, A); [rod((s * .345, y, .31), (s * .40, y, .50), .015, DW, 7) for y in (-.3, .3, .9)]
    [bx(x - .055, x + .055, -.66, 1.0, .325, .350, A, .010) for x in (-.30, -.18, -.06, .06, .18, .30)]; [bx(-.38, .38, y - .035, y + .035, .295, .326, DW, .008) for y in (-.55, 0., .55, .90)]; rod((-.36, -.99, .455), (.36, -.99, .455), .022, DW, 8)
    bx(-.30, .30, .15, .85, .352, .385, T, .015); pipe([(-.30, -1.0, .45), (-.14, -1.30, .30), (.14, -1.30, .30), (.30, -1.0, .45)], .011, P("prope", (.78, .66, .45), .9))
elif N == "cr_wing": [bx(s * .5 - .015, s * .5 + .015, 1.36, 1.5, .72, .98, PLA, .006) for s in (-1, 1)]; o = loft([(1.30, .74, .985, 1.005, 4), (1.36, .76, .975, 1.02, 4), (1.52, .76, .985, 1.03, 4), (1.60, .74, 1.01, 1.03, 4)], A, 20); [bx(s * .76 - .012, s * .76 + .012, 1.28, 1.62, .92, 1.08, A, .008) for s in (-1, 1)]
elif N == "cs_rack": [pipe([(-.56, y, 1.42), (-.54, y, 1.56), (.54, y, 1.56), (.56, y, 1.42)], .016, CHR) for y in (.0, .3, .6)]; [pipe([(x, -.05, 1.56), (x, .65, 1.56)], .014, CHR) for x in (-.5, 0, .5)]; hewn(-.4, .1, .05, .5, 1.575, 1.80, WD, .03, .0, 2); [bx(x, x + .04, .04, .51, 1.57, 1.81, STR) for x in (-.3, -.05)]; cushion(.14, .5, .05, .52, 1.575, 1.74, BAG)
elif N in ("cw_1", "cw_2", "cw_3", "cw_4"):
    r, w, h = {"cw_1": (.27, .19, .165), "cw_2": (.28, .23, .19), "cw_3": (.34, .26, .18), "cw_4": (.27, .17, .175)}[N]; lay(tyre(r, w, h, 0, 16 if N == "cw_3" else 0, CHR if N != "cw_3" else IR)); L = []
    if N == "cw_1": L = [lathe(nm("cp"), [(.001, .075), (.05, .075), (.075, .055), (.10, .05), (h - .01, .066)], CHR, (0, 0, 0), 26), lathe(nm("ww"), [(h + .012, .068), (h + .05, .07), (h + .05, .066), (h + .012, .064)], WT, (0, 0, 0), 30)]; O_ = .034
    elif N == "cw_2":
        L = [lathe(nm("cp"), [(.001, .04), (.035, .04), (.045, .02), (.045, 0)], IR, (0, 0, 0), 16), lathe(nm("rm"), [(h - .02, .0), (h - .005, .05), (h + .008, .05), (h + .008, 0)], CHR, (0, 0, 0), 30), lathe(nm("bk"), [(.001, -.02), (h - .02, -.02)], PLA, (0, 0, 0), 24)]; O_ = .065
        for i in range(10): a = i // 2 / 5 * math.tau + (.10 if i % 2 else -.10); L.append(rod((math.cos(a) * .03, math.sin(a) * .03, .02), (math.cos(a) * (h - .01), math.sin(a) * (h - .01), .035), .014, CHR, 6))
    elif N == "cw_3": L = [lathe(nm("cp"), [(.001, .06), (.04, .06), (.05, .03), (h - .01, .015)], IR, (0, 0, 0), 24)] + [lathe(nm("ho"), [(.001, .03), (.016, .03), (.016, .04), (.001, .04)], CHR, (math.cos(a) * .10, math.sin(a) * .10, 0), 8) for a in [i / 6 * math.tau for i in range(6)]]; O_ = .08
    else: L = [rod((math.cos(a) * .02, math.sin(a) * .02, .04), (math.cos(a + (.25 if i % 2 else -.25)) * h, math.sin(a + (.25 if i % 2 else -.25)) * h, .045 if i % 2 else .01), .006, CHR, 5) for i, a in enumerate([i / 22 * math.tau for i in range(22)])] + [lathe(nm("cp"), [(.001, .08), (.03, .075), (.04, .04), (.04, 0)], CHR, (0, 0, 0), 16)]; O_ = .032
    bpy.context.view_layer.update(); lay(L, O_)
else: raise SystemExit("unknown " + N)
os.makedirs("/tmp/pc", exist_ok=True); finish(f"/tmp/pc/{N}.glb", 10)
