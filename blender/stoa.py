"""A Doric stoa, modelled in game units (1 unit ~ 1.6 m at the Agora's scale) so it drops straight onto the game's stoa() footprint:
three-step crepidoma, a front row of fluted Doric columns with echinus and abacus, architrave with taenia/regulae/guttae,
triglyph frieze, geison with mutules, an inner row of slender Ionic columns carrying the ridge, back and end walls, coffered
beams, and a tiled roof sloping to the back wall with cover tiles and antefixes.
Front faces -y in Blender (= +z in the game). Column line at y=-0.35, back wall at y=+DEPTH.
Env: NAME, LEN, DEPTH, N (front columns), H (column height), WALL (r,g,b of the inner wall paint)."""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _common import *

NAME = os.environ.get("NAME", "stoa"); LEN = float(os.environ.get("LEN", "20")); DEPTH = float(os.environ.get("DEPTH", "7"))
N = int(os.environ.get("N", "9")); H = float(os.environ.get("H", "4.6"))
WC = tuple(float(v) for v in os.environ.get("WALL", "0.78,0.42,0.30").split(","))
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "m", "_raw_" + NAME + ".glb")

MARB = M("marble", (0.88, 0.85, 0.78), 0.55); MARB2 = M("marble_shade", (0.80, 0.77, 0.70), 0.6)
BLUE = M("paint_blue", (0.12, 0.2, 0.42), 0.6); RED = M("paint_red", (0.55, 0.16, 0.12), 0.6)
TILE = M("tiles", (0.66, 0.33, 0.22), 0.75); WALL = M("plaster", WC, 0.85); WOOD = M("wood", (0.35, 0.22, 0.13), 0.8)
DARK = M("inside_dark", (0.12, 0.1, 0.09), 0.9)

FY = -0.35; BASE = 0.45
for k, (dl, dd) in enumerate([(1.6, 1.6), (1.0, 1.0), (0.4, 0.4)]):
    box(f"step{k}", LEN + dl, DEPTH + dd, 0.15, (0, (DEPTH + FY) / 2 - 0.35 + 0.35, 0.075 + k * 0.15), MARB2, bevel=0.015)
span = (LEN - 1.4) / (N - 1); xs = [-LEN / 2 + 0.7 + i * span for i in range(N)]
CAP = 0.42
for i, x in enumerate(xs):
    fluted_shaft(f"col{i}", H - CAP, 0.45, 0.37, 20, MARB, (x, FY, BASE))
    lathe(f"ech{i}", [(0.36, 0), (0.39, 0.04), (0.39, 0.06), (0.42, 0.08), (0.58, 0.22), (0.62, 0.27), (0, 0.27)], MARB, (x, FY, BASE + H - CAP), seg=36)
    box(f"aba{i}", 1.3, 1.3, 0.16, (x, FY, BASE + H - 0.08), MARB, bevel=0.012)
TOP = BASE + H
box("arch", LEN + 0.6, 1.0, 0.72, (0, FY, TOP + 0.36), MARB, bevel=0.01)
box("taen", LEN + 0.66, 1.06, 0.08, (0, FY, TOP + 0.76), RED)
ZF = TOP + 0.8; FH = 0.82
box("frieze", LEN + 0.6, 0.9, FH, (0, FY + 0.02, ZF + FH / 2), MARB2)
tri = []
for a, b in zip(xs, xs[1:]):
    tri += [a, (a + b) / 2]
tri.append(xs[-1])
for k, x in enumerate(tri):
    box(f"tg{k}", 0.48, 0.1, FH, (x, FY - 0.47, ZF + FH / 2), BLUE)
    for g in (-0.09, 0.09):
        box(f"tgs{k}{g}", 0.045, 0.03, FH * 0.8, (x + g, FY - 0.53, ZF + FH * 0.45), DARK)
    box(f"reg{k}", 0.48, 0.08, 0.05, (x, FY - 0.5, TOP + 0.69), BLUE)
    for q in range(6):
        lathe(f"gut{k}{q}", [(0.025, 0), (0.02, -0.05), (0, -0.05)], MARB, (x - 0.2 + q * 0.08, FY - 0.52, TOP + 0.665), seg=6)
    if k < len(tri) - 1:
        box(f"met{k}", (tri[k + 1] - x) - 0.56, 0.06, FH - 0.16, ((x + tri[k + 1]) / 2, FY - 0.45, ZF + FH / 2), RED)
