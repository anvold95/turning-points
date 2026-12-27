"""The frozen Danube, winter 171, game units (a person is 1.45): a legionary's curved shield, an overturned supply wagon whose bed has become a ramp,
a snow-laden pine, a ridge of pack ice, a planted standard. python3.11 blender/river.py NAME -> /tmp/pc/NAME.glb.  Front = -Y."""
import sys, os
_RN = sys.argv[1]; _P = os.path.abspath(__file__); _C = open(os.path.join(os.path.dirname(_P), "chariot.py")).read().split('if N == "hs_body":')[0]
exec(_C.replace("__file__", repr(_P))); N = _RN
import random; random.seed(4)
SNOW = M("r_snow", (.86, .91, .98), .9); ICE = M("r_ice", (.46, .72, .84), .15); ICE2 = M("r_ice2", (.66, .84, .92), .2); RED = M("r_red", (.55, .035, .025), .55); GOLD = M("r_gold", (.85, .58, .12), .35, .5); IRN = M("r_iron", (.40, .42, .45), .35, .7); PLK = M("r_plank", (.34, .20, .10), .85); PLK2 = M("r_plank2", (.27, .155, .08), .85); CANV = M("r_canvas", (.74, .66, .50), .9); NEED = M("r_needle", (.05, .16, .11), .95); BARK = M("r_bark", (.16, .10, .07), .95)
def poly(V_, F, m, sol=0, bev=0):
    me = bpy.data.meshes.new(nm("p")); me.from_pydata(V_, [], F); me.materials.append(m); o = link(bpy.data.objects.new(nm("p"), me)); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    if sol: q = o.modifiers.new("s", "SOLIDIFY"); q.thickness = sol; q.offset = 0
    if bev: q = o.modifiers.new("b", "BEVEL"); q.width = bev; q.segments = 1
    return o
def slab(x, y, z, r, h, m, tilt=(0, 0), k=6):
    a0 = random.random() * 6; P0 = [(math.cos(a0 + i / k * math.tau) * r * random.uniform(.75, 1.15), math.sin(a0 + i / k * math.tau) * r * random.uniform(.75, 1.15)) for i in range(k)]
    o = poly([(a, b, -h / 2) for a, b in P0] + [(a * .94, b * .94, h / 2) for a, b in P0], [tuple(range(k))[::-1], tuple(range(k, 2 * k))] + [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)], m, 0, .02); o.location = (x, y, z); o.rotation_euler = (tilt[0], tilt[1], 0); return o
if N == "rv_scutum":      # lies on its back, hollow up, long axis along Y (1.5 x .95), .16 deep
    n = 14; W2 = .47; L2 = .80; cv = lambda x: .17 * (x / W2) ** 2
    V_ = [(-W2 + 2 * W2 * i / n, s * L2, cv(-W2 + 2 * W2 * i / n) + .05) for s in (-1, 1) for i in range(n + 1)]
    o = poly(V_, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], RED, .035); o.data.polygons.foreach_set("use_smooth", [True] * n)
    def rib(x0, y0, x1, y1, w, m, lift=.022):     # a painted strip that follows the curve, inside
        k = 8; dx, dy = x1 - x0, y1 - y0; l = math.hypot(dx, dy); px, py = -dy / l * w / 2, dx / l * w / 2; V2 = []
        for i in range(k + 1): x, y = x0 + dx * i / k, y0 + dy * i / k; V2 += [(x + px, y + py, cv(x + px) + .05 + lift), (x - px, y - py, cv(x - px) + .05 + lift)]
        poly(V2, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(k)], m, .008)
    for s in (-1, 1): rib(s * .455, -.79, s * .455, .79, .03, GOLD); rib(-.46, s * .785, .46, s * .785, .03, GOLD)
    for sx in (-1, 1):
        for sy in (-1, 1): rib(sx * .05, sy * .20, sx * .20, sy * .44, .035, GOLD); rib(sx * .20, sy * .44, sx * .13, sy * .50, .03, GOLD); rib(sx * .13, sy * .50, sx * .30, sy * .72, .035, GOLD); rib(sx * .14, sy * .10, sx * .40, sy * .20, .03, GOLD)
    lathe(nm("u"), [(.001, .015), (.10, .02), (.13, .075), (.165, .08), (.165, .09), (.12, .09)], IRN, (0, 0, 0), 20); pipe([(-.16, 0, .12), (0, 0, .15), (.16, 0, .12)], .018, LEA, 8)
