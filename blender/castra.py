"""Legionary fortress of Carnuntum (legio XIV Gemina), c. AD 171, in metres. Plan: Becker & Harl 1983 / LBI ArchPro model (Heritage 4, 2021, fig. 2).
Section heights from the measured reconstruction study of Roman fort buildings (Durham e-thesis 4555, ch. 4): ambulatory eaves 4.0, side bays clear 2.4,
cross-hall clear height ~ clear span, clerestory openings 0.6 wide, gate portals c. 2.8 wide with five 0.6 windows above at 0.95 spacing, three storeys
over the guard chambers, granary floor 1.0 above ground with buttresses, barrack verandah 2.0 deep with posts 1.5-3.0 apart.
Those are auxiliary forts: legionary widths here are scaled up and are CONJECTURE. Front faces -Y (game +Z); origin at the footprint centre."""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _kit import *
B = os.environ["B"]; OUT = f"m/_raw_c_{B}.glb"
ST = M("stone", (.70, .67, .60), .9); PL = M("plaster", (.88, .82, .70), .9); RD = M("paint_red", (.48, .13, .10), .7); TI = M("tiles", (.66, .33, .22), .8)
WO = M("wood", (.35, .22, .13), .85); DK = M("inside_dark", (.10, .085, .07), .95); SN = M("snow", (.93, .95, .98), .95); PV = M("paving", (.62, .59, .53), .9); SL = M("stone_light", (.82, .78, .70), .85)

def col(x, y, z, h, r=.3, m=SL, seg=12):      # Tuscan column: plinth, torus, plain shaft with a slight taper, ring, echinus, abacus
    bx(x - r * 1.45, x + r * 1.45, y - r * 1.45, y + r * 1.45, z, z + r * .5, m)
    lathe(nm("c"), [(r * 1.35, r * .5), (r * 1.4, r * .75), (r * 1.1, r), (r, r * 1.2), (r * .84, h - r * 1.5), (r * .98, h - r * 1.4), (r * .84, h - r * 1.25), (r * .88, h - r * .95), (r * 1.25, h - r * .5), (0, h - r * .5)], m, (x, y, z), seg=seg)
    bx(x - r * 1.35, x + r * 1.35, y - r * 1.35, y + r * 1.35, z + h - r * .5, z + h, m)

def snowroof(x0, x1, y0, y1, ze, zr, ov=.5, axis="x"):
    """tiled gable with verge, ridge tiles and snow lying on the upper two thirds"""
    gable_roof(x0, x1, y0, y1, ze, zr, TI, axis, ov, TI)
    if axis == "x":
        ym = (y0 + y1) / 2; hw = (y1 - y0) / 2 + ov; a = math.atan2(zr - ze, hw); L = math.hypot(hw, zr - ze)
        for q in (-1, 1):
            o = box(nm("sn"), x1 - x0 - .3, L * .74, .1, ((x0 + x1) / 2, ym + q * hw * .40, ze + (zr - ze) * .60 + .12), SN); o.rotation_euler = (-q * a, 0, 0)
    else:
        xm = (x0 + x1) / 2; hw = (x1 - x0) / 2 + ov; a = math.atan2(zr - ze, hw); L = math.hypot(hw, zr - ze)
        for q in (-1, 1):
            o = box(nm("sn"), L * .74, y1 - y0 - .3, .1, (xm + q * hw * .40, (y0 + y1) / 2, ze + (zr - ze) * .60 + .12), SN); o.rotation_euler = (0, q * a, 0)

def lean(x0, x1, ya, za, yb, zb):           # mono-pitch: a is the high side; snow strip on it
    shed(x0, x1, ya, za, yb, zb, TI); t = lambda k: (ya + (yb - ya) * k, za + (zb - za) * k + .12)
    (p, q), (r, s) = t(.1), t(.75); shed(x0 + .1, x1 - .1, p, q, r, s, SN)
