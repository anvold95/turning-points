"""The public buildings of the Athenian Agora c. 400 BC, built in real metres from the excavators' measured drawings
(agathe.gr, American School of Classical Studies). Every number marked [D] was read off the drawing's own scale bar.
  royal        Stoa Basileios, post-Persian state    PD 1990 (Dinsmoor Jr. 1970)
  zeus         Stoa of Zeus Eleutherios              PD 24 (Travlos 1936, 1:100); depths from PD 873
  south        South Stoa I                          PD 1622 (Dinsmoor Jr. 1967); depth from PD 873
  bouleuterion Old Bouleuterion / Metroon            PD 2679 (Anderson 1992); depth from PD 77
  tholos       Tholos, original state, no porch      PD 77 / PD 1987 plans; HEIGHT IS CONJECTURE (no elevation used)
  poikile, newbouleuterion, fountain: footprint and columns from PD 873 only; heights are conjecture
Front faces -Y (game +Z). Origin: centre of the footprint, ground level."""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _common import *
B = os.environ["B"]; OUT = f"m/_raw_{B}.glb"
MARB = M("marble", (0.88, 0.85, 0.78), 0.55); SH = M("marble_shade", (0.80, 0.77, 0.70), 0.6); POR = M("stone_light", (0.80, 0.72, 0.58), 0.85)
BLUE = M("paint_blue", (0.12, 0.2, 0.42), 0.6); RED = M("paint_red", (0.55, 0.16, 0.12), 0.6); TILE = M("tiles", (0.66, 0.33, 0.22), 0.75)
WOOD = M("wood", (0.35, 0.22, 0.13), 0.8); DARK = M("inside_dark", (0.12, 0.1, 0.09), 0.9)
PLAS = M("plaster", (0.80, 0.62, 0.44), 0.85)
_n = [0]
def nm(p): _n[0] += 1; return f"{p}{_n[0]}"
def bx(x0, x1, y0, y1, z0, z1, m, bev=0.0): return box(nm("b"), x1 - x0, y1 - y0, z1 - z0, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), m, bevel=bev)

def doric(x, y, z, h, d0, d1, ab, seg=40, rings=4):
    """Shaft + echinus + abacus; h is the full height to the top of the abacus."""
    a = ab * 0.18; e = ab * 0.2
    fluted_shaft(nm("c"), h - a - e, d0 / 2, d1 / 2, 20, MARB, (x, y, z), seg=seg, rings=rings)
    lathe(nm("e"), [(d1 / 2, 0), (d1 / 2 * 1.06, e * 0.2), (ab * 0.44, e * 0.75), (ab * 0.48, e), (0, e)], MARB, (x, y, z + h - a - e), seg=24)
    bx(x - ab / 2, x + ab / 2, y - ab / 2, y + ab / 2, z + h - a, z + h, MARB)

def ionic(x, y, z, h, d):
    lathe(nm("ib"), [(d * .72, 0), (d * .72, d * .15), (d * .6, d * .28), (d * .66, d * .42), (d * .52, d * .55), (0, d * .55)], MARB, (x, y, z), seg=20)
    lathe(nm("is"), [(d / 2, 0), (d * .42, h - d * .95), (0, h - d * .95)], MARB, (x, y, z + d * .55), seg=20)
    bx(x - d * .75, x + d * .75, y - d * .5, y + d * .5, z + h - d * .4, z + h, MARB)
    for s in (-1, 1):
        o = lathe(nm("iv"), [(d * .28, 0), (d * .28, d * 1.04), (0, d * 1.04)], MARB, (x + s * d * .68, y - d * .52, z + h - d * .42), seg=14); o.rotation_euler = (-math.pi / 2, 0, 0)

