"""Daliang, about 320 BC, in game units (a person is 1.45): a horse in parts, a light two-horse war chariot (spoked wheels, a low lacquered box open behind,
a curved pole with a yoke), a banner gate. python3.11 blender/chariot.py NAME -> /tmp/pc/NAME.glb.  Front = -Y.  bm_a = the horse's coat, bm_t = lacquer, bm_r = cloth."""
import sys, os
_NM = sys.argv[1]; sys.argv[1] = "x"; _S = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "paris43.py")).read()
exec(_S.split('def turned')[0].replace("__file__", repr(os.path.abspath(__file__)))); N = _NM
def turned(x, y, z, pr, m, k=16): return lathe(nm("tu"), pr, m, (x, y, z), k)
def made(fn):
    b = set(bpy.data.objects); fn(); return [o for o in bpy.data.objects if o not in b]
COAT = M("bm_a", (1, 1, 1), .8); LAC = M("bm_t", (1, 1, 1), .5); CLO = M("bm_r", (1, 1, 1), .9); MANE = M("c_mane", (.055, .035, .03), .95); HOOF = M("c_hoof", (.05, .04, .035), .7); WOOD = M("c_wood", (.30, .16, .07), .8); BRZ = M("c_bronze", (.62, .40, .13), .35, .5); LEA = M("c_leather", (.20, .07, .03), .7); EYE = M("c_eye", (.01, .008, .008), .1); MUZ = M("c_muz", (.16, .11, .10), .8); RED_ = M("c_red", (.62, .05, .03), .7)
def limb(R, m, n=12, sub=1, x=0):
    """rings: ((y, z), half width in x, half depth) along a path in the plane x = const"""
    V_, F = [], []
    for i, ((y, z), rx, rd) in enumerate(R):
        a, b = R[max(0, i - 1)][0], R[min(len(R) - 1, i + 1)][0]; d = Vector((0, b[0] - a[0], b[1] - a[1])).normalized(); u = Vector((1, 0, 0)).cross(d)
        for k in range(n): t = k / n * math.tau; V_.append(Vector((x, y, z)) + Vector((1, 0, 0)) * math.cos(t) * rx + u * math.sin(t) * rd)
    for i in range(len(R) - 1):
        for k in range(n): q = (k + 1) % n; F.append((i * n + k, i * n + q, (i + 1) * n + q, (i + 1) * n + k))
    F += [tuple(range(n))[::-1], tuple(range((len(R) - 1) * n, len(R) * n))]
    me = bpy.data.meshes.new(nm("l")); me.from_pydata(V_, [], F); me.materials.append(m); o = link(bpy.data.objects.new(nm("l"), me)); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    if sub: o.modifiers.new("s", "SUBSURF").render_levels = sub; o.modifiers["s"].levels = sub
    return o
def ell(x, y, z, a, b, c, m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=9, location=(x, y, z)); o = bpy.context.object; o.scale = (a, b, c); o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
if N == "hs_body":
    limb([((.66, .95), .07, .10), ((.60, .97), .17, .19), ((.46, .97), .235, .255), ((.25, .95), .235, .25), ((0, .92), .235, .255), ((-.22, .93), .235, .27), ((-.42, .95), .21, .285), ((-.56, .97), .16, .25), ((-.64, .99), .09, .16)], COAT, 16)
    limb([((-.34, 1.02), .11, .20), ((-.52, 1.18), .115, .205), ((-.66, 1.36), .095, .165), ((-.76, 1.52), .085, .135), ((-.82, 1.62), .07, .09)], COAT, 14)          # neck
    limb([((-.70, 1.60), .06, .06), ((-.76, 1.585), .10, .125), ((-.88, 1.53), .105, .125), ((-1.02, 1.45), .078, .092), ((-1.14, 1.375), .062, .070)], COAT, 14)    # head
    limb([((-1.10, 1.395), .066, .076), ((-1.18, 1.35), .070, .072), ((-1.235, 1.315), .050, .050)], MUZ, 12)
    for s in (-1, 1):
        ell(s * .092, -.885, 1.570, .022, .034, .034, EYE); ell(s * .055, -1.225, 1.345, .012, .016, .013, EYE)
        o = limb([((-.70, 1.66), .034, .022), ((-.715, 1.74), .030, .018), ((-.725, 1.80), .008, .006)], COAT, 8, 1, s * .055); o.rotation_euler[1] = 0
    for i in range(9):  # the mane, cut short and standing, as on the clay army
        t = i / 8; y = -.36 - .40 * t; z = 1.245 + .43 * t - .03 * math.sin(t * PI); o = bx(-.024, .024, -.05, .05, -.05, .085, MANE, .015); o.location = (0, y, z); o.rotation_euler[0] = -.85
    limb([((-.72, 1.70), .03, .03), ((-.82, 1.71), .036, .024), ((-.90, 1.655), .014, .012)], MANE, 8)
    limb([((.62, 1.08), .035, .04), ((.72, 1.06), .055, .06), ((.80, .92), .065, .07), ((.83, .72), .060, .065), ((.82, .52), .03, .035)], MANE, 10)
    # harness: breast strap, girth, bridle, bronze bosses, a red tassel
    for pts, r in (([(0, -.665, .93), (.17, -.58, .97), (.232, -.35, 1.02), (.235, -.12, 1.08)], .016), ([(0, -.12, 1.215), (.16, -.12, 1.15), (.243, -.12, .95), (.16, -.12, .73), (0, -.12, .665)], .018), ([(0, -1.05, 1.525), (.078, -1.06, 1.45), (0, -1.09, 1.33)], .010), ([(.080, -1.04, 1.45), (.104, -.88, 1.52), (.07, -.75, 1.66), (0, -.74, 1.71)], .010)):
        for s in (-1, 1): pipe([(s * p[0], p[1], p[2]) for p in pts], r, LEA, 6)
    for s in (-1, 1): ell(s * .083, -1.045, 1.45, .012, .024, .024, BRZ); ell(s * .245, -.12, 1.03, .012, .035, .035, BRZ)
    limb([((-.655, .93), .03, .03), ((-.685, .86), .045, .045), ((-.68, .72), .05, .05)], RED_, 8); ell(0, -.665, .95, .035, .02, .035, BRZ)