def leany(y0, y1, xa, za, xb, zb):
    L = math.hypot(xb - xa, zb - za)
    for k0, k1, dz, m, e in ((0, 1, 0, TI, 0), (.1, .75, .12, SN, .1)):
        xm = xa + (xb - xa) * (k0 + k1) / 2; zm = za + (zb - za) * (k0 + k1) / 2 + dz
        o = box(nm("ly"), L * (k1 - k0), y1 - y0 - 2 * e, .16 if m is TI else .08, (xm, (y0 + y1) / 2, zm), m); o.rotation_euler = (0, -math.atan2(zb - za, xb - xa) if xb > xa else math.atan2(zb - za, xa - xb), 0)

def gable_end(x, y0, y1, ze, zr, m, t=.4):   # triangular wall in the YZ plane
    plate([(y0, ze), (y1, ze), ((y0 + y1) / 2, zr)], [], t, m, (x, 0, 0), math.pi / 2)
def doorleaf(x, y, z, w, h, rz=0.0): plate([(-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)], [], .08, WO, (x, y, z), rz)

if B == "wall":        # 12 m of curtain: 5.0 to the walk, parapet and merlons, a string course, rampart bank behind (+Y)
    bx(-6, 6, -.7, .7, 0, 5.0, ST); bx(-6, 6, -.82, -.68, 4.75, 5.0, SL); bx(-6, 6, -.7, -.25, 5.0, 5.75, ST)
    for k in range(5): x = -4.8 + k * 2.4; bx(x - .75, x + .75, -.7, -.25, 5.75, 6.55, ST); bx(x - .8, x + .8, -.76, -.2, 6.55, 6.68, SN)
    bx(-6, 6, -.25, .7, 5.0, 5.1, SN); prism(nm("p"), [(.7, 0), (6.2, 0), (2.2, 3.4), (.7, 3.4)], 12, SN, (0, 0, 0), rx=math.pi / 2, rz=math.pi / 2)
elif B == "tower":     # interval tower 5.5 square, room over the wall walk, crenellated
    for rz, org in ((0, (0, -2.5, 0)), (math.pi / 2, (2.5, 0, 0)), (math.pi, (0, 2.5, 0)), (-math.pi / 2, (-2.5, 0, 0))):
        e = 2.75 if abs(org[1]) > 1 else 2.25; wall(-e, e, 0, 8.2, .5, ST, [(-1.1, 5.9, .6, 1.3, "round"), (1.1, 5.9, .6, 1.3, "round")] if rz != math.pi else [(0, .02, 1.1, 2.2, "round"), (0, 5.2, 1, 2, "round")], org, rz, DK, SL, .16)
    bx(-2.95, 2.95, -2.95, 2.95, 8.2, 8.45, SL)
    for x, y in ((-2.4, -2.55), (0, -2.55), (2.4, -2.55), (-2.4, 2.55), (0, 2.55), (2.4, 2.55), (-2.55, 0), (2.55, 0)): bx(x - .55, x + .55, y - .35, y + .35, 8.45, 9.7, ST); bx(x - .6, x + .6, y - .4, y + .4, 9.7, 9.82, SN)
    bx(-2.3, 2.3, -2.3, 2.3, 8.45, 8.55, SN)
elif B == "gate":      # porta: two 4.0 m carriageways between projecting towers, five round windows in the gallery, three storeys in the towers
    PW = 4.0; SP = 1.4; W0 = PW + SP / 2 + .7
    for y in (-3.0, 3.0): wall(-W0, W0, 0, 8.6, .9, ST, [(-(PW + SP) / 2, 0, PW, 5.0, "round"), ((PW + SP) / 2, 0, PW, 5.0, "round")] + [(-3.6 + 1.8 * k, 6.1, .8, 1.6, "round") for k in range(5)], (0, y, 0), 0, None, SL, .5)
    for x in (-W0 + .3, 0, W0 - .3): bx(x - (.7 if x == 0 else .4), x + (.7 if x == 0 else .4), -2.6, 2.6, 0, 5.4, ST)
    bx(-W0, W0, -2.6, 2.6, 5.45, 5.7, WO); bx(-W0, W0, -3.6, 3.6, 5.55, 5.8, SL)
    bx(-2.3, 2.3, -3.62, -3.46, 8.0, 8.5, SL)
    snowroof(-W0, W0, -3.2, 3.2, 8.6, 10.2, .4)
    for q in (-1, 1):
        cx = q * (W0 + 3.4); cy = -1.0
        for rz, org, n in ((0, (cx, cy - 4.6, 0), 1), (math.pi, (cx, cy + 4.6, 0), 1), (math.pi / 2, (cx + 3.4, cy, 0), 2), (-math.pi / 2, (cx - 3.4, cy, 0), 2)):
            hw = 3.4 if n == 1 else 4.6; wins = []
            for z in (4.6, 8.2): wins += [(u, z, .8, 1.6, "round") for u in ((-1.5, 0, 1.5) if n == 1 else (-3, -1, 1, 3))]
            e = .3 if n == 1 else -.3; wall(-hw - e, hw + e, 0, 11.4, .6, ST, wins, org, rz, DK, SL, .16)
        for z in (3.9, 7.5, 11.3): bx(cx - 3.85, cx + 3.85, cy - 5.05, cy + 5.05, z, z + .22, SL)
        pyramid(cx, cy, 11.5, 4.3, 5.4, 3.0, TI); pyramid(cx, cy, 12.45, 2.95, 3.75, 2.2, SN)
        plate([(-1.9, 0), (1.9, 0), (1.9, 3.4), (-1.9, 3.4)], [], .12, WO, (q * (PW + SP) / 2 - q * 1.95, -.9, 0), q * 1.45)