def entab(p0, p1, out, z, A, F, G, tri, tw, over, full=True):
    """Doric entablature along an axis-aligned run p0->p1 whose outer face lies on the line; out = outward unit normal.
    tri = positions of the triglyphs along the run (world x or y), tw = triglyph width."""
    (ax, ay), (bx_, by) = p0, p1; ox, oy = out; along_x = ay == by; T = 0.6
    def run(e0, d_out, d_in, z0, z1, m, bev=0.0):
        if along_x:
            y = ay; bx(min(ax, bx_) - e0, max(ax, bx_) + e0, min(y + oy * d_out, y - oy * d_in), max(y + oy * d_out, y - oy * d_in), z0, z1, m, bev)
        else:
            x = ax; e0 -= .015; bx(min(x + ox * d_out, x - ox * d_in), max(x + ox * d_out, x - ox * d_in), min(ay, by) - e0, max(ay, by) + e0, z0, z1, m, bev)
    run(0, 0, T, z, z + A, MARB); run(0.02, 0.04, T, z + A - 0.07, z + A, RED)
    run(0, -0.03, T, z + A, z + A + F, SH)
    for t in tri:
        def at(w, d0, d1, z0, z1, m, off=0):
            if along_x: bx(t + off - w / 2, t + off + w / 2, min(ay + oy * d0, ay + oy * d1), max(ay + oy * d0, ay + oy * d1), z0, z1, m)
            else: bx(min(ax + ox * d0, ax + ox * d1), max(ax + ox * d0, ax + ox * d1), t + off - w / 2, t + off + w / 2, z0, z1, m)
        at(tw, -0.05, 0.04, z + A, z + A + F, BLUE)
        if full:
            for g in (-tw / 6, tw / 6): at(tw * .08, 0.03, 0.05, z + A, z + A + F * .86, DARK, g)
        at(tw, 0, 0.06, z + A - 0.12, z + A - 0.07, BLUE)
        at(tw, 0.05, over * .85, z + A + F - 0.03, z + A + F + 0.02, BLUE)
    run(over, over, T, z + A + F + 0.02, z + A + F + G * .72, MARB, 0.015); run(over + .05, over + .06, T, z + A + F + G * .72, z + A + F + G, RED)

