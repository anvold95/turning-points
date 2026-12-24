"""Houses and landmarks for the horizon: few faces, right silhouettes. Metres, front = -Y. python3.11 blender/far.py NAME -> /tmp/pc/far_NAME.glb"""
import sys, random, os
os.environ["NYLIB"] = "1"; ARG = sys.argv[1]; sys.argv[1] = "lib"
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "nyc.py")).read().split('if N == "arch": arch()')[0])
N = ARG; random.seed(N); C = lambda n, r, g, b, k=.85: P("f_" + n, (r, g, b), k)
GL = C("glass", .1, .16, .24, .3); W1 = C("wall1", .9, .8, .62); W2 = C("wall2", .84, .68, .46); W3 = C("wall3", .93, .88, .76); TI = C("tile", .66, .24, .12); SL = C("slate", .2, .26, .36); WD = C("wood", .34, .2, .11); ST = C("stone", .72, .64, .5); GR = C("grey", .5, .5, .5); WH = C("white", .95, .92, .84); RD = C("red", .55, .1, .06); GN = C("green", .16, .4, .3); GO = C("gold", .85, .62, .2, .4)
def quad(x, y, z, w, h, m, ry=0): bm = bmesh.new(); V = [bm.verts.new(v) for v in ((-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, 0, h), (-w / 2, 0, h))]; bm.faces.new(V); o = mesh_from_bm(nm("q"), bm, m, (x, y, z)); o.rotation_euler = (0, 0, ry); return o
def windows(w, d, fl, fh, z0, n, m, ww=.9, hh=1.5, md=0, fr=None):
    for f in range(fl):
        for i in range(n):
            x = -w / 2 + w * (i + .5) / n; z = z0 + f * fh
            for s in (-1, 1): fr and quad(x, s * (d / 2 + .015), z - .12, ww + .3, hh + .28, fr); quad(x, s * (d / 2 + .03), z, ww, hh, m)
        for i in range(md):
            y = -d / 2 + d * (i + .5) / md; [quad(s * (w / 2 + .03), y, z0 + f * fh, ww, hh, m, math.pi / 2) for s in (-1, 1)]
def gable(w, d, h, rise, m, ov=.4, wall=None, z=0):
    wall and prism(nm("gb"), [(-d / 2, 0), (d / 2, 0), (0, rise)], w - .1, wall, (0, 0, h + z), rz=math.pi / 2); L = math.hypot(d / 2 + ov, rise * (d / 2 + ov) / (d / 2)); a = math.atan2(rise, d / 2)
    for s in (-1, 1): o = box(nm("r"), w + ov, L, .18, (0, s * (d / 2 + ov) / 2, z + h + rise / 2 - rise * ov / d), m); o.rotation_euler = (-s * a, 0, 0)
def hip(w, d, z, rise, m, ov=.6, top=.45):
    bm = bmesh.new(); W, D = w / 2 + ov, d / 2 + ov; t = max(.05, W - D * (1 - .02)) if W > D else .05; b = [bm.verts.new(v) for v in ((-W, -D, 0), (W, -D, 0), (W, D, 0), (-W, D, 0))]; r = [bm.verts.new((-t, 0, rise)), bm.verts.new((t, 0, rise))]; bm.faces.new((b[0], b[1], r[1], r[0])); bm.faces.new((b[1], b[2], r[1])); bm.faces.new((b[2], b[3], r[0], r[1])); bm.faces.new((b[3], b[0], r[0])); bm.faces.new(b[::-1]); return mesh_from_bm(nm("h"), bm, m, (0, 0, z))