elif B == "barrack":   # 75 x 11: verandah on posts, ten double rooms, the centurion's house at one end
    L = 75; y0, y1 = -5.5, 5.5; v = -3.5; cx0 = L / 2 - 14
    wins = []; n = 12
    for k in range(n): x = -L / 2 + (k + .5) * (L - 14) / n; wins += [(x - 1.2, .05, 1.0, 2.05, "flat"), (x + .9, 1.35, .7, .7, "flat")]
    wall(-L / 2, cx0, 0, 3.4, .4, PL, wins, (0, v, 0), 0, DK); bx(-L / 2, cx0, v - .26, v - .19, 0, .8, RD)
    for k in range(n): x = -L / 2 + (k + .5) * (L - 14) / n - 1.2; bx(x - .62, x + .62, v - .28, v - .2, 2.1, 2.25, WO)
    wall(-L / 2, L / 2, 0, 3.0, .4, PL, [(-L / 2 + (k + .5) * (L - 14) / n, 1.7, .6, .6, "flat") for k in range(n)], (0, y1, 0), math.pi, DK)
    bx(-L / 2, -L / 2 + .4, v, y1, 0, 3.4, PL); bx(-L / 2, L / 2, y0 - .2, v, 0, .15, PV)
    for k in range(22): x = -L / 2 + .2 + k * (L - 14.4) / 21; bx(x - .11, x + .11, y0 - .02, y0 + .2, .15, 2.55, WO)
    bx(-L / 2, cx0, y0 - .04, y0 + .22, 2.55, 2.8, WO)
    yr = 1.0; lean(-L / 2 - .4, cx0, yr, 5.6, y0 - .55, 2.75); lean(-L / 2 - .4, cx0, yr, 5.6, y1 + .5, 3.0); bx(-L / 2 - .4, cx0, yr - .18, yr + .18, 5.5, 5.8, TI)
    plate([(v, 3.2), (y1, 3.0), (yr, 5.5)], [], .4, PL, (-L / 2 + .2, 0, 0), math.pi / 2)
    for rz, org, hw in ((0, (L / 2 - 7, y0 - .6, 0), 7), (math.pi / 2, (L / 2, -.05, 0), 5.75), (-math.pi / 2, (cx0, -.05, 0), 5.75)):
        wall(-hw, hw, 0, 3.8, .45, PL, [(-2.6, 0.05, 1.1, 2.3, "flat"), (1.4, 1.5, .8, .9, "flat"), (3.6, 1.5, .8, .9, "flat")] if rz == 0 else [(-2, 1.7, .7, .8, "flat"), (2, 1.7, .7, .8, "flat")] if rz > 0 else [], org, rz, DK)
        c, s = math.cos(rz), math.sin(rz)
        if rz == 0: bx(cx0, L / 2, y0 - .88, y0 - .8, 0, .8, RD)
    snowroof(cx0 - .4, L / 2 + .4, y0 - .6, y1, 3.8, 6.2, .5); gable_end(L / 2 - .1, y0 - .6, y1, 3.75, 6.05, PL); gable_end(cx0 + .1, y0 - .6, y1, 3.75, 6.05, PL)