def slope(xa, xb, ya, za, yb, zb, pitch, tiles=True, bev=0.0):
    """A roof plane, eave along x at (ya,za), upper edge at (yb,zb); cover tiles at `pitch`, antefixes on the eave."""
    L = math.hypot(yb - ya, zb - za); s = 1 if yb > ya else -1; ang = math.atan2(zb - za, abs(yb - ya)) * s
    o = box(nm("r"), xb - xa, L, 0.08, ((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2 + .04), TILE); o.rotation_euler = (ang, 0, 0)
    n = max(1, round((xb - xa) / pitch)); nr = max(2, round(L / 0.95))
    for r in range(1, nr):   # horizontal tile courses
        t = r / nr; o = box(nm("rc"), xb - xa, .06, .05, ((xa + xb) / 2, ya + (yb - ya) * t, za + (zb - za) * t + .1), TILE); o.rotation_euler = (ang, 0, 0)
    for k in range(n + 1):
        x = xa + .08 + k * (xb - xa - .16) / n
        o = box(nm("rt"), .15, L, .1, (x, (ya + yb) / 2, (za + zb) / 2 + .12), TILE); o.rotation_euler = (ang, 0, 0)
        if tiles: prism(nm("an"), [(-.1, 0), (.1, 0), (.1, .16), (0, .28), (-.1, .16)], .05, TILE, (x, ya - s * .02, za + .04))

def figure(x, y, z, h, wings=False, m=None):
    """A terracotta akroterion figure: robe, torso, head, arms (and wings)."""
    m = m or PLAS
    lathe(nm("f"), [(h * .16, 0), (h * .13, h * .1), (h * .09, h * .42), (h * .075, h * .55), (h * .11, h * .72), (h * .1, h * .8), (h * .035, h * .84), (h * .035, h * .87), (h * .065, h * .91), (h * .065, h * .96), (h * .03, h), (0, h)], m, (x, y, z), seg=12)
    for s in (-1, 1):
        o = box(nm("fa"), h * .05, h * .05, h * .34, (x + s * h * .15, y - h * .04, z + h * (.72 if s > 0 else .62)), m, bevel=h * .015); o.rotation_euler = (0, s * (.9 if s > 0 else -.35), 0)
        if wings: prism(nm("fw"), [(0, 0), (s * h * .16, h * .3), (s * h * .36, h * .42), (s * h * .3, h * .1), (s * h * .16, -h * .2)], h * .03, m, (x + s * h * .06, y + h * .08, z + h * .6))

def sphinx(x, y, z, h, s):
    box(nm("sb"), h * .7, h * .28, h * .3, (x, y, z + h * .2), PLAS, bevel=h * .08); box(nm("sc"), h * .22, h * .22, h * .55, (x + s * h * .28, y, z + h * .36), PLAS, bevel=h * .07)
    lathe(nm("sh"), [(h * .08, 0), (h * .12, h * .08), (h * .11, h * .2), (0, h * .26)], PLAS, (x + s * h * .28, y, z + h * .66), seg=12)
    prism(nm("sw"), [(0, 0), (-s * h * .5, h * .5), (-s * h * .6, h * .2), (-s * h * .3, -h * .1)], h * .05, PLAS, (x + s * h * .1, y, z + h * .4))

def frange(a, b, n): return [a + (b - a) * i / (n - 1) for i in range(n)]

if B == "royal":
    W, DP = 17.86, 7.57                                    # [D] front width; depth from the plan
    y0 = -DP / 2; z = 0.45; H, A, F, G = 3.0, .55, .62, .3  # [D]
    bx(-W / 2 - .02, W / 2 + .02, y0, y0 + DP, 0, .2, POR, .01); bx(-W / 2, W / 2, y0 + .03, y0 + DP, .2, z, POR, .01)
    xs = [-6.72, -4.8, -2.88, -.96, .96, 2.88, 4.8, 6.72]    # [D] 8 columns, 1.92 m apart, between antae
    for x in xs: doric(x, y0 + .36, z, H, .52, .40, .70)
    for s in (-1, 1):
        bx(min(s * (W / 2 - .6), s * W / 2), max(s * (W / 2 - .6), s * W / 2), y0 + .06, y0 + DP, z, z + H + A + F, POR, .01)
        bx(min(s * (W / 2 - .66), s * (W / 2 + .06)), max(s * (W / 2 - .66), s * (W / 2 + .06)), y0 + .02, y0 + .74, z + H - .2, z + H, MARB)
    bx(-W / 2, W / 2, y0 + DP - .6, y0 + DP, z, z + H + A + F, POR); bx(-W / 2 + .6, W / 2 - .6, y0 + DP - .62, y0 + DP - .58, z, z + H, PLAS)
    bx(-W / 2 + .8, W / 2 - .8, y0 + DP - 1.05, y0 + DP - .6, z, z + .5, MARB)   # [D] bench along the wall
    for s in (-1, 1): bx(min(s * (W / 2 - .6), s * (W / 2 - 1.15)), max(s * (W / 2 - .6), s * (W / 2 - 1.15)), y0 + .9, y0 + DP - .6, z, z + .5, MARB)
    for x in (-5.4, -1.8, 1.8, 5.4):                          # [section PD 1992] inner columns are DORIC, as high as the front ones, under the ridge
        doric(x, 0, z, H, .44, .36, .64, seg=30, rings=2); bx(x - .16, x + .16, -.16, .16, z + H, z + H + A + F + G + .95, WOOD)
        bx(x - .13, x + .13, y0 + .5, y0 + DP - .5, z + H + .42, z + H + .62, WOOD)                              # cross beam
        for q in (-1, 1): o = box(nm("rf"), .16, 3.95, .2, (x, q * 1.9, z + H + 1.47 + .36), WOOD); o.rotation_euler = (-q * math.atan2(1.17, 4.08), 0, 0)
    bx(-W / 2 + .5, W / 2 - .5, -.17, .17, z + H, z + H + .42, WOOD)                                             # the long beam on the columns
    entab((-W / 2, y0), (W / 2, y0), (0, -1), z + H, A, F, G, frange(-W / 2 + .2, W / 2 - .2, 19), .40, .25)   # [D] 19 triglyphs
    ty = frange(y0 + .2, y0 + DP - .2, 8)
    for s in (-1, 1): entab((s * W / 2, y0), (s * W / 2, y0 + DP), (s, 0), z + H, A, F, G, ty, .4, .25)
    ze = z + H + A + F + G; ym = 0; zr = ze + 1.17          # [D] ridge 1.17 m above the eave
    slope(-W / 2 - .35, W / 2 + .35, y0 - .3, ze, ym, zr, .48); slope(-W / 2 - .35, W / 2 + .35, y0 + DP + .3, ze, ym, zr, .48)
    bx(-W / 2 - .35, W / 2 + .35, -.12, .12, zr + .02, zr + .22, TILE)
    for s in (-1, 1): prism(nm("g"), [(y0 - .2, 0), (y0 + DP + .2, 0), (0, 1.15)], .3, SH, (s * (W / 2 - .1), 0, ze), rz=math.pi / 2)
    figure(-W / 2 + .1, 0, zr + .1, 1.15, True); figure(W / 2 - .1, 0, zr + .1, 1.2)   # [D] terracotta groups on the gable ends
    bx(1.1, 4.1, y0 - 1.0, y0 - .05, 0, .42, POR, .05)        # [D] the lithos: the stone on which the archons swore their oath
elif B == "zeus":
    W = 44.3; DP = 17.5; PJ = 6.0; z = .68; H, A, F, G = 4.31, .55, .68, .32; yf = -DP / 2; yc = yf + PJ; yb = yf + DP
    ix = 11.65; ox = W / 2
    for k in range(3):   # [D] three steps, following the wings and the recessed middle
        e = .35 * (2 - k); za, zb = k * .227, (k + 1) * .227
        bx(-ox - e, ox + e, yc - e, yb, za, zb, SH, .01)
        for s in (-1, 1): bx(min(s * (ix - e), s * (ox + e)), max(s * (ix - e), s * (ox + e)), yf - e, yc, za, zb, SH, .01)
    wing = [12.03, 13.85, 15.9, 17.9, 19.95, 21.75]          # [D]
    for s in (-1, 1):
        for x in wing: doric(s * x, yf + .42, z, H, .74, .58, .92)
        for q in (1, 2): doric(s * 12.03, yf + .42 + PJ * q / 3, z, H, .74, .58, .92)   # [plan PD 2] two columns on each return
        doric(s * 12.03, yc + .42, z, H, .74, .58, .92)
    for x in (-9.04, -6.02, -3.01, 0, 3.01, 6.02, 9.04): doric(x, yc + .42, z, H, .74, .58, .92)   # [D] seven columns between the wings
    for x in (-16.9, -12.05, -6.03, 0, 6.03, 12.05, 16.9): ionic(x, yc + 5.0, z, H + 1.3, .62)   # [plan PD 2] seven Ionic columns
    for x in (-16.9, 16.9): ionic(x, yc + .42, z, H + 1.0, .62)
    for x in (-2.9, 4.9): bx(x - .8, x + .8, yb - .76, yb - .68, z, z + 2.7, WOOD)     # [plan PD 2] two doors in the back wall
    bx(-ox, ox, yb - .7, yb, z, z + H + A + F, POR); bx(-ox + .7, ox - .7, yb - .73, yb - .69, z, z + H, PLAS); bx(-ox + .9, ox - .9, yb - 1.2, yb - .7, z, z + .45, MARB)
    for s in (-1, 1): bx(min(s * (ox - .7), s * ox), max(s * (ox - .7), s * ox), yf + 1.7, yb, z, z + H + A + F, POR)
    zt = z + H
    entab((-ix, yc), (ix, yc), (0, -1), zt, A, F, G, frange(-10.55, 10.55, 22), .42, .3)
    for s in (-1, 1):
        a, b = sorted((s * ix, s * ox)); entab((a, yf), (b, yf), (0, -1), zt, A, F, G, frange(a + .25, b - .25, 11), .42, .3)
        entab((s * ox, yf), (s * ox, yb), (s, 0), zt, A, F, G, frange(yf + .25, yb - .25, 18), .42, .3, False)
        entab((s * ix, yf), (s * ix, yc), (-s, 0), zt, A, F, G, frange(yf + .25, yc - .8, 6), .42, .3, False)
    ze = zt + A + F + G; zr = ze + 1.4; ym = (yc + yb) / 2     # [D] ridge 1.4 m above the eave, same as the pediments
    slope(-ix, ix, yc - .35, ze, ym, zr, .56); slope(-ox - .3, ox + .3, yb + .3, ze, ym, zr, .56, False)
    for s in (-1, 1):
        cx = s * (ix + ox) / 2; hw = (ox - ix) / 2 + .35; L = ym - (yf - .3)
        for q in (-1, 1):
            sl = math.hypot(hw, 1.4); an = math.atan2(1.4, hw)
            o = box(nm("wr"), sl, L, .08, (cx + q * hw / 2, yf - .3 + L / 2, ze + .74), TILE); o.rotation_euler = (0, q * an, 0)
            for k in range(round(L / .56)):
                o = box(nm("wt"), sl, .15, .1, (cx + q * hw / 2, yf - .15 + k * .56, ze + .82), TILE); o.rotation_euler = (0, q * an, 0)
            o = box(nm("rk"), sl + .1, .35, .2, (cx + q * (hw + .02) / 2, yf - .3, ze + .78), MARB); o.rotation_euler = (0, q * an, 0)   # raking cornice
            figure(cx + q * (hw - .25), yf - .1, ze + .25, 1.45, True)
        prism(nm("ty"), [(-hw + .1, 0), (hw - .1, 0), (0, 1.32)], .3, SH, (cx, yf + .35, ze))
        figure(cx, yf - .1, zr + .12, 1.5, s < 0)
elif B == "south":
    W, DP = 80.4, 14.7; y0 = -DP / 2; z = .2; H, A, F, G = 3.55, .4, .42, .22   # [D]
    bx(-W / 2 - .3, W / 2 + .3, y0 - .3, y0 + DP, 0, z, POR)
    xs = [float(v) for v in os.environ["COLS"].split(",")]                    # [D] column axes measured on the drawing
    for x in xs: doric(x, y0 + .3, z, H, .5, .4, .62, seg=20, rings=1)
    for x in frange(-W / 2 + 3.4, W / 2 - 3.4, 22): lathe(nm("in"), [(.24, 0), (.2, H + .5), (.34, H + .7), (0, H + .7)], MARB, (x, y0 + 4.4, z), seg=12)
    for s in (-1, 1): bx(min(s * (W / 2 - .5), s * W / 2), max(s * (W / 2 - .5), s * W / 2), y0, y0 + DP, z, z + H + A + F, PLAS)
    bx(-W / 2, W / 2, y0 + DP - .5, y0 + DP, z, z + H + A + F, PLAS); bx(-W / 2, W / 2, y0 + 8.6, y0 + 9.05, z, z + H + 1.4, PLAS)
    bx(-W / 2 + .5, W / 2 - .5, y0 + 8.54, y0 + 8.6, z, z + .7, RED)
    for k in range(16):                                                       # sixteen rooms, off-centre doors
        x = -W / 2 + (k + .5) * W / 16 + .7; bx(x - .5, x + .5, y0 + 8.5, y0 + 8.62, z, z + 2.3, WOOD); bx(x - .65, x + .65, y0 + 8.47, y0 + 8.6, z + 2.3, z + 2.5, MARB)
    entab((-W / 2, y0), (W / 2, y0), (0, -1), z + H, A, F, G, frange(-W / 2 + .2, W / 2 - .2, 93), .34, .22, False)
    ze = z + H + A + F + G; ym = 0; zr = ze + 1.95
    slope(-W / 2 - .3, W / 2 + .3, y0 - .25, ze, ym, zr, .72, False); slope(-W / 2 - .3, W / 2 + .3, y0 + DP + .25, ze, ym, zr, .72, False)
    bx(-W / 2 - .3, W / 2 + .3, -.14, .14, zr, zr + .2, TILE)
    for s in (-1, 1): prism(nm("g"), [(y0, 0), (y0 + DP, 0), (0, 1.9)], .3, PLAS, (s * (W / 2 - .15), 0, ze), rz=math.pi / 2)
elif B == "bouleuterion":
    W, DP = 23.07, 22.74; y0 = -DP / 2; z = .22; H, A, F, G = 5.07, .6, .82, .32   # [D]
    bx(-W / 2 - .02, W / 2 + .02, y0 - .1, y0 + DP, 0, z, POR, .01)
    xs = [-5.02, -2.51, 0, 2.51, 5.02]                       # [D] five columns between the antae
    for x in xs: doric(x, y0 + .5, z, H, .80, .62, 1.15)
    e = 7.52                                                 # [D] outer face of the antae opening
    for s in (-1, 1):
        a, b = sorted((s * e, s * W / 2)); bx(a, b, y0 + .05, y0 + .75, z, z + H, POR); bx(a - .02, b + .02, y0 + .01, y0 + .7, z, z + 1.0, SH)
        a, b = sorted((s * (e - .5), s * (e + .02))); bx(a, b, y0 - .02, y0 + .8, z, z + H - .2, MARB); bx(a - .06, b + .06, y0 - .08, y0 + .86, z + H - .22, z + H, MARB)
        bx(min(s * (W / 2 - .7), s * W / 2), max(s * (W / 2 - .7), s * W / 2), y0 + .08, y0 + DP - .02, z, z + H + A + F - .02, POR)
    bx(-W / 2, W / 2, y0 + DP - .7, y0 + DP, z, z + H + A + F, POR); bx(-W / 2 + .7, W / 2 - .7, y0 + 5.3, y0 + 6.0, z, z + H + A, PLAS)
    for x in (-5, 0, 5): bx(x - 1, x + 1, y0 + 5.24, y0 + 5.32, z, z + 3, WOOD)
    bay = [-7.0, -5.02, -2.51, 0, 2.51, 5.02, 7.0]
    for k in range(6):
        if k in (2, 3): continue                              # [D] the two middle bays are open doorways
        a, b = bay[k] + (.42 if k else 0), bay[k + 1] - (.42 if k < 5 else 0)
        bx(a, b, y0 + .42, y0 + .5, z + 2.42, z + 2.52, WOOD); bx(a, b, y0 + .42, y0 + .5, z, z + .1, WOOD)
        n = round((b - a) / .23)
        for q in range(-10, n + 1):                             # the lattice: two families of diagonal laths, clipped to the bay
            for dr in (1, -1):
                X0 = a + q * .23; pts = []
                for zz in (0, 2.42):
                    pts.append((X0 + zz, zz))
                (xa, za), (xb, zb) = pts
                if xa < a: za += a - xa; xa = a
                if xb > b: zb -= xb - b; xb = b
                if xb - xa < .05: continue
                if dr < 0: xa, xb = a + b - xa, a + b - xb
                o = box(nm("la"), math.hypot(xb - xa, zb - za), .03, .045, ((xa + xb) / 2, y0 + .46 + dr * .015, z + (za + zb) / 2), WOOD); o.rotation_euler = (0, -math.atan2(zb - za, xb - xa), 0)
    for (p, q, o_) in (((-W / 2, y0), (W / 2, y0), (0, -1)), ((W / 2, y0), (W / 2, y0 + DP), (1, 0)), ((-W / 2, y0), (-W / 2, y0 + DP), (-1, 0)), ((-W / 2, y0 + DP), (W / 2, y0 + DP), (0, 1))):
        ax_ = p[1] == q[1]; lo, hi = (p[0], q[0]) if ax_ else (p[1], q[1]); entab(p, q, o_, z + H, A, F, G, frange(lo + .27, hi - .27, 19), .52, .45, o_[1] < 0)   # [D] 19 triglyphs
    ze = z + H + A + F + G; RI = 3.15; ho = W / 2 + .5; hd = DP / 2 + .5          # [D] pyramid roof, 3.15 m high
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in ((-ho, -hd, ze), (ho, -hd, ze), (ho, hd, ze), (-ho, hd, ze), (0, 0, ze + RI))]
    for i in range(4): bm.faces.new((vs[i], vs[(i + 1) % 4], vs[4]))
    mesh_from_bm("hip", bm, TILE)
    for side in range(4):
        for k in range(-18, 19):
            t = k * .62
            half, run = (ho, hd) if side % 2 == 0 else (hd, ho)
            if abs(t) > half - .1: continue
            f = 1 - abs(t) / half; r = run * f; dz = RI * f; L = math.hypot(r, dz)
            c = (t, -(run - r / 2)); a = math.atan2(RI, run); th = side * math.pi / 2; ca, sa = math.cos(th), math.sin(th)
            o = box(nm("ht"), .16, L, .12, (c[0] * ca - c[1] * sa, c[0] * sa + c[1] * ca, ze + dz / 2 + .05), TILE); o.rotation_euler = (a, 0, th)
            if side == 0 : prism(nm("an"), [(-.11, 0), (.11, 0), (.11, .16), (0, .28), (-.11, .16)], .05, TILE, (t, -hd - .02, ze + .03))
    lathe(nm("fi"), [(.24, 0), (.24, .15), (.12, .25), (.26, .55), (.2, .8), (0, 1.0)], PLAS, (0, 0, ze + RI - .1), seg=12)   # [D] palmette finial
    for sx in (-1, 1):
        for sy in (-1, 1): sphinx(sx * (ho - .5), sy * (hd - .4), ze + .02, 1.15, sx)   # [D] sphinxes on the corners
