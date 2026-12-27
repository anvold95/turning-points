"""One bay of the double arcade of the Great Mosque of Cordoba, in metres, read off Camps Cazorla's construction drawing (1953) [D].
Unit from the drawing: axis to axis 288 px = 2.90 m, so 99 px = 1 m. Column at the origin, the bay runs to -Y (game +Z).
[D] impost top 3.53; lower arch: centre 3.93, inner r 1.18, outer 1.74, horseshoe down to 3.53; upper pier .34 wide to 5.95;
[D] upper arch: centre 6.03, inner r 1.22, outer 1.73; wall top 7.95. The arches spring from the PIER, not from the column."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _kit import *
W = M("stone_light", (0.80, 0.71, 0.55), .8); R = M("brick_red", (0.60, 0.16, 0.09), .9); V = int(os.environ.get("V", "0"))
C = M(["marble", "marble_grey", "marble_pink"][V], [(0.68, 0.64, 0.58), (0.23, 0.23, 0.25), (0.45, 0.24, 0.20)][V], .4); K = M("stone", (0.62, 0.53, 0.38), .8)
SP = 2.90
def slab(P, dx, m):
    bm = bmesh.new(); a = [bm.verts.new((-dx / 2, y, z)) for y, z in P]; b = [bm.verts.new((dx / 2, y, z)) for y, z in P]; bm.faces.new(a); bm.faces.new(b[::-1]); n = len(P)
    for k in range(n): j = (k + 1) % n; bm.faces.new((a[k], b[k], b[j], a[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); mesh_from_bm(nm("v"), bm, m)
C0 = -SP / 2; cos, sin, pi = math.cos, math.sin, math.pi
# [drawing] the column has no base above the floor; a slim ring under the capital; the capital swells in two rows of leaves
lathe("shaft", [(.19, 0), (.172, 2.80), (.20, 2.82), (.20, 2.87), (0, 2.87)], C, (0, 0, 0), 10)
lathe("cap", [(.17, 0), (.19, .20), (.27, .42), (0, .42)], K, (0, 0, 2.87), 8)
for row, (z0, hh, q, out) in enumerate(((.0, .20, .175, .05), (.15, .22, .20, .09))):
    for k in range(6 if row else 5):
        a = (k + row * .5) * math.tau / (6 if row else 5); c, t = cos(a), sin(a); V_ = [(-.075, q, z0), (.075, q, z0), (.07, q + .02, z0 + hh * .7), (-.07, q + .02, z0 + hh * .7), (0, q + out + .02, z0 + hh)]
        bm = bmesh.new(); v = [bm.verts.new((py * c - px * t, py * t + px * c, 2.87 + pz)) for px, py, pz in V_]; [bm.faces.new([v[i] for i in f]) for f in ((1, 0, 3, 2), (2, 3, 4), (4, 3, 2))[:2]]; bm.faces.new([bm.verts.new(v[i].co) for i in (3, 2, 4)]); mesh_from_bm(nm("lf"), bm, K)
bx(-.27, .27, -.27, .27, 3.27, 3.33, K)                                                        # abacus
lathe("imp", [(.33, 0), (.475, .13), (.475, .20), (0, .20)], W, (0, 0, 3.33), 4).rotation_euler[2] = pi / 4   # the block widens upwards
bx(-.27, .27, -.17, .17, 3.53, 5.80, W)
for q in range(3): bx(-.33 - 0 * q, .33, -.17 - .025 * (q + 1), .17 + .025 * (q + 1), 5.66 + q * .07, 5.72 + q * .07, K)      # rolls, then the moulding the upper arch stands on
bx(-.43, .43, -.255, .255, 5.87, 5.97, K)
# [drawing] lower arch: a horseshoe from its own centre; the bricks begin a little above the block, the first stone is plain
def ring(cz, r0, r1, a0, a1, n, dx, clip, cc=None):
    """wedges between two circles; the joints point to cc (the drawing: for the upper arch that is below the centre of the circle)"""
    cc = cz if cc is None else cc
    def hit(t, r):   # where the ray from cc at angle t meets the circle of radius r round cz
        d = cc - cz; b = d * sin(t); return -b + math.sqrt(b * b - d * d + r * r)
    for i in range(n):
        A = [a0 + (a1 - a0) * (i + q / 2) / n for q in range(3)]; P = [(C0 + hit(a, r0) * cos(a), cc + hit(a, r0) * sin(a)) for a in A] + [(C0 + hit(a, r1) * cos(a), cc + hit(a, r1) * sin(a)) for a in A[::-1]]
        slab([(max(-SP + clip, min(-clip, y)), z) for y, z in P], dx + (.03 if i % 2 else 0), R if i % 2 else W)
if os.environ.get("END"):
    bx(-.27, .27, -1.02, .17, 3.53, 7.95, W); bx(-.41, .41, -.10, .17, 5.97, 7.95, W); bx(-.30, .30, -1.02, -.36, 0, 3.53, W); bx(-.34, .34, -1.02, -.32, 3.33, 3.53, K)
else:
    ring(3.93, 1.18, 1.74, .28, pi - .28, 13, .50, .17)
    for s_ in (0, 1):
        P = [(C0 + 1.18 * cos(a), 3.93 + 1.18 * sin(a)) for a in (-.35, -.14, .07, .28)] + [(-.17, 3.93 + 1.28 * sin(.28) * 1.02), (-.17, 3.53)]; slab([(y, z) if s_ == 0 else (-SP - y, z) for y, z in P], .50, W)
        # brick courses at the foot of the pier
        for q in range(2): bx(-.285, .285, *((-.175, .175) if s_ == 0 else (-.175, .175)), 3.60 + q * .16, 3.67 + q * .16, R) if s_ == 0 else None
    ring(6.03, 1.22, 1.73, .80, pi - .80, 11, .86, .0, 5.60)
    # the plain feet of the upper arch, wall between the arches, three thin mouldings over the bricks
    for s_ in (0, 1):
        P = [(C0 + 1.22 * cos(a), 6.03 + 1.22 * sin(a)) for a in (0, .2, .4, .56)] ; Q_ = [(-.0, 5.97)] + [(P[0][0], 5.97)] + P + [(0, 7.05)]; slab([(y, z) if s_ == 0 else (-SP - y, z) for y, z in Q_], .82, W)
        P = [(C0 + 1.62 * cos(pi / 2 - (pi / 2 - .5) * i / 7), 6.03 + 1.62 * sin(pi / 2 - (pi / 2 - .5) * i / 7)) for i in range(8)]; Q_ = P + [(0, 6.8), (0, 7.95), (C0, 7.95)]; slab([(y, z) if s_ == 0 else (-SP - y, z) for y, z in Q_], .74, W)
    for r in (1.76, 1.85):
        for i in range(12):
            A = [.58 + (pi - 1.16) * (i + q) / 12 for q in (0, 1)]; slab([(max(-SP, min(0, C0 + q * cos(a))), 6.03 + q * sin(a)) for q, a in ((r, A[0]), (r, A[1]), (r + .05, A[1]), (r + .05, A[0]))], .88 if r > 1.8 else .92, K)
finish("m/_raw_cbay%s.glb" % ("E" if os.environ.get("END") else V), samples=16)
