"""A peripteral Doric temple modelled at real size, after the Hephaisteion in Athens (449-415 BC):
stylobate 13.71 x 31.77 m, 6 x 13 columns 5.71 m high with 20 flutes and entasis, echinus and abacus, architrave with taenia,
regulae and guttae, triglyph-and-metope frieze, geison with mutules, pediments with raking cornices, a cella with pronaos and
opisthodomos in antis, a marble tiled roof with cover tiles, lion-head spouts on the sima and acroteria.
Run: python3.11 blender/doric_temple.py  ->  m/_raw_<NAME>.glb.  Long axis along x, the east front at +x; in the game rotate as needed.
Env: NAME, W (stylobate width), L (length), NF (front columns), NS (side columns), CH (column height)."""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _common import *

NAME = os.environ.get("NAME", "hephaisteion")
W = float(os.environ.get("W", "13.71")); L = float(os.environ.get("L", "31.77"))
NF = int(os.environ.get("NF", "6")); NS = int(os.environ.get("NS", "13")); CH = float(os.environ.get("CH", "5.71"))
PRO = NS == 0          # prostyle: a columned porch on the east front only, solid cella walls behind
KS = CH / 5.71         # all members scale with the column height (Hephaisteion proportions)
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "m", "_raw_" + NAME + ".glb")

MARB = M("marble", (0.88, 0.85, 0.78), 0.55)
MARB2 = M("marble_shade", (0.80, 0.77, 0.70), 0.6)
BLUE = M("paint_blue", (0.12, 0.2, 0.42), 0.6)
RED = M("paint_red", (0.55, 0.16, 0.12), 0.6)
TILE = M("roof", (0.84, 0.80, 0.72), 0.6)
DARK = M("inside_dark", (0.12, 0.1, 0.09), 0.9)

D = 1.02 * KS                  # lower column diameter
R0, R1 = D / 2, D / 2 * 0.776
LOW = bool(int(os.environ.get("LOW", "0")))      # far view: coarse flutes, no guttae, no lion heads
AX = float(os.environ.get("AX", "2.583"))        # normal axial spacing; the corner bays are contracted (Hephaisteion 2.583 / 2.413, Dinsmoor)
STEP = 0.36 * KS
# krepidoma: three steps
for k in range(3):
    box(f"step{k}", L + 2.2 - k * 0.7, W + 2.2 - k * 0.7, STEP, (0, 0, STEP * (k + 0.5)), MARB2, bevel=0.025)
Z0 = STEP * 3
e = 0.567 * KS                  # inset of corner column axes from the stylobate edge
NSX = NS if not PRO else max(3, round((L - 2 * e) / ((W - 2 * e) / (NF - 1))) + 1)
def axes(total, n):
    if PRO: return [-total / 2 + e + i * (total - 2 * e) / (n - 1) for i in range(n)]
    c = (total - 2 * e - (n - 3) * AX) / 2; a = [-total / 2 + e, -total / 2 + e + c]
    for _ in range(n - 3): a.append(a[-1] + AX)
    return a + [total / 2 - e]
xs = axes(L, NSX); ys = axes(W, NF)
cols = set()
for x in ([] if PRO else xs):
    for y in (ys[0], ys[-1]):
        cols.add((round(x, 3), round(y, 3)))
for y in ys:
    for x in ((xs[-1],) if PRO else (xs[0], xs[-1])):
        cols.add((round(x, 3), round(y, 3)))
CAP = 0.55 * KS
for i, (x, y) in enumerate(sorted(cols)):
    fluted_shaft(f"col{i}", CH - CAP, R0, R1, 20, MARB, (x, y, Z0), **(dict(seg=20, rings=3) if LOW else dict(seg=60, rings=5)))
    # echinus (cushion) and abacus
    lathe(f"ech{i}", [(R1 * 0.98, 0), (R1 * 1.02, 0.04), (R1 * 1.02, 0.07), (R1 * 1.05, 0.09), (R1 * 1.35, 0.27), (R1 * 1.42, 0.33), (0, 0.33)], MARB, (x, y, Z0 + CH - CAP), seg=12 if LOW else 32)
    box(f"aba{i}", R1 * 2.95, R1 * 2.95, 0.22, (x, y, Z0 + CH - 0.11), MARB, bevel=0.015)
