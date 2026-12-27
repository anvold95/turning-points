"""The arches towards the court of the orange trees, as masonry: a horseshoe arch of red and white wedges set INTO a wall, standing on
imposts, engaged marble columns in the jambs, a square frame (alfiz) round the arch, a cornice and the stepped merlons of Cordoba.
KIND=front: one aisle of the prayer hall (5.44 wide). KIND=gal: one bay of the galleries round the court (3.57 wide, on single columns).
Game units. The bay is centred on x = 0; both faces are alike."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _kit import *
KIND = os.environ.get("KIND", "front"); FR = KIND == "front"
W = M("stone_light", (0.80, 0.71, 0.55), .8); R = M("brick_red", (0.60, 0.16, 0.09), .9); K = M("stone", (0.62, 0.53, 0.38), .8); C = M("marble_pink", (0.45, 0.24, 0.20), .4); C2 = M("marble", (0.68, 0.64, 0.58), .4)
if KIND == "win":   # a twin window for the minaret: two horseshoes on a slim column in a square frame, dark behind.  Front = -Y, back at y = 0
    DK = M("inside_dark", (.05, .045, .05), .95)
    def pol(P, y0, y1, m):
        bm = bmesh.new(); a = [bm.verts.new((x, y0, z)) for x, z in P]; b = [bm.verts.new((x, y1, z)) for x, z in P]; bm.faces.new(a); bm.faces.new(b[::-1]); n = len(P)
        for k in range(n): j = (k + 1) % n; bm.faces.new((a[k], b[k], b[j], a[j]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); mesh_from_bm(nm("p"), bm, m)
    bx(-1.0, 1.0, -.06, .02, 0, 1.75, DK); pi = math.pi
    for s in (-1, 1):
        cx = s * .50; ri, ro = .38, .60; a0 = -.42
        for i in range(11):
            t = [a0 + (pi - 2 * a0) * (i + q / 2) / 11 for q in range(3)]; c = lambda x: max(min(x, .5), -.5)
            pol([(cx + ri * math.cos(u), 1.30 + ri * math.sin(u)) for u in t] + [(cx + c(ro * math.cos(u)), 1.30 + ro * math.sin(u)) for u in t[::-1]], -.20 - (.02 if i % 2 else 0), 0, R if i % 2 else W)
        bx(*sorted((s * .86, s * 1.12)), -.18, 0, 0, 1.16, W); bx(*sorted((s * .82, s * 1.14)), -.22, 0, 1.06, 1.16, K); bx(*sorted((s * 1.02, s * 1.16)), -.22, 0, 0, 2.12, K)
    lathe("s", [(.09, 0), (.07, .10), (.065, .84), (.12, 1.02), (.15, 1.06), (.15, 1.16), (0, 1.16)], C, (0, -.10, 0), 10); bx(-1.16, 1.16, -.22, 0, 2.02, 2.16, K); bx(-1.25, 1.25, -.28, 0, -.16, 0, K); bx(-1.02, 1.02, -.05, 0, 1.75, 2.02, W)
    finish("m/_raw_cwin.glb", samples=16); sys.stdout.flush(); os._exit(0)
SP, D, CZ, RI, RO, TOP = (5.44, .90, 4.50, 1.92, 2.52, 7.75) if FR else (3.57, .62, 4.42, 1.34, 1.72, 8.18)
A0 = .52 if FR else .50; ZS = CZ - RI * math.sin(A0); XJ = RI * math.cos(A0)      # how far the circle runs on below its centre: the horseshoe
def poly(P, d, m, y=0):
    bm = bmesh.new(); a = [bm.verts.new((x, y - d / 2, z)) for x, z in P]; b = [bm.verts.new((x, y + d / 2, z)) for x, z in P]; bm.faces.new(a); bm.faces.new(b[::-1]); n = len(P)
    for k in range(n): j = (k + 1) % n; bm.faces.new((a[k], b[k], b[j], a[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); mesh_from_bm(nm("p"), bm, m)
# the wall round the arch, one half at a time, meeting over the crown; it goes behind the wedges
rm = (RI + RO) / 2; n = 18; arc = [(rm * math.cos(-A0 + (math.pi / 2 + A0) * i / n), CZ + rm * math.sin(-A0 + (math.pi / 2 + A0) * i / n)) for i in range(n + 1)]
for s in (-1, 1): poly([(s * x, z) for x, z in [(SP / 2, arc[0][1]), (SP / 2, TOP), (0, TOP)] + arc[::-1]], D, W)
N = 17 if FR else 15
for i in range(N):
    a0, a1 = -A0 + (math.pi + 2 * A0) * i / N, -A0 + (math.pi + 2 * A0) * (i + 1) / N; m = R if i % 2 else W; o = .05 if i % 2 == 0 else .025
    A = [a0 + (a1 - a0) * q / 3 for q in range(4)]; poly([(RI * math.cos(a), CZ + RI * math.sin(a)) for a in A] + [(RO * math.cos(a), CZ + RO * math.sin(a)) for a in A[::-1]], D + 2 * o, m)
# a thin moulding round the outside of the wedges
for s in (-1, 1):
    for i in range(26):
        a0, a1 = -A0 + (math.pi + 2 * A0) * i / 26, -A0 + (math.pi + 2 * A0) * (i + 1) / 26
        poly([(q * math.cos(a), CZ + q * math.sin(a)) for q, a in ((RO, a0), (RO, a1), (RO + .08, a1), (RO + .08, a0))], .10, K, s * (D / 2 + .03))
XR = SP / 2; zc = CZ + RO + .22
if FR:
    hw = SP / 2 - XJ - .30                                        # the pier: half of it belongs to each neighbour
    for s in (-1, 1):
        x0, x1 = sorted((s * (SP / 2 - hw), s * SP / 2)); bx(x0, x1, -D / 2, D / 2, 0, ZS, W); bx(*sorted((s * (SP / 2 - hw - .06), s * SP / 2)), -D / 2 - .08, D / 2 + .08, 0, .34, K); bx(*sorted((s * XJ, s * SP / 2)), -D / 2 - .06, D / 2 + .06, ZS - .20, ZS, K); bx(*sorted((s * (XJ + .05), s * SP / 2)), -D / 2 - .03, D / 2 + .03, ZS - .30, ZS - .20, K)
        for y in (-.24, .24):
            x = s * (XJ + .16); lathe(nm("sh"), [(.17, .0), (.17, .08), (.13, .14), (.125, .20), (.115, ZS - .74), (0, ZS - .74)], C if (s > 0) == (y > 0) else C2, (x, y, 0), 14); lathe(nm("ca"), [(.12, 0), (.14, .04), (.125, .08), (.16, .24), (.21, .40), (.21, .45), (0, .45)], K, (x, y, ZS - .75), 12)
        # alfiz: the square frame, and a buttress strip on every pier
        for y in (-1, 1):
            Y = y * (D / 2 + .035); bx(*sorted((s * (SP / 2 - .20), s * (SP / 2 - .32))), Y - .035, Y + .035, ZS, zc, K); bx(*sorted((s * SP / 2, s * (SP / 2 - .16))), Y - .05, Y + .05, 0, TOP - .1, W)
    for y in (-1, 1): Y = y * (D / 2 + .035); bx(-SP / 2 + .20, SP / 2 - .20, Y - .035, Y + .035, zc, zc + .12, K)
else:
    for s in (-1, 1):
        x0, x1 = sorted((s * XJ, s * SP / 2)); bx(x0, x1, -D / 2 - .04, D / 2 + .04, ZS - .14, ZS, K)
    for y in (-1, 1): bx(-SP / 2, SP / 2, y * (D / 2 + .03) - .04, y * (D / 2 + .03) + .04, zc + .10, zc + .24, K)
# cornice on little brackets
b = 9 if FR else 6
for z0, z1, o in ((TOP, TOP + .14, .10), (TOP + .14, TOP + .24, .18)) if FR else (): bx(-SP / 2, SP / 2, -D / 2 - o, D / 2 + o, z0, z1, K)
if FR:
    for i in range(b):
        x = -SP / 2 + (i + .5) * SP / b
        for y in (-1, 1): bx(x - .09, x + .09, y * (D / 2 + .06) - .07, y * (D / 2 + .06) + .07, TOP - .17, TOP, K)
    # merlons with stepped sides
    m = 4; w = SP / m; z = TOP + .24
    for i in range(m):
        x = -SP / 2 + (i + .5) * w; P = [(-.52, 0), (-.52, .16), (-.38, .16), (-.38, .34), (-.24, .34), (-.24, .52), (-.10, .52), (-.10, .70)]; P = P + [(-a, b_) for a, b_ in P[::-1]]; poly([(x + a * w / 1.12, z + b_) for a, b_ in P], .30, W)
finish("m/_raw_c%s.glb" % KIND, samples=16)
