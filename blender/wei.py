"""What stands about in Daliang, c. 320 BC, in metres. B = granary | shed (V 0-4) | rack | cart | bamboo (V 0-1) | pile
  granary: the round store on short legs with a straw cap (qun), after pottery models from graves; shed: an open market shed of posts and thatch with one trade's goods on a plank;
  rack: dyed silk drying; cart: two spoked wheels, a box and one draught pole. By type, not copied from one find. Front -Y (game +Z)."""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _kit import *
B = os.environ["B"]; V = int(os.environ.get("V", "0")); OUT = f"m/_raw_w_{B}{V if B in ('shed', 'bamboo') else ''}.glb"; random.seed(11 + V); R = random.uniform
WO = M("wood", (.42, .28, .17), .85); TH = M("thatch", (.66, .52, .28), .97); TH2 = M("thatch_dark", (.50, .38, .20), .97); CL = M("earth_wall", (.76, .62, .42), .95); RP = M("rope", (.60, .48, .30), .95); DK = M("inside_dark", (.10, .08, .06), .95)
BZ = M("bronze", (.50, .42, .20), .45, .4); PO = M("pottery", (.52, .38, .28), .9); PG = M("pottery_grey", (.42, .42, .40), .9); LR = M("lacquer", (.42, .09, .06), .5); LK = M("lacquer_black", (.07, .05, .05), .4); BA = M("bamboo_dry", (.74, .62, .36), .85); WH = M("cloth_white", (.90, .86, .76), .95)
CO = [M("cloth_indigo", (.12, .21, .42), .95), M("cloth_madder", (.66, .15, .12), .95), M("cloth_yellow", (.88, .64, .16), .95), M("cloth_plum", (.36, .13, .30), .95), M("cloth_green", (.24, .44, .40), .95)]; GR = [M("grain_millet", (.88, .70, .30), .97), M("grain_red", (.58, .24, .16), .97), M("grain_pale", (.88, .82, .64), .97)]
def cyl(x, y, z, r, h, m, seg=10, r2=None): return lathe(nm("c"), [(r, 0), (r2 or r, h), (0, h)], m, (x, y, z), seg=seg)
def rod(p, q, r, m, seg=7):
    p, q = Vector(p), Vector(q); d = q - p; bm = bmesh.new(); a = d.normalized(); u = a.orthogonal().normalized(); w = a.cross(u); A = [[bm.verts.new(c + (u * math.cos(t * math.tau / seg) + w * math.sin(t * math.tau / seg)) * r) for t in range(seg)] for c in (p, q)]
    for i in range(seg): bm.faces.new((A[0][i], A[0][(i + 1) % seg], A[1][(i + 1) % seg], A[1][i]))
    bm.faces.new(A[1]); bm.faces.new(A[0][::-1]); return mesh_from_bm(nm("r"), bm, m)
def skirt(r0, z0, r1, z1, seg, m, th=.12, jag=.10):     # one ring of straw, its lower edge ragged
    bm = bmesh.new(); I = []; O = []; U = []
    for i in range(seg): a = i / seg * math.tau; j = R(-jag, jag); I.append(bm.verts.new((r0 * math.cos(a), r0 * math.sin(a), z0))); O.append(bm.verts.new(((r1 + j * .4) * math.cos(a), (r1 + j * .4) * math.sin(a), z1 + j))); U.append(bm.verts.new(((r1 - .16) * math.cos(a), (r1 - .16) * math.sin(a), z1 - th + j)))
    for i in range(seg): k = (i + 1) % seg; bm.faces.new((I[i], O[i], O[k], I[k])); bm.faces.new((O[i], U[i], U[k], O[k]))
    return mesh_from_bm(nm("s"), bm, m)
