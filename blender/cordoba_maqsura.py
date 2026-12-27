"""The space before the mihrab in the Great Mosque of Cordoba (al-Hakam II, 965), after the user's section drawings and photographs. Game units.
KIND=screen: one wall of the maqsura, 5.44 wide: three five-lobed arches on marble columns, and over them arches that cross each other in the air.
KIND=dome:   the drum with its lattice windows, eight ribs that cross to an eight-pointed star, a scalloped cupola, tiles outside. Base at z = 0.
KIND=mihrab: the portal: a horseshoe of mosaic wedges, the square frame with its gold writing, a blind arcade of three-lobed arches, the niche with a shell.  Front = +Y (= north in the game)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _kit import *
KIND = os.environ.get("KIND", "screen")
W = M("stone_light", (0.80, 0.71, 0.55), .8); R = M("brick_red", (0.60, 0.16, 0.09), .85); K = M("stone", (0.62, 0.53, 0.38), .8)
CB = [M("marble_grey", (0.23, 0.23, 0.25), .4), M("marble_pink", (0.45, 0.24, 0.20), .4)]; MW = M("marble", (0.68, 0.64, 0.58), .4)
GO = M("mosaic_gold", (0.66, 0.42, 0.10), .4, .15); BL = M("mosaic_blue", (0.05, 0.12, 0.34), .5); RE = M("mosaic_red", (0.52, 0.09, 0.05), .6); GN = M("mosaic_green", (0.07, 0.27, 0.16), .55); LG = M("window_light", (0.95, 0.88, 0.66), .5); TI = M("roof_tile", (0.60, 0.25, 0.12), .85)
import random
pi = math.pi
from mathutils import Matrix
def ball(x, y, z, r, m, k=8):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=k, v_segments=max(4, k // 2 + 1), radius=r); bmesh.ops.translate(bm, verts=bm.verts, vec=(x, y, z)); return mesh_from_bm(nm("ba"), bm, m)
def flat(P, y0, y1, m):
    """a polygon in x,z, from depth y0 to y1"""
    bm = bmesh.new(); a = [bm.verts.new((x, y0, z)) for x, z in P]; b = [bm.verts.new((x, y1, z)) for x, z in P]; bm.faces.new(a); bm.faces.new(b[::-1]); n = len(P)
    for k in range(n): j = (k + 1) % n; bm.faces.new((a[k], b[k], b[j], a[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); return mesh_from_bm(nm("f"), bm, m)
def inner(R_, nl, a0, a1):
    """how far in the arch reaches at an angle: plain, or scooped into nl lobes"""
    if not nl: return lambda t: R_
    d = (a1 - a0) / nl; rc = R_ * .86; a = rc * math.sin(d / 2) * 1.06
    def f(t):
        u = min(max((t - a0) / d, 0), nl - 1e-6); q = (u - int(u) - .5) * d; return rc * math.cos(q) + math.sqrt(max(0, a * a - (rc * math.sin(q)) ** 2))
    return f
def arch(cx, cz, R_, band, nl, nv, dep, a0=0, cols=(W, R), sub=3, y=0, edge=None, prou=.02):
    a1 = pi - a0; f = inner(R_, nl, a0, a1); top = max(f(a0 + (a1 - a0) * i / 60) for i in range(61)); ro = top + band
    for i in range(nv):
        t = [a0 + (a1 - a0) * (i + q / sub) / nv for q in range(sub + 1)]; o = prou if i % 2 else 0
        flat([(cx + f(u) * math.cos(u), cz + f(u) * math.sin(u)) for u in t] + [(cx + ro * math.cos(u), cz + ro * math.sin(u)) for u in t[::-1]], y - dep / 2 - o, y + dep / 2 + o, cols[i % len(cols)])
    if edge:
        for i in range(nv):
            t = [a0 + (a1 - a0) * (i + q) / nv for q in range(2)]
            flat([(cx + q * math.cos(u), cz + q * math.sin(u)) for q, u in ((ro, t[0]), (ro, t[1]), (ro + .07, t[1]), (ro + .07, t[0]))], y - dep / 2 - .05, y + dep / 2 + .05, edge)
    return ro
def column(x, y, h, m, r=.125):
    """base, shaft, a Corinthian capital with two rows of leaves, and the block the arch stands on"""
    lathe(nm("b"), [(r * 1.5, 0), (r * 1.5, .06), (r * 1.25, .10), (r * 1.3, .14), (r * 1.02, .18)], K, (x, y, 0), 12); hc = h - .16
    lathe(nm("s"), [(r, .16), (r * .92, hc - .42), (r * 1.06, hc - .41), (r * 1.06, hc - .38), (0, hc - .38)], m, (x, y, 0), 12)
    lathe(nm("c"), [(r * .92, 0), (r * 1.0, .16), (r * 1.35, .36), (0, .36)], K, (x, y, hc - .39), 10)
    for row, (z0, hh, out) in enumerate(((.0, .17, .035), (.13, .19, .06))):
        for k in range(8):
            a = (k + row * .5) * pi / 4; c, s = math.cos(a), math.sin(a); q = r * (.95 + row * .12); w = .045
            V = [(-w, q, z0), (w, q, z0), (-w * 1.1, q + .012, z0 + hh * .6), (w * 1.1, q + .012, z0 + hh * .6), (0, q + out + .03, z0 + hh), (0, q + out + .035, z0 + hh * .8)]
            bm = bmesh.new(); v = [bm.verts.new((x + py * c - px * s, y + py * s + px * c, hc - .39 + pz)) for px, py, pz in V]; [bm.faces.new([v[i] for i in f]) for f in ((0, 1, 3, 2), (2, 3, 4), (3, 5, 4), (2, 4, 5), (1, 0, 2, 5, 3))]; mesh_from_bm(nm("l"), bm, K)
    bx(x - r * 1.55, x + r * 1.55, y - r * 1.55, y + r * 1.55, hc - .04, hc + .02, K); lathe(nm("i"), [(r * 1.75, 0), (r * 2.35, .10), (r * 2.35, .16), (0, .16)], W, (x, y, hc), 4).rotation_euler[2] = pi / 4
if KIND == "screen":
    S = 5.44; X = [-S / 2, -S / 6, S / 6, S / 2]; D = .46
    for i, x in enumerate(X):
        if i in (1, 2): column(x, 0, 3.05, CB[i % 2])
        else: column(x, 0, 3.05, CB[(i + 1) % 2], .14)
        bx(x - .15, x + .15, -D / 2, D / 2, 3.05, 5.35, W); bx(x - .20, x + .20, -D / 2 - .05, D / 2 + .05, 4.38, 4.50, K)
        for q in range(3): [bx(x - .13, x + .13, s * (D / 2 + .03 + q * .035) - .05, s * (D / 2 + .03 + q * .035) + .05, 4.12 + q * .08, 4.19 + q * .08, K) for s in (-1, 1)]      # rolls under the moulding
    for i in range(3): arch((X[i] + X[i + 1]) / 2, 3.32, .72, .22, 5, 15, D, -.18, edge=K)
    # over them: arches two bays wide that cross, lobed, one a little deeper than the other
    for j, (cx, r) in enumerate(((X[1], S / 3 - .16), (X[2], S / 3 - .16))): arch(cx, 4.52, r, .20, 7, 19, D - .06 * j, 0, edge=K, prou=.015)
    for s in (-1, 1): # the half arches at the ends of the row
        cx = s * S / 2; f = inner(S / 3 - .16, 7, 0, pi); n = 10
        for i in range(n):
            t = [pi / 2 + s * (pi / 2) * (i + q / 3) / n for q in range(4)]; top = max(f(pi * k / 60) for k in range(61)) + .20
            flat([(cx + f(u) * math.cos(u), 4.52 + f(u) * math.sin(u)) for u in t] + [(cx + top * math.cos(u), 4.52 + top * math.sin(u)) for u in t[::-1]], -D / 2 + .05, D / 2 - .05, R if i % 2 else W)
    # the wall above, carved: a band of small three-lobed blind arches and a cornice
    ztop = 7.62; zt = 6.42; f_ = lambda x: max([4.52 + math.sqrt(max(0, 1.80 ** 2 - (x - c) ** 2)) for c in (X[0], X[1], X[2], X[3]) if abs(x - c) < 1.80] + [4.6]); n = 24; xs = [-S / 2 + S * i / n for i in range(n + 1)]
    flat([(x, f_(x)) for x in xs] + [(S / 2, ztop), (-S / 2, ztop)], -.16, .16, W)
    for s in (-1, 1):
        bx(-S / 2, S / 2, s * .20 - .05, s * .20 + .05, 6.50, 6.60, K); bx(-S / 2, S / 2, s * .22 - .08, s * .22 + .08, 7.46, 7.62, K)
        for i in range(8):
            cx = -S / 2 + (i + .5) * S / 8; arch(cx, 7.0, .20, .05, 3, 7, .10, 0, (GO, RE), 2, s * .18); [bx(cx + q * .27 - .03, cx + q * .27 + .03, s * .18 - .04, s * .18 + .04, 6.6, 7.0, K) for q in (-1, 1)]; bx(cx - .22, cx + .22, s * .165 - .006, s * .165 + .006, 6.6, 7.05, BL if i % 2 else GN)
elif KIND == "dome":
    A = 2.62; Rv = A / math.cos(pi / 8); oct_ = lambda r, z, o=pi / 8: [(r * math.cos(o + k * pi / 4), r * math.sin(o + k * pi / 4), z) for k in range(8)]
    # square to octagon: a flat corner in each angle, on a small lobed squinch
    for sx in (-1, 1):
        for sy in (-1, 1):
            t = A * math.tan(pi / 8); P = [(sx * 2.72, sy * t), (sx * 2.72, sy * 2.72), (sx * t, sy * 2.72)]; bm = bmesh.new(); a = [bm.verts.new((x, y, .0)) for x, y in P]; b = [bm.verts.new((x, y, .22)) for x, y in P]; bm.faces.new(a); bm.faces.new(b[::-1]); [bm.faces.new((a[i], b[i], b[(i + 1) % 3], a[(i + 1) % 3])) for i in range(3)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); mesh_from_bm(nm("sq"), bm, K)
    H1 = 1.75
    for k in range(8):   # eight walls, each with a window behind a lobed arch
        b0 = set(bpy.data.objects); w = 2 * A * math.tan(pi / 8); bx(-w / 2, -.44, 0, .30, .0, H1, W); bx(.44, w / 2, 0, .30, 0, H1, W); bx(-.44, .44, 0, .30, 0, .45, W); bx(-.44, .44, 0, .30, 1.42, H1, W)
        bx(-.44, .44, .16, .20, .45, 1.42, LG); [bx(q - .012, q + .012, .11, .15, .45, 1.42, K) for q in (-.29, -.15, 0, .15, .29)]; [bx(-.44, .44, .11, .15, q - .012, q + .012, K) for q in (.6, .76, .92, 1.08, 1.24)]
        arch(0, .98, .38, .10, 5, 11, .12, 0, (W, R), 3, -.05); bx(-w / 2, w / 2, -.09, .0, .16, .26, GO); bx(-w / 2, w / 2, -.07, .0, 1.62, 1.75, K)
        for s in (-1, 1): bx(s * .47 - .04, s * .47 + .04, -.10, -.02, .26, .98, CB[k % 2])
        bpy.context.view_layer.update(); T = Matrix.Rotation(k * pi / 4, 4, "Z") @ Matrix.Translation((0, A, 0))
        for o in set(bpy.data.objects) - b0: o.matrix_world = T @ o.matrix_world
    # eight ribs, each from one corner of the octagon to the third next: they cross to a star
    V8 = oct_(Rv - .12, 0)
    for k in range(8):
        p, q = Vector(V8[k][:2]), Vector(V8[(k + 3) % 8][:2]); L = (q - p).length; n = 14; u = (q - p) / L; nrm = Vector((-u.y, u.x)); pr = []
        for i in range(n + 1):
            t = pi * i / n; d = L / 2 - L / 2 * math.cos(t); z = .95 + 1.62 * math.sin(t); c = p + u * d; dn = Vector((math.cos(t) * L / 2, 1.62 * math.sin(t))).normalized()
            pr.append([(*(c + nrm * s * .10 + u * (-dn.x) * e), z + dn.y * e) for s, e in ((-1, 0), (1, 0), (1, .20), (-1, .20))])
        bm = bmesh.new(); vs = [[bm.verts.new(v) for v in r] for r in pr]
        for i in range(n): [bm.faces.new((vs[i][j], vs[i][(j + 1) % 4], vs[i + 1][(j + 1) % 4], vs[i + 1][j])) for j in range(4)]
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); mesh_from_bm(nm("rib"), bm, W if k % 2 else GO)
    # the shell above the ribs, painted in wedges, and the scalloped cupola in the middle
    def shell(prof, n, mats, scal=0):
        for k in range(n):
            bm = bmesh.new(); st = []
            for r, z in prof: st.append([bm.verts.new((r * (1 + scal * math.sin(pi * j / 3)) * math.cos((k + j / 3) * math.tau / n + pi / 8), r * (1 + scal * math.sin(pi * j / 3)) * math.sin((k + j / 3) * math.tau / n + pi / 8), z)) for j in range(4)])
            for i in range(len(prof) - 1): [bm.faces.new((st[i][j], st[i + 1][j], st[i + 1][j + 1], st[i][j + 1])) for j in range(3)]
            mesh_from_bm(nm("sh"), bm, mats[k % len(mats)])
    shell([(Rv, 1.70), (2.45, 2.30), (1.90, 2.70), (1.10, 2.86)], 16, (GO, BL, GO, RE)); shell([(1.12, 2.80), (1.06, 3.06), (.80, 3.36), (.42, 3.55), (.02, 3.60)], 8, (LG, GO), .10); lathe(nm("ring"), [(1.02, 2.74), (1.20, 2.74), (1.20, 2.88), (1.02, 2.88)], GO, (0, 0, 0), 16)
    # outside: an octagonal drum, small windows, a low roof of tiles with a knob
    ro = Rv + .34
    for k in range(8):
        a, b = oct_(ro, 0)[k], oct_(ro, 0)[(k + 1) % 8]; bm = bmesh.new(); v = [bm.verts.new(p) for p in (a, b, (b[0], b[1], 2.6), (a[0], a[1], 2.6))]; bm.faces.new(v); mesh_from_bm(nm("ow"), bm, W)
    lathe(nm("cor"), [(ro, 2.5), (ro + .16, 2.56), (ro + .16, 2.70), (ro - .1, 2.70)], K, (0, 0, 0), 8).rotation_euler[2] = pi / 8; lathe(nm("rf"), [(ro + .26, 2.66), (ro * .55, 3.55), (.05, 4.25), (0, 4.25)], TI, (0, 0, 0), 8).rotation_euler[2] = pi / 8; lathe(nm("kn"), [(.14, 0), (.10, .10), (.20, .25), (.16, .42), (.03, .62), (0, .62)], GO, (0, 0, 4.2), 10)
elif KIND == "mihrab":
    CZ, RI = 2.72, .92; a0 = -.42; ZS = CZ + RI * math.sin(a0); XJ = RI * math.cos(a0)
    # the wall face around the opening, in marble below and mosaic above
    Xw = 2.55; rm = 1.4; n = 20; ar = [(rm * math.cos(a0 + (pi / 2 - a0) * i / n), CZ + rm * math.sin(a0 + (pi / 2 - a0) * i / n)) for i in range(n + 1)]
    for s in (-1, 1): flat([(s * x, z) for x, z in [(1.72, ar[0][1]), (1.72, 4.62), (0, 4.62)] + ar[::-1]], 0, .16, RE); bx(*sorted((s * XJ, s * 1.72)), 0, .16, 0, ZS, MW); bx(*sorted((s * 1.72, s * Xw)), 0, .14, 0, 7.5, W)
    arch(0, CZ, RI, .78, 0, 19, .24, a0, (GO, BL, GO, RE, GO, GN), 3, .10, None, .015)
    for r0, r1, m, o in ((.98, 1.04, BL, .25), (1.62, 1.68, GO, .25), (1.70, 1.80, W, .27)):
        for i in range(24): t = [a0 + (pi - 2 * a0) * (i + q) / 24 for q in (0, 1)]; flat([(q * math.cos(u), CZ + q * math.sin(u)) for q, u in ((r0, t[0]), (r0, t[1]), (r1, t[1]), (r1, t[0]))], .1, o, m)
    # rosettes of leaves in the corners over the arch
    for s in (-1, 1):
        for q in range(9): a = q * 2.4; r = .035 * q ** .5 * 2.2; ball(s * 1.36 + math.cos(a) * r, .17, 4.24 + math.sin(a) * r, .05, (GO, GN, GO)[q % 3], 6)
    # the frame: blue, with a line of gold writing (strokes, not letters), between two mouldings
    def band(x0, x1, z0, z1): bx(x0, x1, .10, .24, z0, z1, BL)
    band(-2.10, -1.80, ZS, 4.98); band(1.80, 2.10, ZS, 4.98); band(-1.80, 1.80, 4.68, 4.98); rn = random.Random(5)
    for x0, x1, z0, z1 in ((-1.80, -1.72, ZS, 4.70), (1.72, 1.80, ZS, 4.70), (-2.18, -2.10, ZS, 5.06), (2.10, 2.18, ZS, 5.06), (-1.80, 1.80, 4.60, 4.68), (-2.18, 2.18, 4.98, 5.06)): bx(x0, x1, .10, .28, z0, z1, GO)
    x = -1.72
    while x < 1.7: w = rn.uniform(.05, .13); bx(x, x + .022, .24, .258, 4.74, 4.74 + rn.uniform(.08, .19), GO); bx(x, x + w, .24, .256, 4.735, 4.757, GO); x += w + .02
    for s in (-1, 1):
        z = ZS + .1
        while z < 4.6: w = rn.uniform(.05, .13); bx(s * 1.95 - .095, s * 1.95 - .095 + rn.uniform(.08, .19), .24, .258, z, z + .022, GO); bx(s * 1.95 - .10, s * 1.95 - .078, .24, .256, z, z + w, GO); z += w + .02
    # the blind arcade above: seven small arches of three lobes on slim columns
    for i in range(7):
        cx = -1.86 + i * .62; bx(cx - .27, cx + .27, .13, .15, 5.22, 6.25, (BL, GO, GN, GO)[i % 4]); arch(cx, 5.98, .21, .07, 3, 9, .14, 0, (GO, RE) if i % 2 else (W, BL), 2, .16)
        for q in (-1, 1): bx(cx + q * .31 - .03, cx + q * .31 + .03, .10, .24, 5.22, 5.98, MW)
        for q in range(4): ball(cx, .16, 5.38 + q * .16, .045 - q * .006, GO if (BL, GO, GN, GO)[i % 4] != GO else GN, 6)
    bx(-2.24, 2.24, .08, .30, 5.08, 5.20, K); bx(-2.24, 2.24, .08, .34, 6.42, 6.56, K); [bx(-Xw + i * .30, -Xw + i * .30 + .15, .06, .20, 7.28, 7.46, K) for i in range(17)]; bx(-Xw, Xw, 0, .10, 6.56, 7.5, RE); bx(-2.4, 2.4, .10, .13, 6.72, 7.16, GO)
    for i in range(9): ball(-2.1 + i * .525, .12, 6.94, .13, BL if i % 2 else GN, 8)
    # carved marble slabs beside the door, two slim columns in each jamb
    for s in (-1, 1):
        bx(*sorted((s * 1.02, s * 1.68)), .16, .20, .25, 1.95, K); [bx(*sorted((s * (1.35 - .26 * q / 4), s * (1.35 + .26 * q / 4))), .20, .225, .40 + q * .30, .52 + q * .30, MW) for q in range(1, 5)]
        for y, m in ((.02, CB[0]), (-.26, CB[1])): column(s * (XJ + .06), y, ZS, m, .07)
    # the niche: seven sides, a cornice, and a shell of one piece over it
    n = 7; rr = 1.05; cy = -.72; pts = [(rr * math.cos(-pi - .32 + (pi + .64) * i / n), cy + rr * math.sin(-pi - .32 + (pi + .64) * i / n)) for i in range(n + 1)]
    for i in range(n):
        (xa, ya), (xb, yb) = pts[i], pts[i + 1]; bm = bmesh.new(); bm.faces.new([bm.verts.new(p) for p in ((xa, ya, 0), (xb, yb, 0), (xb, yb, 2.3), (xa, ya, 2.3))]); mesh_from_bm(nm("nw"), bm, MW)
        ex, ey = (xa + xb) / 2 * .97, cy + ((ya + yb) / 2 - cy) * .97; a = math.atan2(yb - ya, xb - xa)
        for z0, z1, m, h in ((2.26, 2.40, GO, .5), (1.15, 1.22, GO, .48)): o = bx(-h / 1.0, h / 1.0, -.03, .03, z0, z1, m); bpy.context.view_layer.update(); o.matrix_world = Matrix.Translation((ex, ey, 0)) @ Matrix.Rotation(a, 4, "Z") @ o.matrix_world
    for k in range(9):
        bm = bmesh.new(); g = []
        for r, z in ((rr * 1.02, 2.38), (rr * 1.0, 3.05), (rr * .82, 3.62), (rr * .42, 3.98), (.02, 4.08)): g.append([bm.verts.new((r * (1 - .10 * math.sin(pi * j / 3)) * math.cos(-pi - .32 + (pi + .64) * (k + j / 3) / 9), cy + r * (1 - .10 * math.sin(pi * j / 3)) * math.sin(-pi - .32 + (pi + .64) * (k + j / 3) / 9), z)) for j in range(4)])
        for i in range(4): [bm.faces.new((g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1])) for j in range(3)]
        mesh_from_bm(nm("shell"), bm, W if k % 2 else GO)
    bx(-1.2, 1.2, -1.9, .1, -.02, .02, MW)
finish("m/_raw_cm%s.glb" % KIND, samples=16)