elif N == "rv_wagon":     # the bed leans on its broken axle: low end at -Y, 0; high end at +Y, 1.45 up
    a = math.atan2(1.45, 4.3)
    def on(o):
        bpy.context.view_layer.update(); o.matrix_world = Matrix.Rotation(a, 4, "X") @ o.matrix_world; return o
    for i in range(9): x = -1.45 + i * .325; on(bx(x, x + .305, 0, 4.55, -.05, .02, PLK if i % 2 else PLK2, .012))
    for y in (.5, 1.9, 3.3, 4.3): on(bx(-1.5, 1.5, y, y + .14, -.17, -.05, PLK2, .01))
    for s in (-1, 1): on(bx(s * 1.50 - .04, s * 1.50 + .04, .6, 4.4, .0, .17, PLK2, .01)); [on(bx(s * 1.50 - .05, s * 1.50 + .05, y, y + .09, -.05, .30, PLK, .01)) for y in (1.2, 2.6, 4.0)]
    on(bx(-1.40, 1.40, .03, .10, .02, .03, IRN)); on(bx(-1.40, 1.40, 4.44, 4.52, .02, .035, IRN))
    for s, y, tl in ((1, 3.15, .18), (-1, 3.35, -.30)):      # wheels
        L = made(lambda: (lathe(nm("w"), [(.62, -.05), (.70, -.045), (.70, .045), (.62, .05), (.62, -.05)], PLK2, (0, 0, 0), 28), lathe(nm("h"), [(.001, -.16), (.10, -.15), (.13, 0), (.10, .15), (.001, .16)], PLK, (0, 0, 0), 14), [bx(-.035, .035, .08, .64, -.03, .03, PLK, .006) for _ in range(0)]))
        for i in range(8): t = i / 8 * math.tau; L += made(lambda: pipe([(math.cos(t) * .10, math.sin(t) * .10, 0), (math.cos(t) * .64, math.sin(t) * .64, 0)], .035, PLK, 6))
        bpy.context.view_layer.update()
        for o in L: o.matrix_world = Matrix.Translation((s * 1.78, y, .70)) @ Matrix.Rotation(tl, 4, "Y") @ Matrix.Rotation(PI / 2, 4, "Y") @ o.matrix_world
    for x, y, r in ((-2.5, 1.0, .3), (2.45, 1.5, 1.2), (2.7, .5, 2.2)):      # spilled barrels, sacks
        o = lathe(nm("b"), [(.001, -.42), (.24, -.42), (.31, -.15), (.31, .15), (.24, .42), (.001, .42)], PLK, (0, 0, 0), 16); bpy.context.view_layer.update(); o.matrix_world = Matrix.Translation((x, y, .30)) @ Matrix.Rotation(r, 4, "Z") @ Matrix.Rotation(PI / 2, 4, "Y") @ o.matrix_world
        for z in (-.26, .26): o = lathe(nm("h"), [(.292, -.03), (.302, -.03), (.302, .03), (.292, .03)], IRN, (0, 0, z), 16); bpy.context.view_layer.update(); o.matrix_world = Matrix.Translation((x, y, .30)) @ Matrix.Rotation(r, 4, "Z") @ Matrix.Rotation(PI / 2, 4, "Y") @ o.matrix_world
    for x, y in ((-2.35, 2.1), (-2.7, 2.6), (2.3, 2.4)): ell(x, y, .22, .34, .28, .24, CANV)
    pipe([(0, .1, -.02), (.3, -.7, .10), (.9, -1.4, .04)], .05, PLK2, 8)
elif N == "rv_pine":
    limb([((0, 0), .20, .20), ((0, 1.2), .15, .15), ((0, 5.6), .03, .03)], BARK, 8, 0)
    for j in range(7):
        z = 1.0 + j * .74; r = 1.75 * (1 - j / 7.6); k = 11 - j; V_ = [(0, 0, z + .95)]; S_ = [(0, 0, z + 1.0)]
        for i in range(2 * k): t = i / (2 * k) * math.tau + j; q = r * (1 if i % 2 else .66) * random.uniform(.9, 1.08); V_.append((math.cos(t) * q, math.sin(t) * q, z - (.16 if i % 2 else 0) + random.uniform(-.05, .05))); S_.append((math.cos(t) * q * .82, math.sin(t) * q * .82, z + .19 + random.uniform(-.03, .05)))
        F = [(0, 1 + i, 1 + (i + 1) % (2 * k)) for i in range(2 * k)]; poly(V_, F + [tuple(range(1, 2 * k + 1))[::-1]], NEED); poly(S_, F, SNOW, .05)
elif N == "rv_ridge":     # pack ice pushed up into a wall
    for i in range(13): x = random.uniform(-1.3, 1.3); slab(x, random.uniform(-.45, .45), .15 + .55 * (1 - abs(x) / 1.5) * random.random(), random.uniform(.35, .75), random.uniform(.12, .26), ICE if i % 3 else ICE2, (random.uniform(-1, 1), random.uniform(-.7, .7)), random.choice((4, 5, 6)))
    for i in range(5): slab(random.uniform(-1.2, 1.2), random.uniform(-.4, .4), .75 + random.random() * .2, .32, .08, SNOW, (random.uniform(-.4, .4), random.uniform(-.4, .4)))
elif N == "rv_std":       # a standard, frozen into the ice
    pipe([(0, 0, 0), (.05, 0, 1.6), (.12, 0, 3.4)], .035, PLK2, 8); pipe([(-.42, 0, 3.0), (.12, 0, 3.02), (.66, 0, 3.0)], .025, PLK2, 6); n = 6; V_ = []
    for i in range(n + 1): z = 2.98 - i * .19; w = .05 * math.sin(i * 1.3); V_ += [(-.34, w, z), (.58, w * .6, z)]
    poly(V_, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], RED, .015); ell(.12, 0, 3.48, .10, .05, .12, GOLD)
    for z in (2.62, 2.30): bx(-.10, .34, -.07, -.05, z, z + .05, GOLD)
else: raise SystemExit("unknown " + N)
finish(f"/tmp/pc/{N}.glb", 10)