def spire(x, y, z, r, h, m, n=8): o = lathe(nm("sp"), [(r, 0), (.02, h)], m, (x, y, z), n); return o
if N == "greek": bx(-6, 6, -5, 5, 0, 5.4, W2); [bx(-6.02, 6.02, -5.02, 5.02, a, a + .5, ST) for a in (0,)]; hip(12, 10, 5.4, 1.8, TI); quad(-2, -5.05, 0, 1.3, 2.3, WD); windows(12, 10, 1, 3, 3.4, 4, GL, .7, .8)
elif N == "han": bx(-7, 7, -4, 4, .6, 4.2, W3); bx(-7.6, 7.6, -4.6, 4.6, 0, .6, ST); [bx(x - .16, x + .16, -4.15, -3.85, .6, 4.2, RD) for x in frange(-7, 7, 6)]; hip(14, 8, 4.2, 3.2, SL, 1.3); bx(-3.2, 3.2, -.2, .2, 7.2, 7.6, SL); quad(0, -4.08, .6, 2, 2.6, WD); windows(14, 8, 1, 3, 1.6, 5, WD, 1.4, 1.5)
elif N == "hut": bx(-3.4, 3.4, -2.6, 2.6, 0, 2.4, W2); hip(6.8, 5.2, 2.4, 2.8, C("thatch", .52, .4, .2), .7); quad(0, -2.64, 0, 1.1, 1.9, WD)
elif N == "andal": bx(-5.5, 5.5, -4.5, 4.5, 0, 6.2, WH); hip(11, 9, 6.2, 1.6, TI); windows(11, 9, 1, 3, 3.9, 3, GL, .8, 1.2, 2); quad(-2.5, -4.55, 0, 1.5, 2.6, GN); bx(2.5, 5.5, -4.5, -1.5, 6.2, 8.4, WH); o = hip(3, 3, 8.4, .9, TI, .4); o.location = (4, -3, 8.4)
elif N == "gabled":    # a Baltic merchant's house, its stepped gable to the street
    bx(-3.6, 3.6, -7, 7, 0, 9.4, W1); [bx(-3.6 + k * .62, 3.6 - k * .62, -7.05, -6.75, 9.4 + k * .92, 9.4 + (k + 1) * .92, W1) for k in range(6)]
    for s in (-1, 1): o = box(nm("r"), .2, 14, 6.7, (s * 1.85, 0, 12), TI); o.rotation_euler = (0, s * -.583, 0)
    windows(7.2, 14, 3, 2.9, 1.2, 3, GL, 1.0, 1.7, 3, WH); quad(0, -7.08, 9.8, 1, 1.4, GL); quad(0, -7.06, 0, 1.3, 2.3, GN)
elif N == "gabled2": bx(-5, 5, -5.5, 5.5, 0, 7.6, W2); gable(10, 11, 7.6, 4.6, TI, .4, W2); windows(10, 11, 2, 3.3, 1.4, 4, GL, 1.0, 1.7, 3, WH); bx(2, 3, -.6, .4, 10, 13.4, RD)
elif N in ("paris", "paris2"):
    w = 13 if N == "paris" else 10; fl = 4 if N == "paris" else 3; h = 4 + fl * 3.2; bx(-w / 2, w / 2, -6, 6, 0, h, W3 if N == "paris" else W1); bx(-w / 2 - .25, w / 2 + .25, -6.25, 6.25, h, h + .4, WH)
    o = lathe(nm("m"), [(1, 0), (.86, 3.0), (.6, 3.9), (.001, 4.1)], SL, (0, 0, h + .4), 4); o.rotation_euler = (0, 0, math.pi / 4); o.scale = (w / 2 * 1.414, 6 * 1.414, 1); bpy.context.view_layer.update()
    windows(w, 12, fl, 3.2, 4.6, 5 if N == "paris" else 4, GL, 1.05, 2.0, 3, WH); quad(0, -6.05, 0, w * .86, 3.2, WD); [bx(-w / 2, w / 2, -6.35, -6, 4 + k * 3.2, 4.14 + k * 3.2, GR) for k in (1, fl)]; [bx(x - .55, x + .55, -5.75, -4.6, h + 1.0, h + 2.7, WH) for x in frange(-w / 2 + 1.6, w / 2 - 1.6, 4)]; [bx(s * w / 2 - .5, s * w / 2 + .5, -2, 2, h, h + 5.6, W1) for s in (-1, 1)]