ZA = Z0 + CH                  # top of the capitals
AH, FH, GH = 0.745 * KS, 0.828 * KS, 0.33 * KS  # architrave, frieze, geison heights
inset = 0.05
for side in (-1, 1):
    # long sides
    box(f"arch_l{side}", L - 2 * e + 1.1, 1.0, AH, (0, side * (W / 2 - e), ZA + AH / 2), MARB, bevel=0.01)
    box(f"arch_f{side}", 1.0, W - 2 * e + 1.1, AH, (side * (L / 2 - e), 0, ZA + AH / 2), MARB, bevel=0.01)
# taenia band and the frieze block
ZT = ZA + AH
for side in (-1, 1):
    box(f"taen_l{side}", L - 2 * e + 1.2, 1.08, 0.1, (0, side * (W / 2 - e), ZT + 0.05), RED)
    box(f"taen_f{side}", 1.08, W - 2 * e + 1.2, 0.1, (side * (L / 2 - e), 0, ZT + 0.05), RED)
ZF = ZT + 0.1
for side in (-1, 1):
    box(f"frz_l{side}", L - 2 * e + 1.0, 0.9, FH, (0, side * (W / 2 - e - 0.04), ZF + FH / 2), MARB2)
    box(f"frz_f{side}", 0.9, W - 2 * e + 1.0, FH, (side * (L / 2 - e - 0.04), 0, ZF + FH / 2), MARB2)


def triglyphs(axis_pos, fixed, along_x, outward):
    """Triglyphs over every column and between them, regulae with guttae below each."""
    pos = []
    for a, b in zip(axis_pos, axis_pos[1:]):
        pos += [a, (a + b) / 2]
    pos.append(axis_pos[-1])
    for k, p in enumerate(pos):
        x, y = (p, fixed) if along_x else (fixed, p)
        ox, oy = (0, outward * 0.49) if along_x else (outward * 0.49, 0)
        sx, sy = (0.515 * KS, 0.1) if along_x else (0.1, 0.515 * KS)
        box(f"tg{along_x}{outward}{k}", sx, sy, FH, (x + ox, y + oy, ZF + FH / 2), BLUE)
        # two vertical grooves and two half-grooves read as three bars: dark slots
        for g in (-0.086 * KS, 0.086 * KS):
            gx, gy = (g, 0) if along_x else (0, g)
            box(f"tgs{along_x}{outward}{k}{g}", 0.05 if along_x else 0.03, 0.03 if along_x else 0.05, FH * 0.82, (x + ox + gx + (0 if along_x else outward * 0.04), y + oy + gy + (outward * 0.04 if along_x else 0), ZF + FH * 0.45), DARK)
        # regula and guttae under the taenia
        box(f"reg{along_x}{outward}{k}", sx, sy, 0.06, (x + ox, y + oy, ZT - 0.03), BLUE)
        for q in range(0 if LOW else 6):
            t = (-0.215 + q * 0.086) * KS
            gx, gy = (t, 0) if along_x else (0, t)
            lathe(f"gut{along_x}{outward}{k}{q}", [(0.03, 0), (0.025, -0.06), (0, -0.06)], MARB, (x + ox + gx, y + oy + gy, ZT - 0.06), seg=8)


for side in (-1, 1):
    triglyphs(xs, side * (W / 2 - e), True, side)
    triglyphs(ys, side * (L / 2 - e), False, side)