elif B == "horreum":   # 32 x 10: buttressed, floor 1.0 up, loading porch at the short end, slit vents
    bx(-16, 16, -5, 5, 0, 5.2, ST); bx(-16.2, 16.2, -5.2, 5.2, 0, .5, SL)
    for k in range(9):
        x = -14.8 + k * 3.7
        for q in (-1, 1): buttress(x, q * 5.0, 0, 5.0, .9, .95, ST, 0 if q < 0 else math.pi)
    for k in range(8):
        x = -12.95 + k * 3.7
        for q in (-1, 1): bx(x - .12, x + .12, q * 5.03 - .04, q * 5.03 + .04, .15, .7, DK); bx(x - .14, x + .14, q * 5.03 - .04, q * 5.03 + .04, 3.0, 4.2, DK)
    snowroof(-16.5, 16.5, -5, 5, 5.2, 8.4, 1.1); gable_end(-16 + .2, -5, 5, 5.15, 8.1, ST); gable_end(16 - .2, -5, 5, 5.15, 8.1, ST)
    bx(-19, -16, -3, 3, 0, 1.0, ST)
    for k in range(4): bx(-19.3 - k * .32, -19, -1.5, 1.5, 0, 1.0 - .25 * (k + .0), SL)
    for y in (-2.6, 2.6): col(-18.7, y, 1.0, 3.4, .26)
    bx(-19, -16, -3, 3, 4.4, 4.75, SL); snowroof(-19.3, -15.8, -3, 3, 4.75, 6.4, .4); gable_end(-18.9, -3, 3, 4.7, 6.25, PL, .2)
    plate([(-1.3, 0), (1.3, 0), (1.3, 2.9), (-1.3, 2.9)], [], .1, WO, (-16.05, 0, 1.0), math.pi / 2)