elif N == "jeru": bx(-5, 5, -5, 5, 0, 8.6, W3); bx(-5.2, 5.2, -5.2, 5.2, 8.6, 9.3, WH); windows(10, 10, 2, 3.8, 1.6, 3, GL, 1.0, 1.8, 3); cyl(-2, 1, 9.3, 10.6, .7, .7, WH, 8); bx(1, 4, 0, 3.5, 9.3, 11.4, W3)
elif N == "jeru2": bx(-4, 4, -4.5, 4.5, 0, 5.2, W1); lathe(nm("d"), [(2.8, 0), (2.4, 1), (1.4, 1.7), (.01, 2)], W3, (0, 0, 5.2), 14); windows(8, 9, 1, 3, 1.8, 2, GL, .9, 1.5, 2)
elif N == "eiffel":
    K = C("iron", .34, .25, .19); Z = [0, 57, 115, 276, 300]; R = [62, 35, 19, 5, 3]; pts = [(R[0], 0), (46, 28), (35, 57), (26, 85), (19, 115), (12, 170), (8, 220), (5, 276)]
    for a in range(4):
        sx, sy = ((1, 1), (1, -1), (-1, -1), (-1, 1))[a]
        for (r0, z0), (r1, z1) in zip(pts, pts[1:]):
            t = lambda r, z: max(1.3, 11 - z / 13)
            for ox, oy in ((0, 0), (1, 0), (0, 1), (1, 1)): e0, e1 = t(r0, z0), t(r1, z1); rod((sx * (r0 - ox * e0), sy * (r0 - oy * e0), z0), (sx * (r1 - ox * e1), sy * (r1 - oy * e1), z1), 1.0, K, 4)
            for k in range(2): u0, u1 = k / 2, (k + 1) / 2; q = lambda u: (r0 + (r1 - r0) * u, z0 + (z1 - z0) * u); (a0, b0), (a1, b1) = q(u0), q(u1); e0, e1 = t(a0, b0), t(a1, b1); rod((sx * a0, sy * a0, b0), (sx * a1, sy * (a1 - e1), b1), .55, K, 4); rod((sx * a0, sy * (a0 - e0), b0), (sx * a1, sy * a1, b1), .55, K, 4); rod((sx * a0, sy * a0, b0), (sx * (a1 - e1), sy * a1, b1), .55, K, 4); rod((sx * (a0 - e0), sy * a0, b0), (sx * a1, sy * a1, b1), .55, K, 4)
    for z, r, h in ((57, 37, 5), (115, 21, 4), (276, 8, 5)): bx(-r, r, -r, r, z, z + h, K)
    for q in range(4):
        A_ = [(48 * math.cos(b), 8 + 44 * math.sin(b)) for b in frange(0, math.pi, 13)]
        for (x0, z0), (x1, z1) in zip(A_, A_[1:]): p0, p1 = ((x0, -54 + z0 * .3), (x1, -54 + z1 * .3)); c, s = ((1, 0), (0, 1), (-1, 0), (0, -1))[q]; f = lambda p, z: (p[0] * c - p[1] * s, p[0] * s + p[1] * c, z); rod(f(p0, z0), f(p1, z1), 1.2, K, 4)
    rod((0, 0, 280), (0, 0, 312), 1.3, K, 6)
elif N == "notredame":
    [bx(s * 14 - 6.5, s * 14 + 6.5, -8, 6, 0, 60, W1) for s in (-1, 1)]; bx(-8, 8, -7, 6, 0, 40, W1); [[quad(s * 14 + q * 2.7, -8.06, 42, 2.6, 15, GL) for q in (-1, 1)] for s in (-1, 1)]; o = cyl(0, -7.2, 24, 24.2, 5.4, 5.4, GL, 18); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (0, -7.1, 30); [quad(x, -8.07, 0, 5.4, 11, WD) for x in (-14, 0, 14)]; bx(-19, 19, 6, 104, 0, 22, W2); bx(-7, 7, 6, 104, 22, 33, W1); o = prism(nm("rf"), [(-8, 33), (8, 33), (0, 45)], 98, SL, (0, 55, 0), rz=0); bx(-24, 24, 46, 60, 0, 33, W1); spire(0, 53, 43, 2.6, 48, SL)