ZG = ZF + FH
# geison (horizontal cornice) projecting, with mutules (flat plates with guttae) on its soffit
for side in (-1, 1):
    box(f"geis_l{side}", L + 0.73, 1.25, GH, (0, side * (W / 2 + 0.365 - 0.625), ZG + GH / 2), MARB, bevel=0.02)
    box(f"geis_f{side}", 1.25, W + 0.73 - 2.5, GH, (side * (L / 2 + 0.365 - 0.625), 0, ZG + GH / 2), MARB, bevel=0.02)
    for k, x in enumerate(xs[:-1]):
        for p in (x, x + (xs[1] - xs[0]) / 2):
            box(f"mut{side}{k}{p}", 0.62, 0.55, 0.05, (p, side * (W / 2 - e + 0.62), ZG - 0.02), BLUE)
# cella: peripteral -> pronaos and opisthodomos in antis; prostyle -> solid walls with a door behind the porch
t = 0.7 * KS; hC = ZA - Z0 - 0.2 * KS
if not PRO:
    CW = W - 2 * e - 4.7 * KS; CL = 2 * (xs[-3] - 0.35 * KS)     # pronaos antae in line with the third flank columns
    box("cella_n", CL - 4.0 * KS, t, hC, (0, CW / 2 - t / 2, Z0 + 0.2 * KS + hC / 2), MARB2, bevel=0.01)
    box("cella_s", CL - 4.0 * KS, t, hC, (0, -CW / 2 + t / 2, Z0 + 0.2 * KS + hC / 2), MARB2, bevel=0.01)
    for sx in (-1, 1):
        box(f"cross{sx}", t, CW, hC, (sx * (CL / 2 - 2.0 * KS), 0, Z0 + 0.2 * KS + hC / 2), MARB2, bevel=0.01)
        box(f"door{sx}", 0.2 * KS, 2.2 * KS, 4.4 * KS, (sx * (CL / 2 - 1.95 * KS), 0, Z0 + 2.4 * KS), DARK)
        for y in (-CW / 2 + t / 2, CW / 2 - t / 2):
            box(f"anta{sx}{y}", 0.9 * KS, 0.9 * KS, hC, (sx * (CL / 2 + 0.35 * KS), y, Z0 + 0.2 * KS + hC / 2), MARB, bevel=0.01)
        for y in (-1.15 * KS, 1.15 * KS):
            fluted_shaft(f"pcol{sx}{y}", CH - CAP - 0.2 * KS, R0 * 0.92, R1 * 0.92, 20, MARB, (sx * (CL / 2 + 0.35 * KS), y, Z0 + 0.2 * KS))
            lathe(f"pech{sx}{y}", [(R1 * 0.9, 0), (R1 * 1.3, 0.25 * KS), (0, 0.3 * KS)], MARB, (sx * (CL / 2 + 0.35 * KS), y, ZA - CAP), seg=32)
    box("cella_floor", CL, CW, 0.2 * KS, (0, 0, Z0 + 0.1 * KS), MARB2)
else:
    x0, x1 = -L / 2 + e - 0.35 * KS, L / 2 - e - 1.9 * KS; yw = W / 2 - e + 0.35 * KS
    box("cella_n", x1 - x0, t, hC + 0.2 * KS, ((x0 + x1) / 2, yw - t / 2, Z0 + (hC + 0.2 * KS) / 2), MARB2, bevel=0.01)
    box("cella_s", x1 - x0, t, hC + 0.2 * KS, ((x0 + x1) / 2, -yw + t / 2, Z0 + (hC + 0.2 * KS) / 2), MARB2, bevel=0.01)
    box("back", t, 2 * yw, hC + 0.2 * KS, (x0 + t / 2, 0, Z0 + (hC + 0.2 * KS) / 2), MARB2, bevel=0.01)
    box("front", t, 2 * yw, hC + 0.2 * KS, (x1 - t / 2, 0, Z0 + (hC + 0.2 * KS) / 2), MARB2, bevel=0.01)
    box("door", 0.12 * KS, 1.9 * KS, 3.6 * KS, (x1 + 0.02, 0, Z0 + 1.8 * KS), DARK)
    box("doorframe", 0.16 * KS, 2.4 * KS, 0.3 * KS, (x1 + 0.03, 0, Z0 + 3.75 * KS), MARB)
    for y in (-yw + t / 2, yw - t / 2):
        box(f"anta{y}", 0.9 * KS, 0.9 * KS, hC + 0.2 * KS, (x1 + 0.1 * KS, y, Z0 + (hC + 0.2 * KS) / 2), MARB, bevel=0.01)