elif B == "principia": # 65 (x) by 74 (y), front at -Y: entrance hall, colonnaded court, basilica with clerestory, rear range with the aedes
    X = 32.5; Y0 = -37
    wall(-X, X, 0, 4.6, .6, PL, [(0, 0, 4.4, 4.0, "round")] + [(q * u, 2.2, .7, 1.1, "flat") for q in (-1, 1) for u in (6, 11, 16, 21, 26, 30.5)], (0, Y0, 0), 0, None, SL, .5); bx(-X, -2.5, Y0 - .36, Y0 - .28, 0, 1.1, RD); bx(2.5, X, Y0 - .36, Y0 - .28, 0, 1.1, RD)
    # entrance pavilion with a pediment on four columns
    for x in (-4.6, -3.1, 3.1, 4.6): col(x, Y0 - 2.4, 0, 5.2, .36)
    bx(-5.2, 5.2, Y0 - 2.9, Y0 + .3, 5.2, 5.8, SL); gable_roof(-5.4, 5.4, Y0 - 3.1, Y0 + 4, 5.8, 7.9, TI, "y", .2, TI); plate([(-5.2, 5.8), (5.2, 5.8), (0, 7.75)], [], .3, PL, (0, Y0 - 2.7, 0)); bx(-5.2, 5.2, Y0 - 3.05, Y0 - 2.6, 5.75, 5.95, SL)
    bx(-.9, .9, Y0 - 2.92, Y0 - 2.86, 6.2, 6.8, RD)
    # side and front ranges round the court, porticoes 4 deep: eaves 4.0
    C0, C1 = Y0 + 9, -1.0; CX = 21
    for q in (-1, 1):
        wall(-(C1 - Y0) / 2, (C1 - Y0) / 2, 0, 4.6, .6, PL, [(u, 2.4, .7, 1, "flat") for u in frange(-15, 15, 7)], (q * X, (Y0 + C1) / 2, 0), q * math.pi / 2, DK)
        wall(-(C1 - Y0) / 2 + 5, (C1 - Y0) / 2, 0, 5.4, .5, PL, [(u, .1, 1.5, 2.6, "flat") for u in frange(-10, 15, 6)], (q * (CX + 4.2), (Y0 + C1) / 2, 0), -q * math.pi / 2, DK)
        bx(min(q * (CX + 4.46), q * (CX + 3.9)), max(q * (CX + 4.46), q * (CX + 3.9)), Y0 + 5, C1, 5.2, 5.5, SL)
        leany(Y0, C1, q * (CX + 4.2), 7.0, q * (X + .5), 4.5); leany(C0 - 4.4, C1, q * (CX + 4.2), 5.4, q * (CX - .55), 4.0)
        for k in range(10): col(q * CX, C0 + k * (C1 - 1 - C0) / 9, .2, 3.55, .28)
        bx(q * CX - .3, q * CX + .3, C0 - .3, C1, 3.75, 4.1, SL); bx(min(q * (CX - .6), q * (CX + 4)), max(q * (CX - .6), q * (CX + 4)), C0 - 4.6, C1, 0, .2, PV)
    for k in range(13):
        x = -CX + k * CX / 6
        if 0 < k < 12: col(x, C0, .2, 3.55, .28)
    bx(-CX, CX, C0 - .3, C0 + .3, 3.75, 4.1, SL); lean(-CX - 4, CX + 4, C0 - 4.4, 5.6, C0 + .55, 4.0); lean(-X, X, C0 - 4.4, 7.0, Y0 - .5, 4.5); bx(-CX, CX, C0 - 4.6, C0 + .6, 0, .2, PV)
    for q in (-1, 1): wall(2.2, X - .3, 0, 5.8, .5, PL, [(u, .1, 1.5, 2.6, "flat") for u in (8, 13, 18)], (0, C0 - 4.5, 0), 0, DK) if q > 0 else wall(-X + .3, -2.2, 0, 5.8, .5, PL, [(-u, .1, 1.5, 2.6, "flat") for u in (8, 13, 18)], (0, C0 - 4.5, 0), 0, DK)
    # the basilica: nave 12 clear between columns, 12 high to the trusses, one aisle of 6 on the court side, clerestory windows .6-wide pairs
    N0, N1 = 5.6, 18.4; NH = 11.6
    bx(-X + .3, X - .3, C1 + .3, N1 - .3, 0, .3, PV); bx(-2.2, 2.2, C1 - .6, C1 + .3, 0, .28, SL)
    wall(-X, X, 0, 5.6, .6, PL, [(0, 0, 4.4, 4.4, "round")] + [(q * u, .0, 2.6, 3.4, "round") for q in (-1, 1) for u in (7.5, 14.5, 20)], (0, C1, 0), 0, None, SL, .35)
    for k in range(11): col(-X + 3.25 + k * 5.85, N0, .3, 6.6, .52, SL, 16)
    bx(-X, X, N0 - .5, N0 + .5, 6.9, 7.7, SL)
    lean(-X, X, N0, 7.6, C1 - .6, 5.5)
    wall(-X, X, 7.7, NH, .6, PL, [(u + d, 9.0, 1.0, 1.8, "round") for u in frange(-X + 6.2, X - 6.2, 10) for d in (-.9, .9)], (0, N0, 0), 0, None, SL, .14)
    wall(-X, X, 0, NH, .6, PL, [(0, 0.01, 4.6, 5.2, "round")] + [(q * u, 0, 1.5, 2.8, "flat") for q in (-1, 1) for u in (8, 15, 22)] + [(u + d, 9.0, 1.0, 1.8, "round") for u in frange(-X + 6.2, X - 6.2, 10) for d in (-.9, .9)], (0, N1, 0), 0, None, SL, .14)
    bx(-X, X, N0 - .35, N0 - .28, 7.7, 8.3, RD); bx(-X, -2.6, N1 - .4, N1 - .3, .3, 1.7, RD); bx(2.6, X, N1 - .4, N1 - .3, .3, 1.7, RD)
    for q in (-1, 1):
        wall(C1 + .3, N1 - .3, 0, NH, .6, PL, [(12, 6.6, 2.0, 3.2, "round")], (q * (X - .3), 0, 0), math.pi / 2, None, SL, .2, [(N1 - .3, NH), (N0 - .3, NH), (N0 - .3, 7.45), (C1 + .3, 5.6)]); gable_end(q * (X - .1), N0 - .3, N1 + .3, NH, 15.3, PL)
        bx(min(q * X, q * (X - 7)), max(q * X, q * (X - 7)), N0 + 2.2, N1 - .6, .3, 1.9, SL)       # tribunal at each end
        for k in range(5): bx(min(q * (X - 7), q * (X - 7.35 - k * .32)), max(q * (X - 7), q * (X - 7.35 - k * .32)), N0 + 6, N0 + 9, .3, 1.9 - .3 * (k + .6), SL)
    snowroof(-X - .4, X + .4, N0 - .3, N1 + .3, NH, 15.6, .6)
    for k in range(9):
        x = -X + 3.6 + k * 7.23; ym = (N0 + N1) / 2; bx(x - .16, x + .16, N0, N1, NH - .1, NH + .3, WO); bx(x - .13, x + .13, ym - .15, ym + .15, NH + .3, 15.2, WO)
        for q in (-1, 1): o = box(nm("ra"), .22, 7.2, .26, (x, ym + q * 3.2, NH + 1.95), WO); o.rotation_euler = (-q * math.atan2(3.7, 6.5), 0, 0)
    # rear range: rooms, and the shrine of the standards on the axis, raised, with an apse
    R1 = 26.5
    wall(-X, X, 0, 4.4, .6, PL, [(q * u, 2.4, .7, 1, "flat") for q in (-1, 1) for u in (8, 15, 22, 28)], (0, R1, 0), math.pi, DK)
    for q in (-1, 1): bx(min(q * X, q * (X - .6)), max(q * X, q * (X - .6)), N1, R1, 0, 5.0, PL); lean(4.6 if q > 0 else -X, X if q > 0 else -4.6, N1 + .3, 7.0, R1 + .5, 4.3); bx(min(q * 4.4, q * 3.8), max(q * 4.4, q * 3.8), N1, R1 + 2.5, 0, 8.2, PL)
    bx(-4.4, 4.4, R1 + 2.2, R1 + 2.8, 0, 8.2, PL); snowroof(-4.4, 4.4, N1 + .3, R1 + 2.8, 8.2, 10.6, .4, "y"); plate([(-4.4, 8.2), (4.4, 8.2), (0, 10.5)], [], .4, PL, (0, R1 + 2.6, 0)); bx(-3.8, 3.8, N1 + 1.2, R1 + 2.2, 0, 1.1, SL)
    for k in range(3): bx(-1.8, 1.8, N1 + .3 + k * .3, N1 + 1.3, .3, .55 + .25 * k, SL)
    bx(-3.8, 3.8, R1 + 2.05, R1 + 2.2, 1.1, 8, RD)