elif N in ("hs_fu", "hs_bu"):       # thigh / upper arm, hung at the origin
    if N == "hs_fu": limb([((0, .10), .06, .10), ((0, 0), .085, .13), ((.01, -.14), .070, .095), ((.0, -.30), .050, .058), ((0, -.40), .046, .050)], COAT, 12)
    else: limb([((-.02, .12), .07, .13), ((0, 0), .10, .185), ((-.02, -.16), .085, .135), ((.03, -.30), .055, .075), ((.06, -.40), .046, .058)], COAT, 12)
elif N in ("hs_fl", "hs_bl"):       # below the knee, hung at the knee
    limb([((0, .03), .046, .050), ((0, -.05), .042, .046), ((0, -.20), .030, .033), ((0, -.29), .036, .042), ((-.02, -.345), .032, .036)], COAT, 10); limb([((-.02, -.33), .040, .046), ((-.035, -.40), .056, .066)], HOOF, 12, 0)
elif N == "ch_car":                 # the axle is at the origin of y, wheels of radius .52 at x = +-.78
    AX = .52; turned(0, 0, 0, [(.001, 0)], WOOD, 6) if 0 else None
    o = lathe(nm("ax"), [(.001, -.86), (.045, -.86), (.05, 0), (.045, .86), (.001, .86)], WOOD, (0, 0, 0), 12); o.matrix_world = Matrix.Translation((0, 0, AX)) @ Matrix.Rotation(PI / 2, 4, "Y")
    bx(-.52, .52, -.42, .40, AX + .05, AX + .10, WOOD, .012); [bx(-.50 + i * .145, -.50 + i * .145 + .125, -.40, .39, AX + .10, AX + .115, M("c_pl%d" % (i % 2), (.36 - .05 * (i % 2), .21, .10), .85), .004) for i in range(7)]
    for z, r in ((AX + .30, .020), (AX + .52, .026), (AX + .66, .030)):
        hz = min(1, (z - AX) / .60); pipe([(-.52, .38, z - .06), (-.52, -.10, z), (-.50, -.36, z), (-.36, -.44, z), (0, -.45, z), (.36, -.44, z), (.50, -.36, z), (.52, -.10, z), (.52, .38, z - .06)], r, LAC if z > AX + .4 else WOOD, 8)
    for x, y in [(s * .52, y) for s in (-1, 1) for y in (.36, .16, -.06, -.28)] + [(-.30, -.445), (-.10, -.45), (.10, -.45), (.30, -.445)]: pipe([(x, y, AX + .08), (x, y, AX + .35), (x, y, AX + .64 - (.06 if y > .3 else 0))], .015, WOOD, 6)
    # lacquered hide in front and on the sides, with a painted cloud line
    for x0, x1, y0, y1 in ((-.36, .36, -.437, -.425),): bx(x0, x1, y0, y1, AX + .12, AX + .50, LAC, .004); [bx(x0 + .05 + i * .165, x0 + .16 + i * .165, y0 - .006, y0, AX + .24 + .05 * (i % 2), AX + .30 + .05 * (i % 2), BRZ, .004) for i in range(4)]
    for s in (-1, 1): bx(s * .515 - .006, s * .515 + .006, -.28, .30, AX + .12, AX + .46, LAC, .004); bx(s * .523 - .003, s * .523 + .003, -.22, .24, AX + .27, AX + .30, BRZ, .002)
    pipe([(0, .30, AX + .02), (0, -.45, AX + .02), (0, -1.0, AX + .10), (0, -1.6, AX + .42), (0, -2.25, AX + .78)], .042, WOOD, 10); ell(0, -2.27, AX + .80, .055, .06, .055, BRZ)
    pipe([(-.78, -2.12, AX + .74), (-.42, -2.12, AX + .84), (0, -2.12, AX + .74), (.42, -2.12, AX + .84), (.78, -2.12, AX + .74)], .032, LAC, 8)
    for s in (-1, 1): turned(s * .80, -2.12, AX + .72, [(.001, 0), (.045, .01), (.03, .06), (.001, .08)], BRZ, 10); pipe([(s * .18, -.45, AX + .05), (s * .30, -1.2, AX + .30), (s * .42, -1.95, AX + .52)], .012, LEA, 6)
    # a tall pennant behind
    pipe([(-.48, .36, AX + .1), (-.48, .37, AX + 1.2), (-.48, .40, AX + 2.05)], .018, WOOD, 6); ell(-.48, .40, AX + 2.08, .03, .03, .06, BRZ)
    V_ = []; n = 9
    for i in range(n + 1): u = i / n; V_ += [(-.48 + .06 * math.sin(u * 7) * u, .42 + u * .95, AX + 2.02 - u * .16), (-.48 + .06 * math.sin(u * 7 + .5) * u, .42 + u * .95, AX + 1.42 + u * .22)]
    me = bpy.data.meshes.new(nm("f")); me.from_pydata(V_, [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)]); me.materials.append(CLO); o = link(bpy.data.objects.new(nm("f"), me)); q = o.modifiers.new("s", "SOLIDIFY"); q.thickness = .014