box("ceiling", L - 2 * e + 0.6 * KS, W - 2 * e + 0.6 * KS, 0.25 * KS, (0, 0, ZG - 0.12 * KS), MARB2)
# pediments: tympanon set back, raking cornices
ZR = ZG + GH
PH = W * 0.14
for side in (-1, 1):
    half = W / 2 + 0.42
    prism(f"tymp{side}", [(-half + 0.4, 0), (half - 0.4, 0), (0, PH - 0.3)], 0.5, MARB2, (side * (L / 2 - e - 0.05), 0, ZR), rx=math.pi / 2, rz=math.pi / 2)
    # sculpture blocks in the tympanon (simplified figure groups)
    for k in range(-4, 5):
        hgt = (PH - 0.5) * (1 - abs(k) / 5.2)
        if hgt > 0.25:
            box(f"fig{side}{k}", 0.38, 0.32, hgt, (side * (L / 2 - e + 0.25), k * (half / 5.0), ZR + hgt / 2 + 0.05), MARB, bevel=0.06)
    for s2 in (-1, 1):
        ln = math.hypot(half, PH); ang = math.atan2(PH, half)
        o = box(f"rake{side}{s2}", 1.0, ln + 0.3, 0.32, (side * (L / 2 - e + 0.25), s2 * half / 2, ZR + PH / 2 + 0.1), MARB, bevel=0.02)
        o.rotation_euler = (-s2 * ang, 0, 0)
# the roof: two slopes, marble pan tiles with cover-tile ridges, a ridge beam, lion-head spouts along the sima, acroteria
half = W / 2 + 0.42
ln = math.hypot(half, PH); ang = math.atan2(PH, half)
for s2 in (-1, 1):
    o = box(f"roof{s2}", L + 0.9, ln + 0.25, 0.18, (0, s2 * half / 2, ZR + PH / 2 + 0.22), TILE)
    o.rotation_euler = (-s2 * ang, 0, 0)
    n = int((L + 0.7) / (1.4 if LOW else 0.62))
    for k in range(n):
        x = -(L + 0.7) / 2 + 0.31 + k * (1.4 if LOW else 0.62)
        c = box(f"cov{s2}{k}", 0.16, ln + 0.2, 0.14, (x, s2 * half / 2, ZR + PH / 2 + 0.36), TILE, bevel=0.06)
        c.rotation_euler = (-s2 * ang, 0, 0)
        if k % 2 == 0 and not LOW:
            lathe(f"lion{s2}{k}", [(0.12, 0), (0.14, 0.1), (0.09, 0.22), (0, 0.24)], MARB, (x, s2 * (half + 0.05), ZR + 0.08), seg=10)
box("ridge", L + 0.9, 0.35, 0.3, (0, 0, ZR + PH + 0.18), TILE, bevel=0.05)
for side in (-1, 1):
    lathe(f"akro{side}", [(0.45, 0), (0.5, 0.2), (0.25, 0.6), (0.4, 0.9), (0, 1.1)], MARB, (side * (L / 2 - e + 0.4), 0, ZR + PH + 0.1), seg=12)
    for s2 in (-1, 1):
        lathe(f"akc{side}{s2}", [(0.3, 0), (0.32, 0.15), (0.15, 0.45), (0, 0.55)], MARB, (side * (L / 2 - e + 0.4), s2 * half, ZR + 0.15), seg=10)

finish(OUT)