def thatch(x0, x1, y0, y1, ze, zr, n=5):                 # a straw roof laid in courses, eaves ragged, a roll along the ridge tied down
    ym = (y0 + y1) / 2
    for q in (-1, 1):
        hw = (y1 - y0) / 2
        for c in range(n):
            t0, t1 = max(0, (c - .35) / n), (c + 1) / n; seg = 26; bm = bmesh.new(); T = []; E = []; U = []
            for i in range(seg + 1):
                x = x0 + (x1 - x0) * i / seg; j = R(-.07, .07); sag = .10 * math.sin(math.pi * i / seg); y = lambda t: ym + q * hw * t; z = lambda t: zr - (zr - ze) * t - sag
                T.append(bm.verts.new((x, y(t0), z(t0) + .10))); E.append(bm.verts.new((x, y(t1) + q * j * .5, z(t1) + .13 + j * .5))); U.append(bm.verts.new((x, y(t1) - q * .1, z(t1) + (-.02 if c < n - 1 else -.10))))
            for i in range(seg): f = [(T[i], T[i + 1], E[i + 1], E[i]), (E[i], E[i + 1], U[i + 1], U[i])]; [bm.faces.new(g if q > 0 else g[::-1]) for g in f]
            mesh_from_bm(nm("t"), bm, TH if c % 2 else TH2)
        quadm([(x0 + .1, ym, zr - .02), (x1 - .1, ym, zr - .02), (x1 - .1, ym + q * hw * .95, ze - .02), (x0 + .1, ym + q * hw * .95, ze - .02)], TH2)
    for i in range(12): x = x0 + (x1 - x0) * (i + .5) / 12; z = zr + .10 - .10 * math.sin(math.pi * (i + .5) / 12); o = rod((x - (x1 - x0) / 24 - .02, ym, z), (x + (x1 - x0) / 24 + .02, ym, z), .17, TH, 8)
    for i in range(6): x = x0 + (x1 - x0) * (i + .5) / 6; [rod((x, ym, zr + .27), (x + q2 * .5, ym + q * .75, zr - .28), .035, WO, 5) for q in (-1, 1) for q2 in (-1, 1) if q2 == q]
def quadm(P, m):
    bm = bmesh.new(); a = [bm.verts.new(p) for p in P]; bm.faces.new(a); b = [bm.verts.new(p) for p in P]; bm.faces.new(b[::-1]); return mesh_from_bm(nm("q"), bm, m)
def basket(x, y, z, r, h, m, fill=None):
    lathe(nm("bk"), [(r * .78, 0), (r, h * .7), (r * 1.04, h), (r * .93, h), (r * .88, h * .8)], m, (x, y, z), seg=14)
    for k in range(3): lathe(nm("bb"), [(r * (.82 + .09 * k) + .02, h * (.2 + .27 * k)), (r * (.84 + .09 * k) + .03, h * (.24 + .27 * k)), (r * (.86 + .09 * k) + .0, h * (.29 + .27 * k))], RP, (x, y, z), seg=14)
    if fill: lathe(nm("gf"), [(r * .92, h * .82), (r * .6, h * 1.02), (r * .25, h * 1.18), (0, h * 1.22)], fill, (x, y, z), seg=14)
def jar(x, y, z, s, m): lathe(nm("j"), [(.16 * s, 0), (.34 * s, .22 * s), (.38 * s, .42 * s), (.28 * s, .62 * s), (.17 * s, .70 * s), (.21 * s, .78 * s), (.15 * s, .78 * s), (.13 * s, .6 * s)], m, (x, y, z), seg=16)
if B == "granary":
    for a in range(6): t = a * math.tau / 6; cyl(1.25 * math.cos(t), 1.25 * math.sin(t), 0, .15, .55, WO, 8, .13)
    lathe(nm("fl"), [(1.62, 0), (1.66, .07), (1.62, .14), (0, .14)], WO, (0, 0, .52), seg=26); lathe(nm("bo"), [(1.42, 0), (1.56, .5), (1.60, 1.2), (1.56, 1.9), (1.46, 2.45), (0, 2.45)], CL, (0, 0, .66), seg=28)
    for z, r in ((.35, 1.55), (.95, 1.62), (1.55, 1.62), (2.1, 1.55)): lathe(nm("ho"), [(r - .03, -.05), (r + .035, -.02), (r + .035, .03), (r - .03, .06)], RP, (0, 0, .66 + z), seg=28)
    bx(-.44, .44, -1.70, -1.40, 1.75, 2.62, WO); bx(-.34, .34, -1.72, -1.66, 1.84, 2.53, DK); [bx(-.33, .33, -1.76, -1.70, 1.86 + i * .23, 2.04 + i * .23, WO) for i in range(2)]
    for q in (-1, 1): rod((q * .24, -2.35, 0), (q * .24, -1.72, 1.85), .045, WO)
    for i in range(5): t = (i + .7) / 5.4; rod((-.24, -2.35 + .63 * t, 1.85 * t), (.24, -2.35 + .63 * t, 1.85 * t), .03, WO, 6)
    n = 5
    for c in range(n): t0, t1 = max(0, (c - .3) / n), (c + 1) / n; skirt(.05 + 2.15 * t0, 4.95 - 1.95 * t0 ** .92, .05 + 2.15 * t1, 4.95 - 1.95 * t1 ** .92, 30, TH if c % 2 else TH2)
    skirt(1.4, 3.05, 2.05, 2.98, 24, TH2, .04, .02); lathe(nm("kn"), [(.20, 0), (.13, .16), (.19, .30), (.10, .52), (0, .55)], TH, (0, 0, 4.86), seg=10); lathe(nm("kr"), [(.17, 0), (.19, .04), (.17, .08)], RP, (0, 0, 5.0), seg=10)