elif N == "church": bx(-6, 6, 0, 30, 0, 13, RD); prism(nm("rf"), [(-6.8, 13), (6.8, 13), (0, 23)], 31, TI, (0, 15, 0), rz=0); bx(-4.5, 4.5, -8, 1, 0, 30, RD); [quad(s, -8.05, 20, 1.4, 5, GL) for s in (-2, 2)]; spire(0, -3.5, 30, 6.2, 26, SL, 4).rotation_euler = (0, 0, math.pi / 4); [quad(s * 6.05, y, 3, 1.6, 7, GL, math.pi / 2) for s in (-1, 1) for y in (6, 13, 20, 27)]
elif N == "castle": bx(-34, 34, -10, 6, 0, 18, W2); prism(nm("rf"), [(-11, 18), (7, 18), (-2, 28)], 68, TI, (0, 0, 0), rz=math.pi / 2); bx(-30, -20, -14, -4, 0, 48, RD); spire(-25, -9, 48, 7, 36, SL, 8); [cyl(x, -10, 0, 24, 5, 5, W2, 12) and spire(x, -10, 24, 6, 10, TI, 12) for x in (34,)]; windows(68, 16, 3, 5, 3, 13, GL, 1.6, 2.6)
elif N == "minaret": bx(-4.4, 4.4, -4.4, 4.4, 0, 34, W1); [quad(s, -4.46, z, 1.5, 4, GL) for s in (-1.6, 1.6) for z in (9, 19, 28)]; bx(-4.9, 4.9, -4.9, 4.9, 34, 35.4, WH); bx(-2.4, 2.4, -2.4, 2.4, 35.4, 43, W1); lathe(nm("d"), [(2.6, 0), (2.3, 1.6), (1.2, 2.8), (.02, 3.3)], GN, (0, 0, 43), 12); [ball(0, 0, 47 + k * 1.1, .7 - k * .17, GO, 8) for k in range(3)]
elif N == "tower": bx(-3.6, 3.6, -3.6, 3.6, 0, 12, W2); bx(-4.4, 4.4, -4.4, 4.4, 12, 12.6, WD); [bx(a - .2, a + .2, b - .2, b + .2, 12.6, 15.4, RD) for a in (-3.4, 3.4) for b in (-3.4, 3.4)]; hip(7, 7, 15.4, 3, SL, 1.4)
elif N == "ymca": bx(-3.6, 3.6, -3.6, 3.6, 0, 38, W3); bx(-4.1, 4.1, -4.1, 4.1, 30, 31, WH); [quad(s, -3.66, 32, 1, 4, GL) for s in (-1.4, 1.4)]; lathe(nm("d"), [(3.6, 0), (3.1, 2), (1.6, 3.6), (.02, 4.4)], WH, (0, 0, 38), 14); bx(-26, 26, 2, 14, 0, 13, W3); lathe(nm("d"), [(6, 0), (5, 3), (2.6, 5), (.02, 6)], W1, (-20, 8, 13), 14); lathe(nm("d"), [(6, 0), (5, 3), (2.6, 5), (.02, 6)], W1, (20, 8, 13), 14); windows(52, 0, 2, 5, 3, 12, GL, 1.2, 2.4)
elif N == "mill": lathe(nm("m"), [(4, 0), (2.8, 9)], WD, (0, 0, 0), 8); lathe(nm("c"), [(3.1, 0), (2.4, 1.6), (.02, 2.8)], RD, (0, 0, 9), 8); [(lambda o: setattr(o, "rotation_euler", (0, a, 0)))(bx(-.75, .75, -3.5, -3.4, 1, 8.5, WH)) for a in ()]; [prism(nm("s"), [(math.cos(a) * 1 - math.sin(a) * .8, 10 + math.sin(a) * 1 + math.cos(a) * .8), (math.cos(a) * 8.4 - math.sin(a) * .8, 10 + math.sin(a) * 8.4 + math.cos(a) * .8), (math.cos(a) * 8.4 + math.sin(a) * .8, 10 + math.sin(a) * 8.4 - math.cos(a) * .8), (math.cos(a) + math.sin(a) * .8, 10 + math.sin(a) - math.cos(a) * .8)], .12, WH, (0, -3.6, 0), rz=0) for a in (.4, .4 + math.pi / 2, .4 + math.pi, .4 + 1.5 * math.pi)]
else: raise SystemExit("unknown")
os.makedirs("/tmp/pc", exist_ok=True); finish(f"/tmp/pc/far_{N}.glb", 6)
