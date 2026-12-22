"""One bay of the double arcade of the Great Mosque of Cordoba, in metres, read off Camps Cazorla's construction drawing (1953) [D].
Unit from the drawing: axis to axis 288 px = 2.90 m, so 99 px = 1 m. Column at the origin, the bay runs to -Y (game +Z).
[D] impost top 3.53; lower arch: centre 3.93, inner r 1.18, outer 1.74, horseshoe down to 3.53; upper pier .34 wide to 5.95;
[D] upper arch: centre 6.03, inner r 1.22, outer 1.73; wall top 7.95. The arches spring from the PIER, not from the column."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _kit import *
W = M("stone_light", (0.80, 0.71, 0.55), .8); R = M("brick_red", (0.42, 0.10, 0.055), .9); V = int(os.environ.get("V", "0"))
C = M(["marble", "marble_grey", "marble_pink"][V], [(0.68, 0.64, 0.58), (0.23, 0.23, 0.25), (0.45, 0.24, 0.20)][V], .4); K = M("stone", (0.62, 0.53, 0.38), .8)
SP = 2.90
def wedge(cy, cz, r0, r1, a0, a1, n, dx, clip=None):
    for i in range(n):
        A = [a0 + (a1 - a0) * (i + q / 2) / n for q in range(3)]
        P = [(cy + r0 * math.cos(a), cz + r0 * math.sin(a)) for a in A] + [(cy + r1 * math.cos(a), cz + r1 * math.sin(a)) for a in A[::-1]]
        P = [(max(-SP + .17, min(-.17, y)) if clip else y, z) for y, z in P]
        bm = bmesh.new(); a = [bm.verts.new((-dx / 2, y, z)) for y, z in P]; b = [bm.verts.new((dx / 2, y, z)) for y, z in P]
        bm.faces.new(a); bm.faces.new(b[::-1])
        for k in range(6): j = (k + 1) % 6; bm.faces.new((a[k], b[k], b[j], a[j]))
        mesh_from_bm(nm("v"), bm, R if i % 2 else W)
lathe("shaft", [(.19, 0), (.175, 2.85), (0, 2.85)], C, (0, 0, 0), 10)
lathe("cap", [(.18, 0), (.21, .05), (.19, .1), (.25, .3), (.30, .44), (0, .44)], K, (0, 0, 2.85), 8)
bx(-.34, .34, -.33, .33, 3.29, 3.53, W)                                      # impost block
bx(-.27, .27, -.17, .17, 3.53, 5.86, W); bx(-.33, .33, -.24, .24, 5.86, 5.97, K)   # pier and its moulding
wedge(-SP / 2, 3.93, 1.18, 1.74, -.35, math.pi + .35, 15, .5, True)
wedge(-SP / 2, 6.03, 1.22, 1.73, .5, math.pi - .5, 13, .86)
# the spandrels of the upper tier: solid wall between the arches up to the beams
P = [(-1.45 + 1.22 * math.cos(math.pi * i / 14), 6.0 + 1.24 * math.sin(math.pi * i / 14)) for i in range(15)]
for s in (0, 1):
    Q_ = [(0, 6.0), (0, 7.95), (-1.45, 7.95)] + P[:8][::-1] if s == 0 else [(-SP, 6.0), (-SP, 7.95), (-1.45, 7.95)] + P[7:]
    bm = bmesh.new(); a = [bm.verts.new((-.41, y, z)) for y, z in Q_]; b = [bm.verts.new((.41, y, z)) for y, z in Q_]; bm.faces.new(a); bm.faces.new(b[::-1]); n = len(Q_)
    for k in range(n): j = (k + 1) % n; bm.faces.new((a[k], b[k], b[j], a[j]))
    mesh_from_bm(nm("sp"), bm, W)
finish("m/_raw_cbay%d.glb" % V, samples=16)