elif B == "shed":
    W, D = 7.0, 3.0
    for x in (-3.3, 0, 3.3):
        for y, h in ((-1.4, 2.55), (1.4, 2.55)): cyl(x + R(-.03, .03), y, 0, .10, h, WO, 9, .085); cyl(x, y, 0, .17, .12, CL, 10)
        rod((x, -1.75, 2.55), (x, 1.75, 2.55), .075, WO); rod((x, 0, 2.5), (x, 0, 3.75), .07, WO); [rod((x, q * 1.75, 2.55), (x, 0, 3.78), .06, WO, 6) for q in (-1, 1)]
    for y, z in ((-1.4, 2.62), (1.4, 2.62), (0, 3.8)): rod((-3.7, y, z), (3.7, y, z), .07, WO)
    thatch(-3.85, 3.85, -2.05, 2.05, 2.42, 3.92)
    for i in range(22): x = -3.25 + i * 6.5 / 21; o = bx(x - .13, x + .13, 1.36, 1.40, .05, 1.75, BA)     # a screen of split bamboo behind
    for z in (.4, 1.4): rod((-3.3, 1.33, z), (3.3, 1.33, z), .03, RP, 5)
    for x in (-2.6, 0, 2.6): [rod((x + q * .28, -.95 + p * .55, 0), (x + q * .2, -.95 + p * .4, .74), .045, WO, 6) for q in (-1, 1) for p in (-1, 1)]
    bx(-3.05, 3.05, -1.45, -.97, .74, .80, WO); bx(-3.05, 3.05, -.94, -.45, .74, .80, WO); T = .80
    if V == 0:       # silk
        for i in range(9):
            for k in range(3 if i % 3 else 2): x = -2.6 + i * .64; o = cyl(0, 0, 0, .10, .82, CO[(i * 2 + k) % 5] if (i + k) % 4 else WH, 12); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (x + (.1 if k == 2 else k * .21 - .02), -.55, T + .10 + (.18 if k == 2 else 0))
        for i in range(6):
            bm = bmesh.new(); L = []; x = -2.8 + i * 1.08
            for r in range(9): z = 2.5 - r * .19; L.append([bm.verts.new((x + c * .13, -1.62 - (.05 * math.sin(c * 1.9 + r * .5) + .02 * r * .3), z)) for c in range(6)])
            for a, b in zip(L, L[1:]): [bm.faces.new((a[c], b[c], b[c + 1], a[c + 1])) for c in range(5)]
            if i in (0, 1, 4, 5): o = mesh_from_bm(nm("dr"), bm, CO[i % 5]); [setattr(p, "use_smooth", True) for p in o.data.polygons]
    elif V == 1:     # pots
        for i in range(11): jar(-2.75 + i * .55, -1.15 + .32 * (i % 2), T, R(.62, .95), (PO, PG)[i % 3 == 0])
        for i in range(5): jar(-2.7 + i * 1.3, -2.15 + R(-.15, .15), 0, R(1.1, 1.75), (PO, PG)[i % 2])
        for i in range(7): lathe(nm("bw"), [(.08, 0), (.10, .03), (.2, .12), (.18, .12), (.08, .04)], PG, (-2.4 + i * .3, -.62, T), seg=14); lathe(nm("bw"), [(.08, 0), (.10, .03), (.2, .12), (.18, .12), (.08, .04)], PO, (.6 + i * .32, -.62, T), seg=14)
    elif V == 2:     # bronze: tripods, bells, spade money on a mat
        for i, x in enumerate((-2.4, -1.2, .1)):
            s = (1.05, .8, .62)[i]; lathe(nm("dg"), [(.0, .20), (.20, .22), (.33, .34), (.36, .5), (.33, .60), (.37, .62), (.37, .67), (.31, .67), (.3, .5)], BZ, (x, -.95, T), seg=20).scale = (s, s, s)
            for a in (90, 210, 330): t = math.radians(a); lathe(nm("lg"), [(.055, 0), (.035, .12), (.075, .3), (0, .3)], BZ, (x + .24 * s * math.cos(t), -.95 + .24 * s * math.sin(t), T), seg=8).scale = (s, s, s)
            for q in (-1, 1): bx(x + (q * .33 - .03) * s, x + (q * .33 + .03) * s, -.95 - .11 * s, -.95 + .11 * s, T + .65 * s, T + .87 * s, BZ)
        rod((.9, -1.3, 1.95), (3.0, -1.3, 1.95), .05, LR)
        for i in range(5): x = 1.1 + i * .43; s = 1.15 - i * .13; lathe(nm("be"), [(.15, 0), (.12, .28), (.09, .33), (0, .33)], BZ, (x, -1.3, 1.95 - .5 * s), seg=14).scale = (s, .72 * s, s); rod((x, -1.3, 1.92 - .5 * s + .3 * s), (x, -1.3, 1.95), .02, BZ, 6)
        bx(.9, 2.9, -1.35, -.65, T, T + .015, BA)
        for i in range(12): x, y = 1.05 + (i % 6) * .31, -1.2 + .34 * (i // 6); prism(nm("sp"), [(-.05, .14), (-.035, .24), (.035, .24), (.05, .14), (.09, .12), (.085, -.02), (.04, .0), (.03, .045), (-.03, .045), (-.04, .0), (-.085, -.02), (-.09, .12)], .02, BZ, (x, y - .1, T + .03), rx=0, rz=R(-.4, .4))
    elif V == 3:     # grain and beans, a balance
        for i in range(7): basket(-2.7 + i * .74, -.95, T, .29, .27, BA, GR[i % 3])
        for i in range(4): basket(-2.6 + i * 1.5, -2.15, 0, .42, .46, BA, GR[(i + 1) % 3])
        rod((2.75, -1.0, T), (2.75, -1.0, T + .95), .03, WO); rod((2.32, -1.0, T + .90), (3.16, -1.0, T + .96), .02, BZ); [(rod((x, -1.0, z), (x - .12, -1.0, z - .42), .008, RP, 4), rod((x, -1.0, z), (x + .12, -1.0, z - .42), .008, RP, 4), lathe(nm("pn"), [(.04, 0), (.14, .035), (.13, .045), (0, .01)], BZ, (x, -1.0, z - .46), seg=14)) for x, z in ((2.32, T + .90), (3.16, T + .96))]
    else:            # bamboo books, brushes and lacquer
        for i in range(8):
            x = -2.75 + i * .42; n = 13; [cyl(x + .11 * math.cos(k / n * math.tau * 1.0) * (1 - k * .02), -1.0 + .11 * math.sin(k / n * math.tau) * (1 - k * .02), T, .022, .34, BA, 5) for k in range(n)]; lathe(nm("tw"), [(.137, 0), (.142, .012), (.137, .024)], LR, (x, -1.0, T + .08), seg=12); lathe(nm("tw"), [(.137, 0), (.142, .012), (.137, .024)], LR, (x, -1.0, T + .24), seg=12)
        for k in range(24): bx(.75 + k * .044, .785 + k * .044, -1.30, -.70, T + .005, T + .02, BA)
        for i in range(5): x = 2.05 + (i % 3) * .33; y = -1.15 + (i // 3) * .42; lathe(nm("lb"), [(.12, 0), (.15, .02), (.15, .16), (.13, .2), (.0, .22)], (LR, LK)[i % 2], (x, y, T), seg=18); lathe(nm("lr"), [(.152, 0), (.156, .012), (.152, .024)], (LK, LR)[i % 2], (x, y, T + .1), seg=18)
        rod((-3.0, -1.55, 2.1), (-1.0, -1.55, 2.1), .02, BA); [rod((-2.8 + i * .28, -1.55, 2.1), (-2.8 + i * .28, -1.55, 1.72), .014, BA, 5) for i in range(7)]
elif B == "rack":
    for x in (-2.9, 0, 2.9): [rod((x, q * .55, 0), (x, -q * .05, 3.7), .06, WO) for q in (-1, 1)]
    for z in (3.45,): rod((-3.4, 0, z), (3.4, 0, z), .05, BA)
    rod((-3.3, .42, 2.3), (3.3, .42, 2.3), .04, BA)
    for i in range(7):
        x = -2.95 + i * .87; h = R(2.5, 3.2); bm = bmesh.new(); L = []; ph = R(0, 6)
        for r in range(15):
            t = r / 14; L.append([bm.verts.new((x + (c / 7) * .74 + .02 * math.sin(t * 5 + ph), -.05 - .05 * math.sin(c * 1.5 + ph) * (.25 + t) - .16 * t * math.sin(t * 2.2 + ph * .5), 3.5 - h * t)) for c in range(8)])
        for a, b in zip(L, L[1:]): [bm.faces.new((a[c], b[c], b[c + 1], a[c + 1])) for c in range(7)]
        o = mesh_from_bm(nm("ck"), bm, [CO[0], CO[1], CO[2], WH, CO[3], CO[4], CO[1]][i]); [setattr(p, "use_smooth", True) for p in o.data.polygons]
    for i in range(3): lathe(nm("vt"), [(.42, 0), (.55, .5), (.5, .5), (.46, .38), (0, .38)], PG, (-1.9 + i * 1.7, -1.35, 0), seg=18); lathe(nm("dy"), [(.46, 0), (0, .01)], CO[i], (-1.9 + i * 1.7, -1.35, .42), seg=18)
elif B == "cart":
    for q in (-1, 1):
        y = q * .95; o = None
        for r0, r1 in ((.68, .76),):
            N = 28; plate([(r1 * math.cos(t / N * math.tau), .76 + r1 * math.sin(t / N * math.tau)) for t in range(N)], [[(r0 * math.cos(t / N * math.tau), .76 + r0 * math.sin(t / N * math.tau)) for t in range(N)]], .08, WO, (0, y, 0))
        for k in range(18): t = k / 18 * math.tau; rod((.08 * math.cos(t), y, .76 + .08 * math.sin(t)), (.70 * math.cos(t), y, .76 + .70 * math.sin(t)), .02, WO, 5)
        rod((0, y - .14, .76), (0, y + .14, .76), .11, WO, 12)
    rod((0, -1.12, .76), (0, 1.12, .76), .05, WO); bx(-.75, .75, -.72, .72, .86, .93, WO)
    for q in (-1, 1): bx(-.75, .75, q * .72 - .03, q * .72 + .03, .93, 1.30, WO); [bx(x - .025, x + .025, q * .74 - .035, q * .74 + .035, .9, 1.5, LR) for x in (-.72, -.24, .24, .72)]; rod((-.76, q * .74, 1.5), (.76, q * .74, 1.5), .03, LR)
    bx(.70, .76, -.72, .72, .93, 1.3, WO); rod((-.7, 0, .84), (-2.7, 0, .98), .05, WO); rod((-2.6, -.6, 1.0), (-2.6, .6, 1.0), .04, WO)
    rod((.1, 0, .93), (.1, 0, 2.55), .035, LR); n = 16; bm = bmesh.new(); c = bm.verts.new((.1, 0, 2.62)); L = [bm.verts.new((.1 + 1.05 * math.cos(i / n * math.tau), 1.05 * math.sin(i / n * math.tau), 2.28)) for i in range(n)]; M_ = [bm.verts.new((.1 + .55 * math.cos(i / n * math.tau), .55 * math.sin(i / n * math.tau), 2.53)) for i in range(n)]
    for i in range(n): k = (i + 1) % n; bm.faces.new((c, M_[i], M_[k])); bm.faces.new((M_[i], L[i], L[k], M_[k]))
    o = mesh_from_bm(nm("cn"), bm, CO[1]); [setattr(p, "use_smooth", True) for p in o.data.polygons]; [rod((.1, 0, 2.55), (.1 + 1.02 * math.cos(i / 8 * math.tau), 1.02 * math.sin(i / 8 * math.tau), 2.26), .012, WO, 4) for i in range(8)]
    for i in range(4): lathe(nm("sk"), [(.18, 0), (.24, .1), (.23, .3), (.12, .42), (.07, .46), (.10, .52), (0, .5)], WH if i % 2 else BA, (-.45 + (i % 2) * .5, -.32 + (i // 2) * .6, .93), seg=12)
elif B == "pile":                                        # wood for the winter against a wall, jars, a broom of straw
    for r in range(6):
        for i in range(13 - r % 2): rod((-1.75 + i * .27 + (r % 2) * .13, -.32 + R(-.05, .05), .13 + r * .225), (-1.75 + i * .27 + (r % 2) * .13, .36 + R(-.05, .05), .13 + r * .225), R(.10, .13), (WO, TH2)[(i + r) % 4 == 0], 8)
    for x in (-1.95, 1.95): rod((x, 0, 0), (x, 0, 1.7), .06, WO)
    jar(2.6, -.1, 0, 1.5, PO); jar(3.25, .1, 0, 1.15, PG); rod((-2.4, -.1, .5), (-2.25, .3, 1.75), .025, BA); lathe(nm("br"), [(.16, 0), (.05, .5), (0, .52)], TH, (-2.42, -.12, 0), seg=9)
else:
    BG = M("bamboo_green", (.36, .54, .30), .7); BY = M("bamboo_young", (.52, .66, .32), .7); ND = M("bamboo_node", (.70, .74, .52), .8); LF = [M("leaf_bam", (.30, .52, .20), .9), M("leaf_bam2", (.42, .62, .24), .9)]; lv = [bmesh.new(), bmesh.new()]
    for k in range(11 if V == 0 else 8):
        a = R(0, 6.28); r = R(.1, 1.05); x, y = r * math.cos(a), r * math.sin(a); H = R(4.6, 7.6); ln = R(.5, 1.5) * (.5 + r); da = a + R(-.5, .5); rad = R(.045, .07); n = 11; P = [Vector((x + math.cos(da) * ln * (t / n) ** 2.6, y + math.sin(da) * ln * (t / n) ** 2.6, H * (t / n) * (1 - .06 * (t / n) ** 3))) for t in range(n + 1)]; m = BG if k % 3 else BY
        for i in range(n): r0, r1 = rad * (1 - .75 * i / n), rad * (1 - .75 * (i + 1) / n); rod(P[i], P[i + 1], (r0 + r1) / 2, m, 6); (i and rod(P[i] - Vector((0, 0, .015)), P[i] + Vector((0, 0, .02)), r0 * 1.22, ND, 6))
        for i in range(4, n + 1):
            for b in range(3):
                t = R(0, 6.28); L = R(.35, .8) * (1.25 - .5 * i / n); d = Vector((math.cos(t), math.sin(t), R(.1, .5))); tip = P[i] + d * L; bw = lv[(i + b) % 2]
                for q in range(9):
                    s = R(.35, 1.05); o = P[i] + d * L * s; dr = (d * .5 + Vector((R(-.8, .8), R(-.8, .8), R(-.95, -.15)))).normalized(); l = R(.26, .44); sd = dr.cross(Vector((R(-.3, .3), R(-.3, .3), 1))).normalized() * .034; v = [bw.verts.new(c) for c in (o, o + dr * l * .35 + sd, o + dr * l + Vector((0, 0, -.05)), o + dr * l * .35 - sd)]; bw.faces.new(v)
    for i in (0, 1): mesh_from_bm(nm("lf"), lv[i], LF[i])
    for i in range(4): cyl(R(-.9, .9), R(-.9, .9), 0, .07, R(.3, .6), ND, 7, .01)
finish(OUT, int(os.environ.get("SAMP", "24")))