elif B == "tholos":
    R = 9.16; WT = .715; z = 0.12; H = 5.0                     # radius and wall from the plan [D]; height conjecture
    lathe("floor", [(R + .15, 0), (R + .15, z), (0, z)], POR, (0, 0, 0), seg=96)
    lathe("orth", [(R + .03, 0), (R + .03, 1.0), (0, 1.0)], POR, (0, 0, z), seg=96)
    lathe("drum", [(R, 0), (R, H - 1.0), (0, H - 1.0)], PLAS, (0, 0, z + 1.0), seg=96)
    lathe("string", [(R + .08, 0), (R + .08, .1), (0, .1)], POR, (0, 0, z + 1.0), seg=96)
    lathe("geison", [(R, 0), (R + .4, .12), (R + .45, .3), (0, .3)], POR, (0, 0, z + H), seg=96)
    ze = z + H + .3; RR = R + .6; RH = RR * math.tan(math.radians(18))
    lathe("cone", [(RR, 0), (RR, .08), (.25, RH), (0, RH)], TILE, (0, 0, ze), seg=96)
    # diamond-shaped tiles: two opposed families of raised edges spiralling up the cone
    N, S_ = 54, 9
    def cp(a, t): r = RR + (.25 - RR) * t; return Vector((r * math.cos(a), r * math.sin(a), ze + .08 + (RH - .08) * t + .02))
    for k in range(N):
        for dr in (1, -1):
            a = k * math.tau / N; t = 0
            for j in range(S_):
                t2 = 1 - (1 - t) * .84; a2 = a + dr * math.tau / N / 2 * 1.0; p, q = cp(a, t), cp(a2, t2); d = q - p
                if j < S_:
                    o = box(nm("dm"), d.length, .05, .05, (p + q) / 2, TILE); o.rotation_mode = "XYZ"; o.rotation_euler = d.to_track_quat("X", "Z").to_euler()
                a, t = a2, t2
        a = k * math.tau / N; p = cp(a, 0)
        o = prism(nm("an"), [(-.17, 0), (.17, 0), (.15, .25), (0, .42), (-.15, .25)], .06, PLAS, (p.x, p.y, ze + .04)); o.rotation_euler = (math.pi / 2, 0, a + math.pi / 2)
    lathe("fin", [(.4, 0), (.4, .12), (.18, .3), (.3, .55), (0, .9)], TILE, (0, 0, ze + RH - .08), seg=16)
    # the plain east door on the plan: 2.7 m opening; no porch until the time of Augustus. Door on +X
    bx(R - .3, R + .1, -1.35, 1.35, z, z + 3.1, DARK); bx(R - .1, R + .13, -1.25, -.02, z, z + 3.0, WOOD); bx(R - .1, R + .13, .02, 1.25, z, z + 3.0, WOOD)
    bx(R - .2, R + .18, -1.75, 1.75, z + 3.1, z + 3.5, POR); [bx(R - .2, R + .16, s * 1.35 if s > 0 else -1.7, 1.7 if s > 0 else -1.35, z, z + 3.1, POR) for s in (-1, 1)]
