"""One arcade line of the prayer hall of the Great Mosque of Córdoba, in game units: seven re-used Roman columns (mixed marbles) with
capitals and impost blocks, lower horseshoe arches and upper round arches of alternating red brick and white stone voussoirs,
and the pier that carries the upper tier. The arch curves are NURBS made with rhino3dm (Rhino's geometry kernel), sampled into
the voussoir wedges in Blender. Line runs along -y in Blender (= +z in the game), first column at the origin."""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, "/usr/local/lib/python3.12/dist-packages")
from _common import *
try:
    import rhino3dm as r3
except Exception:
    r3 = None

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "m", "_raw_cordoba_arcade.glb")
SP, NCOL, CH = 3.8, 7, 3.4
WHITE = M("stone_light", (0.9, 0.84, 0.72), 0.7); RED = M("brick", (0.62, 0.22, 0.14), 0.85)
MARBS = [M("marble", (0.82, 0.8, 0.76), 0.4), M("marble_grey", (0.45, 0.45, 0.47), 0.4), M("marble_pink", (0.72, 0.52, 0.48), 0.4), M("marble_green", (0.32, 0.42, 0.36), 0.4)]
CAPM = M("stone", (0.86, 0.8, 0.68), 0.7)


def arc_points(rx, rz, a0, a1, n):
    """Sample a horseshoe/round arc. With rhino3dm, the arc is a NURBS (rational) circle segment, evaluated at n+1 params."""
    if r3:
        arc = r3.Arc(r3.Point3d(0, 0, 0), 1.0, a1 - a0)
        c = r3.NurbsCurve.CreateFromArc(arc)
        d = c.Domain; out = []
        for i in range(n + 1):
            p = c.PointAt(d.T0 + (d.T1 - d.T0) * i / n)
            a = math.atan2(p.Y, p.X) + a0
            out.append((math.cos(a) * rx, math.sin(a) * rz))
        return out
    return [(math.cos(a0 + (a1 - a0) * i / n) * rx, math.sin(a0 + (a1 - a0) * i / n) * rz) for i in range(n + 1)]


def voussoirs(name, cy, cz, r_in, r_out, a0, a1, n, depth, stretch=1.0):
    """Wedge-shaped voussoirs between two arcs, alternating red brick and white stone, in the yz plane at x=0."""
    inner = arc_points(r_in, r_in * stretch, a0, a1, n); outer = arc_points(r_out, r_out * stretch, a0, a1, n)
    for i in range(n):
        bm = bmesh.new()
        quad = [inner[i], inner[i + 1], outer[i + 1], outer[i]]
        a = [bm.verts.new((-depth / 2, cy + p[0], cz + p[1])) for p in quad]
        b = [bm.verts.new((depth / 2, cy + p[0], cz + p[1])) for p in quad]
        bm.faces.new(a); bm.faces.new(list(reversed(b)))
        for k in range(4):
            j = (k + 1) % 4; bm.faces.new((a[k], b[k], b[j], a[j]))
        mesh_from_bm(f"{name}{i}", bm, RED if i % 2 == 0 else WHITE)


for i in range(NCOL):
    y = -i * SP
    m = MARBS[(i * 7 + 3) % 4]
    lathe(f"base{i}", [(0.32, 0), (0.32, 0.12), (0.26, 0.2), (0.24, 0.24), (0, 0.24)], CAPM, (0, y, 0), seg=20)
    lathe(f"shaft{i}", [(0.23, 0), (0.2, CH - 0.5), (0, CH - 0.5)], m, (0, y, 0.24), seg=20)
    # a Corinthian-style capital: a bell widening into a square abacus, with a band of leaves suggested by a ridged collar
    lathe(f"cap{i}", [(0.21, 0), (0.24, 0.06), (0.22, 0.1), (0.27, 0.22), (0.34, 0.36), (0, 0.36)], CAPM, (0, y, CH - 0.26), seg=16)
    box(f"aba{i}", 0.74, 0.74, 0.1, (0, y, CH + 0.15), CAPM, bevel=0.01)
    box(f"imp{i}", 0.62, 0.9, 0.3, (0, y, CH + 0.35), WHITE, bevel=0.015)
    # the pier rising above the column to carry the upper tier
    pr = box(f"pier{i}", 0.5, 0.62, 2.6, (0, y, CH + 0.5 + 1.3), WHITE); sd = pr.modifiers.new("sub", "SUBSURF"); sd.subdivision_type = "SIMPLE"; sd.levels = 3
    box(f"pierb{i}", 0.52, 0.64, 0.12, (0, y, CH + 3.15), RED)
for i in range(NCOL - 1):
    yc = -(i + 0.5) * SP
    # lower tier: a horseshoe arch (the arc runs past the semicircle, about 1.18 x 180 degrees) springing from the impost blocks
    voussoirs(f"lo{i}", yc, CH + 1.35, 1.38, 1.78, -0.32, math.pi + 0.32, 13, 0.5)
    # upper tier: a round arch
    voussoirs(f"up{i}", yc, CH + 3.2, 1.25, 1.62, 0.0, math.pi, 11, 0.5)
    box(f"spand{i}", 0.42, SP - 0.5, 0.7, (0, yc, CH + 5.15), WHITE)
finish(OUT, samples=16)