elif N == "ch_wheel":               # lies in the plane x = 0, axle along x
    R = .52
    L = made(lambda: (lathe(nm("w"), [(R - .045, -.030), (R, -.026), (R, .026), (R - .045, .030), (R - .045, -.030)], WOOD, (0, 0, 0), 40), lathe(nm("h"), [(.001, -.15), (.055, -.15), (.065, -.06), (.095, -.03), (.095, .03), (.065, .06), (.055, .13), (.001, .15)], LAC, (0, 0, 0), 18), lathe(nm("c"), [(.058, -.155), (.066, -.15), (.066, -.11), (.058, -.10)], BRZ, (0, 0, 0), 14))) if "made" in globals() else []
    bpy.context.view_layer.update()
    for o in L: o.matrix_world = Matrix.Rotation(PI / 2, 4, "Y") @ o.matrix_world
    for i in range(22): a = i / 22 * math.tau; pipe([(0, math.cos(a) * .08, math.sin(a) * .08), (0, math.cos(a) * .28, math.sin(a) * .28), (0, math.cos(a) * (R - .03), math.sin(a) * (R - .03))], .013, LAC, 5)
elif N == "ch_gate":                # two lacquered masts with long war banners: drive between them (5 wide)
    for s in (-1, 1):
        pipe([(s * 2.5, 0, 0), (s * 2.5, 0, 2.4), (s * 2.5, 0, 4.7)], .06, LAC, 8); turned(s * 2.5, 0, 0, [(.001, 0), (.22, 0), (.20, .12), (.09, .20), (.001, .20)], WOOD, 14); ell(s * 2.5, 0, 4.78, .10, .10, .14, BRZ); pipe([(s * 2.5, 0, 4.45), (s * 3.0, 0, 4.47), (s * 3.35, 0, 4.45)], .03, WOOD, 6)
        n = 10; V_ = []
        for i in range(n + 1): z = 4.42 - i * .33; w = .09 * math.sin(i * .9); V_ += [(s * 2.62, w * .6, z), (s * 3.30, w, z - (.0 if i < n else .25))]
        me = bpy.data.meshes.new(nm("f")); me.from_pydata(V_, [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)]); me.materials.append(CLO); o = link(bpy.data.objects.new(nm("f"), me)); q = o.modifiers.new("s", "SOLIDIFY"); q.thickness = .02
        for z in (3.9, 3.2, 2.5): turned(s * 2.96, -.0, z, [(.13, -.02), (.19, -.02), (.19, .02), (.13, .02), (.13, -.02)], BRZ, 16).rotation_euler[0] = PI / 2
else: raise SystemExit("unknown " + N)
finish(f"/tmp/pc/{N}.glb", 10)