elif B == "poikile":
    W, DP = 45.8, 12.0; y0 = -DP / 2; z = .6; H, A, F, G = 4.4, .6, .7, .32
    for k in range(3): bx(-W / 2 - .7 + k * .35, W / 2 + .7 - k * .35, y0 - .7 + k * .35, y0 + DP, k * .2, k * .2 + .2, POR, .01)
    xs = frange(-W / 2 + .5, W / 2 - .5, 23)
    for x in xs: doric(x, y0 + .45, z, H, .76, .6, .95, seg=30, rings=2)
    for x in frange(-W / 2 + 4, W / 2 - 4, 10): ionic(x, 0, z, H + 1.3, .62)
    for s in (-1, 1): bx(min(s * (W / 2 - .7), s * W / 2), max(s * (W / 2 - .7), s * W / 2), y0 + 1.2, y0 + DP, z, z + H + A + F, POR)
    bx(-W / 2, W / 2, y0 + DP - .7, y0 + DP, z, z + H + A + F, POR); bx(-W / 2 + .7, W / 2 - .7, y0 + DP - .73, y0 + DP - .69, z, z + H, BLUE)
    bx(-W / 2 + .9, W / 2 - .9, y0 + DP - 1.15, y0 + DP - .7, z, z + .45, MARB)
    entab((-W / 2, y0), (W / 2, y0), (0, -1), z + H, A, F, G, frange(-W / 2 + .3, W / 2 - .3, 45), .44, .3)
    for s in (-1, 1): entab((s * W / 2, y0), (s * W / 2, y0 + DP), (s, 0), z + H, A, F, G, frange(y0 + .3, y0 + DP - .3, 12), .44, .3, False)
    ze = z + H + A + F + G; zr = ze + 1.9
    slope(-W / 2 - .4, W / 2 + .4, y0 - .35, ze, 0, zr, .6); slope(-W / 2 - .4, W / 2 + .4, -y0 + .35, ze, 0, zr, .6, False); bx(-W / 2 - .4, W / 2 + .4, -.13, .13, zr, zr + .2, TILE)
    for s in (-1, 1): prism(nm("g"), [(y0 - .2, 0), (y0 + DP + .2, 0), (0, 1.85)], .35, SH, (s * (W / 2 - .1), 0, ze), rz=math.pi / 2)