ZG = ZF + FH
box("geison", LEN + 1.2, 1.9, 0.32, (0, FY - 0.1, ZG + 0.16), MARB, bevel=0.02)
for k, x in enumerate(tri):
    box(f"mut{k}", 0.46, 0.5, 0.05, (x, FY - 0.75, ZG - 0.02), BLUE)
box("sima", LEN + 1.3, 0.12, 0.22, (0, FY - 1.07, ZG + 0.43), RED)
# walls: back and ends, painted inside; a dado and a frieze band
WH = H + 2.2
box("back", LEN, 0.55, WH, (0, DEPTH, BASE + WH / 2), WALL, bevel=0.01)
for sx in (-1, 1):
    box(f"end{sx}", 0.55, DEPTH + 0.3, WH, (sx * LEN / 2, (DEPTH + FY) / 2, BASE + WH / 2), WALL, bevel=0.01)
box("dado", LEN - 0.6, 0.06, 0.5, (0, DEPTH - 0.3, BASE + 0.25), RED)
box("band", LEN - 0.6, 0.06, 0.25, (0, DEPTH - 0.3, BASE + H + 1.4), BLUE)
# inner colonnade: slender Ionic columns with volute capitals carrying the roof beam
ni = max(2, N // 2)
for i in range(ni):
    x = -LEN / 2 + LEN * (i + 0.5) / ni
    lathe(f"ib{i}", [(0.34, 0), (0.34, 0.08), (0.28, 0.14), (0.3, 0.2), (0.25, 0.26), (0, 0.26)], MARB, (x, DEPTH / 2, BASE), seg=24)
    lathe(f"is{i}", [(0.25, 0), (0.21, H + 0.6), (0, H + 0.6)], MARB, (x, DEPTH / 2, BASE + 0.26), seg=24)
    box(f"ic{i}", 0.9, 0.42, 0.22, (x, DEPTH / 2, BASE + H + 0.95), MARB, bevel=0.02)
    for s in (-1, 1):
        lathe(f"vol{i}{s}", [(0.14, 0), (0.14, 0.42), (0, 0.42)], MARB, (x + s * 0.43, DEPTH / 2 - 0.21, BASE + H + 0.86), seg=16).rotation_euler = (-math.pi / 2, 0, 0)
box("beam", LEN, 0.4, 0.4, (0, DEPTH / 2, BASE + H + 1.25), WOOD)
for k in range(int(LEN / 1.2)):
    x = -LEN / 2 + 0.6 + k * 1.2
    box(f"jst{k}", 0.2, DEPTH + 0.6, 0.26, (x, (DEPTH + FY) / 2, TOP + 1.05), WOOD)
box("ceil", LEN, DEPTH + 0.6, 0.06, (0, (DEPTH + FY) / 2, TOP + 1.2), WOOD)
# the shed roof: tiles sloping from the eaves down... up to the back wall (higher at the back), cover tiles and antefixes
rd = DEPTH + 1.6; rise = 1.4; ln = math.hypot(rd, rise); ang = math.atan2(rise, rd)
yc = FY - 1.05 + rd / 2
o = box("roof", LEN + 1.3, ln, 0.14, (0, yc, ZG + 0.45 + rise / 2), TILE); o.rotation_euler = (ang, 0, 0)
k = 0; x = -LEN / 2 - 0.5
while x <= LEN / 2 + 0.5:
    c = box(f"cov{k}", 0.15, ln, 0.13, (x, yc, ZG + 0.56 + rise / 2), TILE, bevel=0.05); c.rotation_euler = (ang, 0, 0)
    prism(f"ant{k}", [(-0.16, 0), (0.16, 0), (0.12, 0.2), (0, 0.32), (-0.12, 0.2)], 0.05, RED, (x, FY - 1.08, ZG + 0.5))
    x += 0.42; k += 1
finish(OUT, samples=20)