elif B in ("domus", "praetorium", "valetudinarium"):   # ranges round a colonnaded garden court
    W, D, R, P, EH, tw = dict(domus=(36, 34, 6.5, 3, 4.4, 0), praetorium=(52, 46, 9, 3.6, 5.0, 1), valetudinarium=(72, 62, 13, 3.2, 4.2, 0))[B]
    X, Y = W / 2, D / 2; ix, iy = X - R, Y - R; rh = 2.5 if R < 10 else 2.9
    for rz, org, hw in ((0, (0, -Y, 0), X), (math.pi, (0, Y, 0), X), (math.pi / 2, (X, 0, 0), Y), (-math.pi / 2, (-X, 0, 0), Y)):
        n = max(4, round(hw * 2 / 5)); ws = [(u, 2.3, .8, 1.1, "flat") for u in frange(-hw + 3, hw - 3, n) if not (rz == 0 and abs(u) < 3.6)]
        if rz == 0: ws.append((0, .1, 2.6, 3.3, "round"))
        wall(-hw, hw, 0, EH, .5, PL, ws, org, rz, DK, SL, .3)
    for rz, org, hw in ((0, (0, iy, 0), ix), (math.pi, (0, -iy, 0), ix), (math.pi / 2, (-ix, 0, 0), iy), (-math.pi / 2, (ix, 0, 0), iy)):
        n = max(3, round(hw * 2 / 4.5)); wall(-hw, hw, 0, EH + .8, .4, PL, [(u, .1, 1.2, 2.4, "flat") for u in frange(-hw + 2, hw - 2, n)], org, rz, DK)
    bx(-X, -1.5, -Y - .33, -Y - .25, 0, 1.1, RD); bx(1.5, X, -Y - .33, -Y - .25, 0, 1.1, RD)
    snowroof(-X - .4, X + .4, -Y, -iy, EH, EH + rh, .5); snowroof(-X - .4, X + .4, iy, Y, EH, EH + rh, .5); snowroof(-X, -ix, -iy + .2, iy - .2, EH, EH + rh, .5, "y"); snowroof(ix, X, -iy + .2, iy - .2, EH, EH + rh, .5, "y")
    for x in (-X + .1, X - .1):
        for a, b in ((-Y, -iy), (iy, Y)): gable_end(x, a, b, EH - .05, EH + rh - .15, PL)
    cx, cy = ix - P, iy - P; bx(-ix, ix, -iy, iy, 0, .12, PV); bx(-cx + .5, cx - .5, -cy + .5, cy - .5, .1, .2, SN)
    nx, ny = max(3, round(cx * 2 / 3.4)), max(3, round(cy * 2 / 3.4))
    for k in range(nx + 1):
        for q in (-1, 1): col(-cx + k * 2 * cx / nx, q * cy, .12, 3.0, .22, SL, 8)
    for k in range(1, ny):
        for q in (-1, 1): col(q * cx, -cy + k * 2 * cy / ny, .12, 3.0, .22, SL, 8)
    for q in (-1, 1):
        bx(-cx - .25, cx + .25, q * cy - .22, q * cy + .22, 3.1, 3.4, WO); bx(q * cx - .22, q * cx + .22, -cy, cy, 3.1, 3.4, WO)
        lean(-cx - .4, cx + .4, q * iy, 4.6, q * (cy - .5), 3.35); leany(-iy, iy, q * ix, 4.6, q * (cx - .5), 3.35)
    if tw:                                    # columned porch and a raised reception hall at the back
        for x in (-4, -1.8, 1.8, 4): col(x, -Y - 2.6, 0, 4.6, .32)
        bx(-4.6, 4.6, -Y - 3.0, -Y + .2, 4.6, 5.1, SL); gable_roof(-4.8, 4.8, -Y - 3.2, -Y + 3, 5.1, 6.9, TI, "y", .2, TI); plate([(-4.6, 5.1), (4.6, 5.1), (0, 6.75)], [], .3, PL, (0, -Y - 2.8, 0))