elif B in ("newbouleuterion", "fountain"):
    if B == "newbouleuterion": W, DP, H, xs, pd = 16.5, 27.0, 5.2, [-6.6, -3.96, -1.32, 1.32, 3.96, 6.6], 4.6
    else: W, DP, H, xs, pd = 17.8, 6.0, 3.4, [-2.6, 0, 2.6], 3.0
    y0 = -DP / 2; z = .3; A, F, G = .5, .6, .28
    bx(-W / 2 - .2, W / 2 + .2, y0 - .2, y0 + DP, 0, z, POR, .01)
    for x in xs: doric(x, y0 + .45, z, H, .66, .52, .86, seg=30, rings=2)
    for s in (-1, 1): bx(min(s * (W / 2 - .6), s * W / 2), max(s * (W / 2 - .6), s * W / 2), y0 + .02, y0 + DP, z, z + H + A + F, PLAS)
    bx(-W / 2, W / 2, y0 + DP - .6, y0 + DP, z, z + H + A + F, PLAS)
    if B == "newbouleuterion":
        bx(-W / 2, W / 2, y0 + pd, y0 + pd + .6, z, z + H + 1, PLAS); bx(-1.2, 1.2, y0 + pd - .05, y0 + pd + .02, z, z + 3.2, WOOD)
    else:
        for s in (-1, 1):                                       # basins at both ends, screened off by parapets [plan]
            a, b = sorted((s * 4.4, s * (W / 2 - .02))); bx(a, b, y0 + .02, y0 + .6, z, z + H, PLAS); a, b = sorted((s * 4.4, s * 4.75)); bx(a, b, y0, y0 + DP - .6, z, z + 1.0, MARB)
        for x in (-2.4, 0, 2.4): lathe(nm("sp"), [(.16, 0), (.2, .1), (0, .3)], PLAS, (x, y0 + DP - .62, z + 1.5), seg=12).rotation_euler = (math.pi / 2, 0, 0)
        bx(-4.3, 4.3, y0 + DP - 1.7, y0 + DP - .6, z, z + .6, MARB)
    entab((-W / 2, y0), (W / 2, y0), (0, -1), z + H, A, F, G, frange(-W / 2 + .25, W / 2 - .25, round(W / 1.32) + 1), .4, .25)
    for s in (-1, 1): bx(min(s * (W / 2 - .2), s * (W / 2 + .3)), max(s * (W / 2 - .2), s * (W / 2 + .3)), y0 - .25, y0 + DP + .25, z + H + A + F, z + H + A + F + G, MARB)
    ze = z + H + A + F + G
    if B == "fountain":
        slope(-W / 2 - .3, W / 2 + .3, y0 - .3, ze, 0, ze + 1.0, .55); slope(-W / 2 - .3, W / 2 + .3, -y0 + .3, ze, 0, ze + 1.0, .55, False)
        for s in (-1, 1): prism(nm("g"), [(y0, 0), (-y0, 0), (0, .95)], .3, PLAS, (s * (W / 2 - .15), 0, ze), rz=math.pi / 2)
    else:
        RI = 2.3; hw = W / 2 + .3
        for q in (-1, 1):
            sl = math.hypot(hw, RI); an = math.atan2(RI, hw); o = box(nm("wr"), sl, DP + .6, .08, (q * hw / 2, 0, ze + RI / 2 + .04), TILE); o.rotation_euler = (0, q * an, 0)
            for k in range(round(DP / .6) + 1):
                o = box(nm("wt"), sl, .15, .1, (q * hw / 2, y0 - .15 + k * .6, ze + RI / 2 + .12), TILE); o.rotation_euler = (0, q * an, 0)
        for y in (y0 + .1, -y0 - .1): prism(nm("ty"), [(-hw + .1, 0), (hw - .1, 0), (0, RI - .08)], .3, SH, (0, y, ze))
finish(OUT, samples=12)