elif B == "taberna":   # a run of six open-fronted shops behind a street portico, 30 x 9
    wall(-15, 15, 0, 3.9, .4, PL, [(-12.5 + 5 * k, .05, 3.2, 2.8, "flat") for k in range(6)], (0, -2, 0), 0, None); bx(-15, 15, 4.3, 4.7, 0, 3.6, PL)
    for k in range(7): bx(-15 + k * 5 - .2, -15 + k * 5 + .2, -2, 4.5, 0, 3.8, PL)
    bx(-15, 15, -1.6, 4.3, .02, .08, WO); bx(-15, 15, 4.2, 4.3, .1, 3.5, DK)
    for k in range(6): x = -12.5 + 5 * k; bx(x - 1.6, x + .5, -2.1, -1.5, 0, 1.0, ST); bx(x - 1.65, x + .55, -2.2, -1.4, 1.0, 1.08, WO); bx(x - 1.6, x + 1.8, 3.6, 4.15, 1.2, 1.25, WO); bx(x - 1.6, x + 1.8, 3.6, 4.15, 2.0, 2.05, WO); bx(x - .7, x + .7, -2.26, -2.2, 3.05, 3.55, RD)
    for k in range(11): col(-14.8 + k * 2.96, -4.5, .15, 2.75, .2, SL, 8)
    bx(-15, 15, -4.9, -2, 0, .15, PV); bx(-15, 15, -4.72, -4.28, 2.9, 3.2, WO); lean(-15.3, 15.3, -2, 4.0, -5.0, 3.15); snowroof(-15.3, 15.3, -2, 4.5, 3.9, 6.0, .45)
    for q in (-1, 1): gable_end(q * 14.8, -2, 4.5, 3.8, 5.85, PL)
finish(OUT, int(os.environ.get("SAMP", "24")))
